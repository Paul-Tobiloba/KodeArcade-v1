// Stage for Coral Reef (Code Explorers, variables). Hungry fish wait in a line; the one at the
// feeding spot under the feeder tube gets the pellets. The variable box on the left shows what
// each variable holds right now. This file only draws: the screen decides where things are.
import ReefFish, { type FishMood } from './ReefFish';
import type { ReefLevel } from './types';

const W = 960, H = 640, SPOT = 640, FISH_Y = 360, GAP = 170, FISH = 170, SAND = 540;
const FONT = 'Fredoka, sans-serif';

export type ReefView = {
  /** Index of the fish at the feeding spot. */
  at: number;
  vars: Record<string, number>;
  /** The variable that just changed, so the box can flash. */
  changed: { name: string; key: number } | null;
  /** Pellets falling from the feeder: how many, and how far they have fallen (0 to 1). */
  drop: { n: number; f: number } | null;
  moods: FishMood[];
  eats: number[];
  /** Fish that ate and swam away. */
  gone: boolean[];
};
export const freshReef = (level: ReefLevel): ReefView => ({ at: 0, vars: {}, changed: null, drop: null, moods: level.fish.map(() => 'hungry'), eats: level.fish.map(() => 0), gone: level.fish.map(() => false) });

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const Pellet = ({ x, y, r = 9 }: { x: number; y: number; r?: number }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill="#b5652b" stroke="#6b3412" strokeWidth="2.5" /><circle cx={-r * .3} cy={-r * .35} r={r * .32} fill="#e7a46a" /></g>;

function Backdrop() {
  // Drawn past the edges (overflow visible) so any spare room around the scene is still sea.
  return <svg className="adv-reef-bg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <defs>
      <linearGradient id="reef-water" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={SAND}><stop offset="0" stopColor="#3aa6d8" /><stop offset=".55" stopColor="#1d6fa8" /><stop offset="1" stopColor="#123f70" /></linearGradient>
      <linearGradient id="reef-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    </defs>
    <rect x={-2000} y={-2000} width={W + 4000} height={2000 + SAND + 40} fill="url(#reef-water)" />
    {[[120, 70], [330, 50], [520, 80], [760, 60]].map(([x, w], k) => <path key={k} d={`M${x} 0h${w}l${w * 1.6} ${H * .8}h-${w * 1.4}z`} fill="url(#reef-ray)" />)}
    {/* far rocks */}
    <path d={`M-2000 ${SAND - 46}H0q80 -70 170 -40q60 -60 150 -10q90 -40 160 20q100 -50 190 0q90 -60 170 -10q70 -30 120 10H${W + 2000}v200H-2000z`} fill="#1a4f7a" opacity=".7" />
    {/* sand */}
    <path d={`M-2000 ${SAND}H0q120 -22 240 -6t250 -4t240 -2t230 8H${W + 2000}V${H + 2000}H-2000z`} fill="#ecd59c" />
    <path d={`M-2000 ${SAND + 26}H0q160 -14 320 0t320 2t320 -4H${W + 2000}V${H + 2000}H-2000z`} fill="#dfc283" />
    {[[60, SAND + 44], [210, SAND + 64], [400, SAND + 40], [700, SAND + 60], [880, SAND + 36]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx="10" ry="4" fill="#c9a865" />)}
    {/* coral and weed, left */}
    <g transform={`translate(70 ${SAND + 10})`}><path d="M0 0c-6 -40 -30 -60 -22 -96M0 0c4 -46 24 -70 14 -118M0 0c12 -28 40 -40 44 -78" stroke="#ff7f6e" strokeWidth="13" fill="none" strokeLinecap="round" /><circle cx="-22" cy="-96" r="9" fill="#ff9f8e" /><circle cx="14" cy="-118" r="9" fill="#ff9f8e" /><circle cx="44" cy="-78" r="9" fill="#ff9f8e" /></g>
    <g className="adv-reef-weed" transform={`translate(160 ${SAND + 14})`}><path d="M0 0q-18 -50 4 -100t-6 -110" stroke="#3fbf7f" strokeWidth="12" fill="none" strokeLinecap="round" /><path d="M16 0q14 -40 -4 -80" stroke="#2f9f68" strokeWidth="10" fill="none" strokeLinecap="round" /></g>
    {/* coral, right */}
    <g transform={`translate(880 ${SAND + 12})`}><path d="M0 0v-70M0 -40l-26 -30M0 -54l24 -26M-26 -70v-22M24 -80v-18" stroke="#b06ad8" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
    <g className="adv-reef-weed" transform={`translate(800 ${SAND + 16})`}><path d="M0 0q16 -46 -2 -96t8 -90" stroke="#3fbf7f" strokeWidth="12" fill="none" strokeLinecap="round" /></g>
    <g transform={`translate(300 ${SAND + 18})`}><ellipse rx="44" ry="16" fill="#f6a7c1" /><ellipse cy="-8" rx="30" ry="12" fill="#ffc6d8" /></g>
    {/* the feeding spot */}
    <ellipse cx={SPOT} cy={SAND + 18} rx="86" ry="16" fill="#fff" opacity=".35" />
    <ellipse cx={SPOT} cy={SAND + 18} rx="86" ry="16" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="10 8" opacity=".8" />
    {/* feeder tube */}
 <rect x={SPOT - 26} y="-400" width="52" height="486" rx="10" fill="#e9f3fb" stroke="#24476b" strokeWidth="4" />
    <rect x={SPOT - 34} y="78" width="68" height="20" rx="8" fill="#f2c230" stroke="#24476b" strokeWidth="4" />
    <text x={SPOT} y="50" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="16" fill="#24476b">FOOD</text>
  </svg>;
}

/** Above each fish: how many pellets it wants, as a number and as dots. */
function Want({ n }: { n: number }) {
  const dots = Math.min(n, 8);
  return <svg className="adv-reef-want" viewBox="-60 -38 120 76" aria-hidden="true">
    <rect x="-56" y="-34" width="112" height="60" rx="18" fill="#fff" stroke="#24476b" strokeWidth="4" />
    <path d="M-8 26l8 10l8 -10z" fill="#fff" stroke="#24476b" strokeWidth="4" strokeLinejoin="round" />
    <rect x="-12" y="22" width="24" height="6" fill="#fff" />
    <text x="0" y="2" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="30" fill="#24476b">{n}</text>
    <g>{Array.from({ length: dots }, (_, k) => <circle key={k} cx={(k - (dots - 1) / 2) * 11} cy="16" r="4" fill="#b5652b" />)}</g>
  </svg>;
}

export default function ReefStage({ level, view }: { level: ReefLevel; view: ReefView }) {
  const names = level.variables;
  return <div className="adv-reef" role="img" aria-label={`${level.fish.length} hungry fish. They want ${level.fish.join(', ')} pellets.`}><div className="adv-reef-scene">
    <Backdrop />
    {/* the variable box: what each variable holds right now */}
    <div className="adv-reef-vars" style={{ left: pct(24, W), top: pct(24, H) }}>
      {names.map(n => <div key={`${n}-${view.changed?.name === n ? view.changed.key : 0}`} className={`adv-reef-var${view.changed?.name === n ? ' adv-reef-var-changed' : ''}`}>
        <span className="adv-reef-var-name">{n}</span>
        <strong className="adv-reef-var-value">{n in view.vars ? view.vars[n] : '?'}</strong>
      </div>)}
    </div>
    {level.fish.map((want, i) => {
      const k = i - view.at, gone = view.gone[i];
      const x = gone ? W + 120 : SPOT - k * GAP, small = k > 0 ? .78 : 1;
      if (!gone && k > 5) return null;
      return <div key={i} className={`adv-reef-fish${k === 0 && !gone ? ' adv-reef-front' : ''}${view.moods[i] === 'sad' ? ' adv-reef-sad' : ''}`} style={{ left: pct(x - FISH / 2, W), top: pct(FISH_Y - FISH / 2, H), width: pct(FISH, W), transform: `scale(${small})`, opacity: gone ? 0 : 1 }}>
        {!gone && view.moods[i] !== 'full' && <Want n={want} />}
        <ReefFish palette={i} mood={view.moods[i]} eat={view.eats[i]} className="adv-reef-fish-art" />
      </div>;
    })}
    {view.drop && <svg className="adv-reef-drop" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {Array.from({ length: Math.min(view.drop.n, 12) }, (_, k) => {
        const n = Math.min(view.drop!.n, 12), start = k / (n + 2), f = Math.max(0, Math.min(1, (view.drop!.f - start) / .45));
        return f > 0 ? <Pellet key={k} x={SPOT + ((k % 3) - 1) * 16} y={96 + f * (FISH_Y - 120)} /> : null;
      })}
    </svg>}
  </div></div>;
}
