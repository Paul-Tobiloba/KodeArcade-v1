// Stage for Luna's Potion Tower (Code Explorers, comparing numbers). Visitors queue in front of
// the tower holding star cards; Luna brews at her window and the potion flies to the visitor at
// the front. The spell board says which potion each card needs. This file only draws.
import { CastActor, type HeroCue, type HeroMood } from './RiveHero';
import LunaCard from './LunaCat';
import type { Potion, TowerLevel, Visitor } from './types';

const W = 960, H = 640, SPOT = 500, GROUND = 566, GAP = 150, ACTOR = 150, CAULDRON = 700;
const FONT = 'Fredoka, sans-serif';
export const POTION_COLOR: Record<Potion, [string, string]> = { gold: ['#f6c445', '#a87a00'], silver: ['#d5dcea', '#6b7590'], ruby: ['#e8455a', '#8a1f2e'] };

export type TowerView = {
  at: number;
  moods: HeroMood[];
  cues: ({ name: HeroCue; key: number } | undefined)[];
  gone: boolean[];
  /** The potion each visitor was given, shown in its paws. */
  held: (Potion | null)[];
  /** A potion on its way from the cauldron to the front visitor (f from 0 to 1). */
  flying: { potion: Potion; f: number } | null;
  /** The check being made, like "7 > 5", and whether it is true. */
  check: { text: string; yes: boolean } | null;
  glow: number;
};
export const freshTower = (level: TowerLevel): TowerView => ({ at: 0, moods: level.visitors.map(() => 'normal'), cues: level.visitors.map(() => undefined), gone: level.visitors.map(() => false), held: level.visitors.map(() => null), flying: null, check: null, glow: 0 });

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Bottle({ potion, x = 0, y = 0, s = 1 }: { potion: Potion; x?: number; y?: number; s?: number }) {
  const [fill, dark] = POTION_COLOR[potion];
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-6" y="-30" width="12" height="10" rx="2" fill="#b98a5a" stroke="#5c3a1e" strokeWidth="2.5" />
    <path d="M-6 -20h12v6q14 6 14 20a20 20 0 0 1 -40 0q0 -14 14 -20z" fill={fill} stroke={dark} strokeWidth="3" strokeLinejoin="round" />
    <path d="M-9 -2q-3 6 0 12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" fill="none" />
  </g>;
}

function Backdrop({ level }: { level: TowerLevel }) {
  return <svg className="adv-reef-bg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <defs><linearGradient id="tower-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={GROUND}><stop offset="0" stopColor="#140d36" /><stop offset=".6" stopColor="#2f2170" /><stop offset="1" stopColor="#5a3d9e" /></linearGradient></defs>
    <rect x={-2000} y={-2000} width={W + 4000} height={2000 + GROUND + 20} fill="url(#tower-sky)" />
    {[[60, 40], [180, 90], [300, 30], [420, 120], [90, 200], [540, 60], [250, 170], [620, 150], [-300, 80], [1200, 60], [1300, 200]].map(([x, y], k) => <circle key={k} className="adv-tower-twinkle" cx={x} cy={y} r={k % 3 ? 2.2 : 3.4} fill="#fff6c4" style={{ animationDelay: `${(k % 5) * .6}s` }} />)}
    <circle cx="430" cy="90" r="40" fill="#fff6c4" /><circle cx="446" cy="80" r="36" fill="#2a1d64" />
    {/* hills and path */}
    <path d={`M-2000 ${GROUND - 40}H0q160 -60 320 -10t300 -20q120 -30 340 10H${W + 2000}V${H + 2000}H-2000z`} fill="#2b5a4a" />
    <path d={`M-2000 ${GROUND}H${W + 2000}V${H + 2000}H-2000z`} fill="#3f7a5c" />
    <path d={`M-2000 ${GROUND + 8}H${W + 2000}`} stroke="#6fae7a" strokeWidth="6" />
    <path d={`M-2000 ${GROUND + 34}H${CAULDRON - 120}`} stroke="#c9b48a" strokeWidth="26" strokeLinecap="round" opacity=".55" />
    {/* the tower */}
    <path d={`M760 ${GROUND + 20}V120h200V${GROUND + 20}z`} fill="#6b6688" stroke="#3d3a52" strokeWidth="5" />
    {Array.from({ length: 9 }, (_, r) => <path key={r} d={`M760 ${150 + r * 46}h200`} stroke="#58546f" strokeWidth="3" />)}
    <path d="M740 130l120 -110l120 110z" fill="#3b2d6e" stroke="#241a4a" strokeWidth="5" strokeLinejoin="round" />
    <path d="M860 20v-24" stroke="#f6c445" strokeWidth="5" strokeLinecap="round" /><circle cx="860" cy="-8" r="7" fill="#f6c445" />
    <path d="M790 330v-110a70 70 0 0 1 140 0v110z" fill="#1d1640" stroke="#3d3a52" strokeWidth="6" />
    <rect x="780" y="326" width="160" height="16" rx="5" fill="#8a85a8" stroke="#3d3a52" strokeWidth="4" />
    {/* shelf of potions */}
    <rect x="782" y="420" width="156" height="10" rx="3" fill="#8a5a2b" stroke="#4a2f14" strokeWidth="3" />
    {(['gold', 'silver', 'ruby'] as Potion[]).map((p, k) => <Bottle key={p} potion={p} x={812 + k * 48} y={404} s={.8} />)}
    {/* cauldron */}
    <g transform={`translate(${CAULDRON} ${GROUND})`}>
      <path d="M-30 4l-12 14M30 4l12 14" stroke="#241a4a" strokeWidth="7" strokeLinecap="round" />
      <path d="M-56 -50h112q4 50 -26 60h-60q-30 -10 -26 -60z" fill="#2c2840" stroke="#141022" strokeWidth="5" strokeLinejoin="round" />
      <ellipse cy="-50" rx="58" ry="12" fill="#5fe3a0" stroke="#141022" strokeWidth="5" />
      <g className="adv-tower-bubbles" fill="#9ff5c8"><circle cx="-18" cy="-62" r="7" /><circle cx="10" cy="-70" r="5" /><circle cx="26" cy="-60" r="6" /></g>
    </g>
    {/* the spell board */}
    <g transform="translate(26 26)">
      <rect width="250" height={58 + level.board.length * 50} rx="14" fill="#f3e6c4" stroke="#5c3a1e" strokeWidth="5" />
      <text x="125" y="36" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="24" fill="#5c3a1e">Spell board</text>
      {level.board.map(([when, potion], k) => <g key={k} transform={`translate(18 ${64 + k * 50})`}>
        <text y="24" fontFamily={FONT} fontWeight="700" fontSize="21" fill="#3d2410">{when === 'otherwise' ? 'otherwise' : `★ ${when}`}</text>
        <text x="168" y="24" fontFamily={FONT} fontWeight="700" fontSize="21" fill="#3d2410">→</text>
        <Bottle potion={potion} x={204} y={20} s={.62} />
      </g>)}
    </g>
  </svg>;
}

/** The card a visitor holds up: its number of stars, and during a check the comparison itself. */
function Card({ stars, check }: { stars: number; check: TowerView['check'] }) {
  return <svg className="adv-tower-card" viewBox="-70 -46 140 92" aria-hidden="true">
    <rect x="-62" y="-40" width="124" height="66" rx="14" fill={check ? (check.yes ? '#dff7e3' : '#ffe1e1') : '#fff'} stroke="#2a1d64" strokeWidth="4" />
    <path d="M-8 26l8 12l8 -12z" fill="#2a1d64" />
    {check ? <text y="4" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="26" fill="#2a1d64">{check.text} {check.yes ? '✓' : '✗'}</text>
      : <><path d="M-34 -18l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" fill="#f6c445" stroke="#a87a00" strokeWidth="2.5" strokeLinejoin="round" transform="translate(4 6)" /><text x="16" y="8" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="36" fill="#2a1d64">{stars}</text></>}
  </svg>;
}

function VisitorArt({ animal, mood, cue }: { animal: Visitor; mood: HeroMood; cue?: { name: HeroCue; key: number } }) {
  const board = `Customer${cap(animal)}`;
  return <CastActor file="customers" artboard={board} stateMachine="CustomerState" mood={mood} cue={cue} className="adv-tower-actor-art"
    drawing={<img className="adv-rive-fallback" src={`/rive/adventure/fallback/customers/${board}-${mood}.svg`} alt="" draggable={false} />} />;
}

export default function TowerStage({ level, view }: { level: TowerLevel; view: TowerView }) {
  return <div className="adv-reef" role="img" aria-label={`Spell board: ${level.board.map(([w, p]) => `${w}, ${p}`).join('; ')}. Visitors hold ${level.visitors.map(v => v.stars).join(', ')} stars.`}><div className="adv-reef-scene">
    <Backdrop level={level} />
    <div className="adv-tower-luna" style={{ left: pct(800, W), top: pct(196, H), width: pct(120, W) }}><LunaCard glow={view.glow} className="adv-tower-luna-art" /></div>
    {level.visitors.map((v, i) => {
      const k = i - view.at, gone = view.gone[i];
      if (!gone && k > 4) return null;
      const x = gone ? SPOT + 230 : SPOT - k * GAP;
      return <div key={i} className="adv-tower-actor" style={{ left: pct(x - ACTOR / 2, W), top: pct(GROUND - ACTOR, H), width: pct(ACTOR, W), transform: `scale(${k > 0 ? .82 : 1})`, opacity: gone ? 0 : 1 }}>
        {!gone && <Card stars={v.stars} check={k === 0 ? view.check : null} />}
        <VisitorArt animal={v.animal} mood={view.moods[i]} cue={view.cues[i]} />
        {view.held[i] && <svg className="adv-tower-held" viewBox="-30 -36 60 66" aria-hidden="true"><Bottle potion={view.held[i]!} /></svg>}
      </div>;
    })}
    {view.flying && <svg className="adv-reef-drop" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {(() => { const f = view.flying.f, x = CAULDRON + (SPOT + 40 - CAULDRON) * f, y = GROUND - 70 - Math.sin(f * Math.PI) * 120 + f * -20; return <Bottle potion={view.flying.potion} x={x} y={y} s={1.1} />; })()}
    </svg>}
  </div></div>;
}
