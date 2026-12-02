// Level screen for Game Lab (Pip the Parrot's arcade). Same layout as the other worlds.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import ArcadeStage, { type ArcadeView } from './ArcadeStage';
import { runArcade } from './arcadeRunner';
import { parse } from './language';
import type { ArcadeLevel, ArcadeResult, RunResult } from './types';

type Props = { level: ArcadeLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

const DURATION = { frame: .38, variant: .8 } as const;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#ffe28c', '#5fe3d0', '#ff5fa8', '#6d4aff', '#ef5350', '#fff'][i % 6], (i % 6) * 0.12]);
const fresh = (): ArcadeView => ({ frame: null, variants: [], script: 0, pip: 'idle' });

export function PipFace({ className = 'adv-gigi-face' }: { className?: string }) {
  return <span className={`${className} adv-sprite-pip`} aria-hidden="true" />;
}

export default function ArcadeLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<ArcadeView>(fresh());
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<ArcadeResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const facts = useMemo(() => Object.keys(level.objects), [level]);
  const known = useMemo(() => new Map(level.prelude ? parse(level.prelude, [], ['def', 'return', 'if', 'else', 'elif', 'set', 'for'], facts).flatMap(s => s.k === 'def' ? [[s.name, s.params.length] as const] : []) : []), [level, facts]);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(fresh()); setLine(null); setResult(null); };
  const finish = (r: ArcadeResult, last: ArcadeView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, pip: r.status === 'win' ? 'happy' : 'sad' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = runArcade(level, code);
    if (r.status === 'error' || !r.events.length) { setResult(r); setLine(r.line ?? null); void sound.play(r.status === 'win' ? 'success' : 'retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = fresh(), i = 0, shown = -1, began = performance.now();
    const speed = fast ? 3 : 1;
    const settle = (e: ArcadeResult['events'][number]): ArcadeView => e.type === 'frame' ? { ...v, frame: e, script: e.script, pip: 'work' } : { ...v, variants: [...v.variants, e], pip: e.ok ? 'happy' : 'sad' };
    if (reducedMotion()) { for (const e of r.events) v = settle(e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (shown !== i) { shown = i; v = settle(e); setView(v); if (e.type === 'frame' && e.line) setLine(e.line); }
      if (f >= 1) { void sound.play(e.type === 'variant' ? (e.ok ? 'star' : 'retry') : 'move'); i++; began = now; }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-arcade">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-arcade" aria-label="Stage" ref={stageRef}>
        <ArcadeStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <PipFace className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>{level.mode === 'tests' ? 'Bugs caught!' : 'Game on!'}</h2>
            <p>{result.message} Solved in {result.statements} line{result.statements === 1 ? '' : 's'}.{result.stars === 5 ? '' : ` Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="pip" names={[]} facts={facts} known={known} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
