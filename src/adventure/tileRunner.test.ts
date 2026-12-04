import { describe, expect, it } from 'vitest';
import { littleRobotCity } from './levels/littleRobotCity';
import { MAX_SLOTS, runTiles } from './tileRunner';
import { GUIDES } from './levels/guides';
import { flatten, tileCount } from './kidProgram';

const lr = (id: string) => littleRobotCity.find(l => l.id === id)!;

describe('Little Coders: Robot City Hops', () => {
  it('has 8 stops ending in a skill challenge, each with a guide', () => {
    expect(littleRobotCity.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(littleRobotCity[7].kind).toBe('skill');
    for (const l of littleRobotCity) expect(GUIDES[l.id]?.steps.length, l.id).toBeGreaterThanOrEqual(2);
  });
  for (const l of littleRobotCity) {
    it(`${l.id} ${l.title}: the solution fits the bar, uses only offered arrows, and wins with 5 stars`, () => {
      expect(tileCount(l.solution)).toBeLessThanOrEqual(MAX_SLOTS);
      expect(flatten(l.solution).arrows.every(a => l.arrows.includes(a))).toBe(true);
      const r = runTiles(l, flatten(l.solution).arrows);
      expect(r.message).toBe('Hooray! Byte is charged!');
      expect(r.stars).toBe(5);
    });
  }
  it('arrows only ever get added, never taken away', () => {
    for (let i = 1; i < littleRobotCity.length; i++) for (const a of littleRobotCity[i - 1].arrows) expect(littleRobotCity[i].arrows).toContain(a);
  });
  it('explains a step that is too high, the edge, and what is missing', () => {
    expect(runTiles(lr('lr-04'), ['R', 'R']).message).toBe('Too high to step! Try a jump arrow.');
    expect(runTiles(lr('lr-01'), ['L', 'L']).message).toContain('no more tiles');
    expect(runTiles(lr('lr-02'), ['R', 'R']).message).toContain('one more bolt');
    expect(runTiles(lr('lr-01'), []).message).toContain('Tap the arrows');
  });
  it('a longer route still wins, with fewer stars', () => {
    const r = runTiles(lr('lr-01'), ['L', 'R', 'L', 'R', 'R', 'R']);
    expect(r.status).toBe('win');
    expect(r.stars).toBe(3);
  });
});

import { compassCanyon } from './levels/compassCanyon';
import { runGrid } from './gridRunner';
const cc = (id: string) => compassCanyon.find(l => l.id === id)!;
describe('Little Coders: Compass Canyon', () => {
  it('has 8 stops ending in a challenge, with ids of their own', () => {
    expect(compassCanyon.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(compassCanyon[7].kind).toBe('skill');
    const ids = new Set(littleRobotCity.map(l => l.id));
    expect(compassCanyon.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of compassCanyon) {
    it(`${l.id} ${l.title}: the solution fits the bar, uses offered arrows, and wins with 5 stars`, () => {
      expect(tileCount(l.solution)).toBeLessThanOrEqual(MAX_SLOTS);
      expect(flatten(l.solution).arrows.every(a => l.arrows.includes(a))).toBe(true);
      expect(runGrid(l, flatten(l.solution).arrows).stars).toBe(5);
      expect([l.start, l.basket, ...l.carrots].some(n => l.rocks.includes(n))).toBe(false);
    });
  }
  it('rocks and edges stop Dash with a friendly tip', () => {
    expect(runGrid(cc('cc-06'), ['R', 'R']).message).toContain('rock');
    expect(runGrid(cc('cc-01'), ['U', 'U']).message).toContain('edge');
    expect(runGrid(cc('cc-04'), ['R', 'R', 'R']).message).toContain('basket');
  });
});

import { loopingJungleJr } from './levels/loopingJungleJr';
import { parseSteps, serialize } from './kidProgram';
import type { Step } from './types';
describe('Little Coders: Looping Jungle Jr (Repeat boxes)', () => {
  it('has 8 stops ending in a challenge, every level offering the Repeat box', () => {
    expect(loopingJungleJr.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(loopingJungleJr[7].kind).toBe('skill');
    expect(loopingJungleJr.every(l => l.loops && l.theme === 'jungle')).toBe(true);
  });
  for (const l of loopingJungleJr) {
    it(`${l.id} ${l.title}: the solution uses a Repeat box, fits the bar and reaches the leaf; writing it out costs stars`, () => {
      expect(l.solution.some(s => typeof s === 'object')).toBe(true);
      expect(tileCount(l.solution)).toBe(l.target);
      const flat = flatten(l.solution).arrows;
      expect(runTiles(l, flat).status).toBe('win');
      expect(flat.length).toBeGreaterThan(l.target);
    });
  }
  it('plans with Repeat boxes save and load as text', () => {
    const plan: Step[] = [{ loop: 3, body: ['R', 'UR'] }, 'R'];
    expect(serialize(plan)).toBe('[3 R UR ] R');
    expect(parseSteps('[3 R UR ] R')).toEqual(plan);
    expect(flatten(plan).slots).toEqual(['0.0', '0.1', '0.0', '0.1', '0.0', '0.1', '1']);
  });
});

import { bugWorkshop } from './levels/bugWorkshop';
describe('Little Coders: Bug Workshop (debugging)', () => {
  it('has 8 stops ending in a challenge, each starting from a buggy plan', () => {
    expect(bugWorkshop.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(bugWorkshop[7].kind).toBe('skill');
    expect(bugWorkshop.every(l => l.fix && l.look === 'workshop' && l.starter.length > 0)).toBe(true);
  });
  for (const l of bugWorkshop) {
    it(`${l.id} ${l.title}: the buggy plan fails, the fixed plan wins with 5 stars`, () => {
      const bug = flatten(parseSteps(l.starter)).arrows;
      expect(runGrid(l, bug).status).toBe('fail');
      const fixed = runGrid(l, flatten(l.solution).arrows);
      expect(fixed.message).toBe('Fixed it! Fix reached the toolbox!');
      expect(tileCount(l.solution)).toBe(l.target);
      expect([l.start, l.basket, ...l.carrots].some(n => l.rocks.includes(n))).toBe(false);
    });
  }
  it('speaks about crates, walls and gears in the workshop', () => {
    expect(runGrid(bugWorkshop[0], ['R', 'U']).message).toContain('crate');
    expect(runGrid(bugWorkshop[5], ['U', 'R', 'R', 'U']).message).toContain('gear');
  });
});

import { bananaGrove } from './levels/bananaGrove';
describe('Little Coders: Banana Grove (simple choices)', () => {
  const swapY = (steps: Step[], to: 'G' | null): Step[] => steps.flatMap<Step>(s => typeof s === 'string' ? (s === 'Y' ? (to ? [to] : []) : [s]) : [{ ...s, body: s.body.flatMap(a => a === 'Y' ? (to ? [to] : []) : [a]) }]);
  it('has 8 stops ending in a challenge, introducing the choice tile at stop 4', () => {
    expect(bananaGrove.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(bananaGrove[7].kind).toBe('skill');
    expect(bananaGrove.findIndex(l => l.arrows.includes('Y'))).toBe(3);
  });
  for (const l of bananaGrove) {
    it(`${l.id} ${l.title}: the solution wins with 5 stars`, () => {
      const r = runGrid(l, flatten(l.solution).arrows);
      expect(r.status).toBe('win');
      expect(tileCount(l.solution)).toBe(l.target);
      expect([l.start, l.basket, ...l.carrots].some(n => l.rocks.includes(n))).toBe(false);
      expect((l.ripe ?? []).flat().every(n => l.carrots.includes(n))).toBe(true);
    });
    if ((l.ripe?.length ?? 0) > 1) it(`${l.id}: only the "if yellow" tile works on every try`, () => {
      expect(runGrid(l, flatten(swapY(l.solution, 'G')).arrows).status).toBe('fail');
      expect(runGrid(l, flatten(swapY(l.solution, null)).arrows).status).toBe('fail');
    });
  }
  it('explains green bananas, missed bananas and empty grabs', () => {
    expect(runGrid(bananaGrove[2], ['R', 'G', 'R', 'G']).message).toContain('green');
    expect(runGrid(bananaGrove[0], ['R', 'R', 'R', 'R']).message).toContain('yellow banana');
    expect(runGrid(bananaGrove[0], ['R', 'G']).message).toContain('no banana');
    expect(runGrid(bananaGrove[3], ['R', 'R', 'G', 'R', 'R']).message).toMatch(/^The bananas changed!/);
  });
});

import { numberGarden } from './levels/numberGarden';
import { starsFor } from './runner';
describe('Little Coders: Number Garden (counting, more and fewer)', () => {
  it('has 8 stops ending in a challenge, all on the number stones 0 to 10', () => {
    expect(numberGarden.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(numberGarden[7].kind).toBe('skill');
    expect(numberGarden.every(l => l.theme === 'garden' && l.heights.length === 11)).toBe(true);
  });
  for (const l of numberGarden) {
    it(`${l.id} ${l.title}: the solution fits the bar and wins with 5 stars`, () => {
      expect(tileCount(l.solution)).toBe(l.target);
      const flat = flatten(l.solution).arrows;
      const r = runTiles(l, flat);
      expect(r.status).toBe('win');
      expect(starsFor({ target: l.target }, tileCount(l.solution))).toBe(5);
      expect(r.message).toBe(`Hooray! Bunny is home at ${l.dock}!`);
      for (const a of flat) expect(l.arrows).toContain(a);
      if (l.loops) expect(flat.length).toBeGreaterThan(l.target);
    });
  }
  it('talks in numbers: more, fewer and the ends of the line', () => {
    const l = numberGarden[0];
    expect(runTiles(l, ['R', 'R']).message).toBe('Bunny stopped on 2. The burrow is on 3: that is 1 more.');
    expect(runTiles(numberGarden[2], ['L', 'L']).message).toBe('Bunny stopped on 4. The burrow is on 2: that is 2 fewer.');
    expect(runTiles(numberGarden[1], ['L']).message).toBe('Oops! There is no number before 0.');
    expect(runTiles(numberGarden[6], ['R']).message).toBe('Oops! The stones stop at 10.');
    expect(runTiles(numberGarden[3], ['R', 'R', 'R']).message).toBe('Bunny still needs 3 more carrots. Add more arrows.');
  });
});
