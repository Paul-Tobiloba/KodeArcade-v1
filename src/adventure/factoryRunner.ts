// Runs a program in Fix the Fox's toy workshop (Function Factory). Learners write functions
// with def, call them with values, and use return. Each `pack` checks the toy on the bench
// against the next order on the board. Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, FactoryEvent, FactoryLevel, FactoryResult, Paint, Part, Toy } from './types';

export const PARTS: Part[] = ['body', 'wheel', 'wing', 'gear', 'light'];
export const PAINTS: Paint[] = ['red', 'blue', 'yellow', 'green'];
export const FACTORY = { maxStatements: 600, maxDepth: 12 } as const;
type Value = number | string | boolean | undefined;

const describe = (parts: Part[]) => {
  if (!parts.length) return 'nothing';
  const counts = new Map<Part, number>();
  for (const p of parts) counts.set(p, (counts.get(p) ?? 0) + 1);
  return [...counts].map(([p, n]) => n > 1 ? `${n} ${p}s` : p).join(', ');
};
const same = (a: Part[], b: Part[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
/** Every word that stands for itself in workshop code: parts, colours and a level's extra words. */
export const factoryWords = (level: FactoryLevel) => [...PARTS, ...PAINTS, ...(level.words ?? [])];
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'return' ? s.k === 'return' : c === 'def' ? s.k === 'def' : c === 'for' ? s.k === 'for' : c === 'if' ? s.k === 'if' : false)
  || (s.k === 'for' || s.k === 'def') && uses(s.body, c) || s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || !!s.otherwise && uses(s.otherwise.body, c)));

/** `friendly` (Code Explorers) talks about "your block" instead of functions and defs. */
export function runFactory(level: FactoryLevel, source: string, friendly = false): FactoryResult {
  const words = factoryWords(level);
  let program: Stmt[];
  try { program = parse(source, [], level.commands, words); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: FactoryEvent[] = [];
  const defs = new Map<string, Extract<Stmt, { k: 'def' }>>();
  let toy: Toy = { parts: [], color: null }, packed = 0, executed = 0, depth = 0;

  class Stop extends Error { constructor(public result: Pick<FactoryResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  class Return { constructor(public value: Value) { } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const truthy = (v: Value) => v !== false && v !== 0 && v !== '' && v !== undefined;

  const call = (name: string, args: Value[], line: number): Value => {
    const def = defs.get(name);
    if (!def) return fail(`Line ${line}: run the def for ${name} before you use it.`, line);
    if (++depth > FACTORY.maxDepth) fail(`Line ${line}: too many functions inside each other. Does ${name} call itself forever?`, line);
    events.push({ type: 'call', line, name });
    try { exec(def.body, Object.fromEntries(def.params.map((p, k) => [p, args[k]]))); return undefined; }
    catch (r) { if (r instanceof Return) return r.value; throw r; }
    finally { depth--; }
  };
  const value = (e: Expr, vars: Record<string, Value>, line: number): Value => {
    switch (e.k) {
      case 'num': return e.v;
      case 'str': return e.v;
      case 'var': return e.name in vars ? vars[e.name] : words.includes(e.name) ? e.name : fail(`Line ${line}: ${e.name} has no value here.`, line);
      case 'neg': { const v = value(e.e, vars, line); return typeof v === 'number' ? -v : fail(`Line ${line}: only numbers can be negative.`, line); }
      case 'not': return !truthy(value(e.e, vars, line));
      case 'logic': return e.op === 'and' ? truthy(value(e.a, vars, line)) && truthy(value(e.b, vars, line)) : truthy(value(e.a, vars, line)) || truthy(value(e.b, vars, line));
      case 'bin': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: you can only do maths with numbers.`, line);
        if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
      }
      case 'cmp': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if (e.op === '==') return a === b;
        if (e.op === '!=') return a !== b;
        if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: use < and > with numbers.`, line);
        return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
      }
      case 'call': {
        const v = call(e.name, e.args.map(a => value(a, vars, line)), line);
        return v === undefined ? fail(`Line ${line}: ${e.name} didn't return a value. Add a return line to it.`, line) : v;
      }
      default: return fail(`Line ${line}: that can't be used in the workshop.`, line);
    }
  };
  // Lines run top to bottom in each function's own variables; globals are the workshop words.
  const exec = (list: Stmt[], vars: Record<string, Value>) => {
    for (const s of list) {
      if (++executed > FACTORY.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
      switch (s.k) {
        case 'def': defs.set(s.name, s); break;
        case 'call': call(s.name, s.args.map(a => value(a, vars, s.line)), s.line); break;
        case 'return': throw new Return(s.value ? value(s.value, vars, s.line) : undefined);
        case 'put': {
          if (s.verb === 'dig' || s.verb === 'say') fail(`Line ${s.line}: ${s.verb} isn't used in the workshop.`, s.line);
          const v = value(s.value, vars, s.line);
          if (s.verb === 'place') {
            if (!PARTS.includes(v as Part)) fail(`Line ${s.line}: ${String(v)} isn't a part. Parts are ${PARTS.join(', ')}.`, s.line);
            if (toy.parts.length >= 10) fail(`Line ${s.line}: that toy has too many parts!`, s.line);
            toy = { ...toy, parts: [...toy.parts, v as Part] };
            events.push({ type: 'place', line: s.line, part: v as Part });
          } else {
            if (!PAINTS.includes(v as Paint)) fail(`Line ${s.line}: ${String(v)} isn't a paint colour. Use ${PAINTS.join(', ')}.`, s.line);
            if (!toy.parts.includes('body')) fail(`Line ${s.line}: place a body before you paint.`, s.line);
            toy = { ...toy, color: v as Paint };
            events.push({ type: 'paint', line: s.line, color: v as Paint });
          }
          break;
        }
        case 'act': {
          if (s.act !== 'pack') fail(`Line ${s.line}: ${s.act} isn't used in the workshop.`, s.line);
          const order = level.orders[packed];
          if (!order) fail(`Line ${s.line}: every order is already packed. There's nothing left to build.`, s.line);
          const ok = same(toy.parts, order.parts) && toy.color === order.color;
          events.push({ type: 'pack', line: s.line, i: packed, ok, toy });
          if (!ok) fail(`Toy ${packed + 1} should be a ${order.color} ${order.name} (${describe(order.parts)}), but Fix packed ${toy.color ? `a ${toy.color}` : 'an unpainted'} toy with ${describe(toy.parts)}.`, s.line);
          packed++; toy = { parts: [], color: null };
          break;
        }
        case 'if': {
          let ran = false;
          for (const b of s.branches) if (truthy(value(b.cond, vars, b.line))) { exec(b.body, vars); ran = true; break; }
          if (!ran && s.otherwise) exec(s.otherwise.body, vars);
          break;
        }
        case 'for': {
          const n = value(s.count, vars, s.line);
          if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: range needs a whole number from 0 to 20.`, s.line);
          for (let k = 0; k < (n as number); k++) exec(s.body, { ...vars, [s.name]: k });
          break;
        }
        default: fail(`Line ${s.line}: that command isn't used in the workshop.`, s.line);
      }
      if (packed === level.orders.length) throw new Stop({ status: 'win', message: 'Every toy is built and packed!' });
    }
  };

  let outcome: Pick<FactoryResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'def' ? (friendly ? 'This level is about making your own block. Put the steps inside a make a block block.' : 'This level is about functions. Build the toys with a def.') : `This level is about ${need}. Use ${need} in your code.`);
    exec(program, {});
    const left = level.orders.length - packed;
    outcome = { status: 'fail', message: `${left} more toy${left === 1 ? '' : 's'} to build. ${friendly ? `Did you use your block${defs.size > 1 ? 's' : ''} enough times?` : `Did you call your function${defs.size > 1 ? 's' : ''} enough times?`}` };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
