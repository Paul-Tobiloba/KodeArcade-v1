// Little Coders plans: a list of arrow tiles and Repeat boxes. Saved as short text, like
// "R [3 UR R] R", and flattened into the arrows the hero actually takes.
import type { Arrow, Step } from './types';

export const LOOP = { min: 2, max: 5, body: 4 } as const;
const ARROWS = new Set(['R', 'L', 'UR', 'UL', 'U', 'D', 'G', 'Y']);

export function parseSteps(code: string): Step[] {
  const out: Step[] = [], toks = code.trim().split(/\s+/).filter(Boolean);
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.startsWith('[')) {
      const n = Math.max(LOOP.min, Math.min(LOOP.max, Number(t.slice(1)) || LOOP.min)), body: Arrow[] = [];
      while (++k < toks.length && toks[k] !== ']') if (ARROWS.has(toks[k]) && body.length < LOOP.body) body.push(toks[k] as Arrow);
      out.push({ loop: n, body });
    } else if (ARROWS.has(t)) out.push(t as Arrow);
  }
  return out;
}
export const serialize = (steps: Step[]) => steps.map(s => typeof s === 'string' ? s : `[${s.loop} ${s.body.join(' ')} ]`).join(' ');
/** How many tiles the plan uses: each arrow is one, each Repeat box is one plus what is inside. */
export const tileCount = (steps: Step[]) => steps.reduce((n, s) => n + (typeof s === 'string' ? 1 : 1 + s.body.length), 0);
/** The arrows in the order the hero takes them, and which plan tile each one came from ("3" or "2.1"). */
export function flatten(steps: Step[]): { arrows: Arrow[]; slots: string[] } {
  const arrows: Arrow[] = [], slots: string[] = [];
  steps.forEach((s, k) => {
    if (typeof s === 'string') { arrows.push(s); slots.push(String(k)); }
    else for (let r = 0; r < s.loop; r++) s.body.forEach((a, j) => { arrows.push(a); slots.push(`${k}.${j}`); });
  });
  return { arrows, slots };
}
