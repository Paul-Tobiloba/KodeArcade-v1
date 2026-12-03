// Code Explorers (Grades 3–4), World 3: Byte's Fix-it Shop. Robots line up at Byte's
// workbench, and the blocks decide which parts each robot gets: if → two ifs → else →
// else if → fix a mix-up → two parts each → a repeat inside an if → a challenge.
// The friendly blocks read "if robot is red", "add oil" and "fix it!".
// Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, RobotColor, ShopLevel, Tool } from '../types';

const r = (spec: string) => spec.trim().split(/\s+/) as RobotColor[];
const base = { world: 'fixit-shop', view: 'shop' as const, starter: '' };
const IF: Command[] = ['if', 'add', 'serve'];
const ELSE: Command[] = [...IF, 'else'];
const ELIF: Command[] = [...ELSE, 'elif'];
const LOOP: Command[] = [...ELIF, 'for'];
const times = (n: number, t: Tool): Tool[] => Array<Tool>(n).fill(t);

export const fixitShop: ShopLevel[] = [
  {
    ...base, id: 'fs-01', stop: 1, kind: 'level', title: 'First fix',
    goal: 'Red robots need oil. Every robot gets fixed.',
    intro: 'Your blocks run once for each robot. The `if` block only runs the blocks inside it when the robot is that colour.',
    hint: 'Put add oil inside the if block. Put fix it! under the if block, not inside, so every robot gets fixed.',
    robots: r('red blue red'), order: c => c === 'red' ? ['oil'] : [],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'others', gets: [] }],
    target: 3, commands: IF, objectives: ['DEC', 'SEQ'], solution: 'if robot == "red":\n    add oil\nserve',
  },
  {
    ...base, id: 'fs-02', stop: 2, kind: 'level', title: 'Two checks',
    goal: 'Red robots need oil. Blue robots need a battery.',
    intro: 'You can use more than one if block. Each one checks the robot on its own.',
    hint: 'One if block for red, one if block for blue, then fix it!',
    robots: r('blue red green blue'), order: c => c === 'red' ? ['oil'] : c === 'blue' ? ['battery'] : [],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'blue', gets: ['battery'] }, { who: 'others', gets: [] }],
    target: 5, commands: IF, objectives: ['DEC'], solution: 'if robot == "red":\n    add oil\nif robot == "blue":\n    add battery\nserve',
  },
  {
    ...base, id: 'fs-03', stop: 3, kind: 'level', title: 'If or else',
    goal: 'Red robots need oil. Every other robot needs a gear.',
    intro: 'The `else` block runs when the if is not true. Snap it right under the if block.',
    hint: 'If robot is red: add oil. Else: add gear. Then fix it!',
    robots: r('yellow red blue red'), order: c => c === 'red' ? ['oil'] : ['gear'],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'others', gets: ['gear'] }],
    target: 5, commands: ELSE, objectives: ['DEC'], solution: 'if robot == "red":\n    add oil\nelse:\n    add gear\nserve',
  },
  {
    ...base, id: 'fs-04', stop: 4, kind: 'level', title: 'Three choices',
    goal: 'Red robots need oil, blue robots need a battery, and every other robot needs a gear.',
    intro: 'The `else if` block checks again when the if was not true. Byte stops at the first check that is true.',
    hint: 'If red, else if blue, else. Then fix it!',
    robots: r('blue green red yellow blue'), order: c => c === 'red' ? ['oil'] : c === 'blue' ? ['battery'] : ['gear'],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'blue', gets: ['battery'] }, { who: 'others', gets: ['gear'] }],
    target: 7, commands: ELIF, objectives: ['DEC'], solution: 'if robot == "red":\n    add oil\nelif robot == "blue":\n    add battery\nelse:\n    add gear\nserve',
  },
  {
    ...base, id: 'fs-05', stop: 5, kind: 'level', title: 'Fix the mix-up',
    goal: 'These blocks have a bug. Fix them so every robot gets the right part.',
    intro: 'Run the blocks and watch which robot gets the wrong part. Then compare the blocks with the repair list.',
    hint: 'Look at the colour in each check. Does it match the repair list?',
    robots: r('red blue yellow blue'), order: c => c === 'red' ? ['oil'] : c === 'blue' ? ['battery'] : ['spring'],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'blue', gets: ['battery'] }, { who: 'others', gets: ['spring'] }],
    target: 7, commands: ELIF, objectives: ['DBG', 'DEC'],
    starter: 'if robot == "red":\n    add oil\nelif robot == "green":\n    add battery\nelse:\n    add spring\nserve\n',
    solution: 'if robot == "red":\n    add oil\nelif robot == "blue":\n    add battery\nelse:\n    add spring\nserve',
  },
  {
    ...base, id: 'fs-06', stop: 6, kind: 'level', title: 'Two parts each',
    goal: 'Some robots need two parts. Follow the repair list.',
    intro: 'An if block can hold more than one block. Stack them inside.',
    hint: 'Put two add blocks inside the red check, and two inside the blue check.',
    robots: r('red yellow blue red'), order: c => c === 'red' ? ['oil', 'bolt'] : c === 'blue' ? ['battery', 'spring'] : ['gear'],
    menu: [{ who: 'red', gets: ['oil', 'bolt'] }, { who: 'blue', gets: ['battery', 'spring'] }, { who: 'others', gets: ['gear'] }],
    target: 9, commands: ELIF, objectives: ['DEC', 'SEQ'],
    solution: 'if robot == "red":\n    add oil\n    add bolt\nelif robot == "blue":\n    add battery\n    add spring\nelse:\n    add gear\nserve',
  },
  {
    ...base, id: 'fs-07', stop: 7, kind: 'level', title: 'Bolt bucket',
    goal: 'Yellow robots need 3 bolts. Every other robot needs oil.',
    intro: 'A repeat block can go inside an if block.',
    hint: 'Inside the yellow check, put add bolt inside a repeat 3 times block.',
    robots: r('yellow red yellow blue'), order: c => c === 'yellow' ? times(3, 'bolt') : ['oil'],
    menu: [{ who: 'yellow', gets: ['bolt'], note: '× 3' }, { who: 'others', gets: ['oil'] }],
    target: 6, commands: LOOP, objectives: ['DEC', 'LOOP'],
    solution: 'if robot == "yellow":\n    for i in range(3):\n        add bolt\nelse:\n    add oil\nserve',
  },
  {
    ...base, id: 'fs-08', stop: 8, kind: 'skill', title: 'Challenge: Rush hour',
    goal: 'A long line of robots! Follow every rule on the repair list.',
    intro: 'Use everything: if, else if, else and repeat.',
    hint: 'If red: oil. Else if blue: repeat 3 times add battery. Else: gear.',
    robots: r('blue red green blue yellow red'), order: c => c === 'red' ? ['oil'] : c === 'blue' ? times(3, 'battery') : ['gear'],
    menu: [{ who: 'red', gets: ['oil'] }, { who: 'blue', gets: ['battery'], note: '× 3' }, { who: 'others', gets: ['gear'] }],
    target: 8, commands: LOOP, objectives: ['DEC', 'LOOP', 'ALG'],
    solution: 'if robot == "red":\n    add oil\nelif robot == "blue":\n    for i in range(3):\n        add battery\nelse:\n    add gear\nserve',
  },
];
