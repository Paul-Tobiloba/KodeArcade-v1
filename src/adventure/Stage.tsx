import type { Level, Point, Thing } from './types';
import { WORLD } from './runner';

export type Pose = Point & { heading: number };
export type Effect = 'bump' | 'splash' | 'cheer' | null;
const S = 10; // pixels per step: the play area is 600 x 600, drawn inside a city border
/** Painted Robot City art: a 3 x 2 sheet of 512px cells (paving, hedge, rock / pond, Byte, charging dock). */
export const SHEET = '/images/worlds/byte.png';
export const CELL = { paving: [0, 0], hedge: [1, 0], rock: [2, 0], pond: [0, 1], byte: [1, 1], dock: [2, 1] } as const;
export function Sprite({ cell, x, y, size, className }: { cell: keyof typeof CELL; x: number; y: number; size: number; className?: string }) {
  const [c, r] = CELL[cell];
  return <svg className={className} x={x} y={y} width={size} height={size} viewBox={`${c * 512 + 6} ${r * 512 + 6} 500 500`} overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>;
}
const tile = (id: string, cell: keyof typeof CELL, size: number, under: string) => <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse"><rect width={size} height={size} fill={under} /><Sprite cell={cell} x={0} y={0} size={size} /></pattern>;
/** The drawing's frame. The play area (0..600) sits inside a border of Robot City scenery. */
export const STAGE_VIEW = { x: -60, y: -110, w: 720, h: 750 };

function Tree({ x, y, r = 22, pine = false }: { x: number; y: number; r?: number; pine?: boolean }) {
  if (pine) return <g transform={`translate(${x} ${y})`}><ellipse cx="4" cy={r * .9} rx={r * .7} ry={r * .25} fill="#0b5e52" opacity=".3" /><path d={`M0 ${-r * 1.3}L${r * .8} ${r * .7}H${-r * .8}z`} fill="#1f8a73" /><path d={`M0 ${-r * 1.3}L${r * .4} ${-r * .3}H${-r * .2}z`} fill="#46c09a" /></g>;
  return <g transform={`translate(${x} ${y})`}><circle cx="4" cy="6" r={r} fill="#0b3f39" opacity=".22" /><circle r={r} fill="#239a7f" /><circle cx={-r * .27} cy={-r * .3} r={r * .5} fill="#4cc79f" /><circle cx={r * .3} cy={r * .25} r={r * .18} fill="#1d8268" /></g>;
}
/** Tree obstacles drawn as round painted bushes from the Robot City sheet. */
function Bush({ t }: { t: Thing }) {
  const r = 24, id = `adv-bush-${t.name}`;
  return <g transform={`translate(${t.x * S} ${t.y * S})`}>
    <ellipse cx="4" cy="10" rx={r + 2} ry={r - 4} fill="#0b3f39" opacity=".3" />
    <clipPath id={id}><circle r={r} /></clipPath>
    <g clipPath={`url(#${id})`}><Sprite cell="hedge" x={-r * 1.3} y={-r * 1.3} size={r * 2.6} /></g>
    <circle r={r} fill="none" stroke="#2d6e34" strokeWidth="3" />
  </g>;
}
function Crate({ t }: { t: Thing }) {
  return <g transform={`translate(${t.x * S - 25} ${t.y * S - 25})`}><rect x="5" y="7" width="50" height="50" rx="6" fill="#241259" opacity=".2" /><rect width="50" height="50" rx="6" fill="#d39446" stroke="#8a5a18" strokeWidth="3" /><rect x="6" y="6" width="38" height="38" rx="2" fill="none" stroke="#8a5a18" strokeWidth="3" /><path d="M7 7l36 36M43 7L7 43" stroke="#8a5a18" strokeWidth="3" /><rect x="3" y="3" width="44" height="6" rx="3" fill="#e8b46a" opacity=".7" /></g>;
}
function Cone({ t }: { t: Thing }) {
  return <g transform={`translate(${t.x * S} ${t.y * S})`}><ellipse cx="3" cy="22" rx="24" ry="6" fill="#241259" opacity=".18" /><rect x="-22" y="14" width="44" height="9" rx="4" fill="#241259" /><path d="M-6 -24h12l13 40h-38z" fill="#f26b5e" stroke="#241259" strokeWidth="3" strokeLinejoin="round" /><path d="M-10 -6h20M-14 6h28" stroke="#fff" strokeWidth="5" /></g>;
}
function Pond({ t }: { t: Thing }) {
  const r = WORLD.pondRadius * S;
  return <g transform={`translate(${t.x * S} ${t.y * S})`}><ellipse rx={r + 8} ry={r + 4} fill="#b8a98a" /><ellipse rx={r} ry={r - 4} fill="#4f8fe0" /><ellipse cy="-3" rx={r - 8} ry={r - 12} fill="#6fb0f2" /><path className="adv-ripple" d="M-14 -4q7-5 14 0t14 0" stroke="#d7ecff" strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
}
function Bolt({ t, gone }: { t: Thing; gone: boolean }) {
  return <g transform={`translate(${t.x * S} ${t.y * S})`}>
    {gone ? <g className="adv-burst" aria-hidden="true">
      <circle className="adv-burst-ring" r="20" fill="none" stroke="#f6c445" strokeWidth="5" />
      {[0, 60, 120, 180, 240, 300].map(a => <circle key={a} className="adv-burst-dot" r="4" fill="#ffe28c" style={{ ['--a' as string]: `${a}deg` }} />)}
      <text className="adv-burst-text" y="-8" textAnchor="middle">+1</text>
    </g> : <g>
      <ellipse cy="22" rx="14" ry="4" fill="#241259" opacity=".18" />
      <circle className="adv-glow" r="28" fill="#f6c445" />
      <g className="adv-bob">
        <circle r="18" fill="#fff8e1" stroke="#a16908" strokeWidth="3" />
        <path d="M3 -12L-8 3h8l-2 10 10-14h-8z" fill="#f6c445" stroke="#a16908" strokeWidth="1.5" strokeLinejoin="round" />
        <path className="adv-sparkle" d="M16 -20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" />
      </g>
    </g>}
  </g>;
}
function Dock({ t, lit, bolts }: { t: Thing; lit: number; bolts: number }) {
  const n = Math.max(1, Math.min(6, bolts)), full = lit >= n;
  return <g transform={`translate(${t.x * S} ${t.y * S})`}>
    <circle className="adv-glow" r="52" fill={full ? '#5fe3d0' : '#f6c445'} />
    <ellipse cy="30" rx="40" ry="10" fill="#241259" opacity=".22" />
    <g className={full ? 'adv-dock-ready' : undefined}><Sprite cell="dock" x={-56} y={-66} size={112} /></g>
    <g transform="translate(0 40)">{Array.from({ length: n }, (_, i) => <circle key={i} cx={(i - (n - 1) / 2) * 12} cy="0" r="4.5" fill={i < lit ? '#5fe3d0' : '#3b2a7a'} stroke="#241259" strokeWidth="2" />)}</g>
  </g>;
}
function Bridge({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const planks = Math.floor(h * S / 16), X = x * S, Y = y * S, W = w * S, H = h * S;
  return <g>
    <rect x={X + 4} y={Y + 6} width={W} height={H} rx="6" fill="#241259" opacity=".2" />
    <rect x={X} y={Y} width={W} height={H} rx="6" fill="#8a5a18" />
    {Array.from({ length: planks }, (_, i) => <rect key={i} x={X + 8} y={Y + 4 + i * 16} width={W - 16} height="11" rx="2" fill={i % 2 ? '#c98a3a' : '#d39446'} />)}
    <rect x={X - 3} y={Y} width="8" height={H} rx="4" fill="#5c3a0e" /><rect x={X + W - 5} y={Y} width="8" height={H} rx="4" fill="#5c3a0e" />
    {[Y, Y + H].map(py => <g key={py}><circle cx={X + 1} cy={py} r="6" fill="#5c3a0e" /><circle cx={X + W - 1} cy={py} r="6" fill="#5c3a0e" /></g>)}
  </g>;
}
function Building({ x, w, h, body, roof, lit = '#ffe28c', dark = '#6d5bc4' }: { x: number; w: number; h: number; body: string; roof: string; lit?: string; dark?: string }) {
  const cols = Math.max(2, Math.floor((w - 12) / 18)), rows = Math.max(1, Math.floor((h - 34) / 18));
  return <g transform={`translate(${x} ${-14 - h})`}>
    <rect x="6" y="8" width={w} height={h} rx="8" fill="#140c33" opacity=".25" />
    <rect width={w} height={h} rx="8" fill={body} /><rect width={w} height="16" rx="8" fill={roof} />
    {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => <rect key={`${r}-${c}`} className={(r * 7 + c * 3 + x) % 5 === 0 ? 'adv-window' : undefined} x={8 + c * ((w - 16) / cols) + 2} y={24 + r * 18} width={(w - 16) / cols - 4} height="11" rx="2" fill={(r + c + x) % 3 === 0 ? dark : lit} />))}
  </g>;
}
function Lamp({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><circle className="adv-glow" cy="-30" r="22" fill="#f6c445" /><rect x="-3" y="-28" width="6" height="30" rx="3" fill="#241259" /><circle cy="-30" r="7" fill="#ffe28c" stroke="#241259" strokeWidth="2" /></g>;
}
function Scenery() {
  return <g aria-hidden="true">
    <rect x={STAGE_VIEW.x} y={STAGE_VIEW.y} width={STAGE_VIEW.w} height={STAGE_VIEW.h} fill="#8fd9bf" />
    <rect x={STAGE_VIEW.x} y={STAGE_VIEW.y} width={STAGE_VIEW.w} height={STAGE_VIEW.h} fill="url(#adv-grass)" />
    <rect x={STAGE_VIEW.x} y={STAGE_VIEW.y} width={STAGE_VIEW.w} height="70" fill="#2a1f78" />
    <circle cx="560" cy="-80" r="16" fill="#fff3c4" opacity=".9" />
    <g fill="#fff" opacity=".6"><circle cx="20" cy="-96" r="2" /><circle cx="210" cy="-88" r="1.6" /><circle cx="420" cy="-100" r="2" /><circle cx="640" cy="-70" r="1.5" /></g>
    <Building x={-50} w={70} h={86} body="#4b36a8" roof="#8a74f0" />
    <Building x={30} w={58} h={60} body="#0f8f80" roof="#5fd6c4" lit="#e8fff9" dark="#0a5f56" />
    <Building x={98} w={76} h={96} body="#4b36a8" roof="#8a74f0" />
    <Building x={184} w={70} h={52} body="#e57a4f" roof="#f6a77f" lit="#fff3c4" dark="#b8502c" />
    <Building x={264} w={60} h={82} body="#352269" roof="#6d4aff" />
    <Building x={334} w={74} h={64} body="#0f8f80" roof="#5fd6c4" lit="#e8fff9" dark="#0a5f56" />
    <Building x={418} w={66} h={92} body="#4b36a8" roof="#8a74f0" />
    <Building x={494} w={72} h={56} body="#e57a4f" roof="#f6a77f" lit="#fff3c4" dark="#b8502c" />
    <Building x={576} w={78} h={80} body="#352269" roof="#6d4aff" />
    <rect x={STAGE_VIEW.x} y="-16" width={STAGE_VIEW.w} height="8" fill="#5c4a9c" opacity=".35" />
    {[60, 220, 380, 540].map(x => <Lamp key={x} x={x} y={-12} />)}
    {[[-32, 70], [-30, 250, 1], [-34, 420], [-28, 590, 1], [632, 110, 1], [630, 290], [634, 470, 1], [630, 610]].map(([x, y, p]) => <Tree key={`${x}-${y}`} x={x} y={y} r={20} pine={!!p} />)}
    {[[-40, 170], [640, 200], [-44, 520], [644, 540]].map(([x, y]) => <g key={`f${x}${y}`} transform={`translate(${x} ${y})`}><circle r="5" fill="#f26b5e" /><circle cx="9" cy="5" r="4" fill="#ffe28c" /><circle cx="-6" cy="8" r="4" fill="#fff" /></g>)}
  </g>;
}

/** Byte, the painted sprite from the Robot City sheet. He stays upright; the arrow ring shows where he faces. */
function Byte({ pose, effect, walking }: { pose: Pose; effect: Effect; walking: boolean }) {
  return <g transform={`translate(${pose.x * S} ${pose.y * S})`}>
    <ellipse cx="0" cy="30" rx="26" ry="8" fill="#241259" opacity=".25" />
    <g transform={`rotate(${pose.heading})`} aria-hidden="true">
      <circle r="54" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 9" opacity=".8" />
      <path className="adv-facing" d="M54 -14L78 0L54 14z" fill="#6d4aff" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    </g>
    <g className={`adv-byte${walking ? ' adv-byte-walk' : ''}${effect ? ` adv-byte-${effect}` : ''}`}>
      <Sprite cell="byte" x={-46} y={-56} size={92} />
    </g>
    {effect === 'bump' && <g className="adv-dizzy" transform="translate(0 -44)" aria-hidden="true">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -22) scale(.7)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    {effect === 'splash' && <g aria-hidden="true">{[-60, -30, 0, 30, 60, 150, 210].map(a => <circle key={a} className="adv-drop" r="6" fill="#bfe0ff" stroke="#3d7fd6" strokeWidth="2" style={{ ['--a' as string]: `${a - 90}deg` }} />)}</g>}
  </g>;
}

export default function Stage({ level, pose, collected, effect, ruler, trail, walking }: { level: Level; pose: Pose; collected: string[]; effect: Effect; ruler: { to: Point; steps: number } | null; trail: Point[]; walking: boolean }) {
  const bolts = level.things.filter(t => t.kind === 'bolt');
  const labelled = level.things.filter(t => (t.kind === 'bolt' && !collected.includes(t.name)) || t.kind === 'dock' || t.kind === 'bridge');
  const label = (t: Thing) => t.kind === 'bolt' && bolts.length === 1 ? 'bolt' : t.name;
  const path = [...trail, pose];
  return <svg className="adv-stage-svg" viewBox={`${STAGE_VIEW.x} ${STAGE_VIEW.y} ${STAGE_VIEW.w} ${STAGE_VIEW.h}`} role="img" aria-label={`${level.title}. Byte must ${level.goal.toLowerCase()}`}>
    <defs>
      {tile('adv-paving', 'paving', 100, '#cdb994')}
      {tile('adv-grass', 'hedge', 90, '#3f9a2e')}
      {tile('adv-water', 'pond', 70, '#2a8fb5')}
      <clipPath id="adv-plaza"><rect width="600" height="600" rx="12" /></clipPath>
    </defs>
    <Scenery />
    <rect x="-12" y="-12" width="624" height="624" rx="20" fill="#bfae86" />
    <rect x="-6" y="-6" width="612" height="612" rx="16" fill="#d9cba6" />
    <g clipPath="url(#adv-plaza)">
      <rect width="600" height="600" fill="url(#adv-paving)" />
      {level.water.map((w, i) => <g key={i}>
        <rect x={w.x * S} y={w.y * S - 8} width={w.w * S} height={w.h * S + 16} fill="#b8a98a" />
        <rect x={w.x * S} y={w.y * S - 3} width={w.w * S} height={w.h * S + 6} fill="#3d7fd6" />
        <rect x={w.x * S} y={w.y * S} width={w.w * S} height={w.h * S} fill="url(#adv-water)" />
        <path d={`M${w.x * S} ${w.y * S + 4}H${(w.x + w.w) * S}M${w.x * S} ${(w.y + w.h) * S - 4}H${(w.x + w.w) * S}`} stroke="#d7ecff" strokeWidth="2" strokeDasharray="14 10" opacity=".7" className="adv-flow" />
        <g className="adv-ripple" stroke="#d7ecff" strokeWidth="3" fill="none" strokeLinecap="round">{[0.08, 0.3, 0.55, 0.82].map((f, k) => <path key={f} d={`M${(w.x + w.w * f) * S} ${(w.y + w.h * (k % 2 ? .35 : .65)) * S}q12 -7 24 0t24 0`} />)}</g>
      </g>)}
      {level.things.filter(t => t.kind === 'pond').map(t => <Pond key={t.name} t={t} />)}
      {level.bridges.map((b, i) => <Bridge key={i} {...b} />)}
      {path.length > 1 && <polyline className="adv-trail" points={path.map(p => `${p.x * S},${p.y * S}`).join(' ')} fill="none" stroke="#6d4aff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 12" opacity=".55" />}
      {level.things.filter(t => t.kind === 'tree').map(t => <Bush key={t.name} t={t} />)}
      {level.things.filter(t => t.kind === 'crate').map(t => <Crate key={t.name} t={t} />)}
      {level.things.filter(t => t.kind === 'cone').map(t => <Cone key={t.name} t={t} />)}
      {level.things.filter(t => t.kind === 'dock').map(t => <Dock key={t.name} t={t} lit={collected.length} bolts={bolts.length} />)}
      {bolts.map(t => <Bolt key={t.name} t={t} gone={collected.includes(t.name)} />)}
      {ruler && <g className="adv-ruler" aria-hidden="true">
        <line x1={pose.x * S} y1={pose.y * S} x2={ruler.to.x * S} y2={ruler.to.y * S} stroke="#6d4aff" strokeWidth="4" strokeDasharray="2 10" strokeLinecap="round" />
        <circle cx={ruler.to.x * S} cy={ruler.to.y * S} r="9" fill="none" stroke="#6d4aff" strokeWidth="4" />
        <g transform={`translate(${Math.min(500, (pose.x + ruler.to.x) / 2 * S + 14)} ${(pose.y + ruler.to.y) / 2 * S})`}><rect x="0" y="-16" width={ruler.steps >= 10 ? 96 : 86} height="32" rx="16" fill="#6d4aff" stroke="#fff" strokeWidth="2" /><text x="13" y="6" fill="#fff" fontSize="16" fontWeight="700" fontFamily="ui-monospace, monospace">{ruler.steps} steps</text></g>
      </g>}
      {labelled.map(t => <text key={t.name} className="adv-label" x={t.x * S} y={t.y * S + (t.kind === 'dock' ? 52 : t.kind === 'bridge' ? 0 : 38)} textAnchor="middle">{label(t)}</text>)}
      {effect === 'splash' && <circle className="adv-splash" cx={pose.x * S} cy={pose.y * S} r={WORLD.pondRadius * S} />}
    </g>
    <Byte pose={pose} effect={effect} walking={walking} />
  </svg>;
}
