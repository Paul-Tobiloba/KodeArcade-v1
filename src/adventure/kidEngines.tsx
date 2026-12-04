// Engines for the Little Coders arrow screen: the rules, the stage, the hero and how the hero
// moves between squares, for each kind of board.
import { ByteFace } from './ByteArt';
import TileStage from './TileStage';
import BunnyCard from './BunnyCard';
import { runTiles } from './tileRunner';
import { runGrid } from './gridRunner';
import GridStage from './GridStage';
import type { KidEngine, KidView } from './KidLevelScreen';
import type { GridLevel, TileLevel } from './types';

export type TileView = KidView & { x: number; lift: number };
export const tileEngine: KidEngine<TileLevel, TileView> = {
  run: runTiles,
  start: level => ({ x: level.start, lift: 0, got: [], mood: 'idle' }),
  during: (_l, v, e, f) => e.ok
    ? { ...v, x: e.from + (e.to - e.from) * f, lift: f >= 1 ? 0 : Math.sin(f * Math.PI) * (e.arrow.startsWith('U') ? 90 : 50) }
    : { ...v, x: e.from + .18 * Math.sin(f * Math.PI) * (e.arrow === 'R' || e.arrow === 'UR' ? 1 : -1), lift: Math.sin(f * Math.PI) * 20 },
  Stage: TileStage,
  face: (mood, className) => <ByteFace mood={mood} className={className} />,
  win: 'Byte is charged!',
};
/** Bunny's Number Garden: the tile rules on a number line of stones, with Bunny. */
export const gardenTileEngine: KidEngine<TileLevel, TileView> = {
  ...tileEngine,
  face: (mood, className = 'adv-gigi-face') => <BunnyCard mood={mood} className={className} />,
  win: 'Bunny is home!',
};
/** The same tile rules in the jungle, with Gigi. */
export const jungleTileEngine: KidEngine<TileLevel, TileView> = {
  ...tileEngine,
  face: (mood, className = 'adv-gigi-face') => <span className={`${className} adv-sprite-gigi adv-mood-${mood}`} aria-hidden="true" />,
  win: 'Golden leaf found!',
};

export type GridView = KidView & { x: number; y: number; lift: number; board?: number };
export const gridEngine: KidEngine<GridLevel, GridView> = {
  run: runGrid,
  start: level => ({ x: level.start % level.w, y: Math.floor(level.start / level.w), lift: 0, got: [], mood: 'idle' }),
  during: (level, v, e, f) => {
    const fx = e.from % level.w, fy = Math.floor(e.from / level.w);
    if (!e.ok) { const d = ({ U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] } as Record<string, number[]>)[e.arrow] ?? [0, 0]; const s = .2 * Math.sin(f * Math.PI); return { ...v, x: fx + d[0] * s, y: fy + d[1] * s, lift: 0 }; }
    const tx = e.to % level.w, ty = Math.floor(e.to / level.w);
    return { ...v, x: fx + (tx - fx) * f, y: fy + (ty - fy) * f, lift: f >= 1 ? 0 : Math.sin(f * Math.PI) * 22 };
  },
  Stage: GridStage,
  face: (mood, className = 'adv-gigi-face') => <span className={`${className} adv-sprite-dash adv-mood-${mood}`} aria-hidden="true" />,
  win: 'Yum! Carrots for everyone!',
};

/** The grid rules in Fix's workshop: crates, gears and the toolbox. */
export const workshopEngine: KidEngine<GridLevel, GridView> = {
  ...gridEngine,
  face: (mood, className = 'adv-gigi-face') => <span className={`${className} adv-sprite-fix adv-mood-${mood}`} aria-hidden="true" />,
  win: 'Bug fixed!',
};

/** Banana Grove: Milo, bananas that are yellow or green, and a new board for each try. */
export const groveEngine: KidEngine<GridLevel, GridView> = {
  ...gridEngine,
  start: level => ({ ...gridEngine.start(level), board: 0 }),
  during: (level, v, e, f) => {
    const w = { ...v, board: e.board ?? v.board ?? 0 };
    if (e.i < 0) return { ...gridEngine.during(level, w, e, f), lift: 0 };
    if (e.arrow === 'G' || e.arrow === 'Y') return { ...w, lift: e.ok ? Math.sin(f * Math.PI) * 30 : Math.sin(f * Math.PI * 3) * 8 };
    return gridEngine.during(level, w, e, f);
  },
  face: (mood, className = 'adv-gigi-face') => <span className={`${className} adv-sprite-milo adv-mood-${mood}`} aria-hidden="true" />,
  win: 'Banana feast!',
};
