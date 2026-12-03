// Code Explorers (Grades 3–4), World 2: Looping Jungle with Gigi the Gecko, in blocks.
// The same side-view jungle as Code Creators, gentler and blocks-only: walk and jump →
// repeat one pattern → repeat a single block → planks → vines → mangoes → a three-block
// pattern → a challenge with two repeats. No loop counter, no loops inside loops.
// Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, SideColumn, SideLevel } from '../types';

/** Terrain from a short string: a number is ground height, `_` is river, `L` puts a log on it, `v` hangs a vine on it. */
const land = (spec: string): SideColumn[] => spec.trim().split(/\s+/).map(t => t === '_' ? { h: 0 } : { h: Number(t.replace(/[Lv]/g, '')), ...(t.includes('L') ? { log: true } : {}), ...(t.includes('v') ? { vine: true } : {}) });
const base = { world: 'looping-jungle-blocks', view: 'side' as const, leaves: [] as number[], starter: '' };
const MOVE: Command[] = ['walk', 'jump', 'for'];
const PLANK: Command[] = [...MOVE, 'plank'];
const CLIMB: Command[] = [...PLANK, 'climb'];
const ALL: Command[] = [...CLIMB, 'pick', 'drop'];

export const loopingJungleBlocks: SideLevel[] = [
  {
    ...base, id: 'le-01', stop: 1, kind: 'level', title: 'Walk and jump',
    goal: 'Hop over the log to the leaf, then reach the golden leaf.',
    intro: '`walk` moves Gigi forward. `jump` hops over a log or a gap.',
    hint: 'Walk up to the log, jump over it, then walk to the golden leaf.',
    cols: land('1 1 L1 1 1'), start: 0, leaves: [2], finish: 4,
    target: 3, commands: ['walk', 'jump'], objectives: ['SEQ', 'MOV'], solution: 'walk 1\njump\nwalk 1',
  },
  {
    ...base, id: 'le-02', stop: 2, kind: 'level', title: 'Hop the logs',
    goal: 'Hop all three logs, then reach the golden leaf.',
    intro: 'The `repeat` block runs the blocks inside it again and again.',
    hint: 'Each log is the same two blocks: walk 1, then jump.',
    cols: land('1 1 L1 1 1 L1 1 1 L1 1'), start: 0, leaves: [2, 5, 8], finish: 9,
    target: 3, commands: MOVE, objectives: ['LOOP', 'PAT'], solution: 'for i in range(3):\n    walk 1\n    jump',
  },
  {
    ...base, id: 'le-03', stop: 3, kind: 'level', title: 'Gap after gap',
    goal: 'Jump every gap in the river, then reach the golden leaf.',
    intro: 'A repeat block can hold just one block.',
    hint: 'One jump crosses one gap. How many gaps are there?',
    cols: land('1 _ 1 _ 1 _ 1 _ 1'), start: 0, leaves: [1, 3, 5, 7], finish: 8,
    target: 2, commands: MOVE, objectives: ['LOOP', 'PAT'], solution: 'for i in range(4):\n    jump',
  },
  {
    ...base, id: 'le-04', stop: 4, kind: 'level', title: 'River planks',
    goal: 'Build a bridge across the river, then reach the golden leaf.',
    intro: '`plank` lays one plank over the river in front of Gigi. Then Gigi can walk onto it.',
    hint: 'Lay a plank, walk onto it, and repeat until you reach the far bank.',
    cols: land('1 1 _ _ _ _ 1 1'), start: 1, leaves: [3, 5], finish: 7,
    target: 4, commands: PLANK, objectives: ['LOOP', 'PAT', 'ALG'], solution: 'for i in range(4):\n    plank\n    walk 1\nwalk 2',
  },
  {
    ...base, id: 'le-05', stop: 5, kind: 'level', title: 'Vine cliffs',
    goal: 'Climb to the top of the cliffs and reach the golden leaf.',
    intro: '`climb` climbs the vine on the wall in front of Gigi, all the way to the top.',
    hint: 'Each cliff is: walk 1, then climb.',
    cols: land('1 1 2v 2 3v 3 4v'), start: 0, leaves: [1, 3, 5], finish: 6,
    target: 3, commands: CLIMB, objectives: ['LOOP', 'PAT'], solution: 'for i in range(3):\n    walk 1\n    climb',
  },
  {
    ...base, id: 'le-06', stop: 6, kind: 'level', title: 'Mango basket',
    goal: 'Fill the basket with 3 mangoes, then reach the golden leaf.',
    intro: '`pick` takes one mango from the tree above Gigi. `drop` puts the mangoes in the basket.',
    hint: 'Repeat pick 3 times. Then walk to the basket, drop, and walk on.',
    cols: land('1 1 1 1 1 1 1 1'), start: 1, finish: 7, tree: { x: 1, fruit: 3 }, basket: { x: 5, need: 3 },
    target: 5, commands: ALL, objectives: ['LOOP', 'ALG'], solution: 'for i in range(3):\n    pick\nwalk 4\ndrop\nwalk 2',
  },
  {
    ...base, id: 'le-07', stop: 7, kind: 'level', title: 'Gaps and logs',
    goal: 'Jump the gaps and the logs, then reach the golden leaf.',
    intro: 'Find the part of the path that repeats. A repeat block can hold three blocks, or more.',
    hint: 'One part of the path is: jump the gap, jump the log, walk 1.',
    cols: land('1 _ 1 L1 1 1 _ 1 L1 1 1 _ 1 L1 1'), start: 0, leaves: [3, 8, 13], finish: 14,
    target: 4, commands: ALL, objectives: ['LOOP', 'PAT'], solution: 'for i in range(3):\n    jump\n    jump\n    walk 1',
  },
  {
    ...base, id: 'le-08', stop: 8, kind: 'skill', title: 'Challenge: River relay',
    goal: 'Bridge the river, hop every log, and reach the golden leaf.',
    intro: 'Use two repeat blocks, one after the other.',
    hint: 'One repeat for the planks, then one repeat for the logs.',
    cols: land('1 _ _ _ 1 L1 1 1 L1 1 1 L1 1'), start: 0, leaves: [2, 5, 8, 11], finish: 12,
    target: 6, commands: ALL, objectives: ['LOOP', 'PAT', 'ALG'], solution: 'for i in range(3):\n    plank\n    walk 1\nfor i in range(3):\n    walk 1\n    jump',
  },
];
