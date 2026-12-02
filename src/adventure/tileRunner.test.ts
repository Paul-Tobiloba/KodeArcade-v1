import { describe, expect, it } from 'vitest';
import { littleRobotCity } from './levels/littleRobotCity';
import { MAX_SLOTS, runTiles } from './tileRunner';
import { GUIDES } from './levels/guides';

const lr = (id: string) => littleRobotCity.find(l => l.id === id)!;

describe('Little Coders: Robot City Hops', () => {
  it('has 8 stops ending in a skill challenge, each with a guide', () => {
    expect(littleRobotCity.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(littleRobotCity[7].kind).toBe('skill');
    for (const l of littleRobotCity) expect(GUIDES[l.id]?.steps.length, l.id).toBeGreaterThanOrEqual(2);
  });
  for (const l of littleRobotCity) {
    it(`${l.id} ${l.title}: the solution fits the bar, uses only offered arrows, and wins with 5 stars`, () => {
      expect(l.solution.length).toBeLessThanOrEqual(MAX_SLOTS);
      expect(l.solution.every(a => l.arrows.includes(a))).toBe(true);
      const r = runTiles(l, l.solution);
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
      expect(l.solution.length).toBeLessThanOrEqual(MAX_SLOTS);
      expect(l.solution.every(a => l.arrows.includes(a))).toBe(true);
      expect(runGrid(l, l.solution).stars).toBe(5);
      expect([l.start, l.basket, ...l.carrots].some(n => l.rocks.includes(n))).toBe(false);
    });
  }
  it('rocks and edges stop Dash with a friendly tip', () => {
    expect(runGrid(cc('cc-06'), ['R', 'R']).message).toContain('rock');
    expect(runGrid(cc('cc-01'), ['U', 'U']).message).toContain('edge');
    expect(runGrid(cc('cc-04'), ['R', 'R', 'R']).message).toContain('basket');
  });
});
