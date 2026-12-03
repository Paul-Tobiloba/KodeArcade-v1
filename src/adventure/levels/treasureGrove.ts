// World 5 for Code Creators (Grades 5–6): Treasure Grove, Nova the Squirrel's treasure hunt.
// Teaches lists and strings: numbering from 0 → len() → your own list and for…in → holes[i]
// → fix an off-by-one map → counting with a variable → building a list with append → first
// letters of words → len(word) → `in` → then a skill challenge and a Build Project.
// Most levels run on more than one grove, so code must work in general, not by copying answers.
// Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, GroveLevel } from '../types';

const base = { world: 'treasure-grove', view: 'grove' as const };
const DIG: Command[] = ['dig'];
const LOOP: Command[] = [...DIG, 'for'];
const LIST: Command[] = [...LOOP, 'set'];
const IF: Command[] = [...LIST, 'if'];
const SAY: Command[] = [...IF, 'say'];
const ALL: Command[] = [...SAY, 'append', 'else'];
const where = (holes: string[], item: string) => holes.flatMap((h, i) => h === item ? [i] : []);
const count = (holes: string[], item: string) => holes.filter(h => h === item).length;

export const treasureGrove: GroveLevel[] = [
  {
    ...base, id: 'tg-01', stop: 1, kind: 'level', title: 'Count from zero',
    goal: 'Dig up the gem and the shell.',
    intro: 'The hollows are a list called `holes`. Lists count from 0, so the first hole is hole 0. `dig 3` digs hole 3.',
    hint: 'Find the gem and the shell, then read the numbers under them. The first one is 0, not 1.',
    rounds: [{ holes: ['shell', 'acorn', 'coin', 'gem', 'acorn'] }], goal_: () => ({ basket: ['gem', 'shell'] }),
    target: 2, commands: DIG, objectives: ['LIST', 'SEQ'], starter: 'dig 1\n', solution: 'dig 3\ndig 0',
  },
  {
    ...base, id: 'tg-02', stop: 2, kind: 'level', title: 'Every hole',
    goal: 'Dig up everything in every grove. The groves are different sizes.',
    intro: '`len(holes)` is how many holes there are. `for i in range(len(holes)):` visits 0, 1, 2… up to the last one.',
    hint: 'Loop i over range(len(holes)) and dig i.',
    rounds: [{ holes: ['acorn', 'coin', 'shell', 'acorn', 'gem', 'key', 'acorn'] }, { holes: ['coin', 'gem', 'acorn', 'shell'] }],
    goal_: r => ({ basket: r.holes }),
    target: 2, commands: LOOP, objectives: ['LIST', 'LOOP'], starter: 'for i in range(4):\n    dig i\n', solution: 'for i in range(len(holes)):\n    dig i',
  },
  {
    ...base, id: 'tg-03', stop: 3, kind: 'level', title: 'Treasure map',
    goal: 'The map says: dig holes 1, 2, 5, 6 and 7.',
    intro: 'Make your own list: `plan = [1, 2, 5]`. Then `for h in plan:` takes each number in turn.',
    hint: 'plan = [1, 2, 5, 6, 7], then loop h over plan and dig h.',
    rounds: [{ holes: ['acorn', 'coin', 'gem', 'shell', 'acorn', 'key', 'coin', 'gem'] }], goal_: () => ({ basket: ['coin', 'gem', 'key', 'coin', 'gem'] }), requires: ['set'],
    target: 3, commands: LIST, objectives: ['LIST', 'VAR', 'LOOP'], starter: 'plan = [1, 2]\n', solution: 'plan = [1, 2, 5, 6, 7]\nfor h in plan:\n    dig h',
  },
  {
    ...base, id: 'tg-04', stop: 4, kind: 'level', title: 'Only acorns',
    goal: 'Dig up every acorn, and nothing else, in every grove.',
    intro: '`holes[i]` is what is in hole i. Check it before you dig: `if holes[i] == "acorn":`.',
    hint: 'Loop i over every hole. Dig only when holes[i] is "acorn".',
    rounds: [{ holes: ['acorn', 'coin', 'acorn', 'shell', 'acorn', 'gem', 'acorn', 'acorn', 'key'] }, { holes: ['gem', 'acorn', 'shell', 'acorn'] }],
    goal_: r => ({ basket: r.holes.filter(h => h === 'acorn') }),
    target: 3, commands: IF, objectives: ['LIST', 'DEC'], starter: '', solution: 'for i in range(len(holes)):\n    if holes[i] == "acorn":\n        dig i',
  },
  {
    ...base, id: 'tg-05', stop: 5, kind: 'level', title: 'Fix the map',
    goal: 'Fix the map so Nova digs up the three gems.',
    intro: 'This map has a bug. Whoever wrote it forgot that lists count from 0.',
    hint: 'Look at the numbers under the gems. Every number in the plan is one too big.',
    rounds: [{ holes: ['gem', 'shell', 'gem', 'shell', 'gem', 'shell'] }], goal_: () => ({ basket: ['gem', 'gem', 'gem'] }), requires: ['set'],
    target: 3, commands: IF, objectives: ['DBG', 'LIST'], starter: 'plan = [1, 3, 5]\nfor h in plan:\n    dig h\n', solution: 'plan = [0, 2, 4]\nfor h in plan:\n    dig h',
  },
  {
    ...base, id: 'tg-06', stop: 6, kind: 'level', title: 'How many acorns?',
    goal: 'The owl asks how many acorns are in the grove. Count them and say the answer.',
    question: 'How many acorns are in the holes?',
    intro: 'A variable holds a value that changes. Start with `count = 0` and add 1 for each acorn. `for item in holes:` gives you each item.',
    hint: 'count = 0. For each item in holes, if it is "acorn", count = count + 1. Then say count.',
    rounds: [{ holes: ['acorn', 'gem', 'acorn', 'coin', 'acorn', 'shell', 'acorn'] }, { holes: ['coin', 'acorn', 'acorn'] }, { holes: ['gem', 'shell'] }],
    goal_: r => ({ say: count(r.holes, 'acorn') }),
    target: 5, commands: SAY, objectives: ['VAR', 'LIST', 'LOOP'], starter: 'count = 0\n', solution: 'count = 0\nfor item in holes:\n    if item == "acorn":\n        count = count + 1\nsay count',
  },
  {
    ...base, id: 'tg-07', stop: 7, kind: 'level', title: 'Where are the gems?',
    goal: 'The owl wants a list of the hole numbers that hold gems.',
    question: 'Which holes have gems? Tell me as a list.',
    intro: 'Start an empty list with `gems = []`. `gems.append(i)` adds i to the end of it.',
    hint: 'gems = []. Loop i over every hole; when holes[i] is "gem", append i. Then say gems.',
    rounds: [{ holes: ['coin', 'gem', 'acorn', 'gem', 'shell', 'gem'] }, { holes: ['gem', 'acorn', 'acorn', 'gem'] }],
    goal_: r => ({ say: where(r.holes, 'gem') }), requires: ['append'],
    target: 5, commands: ALL, objectives: ['LIST', 'VAR', 'DEC'], starter: 'gems = []\n', solution: 'gems = []\nfor i in range(len(holes)):\n    if holes[i] == "gem":\n        gems.append(i)\nsay gems',
  },
  {
    ...base, id: 'tg-08', stop: 8, kind: 'level', title: 'Secret word',
    goal: 'The chest opens with a secret word: the first letter of every treasure, in order.',
    question: 'What is the secret word?',
    intro: 'Words are lists of letters too: `item[0]` is the first letter. Join words with `+`: `"o" + "w"` is `"ow"`.',
    hint: 'word = "". For each item in holes, word = word + item[0]. Then say word.',
    rounds: [{ holes: ['owl', 'pinecone', 'egg', 'nut'] }, { holes: ['gem', 'owl'] }, { holes: ['key', 'egg', 'yarn'] }],
    goal_: r => ({ say: r.holes.map(h => h[0]).join('') }),
    target: 4, commands: ALL, objectives: ['STR', 'VAR', 'LOOP'], starter: 'word = ""\n', solution: 'word = ""\nfor item in holes:\n    word = word + item[0]\nsay word',
  },
  {
    ...base, id: 'tg-09', stop: 9, kind: 'level', title: 'Long names',
    goal: 'Dig up every treasure whose name has more than 5 letters.',
    intro: '`len(word)` is how many letters a word has. `len("acorn")` is 5.',
    hint: 'Loop i over every hole; dig when len(holes[i]) > 5.',
    rounds: [{ holes: ['acorn', 'pinecone', 'gem', 'mushroom', 'shell', 'feather'] }, { holes: ['strawberry', 'coin', 'key', 'blueberry'] }],
    goal_: r => ({ basket: r.holes.filter(h => h.length > 5) }),
    target: 3, commands: ALL, objectives: ['STR', 'DEC', 'LIST'], starter: '', solution: 'for i in range(len(holes)):\n    if len(holes[i]) > 5:\n        dig i',
  },
  {
    ...base, id: 'tg-10', stop: 10, kind: 'level', title: 'The wish list',
    goal: 'Dig up every treasure that is on the wish list.',
    intro: '`wanted` is a list too. `holes[i] in wanted` is True when that treasure is on the list.',
    hint: 'Loop i over every hole; dig when holes[i] in wanted.',
    rounds: [{ holes: ['gem', 'acorn', 'key', 'shell', 'gem', 'coin', 'key'], wanted: ['gem', 'key'] }, { holes: ['acorn', 'feather', 'coin', 'acorn'], wanted: ['feather', 'acorn'] }],
    goal_: r => ({ basket: r.holes.filter(h => r.wanted!.includes(h)) }),
    target: 3, commands: ALL, objectives: ['LIST', 'DEC'], starter: '', solution: 'for i in range(len(holes)):\n    if holes[i] in wanted:\n        dig i',
  },
  {
    ...base, id: 'tg-11', stop: 11, kind: 'skill', title: 'Skill challenge: Berry count',
    goal: 'Dig up every kind of berry, then tell the owl how many acorns are left.',
    question: 'How many acorns did you leave in the holes?',
    intro: 'Use everything you know about lists and words. A hint is fine, but this one shows what you can do on your own.',
    hint: '"berry" in holes[i] finds strawberry and blueberry. Count acorns in the same loop.',
    rounds: [{ holes: ['strawberry', 'acorn', 'blueberry', 'acorn', 'gem', 'raspberry', 'acorn'] }, { holes: ['acorn', 'blueberry', 'coin'] }],
    goal_: r => ({ basket: r.holes.filter(h => h.includes('berry')), say: count(r.holes, 'acorn') }),
    target: 7, commands: ALL, objectives: ['STR', 'LIST', 'VAR', 'DEC'], starter: '',
    solution: 'count = 0\nfor i in range(len(holes)):\n    if "berry" in holes[i]:\n        dig i\n    if holes[i] == "acorn":\n        count = count + 1\nsay count',
  },
  {
    ...base, id: 'tg-12', stop: 12, kind: 'project', title: 'Build Project: Treasure report',
    goal: 'The owl wants a list of every different kind of treasure, each one once, in the order you find them.',
    question: 'What kinds of treasure are in the grove?',
    intro: 'There is more than one way to do this. `not in` is True when something is not in a list yet.',
    hint: 'kinds = []. For each item, append it only if it is not in kinds yet.',
    rounds: [{ holes: ['acorn', 'gem', 'acorn', 'coin', 'gem', 'shell', 'acorn'] }, { holes: ['key', 'key', 'feather'] }],
    goal_: r => ({ say: r.holes.filter((h, i) => r.holes.indexOf(h) === i) }), requires: ['append'],
    target: 5, commands: ALL, objectives: ['PLN', 'CRT', 'LIST'], starter: '', solution: 'kinds = []\nfor item in holes:\n    if item not in kinds:\n        kinds.append(item)\nsay kinds',
  },
];
