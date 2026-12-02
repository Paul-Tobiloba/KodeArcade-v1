import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import { ByteFace } from './ByteArt';
import CodePanel from './CodePanel';
import Stage, { type Effect, type Pose } from './Stage';
import { run } from './runner';
import type { Level, Point, RunResult } from './types';

type Props = { level: Level; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void; explorer?: boolean };

const MOVE_SPEED = 14; // steps per second at 1x
const TURN_SPEED = 300; // degrees per second at 1x
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const startPose = (level: Level): Pose => ({ ...level.start });
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#6d4aff', '#f26b5e', '#5fe3d0', '#fff'][i % 6], (i % 6) * 0.12]);

export default function LevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext, explorer = false }: Props) {
  const unit = explorer ? 'block' : 'line';
  const [pose, setPose] = useState<Pose>(startPose(level));
  const [collected, setCollected] = useState<string[]>([]);
  const [effect, setEffect] = useState<Effect>(null);
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [moving, setMoving] = useState(false);
  const [trail, setTrail] = useState<Point[]>([]);
  const [showRuler, setShowRuler] = useState(true);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLDivElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  // On narrow screens the stage sits above the editor: keep what Byte is doing in view.
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setMoving(false); setTrail([]); setPose(startPose(level)); setCollected([]); setEffect(null); setLine(null); setResult(null); };
  const finish = (r: RunResult, last: Pose) => {
    setPlaying(false); setMoving(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r); setPose(last);
    const end = r.events.at(-1);
    setEffect(r.status === 'win' ? 'cheer' : end?.type === 'move' && end.end === 'bump' ? 'bump' : end?.type === 'move' && end.end === 'splash' ? 'splash' : null);
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = run(level, code);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true);
    reveal(stageRef.current);
    let pos = startPose(level), i = 0, began = performance.now(), got: string[] = [], path: Point[] = [{ x: pos.x, y: pos.y }];
    setTrail(path);
    const speed = fast ? 2.5 : 1;
    if (reducedMotion()) {
      for (const e of r.events) { if (e.type === 'move') { pos = { ...pos, ...e.to }; path = [...path, e.to]; got = [...got, ...e.collects.map(c => c.name)]; } else pos = { ...pos, heading: e.to }; }
      setTrail(path); setCollected(got); finish(r, pos); return;
    }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, pos); return; }
      setLine(e.line);
      setMoving(e.type === 'move');
      const span = e.type === 'move' ? Math.hypot(e.to.x - e.from.x, e.to.y - e.from.y) / MOVE_SPEED : Math.abs(e.to - e.from) / TURN_SPEED;
      const f = Math.min(1, (now - began) / (Math.max(0.15, span) * 1000 / speed));
      if (e.type === 'move') {
        setPose({ x: e.from.x + (e.to.x - e.from.x) * f, y: e.from.y + (e.to.y - e.from.y) * f, heading: pos.heading });
        const now_ = e.collects.filter(c => c.at <= f && !got.includes(c.name)).map(c => c.name);
        if (now_.length) { got = [...got, ...now_]; setCollected(got); void sound.play('star'); }
      } else setPose({ ...pos, heading: e.from + (e.to - e.from) * f });
      if (f >= 1) {
        pos = e.type === 'move' ? { ...pos, ...e.to } : { ...pos, heading: e.to };
        if (e.type === 'move') { path = [...path, e.to]; setTrail(path); }
        if (e.type === 'move') void sound.play('move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  // Ruler: from Byte to the nearest bolt still needed, or to the dock.
  const target = (() => {
    const left = level.things.filter(t => t.kind === 'bolt' && !collected.includes(t.name)).sort((a, b) => Math.hypot(a.x - pose.x, a.y - pose.y) - Math.hypot(b.x - pose.x, b.y - pose.y));
    const needed = (level.boltsNeeded ?? level.things.filter(t => t.kind === 'bolt').length) - collected.length;
    const to: Point | undefined = needed > 0 ? left[0] : level.things.find(t => t.kind === 'dock');
    return to ? { to, steps: Math.round(Math.hypot(to.x - pose.x, to.y - pose.y)) } : null;
  })();
  const index = levels.findIndex(l => l.id === level.id);
  const failed = result && result.status !== 'win';
  const won = result?.status === 'win';
  const names = useMemo(() => [...new Set(['bolt', ...level.things.map(t => t.name)])].filter(n => n !== 'bolt' || level.things.some(t => t.kind === 'bolt')), [level]);

  return <div className="adv-level">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage" aria-label="Stage" ref={stageRef}>
        <Stage level={level} pose={pose} collected={collected} effect={effect} ruler={showRuler && !playing ? target : null} trail={trail} walking={moving} />
        <div className="adv-stage-tools">
          <button aria-pressed={showRuler} aria-label="Ruler" title="Ruler" onClick={() => setShowRuler(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 17L17 3l4 4L7 21z" /><path d="M7 13l2 2M10 10l2 2M13 7l2 2" /></svg></button>
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <ByteFace mood="happy" className="adv-win-byte" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Byte is charged!</h2>
            <p>Solved in {result.statements} {unit}{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect route!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="byte" names={names} code={code} onCode={onCode} playing={playing} failed={!!failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice={explorer ? 'auto' : 'tap'} blocksOnly={explorer} onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
