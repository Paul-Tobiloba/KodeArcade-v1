// Level screen for Lucky Coop (Code Explorers, blocks only): the coop on the left, the shared
// code panel on the right. Runs the program over every day, then plays it: each check of the
// repeat-until loop shows on a sign (like "4 > 5 ✗ lay"), each lay spins the lucky reel.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import { HenDrawing } from './LuckyHen';
import CoopStage, { freshCoop, type CoopView } from './CoopStage';
import { runCoop } from './coopRunner';
import type { CoopLevel, CoopResult, RunResult } from './types';

type Props = { level: CoopLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

/** Seconds for each event at normal speed. */
const DURATION = { day: 1, check: .7, lay: 1.2, carry: 1.2 } as const;
const SHOW_AT = .55;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ff8a1e', '#f26b5e', '#c2407a', '#fff'][i % 6], (i % 6) * 0.12]);

/** "while not eggs > 5:" shows as "4 > 5" (with the eggs in the basket right now). */
const checkText = (src: string, eggs: number) => {
  const m = /^\s*while\s+not\s+eggs\s*(>=|<=|==|>|<)\s*(\d+)\s*:/.exec(src);
  return m ? `${eggs} ${m[1] === '==' ? '=' : m[1]} ${m[2]}` : `eggs: ${eggs}`;
};

export default function CoopLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<CoopView>(() => freshCoop(level));
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<CoopResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(freshCoop(level)); setLine(null); setResult(null); };
  const finish = (r: CoopResult, last: CoopView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, carrying: null, reel: { ...last.reel, spinning: false }, oops: r.status !== 'win' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const lines = code.replace(/\r/g, '').split('\n');
  /** The coop after an event has fully played. */
  const settle = (v: CoopView, e: CoopResult['events'][number]): CoopView =>
    e.type === 'day' ? { ...v, day: e.d, eggs: e.eggs, carried: 0, reel: { spinning: false, n: null }, check: null, carrying: null }
      : e.type === 'check' ? { ...v, check: { text: checkText(lines[e.line - 1] ?? '', e.eggs), done: e.done } }
      : e.type === 'lay' ? { ...v, eggs: e.eggs, reel: { spinning: false, n: e.ok ? e.n : null }, check: null, oops: !e.ok }
      : { ...v, eggs: e.ok ? 0 : v.eggs, carried: v.carried + (e.ok ? 1 : 0), carrying: null, check: null, oops: !e.ok };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    cancelAnimationFrame(frame.current);
    setResult(null); setLine(null);
    const r = runCoop(level, code);
    let v = freshCoop(level);
    setView(v);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let i = 0, began = performance.now(), shown = false;
    // Day 1 plays at normal speed; later days replay the same idea with new luck, so they go twice as fast.
    let speed = fast ? 2.4 : 1, boosted = false;
    if (reducedMotion()) { for (const e of r.events) v = settle(v, e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      if ('line' in e) setLine(e.line);
      if (e.type === 'day' && e.d > 0 && !boosted) { boosted = true; speed *= 2; }
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'lay' && e.ok) {
        if (f < SHOW_AT) setView({ ...v, check: null, reel: { spinning: true, n: null } });
        else if (!shown) { shown = true; v = settle(v, e); setView(v); void sound.play('move'); }
      } else if (e.type === 'carry' && e.ok) setView({ ...v, eggs: 0, check: null, carrying: { eggs: v.eggs, f } });
      else if (e.type === 'day' && f === 0) setView(settle(v, e));
      else if (f === 0 || e.type === 'check') { if (!shown) { shown = true; v = settle(v, e); setView(v); } }
      if (f >= 1) {
        v = settle(v, e); setView(v);
        if (e.type === 'carry' && e.ok) void sound.play('star');
        i++; began = now; shown = false;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-coop">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-reef adv-stage-coop" aria-label="Stage" ref={stageRef}>
        <CoopStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <HenDrawing className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>{level.baskets ? 'Off to market!' : 'The basket is full!'}</h2>
            <p>Solved in {result.statements} block{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'Lucky you!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="lucky" names={[]} facts={['eggs']} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice="auto" blocksOnly onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
