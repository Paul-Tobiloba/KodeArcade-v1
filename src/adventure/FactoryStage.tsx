// Side-view stage for Function Factory: Fix the Fox's toy workshop. The order board shows
// the toys to build; parts come from the bins, paint from the cans, and finished toys ride
// the conveyor belt into crates. This file only draws.
import { useEffect, useRef, useState } from 'react';
import type { FactoryLevel, Paint, Part, Toy, ToyOrder } from './types';

const SHEET = '/images/worlds/fix.png';
const W = 1000, FLOOR = 600, BELT = 486, TOY_X = 560;
export const BIN_X: Record<Part, number> = { body: 70, wheel: 140, wing: 210, gear: 280, light: 350 };
export const CAN_X: Record<Paint, number> = { red: 760, blue: 820, yellow: 880, green: 940 };
const COLOR: Record<Paint, string> = { red: '#ef5350', blue: '#3d7fd6', yellow: '#f6c445', green: '#3fae55' };
const DARK: Record<Paint, string> = { red: '#a8322f', blue: '#24539a', yellow: '#a87a00', green: '#2a7a3a' };
export type FactoryView = { toy: Toy; packed: number; flying: { part: Part; f: number } | null; painting: { color: Paint; f: number } | null; shipping: { f: number; ok: boolean; toy: Toy } | null; failed: number | null; fix: 'idle' | 'think' | 'work' | 'happy' | 'sad' };

/** A toy drawn from its parts, as seen from the side. */
export function ToyArt({ toy, s = 1 }: { toy: Toy; s?: number }) {
  const n = (p: Part) => toy.parts.filter(x => x === p).length;
  if (!n('body')) return <g transform={`scale(${s})`}>{toy.parts.length ? <text y="-10" textAnchor="middle" fontSize="16" fill="#6b5a48">needs a body</text> : null}</g>;
  const fill = toy.color ? COLOR[toy.color] : '#d9dce6', edge = toy.color ? DARK[toy.color] : '#8a8fa3';
  const wheels = n('wheel'), wings = n('wing');
  return <g transform={`scale(${s})`}>
    {wings > 0 && <path d="M-6 -44L-74 -24L-74 -14L-6 -26z" fill={fill} stroke={edge} strokeWidth="3" strokeLinejoin="round" />}
    {wings > 1 && <path d="M6 -44L74 -60L74 -50L6 -30z" fill={fill} stroke={edge} strokeWidth="3" strokeLinejoin="round" opacity=".9" />}
    {wings > 2 && <text x="0" y="-86" textAnchor="middle" fontSize="14" fill="#6b5a48">+{wings - 2} wings</text>}
    <rect x="-52" y="-66" width="104" height="50" rx="16" fill={fill} stroke={edge} strokeWidth="4" />
    <rect x="-34" y="-58" width="30" height="18" rx="5" fill="#bfe6ff" stroke={edge} strokeWidth="3" />
    {n('gear') > 0 && <g transform="translate(24 -40)"><circle r="12" fill="#c7ccd9" stroke="#5a6078" strokeWidth="3" />{[0, 45, 90, 135].map(a => <rect key={a} x="-3" y="-17" width="6" height="34" rx="2" fill="#c7ccd9" stroke="#5a6078" strokeWidth="2" transform={`rotate(${a})`} />)}<circle r="9" fill="#c7ccd9" /><circle r="4" fill="#5a6078" /></g>}
    {n('light') > 0 && <g transform="translate(0 -66)"><rect x="-7" y="-8" width="14" height="10" fill="#8a8fa3" /><circle className="adv-glow" cy="-18" r="20" fill="#ffe28c" /><circle cy="-18" r="11" fill="#ffe28c" stroke="#a87a00" strokeWidth="3" /></g>}
    {Array.from({ length: wheels }, (_, k) => <g key={k} transform={`translate(${wheels === 1 ? 0 : -40 + k * (80 / (wheels - 1))} -12)`}><circle r="13" fill="#2b2f3a" /><circle r="5" fill="#c7ccd9" /></g>)}
  </g>;
}

function Workshop() {
  return <g aria-hidden="true">
    <defs>
      <pattern id="adv-fwall" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#f1e2c4" /><rect width="80" height="2" fill="#e0caa0" /><rect x="40" y="20" width="2" height="20" fill="#e0caa0" /><rect x="0" y="0" width="2" height="20" fill="#e0caa0" /></pattern>
    </defs>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#adv-fwall)" />
    {/* windows, pipes and a turning gear on the back wall */}
    {[440, 640].map(x => <g key={x}><rect x={x} y="70" width="140" height="120" rx="8" fill="#9fdcf0" stroke="#8a5a2b" strokeWidth="8" /><path d={`M${x + 70} 70V190M${x} 130H${x + 140}`} stroke="#8a5a2b" strokeWidth="6" /><circle cx={x + 104} cy="104" r="14" fill="#fff8e1" opacity=".8" /></g>)}
    <path d="M-200 40H1200" stroke="#9aa4b8" strokeWidth="14" /><path d="M-200 40H1200" stroke="#c7ccd9" strokeWidth="5" />
    {[120, 380, 860].map(x => <g key={x}><path d={`M${x} 40V0`} stroke="#9aa4b8" strokeWidth="10" /><rect x={x - 22} y="34" width="44" height="14" rx="4" fill="#5a6078" /></g>)}
    <g transform="translate(860 140)"><g className="adv-spin-slow">{[0, 30, 60, 90, 120, 150].map(a => <rect key={a} x="-8" y="-52" width="16" height="104" rx="4" fill="#c98a4a" transform={`rotate(${a})`} />)}<circle r="40" fill="#c98a4a" /><circle r="14" fill="#8a5a2b" /></g></g>
    {/* shelves for parts and paint */}
    <rect x="20" y="330" width="380" height="14" rx="4" fill="#8a5a2b" />
    <rect x="720" y="330" width="260" height="14" rx="4" fill="#8a5a2b" />
    <rect x={-2000} y={FLOOR} width={5000} height="2000" fill="#b08a64" />
    <rect x={-2000} y={FLOOR} width={5000} height="10" fill="#8a6a48" />
  </g>;
}
function Board({ orders, packed, failed }: { orders: ToyOrder[]; packed: number; failed: number | null }) {
  const cols = Math.min(orders.length, 4), rows = Math.ceil(orders.length / 4), cw = 92;
  const w = cols * cw + 24, h = 52 + rows * 84;
  return <g transform="translate(26 60)">
    <rect x="-6" y="-6" width={w + 12} height={h + 12} rx="12" fill="#5a6078" />
    <rect width={w} height={h} rx="8" fill="#22303f" />
    <text x={w / 2} y="30" textAnchor="middle" fill="#bff7ee" fontSize="20" fontFamily="Fredoka, sans-serif" fontWeight="600">Orders</text>
    {orders.map((o, k) => { const x = 12 + (k % 4) * cw + cw / 2, y = 48 + Math.floor(k / 4) * 84; const done = k < packed, now = k === packed;
      return <g key={k} transform={`translate(${x} ${y})`}>
        <rect x={-cw / 2 + 4} y="0" width={cw - 8} height="76" rx="8" fill={now ? '#33475c' : '#2a3a4c'} stroke={failed === k ? '#e0533f' : now ? '#5fe3d0' : 'none'} strokeWidth="3" />
        <g transform="translate(0 56)" opacity={done ? .45 : 1}><ToyArt toy={o} s={.5} /></g>
        <text y="72" textAnchor="middle" fill="#cfd6e4" fontSize="11" fontFamily="ui-monospace, monospace">{k + 1}. {o.name}</text>
        {done && <path d="M-14 28l10 10 20 -24" stroke="#5fe3d0" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </g>; })}
  </g>;
}
function Bins() {
  return <g>
    {(Object.keys(BIN_X) as Part[]).map(p => <g key={p} transform={`translate(${BIN_X[p]} 330)`}>
      <path d="M-30 -46H30L26 0H-26z" fill="#3d7fd6" stroke="#24539a" strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(0 -40)"><ToyPart part={p} /></g>
      <text y="-12" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="ui-monospace, monospace">{p}</text>
    </g>)}
    {(Object.keys(CAN_X) as Paint[]).map(c => <g key={c} transform={`translate(${CAN_X[c]} 330)`}>
      <rect x="-22" y="-52" width="44" height="52" rx="6" fill="#c7ccd9" stroke="#5a6078" strokeWidth="3" />
      <rect x="-22" y="-40" width="44" height="22" fill={COLOR[c]} />
      <path d="M-22 -52q22 -12 44 0" fill={COLOR[c]} stroke={DARK[c]} strokeWidth="3" />
      <text y="-24" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="ui-monospace, monospace">{c}</text>
    </g>)}
  </g>;
}
function ToyPart({ part }: { part: Part }) {
  if (part === 'body') return <rect x="-20" y="-14" width="40" height="22" rx="7" fill="#d9dce6" stroke="#8a8fa3" strokeWidth="3" />;
  if (part === 'wheel') return <g><circle r="12" fill="#2b2f3a" /><circle r="5" fill="#c7ccd9" /></g>;
  if (part === 'wing') return <path d="M-20 4L20 -10L20 0L-20 12z" fill="#d9dce6" stroke="#8a8fa3" strokeWidth="3" strokeLinejoin="round" />;
  if (part === 'gear') return <g><circle r="10" fill="#c7ccd9" stroke="#5a6078" strokeWidth="3" />{[0, 45, 90, 135].map(a => <rect key={a} x="-2.5" y="-14" width="5" height="28" rx="2" fill="#c7ccd9" stroke="#5a6078" strokeWidth="2" transform={`rotate(${a})`} />)}<circle r="4" fill="#5a6078" /></g>;
  return <g><rect x="-6" y="2" width="12" height="8" fill="#8a8fa3" /><circle cy="-6" r="10" fill="#ffe28c" stroke="#a87a00" strokeWidth="3" /></g>;
}
function Belt({ shift }: { shift: number }) {
  return <g>
    <rect x="380" y={BELT} width="640" height="34" rx="17" fill="#3a3f52" />
    <path className="adv-belt" d={`M392 ${BELT + 6}H1010`} stroke="#5a6078" strokeWidth="6" strokeDasharray="18 14" style={{ strokeDashoffset: -shift }} />
    {Array.from({ length: 10 }, (_, k) => <circle key={k} cx={400 + k * 66} cy={BELT + 22} r="8" fill="#c7ccd9" stroke="#2b2f3a" strokeWidth="2" />)}
    {[420, 980].map(x => <rect key={x} x={x - 10} y={BELT + 30} width="20" height={FLOOR - BELT - 30} fill="#5a6078" />)}
    <g transform={`translate(1000 ${BELT})`}><svg x={-70} y={-120} width="120" height="120" viewBox="1030 6 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg></g>
  </g>;
}

export default function FactoryStage({ level, view }: { level: FactoryLevel; view: FactoryView }) {
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(W + 40, 660 * ratio), vh = vw / ratio, top = FLOOR + 40 - vh;
  const ship = view.shipping, toyX = TOY_X + (ship ? ship.f * 380 : 0);
  return <svg ref={ref} className="adv-stage-svg" viewBox={`${W / 2 - vw / 2} ${top} ${vw} ${vh}`} role="img" aria-label={`${level.title}. ${level.goal}`}>
    <Workshop />
    <Board orders={level.orders} packed={view.packed} failed={view.failed} />
    <Bins />
    {/* Fix stands behind the bench */}
    <g transform={`translate(${TOY_X - 280} ${BELT + 104})`}><g className={`adv-milo adv-milo-${view.fix}`}>
      <svg x={-115} y={-250} width="230" height="230" viewBox="518 518 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
    </g></g>
    <rect x="160" y={BELT - 8} width="230" height="20" rx="6" fill="#c98a4a" stroke="#5c331a" strokeWidth="3" />
    <rect x="176" y={BELT + 12} width="20" height={FLOOR - BELT - 12} fill="#8a5a2b" /><rect x="354" y={BELT + 12} width="20" height={FLOOR - BELT - 12} fill="#8a5a2b" />
    <Belt shift={(ship?.f ?? 0) * 200} />
    <g transform={`translate(${toyX} ${BELT})`}>
      {ship && ship.f > .2 ? <g><svg x={-62} y={-118} width="124" height="120" viewBox="1030 6 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
        {ship.f > .5 && <g transform="translate(0 -140)">{ship.ok ? <circle r="22" fill="#13b39f" /> : <circle r="22" fill="#e0533f" />}<path d={ship.ok ? 'M-10 0l7 7 13 -14' : 'M-8 -8l16 16M8 -8l-16 16'} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></g>}</g>
        : <ToyArt toy={ship ? ship.toy : view.toy} />}
    </g>
    {view.flying && (() => { const sx = BIN_X[view.flying.part], f = view.flying.f; return <g transform={`translate(${sx + (TOY_X - sx) * f} ${290 + (BELT - 60 - 290) * f - Math.sin(f * Math.PI) * 90})`}><ToyPart part={view.flying.part} /></g>; })()}
    {view.painting && (() => { const paint = view.painting!, sx = CAN_X[paint.color], f = paint.f; return <g>{[0, 1, 2, 3, 4].map(k => <circle key={k} cx={sx + (TOY_X - sx) * Math.min(1, f + k * .06)} cy={290 + (BELT - 60 - 290) * Math.min(1, f + k * .06) - Math.sin(Math.min(1, f + k * .06) * Math.PI) * 60} r={9 - k} fill={COLOR[paint.color]} />)}</g>; })()}
  </svg>;
}
