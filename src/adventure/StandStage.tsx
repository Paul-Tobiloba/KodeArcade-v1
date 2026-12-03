// Front-view stage for Decision Jungle: Milo the Monkey's smoothie stand. Customers walk up
// one at a time; the chalkboard shows the menu. This file only draws: the screen decides
// who is at the counter, what is in the blender and how each customer reacts.
import { useEffect, useRef, useState } from 'react';
import type { Animal, Customer, Fruit, StandLevel } from './types';

const SHEET = '/images/worlds/milo.png';
const W = 960, H = 640, FLOOR = 600, COUNTER = 452;
export const BASKET_X: Record<Fruit, number> = { banana: 120, carrot: 196, mango: 272, berry: 348, coconut: 424 };
const BLENDER_X = 650;
export type StandView<I extends string = Fruit> = { at: number; walking: number; cup: I[]; flying: { item: I; f: number } | null; blending: boolean; served: { i: number; ok: boolean } | null; milo: 'idle' | 'think' | 'work' | 'happy' | 'sad' };

/* ---------- Fruit ---------- */
export function FruitIcon({ f, x = 0, y = 0, s = 1 }: { f: Fruit; x?: number; y?: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    {f === 'banana' && <g><path d="M-16 -6C-10 14 14 16 20 -4C12 6 -4 6 -16 -6z" fill="#ffd93b" stroke="#a87a00" strokeWidth="2.5" strokeLinejoin="round" /><path d="M-16 -6l-3 -4" stroke="#6b4a10" strokeWidth="3" strokeLinecap="round" /></g>}
    {f === 'carrot' && <g><path d="M-6 -10L6 -10L1 18z" fill="#ff8a1e" stroke="#a84f00" strokeWidth="2.5" strokeLinejoin="round" /><path d="M-4 -2h6M-2 6h4" stroke="#a84f00" strokeWidth="2" /><path d="M0 -10l-6 -10M0 -10l0 -12M0 -10l6 -10" stroke="#3f9a3a" strokeWidth="3.5" strokeLinecap="round" /></g>}
    {f === 'mango' && <g><ellipse rx="15" ry="12" fill="#ffb12e" stroke="#b86a0c" strokeWidth="2.5" transform="rotate(-20)" /><ellipse cx="-5" cy="-4" rx="5" ry="3" fill="#ffe08a" transform="rotate(-20)" /><path d="M8 -10q8 -8 14 -4q-6 6 -14 4z" fill="#4fae4a" /></g>}
    {f === 'berry' && <g>{[[-7, 3], [7, 3], [0, -6], [0, 9]].map(([bx, by], k) => <circle key={k} cx={bx} cy={by} r="7" fill="#c2407a" stroke="#7a1f4a" strokeWidth="2" />)}<circle cx="-2" cy="-8" r="2" fill="#ff9ad5" /><path d="M0 -12l-4 -6M0 -12l4 -6" stroke="#3f9a3a" strokeWidth="2.5" strokeLinecap="round" /></g>}
    {f === 'coconut' && <g><circle r="14" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="2.5" /><path d="M-14 0a14 14 0 0028 0z" fill="#fff8e8" stroke="#4a2c12" strokeWidth="2.5" /><circle cx="-4" cy="-6" r="1.8" fill="#4a2c12" /><circle cx="4" cy="-6" r="1.8" fill="#4a2c12" /></g>}
  </g>;
}
const JUICE: Record<Fruit, string> = { banana: '#ffe16b', carrot: '#ff9a3c', mango: '#ffc24a', berry: '#d9558f', coconut: '#f4ecd8' };
const mix = (cup: Fruit[]) => cup.length ? JUICE[cup[cup.length - 1]] : '#e8f6ff';

/* ---------- Customers ---------- */
export function AnimalArt({ a, mood = 'idle' }: { a: Animal; mood?: 'idle' | 'happy' | 'sad' }) {
  const eyes = mood === 'happy' ? <g stroke="#1d1d2b" strokeWidth="3.5" fill="none" strokeLinecap="round"><path d="M-14 -58q5 -6 10 0M4 -58q5 -6 10 0" /></g>
    : <g fill="#1d1d2b"><circle cx="-10" cy="-58" r="4.5" /><circle cx="10" cy="-58" r="4.5" /><circle cx="-8.5" cy="-59.5" r="1.4" fill="#fff" /><circle cx="11.5" cy="-59.5" r="1.4" fill="#fff" /></g>;
  const mouth = mood === 'sad' ? <path d="M-7 -38q7 -6 14 0" stroke="#1d1d2b" strokeWidth="3" fill="none" strokeLinecap="round" /> : <path d="M-7 -42q7 7 14 0" stroke="#1d1d2b" strokeWidth="3" fill="none" strokeLinecap="round" />;
  const C: Record<Animal, [string, string, string]> = { monkey: ['#a8642f', '#f2c999', '#7a4520'], rabbit: ['#f2ede6', '#ffd6e0', '#bdb3a6'], bear: ['#8a5a36', '#d9a878', '#5c3a1e'], owl: ['#8a6ac4', '#e8dcff', '#5c4494'], deer: ['#c98a4f', '#f4dcbc', '#8a5a2b'], elephant: ['#9aa4b8', '#cfd6e4', '#6b7590'] };
  const [body, belly, dark] = C[a];
  return <g>
    <ellipse cx="0" cy="0" rx="40" ry="9" fill="#1d3a1d" opacity=".25" />
    {/* ears and extras behind the head */}
    {a === 'rabbit' && <g>{[-14, 14].map(x => <g key={x}><ellipse cx={x} cy="-110" rx="9" ry="28" fill={body} stroke={dark} strokeWidth="3" /><ellipse cx={x} cy="-108" rx="4" ry="19" fill={belly} /></g>)}</g>}
    {a === 'bear' && [-22, 22].map(x => <g key={x}><circle cx={x} cy="-82" r="11" fill={body} stroke={dark} strokeWidth="3" /><circle cx={x} cy="-82" r="5" fill={belly} /></g>)}
    {a === 'monkey' && [-32, 32].map(x => <g key={x}><circle cx={x} cy="-60" r="11" fill={body} stroke={dark} strokeWidth="3" /><circle cx={x} cy="-60" r="6" fill={belly} /></g>)}
    {a === 'deer' && <g stroke={dark} strokeWidth="4" fill="none" strokeLinecap="round"><path d="M-14 -84l-8 -22M-20 -98l-10 -4M14 -84l8 -22M20 -98l10 -4" /></g>}
    {a === 'elephant' && [-34, 34].map(x => <ellipse key={x} cx={x} cy="-60" rx="20" ry="24" fill={body} stroke={dark} strokeWidth="3" />)}
    {a === 'owl' && <path d="M-24 -84l6 -14 8 10M24 -84l-6 -14 -8 10" fill={body} stroke={dark} strokeWidth="3" strokeLinejoin="round" />}
    {/* body */}
    <path d="M-30 -4C-34 -30 -26 -44 0 -44C26 -44 34 -30 30 -4z" fill={body} stroke={dark} strokeWidth="3" />
    <ellipse cx="0" cy="-20" rx="16" ry="17" fill={belly} />
    <ellipse cx="-14" cy="-2" rx="10" ry="6" fill={dark} /><ellipse cx="14" cy="-2" rx="10" ry="6" fill={dark} />
    {/* head */}
    <circle cx="0" cy="-60" r="28" fill={body} stroke={dark} strokeWidth="3" />
    {(a === 'monkey' || a === 'bear' || a === 'deer') && <ellipse cx="0" cy="-48" rx="15" ry="11" fill={belly} />}
    {a === 'owl' && <g><circle cx="-10" cy="-60" r="10" fill={belly} /><circle cx="10" cy="-60" r="10" fill={belly} /><path d="M-4 -50l4 7 4 -7z" fill="#f6c445" /></g>}
    {a === 'elephant' && <path d="M0 -50q-4 22 6 30" stroke={body} strokeWidth="10" fill="none" strokeLinecap="round" />}
    {a === 'rabbit' && <ellipse cx="0" cy="-50" rx="4" ry="3" fill="#ff8fab" />}
    {(a === 'bear' || a === 'deer' || a === 'monkey') && <ellipse cx="0" cy="-52" rx="5" ry="3.5" fill="#1d1d2b" />}
    {eyes}{a !== 'owl' && a !== 'elephant' && mouth}
    <circle cx="-17" cy="-48" r="4" fill="#ff9ab0" opacity=".6" /><circle cx="17" cy="-48" r="4" fill="#ff9ab0" opacity=".6" />
  </g>;
}
function CustomerAt({ c, x, mood, wants, showSize }: { c: Customer; x: number; mood: 'idle' | 'happy' | 'sad'; wants: Fruit[] | null; showSize: boolean }) {
  const s = .85 + (c.size - 1) * .16;
  return <g transform={`translate(${x} ${FLOOR})`}>
    <g className={mood === 'happy' ? 'adv-hop' : mood === 'sad' ? 'adv-gigi-bump' : undefined}><g transform={`scale(${s})`}><AnimalArt a={c.animal} mood={mood} /></g></g>
    {showSize && <g transform={`translate(0 ${-148 * s})`}>{Array.from({ length: 3 }, (_, k) => <circle key={k} cx={(k - 1) * 14} cy="0" r="5" fill={k < c.size ? '#f26b5e' : '#fff'} stroke="#7a1f2a" strokeWidth="2" />)}</g>}
    {wants && <g transform={`translate(0 ${-186 * s})`}>
      <rect x={-Math.max(36, wants.length * 20 + 12)} y="-26" width={Math.max(72, wants.length * 40 + 24)} height="50" rx="22" fill="#fff" stroke="#241259" strokeWidth="3" />
      <path d="M-8 22l8 12 8 -12z" fill="#fff" stroke="#241259" strokeWidth="3" strokeLinejoin="round" /><rect x="-10" y="18" width="20" height="6" fill="#fff" />
      {wants.length ? wants.map((f, k) => <FruitIcon key={k} f={f} x={(k - (wants.length - 1) / 2) * 38} y={0} s={.95} />) : <text y="7" textAnchor="middle" fontSize="18" fontWeight="800" fill="#241259" fontFamily="Fredoka, sans-serif">plain</text>}
    </g>}
    {mood === 'happy' && <path className="adv-heart" d="M0 -10C-6 -20 -20 -14 -14 -2L0 10L14 -2C20 -14 6 -20 0 -10z" transform={`translate(34 ${-150 * s})`} fill="#f26b5e" />}
    {mood === 'sad' && <text x="36" y={-140 * s} fontSize="40" fontWeight="900" fill="#e0533f" fontFamily="Fredoka, sans-serif">?</text>}
  </g>;
}

/* ---------- The stand ---------- */
function Backdrop({ top }: { top: number }) {
  return <g aria-hidden="true">
    <defs>
      <linearGradient id="adv-ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fdcf0" /><stop offset="1" stopColor="#e6f7d8" /></linearGradient>
      <linearGradient id="adv-swood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c98a4a" /><stop offset="1" stopColor="#9a6230" /></linearGradient>
    </defs>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#adv-ssky)" />
    <path d="M-2000 420Q200 330 500 400T3000 380V3000H-2000z" fill="#8fd17a" />
    {[[-60, 300, 90], [80, 260, 70], [900, 250, 90], [1040, 300, 80], [760, 280, 60]].map(([x, y, r], k) => <g key={k}><rect x={x - 8} y={y} width="16" height={FLOOR - y} fill="#6aa86a" /><circle cx={x} cy={y} r={r} fill="#5fb556" /><circle cx={x - r * .35} cy={y - r * .25} r={r * .5} fill="#7cc35e" /></g>)}
    <rect x={-2000} y={FLOOR - 6} width={5000} height="2000" fill="#7ab85a" />
    <rect x={-2000} y={FLOOR - 6} width={5000} height="10" fill="#5fa84a" />
    {Array.from({ length: 30 }, (_, k) => <path key={k} d={`M${-200 + k * 50} ${FLOOR + 6}l5 -14 5 14`} fill="#9ad67a" />)}
    {/* the jungle canopy hangs into the top of the view, whatever its height */}
    <g transform={`translate(0 ${top})`}>
      {Array.from({ length: 22 }, (_, k) => { const x = -300 + k * 75; return <g key={`c${k}`}><circle cx={x} cy={-10 + (k % 3) * 12} r={50 + (k % 4) * 7} fill={k % 2 ? '#2f7a3a' : '#3a8a40'} /><circle cx={x - 16} cy={(k % 3) * 12} r="17" fill="#5fae4a" opacity=".7" /></g>; })}
      {Array.from({ length: 14 }, (_, k) => { const x = -200 + k * 100 + (k % 3) * 18, len = 60 + (k * 37) % 80; return <g key={`v${k}`}><path d={`M${x} 20q10 ${len / 2} 0 ${len}`} stroke="#2f7a3a" strokeWidth="4" fill="none" /><ellipse cx={x + 8} cy={20 + len * .5} rx="9" ry="5" fill="#4fae4a" /><ellipse cx={x - 6} cy={20 + len * .85} rx="8" ry="4.5" fill="#5fbf5a" /></g>; })}
    </g>
  </g>;
}
function Board({ level }: { level: StandLevel }) {
  const rows = level.menu, rowH = Math.min(62, 196 / rows.length);
  return <g transform="translate(80 40)">
    <rect x="-8" y="-8" width="376" height="276" rx="10" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="4" />
    <rect width="360" height="260" rx="6" fill="#244b3a" />
    <text x="180" y="32" textAnchor="middle" fill="#fff8e1" fontSize="24" fontFamily="Fredoka, sans-serif" fontWeight="600">Today's menu</text>
    <path d="M20 44H340" stroke="#fff8e1" strokeWidth="2" strokeDasharray="6 6" opacity=".5" />
    {rows.map((r, k) => <g key={k} transform={`translate(0 ${62 + k * rowH + rowH / 2 - 6})`}>
      {r.animal ? <g transform={`translate(44 ${rowH * .4}) scale(${rowH / 135})`}><AnimalArt a={r.animal} /></g> : null}
      <text x={r.animal ? 78 : 24} y="6" fill="#fff8e1" fontSize="19" fontFamily="Fredoka, sans-serif">{r.animal ? (r.note && r.who !== r.animal ? r.note : '') : r.who}</text>
      <path d="M170 0h26m-8 -6l8 6 -8 6" stroke="#fff8e1" strokeWidth="3" fill="none" strokeLinecap="round" />
      {r.gets.length ? r.gets.map((f, j) => <FruitIcon key={j} f={f} x={224 + j * 38} y={0} s={.9} />) : <text x="210" y="6" fill="#fff8e1" fontSize="19" fontFamily="Fredoka, sans-serif">plain</text>}
      {r.note && (r.note.startsWith('×') || r.note === 'also') && <text x={210 + r.gets.length * 38} y="6" fill="#ffe28c" fontSize="18" fontFamily="Fredoka, sans-serif">{r.note === 'also' ? '+' : r.note}</text>}
    </g>)}
  </g>;
}
function Stand() {
  return <g aria-hidden="true">
    <rect x="40" y="20" width="16" height={FLOOR - 20} fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    <rect x="684" y="20" width="16" height={FLOOR - 20} fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${20 + k * 80} 0h80v34q-40 20 -80 0z`} fill={k % 2 ? '#fff8e1' : '#3fae55'} stroke="#2f7a3a" strokeWidth="3" />)}
    <g transform="translate(560 -8)"><rect x="-110" y="-24" width="220" height="44" rx="12" fill="#ffd54a" stroke="#a87a00" strokeWidth="3" /><text y="8" textAnchor="middle" fontSize="24" fontWeight="700" fill="#5c3a00" fontFamily="Fredoka, sans-serif">Milo's Smoothies</text></g>
  </g>;
}
function Counter({ cup, blending }: { cup: Fruit[]; blending: boolean }) {
  return <g>
    <rect x="20" y={COUNTER} width="700" height={FLOOR - COUNTER} fill="url(#adv-swood)" stroke="#5c331a" strokeWidth="4" />
    {[1, 2, 3].map(k => <path key={k} d={`M20 ${COUNTER + k * 36}H720`} stroke="#7a4a22" strokeWidth="3" />)}
    <rect x="8" y={COUNTER - 16} width="724" height="20" rx="6" fill="#d9a066" stroke="#5c331a" strokeWidth="4" />
    {(Object.keys(BASKET_X) as Fruit[]).map(f => <g key={f} transform={`translate(${BASKET_X[f]} ${COUNTER - 16})`}>
      <path d="M-32 -30H32L26 0H-26z" fill="#d39446" stroke="#8a5a18" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-28 -18H28M-12 -30L-10 0M10 -30L8 0" stroke="#8a5a18" strokeWidth="2" />
      {[-14, 0, 14].map((x, k) => <FruitIcon key={k} f={f} x={x} y={-36 - (k % 2) * 6} s={.8} />)}
      <text y="22" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff8e1" fontFamily="ui-monospace, monospace">{f}</text>
    </g>)}
    <g transform={`translate(${BLENDER_X} ${COUNTER - 16})`} className={blending ? 'adv-blend' : undefined}>
      <rect x="-34" y="-20" width="68" height="20" rx="6" fill="#4a5470" />
      <path d="M-30 -20L-36 -120H36L30 -20z" fill="#e8f6ff" stroke="#6b7590" strokeWidth="3" opacity=".9" />
      <path d={`M-31 -22L${-31 - 4 * Math.min(1, cup.length / 6)} ${-22 - 90 * Math.min(1, cup.length / 6)}H${31 + 4 * Math.min(1, cup.length / 6)}L31 -22z`} fill={mix(cup)} opacity=".9" />
      {cup.slice(-6).map((f, k) => <FruitIcon key={k} f={f} x={(k % 3 - 1) * 16} y={-36 - Math.floor(k / 3) * 26} s={.6} />)}
      <rect x="-40" y="-132" width="80" height="14" rx="6" fill="#4a5470" />
    </g>
  </g>;
}

export default function StandStage({ level, view }: { level: StandLevel; view: StandView }) {
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(W / H);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(W, H * ratio), vh = vw / ratio, top = FLOOR + 40 - vh, view_ = `${W / 2 - vw / 2 + 10} ${top} ${vw} ${vh}`;
  const c = level.customers, here = view.at;
  const spot = 820, queue = (k: number) => spot + 150 + k * 120;
  const mood = (i: number) => view.served?.i === i ? (view.served.ok ? 'happy' : 'sad') : 'idle';
  return <svg ref={ref} className="adv-stage-svg" viewBox={view_} role="img" aria-label={`${level.title}. ${level.goal}`}>
    <Backdrop top={top} />
    <Stand />
    <Board level={level} />
    {/* Milo behind the counter */}
    <g transform={`translate(${BLENDER_X - 130} ${COUNTER + 66})`}><g className={`adv-milo adv-milo-${view.milo}`}>
      <svg x={-110} y={-230} width="220" height="220" viewBox="518 518 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
    </g></g>
    <Counter cup={view.cup} blending={view.blending} />
    {view.flying && <FruitIcon f={view.flying.item} x={BASKET_X[view.flying.item] + (BLENDER_X - BASKET_X[view.flying.item]) * view.flying.f} y={COUNTER - 60 - Math.sin(view.flying.f * Math.PI) * 120 - view.flying.f * 30} s={1.1} />}
    {view.served && <g transform={`translate(${spot - 96} ${COUNTER - 16})`}><path d="M-16 -46L-12 0H12L16 -46z" fill={mix(view.served.ok ? view.cup : view.cup)} stroke="#6b7590" strokeWidth="3" /><path d="M4 -46l10 -20" stroke="#f26b5e" strokeWidth="4" strokeLinecap="round" /></g>}
    {/* the queue: the customer at the counter, then up to two waiting */}
    {c.map((cust, i) => {
      if (i < here || i > here + 2) return null;
      const x = i === here ? spot + view.walking * 150 : queue(i - here - 1);
      return <g key={i} opacity={i === here ? 1 : .85}><CustomerAt c={cust} x={x} mood={mood(i)} wants={i === here && !view.walking ? level.order(cust) : null} showSize={level.facts.includes('size')} /></g>;
    })}
  </svg>;
}
