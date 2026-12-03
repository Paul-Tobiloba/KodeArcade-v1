// Runs a Little Coders arrow program on a grid (Compass Canyon): each arrow moves one square
// up, down, left or right. Rocks block the way; the edge of the canyon stops Dash. Pure and
// deterministic. Messages are short and friendly because they are read aloud.
import { starsFor } from './runner';
import type { Arrow, GridLevel, TileEvent, TileResult } from './types';

const STEP: Partial<Record<Arrow, [number, number]>> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };

export function runGrid(level: GridLevel, program: Arrow[]): TileResult {
  if (level.look === 'grove') return runGrove(level, program);
  const events: TileEvent[] = [], got: number[] = [];
  const shop = level.look === 'workshop';
  const w = shop ? { hero: 'Fix', one: 'gear', many: 'gears', block: 'A crate is in the way! Try going around it.', edge: 'Oops! That is the wall of the workshop.', goal: 'toolbox', win: 'Fixed it! Fix reached the toolbox!' }
    : { hero: 'Dash', one: 'carrot', many: 'carrots', block: 'A rock is in the way! Try going around it.', edge: 'Oops! That is the edge of the canyon.', goal: 'basket', win: 'Yum! Dash filled the basket!' };
  let at = level.start;
  const done = () => at === level.basket && got.length === level.carrots.length;
  const finish = (status: 'win' | 'fail', message: string, line?: number): TileResult =>
    ({ status, message, line, events, collected: got.map(String), statements: program.length, stars: status === 'win' ? starsFor({ target: level.target }, program.length) : 0 });
  if (!program.length) return finish('fail', `Tap the arrows to make a plan for ${w.hero} first.`);
  for (let i = 0; i < program.length; i++) {
    const a = program[i], [dx, dy] = STEP[a] ?? [0, 0];
    const x = at % level.w + dx, y = Math.floor(at / level.w) + dy, to = y * level.w + x;
    if (x < 0 || y < 0 || x >= level.w || y >= level.h) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'edge' }); return finish('fail', w.edge, i + 1); }
    if (level.rocks.includes(to)) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'rock' }); return finish('fail', w.block, i + 1); }
    const from = at; at = to;
    const now = level.carrots.includes(at) && !got.includes(at) ? [at] : [];
    got.push(...now);
    events.push({ i, arrow: a, from, to, ok: true, got: now });
    if (done()) return finish('win', w.win);
  }
  const left = level.carrots.length - got.length;
  return finish('fail', left > 0 ? `${w.hero} still needs ${left === 1 ? `one more ${w.one}` : `${left} more ${w.many}`}.${shop ? ' Look for the wrong arrow.' : ' Add more arrows.'}` : `Almost! Now get to the ${w.goal}.`);
}

/** Banana grove bananas collected on board b are counted as b * 1000 + cell, so each board starts fresh. */
export const BOARD = 1000;

/**
 * Banana Grove (simple choices): Milo walks the grid, G grabs the banana he stands on and Y grabs
 * it only if it is yellow. The same plan is tried on every board, and the bananas change colour
 * between boards, so the choice tile is the only way to win them all.
 */
function runGrove(level: GridLevel, program: Arrow[]): TileResult {
  const boards = level.ripe ?? [level.carrots];
  const events: TileEvent[] = [], got: number[] = [];
  const finish = (status: 'win' | 'fail', message: string, line?: number): TileResult =>
    ({ status, message, line, events, collected: got.map(String), statements: program.length, stars: status === 'win' ? starsFor({ target: level.target }, program.length) : 0 });
  if (!program.length) return finish('fail', 'Tap the tiles to make a plan for Milo first.');
  for (let b = 0; b < boards.length; b++) {
    const ripe = boards[b], mine: number[] = [], again = b > 0 ? 'The bananas changed! ' : '';
    let at = level.start, home = false;
    if (b > 0) events.push({ i: -1, arrow: 'R', from: at, to: at, ok: true, got: [], board: b });
    for (let i = 0; i < program.length && !home; i++) {
      const a = program[i];
      if (a === 'G' || a === 'Y') {
        const banana = level.carrots.includes(at) && !mine.includes(at), yellow = banana && ripe.includes(at);
        if (a === 'Y' && !yellow) { events.push({ i, arrow: a, from: at, to: at, ok: true, got: [], board: b }); continue; }
        if (!banana) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'empty', board: b }); return finish('fail', `${again}There is no banana here to grab.`, i + 1); }
        if (!yellow) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'green', board: b }); return finish('fail', `${again}Yuck! That banana is still green. Milo only wants yellow ones.`, i + 1); }
        mine.push(at); got.push(b * BOARD + at);
        events.push({ i, arrow: a, from: at, to: at, ok: true, got: [b * BOARD + at], board: b });
      } else {
        const [dx, dy] = STEP[a] ?? [0, 0];
        const x = at % level.w + dx, y = Math.floor(at / level.w) + dy, to = y * level.w + x;
        if (x < 0 || y < 0 || x >= level.w || y >= level.h) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'edge', board: b }); return finish('fail', `${again}Oops! That is the edge of the grove.`, i + 1); }
        if (level.rocks.includes(to)) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'rock', board: b }); return finish('fail', `${again}A rock is in the way! Try going around it.`, i + 1); }
        events.push({ i, arrow: a, from: at, to, ok: true, got: [], board: b });
        at = to;
      }
      if (at === level.basket && ripe.every(n => mine.includes(n))) home = true;
    }
    if (!home) {
      const left = ripe.filter(n => !mine.includes(n)).length;
      return finish('fail', left ? `${again}Milo walked past ${left === 1 ? 'a yellow banana' : `${left} yellow bananas`}. Grab every yellow one!` : `${again}Almost! Now walk to the basket.`);
    }
  }
  return finish('win', boards.length > 1 ? 'Yum! The same plan worked both times!' : 'Yum! Milo filled the basket!');
}
