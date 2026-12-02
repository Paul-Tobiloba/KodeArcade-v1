// Runs a program in Pip the Parrot's arcade (Game Lab): state, objects and testing.
// Game levels: the learner's on_key(key) and on_tick() run for each tick of fixed key scripts,
// and every frame is compared with the same game run from the level's reference solution.
// Test levels: the learner's assert lines run against Pip's real function (all must pass)
// and against buggy versions (each must be caught by at least one assert). Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { ArcadeEvent, ArcadeLevel, ArcadeObjects, ArcadeResult, Command, GameObj } from './types';

export const ARCADE = { maxStatements: 4000, maxDepth: 20 } as const;
type Value = number | string | boolean | undefined | GameObj | Value[];
const clone = (o: ArcadeObjects): ArcadeObjects => JSON.parse(JSON.stringify(o));
const kind = (v: Value) => Array.isArray(v) ? 'a list' : typeof v === 'object' ? 'an object' : typeof v === 'string' ? 'a word' : typeof v === 'number' ? 'a number' : v === undefined ? 'nothing' : 'True or False';
export const showValue = (v: Value): string => Array.isArray(v) ? `[${v.map(showValue).join(', ')}]` : typeof v === 'string' ? `"${v}"` : v === true ? 'True' : v === false ? 'False' : v === undefined ? 'nothing' : typeof v === 'object' ? 'an object' : String(v);
const equal = (a: Value, b: Value): boolean => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => equal(x, b[i])) : a === b;
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'assert' && s.k === 'assert') || ((s.k === 'for' || s.k === 'each' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));

class Stop extends Error { constructor(public result: Pick<ArcadeResult, 'status' | 'message' | 'line'>) { super(result.message); } }
class Return { constructor(public value: Value) { } }
class AssertFail { constructor(public line: number) { } }
const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };

/** One interpreter run: globals are the arcade objects; functions see their parameters plus the globals. */
function machine(objects: ArcadeObjects, onAssert: 'throw' | ((line: number, ok: boolean) => void)) {
  const defs = new Map<string, Extract<Stmt, { k: 'def' }>>();
  const globals: Record<string, Value> = { ...objects } as Record<string, Value>;
  let executed = 0, depth = 0, current = 0;
  const truthy = (v: Value) => Array.isArray(v) ? v.length > 0 : v !== false && v !== 0 && v !== '' && v !== undefined;
  const lookup = (name: string, vars: Record<string, Value>, line: number): Value => name in vars ? vars[name] : name in globals ? globals[name] : fail(`Line ${line}: ${name} has no value yet.`, line);
  const call = (name: string, args: Value[], line: number): Value => {
    const def = defs.get(name);
    if (!def) return fail(`Line ${line}: run the def for ${name} before you use it.`, line);
    if (++depth > ARCADE.maxDepth) fail(`Line ${line}: too many functions inside each other. Does ${name} call itself forever?`, line);
    try { exec(def.body, Object.fromEntries(def.params.map((p, k) => [p, args[k]]))); return undefined; }
    catch (r) { if (r instanceof Return) return r.value; throw r; }
    finally { depth--; }
  };
  const value = (e: Expr, vars: Record<string, Value>, line: number): Value => {
    switch (e.k) {
      case 'num': return e.v;
      case 'str': return e.v;
      case 'bool': return e.v;
      case 'var': return lookup(e.name, vars, line);
      case 'list': return e.items.map(x => value(x, vars, line));
      case 'attr': {
        const o = value(e.of, vars, line);
        if (!o || typeof o !== 'object' || Array.isArray(o)) return fail(`Line ${line}: only objects have .${e.name}, but this is ${kind(o)}.`, line);
        return e.name in o ? o[e.name] : fail(`Line ${line}: this object has no ${e.name}. It has ${Object.keys(o).join(', ')}.`, line);
      }
      case 'neg': { const v = value(e.e, vars, line); return typeof v === 'number' ? -v : fail(`Line ${line}: only numbers can be negative.`, line); }
      case 'not': return !truthy(value(e.e, vars, line));
      case 'logic': return e.op === 'and' ? truthy(value(e.a, vars, line)) && truthy(value(e.b, vars, line)) : truthy(value(e.a, vars, line)) || truthy(value(e.b, vars, line));
      case 'len': { const v = value(e.e, vars, line); return Array.isArray(v) || typeof v === 'string' ? v.length : fail(`Line ${line}: len() needs a list or a word.`, line); }
      case 'index': {
        const of = value(e.of, vars, line), at = value(e.at, vars, line);
        if (!Array.isArray(of) && typeof of !== 'string') return fail(`Line ${line}: you can only use [ ] on a list or a word.`, line);
        if (typeof at !== 'number' || !Number.isInteger(at) || at < -of.length || at >= of.length) return fail(`Line ${line}: there's no item ${String(at)}.`, line);
        return of[at < 0 ? of.length + at : at];
      }
      case 'in': { const a = value(e.a, vars, line), b = value(e.b, vars, line); const f = Array.isArray(b) ? b.some(x => equal(x, a)) : typeof b === 'string' && typeof a === 'string' && b.includes(a); return e.not ? !f : f; }
      case 'bin': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
        if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: you can't do ${e.op} with ${kind(a)} and ${kind(b)}.`, line);
        if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? ((a % b) + b) % b : a / b;
      }
      case 'cmp': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if (e.op === '==') return equal(a, b);
        if (e.op === '!=') return !equal(a, b);
        if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: use < and > with numbers.`, line);
        return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
      }
      case 'call': return call(e.name, e.args.map(a => value(a, vars, line)), line);
      default: return fail(`Line ${line}: that can't be used in the arcade.`, line);
    }
  };
  const combine = (old: Value, v: Value, op: '+=' | '-=' | undefined, line: number): Value => {
    if (!op) return v;
    if (typeof old === 'number' && typeof v === 'number') return op === '+=' ? old + v : old - v;
    if (op === '+=' && typeof old === 'string' && typeof v === 'string') return old + v;
    return fail(`Line ${line}: you can't do ${op} with ${kind(old)} and ${kind(v)}.`, line);
  };
  function exec(list: Stmt[], vars: Record<string, Value>) {
    for (const s of list) {
      current = s.line;
      if (++executed > ARCADE.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
      switch (s.k) {
        case 'def': defs.set(s.name, s); break;
        case 'call': call(s.name, s.args.map(a => value(a, vars, s.line)), s.line); break;
        case 'return': throw new Return(s.value ? value(s.value, vars, s.line) : undefined);
        case 'set': {
          const v = value(s.value, vars, s.line), local = s.name in vars;
          const target = local ? vars : globals;
          target[s.name] = combine(target[s.name], v, s.op, s.line);
          break;
        }
        case 'setattr': {
          const o = lookup(s.obj, vars, s.line);
          if (!o || typeof o !== 'object' || Array.isArray(o)) fail(`Line ${s.line}: ${s.obj} isn't an object.`, s.line);
          const obj = o as GameObj;
          if (!(s.name in obj)) fail(`Line ${s.line}: ${s.obj} has no ${s.name}. It has ${Object.keys(obj).join(', ')}.`, s.line);
          const v = combine(obj[s.name], value(s.value, vars, s.line), s.op, s.line);
          if (typeof v === 'object' || v === undefined) fail(`Line ${s.line}: ${s.obj}.${s.name} can hold a number, a word or True/False.`, s.line);
          obj[s.name] = v as number | string | boolean;
          break;
        }
        case 'assert': {
          const ok = truthy(value(s.cond, vars, s.line));
          if (onAssert === 'throw') { if (!ok) throw new AssertFail(s.line); }
          else onAssert(s.line, ok);
          break;
        }
        case 'append': {
          const l = lookup(s.name, vars, s.line);
          if (!Array.isArray(l)) fail(`Line ${s.line}: ${s.name} isn't a list.`, s.line);
          (l as Value[]).push(value(s.value, vars, s.line));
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
          if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 50) fail(`Line ${s.line}: range needs a whole number from 0 to 50.`, s.line);
          for (let k = 0; k < (n as number); k++) { vars[s.name] = k; exec(s.body, vars); }
          break;
        }
        case 'each': {
          const l = value(s.list, vars, s.line);
          if (!Array.isArray(l) && typeof l !== 'string') fail(`Line ${s.line}: for … in needs a list.`, s.line);
          for (const item of l as Value[]) { vars[s.name] = item; exec(s.body, vars); }
          break;
        }
        default: fail(`Line ${s.line}: that command isn't used in the arcade.`, s.line);
      }
    }
  }
  return { defs, exec: (list: Stmt[]) => exec(list, {}), call, at: () => current };
}

const read = (objects: ArcadeObjects, path: string): Value => path.split('.').reduce<Value>((o, k) => o && typeof o === 'object' && !Array.isArray(o) ? (o as GameObj)[k] : Array.isArray(o) ? o.map(x => (x as GameObj)[k]) : undefined, objects as unknown as Value);

/** Play one key script and return every frame. */
function playGame(level: ArcadeLevel, program: Stmt[], keys: (string | null)[], script: number): ArcadeEvent[] {
  const objects = clone(level.objects), m = machine(objects, 'throw'), frames: ArcadeEvent[] = [];
  try {
    m.exec(program);
    keys.forEach((key, tick) => {
      if (key !== null && m.defs.has('on_key')) m.call('on_key', [key], m.defs.get('on_key')!.line);
      if (m.defs.has('on_tick')) m.call('on_tick', [], m.defs.get('on_tick')!.line);
      frames.push({ type: 'frame', script, tick, key, objects: clone(objects), line: m.at() });
    });
  } catch (e) { if (e instanceof AssertFail) fail(`Line ${e.line}: your assert failed. The game didn't match what the test expected.`, e.line); throw e; }
  return frames;
}

export function runArcade(level: ArcadeLevel, source: string): ArcadeResult {
  const facts = Object.keys(level.objects);
  const known = new Map<string, number>();
  let preludes: { name: string; real: boolean; program: Stmt[] }[] = [];
  if (level.mode === 'tests') {
    const real = parse(level.prelude!, [], ['def', 'return', 'if', 'else', 'elif', 'set', 'for'], facts);
    for (const s of real) if (s.k === 'def') known.set(s.name, s.params.length);
    preludes = [{ name: "Pip's real function", real: true, program: real }, ...level.mutants!.map(mu => ({ name: mu.name, real: false, program: parse(mu.code, [], ['def', 'return', 'if', 'else', 'elif', 'set', 'for'], facts) }))];
  }
  let program: Stmt[];
  try { program = parse(source, [], level.commands, facts, known); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: ArcadeEvent[] = [];
  let outcome: Pick<ArcadeResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'assert' ? 'This level needs at least one test. Add an assert line.' : `This level needs ${need}.`);
    if (level.mode === 'tests') {
      if (!uses(program, 'assert')) fail('Write some tests: lines that start with assert.');
      for (const v of preludes) {
        const failed: number[] = []; let passed = 0;
        const m = machine(clone(level.objects), (line, ok) => { if (ok) passed++; else failed.push(line); });
        m.exec(v.program); m.exec(program);
        const ok = v.real ? failed.length === 0 : failed.length > 0;
        events.push({ type: 'variant', name: v.name, real: v.real, passed, failed, ok });
        if (v.real && !ok) fail(`Line ${failed[0]}: this test fails on Pip's real function, so the test itself is wrong. Check the answer you expect.`, failed[0]);
      }
      const missed = events.filter(e => e.type === 'variant' && !e.real && !e.ok);
      if (missed.length) fail(`Your tests didn't catch ${missed.length === 1 ? 'one bug' : `${missed.length} bugs`}: ${missed.map(e => e.type === 'variant' ? e.name : '').join('; ')}. Add a test that would fail on ${missed.length === 1 ? 'it' : 'them'}.`);
      outcome = { status: 'win', message: `Your tests pass on the real function and caught all ${level.mutants!.length} bugs!` };
    } else {
      for (const h of level.handlers ?? []) if (!program.some(s => s.k === 'def' && s.name === h)) fail(`Your game needs ${h === 'on_key' ? 'def on_key(key):' : 'def on_tick():'} — the arcade runs it ${h === 'on_key' ? 'when a key is pressed' : 'on every tick'}.`);
      const reference = parse(level.solution, [], level.commands, facts);
      (level.scripts ?? [[]]).forEach((keys, si) => {
        const want = playGame(level, reference, keys, si), got = playGame(level, program, keys, si);
        for (let t = 0; t < got.length; t++) {
          events.push(got[t]);
          for (const path of level.watch ?? []) {
            const a = read((got[t] as Extract<ArcadeEvent, { type: 'frame' }>).objects, path), b = read((want[t] as Extract<ArcadeEvent, { type: 'frame' }>).objects, path);
            if (!equal(a, b)) fail(`${(level.scripts?.length ?? 1) > 1 ? `Game ${si + 1}, tick` : 'Tick'} ${t + 1}${keys[t] ? ` (key "${keys[t]}")` : ''}: ${path} should be ${showValue(b)}, but it was ${showValue(a)}.`);
          }
        }
      });
      outcome = { status: 'win', message: (level.scripts?.length ?? 1) > 1 ? `Your game played perfectly in all ${level.scripts!.length} test runs!` : 'Your game played perfectly!' };
    }
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
