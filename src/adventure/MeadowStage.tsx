// Stage for Sobo's Meadow (Code Creators, maths operators). The animated meadow fills the
// stage; night falls between rounds. A sign holds the farmer's question, a board shows this
// round's numbers, and SOBO answers in a speech bubble. This file only draws.
import Sobo, { NatureMeadow } from './NatureScene';
import type { MeadowLevel } from './types';

const W = 960, H = 640;
const FONT = 'Fredoka, sans-serif';

export type MeadowView = {
  round: number;
  night: boolean;
  /** What SOBO is saying, and whether it was right (null while still working it out). */
  bubble: { text: string; ok: boolean | null } | null;
  talking: boolean;
};
export const freshMeadow = (): MeadowView => ({ round: 0, night: false, bubble: null, talking: false });

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
/** A little picture for each of the farmer's numbers. */
function Icon({ name }: { name: string }) {
  const sheep = (wool: string, face: string) => <g><g fill={wool} stroke="#6b6688" strokeWidth="2"><circle cx="-8" cy="0" r="9" /><circle cx="4" cy="-4" r="9" /><circle cx="10" cy="5" r="8" /><circle cx="-2" cy="7" r="8" /></g><ellipse cx="-16" cy="2" rx="6" ry="7" fill={face} /><path d="M-6 14v6M6 14v6" stroke="#3d3a52" strokeWidth="3" strokeLinecap="round" /></g>;
  if (name === 'white' || name === 'sheep') return sheep('#fff', '#3d3a52');
  if (name === 'black') return sheep('#4a4660', '#1d1a2b');
  if (name === 'hay') return <g><rect x="-16" y="-10" width="32" height="22" rx="4" fill="#e8c35a" stroke="#a8862f" strokeWidth="2.5" /><path d="M-16 -2h32M-16 6h32" stroke="#a8862f" strokeWidth="2" /></g>;
  if (name === 'pens') return <g stroke="#8a5a2b" strokeWidth="3.5" strokeLinecap="round"><path d="M-16 12v-22M0 12v-22M16 12v-22M-18 -4h36M-18 6h36" /></g>;
  if (name === 'apples') return <g><circle r="11" fill="#e8455a" stroke="#8a1f2e" strokeWidth="2.5" /><path d="M0 -10q2 -6 6 -8" stroke="#5c3a1e" strokeWidth="2.5" fill="none" /><path d="M2 -12q6 -4 10 0q-6 3 -10 0z" fill="#5fbf4a" /></g>;
  return <circle r="10" fill="#9fd37a" />;
}

export default function MeadowStage({ level, view }: { level: MeadowLevel; view: MeadowView }) {
  const round = level.rounds[view.round], many = level.rounds.length > 1;
  return <div className="adv-reef" role="img" aria-label={`${level.question} ${Object.entries(round).map(([k, v]) => `${k} is ${v}`).join(', ')}.`}>
    <NatureMeadow night={view.night} className="adv-meadow-bg" />
    <div className="adv-reef-scene">
      <svg className="adv-reef-drop" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {/* the farmer's question */}
        <g transform="translate(20 20)">
          <rect width="430" height="96" rx="16" fill="#fff8e6" stroke="#5c3a1e" strokeWidth="4" />
          <foreignObject x="16" y="10" width="398" height="78"><div className="adv-meadow-question">{level.question}</div></foreignObject>
        </g>
        {/* this round's numbers */}
        <g transform={`translate(20 ${136})`}>
          <rect width="210" height={24 + Object.keys(round).length * 54} rx="16" fill="#f3e6c4" stroke="#5c3a1e" strokeWidth="4" />
          {Object.entries(round).map(([k, v], i) => <g key={k} transform={`translate(0 ${16 + i * 54})`}>
            <g transform="translate(36 22)"><Icon name={k} /></g>
            <text x="64" y="30" fontFamily="ui-monospace, Consolas, monospace" fontWeight="700" fontSize="22" fill="#3d2410">{k}</text>
            <text x="190" y="31" textAnchor="end" fontFamily={FONT} fontWeight="700" fontSize="30" fill="#b5652b">{v}</text>
          </g>)}
        </g>
        {many && <g transform={`translate(${W - 20 - level.rounds.length * 104} 20)`}>{level.rounds.map((_, r) => <g key={r} transform={`translate(${r * 104} 0)`}><rect width="96" height="38" rx="19" fill={r === view.round ? '#ffe28c' : r < view.round ? '#dff7e3' : '#fff'} stroke="#3d3a52" strokeWidth="3" /><text x="48" y="26" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="18" fill="#3d3a52">{r < view.round ? '✓ ' : ''}Round {r + 1}</text></g>)}</g>}
        {view.bubble && <g transform="translate(470 330)">
          <path d="M0 0h250a20 20 0 0 1 20 20v60a20 20 0 0 1 -20 20h-60l30 34l-60 -34h-160a20 20 0 0 1 -20 -20v-60a20 20 0 0 1 20 -20z" fill={view.bubble.ok === null ? '#fff' : view.bubble.ok ? '#dff7e3' : '#ffe1e1'} stroke="#3d3a52" strokeWidth="4" transform="translate(-20 0)" />
          <text x="115" y="62" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="38" fill="#3d3a52">{view.bubble.text}{view.bubble.ok === null ? '' : view.bubble.ok ? ' ✓' : ' ✗'}</text>
        </g>}
      </svg>
      <div className="adv-meadow-sobo" style={{ left: pct(700, W), top: pct(380, H), width: pct(220, W), height: pct(250, H) }}><Sobo talking={view.talking} className="adv-meadow-sobo-art" /></div>
    </div>
  </div>;
}
