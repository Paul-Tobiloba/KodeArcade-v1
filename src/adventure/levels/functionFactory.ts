// World 4 for Code Creators (Grades 5–6): Function Factory, Fix the Fox's toy workshop.
// Teaches functions: def → two functions → a parameter → fix a function → two parameters →
// functions that call functions → return → return with if → functions in loops → mixed
// batches. Then a skill challenge and a Build Project. Every level's `solution` is run by
// the tests and must win with 5 stars; writing it out without functions earns fewer.
import type { Command, FactoryLevel, Paint, Part, ToyOrder } from '../types';

const car = (color: Paint, wheels = 2): ToyOrder => ({ name: wheels > 2 ? 'truck' : 'car', parts: ['body', ...Array<Part>(wheels).fill('wheel')], color });
const plane = (color: Paint): ToyOrder => ({ name: 'plane', parts: ['body', 'wing', 'wing'], color });
const robot = (color: Paint): ToyOrder => ({ name: 'robot', parts: ['body', 'gear', 'light', 'wheel', 'wheel'], color });
const base = { world: 'function-factory', view: 'factory' as const };
const DEF: Command[] = ['def', 'place', 'paint', 'pack'];
const LOOP: Command[] = [...DEF, 'for'];
const RET: Command[] = [...LOOP, 'return'];
const ALL: Command[] = [...RET, 'if', 'else'];

export const functionFactory: FactoryLevel[] = [
  {
    ...base, id: 'ff-01', stop: 1, kind: 'level', title: 'Your first machine',
    goal: 'Build three red cars.',
    intro: '`def car():` makes a new command called car. Indent the steps it does, then run it with `car()`.',
    hint: 'Put the five car steps inside def car():, then write car() three times.',
    orders: [car('red'), car('red'), car('red')], requires: ['def'],
    target: 9, commands: DEF, objectives: ['FUN', 'SEQ'], starter: 'def car():\n    place body\n',
    solution: 'def car():\n    place body\n    place wheel\n    place wheel\n    paint red\n    pack\ncar()\ncar()\ncar()',
  },
  {
    ...base, id: 'ff-02', stop: 2, kind: 'level', title: 'Two machines',
    goal: 'Build the cars and planes on the order board, in order.',
    intro: 'You can make as many functions as you like. Give each one a clear name.',
    hint: 'One def for car, one def for plane. Then call them in the order on the board.',
    orders: [car('red'), plane('blue'), car('red'), plane('blue')], requires: ['def'],
    target: 16, commands: DEF, objectives: ['FUN', 'DEC'], starter: '',
    solution: 'def car():\n    place body\n    place wheel\n    place wheel\n    paint red\n    pack\ndef plane():\n    place body\n    place wing\n    place wing\n    paint blue\n    pack\ncar()\nplane()\ncar()\nplane()',
  },
  {
    ...base, id: 'ff-03', stop: 3, kind: 'level', title: 'Pick a colour',
    goal: 'Build a red car, a blue car and a yellow car.',
    intro: 'A parameter is a value you hand to a function. In `def car(color):`, `color` holds whatever you pass, like `car(blue)`.',
    hint: 'Write paint color inside the function, then call car(red), car(blue) and car(yellow).',
    orders: [car('red'), car('blue'), car('yellow')], requires: ['def'],
    target: 9, commands: DEF, objectives: ['FUN', 'VAR'], starter: 'def car(color):\n    place body\n    place wheel\n    place wheel\n    paint red\n    pack\n',
    solution: 'def car(color):\n    place body\n    place wheel\n    place wheel\n    paint color\n    pack\ncar(red)\ncar(blue)\ncar(yellow)',
  },
  {
    ...base, id: 'ff-04', stop: 4, kind: 'level', title: 'Fix the machine',
    goal: 'Fix the function so each plane gets the right colour.',
    intro: 'This function has a bug. Run it and compare the toys with the order board.',
    hint: 'Look at the paint line. Is it using the parameter?',
    orders: [plane('green'), plane('red'), plane('blue')], requires: ['def'],
    target: 9, commands: DEF, objectives: ['DBG', 'FUN'], starter: 'def plane(color):\n    place body\n    place wing\n    place wing\n    paint green\n    pack\nplane(green)\nplane(red)\nplane(blue)\n',
    solution: 'def plane(color):\n    place body\n    place wing\n    place wing\n    paint color\n    pack\nplane(green)\nplane(red)\nplane(blue)',
  },
  {
    ...base, id: 'ff-05', stop: 5, kind: 'level', title: 'Wheels to order',
    goal: 'Some orders are cars (2 wheels), some are trucks (4 wheels). Build them all.',
    intro: 'Functions can take more than one value: `def car(color, wheels):`. Separate them with a comma.',
    hint: 'Inside the function, loop wheels times to place the wheels.',
    orders: [car('red', 2), car('blue', 4), car('green', 2), car('yellow', 4)], requires: ['def'],
    target: 10, commands: LOOP, objectives: ['FUN', 'LOOP', 'VAR'], starter: 'def car(color, wheels):\n    place body\n',
    solution: 'def car(color, wheels):\n    place body\n    for i in range(wheels):\n        place wheel\n    paint color\n    pack\ncar(red, 2)\ncar(blue, 4)\ncar(green, 2)\ncar(yellow, 4)',
  },
  {
    ...base, id: 'ff-06', stop: 6, kind: 'level', title: 'Robot parts',
    goal: 'Build the robots and the truck. Robots and trucks both need wheels.',
    intro: 'A function can call another function. Make a `wheels(n)` helper and use it in both machines.',
    hint: 'def wheels(n) places n wheels. robot() and truck() both call it.',
    orders: [robot('red'), car('blue', 4), robot('green')], requires: ['def'],
    target: 18, commands: LOOP, objectives: ['FUN', 'DEC', 'PAT'], starter: 'def wheels(n):\n    for i in range(n):\n        place wheel\n',
    solution: 'def wheels(n):\n    for i in range(n):\n        place wheel\ndef robot(color):\n    place body\n    place gear\n    place light\n    wheels(2)\n    paint color\n    pack\ndef truck(color):\n    place body\n    wheels(4)\n    paint color\n    pack\nrobot(red)\ntruck(blue)\nrobot(green)',
  },
  {
    ...base, id: 'ff-07', stop: 7, kind: 'level', title: 'Return a number',
    goal: 'Trucks need 2 wheels for every axle. Build the trucks on the board.',
    intro: '`return` sends a value back. `def wheels_for(axles):` with `return axles * 2` lets you write `range(wheels_for(3))`.',
    hint: 'wheels_for returns axles * 2. The truck function loops that many times.',
    orders: [car('red', 4), car('blue', 6), car('green', 4)], requires: ['def', 'return'],
    target: 11, commands: RET, objectives: ['FUN', 'VAR', 'ALG'], starter: 'def wheels_for(axles):\n    return axles\n',
    solution: 'def wheels_for(axles):\n    return axles * 2\ndef truck(color, axles):\n    place body\n    for i in range(wheels_for(axles)):\n        place wheel\n    paint color\n    pack\ntruck(red, 2)\ntruck(blue, 3)\ntruck(green, 2)',
  },
  {
    ...base, id: 'ff-08', stop: 8, kind: 'level', title: 'Colour chooser',
    goal: 'Big cars are red and small cars are blue. Build the cars on the board.',
    intro: 'A function can decide what to return. Use if inside it, and return a different colour for each case.',
    hint: 'def color_for(size): if size == big, return red. Otherwise return blue.',
    orders: [car('red'), car('blue'), car('blue'), car('red')], requires: ['def', 'return'], words: ['big', 'small'],
    target: 14, commands: ALL, objectives: ['FUN', 'DEC'], starter: '',
    solution: 'def color_for(size):\n    if size == big:\n        return red\n    return blue\ndef car(size):\n    place body\n    place wheel\n    place wheel\n    paint color_for(size)\n    pack\ncar(big)\ncar(small)\ncar(small)\ncar(big)',
  },
  {
    ...base, id: 'ff-09', stop: 9, kind: 'level', title: 'Assembly line',
    goal: 'A big order: six blue robots.',
    intro: 'Call a function inside a loop to run it many times.',
    hint: 'def robot(color), then a loop that calls robot(blue) six times.',
    orders: Array.from({ length: 6 }, () => robot('blue')), requires: ['def'],
    target: 10, commands: ALL, objectives: ['FUN', 'LOOP'], starter: '',
    solution: 'def robot(color):\n    place body\n    place gear\n    place light\n    place wheel\n    place wheel\n    paint color\n    pack\nfor i in range(6):\n    robot(blue)',
  },
  {
    ...base, id: 'ff-10', stop: 10, kind: 'level', title: 'Mixed batch',
    goal: 'Cars and planes in four colours. Build them in order.',
    intro: 'Good functions make long orders short. Plan which functions you need first.',
    hint: 'car(color) and plane(color), then call them in the order on the board.',
    orders: [car('red'), plane('blue'), car('yellow'), plane('green'), car('blue'), plane('red')], requires: ['def'],
    target: 18, commands: ALL, objectives: ['FUN', 'PLN'], starter: '',
    solution: 'def car(color):\n    place body\n    place wheel\n    place wheel\n    paint color\n    pack\ndef plane(color):\n    place body\n    place wing\n    place wing\n    paint color\n    pack\ncar(red)\nplane(blue)\ncar(yellow)\nplane(green)\ncar(blue)\nplane(red)',
  },
  {
    ...base, id: 'ff-11', stop: 11, kind: 'skill', title: 'Skill challenge: Rush order',
    goal: 'Robots, trucks and planes, all in a hurry. Build every order.',
    intro: 'Use everything you know about functions. A hint is fine, but this one shows what you can do on your own.',
    hint: 'A wheels(n) helper saves lines in both robot and truck.',
    orders: [robot('yellow'), car('red', 4), plane('green'), robot('blue'), car('green', 4)], requires: ['def'],
    target: 26, commands: ALL, objectives: ['FUN', 'PAT', 'DBG'], starter: '',
    solution: 'def wheels(n):\n    for i in range(n):\n        place wheel\ndef robot(color):\n    place body\n    place gear\n    place light\n    wheels(2)\n    paint color\n    pack\ndef truck(color):\n    place body\n    wheels(4)\n    paint color\n    pack\ndef plane(color):\n    place body\n    place wing\n    place wing\n    paint color\n    pack\nrobot(yellow)\ntruck(red)\nplane(green)\nrobot(blue)\ntruck(green)',
  },
  {
    ...base, id: 'ff-12', stop: 12, kind: 'project', title: 'Build Project: Toy parade',
    goal: 'A parade of toys in every colour. Design your own functions to build them all.',
    intro: 'There is more than one way to do this. Can one function build a whole group of toys?',
    hint: 'Each colour gets a car and a plane. A parade(color) function could build both.',
    orders: (['red', 'blue', 'yellow', 'green'] as Paint[]).flatMap(c => [car(c), plane(c)]), requires: ['def'],
    target: 19, commands: ALL, objectives: ['PLN', 'CRT', 'FUN'], starter: '',
    solution: 'def car(color):\n    place body\n    place wheel\n    place wheel\n    paint color\n    pack\ndef plane(color):\n    place body\n    place wing\n    place wing\n    paint color\n    pack\ndef parade(color):\n    car(color)\n    plane(color)\nparade(red)\nparade(blue)\nparade(yellow)\nparade(green)',
  },
];
