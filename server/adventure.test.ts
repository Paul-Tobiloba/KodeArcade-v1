import { afterAll, beforeAll, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { createHmac } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { createAuth } from './auth.js';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import type { Database } from './db/client.js';
import * as s from './db/schema.js';
import { ADVENTURE_COURSE, adventureVersion, mergeAdventure, type AdventureDocument } from '../shared/adventure.js';
import { curriculumVersion } from '../shared/progress.js';

const client = new PGlite(), db = drizzle(client, { schema: s });
const config = loadConfig({ NODE_ENV: 'test', APP_ORIGIN: 'https://learn.example.com', BETTER_AUTH_SECRET: 'synthetic-adventure-secret-only-58c1e7a2d94b', DATABASE_URL: 'postgresql://test:test@localhost/test' });
const auth = createAuth(db, config), app = createApp(auth, config, { auth, db: db as unknown as Database });
let pupil = '', other = '', adult = '';
const level = (over: Partial<AdventureDocument['levels'][string]> = {}) => ({ code: 'step 10', attempts: 1, complete: true, stars: 5, hintUsed: false, independent: false, ...over });
const doc = (levels: AdventureDocument['levels']): AdventureDocument => ({ version: 1, levels });
const request = (cookie = pupil, body?: unknown) => app.request('/api/student/adventure', { method: body === undefined ? 'GET' : 'POST', headers: { Cookie: cookie, Origin: config.APP_ORIGIN, 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });

async function session(id: string, learnerId?: string, classroomId?: string) {
  const saved = await (await auth.$context).internalAdapter.createSession(id);
  if (learnerId) await db.insert(s.learnerSession).values({ sessionId: saved!.id, organizationId: 'school', classroomId: classroomId!, learnerId, credentialVersion: 1 });
  const signature = createHmac('sha256', config.BETTER_AUTH_SECRET).update(saved!.token).digest('base64');
  return `__Secure-kodearcade.session_token=${encodeURIComponent(`${saved!.token}.${signature}`)}`;
}
beforeAll(async () => {
  await migrate(db, { migrationsFolder: './drizzle' });
  await db.insert(s.organization).values({ id: 'school', name: 'Synthetic school', kind: 'school' });
  await db.insert(s.user).values(['pupil', 'other', 'adult'].map(id => ({ id, name: 'Synthetic', email: `${id}@example.test`, emailVerified: true, principalKind: id === 'adult' ? 'adult' as const : 'learner' as const })));
  await db.insert(s.organizationMember).values({ organizationId: 'school', userId: 'adult', role: 'teacher' });
  await db.insert(s.classroom).values(['class-a', 'class-b'].map(id => ({ id, organizationId: 'school', name: id, code: id, grade: 2 })));
  await db.insert(s.learner).values(['pupil', 'other'].map(id => ({ id, organizationId: 'school', authUserId: id, displayName: 'Synthetic Pupil', grade: 2, loginMethod: 'text' as const })));
  await db.insert(s.enrollment).values([{ organizationId: 'school', classroomId: 'class-a', learnerId: 'pupil' }, { organizationId: 'school', classroomId: 'class-b', learnerId: 'other' }]);
  pupil = await session('pupil', 'pupil', 'class-a'); other = await session('other', 'other', 'class-b'); adult = await session('adult');
}, 30000);
afterAll(() => client.close());

it('only a logged-in student has Adventure progress on the server; no course assignment is needed', async () => {
  expect((await request('')).status).toBe(401);
  expect((await request(adult)).status).toBe(401);
  expect((await request(adult, { document: doc({}) })).status).toBe(401);
  expect(await (await request()).json()).toEqual({ revision: 0, document: null, updatedAt: null });
});

it('saves, then merges later saves so earned results never go down', async () => {
  const first = await request(pupil, { document: doc({ 'rc-01': level(), 'rc-02': level({ complete: false, stars: 0, attempts: 3, code: 'turn left' }) }) });
  expect(first.status).toBe(200);
  expect(await first.json()).toMatchObject({ revision: 1 });
  // An older device sends a weaker copy of rc-01 and new code for rc-02.
  const second = await (await request(pupil, { document: doc({ 'rc-01': level({ stars: 3, attempts: 0, code: 'step 5' }), 'rc-02': level({ complete: true, stars: 4, attempts: 1, code: 'step 2' }) }) })).json();
  expect(second.revision).toBe(2);
  expect(second.document.levels['rc-01']).toEqual(level({ code: 'step 5' }));
  expect(second.document.levels['rc-02']).toEqual(level({ complete: true, stars: 4, attempts: 3, code: 'step 2' }));
  // Sending the same progress again changes nothing.
  const again = await (await request(pupil, { document: second.document })).json();
  expect(again.revision).toBe(2);
  expect((await (await request()).json()).document).toEqual(second.document);
});

it('keeps each student separate', async () => {
  expect((await (await request(other)).json()).document).toBeNull();
  await request(other, { document: doc({ 'cr-01': level() }) });
  expect(Object.keys((await (await request()).json()).document.levels)).not.toContain('cr-01');
});

it('rejects malformed saves', async () => {
  for (const bad of [
    null, {}, { document: { version: 2, levels: {} } },
    { document: doc({ 'rc-01': level({ stars: 9 }) }) },
    { document: doc({ 'Bad Id!': level() }) },
    { document: doc({ 'rc-01': { ...level(), extra: true } as never }) },
    { document: doc({ 'rc-01': level({ code: 'x'.repeat(5001) }) }) },
    { document: doc({}), revision: 1 },
  ]) expect((await request(pupil, bad)).status).toBe(400);
});

it('stops saving for an archived class', async () => {
  await db.update(s.classroom).set({ archivedAt: new Date() }).where(eq(s.classroom.id, 'class-a'));
  try {
    expect((await request()).status).toBe(401);
    expect((await request(pupil, { document: doc({}) })).status).toBe(401);
  } finally { await db.update(s.classroom).set({ archivedAt: null }).where(eq(s.classroom.id, 'class-a')); }
});

it('stores Adventure under its own course key and version, apart from grade-course progress', async () => {
  const rows = await db.select().from(s.learnerProgress).where(and(eq(s.learnerProgress.learnerId, 'pupil'), eq(s.learnerProgress.classroomId, 'class-a')));
  expect(rows.map(r => [r.courseKey, r.curriculumVersion])).toEqual([[ADVENTURE_COURSE, adventureVersion]]);
  expect(adventureVersion).not.toBe(curriculumVersion);
  // The student's course list still works with an Adventure row present.
  expect((await app.request('/api/student/courses', { headers: { Cookie: pupil } })).status).toBe(200);
});

it('merges by keeping the best of both', () => {
  expect(mergeAdventure(null, doc({ a: level() }))).toEqual(doc({ a: level() }));
  expect(mergeAdventure(doc({ a: level({ independent: true }), b: level() }), doc({ a: level({ stars: 2, code: '' }) }))).toEqual(doc({ a: level({ independent: true }), b: level() }));
});
