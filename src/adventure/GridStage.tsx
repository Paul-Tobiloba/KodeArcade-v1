// Little Coders grid stage, seen from above: Compass Canyon (Dash), Bug Workshop (Fix) and Banana
// Grove (Milo). Floors, rocks and the hero come from each world's sprite sheet. This file only draws.
import { useEffect, useRef, useState } from 'react';
import { BOARD } from './gridRunner';
import type { GridView } from './kidEngines';
import type { GridLevel } from './types';

const CELL = 110;
/** Dash's, Fix's and Milo's sheets share a layout: floor, border, obstacle / water, hero, goal. */
let SHEET = '/images/worlds/dash.png';
function Cell({ c, r, x, y, size }: { c: number; r: number; x: number; y: number; size: number }) {
  return <svg x={x} y={y} width={size} height={size} viewBox={`${c * 512 + 6} ${r * 512 + 6} 500 500`} overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>;
}
function Gear({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="24" fill="none" stroke="#5fe3d0" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g className="adv-bob"><ellipse cy="28" rx="20" ry="6" fill="#3a2414" opacity=".25" /><g className="adv-spin-slow">{[0, 45, 90, 135].map(a => <rect key={a} x="-6" y="-26" width="12" height="52" rx="3" fill="#c7ccd9" stroke="#5a6078" strokeWidth="2.5" transform={`rotate(${a})`} />)}<circle r="18" fill="#c7ccd9" stroke="#5a6078" strokeWidth="3" /><circle r="7" fill="#5a6078" /></g></g>}
  </g>;
}
/** A bunch of bananas: yellow ones are ripe, green ones are not. */
function Banana({ x, y, gone, ripe }: { x: number; y: number; gone: boolean; ripe: boolean }) {
  const fill = ripe ? '#ffd84a' : '#7ccf4a', edge = ripe ? '#9a6a00' : '#2f6e1c';
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="24" fill="none" stroke="#ffd84a" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g className={ripe ? 'adv-bob' : undefined}><ellipse cy="30" rx="24" ry="7" fill="#1d3a12" opacity=".3" />
        {[-16, 0, 16].map(d => <path key={d} d="M0 -20c-6 14 -4 30 10 40" transform={`translate(${d * .7} 0) rotate(${d})`} fill="none" stroke={edge} strokeWidth="13" strokeLinecap="round" />)}
        {[-16, 0, 16].map(d => <path key={d} d="M0 -20c-6 14 -4 30 10 40" transform={`translate(${d * .7} 0) rotate(${d})`} fill="none" stroke={fill} strokeWidth="8" strokeLinecap="round" />)}
        <path d="M-4 -26h8v8h-8z" fill="#6b4a1e" />
        {!ripe && <g transform="translate(22 -24)"><circle r="11" fill="#fff" stroke="#2f6e1c" strokeWidth="2.5" /><path d="M-5 -5l10 10M5 -5l-10 10" stroke="#d0392b" strokeWidth="3" strokeLinecap="round" /></g>}</g>}
  </g>;
}
function Carrot({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="24" fill="none" stroke="#ff8a1e" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g className="adv-bob"><ellipse cx="0" cy="28" rx="20" ry="6" fill="#5c331a" opacity=".2" /><path d="M-10 -10L10 -10L2 26z" fill="#ff8a1e" stroke="#a84f00" strokeWidth="3" strokeLinejoin="round" /><path d="M-5 0h8M-3 10h5" stroke="#a84f00" strokeWidth="2.5" /><path d="M0 -10l-10 -14M0 -10l0 -18M0 -10l10 -14" stroke="#3f9a3a" strokeWidth="5" strokeLinecap="round" /></g>}
  </g>;
}

export default function GridStage({ level, view }: { level: GridLevel; view: GridView }) {
  const shop = level.look === 'workshop', grove = level.look === 'grove';
  SHEET = shop ? '/images/worlds/fix.png' : grove ? '/images/worlds/milo.png' : '/images/worlds/dash.png';
  const boards = level.ripe ?? [level.carrots], board = view.board ?? 0, ripe = grove ? boards[board] : level.carrots;
  const taken = (n: number) => view.got.includes(grove ? board * BOARD + n : n);
  const W = level.w * CELL, H = level.h * CELL;
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const pad = 90, vw = Math.max(W + pad * 2, (H + pad * 2) * ratio), vh = vw / ratio;
  const at = (n: number) => ({ x: (n % level.w + .5) * CELL, y: (Math.floor(n / level.w) + .5) * CELL });
  const full = ripe.every(taken);
  return <svg ref={ref} className="adv-stage-svg" viewBox={`${W / 2 - vw / 2} ${H / 2 - vh / 2} ${vw} ${vh}`} role="img" aria-label={`${level.title}. ${level.goal}`}>
    {/* the canyon around the board: shrubs and red rock */}
    <rect x={-3000} y={-3000} width={6000} height={6000} fill={shop ? '#5c3a20' : grove ? '#2f7a3a' : '#c9683a'} />
    {shop ? <g aria-hidden="true">
      <rect x={-3000} y={-3000} width={6000} height={6000} fill="url(#adv-gbrick)" />
      <defs><pattern id="adv-gbrick" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#8a5a36" /><path d="M0 0H80M0 20H80M20 0V20M60 20V40" stroke="#5c3a20" strokeWidth="4" /></pattern></defs>
    </g> : Array.from({ length: Math.ceil((vw + 400) / 120) }, (_, i) => Array.from({ length: Math.ceil((vh + 400) / 120) }, (_, j) => <Cell key={`${i}-${j}`} c={grove ? ((i * 3 + j) % 7 === 0 ? 0 : 1) : (i + j) % 3 === 0 ? 2 : 1} r={grove && (i * 3 + j) % 7 === 0 ? 1 : 0} x={W / 2 - vw / 2 - 200 + i * 120} y={H / 2 - vh / 2 - 200 + j * 120} size={122} />))}
    <rect x="-14" y="-14" width={W + 28} height={H + 28} rx="20" fill={grove ? '#1d4d1f' : '#7a3f1e'} opacity=".55" />
    {/* the board */}
    {Array.from({ length: level.w * level.h }, (_, n) => { const p = at(n); return <g key={n}><Cell c={0} r={0} x={p.x - CELL / 2} y={p.y - CELL / 2} size={CELL} />{level.rocks.includes(n) && <Cell c={2} r={0} x={p.x - CELL / 2 + 4} y={p.y - CELL / 2 + 4} size={CELL - 8} />}</g>; })}
    {(() => { const p = at(level.basket); return <g><circle className="adv-glow" cx={p.x} cy={p.y} r="52" fill={full ? (shop ? '#5fe3d0' : '#7fd16b') : '#f6c445'} /><Cell c={2} r={1} x={p.x - 54} y={p.y - 58} size={108} /></g>; })()}
    {level.carrots.map(n => { const p = at(n); return grove ? <Banana key={`${board}-${n}`} x={p.x} y={p.y - 6} ripe={ripe.includes(n)} gone={taken(n)} /> : shop ? <Gear key={n} x={p.x} y={p.y} gone={taken(n)} /> : <Carrot key={n} x={p.x} y={p.y} gone={taken(n)} />; })}
    <g transform={`translate(${(view.x + .5) * CELL} ${(view.y + .5) * CELL - view.lift})`}>
      <ellipse cx="0" cy={view.lift + 40} rx="30" ry="8" fill="#3a1f0e" opacity=".3" />
      <g className={`adv-tile-byte adv-tile-byte-${view.mood}`}><Cell c={1} r={1} x={-62} y={-78} size={124} /></g>
      {view.mood === 'bump' && <g className="adv-dizzy" transform="translate(0 -70)">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -22) scale(.8)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    </g>
    {grove && boards.length > 1 && <g transform={`translate(${W / 2} ${-46})`} aria-label={`Try ${board + 1} of ${boards.length}`}>
      <rect x="-92" y="-24" width="184" height="48" rx="24" fill="#fff" stroke="#1d4d1f" strokeWidth="4" />
      <text x="-26" y="9" textAnchor="middle" className="adv-grove-try">Try {board + 1}</text>
      {boards.map((_, k) => <circle key={k} cx={34 + k * 26} cy="0" r="9" fill={k === board ? '#ffd84a' : k < board ? '#7fd16b' : '#d8dccb'} stroke="#1d4d1f" strokeWidth="3" />)}
    </g>}
  </svg>;
}
