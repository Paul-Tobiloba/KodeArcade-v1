// A small, bounded, Python-flavoured teaching language for Adventure mode.
// It is parsed into a tree and interpreted by runner.ts. User code is never
// passed to eval, Function or any JavaScript runtime.
import type { Command } from './types';
const ACTIONS = ['jump', 'climb', 'pick', 'drop', 'plank', 'serve', 'pack', 'lay', 'carry'] as const;
type Action = typeof ACTIONS[number];

export type Expr =
  | { k: 'num'; v: number }
  | { k: 'neg'; e: Expr }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '%'; a: Expr; b: Expr }
  | { k: 'dist'; target: string }
  | { k: 'var'; name: string }
  | { k: 'str'; v: string }
  | { k: 'cmp'; op: '==' | '!=' | '<' | '>' | '<=' | '>='; a: Expr; b: Expr }
  | { k: 'logic'; op: 'and' | 'or'; a: Expr; b: Expr }
  | { k: 'not'; e: Expr }
  | { k: 'call'; name: string; args: Expr[] }
  | { k: 'list'; items: Expr[] }
  | { k: 'index'; of: Expr; at: Expr }
  | { k: 'len'; e: Expr }
  | { k: 'in'; a: Expr; b: Expr; not: boolean }
  | { k: 'attr'; of: Expr; name: string }
  | { k: 'bool'; v: boolean };
export type Branch = { line: number; cond: Expr; body: Stmt[] };

export type Stmt =
  | { k: 'step'; line: number; amount: Expr }
  | { k: 'walk'; line: number; amount: Expr }
  | { k: 'act'; line: number; act: Action }
  | { k: 'add'; line: number; item: string }
  | { k: 'put'; line: number; verb: 'place' | 'paint' | 'dig' | 'say' | 'feed'; value: Expr }
  | { k: 'set'; line: number; name: string; value: Expr; op?: '+=' | '-=' }
  | { k: 'setattr'; line: number; obj: string; name: string; value: Expr; op?: '+=' | '-=' }
  | { k: 'assert'; line: number; cond: Expr }
  | { k: 'append'; line: number; name: string; value: Expr }
  | { k: 'each'; line: number; name: string; list: Expr; body: Stmt[] }
  | { k: 'def'; line: number; name: string; params: string[]; body: Stmt[] }
  | { k: 'call'; line: number; name: string; args: Expr[] }
  | { k: 'return'; line: number; value?: Expr }
  | { k: 'if'; line: number; branches: Branch[]; otherwise?: { line: number; body: Stmt[] } }
  | { k: 'turn'; line: number; dir: 'left' | 'right' } | { k: 'turnBy'; line: number; amount: Expr }
  | { k: 'turnTo'; line: number; target: string }
  | { k: 'for'; line: number; name: string; count: Expr; body: Stmt[] }
  | { k: 'while'; line: number; cond: Expr; body: Stmt[] };

export class CodeError extends Error {
  constructor(public line: number, message: string) { super(message); }
}

export const LIMITS = { chars: 5000, lines: 60, depth: 3, loopCount: 20 } as const;
const WORDS = ['step', 'turn', 'turnTo', 'distanceTo', 'left', 'right', 'for', 'while', 'in', 'range', 'walk', 'if', 'elif', 'else', 'and', 'or', 'not', 'add', 'def', 'return', 'place', 'paint', 'dig', 'say', 'feed', 'append', 'len', 'assert', ...ACTIONS];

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

type Tok = { t: 'num' | 'id' | 'op' | 'str'; v: string };
function tokens(text: string, line: number): Tok[] {
  const out: Tok[] = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|("[^"]*"|'[^']*')|(==|!=|<=|>=|\+=|-=|<|>|=|\(|\)|\+|-|\*|\/|%|:|\[|\]|,|\.))/y;
  let i = 0;
  while (i < text.length) {
    if (/^\s*$/.test(text.slice(i))) break;
    re.lastIndex = i;
    const m = re.exec(text);
    if (!m) {
      const rest = text.slice(i).trim();
      throw new CodeError(line, /^["']/.test(rest) ? 'A closing quote is missing.' : `I don't understand "${rest.split(/\s+/)[0]}".`);
    }
    out.push(m[1] !== undefined ? { t: 'num', v: m[1] } : m[2] !== undefined ? { t: 'id', v: m[2] } : m[3] !== undefined ? { t: 'str', v: m[3].slice(1, -1) } : { t: 'op', v: m[4] });
    i = re.lastIndex;
  }
  return out;
}

/** `vars` are names that hold values: loop counters and, in some worlds, read-only facts like `customer`. `cond` allows comparisons and and/or/not. */
function parseExpr(toks: Tok[], line: number, names: string[], loopVars: string[], allowed: Command[], cond = false, funcs: Map<string, number> = new Map()): Expr {
  let p = 0;
  const peek = () => toks[p];
  const take = () => toks[p++];
  const factor = (): Expr => {
    let e = primary();
    // Indexing: word[0], holes[i]
    // Indexing and object attributes: word[0], holes[i], player.x
    while (peek()?.v === '[' || peek()?.v === '.') {
      if (take().v === '.') {
        const n = take();
        if (!n || n.t !== 'id') throw new CodeError(line, 'Write a name after the dot, like player.x');
        e = { k: 'attr', of: e, name: n.v };
        continue;
      }
      const at = sum();
      if (take()?.v !== ']') throw new CodeError(line, 'A closing ] is missing.');
      e = { k: 'index', of: e, at };
    }
    return e;
  };
  const primary = (): Expr => {
    const t = take();
    if (!t) throw new CodeError(line, 'A number is missing here, like step 10.');
    if (t.t === 'num') return { k: 'num', v: Number(t.v) };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'id' && (t.v === 'True' || t.v === 'False')) return { k: 'bool', v: t.v === 'True' };
    if (t.t === 'op' && t.v === '-') return { k: 'neg', e: factor() };
    if (t.t === 'op' && t.v === '[') {
      const items: Expr[] = [];
      if (peek()?.v !== ']') for (;;) { items.push(cond ? either() : sum()); if (peek()?.v === ',') { take(); continue; } break; }
      if (take()?.v !== ']') throw new CodeError(line, 'A closing ] is missing. Lists look like [1, 2, 3].');
      return { k: 'list', items };
    }
    if (t.t === 'id' && t.v === 'len' && peek()?.v === '(') {
      take(); const e = cond ? either() : sum();
      if (take()?.v !== ')') throw new CodeError(line, 'A closing ) is missing.');
      return { k: 'len', e };
    }
    if (t.t === 'op' && t.v === '(') { const e = cond ? either() : sum(); if (take()?.v !== ')') throw new CodeError(line, 'A closing ) is missing.'); return e; }
    if (t.t === 'id' && t.v === 'distanceTo') {
      if (!allowed.includes('distanceTo')) throw new CodeError(line, '"distanceTo" unlocks in a later level.');
      const n = take();
      if (!n || n.t !== 'id') throw new CodeError(line, 'distanceTo needs an object, like distanceTo bolt.');
      return { k: 'dist', target: object(n.v, line, names) };
    }
    if (t.t === 'id' && peek()?.v === '(' ) {
      take();
      if (!funcs.has(t.v)) throw new CodeError(line, allowed.includes('def') ? `Define ${t.v} with def before you use it.` : `"${t.v}" isn't something you can use here.`);
      const args: Expr[] = [];
      if (peek()?.v !== ')') for (;;) { args.push(cond ? either() : sum()); if (peek()?.v === ',') { take(); continue; } break; }
      if (take()?.v !== ')') throw new CodeError(line, 'A closing ) is missing.');
      const want = funcs.get(t.v)!;
      if (args.length !== want) throw new CodeError(line, `${t.v} needs ${want} value${want === 1 ? '' : 's'} in the brackets, but got ${args.length}.`);
      return { k: 'call', name: t.v, args };
    }
    if (t.t === 'id' && loopVars.includes(t.v)) return { k: 'var', name: t.v };
    if (t.t === 'id' && cond && names.includes(t.v)) throw new CodeError(line, `Put quotes around words you compare, like "${t.v}".`);
    if (t.t === 'id') { const s = suggest(t.v, [...names, ...loopVars]); throw new CodeError(line, `"${t.v}" is not a ${cond ? 'value' : 'number'} here.${s ? ` Did you mean ${s}?` : ''}`); }
    throw new CodeError(line, `Unexpected "${t.v}".`);
  };
  const product = (): Expr => { let e = factor(); while (peek() && (peek().v === '*' || peek().v === '/' || peek().v === '%')) { const op = take().v as '*' | '/' | '%'; e = { k: 'bin', op, a: e, b: factor() }; } return e; };
  const sum = (): Expr => { let e = product(); while (peek() && (peek().v === '+' || peek().v === '-')) { const op = take().v as '+' | '-'; e = { k: 'bin', op, a: e, b: product() }; } return e; };
  const CMP = ['==', '!=', '<', '>', '<=', '>='];
  const compare = (): Expr => {
    const a = sum(), op = peek()?.v;
    if (peek()?.t === 'id' && (op === 'in' || (op === 'not' && toks[p + 1]?.v === 'in'))) { const not = op === 'not'; take(); if (not) take(); return { k: 'in', a, b: sum(), not }; }
    if (op === '=') throw new CodeError(line, 'Use == to compare two things. A single = is not a comparison.');
    if (peek()?.t === 'op' && CMP.includes(op)) { take(); return { k: 'cmp', op: op as '==', a, b: sum() }; }
    return a;
  };
  const negate = (): Expr => peek()?.t === 'id' && peek().v === 'not' ? (take(), { k: 'not', e: negate() }) : compare();
  const both = (): Expr => { let e = negate(); while (peek()?.t === 'id' && peek().v === 'and') { take(); e = { k: 'logic', op: 'and', a: e, b: negate() }; } return e; };
  const either = (): Expr => { let e = both(); while (peek()?.t === 'id' && peek().v === 'or') { take(); e = { k: 'logic', op: 'or', a: e, b: both() }; } return e; };
  const e = cond ? either() : sum();
  if (p < toks.length) throw new CodeError(line, toks[p].v === '=' ? 'Use == to compare two things.' : `Unexpected "${toks[p].v}" at the end of the line.`);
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
export function parse(source: string, names: string[], allowed: Command[], facts: string[] = [], known: Map<string, number> = new Map()): Stmt[] {
  if (source.length > LIMITS.chars) throw new CodeError(1, `Keep your program under ${LIMITS.chars} characters.`);
  const raw = source.replace(/\r/g, '').split('\n');
  if (raw.length > LIMITS.lines) throw new CodeError(LIMITS.lines, `Use at most ${LIMITS.lines} lines.`);
  const lines = raw.map((text, i) => ({ line: i + 1, text: text.split('#')[0].replace(/\s+$/, '') })).filter(l => l.text.trim());
  for (const l of lines) if (/\t/.test(l.text)) throw new CodeError(l.line, 'Use spaces, not tabs, to indent.');
  let cursor = 0;
  const funcs = new Map<string, number>(known);
  // Words that hold values: the level's facts, then variables as the code creates them.
  const scope = [...facts];
  const RESERVED = new Set([...WORDS, 'True', 'False', 'range', 'in']);
  const can = (c: Command, line: number, word: string) => { if (!allowed.includes(c)) throw new CodeError(line, `"${word}" unlocks in a later level.`); };

  function block(indent: number, depth: number, loopVars: string[], inDef = false): Stmt[] {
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
        const count = parseExpr(tokens(loop[2], line), line, names, [...loopVars, ...scope], allowed, false, funcs);
        const next = lines[cursor];
        const inner = next ? next.text.length - next.text.trimStart().length : 0;
        if (!next || inner <= indent) throw new CodeError(line, 'Indent the lines you want to repeat under the for line.');
        out.push({ k: 'for', line, name: loop[1], count, body: block(inner, depth + 1, [...loopVars, loop[1]], inDef) });
        continue;
      }
      const each = !loop && /^for\s+([A-Za-z_]\w*)\s+in\s+(.+?)\s*:$/.exec(body);
      if (each) {
        can('for', line, 'for');
        if (depth >= LIMITS.depth) throw new CodeError(line, `Use at most ${LIMITS.depth} loops inside each other.`);
        const list = parseExpr(tokens(each[2], line), line, names, [...loopVars, ...scope], allowed, false, funcs);
        const next = lines[cursor], inner = next ? next.text.length - next.text.trimStart().length : 0;
        if (!next || inner <= indent) throw new CodeError(line, 'Indent the lines you want to repeat under the for line.');
        out.push({ k: 'each', line, name: each[1], list, body: block(inner, depth + 1, [...loopVars, each[1]], inDef) });
        continue;
      }
      if (/^for\b/.test(body)) throw new CodeError(line, 'Write a loop like: for i in range(3):  or  for item in holes:');
      const until = /^while\s+(.+?)\s*:$/.exec(body);
      if (until) {
        can('while', line, 'while');
        if (depth >= LIMITS.depth) throw new CodeError(line, `Use at most ${LIMITS.depth} loops inside each other.`);
        const cond = parseExpr(tokens(until[1], line), line, names, [...loopVars, ...scope], allowed, true, funcs);
        const next = lines[cursor], inner = next ? next.text.length - next.text.trimStart().length : 0;
        if (!next || inner <= indent) throw new CodeError(line, 'Indent the lines you want to repeat under the while line.');
        out.push({ k: 'while', line, cond, body: block(inner, depth + 1, loopVars, inDef) });
        continue;
      }
      if (/^while\b/.test(body)) { can('while', line, 'while'); throw new CodeError(line, 'Write it like: while count < 3:  (end with a colon).'); }
      if (/^assert\b/.test(body)) {
        can('assert', line, 'assert');
        const rest = body.slice(6).trim();
        if (!rest) throw new CodeError(line, 'What should be true? Like: assert clamp(12) == 9');
        out.push({ k: 'assert', line, cond: parseExpr(tokens(rest, line), line, names, [...loopVars, ...scope], allowed, true, funcs) });
        continue;
      }
      const field = /^([A-Za-z_]\w*)\.([A-Za-z_]\w*)\s*(\+=|-=|=)(?!=)\s*(.*)$/.exec(body);
      if (field) {
        can('set', line, `${field[1]}.${field[2]} ${field[3]}`);
        if (![...loopVars, ...scope].includes(field[1])) throw new CodeError(line, `There's no object called ${field[1]} here.`);
        if (!field[4]) throw new CodeError(line, `What should ${field[1]}.${field[2]} hold? Like: ${field[1]}.${field[2]} = 0`);
        const value = parseExpr(tokens(field[4], line), line, names, [...loopVars, ...scope], allowed, true, funcs);
        out.push({ k: 'setattr', line, obj: field[1], name: field[2], value, ...(field[3] !== '=' ? { op: field[3] as '+=' } : {}) });
        continue;
      }
      const bump = /^([A-Za-z_]\w*)\s*(\+=|-=)\s*(.*)$/.exec(body);
      if (bump) {
        can('set', line, `${bump[1]} ${bump[2]}`);
        if (![...loopVars, ...scope].includes(bump[1])) throw new CodeError(line, `${bump[1]} has no value yet. Give it one first, like ${bump[1]} = 0.`);
        if (facts.includes(bump[1])) throw new CodeError(line, `${bump[1]} is given to you, so it can't be changed.`);
        if (!bump[3]) throw new CodeError(line, `Add how much? Like: ${bump[1]} ${bump[2]} 1`);
        out.push({ k: 'set', line, name: bump[1], value: parseExpr(tokens(bump[3], line), line, names, [...loopVars, ...scope], allowed, true, funcs), op: bump[2] as '+=' });
        continue;
      }
      const set = /^([A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/.exec(body);
      if (set) {
        can('set', line, `${set[1]} =`);
        if (facts.includes(set[1])) throw new CodeError(line, `${set[1]} is given to you, so it can't be changed. Make your own variable with a new name.`);
        if (RESERVED.has(set[1])) throw new CodeError(line, `"${set[1]}" is already a word in the language. Choose another name.`);
        if (!set[2]) throw new CodeError(line, `What should ${set[1]} hold? Like: ${set[1]} = 0`);
        const value = parseExpr(tokens(set[2], line), line, names, [...loopVars, ...scope], allowed, true, funcs);
        if (!scope.includes(set[1]) && !loopVars.includes(set[1])) scope.push(set[1]);
        out.push({ k: 'set', line, name: set[1], value });
        continue;
      }
      const append = /^([A-Za-z_]\w*)\.append\s*\((.*)\)$/.exec(body);
      if (append || /\.append\b/.test(body)) {
        can('append', line, 'append');
        if (!append) throw new CodeError(line, 'Write it like: gems.append(i)');
        if (![...loopVars, ...scope].includes(append[1])) throw new CodeError(line, `Make the list first, like: ${append[1]} = []`);
        if (facts.includes(append[1])) throw new CodeError(line, `${append[1]} is given to you, so it can't be changed.`);
        out.push({ k: 'append', line, name: append[1], value: parseExpr(tokens(append[2], line), line, names, [...loopVars, ...scope], allowed, true, funcs) });
        continue;
      }
      const def = /^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(:?)$/.exec(body);
      if (def || /^def\b/.test(body)) {
        can('def', line, 'def');
        if (!def) throw new CodeError(line, 'Write a function like: def car(color):');
        if (!def[3]) throw new CodeError(line, 'End the def line with a colon, like: def car(color):');
        if (depth > 0) throw new CodeError(line, 'Put def at the start of a line, not inside another block.');
        if (RESERVED.has(def[1])) throw new CodeError(line, `"${def[1]}" is already a word in the language. Choose another name for your function.`);
        const params = def[2].split(',').map(x => x.trim()).filter(Boolean);
        for (const q of params) if (!/^[A-Za-z_]\w*$/.test(q)) throw new CodeError(line, `"${q}" can't be a parameter name. Use a single word, like color.`);
        if (new Set(params).size !== params.length) throw new CodeError(line, 'Give each parameter a different name.');
        funcs.set(def[1], params.length);
        const next = lines[cursor], inner = next ? next.text.length - next.text.trimStart().length : 0;
        if (!next || inner <= indent) throw new CodeError(line, `Indent the lines that belong to ${def[1]}.`);
        out.push({ k: 'def', line, name: def[1], params, body: block(inner, depth + 1, params, true) });
        continue;
      }
      if (/^return\b/.test(body)) {
        can('return', line, 'return');
        if (!inDef) throw new CodeError(line, 'return only works inside a def.');
        const rest = body.slice(6).trim();
        out.push({ k: 'return', line, ...(rest ? { value: parseExpr(tokens(rest, line), line, names, [...loopVars, ...scope], allowed, true, funcs) } : {}) });
        continue;
      }
      const branch = /^(if|elif)\b\s*(.*?)\s*(:?)$/.exec(body), other = /^else\b\s*(:?)\s*$/.exec(body);
      if (branch || other) {
        const word = branch ? branch[1] : 'else';
        can(word as Command, line, word);
        if (word !== 'if') throw new CodeError(line, `${word} needs an if above it, at the same indent.`);
        if (!branch![3]) throw new CodeError(line, 'End the if line with a colon, like: if customer == "monkey":');
        if (!branch![2]) throw new CodeError(line, 'What should Milo check? Like: if customer == "monkey":');
        if (depth >= LIMITS.depth) throw new CodeError(line, `Use at most ${LIMITS.depth} blocks inside each other.`);
        const body = (head: number, what: string) => {
          const next = lines[cursor], inner = next ? next.text.length - next.text.trimStart().length : 0;
          if (!next || inner <= indent) throw new CodeError(head, `Indent the lines that run ${what}.`);
          return block(inner, depth + 1, loopVars, inDef);
        };
        const cond = (text: string, at: number) => parseExpr(tokens(text, at), at, names, [...loopVars, ...scope], allowed, true, funcs);
        const stmt: Extract<Stmt, { k: 'if' }> = { k: 'if', line, branches: [{ line, cond: cond(branch![2], line), body: body(line, 'when the if is true') }] };
        while (cursor < lines.length) {
          const l = lines[cursor], sp = l.text.length - l.text.trimStart().length, t = l.text.trim();
          if (sp !== indent) break;
          const el = /^elif\b\s*(.*?)\s*(:?)$/.exec(t), es = /^else\b\s*(:?)\s*$/.exec(t);
          if (!el && !es) break;
          cursor++;
          if (el) {
            can('elif', l.line, 'elif');
            if (!el[2]) throw new CodeError(l.line, 'End the elif line with a colon.');
            if (stmt.otherwise) throw new CodeError(l.line, 'elif must come before else.');
            stmt.branches.push({ line: l.line, cond: cond(el[1], l.line), body: body(l.line, 'when this elif is true') });
          } else {
            can('else', l.line, 'else');
            if (!es![1]) throw new CodeError(l.line, 'Write else with a colon: else:');
            if (stmt.otherwise) throw new CodeError(l.line, 'An if can only have one else.');
            stmt.otherwise = { line: l.line, body: body(l.line, 'otherwise') };
          }
        }
        out.push(stmt);
        continue;
      }
      const toks = tokens(body, line);
      const head = toks[0];
      if (head.t !== 'id') throw new CodeError(line, 'Start the line with a command, like step or turn.');
      const rest = toks.slice(1);
      if (rest[0]?.v === '(' && head.t === 'id' && !ACTIONS.includes(head.v as Action)) {
        const call = parseExpr(toks, line, names, [...loopVars, ...scope], allowed, false, funcs);
        if (call.k !== 'call') throw new CodeError(line, 'Start the line with a command.');
        out.push({ k: 'call', line, name: call.name, args: call.args });
        continue;
      }
      switch (head.v) {
        case 'step':
          can('step', line, 'step');
          if (!rest.length) throw new CodeError(line, 'How far? Add a number, like step 10.');
          out.push({ k: 'step', line, amount: parseExpr(rest, line, names, [...loopVars, ...scope], allowed, false, funcs) });
          break;
        case 'turn':
          can('turn', line, 'turn');
          if (rest.length === 1 && rest[0].t === 'id' && (rest[0].v === 'left' || rest[0].v === 'right')) out.push({ k: 'turn', line, dir: rest[0].v });
          else if (!rest.length) throw new CodeError(line, 'Which way? Try turn left or turn right.');
          else if (rest[0].t === 'id' && !loopVars.includes(rest[0].v)) throw new CodeError(line, `Turn left, right, or a number of degrees.${suggest(rest[0].v) ? ` Did you mean ${suggest(rest[0].v)}?` : ''}`);
          else out.push({ k: 'turnBy', line, amount: parseExpr(rest, line, names, [...loopVars, ...scope], allowed, false, funcs) });
          break;
        case 'turnTo':
          can('turnTo', line, 'turnTo');
          if (rest.length !== 1 || rest[0].t !== 'id') throw new CodeError(line, 'turnTo needs one object, like turnTo bolt.');
          out.push({ k: 'turnTo', line, target: object(rest[0].v, line, names) });
          break;
        case 'walk':
          can('walk', line, 'walk');
          if (!rest.length) throw new CodeError(line, 'How far? Add a number, like walk 2.');
          out.push({ k: 'walk', line, amount: parseExpr(rest, line, names, [...loopVars, ...scope], allowed, false, funcs) });
          break;
        case 'add': {
          can('add', line, 'add');
          if (rest.length !== 1 || rest[0].t === 'num') throw new CodeError(line, `Add what? Like: add ${names[0] ?? 'banana'}.`);
          if (rest[0].t === 'str') throw new CodeError(line, `No quotes needed here. Write: add ${rest[0].v}`);
          out.push({ k: 'add', line, item: object(rest[0].v, line, names) });
          break;
        }
        case 'dig': case 'say': case 'feed': {
          can(head.v, line, head.v);
          if (!rest.length) throw new CodeError(line, head.v === 'dig' ? 'Which hole? Like: dig 2' : head.v === 'feed' ? 'Feed how many? Like: feed pellets' : 'Say what? Like: say count');
          out.push({ k: 'put', line, verb: head.v, value: parseExpr(rest, line, names, [...loopVars, ...scope], allowed, head.v === 'say', funcs) });
          break;
        }
        case 'place': case 'paint': {
          can(head.v, line, head.v);
          if (!rest.length) throw new CodeError(line, head.v === 'place' ? 'Place what? Like: place wheel' : 'Paint which colour? Like: paint red');
          out.push({ k: 'put', line, verb: head.v, value: parseExpr(rest, line, names, [...loopVars, ...scope], allowed, false, funcs) });
          break;
        }
        case 'jump': case 'climb': case 'pick': case 'drop': case 'plank': case 'serve': case 'pack': case 'lay': case 'carry': {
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
  return program.reduce((n, s) => n + 1 + (s.k === 'for' || s.k === 'while' || s.k === 'def' || s.k === 'each' ? statementCount(s.body) : s.k === 'if' ? s.branches.reduce((m, b, i) => m + (i ? 1 : 0) + statementCount(b.body), 0) + (s.otherwise ? 1 + statementCount(s.otherwise.body) : 0) : 0), 0);
}
