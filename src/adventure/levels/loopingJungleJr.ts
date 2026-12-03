// Little Coders (Grades 1–2), World 3: Looping Jungle Jr with Gigi the Gecko.
// Teaches repeating with the Repeat box: one arrow repeated → stairs → a two-arrow pattern →
// down the hill → a repeat then more arrows → up-and-over pattern → a long path → two repeats.
// Targets count plan tiles (a Repeat box is one tile plus what is inside), so the Repeat box is
// the way to 5 stars. Every `solution` must win with 5 stars (the tests check).
import type { TileLevel } from '../types';

const base = { world: 'looping-jungle-jr', view: 'tiles' as const, theme: 'jungle' as const, loops: true, commands: [], objectives: ['LOOP', 'PAT'], starter: '' as const, intro: '' };

export const loopingJungleJr: TileLevel[] = [
  {
    ...base, id: 'lj-jr-01', stop: 1, kind: 'level', title: 'Hop hop hop',
    goal: 'Help Gigi hop to the golden leaf. Use the Repeat box!',
    hint: 'Tap Repeat, put one → inside, and make it repeat 5 times.',
    heights: [1, 1, 1, 1, 1, 1], start: 0, bolts: [2, 4], dock: 5, arrows: ['R'],
    target: 2, solution: [{ loop: 5, body: ['R'] }],
  },
  {
    ...base, id: 'lj-jr-02', stop: 2, kind: 'level', title: 'Leafy stairs',
    goal: 'Climb the stairs to the golden leaf.',
    hint: 'Each stair is one ↗ jump. Repeat ↗ for every stair, then hop →.',
    heights: [1, 2, 3, 4, 4], start: 0, bolts: [2], dock: 4, arrows: ['R', 'UR'],
    target: 3, solution: [{ loop: 3, body: ['UR'] }, 'R'],
  },
  {
    ...base, id: 'lj-jr-03', stop: 3, kind: 'level', title: 'Step and jump',
    goal: 'Find the part that repeats: a hop, then a jump.',
    hint: 'Put → and ↗ inside the Repeat box. Repeat them 3 times.',
    heights: [1, 1, 2, 2, 3, 3, 4], start: 0, bolts: [2, 4], dock: 6, arrows: ['R', 'UR'],
    target: 3, solution: [{ loop: 3, body: ['R', 'UR'] }],
  },
  {
    ...base, id: 'lj-jr-04', stop: 4, kind: 'level', title: 'Down the hill',
    goal: 'Hop down the hill to the golden leaf.',
    hint: 'Stepping down only needs →. Repeat → four times.',
    heights: [4, 3, 2, 1, 1], start: 0, bolts: [2], dock: 4, arrows: ['R', 'UR'],
    target: 2, solution: [{ loop: 4, body: ['R'] }],
  },
  {
    ...base, id: 'lj-jr-05', stop: 5, kind: 'level', title: 'Repeat, then hop',
    goal: 'Climb the three stairs, then hop along the top.',
    hint: 'Repeat ↗ three times. Then add → → after the Repeat box.',
    heights: [1, 2, 3, 4, 4, 4], start: 0, bolts: [4], dock: 5, arrows: ['R', 'UR', 'L'],
    target: 4, solution: [{ loop: 3, body: ['UR'] }, 'R', 'R'],
  },
  {
    ...base, id: 'lj-jr-06', stop: 6, kind: 'level', title: 'Up and over',
    goal: 'Jump up each bump and step down the other side.',
    hint: 'One bump is ↗ then →. Repeat that 3 times.',
    heights: [1, 2, 1, 2, 1, 2, 1], start: 0, bolts: [1, 3, 5], dock: 6, arrows: ['R', 'UR', 'L'],
    target: 3, solution: [{ loop: 3, body: ['UR', 'R'] }],
  },
  {
    ...base, id: 'lj-jr-07', stop: 7, kind: 'level', title: 'Long jungle path',
    goal: 'It is a long way! Repeat two hops at a time.',
    hint: 'A Repeat box can only count to 5. Put → → inside it and repeat 4 times.',
    heights: [1, 1, 1, 1, 1, 1, 1, 1, 1], start: 0, bolts: [2, 4, 6], dock: 8, arrows: ['R', 'UR', 'L'],
    target: 3, solution: [{ loop: 4, body: ['R', 'R'] }],
  },
  {
    ...base, id: 'lj-jr-08', stop: 8, kind: 'skill', title: 'Challenge: Jungle mountain',
    goal: 'Climb up the mountain and hop down the other side.',
    hint: 'Use two Repeat boxes: one for going up, one for going down.',
    heights: [1, 2, 3, 4, 3, 2, 1], start: 0, bolts: [3], dock: 6, arrows: ['R', 'UR', 'L'],
    target: 4, solution: [{ loop: 3, body: ['UR'] }, { loop: 3, body: ['R'] }],
  },
];
