// Code Explorers (Grades 3–4), World 1: Robot City Blocks. The same Robot City as Code
// Creators, but the code is built only from blocks, with friendly words ("repeat 3 times").
// Teaches step → turn → left and right → repeat → repeat around a pond → turnTo → a long
// staircase → a challenge that mixes them. Numbers are round so they are easy to measure.
// Every level's `solution` is run by the tests and must win with 5 stars.
import type { Level, Thing } from '../types';

const trees = (...at: [number, number][]): Thing[] => at.map(([x, y], i) => ({ name: `tree${i + 1}`, kind: 'tree', x, y }));
const bolts = (...at: [number, number][]): Thing[] => at.map(([x, y], i) => ({ name: `bolt${i + 1}`, kind: 'bolt', x, y }));
const dock = (x: number, y: number): Thing => ({ name: 'dock', kind: 'dock', x, y });
const base: Pick<Level, 'world' | 'water' | 'bridges' | 'starter'> = { world: 'robot-city-blocks', water: [], bridges: [], starter: '' };
const UP = -90;

export const robotCityBlocks: Level[] = [
  {
    ...base, id: 'rb-01', stop: 1, kind: 'level', title: 'Move forward',
    goal: 'Collect the bolt, then reach the dock.',
    intro: 'Drag the `step` block into the space. The number is how far Byte walks.',
    hint: 'Use the ruler to measure from Byte to the dock. Put that number in the step block.',
    start: { x: 30, y: 50, heading: UP },
    things: [...bolts([30, 35]), dock(30, 20), ...trees([12, 14], [48, 44])],
    target: 1, commands: ['step'], objectives: ['SEQ', 'MOV'], solution: 'step 30',
  },
  {
    ...base, id: 'rb-02', stop: 2, kind: 'level', title: 'Turn right',
    goal: 'Collect the bolt, then reach the dock.',
    intro: 'The `turn right` block turns Byte a quarter turn, on the spot.',
    hint: 'Walk up to the bolt, turn right, then walk to the dock.',
    start: { x: 15, y: 50, heading: UP },
    things: [...bolts([15, 30]), dock(45, 30), ...trees([40, 48], [10, 12])],
    target: 3, commands: ['step', 'turn'], objectives: ['SEQ', 'MOV'], solution: 'step 20\nturn right\nstep 30',
  },
  {
    ...base, id: 'rb-03', stop: 3, kind: 'level', title: 'Left and right',
    goal: 'Zigzag past the trees to both bolts, then to the dock.',
    intro: 'The turn block has a menu: pick `right` or `left`.',
    hint: 'Up, turn right, along, turn left, up again.',
    start: { x: 10, y: 50, heading: UP },
    things: [...bolts([10, 35], [30, 25]), dock(30, 15), ...trees([20, 47], [42, 40], [18, 20])],
    target: 5, commands: ['step', 'turn'], objectives: ['SEQ', 'MOV', 'ALG'], solution: 'step 15\nturn right\nstep 20\nturn left\nstep 20',
  },
  {
    ...base, id: 'rb-04', stop: 4, kind: 'level', title: 'Repeat the stairs',
    goal: 'Climb the stairs: collect all 3 bolts, then reach the dock.',
    intro: 'The `repeat` block runs the blocks inside it again and again. Change the number to choose how many times.',
    hint: 'One stair is: step 10, turn right, step 10, turn left. Put that inside repeat 3 times.',
    start: { x: 10, y: 50, heading: UP },
    things: [...bolts([10, 40], [20, 30], [30, 20]), dock(40, 20), ...trees([10, 22], [42, 48], [52, 12])],
    target: 5, commands: ['step', 'turn', 'for'], objectives: ['SEQ', 'LOOP'], solution: 'for i in range(3):\n    step 10\n    turn right\n    step 10\n    turn left',
  },
  {
    ...base, id: 'rb-05', stop: 5, kind: 'level', title: 'Around the pond',
    goal: 'Walk around the pond to collect both bolts, then reach the dock.',
    intro: 'Each side of the walk is the same: step, then turn right. Repeat it!',
    hint: 'Step 30 then turn right, three times.',
    start: { x: 15, y: 45, heading: UP },
    things: [...bolts([15, 15], [45, 15]), dock(45, 45), { name: 'pond', kind: 'pond', x: 30, y: 30 }, ...trees([30, 52], [52, 30])],
    target: 3, commands: ['step', 'turn', 'for'], objectives: ['LOOP', 'MOV'], solution: 'for i in range(3):\n    step 30\n    turn right',
  },
  {
    ...base, id: 'rb-06', stop: 6, kind: 'level', title: 'Turn to face it',
    goal: 'The bolt is on a slant. Turn to face it, then walk to it and on to the dock.',
    intro: 'The `turnTo` block turns Byte to face anything you pick from its menu.',
    hint: 'turnTo bolt1, then measure the step with the ruler. Do the same for the dock.',
    start: { x: 10, y: 50, heading: UP },
    things: [...bolts([34, 18]), dock(52, 42), ...trees([10, 20], [30, 46], [50, 10])],
    target: 4, commands: ['step', 'turn', 'turnTo'], objectives: ['MOV', 'ALG'], solution: 'turnTo bolt1\nstep 40\nturnTo dock\nstep 30',
  },
  {
    ...base, id: 'rb-07', stop: 7, kind: 'level', title: 'The long staircase',
    goal: 'Climb all the way up: 4 bolts, then the dock.',
    intro: 'Repeat can go more times. Then add one more block after it.',
    hint: 'Repeat 4 times: step 10, turn right, step 10, turn left. Then one more step.',
    start: { x: 8, y: 52, heading: UP },
    things: [...bolts([8, 42], [18, 32], [28, 22], [38, 12]), dock(48, 2), ...trees([8, 20], [30, 50], [52, 34])],
    target: 6, commands: ['step', 'turn', 'for'], objectives: ['LOOP', 'SEQ'], solution: 'for i in range(4):\n    step 10\n    turn right\n    step 10\n    turn left\nstep 10',
  },
  {
    ...base, id: 'rb-08', stop: 8, kind: 'skill', title: 'Challenge: City tour',
    goal: 'Climb two stairs, then turn to face the dock and collect the last bolt on the way.',
    intro: 'Use everything: repeat, turn and turnTo.',
    hint: 'Repeat the stair 2 times. Then turnTo dock and measure the last step.',
    start: { x: 10, y: 50, heading: UP },
    things: [...bolts([10, 40], [20, 30], [39, 18]), dock(45, 10), ...trees([10, 20], [40, 46], [52, 28])],
    target: 7, commands: ['step', 'turn', 'turnTo', 'for'], objectives: ['LOOP', 'ALG'], solution: 'for i in range(2):\n    step 10\n    turn right\n    step 10\n    turn left\nturnTo dock\nstep 25',
  },
];
