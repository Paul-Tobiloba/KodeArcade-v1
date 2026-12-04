// Where Adventure progress lives. A logged-in student's progress is saved to their account
// (/api/student/adventure), a moment after each change; the server merges saves, so play on
// another device is never lost (shared/adventure.ts). Anyone else plays with progress saved in
// this browser, as before.
// On a shared computer the two never mix: a student never sees the browser's guest progress,
// and guests never see a student's. Changes that could not reach the account yet are kept in a
// browser copy for that student only, and sent the next time they can be.
import { useEffect, useRef, useState } from 'react';
import { useAccountSession } from '../SessionProvider';
import { accountRequest, AccountError } from '../account-api';
import { mergeAdventure, type AdventureDocument } from '../../shared/adventure';
import { ADVENTURE_KEY, emptyAdventure, readAdventure, type AdventureSave } from './save';

/** checking: finding out who is playing. loading: fetching the student's progress. */
export type SaveStatus = 'checking' | 'loading' | 'browser' | 'account' | 'saving' | 'offline';
type Snapshot = { revision: number; document: AdventureDocument | null };

const SAVE_DELAY = 900, RETRY = 15000;
/** Unsent changes for one student, kept until they reach the account. */
export const pendingKey = (userId: string) => `${ADVENTURE_KEY}:pending:${userId}`;
const readStore = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const writeStore = (key: string, value: string | null) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch { /* Private mode: this visit only. */ } };

export function useAdventureSave(known: { id: string }[]) {
  const { session, loading } = useAccountSession();
  const student = session?.user.principalKind === 'learner' ? session.user.id : null;
  // A blank placeholder until we know who is playing. It is never written anywhere: writing it
  // before the real progress loads would wipe that progress.
  const [blank] = useState<AdventureSave>(emptyAdventure);
  const [save, setSaveState] = useState<AdventureSave>(blank);
  const [status, setStatus] = useState<SaveStatus>('checking');
  const mode = useRef<{ kind: 'none' } | { kind: 'browser' } | { kind: 'account'; userId: string }>({ kind: 'none' });
  const sent = useRef(''), timer = useRef<ReturnType<typeof setTimeout>>(undefined), busy = useRef(false), latest = useRef(save);
  const read = (document: unknown) => readAdventure(document ? JSON.stringify(document) : null, known);

  // Decide where progress lives, and load it, whenever who is playing changes.
  useEffect(() => {
    if (loading) return;
    clearTimeout(timer.current);
    if (!student) {
      mode.current = { kind: 'browser' };
      const local = readAdventure(readStore(ADVENTURE_KEY), known);
      latest.current = local; setSaveState(local); setStatus('browser');
      return;
    }
    let stale = false;
    mode.current = { kind: 'account', userId: student };
    const unsent = readAdventure(readStore(pendingKey(student)), known);
    latest.current = unsent; setSaveState(unsent); setStatus('loading');
    accountRequest<Snapshot>('student/adventure', undefined, AbortSignal.timeout(15000)).then(cloud => {
      if (stale) return;
      const merged = read(mergeAdventure(cloud.document, unsent));
      sent.current = JSON.stringify(read(cloud.document));
      latest.current = merged; setSaveState(merged);
      setStatus(JSON.stringify(merged) === sent.current ? 'account' : 'saving');
    }, () => { if (!stale) { sent.current = ''; setStatus('offline'); } });
    return () => { stale = true; };
  // `known` is the fixed list of levels.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, student]);

  // Send the student's progress to their account, merging back anything saved elsewhere.
  const flush = async () => {
    const where = mode.current;
    if (where.kind !== 'account' || busy.current) return;
    const document = latest.current, body = JSON.stringify(document);
    if (body === sent.current) { writeStore(pendingKey(where.userId), null); setStatus('account'); return; }
    busy.current = true; setStatus('saving');
    try {
      const result = await accountRequest<Snapshot>('student/adventure', { document }, AbortSignal.timeout(15000));
      if (mode.current.kind !== 'account' || mode.current.userId !== where.userId) return;
      const server = read(result.document);
      sent.current = JSON.stringify(server);
      // Fold in anything newer from another device, keeping changes made while this was sending.
      const next = read(mergeAdventure(server, latest.current));
      if (JSON.stringify(next) !== JSON.stringify(latest.current)) { latest.current = next; setSaveState(next); }
      if (JSON.stringify(latest.current) === sent.current) { writeStore(pendingKey(where.userId), null); setStatus('account'); }
      else timer.current = setTimeout(() => { void flush(); }, SAVE_DELAY);
    } catch (error) {
      setStatus('offline');
      if (!(error instanceof AccountError) || error.status !== 400) timer.current = setTimeout(() => { void flush(); }, RETRY);
    } finally { busy.current = false; }
  };

  // Keep every change: in the browser for guests; for students, a pending copy, then the account.
  const setSave = (update: (s: AdventureSave) => AdventureSave) => setSaveState(s => { const next = update(s); latest.current = next; return next; });
  useEffect(() => {
    const where = mode.current;
    if (save === blank) return;
    if (where.kind === 'browser') { writeStore(ADVENTURE_KEY, JSON.stringify(save)); return; }
    if (where.kind !== 'account' || status === 'loading') return;
    if (JSON.stringify(save) === sent.current) return;
    writeStore(pendingKey(where.userId), JSON.stringify(save));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { void flush(); }, SAVE_DELAY);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [save, status === 'loading']);
  useEffect(() => () => clearTimeout(timer.current), []);
  // Leaving the page: try once more, without waiting. The pending copy covers it if this fails.
  useEffect(() => {
    const leave = () => {
      const where = mode.current;
      if (where.kind !== 'account' || JSON.stringify(latest.current) === sent.current) return;
      try { void fetch('/api/student/adventure', { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ document: latest.current }) }).catch(() => undefined); } catch { /* The pending copy is still there. */ }
    };
    addEventListener('pagehide', leave);
    return () => removeEventListener('pagehide', leave);
  }, []);

  return { save, setSave, status, student: !!student };
}
