// Little Coders (Grades 1–2), World 2: Compass Canyon with Dash the Rabbit. A top-down grid.
// Teaches directions: right → up → down → turning a corner → left → around a rock → zigzag →
// a maze. Every `solution` must win with 5 stars and fit the 10-slot plan (the tests check).
import type { GridLevel } from '../types';

const base = { world: 'compass-canyon', view: 'grid' as const, commands: [], objectives: ['DIR', 'SEQ'], starter: '' as const, intro: '' };
/** A cell number from its column and row. */
const c = (w: number) => (x: number, y: number) => y * w + x;
const c5 = c(5), c6 = c(6);

export const compassCanyon: GridLevel[] = [
  {
    ...base, id: 'cc-01', stop: 1, kind: 'level', title: 'Hop along',
    goal: 'Help Dash hop to the carrot basket.',
    hint: 'The basket is three squares to the right. Tap → three times.',
    w: 5, h: 3, start: c5(0, 1), rocks: [], carrots: [c5(2, 1)], basket: c5(3, 1), arrows: ['R'],
    target: 3, solution: ['R', 'R', 'R'],
  },
  {
    ...base, id: 'cc-02', stop: 2, kind: 'level', title: 'Up the canyon',
    goal: 'The basket is up at the top. Help Dash get there.',
    hint: 'Use the ↑ arrow. Count the squares up to the basket.',
    w: 5, h: 4, start: c5(1, 3), rocks: [c5(3, 1)], carrots: [c5(1, 1)], basket: c5(1, 0), arrows: ['R', 'U'],
    target: 3, solution: ['U', 'U', 'U'],
  },
  {
    ...base, id: 'cc-03', stop: 3, kind: 'level', title: 'Down we go',
    goal: 'Hop down to the carrot basket.',
    hint: 'Use the ↓ arrow three times.',
    w: 5, h: 4, start: c5(2, 0), rocks: [c5(0, 2)], carrots: [c5(2, 2)], basket: c5(2, 3), arrows: ['R', 'U', 'D'],
    target: 3, solution: ['D', 'D', 'D'],
  },
  {
    ...base, id: 'cc-04', stop: 4, kind: 'level', title: 'Round the corner',
    goal: 'Go right to the carrot, then down to the basket.',
    hint: 'First → three times to the carrot. Then ↓ two times.',
    w: 5, h: 3, start: c5(0, 0), rocks: [c5(1, 2)], carrots: [c5(3, 0)], basket: c5(3, 2), arrows: ['R', 'U', 'D'],
    target: 5, solution: ['R', 'R', 'R', 'D', 'D'],
  },
  {
    ...base, id: 'cc-05', stop: 5, kind: 'level', title: 'Back to the left',
    goal: 'The basket is on the left. Collect the carrots on the way.',
    hint: 'Use ← to go left to the corner, then ↓ to go down.',
    w: 5, h: 3, start: c5(4, 0), rocks: [c5(3, 2)], carrots: [c5(2, 0), c5(0, 1)], basket: c5(0, 2), arrows: ['R', 'U', 'D', 'L'],
    target: 6, solution: ['L', 'L', 'L', 'L', 'D', 'D'],
  },
  {
    ...base, id: 'cc-06', stop: 6, kind: 'level', title: 'Around the rock',
    goal: 'A rock is in the way! Go around it to the basket.',
    hint: 'Go ↑ over the rock, → along the top, then ↓ back down.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(2, 1)], carrots: [c5(2, 0)], basket: c5(4, 1), arrows: ['R', 'U', 'D', 'L'],
    target: 6, solution: ['R', 'U', 'R', 'R', 'D', 'R'],
  },
  {
    ...base, id: 'cc-07', stop: 7, kind: 'level', title: 'Carrot stairs',
    goal: 'Collect the carrots up the stairs, then reach the basket.',
    hint: 'Up, right, up, right… like climbing stairs.',
    w: 5, h: 4, start: c5(0, 3), rocks: [c5(0, 0), c5(2, 3)], carrots: [c5(1, 2), c5(2, 1), c5(3, 0)], basket: c5(4, 0), arrows: ['R', 'U', 'D', 'L'],
    target: 7, solution: ['U', 'R', 'U', 'R', 'U', 'R', 'R'],
  },
  {
    ...base, id: 'cc-08', stop: 8, kind: 'skill', title: 'Challenge: Canyon maze',
    goal: 'Find a way through the rocks. Collect all three carrots and reach the basket.',
    hint: 'Go up first, all the way to the carrot. Then follow the carrots.',
    w: 6, h: 5, start: c6(0, 4), rocks: [c6(1, 3), c6(1, 2), c6(3, 4), c6(3, 3), c6(3, 1), c6(5, 2)], carrots: [c6(0, 1), c6(2, 0), c6(4, 0)], basket: c6(5, 0), arrows: ['R', 'U', 'D', 'L'],
    target: 9, solution: ['U', 'U', 'U', 'R', 'R', 'U', 'R', 'R', 'R'],
  },
];
