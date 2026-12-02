// World 3 for Code Creators (Grades 5–6): Decision Jungle, Milo the Monkey's smoothie stand.
// Teaches decisions: if → two ifs → else → elif → fix a check → several lines per branch →
// checking a number (`size`) → loops with if → `or` → ifs inside ifs. Then a skill challenge
// and a Build Project. Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, Customer, Fruit, StandLevel } from '../types';

const c = (spec: string): Customer[] => spec.trim().split(/\s+/).map(t => { const [animal, size] = t.split(':'); return { animal: animal as Customer['animal'], size: Number(size ?? 1) }; });
const base = { world: 'decision-jungle', view: 'stand' as const, facts: ['customer'] as StandLevel['facts'] };
const IF: Command[] = ['if', 'add', 'serve'];
const ELSE: Command[] = [...IF, 'else'];
const ELIF: Command[] = [...ELSE, 'elif'];
const LOOP: Command[] = [...ELIF, 'for'];
const is = (animal: string, x: Customer) => x.animal === animal;

export const decisionJungle: StandLevel[] = [
  {
    ...base, id: 'dj-01', stop: 1, kind: 'level', title: 'First order',
    goal: 'Give monkeys a banana smoothie. Everyone else gets a plain one.',
    intro: 'Your code runs once for each customer. `if customer == "monkey":` runs the indented lines only for monkeys.',
    hint: 'Put add banana inside the if. Put serve outside it, so everyone gets served.',
    customers: c('monkey rabbit monkey'), order: x => is('monkey', x) ? ['banana'] : [],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'everyone else', gets: [], note: 'plain' }],
    target: 3, commands: IF, objectives: ['DEC', 'SEQ'], starter: 'add banana\nserve\n', solution: 'if customer == "monkey":\n    add banana\nserve',
  },
  {
    ...base, id: 'dj-02', stop: 2, kind: 'level', title: 'Two ifs',
    goal: 'Monkeys get banana, rabbits get carrot. Everyone else gets a plain smoothie.',
    intro: 'You can check more than once. Each if is checked on its own.',
    hint: 'One if for monkeys, one if for rabbits, then serve.',
    customers: c('rabbit monkey bear rabbit'), order: x => is('monkey', x) ? ['banana'] : is('rabbit', x) ? ['carrot'] : [],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot'] }, { who: 'everyone else', gets: [], note: 'plain' }],
    target: 5, commands: IF, objectives: ['DEC'], starter: 'if customer == "monkey":\n    add banana\nserve\n', solution: 'if customer == "monkey":\n    add banana\nif customer == "rabbit":\n    add carrot\nserve',
  },
  {
    ...base, id: 'dj-03', stop: 3, kind: 'level', title: 'Or else',
    goal: 'Monkeys get banana. Everyone else gets mango.',
    intro: '`else:` runs when the if check is false. Exactly one of the two parts runs.',
    hint: 'if customer is a monkey: add banana. else: add mango. Then serve.',
    customers: c('owl monkey bear monkey'), order: x => is('monkey', x) ? ['banana'] : ['mango'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 5, commands: ELSE, objectives: ['DEC'], starter: 'if customer == "monkey":\n    add banana\nserve\n', solution: 'if customer == "monkey":\n    add banana\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-04', stop: 4, kind: 'level', title: 'Three choices',
    goal: 'Monkeys get banana, rabbits get carrot, everyone else gets mango.',
    intro: '`elif` means "else, if…". Milo checks each line in order and stops at the first one that is true.',
    hint: 'if for monkeys, elif for rabbits, else for everyone else.',
    customers: c('rabbit owl monkey bear rabbit'), order: x => is('monkey', x) ? ['banana'] : is('rabbit', x) ? ['carrot'] : ['mango'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 7, commands: ELIF, objectives: ['DEC'], starter: '', solution: 'if customer == "monkey":\n    add banana\nelif customer == "rabbit":\n    add carrot\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-05', stop: 5, kind: 'level', title: 'Fix the order',
    goal: 'Fix the code so every customer gets the right smoothie.',
    intro: 'This code has a bug. Text in quotes must match exactly, letter for letter.',
    hint: 'Run it and see who gets the wrong smoothie. Then read that check very carefully.',
    customers: c('monkey rabbit owl rabbit'), order: x => is('monkey', x) ? ['banana'] : is('rabbit', x) ? ['carrot'] : ['berry'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot'] }, { who: 'everyone else', gets: ['berry'] }],
    target: 7, commands: ELIF, objectives: ['DBG', 'DEC'], starter: 'if customer == "monkey":\n    add banana\nelif customer == "rabit":\n    add carrot\nelse:\n    add berry\nserve\n',
    solution: 'if customer == "monkey":\n    add banana\nelif customer == "rabbit":\n    add carrot\nelse:\n    add berry\nserve',
  },
  {
    ...base, id: 'dj-06', stop: 6, kind: 'level', title: 'Double scoops',
    goal: 'Some smoothies need two fruits. Follow the chalkboard.',
    intro: 'Each part of an if can have as many lines as you need. Indent them all the same.',
    hint: 'Put two add lines under the monkey check and two under the rabbit check.',
    customers: c('monkey owl rabbit monkey'), order: x => is('monkey', x) ? ['banana', 'berry'] : is('rabbit', x) ? ['carrot', 'mango'] : ['coconut'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana', 'berry'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot', 'mango'] }, { who: 'everyone else', gets: ['coconut'] }],
    target: 9, commands: ELIF, objectives: ['DEC', 'SEQ'], starter: '',
    solution: 'if customer == "monkey":\n    add banana\n    add berry\nelif customer == "rabbit":\n    add carrot\n    add mango\nelse:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-07', stop: 7, kind: 'level', title: 'Size matters',
    goal: 'Everyone gets banana. Big customers (size 3) also get coconut.',
    intro: '`size` is how hungry the customer is, from 1 to 3. Lines outside the if run for everyone.',
    hint: 'add banana for everyone. Then: if size == 3, add coconut. Then serve.',
    facts: ['customer', 'size'],
    customers: c('bear:3 rabbit:1 elephant:3 monkey:2'), order: x => x.size === 3 ? ['banana', 'coconut'] : ['banana'],
    menu: [{ who: 'everyone', gets: ['banana'] }, { who: 'size 3', gets: ['coconut'], note: 'also' }],
    target: 4, commands: ELIF, objectives: ['DEC', 'VAR'], starter: 'add banana\nserve\n', solution: 'add banana\nif size == 3:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-08', stop: 8, kind: 'level', title: 'Hungry rabbits',
    goal: 'Each customer gets as many fruits as their size. Rabbits get carrots; everyone else gets bananas.',
    intro: 'Mix loops and decisions: `for i in range(size):` repeats once for each size point.',
    hint: 'Loop size times. Inside the loop, use if/else to pick carrot or banana.',
    facts: ['customer', 'size'],
    customers: c('rabbit:2 monkey:3 bear:1 rabbit:3'), order: x => Array<Fruit>(x.size).fill(is('rabbit', x) ? 'carrot' : 'banana'),
    menu: [{ who: 'rabbit', animal: 'rabbit', gets: ['carrot'], note: '× size' }, { who: 'everyone else', gets: ['banana'], note: '× size' }],
    target: 6, commands: LOOP, objectives: ['DEC', 'LOOP', 'VAR'], starter: 'for i in range(size):\n    add banana\nserve\n',
    solution: 'for i in range(size):\n    if customer == "rabbit":\n        add carrot\n    else:\n        add banana\nserve',
  },
  {
    ...base, id: 'dj-09', stop: 9, kind: 'level', title: 'Either one',
    goal: 'Monkeys and bears both get banana. Everyone else gets mango.',
    intro: '`or` joins two checks: the if is true when either one is true.',
    hint: 'One check: customer == "monkey" or customer == "bear".',
    customers: c('bear owl monkey deer bear'), order: x => is('monkey', x) || is('bear', x) ? ['banana'] : ['mango'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'bear', animal: 'bear', gets: ['banana'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 5, commands: LOOP, objectives: ['DEC', 'ALG'], starter: '',
    solution: 'if customer == "monkey" or customer == "bear":\n    add banana\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-10', stop: 10, kind: 'level', title: 'Ifs inside ifs',
    goal: 'Monkeys get banana, and big monkeys (size 3) also get coconut. Everyone else gets berry.',
    intro: 'An if can go inside another if. Indent it one more step.',
    hint: 'Inside the monkey check, add banana, then check if size == 3.',
    facts: ['customer', 'size'],
    customers: c('monkey:3 owl:2 monkey:1 bear:3 monkey:3'), order: x => is('monkey', x) ? (x.size === 3 ? ['banana', 'coconut'] : ['banana']) : ['berry'],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'big monkey', animal: 'monkey', gets: ['banana', 'coconut'], note: 'size 3' }, { who: 'everyone else', gets: ['berry'] }],
    target: 7, commands: LOOP, objectives: ['DEC', 'PAT'], starter: '',
    solution: 'if customer == "monkey":\n    add banana\n    if size == 3:\n        add coconut\nelse:\n    add berry\nserve',
  },
  {
    ...base, id: 'dj-11', stop: 11, kind: 'skill', title: 'Skill challenge: Rush hour',
    goal: 'A busy queue! Follow every rule on the chalkboard.',
    intro: 'Use everything you know about decisions. A hint is fine, but this one shows what you can do on your own.',
    hint: 'First pick the main fruit with if / elif / else. Then, in a separate if, add coconut for size 3.',
    facts: ['customer', 'size'],
    customers: c('monkey:1 rabbit:3 owl:2 bear:3 monkey:3 deer:1'), order: x => [is('monkey', x) ? 'banana' : is('rabbit', x) ? 'carrot' : 'mango', ...(x.size === 3 ? ['coconut' as Fruit] : [])] as Fruit[],
    menu: [{ who: 'monkey', animal: 'monkey', gets: ['banana'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot'] }, { who: 'everyone else', gets: ['mango'] }, { who: 'size 3', gets: ['coconut'], note: 'also' }],
    target: 9, commands: LOOP, objectives: ['DEC', 'ALG', 'DBG'], starter: '',
    solution: 'if customer == "monkey":\n    add banana\nelif customer == "rabbit":\n    add carrot\nelse:\n    add mango\nif size == 3:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-12', stop: 12, kind: 'project', title: 'Build Project: Night market',
    goal: 'The night market has its own menu. Plan your code and serve everyone right.',
    intro: 'There is more than one way to write this. Plan your checks, then use loops where things repeat.',
    hint: 'Owls get berries, one for each size point. Use a loop inside the owl check.',
    facts: ['customer', 'size'],
    customers: c('owl:2 bear:1 rabbit:3 deer:2 owl:3 elephant:1'),
    order: x => is('owl', x) ? Array<Fruit>(x.size).fill('berry') : is('bear', x) ? ['banana', 'mango'] : is('rabbit', x) ? ['carrot'] : ['coconut'],
    menu: [{ who: 'owl', animal: 'owl', gets: ['berry'], note: '× size' }, { who: 'bear', animal: 'bear', gets: ['banana', 'mango'] }, { who: 'rabbit', animal: 'rabbit', gets: ['carrot'] }, { who: 'everyone else', gets: ['coconut'] }],
    target: 11, commands: LOOP, objectives: ['PLN', 'CRT', 'DEC'], starter: '',
    solution: 'if customer == "owl":\n    for i in range(size):\n        add berry\nelif customer == "bear":\n    add banana\n    add mango\nelif customer == "rabbit":\n    add carrot\nelse:\n    add coconut\nserve',
  },
];
