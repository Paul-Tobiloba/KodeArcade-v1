// Little Coders (Grades 1–2), World 4: Bug Workshop with Fix the Fox. Debugging: every level
// starts with a plan that has a mistake. Press Play to see where Fix goes wrong, then tap the
// wrong tile and tap the right arrow to swap it. Bugs: a wrong arrow → the wrong way → a missing
// arrow → one too many → a crash → a missed gear → a wrong Repeat count → two bugs at once.
// The tests check every buggy starter fails and every fixed `solution` wins with 5 stars.
import type { GridLevel } from '../types';

const base = { world: 'bug-workshop', view: 'grid' as const, look: 'workshop' as const, fix: true, commands: [], objectives: ['DBG', 'SEQ'], intro: '' };
const at = (w: number) => (x: number, y: number) => y * w + x;
const c4 = at(4), c5 = at(5), c6 = at(6);
const ALL = ['R', 'U', 'D', 'L'] as GridLevel['arrows'];

export const bugWorkshop: GridLevel[] = [
  {
    ...base, id: 'bw-01', stop: 1, kind: 'level', title: 'One wrong arrow',
    goal: 'Fix\'s plan has one wrong arrow. Find it and fix it!',
    hint: 'Press Play and watch where Fix bumps. The arrow that bumped is the wrong one.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(1, 0)], carrots: [c5(2, 1)], basket: c5(3, 1), arrows: ALL,
    starter: 'R U R', target: 3, solution: ['R', 'R', 'R'],
  },
  {
    ...base, id: 'bw-02', stop: 2, kind: 'level', title: 'Wrong way',
    goal: 'Fix goes the wrong way at the end. Fix the plan!',
    hint: 'The toolbox is down. Which arrow points up?',
    w: 4, h: 4, start: c4(1, 0), rocks: [c4(3, 1)], carrots: [c4(1, 2)], basket: c4(1, 3), arrows: ALL,
    starter: 'D D U', target: 3, solution: ['D', 'D', 'D'],
  },
  {
    ...base, id: 'bw-03', stop: 3, kind: 'level', title: 'Missing arrow',
    goal: 'Fix stops too soon. One arrow is missing!',
    hint: 'Fix needs one more step down. Tap ↓ to add it at the end.',
    w: 5, h: 3, start: c5(0, 0), rocks: [c5(0, 2)], carrots: [c5(2, 0)], basket: c5(2, 2), arrows: ALL,
    starter: 'R R D', target: 4, solution: ['R', 'R', 'D', 'D'],
  },
  {
    ...base, id: 'bw-04', stop: 4, kind: 'level', title: 'One too many',
    goal: 'Fix walks past the toolbox. One arrow is extra!',
    hint: 'Count the squares to the toolbox. Tap one extra → and tap × to take it out.',
    w: 4, h: 3, start: c4(0, 2), rocks: [c4(3, 0)], carrots: [c4(1, 2)], basket: c4(2, 1), arrows: ALL,
    starter: 'R R R U', target: 3, solution: ['R', 'R', 'U'],
  },
  {
    ...base, id: 'bw-05', stop: 5, kind: 'level', title: 'Crate crash',
    goal: 'Fix crashes into a crate. Swap the arrows so Fix goes around it.',
    hint: 'Fix needs to go ↑ before the crate, not after it.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(2, 1)], carrots: [c5(2, 0)], basket: c5(4, 1), arrows: ALL,
    starter: 'R R U R D R', target: 6, solution: ['R', 'U', 'R', 'R', 'D', 'R'],
  },
  {
    ...base, id: 'bw-06', stop: 6, kind: 'level', title: 'Missed gear',
    goal: 'Fix reaches the toolbox but misses the gear. Fix the plan!',
    hint: 'The gear is up at the top. Fix must go ↑ before going → the second time.',
    w: 4, h: 3, start: c4(0, 2), rocks: [c4(2, 2)], carrots: [c4(1, 0)], basket: c4(2, 0), arrows: ALL,
    starter: 'U R R U', target: 4, solution: ['U', 'R', 'U', 'R'],
  },
  {
    ...base, id: 'bw-07', stop: 7, kind: 'level', title: 'Repeat bug',
    goal: 'The Repeat block does not repeat enough times. Fix the number!',
    hint: 'Count the squares to the toolbox. Tap + on the Repeat block.',
    w: 6, h: 3, start: c6(0, 1), rocks: [c6(2, 0)], carrots: [c6(3, 1)], basket: c6(5, 1), arrows: ALL, loops: true,
    starter: '[3 R ]', target: 2, solution: [{ loop: 5, body: ['R'] }],
  },
  {
    ...base, id: 'bw-08', stop: 8, kind: 'skill', title: 'Challenge: Two bugs',
    goal: 'This plan has two bugs. Find them both!',
    hint: 'Run it, fix the first bug, then run it again to find the second.',
    w: 6, h: 4, start: c6(0, 3), rocks: [c6(1, 2), c6(3, 3), c6(3, 1), c6(5, 2)], carrots: [c6(0, 1), c6(2, 0)], basket: c6(5, 0), arrows: ALL,
    starter: 'U R U R R R D R', target: 8, solution: ['U', 'U', 'U', 'R', 'R', 'R', 'R', 'R'],
  },
];
