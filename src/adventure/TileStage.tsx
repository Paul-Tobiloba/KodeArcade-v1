// Little Coders stage: Byte on a row of grass-topped tiles in Robot City, seen from the side.
// Bolts float above their tiles; the charger waits on the last one. This file only draws.
import { useEffect, useRef, useState } from 'react';
import { ByteFace } from './ByteArt';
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
  const n = level.heights.length, w = n * COL;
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
    <City w={w} />
    {level.heights.map((hh, i) => <Tile key={i} i={i} h={hh} />)}
    <g transform={`translate(${(level.dock + .5) * COL} ${top(level.heights[level.dock])})`}>
      <circle className="adv-glow" cy="-40" r="56" fill={view.got.length === level.bolts.length ? '#5fe3d0' : '#f6c445'} />
      <Sprite cell="dock" x={-50} y={-92} size={100} />
    </g>
    {level.bolts.map(b => <Bolt key={b} x={(b + .5) * COL} y={top(level.heights[b]) - 120} gone={view.got.includes(b)} />)}
    <g transform={`translate(${bx} ${by})`}>
      <ellipse cx="0" cy={view.lift + 4} rx="34" ry="8" fill="#1d3a1d" opacity={view.lift > 8 ? .12 : .25} />
      <g className={`adv-tile-byte adv-tile-byte-${view.mood}`}><ByteFace mood={view.mood === 'cheer' ? 'happy' : view.mood === 'sad' || view.mood === 'bump' ? 'sad' : 'normal'} className="adv-tile-byte-art" x={-46} y={-122} width={92} height={124} /></g>
      {view.mood === 'bump' && <g className="adv-dizzy" transform="translate(0 -130)">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -22) scale(.8)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    </g>
  </svg>;
}
