// A small, bounded, Python-flavoured teaching language for Adventure mode.
// It is parsed into a tree and interpreted by runner.ts. User code is never
// passed to eval, Function or any JavaScript runtime.
import type { Command } from './types';
const ACTIONS = ['jump', 'climb', 'pick', 'drop', 'plank'] as const;

export type Expr =
  | { k: 'num'; v: number }
  | { k: 'neg'; e: Expr }
  | { k: 'bin'; op: '+' | '-' | '*' | '/'; a: Expr; b: Expr }
  | { k: 'dist'; target: string }
  | { k: 'var'; name: string };

export type Stmt =
  | { k: 'step'; line: number; amount: Expr }
  | { k: 'walk'; line: number; amount: Expr }
  | { k: 'act'; line: number; act: 'jump' | 'climb' | 'pick' | 'drop' | 'plank' }
  | { k: 'turn'; line: number; dir: 'left' | 'right' } | { k: 'turnBy'; line: number; amount: Expr }
  | { k: 'turnTo'; line: number; target: string }
  | { k: 'for'; line: number; name: string; count: Expr; body: Stmt[] };

export class CodeError extends Error {
  constructor(public line: number, message: string) { super(message); }
}

export const LIMITS = { chars: 5000, lines: 60, depth: 3, loopCount: 20 } as const;
const WORDS = ['step', 'turn', 'turnTo', 'distanceTo', 'left', 'right', 'for', 'in', 'range', 'walk', ...ACTIONS];

function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1].toLowerCase() === b[j - 1].toLowerCase() ? 0 : 1));
  return d[a.length][b.length];
}
/** Suggest a known word for a likely typo, e.g. "stpe" -> "step". */
export function suggest(word: string, extra: string[] = []): string | undefined {
  let best: string | undefined, score = 3;
  for (const w of [...WORDS, ...extra]) { const s = distance(word, w); if (s < score || (s === score && best && w.length < best.length)) { score = s; best = w; } }
  return best && best !== word ? best : undefined;
}

type Tok = { t: 'num' | 'id' | 'op'; v: string };
function tokens(text: string, line: number): Tok[] {
  const out: Tok[] = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|(\(|\)|\+|-|\*|\/|:|\[|\]))/y;
  let i = 0;
  while (i < text.length) {
    if (/^\s*$/.test(text.slice(i))) break;
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) throw new CodeError(line, `I don't understand "${text.slice(i).trim().split(/\s+/)[0]}".`);
    out.push(m[1] !== undefined ? { t: 'num', v: m[1] } : m[2] !== undefined ? { t: 'id', v: m[2] } : { t: 'op', v: m[3] });
    i = re.lastIndex;
  }
  return out;
}

function parseExpr(toks: Tok[], line: number, names: string[], loopVars: string[], allowed: Command[]): Expr {
  let p = 0;
  const peek = () => toks[p];
  const take = () => toks[p++];
  const factor = (): Expr => {
    const t = take();
    if (!t) throw new CodeError(line, 'A number is missing here, like step 10.');
    if (t.t === 'num') return { k: 'num', v: Number(t.v) };
    if (t.t === 'op' && t.v === '-') return { k: 'neg', e: factor() };
    if (t.t === 'op' && t.v === '(') { const e = sum(); if (take()?.v !== ')') throw new CodeError(line, 'A closing ) is missing.'); return e; }
    if (t.t === 'id' && t.v === 'distanceTo') {
      if (!allowed.includes('distanceTo')) throw new CodeError(line, '"distanceTo" unlocks in a later level.');
      const n = take();
      if (!n || n.t !== 'id') throw new CodeError(line, 'distanceTo needs an object, like distanceTo bolt.');
      return { k: 'dist', target: object(n.v, line, names) };
    }
    if (t.t === 'id' && loopVars.includes(t.v)) return { k: 'var', name: t.v };
    if (t.t === 'id') { const s = suggest(t.v, names); throw new CodeError(line, `"${t.v}" is not a number.${s ? ` Did you mean ${s}?` : ''}`); }
    throw new CodeError(line, `Unexpected "${t.v}".`);
  };
  const product = (): Expr => { let e = factor(); while (peek() && (peek().v === '*' || peek().v === '/')) { const op = take().v as '*' | '/'; e = { k: 'bin', op, a: e, b: factor() }; } return e; };
  const sum = (): Expr => { let e = product(); while (peek() && (peek().v === '+' || peek().v === '-')) { const op = take().v as '+' | '-'; e = { k: 'bin', op, a: e, b: product() }; } return e; };
  const e = sum();
  if (p < toks.length) throw new CodeError(line, `Unexpected "${toks[p].v}" at the end of the line.`);
  return e;
}

function object(name: string, line: number, names: string[]) {
  if (names.includes(name)) return name;
  const s = suggest(name, names);
  throw new CodeError(line, `There is no "${name}" here.${s ? ` Did you mean ${s}?` : ` Try ${names.slice(0, 3).join(', ')}.`}`);
}

/**
 * Parse a program. `names` are the objects a learner may refer to (bolt, dock…);
 * `allowed` are the commands this level has introduced so far.
 */
export function parse(source: string, names: string[], allowed: Command[]): Stmt[] {
  if (source.length > LIMITS.chars) throw new CodeError(1, `Keep your program under ${LIMITS.chars} characters.`);
  const raw = source.replace(/\r/g, '').split('\n');
  if (raw.length > LIMITS.lines) throw new CodeError(LIMITS.lines, `Use at most ${LIMITS.lines} lines.`);
  const lines = raw.map((text, i) => ({ line: i + 1, text: text.split('#')[0].replace(/\s+$/, '') })).filter(l => l.text.trim());
  for (const l of lines) if (/\t/.test(l.text)) throw new CodeError(l.line, 'Use spaces, not tabs, to indent.');
  let cursor = 0;
  const can = (c: Command, line: number, word: string) => { if (!allowed.includes(c)) throw new CodeError(line, `"${word}" unlocks in a later level.`); };

  function block(indent: number, depth: number, loopVars: string[]): Stmt[] {
    const out: Stmt[] = [];
    while (cursor < lines.length) {
      const { line, text } = lines[cursor];
      const spaces = text.length - text.trimStart().length;
      if (spaces < indent) break;
      if (spaces > indent) throw new CodeError(line, 'This line is indented too far.');
      cursor++;
      const body = text.trim();
      const loop = /^for\s+([A-Za-z_]\w*)\s+in\s+range\s*\((.+)\)\s*:$/.exec(body);
      if (loop) {
        can('for', line, 'for');
        if (depth >= LIMITS.depth) throw new CodeError(line, `Use at most ${LIMITS.depth} loops inside each other.`);
        const count = parseExpr(tokens(loop[2], line), line, names, loopVars, allowed);
        const next = lines[cursor];
        const inner = next ? next.text.length - next.text.trimStart().length : 0;
        if (!next || inner <= indent) throw new CodeError(line, 'Indent the lines you want to repeat under the for line.');
        out.push({ k: 'for', line, name: loop[1], count, body: block(inner, depth + 1, [...loopVars, loop[1]]) });
        continue;
      }
      if (/^for\b/.test(body)) throw new CodeError(line, 'Write a loop like: for i in range(3):');
      const toks = tokens(body, line);
      const head = toks[0];
      if (head.t !== 'id') throw new CodeError(line, 'Start the line with a command, like step or turn.');
      const rest = toks.slice(1);
      switch (head.v) {
        case 'step':
          can('step', line, 'step');
          if (!rest.length) throw new CodeError(line, 'How far? Add a number, like step 10.');
          out.push({ k: 'step', line, amount: parseExpr(rest, line, names, loopVars, allowed) });
          break;
        case 'turn':
          can('turn', line, 'turn');
          if (rest.length === 1 && rest[0].t === 'id' && (rest[0].v === 'left' || rest[0].v === 'right')) out.push({ k: 'turn', line, dir: rest[0].v });
          else if (!rest.length) throw new CodeError(line, 'Which way? Try turn left or turn right.');
          else if (rest[0].t === 'id' && !loopVars.includes(rest[0].v)) throw new CodeError(line, `Turn left, right, or a number of degrees.${suggest(rest[0].v) ? ` Did you mean ${suggest(rest[0].v)}?` : ''}`);
          else out.push({ k: 'turnBy', line, amount: parseExpr(rest, line, names, loopVars, allowed) });
          break;
        case 'turnTo':
          can('turnTo', line, 'turnTo');
          if (rest.length !== 1 || rest[0].t !== 'id') throw new CodeError(line, 'turnTo needs one object, like turnTo bolt.');
          out.push({ k: 'turnTo', line, target: object(rest[0].v, line, names) });
          break;
        case 'walk':
          can('walk', line, 'walk');
          if (!rest.length) throw new CodeError(line, 'How far? Add a number, like walk 2.');
          out.push({ k: 'walk', line, amount: parseExpr(rest, line, names, loopVars, allowed) });
          break;
        case 'jump': case 'climb': case 'pick': case 'drop': case 'plank': {
          can(head.v, line, head.v);
          // Both `jump` and `jump()` are fine.
          if (rest.length && !(rest.length === 2 && rest[0].v === '(' && rest[1].v === ')')) throw new CodeError(line, `${head.v} doesn't need a number. Just write ${head.v}.`);
          out.push({ k: 'act', line, act: head.v });
          break;
        }
        default: {
          const s = suggest(head.v, names);
          const known = allowed.filter(c => c !== 'for' && c !== 'distanceTo');
          throw new CodeError(line, `"${head.v}" isn't a command here.${s && (known as string[]).concat(names).includes(s) ? ` Did you mean ${s}?` : ` Try ${known.slice(0, 3).join(', ')}.`}`);
        }
      }
    }
    return out;
  }
  const program = block(0, 0, []);
  if (cursor < lines.length) throw new CodeError(lines[cursor].line, 'This line is indented too far.');
  return program;
}

/** Lines of code that count toward stars: every written statement, nested ones included. */
export function statementCount(program: Stmt[]): number {
  return program.reduce((n, s) => n + 1 + (s.k === 'for' ? statementCount(s.body) : 0), 0);
}
