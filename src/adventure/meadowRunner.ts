// Runs a program in Sobo's Meadow (Code Creators, maths operators). The farmer asks a question
// about the meadow; SOBO answers with `say`. The code runs once per round, and every round has
// new numbers (`white`, `black`, `hay`, ...), so only an answer worked out with the names, not
// typed in as a number, works every time. Pure and deterministic.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, MeadowEvent, MeadowLevel, MeadowResult } from './types';

export const MEADOW = { maxStatements: 800 } as const;
type Value = number | string | boolean;
const show = (v: Value) => typeof v === 'string' ? `"${v}"` : v === true ? 'True' : v === false ? 'False' : String(Math.round(v * 1000) / 1000);
const kind = (v: Value) => typeof v === 'string' ? 'a word' : typeof v === 'number' ? 'a number' : 'True or False';
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'set' && s.k === 'set') || (c === 'if' && s.k === 'if') || (c === 'for' && s.k === 'for')
  || ((s.k === 'for' || s.k === 'while' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));
/** "white is 7 and black is 3" */
const facts = (round: Record<string, number>) => { const parts = Object.entries(round).map(([k, v]) => `${k} is ${v}`); return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0]; };

export function runMeadow(level: MeadowLevel, source: string): MeadowResult {
  let program: Stmt[];
  try { program = parse(source, [], level.commands, level.facts); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: MeadowEvent[] = [];
  let executed = 0;
  class Stop extends Error { constructor(public result: Pick<MeadowResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const truthy = (v: Value) => v !== false && v !== 0 && v !== '';

  let outcome: Pick<MeadowResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'set' ? 'This level is about saving a result in a variable first, like total = white + black.' : need === 'if' ? 'This level needs a choice: use if and else.' : `This level needs ${need}.`);
    let firstRight = false;
    level.rounds.forEach((round, r) => {
      events.push({ type: 'round', r });
      const answer = level.answer(round), vars: Record<string, Value> = { ...round };
      const when = level.rounds.length > 1 ? `Round ${r + 1}: ` : '';
      let said: Value | undefined;
      const value = (e: Expr, line: number): Value => {
        switch (e.k) {
          case 'num': return e.v;
          case 'str': return e.v;
          case 'bool': return e.v;
          case 'var': return e.name in vars ? vars[e.name] : fail(`Line ${line}: ${e.name} has no value yet. Give it one first, like ${e.name} = 0.`, line);
          case 'neg': { const v = value(e.e, line); return typeof v === 'number' ? -v : fail(`Line ${line}: only numbers can be negative.`, line); }
          case 'not': return !truthy(value(e.e, line));
          case 'logic': return e.op === 'and' ? truthy(value(e.a, line)) && truthy(value(e.b, line)) : truthy(value(e.a, line)) || truthy(value(e.b, line));
          case 'bin': {
            const a = value(e.a, line), b = value(e.b, line);
            if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
            if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: you can't do ${e.op} with ${kind(a)} and ${kind(b)}.`, line);
            if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
            return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
          }
          case 'cmp': {
            const a = value(e.a, line), b = value(e.b, line);
            if (e.op === '==') return a === b;
            if (e.op === '!=') return a !== b;
            if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: use < and > with numbers.`, line);
            return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
          }
          default: return fail(`Line ${line}: that can't be used in the meadow.`, line);
        }
      };
      const exec = (list: Stmt[]) => {
        for (const s of list) {
          if (++executed > MEADOW.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
          switch (s.k) {
            case 'set': {
              if (level.facts.includes(s.name)) fail(`Line ${s.line}: ${s.name} is the farmer's number, so it can't be changed. Make your own variable.`, s.line);
              const v = value(s.value, s.line);
              if (!s.op) { vars[s.name] = v; break; }
              const old = vars[s.name];
              if (typeof old === 'number' && typeof v === 'number') vars[s.name] = s.op === '+=' ? old + v : old - v;
              else fail(`Line ${s.line}: you can't do ${s.op} with ${old === undefined ? 'nothing' : kind(old)} and ${kind(v)}.`, s.line);
              break;
            }
            case 'put': {
              if (s.verb !== 'say') fail(`Line ${s.line}: ${s.verb} isn't used in the meadow.`, s.line);
              if (said !== undefined) fail(`Line ${s.line}: SOBO already answered. Use say once.`, s.line);
              said = value(s.value, s.line);
              const ok = said === answer;
              events.push({ type: 'say', line: s.line, value: show(said), ok });
              if (!ok) {
                const stuck = r > 0 && firstRight ? ' Your code only worked for the first numbers. Work the answer out with the names, not the numbers.' : '';
                fail(`${when}${facts(round)}. SOBO said ${show(said)}, but the answer is ${show(answer)}.${stuck}`, s.line);
              }
              break;
            }
            case 'if': {
              let ran = false;
              for (const b of s.branches) if (truthy(value(b.cond, b.line))) { exec(b.body); ran = true; break; }
              if (!ran && s.otherwise) exec(s.otherwise.body);
              break;
            }
            case 'for': {
              const n = value(s.count, s.line);
              if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 50) fail(`Line ${s.line}: range needs a whole number from 0 to 50.`, s.line);
              for (let k = 0; k < (n as number); k++) { vars[s.name] = k; exec(s.body); }
              break;
            }
            default: fail(`Line ${s.line}: that command isn't used in the meadow.`, s.line);
          }
        }
      };
      exec(program);
      if (said === undefined) fail(`${when}SOBO didn't answer. Use say, like say ${level.facts[0]}.`);
      if (r === 0) firstRight = true;
    });
    outcome = { status: 'win', message: level.rounds.length > 1 ? `Right every time! Your code worked for all ${level.rounds.length} rounds.` : 'That is right!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
