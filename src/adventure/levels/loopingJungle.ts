// World 2 for Code Creators (Grades 5–6): Looping Jungle, a side-view world with Gigi the Gecko.
// Path levels (walk, jump, climb) mix with workshop levels (plank, pick, drop), and every level
// is about `for` loops: repeat one move → repeat a pattern → fix a loop → code after a loop →
// the loop counter `i` → loops inside loops. Then a skill challenge and a Build Project.
// Every level's `solution` is run by the tests and must win with 5 stars. Targets are set so
// that writing the route out without a loop earns fewer stars.
import type { Command, SideColumn, SideLevel } from '../types';

/** Terrain from a short string: a number is ground height, `_` is river, `L` puts a log on it, `v` hangs a vine on it. */
const land = (spec: string): SideColumn[] => spec.trim().split(/\s+/).map(t => t === '_' ? { h: 0 } : { h: Number(t.replace(/[Lv]/g, '')), ...(t.includes('L') ? { log: true } : {}), ...(t.includes('v') ? { vine: true } : {}) });
const base = { world: 'looping-jungle', view: 'side' as const, leaves: [] as number[] };
const MOVE: Command[] = ['walk', 'jump', 'for'];
const PLANK: Command[] = [...MOVE, 'plank'];
const CLIMB: Command[] = [...PLANK, 'climb'];
const ALL: Command[] = [...CLIMB, 'pick', 'drop'];

export const loopingJungle: SideLevel[] = [
  {
    ...base, id: 'lj-01', stop: 1, kind: 'level', title: 'Hop the logs',
    goal: 'Collect the leaves over the logs, then reach the golden leaf.',
    intro: '`jump` hops over a log. `for i in range(3):` repeats the lines indented under it 3 times.',
    hint: 'Each log takes the same two moves: walk 1, then jump.',
    cols: land('1 1 L1 1 1 L1 1 1 L1 1'), start: 0, leaves: [2, 5, 8], finish: 9,
    target: 3, commands: MOVE, objectives: ['LOOP', 'PAT'], starter: 'walk 1\njump\n', solution: 'for i in range(3):\n    walk 1\n    jump',
  },
  {
    ...base, id: 'lj-02', stop: 2, kind: 'level', title: 'River planks',
    goal: 'Build a bridge across the river, then reach the golden leaf.',
    intro: '`plank` lays one plank over the river right in front of Gigi. Then Gigi can walk onto it.',
    hint: 'Lay a plank, walk onto it, and repeat until you reach the far bank.',
    cols: land('1 1 _ _ _ _ 1 1'), start: 1, leaves: [3, 5], finish: 7,
    target: 4, commands: PLANK, objectives: ['LOOP', 'PAT', 'ALG'], starter: 'plank\nwalk 1\n', solution: 'for i in range(4):\n    plank\n    walk 1\nwalk 2',
  },
  {
    ...base, id: 'lj-03', stop: 3, kind: 'level', title: 'Vine cliffs',
    goal: 'Climb to the top of the cliffs and reach the golden leaf.',
    intro: '`climb` climbs the vine on the wall in front of Gigi, all the way to the top.',
    hint: 'Each cliff is: walk 1, then climb.',
    cols: land('1 1 2v 2 3v 3 4v'), start: 0, leaves: [1, 3, 5], finish: 6,
    target: 3, commands: CLIMB, objectives: ['LOOP', 'PAT'], starter: '', solution: 'for i in range(3):\n    walk 1\n    climb',
  },
  {
    ...base, id: 'lj-04', stop: 4, kind: 'level', title: 'Fruit stand',
    goal: 'Fill the basket with 3 mangoes, then reach the golden leaf.',
    intro: '`pick` takes one mango from the tree above Gigi. `drop` puts everything Gigi carries into the basket.',
    hint: 'Pick 3 times with a loop, then carry them to the basket in one trip.',
    cols: land('1 1 1 1 1 1 1 1'), start: 1, finish: 7, tree: { x: 1, fruit: 3 }, basket: { x: 5, need: 3 },
    target: 5, commands: ALL, objectives: ['LOOP', 'ALG'], starter: 'pick\n', solution: 'for i in range(3):\n    pick\nwalk 4\ndrop\nwalk 2',
  },
  {
    ...base, id: 'lj-05', stop: 5, kind: 'level', title: 'Fix the loop',
    goal: 'Fix the code so Gigi hops every log, then reach the golden leaf.',
    intro: 'This loop has a bug. Only lines indented with 4 spaces are inside the loop.',
    hint: 'Run it and watch where Gigi goes wrong. Is jump inside the loop?',
    cols: land('1 1 L1 1 1 L1 1 1 L1 1 1 L1 1'), start: 0, leaves: [2, 5, 8, 11], finish: 12,
    target: 3, commands: ALL, objectives: ['DBG', 'LOOP'], starter: 'for i in range(4):\n    walk 1\njump\n', solution: 'for i in range(4):\n    walk 1\n    jump',
  },
  {
    ...base, id: 'lj-06', stop: 6, kind: 'level', title: 'Gaps and logs',
    goal: 'Jump the gaps and the logs, then reach the golden leaf.',
    intro: 'Find the part of the path that repeats. A loop can hold three moves, or more.',
    hint: 'One section is: jump the gap, jump the log, walk 1.',
    cols: land('1 _ 1 L1 1 1 _ 1 L1 1 1 _ 1 L1 1'), start: 0, leaves: [3, 8, 13], finish: 14,
    target: 4, commands: ALL, objectives: ['LOOP', 'PAT'], starter: '', solution: 'for i in range(3):\n    jump\n    jump\n    walk 1',
  },
  {
    ...base, id: 'lj-07', stop: 7, kind: 'level', title: 'After the loop',
    goal: 'Bridge the river, hop the log, then reach the golden leaf.',
    intro: 'Lines that are not indented run after the loop has finished.',
    hint: 'Loop plank and walk 1 for the river. Then, outside the loop: walk 1, jump, walk 1.',
    cols: land('1 _ _ _ 1 L1 1 1'), start: 0, leaves: [2, 5], finish: 7,
    target: 6, commands: ALL, objectives: ['LOOP', 'SEQ', 'ALG'], starter: '', solution: 'for i in range(3):\n    plank\n    walk 1\nwalk 1\njump\nwalk 1',
  },
  {
    ...base, id: 'lj-08', stop: 8, kind: 'level', title: 'Growing gaps',
    goal: 'The walks get longer each time. Reach the golden leaf.',
    intro: '`i` counts the repeats: 0, 1, 2, 3. Use it as a number, like `walk i`.',
    hint: 'Before each jump, Gigi walks 0, then 1, then 2, then 3 columns.',
    cols: land('1 _ 1 1 _ 1 1 1 _ 1 1 1 1 _ 1'), start: 0, leaves: [1, 4, 8, 13], finish: 14,
    target: 3, commands: ALL, objectives: ['LOOP', 'VAR', 'PAT'], starter: 'for i in range(4):\n    jump\n', solution: 'for i in range(4):\n    walk i\n    jump',
  },
  {
    ...base, id: 'lj-09', stop: 9, kind: 'level', title: 'Backpack trips',
    goal: 'Fill the basket with 6 mangoes, then reach the golden leaf.',
    intro: 'Gigi\'s backpack holds 3 mangoes. Put a loop inside a loop: pick 3, carry them over, and do it twice.',
    hint: 'Inner loop: pick 3 times. After it: walk 4, drop, walk -4. Repeat all that twice.',
    cols: land('1 1 1 1 1 1 1 1'), start: 1, finish: 7, tree: { x: 1, fruit: 6 }, basket: { x: 5, need: 6 }, bag: 3,
    target: 7, commands: ALL, objectives: ['LOOP', 'PAT', 'DEC'], starter: 'for i in range(3):\n    pick\n',
    solution: 'for j in range(2):\n    for i in range(3):\n        pick\n    walk 4\n    drop\n    walk -4\nwalk 6',
  },
  {
    ...base, id: 'lj-10', stop: 10, kind: 'level', title: 'Up and over',
    goal: 'Climb up the cliffs, jump down the far side, and reach the golden leaf.',
    intro: 'A program can have two loops, one after the other.',
    hint: 'Going up: climb, walk 1. Going down: jump. Each part repeats 3 times.',
    cols: land('1 2v 2 3v 3 4v 4 _ 3 _ 2 _ 1'), start: 0, leaves: [2, 4, 9], finish: 12,
    target: 5, commands: ALL, objectives: ['LOOP', 'ALG'], starter: '', solution: 'for i in range(3):\n    climb\n    walk 1\nfor i in range(3):\n    jump',
  },
  {
    ...base, id: 'lj-11', stop: 11, kind: 'skill', title: 'Skill challenge: River relay',
    goal: 'Bridge the river, hop every log, and reach the golden leaf.',
    intro: 'Use everything you know about loops. A hint is fine, but this one shows what you can do on your own.',
    hint: 'Two loops: one for the planks, one for the logs.',
    cols: land('1 _ _ _ 1 L1 1 1 L1 1 1 L1 1'), start: 0, leaves: [2, 5, 8, 11], finish: 12,
    target: 6, commands: ALL, objectives: ['LOOP', 'PAT', 'ALG', 'DBG'], starter: '', solution: 'for i in range(3):\n    plank\n    walk 1\nfor i in range(3):\n    walk 1\n    jump',
  },
  {
    ...base, id: 'lj-12', stop: 12, kind: 'project', title: 'Build Project: Mango delivery',
    goal: 'Deliver 4 mangoes over the logs to the basket, then reach the golden leaf.',
    intro: 'There is more than one way to do this. Plan your trips, then find the parts that repeat.',
    hint: 'Gigi\'s backpack holds all 4. Pick them with a loop, then loop over the logs.',
    cols: land('1 1 1 L1 1 1 1 L1 1 1 1'), start: 0, leaves: [3, 7], finish: 10, tree: { x: 0, fruit: 4 }, basket: { x: 8, need: 4 },
    target: 7, commands: ALL, objectives: ['PLN', 'CRT', 'LOOP'], starter: '', solution: 'for i in range(4):\n    pick\nfor i in range(2):\n    walk 2\n    jump\ndrop\nwalk 2',
  },
];
