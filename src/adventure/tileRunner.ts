// Runs a Little Coders arrow program on a row of tiles. Pure and deterministic, so the tests
// can check every level. Messages are short and friendly: they are read aloud to the child.
import { starsFor } from './runner';
import type { Arrow, TileEvent, TileLevel, TileResult } from './types';

export const MAX_SLOTS = 10;
export const ARROW_WORDS: Record<Arrow, string> = { R: 'step right', L: 'step left', UR: 'jump up right', UL: 'jump up left', U: 'move up', D: 'move down', G: 'grab the banana', Y: 'if the banana is yellow, grab it' };

export function runTiles(level: TileLevel, program: Arrow[]): TileResult {
  const events: TileEvent[] = [], got: number[] = [];
  const jungle = level.theme === 'jungle', garden = level.theme === 'garden';
  const hero = garden ? 'Bunny' : jungle ? 'Gigi' : 'Byte', thing = garden ? 'carrot' : jungle ? 'leaf' : 'bolt', things = garden ? 'carrots' : jungle ? 'leaves' : 'bolts';
  let x = level.start;
  const done = () => x === level.dock && got.length === level.bolts.length;
  const finish = (status: 'win' | 'fail', message: string, line?: number): TileResult =>
    ({ status, message, line, events, collected: got.map(String), statements: program.length, stars: status === 'win' ? starsFor({ target: level.target }, program.length) : 0 });
  if (!program.length) return finish('fail', `Tap the arrows to make a plan for ${hero} first.`);
  for (let i = 0; i < program.length; i++) {
    const a = program[i], dir = a === 'R' || a === 'UR' ? 1 : -1, to = x + dir, jump = a === 'UR' || a === 'UL';
    if (to < 0 || to >= level.heights.length) { events.push({ i, arrow: a, from: x, to: x, ok: false, got: [], why: 'edge' }); return finish('fail', garden ? (to < 0 ? 'Oops! There is no number before 0.' : `Oops! The stones stop at ${level.heights.length - 1}.`) : 'Oops! There are no more tiles that way.', i + 1); }
    const up = level.heights[to] - level.heights[x];
    if ((!jump && up > 0) || up > 1) {
      events.push({ i, arrow: a, from: x, to: x, ok: false, got: [], why: 'high' });
      return finish('fail', jump ? 'That tile is too high, even for a jump!' : 'Too high to step! Try a jump arrow.', i + 1);
    }
    x = to;
    const now = level.bolts.includes(x) && !got.includes(x) ? [x] : [];
    got.push(...now);
    events.push({ i, arrow: a, from: to - dir, to, ok: true, got: now });
    if (done()) return finish('win', garden ? `Hooray! Bunny is home at ${level.dock}!` : jungle ? 'Hooray! Gigi found the golden leaf!' : 'Hooray! Byte is charged!');
  }
  const left = level.bolts.length - got.length;
  if (garden && left === 0) return finish('fail', x === level.dock ? 'Almost!' : `Bunny stopped on ${x}. The burrow is on ${level.dock}: that is ${Math.abs(level.dock - x)} ${level.dock > x ? 'more' : 'fewer'}.`);
  return finish('fail', left > 0 ? `${hero} still needs ${left === 1 ? `one more ${thing}` : `${left} more ${things}`}. Add more arrows.` : `Almost! Now get ${hero} to the ${jungle ? 'golden leaf' : 'charger'}.`);
}
