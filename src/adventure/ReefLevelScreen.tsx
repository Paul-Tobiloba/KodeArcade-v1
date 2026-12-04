// Level screen for Coral Reef (Code Explorers, blocks only): the reef on the left, the shared
// code panel on the right. Runs the program, then plays its events: a set fills the variable
// box, a feed drops pellets for the fish at the front, which eats and swims away.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import ReefStage, { freshReef, type ReefView } from './ReefStage';
import { FishDrawing } from './ReefFish';
import { runReef } from './reefRunner';
import type { ReefLevel, ReefResult, RunResult } from './types';

type Props = { level: ReefLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

/** Seconds for each event at normal speed. A feed: pellets fall, the fish eats, then swims off. */
const DURATION = { set: .7, feed: 2 } as const;
const EAT_AT = .5, LEAVE_AT = .8;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ff8a1e', '#f26b5e', '#c2407a', '#fff'][i % 6], (i % 6) * 0.12]);

export default function ReefLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<ReefView>(() => freshReef(level));
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<ReefResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(v => ({ ...freshReef(level), eats: v.eats })); setLine(null); setResult(null); };
  const finish = (r: ReefResult, last: ReefView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, drop: null });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  /** The reef after an event has fully played. */
  const settle = (v: ReefView, e: ReefResult['events'][number]): ReefView => {
    if (e.type === 'set') return { ...v, vars: { ...v.vars, [e.name]: e.value }, changed: { name: e.name, key: (v.changed?.key ?? 0) + 1 } };
    const moods = [...v.moods], eats = [...v.eats], gone = [...v.gone];
    // A fish only eats the right amount; a wrong amount leaves it sad (eating would cheer it up).
    moods[e.i] = e.ok ? 'full' : 'sad'; if (e.ok) eats[e.i]++;
    if (e.ok) gone[e.i] = true;
    return { ...v, drop: null, moods, eats, gone, at: e.ok ? e.i + 1 : v.at };
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    cancelAnimationFrame(frame.current);
    setResult(null); setLine(null);
    const r = runReef(level, code);
    const start: ReefView = { ...freshReef(level), eats: view.eats };
    setView(start);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = start, i = 0, began = performance.now(), ate = false;
    const speed = fast ? 2.4 : 1;
    if (reducedMotion()) { for (const e of r.events) v = settle(v, e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'feed') {
        // Pellets fall, the fish eats (once), then a happy fish swims away and the next one comes.
        if (f >= EAT_AT && !ate) { ate = true; const moods = [...v.moods], eats = [...v.eats]; moods[e.i] = e.ok ? 'full' : 'sad'; if (e.ok) eats[e.i]++; v = { ...v, moods, eats }; void sound.play(e.ok ? 'star' : 'retry'); }
        setView({ ...v, drop: f < EAT_AT ? { n: e.amount, f: f / EAT_AT } : null, ...(f >= LEAVE_AT && e.ok ? { gone: v.gone.map((g, k) => g || k === e.i), at: e.i + 1 } : {}) });
      } else if (f === 0 || i === 0) setView(v);
      if (f >= 1) {
        if (e.type === 'feed') { const { moods, eats } = v; v = { ...settle(v, e), moods, eats }; }
        else { v = settle(v, e); void sound.play('move'); }
        setView(v); i++; began = now; ate = false;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-reef">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-reef" aria-label="Stage" ref={stageRef} style={{ '--reef-speed': fast ? 2.4 : 1 } as CSSProperties}>
        <ReefStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <FishDrawing mood="full" className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Every fish is full!</h2>
            <p>Solved in {result.statements} block{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect feeding!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="finn" names={[]} facts={[]} variables={level.variables} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice="auto" blocksOnly onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
