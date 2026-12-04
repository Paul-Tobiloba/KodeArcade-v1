// Little Coders stage: Byte on a row of grass-topped tiles in Robot City, seen from the side.
// Bolts float above their tiles; the charger waits on the last one. This file only draws.
import { useEffect, useRef, useState } from 'react';
import { ByteFace } from './ByteArt';
import { BunnyDrawing } from './BunnyCard';
import { Sprite } from './Stage';
import type { TileLevel } from './types';

export const COL = 120, UNIT = 64, BASE = 520;
export type TileView = { x: number; lift: number; got: number[]; mood: 'idle' | 'hop' | 'bump' | 'cheer' | 'sad' };
const top = (h: number) => BASE - h * UNIT;

function City({ w }: { w: number }) {
  const blocks = Array.from({ length: Math.ceil((w + 800) / 70) }, (_, k) => ({ x: -400 + k * 70, h: 90 + ((k * 53) % 120), c: ['#8a74f0', '#5fd6c4', '#f6a77f', '#6d5bc4'][k % 4] }));
  return <g aria-hidden="true">
    <defs><linearGradient id="adv-tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6ff" /><stop offset="1" stopColor="#fff4da" /></linearGradient></defs>
    <rect x={-3000} y={-3000} width={6000 + w} height={6000} fill="url(#adv-tsky)" />
    {[[80, 90], [w - 160, 70], [w / 2, 120]].map(([x, y], k) => <g key={k} opacity=".9"><ellipse cx={x} cy={y} rx="60" ry="22" fill="#fff" /><ellipse cx={x + 34} cy={y - 14} rx="34" ry="20" fill="#fff" /></g>)}
    {blocks.map((b, k) => <g key={k}><rect x={b.x} y={BASE - 30 - b.h} width="62" height={b.h + 40} rx="6" fill={b.c} opacity=".55" />{Array.from({ length: Math.floor(b.h / 26) }, (_, r) => <rect key={r} x={b.x + 12} y={BASE - 14 - b.h + r * 26} width="38" height="10" rx="3" fill="#fff8e1" opacity=".55" />)}</g>)}
    <rect x={-3000} y={BASE + 40} width={6000 + w} height={3000} fill="#7ab85a" />
  </g>;
}
const GIGI = '/images/worlds/gigi.png';
function GigiCell({ c, r, x, y, size }: { c: number; r: number; x: number; y: number; size: number }) {
  return <svg x={x} y={y} width={size} height={size} viewBox={`${c * 512 + 6} ${r * 512 + 6} 500 500`} overflow="hidden"><image href={GIGI} width="1536" height="1024" /></svg>;
}
function Jungle({ w }: { w: number }) {
  const trees = Array.from({ length: Math.ceil((w + 800) / 90) }, (_, k) => ({ x: -400 + k * 90 + (k % 3) * 20, r: 50 + (k * 37) % 30, h: 150 + (k * 53) % 110 }));
  return <g aria-hidden="true">
    <defs><linearGradient id="adv-tjsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe9d0" /><stop offset="1" stopColor="#e6f6c8" /></linearGradient></defs>
    <rect x={-3000} y={-3000} width={6000 + w} height={6000} fill="url(#adv-tjsky)" />
    {trees.map((t, k) => <g key={k}><rect x={t.x - 7} y={BASE - t.h} width="14" height={t.h + 40} fill="#6aa86a" /><circle cx={t.x} cy={BASE - t.h} r={t.r} fill={k % 2 ? '#7cc07c' : '#86c883'} /><circle cx={t.x - t.r * .4} cy={BASE - t.h + 12} r={t.r * .55} fill="#73b873" /></g>)}
    {Array.from({ length: Math.ceil((w + 800) / 80) }, (_, k) => { const x = -400 + k * 80, len = 60 + (k * 41) % 90; return <g key={`v${k}`}><path d={`M${x} -400q12 ${200 + len / 2} 0 ${400 + len}`} stroke="#2f7a3a" strokeWidth="4" fill="none" /><ellipse cx={x + 8} cy={len * .6} rx="9" ry="5" fill="#4fae4a" /></g>; })}
    <rect x={-3000} y={BASE + 40} width={6000 + w} height={3000} fill="#4f9e4a" />
  </g>;
}
function Leaf({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="22" fill="none" stroke="#7fd16b" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g className="adv-bob"><circle className="adv-glow" r="28" fill="#c8f08a" /><path d="M-18 13C-20 -8 -5 -23 18 -20C20 3 5 18 -18 13z" fill="#5fbf4a" stroke="#2f7a3a" strokeWidth="3" /><path d="M-15 10L13 -15" stroke="#2f7a3a" strokeWidth="2.5" /></g>}
  </g>;
}
function Garden({ w }: { w: number }) {
  const flowers = Array.from({ length: Math.ceil((w + 800) / 70) }, (_, k) => ({ x: -400 + k * 70 + (k % 3) * 14, h: 30 + (k * 37) % 40, c: ['#ff8fb1', '#ffd166', '#b48cff', '#7fd1ff'][k % 4] }));
  return <g aria-hidden="true">
    <defs><linearGradient id="adv-tgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c6ecff" /><stop offset="1" stopColor="#fff6dc" /></linearGradient></defs>
    <rect x={-3000} y={-3000} width={6000 + w} height={6000} fill="url(#adv-tgsky)" />
    <circle cx={w - 120} cy="90" r="46" fill="#ffe28c" />
    {[[100, 110], [w / 2, 80]].map(([x, y], k) => <g key={k} opacity=".9"><ellipse cx={x} cy={y} rx="60" ry="22" fill="#fff" /><ellipse cx={x + 34} cy={y - 14} rx="34" ry="20" fill="#fff" /></g>)}
    <path d={`M-3000 ${BASE - 70}Q${w / 4} ${BASE - 170} ${w / 2} ${BASE - 80}T${w + 3000} ${BASE - 90}V${BASE + 100}H-3000z`} fill="#a8dc7a" />
    {flowers.map((f, k) => <g key={k}><path d={`M${f.x} ${BASE + 2}v-${f.h}`} stroke="#4f9a3a" strokeWidth="4" /><circle cx={f.x} cy={BASE - f.h} r="9" fill={f.c} /><circle cx={f.x} cy={BASE - f.h} r="3.5" fill="#fff6c4" /></g>)}
    <rect x={-3000} y={BASE + 30} width={6000 + w} height={3000} fill="#7cc35e" />
  </g>;
}
/** A stepping stone with its number: Bunny's number line. */
function Stone({ i, h }: { i: number; h: number }) {
  const x = i * COL, y = top(h);
  return <g>
    <ellipse cx={x + COL / 2} cy={y + 14} rx={COL / 2 - 8} ry="24" fill="#8e8aa8" />
    <ellipse cx={x + COL / 2} cy={y + 6} rx={COL / 2 - 8} ry="24" fill="#cfcbe0" stroke="#6b6688" strokeWidth="4" />
    <text x={x + COL / 2} y={y + 18} textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="34" fill="#3d3a52">{i}</text>
  </g>;
}
function Carrot({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="22" fill="none" stroke="#ff8a1e" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g className="adv-bob"><circle className="adv-glow" r="28" fill="#ffd8a8" /><path d="M-9 -12h18l-9 34z" fill="#ff8a1e" stroke="#b35400" strokeWidth="3" strokeLinejoin="round" /><path d="M-3 -2h6M-4 6h5" stroke="#b35400" strokeWidth="2.5" strokeLinecap="round" /><path d="M0 -12l-8 -12M0 -12l0 -14M0 -12l8 -12" stroke="#3f9a3a" strokeWidth="4" strokeLinecap="round" /></g>}
  </g>;
}
/** Bunny's burrow: a mound behind the stone, so the stone's number still shows. */
function Burrow() {
  return <g><path d="M-58 4q58 -96 116 0z" fill="#8a5a2b" stroke="#5c3a1e" strokeWidth="4" /><ellipse cy="-22" rx="24" ry="17" fill="#3d2410" /><path d="M40 -10v-60" stroke="#8a5a2b" strokeWidth="6" /><rect x="22" y="-92" width="44" height="26" rx="5" fill="#f3e6c4" stroke="#8a5a2b" strokeWidth="3" /><path d="M32 -79h24" stroke="#8a5a2b" strokeWidth="3" strokeLinecap="round" /></g>;
}
function Tile({ i, h }: { i: number; h: number }) {
  const x = i * COL, y = top(h);
  return <g>
    <rect x={x + 3} y={y} width={COL - 6} height={BASE + 60 - y} rx="10" fill="#c98a4a" stroke="#5c331a" strokeWidth="4" />
    {Array.from({ length: h }, (_, k) => <path key={k} d={`M${x + 6} ${y + 18 + k * UNIT}H${x + COL - 6}`} stroke="#a8703a" strokeWidth="3" />)}
    <rect x={x} y={y - 8} width={COL} height="22" rx="10" fill="#5fbf4a" stroke="#2f7a3a" strokeWidth="3" />
    {[18, 50, 84].map(d => <path key={d} d={`M${x + d} ${y - 6}l4 -10 4 10`} fill="#7fd16b" />)}
  </g>;
}
function Bolt({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst"><circle className="adv-burst-ring" r="22" fill="none" stroke="#f6c445" strokeWidth="6" /><text className="adv-burst-text" y="-10" textAnchor="middle">+1</text></g>
      : <g><g className="adv-bob"><circle className="adv-glow" r="30" fill="#f6c445" /><circle r="22" fill="#fff8e1" stroke="#a16908" strokeWidth="4" /><path d="M4 -15L-10 4h10l-3 13 13 -18h-10z" fill="#f6c445" stroke="#a16908" strokeWidth="2" strokeLinejoin="round" /></g></g>}
  </g>;
}

export default function TileStage({ level, view }: { level: TileLevel; view: TileView }) {
  const n = level.heights.length, w = n * COL, jungle = level.theme === 'jungle', garden = level.theme === 'garden';
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(w + 120, 520 * ratio), vh = vw / ratio, vy = BASE + 80 - vh;
  // Byte's height follows the tiles: an arc while hopping, resting on the tile otherwise.
  const from = Math.floor(view.x), to = Math.ceil(view.x), f = view.x - from;
  const h = level.heights[Math.max(0, Math.min(n - 1, from))] * (1 - f) + level.heights[Math.max(0, Math.min(n - 1, to))] * f;
  const bx = (view.x + .5) * COL, by = top(h) - view.lift;
  return <svg ref={ref} className="adv-stage-svg" viewBox={`${w / 2 - vw / 2} ${vy} ${vw} ${vh}`} role="img" aria-label={`${level.title}. ${level.goal}`}>
    {garden ? <Garden w={w} /> : jungle ? <Jungle w={w} /> : <City w={w} />}
    {garden && <g transform={`translate(${(level.dock + .5) * COL} ${top(level.heights[level.dock])})`}><Burrow /></g>}
    {level.heights.map((hh, i) => garden ? <Stone key={i} i={i} h={hh} /> : <Tile key={i} i={i} h={hh} />)}
    {!garden && <g transform={`translate(${(level.dock + .5) * COL} ${top(level.heights[level.dock])})`}>
      <circle className="adv-glow" cy="-40" r="56" fill={view.got.length === level.bolts.length ? '#5fe3d0' : '#f6c445'} />
      {jungle ? <g className="adv-bob"><GigiCell c={2} r={1} x={-50} y={-110} size={100} /></g> : <Sprite cell="dock" x={-50} y={-92} size={100} />}
    </g>}
    {level.bolts.map(b => garden ? <Carrot key={b} x={(b + .5) * COL} y={top(level.heights[b]) - 110} gone={view.got.includes(b)} /> : jungle ? <Leaf key={b} x={(b + .5) * COL} y={top(level.heights[b]) - 120} gone={view.got.includes(b)} /> : <Bolt key={b} x={(b + .5) * COL} y={top(level.heights[b]) - 120} gone={view.got.includes(b)} />)}
    <g transform={`translate(${bx} ${by})`}>
      <ellipse cx="0" cy={view.lift + 4} rx="34" ry="8" fill="#1d3a1d" opacity={view.lift > 8 ? .12 : .25} />
      <g className={`adv-tile-byte adv-tile-byte-${view.mood}`}>{garden ? <BunnyDrawing mood={view.mood === 'cheer' ? 'happy' : view.mood === 'sad' || view.mood === 'bump' ? 'sad' : 'normal'} className="adv-tile-byte-art" x={-50} y={-128} width={100} height={132} /> : jungle ? <GigiCell c={1} r={1} x={-66} y={-128} size={132} /> : <ByteFace mood={view.mood === 'cheer' ? 'happy' : view.mood === 'sad' || view.mood === 'bump' ? 'sad' : 'normal'} className="adv-tile-byte-art" x={-46} y={-122} width={92} height={124} />}</g>
      {view.mood === 'bump' && <g className="adv-dizzy" transform="translate(0 -130)">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -22) scale(.8)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    </g>
  </svg>;
}
