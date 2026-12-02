import { describe, expect, it } from 'vitest';
import { gameLab } from './levels/gameLab';
import { treasureGrove } from './levels/treasureGrove';
import { functionFactory } from './levels/functionFactory';
import { decisionJungle } from './levels/decisionJungle';
import { loopingJungle } from './levels/loopingJungle';
import { robotCity } from './levels/robotCity';
import { CodeError, parse } from './language';
import { runArcade } from './arcadeRunner';
import { blocksToText, textToBlocks } from './blocksText';

const gl = (id: string) => gameLab.find(l => l.id === id)!;
const known = (l: typeof gameLab[number]) => new Map(l.prelude ? parse(l.prelude, [], ['def', 'return', 'if'], []).flatMap(s => s.k === 'def' ? [[s.name, s.params.length] as const] : []) : []);

describe('Game Lab levels (Pip\'s arcade)', () => {
  it('has 12 stops: 10 levels, a skill challenge and a Build Project, with their own ids', () => {
    expect(gameLab.map(l => l.stop)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(gameLab[10].kind).toBe('skill');
    expect(gameLab[11].kind).toBe('project');
    const ids = new Set([...robotCity, ...loopingJungle, ...decisionJungle, ...functionFactory, ...treasureGrove].map(l => l.id));
    expect(gameLab.every(l => !ids.has(l.id))).toBe(true);
  });
  for (const l of gameLab) {
    it(`${l.id} ${l.title}: reference solution wins with 5 stars`, () => {
      const r = runArcade(l, l.solution);
      expect(r.status).toBe('win');
      expect(r.stars).toBe(5);
    });
    it(`${l.id}: starter code parses and does not already win`, () => {
      const r = runArcade(l, l.starter);
      expect(r.status).not.toBe('error');
      expect(r.status).not.toBe('win');
    });
    it(`${l.id}: the reference solution round-trips through blocks`, () => {
      expect(blocksToText(textToBlocks(l.solution, [], l.commands, Object.keys(l.objects), known(l))).code.trim()).toBe(l.solution.trim());
    });
  }
  it('introduces commands in order and never takes one away', () => {
    for (let i = 1; i < gameLab.length; i++) for (const c of gameLab[i - 1].commands) expect(gameLab[i].commands).toContain(c);
  });
  it('compares every frame with the reference game, so hard-coding fails', () => {
    expect(runArcade(gl('gl-01'), 'def on_key(key):\n    game.score = 4').message).toContain('tick 1');
  });
});

describe('testing levels', () => {
  it('a test that is wrong about the real function is reported as wrong', () => {
    expect(runArcade(gl('gl-09'), 'assert clamp(12) == 12').message).toContain('test itself is wrong');
  });
  it('names the bugs the tests missed', () => {
    expect(runArcade(gl('gl-09'), 'assert clamp(5) == 5').message).toBe("Your tests didn't catch 2 bugs: Bug A forgets the left edge; Bug B stops at 10, not 9. Add a test that would fail on them.");
  });
});

describe('objects, += and assert in the language', () => {
  const p = (code: string) => parse(code, [], ['def', 'if', 'set', 'assert', 'for'], ['game', 'player']);
  const msg = (code: string) => { try { p(code); return ''; } catch (e) { return e instanceof CodeError ? e.message : String(e); } };
  it('parses attribute reads and writes, +=, % and True', () => {
    expect(p('player.x += 1\ngame.over = True\nx = (player.x + 3) % 10\nx -= 1').map(s => s.k)).toEqual(['setattr', 'setattr', 'set', 'set']);
  });
  it('explains the common mistakes', () => {
    expect(msg('ghost.x = 1')).toContain('no object called ghost');
    expect(msg('total += 1')).toContain('has no value yet');
    expect(msg('assert')).toContain('What should be true');
  });
  it('reports a missing attribute with the ones that exist', () => {
    expect(runArcade(gl('gl-02'), 'def on_key(key):\n    player.z += 1').message).toContain('has no z. It has x, y, vy');
  });
});
