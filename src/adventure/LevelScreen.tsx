import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import RewardStars from '../RewardStars';
import { ByteSound } from '../sound';
import { ByteFace } from './ByteArt';
import Stage, { type Effect, type Pose } from './Stage';
import { run } from './runner';
import type { Command, Level, Point, RunResult } from './types';

type Props = { level: Level; levels: Level[]; code: string; soundOn: boolean; onCode: (code: string) => void; onResult: (code: string, result: RunResult) => void; onHint: () => void; onExit: () => void; onNext: () => void };

const TRAY: Record<Command, { insert: string; label: string; help: string; example: string; icon: string }> = {
  step: { insert: 'step 10', label: 'step', help: 'Moves Byte forward. A negative number walks backwards.', example: 'step 15', icon: 'M8 20c-1.5 0-2.5-1.5-2-4l1-5h4l-.5 5c-.3 2.5-1 4-2.5 4zM16 14c-1.5 0-2.3-1.5-2-4l1-5h4l-.5 5c-.3 2.5-1 4-2.5 4z' },
  turn: { insert: 'turn right', label: 'turn', help: 'Turns Byte left or right, or by a number of degrees.', example: 'turn left', icon: 'M4 13a8 8 0 0114-5M18 3v5h-5' },
  turnTo: { insert: 'turnTo dock', label: 'turnTo', help: 'Turns Byte to face an object.', example: 'turnTo bolt', icon: 'M12 3v4M12 17v4M3 12h4M17 12h4M7 12a5 5 0 1010 0a5 5 0 10-10 0' },
  distanceTo: { insert: 'step distanceTo dock', label: 'distanceTo', help: 'The number of steps from Byte to an object.', example: 'step distanceTo bolt', icon: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4' },
  for: { insert: 'for i in range(3):\n    ', label: 'for', help: 'Repeats the indented lines.', example: 'for i in range(3):', icon: 'M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3' },
};
const MOVE_SPEED = 14; // steps per second at 1x
const TURN_SPEED = 300; // degrees per second at 1x
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const startPose = (level: Level): Pose => ({ ...level.start });
const CONFETTI: [number, string, number][] = Array.from({ length: 18 }, (_, i) => [(i * 37) % 100, ['#f6c445', '#13b39f', '#6d4aff', '#f26b5e', '#5fe3d0', '#fff'][i % 6], (i % 6) * 0.12]);

const KEYWORDS = new Set(['for', 'in', 'range', 'if', 'else', 'while', 'and', 'or', 'not']);
const COMMANDS = new Set(['step', 'turn', 'turnTo', 'distanceTo']);
/** Colours the code the way a real editor does: commands, numbers, directions, object names. */
function highlight(code: string, names: Set<string>): ReactNode[] {
  const out: ReactNode[] = [], re = /(#.*)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|([^#\dA-Za-z_]+)/g;
  let m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(code))) {
    const [t, comment, num, word] = m;
    const cls = comment ? 'c' : num ? 'n' : !word ? null : COMMANDS.has(word) ? 'f' : KEYWORDS.has(word) ? 'k' : word === 'left' || word === 'right' ? 'd' : names.has(word) ? 'o' : null;
    out.push(cls ? <span key={k++} className={`adv-hl-${cls}`}>{t}</span> : t);
  }
  return out;
}

export default function LevelScreen({ level, levels, code, soundOn, onCode, onResult, onHint, onExit, onNext }: Props) {
  const [pose, setPose] = useState<Pose>(startPose(level));
  const [collected, setCollected] = useState<string[]>([]);
  const [effect, setEffect] = useState<Effect>(null);
  const [line, setLine] = useState<number | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [playing, setPlaying] = useState(false);
  const [moving, setMoving] = useState(false);
  const [trail, setTrail] = useState<Point[]>([]);
  const [showRuler, setShowRuler] = useState(true);
  const [fast, setFast] = useState(false);
  const [tip, setTip] = useState<Command | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  const frame = useRef(0);
  const sound = useMemo(() => new ByteSound(), []);
  const editor = useRef<HTMLTextAreaElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  const hlRef = useRef<HTMLPreElement>(null);
  // On narrow screens the stage sits above the editor: keep what Byte is doing in view.
  const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  useEffect(() => { sound.setEnabled(soundOn); }, [sound, soundOn]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); sound.stop(); }, [sound]);

  const reset = () => { cancelAnimationFrame(frame.current); setPlaying(false); setMoving(false); setTrail([]); setPose(startPose(level)); setCollected([]); setEffect(null); setLine(null); setResult(null); };
  const finish = (r: RunResult, last: Pose) => {
    setPlaying(false); setMoving(false); setLine(r.status === 'win' ? null : r.line ?? null); setResult(r); setPose(last);
    const end = r.events.at(-1);
    setEffect(r.status === 'win' ? 'cheer' : end?.type === 'move' && end.end === 'bump' ? 'bump' : end?.type === 'move' && end.end === 'splash' ? 'splash' : null);
    void sound.play(r.status === 'win' ? 'success' : 'retry');
    onResult(code, r);
    reveal(r.status === 'win' ? stageRef.current : sayRef.current);
  };
  const play = () => {
    if (playing) return reset();
    void sound.unlock();
    reset();
    const r = run(level, code);
    if (r.status === 'error') { setResult(r); setLine(r.line ?? null); void sound.play('retry'); onResult(code, r); reveal(sayRef.current); return; }
    setPlaying(true);
    reveal(stageRef.current);
    let pos = startPose(level), i = 0, began = performance.now(), got: string[] = [], path: Point[] = [{ x: pos.x, y: pos.y }];
    setTrail(path);
    const speed = fast ? 2.5 : 1;
    if (reducedMotion()) {
      for (const e of r.events) { if (e.type === 'move') { pos = { ...pos, ...e.to }; path = [...path, e.to]; got = [...got, ...e.collects.map(c => c.name)]; } else pos = { ...pos, heading: e.to }; }
      setTrail(path); setCollected(got); finish(r, pos); return;
    }
    const tick = (now: number) => {
      const e = r.events[i];
      if (!e) { finish(r, pos); return; }
      setLine(e.line);
      setMoving(e.type === 'move');
      const span = e.type === 'move' ? Math.hypot(e.to.x - e.from.x, e.to.y - e.from.y) / MOVE_SPEED : Math.abs(e.to - e.from) / TURN_SPEED;
      const f = Math.min(1, (now - began) / (Math.max(0.15, span) * 1000 / speed));
      if (e.type === 'move') {
        setPose({ x: e.from.x + (e.to.x - e.from.x) * f, y: e.from.y + (e.to.y - e.from.y) * f, heading: pos.heading });
        const now_ = e.collects.filter(c => c.at <= f && !got.includes(c.name)).map(c => c.name);
        if (now_.length) { got = [...got, ...now_]; setCollected(got); void sound.play('star'); }
      } else setPose({ ...pos, heading: e.from + (e.to - e.from) * f });
      if (f >= 1) {
        pos = e.type === 'move' ? { ...pos, ...e.to } : { ...pos, heading: e.to };
        if (e.type === 'move') { path = [...path, e.to]; setTrail(path); }
        if (e.type === 'move') void sound.play('move');
        i++; began = now;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const insert = (c: Command) => {
    if (playing) return;
    const text = TRAY[c].insert, el = editor.current;
    const at = el ? el.selectionStart : code.length;
    const before = code.slice(0, at), after = code.slice(at);
    const lead = before && !before.endsWith('\n') ? '\n' : '';
    const next = `${before}${lead}${text}${text.endsWith(' ') ? '' : '\n'}${after}`;
    onCode(next);
    requestAnimationFrame(() => { if (el) { el.focus(); el.selectionStart = el.selectionEnd = before.length + lead.length + text.length + (text.endsWith(' ') ? 0 : 1); } });
  };

  // Ruler: from Byte to the nearest bolt still needed, or to the dock.
  const target = (() => {
    const left = level.things.filter(t => t.kind === 'bolt' && !collected.includes(t.name)).sort((a, b) => Math.hypot(a.x - pose.x, a.y - pose.y) - Math.hypot(b.x - pose.x, b.y - pose.y));
    const needed = (level.boltsNeeded ?? level.things.filter(t => t.kind === 'bolt').length) - collected.length;
    const to: Point | undefined = needed > 0 ? left[0] : level.things.find(t => t.kind === 'dock');
    return to ? { to, steps: Math.round(Math.hypot(to.x - pose.x, to.y - pose.y)) } : null;
  })();
  const lines = Math.max(10, code.split('\n').length);
  const index = levels.findIndex(l => l.id === level.id);
  const failed = result && result.status !== 'win';
  const won = result?.status === 'win';
  const names = useMemo(() => new Set(['bolt', ...level.things.map(t => t.name)]), [level]);

  return <div className="adv-level">
    <header className="adv-bar">
      <button className="adv-bar-button" onClick={onExit}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Map</button>
      <div className="adv-bar-title"><span className="adv-eyebrow">Robot City · {level.kind === 'skill' ? 'Skill challenge' : level.kind === 'project' ? 'Build Project' : `Level ${level.stop}`}</span><h1>{level.title}</h1></div>
      <ol className="adv-dots" aria-label={`Stop ${index + 1} of ${levels.length}`}>{levels.map((l, i) => <li key={l.id} className={i < index ? 'done' : i === index ? 'now' : ''} />)}</ol>
    </header>
    <main className="adv-main">
      <section className="adv-stage" aria-label="Stage" ref={stageRef}>
        <Stage level={level} pose={pose} collected={collected} effect={effect} ruler={showRuler && !playing ? target : null} trail={trail} walking={moving} />
        <div className="adv-stage-tools">
          <button aria-pressed={showRuler} aria-label="Ruler" title="Ruler" onClick={() => setShowRuler(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M3 17L17 3l4 4L7 21z" /><path d="M7 13l2 2M10 10l2 2M13 7l2 2" /></svg></button>
          <button aria-pressed={fast} aria-label="Fast speed" title="Fast speed" onClick={() => setFast(v => !v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" /></svg></button>
        </div>
        {won && result && <div className="adv-win" role="dialog" aria-label="Level complete">
          <div className="adv-confetti" aria-hidden="true">{CONFETTI.map((c, k) => <i key={k} style={{ left: `${c[0]}%`, background: c[1], animationDelay: `${c[2]}s` }} />)}</div>
          <div className="adv-win-card">
            <ByteFace mood="happy" className="adv-win-byte" />
            <RewardStars value={result.stars} reduced={reducedMotion()} />
            <h2>Byte is charged!</h2>
            <p>Solved in {result.statements} line{result.statements === 1 ? '' : 's'}. {result.stars === 5 ? 'A perfect route!' : `Can you do it in ${level.target}?`}</p>
            <div className="adv-win-actions"><button className="adv-secondary" onClick={reset}>Try again</button>{index < levels.length - 1 ? <button className="adv-primary" onClick={onNext}>Next level</button> : <button className="adv-primary" onClick={onExit}>Back to map</button>}</div>
          </div>
        </div>}
      </section>
      <section className="adv-code" aria-label="Code">
        <div ref={sayRef} className={`adv-mission${failed ? ' adv-mission-oops' : won ? ' adv-mission-win' : ''}`} role="status">
          <ByteFace mood={failed ? 'sad' : won ? 'happy' : 'normal'} />
          <div className="adv-mission-text">
            <div className="adv-mission-top"><strong>{level.goal}</strong><span className="adv-target" title={`Five stars for ${level.target} line${level.target === 1 ? '' : 's'} or fewer`}>★ {level.target} line{level.target === 1 ? '' : 's'}</span></div>
            <p>{playing ? 'Running your code…' : result ? result.message : level.intro}</p>
          </div>
        </div>
        <div className="adv-editor">
          <div className="adv-gutter" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <div key={i} className={line === i + 1 ? (failed && !playing ? 'err' : 'now') : undefined}>{i + 1}</div>)}</div>
          <div className="adv-editor-body">
            {line !== null && <div className={`adv-line-mark${failed && !playing ? ' err' : ''}`} style={{ top: `calc(${line - 1} * var(--adv-line) + 12px)` }} aria-hidden="true" />}
            <pre className="adv-hl" ref={hlRef} aria-hidden="true">{highlight(code, names)}{'\n'}</pre>
            <label className="sr-only" htmlFor="adv-code">Byte's code</label>
            <textarea id="adv-code" ref={editor} value={code} readOnly={playing} spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={5000} placeholder={'# Tap a word below, or type\nstep 10'} onScroll={e => { if (hlRef.current) { hlRef.current.scrollTop = e.currentTarget.scrollTop; hlRef.current.scrollLeft = e.currentTarget.scrollLeft; } }} onChange={e => { onCode(e.target.value); if (result) { setResult(null); setLine(null); } }} onKeyDown={e => {
              if (e.key !== 'Tab' || e.shiftKey || playing) return;
              e.preventDefault(); const el = e.currentTarget, s = el.selectionStart;
              onCode(`${code.slice(0, s)}    ${code.slice(el.selectionEnd)}`);
              requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
            }} />
          </div>
        </div>
        {hintOpen && <div className="adv-hint" role="note"><strong>Power-Up</strong><p>{level.hint}</p>{level.kind === 'skill' && <p className="adv-hint-note">Using a hint marks this skill challenge as supported. Your stars stay the same.</p>}<button onClick={() => setHintOpen(false)}>Got it</button></div>}
        <div className="adv-controls">
          <div className="adv-tray" aria-label="Code words: tap to add">
            {tip && <div className="adv-tip" role="tooltip"><p>{TRAY[tip].help}</p><p>Example: <code>{TRAY[tip].example}</code></p></div>}
            {level.commands.map(c => <button key={c} onClick={() => insert(c)} onMouseEnter={() => setTip(c)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(c)} onBlur={() => setTip(null)} aria-label={`Add ${TRAY[c].label}`} disabled={playing}>{TRAY[c].label}</button>)}
          </div>
          <div className="adv-run-row">
            <button className="adv-round" aria-label="Power-Up hint" title="Hint" onClick={() => { setHintOpen(true); onHint(); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" /></svg></button>
            <button className="adv-round" aria-label="Reset Byte" title="Reset" onClick={reset}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" /><path d="M3 3v5h5" /></svg></button>
            <button className={`adv-run${playing ? ' adv-run-stop' : ''}`} onClick={play}><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5A1 1 0 007 4.5z" />}</svg>{playing ? 'Stop' : 'Run'}</button>
          </div>
        </div>
      </section>
    </main>
  </div>;
}
