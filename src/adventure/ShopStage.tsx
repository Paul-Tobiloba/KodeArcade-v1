// Front-view stage for Byte's Fix-it Shop (Code Explorers). Robots roll up to the repair pad
// one at a time; the repair list on the wall says what each colour needs. This file only
// draws: the screen decides which robot is on the pad, what is on the tray and how it reacts.
import { useEffect, useRef, useState } from 'react';
import { ByteFace } from './ByteArt';
import type { StandView } from './StandStage';
import type { RobotColor, ShopLevel, Tool } from './types';

const W = 960, H = 640, FLOOR = 600, BENCH = 452;
export const BIN_X: Record<Tool, number> = { oil: 90, bolt: 172, gear: 254, battery: 336, spring: 418 };
const TRAY_X = 640, SPOT = 790;
const FONT = 'Fredoka, sans-serif';

/* ---------- Parts ---------- */
export function ToolIcon({ t, x = 0, y = 0, s = 1 }: { t: Tool; x?: number; y?: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {t === 'oil' && <g><path d="M-12 -4h22l2 18h-26z" fill="#3fae8f" stroke="#1d5e4c" strokeWidth="2.5" strokeLinejoin="round" /><path d="M10 0l12 -10" stroke="#1d5e4c" strokeWidth="4" strokeLinecap="round" /><rect x="-6" y="-12" width="10" height="8" rx="2" fill="#1d5e4c" /><path d="M24 -6q3 6 0 9q-3 -3 0 -9z" fill="#2b2b3a" /><rect x="-8" y="2" width="14" height="6" rx="2" fill="#fff8e1" /></g>}
    {t === 'bolt' && <g><path d="M-12 -14h24l-4 8h-16z" fill="#c9d2e3" stroke="#4a5470" strokeWidth="2.5" strokeLinejoin="round" /><rect x="-5" y="-6" width="10" height="22" fill="#e3e8f2" stroke="#4a5470" strokeWidth="2.5" /><path d="M-5 0l10 -3M-5 6l10 -3M-5 12l10 -3" stroke="#4a5470" strokeWidth="1.8" /></g>}
    {t === 'gear' && <g><g fill="#f29b38" stroke="#a8560c" strokeWidth="2">{Array.from({ length: 8 }, (_, k) => <rect key={k} x="-4" y="-17" width="8" height="8" rx="1.5" transform={`rotate(${k * 45})`} />)}</g><circle r="12" fill="#f29b38" stroke="#a8560c" strokeWidth="2.5" /><circle r="4.5" fill="#fff8e1" stroke="#a8560c" strokeWidth="2" /></g>}
    {t === 'battery' && <g><rect x="-9" y="-14" width="18" height="28" rx="4" fill="#5fd06a" stroke="#1f6a32" strokeWidth="2.5" /><rect x="-4" y="-18" width="8" height="5" rx="1.5" fill="#1f6a32" /><path d="M-4 -3h8M0 -7v8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /><rect x="-9" y="6" width="18" height="8" rx="2" fill="#1f6a32" opacity=".35" /></g>}
    {t === 'spring' && <g><path d="M-10 -14h20M-10 -14l20 6l-20 6l20 6l-20 6l20 6h-20" fill="none" stroke="#7a5ad6" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g>}
  </g>;
}

/* ---------- Robots ---------- */
const PAINT: Record<RobotColor, [string, string, string]> = { red: ['#e8564a', '#ffc2b8', '#8a2a22'], blue: ['#3f7be0', '#c4dbff', '#1f3f80'], green: ['#3fae55', '#c8efd2', '#1f6a32'], yellow: ['#f2c230', '#fff3bd', '#8a6a00'] };
export function RobotArt({ c, mood = 'idle' }: { c: RobotColor; mood?: 'idle' | 'happy' | 'sad' }) {
  const [main, light, dark] = PAINT[c];
  const eyes = mood === 'happy' ? <path d="M-15 -124q5 -7 10 0M5 -124q5 -7 10 0" stroke="#5fe3d0" strokeWidth="3.6" fill="none" strokeLinecap="round" />
    : mood === 'sad' ? <path d="M-15 -130l8 8M-7 -130l-8 8M7 -130l8 8M15 -130l-8 8" stroke="#ff7a6b" strokeWidth="3.2" strokeLinecap="round" />
    : <path d="M-15 -124h10M5 -124h10" stroke="#9fb4d9" strokeWidth="3.6" strokeLinecap="round" />;
  return <g>
    <ellipse cx="0" cy="2" rx="46" ry="9" fill="#1d1d2b" opacity=".22" />
    {/* treads */}
    <rect x="-38" y="-26" width="76" height="26" rx="13" fill="#3d3a52" stroke="#1d1d2b" strokeWidth="3" />
    {[-24, -8, 8, 24].map(x => <circle key={x} cx={x} cy="-13" r="6" fill="#6b6888" />)}
    {/* arms */}
    <rect x="-50" y="-88" width="14" height="40" rx="7" fill={light} stroke={dark} strokeWidth="3" />
    <rect x="36" y="-88" width="14" height="40" rx="7" fill={light} stroke={dark} strokeWidth="3" />
    {/* body */}
    <rect x="-36" y="-98" width="72" height="74" rx="16" fill={main} stroke={dark} strokeWidth="3.5" />
    <rect x="-20" y="-84" width="40" height="30" rx="8" fill={light} stroke={dark} strokeWidth="2.5" />
    <circle cx="-8" cy="-69" r="5" fill={mood === 'happy' ? '#5fe3d0' : '#9a94b5'} /><rect x="2" y="-73" width="12" height="8" rx="2" fill={dark} opacity=".5" />
    {/* neck and head */}
    <rect x="-8" y="-108" width="16" height="12" fill={dark} />
    <rect x="-32" y="-152" width="64" height="48" rx="14" fill={light} stroke={dark} strokeWidth="3.5" />
    <rect x="-23" y="-143" width="46" height="30" rx="9" fill="#241259" />
    {eyes}
    {/* antenna: lit when fixed */}
    <path d={mood === 'idle' ? 'M0 -152q2 -10 8 -16' : 'M0 -152v-16'} stroke={dark} strokeWidth="3.5" fill="none" strokeLinecap="round" />
    <circle cx={mood === 'idle' ? 9 : 0} cy="-171" r="6" fill={mood === 'happy' ? '#ffe28c' : '#9a94b5'} stroke={dark} strokeWidth="2.5" />
    {mood === 'idle' && <g className="adv-smoke" fill="#b9b4c9" opacity=".7"><circle cx="30" cy="-160" r="6" /><circle cx="38" cy="-172" r="8" /></g>}
  </g>;
}
function RobotAt({ c, x, mood, wants }: { c: RobotColor; x: number; mood: 'idle' | 'happy' | 'sad'; wants: Tool[] | null }) {
  return <g transform={`translate(${x} ${FLOOR})`}>
    <g className={mood === 'happy' ? 'adv-hop' : mood === 'sad' ? 'adv-gigi-bump' : undefined}><RobotArt c={c} mood={mood} /></g>
    {wants && <g transform="translate(0 -214)">
      <rect x={-Math.max(44, wants.length * 20 + 14)} y="-26" width={Math.max(88, wants.length * 40 + 28)} height="50" rx="22" fill="#fff" stroke="#241259" strokeWidth="3" />
      <path d="M-8 22l8 12 8 -12z" fill="#fff" stroke="#241259" strokeWidth="3" strokeLinejoin="round" /><rect x="-10" y="18" width="20" height="6" fill="#fff" />
      {wants.length ? wants.map((t, k) => <ToolIcon key={k} t={t} x={(k - (wants.length - 1) / 2) * 38} y={0} s={.95} />) : <text y="7" textAnchor="middle" fontSize="18" fontWeight="800" fill="#241259" fontFamily={FONT}>no parts</text>}
    </g>}
    {mood === 'happy' && <g className="adv-heart" transform="translate(44 -170)"><path d="M0 -14l4 9 10 1 -8 7 3 10 -9 -6 -9 6 3 -10 -8 -7 10 -1z" fill="#ffe28c" stroke="#a87a00" strokeWidth="2" /></g>}
    {mood === 'sad' && <text x="40" y="-160" fontSize="40" fontWeight="900" fill="#e0533f" fontFamily={FONT}>?</text>}
  </g>;
}

/* ---------- The shop ---------- */
function Backdrop({ top }: { top: number }) {
  return <g aria-hidden="true">
    <defs>
      <linearGradient id="adv-shop-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6cc" /><stop offset="1" stopColor="#f9c79a" /></linearGradient>
      <pattern id="adv-shop-peg" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#d9a066" /><circle cx="11" cy="11" r="2.6" fill="#9a6230" /></pattern>
      <pattern id="adv-shop-brick" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#c8643f" /><path d="M0 0H64M0 16H64M32 0V16M0 16V32M64 16V32" stroke="#f3b28c" strokeWidth="3" /></pattern>
      <pattern id="adv-shop-floor" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#8e96ad" /><rect width="40" height="20" fill="#9ca4ba" /><rect x="40" y="20" width="40" height="20" fill="#9ca4ba" /></pattern>
    </defs>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#adv-shop-wall)" />
    <rect x={-2000} y="360" width={5000} height={FLOOR - 360} fill="url(#adv-shop-brick)" />
    <rect x={-2000} y="352" width={5000} height="12" fill="#8a4a2a" />
    {/* pegboard with tools */}
    <g transform="translate(470 70)">
      <rect x="-6" y="-6" width="292" height="232" rx="8" fill="#8a5a2b" /><rect width="280" height="220" rx="4" fill="url(#adv-shop-peg)" />
      <g transform="translate(46 40) rotate(20)"><rect x="-6" y="0" width="12" height="90" rx="6" fill="#6b7590" /><path d="M-18 -4a18 18 0 1136 0h-10v-12h-16v12z" fill="#6b7590" /></g>
      <g transform="translate(120 30)"><rect x="-5" y="20" width="10" height="90" rx="5" fill="#c2407a" /><rect x="-24" y="0" width="48" height="24" rx="5" fill="#4a5470" /></g>
      <g transform="translate(190 34)"><rect x="-8" y="0" width="16" height="44" rx="6" fill="#f6c445" stroke="#a87a00" strokeWidth="2" /><rect x="-2.5" y="44" width="5" height="56" fill="#c9d2e3" /></g>
      <g transform="translate(246 40)" fill="none" stroke="#3f7be0" strokeWidth="7" strokeLinecap="round"><path d="M-12 0v40q0 14 12 14t12 -14v-40" /></g>
      <circle cx="140" cy="176" r="26" fill="none" stroke="#3d3a52" strokeWidth="9" /><circle cx="60" cy="180" r="14" fill="#f29b38" />
    </g>
    {/* the garage door the robots roll in through */}
    <g transform="translate(1000 140)">
      <rect x="-12" y="-12" width="384" height={FLOOR - 128} fill="#4a5470" />
      <rect width="360" height={FLOOR - 140} fill="#c9d2e3" />
      {Array.from({ length: 11 }, (_, k) => <path key={k} d={`M0 ${k * 42}H360`} stroke="#9ca4ba" strokeWidth="4" />)}
    </g>
    <rect x={-2000} y={FLOOR - 6} width={5000} height="2000" fill="url(#adv-shop-floor)" />
    <rect x={-2000} y={FLOOR - 8} width={5000} height="8" fill="#6b7590" />
    {/* lamps hang from the top of the view, whatever its height */}
    <g transform={`translate(0 ${top})`}>
      {[260, 640, 1040].map(x => <g key={x}><path d={`M${x} 0v40`} stroke="#3d3a52" strokeWidth="3" /><path d={`M${x - 30} 66l12 -26h36l12 26z`} fill="#3d3a52" /><ellipse cx={x} cy="68" rx="16" ry="6" fill="#ffe28c" /></g>)}
    </g>
  </g>;
}
function RepairList({ level }: { level: ShopLevel }) {
  const rows = level.menu, rowH = Math.min(62, 196 / rows.length);
  return <g transform="translate(60 40)">
    <rect x="-8" y="-8" width="376" height="276" rx="12" fill="#3d3a52" />
    <rect width="360" height="260" rx="8" fill="#fff8e1" />
    {[60, 300].map(x => <circle key={x} cx={x} cy="-2" r="7" fill="#e0533f" stroke="#8a2a22" strokeWidth="2" />)}
    <text x="180" y="34" textAnchor="middle" fill="#241259" fontSize="24" fontFamily={FONT} fontWeight="700">Repair list</text>
    <path d="M20 46H340" stroke="#241259" strokeWidth="2" strokeDasharray="6 6" opacity=".35" />
    {rows.map((row, k) => <g key={k} transform={`translate(0 ${62 + k * rowH + rowH / 2 - 6})`}>
      {row.who === 'others' ? <text x="22" y="6" fill="#241259" fontSize="19" fontWeight="600" fontFamily={FONT}>every other robot</text>
        : <g><g transform={`translate(44 ${rowH * .36}) scale(${rowH / 230})`}><RobotArt c={row.who} mood="happy" /></g><text x="78" y="6" fill={PAINT[row.who][2]} fontSize="20" fontWeight="700" fontFamily={FONT}>{row.who}</text></g>}
      <path d="M178 0h26m-8 -6l8 6 -8 6" stroke="#241259" strokeWidth="3" fill="none" strokeLinecap="round" />
      {row.gets.length ? row.gets.map((t, j) => <ToolIcon key={j} t={t} x={232 + j * 38} y={0} s={.9} />) : <text x="216" y="6" fill="#241259" fontSize="18" fontFamily={FONT}>no parts</text>}
      {row.note && <text x={218 + row.gets.length * 38} y="7" fill="#c2407a" fontSize="20" fontWeight="700" fontFamily={FONT}>{row.note}</text>}
    </g>)}
  </g>;
}
function Bench() {
  return <g>
    <rect x="20" y={BENCH} width="560" height={FLOOR - BENCH} fill="#4a5470" stroke="#241259" strokeWidth="4" />
    {[0, 1, 2].map(k => <rect key={k} x={44 + k * 180} y={BENCH + 30} width="150" height="44" rx="6" fill="#5c6788" stroke="#241259" strokeWidth="3" />)}
    {[0, 1, 2].map(k => <rect key={k} x={104 + k * 180} y={BENCH + 48} width="30" height="8" rx="4" fill="#c9d2e3" />)}
    <rect x="8" y={BENCH - 16} width="584" height="20" rx="6" fill="#d9a066" stroke="#5c331a" strokeWidth="4" />
    {(Object.keys(BIN_X) as Tool[]).map(t => <g key={t} transform={`translate(${BIN_X[t]} ${BENCH - 16})`}>
      <path d="M-32 -34H32L28 0H-28z" fill="#3f7be0" stroke="#1f3f80" strokeWidth="3" strokeLinejoin="round" />
      <rect x="-22" y="-26" width="44" height="14" rx="3" fill="#fff8e1" />
      <text y="-15" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1f3f80" fontFamily="ui-monospace, monospace">{t}</text>
      <ToolIcon t={t} y={-50} s={1} />
    </g>)}
  </g>;
}
function Tray({ parts, working }: { parts: Tool[]; working: boolean }) {
  return <g transform={`translate(${TRAY_X} ${FLOOR})`}>
    <rect x="-6" y="-120" width="12" height="114" fill="#6b7590" />
    <rect x="-40" y="-8" width="80" height="10" rx="5" fill="#3d3a52" /><circle cx="-30" cy="4" r="7" fill="#1d1d2b" /><circle cx="30" cy="4" r="7" fill="#1d1d2b" />
    <path d="M-52 -132H52L46 -116H-46z" fill="#c9d2e3" stroke="#4a5470" strokeWidth="3" strokeLinejoin="round" />
    {parts.slice(-6).map((t, k) => <ToolIcon key={k} t={t} x={(k % 3 - 1) * 30} y={-146 - Math.floor(k / 3) * 30} s={.75} />)}
    {working && <g className="adv-blend" transform={`translate(${SPOT - TRAY_X - 70} -110)`}><path d="M0 0l-14 -14a10 10 0 1112 -4l16 16z" fill="#6b7590" stroke="#241259" strokeWidth="2.5" /><g fill="#ffe28c"><circle cx="22" cy="-18" r="4" /><circle cx="30" cy="-4" r="3" /><circle cx="14" cy="-30" r="3" /></g></g>}
  </g>;
}

export default function ShopStage({ level, view }: { level: ShopLevel; view: StandView<Tool> }) {
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(W / H);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(W, H * ratio), vh = vw / ratio, top = FLOOR + 40 - vh, box = `${W / 2 - vw / 2 + 10} ${top} ${vw} ${vh}`;
  const robots = level.robots, here = view.at;
  const queue = (k: number) => SPOT + 150 + k * 120;
  const mood = (i: number) => view.served?.i === i ? (view.served.ok ? 'happy' : 'sad') : 'idle';
  const byte = view.milo === 'happy' ? 'happy' : view.milo === 'sad' ? 'sad' : 'normal';
  return <svg ref={ref} className="adv-stage-svg" viewBox={box} role="img" aria-label={`${level.title}. ${level.goal}`}>
    <Backdrop top={top} />
    <g transform="translate(480 10)"><rect x="-150" y="-26" width="300" height="46" rx="12" fill="#241259" stroke="#ffe28c" strokeWidth="3" /><text y="7" textAnchor="middle" fontSize="24" fontWeight="700" fill="#ffe28c" fontFamily={FONT}>Byte's Fix-it Shop</text></g>
    <RepairList level={level} />
    {/* the repair pad */}
    <g transform={`translate(${SPOT} ${FLOOR})`}><ellipse rx="78" ry="16" fill="#3d3a52" /><ellipse rx="70" ry="12" fill="#f6c445" /><ellipse rx="70" ry="12" fill="none" stroke="#241259" strokeWidth="5" strokeDasharray="14 12" /></g>
    {/* Byte behind the bench */}
    <g transform={`translate(500 ${BENCH - 6})`}><g className={`adv-milo adv-milo-${view.milo}`}><ByteFace mood={byte} className="" x={-62} y={-150} width={124} height={168} /></g></g>
    <Bench />
    <Tray parts={view.cup} working={view.blending} />
    {view.flying && <ToolIcon t={view.flying.item} x={BIN_X[view.flying.item] + (TRAY_X - BIN_X[view.flying.item]) * view.flying.f} y={BENCH - 70 - Math.sin(view.flying.f * Math.PI) * 120 + view.flying.f * (FLOOR - 146 - BENCH + 70)} s={1.1} />}
    {/* the line: the robot on the pad, then up to two waiting */}
    {robots.map((c, i) => {
      if (i < here || i > here + 2) return null;
      const x = i === here ? SPOT + view.walking * 150 : queue(i - here - 1);
      return <g key={i} opacity={i === here ? 1 : .85}><RobotAt c={c} x={x} mood={mood(i)} wants={i === here && !view.walking ? level.order(c) : null} /></g>;
    })}
  </svg>;
}
