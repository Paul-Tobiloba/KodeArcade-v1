// Runs a program at Milo's smoothie stand (Decision Jungle) or Byte's Fix-it Shop (Code Explorers). The code runs once for each
// customer, with `customer` (the animal, as text) and `size` (1 to 3) to check. Each run
// must `serve` exactly once, and the smoothie must match the chalkboard. Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, Fruit, RobotColor, ShopLevel, StandEvent, StandLevel, StandResult, Tool } from './types';

export const FRUITS: Fruit[] = ['banana', 'carrot', 'mango', 'berry', 'coconut'];
export const STAND = { maxStatements: 400 } as const;
type Value = number | string | boolean;
export const TOOLS: Tool[] = ['oil', 'bolt', 'gear', 'battery', 'spring'];
const PLURAL: Record<string, string> = { berry: 'berries', battery: 'batteries', oil: 'cans of oil' };
const listOf = (none: string) => (items: string[]) => {
  if (!items.length) return none;
  const counts = new Map<string, number>();
  for (const f of items) counts.set(f, (counts.get(f) ?? 0) + 1);
  const parts = [...counts].map(([f, n]) => n > 1 ? `${n} ${PLURAL[f] ?? `${f}s`}` : f);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
};
const same = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/** What changes between Milo's stand and Byte's shop: who is in the queue and how it is said. */
type Queue<C, I extends string> = {
  commands: Command[]; target: number; items: I[]; facts: string[];
  people: C[]; factsOf: (c: C) => Record<string, Value>; order: (c: C) => I[];
  words: {
    who: (c: C) => string; list: (items: I[]) => string; full: string; twice: (c: C) => string; never: (c: C) => string; win: string;
    wanted: (c: C, want: I[], got: I[]) => string;
  };
};

export function runStand(level: StandLevel, source: string): StandResult {
  const list = listOf('a plain smoothie');
  return runQueue<StandLevel['customers'][number], Fruit>(source, {
    commands: level.commands, target: level.target, items: FRUITS, facts: level.facts,
    people: level.customers, factsOf: c => ({ customer: c.color, size: c.size }), order: level.order,
    words: {
      who: c => `${c.color} customer`, list, full: 'the cup is full! A smoothie holds at most 8 fruit.',
      twice: c => `Milo already served the ${c.color} customer. Use serve once for each customer.`,
      never: c => `Milo never served the ${c.color} customer. Every customer needs a serve.`,
      win: 'Every customer got the right smoothie!',
      wanted: (c, want, got) => `The ${c.color} customer${level.facts.includes('size') ? ` (size ${c.size})` : ''} wanted ${list(want)}, but got ${list(got)}.`,
    },
  });
}

export function runShop(level: ShopLevel, source: string): StandResult<Tool> {
  const list = listOf('nothing');
  return runQueue<RobotColor, Tool>(source, {
    commands: level.commands, target: level.target, items: TOOLS, facts: ['robot'],
    people: level.robots, factsOf: r => ({ robot: r }), order: level.order,
    words: {
      who: r => `${r} robot`, list, full: 'the tray is full! A robot can take at most 8 parts.',
      twice: r => `Byte already fixed the ${r} robot. Use one fix it! block for each robot.`,
      never: r => `Byte never fixed the ${r} robot. Every robot needs a fix it! block.`,
      win: 'Every robot is fixed and happy!',
      wanted: (r, want, got) => `The ${r} robot needed ${list(want)}, but got ${list(got)}.`,
    },
  });
}

function runQueue<C, I extends string>(source: string, q: Queue<C, I>): StandResult<I> {
  let program: Stmt[];
  try { program = parse(source, q.items, q.commands, q.facts); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: StandEvent<I>[] = [];
  let executed = 0;

  class Stop extends Error { constructor(public result: Pick<StandResult<I>, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };

  let outcome: Pick<StandResult<I>, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    q.people.forEach((c, i) => {
      events.push({ type: 'arrive', i });
      const cup: I[] = [];
      let served = false;
      const facts = q.factsOf(c);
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
          if (s.k === 'add') { cup.push(s.item as I); events.push({ type: 'add', line: s.line, i, item: s.item as I }); if (cup.length > 8) fail(`Line ${s.line}: ${q.words.full}`, s.line); }
          else if (s.k === 'act' && s.act === 'serve') {
            if (served) fail(`Line ${s.line}: ${q.words.twice(c)}`, s.line);
            served = true;
            const want = q.order(c), ok = same(cup, want);
            events.push({ type: 'serve', line: s.line, i, ok, got: [...cup] });
            if (!ok) fail(q.words.wanted(c, want, cup), s.line);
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
      if (!served) fail(q.words.never(c));
    });
    outcome = { status: 'win', message: q.words.win };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: q.target }, statements) : 0 };
}
