// Level screen for Luna's Potion Tower (Code Explorers, blocks only): the tower on the left, the
// shared code panel on the right. Runs the program, then plays it: each visitor walks up, the
// card shows each check (like "7 > 5 ✓"), and the potion flies from the cauldron.
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel from './CodePanel';
import LunaCard from './LunaCat';
import TowerStage, { freshTower, type TowerView } from './TowerStage';
import { POTIONS, runTower } from './towerRunner';
import type { RunResult, TowerLevel, TowerResult } from './types';

type Props = { level: TowerLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

/** Seconds for each event at normal speed. A give: the potion flies, the visitor reacts, then leaves. */
const DURATION = { arrive: .8, check: .9, give: 1.8 } as const;
const LAND_AT = .45, LEAVE_AT = .8;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#ff8a1e', '#f26b5e', '#c2407a', '#fff'][i % 6], (i % 6) * 0.12]);

/** "if stars > 5:" on the visitor's card reads "7 > 5"; else reads nothing. */
const checkText = (src: string, stars: number) => {
  const m = /^\s*(?:if|elif)\s+stars\s*(>=|<=|==|>|<)\s*(\d+)\s*:/.exec(src);
  return m ? `${stars} ${m[1] === '==' ? '=' : m[1]} ${m[2]}` : null;
};

export default function TowerLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [view, setView] = useState<TowerView>(() => freshTower(level));
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<TowerResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [fast, setFast] = useState(false);
  const frame = useRef(0), cueKey = useRef(1);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setView(v => ({ ...freshTower(level), glow: v.glow })); setLine(null); setResult(null); };
  const finish = (r: TowerResult, last: TowerView) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    setView({ ...last, flying: null });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const cue = (v: TowerView, i: number, name: 'walkIn' | 'happy' | 'sad' | 'leave'): TowerView => { const cues = [...v.cues]; cues[i] = { name, key: cueKey.current++ }; return { ...v, cues }; };
  const react = (v: TowerView, i: number, ok: boolean, potion: TowerView['held'][number]): TowerView => {
    const moods = [...v.moods], held = [...v.held];
    moods[i] = ok ? 'happy' : 'sad'; held[i] = potion;
    return cue({ ...v, moods, held, flying: null, check: null }, i, ok ? 'happy' : 'sad');
  };
  const lines = code.replace(/\r/g, '').split('\n');
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    cancelAnimationFrame(frame.current);
    setResult(null); setLine(null);
    const r = runTower(level, code);
    const start: TowerView = { ...freshTower(level), glow: view.glow };
    setView(start);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let v = start, i = 0, began = performance.now(), landed = false, left = false, brewed = false;
    const speed = fast ? 2.4 : 1;
    const settle = (e: TowerResult['events'][number]) => {
      if (e.type === 'arrive') { if (v.at !== e.i || i === 0) v = { ...cue(v, e.i, 'walkIn'), at: e.i, check: null }; }
      else if (e.type === 'check') { const text = checkText(lines[e.line - 1] ?? '', level.visitors[e.i].stars); v = { ...v, check: text ? { text, yes: e.result } : null }; }
      else { if (!landed) v = react(v, e.i, e.ok, e.potion); if (e.ok && !left) { const gone = [...v.gone]; gone[e.i] = true; v = cue({ ...v, gone }, e.i, 'leave'); } }
    };
    if (reducedMotion()) { for (const e of r.events) { landed = left = false; settle(e); } finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      if ('line' in e) setLine(e.line);
      const f = Math.min(1, (now - began) / (DURATION[e.type] * 1000 / speed));
      if (e.type === 'arrive' && v.at !== e.i) { v = { ...cue(v, e.i, 'walkIn'), at: e.i, check: null }; setView(v); }
      if (e.type === 'give') {
        if (!brewed) { brewed = true; v = { ...v, glow: v.glow + 1 }; }
        if (f < LAND_AT) setView({ ...v, flying: { potion: e.potion, f: f / LAND_AT } });
        else if (!landed) { landed = true; v = react(v, e.i, e.ok, e.potion); setView(v); void sound.play(e.ok ? 'star' : 'retry'); }
        if (f >= LEAVE_AT && e.ok && !left) { left = true; const gone = [...v.gone]; gone[e.i] = true; v = cue({ ...v, gone }, e.i, 'leave'); setView(v); }
      } else if (f === 0 || i === 0) setView(v);
      if (f >= 1) {
        settle(e); setView(v);
        if (e.type !== 'give') void sound.play('move');
        i++; began = now; landed = false; left = false; brewed = false;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-tower">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-reef adv-stage-tower" aria-label="Stage" ref={stageRef} style={{ '--reef-speed': fast ? 2.4 : 1 } as CSSProperties}>
        <TowerStage level={level} view={view} />
        <div className="adv-stage-tools">
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <LunaCard glow={1} className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Every potion is right!</h2>
            <p>Solved in {result.statements} block{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect spell!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="luna" names={POTIONS} facts={['stars']} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice="auto" blocksOnly onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
