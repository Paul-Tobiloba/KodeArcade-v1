// Code Explorers (Grades 3–4), World 7: Lucky Coop with Lucky the Hen, in blocks.
// Teaches "repeat until": a loop that keeps going until a check is true. Lucky lays 1, 2 or 3
// eggs each time, and every day's luck is different, so a "repeat 3 times" works one day and
// fails the next. Repeat known times → repeat until → bigger basket → fix the check → a basket
// that may already be full → carry it → two baskets → a challenge. The friendly blocks read
// "repeat until eggs > 5", "lay eggs" and "carry the basket". Every `solution` must win with 5 stars.
import type { Command, CoopLevel } from '../types';

const base = { world: 'lucky-coop', view: 'coop' as const, starter: '' };
const UNTIL: Command[] = ['lay', 'for', 'while'];
const CARRY: Command[] = [...UNTIL, 'carry'];

export const luckyCoop: CoopLevel[] = [
  {
    ...base, id: 'lc-01', stop: 1, kind: 'level', title: 'Three lays',
    goal: 'Lucky lays 2 eggs every time today. Fill the basket with 6 eggs.',
    intro: 'Today Lucky always lays 2 eggs. How many times must she lay to get 6?',
    hint: '2 + 2 + 2 = 6. Repeat 3 times: lay eggs.',
    days: [{ lays: [2, 2, 2, 2, 2, 2] }], need: 6, baskets: 0,
    target: 2, commands: ['lay', 'for'], objectives: ['LOOP', 'SEQ'],
    solution: 'for i in range(3):\n    lay',
  },
  {
    ...base, id: 'lc-02', stop: 2, kind: 'level', title: 'Lucky numbers',
    goal: 'Fill the basket with at least 6 eggs, three days in a row.',
    intro: 'Now Lucky lays 1, 2 or 3 eggs: nobody knows how many! `repeat until eggs > 5` keeps laying until the basket has more than 5.',
    hint: 'A repeat 3 times block works one day and not the next. Use repeat until eggs > 5, with lay eggs inside.',
    days: [{ lays: [3, 3, 3, 3, 3] }, { lays: [1, 2, 1, 2, 1, 2] }, { lays: [2, 1, 3, 2, 1] }], need: 6, baskets: 0,
    target: 2, commands: UNTIL, objectives: ['LOOP', 'DEC'], requires: ['while'],
    solution: 'while not eggs > 5:\n    lay',
  },
  {
    ...base, id: 'lc-03', stop: 3, kind: 'level', title: 'Ten eggs',
    goal: 'The big basket holds 10 eggs. Fill it every day.',
    intro: 'Change the check so Lucky keeps laying until there are at least 10 eggs.',
    hint: 'At least 10 means more than 9: repeat until eggs > 9.',
    days: [{ lays: [3, 3, 2, 3, 3] }, { lays: [1, 1, 2, 1, 3, 2, 2] }, { lays: [2, 3, 3, 2, 3] }], need: 10, baskets: 0,
    target: 2, commands: UNTIL, objectives: ['LOOP', 'DEC'], requires: ['while'],
    solution: 'while not eggs > 9:\n    lay',
  },
  {
    ...base, id: 'lc-04', stop: 4, kind: 'level', title: 'Stopped too soon',
    goal: 'The basket needs at least 8 eggs. The loop stops too soon: fix it.',
    intro: 'Press Run and count the eggs when Lucky stops. Then fix the number in the check.',
    hint: 'At least 8 means more than 7. Change the number in repeat until eggs > 3.',
    days: [{ lays: [2, 3, 1, 3, 2] }, { lays: [3, 3, 3, 3] }, { lays: [1, 2, 2, 1, 3, 2] }], need: 8, baskets: 0,
    target: 2, commands: UNTIL, objectives: ['DBG', 'LOOP'], requires: ['while'],
    starter: 'while not eggs > 3:\n    lay\n',
    solution: 'while not eggs > 7:\n    lay',
  },
  {
    ...base, id: 'lc-05', stop: 5, kind: 'level', title: 'Already full?',
    goal: 'Fill the basket to at least 9. Some days it already has eggs in it!',
    intro: 'Repeat until checks before every lay, even the first. If the basket is already full, Lucky doesn’t lay at all.',
    hint: 'Repeat until eggs > 8: lay eggs. On the last day it is already full.',
    days: [{ lays: [3, 2, 3, 2, 3] }, { start: 5, lays: [2, 3, 2] }, { start: 9, lays: [1, 2] }], need: 9, baskets: 0,
    target: 2, commands: UNTIL, objectives: ['LOOP', 'DEC'], requires: ['while'],
    solution: 'while not eggs > 8:\n    lay',
  },
  {
    ...base, id: 'lc-06', stop: 6, kind: 'level', title: 'Carry it away',
    goal: 'Fill the basket to at least 6, then carry it to the cart.',
    intro: '`carry the basket` takes the full basket to the cart and brings back an empty one. Only carry a full basket!',
    hint: 'Repeat until eggs > 5: lay eggs. Then, under the loop, carry the basket.',
    days: [{ lays: [2, 3, 1, 2] }, { lays: [3, 3, 3] }, { lays: [1, 1, 1, 2, 3, 2] }], need: 6, baskets: 1,
    target: 3, commands: CARRY, objectives: ['LOOP', 'SEQ'], requires: ['while', 'carry'],
    solution: 'while not eggs > 5:\n    lay\ncarry',
  },
  {
    ...base, id: 'lc-07', stop: 7, kind: 'level', title: 'Two baskets',
    goal: 'Fill and carry two baskets of at least 5 eggs.',
    intro: 'A repeat until can go inside a repeat block. Fill, carry, and do it again.',
    hint: 'Repeat 2 times: [repeat until eggs > 4: lay eggs], then carry the basket.',
    days: [{ lays: [3, 2, 2, 3, 2] }, { lays: [1, 3, 2, 2, 2, 2, 2] }, { lays: [2, 2, 1, 3, 3, 2] }], need: 5, baskets: 2,
    target: 4, commands: CARRY, objectives: ['LOOP', 'ALG'], requires: ['while', 'carry'],
    solution: 'for i in range(2):\n    while not eggs > 4:\n        lay\n    carry',
  },
  {
    ...base, id: 'lc-08', stop: 8, kind: 'skill', title: 'Challenge: Market day',
    goal: 'Take three baskets of at least 7 eggs to market.',
    intro: 'Use everything: a repeat, a repeat until and a carry.',
    hint: 'Repeat 3 times: fill the basket until eggs > 6, then carry it.',
    days: [{ lays: [3, 3, 1, 2, 2, 3, 3, 2, 3, 2] }, { lays: [1, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2] }, { lays: [2, 2, 2, 1, 3, 1, 3, 3, 3, 1, 2] }], need: 7, baskets: 3,
    target: 4, commands: CARRY, objectives: ['LOOP', 'ALG'], requires: ['while', 'carry'],
    solution: 'for i in range(3):\n    while not eggs > 6:\n        lay\n    carry',
  },
];
