// Little Coders (Grades 1–2), World 6: Number Garden with Bunny.
// Counting, more and fewer: Bunny hops along stepping stones numbered 0 to 10. → hops to one
// more, ← to one fewer. Carrots sit on some numbers, so a Repeat box can skip-count to them.
// Hop to 3 → hop to 5 with Repeat → back to fewer → count by 2s → count by 3s → more then fewer
// → count back by 2s → a challenge. Targets count plan tiles (a Repeat box is one tile plus what
// is inside). Every `solution` must win with 5 stars (the tests check).
import type { TileLevel } from '../types';

const STONES = Array(11).fill(1);
const base = { world: 'number-garden', view: 'tiles' as const, theme: 'garden' as const, heights: STONES, loops: true, commands: [], objectives: ['LOOP', 'PAT'], starter: '' as const, intro: '' };

export const numberGarden: TileLevel[] = [
  {
    ...base, id: 'ng-01', stop: 1, kind: 'level', title: 'Hop to 3', loops: false, objectives: ['SEQ', 'MOV'],
    goal: 'Bunny is on 0. Hop to the burrow on 3.',
    hint: 'Each → hops to the next number. 0, 1, 2, 3: how many hops?',
    start: 0, bolts: [], dock: 3, arrows: ['R'],
    target: 3, solution: ['R', 'R', 'R'],
  },
  {
    ...base, id: 'ng-02', stop: 2, kind: 'level', title: 'Hop to 5',
    goal: 'Hop to the burrow on 5. Use the Repeat box!',
    hint: 'Put one → in a Repeat box. How many hops from 0 to 5?',
    start: 0, bolts: [], dock: 5, arrows: ['R'],
    target: 2, solution: [{ loop: 5, body: ['R'] }],
  },
  {
    ...base, id: 'ng-03', stop: 3, kind: 'level', title: 'Fewer!',
    goal: 'Bunny is on 6. The burrow is on 2. Hop back to fewer!',
    hint: '← hops to one fewer. From 6 down to 2 is 4 hops.',
    start: 6, bolts: [], dock: 2, arrows: ['R', 'L'],
    target: 2, solution: [{ loop: 4, body: ['L'] }],
  },
  {
    ...base, id: 'ng-04', stop: 4, kind: 'level', title: 'Count by 2s',
    goal: 'Carrots are on 2, 4, 6 and 8. Pick them all, then rest in the burrow on 8.',
    hint: 'Two hops reach the next carrot. Repeat → → four times.',
    start: 0, bolts: [2, 4, 6, 8], dock: 8, arrows: ['R', 'L'],
    target: 3, solution: [{ loop: 4, body: ['R', 'R'] }],
  },
  {
    ...base, id: 'ng-05', stop: 5, kind: 'level', title: 'Count by 3s',
    goal: 'Carrots are on 3, 6 and 9. The burrow is on 9.',
    hint: 'Three hops reach the next carrot. Repeat → → → three times.',
    start: 0, bolts: [3, 6, 9], dock: 9, arrows: ['R', 'L'],
    target: 4, solution: [{ loop: 3, body: ['R', 'R', 'R'] }],
  },
  {
    ...base, id: 'ng-06', stop: 6, kind: 'level', title: 'More, then fewer',
    goal: 'Bunny is on 1. Get the carrot on 7, then hop back to the burrow on 4.',
    hint: 'First hop more to 7. Then hop back fewer to 4: that is 3 hops back.',
    start: 1, bolts: [7], dock: 4, arrows: ['R', 'L'],
    target: 5, solution: [{ loop: 3, body: ['R', 'R'] }, { loop: 3, body: ['L'] }],
  },
  {
    ...base, id: 'ng-07', stop: 7, kind: 'level', title: 'Count back by 2s',
    goal: 'Bunny is on 10. Carrots are on 8, 6, 4 and 2. The burrow is on 2.',
    hint: 'Two hops back reach the next carrot. Repeat ← ← four times.',
    start: 10, bolts: [8, 6, 4, 2], dock: 2, arrows: ['R', 'L'],
    target: 3, solution: [{ loop: 4, body: ['L', 'L'] }],
  },
  {
    ...base, id: 'ng-08', stop: 8, kind: 'skill', title: 'Challenge: To 10 and back',
    goal: 'Get the carrots on 5 and 10, then hop back to the burrow on 7.',
    hint: 'Count by 2s up to 10, then hop back 3.',
    start: 0, bolts: [5, 10], dock: 7, arrows: ['R', 'L'],
    target: 5, solution: [{ loop: 5, body: ['R', 'R'] }, { loop: 3, body: ['L'] }],
  },
];
