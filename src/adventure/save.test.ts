import { describe, expect, it } from 'vitest';
import { emptyAdventure, levelRecord, nextStop, noteHint, readAdventure, recordRun, saveDraft, unlocked, worldStars } from './save';
import { run } from './runner';
import { robotCity } from './levels/robotCity';

const first = robotCity[0], skill = robotCity.find(l => l.kind === 'skill')!;

describe('adventure save', () => {
  it('keeps the best stars and completion across retries', () => {
    let save = recordRun(emptyAdventure(), first, 'step 34', run(first, 'step 34'));
    expect(levelRecord(save, first.id)).toMatchObject({ complete: true, stars: 5, attempts: 1 });
    save = recordRun(save, first, 'step 10\nstep 10\nstep 10\nstep 4', run(first, 'step 10\nstep 10\nstep 10\nstep 4'));
    save = recordRun(save, first, 'step 3', run(first, 'step 3'));
    expect(levelRecord(save, first.id)).toMatchObject({ complete: true, stars: 5, attempts: 3, code: 'step 3' });
  });
  it('a hint never lowers stars but marks a skill challenge as supported', () => {
    let save = noteHint(emptyAdventure(), skill.id);
    save = recordRun(save, skill, skill.solution, run(skill, skill.solution));
    expect(levelRecord(save, skill.id)).toMatchObject({ stars: 5, independent: false, hintUsed: true });
    const clean = recordRun(emptyAdventure(), skill, skill.solution, run(skill, skill.solution));
    expect(levelRecord(clean, skill.id).independent).toBe(true);
  });
  it('unlocks stops in order and finds the next stop', () => {
    let save = emptyAdventure();
    expect(unlocked(robotCity, save, 0)).toBe(true);
    expect(unlocked(robotCity, save, 1)).toBe(false);
    save = recordRun(save, first, 'step 34', run(first, 'step 34'));
    expect(unlocked(robotCity, save, 1)).toBe(true);
    expect(nextStop(robotCity, save)).toBe(1);
    expect(worldStars(robotCity, save)).toEqual({ earned: 5, total: 60, done: 1 });
  });
  it('round-trips through storage and drops anything malformed', () => {
    const save = saveDraft(recordRun(emptyAdventure(), first, 'step 34', run(first, 'step 34')), robotCity[1].id, 'step 5');
    expect(readAdventure(JSON.stringify(save), robotCity)).toEqual(save);
    expect(readAdventure('not json', robotCity)).toEqual(emptyAdventure());
    expect(readAdventure(JSON.stringify({ version: 1, levels: { 'rc-01': { complete: false, stars: 5 }, unknown: {} } }), robotCity).levels).toEqual({ 'rc-01': { code: '', attempts: 0, complete: false, stars: 0, hintUsed: false, independent: false } });
  });
});
