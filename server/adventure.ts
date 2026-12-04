// Adventure mode progress for logged-in students: GET returns the saved progress, POST merges a
// new save into it (see shared/adventure.ts). Stored in learner_progress under the "adventure"
// course key and its own version, so grade-course reports and family summaries never read it.
// Adventure is free play, so no course assignment is needed; the learner must still be an
// active, enrolled student in a live class, exactly as for course progress.
import { and, eq, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { z } from 'zod';
import { isDeepStrictEqual } from 'node:util';
import type { Auth } from './auth.js';
import type { Database } from './db/client.js';
import type { ServerConfig } from './config.js';
import * as s from './db/schema.js';
import { studentContext } from './student-context.js';
import { budget } from './classroom-policy.js';
import { ADVENTURE_COURSE, adventureDocument, adventureVersion, mergeAdventure, type AdventureDocument } from '../shared/adventure.js';
import type { ProgressDocument } from '../shared/progress.js';

export function createAdventureRoutes(auth: Auth, db: Database, config: Pick<ServerConfig, 'BETTER_AUTH_SECRET'>) {
  const app = new Hono();
  const key = (context: { learnerId: string; classroomId: string }) => and(eq(s.learnerProgress.learnerId, context.learnerId), eq(s.learnerProgress.classroomId, context.classroomId), eq(s.learnerProgress.courseKey, ADVENTURE_COURSE), eq(s.learnerProgress.curriculumVersion, adventureVersion));
  /** A stored row that fails to parse (it never should) reads as no progress rather than an error. */
  const stored = (document: unknown): AdventureDocument | null => { const parsed = adventureDocument.safeParse(document); return parsed.success ? parsed.data : null; };

  app.get('/', async c => {
    const context = await studentContext(auth, db, c.req.raw.headers);
    if (!context) return c.json({ code: 'UNAUTHORIZED' }, 401);
    const [saved] = await db.select().from(s.learnerProgress).where(key(context));
    return c.json(saved ? { revision: saved.revision, document: stored(saved.document), updatedAt: saved.updatedAt.toISOString() } : { revision: 0, document: null, updatedAt: null });
  });

  app.post('/', async c => {
    const input = z.object({ document: adventureDocument }).strict().safeParse(await c.req.json().catch(() => null));
    if (!input.success || Buffer.byteLength(JSON.stringify(input.data.document)) > 900000) return c.json({ code: 'INVALID_PROGRESS' }, 400);
    const actor = await auth.api.getSession({ headers: c.req.raw.headers });
    if (!actor) return c.json({ code: 'UNAUTHORIZED' }, 401);
    const context = await studentContext(auth, db, c.req.raw.headers, actor);
    if (!context) return c.json({ code: 'UNAUTHORIZED' }, 401);
    if (!await budget(db, config.BETTER_AUTH_SECRET, 'adventure-save', context.learnerId, 180, 60)) return c.json({ code: 'LIMIT' }, 429);
    return db.transaction(async tx => {
      // Serializes saves for this learner, even before the row exists.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${JSON.stringify(['adventure', context.learnerId, context.classroomId])}))`);
      // Class first, then learner: matches the course progress lock ordering.
      const [room] = await tx.select().from(s.classroom).where(eq(s.classroom.id, context.classroomId)).for('share');
      if (!room || room.archivedAt) return c.json({ code: 'UNAUTHORIZED' }, 401);
      await tx.select().from(s.learner).where(eq(s.learner.id, context.learnerId)).for('share');
      const live = await studentContext(auth, tx, c.req.raw.headers, actor);
      if (!live || live.learnerId !== context.learnerId || live.classroomId !== context.classroomId) return c.json({ code: 'UNAUTHORIZED' }, 401);
      const [old] = await tx.select().from(s.learnerProgress).where(key(live));
      const previous = old ? stored(old.document) : null;
      const document = mergeAdventure(previous, input.data.document);
      if (old && previous && isDeepStrictEqual(previous, document)) return c.json({ revision: old.revision, document, updatedAt: old.updatedAt.toISOString() });
      const updatedAt = new Date(), revision = (old?.revision ?? 0) + 1;
      // The table's document column is typed for grade courses; Adventure rows use their own course key and version.
      const row = document as unknown as ProgressDocument;
      await tx.insert(s.learnerProgress).values({ learnerId: live.learnerId, classroomId: live.classroomId, courseKey: ADVENTURE_COURSE, curriculumVersion: adventureVersion, revision, document: row, updatedAt })
        .onConflictDoUpdate({ target: [s.learnerProgress.classroomId, s.learnerProgress.learnerId, s.learnerProgress.courseKey, s.learnerProgress.curriculumVersion], set: { revision, document: row, updatedAt } });
      return c.json({ revision, document, updatedAt: updatedAt.toISOString() });
    });
  });
  return app;
}
