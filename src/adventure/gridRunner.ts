// Runs a Little Coders arrow program on a grid (Compass Canyon): each arrow moves one square
// up, down, left or right. Rocks block the way; the edge of the canyon stops Dash. Pure and
// deterministic. Messages are short and friendly because they are read aloud.
import { starsFor } from './runner';
import type { Arrow, GridLevel, TileEvent, TileResult } from './types';

const STEP: Partial<Record<Arrow, [number, number]>> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };

export function runGrid(level: GridLevel, program: Arrow[]): TileResult {
  const events: TileEvent[] = [], got: number[] = [];
  let at = level.start;
  const done = () => at === level.basket && got.length === level.carrots.length;
  const finish = (status: 'win' | 'fail', message: string, line?: number): TileResult =>
    ({ status, message, line, events, collected: got.map(String), statements: program.length, stars: status === 'win' ? starsFor({ target: level.target }, program.length) : 0 });
  if (!program.length) return finish('fail', 'Tap the arrows to make a plan for Dash first.');
  for (let i = 0; i < program.length; i++) {
    const a = program[i], [dx, dy] = STEP[a] ?? [0, 0];
    const x = at % level.w + dx, y = Math.floor(at / level.w) + dy, to = y * level.w + x;
    if (x < 0 || y < 0 || x >= level.w || y >= level.h) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'edge' }); return finish('fail', 'Oops! That is the edge of the canyon.', i + 1); }
    if (level.rocks.includes(to)) { events.push({ i, arrow: a, from: at, to: at, ok: false, got: [], why: 'rock' }); return finish('fail', 'A rock is in the way! Try going around it.', i + 1); }
    const from = at; at = to;
    const now = level.carrots.includes(at) && !got.includes(at) ? [at] : [];
    got.push(...now);
    events.push({ i, arrow: a, from, to, ok: true, got: now });
    if (done()) return finish('win', 'Yum! Dash filled the basket!');
  }
  const left = level.carrots.length - got.length;
  return finish('fail', left > 0 ? `Dash still needs ${left === 1 ? 'one more carrot' : `${left} more carrots`}. Add more arrows.` : 'Almost! Now hop to the basket.');
}
