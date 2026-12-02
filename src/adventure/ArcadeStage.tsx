// Stage for Game Lab: Pip the Parrot's arcade cabinet. In game levels the screen shows the
// game objects on a 10 x 6 grid, with the score and lives; the control panel lights up the
// key pressed on each tick. In test levels the screen lists Pip's function and each buggy
// version with whether the tests caught it. This file only draws.
import { useEffect, useRef, useState } from 'react';
import type { ArcadeEvent, ArcadeLevel, ArcadeObjects, GameObj } from './types';

const SHEET = '/images/worlds/pip.png';
const W = 1000, FLOOR = 620, SX = 250, SY = 150, CELL = 50, COLS = 10, ROWS = 6;
export type ArcadeView = { frame: Extract<ArcadeEvent, { type: 'frame' }> | null; variants: Extract<ArcadeEvent, { type: 'variant' }>[]; script: number; pip: 'idle' | 'work' | 'happy' | 'sad' };

const at = (o: GameObj) => ({ x: SX + (Number(o.x) + .5) * CELL, y: SY + (Number(o.y) + .5) * CELL });
function Player({ o }: { o: GameObj }) {
  const p = at(o);
  if (Number(o.x) < 0 || Number(o.x) >= COLS || Number(o.y) < -1 || Number(o.y) >= ROWS + 1) return null;
  return <g transform={`translate(${p.x} ${p.y})`}><rect x="-18" y="-20" width="36" height="36" rx="6" fill="#5fe3d0" stroke="#0f7f74" strokeWidth="3" /><rect x="-10" y="-10" width="6" height="8" fill="#123" /><rect x="4" y="-10" width="6" height="8" fill="#123" /><rect x="-8" y="6" width="16" height="4" fill="#0f7f74" /><rect x="-14" y="16" width="10" height="6" fill="#0f7f74" /><rect x="4" y="16" width="10" height="6" fill="#0f7f74" /></g>;
}
function Coin({ o }: { o: GameObj }) {
  const p = at(o);
  return <g transform={`translate(${p.x} ${p.y})`}><g className="adv-bob"><circle r="14" fill="#f6c445" stroke="#a87a00" strokeWidth="3" /><rect x="-3" y="-8" width="6" height="16" fill="#a87a00" /></g></g>;
}
function Enemy({ o }: { o: GameObj }) {
  const p = at(o);
  if (Number(o.x) < 0 || Number(o.x) >= COLS) return null;
  return <g transform={`translate(${p.x} ${p.y})`}><path d="M-18 14V-6Q-18 -20 0 -20Q18 -20 18 -6V14L12 8L6 14L0 8L-6 14L-12 8z" fill="#ef5350" stroke="#a8322f" strokeWidth="3" /><rect x="-10" y="-8" width="7" height="7" fill="#fff" /><rect x="3" y="-8" width="7" height="7" fill="#fff" /><rect x="-7" y="-6" width="3" height="4" fill="#123" /><rect x="6" y="-6" width="3" height="4" fill="#123" /></g>;
}
function Screen({ level, objects, view }: { level: ArcadeLevel; objects: ArcadeObjects; view: ArcadeView }) {
  const game = objects.game as GameObj | undefined, player = objects.player as GameObj | undefined;
  const uses = (k: string) => (level.watch ?? []).some(w => w.startsWith(k)) || level.solution.includes(k);
  return <g>
    <rect x={SX} y={SY} width={COLS * CELL} height={ROWS * CELL} fill="#0b1030" />
    {Array.from({ length: COLS + 1 }, (_, k) => <path key={`c${k}`} d={`M${SX + k * CELL} ${SY}V${SY + ROWS * CELL}`} stroke="#1b2350" strokeWidth="1.5" />)}
    {Array.from({ length: ROWS + 1 }, (_, k) => <path key={`r${k}`} d={`M${SX} ${SY + k * CELL}H${SX + COLS * CELL}`} stroke="#1b2350" strokeWidth="1.5" />)}
    {Array.from({ length: COLS }, (_, k) => <text key={`n${k}`} x={SX + (k + .5) * CELL} y={SY + ROWS * CELL - 4} textAnchor="middle" fontSize="11" fill="#3b4a8a" fontFamily="ui-monospace, monospace">{k}</text>)}
    <rect x={SX} y={SY + ROWS * CELL - 2} width={COLS * CELL} height="4" fill="#3fae55" />
    {objects.coin && <Coin o={objects.coin as GameObj} />}
    {objects.enemy && <Enemy o={objects.enemy as GameObj} />}
    {Array.isArray(objects.enemies) && objects.enemies.map((e, k) => <Enemy key={k} o={e} />)}
    {player && (uses('player') || level.mode === 'game') && <Player o={player} />}
    {game && <g fontFamily="ui-monospace, monospace" fontWeight="800">
      <text x={SX + 10} y={SY - 12} fontSize="18" fill="#ffe28c">SCORE {String(game.score)}</text>
      <g transform={`translate(${SX + COLS * CELL - 10} ${SY - 18})`}>{Array.from({ length: Math.max(0, Math.min(5, Number(game.lives))) }, (_, k) => <path key={k} transform={`translate(${-k * 26} 0)`} d="M0 6C-4 0 -12 0 -10 -6C-8 -12 -2 -10 0 -6C2 -10 8 -12 10 -6C12 0 4 0 0 6z" fill="#ef5350" />)}</g>
      {game.over === true && <g><rect x={SX + 120} y={SY + 110} width="260" height="70" rx="10" fill="#0b1030" stroke="#ef5350" strokeWidth="4" /><text x={SX + 250} y={SY + 155} textAnchor="middle" fontSize="30" fill="#ef5350">GAME OVER</text></g>}
    </g>}
    {view.frame && <text x={SX + COLS * CELL / 2} y={SY + ROWS * CELL + 26} textAnchor="middle" fontSize="15" fill="#bfc8ff" fontFamily="ui-monospace, monospace">{(level.scripts?.length ?? 1) > 1 ? `test run ${view.script + 1}/${level.scripts!.length} · ` : ''}tick {view.frame.tick + 1}</text>}
  </g>;
}
function TestScreen({ level, view }: { level: ArcadeLevel; view: ArcadeView }) {
  const rows = [{ name: "Pip's real function", real: true }, ...(level.mutants ?? []).map(m => ({ name: m.name, real: false }))];
  return <g fontFamily="ui-monospace, monospace">
    <rect x={SX} y={SY} width={COLS * CELL} height={ROWS * CELL} fill="#0b1030" />
    <text x={SX + 20} y={SY + 34} fontSize="18" fontWeight="800" fill="#ffe28c">TEST LAB</text>
    <text x={SX + 20} y={SY + 58} fontSize="13" fill="#8f9ad8">Your tests must pass on the real one and fail on every bug.</text>
    {rows.map((r, k) => { const v = view.variants.find(x => x.name === r.name); const y = SY + 92 + k * 50;
      return <g key={r.name}>
        <rect x={SX + 16} y={y - 22} width={COLS * CELL - 32} height="40" rx="8" fill={!v ? '#141a44' : v.ok ? '#0f3b3a' : '#3b1420'} stroke={!v ? '#2a3370' : v.ok ? '#13b39f' : '#ef5350'} strokeWidth="2" />
        <text x={SX + 30} y={y + 4} fontSize="14" fill="#e6e9ff">{r.real ? '★ ' : '🐞 '}{r.name}</text>
        <text x={SX + COLS * CELL - 30} y={y + 4} textAnchor="end" fontSize="14" fontWeight="800" fill={!v ? '#5a6398' : v.ok ? '#5fe3d0' : '#ff8a80'}>{!v ? '…' : r.real ? (v.ok ? `all ${v.passed} pass` : `${v.failed.length} fail`) : v.ok ? 'caught!' : 'missed'}</text>
      </g>; })}
  </g>;
}

export default function ArcadeStage({ level, view }: { level: ArcadeLevel; view: ArcadeView }) {
  const ref = useRef<SVGSVGElement>(null);
  const [ratio, setRatio] = useState(16 / 10);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width > 0 && height > 0) setRatio(width / height); });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const vw = Math.max(W, 660 * ratio), vh = vw / ratio, top = FLOOR + 30 - vh;
  const objects = view.frame?.objects ?? level.objects, key = view.frame?.key ?? null;
  const script = level.scripts?.[view.script] ?? [];
  return <svg ref={ref} className="adv-stage-svg" viewBox={`${W / 2 - vw / 2} ${top} ${vw} ${vh}`} role="img" aria-label={`${level.title}. ${level.goal}`}>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="#1a1240" />
    {[[-40, '#ff5fa8'], [1040, '#5fe3d0']].map(([x, c]) => <circle key={String(x)} cx={x as number} cy="200" r="260" fill={c as string} opacity=".12" />)}
    <rect x={-2000} y={FLOOR} width={5000} height="2000" fill="#2a1f5c" />
    {Array.from({ length: 14 }, (_, k) => <path key={k} d={`M${-200 + k * 110} ${FLOOR}l-80 400`} stroke="#3b2a7a" strokeWidth="3" />)}
    {/* the cabinet */}
    <path d={`M${SX - 70} ${FLOOR}V${SY - 60}Q${SX - 70} ${SY - 120} ${SX - 20} ${SY - 120}H${SX + COLS * CELL + 20}Q${SX + COLS * CELL + 70} ${SY - 120} ${SX + COLS * CELL + 70} ${SY - 60}V${FLOOR}z`} fill="#6d4aff" stroke="#241259" strokeWidth="6" />
    <rect x={SX - 50} y={SY - 112} width={COLS * CELL + 100} height="44" rx="10" fill="#241259" />
    <text x={SX + COLS * CELL / 2} y={SY - 81} textAnchor="middle" fontSize="26" fontWeight="700" fill="#ffe28c" fontFamily="Fredoka, sans-serif" className="adv-marquee">PIP'S ARCADE</text>
    <rect x={SX - 20} y={SY - 40} width={COLS * CELL + 40} height={ROWS * CELL + 80} rx="16" fill="#120c2c" />
    {level.mode === 'tests' ? <TestScreen level={level} view={view} /> : <Screen level={level} objects={objects} view={view} />}
    {/* control panel: the lit key is the one pressed on this tick */}
    <path d={`M${SX - 70} ${SY + ROWS * CELL + 50}H${SX + COLS * CELL + 70}L${SX + COLS * CELL + 40} ${SY + ROWS * CELL + 120}H${SX - 40}z`} fill="#4b36a8" stroke="#241259" strokeWidth="5" />
    {[['left', '◀', SX + 60], ['right', '▶', SX + 140], ['space', 'SPACE', SX + 330]].map(([k, label, x]) => <g key={k as string} transform={`translate(${x} ${SY + ROWS * CELL + 86})`}>
      <rect x={k === 'space' ? -70 : -28} y="-20" width={k === 'space' ? 140 : 56} height="40" rx="12" fill={key === k ? '#ffe28c' : '#241259'} stroke={key === k ? '#fff' : '#120c2c'} strokeWidth="3" />
      <text y="6" textAnchor="middle" fontSize={k === 'space' ? 16 : 20} fontWeight="800" fill={key === k ? '#241259' : '#bfc8ff'} fontFamily="ui-monospace, monospace">{label}</text>
    </g>)}
    {/* the key script as a timeline */}
    {level.mode === 'game' && script.length > 0 && <g transform={`translate(${SX + COLS * CELL / 2 - Math.min(script.length, 20) * 13} ${FLOOR - 18})`}>
      {script.slice(0, 20).map((k, i) => <g key={i} transform={`translate(${i * 26} 0)`}><rect x="-11" y="-11" width="22" height="22" rx="5" fill={view.frame?.tick === i ? '#ffe28c' : '#241259'} stroke="#6d4aff" strokeWidth="2" /><text y="5" textAnchor="middle" fontSize="11" fontWeight="800" fill={view.frame?.tick === i ? '#241259' : '#bfc8ff'} fontFamily="ui-monospace, monospace">{k === 'left' ? '◀' : k === 'right' ? '▶' : k === 'space' ? '␣' : '·'}</text></g>)}
    </g>}
    {/* Pip on top of the cabinet */}
    <g transform={`translate(${SX + COLS * CELL + 40} ${SY - 108})`}><g className={`adv-milo adv-milo-${view.pip}`}>
      <svg x={-75} y={-140} width="150" height="150" viewBox="518 518 500 500" overflow="hidden"><image href={SHEET} width="1536" height="1024" /></svg>
    </g></g>
  </svg>;
}
