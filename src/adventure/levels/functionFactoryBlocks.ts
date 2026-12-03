// Code Explorers (Grades 3–4), World 4: Function Factory with Fix the Fox, in blocks.
// Teaches making your own block: one block used three times → with repeat → two blocks →
// fix a block → a longer block → taking turns → two batches → a challenge. The friendly
// blocks read "make a block called car" and "build car"; names come from a menu.
// Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, FactoryLevel, Paint, ToyOrder } from '../types';

const car = (color: Paint = 'red'): ToyOrder => ({ name: 'car', parts: ['body', 'wheel', 'wheel'], color });
const plane = (color: Paint = 'blue'): ToyOrder => ({ name: 'plane', parts: ['body', 'wing', 'wing'], color });
const robot = (color: Paint = 'green'): ToyOrder => ({ name: 'robot', parts: ['body', 'gear', 'light', 'wheel', 'wheel'], color });
const n = <T,>(k: number, make: () => T): T[] => Array.from({ length: k }, make);
const base = { world: 'function-factory-blocks', view: 'factory' as const, starter: '', requires: ['def'] as Command[] };
const MAKE: Command[] = ['def', 'place', 'paint', 'pack'];
const LOOP: Command[] = [...MAKE, 'for'];

const CAR = 'def car():\n    place body\n    place wheel\n    place wheel\n    paint red\n    pack';
const PLANE = 'def plane():\n    place body\n    place wing\n    place wing\n    paint blue\n    pack';
const ROBOT = 'def robot():\n    place body\n    place gear\n    place light\n    place wheel\n    place wheel\n    paint green\n    pack';

export const functionFactoryBlocks: FactoryLevel[] = [
  {
    ...base, id: 'fb-01', stop: 1, kind: 'level', title: 'Your first block',
    goal: 'Build three red cars.',
    intro: '`make a block called car` makes a new block. Put the steps for one car inside it. Then the `build car` block does all those steps.',
    hint: 'Put the five car steps inside make a block called car. Then use build car three times.',
    orders: n(3, car), machines: ['car'],
    target: 9, commands: MAKE, objectives: ['FUN', 'SEQ'], solution: `${CAR}\ncar()\ncar()\ncar()`,
  },
  {
    ...base, id: 'fb-02', stop: 2, kind: 'level', title: 'Again and again',
    goal: 'Build five red cars.',
    intro: 'Your own block can go inside a `repeat` block, just like any other block.',
    hint: 'Make the car block. Then put build car inside repeat 5 times.',
    orders: n(5, car), machines: ['car'],
    target: 8, commands: LOOP, objectives: ['FUN', 'LOOP'], solution: `${CAR}\nfor i in range(5):\n    car()`,
  },
  {
    ...base, id: 'fb-03', stop: 3, kind: 'level', title: 'Two blocks',
    goal: 'Build a car, a plane, a car and a plane, in that order.',
    intro: 'You can make more than one block. Pick its name from the menu.',
    hint: 'Make a car block and a plane block. Then build them in the order on the board.',
    orders: [car(), plane(), car(), plane()], machines: ['car', 'plane'],
    target: 16, commands: LOOP, objectives: ['FUN', 'SEQ'], solution: `${CAR}\n${PLANE}\ncar()\nplane()\ncar()\nplane()`,
  },
  {
    ...base, id: 'fb-04', stop: 4, kind: 'level', title: 'Fix the block',
    goal: 'The plane block has a bug. Fix it so all three planes are right.',
    intro: 'When a block has a bug, every toy it builds has the bug. Fix it once, and every toy is fixed!',
    hint: 'Count the wings. A plane needs two.',
    orders: n(3, plane), machines: ['plane'],
    target: 8, commands: LOOP, objectives: ['DBG', 'FUN'],
    starter: 'def plane():\n    place body\n    place wing\n    paint blue\n    pack\nfor i in range(3):\n    plane()\n',
    solution: `${PLANE}\nfor i in range(3):\n    plane()`,
  },
  {
    ...base, id: 'fb-05', stop: 5, kind: 'level', title: 'Robot block',
    goal: 'Build four green robots.',
    intro: 'A block can hold lots of steps. A robot has a body, a gear, a light and two wheels.',
    hint: 'Make a robot block with all seven steps. Then repeat build robot 4 times.',
    orders: n(4, robot), machines: ['robot'],
    target: 10, commands: LOOP, objectives: ['FUN', 'LOOP'], solution: `${ROBOT}\nfor i in range(4):\n    robot()`,
  },
  {
    ...base, id: 'fb-06', stop: 6, kind: 'level', title: 'Take turns',
    goal: 'Car, plane, car, plane, car, plane: build them all.',
    intro: 'A repeat block can hold two of your blocks. They take turns.',
    hint: 'Make car and plane blocks. Repeat 3 times: build car, build plane.',
    orders: [car(), plane(), car(), plane(), car(), plane()], machines: ['car', 'plane'],
    target: 15, commands: LOOP, objectives: ['FUN', 'PAT'], solution: `${CAR}\n${PLANE}\nfor i in range(3):\n    car()\n    plane()`,
  },
  {
    ...base, id: 'fb-07', stop: 7, kind: 'level', title: 'Two batches',
    goal: 'Build three cars first, then four planes.',
    intro: 'Use two repeat blocks, one after the other.',
    hint: 'Repeat 3 times: build car. Then repeat 4 times: build plane.',
    orders: [...n(3, car), ...n(4, plane)], machines: ['car', 'plane'],
    target: 16, commands: LOOP, objectives: ['FUN', 'LOOP', 'ALG'], solution: `${CAR}\n${PLANE}\nfor i in range(3):\n    car()\nfor i in range(4):\n    plane()`,
  },
  {
    ...base, id: 'fb-08', stop: 8, kind: 'skill', title: 'Challenge: Toy parade',
    goal: 'Two robots lead the parade. Then a car and a plane, two times.',
    intro: 'Use everything: your own blocks and repeat.',
    hint: 'Make robot, car and plane blocks. Repeat 2 times build robot. Then repeat 2 times: build car, build plane.',
    orders: [robot(), robot(), car(), plane(), car(), plane()], machines: ['robot', 'car', 'plane'],
    target: 25, commands: LOOP, objectives: ['FUN', 'PAT', 'ALG'],
    solution: `${ROBOT}\n${CAR}\n${PLANE}\nfor i in range(2):\n    robot()\nfor i in range(2):\n    car()\n    plane()`,
  },
];
