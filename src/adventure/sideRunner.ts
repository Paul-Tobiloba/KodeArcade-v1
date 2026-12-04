// Runs a parsed program in a side-view level (Looping Jungle) and returns animation
// events plus the outcome. Pure and deterministic, like runner.ts.
//
// Rules, kept small enough to explain to a Grade 5 learner:
// - `walk n` moves n columns (backwards if n is negative). Gigi can step down any height,
//   but can't walk up onto a higher column, into a log, or into the river.
// - `jump` hops 2 columns forward, over a log, a gap or one column of ground. Gigi can land
//   one level higher, or lower. Leaves above the column Gigi jumps over are collected too.
// - `climb` climbs the vine on the next column and stands on top of it.
// - `pick` takes one fruit from the tree Gigi stands under; `drop` puts it all in the basket.
// - `plank` lays a plank over the river on the next column, at Gigi's height.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import { starsFor } from './runner';
import type { SideEvent, SideLevel, SideResult, SideSpot } from './types';

export const SIDE = { maxStatements: 500, maxWalk: 20 } as const;

export function runSide(level: SideLevel, source: string): SideResult {
  let program: Stmt[];
  try { program = parse(source, [], level.commands); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const cols = level.cols;
  const planks = new Set<number>();
  const events: SideEvent[] = [];
  const got: number[] = [];
  let x = level.start, carrying = 0, fruit = level.tree?.fruit ?? 0, basket = 0, executed = 0;
  const plankHeight = new Map<number, number>();
  const height = (c: number) => cols[c].h > 0 ? cols[c].h : planks.has(c) ? plankHeight.get(c)! : 0;
  const ground = (c: number) => c >= 0 && c < cols.length && height(c) > 0;
  const spot = (c: number): SideSpot => ({ x: c, h: height(c) });
  const done = () => x === level.finish && got.length >= level.leaves.length && (!level.basket || basket >= level.basket.need);

  class Stop extends Error { constructor(public result: Pick<SideResult, 'status' | 'message' | 'line'>) { super(result.message); } }
  const fail = (message: string, line: number) => { throw new Stop({ status: 'fail', message, line }); };
  const collect = (c: number, into: number[]) => { if (level.leaves.includes(c) && !got.includes(c)) { got.push(c); into.push(c); } };

  const value = (e: Expr, vars: Record<string, number>, line: number): number => {
    switch (e.k) {
      case 'num': return e.v;
      case 'neg': return -value(e.e, vars, line);
      case 'var': return vars[e.name];
      case 'dist': return fail(`Line ${line}: distanceTo isn't used in the jungle.`, line);
      case 'bin': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if ((e.op === '/' || e.op === '%') && b === 0) fail(`Line ${line}: you can't divide by zero.`, line);
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
      }
      default: return fail(`Line ${line}: that isn't a number.`, line);
    }
  };
  const walk = (line: number, n: number) => {
    if (!Number.isInteger(n)) fail(`Line ${line}: Gigi walks whole columns. Use a whole number, like walk 2.`, line);
    if (Math.abs(n) > SIDE.maxWalk) fail(`Line ${line}: walk at most ${SIDE.maxWalk} at a time.`, line);
    const dir = Math.sign(n), from = spot(x), leaves: number[] = [];
    let end: 'ok' | 'bump' | 'fall' | 'edge' = 'ok', why = '';
    for (let i = 0; i < Math.abs(n); i++) {
      const next = x + dir;
      if (next < 0 || next >= cols.length) { end = 'edge'; break; }
      if (!ground(next)) { end = 'fall'; x = next; break; }
      if (cols[next].log) { end = 'bump'; why = 'a log. Try jump'; break; }
      if (height(next) > height(x)) { end = 'bump'; why = cols[next].vine ? 'a wall with a vine. Try climb' : 'a ledge that is too high. Try jump'; break; }
      x = next; collect(x, leaves);
    }
    events.push({ type: 'walk', line, from, to: { x, h: end === 'fall' ? 0 : height(x) }, leaves, end });
    if (end === 'edge') fail(`Line ${line} walks Gigi off the edge of the path.`, line);
    if (end === 'fall') fail(`Splash! Line ${line} walks Gigi into the river. Jump over it or lay a plank.`, line);
    if (end === 'bump') fail(`Bonk! Line ${line} walks Gigi into ${why}.`, line);
  };
  const jump = (line: number) => {
    const from = spot(x), over = x + 1, land = x + 2, leaves: number[] = [];
    if (land >= cols.length) { events.push({ type: 'jump', line, from, to: from, leaves, end: 'edge' }); fail(`Line ${line}: there's nowhere to land. Gigi is at the end of the path.`, line); }
    const top = height(over) + (cols[over].log ? 1 : 0);
    if (top > from.h + 1) { events.push({ type: 'jump', line, from, to: from, leaves, end: 'bump' }); fail(`Bonk! Line ${line}: that's too tall to jump over.${cols[over].vine ? ' Try climb.' : ''}`, line); }
    collect(over, leaves);
    if (!ground(land)) { x = land; events.push({ type: 'jump', line, from, to: { x: land, h: 0 }, leaves, end: 'fall' }); fail(`Splash! Line ${line}: Gigi lands in the river. Look before you jump.`, line); }
    if (cols[land].log) { events.push({ type: 'jump', line, from, to: from, leaves, end: 'bump' }); fail(`Bonk! Line ${line}: Gigi can't land on a log.`, line); }
    if (height(land) > from.h + 1) { events.push({ type: 'jump', line, from, to: from, leaves, end: 'bump' }); fail(`Bonk! Line ${line}: that ledge is too high to jump onto.${cols[land].vine ? ' Try climb.' : ''}`, line); }
    x = land; collect(x, leaves);
    events.push({ type: 'jump', line, from, to: spot(x), leaves, end: 'ok' });
  };
  const climb = (line: number) => {
    const next = x + 1;
    if (next >= cols.length || !cols[next].vine || height(next) <= height(x)) fail(`Line ${line}: there's no vine to climb here. Vines hang on walls just ahead of Gigi.`, line);
    const from = spot(x), leaves: number[] = [];
    x = next; collect(x, leaves);
    events.push({ type: 'climb', line, from, to: spot(x), leaves, end: 'ok' });
  };
  const act = (line: number, a: 'jump' | 'climb' | 'pick' | 'drop' | 'plank' | 'serve' | 'pack') => {
    if (a === 'serve' || a === 'pack') return fail(`Line ${line}: ${a} isn't used in the jungle.`, line);
    if (a === 'jump') return jump(line);
    if (a === 'climb') return climb(line);
    if (a === 'pick') {
      if (!level.tree || level.tree.x !== x) fail(`Line ${line}: there's no fruit tree here. Walk to the tree first.`, line);
      if (fruit <= 0) fail(`Line ${line}: the tree has no fruit left.`, line);
      if (level.bag && carrying >= level.bag) fail(`Line ${line}: Gigi's backpack is full. It holds ${level.bag}. Drop them in the basket first.`, line);
      fruit--; carrying++;
      events.push({ type: 'pick', line, at: x, count: carrying });
      return;
    }
    if (a === 'drop') {
      if (!level.basket || level.basket.x !== x) fail(`Line ${line}: there's no basket here. Walk to the basket first.`, line);
      if (!carrying) fail(`Line ${line}: Gigi isn't carrying any fruit. Pick some first.`, line);
      basket += carrying; carrying = 0;
      events.push({ type: 'drop', line, at: x, count: basket });
      return;
    }
    const next = x + 1;
    if (next >= cols.length || ground(next)) fail(`Line ${line}: there's no river right in front of Gigi to put a plank over.`, line);
    planks.add(next); plankHeight.set(next, height(x));
    events.push({ type: 'plank', line, at: next, count: planks.size });
  };
  const exec = (list: Stmt[], vars: Record<string, number>) => {
    for (const s of list) {
      if (++executed > SIDE.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
      if (s.k === 'walk') walk(s.line, value(s.amount, vars, s.line));
      else if (s.k === 'act' && s.act !== 'lay' && s.act !== 'carry') act(s.line, s.act);
      else if (s.k === 'for') {
        const n = value(s.count, vars, s.line);
        if (!Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: range needs a whole number from 0 to 20.`, s.line);
        for (let i = 0; i < n; i++) exec(s.body, { ...vars, [s.name]: i });
      } else fail(`Line ${s.line}: that command isn't used in the jungle.`, s.line);
      if (done()) throw new Stop({ status: 'win', message: 'Gigi reached the golden leaf!' });
    }
  };

  let outcome: Pick<SideResult, 'status' | 'message' | 'line'>;
  try {
    if (!program.length) outcome = { status: 'fail', message: 'Write some code first. Tap a word below to add it.' };
    else {
      exec(program, {});
      const leavesLeft = level.leaves.length - got.length, fruitLeft = level.basket ? level.basket.need - basket : 0;
      outcome = { status: 'fail', message: leavesLeft > 0 ? `Gigi still needs ${leavesLeft} more lea${leavesLeft === 1 ? 'f' : 'ves'}.` : fruitLeft > 0 ? `The basket needs ${fruitLeft} more fruit.` : 'Nearly there! Now get Gigi to the golden leaf.' };
    }
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected: got.map(String), statements, stars: outcome.status === 'win' ? starsFor({ target: level.target }, statements) : 0 };
}
