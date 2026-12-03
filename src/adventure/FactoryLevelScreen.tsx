// Level screen for Function Factory (Fix the Fox's workshop). Same layout as the other worlds.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import FactoryStage, { type FactoryView } from './FactoryStage';
import { factoryWords, runFactory } from './factoryRunner';
import type { FactoryLevel, FactoryResult, RunResult } from './types';

type Props = { level: FactoryLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void; explorer?: boolean };

const DURATION = { call: .3, place: .45, paint: .45, pack: 1.1 } as const;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ef5350', '#3d7fd6', '#3fae55', '#fff'][i % 6], (i % 6) * 0.12]);
const fresh = (): FactoryView => ({ toy: { parts: [], color: null }, packed: 0, flying: null, painting: null, shipping: null, failed: null, fix: 'idle' });

export function FixFace({ className = 'adv-gigi-face' }: { className?: string }) {
  return <span className={`${className} adv-sprite-fix`} aria-hidden="true" />;
}

export default function FactoryLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext, explorer = false }: Props) {
  const unit = explorer ? 'block' : 'line';
  const [view, setView] = useState<FactoryView>(fresh());
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<FactoryResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const words = useMemo(() => factoryWords(level), [level]);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(fresh()); setLine(null); setResult(null); };
  const finish = (r: FactoryResult, last: FactoryView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    const bad = r.events.at(-1);
    setView({ ...last, flying: null, painting: null, shipping: null, failed: bad?.type === 'pack' && !bad.ok ? bad.i : null, fix: r.status === 'win' ? 'happy' : 'sad' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = runFactory(level, code, explorer);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = fresh(), i = 0, began = performance.now();
    const speed = fast ? 2.6 : 1;
    const settle = (e: FactoryResult['events'][number]): FactoryView => e.type === 'place' ? { ...v, toy: { ...v.toy, parts: [...v.toy.parts, e.part] }, flying: null, fix: 'work' }
      : e.type === 'paint' ? { ...v, toy: { ...v.toy, color: e.color }, painting: null, fix: 'work' }
      : e.type === 'pack' ? (e.ok ? { ...v, toy: { parts: [], color: null }, packed: v.packed + 1, shipping: null, fix: 'happy' } : { ...v, toy: e.toy, shipping: null, failed: e.i, fix: 'sad' })
      : { ...v, fix: 'think' };
    if (reducedMotion()) { for (const e of r.events) v = settle(e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'place') setView({ ...v, flying: { part: e.part, f }, fix: 'work' });
      else if (e.type === 'paint') setView({ ...v, painting: { color: e.color, f }, fix: 'work' });
      else if (e.type === 'pack') setView({ ...v, shipping: e.ok ? { f, ok: true, toy: e.toy } : f < .5 ? { f, ok: false, toy: e.toy } : null, fix: 'work' });
      else setView({ ...v, fix: 'think' });
      if (f >= 1) {
        v = settle(e); setView(v);
        void sound.play(e.type === 'pack' ? (e.ok ? 'star' : 'retry') : 'move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-factory">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-factory" aria-label="Stage" ref={stageRef}>
        <FactoryStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <FixFace className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Order complete!</h2>
            <p>Solved in {result.statements} {unit}{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect machine!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="fix" names={[]} facts={words} machines={level.machines} voice={explorer ? 'auto' : 'tap'} blocksOnly={explorer} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
