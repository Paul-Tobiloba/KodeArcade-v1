import { describe, expect, it } from 'vitest';
import { treasureGrove } from './levels/treasureGrove';
import { functionFactory } from './levels/functionFactory';
import { decisionJungle } from './levels/decisionJungle';
import { loopingJungle } from './levels/loopingJungle';
import { robotCity } from './levels/robotCity';
import { CodeError, parse, statementCount } from './language';
import { runGrove } from './groveRunner';
import { blocksToText, textToBlocks } from './blocksText';

const tg = (id: string) => treasureGrove.find(l => l.id === id)!;
const facts = (l: typeof treasureGrove[number]) => ['holes', ...(l.rounds.some(r => r.wanted) ? ['wanted'] : [])];

describe('Treasure Grove levels (Nova\'s treasure hunt)', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project, with their own ids', () => {
    expect(treasureGrove.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(treasureGrove[10].kind).toBe('skill');
    expect(treasureGrove[11].kind).toBe('project');
    const ids = new Set([...robotCity, ...loopingJungle, ...decisionJungle, ...functionFactory].map(l => l.id));
    expect(treasureGrove.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of treasureGrove) {
    it(`${l.id} ${l.title}: reference solution wins with 5 stars in every grove`, () => {
      const r = runGrove(l, l.solution);
      expect(r.status).toBe('win');
      expect(r.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win`, () => {
      const r = runGrove(l, l.starter);
      expect(r.status).not.toBe('error');
      expect(r.status).not.toBe('win');
    });
    it(`${l.id}: the reference solution round-trips through blocks`, () => {
      expect(blocksToText(textToBlocks(l.solution, [], l.commands, facts(l))).code.trim()).toBe(l.solution.trim());
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < treasureGrove.length; i++) for (const c of treasureGrove[i - 1].commands) expect(treasureGrove[i].commands).toContain(c);
  });
  it('copying the first grove\'s answer fails in the next grove', () => {
    expect(runGrove(tg('tg-06'), 'say 4').message).toContain('grove 2');
    expect(runGrove(tg('tg-02'), 'for i in range(7):\n    dig i').message).toContain("no hole 4 (grove 2)");
  });
});

describe('lists and strings in the language', () => {
  const all = ['dig', 'say', 'for', 'set', 'append', 'if', 'else'] as const;
  const p = (code: string) => parse(code, [], [...all], ['holes']);
  const msg = (code: string) => { try { p(code); return ''; } catch (e) { return e instanceof CodeError ? e.message : String(e); } };
  it('parses variables, list literals, indexing, len, in and for…in', () => {
    const prog = p('plan = [0, 2]\nplan.append(len(holes) - 1)\nfor h in plan:\n    if holes[h][0] not in "xyz":\n        dig h\nsay plan');
    expect(prog.map(s => s.k)).toEqual(['set', 'append', 'each', 'put']);
    expect(statementCount(prog)).toBe(6);
  });
  it('explains the common mistakes', () => {
    expect(msg('holes = []')).toContain("can't be changed");
    expect(msg('found.append(1)')).toContain('Make the list first');
    expect(msg('say total')).toContain('total');
    expect(msg('plan = [1, 2')).toContain(']');
  });
  it('runs lists and strings like Python', () => {
    const l = tg('tg-08');
    expect(runGrove(l, 'say holes[0] + holes[-1]').message).toBe('The owl wanted "open" (grove 1), but Nova said "owlnut".');
    expect(runGrove(l, 'say holes[9]').message).toContain('numbered 0 to 3');
    expect(runGrove(l, 'say 1 + "a"').message).toContain("can't do +");
  });
});
