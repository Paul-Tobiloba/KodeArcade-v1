// Runs a program at Luna the Cat's Potion Tower (Code Explorers, comparing numbers). The code
// runs once for each visitor in the queue, with `stars` (the number on its card) to check.
// Each run must give exactly one potion, and it must be the one the spell board says.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, Potion, TowerEvent, TowerLevel, TowerResult } from './types';

export const POTIONS: Potion[] = ['gold', 'silver', 'ruby'];
export const TOWER = { maxStatements: 400 } as const;
type Value = number | boolean;
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'if' && s.k === 'if') || (c === 'elif' && s.k === 'if' && s.branches.length > 1)
  || ((s.k === 'for' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));
const star = (n: number) => `${n} star${n === 1 ? '' : 's'}`;

/** `friendly` (Code Explorers) names the blocks instead of Python. */
export function runTower(level: TowerLevel, source: string, friendly = true): TowerResult {
  let program: Stmt[];
  try { program = parse(source, POTIONS, level.commands, ['stars']); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: TowerEvent[] = [];
  let executed = 0;
  class Stop extends Error { constructor(public result: Pick<TowerResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const give = friendly ? 'give' : 'add';

  let outcome: Pick<TowerResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Drag some blocks into the white space first.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'if' ? `This level is about checking the stars. Use ${friendly ? 'an if stars block' : 'if stars > 5:'} to choose the potion.` : need === 'elif' ? `This level needs three choices. Snap ${friendly ? 'an else if stars block' : 'an elif'} under the if.` : `This level needs ${need}.`);
    level.visitors.forEach((v, i) => {
      events.push({ type: 'arrive', i });
      let given: Potion | null = null;
      const value = (e: Expr, vars: Record<string, Value>, line: number): Value => {
        switch (e.k) {
          case 'num': return e.v;
          case 'var': return vars[e.name];
          case 'bool': return e.v;
          case 'neg': return -(value(e.e, vars, line) as number);
          case 'not': return !value(e.e, vars, line);
          case 'logic': return e.op === 'and' ? !!value(e.a, vars, line) && !!value(e.b, vars, line) : !!value(e.a, vars, line) || !!value(e.b, vars, line);
          case 'bin': {
            const a = value(e.a, vars, line) as number, b = value(e.b, vars, line) as number;
            if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
            return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
          }
          case 'cmp': {
            const a = value(e.a, vars, line), b = value(e.b, vars, line);
            return e.op === '==' ? a === b : e.op === '!=' ? a !== b : e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
          }
          default: return fail(`Line ${line}: that can't be used at the tower.`, line);
        }
      };
      const exec = (list: Stmt[], vars: Record<string, Value>) => {
        for (const s of list) {
          if (++executed > TOWER.maxStatements) fail('Your program ran for too long.', s.line);
          if (s.k === 'add') {
            const potion = s.item as Potion;
            if (given) fail(`Luna already gave the ${v.color} visitor a ${given} potion. Give one potion to each visitor.`, s.line);
            given = potion;
            const want = level.rule(v.stars), ok = potion === want;
            events.push({ type: 'give', line: s.line, i, potion, ok });
            if (!ok) fail(`The ${v.color} visitor had ${star(v.stars)}, so it needed a ${want} potion, but got ${potion}.`, s.line);
          } else if (s.k === 'if') {
            let ran = false;
            for (const b of s.branches) {
              const yes = !!value(b.cond, vars, b.line);
              events.push({ type: 'check', line: b.line, i, result: yes });
              if (yes) { exec(b.body, vars); ran = true; break; }
            }
            if (!ran && s.otherwise) { events.push({ type: 'check', line: s.otherwise.line, i, result: true }); exec(s.otherwise.body, vars); }
          } else if (s.k === 'for') {
            const n = value(s.count, vars, s.line);
            if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: repeat needs a whole number from 0 to 20.`, s.line);
            for (let k = 0; k < (n as number); k++) exec(s.body, vars);
          } else fail(`Line ${s.line}: that block isn't used at the tower.`, s.line);
        }
      };
      exec(program, { stars: v.stars });
      if (!given) fail(`Luna never gave the ${v.color} visitor (${star(v.stars)}) a potion. Every visitor needs a ${give} block.`);
    });
    outcome = { status: 'win', message: 'Every visitor got the right potion!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
