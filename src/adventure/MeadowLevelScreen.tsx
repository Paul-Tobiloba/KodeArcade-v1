// Level screen for Sobo's Meadow (Code Creators, typed): the meadow on the left, the shared code
// panel on the right. Runs the program for every round, then plays it: night falls and the
// numbers change between rounds, and SOBO says each answer.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import MeadowStage, { freshMeadow, type MeadowView } from './MeadowStage';
import { SoboDrawing } from './NatureScene';
import { runMeadow } from './meadowRunner';
import type { MeadowLevel, MeadowResult, RunResult } from './types';

type Props = { level: MeadowLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

/** Seconds for each event at normal speed. */
const DURATION = { round: 1.4, say: 1.8 } as const;
const THINK = .4;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ff8a1e', '#f26b5e', '#c2407a', '#fff'][i % 6], (i % 6) * 0.12]);

export default function MeadowLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<MeadowView>(freshMeadow);
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<MeadowResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(freshMeadow()); setLine(null); setResult(null); };
  const finish = (r: MeadowResult, last: MeadowView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, talking: false });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  /** The meadow after an event has fully played. Night falls on every second round. */
  const settle = (v: MeadowView, e: MeadowResult['events'][number]): MeadowView =>
    e.type === 'round' ? { round: e.r, night: e.r % 2 === 1, bubble: null, talking: false } : { ...v, bubble: { text: e.value, ok: e.ok }, talking: false };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    cancelAnimationFrame(frame.current);
    setResult(null); setLine(null);
    const r = runMeadow(level, code);
    let v = freshMeadow();
    setView(v);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let i = 0, began = performance.now(), shown = false;
    const speed = fast ? 2.4 : 1;
    if (reducedMotion()) { for (const e of r.events) v = settle(v, e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      if ('line' in e) setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'round' && !shown) { shown = true; v = settle(v, e); setView(v); }
      else if (e.type === 'say') {
        if (f < THINK) setView({ ...v, bubble: { text: '…', ok: null }, talking: true });
        else if (!shown) { shown = true; v = settle(v, e); setView(v); void sound.play(e.ok ? 'star' : 'retry'); }
      }
      if (f >= 1) { v = settle(v, e); setView(v); i++; began = now; shown = false; }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-meadow">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-reef adv-stage-meadow" aria-label="Stage" ref={stageRef}>
        <MeadowStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <SoboDrawing className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>The farmer is happy!</h2>
            <p>Solved in {result.statements} line{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'Perfect maths!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="sobo" names={[]} facts={level.facts} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
