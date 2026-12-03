// Level screen for side-view worlds (Looping Jungle, with Gigi). Same layout as Robot City:
// the scene fills the left, the shared code panel sits on the right.
import { useEffect, useMemo, useRef, useState } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import CodePanel, { GigiFace } from './CodePanel';
import SideStage, { type GigiPose, type SideScene } from './SideStage';
import { runSide } from './sideRunner';
import type { RunResult, SideEvent, SideLevel, SideResult } from './types';

type Props = { level: SideLevel; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void; explorer?: boolean };

const WALK_SPEED = 3.2; // columns per second at 1x
const DURATION = { jump: .65, climb: .8, pick: .5, drop: .5, plank: .55 } as const;
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#7fd16b', '#f26b5e', '#ffb12e', '#fff'][i % 6], (i % 6) * 0.12]);
const freshScene = (level: SideLevel): SideScene => ({ leaves: [], planks: new Map(), fruit: level.tree?.fruit ?? 0, carrying: 0, basket: 0, burst: null, flying: 0 });
const startPose = (level: SideLevel): GigiPose => ({ x: level.start, y: level.cols[level.start].h, lift: 0, mood: 'idle' });

/** The scene after an event has finished. */
function apply(scene: SideScene, e: SideEvent, level: SideLevel): SideScene {
  if (e.type === 'pick') return { ...scene, fruit: scene.fruit - 1, carrying: e.count, flying: 0 };
  if (e.type === 'drop') return { ...scene, carrying: 0, basket: e.count };
  if (e.type === 'plank') { const planks = new Map(scene.planks); planks.set(e.at, heightAt(scene, level, e.at - 1)); return { ...scene, planks }; }
  const got = 'leaves' in e ? e.leaves : [];
  return { ...scene, leaves: [...scene.leaves, ...got.filter(l => !scene.leaves.includes(l))] };
}
const heightAt = (scene: SideScene, level: SideLevel, c: number) => level.cols[c]?.h || scene.planks.get(c) || 0;

export default function JungleLevelScreen({ level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext, explorer = false }: Props) {
  const unit = explorer ? 'block' : 'line';
  const [pose, setPose] = useState<GigiPose>(startPose(level));
  const [scene, setScene] = useState<SideScene>(freshScene(level));
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<SideResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ruler, setRuler] = useState(true);
  const [fast, setFast] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const stageRef = useRef<HTMLElement>(null), sayRef = useRef<HTMLDivElement>(null);
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setPose(startPose(level)); setScene(freshScene(level)); setLine(null); setResult(null); };
  const finish = (r: SideResult, last: GigiPose) => {
    setPlaying(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r);
    const end = r.events.at(-1), bad = end && 'end' in end && end.end !== 'ok' ? end.end : null;
    setPose({ ...last, lift: 0, mood: r.status === 'win' ? 'cheer' : bad === 'fall' ? 'fall' : bad === 'bump' || bad === 'edge' ? 'bump' : 'idle' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = runSide(level, code);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true); reveal(stageRef.current);
    let s = freshScene(level), i = 0, began = performance.now(), at = startPose(level);
    const speed = fast ? 2.4 : 1;
    if (reducedMotion()) {
      for (const e of r.events) { s = apply(s, e, level); if ('to' in e) at = { ...at, x: e.to.x, y: e.to.h }; }
      setScene(s); finish(r, at); return;
    }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, at); return; }
      setLine(e.line);
      const span = e.type === 'walk' ? Math.max(.25, Math.abs(e.to.x - e.from.x) / WALK_SPEED) : DURATION[e.type];
      const f = Math.min(1, (now - began) / (span * 1000 / speed));
      if (e.type === 'walk') {
        const x = e.from.x + (e.to.x - e.from.x) * f, under = e.end === 'fall' && f > .8 ? -.5 * (f - .8) / .2 : heightAt(s, level, Math.round(x)) || e.from.h;
        setPose({ x, y: under, lift: e.from.x !== e.to.x ? Math.abs(Math.sin(f * Math.PI * Math.max(1, Math.abs(e.to.x - e.from.x)) * 2)) * 6 : 0, mood: 'walk' });
      } else if (e.type === 'jump') {
        const still = e.end === 'bump' || e.end === 'edge';
        const x = still ? e.from.x + .35 * Math.sin(f * Math.PI) : e.from.x + (e.to.x - e.from.x) * f;
        const y = e.end === 'fall' ? e.from.h + (-.5 - e.from.h) * f : e.from.h + (e.to.h - e.from.h) * f;
        setPose({ x, y, lift: Math.sin(f * Math.PI) * UNIT_LIFT, mood: 'jump' });
        if (f >= .5 && e.leaves.some(l => !s.leaves.includes(l))) { s = { ...s, leaves: [...s.leaves, ...e.leaves] }; setScene(s); void sound.play('star'); }
      } else if (e.type === 'climb') {
        const up = Math.min(1, f / .75), over = Math.max(0, (f - .75) / .25);
        setPose({ x: e.from.x + .3 * up + (e.to.x - e.from.x - .3) * over, y: e.from.h + (e.to.h - e.from.h) * up, lift: 0, mood: 'climb' });
      } else {
        setPose(p => ({ ...p, lift: Math.sin(f * Math.PI) * 10, mood: 'work' }));
        if (e.type === 'pick' && f < 1) setScene(sc => sc.flying ? sc : { ...sc, flying: 1, fruit: Math.max(0, sc.fruit - 1) });
      }
      if (f >= 1) {
        if (e.type === 'pick') s = { ...s, fruit: s.fruit - 1, carrying: e.count, flying: 0 };
        else s = apply(s, e, level);
        setScene(s);
        if ('to' in e) at = { x: e.to.x, y: e.to.h, lift: 0, mood: 'idle' };
        if ('leaves' in e && e.leaves.length && e.type !== 'jump') void sound.play('star');
        else void sound.play('move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const failed = !!result && result.status !== 'win';
  const won = result?.status === 'win';
  return <div className="adv-level adv-level-jungle">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-side" aria-label="Stage" ref={stageRef}>
        <SideStage level={level} pose={pose} scene={scene} ruler={ruler && !playing} />
        <div className="adv-stage-tools">
          <button aria-pressed={ruler} aria-label="Column counter" title="Column counter" onClick={() => setRuler(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 17L17 3l4 4L7 21z" /><path d="M7 13l2 2M10 10l2 2M13 7l2 2" /></svg></button>
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <GigiFace className="adv-win-gigi" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Golden leaf found!</h2>
            <p>Solved in {result.statements} {unit}{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect route!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <CodePanel level={level} hero="gigi" names={[]} code={code} onCode={onCode} playing={playing} failed={failed} won={won} message={result ? result.message : null} line={line} sayRef={sayRef}
        voice={explorer ? 'auto' : 'tap'} blocksOnly={explorer} onRun={play} onReset={reset} onHint={onHint} onEdited={() => { if (result) { setResult(null); setLine(null); } }} />
    </main>
  </div>;
}
const UNIT_LIFT = 95;
