// Runs a program at Finn the Fish's Coral Reef (Code Explorers, variables). Hungry fish wait in
// a line; `feed pellets` gives the fish at the front as many pellets as the variable holds.
// Each fish must get exactly what it wants, then the next one swims up. Variables keep their
// value from fish to fish, which is the whole idea: set it once, change it as the line goes.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { Command, ReefEvent, ReefLevel, ReefResult } from './types';

export const REEF = { maxStatements: 500, maxPellets: 20 } as const;

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const nth = (i: number) => ORDINAL[i] ?? `number ${i + 1}`;
const pellets = (n: number) => `${n} pellet${n === 1 ? '' : 's'}`;
const uses = (list: Stmt[], c: Command): boolean => list.some(s => (c === 'set' && s.k === 'set') || (c === 'feed' && s.k === 'put' && s.verb === 'feed') || (c === 'for' && s.k === 'for')
  || ((s.k === 'for' || s.k === 'def') && uses(s.body, c)) || (s.k === 'if' && (s.branches.some(b => uses(b.body, c)) || (!!s.otherwise && uses(s.otherwise.body, c)))));

/** The parser's advice is written for typed Python; in blocks, say it with the block names. */
function blockWords(message: string, variables: string[]): string {
  for (const v of variables) {
    if (message.startsWith(`${v} has no value yet.`)) return `${v} is empty, so it can't change yet. Put a set ${v} to block above it.`;
    if (message === `"${v}" is not a number here.`) return `${v} is empty. Put a set ${v} to block above this one first.`;
  }
  return message;
}

/** `friendly` (Code Explorers) names the blocks ("set pellets to", "change pellets by") instead of Python. */
export function runReef(level: ReefLevel, source: string, friendly = true): ReefResult {
  let program: Stmt[];
  try { program = parse(source, [], level.commands, []); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${friendly ? blockWords(error.message, level.variables) : error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const events: ReefEvent[] = [];
  let executed = 0, at = 0;
  class Stop extends Error { constructor(public result: Pick<ReefResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line?: number): never => { throw new Stop({ status: 'fail', message, line }); };
  const setWord = (name: string) => friendly ? `a set ${name} to block` : `${name} = 2`;

  const value = (e: Expr, vars: Record<string, number>, line: number): number => {
    switch (e.k) {
      case 'num': return e.v;
      case 'var': return e.name in vars ? vars[e.name] : fail(`${e.name} is empty. Fill it first with ${setWord(e.name)}.`, line);
      case 'neg': return -value(e.e, vars, line);
      case 'bin': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if ((e.op === '/' || e.op === '%') && b === 0) return fail(`Line ${line}: you can't divide by zero.`, line);
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
      }
      default: return fail(`Line ${line}: use a number or a variable here.`, line);
    }
  };

  let outcome: Pick<ReefResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) fail('Drag some blocks into the white space first.');
    for (const need of level.requires ?? []) if (!uses(program, need)) fail(need === 'set' ? `This level is about variables. Start with ${friendly ? 'a set pellets to block' : 'pellets = 2'}, then feed pellets.` : `This level needs ${need}.`);
    const vars: Record<string, number> = {};
    const exec = (list: Stmt[]) => {
      for (const s of list) {
        if (++executed > REEF.maxStatements) fail('Your program ran for too long. Is a repeat block repeating too many times?', s.line);
        switch (s.k) {
          case 'set': {
            const v = value(s.value, vars, s.line);
            if (s.op && !(s.name in vars)) fail(`${s.name} is empty, so it can't change yet. ${friendly ? `Put a set ${s.name} to block above it.` : `Give it a value first, like ${s.name} = 1.`}`, s.line);
            const next = s.op === '+=' ? vars[s.name] + v : s.op === '-=' ? vars[s.name] - v : v;
            vars[s.name] = next;
            events.push({ type: 'set', line: s.line, name: s.name, value: next });
            break;
          }
          case 'put': {
            if (s.verb !== 'feed') fail(`Line ${s.line}: ${s.verb} isn't used at the reef.`, s.line);
            const n = value(s.value, vars, s.line);
            if (at >= level.fish.length) fail(`Every fish is already fed. There are only ${level.fish.length} fish in the line.`, s.line);
            if (!Number.isInteger(n) || n < 0) fail(`Fish can only get a whole number of pellets, like 3. This was ${n}.`, s.line);
            if (n > REEF.maxPellets) fail(`${n} pellets is far too many for one little fish!`, s.line);
            const want = level.fish[at], ok = n === want;
            events.push({ type: 'feed', line: s.line, i: at, amount: n, ok });
            if (!ok) fail(`The ${nth(at)} fish wanted ${pellets(want)}, but got ${pellets(n)}. ${n < want ? 'Not enough!' : 'Too many!'}`, s.line);
            at++;
            break;
          }
          case 'for': {
            const n = value(s.count, vars, s.line);
            if (!Number.isInteger(n) || n < 0 || n > 50) fail(`Line ${s.line}: repeat needs a whole number from 0 to 50.`, s.line);
            for (let k = 0; k < n; k++) exec(s.body);
            break;
          }
          default: fail(`Line ${s.line}: that block isn't used at the reef.`, s.line);
        }
      }
    };
    exec(program);
    const left = level.fish.length - at;
    if (left) fail(`${left === 1 ? '1 fish is' : `${left} fish are`} still hungry. Feed every fish in the line.`);
    outcome = { status: 'win', message: 'Every fish is full and happy!' };
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: [], statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
