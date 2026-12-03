import { describe, expect, it } from 'vitest';
import { functionFactory } from './levels/functionFactory';
import { decisionJungle } from './levels/decisionJungle';
import { loopingJungle } from './levels/loopingJungle';
import { robotCity } from './levels/robotCity';
import { CodeError, parse, statementCount } from './language';
import { factoryWords, runFactory } from './factoryRunner';
import { blocksToText, textToBlocks } from './blocksText';

const ff = (id: string) => functionFactory.find(l => l.id === id)!;

describe('Function Factory levels (Fix the Fox\'s workshop)', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project, with their own ids', () => {
    expect(functionFactory.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(functionFactory[10].kind).toBe('skill');
    expect(functionFactory[11].kind).toBe('project');
    const ids = new Set([...robotCity, ...loopingJungle, ...decisionJungle].map(l => l.id));
    expect(functionFactory.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of functionFactory) {
    it(`${l.id} ${l.title}: reference solution uses def and wins with 5 stars`, () => {
      expect(l.solution).toMatch(/^def /m);
      const r = runFactory(l, l.solution);
      expect(r.message).toBe('Every toy is built and packed!');
      expect(r.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win`, () => {
      const r = runFactory(l, l.starter);
      expect(r.status).not.toBe('error');
      expect(r.status).not.toBe('win');
    });
    it(`${l.id}: the reference solution round-trips through blocks`, () => {
      expect(blocksToText(textToBlocks(l.solution, [], l.commands, factoryWords(l))).code.trim()).toBe(l.solution.trim());
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < functionFactory.length; i++) for (const c of functionFactory[i - 1].commands) expect(functionFactory[i].commands).toContain(c);
  });
});

describe('functions in the language', () => {
  const all = ['def', 'return', 'place', 'paint', 'pack', 'for', 'if', 'else'] as const;
  const p = (code: string) => parse(code, [], [...all], ['body', 'wheel', 'red']);
  const msg = (code: string) => { try { p(code); return ''; } catch (e) { return e instanceof CodeError ? e.message : String(e); } };
  it('parses def, calls with values, and return; counts every line', () => {
    const prog = p('def car(color, n):\n    place body\n    paint color\n    return n * 2\ncar(red, 2)');
    expect(prog[0]).toMatchObject({ k: 'def', name: 'car', params: ['color', 'n'] });
    expect(prog[1]).toMatchObject({ k: 'call', name: 'car' });
    expect(statementCount(prog)).toBe(5);
  });
  it('explains the common mistakes', () => {
    expect(msg('car()')).toContain('Define car');
    expect(msg('def car()\n    place body')).toContain('colon');
    expect(msg('def car(color):\n    place body\ncar()')).toContain('needs 1 value');
    expect(msg('return 3')).toContain('inside a def');
    expect(msg('for i in range(2):\n    def car():\n        pack')).toContain('not inside');
    expect(msg('def pack():\n    place body')).toContain('already a word');
  });
  it('keeps parameters local to their function', () => {
    expect(msg('def car(color):\n    pack\npaint color')).toContain('color');
  });
  it('checks each packed toy and explains what was wrong', () => {
    expect(runFactory(ff('ff-03'), 'def car(color):\n    place body\n    place wheel\n    paint color\n    pack\ncar(red)').message)
      .toBe('Toy 1 should be a red car (body, 2 wheels), but Fix packed a red toy with body, wheel.');
  });
  it('insists on the idea a level teaches, and on functions returning values', () => {
    expect(runFactory(ff('ff-01'), 'place body\nplace wheel\nplace wheel\npaint red\npack').message).toContain('Build the toys with a def');
    expect(runFactory(ff('ff-09'), 'def w(a):\n    place body\ndef t():\n    for i in range(w(2)):\n        place wheel\nt()').message).toContain("didn't return");
  });
  it('stops a function that calls itself forever', () => {
    expect(runFactory(ff('ff-09'), 'def loop():\n    loop()\nloop()').message).toContain('call itself');
  });
});
