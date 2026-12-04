import { describe, expect, it } from 'vitest';
import { decisionJungle } from './levels/decisionJungle';
import { loopingJungle } from './levels/loopingJungle';
import { robotCity } from './levels/robotCity';
import { CodeError, parse, statementCount } from './language';
import { runStand } from './standRunner';
import { blocksToText, textToBlocks } from './blocksText';

const dj = (id: string) => decisionJungle.find(l => l.id === id)!;

describe('Decision Jungle levels (Milo\'s smoothie stand)', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project, with their own ids', () => {
    expect(decisionJungle.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(decisionJungle[10].kind).toBe('skill');
    expect(decisionJungle[11].kind).toBe('project');
    const ids = new Set([...robotCity, ...loopingJungle].map(l => l.id));
    expect(decisionJungle.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of decisionJungle) {
    it(`${l.id} ${l.title}: reference solution uses if and wins with 5 stars`, () => {
      expect(l.solution).toMatch(/^\s*if /m);
      const r = runStand(l, l.solution);
      expect(r.message).toBe('Every customer got the right smoothie!');
      expect(r.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win`, () => {
      const r = runStand(l, l.starter);
      expect(r.status).not.toBe('error');
      expect(r.status).not.toBe('win');
    });
    it(`${l.id}: the reference solution round-trips through blocks`, () => {
      expect(blocksToText(textToBlocks(l.solution, ['banana', 'carrot', 'mango', 'berry', 'coconut'], l.commands, l.facts)).code.trim()).toBe(l.solution.trim());
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < decisionJungle.length; i++) for (const c of decisionJungle[i - 1].commands) expect(decisionJungle[i].commands).toContain(c);
  });
});

describe('if / elif / else in the language', () => {
  const all = ['if', 'elif', 'else', 'add', 'serve', 'for'] as const;
  const p = (code: string) => parse(code, ['banana', 'carrot'], [...all], ['customer', 'size']);
  it('parses a full chain and counts each header as a line', () => {
    const prog = p('if customer == "monkey":\n    add banana\nelif size > 2 and not customer == "owl":\n    add carrot\nelse:\n    add banana\nserve');
    expect(prog[0]).toMatchObject({ k: 'if', branches: [{ line: 1 }, { line: 3 }], otherwise: { line: 5 } });
    expect(statementCount(prog)).toBe(7);
  });
  it('explains the common mistakes', () => {
    const msg = (code: string) => { try { p(code); return ''; } catch (e) { return e instanceof CodeError ? e.message : String(e); } };
    expect(msg('if customer = "monkey":\n    add banana')).toContain('==');
    expect(msg('if customer == "monkey"\n    add banana')).toContain('colon');
    expect(msg('else:\n    add banana')).toContain('needs an if');
    expect(msg('if customer == monkey:\n    add banana')).toContain('"monkey"');
    expect(msg('if customer == "monkey:\n    add banana')).toContain('quote');
    expect(msg('add "banana"')).toContain('No quotes');
  });
  it('gates elif and else until a level unlocks them', () => {
    expect(() => parse('if customer == "owl":\n    serve\nelse:\n    serve', [], ['if', 'serve'], ['customer'])).toThrow('unlocks');
  });
  it('serves exactly once per customer, and explains a wrong smoothie', () => {
    expect(runStand(dj('dj-01'), 'add banana').message).toContain('never served');
    expect(runStand(dj('dj-01'), 'add banana\nserve\nserve').message).toContain('already served');
    expect(runStand(dj('dj-03'), 'add banana\nserve').message).toBe('The violet customer wanted mango, but got banana.');
  });
});
