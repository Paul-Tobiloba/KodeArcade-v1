// Level screen for Treasure Grove (Nova the Squirrel). Same layout as the other worlds.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import GroveStage, { type GroveView } from './GroveStage';
import { runGrove } from './groveRunner';
import type { GroveLevel, GroveResult, RunResult } from './types';

type Props = { level: GroveLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

const DURATION = { round: .6, dig: .9, say: 1.1 } as const;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#e2865c', '#5fe3d0', '#c2407a', '#8ab4ff', '#fff'][i % 6], (i % 6) * 0.12]);
const fresh = (level: GroveLevel, round = 0): GroveView => ({ round, holes: [...level.rounds[round].holes], basket: [], at: null, walk: 1, digging: null, said: null, nova: 'idle' });

export function NovaFace({ className = 'adv-gigi-face' }: { className?: string }) {
  return <span className={`${className} adv-sprite-nova`} aria-hidden="true" />;
}

export default function GroveLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<GroveView>(fresh(level));
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<GroveResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const facts = useMemo(() => ['holes', ...(level.rounds.some(r => r.wanted) ? ['wanted'] : [])], [level]);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(fresh(level)); setLine(null); setResult(null); };
  const finish = (r: GroveResult, last: GroveView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, digging: null, nova: r.status === 'win' ? 'happy' : 'sad' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = runGrove(level, code);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = fresh(level), i = 0, began = performance.now();
    const speed = fast ? 2.6 : 1;
    const settle = (e: GroveResult['events'][number]): GroveView => e.type === 'round' ? fresh(level, e.r)
      : e.type === 'dig' ? { ...v, holes: v.holes.map((h, k) => k === e.at ? '' : h), basket: [...v.basket, e.item], at: e.at, walk: 1, digging: null, nova: 'idle' }
      : { ...v, said: { value: e.value, ok: e.ok }, nova: e.ok ? 'happy' : 'sad' };
    if (reducedMotion()) { for (const e of r.events) v = settle(e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      if (e.type !== 'round') setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'dig') {
        const from = v.at === null ? null : v.at;
        setView({ ...v, at: e.at, walk: from === e.at ? 1 : Math.min(1, f / .4), digging: f >= .4 ? { at: e.at, item: e.item, f: (f - .4) / .6 } : null, nova: 'work' });
      } else if (e.type === 'say') setView({ ...v, said: f > .3 ? { value: e.value, ok: e.ok } : null, nova: 'work' });
      else setView({ ...fresh(level, e.r) });
      if (f >= 1) {
        v = settle(e); setView(v);
        void sound.play(e.type === 'say' ? (e.ok ? 'star' : 'retry') : e.type === 'dig' ? 'star' : 'move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-grove">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-grove" aria-label="Stage" ref={stageRef}>
        <GroveStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <NovaFace className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Treasure found!</h2>
            <p>{level.rounds.length > 1 ? `${result.message} ` : ''}Solved in {result.statements} line{result.statements === 1 ? '' : 's'}.{result.stars === 5 ? '' : ` Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="nova" names={[]} facts={facts} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
