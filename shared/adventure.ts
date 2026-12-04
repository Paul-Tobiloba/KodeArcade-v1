// Adventure mode progress, shared by the browser and the server. A logged-in student's progress
// is kept on their account (in learner_progress, under its own course key and version, so the
// grade-course reports never read it); everyone else's stays in the browser.
// Earned results never go down, so two saves are merged, not rejected: a level stays complete,
// stars keep the best, tries keep the most, and the newest code wins.
import { z } from 'zod';

export const ADVENTURE_COURSE = 'adventure';
export const adventureVersion = 'kodearcade-adventure-v1';
/** At most this many levels in one save (every track and world, with room to grow). */
export const ADVENTURE_MAX_LEVELS = 600;

export const adventureLevel = z.object({
  code: z.string().max(5000),
  attempts: z.number().int().min(0).max(100000),
  complete: z.boolean(),
  stars: z.number().int().min(0).max(5),
  hintUsed: z.boolean(),
  independent: z.boolean(),
}).strict();
export const adventureDocument = z.object({
  version: z.literal(1),
  levels: z.record(z.string().regex(/^[a-z0-9-]{1,40}$/), adventureLevel).refine(levels => Object.keys(levels).length <= ADVENTURE_MAX_LEVELS, 'Too many levels'),
}).strict();
export type AdventureDocument = z.infer<typeof adventureDocument>;
export type AdventureLevel = z.infer<typeof adventureLevel>;

/** Combine two saves of the same learner. `newer` is the one just made, so its code wins. */
export function mergeAdventure(older: AdventureDocument | null, newer: AdventureDocument): AdventureDocument {
  if (!older) return newer;
  const levels: Record<string, AdventureLevel> = { ...older.levels };
  for (const [id, b] of Object.entries(newer.levels)) {
    const a = older.levels[id];
    levels[id] = !a ? b : {
      code: b.code || a.code,
      attempts: Math.max(a.attempts, b.attempts),
      complete: a.complete || b.complete,
      stars: Math.max(a.stars, b.stars),
      hintUsed: a.hintUsed || b.hintUsed,
      independent: a.independent || b.independent,
    };
  }
  return { version: 1, levels };
}
