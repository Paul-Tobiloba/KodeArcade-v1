// The right-hand code panel shared by every Adventure world: the mission box, the editor
// (Typed or Blocks), the command words, hint, reset and Run.
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ByteFace } from './ByteArt';
import RiveHero from './RiveHero';
import { FishDrawing } from './ReefFish';
import { LunaDrawing } from './LunaCat';
import { HenDrawing } from './LuckyHen';
import { SoboDrawing } from './NatureScene';
import { CodeError } from './language';
import { textToBlocks } from './blocksText';
import { guideFor, outline } from './levels/guides';
import { canSpeak, onVoiceChange, setVoice, speak, stopSpeaking, voiceOn } from './speech';
import type { Command, StopKind } from './types';

const BlockCode = lazy(() => import('./BlockCode'));
const MODE_KEY = 'kodearcade-adventure-editor';

export const TRAY: Record<Command, { insert: string; label: string; help: string; example: string }> = {
  step: { insert: 'step 10', label: 'step', help: 'Moves Byte forward. A negative number walks backwards.', example: 'step 15' },
  turn: { insert: 'turn right', label: 'turn', help: 'Turns Byte left or right, or by a number of degrees.', example: 'turn left' },
  turnTo: { insert: 'turnTo dock', label: 'turnTo', help: 'Turns Byte to face an object.', example: 'turnTo bolt' },
  distanceTo: { insert: 'step distanceTo dock', label: 'distanceTo', help: 'The number of steps from Byte to an object.', example: 'step distanceTo bolt' },
  for: { insert: 'for i in range(3):\n    ', label: 'for', help: 'Repeats the indented lines.', example: 'for i in range(3):' },
  walk: { insert: 'walk 1', label: 'walk', help: 'Walks Gigi forward that many columns. walk -1 goes back.', example: 'walk 2' },
  jump: { insert: 'jump', label: 'jump', help: 'Hops 2 columns forward, over a log or a gap.', example: 'jump' },
  climb: { insert: 'climb', label: 'climb', help: 'Climbs the vine on the wall just ahead.', example: 'climb' },
  plank: { insert: 'plank', label: 'plank', help: 'Lays a plank over the river just ahead.', example: 'plank' },
  pick: { insert: 'pick', label: 'pick', help: 'Picks one mango from the tree Gigi is under.', example: 'pick' },
  drop: { insert: 'drop', label: 'drop', help: 'Drops all the mangoes Gigi carries into the basket.', example: 'drop' },
  if: { insert: 'if customer == "monkey":\n    ', label: 'if', help: 'Runs the indented lines only when the check is true.', example: 'if customer == "monkey":' },
  elif: { insert: 'elif customer == "rabbit":\n    ', label: 'elif', help: 'Another check, tried only when the ones above were false.', example: 'elif customer == "rabbit":' },
  else: { insert: 'else:\n    ', label: 'else', help: 'Runs when none of the checks above were true.', example: 'else:' },
  add: { insert: 'add banana', label: 'add', help: 'Adds one fruit to the smoothie.', example: 'add mango' },
  serve: { insert: 'serve', label: 'serve', help: 'Blends the smoothie and gives it to the customer.', example: 'serve' },
  def: { insert: 'def car(color):\n    ', label: 'def', help: 'Makes your own command. Indent the lines it should run.', example: 'def car(color):' },
  return: { insert: 'return ', label: 'return', help: 'Sends a value back from a function, and stops the function.', example: 'return n * 2' },
  place: { insert: 'place body', label: 'place', help: 'Puts one part on the toy: body, wheel, wing, gear or light.', example: 'place wheel' },
  paint: { insert: 'paint red', label: 'paint', help: 'Paints the toy: red, blue, yellow or green.', example: 'paint color' },
  dig: { insert: 'dig 0', label: 'dig', help: 'Nova digs in a hole and takes what is there. Holes are numbered from 0.', example: 'dig 2' },
  say: { insert: 'say ', label: 'say', help: 'Nova tells the owl an answer: a number, a word or a list.', example: 'say count' },
  while: { insert: 'while count < 3:\n    ', label: 'while', help: 'Repeats the lines inside for as long as the check is true.', example: 'while eggs < 10:' },
  lay: { insert: 'lay', label: 'lay', help: 'Lucky the Hen lays 1, 2 or 3 eggs into the basket. You never know how many!', example: 'lay' },
  carry: { insert: 'carry', label: 'carry', help: 'Carries the full basket to the cart and brings back an empty one.', example: 'carry' },
  feed: { insert: 'feed pellets', label: 'feed', help: 'Drops that many pellets for the fish at the front of the line.', example: 'feed pellets' },
  set: { insert: 'count = 0', label: '=', help: 'Makes a variable: a name that holds a value you can change.', example: 'count = count + 1' },
  append: { insert: 'found.append(i)', label: 'append', help: 'Adds one more value to the end of a list.', example: 'gems.append(i)' },
  assert: { insert: 'assert ', label: 'assert', help: 'A test: says what should be true. If it is false, the test fails.', example: 'assert clamp(12) == 9' },
  pack: { insert: 'pack', label: 'pack', help: 'Boxes the finished toy and sends it down the belt.', example: 'pack' },
};

/** Turns `code` in a teaching note into real code spans. */
export const withCode = (text: string): ReactNode[] => text.split('`').map((part, i) => i % 2 ? <code key={i} className="adv-inline-code">{part}</code> : part);
const KEYWORDS = new Set(['for', 'in', 'range', 'if', 'elif', 'else', 'while', 'and', 'or', 'not', 'True', 'False', 'def', 'return', 'len', 'append', 'assert', '%']);
const COMMANDS = new Set(['step', 'turn', 'turnTo', 'distanceTo', 'walk', 'jump', 'climb', 'plank', 'pick', 'drop', 'add', 'serve', 'place', 'paint', 'pack', 'dig', 'say']);
/** Colours the code the way a real editor does: commands, numbers, directions, object names. */
function highlight(code: string, names: Set<string>, facts: Set<string>): ReactNode[] {
  const out: ReactNode[] = [], re = /(#.*)|(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|("[^"\n]*"?|'[^'\n]*'?)|([^#\dA-Za-z_"']+)/g;
  let m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(code))) {
    const [t, comment, num, word, text] = m;
    const cls = comment ? 'c' : num ? 'n' : text ? 's' : !word ? null : facts.has(word) ? 'v' : COMMANDS.has(word) ? 'f' : KEYWORDS.has(word) ? 'k' : word === 'left' || word === 'right' ? 'd' : names.has(word) ? 'o' : null;
    out.push(cls ? <span key={k++} className={`adv-hl-${cls}`}>{t}</span> : t);
  }
  return out;
}

/** Gigi the Gecko, from the Looping Jungle sprite sheet. */
export function GigiFace({ className = 'adv-gigi-face' }: { className?: string }) {
  return <span className={`${className} adv-sprite-gigi`} aria-hidden="true" />;
}

type Props = {
  level: { id: string; goal: string; intro: string; hint: string; target: number; kind: StopKind; commands: Command[]; solution: string };
  hero: 'byte' | 'gigi' | 'milo' | 'fix' | 'nova' | 'pip' | 'finn' | 'luna' | 'lucky' | 'sobo';
  names: string[];
  /** Read-only facts the code can check, like `customer`. */
  facts?: string[];
  /** Functions the level provides, like Pip's clamp(x) in test levels: name → number of values. */
  known?: Map<string, number>;
  code: string; onCode: (code: string) => void;
  playing: boolean; failed: boolean; won: boolean; message: string | null; line: number | null;
  sayRef: RefObject<HTMLDivElement | null>;
  onRun: () => void; onReset: () => void; onHint: () => void; onEdited: () => void;
  /** 'auto' reads the briefing, hints and messages aloud by itself (younger tracks); 'tap' only reads when asked. */
  voice?: 'auto' | 'tap';
  /** Code Explorers: blocks only, with friendly words ("repeat 3 times"); no Typed view. */
  blocksOnly?: boolean;
  /** Code Explorers: names of the blocks learners make, offered in a menu. */
  machines?: string[];
  /** Code Explorers: variable names for the set / change / feed menus. */
  variables?: string[];
};
/** Typed code in the words the friendly blocks use, for hints and examples. */
const friendlyText = (code: string) => code.replace(/for i in range\((.+?)\):/g, 'repeat $1 times:')
  .replace(/^(\s*)if robot == "(.+?)":/gm, '$1if robot is $2:').replace(/^(\s*)elif robot == "(.+?)":/gm, '$1else if robot is $2:')
  .replace(/^(\s*)serve$/gm, '$1fix it!')
  .replace(/^(\s*)def (\w+)\(\):/gm, '$1make a block called $2:').replace(/^(\s*)(\w+)\(\)$/gm, '$1build $2')
  .replace(/^(\s*)(\w+) = (\d+|___)$/gm, '$1set $2 to $3').replace(/^(\s*)(\w+) \+= (\d+|___)$/gm, '$1change $2 by $3').replace(/^(\s*)(\w+) -= (\d+)$/gm, '$1change $2 by -$3').replace(/^(\s*)(\w+) -= ___$/gm, '$1change $2 by -___')
  .replace(/^(\s*)while not (\w+) == /gm, '$1repeat until $2 = ').replace(/^(\s*)while not /gm, '$1repeat until ').replace(/^(\s*)lay$/gm, '$1lay eggs').replace(/^(\s*)carry$/gm, '$1carry the basket')
  .replace(/^(\s*)add (\w+)$/gm, '$1give $2 potion').replace(/^(\s*)elif (\w+) (?:==|=) /gm, '$1else if $2 = ').replace(/^(\s*)if (\w+) == /gm, '$1if $2 = ').replace(/^(\s*)elif (\w+) ([<>]) /gm, '$1else if $2 $3 ');

export default function CodePanel({ level, hero, names, facts = [], known, code, onCode, playing, failed, won, message, line, sayRef, onRun, onReset, onHint, onEdited, voice = 'tap', blocksOnly = false, machines, variables }: Props) {
  const [tip, setTip] = useState<Command | null>(null);
  // Hints come in three steps: a nudge, a clearer clue, then the program's outline with blanks.
  const [hintStep, setHintStep] = useState(0);
  const guide = useMemo(() => guideFor(level), [level]);
  const hints = [level.hint, guide.hint2];
  const shape = useMemo(() => outline(level.solution), [level.solution]);
  // The mission briefing opens with every level and can be reopened with the ? button.
  const [briefing, setBriefing] = useState(true);
  const letsGo = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (briefing) letsGo.current?.focus(); }, [briefing]);
  // Read-aloud: on younger tracks the briefing, each hint and each result are spoken automatically.
  const [voiceIsOn, setVoiceIsOn] = useState(voiceOn);
  useEffect(() => onVoiceChange(setVoiceIsOn), []);
  useEffect(() => () => stopSpeaking(), []);
  const auto = voice === 'auto';
  const missionText = `${level.goal} ${guide.steps.map((s, k) => `Step ${k + 1}. ${s}`).join(' ')}`;
  useEffect(() => { if (auto && briefing) speak(`${missionText} ${level.intro}`); }, [auto, briefing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (auto && message && !playing) speak(message); }, [auto, message, playing]);
  useEffect(() => { if (auto && hintStep > 0) speak(hintStep < 3 ? hints[hintStep - 1] : 'Here is the shape of a program that works. Fill in each blank.'); }, [auto, hintStep]); // eslint-disable-line react-hooks/exhaustive-deps
  const readNow = () => speak(message && !playing ? message : missionText, true);
  const [mode, setMode] = useState<'typed' | 'blocks'>(() => { try { return localStorage.getItem(MODE_KEY) === 'blocks' ? 'blocks' : 'typed'; } catch { return 'typed'; } });
  const [switchError, setSwitchError] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null), hlRef = useRef<HTMLPreElement>(null);
  const nameSet = useMemo(() => new Set(names), [names]);
  const factSet = useMemo(() => new Set(facts), [facts]);
  const lines = Math.max(10, code.split('\n').length + 1);
  const scroller = useRef<HTMLDivElement>(null), mark = useRef<HTMLDivElement>(null);
  // Long programs scroll as one piece (numbers, colours and text together); keep the running line in view.
  useEffect(() => {
    const box = scroller.current, m = mark.current;
    if (!box || !m) return;
    if (m.offsetTop < box.scrollTop) box.scrollTop = m.offsetTop - 8;
    else if (m.offsetTop + m.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = m.offsetTop + m.offsetHeight - box.clientHeight + 8;
  }, [line]);
  // Blocks can only show code that parses; otherwise stay in Typed and say which line to fix.
  const blocksReady = useMemo(() => { try { textToBlocks(code, names, level.commands, facts, known); return ''; } catch (e) { return e instanceof CodeError ? `Fix line ${e.line} first: ${e.message}` : 'Fix the code first.'; } }, [code, names, level.commands, facts, known]);
  const showBlocks = blocksOnly || (mode === 'blocks' && !blocksReady);
  const unit = blocksOnly ? 'block' : 'line';
  const choose = (next: 'typed' | 'blocks') => {
    if (next === 'blocks' && blocksReady) { setSwitchError(blocksReady); return; }
    setSwitchError(''); setMode(next);
    try { localStorage.setItem(MODE_KEY, next); } catch { /* the choice lasts for this visit */ }
  };
  const edit = (next: string) => { onCode(next); onEdited(); };
  // Run with what the blocks show now, even if a number box is still open: when that changes the
  // code, wait for the next render so onRun sees the new code.
  const flush = useRef<(() => string) | null>(null);
  const [runSoon, setRunSoon] = useState(false);
  useEffect(() => { if (runSoon) { setRunSoon(false); onRun(); } }, [runSoon, code]); // eslint-disable-line react-hooks/exhaustive-deps
  const run = () => { if (!playing && showBlocks && flush.current && flush.current() !== code) setRunSoon(true); else onRun(); };
  const insert = (c: Command) => {
    if (playing) return;
    const text = TRAY[c].insert, el = editor.current;
    const at = el ? el.selectionStart : code.length;
    const before = code.slice(0, at), after = code.slice(at);
    const lead = before && !before.endsWith('\n') ? '\n' : '';
    edit(`${before}${lead}${text}${text.endsWith(' ') ? '' : '\n'}${after}`);
    requestAnimationFrame(() => { if (el) { el.focus(); el.selectionStart = el.selectionEnd = before.length + lead.length + text.length + (text.endsWith(' ') ? 0 : 1); } });
  };
  const mood = failed ? 'sad' : won ? 'happy' : 'normal';

  return <section className="adv-code" aria-label="Code">
    <div ref={sayRef} className={`adv-mission${failed ? ' adv-mission-oops' : won ? ' adv-mission-win' : ''}`} role="status">
      <RiveHero hero={hero} mood={mood} cue={won ? { name: 'cheer', key: 1 } : failed ? { name: 'tryAgain', key: 1 } : undefined} className={hero === 'byte' ? 'adv-byte-face' : 'adv-gigi-face'} />
      <div className="adv-mission-text">
        <div className="adv-mission-top"><strong>{level.goal}</strong><span className="adv-target" title={`Five stars for ${level.target} ${unit}${level.target === 1 ? '' : 's'} or fewer`}>★ {level.target} {unit}{level.target === 1 ? '' : 's'}</span>{canSpeak() && <button className="adv-mission-help" onClick={readNow} aria-label="Read the mission aloud" title="Read aloud"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" /></svg></button>}{auto && canSpeak() && <button className="adv-mission-help" onClick={() => setVoice(!voiceIsOn)} aria-pressed={!voiceIsOn} aria-label={voiceIsOn ? 'Mute the voice' : 'Turn the voice back on'} title={voiceIsOn ? 'Mute' : 'Unmute'}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4z" />{voiceIsOn ? <path d="M15.5 8.5a5 5 0 010 7" /> : <path d="M16 9l6 6M22 9l-6 6" />}</svg></button>}<button className="adv-mission-help" onClick={() => setBriefing(true)} aria-label="Show the mission briefing again" title="Mission briefing">?</button></div>
        {(playing || message) && <p className="adv-mission-msg">{playing ? 'Running your code…' : message}</p>}
        {!playing && <ol className="adv-steps">{guide.steps.map((s, k) => <li key={k}>{withCode(s)}</li>)}</ol>}
      </div>
    </div>
    {!blocksOnly && <div className="adv-mode" role="group" aria-label="Code view">
      <button aria-pressed={!showBlocks} onClick={() => choose('typed')}>Typed</button>
      <button aria-pressed={showBlocks} onClick={() => choose('blocks')} disabled={playing}>Blocks</button>
      {switchError && <span className="adv-mode-note" role="alert">{switchError}</span>}
    </div>}
    {showBlocks ? <Suspense fallback={<div className="adv-blocks adv-blocks-loading">Loading blocks…</div>}>
      <BlockCode code={code} allowed={level.commands} names={names} facts={facts} known={known} readOnly={playing} line={line} onCode={edit} friendly={blocksOnly} machines={machines} variables={variables} flushRef={flush} />
    </Suspense> : <div className="adv-editor" ref={scroller}>
      <div className="adv-gutter" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <div key={i} className={line === i + 1 ? (failed && !playing ? 'err' : 'now') : undefined}>{i + 1}</div>)}</div>
      <div className="adv-editor-body" style={{ minHeight: `calc(${lines} * var(--adv-line) + 24px)` }}>
        {line !== null && <div ref={mark} className={`adv-line-mark${failed && !playing ? ' err' : ''}`} style={{ top: `calc(${line - 1} * var(--adv-line) + 12px)` }} aria-hidden="true" />}
        <pre className="adv-hl" ref={hlRef} aria-hidden="true">{highlight(code, nameSet, factSet)}{'\n'}</pre>
        <label className="sr-only" htmlFor="adv-code">Your code</label>
        <textarea id="adv-code" ref={editor} value={code} readOnly={playing} spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={5000} placeholder={`# Tap a word below, or type\n${TRAY[level.commands[0]].insert}`} onScroll={e => { if (hlRef.current) { hlRef.current.scrollTop = e.currentTarget.scrollTop; hlRef.current.scrollLeft = e.currentTarget.scrollLeft; } }} onChange={e => edit(e.target.value)} onKeyDown={e => {
          if (e.key !== 'Tab' || e.shiftKey || playing) return;
          e.preventDefault(); const el = e.currentTarget, s = el.selectionStart;
          edit(`${code.slice(0, s)}    ${code.slice(el.selectionEnd)}`);
          requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
        }} />
      </div>
    </div>}
    {hintStep > 0 && <div className="adv-hint" role="note">
      <div className="adv-hint-head"><strong>Power-Up {hintStep} of 3</strong><button className="adv-hint-close" onClick={() => setHintStep(0)} aria-label="Close hint">×</button></div>
      {hintStep < 3 ? <p>{withCode(hints[hintStep - 1])}</p> : <>
        <p>{blocksOnly ? 'Build these blocks. Fill in each ___ with a number.' : <>Here is the shape of a program that works. Fill in each <code>___</code>.</>}</p>
        <pre className="adv-outline">{blocksOnly ? friendlyText(shape) : shape}</pre>
      </>}
      {level.kind === 'skill' && <p className="adv-hint-note">Using a hint marks this skill challenge as supported. Your stars stay the same.</p>}
      <div className="adv-hint-actions">
        {hintStep < 3 && <button onClick={() => setHintStep(hintStep + 1)}>{hintStep === 2 ? 'Show me the outline' : 'I need more help'}</button>}
        {hintStep === 3 && !blocksOnly && <button onClick={() => { edit(`${shape}\n`); setHintStep(0); }} disabled={playing}>Put the outline in my code</button>}
        <button className="adv-hint-ok" onClick={() => setHintStep(0)}>Got it</button>
      </div>
    </div>}
    {briefing && <div className="adv-brief" role="dialog" aria-modal="true" aria-labelledby="adv-brief-title" onKeyDown={e => { if (e.key === 'Escape') setBriefing(false); }}>
      <div className="adv-brief-card">
        <div className="adv-brief-head">{hero === 'byte' ? <ByteFace mood="happy" /> : hero === 'finn' ? <FishDrawing mood="full" className="adv-gigi-face" /> : hero === 'luna' ? <LunaDrawing className="adv-gigi-face adv-luna" /> : hero === 'lucky' ? <HenDrawing className="adv-gigi-face" /> : hero === 'sobo' ? <SoboDrawing className="adv-gigi-face" /> : <span className={`adv-gigi-face adv-sprite-${hero}`} aria-hidden="true" />}<div><span className="adv-brief-eyebrow">Mission briefing</span><h2 id="adv-brief-title">{level.goal}</h2></div></div>
        <h3>How to do it</h3>
        <ol className="adv-brief-steps">{guide.steps.map((s, k) => <li key={k}>{withCode(s)}</li>)}</ol>
        <h3>{guide.example ? 'New code' : 'Remember'}</h3>
        <p>{withCode(level.intro)}</p>
        {guide.example && <div className="adv-brief-example"><pre>{blocksOnly ? friendlyText(guide.example.code) : guide.example.code}</pre><p>{withCode(guide.example.says)}</p></div>}
        <p className="adv-brief-stars">★ Five stars if you solve it in {level.target} {unit}{level.target === 1 ? '' : 's'} or fewer. Stuck? Tap the lightbulb for hints.</p>
        <div className="adv-brief-actions">{canSpeak() && <button className="adv-brief-listen" onClick={() => speak(`${missionText} ${level.intro}`, true)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" /></svg>Listen</button>}
        <button ref={letsGo} className="adv-brief-go" onClick={() => { setBriefing(false); stopSpeaking(); }}>{blocksOnly ? "Let's build!" : "Let's code!"}</button></div>
      </div>
    </div>}
    <div className="adv-controls">
      {!showBlocks && <div className="adv-tray" aria-label="Code words: tap to add">
        {tip && <div className="adv-tip" role="tooltip"><p>{TRAY[tip].help}</p><p>Example: <code>{TRAY[tip].example}</code></p></div>}
        {level.commands.map(c => <button key={c} onClick={() => insert(c)} onMouseEnter={() => setTip(c)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(c)} onBlur={() => setTip(null)} aria-label={`Add ${TRAY[c].label}`} disabled={playing}>{TRAY[c].label}</button>)}
      </div>}
      <div className="adv-run-row">
        <button className="adv-round" aria-label="Power-Up hint" title="Hint" onClick={() => { if (!hintStep) onHint(); setHintStep(s => Math.max(1, s)); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" /></svg></button>
        <button className="adv-round" aria-label="Reset" title="Reset" onClick={onReset}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8" /><path d="M3 3v5h5" /></svg></button>
        <button className={`adv-run${playing ? ' adv-run-stop' : ''}`} onClick={run}><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{playing ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M7 4.5v15a1 1 0 001.5.9l12-7.5a1 1 0 000-1.8l-12-7.5A1 1 0 007 4.5z" />}</svg>{playing ? 'Stop' : 'Run'}</button>
      </div>
    </div>
  </section>;
}
