// Little Coders level screen (Grades 1–2). No typing and almost no reading: the child taps big
// arrow buttons into a program bar, presses Play, and the world's hero moves. Instructions,
// hints and results are read aloud automatically (with a mute button). Each world plugs in an
// engine: its rules, its stage, its hero and how the hero moves between squares.
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import { ARROW_WORDS, MAX_SLOTS } from './tileRunner';
import { starsFor } from './runner';
import { flatten, LOOP, parseSteps, serialize, tileCount } from './kidProgram';
import { guideFor } from './levels/guides';
import { canSpeak, onVoiceChange, setVoice, speak, stopSpeaking, voiceOn } from './speech';
import type { Arrow, KidLevel, RunResult, Step, TileEvent, TileResult } from './types';

export type KidMood = 'idle' | 'hop' | 'bump' | 'cheer' | 'sad';
export type KidView = { got: number[]; mood: KidMood };
export type KidEngine<L extends KidLevel, V extends KidView> = {
  run: (level: L, program: Arrow[]) => TileResult;
  start: (level: L) => V;
  /** Where the hero is part-way (f from 0 to 1) through an arrow. */
  during: (level: L, v: V, e: TileEvent, f: number) => V;
  Stage: ComponentType<{ level: L; view: V }>;
  face: (mood: 'normal' | 'happy' | 'sad', className?: string) => ReactNode;
  win: string;
};
type Props<L extends KidLevel, V extends KidView> = { engine: KidEngine<L, V>; level: L; levels: { id: string }[]; worldName: string; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: Pick<RunResult, 'status' | 'stars'>) => void; onHint: () => void; onExit: () => void; onNext: () => void };

const ICON: Record<Arrow, string> = { R: 'M5 12h12M12 6l6 6-6 6', L: 'M19 12H7M12 6l-6 6 6 6', UR: 'M6 18L17 7M8 7h9v9', UL: 'M18 18L7 7M16 7H7v9', U: 'M12 19V7M6 12l6-6 6 6', D: 'M12 5v12M6 12l6 6 6-6',
  G: 'M8 12V6.5a1.5 1.5 0 013 0V11M11 10V5a1.5 1.5 0 013 0v5M14 10.5V6.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-.5a5.5 5.5 0 01-4.6-2.5L4.6 14a1.5 1.5 0 012.4-1.8L8 13.5', Y: '' };
const COLOR: Record<Arrow, string> = { R: '#2f6fd6', L: '#e07a1f', UR: '#13b39f', UL: '#c2407a', U: '#7a3fd1', D: '#d0392b', G: '#b5651d', Y: '#1f8f4e' };
const SYMBOL: Record<string, Arrow> = { '→': 'R', '←': 'L', '↗': 'UR', '↖': 'UL', '↑': 'U', '↓': 'D' };
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#6d4aff', '#f26b5e', '#5fe3d0', '#fff'][i % 6], (i % 6) * 0.12]);

export function ArrowIcon({ a, size = 40 }: { a: Arrow; size?: number }) {
  // The choice tile: "if the banana is yellow" above a small grabbing hand.
  if (a === 'Y') return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <text x="1.5" y="9" fill="#fff" fontSize="9" fontWeight="800" fontFamily="Fredoka, sans-serif">if</text>
    <path d="M11.5 2.5c.5 5 4 8.5 10 9" fill="none" stroke="#6b4a00" strokeWidth="5.6" strokeLinecap="round" /><path d="M11.5 2.5c.5 5 4 8.5 10 9" fill="none" stroke="#ffd84a" strokeWidth="3.6" strokeLinecap="round" />
    <g transform="translate(7.4 12.6) scale(.5)"><path d={ICON.G} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></g>
  </svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[a]} /></svg>;
}

/** A plan drawn as tiles, with Repeat boxes, for hints and examples. */
function PlanPicture({ steps, size }: { steps: Step[]; size: number }) {
  return <div className="adv-hint-plan">{steps.map((st, k) => typeof st === 'string'
    ? <span key={k} style={{ background: COLOR[st] }}><ArrowIcon a={st} size={size} /></span>
    : <span key={k} className="adv-plan-loop"><em>Repeat ×{st.loop}</em>{st.body.map((a, j) => <span key={j} style={{ background: COLOR[a] }}><ArrowIcon a={a} size={size} /></span>)}</span>)}</div>;
}

export default function KidLevelScreen<L extends KidLevel, V extends KidView>({ engine, level, levels, worldName, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props<L, V>) {
  const Stage = engine.Stage;
  const program = useMemo(() => parseSteps(code), [code]);
  const setProgram = (p: Step[]) => onCode(serialize(p));
  const used = tileCount(program);
  // While a Repeat box is open, new arrows go inside it.
  const [open, setOpen] = useState<number | null>(null);
  const fresh = (): V => engine.start(level);
  const [view, setView] = useState<V>(fresh);
  const [running, setRunning] = useState<string | null>(null);
  const [result, setResult] = useState<TileResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [briefing, setBriefing] = useState(true);
  const [hintStep, setHintStep] = useState(0);
  const [voiceIsOn, setVoiceIsOn] = useState(voiceOn);
  const guide = useMemo(() => guideFor(level), [level]);
  const flat = useRef<{ slots: string[] }>({ slots: [] });
  const frame = useRef(0), letsGo = useRef<HTMLButtonElement>(null), stageRef = useRef<HTMLElement>(null);
  const sound = useMemo(() => new ByteSound(), []);
  const say = `${level.goal} ${guide.steps.map((s, k) => `Step ${k + 1}. ${s}`).join(' ')}`;
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => onVoiceChange(setVoiceIsOn), []);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); stopSpeaking(); }, [sound]);
  useEffect(() => { if (briefing) { letsGo.current?.focus(); speak(say); } }, [briefing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (hintStep === 1) speak(level.hint); else if (hintStep === 2) speak(guide.hint2); else if (hintStep === 3) speak('Here is a plan that works. Tap copy to use it.'); }, [hintStep]); // eslint-disable-line react-hooks/exhaustive-deps

  const arrowSay = (a: Arrow) => ARROW_WORDS[a].replace(/^\w/, c => c.toUpperCase());
  const box = open !== null && typeof program[open] === 'object' ? program[open] as Exclude<Step, Arrow> : null;
  const full = used >= MAX_SLOTS || (!!box && box.body.length >= LOOP.body);
  const edit = (next: Step[]) => { if (result) setResult(null); setProgram(next); };
  // Bug Workshop: tap a tile to choose it, then tap an arrow to swap it in.
  const [picked, setPicked] = useState<string | null>(null);
  const swap = (key: string, a: Arrow) => {
    const [k, j] = key.split('.').map(Number);
    edit(program.map((s, i) => i !== k ? s : typeof s === 'string' ? a : { ...s, body: s.body.map((b, bi) => bi === j ? a : b) }));
    setPicked(null); void sound.play('move'); speak(`Swapped for ${ARROW_WORDS[a]}.`);
  };
  const add = (a: Arrow) => {
    if (playing) return;
    if (picked) return swap(picked, a);
    if (full) return;
    edit(box ? program.map((s, k) => k === open ? { ...box, body: [...box.body, a] } : s) : [...program, a]);
    void sound.play('move');
  };
  const addLoop = () => { if (playing || used + 1 >= MAX_SLOTS) return; edit([...program, { loop: 2, body: [] }]); setOpen(program.length); speak('Repeat box. Now tap the arrows to repeat.'); };
  const remove = (k: number, j?: number) => {
    if (playing) return;
    if (j === undefined) { edit(program.filter((_, i) => i !== k)); setOpen(null); return; }
    edit(program.map((s, i) => i === k && typeof s === 'object' ? { ...s, body: s.body.filter((_, b) => b !== j) } : s));
  };
  const times = (k: number, d: number) => { if (playing) return; edit(program.map((s, i) => i === k && typeof s === 'object' ? { ...s, loop: Math.max(LOOP.min, Math.min(LOOP.max, s.loop + d)) } : s)); };
  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setRunning(null); setView(fresh()); setResult(null); };
  const finish = (r: TileResult, last: V) => {
    setPlaying(false); setRunning(r.status === 'win' || !r.line ? null : flat.current.slots[r.line - 1] ?? null); setResult(r);
    setView({ ...last, lift: 0, mood: r.status === 'win' ? 'cheer' : r.events.at(-1)?.ok === false ? 'bump' : 'sad' });
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    speak(r.message);
    onResult(code, r);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock(); stopSpeaking();
    reset();
    setOpen(null);
    const empty = program.findIndex(s => typeof s === 'object' && !s.body.length);
    const { arrows, slots } = flatten(program);
    flat.current = { slots };
    const raw = engine.run(level, arrows);
    // Stars count plan tiles (a Repeat box and what is in it), not the hops it makes.
    const r: TileResult = empty >= 0 ? { ...raw, status: 'fail', message: 'The Repeat box is empty. Put some arrows inside it.', events: [], stars: 0 }
      : { ...raw, statements: used, stars: raw.status === 'win' ? starsFor({ target: level.target }, used) : 0 };
    if (!r.events.length) { finish(r, fresh()); return; }
    setPlaying(true);
    stageRef.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    let v = fresh(), i = 0, began = performance.now();
    if (reducedMotion()) { for (const e of r.events) v = { ...engine.during(level, v, e, 1), got: [...v.got, ...e.got] }; finish(r, v); return; }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, v); return; }
      setRunning(slots[e.i] ?? null);
      const f = Math.min(1, (now - began) / 550);
      setView({ ...engine.during(level, v, e, f), mood: 'hop' });
      if (f >= 1) {
        v = { ...engine.during(level, v, e, 1), got: [...v.got, ...e.got] }; setView(v);
        void sound.play(e.got.length ? 'star' : 'move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const index = levels.findIndex(l => l.id === level.id);
  const won = result?.status === 'win', failed = !!result && !won;
  return <div className="adv-level adv-level-tiles">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">{worldName} · {level.kind === 'skill' ? 'Challenge' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage adv-stage-tiles" aria-label="Stage" ref={stageRef}>
        <Stage level={level} view={view} />
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            {engine.face('happy', 'adv-win-byte')}
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>{engine.win}</h2>
            <p>{result.stars === 5 ? 'Perfect! The shortest plan.' : `You did it! Can you do it with ${level.target} arrows?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next</button> : <button className="adv-primary" onClick={onExit}>Map</button>}</div>
          </div>
        </div>}
      </section>
      <section className="adv-kid" aria-label="Plan">
        <div className={`adv-kid-goal${failed ? ' adv-mission-oops' : won ? ' adv-mission-win' : ''}`} role="status">
          {engine.face(failed ? 'sad' : won ? 'happy' : 'normal')}
          <p>{playing ? 'Off we go!' : result ? result.message : level.goal}</p>
          <div className="adv-kid-goal-tools">
            {canSpeak() && <button className="adv-mission-help" onClick={() => speak(result ? result.message : say, true)} aria-label="Read aloud" title="Read aloud"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" /></svg></button>}
            {canSpeak() && <button className="adv-mission-help" onClick={() => setVoice(!voiceIsOn)} aria-pressed={!voiceIsOn} aria-label={voiceIsOn ? 'Mute the voice' : 'Turn the voice back on'} title={voiceIsOn ? 'Mute' : 'Unmute'}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4z" />{voiceIsOn ? <path d="M15.5 8.5a5 5 0 010 7" /> : <path d="M16 9l6 6M22 9l-6 6" />}</svg></button>}
            <button className="adv-mission-help" onClick={() => setBriefing(true)} aria-label="Show the mission again" title="Mission">?</button>
          </div>
        </div>
        <h2 className="adv-kid-label">Your plan <span className="adv-kid-left">{MAX_SLOTS - used} tile{MAX_SLOTS - used === 1 ? '' : 's'} left</span></h2>
        <ol className="adv-slots" aria-label={`Plan: ${used} of ${MAX_SLOTS} tiles. Tap a tile in the plan to take it out.`}>
          {program.map((st, k) => {
            const tile = (a: Arrow, key: string, label: string, onTap: () => void) => level.fix
              ? <span key={key} className="adv-slot-wrap"><button className={`adv-slot adv-slot-full${picked === key ? ' adv-slot-picked' : ''}${running === key ? (failed && !playing ? ' adv-slot-bad' : ' adv-slot-now') : ''}`} style={{ background: COLOR[a] }} onClick={e => { e.stopPropagation(); setPicked(picked === key ? null : key); if (picked !== key) speak('Now tap the right arrow to swap it.'); }} disabled={playing} aria-pressed={picked === key} aria-label={`${label}: ${ARROW_WORDS[a]}. Tap to choose it, then tap the right arrow.`}><ArrowIcon a={a} size={34} /></button>
                {picked === key && !playing && <button className="adv-slot-out" onClick={e => { e.stopPropagation(); setPicked(null); onTap(); }} aria-label="Take this arrow out">×</button>}</span>
              : <button key={key} className={`adv-slot adv-slot-full${running === key ? (failed && !playing ? ' adv-slot-bad' : ' adv-slot-now') : ''}`} style={{ background: COLOR[a] }} onClick={onTap} disabled={playing} aria-label={`${label}: ${ARROW_WORDS[a]}. Tap to take it out.`}><ArrowIcon a={a} size={34} /></button>;
            if (typeof st === 'string') return <li key={k}>{tile(st, String(k), `${k + 1}`, () => remove(k))}</li>;
            const isOpen = open === k;
            return <li key={k} className={`adv-loop${isOpen ? ' adv-loop-open' : ''}`} onClick={() => !playing && setOpen(k)}>
              <div className="adv-loop-top">
                <svg className="adv-loop-icon" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3" /></svg>
                <span className="adv-loop-word">Repeat</span>
                <div className="adv-loop-count" role="group" aria-label="How many times">
                  <button onClick={e => { e.stopPropagation(); times(k, -1); }} disabled={playing || st.loop <= LOOP.min} aria-label="Fewer times">−</button>
                  <strong>{st.loop} times</strong>
                  <button onClick={e => { e.stopPropagation(); times(k, 1); }} disabled={playing || st.loop >= LOOP.max} aria-label="More times">+</button>
                </div>
                <button className="adv-loop-bin" onClick={e => { e.stopPropagation(); remove(k); }} disabled={playing} aria-label="Take out the Repeat block" title="Take out"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg></button>
              </div>
              <div className="adv-loop-mouth">
                {st.body.map((a, j) => tile(a, `${k}.${j}`, `Repeat block arrow ${j + 1}`, () => remove(k, j)))}
                {Array.from({ length: LOOP.body - st.body.length }, (_, j) => <span key={`e${j}`} className={`adv-slot adv-slot-in${isOpen && j === 0 ? ' adv-slot-next' : ''}`} aria-hidden="true">{isOpen && j === 0 ? '+' : ''}</span>)}
              </div>
              <div className="adv-loop-bottom">{isOpen && !playing ? <button className="adv-loop-done" onClick={e => { e.stopPropagation(); setOpen(null); }}>Done</button> : <span className="adv-loop-tap">{playing ? '' : 'Tap to change'}</span>}</div>
            </li>;
          })}
          {/* Empty tiles show where the next arrows go; with a Repeat block, one row is enough. */}
          {Array.from({ length: Math.min(Math.max(0, MAX_SLOTS - used), program.some(x => typeof x === 'object') ? 4 : MAX_SLOTS) }, (_, k) => <li key={`e${k}`}><span className="adv-slot" aria-hidden="true">{used + k + 1}</span></li>)}
        </ol>
        <h2 className="adv-kid-label">Tap to add</h2>
        <div className="adv-arrows">{level.arrows.map(a => <button key={a} className="adv-arrow" style={{ background: COLOR[a] }} onClick={() => add(a)} disabled={playing || (full && !picked)} aria-label={box ? `${arrowSay(a)}, inside the Repeat box` : arrowSay(a)} title={arrowSay(a)} onFocus={() => speak(arrowSay(a))}><ArrowIcon a={a} size={52} /></button>)}
          {level.loops && <button className="adv-arrow adv-arrow-loop" onClick={addLoop} disabled={playing || used + 1 >= MAX_SLOTS || open !== null} aria-label="Repeat box" title="Repeat" onFocus={() => speak('Repeat')}><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3" /></svg><span>Repeat</span></button>}
        </div>
        {box && <p className="adv-kid-note">Arrows now go inside Repeat. Tap Done when ready.</p>}
        {picked && <p className="adv-kid-note">Now tap the right arrow to swap it in, or × to take it out.</p>}
        {hintStep > 0 && <div className="adv-hint adv-kid-hint" role="note">
          <div className="adv-hint-head"><strong>Help {hintStep} of 3</strong><button className="adv-hint-close" onClick={() => setHintStep(0)} aria-label="Close help">×</button></div>
          {hintStep < 3 ? <p>{hintStep === 1 ? level.hint : guide.hint2}</p> : <><p>Here is a plan that works:</p><PlanPicture steps={level.solution} size={24} /></>}
          <div className="adv-hint-actions">
            {hintStep < 3 && <button onClick={() => setHintStep(hintStep + 1)}>More help</button>}
            {hintStep === 3 && <button onClick={() => { setProgram(level.solution); setOpen(null); setHintStep(0); setResult(null); }}>Copy this plan</button>}
            <button className="adv-hint-ok" onClick={() => setHintStep(0)}>OK</button>
          </div>
        </div>}
        <div className="adv-run-row adv-kid-run">
          <button className="adv-round" aria-label="Help" title="Help" onClick={() => { if (!hintStep) onHint(); setHintStep(s => Math.max(1, s)); }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" /></svg></button>
          <button className="adv-round" aria-label={level.fix ? 'Start over with the first plan' : 'Clear the plan'} title={level.fix ? 'Start over' : 'Clear'} onClick={() => { reset(); setPicked(null); setOpen(null); setProgram(level.fix ? parseSteps(level.starter) : []); }} disabled={playing}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg></button>
          <button className={`adv-run adv-kid-play${playing ? ' adv-run-stop' : used && !result ? ' adv-kid-ready' : ''}`} onClick={play} aria-label={playing ? 'Stop' : 'Play'}><svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5A1 1 0 007 4.5z" />}</svg>{playing ? 'Stop' : 'Play'}</button>
        </div>
      </section>
    </main>
    {briefing && <div className="adv-brief" role="dialog" aria-modal="true" aria-labelledby="adv-kid-brief" onKeyDown={e => { if (e.key === 'Escape') { setBriefing(false); stopSpeaking(); } }}>
      <div className="adv-brief-card adv-kid-brief">
        <div className="adv-brief-head">{engine.face('happy')}<div><span className="adv-brief-eyebrow">Your mission</span><h2 id="adv-kid-brief">{level.goal}</h2></div></div>
        <ol className="adv-brief-steps">{guide.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
        {guide.example && <div className="adv-brief-example adv-kid-example"><PlanPicture steps={parseSteps(guide.example.code.replace(/[→←↗↖↑↓]/g, c => SYMBOL[c]))} size={30} /><p>{guide.example.says}</p></div>}
        <div className="adv-brief-actions">{canSpeak() && <button className="adv-brief-listen" onClick={() => speak(say, true)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" /></svg>Listen</button>}
          <button ref={letsGo} className="adv-brief-go" onClick={() => { setBriefing(false); stopSpeaking(); }}>Let's go!</button></div>
      </div>
    </div>}
  </div>;
}
