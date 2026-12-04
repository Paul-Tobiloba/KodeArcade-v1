// Code Creators (Grades 5–6), World 7: Sobo's Meadow, typed Python.
// Maths operators: the farmer asks about the sheep, hay and apples; SOBO answers with say.
// Every round has new numbers (and night falls in between), so the answer must be worked out
// with the names: add → subtract → multiply → divide → remainder → save it in a variable →
// even or odd with % and if → a challenge. Every `solution` must win with 5 stars (tests check).
import type { Command, MeadowLevel } from '../types';

const base = { world: 'sobos-meadow', view: 'meadow' as const, starter: '' };
const SAY: Command[] = ['say'];
const SET: Command[] = ['say', 'set'];
const IF: Command[] = [...SET, 'if', 'else'];

export const sobosMeadow: MeadowLevel[] = [
  {
    ...base, id: 'sm-01', stop: 1, kind: 'level', title: 'Count the flock',
    question: 'How many sheep are there altogether?', facts: ['white', 'black'],
    goal: 'Say how many sheep there are: the white ones and the black ones together.',
    intro: '`white` and `black` hold how many sheep of each colour. `+` adds them. `say` tells the farmer the answer.',
    hint: 'say white + black',
    rounds: [{ white: 5, black: 2 }, { white: 7, black: 3 }, { white: 4, black: 4 }], answer: r => r.white + r.black,
    target: 1, commands: SAY, objectives: ['VAR', 'SEQ'], solution: 'say white + black',
  },
  {
    ...base, id: 'sm-02', stop: 2, kind: 'level', title: 'How many more?',
    question: 'How many more white sheep are there than black ones?', facts: ['white', 'black'],
    goal: 'Say how many more white sheep there are than black sheep.',
    intro: '`-` takes one number away from another.',
    hint: 'How many more: the bigger number take away the smaller one.',
    rounds: [{ white: 8, black: 3 }, { white: 6, black: 5 }, { white: 10, black: 2 }], answer: r => r.white - r.black,
    target: 1, commands: SAY, objectives: ['VAR', 'SEQ'], solution: 'say white - black',
  },
  {
    ...base, id: 'sm-03', stop: 3, kind: 'level', title: 'Legs everywhere',
    question: 'How many sheep legs are in the meadow?', facts: ['sheep'],
    goal: 'Every sheep has 4 legs. Say how many legs there are.',
    intro: '`*` multiplies. 3 * 4 is three lots of 4.',
    hint: 'Each sheep has 4 legs: sheep * 4.',
    rounds: [{ sheep: 3 }, { sheep: 9 }, { sheep: 12 }], answer: r => r.sheep * 4,
    target: 1, commands: SAY, objectives: ['VAR', 'SEQ'], solution: 'say sheep * 4',
  },
  {
    ...base, id: 'sm-04', stop: 4, kind: 'level', title: 'Share the hay',
    question: 'The hay is shared equally between the pens. How much goes in each pen?', facts: ['hay', 'pens'],
    goal: 'Share the hay equally between the pens. Say how much each pen gets.',
    intro: '`/` divides: it shares a number into equal parts.',
    hint: 'Share hay between pens: hay / pens.',
    rounds: [{ hay: 12, pens: 3 }, { hay: 20, pens: 4 }, { hay: 18, pens: 6 }], answer: r => r.hay / r.pens,
    target: 1, commands: SAY, objectives: ['VAR', 'SEQ'], solution: 'say hay / pens',
  },
  {
    ...base, id: 'sm-05', stop: 5, kind: 'level', title: 'Apples left over',
    question: 'Each sheep gets the same number of apples. How many apples are left over?', facts: ['apples', 'sheep'],
    goal: 'Give every sheep the same number of apples. Say how many are left over.',
    intro: '`%` gives the remainder: what is left after sharing equally. 7 % 3 is 1, because 3 + 3 = 6 and 1 is left.',
    hint: 'The left-over apples: apples % sheep.',
    rounds: [{ apples: 7, sheep: 3 }, { apples: 14, sheep: 4 }, { apples: 20, sheep: 5 }], answer: r => r.apples % r.sheep,
    target: 1, commands: SAY, objectives: ['VAR', 'ALG'], solution: 'say apples % sheep',
  },
  {
    ...base, id: 'sm-06', stop: 6, kind: 'level', title: 'Save it first',
    question: 'How many legs do all the sheep have, white and black together?', facts: ['white', 'black'],
    goal: 'Work out how many sheep there are, save it in a variable, then say how many legs they have.',
    intro: 'A variable saves a result to use later: `total = white + black`. Then use total.',
    hint: 'total = white + black. Then say total * 4.',
    rounds: [{ white: 3, black: 2 }, { white: 6, black: 1 }, { white: 4, black: 5 }], answer: r => (r.white + r.black) * 4,
    target: 2, commands: SET, objectives: ['VAR', 'ALG'], requires: ['set'], solution: 'total = white + black\nsay total * 4',
  },
  {
    ...base, id: 'sm-07', stop: 7, kind: 'level', title: 'Even or odd',
    question: 'Can the sheep walk in pairs? Say "even" or "odd".', facts: ['sheep'],
    goal: 'If the sheep can walk in pairs with none left, say "even". Otherwise say "odd".',
    intro: 'A number is even when `% 2` leaves nothing: sheep % 2 == 0.',
    hint: 'if sheep % 2 == 0: say "even". else: say "odd".',
    rounds: [{ sheep: 6 }, { sheep: 7 }, { sheep: 10 }, { sheep: 3 }], answer: r => r.sheep % 2 === 0 ? 'even' : 'odd',
    target: 4, commands: IF, objectives: ['DEC', 'ALG'], requires: ['if'], solution: 'if sheep % 2 == 0:\n    say "even"\nelse:\n    say "odd"',
  },
  {
    ...base, id: 'sm-08', stop: 8, kind: 'skill', title: 'Challenge: Shearing day',
    question: 'Each sheep gives 3 bags of wool. A cart holds 5 bags. How many bags are left after the full carts go?', facts: ['sheep'],
    goal: 'Work out the bags of wool (3 for each sheep). Carts take 5 bags each. Say how many bags are left over.',
    intro: 'Save the bags in a variable, then use % to find what is left after the full carts.',
    hint: 'bags = sheep * 3. Then say bags % 5.',
    rounds: [{ sheep: 4 }, { sheep: 7 }, { sheep: 10 }], answer: r => (r.sheep * 3) % 5,
    target: 2, commands: IF, objectives: ['VAR', 'ALG'], requires: ['set'], solution: 'bags = sheep * 3\nsay bags % 5',
  },
];
