// Little Coders (Grades 1–2), World 5: Banana Grove with Milo the Monkey. Simple choices:
// Milo grabs bananas with the ✋ tile, but only yellow ones are ripe. From level 4 the same plan
// is tried twice and the bananas change colour in between, so the "if yellow, grab" tile is the
// only plan that works both times. Grab → two grabs → skip the green one → the if tile →
// two tries → if inside Repeat → up the path → challenge.
// The tests check every `solution` wins with 5 stars and that the choice tile is really needed.
import type { GridLevel } from '../types';

const base = { world: 'banana-grove', view: 'grid' as const, look: 'grove' as const, commands: [], objectives: ['COND', 'SEQ'], intro: '', starter: '' };
const at = (w: number) => (x: number, y: number) => y * w + x;
const c3 = at(3), c5 = at(5), c6 = at(6);
const GRAB = ['R', 'U', 'D', 'G'] as GridLevel['arrows'];
const CHOOSE = ['R', 'U', 'D', 'G', 'Y'] as GridLevel['arrows'];

export const bananaGrove: GridLevel[] = [
  {
    ...base, id: 'bg-01', stop: 1, kind: 'level', title: 'Grab a banana',
    goal: 'Walk to the bananas, grab them, then walk to the basket.',
    hint: 'Stand on the bananas, then tap the hand to grab them.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(2, 0), c5(3, 2)], carrots: [c5(2, 1)], basket: c5(4, 1), arrows: GRAB,
    target: 5, solution: ['R', 'R', 'G', 'R', 'R'],
  },
  {
    ...base, id: 'bg-02', stop: 2, kind: 'level', title: 'Two bunches',
    goal: 'Grab both bunches of bananas on the way to the basket.',
    hint: 'Grab each bunch when Milo stands on it.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(1, 0), c5(3, 2)], carrots: [c5(1, 1), c5(3, 1)], basket: c5(4, 1), arrows: GRAB,
    target: 6, solution: ['R', 'G', 'R', 'R', 'G', 'R'],
  },
  {
    ...base, id: 'bg-03', stop: 3, kind: 'level', title: 'Green means wait',
    goal: 'Grab only the yellow bananas. Green ones are not ready!',
    hint: 'Walk past the green bananas without grabbing them.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(2, 0)], carrots: [c5(1, 1), c5(2, 1), c5(3, 1)], ripe: [[c5(1, 1), c5(3, 1)]], basket: c5(4, 1), arrows: GRAB,
    target: 6, solution: ['R', 'G', 'R', 'R', 'G', 'R'],
  },
  {
    ...base, id: 'bg-04', stop: 4, kind: 'level', title: 'If it is yellow',
    goal: 'Milo tries twice and the banana changes colour! Use the "if yellow, grab" tile.',
    hint: 'The green tile with the banana grabs only if the banana is yellow.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(2, 2)], carrots: [c5(2, 1)], ripe: [[c5(2, 1)], []], basket: c5(4, 1), arrows: CHOOSE,
    target: 5, solution: ['R', 'R', 'Y', 'R', 'R'],
  },
  {
    ...base, id: 'bg-05', stop: 5, kind: 'level', title: 'Two tries',
    goal: 'Each try, a different banana is yellow. Make one plan that works both times.',
    hint: 'Put an "if yellow, grab" tile on every bunch.',
    w: 5, h: 3, start: c5(0, 1), rocks: [c5(1, 0), c5(3, 2)], carrots: [c5(1, 1), c5(3, 1)], ripe: [[c5(1, 1)], [c5(3, 1)]], basket: c5(4, 1), arrows: CHOOSE,
    target: 6, solution: ['R', 'Y', 'R', 'R', 'Y', 'R'],
  },
  {
    ...base, id: 'bg-06', stop: 6, kind: 'level', title: 'Repeat and check',
    goal: 'A row of bananas! Use Repeat to step and check each one.',
    hint: 'Inside Repeat: step right, then "if yellow, grab".',
    w: 6, h: 3, start: c6(0, 1), rocks: [c6(2, 0), c6(4, 2)], carrots: [c6(1, 1), c6(2, 1), c6(3, 1), c6(4, 1)], ripe: [[c6(1, 1), c6(3, 1)], [c6(2, 1), c6(3, 1), c6(4, 1)]], basket: c6(5, 1), arrows: CHOOSE, loops: true,
    target: 4, solution: [{ loop: 4, body: ['R', 'Y'] }, 'R'],
  },
  {
    ...base, id: 'bg-07', stop: 7, kind: 'level', title: 'Up the banana path',
    goal: 'Climb up past two bunches, then walk to the basket.',
    hint: 'Repeat 2 times: move up, then "if yellow, grab".',
    w: 3, h: 3, start: c3(0, 2), rocks: [c3(1, 2), c3(1, 1)], carrots: [c3(0, 1), c3(0, 0)], ripe: [[c3(0, 1)], [c3(0, 0)]], basket: c3(2, 0), arrows: CHOOSE, loops: true,
    target: 5, solution: [{ loop: 2, body: ['U', 'Y'] }, 'R', 'R'],
  },
  {
    ...base, id: 'bg-08', stop: 8, kind: 'skill', title: 'Challenge: Banana feast',
    goal: 'Check every bunch on the way. Only grab the yellow ones!',
    hint: 'Repeat along the bottom, then go up and check the last bunch.',
    w: 6, h: 3, start: c6(0, 2), rocks: [c6(4, 2), c6(4, 1), c6(0, 0)], carrots: [c6(1, 2), c6(2, 2), c6(3, 2), c6(4, 0)], ripe: [[c6(1, 2), c6(3, 2), c6(4, 0)], [c6(2, 2)]], basket: c6(5, 0), arrows: CHOOSE, loops: true,
    target: 8, solution: [{ loop: 3, body: ['R', 'Y'] }, 'U', 'U', 'R', 'Y', 'R'],
  },
];
