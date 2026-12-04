import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { bodyLimit } from 'hono/body-limit';
import type { Auth } from './auth.js';
import type { ServerConfig } from './config.js';
import type { Database } from './db/client.js';
import { createAccountRoutes } from './account.js';
import { createClassroomRoutes } from './classrooms.js';
import { createStudentRoutes } from './student.js';
import { createProgressRoutes } from './progress.js';
import { createAdventureRoutes } from './adventure.js';
import { createSchoolRoutes } from './schools.js';
import { createFamilyRoutes } from './family.js';
import { createByteRoutes, type BytePilotConfig } from './byte.js';
import { eq } from 'drizzle-orm';
import { session as sessionTable } from './db/schema.js';
import { expiredSession, recordActivity, sessionView } from './session-policy.js';

export function createApp(auth: Pick<Auth, 'handler'>, config: Pick<ServerConfig, 'APP_ORIGIN'> & Partial<Pick<ServerConfig, 'BETTER_AUTH_SECRET'>>, accounts?: { auth: Auth; db: Database }, bytePilot?: BytePilotConfig) {
  const app = new Hono();
  app.use('*', secureHeaders());
  app.use('/api/*', async (c, next) => { c.header('Cache-Control', 'no-store'); await next(); });
  app.use('/api/*', async (c, next) => bodyLimit({ maxSize: c.req.path.startsWith('/api/student/progress/') || c.req.path === '/api/student/adventure' ? 1024 * 1024 : /^\/api\/manage\/classes\/[^/]+\/students\/import$/.test(c.req.path) ? 64 * 1024 : 16 * 1024, onError: c => c.json({ error: 'Payload too large' }, 413) })(c, next));
  app.use('/api/*', async (c, next) => {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(c.req.method)) {
      if (c.req.header('Origin') !== config.APP_ORIGIN || c.req.header('Sec-Fetch-Site') === 'cross-site') {
        return c.json({ error: 'Forbidden' }, 403);
      }
    }
    await next();
  });
  app.get('/api/health', c => c.json({ status: 'ok', phase: 'foundation' }));
  if (accounts) {
    app.use('/api/*', async (c, next) => {
      const actor = await accounts.auth.api.getSession({ headers: c.req.raw.headers });
      if (actor?.session && expiredSession(actor)) {
        await accounts.db.delete(sessionTable).where(eq(sessionTable.id, actor.session.id));
        if (c.req.path === '/api/session') return c.json(null);
        if (!['/api/auth/sign-in/email', '/api/auth/sign-out', '/api/student/login'].includes(c.req.path)) return c.json({ code: 'SESSION_EXPIRED' }, 401);
      }
      await next();
    });
    app.get('/api/session', async c => {
      const actor = await accounts.auth.api.getSession({ headers: c.req.raw.headers });
      return c.json(actor ? sessionView(actor) : null);
    });
    app.post('/api/session/activity', async c => {
      const actor = await accounts.auth.api.getSession({ headers: c.req.raw.headers });
      if (!actor || expiredSession(actor)) return c.json({ code: 'SESSION_EXPIRED' }, 401);
      if (actor.user.principalKind === 'adult' && !await recordActivity(accounts.db, actor)) return c.json({ code: 'SESSION_EXPIRED' }, 401);
      return c.json({ active: true });
    });
  }
  const classrooms = Boolean(accounts && config.BETTER_AUTH_SECRET);
  app.get('/api/capabilities', c => c.json({ adultAccounts: Boolean(accounts), classroomLogin: classrooms, classManagement: classrooms, learnerManagement: classrooms, pdfCards: classrooms, cloudProgress: classrooms, homeLearning: classrooms }));
  // Deliberate allowlist. Do not mount all Better Auth routes before adult/learner guards,
  // mail delivery and persistent classroom throttling are integrated and tested.
  app.get('/api/auth/get-session', async c => {
    if (accounts) {
      const actor = await accounts.auth.api.getSession({ headers: c.req.raw.headers });
      if (actor?.user.principalKind === 'learner') return c.json({ user: { id: actor.user.id, name: actor.user.name, principalKind: 'learner' } });
    }
    return auth.handler(c.req.raw);
  });
  app.post('/api/auth/sign-out', c => auth.handler(c.req.raw));
  if (accounts) {
    app.post('/api/auth/two-factor/enable', async c => {
      const session = await accounts.auth.api.getSession({ headers: c.req.raw.headers });
      if (!session) return c.json({ error: 'Sign in to continue' }, 401);
      if (session.user.principalKind !== 'adult' || !session.user.emailVerified) return c.json({ error: 'Verified adult account required' }, 403);
      return auth.handler(c.req.raw);
    });
    for (const path of ['/sign-up/email', '/sign-in/email', '/request-password-reset', '/send-verification-email', '/reset-password', '/two-factor/verify-totp', '/two-factor/verify-backup-code']) {
      app.post(`/api/auth${path}`, c => auth.handler(c.req.raw));
    }
    app.get('/api/auth/verify-email', c => auth.handler(c.req.raw));
    app.get('/api/auth/reset-password/:token', c => auth.handler(c.req.raw));
    app.route('/api/account', createAccountRoutes(accounts.auth, accounts.db));
    if (config.BETTER_AUTH_SECRET) {
      const classroomConfig = { APP_ORIGIN: config.APP_ORIGIN, BETTER_AUTH_SECRET: config.BETTER_AUTH_SECRET };
      app.route('/api/manage', createClassroomRoutes(accounts.auth, accounts.db, classroomConfig));
      app.route('/api/schools', createSchoolRoutes(accounts.auth, accounts.db, classroomConfig));
      app.route('/api/family', createFamilyRoutes(accounts.auth, accounts.db, classroomConfig));
      app.route('/api/byte', createByteRoutes(accounts.auth, accounts.db, config.BETTER_AUTH_SECRET, bytePilot));
      app.route('/api/student', createStudentRoutes(accounts.auth, accounts.db, classroomConfig));
      app.route('/api/student/progress', createProgressRoutes(accounts.auth, accounts.db, classroomConfig));
      app.route('/api/student/adventure', createAdventureRoutes(accounts.auth, accounts.db, classroomConfig));
    }
  }
  app.notFound(c => c.json({ error: 'Not found' }, 404));
  app.onError((error, c) => 'getResponse' in error && typeof error.getResponse === 'function' ? error.getResponse() : c.json({ error: 'Request failed' }, 500));
  return app;
}
