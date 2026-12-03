// Runs a parsed Adventure program against a level and returns a list of
// animation events plus the outcome. Pure and deterministic: the screen
// plays the events back; tests check them directly.
import { CodeError, parse, statementCount, type Expr, type Stmt } from './language';
import type { Collect, Level, Point, Rect, RunEvent, RunResult, Thing } from './types';

export const WORLD = { size: 60, byteRadius: 1.5, collectRadius: 2.5, dockRadius: 3, blockHalf: 2.5, treeRadius: 2.2, pondRadius: 4, sample: 0.2, maxStatements: 500, maxStep: 100 } as const;

const inside = (p: Point, r: Rect, pad = 0) => p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Names a learner can use in code for this level. `bolt` means the nearest bolt still to collect. */
export function codeNames(level: Level): string[] {
  const names = new Set(level.things.map(t => t.name));
  if (level.things.some(t => t.kind === 'bolt')) names.add('bolt');
  return [...names];
}

export function starsFor(level: Pick<Level, 'target'>, statements: number): number {
  return statements <= level.target ? 5 : statements <= level.target + 2 ? 4 : 3;
}

function blocker(p: Point, things: Thing[]): Thing | undefined {
  return things.find(t =>
    (t.kind === 'crate' || t.kind === 'cone') ? Math.abs(p.x - t.x) < WORLD.blockHalf + WORLD.byteRadius * 0.8 && Math.abs(p.y - t.y) < WORLD.blockHalf + WORLD.byteRadius * 0.8
    : t.kind === 'tree' ? dist(p, t) < WORLD.treeRadius + WORLD.byteRadius * 0.8
    : false);
}
function wet(p: Point, level: Level) {
  if (level.bridges.some(b => inside(p, b))) return false;
  return level.water.some(w => inside(p, w)) || level.things.some(t => t.kind === 'pond' && dist(p, t) < WORLD.pondRadius);
}

export function run(level: Level, source: string): RunResult {
  const names = codeNames(level);
  let program: Stmt[];
  try { program = parse(source, names, level.commands); }
  catch (error) {
    if (error instanceof CodeError) return { events: [], status: 'error', message: `Line ${error.line}: ${error.message}`, line: error.line, collected: [], statements: 0, stars: 0 };
    throw error;
  }
  const statements = statementCount(program);
  const bolts = level.things.filter(t => t.kind === 'bolt');
  const needed = level.boltsNeeded ?? bolts.length;
  const dock = level.things.find(t => t.kind === 'dock');
  const events: RunEvent[] = [];
  const collected: string[] = [];
  let pos: Point = { x: level.start.x, y: level.start.y };
  let heading = level.start.heading;
  let executed = 0;
  const done = () => collected.length >= needed && (!dock || dist(pos, dock) <= WORLD.dockRadius);

  class Stop extends Error { constructor(public result: Omit<RunResult, 'events' | 'collected' | 'statements' | 'stars'>) { super(result.message); } }
  const fail = (message: string, line?: number) => { throw new Stop({ status: 'fail', message, line }); };

  const resolve = (name: string, line: number): Thing => {
    if (name === 'bolt') {
      const left = bolts.filter(b => !collected.includes(b.name)).sort((a, b) => dist(pos, a) - dist(pos, b));
      if (!left.length) fail(`Line ${line}: every bolt is already collected. Head for the dock!`, line);
      return left[0];
    }
    return level.things.find(t => t.name === name)!;
  };
  const value = (e: Expr, vars: Record<string, number>, line: number): number => {
    switch (e.k) {
      case 'num': return e.v;
      case 'neg': return -value(e.e, vars, line);
      case 'var': return vars[e.name];
      case 'dist': return Math.round(dist(pos, resolve(e.target, line)));
      case 'bin': {
        const a = value(e.a, vars, line), b = value(e.b, vars, line);
        if ((e.op === '/' || e.op === '%') && b === 0) fail(`Line ${line}: you can't divide by zero.`, line);
        return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : e.op === '%' ? a % b : a / b;
      }
      default: return fail(`Line ${line}: that isn't a number.`, line);
    }
  };
  const turnTo = (line: number, target: number) => {
    const delta = (((target - heading) % 360) + 540) % 360 - 180;
    events.push({ type: 'turn', line, from: heading, to: heading + delta });
    heading += delta;
  };
  const step = (line: number, amount: number) => {
    if (Math.abs(amount) > WORLD.maxStep) fail(`Line ${line}: steps can be at most ${WORLD.maxStep} at a time.`, line);
    const rad = heading * Math.PI / 180, dir = Math.sign(amount) || 1;
    const dx = Math.cos(rad) * dir, dy = Math.sin(rad) * dir;
    const from = { ...pos }, total = Math.abs(amount), collects: Collect[] = [];
    let end: 'ok' | 'bump' | 'splash' | 'edge' = 'ok', hit: string | undefined;
    let travelled = 0;
    while (travelled < total) {
      const next = Math.min(total, travelled + WORLD.sample);
      const p = { x: from.x + dx * next, y: from.y + dy * next };
      const block = blocker(p, level.things);
      if (block) { end = 'bump'; hit = block.kind; break; }
      if (p.x < WORLD.byteRadius || p.y < WORLD.byteRadius || p.x > WORLD.size - WORLD.byteRadius || p.y > WORLD.size - WORLD.byteRadius) { end = 'edge'; break; }
      if (wet(p, level)) { end = 'splash'; travelled = next; pos = p; break; }
      travelled = next; pos = p;
      for (const b of bolts) if (!collected.includes(b.name) && dist(p, b) <= WORLD.collectRadius) { collected.push(b.name); collects.push({ name: b.name, at: total ? travelled / total : 1 }); }
    }
    events.push({ type: 'move', line, from, to: { ...pos }, collects, end, ...(hit ? { hit } : {}) });
    if (end === 'bump') fail(`Bonk! Line ${line} walks Byte into a ${hit}. Try going around it.`, line);
    if (end === 'splash') fail(`Splash! Line ${line} sends Byte into the water. Byte can't swim, so use the bridge.`, line);
    if (end === 'edge') fail(`Line ${line} walks Byte off the edge of the plaza.`, line);
  };
  const exec = (list: Stmt[], vars: Record<string, number>) => {
    for (const s of list) {
      if (++executed > WORLD.maxStatements) fail('Your program ran for too long. Is a loop repeating too many times?', s.line);
      if (s.k === 'step') step(s.line, value(s.amount, vars, s.line));
      else if (s.k === 'turn') turnTo(s.line, heading + (s.dir === 'right' ? 90 : -90));
      else if (s.k === 'turnBy') turnTo(s.line, heading + value(s.amount, vars, s.line));
      else if (s.k === 'turnTo') { const t = resolve(s.target, s.line); turnTo(s.line, Math.atan2(t.y - pos.y, t.x - pos.x) * 180 / Math.PI); }
      else if (s.k === 'for') {
        const n = value(s.count, vars, s.line);
        if (!Number.isInteger(n) || n < 0 || n > 20) fail(`Line ${s.line}: range needs a whole number from 0 to 20.`, s.line);
        for (let i = 0; i < n; i++) exec(s.body, { ...vars, [s.name]: i });
      }
      if (done()) throw new Stop({ status: 'win', message: 'Byte is charged!' });
    }
  };

  let outcome: Omit<RunResult, 'events' | 'collected' | 'statements' | 'stars'>;
  try {
    if (!program.length) outcome = { status: 'fail', message: 'Write some code first. Tap a word below to add it.' };
    else {
      exec(program, {});
      const missing = needed - collected.length;
      outcome = missing > 0
        ? { status: 'fail', message: `Byte still needs ${missing} more bolt${missing === 1 ? '' : 's'}.` }
        : { status: 'fail', message: 'All the bolts are collected! Now get Byte to the dock.' };
    }
  } catch (error) {
    if (!(error instanceof Stop)) throw error;
    outcome = error.result;
  }
  return { ...outcome, events, collected, statements, stars: outcome.status === 'win' ? starsFor(level, statements) : 0 };
}
