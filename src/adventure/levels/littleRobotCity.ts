// Little Coders (Grades 1–2), World 1: Robot City Hops. Byte hops along a row of tiles.
// Teaches sequencing with picture arrows: step right → several steps → step left → jump up →
// stairs → up and down → there and back → a big climb. Every `solution` must win with
// 5 stars (the tests check), and fit in the 10-slot program bar.
import type { TileLevel } from '../types';

const base = { world: 'little-robot-city', view: 'tiles' as const, commands: [], objectives: ['SEQ'], starter: '' as const, intro: '' };

export const littleRobotCity: TileLevel[] = [
  {
    ...base, id: 'lr-01', stop: 1, kind: 'level', title: 'Hop to the charger',
    goal: 'Help Byte hop to the charger.',
    hint: 'The charger is two tiles away. Tap the right arrow two times.',
    heights: [1, 1, 1, 1, 1], start: 1, bolts: [], dock: 3, arrows: ['R'],
    target: 2, solution: ['R', 'R'],
  },
  {
    ...base, id: 'lr-02', stop: 2, kind: 'level', title: 'Bolts on the way',
    goal: 'Pick up both bolts, then reach the charger.',
    hint: 'Count the tiles from Byte to the charger. Tap the right arrow that many times.',
    heights: [1, 1, 1, 1, 1, 1], start: 0, bolts: [2, 4], dock: 5, arrows: ['R'],
    target: 5, solution: ['R', 'R', 'R', 'R', 'R'],
  },
  {
    ...base, id: 'lr-03', stop: 3, kind: 'level', title: 'The other way',
    goal: 'The charger is behind Byte! Hop left to get there.',
    hint: 'Use the left arrow. Count three tiles.',
    heights: [1, 1, 1, 1, 1], start: 4, bolts: [2], dock: 1, arrows: ['R', 'L'],
    target: 3, solution: ['L', 'L', 'L'],
  },
  {
    ...base, id: 'lr-04', stop: 4, kind: 'level', title: 'Jump up',
    goal: 'Byte can\'t step up a tile. Jump up, then reach the charger.',
    hint: 'Step right once. Then use the jump-up arrow to get onto the high tile.',
    heights: [1, 1, 2, 2, 2], start: 0, bolts: [3], dock: 4, arrows: ['R', 'L', 'UR'],
    target: 4, solution: ['R', 'UR', 'R', 'R'],
  },
  {
    ...base, id: 'lr-05', stop: 5, kind: 'level', title: 'Stairs',
    goal: 'Climb the stairs to the charger.',
    hint: 'Each stair needs a jump up. Count the stairs.',
    heights: [1, 2, 3, 4, 4], start: 0, bolts: [2, 4], dock: 4, arrows: ['R', 'L', 'UR'],
    target: 4, solution: ['UR', 'UR', 'UR', 'R'],
  },
  {
    ...base, id: 'lr-06', stop: 6, kind: 'level', title: 'Up and down',
    goal: 'Hop up, along, down and up again to the charger.',
    hint: 'Jump up onto the high tiles. Stepping down is easy: just use the right arrow.',
    heights: [1, 2, 2, 1, 1, 2], start: 0, bolts: [2, 4], dock: 5, arrows: ['R', 'L', 'UR', 'UL'],
    target: 5, solution: ['UR', 'R', 'R', 'R', 'UR'],
  },
  {
    ...base, id: 'lr-07', stop: 7, kind: 'level', title: 'There and back',
    goal: 'Get the bolt on the left first, then hop right to the charger.',
    hint: 'Go left to the bolt. The last tile is high: jump up-left. Then hop all the way right.',
    heights: [2, 1, 1, 1, 1, 1], start: 3, bolts: [0], dock: 5, arrows: ['R', 'L', 'UR', 'UL'],
    target: 8, solution: ['L', 'L', 'UL', 'R', 'R', 'R', 'R', 'R'],
  },
  {
    ...base, id: 'lr-08', stop: 8, kind: 'skill', title: 'Skill challenge: Big climb',
    goal: 'Collect all three bolts and reach the charger at the top.',
    hint: 'Up the hill, down into the dip, then up again. Look at each tile before you choose an arrow.',
    heights: [1, 1, 2, 3, 3, 2, 1, 2, 3], start: 0, bolts: [3, 6, 8], dock: 8, arrows: ['R', 'L', 'UR', 'UL'],
    target: 8, solution: ['R', 'UR', 'UR', 'R', 'R', 'R', 'UR', 'UR'],
  },
];
