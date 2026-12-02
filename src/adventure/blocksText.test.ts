import { describe, expect, it } from 'vitest';
import { blocksToText, textToBlocks, toolboxFor } from './blocksText';
import { CodeError } from './language';
import { robotCity } from './levels/robotCity';
import { loopingJungle } from './levels/loopingJungle';
import { codeNames } from './runner';

describe('Typed ↔ Blocks', () => {
  it('round-trips every reference solution in both worlds', () => {
    for (const l of robotCity) {
      const names = codeNames(l);
      expect(blocksToText(textToBlocks(l.solution, names, l.commands)).code.trim()).toBe(l.solution.trim());
    }
    for (const l of loopingJungle) expect(blocksToText(textToBlocks(l.solution, [], l.commands)).code.trim()).toBe(l.solution.trim());
  });
  it('keeps expressions such as the loop counter and distanceTo as text', () => {
    const state = textToBlocks('for i in range(5):\n    step 6 + i * 6\n    turn right', [], ['step', 'turn', 'for']);
    const loop = state.blocks.blocks[0];
    expect(loop).toMatchObject({ type: 'adv_for', fields: { VAR: 'i', COUNT: '5' } });
    expect(loop.inputs?.DO?.block).toMatchObject({ type: 'adv_step', fields: { AMOUNT: '6 + i * 6' } });
  });
  it('refuses code that does not parse, naming the line to fix', () => {
    expect(() => textToBlocks('walk 1\njmup', [], ['walk', 'jump'])).toThrow(CodeError);
  });
  it('turns an empty loop and loose stacks into readable code, top to bottom', () => {
    const code = blocksToText({ blocks: { languageVersion: 0, blocks: [
      { type: 'adv_jump', x: 0, y: 200 },
      { type: 'adv_for', x: 0, y: 10, fields: { VAR: 'i', COUNT: '2' } },
    ] } }).code;
    expect(code).toBe('for i in range(2):\n    # add blocks inside the loop\njump\n');
  });
  it('offers only the blocks a level has unlocked', () => {
    expect(toolboxFor(['walk', 'jump', 'for'], []).map(b => b.type)).toEqual(['adv_walk', 'adv_jump', 'adv_for']);
    expect(toolboxFor(robotCity[0].commands, ['bolt', 'dock']).map(b => b.type)).toEqual(['adv_step']);
  });
});
