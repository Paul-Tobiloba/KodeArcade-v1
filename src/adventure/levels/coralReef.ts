// Code Explorers (Grades 3–4), World 5: Coral Reef with Finn the Fish, in blocks.
// Teaches variables: a named box that holds a number. Fill it and use it → use it in a repeat →
// change one number to fix every fish → change it as you go → grow, shrink and skip-count →
// a challenge. The friendly blocks read "set pellets to 2", "change pellets by 1" and
// "feed pellets". Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, ReefLevel } from '../types';

const base = { world: 'coral-reef', view: 'reef' as const, starter: '', variables: ['pellets'], requires: ['set'] as Command[] };
const FEED: Command[] = ['set', 'feed'];
const LOOP: Command[] = [...FEED, 'for'];

export const coralReef: ReefLevel[] = [
  {
    ...base, id: 'cr-01', stop: 1, kind: 'level', title: 'Fill the box',
    goal: 'Give each of the three fish 2 pellets.',
    intro: '`pellets` is a variable: a box with a name that holds a number. `set pellets to 2` puts 2 in the box. Then `feed pellets` gives a fish that many.',
    hint: 'Set pellets to 2 first. Then feed pellets three times, once for each fish.',
    fish: [2, 2, 2], target: 4, commands: FEED, objectives: ['VAR', 'SEQ'],
    solution: 'pellets = 2\nfeed pellets\nfeed pellets\nfeed pellets',
  },
  {
    ...base, id: 'cr-02', stop: 2, kind: 'level', title: 'Use it again',
    goal: 'Four fish each want 3 pellets.',
    intro: 'A variable keeps its number until you change it, so you can use it again and again, even inside a `repeat` block.',
    hint: 'Set pellets to 3. Then put feed pellets inside repeat 4 times.',
    fish: [3, 3, 3, 3], target: 3, commands: LOOP, objectives: ['VAR', 'LOOP'],
    solution: 'pellets = 3\nfor i in range(4):\n    feed pellets',
  },
  {
    ...base, id: 'cr-03', stop: 3, kind: 'level', title: 'One small change',
    goal: 'These five fish each want 4 pellets. Fix the code.',
    intro: 'The code puts the wrong number in the box. Change that one number, and every fish gets the right amount!',
    hint: 'Look at the set pellets to block. How many does each fish want?',
    fish: [4, 4, 4, 4, 4], target: 3, commands: LOOP, objectives: ['DBG', 'VAR'],
    starter: 'pellets = 2\nfor i in range(5):\n    feed pellets\n',
    solution: 'pellets = 4\nfor i in range(5):\n    feed pellets',
  },
  {
    ...base, id: 'cr-04', stop: 4, kind: 'level', title: 'Bigger and bigger',
    goal: 'The fish want 1, then 2, then 3 pellets.',
    intro: '`change pellets by 1` adds 1 to the number in the box. Feed, change, feed, change…',
    hint: 'Set pellets to 1 and feed. Change pellets by 1 and feed. Do it once more.',
    fish: [1, 2, 3], target: 6, commands: LOOP, objectives: ['VAR', 'SEQ'],
    solution: 'pellets = 1\nfeed pellets\npellets += 1\nfeed pellets\npellets += 1\nfeed pellets',
  },
  {
    ...base, id: 'cr-05', stop: 5, kind: 'level', title: 'A growing line',
    goal: 'Five fish want 1, 2, 3, 4 and 5 pellets.',
    intro: 'Put the change block inside a repeat. Each time round, the box holds one more.',
    hint: 'Set pellets to 1. Repeat 5 times: feed pellets, then change pellets by 1.',
    fish: [1, 2, 3, 4, 5], target: 4, commands: LOOP, objectives: ['VAR', 'LOOP', 'PAT'],
    solution: 'pellets = 1\nfor i in range(5):\n    feed pellets\n    pellets += 1',
  },
  {
    ...base, id: 'cr-06', stop: 6, kind: 'level', title: 'Count down',
    goal: 'Now the fish want 5, 4, 3, 2 and 1 pellets.',
    intro: 'A change can go down too. `change pellets by -1` takes 1 away.',
    hint: 'Start with 5. Repeat 5 times: feed pellets, then change pellets by -1.',
    fish: [5, 4, 3, 2, 1], target: 4, commands: LOOP, objectives: ['VAR', 'LOOP', 'PAT'],
    solution: 'pellets = 5\nfor i in range(5):\n    feed pellets\n    pellets -= 1',
  },
  {
    ...base, id: 'cr-07', stop: 7, kind: 'level', title: 'Skip counting',
    goal: 'The fish want 2, 4, 6 and 8 pellets.',
    intro: 'The change can be any number. How much bigger is each fish’s number than the one before?',
    hint: 'Each fish wants 2 more. Set pellets to 2, then repeat: feed pellets, change pellets by 2.',
    fish: [2, 4, 6, 8], target: 4, commands: LOOP, objectives: ['VAR', 'LOOP', 'PAT'],
    solution: 'pellets = 2\nfor i in range(4):\n    feed pellets\n    pellets += 2',
  },
  {
    ...base, id: 'cr-08', stop: 8, kind: 'skill', title: 'Challenge: Feeding frenzy',
    goal: 'Two fish want 3, two want 4, and two want 5.',
    intro: 'Use everything: a variable, a change and a repeat. Look for the pattern in pairs.',
    hint: 'Each time round, feed two fish, then change pellets by 1.',
    fish: [3, 3, 4, 4, 5, 5], target: 5, commands: LOOP, objectives: ['VAR', 'LOOP', 'ALG'],
    solution: 'pellets = 3\nfor i in range(3):\n    feed pellets\n    feed pellets\n    pellets += 1',
  },
];
