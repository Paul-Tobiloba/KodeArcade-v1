// World 3 for Code Creators (Grades 5–6): Decision Jungle, Milo the Monkey's smoothie stand. The
// customers are the five colour mascots (Mascot.tsx), so the checks are like customer == "gold".
// Teaches decisions: if → two ifs → else → elif → fix a check → several lines per branch →
// checking a number (`size`) → loops with if → `or` → ifs inside ifs. Then a skill challenge
// and a Build Project. Every level's `solution` is run by the tests and must win with 5 stars.
import type { Command, Customer, Fruit, StandLevel } from '../types';

const c = (spec: string): Customer[] => spec.trim().split(/\s+/).map(t => { const [color, size] = t.split(':'); return { color: color as Customer['color'], size: Number(size ?? 1) }; });
const base = { world: 'decision-jungle', view: 'stand' as const, facts: ['customer'] as StandLevel['facts'] };
const IF: Command[] = ['if', 'add', 'serve'];
const ELSE: Command[] = [...IF, 'else'];
const ELIF: Command[] = [...ELSE, 'elif'];
const LOOP: Command[] = [...ELIF, 'for'];
const is = (color: string, x: Customer) => x.color === color;

export const decisionJungle: StandLevel[] = [
  {
    ...base, id: 'dj-01', stop: 1, kind: 'level', title: 'First order',
    goal: 'Give gold customers a banana smoothie. Everyone else gets a plain one.',
    intro: 'Your code runs once for each customer. `if customer == "gold":` runs the indented lines only for gold customers.',
    hint: 'Put add banana inside the if. Put serve outside it, so everyone gets served.',
    customers: c('gold teal gold'), order: x => is('gold', x) ? ['banana'] : [],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'everyone else', gets: [], note: 'plain' }],
    target: 3, commands: IF, objectives: ['DEC', 'SEQ'], starter: 'add banana\nserve\n', solution: 'if customer == "gold":\n    add banana\nserve',
  },
  {
    ...base, id: 'dj-02', stop: 2, kind: 'level', title: 'Two ifs',
    goal: 'Gold customers get banana, teal customers get carrot. Everyone else gets a plain smoothie.',
    intro: 'You can check more than once. Each if is checked on its own.',
    hint: 'One if for gold customers, one if for teal customers, then serve.',
    customers: c('teal gold coral teal'), order: x => is('gold', x) ? ['banana'] : is('teal', x) ? ['carrot'] : [],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'teal', color: 'teal', gets: ['carrot'] }, { who: 'everyone else', gets: [], note: 'plain' }],
    target: 5, commands: IF, objectives: ['DEC'], starter: 'if customer == "gold":\n    add banana\nserve\n', solution: 'if customer == "gold":\n    add banana\nif customer == "teal":\n    add carrot\nserve',
  },
  {
    ...base, id: 'dj-03', stop: 3, kind: 'level', title: 'Or else',
    goal: 'Gold customers get banana. Everyone else gets mango.',
    intro: '`else:` runs when the if check is false. Exactly one of the two parts runs.',
    hint: 'if customer is gold: add banana. else: add mango. Then serve.',
    customers: c('violet gold coral gold'), order: x => is('gold', x) ? ['banana'] : ['mango'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 5, commands: ELSE, objectives: ['DEC'], starter: 'if customer == "gold":\n    add banana\nserve\n', solution: 'if customer == "gold":\n    add banana\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-04', stop: 4, kind: 'level', title: 'Three choices',
    goal: 'Gold customers get banana, teal customers get carrot, everyone else gets mango.',
    intro: '`elif` means "else, if…". Milo checks each line in order and stops at the first one that is true.',
    hint: 'if for gold customers, elif for teal customers, else for everyone else.',
    customers: c('teal violet gold coral teal'), order: x => is('gold', x) ? ['banana'] : is('teal', x) ? ['carrot'] : ['mango'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'teal', color: 'teal', gets: ['carrot'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 7, commands: ELIF, objectives: ['DEC'], starter: '', solution: 'if customer == "gold":\n    add banana\nelif customer == "teal":\n    add carrot\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-05', stop: 5, kind: 'level', title: 'Fix the order',
    goal: 'Fix the code so every customer gets the right smoothie.',
    intro: 'This code has a bug. Text in quotes must match exactly, letter for letter.',
    hint: 'Run it and see who gets the wrong smoothie. Then read that check very carefully.',
    customers: c('gold teal violet teal'), order: x => is('gold', x) ? ['banana'] : is('teal', x) ? ['carrot'] : ['berry'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'teal', color: 'teal', gets: ['carrot'] }, { who: 'everyone else', gets: ['berry'] }],
    target: 7, commands: ELIF, objectives: ['DBG', 'DEC'], starter: 'if customer == "gold":\n    add banana\nelif customer == "teel":\n    add carrot\nelse:\n    add berry\nserve\n',
    solution: 'if customer == "gold":\n    add banana\nelif customer == "teal":\n    add carrot\nelse:\n    add berry\nserve',
  },
  {
    ...base, id: 'dj-06', stop: 6, kind: 'level', title: 'Double scoops',
    goal: 'Some smoothies need two fruits. Follow the chalkboard.',
    intro: 'Each part of an if can have as many lines as you need. Indent them all the same.',
    hint: 'Put two add lines under the gold check and two under the teal check.',
    customers: c('gold violet teal gold'), order: x => is('gold', x) ? ['banana', 'berry'] : is('teal', x) ? ['carrot', 'mango'] : ['coconut'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana', 'berry'] }, { who: 'teal', color: 'teal', gets: ['carrot', 'mango'] }, { who: 'everyone else', gets: ['coconut'] }],
    target: 9, commands: ELIF, objectives: ['DEC', 'SEQ'], starter: '',
    solution: 'if customer == "gold":\n    add banana\n    add berry\nelif customer == "teal":\n    add carrot\n    add mango\nelse:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-07', stop: 7, kind: 'level', title: 'Size matters',
    goal: 'Everyone gets banana. Big customers (size 3) also get coconut.',
    intro: '`size` is how hungry the customer is, from 1 to 3. Lines outside the if run for everyone.',
    hint: 'add banana for everyone. Then: if size == 3, add coconut. Then serve.',
    facts: ['customer', 'size'],
    customers: c('coral:3 teal:1 blue:3 gold:2'), order: x => x.size === 3 ? ['banana', 'coconut'] : ['banana'],
    menu: [{ who: 'everyone', gets: ['banana'] }, { who: 'size 3', gets: ['coconut'], note: 'also' }],
    target: 4, commands: ELIF, objectives: ['DEC', 'VAR'], starter: 'add banana\nserve\n', solution: 'add banana\nif size == 3:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-08', stop: 8, kind: 'level', title: 'Hungry teal customers',
    goal: 'Each customer gets as many fruits as their size. Teal customers get carrots; everyone else gets bananas.',
    intro: 'Mix loops and decisions: `for i in range(size):` repeats once for each size point.',
    hint: 'Loop size times. Inside the loop, use if/else to pick carrot or banana.',
    facts: ['customer', 'size'],
    customers: c('teal:2 gold:3 coral:1 teal:3'), order: x => Array<Fruit>(x.size).fill(is('teal', x) ? 'carrot' : 'banana'),
    menu: [{ who: 'teal', color: 'teal', gets: ['carrot'], note: '× size' }, { who: 'everyone else', gets: ['banana'], note: '× size' }],
    target: 6, commands: LOOP, objectives: ['DEC', 'LOOP', 'VAR'], starter: 'for i in range(size):\n    add banana\nserve\n',
    solution: 'for i in range(size):\n    if customer == "teal":\n        add carrot\n    else:\n        add banana\nserve',
  },
  {
    ...base, id: 'dj-09', stop: 9, kind: 'level', title: 'Either one',
    goal: 'Gold customers and coral customers both get banana. Everyone else gets mango.',
    intro: '`or` joins two checks: the if is true when either one is true.',
    hint: 'One check: customer == "gold" or customer == "coral".',
    customers: c('coral violet gold blue coral'), order: x => is('gold', x) || is('coral', x) ? ['banana'] : ['mango'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'coral', color: 'coral', gets: ['banana'] }, { who: 'everyone else', gets: ['mango'] }],
    target: 5, commands: LOOP, objectives: ['DEC', 'ALG'], starter: '',
    solution: 'if customer == "gold" or customer == "coral":\n    add banana\nelse:\n    add mango\nserve',
  },
  {
    ...base, id: 'dj-10', stop: 10, kind: 'level', title: 'Ifs inside ifs',
    goal: 'Gold customers get banana, and big gold customers (size 3) also get coconut. Everyone else gets berry.',
    intro: 'An if can go inside another if. Indent it one more step.',
    hint: 'Inside the gold check, add banana, then check if size == 3.',
    facts: ['customer', 'size'],
    customers: c('gold:3 violet:2 gold:1 coral:3 gold:3'), order: x => is('gold', x) ? (x.size === 3 ? ['banana', 'coconut'] : ['banana']) : ['berry'],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'big gold', color: 'gold', gets: ['banana', 'coconut'], note: 'size 3' }, { who: 'everyone else', gets: ['berry'] }],
    target: 7, commands: LOOP, objectives: ['DEC', 'PAT'], starter: '',
    solution: 'if customer == "gold":\n    add banana\n    if size == 3:\n        add coconut\nelse:\n    add berry\nserve',
  },
  {
    ...base, id: 'dj-11', stop: 11, kind: 'skill', title: 'Skill challenge: Rush hour',
    goal: 'A busy queue! Follow every rule on the chalkboard.',
    intro: 'Use everything you know about decisions. A hint is fine, but this one shows what you can do on your own.',
    hint: 'First pick the main fruit with if / elif / else. Then, in a separate if, add coconut for size 3.',
    facts: ['customer', 'size'],
    customers: c('gold:1 teal:3 violet:2 coral:3 gold:3 blue:1'), order: x => [is('gold', x) ? 'banana' : is('teal', x) ? 'carrot' : 'mango', ...(x.size === 3 ? ['coconut' as Fruit] : [])] as Fruit[],
    menu: [{ who: 'gold', color: 'gold', gets: ['banana'] }, { who: 'teal', color: 'teal', gets: ['carrot'] }, { who: 'everyone else', gets: ['mango'] }, { who: 'size 3', gets: ['coconut'], note: 'also' }],
    target: 9, commands: LOOP, objectives: ['DEC', 'ALG', 'DBG'], starter: '',
    solution: 'if customer == "gold":\n    add banana\nelif customer == "teal":\n    add carrot\nelse:\n    add mango\nif size == 3:\n    add coconut\nserve',
  },
  {
    ...base, id: 'dj-12', stop: 12, kind: 'project', title: 'Build Project: Night market',
    goal: 'The night market has its own menu. Plan your code and serve everyone right.',
    intro: 'There is more than one way to write this. Plan your checks, then use loops where things repeat.',
    hint: 'Violet customers get berries, one for each size point. Use a loop inside the violet check.',
    facts: ['customer', 'size'],
    customers: c('violet:2 coral:1 teal:3 blue:2 violet:3 blue:1'),
    order: x => is('violet', x) ? Array<Fruit>(x.size).fill('berry') : is('coral', x) ? ['banana', 'mango'] : is('teal', x) ? ['carrot'] : ['coconut'],
    menu: [{ who: 'violet', color: 'violet', gets: ['berry'], note: '× size' }, { who: 'coral', color: 'coral', gets: ['banana', 'mango'] }, { who: 'teal', color: 'teal', gets: ['carrot'] }, { who: 'everyone else', gets: ['coconut'] }],
    target: 11, commands: LOOP, objectives: ['PLN', 'CRT', 'DEC'], starter: '',
    solution: 'if customer == "violet":\n    for i in range(size):\n        add berry\nelif customer == "coral":\n    add banana\n    add mango\nelif customer == "teal":\n    add carrot\nelse:\n    add coconut\nserve',
  },
];
