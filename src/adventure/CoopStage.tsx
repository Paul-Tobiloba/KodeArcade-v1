// Stage for Lucky Coop (Code Explorers, repeat until). Lucky stands on her nest; each lay spins
// the lucky reel above the basket and drops 1, 2 or 3 eggs in. A sign says how full the basket
// must be; the cart counts carried baskets. Day chips show which day's luck is playing.
// This file only draws: the screen decides what is happening.
import LuckyHen from './LuckyHen';
import type { CoopLevel } from './types';

const W = 960, H = 640, GROUND = 540, BASKET = 520, CART = 790;
const FONT = 'Fredoka, sans-serif';

export type CoopView = {
  day: number;
  eggs: number;
  carried: number;
  /** The lucky reel above the basket: spinning, or showing what Lucky just laid. */
  reel: { spinning: boolean; n: number | null };
  /** The repeat-until check, like "eggs > 5", and whether the loop stops here. */
  check: { text: string; done: boolean } | null;
  /** A basket on its way to the cart (f from 0 to 1). */
  carrying: { eggs: number; f: number } | null;
  oops: boolean;
};
export const freshCoop = (level: CoopLevel): CoopView => ({ day: 0, eggs: level.days[0].start ?? 0, carried: 0, reel: { spinning: false, n: null }, check: null, carrying: null, oops: false });

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const Egg = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx="10" ry="13" fill="#fffaf0" stroke="#b9a47a" strokeWidth="2.5" /><ellipse cx="-3" cy="-5" rx="3" ry="4" fill="#fff" /></g>;
/** Eggs piled in a basket: up to 14 drawn, in rows. */
const pile = (n: number) => Array.from({ length: Math.min(n, 14) }, (_, k) => { const row = Math.floor(k / 5), col = k % 5; return [(col - 2) * 20 + (row % 2) * 10, -row * 16] as const; });

function Basket({ x, eggs, need, oops }: { x: number; eggs: number; need: number; oops: boolean }) {
  const full = eggs >= need;
  return <g transform={`translate(${x} ${GROUND})`}>
    {pile(eggs).map(([ex, ey], k) => <Egg key={k} x={ex} y={-44 + ey} />)}
    <path d="M-70 -40h140l-14 50h-112z" fill={oops ? '#d9826b' : '#c98a4a'} stroke="#6b3f17" strokeWidth="5" strokeLinejoin="round" />
    {[-50, -25, 0, 25, 50].map(bx => <path key={bx} d={`M${bx} -40l${bx * -.15} 50`} stroke="#8a5a2b" strokeWidth="3" />)}
    <path d="M-70 -24h140M-66 -8h132" stroke="#8a5a2b" strokeWidth="3" />
    <g transform="translate(0 40)"><rect x="-58" y="-16" width="116" height="34" rx="12" fill={full ? '#dff7e3' : '#fff'} stroke="#3d3a52" strokeWidth="3.5" />
      <text y="9" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" fill="#3d3a52">eggs: {eggs}</text></g>
  </g>;
}

function Backdrop({ level }: { level: CoopLevel }) {
  return <svg className="adv-reef-bg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
    <defs><linearGradient id="coop-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={GROUND}><stop offset="0" stopColor="#6fc3f0" /><stop offset="1" stopColor="#d8f1ff" /></linearGradient></defs>
    <rect x={-2000} y={-2000} width={W + 4000} height={2000 + GROUND} fill="url(#coop-sky)" />
    <circle cx="840" cy="80" r="44" fill="#ffe28c" />
    {[[140, 90], [420, 60], [640, 120]].map(([x, y], k) => <g key={k} fill="#fff" opacity=".9"><ellipse cx={x} cy={y} rx="46" ry="18" /><ellipse cx={x + 30} cy={y - 10} rx="30" ry="16" /></g>)}
    <path d={`M-2000 ${GROUND - 60}H0q200 -70 420 -20t540 -10H${W + 2000}V${H + 2000}H-2000z`} fill="#8fd16a" />
    <path d={`M-2000 ${GROUND}H${W + 2000}V${H + 2000}H-2000z`} fill="#6fb84e" />
    <path d={`M-2000 ${GROUND + 2}H${W + 2000}`} stroke="#4f9a3a" strokeWidth="5" />
    {/* the coop */}
    <g transform={`translate(70 ${GROUND})`}>
      <rect x="0" y="-200" width="150" height="200" fill="#e8564a" stroke="#7a2a22" strokeWidth="5" />
      <path d="M-14 -196l89 -70l89 70z" fill="#8a2a22" stroke="#5c1a14" strokeWidth="5" strokeLinejoin="round" />
      <path d="M45 0v-80a30 30 0 0 1 60 0v80z" fill="#5c1a14" />
      <path d="M20 -170h40v40h-40zM90 -170h40v40h-40z" fill="#fff3c4" stroke="#7a2a22" strokeWidth="4" />
    </g>
    {/* fence */}
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={600 + k * 64} y={GROUND - 70} width="14" height="70" rx="3" fill="#f3e6c4" stroke="#8a7a5a" strokeWidth="3" />)}
    <path d={`M590 ${GROUND - 54}h380M590 ${GROUND - 26}h380`} stroke="#f3e6c4" strokeWidth="10" /><path d={`M590 ${GROUND - 54}h380M590 ${GROUND - 26}h380`} stroke="#8a7a5a" strokeWidth="2" opacity=".5" />
    {/* nest */}
    <ellipse cx="340" cy={GROUND + 6} rx="80" ry="18" fill="#e3c26a" stroke="#a8862f" strokeWidth="4" />
    {/* the need sign */}
    <g transform={`translate(${BASKET} ${GROUND - 250})`}>
      <path d="M0 40v120" stroke="#8a5a2b" strokeWidth="8" />
      <rect x="-82" y="-10" width="164" height="54" rx="12" fill="#f3e6c4" stroke="#5c3a1e" strokeWidth="4" />
      <text y="26" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="22" fill="#3d2410">Fill to {level.need}+</text>
    </g>
  </svg>;
}

export default function CoopStage({ level, view }: { level: CoopLevel; view: CoopView }) {
  const many = level.days.length > 1;
  return <div className="adv-reef" role="img" aria-label={`Lucky the Hen. The basket needs at least ${level.need} eggs.${level.baskets ? ` Carry ${level.baskets} basket${level.baskets === 1 ? '' : 's'} to the cart.` : ''}`}><div className="adv-reef-scene">
    <Backdrop level={level} />
    <div className="adv-coop-hen" style={{ left: pct(250, W), top: pct(GROUND - 330, H), width: pct(180, W), height: pct(340, H) }}><LuckyHen whole className="adv-coop-hen-art" /></div>
    <svg className="adv-reef-drop" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {/* day chips */}
      {many && <g transform="translate(24 24)">{level.days.map((_, d) => <g key={d} transform={`translate(${d * 104} 0)`}><rect width="96" height="38" rx="19" fill={d === view.day ? '#ffe28c' : d < view.day ? '#dff7e3' : '#fff'} stroke="#3d3a52" strokeWidth="3" /><text x="48" y="26" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="19" fill="#3d3a52">{d < view.day ? '✓ ' : ''}Day {d + 1}</text></g>)}</g>}
      {/* the lucky reel */}
      <g transform={`translate(${BASKET} ${GROUND - 150})`}>
        <rect x="-36" y="-36" width="72" height="62" rx="12" fill="#c2304a" stroke="#6b1424" strokeWidth="4" />
        <rect x="-26" y="-28" width="52" height="46" rx="7" fill="#fff8e6" />
        <text className={view.reel.spinning ? 'adv-coop-spin' : undefined} y="6" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="34" fill="#c2304a">{view.reel.spinning ? '?' : view.reel.n === null ? '·' : `+${view.reel.n}`}</text>
      </g>
      {view.check && <g transform={`translate(${BASKET + 150} ${GROUND - 110})`}>
        <rect x="-74" y="-26" width="148" height="46" rx="14" fill={view.check.done ? '#dff7e3' : '#ffe1e1'} stroke="#3d3a52" strokeWidth="3.5" />
        <text y="6" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="21" fill="#3d3a52">{view.check.text} {view.check.done ? '✓ stop' : '✗ lay'}</text>
      </g>}
      <Basket x={BASKET} eggs={view.eggs} need={level.need} oops={view.oops} />
      {level.baskets > 0 && <g transform={`translate(${CART} ${GROUND})`}>
        <rect x="-74" y="-70" width="148" height="56" rx="8" fill="#5f8fd6" stroke="#24476b" strokeWidth="5" />
        {Array.from({ length: Math.min(view.carried, 3) }, (_, k) => <g key={k} transform={`translate(${(k - 1) * 40} -82)`}><path d="M-18 0h36l-5 14h-26z" fill="#c98a4a" stroke="#6b3f17" strokeWidth="3" /><Egg x={-6} y={-6} s={.6} /><Egg x={6} y={-6} s={.6} /></g>)}
        <circle cx="-44" cy="-8" r="16" fill="#3d3a52" /><circle cx="44" cy="-8" r="16" fill="#3d3a52" />
        <text y="-34" textAnchor="middle" fontFamily={FONT} fontWeight="700" fontSize="20" fill="#fff">{view.carried} / {level.baskets}</text>
      </g>}
      {view.carrying && <g transform={`translate(${BASKET + (CART - BASKET) * view.carrying.f} ${GROUND - 60 - Math.sin(view.carrying.f * Math.PI) * 60})`}><path d="M-30 0h60l-8 22h-44z" fill="#c98a4a" stroke="#6b3f17" strokeWidth="4" /><Egg x={-10} y={-8} s={.8} /><Egg x={10} y={-8} s={.8} /></g>}
    </svg>
  </div></div>;
}
