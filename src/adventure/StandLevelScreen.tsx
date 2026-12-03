// Level screen for Decision Jungle (Milo's smoothie stand) and Byte's Fix-it Shop (Code
// Explorers, blocks only). Same layout as the other worlds: the scene on the left, the shared
// code panel on the right.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import { ByteFace } from './ByteArt';
import ShopStage from './ShopStage';
import StandStage, { type StandView } from './StandStage';
import { FRUITS, runShop, runStand, TOOLS } from './standRunner';
import type { RunResult, ShopLevel, StandLevel, StandResult, Tool } from './types';

type Props = { level: StandLevel | ShopLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void; explorer?: boolean };

const DURATION = { arrive: .9, check: .35, add: .5, serve: 1.2 } as const;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ff8a1e', '#f26b5e', '#c2407a', '#fff'][i % 6], (i % 6) * 0.12]);
const fresh = (): StandView<string> => ({ at: 0, walking: 0, cup: [], flying: null, blending: false, served: null, milo: 'idle' });

export function MiloFace({ className = 'adv-gigi-face' }: { className?: string }) {
  return <span className={`${className} adv-sprite-milo`} aria-hidden="true" />;
}

export default function StandLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext, explorer = false }: Props) {
  const shop = level.view === 'shop';
  const unit = explorer ? 'block' : 'line';
  const [view, setView] = useState<StandView<string>>(fresh());
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<StandResult<string> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(fresh()); setLine(null); setResult(null); };
  const finish = (r: StandResult<string>, last: StandView<string>) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, flying: null, blending: false, milo: r.status === 'win' ? 'happy' : 'sad' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r: StandResult<string> = level.view === 'shop' ? runShop(level, code) : runStand(level, code);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = fresh(), i = 0, began = performance.now();
    const speed = fast ? 2.4 : 1;
    const settle = (e: StandResult<string>['events'][number]): StandView<string> => e.type === 'arrive' ? { ...v, at: e.i, walking: 0, cup: [], served: v.served, milo: 'idle' }
      : e.type === 'add' ? { ...v, cup: [...v.cup, e.item], flying: null, milo: 'work' }
      : e.type === 'serve' ? { ...v, blending: false, served: { i: e.i, ok: e.ok }, milo: e.ok ? 'happy' : 'sad' }
      : { ...v, milo: 'think' };
    if (reducedMotion()) { for (const e of r.events) v = settle(e); finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      if ('line' in e) setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'arrive') setView({ ...v, at: e.i, walking: e.i === 0 && f === 0 ? 1 : 1 - f, cup: [], served: v.served && f < .5 ? v.served : null, milo: 'idle' });
      else if (e.type === 'add') setView({ ...v, flying: { item: e.item, f }, milo: 'work' });
      else if (e.type === 'serve') setView({ ...v, blending: f < .45, served: f >= .45 ? { i: e.i, ok: e.ok } : null, milo: f >= .45 ? (e.ok ? 'happy' : 'sad') : 'work' });
      else setView({ ...v, milo: 'think' });
      if (f >= 1) {
        v = settle(e); setView(v);
        void sound.play(e.type === 'serve' ? (e.ok ? 'star' : 'retry') : e.type === 'add' ? 'move' : 'move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-stand">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className={`adv-stage ${shop ? 'adv-stage-shop' : 'adv-stage-stand'}`} aria-label="Stage" ref={stageRef}>
        {level.view === 'shop' ? <ShopStage level={level} view={view as StandView<Tool>} /> : <StandStage level={level} view={view as StandView} />}
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            {shop ? <ByteFace mood="happy" className="adv-win-byte" /> : <MiloFace className="adv-win-gigi" />}
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>{shop ? 'All fixed!' : 'Happy customers!'}</h2>
            <p>Solved in {result.statements} {unit}{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? (shop ? 'A perfect repair!' : 'A perfect recipe!') : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero={shop ? 'byte' : 'milo'} names={shop ? TOOLS : FRUITS} facts={level.view === 'shop' ? ['robot'] : level.facts} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice={explorer ? 'auto' : 'tap'} blocksOnly={explorer} onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
