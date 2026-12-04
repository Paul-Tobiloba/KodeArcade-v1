// Runs a program at Lucky the Hen's coop (Code Explorers, repeat until). Each lay brings 1, 2
// or 3 eggs; the program runs once per day, and each day's luck is different. `eggs` is how
// many eggs are in the basket right now. A basket is full at `need` eggs: Lucky must not lay
// into a full basket, and only a full basket may be carried. Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, CoopEvent, CoopLevel, CoopResult } from './types';

export const COOP = { maxStatements: 600 } as const;
type Value = number | boolean;
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'while' && s.k === 'while') || (c === 'carry' && s.k === 'act' && s.act === 'carry')
  || ((s.k === 'for' || s.k === 'while' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));
const egg = (n: number) => `${n} egg${n === 1 ? '' : 's'}`;

/** `friendly` (Code Explorers) names the blocks instead of Python. */
export function runCoop(level: CoopLevel, source: string, friendly = true): CoopResult {
  let program: Stmt[];
  try { program = parse(source, [], level.commands, ['eggs']); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: CoopEvent[] = [];
  let executed = 0;
  class Stop extends Error { constructor(public result: Pick<CoopResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const many = level.days.length > 1;
  const until = friendly ? 'repeat until' : 'while';

  let outcome: Pick<CoopResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Drag some blocks into the white space first.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'while' ? `Lucky never lays the same number twice, so a repeat block can't know when to stop. Use ${friendly ? 'a repeat until eggs block' : 'a while loop'}.` : need === 'carry' ? `This level needs ${friendly ? 'a carry the basket block' : 'carry'}.` : `This level needs ${need}.`);
    level.days.forEach((day, d) => {
      let eggs = day.start ?? 0, next = 0, carried = 0;
      const on = many ? ` on day ${d + 1}` : '';
      events.push({ type: 'day', d, eggs });
      const value = (e: Expr, vars: Record<string, Value>, line: number): Value => {
        switch (e.k) {
          case 'num': return e.v;
          case 'var': return e.name === 'eggs' ? eggs : vars[e.name];
          case 'bool': return e.v;
          case 'not': return !value(e.e, vars, line);
          case 'neg': return -(value(e.e, vars, line) as number);
          case 'logic': return e.op === 'and' ? !!value(e.a, vars, line) && !!value(e.b, vars, line) : !!value(e.a, vars, line) || !!value(e.b, vars, line);
          case 'bin': { const a = value(e.a, vars, line) as number, b = value(e.b, vars, line) as number; return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : b === 0 ? fail(`Line ${line}: you can't divide by zero.`, line) : e.op === '%' ? a % b : a / b; }
          case 'cmp': { const a = value(e.a, vars, line), b = value(e.b, vars, line); return e.op === '==' ? a === b : e.op === '!=' ? a !== b : e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b; }
          default: return fail(`Line ${line}: that can't be used at the coop.`, line);
        }
      };
      const exec = (list: Stmt[], vars: Record<string, Value>) => {
        for (const s of list) {
          if (++executed > COOP.maxStatements) fail(`Your program ran for too long. Does your ${until} loop ever stop?`, s.line);
          if (s.k === 'act' && s.act === 'lay') {
            if (eggs >= level.need) { events.push({ type: 'lay', line: s.line, n: 0, eggs, ok: false }); fail(`The basket already had ${egg(eggs)}${on}. That's enough, but Lucky laid more! Stop as soon as it has ${level.need}.`, s.line); }
            if (next >= day.lays.length) fail(`Lucky is too tired to lay any more${on}.`, s.line);
            const n = day.lays[next++];
            eggs += n;
            events.push({ type: 'lay', line: s.line, n, eggs, ok: true });
          } else if (s.k === 'act' && s.act === 'carry') {
            const ok = eggs >= level.need;
            events.push({ type: 'carry', line: s.line, eggs, ok });
            if (!ok) fail(`The basket only had ${egg(eggs)}${on}. Fill it to at least ${level.need} before you carry it.`, s.line);
            carried++; eggs = 0;
          } else if (s.k === 'while') {
            let rounds = 0;
            for (;;) {
              const keepGoing = !!value(s.cond, vars, s.line);
              events.push({ type: 'check', line: s.line, eggs, done: !keepGoing });
              if (!keepGoing) break;
              if (++rounds > 50) fail(`Your ${until} loop never stopped.`, s.line);
              exec(s.body, vars);
            }
          } else if (s.k === 'for') {
            const n = value(s.count, vars, s.line);
            if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: repeat needs a whole number from 0 to 20.`, s.line);
            for (let k = 0; k < (n as number); k++) exec(s.body, vars);
          } else if (s.k === 'if') {
            let ran = false;
            for (const b of s.branches) if (value(b.cond, vars, b.line)) { exec(b.body, vars); ran = true; break; }
            if (!ran && s.otherwise) exec(s.otherwise.body, vars);
          } else fail(`Line ${s.line}: that block isn't used at the coop.`, s.line);
        }
      };
      exec(program, {});
      if (level.baskets === 0 && eggs < level.need) fail(`The basket has only ${egg(eggs)}${on}. It needs at least ${level.need}.`);
      if (level.baskets > 0 && carried < level.baskets) fail(`Only ${carried} of ${level.baskets} basket${level.baskets === 1 ? '' : 's'} reached the cart${on}.`);
    });
    outcome = { status: 'win', message: many ? `Every day worked! Your code was right for all ${level.days.length} days.` : 'The basket is full!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
