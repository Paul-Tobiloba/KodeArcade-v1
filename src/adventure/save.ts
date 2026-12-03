// Adventure progress, kept separate from the existing course saves.
// Earned results never go down: retries can raise stars but not lower them,
// and independent skill-challenge evidence, once shown, is kept.
import type { Level, RunResult } from './types';

export const ADVENTURE_KEY = 'kodearcade-adventure-v1';
export type LevelRecord = { code: string; attempts: number; complete: boolean; stars: number; hintUsed: boolean; independent: boolean };
export type AdventureSave = { version: 1; levels: Record<string, LevelRecord> };

export const emptyAdventure = (): AdventureSave => ({ version: 1, levels: {} });
const blank = (): LevelRecord => ({ code: '', attempts: 0, complete: false, stars: 0, hintUsed: false, independent: false });
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

/** Read untrusted saved data; anything malformed is dropped, never thrown. */
export function readAdventure(raw: string | null, known: { id: string }[]): AdventureSave {
  const save = emptyAdventure();
  if (!raw) return save;
  let value: unknown;
  try { value = JSON.parse(raw); } catch { return save; }
  if (!record(value) || value.version !== 1 || !record(value.levels)) return save;
  const ids = new Set(known.map(l => l.id));
  for (const [id, r] of Object.entries(value.levels)) {
    if (!ids.has(id) || !record(r)) continue;
    const stars = Number(r.stars);
    save.levels[id] = {
      code: typeof r.code === 'string' ? r.code.slice(0, 5000) : '',
      attempts: Number.isInteger(r.attempts) ? Math.max(0, Math.min(100000, Number(r.attempts))) : 0,
      complete: r.complete === true,
      stars: r.complete === true && Number.isInteger(stars) ? Math.max(1, Math.min(5, stars)) : 0,
      hintUsed: r.hintUsed === true,
      independent: r.independent === true && r.complete === true,
    };
  }
  return save;
}

export function levelRecord(save: AdventureSave, id: string): LevelRecord { return save.levels[id] ?? blank(); }

export function saveDraft(save: AdventureSave, id: string, code: string): AdventureSave {
  return { ...save, levels: { ...save.levels, [id]: { ...levelRecord(save, id), code: code.slice(0, 5000) } } };
}
export function noteHint(save: AdventureSave, id: string): AdventureSave {
  return { ...save, levels: { ...save.levels, [id]: { ...levelRecord(save, id), hintUsed: true } } };
}

/** Record one press of Run. A hint never lowers stars; it only marks a skill challenge as supported. */
export function recordRun(save: AdventureSave, level: Pick<Level, 'id' | 'kind'>, code: string, result: Pick<RunResult, 'status' | 'stars'>): AdventureSave {
  const old = levelRecord(save, level.id);
  const won = result.status === 'win';
  const next: LevelRecord = {
    code: code.slice(0, 5000),
    attempts: old.attempts + 1,
    complete: old.complete || won,
    stars: Math.max(old.stars, won ? result.stars : 0),
    hintUsed: old.hintUsed,
    independent: old.independent || (won && level.kind === 'skill' && !old.hintUsed),
  };
  return { ...save, levels: { ...save.levels, [level.id]: next } };
}

/** A stop is open when it is the first one, or the stop before it is complete. */
export function unlocked(levels: { id: string }[], save: AdventureSave, index: number): boolean {
  return index === 0 || levelRecord(save, levels[index - 1].id).complete;
}
/** The stop a returning learner should play next. */
export function nextStop(levels: { id: string }[], save: AdventureSave): number {
  const i = levels.findIndex(l => !levelRecord(save, l.id).complete);
  return i < 0 ? levels.length - 1 : i;
}
export function worldStars(levels: { id: string }[], save: AdventureSave) {
  return { earned: levels.reduce((n, l) => n + levelRecord(save, l.id).stars, 0), total: levels.length * 5, done: levels.filter(l => levelRecord(save, l.id).complete).length };
}
