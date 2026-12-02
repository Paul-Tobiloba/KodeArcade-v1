import { useEffect, useRef, useState } from 'react';
import type { Level, Point, Thing } from './types';
import { WORLD } from './runner';

export type Pose = Point & { heading: number };
export type Effect = 'bump' | 'splash' | 'cheer' | null;
const S = 10; // pixels per step: the play area is 600 x 600, set in a Robot City plaza
/** Painted Robot City art: a 3 x 2 sheet of 512px cells (paving, hedge, rock / pond, Byte, charging dock). */
export const SHEET = '/images/worlds/byte.png';
export const CELL = { paving: [0, 0], hedge: [1, 0], rock: [2, 0], pond: [0, 1], byte: [1, 1], dock: [2, 1] } as const;
export function Sprite({ cell, x, y, size, className }: { cell: keyof typeof CELL; x: number; y: number; size: number; className?: string }) {
  const [c, r] = CELL[cell];
  return <svg className={className} x={x} y={y} width={size} height={size} viewBox={`${c * 512 + 6} ${r * 512 + 6} 500 500`} overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>;
}
/** The drawn scene. The play area is 0..600; the camera always shows all of it plus a margin,
 *  and widens or heightens to the panel's shape so the scene fills it edge to edge. */
export const STAGE_VIEW = { x: -200, y: -60, w: 1000, h: 720 };
const FIT = 690; // smallest square the camera shows, centred on the play area
function camera(ratio: number) {
  const w = ratio >= 1 ? Math.max(FIT * ratio, Math.min(STAGE_VIEW.w, 720 * ratio)) : FIT, h = w / ratio;
  return `${300 - w / 2} ${300 - h / 2} ${w} ${h}`;
}
/* ---------- Robot City streets: a paved plaza between two roads, with buildings beyond ---------- */
const ROAD_L = [-100, -30], ROAD_R = [630, 700]; // x ranges of the two roads
const BLOCKS: { x: number; y: number; w: number; h: number; roof: string; wall: string; top: number }[] = [
  ...[[-230, 200], [-10, 200], [210, 190], [420, 190], [630, 200]].map(([y, h], i) => ({ x: -340, y, w: 218, h, roof: ['#5a46b8', '#2c9c8c', '#e2865c', '#46378f', '#2c9c8c'][i], wall: ['#3d2d8a', '#1b7366', '#b8603c', '#2e2266', '#1b7366'][i], top: i })),
  ...[[-180, 200], [40, 190], [250, 200], [470, 180], [670, 200]].map(([y, h], i) => ({ x: 722, y, w: 218, h, roof: ['#e2865c', '#46378f', '#2c9c8c', '#5a46b8', '#e2865c'][i], wall: ['#b8603c', '#2e2266', '#1b7366', '#3d2d8a', '#b8603c'][i], top: i + 2 })),
];
/** A building seen from above at a slight angle: its roof, plus the front wall with lit windows. */
function Block({ x, y, w, h, roof, wall, top }: (typeof BLOCKS)[number]) {
  const face = 34, rh = h - face, side = x < 0 ? 1 : -1, cx = x < 0 ? x + w - 70 : x + 70; // roof details sit near the street
  return <g>
    <rect x={x + 8} y={y + 10} width={w} height={h} rx="6" fill="#1d1f2e" opacity=".35" />
    <rect x={x} y={y + rh} width={w} height={face} fill={wall} />
    {Array.from({ length: Math.floor((w - 20) / 26) }, (_, k) => <rect key={k} className={(k + top) % 4 === 0 ? 'adv-window' : undefined} x={x + 14 + k * 26} y={y + rh + 8} width="16" height="13" rx="2" fill={(k + top) % 3 ? '#ffe28c' : '#8f86c2'} />)}
    <rect x={x} y={y} width={w} height={rh} rx="6" fill={roof} />
    <rect x={x + 6} y={y + 6} width={w - 12} height={rh - 12} rx="4" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="4" />
    {top % 4 === 0 && <g><rect x={cx - 26} y={y + 26} width="34" height="26" rx="4" fill="#d9dcea" stroke="#7d8197" strokeWidth="3" /><circle cx={cx - 9} cy={y + 39} r="8" fill="#9ea3b8" /><rect x={cx + 14} y={y + 70} width="24" height="20" rx="3" fill="#d9dcea" stroke="#7d8197" strokeWidth="3" /></g>}
    {top % 4 === 1 && <g>{[0, 1, 2].map(r => [0, 1].map(c => <rect key={`${r}${c}`} x={cx - 34 + c * 36} y={y + 22 + r * 28} width="32" height="22" rx="2" fill="#2c4f9e" stroke="#9fb8f0" strokeWidth="2" />))}</g>}
    {top % 4 === 2 && <g><rect x={cx - 40} y={y + 20} width="84" height={Math.min(96, rh - 40)} rx="8" fill="#5fb556" /><circle cx={cx - 20} cy={y + 44} r="14" fill="#3f9a3e" /><circle cx={cx + 18} cy={y + 60} r="17" fill="#4fae4a" /><circle cx={cx + 22} cy={y + 55} r="7" fill="#7fd16b" /></g>}
    {top % 4 === 3 && <g><circle cx={cx} cy={y + rh / 2} r="34" fill="#3a3d52" /><circle cx={cx} cy={y + rh / 2} r="26" fill="none" stroke="#f6c445" strokeWidth="4" /><text x={cx} y={y + rh / 2 + 10} textAnchor="middle" fill="#f6c445" fontSize="30" fontWeight="800" fontFamily="Fredoka, sans-serif">H</text></g>}
    <rect x={side > 0 ? x + w - 12 : x} y={y} width="12" height={rh} fill="#fff" opacity=".12" />
  </g>;
}
function Car({ x, y, down, color }: { x: number; y: number; down?: boolean; color: string }) {
  return <g transform={`translate(${x} ${y}) rotate(${down ? 180 : 0})`}>
    <rect x="-14" y="-24" width="32" height="54" rx="10" fill="#1d1f2e" opacity=".3" />
    <rect x="-16" y="-28" width="32" height="56" rx="10" fill={color} stroke="#1d1f2e" strokeWidth="2.5" />
    <rect x="-12" y="-16" width="24" height="12" rx="3" fill="#2a2f45" /><rect x="-12" y="12" width="24" height="8" rx="3" fill="#2a2f45" />
    <rect x="-11" y="-3" width="22" height="14" rx="3" fill="#fff" opacity=".25" />
    <circle cx="-10" cy="-26" r="3" fill="#fff7c2" /><circle cx="10" cy="-26" r="3" fill="#fff7c2" />
  </g>;
}
/** Street lamp from above: a warm pool of light around the lamp head. */
function Lamp({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}><circle className="adv-glow" r="30" fill="#ffe28c" /><circle r="9" fill="#ffe28c" stroke="#2a2f45" strokeWidth="3" /><circle r="3" fill="#fff" /></g>;
}
function Planter({ x, y, w = 76 }: { x: number; y: number; w?: number }) {
  return <g transform={`translate(${x - w / 2} ${y - 16})`}>
    <rect x="3" y="5" width={w} height="32" rx="7" fill="#1d1f2e" opacity=".25" />
    <rect width={w} height="32" rx="7" fill="#a9adbd" stroke="#7d8197" strokeWidth="3" /><rect x="6" y="6" width={w - 12} height="20" rx="4" fill="#6b4a2b" />
    {Array.from({ length: Math.round(w / 26) }, (_, k) => <g key={k}><circle cx={14 + k * ((w - 28) / Math.max(1, Math.round(w / 26) - 1))} cy="15" r="12" fill="#3f9a3e" /><circle cx={10 + k * ((w - 28) / Math.max(1, Math.round(w / 26) - 1))} cy="11" r="5" fill="#7fd16b" /></g>)}
    {w > 70 && <circle cx={w / 2} cy="13" r="4" fill="#f26b5e" />}
  </g>;
}
function Bench({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x - 24} ${y - 8})`}><rect x="2" y="4" width="48" height="16" rx="3" fill="#1d1f2e" opacity=".25" /><rect width="48" height="16" rx="3" fill="#8a5a18" />{[3, 8, 13].map(v => <rect key={v} x="3" y={v - 1} width="42" height="3" rx="1" fill="#d39446" />)}</g>;
}
function Scenery() {
  const H = [-1200, 2400] as const;
  return <g aria-hidden="true">
    <rect x={-3000} y={-3000} width={6600} height={6600} fill="#4d5166" />
    {/* sidewalks: the plaza block and the far sides of both roads */}
    <rect x={ROAD_L[1]} y={H[0]} width={ROAD_R[0] - ROAD_L[1]} height={H[1]} fill="url(#adv-walk)" />
    <rect x={-122} y={H[0]} width={ROAD_L[0] + 122} height={H[1]} fill="url(#adv-walk)" />
    <rect x={ROAD_R[1]} y={H[0]} width={22} height={H[1]} fill="url(#adv-walk)" />
    {[ROAD_L[0], ROAD_L[1] - 6, ROAD_R[0], ROAD_R[1] - 6].map(x => <rect key={x} x={x} y={H[0]} width="6" height={H[1]} fill="#9da1b0" />)}
    {/* road markings */}
    {[(ROAD_L[0] + ROAD_L[1]) / 2, (ROAD_R[0] + ROAD_R[1]) / 2].map(x => <line key={x} x1={x} y1={H[0]} x2={x} y2={H[0] + H[1]} stroke="#f6c445" strokeWidth="4" strokeDasharray="26 22" />)}
    {[ROAD_L, ROAD_R].map(([a, b]) => <g key={a}>{Array.from({ length: 6 }, (_, k) => <rect key={k} x={a + 9 + k * ((b - a - 18) / 6)} y="270" width={(b - a - 18) / 6 - 5} height="60" rx="2" fill="#f4f5f8" opacity=".9" />)}</g>)}
    {[[-65, 520], [665, 90]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="13" fill="#3a3d52" stroke="#6b6f84" strokeWidth="3" /><path d={`M${x - 7} ${y}h14M${x} ${y - 7}v14`} stroke="#6b6f84" strokeWidth="2" /></g>)}
    <Car x={-82} y={90} down color="#f26b5e" /><Car x={-48} y={470} color="#f6c445" /><Car x={-82} y={-90} down color="#5fe3d0" />
    <Car x={648} y={180} color="#6d4aff" /><Car x={682} y={560} down color="#fff" /><Car x={648} y={730} color="#13b39f" />
    {BLOCKS.map(b => <Block key={`${b.x}${b.y}`} {...b} />)}
    {/* the plaza's edge: curb, planters, lamps and benches */}
    <rect x="-16" y="-16" width="632" height="632" rx="14" fill="#a9adbd" />
    {[[60, -38], [300, -38, 120], [540, -38], [60, 638], [300, 638, 120], [540, 638]].map(([x, y, w]) => <Planter key={`${x}${y}`} x={x} y={y} w={w} />)}
    {[[180, -38], [420, -38], [180, 638], [420, 638]].map(([x, y]) => <Bench key={`${x}${y}`} x={x} y={y} />)}
    {[[-23, -23], [623, -23], [-23, 623], [623, 623], [-23, 180], [-23, 420], [623, 180], [623, 420]].map(([x, y]) => <Lamp key={`${x}${y}`} x={x} y={y} />)}
  </g>;
}

/** Street tree in a square stone planter (a "tree" obstacle). */
function Bush({ t }: { t: Thing }) {
  return <g transform={`translate(${t.x * S} ${t.y * S})`}>
    <rect x="-24" y="-20" width="52" height="52" rx="8" fill="#1d1f2e" opacity=".22" />
    <rect x="-26" y="-26" width="52" height="52" rx="8" fill="#a9adbd" stroke="#7d8197" strokeWidth="3" /><rect x="-19" y="-19" width="38" height="38" rx="5" fill="#6b4a2b" />
    <circle cx="4" cy="6" r="25" fill="#1d4d2a" opacity=".35" />
    <circle r="25" fill="#2f8f3e" /><circle cx="-7" cy="-7" r="14" fill="#4fae4a" /><circle cx="9" cy="5" r="9" fill="#3f9a3e" /><circle cx="-9" cy="-10" r="5" fill="#8fdc74" />
  </g>;
}

function Crate({ t }: { t: Thing }) {
  return <g transform={`translate(${t.x * S - 25} ${t.y * S - 25})`}><rect x="5" y="7" width="50" height="50" rx="6" fill="#241259" opacity=".2" /><rect width="50" height="50" rx="6" fill="#d39446" stroke="#8a5a18" strokeWidth="3" /><rect x="6" y="6" width="38" height="38" rx="2" fill="none" stroke="#8a5a18" strokeWidth="3" /><path d="M7 7l36 36M43 7L7 43" stroke="#8a5a18" strokeWidth="3" /><rect x="3" y="3" width="44" height="6" rx="3" fill="#e8b46a" opacity=".7" /></g>;
}
function Cone({ t }: { t: Thing }) {
  return <g transform={`translate(${t.x * S} ${t.y * S})`}><ellipse cx="3" cy="22" rx="24" ry="6" fill="#241259" opacity=".18" /><rect x="-22" y="14" width="44" height="9" rx="4" fill="#241259" /><path d="M-6 -24h12l13 40h-38z" fill="#f26b5e" stroke="#241259" strokeWidth="3" strokeLinejoin="round" /><path d="M-10 -6h20M-14 6h28" stroke="#fff" strokeWidth="5" /></g>;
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
/** A round city fountain (a "pond" obstacle: Byte can't walk through water). */
function Pond({ t }: { t: Thing }) {
  const r = WORLD.pondRadius * S;
  return <g transform={`translate(${t.x * S} ${t.y * S})`}>
    <circle cx="4" cy="8" r={r + 12} fill="#1d1f2e" opacity=".22" />
    <circle r={r + 12} fill="#c3c6d3" stroke="#7d8197" strokeWidth="3" /><circle r={r + 2} fill="#2f6fc4" />
    <circle r={r - 2} fill="#4f9be6" /><circle className="adv-splash-ring" r={r * .55} fill="none" stroke="#d7ecff" strokeWidth="3" />
    <circle r="12" fill="#c3c6d3" stroke="#7d8197" strokeWidth="3" /><circle r="5" fill="#d7ecff" />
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
/** Byte, top-down, drawn from the model sheet. Faces right at heading 0. */
function Byte({ pose, effect, walking }: { pose: Pose; effect: Effect; walking: boolean }) {
  const sad = effect === 'bump' || effect === 'splash';
  return <g transform={`translate(${pose.x * S} ${pose.y * S})`}>
    <ellipse cx="5" cy="10" rx="36" ry="32" fill="#241259" opacity=".2" />
    <g transform={`rotate(${pose.heading + 90})`}>
      <g className={`adv-byte${walking ? ' adv-byte-walk' : ''}${effect ? ` adv-byte-${effect}` : ''}`}>
        <rect x="-44" y="-14" width="16" height="36" rx="7" fill="#6d4aff" stroke="#241259" strokeWidth="3" />
        <rect x="28" y="-14" width="16" height="36" rx="7" fill="#6d4aff" stroke="#241259" strokeWidth="3" />
        <circle r="32" fill="#fff" stroke="#241259" strokeWidth="4" />
        <circle cx="4" cy="4" r="22" fill="#eeeaff" />
        <path d="M-24 -12a28 28 0 0148 0l-6 7a20 20 0 00-36 0z" fill="#241259" />
        <g className={sad ? undefined : 'adv-blink'}>
          {sad ? <path d="M-13 -18l7 5M-6 -18l-7 5M6 -18l7 5M13 -18l-7 5" stroke="#5fe3d0" strokeWidth="2.6" strokeLinecap="round" />
            : <><ellipse cx="-9" cy="-16" rx="4.5" ry="3.5" fill="#5fe3d0" /><ellipse cx="9" cy="-16" rx="4.5" ry="3.5" fill="#5fe3d0" /></>}
        </g>
        <circle cy="7" r="9" fill="#f6c445" stroke="#a16908" strokeWidth="2.5" />
        <path d="M-3 3l6 0-4 5h5" stroke="#a16908" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 -32v-12" stroke="#241259" strokeWidth="4" strokeLinecap="round" /><circle cy="-48" r="7" fill={sad ? '#9a94b5' : '#f26b5e'} stroke="#241259" strokeWidth="3" />
      </g>
    </g>
    {effect === 'bump' && <g className="adv-dizzy" aria-hidden="true">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -52) scale(.8)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    {effect === 'splash' && <g aria-hidden="true">{[-60, -30, 0, 30, 60, 150, 210].map(a => <circle key={a} className="adv-drop" r="6" fill="#bfe0ff" stroke="#3d7fd6" strokeWidth="2" style={{ ['--a' as string]: `${a - 90}deg` }} />)}</g>}
  </g>;
}

export default function Stage({ level, pose, collected, effect, ruler, trail, walking }: { level: Level; pose: Pose; collected: string[]; effect: Effect; ruler: { to: Point; steps: number } | null; trail: Point[]; walking: boolean }) {
  const bolts = level.things.filter(t => t.kind === 'bolt');
  const labelled = level.things.filter(t => (t.kind === 'bolt' && !collected.includes(t.name)) || t.kind === 'dock' || t.kind === 'bridge');
  const label = (t: Thing) => t.kind === 'bolt' && bolts.length === 1 ? 'bolt' : t.name;
  const path = [...trail, pose];
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(STAGE_VIEW.w / STAGE_VIEW.h);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return <svg ref={ref} className="adv-stage-svg" viewBox={camera(ratio)} role="img" aria-label={`${level.title}. Byte must ${level.goal.toLowerCase()}`}>
    <defs>
      <pattern id="adv-slab" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#ece6d8" /><rect x="50" width="50" height="50" fill="#e8e1d2" /><rect y="50" width="25" height="50" fill="#e8e1d2" /><rect x="75" y="50" width="25" height="50" fill="#e8e1d2" /><path d="M0 0H100M0 50H100M0 0V50M50 0V50M25 50V100M75 50V100" stroke="#ddd3bf" strokeWidth="1.5" fill="none" /></pattern>
      <pattern id="adv-walk" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#c9ccd8" /><path d="M0 0H30M0 0V30" stroke="#b3b7c6" strokeWidth="2" /></pattern>
    </defs>
    <Scenery />
    <rect x="-6" y="-6" width="612" height="612" rx="10" fill="#d3c9b2" />
    <rect width="600" height="600" rx="8" fill="url(#adv-slab)" />
    <g aria-hidden="true" opacity=".55"><circle cx="300" cy="300" r="96" fill="none" stroke="#d3c9b2" strokeWidth="8" /><circle cx="300" cy="300" r="80" fill="none" stroke="#e5ddcc" strokeWidth="4" /></g>
    <g>
      {level.water.map((w, i) => <g key={i}>
        <rect x={w.x * S} y={w.y * S - 12} width={w.w * S} height={w.h * S + 24} fill="#a9adbd" />
        <rect x={w.x * S} y={w.y * S - 5} width={w.w * S} height={w.h * S + 10} fill="#6b6f84" />
        <rect x={w.x * S} y={w.y * S} width={w.w * S} height={w.h * S} fill="#3f8fdc" />
        <rect x={w.x * S} y={w.y * S + w.h * S * .25} width={w.w * S} height={w.h * S * .5} fill="#5aa6ec" opacity=".6" />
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
