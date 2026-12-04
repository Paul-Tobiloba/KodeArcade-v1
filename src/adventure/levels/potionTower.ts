// Code Explorers (Grades 3–4), World 6: Luna's Potion Tower, in blocks.
// Teaches comparing numbers: more than → less than → exactly → fix a backwards check → three
// choices → "5 or more" → check the special case first → a challenge. Each visitor holds a card
// with a number of stars; the friendly blocks read "if stars > 5", "else if stars < 3", "else"
// and "give gold potion". Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, TowerLevel, Visitor } from '../types';

const base = { world: 'potion-tower', view: 'tower' as const, starter: '', requires: ['if'] as Command[] };
const CHOOSE: Command[] = ['add', 'if', 'else'];
const MORE: Command[] = [...CHOOSE, 'elif'];
const q = (...list: [Visitor, number][]) => list.map(([animal, stars]) => ({ animal, stars }));

export const potionTower: TowerLevel[] = [
  {
    ...base, id: 'pt-01', stop: 1, kind: 'level', title: 'More than 5',
    goal: 'Give a gold potion when a card has more than 5 stars. Otherwise, silver.',
    intro: '`if stars > 5` checks the card. The > sign means "more than". If the card has more than 5 stars, the blocks inside run. If not, the `else` blocks run.',
    hint: 'If stars > 5, give gold. Else, give silver.',
    visitors: q(['owl', 7], ['bear', 3], ['deer', 9]), rule: s => s > 5 ? 'gold' : 'silver', board: [['more than 5', 'gold'], ['otherwise', 'silver']],
    target: 4, commands: CHOOSE, objectives: ['DEC', 'SEQ'],
    solution: 'if stars > 5:\n    add gold\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-02', stop: 2, kind: 'level', title: 'Less than 4',
    goal: 'Cards with less than 4 stars get silver. The rest get gold.',
    intro: 'The < sign means "less than". Tip: the small, pointy end of < points at the smaller number.',
    hint: 'If stars < 4, give silver. Else, give gold.',
    visitors: q(['monkey', 2], ['rabbit', 8], ['bear', 4], ['owl', 1]), rule: s => s < 4 ? 'silver' : 'gold', board: [['less than 4', 'silver'], ['otherwise', 'gold']],
    target: 4, commands: CHOOSE, objectives: ['DEC', 'SEQ'],
    solution: 'if stars < 4:\n    add silver\nelse:\n    add gold',
  },
  {
    ...base, id: 'pt-03', stop: 3, kind: 'level', title: 'Exactly 3',
    goal: 'A card with exactly 3 stars gets the ruby potion. Every other card gets silver.',
    intro: 'The = sign checks for exactly that number. 3 = 3 is true, but 4 = 3 is not.',
    hint: 'If stars = 3, give ruby. Else, give silver.',
    visitors: q(['deer', 3], ['elephant', 5], ['monkey', 3], ['rabbit', 1]), rule: s => s === 3 ? 'ruby' : 'silver', board: [['exactly 3', 'ruby'], ['otherwise', 'silver']],
    target: 4, commands: CHOOSE, objectives: ['DEC', 'SEQ'],
    solution: 'if stars == 3:\n    add ruby\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-04', stop: 4, kind: 'level', title: 'Backwards spell',
    goal: 'More than 6 stars gets gold, the rest get silver. The spell has a bug!',
    intro: 'Press Run and watch who gets which potion. Is the sign pointing the right way?',
    hint: 'The check says < but the board says more than. Change the sign to >.',
    visitors: q(['bear', 8], ['owl', 2], ['deer', 7], ['monkey', 5]), rule: s => s > 6 ? 'gold' : 'silver', board: [['more than 6', 'gold'], ['otherwise', 'silver']],
    target: 4, commands: CHOOSE, objectives: ['DBG', 'DEC'],
    starter: 'if stars < 6:\n    add gold\nelse:\n    add silver\n',
    solution: 'if stars > 6:\n    add gold\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-05', stop: 5, kind: 'level', title: 'Three potions',
    goal: 'More than 7 gets gold. Less than 3 gets ruby. Everyone else gets silver.',
    intro: '`else if` checks again when the first check was not true. Snap it right under the if block.',
    hint: 'If stars > 7, gold. Else if stars < 3, ruby. Else, silver.',
    visitors: q(['owl', 9], ['rabbit', 1], ['elephant', 5], ['deer', 8], ['bear', 2]), rule: s => s > 7 ? 'gold' : s < 3 ? 'ruby' : 'silver', board: [['more than 7', 'gold'], ['less than 3', 'ruby'], ['otherwise', 'silver']],
    target: 6, commands: MORE, objectives: ['DEC', 'SEQ'], requires: ['if', 'elif'],
    solution: 'if stars > 7:\n    add gold\nelif stars < 3:\n    add ruby\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-06', stop: 6, kind: 'level', title: '5 or more',
    goal: 'Cards with 5 stars or more get gold. The rest get silver.',
    intro: '5 is not more than 5! "5 or more" means 5, 6, 7… which is the same as more than 4.',
    hint: 'Which number do you check so that 5 counts? Try if stars > 4.',
    visitors: q(['monkey', 5], ['bear', 4], ['owl', 6], ['deer', 5]), rule: s => s >= 5 ? 'gold' : 'silver', board: [['5 or more', 'gold'], ['otherwise', 'silver']],
    target: 4, commands: MORE, objectives: ['DEC', 'SEQ'],
    solution: 'if stars > 4:\n    add gold\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-07', stop: 7, kind: 'level', title: 'Special card first',
    goal: 'Exactly 10 stars gets ruby. More than 5 gets gold. Everyone else gets silver.',
    intro: '10 is more than 5 too! Check the special card first, or it will get gold.',
    hint: 'If stars = 10, ruby. Else if stars > 5, gold. Else, silver.',
    visitors: q(['elephant', 10], ['rabbit', 6], ['owl', 3], ['bear', 10], ['deer', 7]), rule: s => s === 10 ? 'ruby' : s > 5 ? 'gold' : 'silver', board: [['exactly 10', 'ruby'], ['more than 5', 'gold'], ['otherwise', 'silver']],
    target: 6, commands: MORE, objectives: ['DEC', 'ALG'], requires: ['if', 'elif'],
    solution: 'if stars == 10:\n    add ruby\nelif stars > 5:\n    add gold\nelse:\n    add silver',
  },
  {
    ...base, id: 'pt-08', stop: 8, kind: 'skill', title: 'Challenge: Moonlight rush',
    goal: 'More than 8 gets ruby. More than 4 gets gold. Everyone else gets silver.',
    intro: 'Watch the cards with 8 and 4 stars carefully: they are right on the line.',
    hint: 'Check the biggest group first: if stars > 8, ruby. Else if stars > 4, gold. Else, silver.',
    visitors: q(['owl', 9], ['monkey', 5], ['rabbit', 2], ['bear', 8], ['deer', 4], ['elephant', 10]), rule: s => s > 8 ? 'ruby' : s > 4 ? 'gold' : 'silver', board: [['more than 8', 'ruby'], ['more than 4', 'gold'], ['otherwise', 'silver']],
    target: 6, commands: MORE, objectives: ['DEC', 'ALG'], requires: ['if', 'elif'],
    solution: 'if stars > 8:\n    add ruby\nelif stars > 4:\n    add gold\nelse:\n    add silver',
  },
];
