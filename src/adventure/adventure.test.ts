import { describe, expect, it } from 'vitest';
import { parse, statementCount, suggest } from './language';
import { run, codeNames } from './runner';
import { robotCity } from './levels/robotCity';
import { loopingJungle } from './levels/loopingJungle';
import { runSide } from './sideRunner';
import type { Level } from './types';

const level = (id: string) => robotCity.find(l => l.id === id)!;

describe('Robot City levels', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project', () => {
    expect(robotCity.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(robotCity.filter(l => l.kind === 'level').length).toBe(10);
    expect(robotCity[10].kind).toBe('skill');
    expect(robotCity[11].kind).toBe('project');
    expect(new Set(robotCity.map(l => l.id)).size).toBe(12);
  });
  for (const l of robotCity) {
    it(`${l.id} ${l.title}: reference solution wins with 5 stars`, () => {
      const result = run(l, l.solution);
      expect(result.message).toBe('Byte is charged!');
      expect(result.status).toBe('win');
      expect(result.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win`, () => {
      const result = run(l, l.starter);
      expect(result.status).not.toBe('error');
      expect(result.status).not.toBe('win');
    });
    it(`${l.id}: Byte does not start inside an obstacle or water`, () => {
      const sit = run({ ...l, commands: [...l.commands, 'turn'] }, 'turn right\nturn left');
      expect(sit.status).toBe('fail');
      expect(sit.events.every(e => e.type === 'turn')).toBe(true);
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < robotCity.length; i++) for (const c of robotCity[i - 1].commands) expect(robotCity[i].commands).toContain(c);
  });
});

describe('Looping Jungle levels (side view, Gigi)', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project, with ids apart from Robot City', () => {
    expect(loopingJungle.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(loopingJungle.filter(l => l.kind === 'level').length).toBe(10);
    expect(loopingJungle[10].kind).toBe('skill');
    expect(loopingJungle[11].kind).toBe('project');
    const ids = new Set(robotCity.map(l => l.id));
    expect(loopingJungle.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of loopingJungle) {
    it(`${l.id} ${l.title}: reference solution uses a loop and wins with 5 stars`, () => {
      expect(l.solution).toMatch(/^\s*for \w+ in range\(/m);
      const result = runSide(l, l.solution);
      expect(result.message).toBe('Gigi reached the golden leaf!');
      expect(result.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win; the level is well formed`, () => {
      const result = runSide(l, l.starter);
      expect(result.status).not.toBe('error');
      expect(result.status).not.toBe('win');
      expect(l.cols[l.start].h).toBeGreaterThan(0);
      expect(l.cols[l.finish].h).toBeGreaterThan(0);
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < loopingJungle.length; i++) for (const c of loopingJungle[i - 1].commands) expect(loopingJungle[i].commands).toContain(c);
  });
});

describe('side-view runner', () => {
  const lj = (id: string) => loopingJungle.find(l => l.id === id)!;
  it('bumps into a log when walking, and falls in the river', () => {
    expect(runSide(lj('lj-01'), 'walk 2').message).toContain('log');
    const fall = runSide(lj('lj-02'), 'walk 1');
    expect(fall.message).toContain('Splash');
    expect(fall.events[0]).toMatchObject({ type: 'walk', end: 'fall' });
  });
  it('collects a leaf above a log while jumping over it', () => {
    const r = runSide(lj('lj-01'), 'walk 1\njump');
    expect(r.events[1]).toMatchObject({ type: 'jump', leaves: [2], to: { x: 3, h: 1 } });
  });
  it('needs a vine to climb, and a plank only goes over water', () => {
    expect(runSide(lj('lj-03'), 'climb').message).toContain('no vine');
    expect(runSide(lj('lj-03'), 'walk 1\nclimb').events[1]).toMatchObject({ type: 'climb', to: { x: 2, h: 2 } });
    expect(runSide(lj('lj-04'), 'plank').message).toContain('no river');
  });
  it('limits the backpack and checks the basket', () => {
    expect(runSide(lj('lj-09'), 'for i in range(4):\n    pick').message).toContain('backpack is full');
    expect(runSide(lj('lj-04'), 'drop').message).toContain('no basket');
    expect(runSide(lj('lj-04'), 'walk 4\ndrop').message).toContain("isn't carrying");
  });
  it('accepts jump() as well as jump, and rejects Robot City words', () => {
    expect(runSide(lj('lj-01'), 'walk 1\njump()').status).toBe('fail');
    expect(runSide(lj('lj-01'), 'step 10').status).toBe('error');
  });
});

describe('language', () => {
  const names = ['bolt', 'dock', 'bolt1'];
  const all = ['step', 'turn', 'turnTo', 'distanceTo', 'for'] as const;
  it('parses commands, expressions and loops', () => {
    const p = parse('step 10\nturn left\nturn -45\nturnTo dock\nstep distanceTo bolt - 2\nfor i in range(3):\n    step 2\n    turn right', names, [...all]);
    expect(p.map(s => s.k)).toEqual(['step', 'turn', 'turnBy', 'turnTo', 'step', 'for']);
    expect(statementCount(p)).toBe(8);
  });
  it('ignores comments and blank lines', () => {
    expect(statementCount(parse('# go\n\nstep 3  # forward\n', names, ['step']))).toBe(1);
  });
  it('gives friendly errors with line numbers and suggestions', () => {
    expect(run(level('rc-01'), 'step 10\nstpe 4')).toMatchObject({ status: 'error', line: 2 });
    expect(run(level('rc-01'), 'stpe 4').message).toContain('Did you mean step?');
    expect(run(level('rc-07'), 'turnTo boltt').message).toContain('Did you mean bolt?');
    expect(run(level('rc-01'), 'step').message).toContain('How far?');
    expect(run(level('rc-01'), 'turn left').message).toContain('unlocks in a later level');
    expect(run(level('rc-07'), 'step distanceTo dock').message).toContain('unlocks in a later level');
  });
  it('rejects tabs, bad indentation and over-deep loops', () => {
    expect(() => parse('\tstep 1', names, [...all])).toThrow('tabs');
    expect(() => parse('step 1\n    step 2', names, [...all])).toThrow('indented too far');
    expect(() => parse('for i in range(2):\nstep 1', names, [...all])).toThrow('Indent');
    expect(() => parse('for a in range(2):\n for b in range(2):\n  for c in range(2):\n   for d in range(2):\n    step 1', names, [...all])).toThrow('at most 3');
  });
  it('never evaluates JavaScript', () => {
    expect(run(level('rc-01'), 'step 1; globalThis.x = 1').status).toBe('error');
    expect(run(level('rc-01'), 'alert(1)').status).toBe('error');
    expect((globalThis as Record<string, unknown>).x).toBeUndefined();
  });
  it('suggests close words only', () => {
    expect(suggest('stpe')).toBe('step');
    expect(suggest('banana')).toBeUndefined();
  });
});

describe('runner', () => {
  it('stops at a crate with a bump on the right line', () => {
    const r = run(level('rc-05'), 'step 20');
    expect(r).toMatchObject({ status: 'fail', line: 1 });
    expect(r.message).toContain('Bonk');
    expect(r.events.at(-1)).toMatchObject({ type: 'move', end: 'bump', hit: 'crate' });
  });
  it('splashes when crossing water away from the bridge', () => {
    const r = run(level('rc-09'), 'turnTo dock\nstep distanceTo dock');
    expect(r.status).toBe('fail');
    expect(r.message).toContain('Splash');
    expect(r.line).toBe(2);
  });
  it('stops at the edge of the plaza', () => {
    expect(run(level('rc-01'), 'turn 180\nstep 50').status).toBe('error');
    const lv: Level = { ...level('rc-03') };
    expect(run(lv, 'turn left\nstep 40').message).toContain('edge');
  });
  it('explains what is still missing at the end', () => {
    expect(run(level('rc-02'), 'step 5').message).toContain('2 more bolts');
    expect(run(level('rc-03'), 'step 5').message).toContain('1 more bolt.');
  });
  it('wins as soon as Byte docks with all bolts, even if code remains', () => {
    const r = run(level('rc-01'), 'step 34\nstep 20');
    expect(r.status).toBe('win');
    expect(r.events.length).toBe(1);
  });
  it('gives 5, 4 or 3 stars by code length', () => {
    expect(run(level('rc-01'), 'step 34').stars).toBe(5);
    expect(run(level('rc-01'), 'step 10\nstep 24').stars).toBe(4);
    expect(run(level('rc-01'), 'step 10\nstep 10\nstep 10\nstep 4').stars).toBe(3);
  });
  it('turnTo takes the short way round', () => {
    const r = run(level('rc-07'), 'turn 170\nturnTo dock');
    const last = r.events.at(-1);
    expect(last?.type).toBe('turn');
    if (last?.type === 'turn') expect(Math.abs(last.to - last.from)).toBeLessThanOrEqual(180);
  });
  it('`bolt` means the nearest bolt still to collect', () => {
    const r = run(level('rc-10'), 'turnTo bolt\nstep distanceTo bolt');
    expect(r.collected).toEqual(['bolt1']);
  });
  it('limits runaway loops', () => {
    const lv: Level = { ...level('rc-01'), commands: ['step', 'turn', 'for'] };
    const r = run(lv, 'for a in range(20):\n    for b in range(20):\n        turn 1\n        turn -1');
    expect(r.message).toContain('too long');
  });
  it('lists the names learners can use', () => {
    expect(codeNames(level('rc-10'))).toEqual(expect.arrayContaining(['bolt', 'bolt1', 'bolt3', 'dock']));
  });
});

import { robotCityBlocks } from './levels/robotCityBlocks';
import { blocksToText as toText, textToBlocks as toBlocks } from './blocksText';
describe('Code Explorers: Robot City Blocks', () => {
  it('has 8 stops ending in a challenge', () => {
    expect(robotCityBlocks.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(robotCityBlocks[7].kind).toBe('skill');
  });
  for (const l of robotCityBlocks) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars`, () => {
      const r = run(l, l.solution);
      expect(r.message).toBe('Byte is charged!');
      expect(r.stars).toBe(5);
    });
    it(`${l.id}: the solution survives a trip through friendly blocks`, () => {
      const state = toBlocks(l.solution, codeNames(l), l.commands, [], new Map(), true);
      if (l.commands.includes('for')) expect(JSON.stringify(state)).toContain('adv_repeat');
      expect(JSON.stringify(state)).not.toContain('adv_for');
      expect(toText(state).code.trim()).toBe(l.solution.trim());
    });
  }
});

import { loopingJungleBlocks } from './levels/loopingJungleBlocks';
describe('Code Explorers: Looping Jungle (blocks)', () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(loopingJungleBlocks.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(loopingJungleBlocks[7].kind).toBe('skill');
    for (let i = 1; i < loopingJungleBlocks.length; i++) for (const c of loopingJungleBlocks[i - 1].commands) expect(loopingJungleBlocks[i].commands).toContain(c);
  });
  for (const l of loopingJungleBlocks) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runSide(l, l.solution);
      expect(r.message).toBe('Gigi reached the golden leaf!');
      expect(r.stars).toBe(5);
      const state = toBlocks(l.solution, [], l.commands, [], new Map(), true);
      expect(JSON.stringify(state)).not.toContain('adv_for');
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runSide(l, l.starter).status).not.toBe('win');
    });
  }
});

import { fixitShop } from './levels/fixitShop';
import { runShop } from './standRunner';
describe("Code Explorers: Byte's Fix-it Shop", () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(fixitShop.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(fixitShop[7].kind).toBe('skill');
    for (let i = 1; i < fixitShop.length; i++) for (const c of fixitShop[i - 1].commands) expect(fixitShop[i].commands).toContain(c);
  });
  for (const l of fixitShop) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runShop(l, l.solution);
      expect(r.message).toBe('Every robot is fixed and happy!');
      expect(r.stars).toBe(5);
      const state = toBlocks(l.solution, ['oil', 'bolt', 'gear', 'battery', 'spring'], l.commands, ['robot'], new Map(), true);
      const json = JSON.stringify(state);
      for (const typed of ['"adv_if"', '"adv_elif"', '"adv_else"', '"adv_serve"', '"adv_for"']) expect(json).not.toContain(typed);
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runShop(l, l.starter).status).not.toBe('win');
    });
  }
  it('says which robot got the wrong parts, in plain words', () => {
    const r = runShop(fixitShop[0], 'add oil\nserve');
    expect(r.status).toBe('fail');
    expect(r.message).toBe('The blue robot needed nothing, but got oil.');
    expect(runShop(fixitShop[7], 'if robot == "red":\n    add oil\nelse:\n    add gear\nserve').message).toBe('The blue robot needed 3 batteries, but got gear.');
    expect(runShop(fixitShop[0], 'if robot == "red":\n    add oil').message).toBe('Byte never fixed the red robot. Every robot needs a fix it! block.');
  });
});

import { functionFactoryBlocks } from './levels/functionFactoryBlocks';
import { factoryWords, runFactory as runFactoryFriendly } from './factoryRunner';
describe('Code Explorers: Function Factory (blocks)', () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(functionFactoryBlocks.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(functionFactoryBlocks[7].kind).toBe('skill');
    for (let i = 1; i < functionFactoryBlocks.length; i++) for (const c of functionFactoryBlocks[i - 1].commands) expect(functionFactoryBlocks[i].commands).toContain(c);
  });
  for (const l of functionFactoryBlocks) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runFactoryFriendly(l, l.solution, true);
      expect(r.message).toBe('Every toy is built and packed!');
      expect(r.stars).toBe(5);
      const state = toBlocks(l.solution, [], l.commands, factoryWords(l), new Map(), true);
      const json = JSON.stringify(state);
      for (const typed of ['"adv_def"', '"adv_call"', '"adv_place"', '"adv_paint"', '"adv_for"']) expect(json).not.toContain(typed);
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runFactoryFriendly(l, l.starter, true).status).not.toBe('win');
      for (const m of l.machines ?? []) expect(l.solution).toContain(`def ${m}():`);
    });
  }
  it('runs make-a-block stacks first, wherever they sit on the page', () => {
    const state = toBlocks(functionFactoryBlocks[0].solution, [], functionFactoryBlocks[0].commands, factoryWords(functionFactoryBlocks[0]), new Map(), true);
    const [make, calls] = state.blocks.blocks;
    const moved = { blocks: { languageVersion: 0 as const, blocks: [{ ...calls, y: 0 }, { ...make, y: 500 }] } };
    expect(toText(moved).code.trim()).toBe(functionFactoryBlocks[0].solution.trim());
  });
  it('talks about your block, not functions', () => {
    const l = functionFactoryBlocks[0];
    expect(runFactoryFriendly(l, 'place body\nplace wheel\nplace wheel\npaint red\npack', true).message).toBe('This level is about making your own block. Put the steps inside a make a block block.');
    expect(runFactoryFriendly(l, `${l.solution.split('\ncar()')[0]}\ncar()`, true).message).toBe('2 more toys to build. Did you use your block enough times?');
  });
});

import { coralReef } from './levels/coralReef';
import { runReef } from './reefRunner';
describe('Code Explorers: Coral Reef (variables, blocks)', () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(coralReef.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(coralReef[7].kind).toBe('skill');
    for (let i = 1; i < coralReef.length; i++) for (const c of coralReef[i - 1].commands) expect(coralReef[i].commands).toContain(c);
  });
  for (const l of coralReef) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runReef(l, l.solution);
      expect(r.message).toBe('Every fish is full and happy!');
      expect(r.stars).toBe(5);
      expect(r.statements).toBe(l.target);
      const state = toBlocks(l.solution, [], l.commands, [], new Map(), true);
      const json = JSON.stringify(state);
      for (const typed of ['"adv_set"', '"adv_feed"']) if (typed === '"adv_set"') expect(json).not.toContain(typed); else expect(json).toContain(typed);
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runReef(l, l.starter).status).not.toBe('win');
      expect(Math.max(...l.fish)).toBeLessThanOrEqual(8);
    });
  }
  it('says which fish got the wrong amount, and whether it was too few or too many', () => {
    const l = coralReef[3];
    expect(runReef(l, 'pellets = 1\nfeed pellets\nfeed pellets').message).toBe('The second fish wanted 2 pellets, but got 1 pellet. Not enough!');
    expect(runReef(l, 'pellets = 2\nfeed pellets').message).toBe('The first fish wanted 1 pellet, but got 2 pellets. Too many!');
    expect(runReef(l, 'pellets = 1\nfeed pellets\npellets += 1\nfeed pellets').message).toBe('1 fish is still hungry. Feed every fish in the line.');
  });
  it('talks about the boxes, not Python', () => {
    const l = coralReef[0];
    expect(runReef(l, 'feed pellets').message).toBe('Line 1: pellets is empty. Put a set pellets to block above this one first.');
    expect(runReef(l, 'feed 2\nfeed 2\nfeed 2').message).toBe('This level is about variables. Start with a set pellets to block, then feed pellets.');
    expect(runReef(coralReef[3], 'pellets += 1\npellets = 1').message).toBe("Line 1: pellets is empty, so it can't change yet. Put a set pellets to block above it.");
    expect(runReef(l, 'pellets = 2\nfor i in range(4):\n    feed pellets', true).status).toBe('error');
  });
  it('turns change-by-a-minus blocks into -= and back', () => {
    const state = toBlocks('pellets = 5\npellets -= 1', [], ['set', 'feed'], [], new Map(), true);
    expect(JSON.stringify(state)).toContain('"BY":"-1"');
    expect(toText(state).code).toBe('pellets = 5\npellets -= 1\n');
  });
});

import { potionTower } from './levels/potionTower';
import { runTower } from './towerRunner';
describe("Code Explorers: Luna's Potion Tower (comparing numbers, blocks)", () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(potionTower.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(potionTower[7].kind).toBe('skill');
    for (let i = 1; i < potionTower.length; i++) for (const c of potionTower[i - 1].commands) expect(potionTower[i].commands).toContain(c);
  });
  for (const l of potionTower) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runTower(l, l.solution);
      expect(r.message).toBe('Every visitor got the right potion!');
      expect(r.stars).toBe(5);
      expect(r.statements).toBe(l.target);
      const state = toBlocks(l.solution, ['gold', 'silver', 'ruby'], l.commands, ['stars'], new Map(), true);
      const json = JSON.stringify(state);
      expect(json).toContain('"adv_if_cmp"');
      expect(json).toContain('"adv_give"');
      for (const typed of ['"adv_if"', '"adv_add"', '"adv_else"']) expect(json).not.toContain(typed);
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runTower(l, l.starter).status).not.toBe('win');
      // The board and the rule agree for every visitor in the level.
      for (const v of l.visitors) expect(l.board.map(b => b[1])).toContain(l.rule(v.stars));
    });
  }
  it('says who got the wrong potion and why', () => {
    const l = potionTower[0];
    expect(runTower(l, 'if stars < 5:\n    add gold\nelse:\n    add silver').message).toBe('The violet visitor had 7 stars, so it needed a gold potion, but got silver.');
    expect(runTower(l, 'if stars > 5:\n    add gold').message).toBe('Luna never gave the coral visitor (3 stars) a potion. Every visitor needs a give block.');
    expect(runTower(l, 'if stars > 0:\n    add gold\n    add gold').message).toBe('Luna already gave the violet visitor a gold potion. Give one potion to each visitor.');
  });
  it('asks for the new block when a level is about it', () => {
    expect(runTower(potionTower[0], 'add gold').message).toBe('This level is about checking the stars. Use an if stars block to choose the potion.');
    expect(runTower(potionTower[4], 'if stars > 7:\n    add gold\nelse:\n    add silver').message).toBe('This level needs three choices. Snap an else if stars block under the if.');
  });
  it('shows = in blocks and == in code', () => {
    const state = toBlocks('if stars == 3:\n    add ruby', ['gold', 'silver', 'ruby'], ['add', 'if', 'else'], ['stars'], new Map(), true);
    expect(JSON.stringify(state)).toContain('"OP":"="');
    expect(toText(state).code).toBe('if stars == 3:\n    add ruby\n');
  });
});

import { luckyCoop } from './levels/luckyCoop';
import { runCoop } from './coopRunner';
describe('Code Explorers: Lucky Coop (repeat until, blocks)', () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(luckyCoop.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(luckyCoop[7].kind).toBe('skill');
    for (let i = 1; i < luckyCoop.length; i++) for (const c of luckyCoop[i - 1].commands) expect(luckyCoop[i].commands).toContain(c);
  });
  for (const l of luckyCoop) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars and survives friendly blocks`, () => {
      const r = runCoop(l, l.solution);
      expect(r.status).toBe('win');
      expect(r.stars).toBe(5);
      expect(r.statements).toBe(l.target);
      const state = toBlocks(l.solution, [], l.commands, ['eggs'], new Map(), true);
      const json = JSON.stringify(state);
      if (l.commands.includes('while')) expect(json).toContain('"adv_until"');
      for (const typed of ['"adv_while"', '"adv_for"']) expect(json).not.toContain(typed);
      expect(toText(state).code.trim()).toBe(l.solution.trim());
      expect(runCoop(l, l.starter).status).not.toBe('win');
    });
  }
  it('from level 2 on, no fixed repeat works every day: that is why repeat until is needed', () => {
    for (const l of luckyCoop.slice(1).filter(l => l.baskets === 0)) for (let n = 0; n <= 10; n++) {
      const fixed = runCoop({ ...l, requires: [] }, `for i in range(${n}):\n    lay`);
      expect(fixed.status, `${l.id} repeat ${n}`).not.toBe('win');
    }
  });
  it('explains overfilling, underfilling and carrying too early', () => {
    const l = luckyCoop[0];
    expect(runCoop(l, 'for i in range(4):\n    lay').message).toBe("The basket already had 6 eggs. That's enough, but Lucky laid more! Stop as soon as it has 6.");
    expect(runCoop(l, 'for i in range(2):\n    lay').message).toBe('The basket has only 4 eggs. It needs at least 6.');
    expect(runCoop(luckyCoop[5], 'lay\ncarry\nwhile not eggs > 5:\n    lay').message).toBe('The basket only had 2 eggs on day 1. Fill it to at least 6 before you carry it.');
    expect(runCoop(luckyCoop[1], 'for i in range(2):\n    lay').message).toBe("Lucky never lays the same number twice, so a repeat block can't know when to stop. Use a repeat until eggs block.");
  });
  it('turns "repeat until eggs > 5" into while not and back', () => {
    const state = toBlocks('while not eggs > 5:\n    lay', [], ['lay', 'while'], ['eggs'], new Map(), true);
    expect(JSON.stringify(state)).toContain('"FACT":"eggs","OP":">","NUM":"5"');
    expect(toText(state).code).toBe('while not eggs > 5:\n    lay\n');
  });
});

import { sobosMeadow } from './levels/sobosMeadow';
import { runMeadow } from './meadowRunner';
describe("Code Creators: Sobo's Meadow (maths operators)", () => {
  it('has 8 stops ending in a challenge, adding commands and never taking one away', () => {
    expect(sobosMeadow.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(sobosMeadow[7].kind).toBe('skill');
    for (let i = 1; i < sobosMeadow.length; i++) for (const c of sobosMeadow[i - 1].commands) expect(sobosMeadow[i].commands).toContain(c);
  });
  for (const l of sobosMeadow) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars; typing the first answer as a number does not`, () => {
      const r = runMeadow(l, l.solution);
      expect(r.status).toBe('win');
      expect(r.stars).toBe(5);
      expect(r.statements).toBe(l.target);
      const first = l.answer(l.rounds[0]);
      const literal = runMeadow({ ...l, requires: [] }, `say ${typeof first === 'string' ? `"${first}"` : first}`);
      expect(literal.status).not.toBe('win');
      expect(l.rounds.length).toBeGreaterThan(1);
    });
  }
  it('explains a wrong answer with that round\'s numbers, and spots a typed-in answer', () => {
    const l = sobosMeadow[0];
    expect(runMeadow(l, 'say white - black').message).toBe('Round 1: white is 5 and black is 2. SOBO said 3, but the answer is 7.');
    expect(runMeadow(l, 'say 7').message).toBe('Round 2: white is 7 and black is 3. SOBO said 7, but the answer is 10. Your code only worked for the first numbers. Work the answer out with the names, not the numbers.');
    expect(runMeadow(l, 'say white + black\nsay black').message).toBe('Line 2: SOBO already answered. Use say once.');
    expect(runMeadow(sobosMeadow[5], 'white = 3\nsay white').message).toBe('Line 1: white is given to you, so it can\'t be changed. Make your own variable with a new name.');
  });
});
