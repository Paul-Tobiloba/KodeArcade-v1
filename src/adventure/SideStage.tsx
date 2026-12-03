// The side-view stage for Looping Jungle: a row of jungle columns seen from the front,
// with Gigi the Gecko. Gigi's position is a column number plus a height; the screen
// interpolates between them, so this file only draws.
import { useEffect, useRef, useState } from 'react';
import type { SideLevel } from './types';

export const COL = 84, UNIT = 70, BASE = 560; // column width, one height level, y of the river surface
const SHEET = '/images/worlds/gigi.png';
export type GigiPose = { x: number; y: number; lift: number; mood: 'idle' | 'walk' | 'jump' | 'climb' | 'bump' | 'fall' | 'cheer' | 'work' };
export type SideScene = { leaves: number[]; planks: Map<number, number>; fruit: number; carrying: number; basket: number; burst: number | null; flying: number };

const top = (h: number) => BASE - h * UNIT;
const rand = (seed: number) => { let v = seed; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };

/** One cell of the Gigi sheet (3 x 2 cells of 512px), shown at `size`. */
function Cell({ c, r, x, y, size, flip = false }: { c: number; r: number; x: number; y: number; size: number; flip?: boolean }) {
  return <svg x={x} y={y} width={size} height={size} viewBox={`${c * 512 + 6} ${r * 512 + 6} 500 500`} overflow="hidden"><g transform={flip ? 'translate(1536 0) scale(-1 1)' : undefined}><image href={SHEET} width="1536" height="1024" /></g></svg>;
}

function Backdrop({ w, skyTop }: { w: number; skyTop: number }) {
  const r = rand(7), trees = Array.from({ length: Math.ceil(w / 120) + 8 }, (_, i) => [-400 + i * 120 + r() * 60, 150 + r() * 80, 60 + r() * 40] as const);
  return <g aria-hidden="true">
    <defs>
      <linearGradient id="adv-jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe9d0" /><stop offset=".55" stopColor="#e6f6c8" /><stop offset="1" stopColor="#cfeaa8" /></linearGradient>
      <linearGradient id="adv-jwater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3ab0b8" /><stop offset="1" stopColor="#1f7d8a" /></linearGradient>
      <linearGradient id="adv-jsoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8693a" /><stop offset="1" stopColor="#7a4523" /></linearGradient>
    </defs>
    <rect x={-3000} y={-3000} width={6000 + w} height={6000} fill="url(#adv-jsky)" />
    {[0, 1, 2, 3].map(k => <path key={k} d={`M${120 + k * 260} -60L${60 + k * 260} 560L${200 + k * 260} 560z`} fill="#fffbe0" opacity=".25" />)}
    {/* far hills and tree line */}
    <path d={`M-3000 420 Q${w * .15} 300 ${w * .35} 380 T${w * .75} 360 T${w + 3000} 390 V900 H-3000z`} fill="#9fd39a" />
    {trees.map(([x, y, s], k) => <g key={k} transform={`translate(${x} ${y})`}><rect x="-6" y="0" width="12" height={420 - y} fill="#6aa86a" /><circle r={s * .55} fill="#7cc07c" /><circle cx={-s * .35} cy={s * .2} r={s * .4} fill="#86c883" /><circle cx={s * .35} cy={s * .15} r={s * .42} fill="#73b873" /></g>)}
    <path d={`M-3000 480 Q${w * .25} 410 ${w * .5} 470 T${w + 3000} 450 V900 H-3000z`} fill="#6fb86a" />
    {/* hanging vines and leaves from the canopy above */}
    <g transform={`translate(0 ${skyTop + 6})`}>
    <rect x={-3000} y={-3000} width={6000 + w} height={2990} fill="#2f7a3a" />
    {Array.from({ length: Math.ceil((w + 1200) / 70) }, (_, k) => { const x = -600 + k * 70; return <g key={`c${k}`}><circle cx={x} cy={-14 + (k % 3) * 10} r={46 + (k % 4) * 6} fill={k % 2 ? '#2f7a3a' : '#3a8a40'} /><circle cx={x - 14} cy={-4 + (k % 3) * 10} r="16" fill="#5fae4a" opacity=".7" /></g>; })}
    {Array.from({ length: Math.ceil(w / 90) + 2 }, (_, k) => { const x = -40 + k * 90 + (k % 3) * 14, len = 70 + (k * 37) % 90; return <g key={`v${k}`}><path d={`M${x} 0q10 ${len / 2} 0 ${len}`} stroke="#2f7a3a" strokeWidth="4" fill="none" /><ellipse cx={x + 8} cy={len * .5} rx="9" ry="5" fill="#4fae4a" transform={`rotate(30 ${x + 8} ${len * .5})`} /><ellipse cx={x - 6} cy={len * .8} rx="8" ry="4.5" fill="#5fbf5a" transform={`rotate(-30 ${x - 6} ${len * .8})`} /></g>; })}
    </g>
    {/* river along the bottom: seen only in the gaps */}
    <rect x={-3000} y={BASE + 10} width={6000 + w} height={3000} fill="url(#adv-jwater)" />
    <path className="adv-flow" d={`M-200 ${BASE + 30}H${w + 200}M-200 ${BASE + 70}H${w + 200}`} stroke="#bff0e8" strokeWidth="3" strokeDasharray="22 18" opacity=".6" />
  </g>;
}

function Column({ i, h, log, vine, prevH, last }: { i: number; h: number; log?: boolean; vine?: boolean; prevH: number; last: boolean }) {
  const x = i * COL, y = top(h);
  return <g>
    <rect x={x} y={y + 8} width={COL} height={900} fill="url(#adv-jsoil)" />
    {Array.from({ length: h + 2 }, (_, k) => <g key={k}>{[0, 1].map(j => <ellipse key={j} cx={x + 18 + j * 44 + (k % 2) * 10} cy={y + 40 + k * 40 + j * 14} rx="9" ry="5" fill="#8c5330" opacity=".7" />)}</g>)}
    {last && <rect x={x + COL - 4} y={y + 8} width="4" height={900} fill="#5c331a" opacity=".5" />}
    {prevH !== h && <rect x={x} y={y + 8} width="4" height={900} fill="#5c331a" opacity=".5" />}
    <rect x={x - 1} y={y - 4} width={COL + 2} height="20" rx="8" fill="#5fbf4a" />
    <rect x={x - 1} y={y + 8} width={COL + 2} height="8" fill="#3f9a3a" />
    {[10, 30, 52, 70].map(d => <path key={d} d={`M${x + d} ${y - 2}l3 -9 3 9`} fill="#7fd16b" />)}
    <circle cx={x + COL / 2} cy={y + 2} r="4" fill="#3f9a3a" opacity=".6" />
    {vine && <g>
      <path d={`M${x + 4} ${y}q-10 ${(top(prevH) - y) / 2} 0 ${top(prevH) - y}`} stroke="#2f7a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
      {Array.from({ length: Math.max(1, Math.floor((top(prevH) - y) / 26)) }, (_, k) => <ellipse key={k} cx={x + (k % 2 ? 10 : -4)} cy={y + 16 + k * 26} rx="9" ry="5" fill="#4fae4a" transform={`rotate(${k % 2 ? 30 : -30} ${x + (k % 2 ? 10 : -4)} ${y + 16 + k * 26})`} />)}
    </g>}
    {log && <g transform={`translate(${x + COL / 2} ${y - 22})`}>
      <ellipse cx="3" cy="22" rx="38" ry="6" fill="#1d3a1d" opacity=".25" />
      <rect x="-34" y="-20" width="62" height="40" rx="18" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
      <path d="M-24 -10h40M-28 4h44" stroke="#6b4420" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="28" cy="0" rx="12" ry="20" fill="#d9a066" stroke="#4a2c12" strokeWidth="3" /><ellipse cx="28" cy="0" rx="6" ry="11" fill="none" stroke="#a8703a" strokeWidth="2.5" />
      <path d="M-12 -20q4 -10 12 -8" stroke="#4fae4a" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>}
  </g>;
}

function Leaf({ x, y, gone }: { x: number; y: number; gone: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    {gone ? <g className="adv-burst" aria-hidden="true">
      <circle className="adv-burst-ring" r="18" fill="none" stroke="#7fd16b" strokeWidth="5" />
      {[0, 60, 120, 180, 240, 300].map(a => <circle key={a} className="adv-burst-dot" r="4" fill="#c8f08a" style={{ ['--a' as string]: `${a}deg` }} />)}
      <text className="adv-burst-text" y="-8" textAnchor="middle">+1</text>
    </g> : <g className="adv-bob">
      <circle className="adv-glow" r="24" fill="#c8f08a" />
      <path d="M-14 10C-16 -6 -4 -18 14 -16C16 2 4 14 -14 10z" fill="#5fbf4a" stroke="#2f7a3a" strokeWidth="2.5" />
      <path d="M-12 8L10 -12" stroke="#2f7a3a" strokeWidth="2" />
    </g>}
  </g>;
}
function GoldenLeaf({ x, y, ready }: { x: number; y: number; ready: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="60" fill="#ffd54a" />
    <path d="M-30 92L-22 70H22L30 92z" fill="#9a9a86" stroke="#6b6b5c" strokeWidth="3" strokeLinejoin="round" /><path d="M-22 70Q0 60 22 70" fill="#5fa84a" />
    <g className={ready ? 'adv-dock-ready' : 'adv-bob'}><Cell c={2} r={1} x={-50} y={-58} size={100} /></g>
  </g>;
}
function Tree({ x, y, fruit }: { x: number; y: number; fruit: number }) {
  const spots = [[-36, -150], [-10, -170], [18, -150], [40, -168], [-30, -120], [30, -122], [0, -135], [-48, -142]];
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-12 0C-10 -50 -14 -90 -6 -120H8C12 -90 10 -50 14 0z" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    <circle cx="0" cy="-150" r="62" fill="#2f8f45" /><circle cx="-34" cy="-170" r="34" fill="#3fae55" /><circle cx="30" cy="-176" r="30" fill="#3fae55" /><circle cx="-16" cy="-186" r="16" fill="#7cc35e" />
    {spots.slice(0, fruit).map(([fx, fy], k) => <g key={k} transform={`translate(${fx} ${fy})`}><ellipse rx="10" ry="12" fill="#ffb12e" stroke="#b86a0c" strokeWidth="2.5" /><path d="M0 -12q4 -6 8 -6" stroke="#2f7a3a" strokeWidth="3" fill="none" /><ellipse cx="-3" cy="-4" rx="3" ry="4" fill="#ffe08a" /></g>)}
  </g>;
}
function Basket({ x, y, count, need }: { x: number; y: number; count: number; need: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="3" cy="2" rx="36" ry="6" fill="#1d3a1d" opacity=".25" />
    {Array.from({ length: Math.min(count, 8) }, (_, k) => <ellipse key={k} cx={-20 + (k % 4) * 13} cy={-44 - Math.floor(k / 4) * 10} rx="8" ry="9" fill="#ffb12e" stroke="#b86a0c" strokeWidth="2" />)}
    <path d="M-34 -40H34L26 0H-26z" fill="#d39446" stroke="#8a5a18" strokeWidth="3" strokeLinejoin="round" />
    <path d="M-30 -28H30M-28 -16H28M-14 -40L-12 0M2 -40V0M16 -40L14 0" stroke="#8a5a18" strokeWidth="2.5" />
    <g transform="translate(0 -70)"><rect x="-24" y="-14" width="48" height="26" rx="13" fill={count >= need ? '#13b39f' : '#241259'} /><text y="5" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800" fontFamily="Fredoka, sans-serif">{count}/{need}</text></g>
  </g>;
}
function Plank({ x, y }: { x: number; y: number }) {
  return <g className="adv-plank" transform={`translate(${x} ${y})`}>
    <rect x="-2" y="-2" width={COL + 4} height="20" rx="4" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    <path d={`M${COL * .33} -2v20M${COL * .66} -2v20`} stroke="#4a2c12" strokeWidth="2" />
    <path d={`M0 18q${COL / 2} 18 ${COL} 0`} stroke="#c9a46a" strokeWidth="3" fill="none" />
  </g>;
}

/** Gigi, drawn from the sheet. `pose.x` is a column (can be fractional), `pose.y` the height under Gigi's feet. */
function Gigi({ pose, carrying }: { pose: GigiPose; carrying: number }) {
  const cx = (pose.x + .5) * COL, cy = BASE - pose.y * UNIT - pose.lift;
  return <g transform={`translate(${cx} ${cy})`}>
    <ellipse cx="0" cy="2" rx={pose.lift > 6 ? 22 : 30} ry="6" fill="#1d3a1d" opacity={pose.lift > 6 ? .12 : .25} transform={`translate(0 ${pose.lift})`} />
    <g className={`adv-gigi adv-gigi-${pose.mood}`}><Cell c={1} r={1} x={-62} y={-116} size={124} /></g>
    {carrying > 0 && <g transform="translate(-30 -96)"><circle r="14" fill="#ffb12e" stroke="#b86a0c" strokeWidth="2.5" /><text y="5" textAnchor="middle" fill="#5c2f00" fontSize="15" fontWeight="800" fontFamily="Fredoka, sans-serif">{carrying}</text></g>}
    {pose.mood === 'bump' && <g className="adv-dizzy" transform="translate(0 -110)" aria-hidden="true">{[0, 120, 240].map(a => <path key={a} d="M0 -9l2.6 5.4 6 .8-4.4 4.1 1.1 5.9L0 14.3l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z" transform={`rotate(${a}) translate(0 -22) scale(.7)`} fill="#f6c445" stroke="#a16908" strokeWidth="1.5" />)}</g>}
    {pose.mood === 'fall' && <g aria-hidden="true">{[-60, -30, 0, 30, 60].map(a => <circle key={a} className="adv-drop" r="7" fill="#bff0e8" stroke="#1f7d8a" strokeWidth="2" style={{ ['--a' as string]: `${a - 90}deg` }} />)}</g>}
  </g>;
}

export default function SideStage({ level, pose, scene, ruler }: { level: SideLevel; pose: GigiPose; scene: SideScene; ruler: boolean }) {
  const w = level.cols.length * COL;
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // Camera: always the whole path plus a margin, widened or heightened to fill the panel.
  const boxW = w + 60, boxH = 520;
  const vw = Math.max(boxW, boxH * ratio), vh = vw / ratio;
  const skyTop = BASE + 130 - vh, view = `${w / 2 - vw / 2} ${skyTop} ${vw} ${vh}`;
  const heights = level.cols.map((c, i) => c.h || scene.planks.get(i) || 0);
  const leafY = (i: number) => top(heights[i] || level.cols[i].h || 1) - (level.cols[i].log ? 110 : 86);
  return <svg ref={ref} className="adv-stage-svg" viewBox={view} role="img" aria-label={`${level.title}. Gigi must ${level.goal.toLowerCase()}`}>
    <Backdrop w={w} skyTop={skyTop} />
    {level.cols.map((c, i) => c.h > 0 && <Column key={i} i={i} h={c.h} log={c.log} vine={c.vine} prevH={i ? level.cols[i - 1].h : c.h} last={i === level.cols.length - 1 || level.cols[i + 1].h !== c.h} />)}
    {[...scene.planks].map(([i, h]) => <Plank key={i} x={i * COL} y={top(h) - 2} />)}
    {level.tree && <Tree x={(level.tree.x + .5) * COL} y={top(level.cols[level.tree.x].h)} fruit={scene.fruit} />}
    {level.basket && <Basket x={(level.basket.x + .5) * COL} y={top(level.cols[level.basket.x].h)} count={scene.basket} need={level.basket.need} />}
    {scene.flying > 0 && level.tree && <ellipse className="adv-mango-fly" cx={(pose.x + .5) * COL - 20} cy={top(pose.y) - 100} rx="10" ry="12" fill="#ffb12e" stroke="#b86a0c" strokeWidth="2.5" />}
    {ruler && level.cols.map((c, i) => (c.h > 0 || scene.planks.has(i)) && <text key={`n${i}`} className="adv-col-num" x={(i + .5) * COL} y={top(heights[i]) + 34} textAnchor="middle">{i - Math.round(pose.x) === 0 ? '•' : i - Math.round(pose.x)}</text>)}
    <GoldenLeaf x={(level.finish + .5) * COL} y={top(level.cols[level.finish].h) - 92} ready={scene.leaves.length >= level.leaves.length && (!level.basket || scene.basket >= level.basket.need)} />
    {level.leaves.map(i => <Leaf key={i} x={(i + .5) * COL} y={leafY(i)} gone={scene.leaves.includes(i)} />)}
    <Gigi pose={pose} carrying={scene.carrying} />
    {pose.mood === 'fall' && <circle className="adv-splash" cx={(pose.x + .5) * COL} cy={BASE + 12} r="40" />}
  </svg>;
}
