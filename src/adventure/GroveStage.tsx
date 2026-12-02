// Side-view stage for Treasure Grove: Nova the Squirrel and a row of tree hollows numbered
// from 0, the list `holes`. Each hollow shows its treasure and its name in quotes, so the
// list on screen matches the list in code. This file only draws.
import { useEffect, useRef, useState } from 'react';
import { show } from './groveRunner';
import type { GroveLevel, GroveValue } from './types';

const SHEET = '/images/worlds/nova.png';
const W = 1000, GROUND = 540;
export type GroveView = { round: number; holes: string[]; basket: string[]; at: number | null; walk: number; digging: { at: number; item: string; f: number } | null; said: { value: GroveValue; ok: boolean } | null; nova: 'idle' | 'work' | 'happy' | 'sad' };

/** Treasure icons; words with no picture are shown on a little parchment. */
export function Treasure({ name, s = 1 }: { name: string; s?: number }) {
  const n = name.toLowerCase();
  const art = n === 'acorn' || n === 'nut' ? <g><path d="M-12 -2Q-12 18 0 22Q12 18 12 -2z" fill="#c98a4a" stroke="#6b4420" strokeWidth="2.5" /><path d="M-15 -2Q0 -16 15 -2Q0 2 -15 -2z" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="2.5" /><path d="M0 -10v-6" stroke="#4a2c12" strokeWidth="3" strokeLinecap="round" /></g>
    : n === 'gem' ? <g><path d="M-14 -6L-6 -16H6L14 -6L0 16z" fill="#5fe3d0" stroke="#0f7f74" strokeWidth="2.5" strokeLinejoin="round" /><path d="M-14 -6H14M-6 -16L0 -6L6 -16M0 -6V16" stroke="#0f7f74" strokeWidth="1.5" fill="none" /></g>
    : n === 'coin' ? <g><circle r="14" fill="#f6c445" stroke="#a87a00" strokeWidth="2.5" /><circle r="9" fill="none" stroke="#a87a00" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#a87a00">★</text></g>
    : n === 'shell' ? <g><path d="M-14 8Q-16 -14 0 -16Q16 -14 14 8z" fill="#ffd6e0" stroke="#c2407a" strokeWidth="2.5" /><path d="M0 8V-14M-7 8L-4 -12M7 8L4 -12" stroke="#c2407a" strokeWidth="1.5" /></g>
    : n === 'key' ? <g><circle cx="-8" r="8" fill="none" stroke="#a87a00" strokeWidth="4" /><path d="M0 0H16M12 0v6M8 0v5" stroke="#a87a00" strokeWidth="4" strokeLinecap="round" /></g>
    : n === 'feather' ? <g><path d="M-12 14Q-10 -10 12 -16Q8 6 -12 14z" fill="#8ab4ff" stroke="#3d5fa8" strokeWidth="2.5" /><path d="M-12 14L8 -10" stroke="#3d5fa8" strokeWidth="1.5" /></g>
    : n === 'mushroom' ? <g><rect x="-5" y="0" width="10" height="14" rx="3" fill="#fff8e8" stroke="#8a6a48" strokeWidth="2" /><path d="M-16 2Q-14 -16 0 -16Q14 -16 16 2z" fill="#ef5350" stroke="#a8322f" strokeWidth="2.5" /><circle cx="-6" cy="-8" r="2.5" fill="#fff" /><circle cx="6" cy="-6" r="2" fill="#fff" /></g>
    : n === 'pinecone' ? <g><ellipse rx="10" ry="15" fill="#a8703a" stroke="#5c3a1e" strokeWidth="2.5" /><path d="M-9 -6h18M-10 2h20M-8 9h16" stroke="#5c3a1e" strokeWidth="1.8" /></g>
    : n === 'egg' ? <ellipse rx="11" ry="14" fill="#fff8e8" stroke="#bda98a" strokeWidth="2.5" />
    : n.includes('berry') ? <g>{[[-6, 2], [6, 2], [0, -6], [0, 9]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="6.5" fill={n.startsWith('blue') ? '#3d5fa8' : n.startsWith('rasp') ? '#c2407a' : '#ef5350'} stroke="#3a1f2a" strokeWidth="1.8" />)}<path d="M0 -11l-4 -6M0 -11l4 -6" stroke="#3f9a3a" strokeWidth="2.5" strokeLinecap="round" /></g>
    : <g><rect x="-22" y="-12" width="44" height="24" rx="4" fill="#fff3d6" stroke="#b08a54" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4a20" fontFamily="ui-monospace, monospace">{name.slice(0, 6)}</text></g>;
  return <g transform={`scale(${s})`}>{art}</g>;
}

function Grove() {
  return <g aria-hidden="true">
    <defs><linearGradient id="adv-gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3b0" /><stop offset="1" stopColor="#fff6e0" /></linearGradient></defs>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="url(#adv-gsky)" />
    <path d="M-2000 420Q200 330 500 380T3000 360V3000H-2000z" fill="#e8b46a" opacity=".6" />
    {[[-40, 300, 90, '#e2865c'], [160, 250, 80, '#f6c445'], [820, 260, 90, '#e2865c'], [1010, 300, 80, '#f6a33c'], [620, 230, 60, '#f6c445']].map(([x, y, r, c], k) => <g key={k}><rect x={(x as number) - 9} y={y as number} width="18" height={GROUND - (y as number)} fill="#8a5a2b" /><circle cx={x as number} cy={y as number} r={r as number} fill={c as string} /><circle cx={(x as number) - (r as number) * .35} cy={(y as number) - (r as number) * .25} r={(r as number) * .45} fill="#ffd27a" opacity=".7" /></g>)}
    <rect x={-2000} y={GROUND} width={5000} height="2000" fill="#a8c25a" />
    <rect x={-2000} y={GROUND} width={5000} height="12" fill="#86a046" />
    {Array.from({ length: 24 }, (_, k) => <path key={k} d={`M${-150 + k * 55} ${GROUND + 30}l8 -6 8 6`} fill="#e2865c" opacity=".7" />)}
  </g>;
}

export default function GroveStage({ level, view }: { level: GroveLevel; view: GroveView }) {
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(W + 20, 600 * ratio), vh = vw / ratio, top = GROUND + 100 - vh;
  const n = view.holes.length, gap = Math.min(104, 700 / Math.max(1, n)), x0 = 250 + (700 - gap * (n - 1)) / 2 - gap / 2 + gap / 2;
  const hx = (i: number) => x0 + i * gap;
  const round = level.rounds[view.round], goal = level.goal_(round);
  const novaX = view.at === null ? 130 : view.walk < 1 ? 130 + (hx(view.at) - 130) * view.walk : hx(view.at);
  return <svg ref={ref} className="adv-stage-svg" viewBox={`${W / 2 - vw / 2} ${top} ${vw} ${vh}`} role="img" aria-label={`${level.title}. ${level.goal}`}>
    <Grove />
    {/* the wish list or the owl's question */}
    <g transform="translate(30 40)">
      <rect width="360" height={goal.basket ? 150 : 120} rx="10" fill="#fff3d6" stroke="#b08a54" strokeWidth="4" />
      <text x="18" y="34" fontSize="20" fontWeight="700" fill="#6b4a20" fontFamily="Fredoka, sans-serif">{goal.basket ? 'Wish list' : 'The owl asks'}</text>
      {level.rounds.length > 1 && <g transform="translate(250 14)"><rect width="96" height="28" rx="14" fill="#6b4a20" /><text x="48" y="19" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff3d6" fontFamily="Fredoka, sans-serif">Grove {view.round + 1}/{level.rounds.length}</text></g>}
      {goal.basket && <g>{goal.basket.slice(0, 9).map((b, k) => <g key={k} transform={`translate(${36 + k * 36} 76)`} opacity={view.basket.filter(x => x === b).length > goal.basket!.slice(0, k).filter(x => x === b).length ? .35 : 1}><Treasure name={b} s={.9} /></g>)}</g>}
      {goal.basket && round.wanted && <text x="18" y="132" fontSize="15" fill="#6b4a20" fontFamily="ui-monospace, monospace">wanted = {show(round.wanted)}</text>}
      {!goal.basket && <foreignObject x="16" y="44" width="330" height="70"><div className="adv-grove-q">{level.question}</div></foreignObject>}
    </g>
    {/* the owl on its treasure chest */}
    {(goal.say !== undefined) && <g transform="translate(880 400)">
      <rect x="-56" y="40" width="112" height="70" rx="10" fill="#c98a4a" stroke="#5c331a" strokeWidth="4" /><rect x="-56" y="40" width="112" height="22" fill="#a8703a" stroke="#5c331a" strokeWidth="4" /><rect x="-10" y="52" width="20" height="22" rx="4" fill="#f6c445" stroke="#a87a00" strokeWidth="3" />
      <g transform="translate(0 40)"><ellipse rx="30" ry="36" cy="-36" fill="#8a6a48" stroke="#4a2c12" strokeWidth="3" /><circle cx="-12" cy="-46" r="11" fill="#fff8e8" /><circle cx="12" cy="-46" r="11" fill="#fff8e8" /><circle cx="-12" cy="-46" r="5" fill="#1d1d2b" /><circle cx="12" cy="-46" r="5" fill="#1d1d2b" /><path d="M-4 -36l4 7 4 -7z" fill="#f6c445" /><path d="M-26 -66l8 -10 6 10M26 -66l-8 -10 -6 10" fill="#8a6a48" stroke="#4a2c12" strokeWidth="2.5" strokeLinejoin="round" /></g>
      {view.said && <g transform="translate(-10 -110)">
        <rect x={-Math.min(220, 30 + show(view.said.value).length * 9)} y="-26" width={Math.min(440, 60 + show(view.said.value).length * 18)} height="46" rx="16" fill="#fff" stroke={view.said.ok ? '#13b39f' : '#e0533f'} strokeWidth="3" />
        <text y="5" textAnchor="middle" fontSize="18" fontWeight="700" fill="#241259" fontFamily="ui-monospace, monospace">{show(view.said.value).slice(0, 40)}</text>
        <circle cx={Math.min(220, 30 + show(view.said.value).length * 9) + 6} cy="-26" r="14" fill={view.said.ok ? '#13b39f' : '#e0533f'} /><path d={view.said.ok ? `M${Math.min(220, 30 + show(view.said.value).length * 9) - 1} -26l5 5 9 -10` : `M${Math.min(220, 30 + show(view.said.value).length * 9)} -32l12 12M${Math.min(220, 30 + show(view.said.value).length * 9) + 12} -32l-12 12`} stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>}
    </g>}
    {/* the hollows: the list `holes`, numbered from 0 */}
    {view.holes.map((item, i) => <g key={i} transform={`translate(${hx(i)} ${GROUND})`}>
      <path d={`M${-gap * .42} 0V-70Q${-gap * .42} -86 ${-gap * .3} -88H${gap * .3}Q${gap * .42} -86 ${gap * .42} -70V0z`} fill="#a8703a" stroke="#5c3a1e" strokeWidth="3" />
      <ellipse cy="-88" rx={gap * .36} ry="8" fill="#d9a066" stroke="#5c3a1e" strokeWidth="2.5" />
      <ellipse cy="-42" rx={gap * .26} ry="26" fill="#3a2414" />
      {item && !(view.digging && view.digging.at === i) && <g transform="translate(0 -42)"><Treasure name={item} s={Math.min(1, gap / 90)} /></g>}
      <text y="30" textAnchor="middle" fontSize="22" fontWeight="800" fill="#4a2c12" fontFamily="Fredoka, sans-serif">{i}</text>
      <text y="52" textAnchor="middle" fontSize={Math.min(13, gap / 7)} fill="#6b4a20" fontFamily="ui-monospace, monospace">{item ? `"${item}"` : '""'}</text>
    </g>)}
    <text x={hx(0) - gap * .55} y={GROUND + 30} textAnchor="end" fontSize="16" fill="#6b4a20" fontFamily="ui-monospace, monospace">holes</text>
    {/* Nova's basket */}
    <g transform={`translate(110 ${GROUND - 4})`}>
      <svg x={-60} y={-110} width="120" height="120" viewBox="1030 518 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
      {view.basket.length > 0 && <g transform="translate(0 -128)"><rect x="-26" y="-16" width="52" height="28" rx="14" fill="#6b4a20" /><text y="5" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" fontFamily="Fredoka, sans-serif">{view.basket.length}</text></g>}
    </g>
    {view.digging && (() => { const f = view.digging.f, sx = hx(view.digging.at), y = GROUND - 42 - Math.sin(f * Math.PI) * 140; return <g transform={`translate(${sx + (110 - sx) * f} ${y + (f * 20)})`}><Treasure name={view.digging.item} /></g>; })()}
    {/* Nova */}
    <g transform={`translate(${novaX} ${view.at === null ? GROUND : GROUND - 88 * Math.min(1, view.walk * 1.5)})`}><g className={`adv-milo adv-milo-${view.nova}`}>
      <svg x={-70} y={-136} width="140" height="140" viewBox="518 518 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
    </g></g>
  </svg>;
}
