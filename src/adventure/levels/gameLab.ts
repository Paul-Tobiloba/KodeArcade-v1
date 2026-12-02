// World 6 for Code Creators (Grades 5–6): Game Lab, Pip the Parrot's arcade.
// Teaches state, objects and testing: events (on_key) → moving an object → staying on screen →
// on_tick with % → fixing an attribute mix-up → gravity with vy → a list of objects → game over
// with True/False → writing tests that catch bugs (twice) → a skill challenge → a Build Project.
// Game levels compare every frame with the reference solution, over several key scripts, so
// copying numbers can't pass. Every level's `solution` must win with 5 stars (tests check this).
import type { ArcadeLevel, ArcadeObjects, Command } from '../types';

const base = { world: 'game-lab', view: 'arcade' as const, mode: 'game' as const };
const EVENTS: Command[] = ['def', 'if', 'set'];
const MORE: Command[] = [...EVENTS, 'else', 'elif', 'for'];
const TESTS: Command[] = [...MORE, 'return', 'assert'];
const R = 'right', L = 'left', J = 'space';
const objects = (extra: ArcadeObjects = {}): ArcadeObjects => ({ game: { score: 0, lives: 3, over: false }, player: { x: 4, y: 5, vy: 0 }, ...extra });
const keys = (spec: string): (string | null)[] => spec.trim().split(/\s+/).map(k => k === '.' ? null : k === 'R' ? R : k === 'L' ? L : k === 'J' ? J : k);
const MOVE = 'def on_key(key):\n    if key == "right":\n        player.x += 1\n    if key == "left":\n        player.x -= 1\n';

export const gameLab: ArcadeLevel[] = [
  {
    ...base, id: 'gl-01', stop: 1, kind: 'level', title: 'Press to score',
    goal: 'Make the score go up by 1 every time the space key is pressed, and only then.',
    intro: 'The arcade runs `on_key(key)` every time a key is pressed. The score lives on an object: `game.score`. `game.score += 1` adds 1 to it.',
    hint: 'Inside on_key, check if key == "space" before adding to game.score.',
    objects: objects(), scripts: [keys('J L J J R J'), keys('R R J . J')], watch: ['game.score'], handlers: ['on_key'],
    target: 3, commands: EVENTS, objectives: ['EVT', 'VAR', 'OBJ'], starter: 'def on_key(key):\n    game.score += 1\n',
    solution: 'def on_key(key):\n    if key == "space":\n        game.score += 1',
  },
  {
    ...base, id: 'gl-02', stop: 2, kind: 'level', title: 'Left and right',
    goal: 'Move the player one square right or left when those keys are pressed.',
    intro: '`player.x` is how far across the screen the player is, from 0 on the left to 9 on the right.',
    hint: 'If key is "right", add 1 to player.x. If key is "left", take 1 away.',
    objects: objects(), scripts: [keys('R R L R R R'), keys('L L J L R')], watch: ['player.x'], handlers: ['on_key'],
    target: 5, commands: EVENTS, objectives: ['EVT', 'OBJ'], starter: 'def on_key(key):\n    if key == "right":\n        player.x += 1\n',
    solution: MOVE.trim(),
  },
  {
    ...base, id: 'gl-03', stop: 3, kind: 'level', title: 'Stay on screen',
    goal: 'Move left and right, but never off the screen: x must stay between 0 and 9.',
    intro: 'Combine checks with `and`: only move right if the player is not already at the edge.',
    hint: 'key == "right" and player.x < 9. key == "left" and player.x > 0.',
    objects: objects({ player: { x: 7, y: 5, vy: 0 } }), scripts: [keys('R R R R R L L L L L L L L L L L L'), keys('L R R R R R R')], watch: ['player.x'], handlers: ['on_key'],
    target: 5, commands: EVENTS, objectives: ['EVT', 'DEC', 'OBJ'], starter: MOVE,
    solution: 'def on_key(key):\n    if key == "right" and player.x < 9:\n        player.x += 1\n    if key == "left" and player.x > 0:\n        player.x -= 1',
  },
  {
    ...base, id: 'gl-04', stop: 4, kind: 'level', title: 'Coin catcher',
    goal: 'When the player reaches the coin, add 1 to the score and move the coin 3 squares on, wrapping round.',
    intro: '`on_tick()` runs on every tick of the game. `%` gives the remainder: `(coin.x + 3) % 10` wraps 11 back round to 1.',
    hint: 'In on_tick: if player.x == coin.x, add 1 to game.score and set coin.x = (coin.x + 3) % 10.',
    objects: objects({ coin: { x: 7, y: 5 } }), scripts: [keys('R R R L L L L L L L R R R'), keys('R R R R R R L L L L')], watch: ['game.score', 'coin.x'], handlers: ['on_key', 'on_tick'],
    target: 9, commands: EVENTS, objectives: ['EVT', 'OBJ', 'VAR'], starter: MOVE,
    solution: `${MOVE}def on_tick():\n    if player.x == coin.x:\n        game.score += 1\n        coin.x = (coin.x + 3) % 10`,
  },
  {
    ...base, id: 'gl-05', stop: 5, kind: 'level', title: 'Fix the enemy',
    goal: 'Fix the game: the player should lose a life whenever the enemy reaches them.',
    intro: 'This game has a bug. Objects have several attributes, and it is easy to use the wrong one.',
    hint: 'Read the line that checks if the enemy has reached the player. Is it comparing x with x?',
    objects: objects({ enemy: { x: 9, y: 5 } }), scripts: [keys('. . . . . . . . . . . . . . . .')], watch: ['enemy.x', 'game.lives'], handlers: ['on_tick'],
    target: 6, commands: MORE, objectives: ['DBG', 'OBJ'], starter: 'def on_tick():\n    enemy.x -= 1\n    if enemy.x < 0:\n        enemy.x = 9\n    if enemy.x == player.y:\n        game.lives -= 1\n',
    solution: 'def on_tick():\n    enemy.x -= 1\n    if enemy.x < 0:\n        enemy.x = 9\n    if enemy.x == player.x:\n        game.lives -= 1',
  },
  {
    ...base, id: 'gl-06', stop: 6, kind: 'level', title: 'Jump!',
    goal: 'Make the player jump on space: rise, slow down, fall, and land on the ground (y = 5).',
    intro: '`player.vy` is the speed up or down. Each tick, add vy to y, then add 1 to vy, like gravity. Smaller y is higher up.',
    hint: 'On space (only when on the ground), set player.vy = -2. Each tick: y += vy, vy += 1, and if y > 5, put it back to 5 with vy = 0.',
    objects: objects(), scripts: [keys('J . . . . . J . . .'), keys('. J J . . . . . .')], watch: ['player.y'], handlers: ['on_key', 'on_tick'],
    target: 9, commands: MORE, objectives: ['EVT', 'OBJ', 'VAR'], starter: 'def on_key(key):\n    if key == "space" and player.y == 5:\n        player.vy = -2\n',
    solution: 'def on_key(key):\n    if key == "space" and player.y == 5:\n        player.vy = -2\ndef on_tick():\n    player.y += player.vy\n    player.vy += 1\n    if player.y > 5:\n        player.y = 5\n        player.vy = 0',
  },
  {
    ...base, id: 'gl-07', stop: 7, kind: 'level', title: 'Enemy wave',
    goal: 'Move every enemy one square left each tick. When one goes off the left edge, bring it back at 9.',
    intro: '`enemies` is a list of objects. `for e in enemies:` gives you each one, and `e.x -= 1` moves it.',
    hint: 'In on_tick, loop e over enemies: e.x -= 1, and if e.x < 0, set e.x = 9.',
    objects: objects({ enemies: [{ x: 9, y: 5 }, { x: 5, y: 3 }, { x: 1, y: 1 }] }), scripts: [keys('. . . . . . . . . . . .')], watch: ['enemies.x'], handlers: ['on_tick'],
    target: 5, commands: MORE, objectives: ['OBJ', 'LIST', 'LOOP'], starter: 'def on_tick():\n    e = enemies[0]\n    e.x -= 1\n',
    solution: 'def on_tick():\n    for e in enemies:\n        e.x -= 1\n        if e.x < 0:\n            e.x = 9',
  },
  {
    ...base, id: 'gl-08', stop: 8, kind: 'level', title: 'Game over',
    goal: 'Lose a life when an enemy reaches the player. When lives reach 0, set game.over to True.',
    intro: '`True` and `False` are values too. `game.over = True` is how the game remembers it has ended.',
    hint: 'Inside the loop: if e.x == player.x, lives go down. After the loop: if game.lives == 0, game.over = True.',
    objects: objects({ enemies: [{ x: 9, y: 5 }, { x: 6, y: 5 }] }), scripts: [keys('. . . . . . . . . . . . . . . . . . . . .')], watch: ['game.lives', 'game.over'], handlers: ['on_tick'],
    target: 9, commands: MORE, objectives: ['OBJ', 'DEC', 'VAR'], starter: 'def on_tick():\n    for e in enemies:\n        e.x -= 1\n        if e.x < 0:\n            e.x = 9\n',
    solution: 'def on_tick():\n    for e in enemies:\n        e.x -= 1\n        if e.x < 0:\n            e.x = 9\n        if e.x == player.x:\n            game.lives -= 1\n    if game.lives == 0:\n        game.over = True',
  },
  {
    ...base, id: 'gl-09', stop: 9, kind: 'level', title: 'Test it', mode: 'tests',
    goal: 'Pip wrote clamp(x): it keeps x between 0 and 9. Write tests that catch every buggy version.',
    intro: '`assert clamp(12) == 9` is a test: it says what should be true. Good tests pass on the real function and fail on a broken one.',
    hint: 'Test a number below 0, a number above 9, and one in the middle.',
    objects: objects(), prelude: 'def clamp(x):\n    if x < 0:\n        return 0\n    if x > 9:\n        return 9\n    return x',
    mutants: [
      { name: 'Bug A forgets the left edge', code: 'def clamp(x):\n    if x > 9:\n        return 9\n    return x' },
      { name: 'Bug B stops at 10, not 9', code: 'def clamp(x):\n    if x < 0:\n        return 0\n    if x > 10:\n        return 10\n    return x' },
      { name: 'Bug C always says 0', code: 'def clamp(x):\n    return 0' },
    ],
    target: 3, commands: TESTS, objectives: ['TST', 'FUN'], starter: 'assert clamp(5) == 5\n', solution: 'assert clamp(-3) == 0\nassert clamp(12) == 9\nassert clamp(5) == 5',
  },
  {
    ...base, id: 'gl-10', stop: 10, kind: 'level', title: 'Test the points', mode: 'tests',
    goal: 'Pip wrote points(kind): a coin is worth 1, a gem 5, anything else 0. Catch all the bugs.',
    intro: 'Each bug breaks one thing. Think about every kind of input the function can get.',
    hint: 'Test "coin", "gem" and something that is neither, like "rock".',
    objects: objects(), prelude: 'def points(kind):\n    if kind == "coin":\n        return 1\n    if kind == "gem":\n        return 5\n    return 0',
    mutants: [
      { name: 'Bug A gives gems only 1', code: 'def points(kind):\n    if kind == "coin" or kind == "gem":\n        return 1\n    return 0' },
      { name: 'Bug B gives 1 for everything else', code: 'def points(kind):\n    if kind == "gem":\n        return 5\n    return 1' },
      { name: 'Bug C swaps coin and gem', code: 'def points(kind):\n    if kind == "coin":\n        return 5\n    if kind == "gem":\n        return 1\n    return 0' },
    ],
    target: 3, commands: TESTS, objectives: ['TST', 'DEC'], starter: '', solution: 'assert points("coin") == 1\nassert points("gem") == 5\nassert points("rock") == 0',
  },
  {
    ...base, id: 'gl-11', stop: 11, kind: 'skill', title: 'Skill challenge: Mini game',
    goal: 'Build a whole mini game: move left and right without leaving the screen, and catch the wrapping coin.',
    intro: 'Use everything you know about state and objects. A hint is fine, but this one shows what you can do on your own.',
    hint: 'on_key moves with edge checks. on_tick checks for the coin, scores, and moves the coin with % 10.',
    objects: objects({ coin: { x: 8, y: 5 } }), scripts: [keys('R R R R R R R L L L L L L L L L L R R R'), keys('L L L L L L R R R R R R R R')], watch: ['player.x', 'game.score', 'coin.x'], handlers: ['on_key', 'on_tick'],
    target: 9, commands: TESTS, objectives: ['EVT', 'OBJ', 'DEC'], starter: '',
    solution: 'def on_key(key):\n    if key == "right" and player.x < 9:\n        player.x += 1\n    if key == "left" and player.x > 0:\n        player.x -= 1\ndef on_tick():\n    if player.x == coin.x:\n        game.score += 1\n        coin.x = (coin.x + 3) % 10',
  },
  {
    ...base, id: 'gl-12', stop: 12, kind: 'project', title: 'Build Project: Your arcade game',
    goal: 'Build the coin game with a dodging enemy, and add at least one test of your own.',
    intro: 'Programmers test their games. Add an assert anywhere, for example to check where the player starts.',
    hint: 'Start from your mini game. Add an enemy that loses you a life, and an assert like assert player.x == 4.',
    objects: objects({ coin: { x: 7, y: 5 }, enemy: { x: 0, y: 5 } }), scripts: [keys('R R R L L L L L L R R R R R R'), keys('L L L L R R R R R R R R')], watch: ['player.x', 'game.score', 'game.lives'], handlers: ['on_key', 'on_tick'], requires: ['assert'],
    target: 13, commands: TESTS, objectives: ['PLN', 'CRT', 'TST'], starter: '',
    solution: 'assert player.x == 4\ndef on_key(key):\n    if key == "right" and player.x < 9:\n        player.x += 1\n    if key == "left" and player.x > 0:\n        player.x -= 1\ndef on_tick():\n    if player.x == coin.x:\n        game.score += 1\n        coin.x = (coin.x + 3) % 10\n    enemy.x = (enemy.x + 1) % 10\n    if enemy.x == player.x:\n        game.lives -= 1',
  },
];
