// Runs a program in Nova the Squirrel's grove (Treasure Grove): lists and strings. `holes` is
// the list of what is in each tree hollow, numbered from 0. The code runs once per grove in
// `rounds`; each grove must end with the right basket and/or the right answer to the owl.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, GroveEvent, GroveLevel, GroveResult, GroveValue } from './types';

export const GROVE = { maxStatements: 1500, maxList: 200 } as const;

export const show = (v: GroveValue): string => Array.isArray(v) ? `[${v.map(show).join(', ')}]` : typeof v === 'string' ? `"${v}"` : v === true ? 'True' : v === false ? 'False' : String(v);
const an = (w: string) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
const equal = (a: GroveValue, b: GroveValue): boolean => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => equal(x, b[i])) : a === b;
const multisetEqual = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join('|') === [...b].sort().join('|');
const kind = (v: GroveValue) => Array.isArray(v) ? 'a list' : typeof v === 'string' ? 'a word' : typeof v === 'number' ? 'a number' : 'True or False';
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'set' && s.k === 'set') || (c === 'append' && s.k === 'append') || (c === 'if' && s.k === 'if') || (c === 'for' && (s.k === 'for' || s.k === 'each'))
  || ((s.k === 'for' || s.k === 'each' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));

export function runGrove(level: GroveLevel, source: string): GroveResult {
  const facts = ['holes', ...(level.rounds.some(r => r.wanted) ? ['wanted'] : [])];
  let program: Stmt[];
  try { program = parse(source, [], level.commands, facts); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: GroveEvent[] = [];
  let executed = 0;
  class Stop extends Error { constructor(public result: Pick<GroveResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const truthy = (v: GroveValue) => Array.isArray(v) ? v.length > 0 : v !== false && v !== 0 && v !== '';

  let outcome: Pick<GroveResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Write some code first. Tap a word below to add it.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'set' ? 'This level is about lists and variables. Make one with =, like plan = [0, 2].' : need === 'append' ? 'This level is about building a list. Use .append() to add to it.' : `This level needs ${need}.`);
    level.rounds.forEach((round, r) => {
      events.push({ type: 'round', r });
      const holes = [...round.holes], goal = level.goal_(round), basket: string[] = [];
      const many = level.rounds.length > 1 ? ` (grove ${r + 1})` : '';
      let said: GroveValue | undefined;
      const value = (e: Expr, vars: Record<string, GroveValue>, line: number): GroveValue => {
        switch (e.k) {
          case 'num': return e.v;
          case 'str': return e.v;
          case 'var': return e.name in vars ? vars[e.name] : fail(`Line ${line}: ${e.name} has no value yet. Give it one first, like ${e.name} = 0.`, line);
          case 'list': { const items = e.items.map(x => value(x, vars, line)); return items; }
          case 'neg': { const v = value(e.e, vars, line); return typeof v === 'number' ? -v : fail(`Line ${line}: only numbers can be negative.`, line); }
          case 'not': return !truthy(value(e.e, vars, line));
          case 'logic': return e.op === 'and' ? truthy(value(e.a, vars, line)) && truthy(value(e.b, vars, line)) : truthy(value(e.a, vars, line)) || truthy(value(e.b, vars, line));
          case 'len': { const v = value(e.e, vars, line); return Array.isArray(v) || typeof v === 'string' ? v.length : fail(`Line ${line}: len() needs a list or a word, but got ${kind(v)}.`, line); }
          case 'index': {
            const of = value(e.of, vars, line), at = value(e.at, vars, line);
            if (!Array.isArray(of) && typeof of !== 'string') return fail(`Line ${line}: you can only use [ ] on a list or a word.`, line);
            if (typeof at !== 'number' || !Number.isInteger(at)) return fail(`Line ${line}: the number in [ ] must be a whole number.`, line);
            const i = at < 0 ? of.length + at : at;
            if (i < 0 || i >= of.length) return fail(`Line ${line}: there's no item ${at}. This ${Array.isArray(of) ? 'list' : 'word'} has ${of.length}, numbered 0 to ${of.length - 1}.`, line);
            return of[i];
          }
          case 'in': {
            const a = value(e.a, vars, line), b = value(e.b, vars, line);
            const found = Array.isArray(b) ? b.some(x => equal(x, a)) : typeof b === 'string' && typeof a === 'string' ? b.includes(a) : fail(`Line ${line}: use in with a list or a word, like "gem" in holes.`, line);
            return e.not ? !found : found;
          }
          case 'bin': {
            const a = value(e.a, vars, line), b = value(e.b, vars, line);
            if (e.op === '+' && typeof a === 'string' && typeof b === 'string') return a + b;
            if (e.op === '+' && Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
            if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: you can't do ${e.op} with ${kind(a)} and ${kind(b)}.${e.op === '+' ? ' Join two words, or add two numbers.' : ''}`, line);
            if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
            return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
          }
          case 'cmp': {
            const a = value(e.a, vars, line), b = value(e.b, vars, line);
            if (e.op === '==') return equal(a, b);
            if (e.op === '!=') return !equal(a, b);
            if (typeof a !== 'number' || typeof b !== 'number') return fail(`Line ${line}: use < and > with numbers, like len(word) > 4.`, line);
            return e.op === '<' ? a < b : e.op === '>' ? a > b : e.op === '<=' ? a <= b : a >= b;
          }
          default: return fail(`Line ${line}: that can't be used in the grove.`, line);
        }
      };
      const done = () => (!goal.basket || (goal.ordered ? equal(basket, goal.basket) : multisetEqual(basket, goal.basket))) && (goal.say === undefined || (said !== undefined && equal(said, goal.say)));
      const vars: Record<string, GroveValue> = { holes: round.holes, ...(round.wanted ? { wanted: round.wanted } : {}) };
      const exec = (list: Stmt[], scope: Record<string, GroveValue>) => {
        for (const s of list) {
          if (++executed > GROVE.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
          switch (s.k) {
            case 'set': {
              const v = value(s.value, scope, s.line);
              if (!s.op) { scope[s.name] = v; break; }
              const old = scope[s.name];
              if (typeof old === 'number' && typeof v === 'number') scope[s.name] = s.op === '+=' ? old + v : old - v;
              else if (s.op === '+=' && typeof old === 'string' && typeof v === 'string') scope[s.name] = old + v;
              else fail(`Line ${s.line}: you can't do ${s.op} with ${kind(old)} and ${kind(v)}.`, s.line);
              break;
            }
            case 'append': {
              const l = scope[s.name];
              if (!Array.isArray(l)) fail(`Line ${s.line}: ${s.name} isn't a list, so it can't append. Make it with ${s.name} = [].`, s.line);
              if ((l as GroveValue[]).length >= GROVE.maxList) fail(`Line ${s.line}: that list is getting too long.`, s.line);
              scope[s.name] = [...(l as GroveValue[]), value(s.value, scope, s.line)];
              break;
            }
            case 'put': {
              const v = value(s.value, scope, s.line);
              if (s.verb === 'dig') {
                if (typeof v !== 'number' || !Number.isInteger(v)) fail(`Line ${s.line}: dig needs a hole number, like dig 2, but got ${kind(v)}.`, s.line);
                const at = v as number;
                if (at < 0 || at >= holes.length) fail(`Line ${s.line}: there's no hole ${at}${many}. The holes are numbered 0 to ${holes.length - 1}.`, s.line);
                if (!holes[at]) fail(`Line ${s.line}: hole ${at} is already empty.`, s.line);
                const item = holes[at]; holes[at] = ''; basket.push(item);
                events.push({ type: 'dig', line: s.line, at, item });
                if (goal.basket) {
                  const left = [...goal.basket];
                  for (const b of basket) { const k = left.indexOf(b); if (k < 0) fail(`Nova dug up ${item === b ? `the ${item} in hole ${at}` : an(b)}${many}, but the wish list doesn't need ${goal.basket.includes(b) ? `another ${b}` : an(b)}.`, s.line); left.splice(k, 1); }
                  if (goal.ordered && !equal(basket, goal.basket.slice(0, basket.length))) fail(`Nova dug up the ${item}${many} too early. The wish list wants them in order: ${goal.basket.join(', ')}.`, s.line);
                }
              } else if (s.verb === 'say') {
                said = v;
                const ok = goal.say !== undefined && equal(v, goal.say);
                events.push({ type: 'say', line: s.line, value: v, ok });
                if (goal.say === undefined) fail(`Line ${s.line}: the owl didn't ask a question here.`, s.line);
                if (!ok) fail(`The owl wanted ${show(goal.say!)}${many}, but Nova said ${show(v)}.`, s.line);
              } else fail(`Line ${s.line}: ${s.verb} isn't used in the grove.`, s.line);
              break;
            }
            case 'if': {
              let ran = false;
              for (const b of s.branches) if (truthy(value(b.cond, scope, b.line))) { exec(b.body, scope); ran = true; break; }
              if (!ran && s.otherwise) exec(s.otherwise.body, scope);
              break;
            }
            case 'for': {
              const n = value(s.count, scope, s.line);
              if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 50) fail(`Line ${s.line}: range needs a whole number from 0 to 50.`, s.line);
              for (let k = 0; k < (n as number); k++) { scope[s.name] = k; exec(s.body, scope); }
              break;
            }
            case 'each': {
              const l = value(s.list, scope, s.line);
              if (!Array.isArray(l) && typeof l !== 'string') fail(`Line ${s.line}: for … in needs a list or a word, but got ${kind(l)}.`, s.line);
              for (const item of l as GroveValue[] | string) { scope[s.name] = item; exec(s.body, scope); }
              break;
            }
            default: fail(`Line ${s.line}: that command isn't used in the grove.`, s.line);
          }
        }
      };
      exec(program, vars);
      if (!done()) {
        if (goal.basket) { const missing = goal.basket.length - basket.length; fail(`Nova still needs ${missing > 0 ? `${missing} more treasure${missing === 1 ? '' : 's'}` : 'the right treasures'}${many}. Check the wish list.`); }
        fail(said === undefined ? `Nova didn't answer the owl${many}. Use say.` : `The owl wanted ${show(goal.say!)}${many}.`);
      }
    });
    outcome = { status: 'win', message: level.rounds.length > 1 ? `Every grove done! Your code worked for all ${level.rounds.length}.` : 'Treasure found!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
