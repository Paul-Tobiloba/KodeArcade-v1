// Runs a program at Milo's smoothie stand (Decision Jungle). The code runs once for each
// customer, with `customer` (the animal, as text) and `size` (1 to 3) to check. Each run
// must `serve` exactly once, and the smoothie must match the chalkboard. Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Fruit, StandEvent, StandLevel, StandResult } from './types';

export const FRUITS: Fruit[] = ['banana', 'carrot', 'mango', 'berry', 'coconut'];
export const STAND = { maxStatements: 400 } as const;
type Value = number | string | boolean;
const list = (fruit: Fruit[]) => {
  if (!fruit.length) return 'a plain smoothie';
  const counts = new Map<Fruit, number>();
  for (const f of fruit) counts.set(f, (counts.get(f) ?? 0) + 1);
  const parts = [...counts].map(([f, n]) => n > 1 ? `${n} ${f === 'berry' ? 'berries' : `${f}s`}` : f);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
};
const same = (a: Fruit[], b: Fruit[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

export function runStand(level: StandLevel, source: string): StandResult {
  let program: Stmt[];
  try { program = parse(source, FRUITS, level.commands, level.facts); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: StandEvent[] = [];
  let executed = 0;

  class Stop extends Error { constructor(public result: Pick<StandResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };

  let outcome: Pick<StandResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    level.customers.forEach((c, i) => {
      events.push({ type: 'arrive', i });
      const cup: Fruit[] = [];
      let served = false;
      const facts: Record<string, Value> = { customer: c.animal, size: c.size };
      const value = (e: Expr, vars: Record<string, Value>, line: number): Value => {
        switch (e.k) {
          case 'num': return e.v;
          case 'str': return e.v;
          case 'var': return vars[e.name];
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
            if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: use < and > with numbers, like size > 2.`, line);
            return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
          }
          default: return fail(`Line ${line}: that can't be used at the stand.`, line);
        }
      };
      const truthy = (v: Value) => v !== false && v !== 0 && v !== '';
      const exec = (list_: Stmt[], vars: Record<string, Value>) => {
        for (const s of list_) {
          if (++executed > STAND.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
          if (s.k === 'add') { cup.push(s.item as Fruit); events.push({ type: 'add', line: s.line, i, item: s.item as Fruit }); if (cup.length > 8) fail(`Line ${s.line}: the cup is full! A smoothie holds at most 8 fruit.`, s.line); }
          else if (s.k === 'act' && s.act === 'serve') {
            if (served) fail(`Line ${s.line}: Milo already served the ${c.animal}. Use serve once for each customer.`, s.line);
            served = true;
            const want = level.order(c), ok = same(cup, want);
            events.push({ type: 'serve', line: s.line, i, ok, got: [...cup] });
            if (!ok) fail(`The ${c.animal}${level.facts.includes('size') ? ` (size ${c.size})` : ''} wanted ${list(want)}, but got ${list(cup)}.`, s.line);
          } else if (s.k === 'if') {
            let ran = false;
            for (const b of s.branches) {
              const yes = truthy(value(b.cond, vars, b.line));
              events.push({ type: 'check', line: b.line, i, result: yes });
              if (yes) { exec(b.body, vars); ran = true; break; }
            }
            if (!ran && s.otherwise) { events.push({ type: 'check', line: s.otherwise.line, i, result: true }); exec(s.otherwise.body, vars); }
          } else if (s.k === 'for') {
            const n = value(s.count, vars, s.line);
            if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: range needs a whole number from 0 to 20.`, s.line);
            for (let k = 0; k < (n as number); k++) exec(s.body, { ...vars, [s.name]: k });
          } else fail(`Line ${s.line}: that command isn't used at the stand.`, s.line);
        }
      };
      exec(program, facts);
      if (!served) fail(`Milo never served the ${c.animal}. Every customer needs a serve.`);
    });
    outcome = { status: 'win', message: 'Every customer got the right smoothie!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
