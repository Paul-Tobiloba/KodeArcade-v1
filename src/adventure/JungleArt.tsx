// Looping Jungle art for the world's journey map, in the same flat, chunky style as Robot City.
const rand = (seed: number) => { let v = seed; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
const scatter = (n: number, seed: number, [x, y, w, h]: [number, number, number, number]) => { const r = rand(seed); return Array.from({ length: n }, () => [x + r() * w, y + r() * h, r()] as const); };

function Canopy({ x, y, r, tone = 0 }: { x: number; y: number; r: number; tone?: number }) {
  const [dark, mid, light] = [['#1f6b34', '#2f8f45', '#5fbf5a'], ['#17583a', '#22794d', '#49a86a'], ['#2a7a2e', '#3f9a3a', '#7cc35e']][tone % 3];
  return <g transform={`translate(${x} ${y})`}>
    <circle cx={r * .12} cy={r * .2} r={r} fill="#0d2e1b" opacity=".35" />
    <circle r={r} fill={dark} />
    <circle cx={-r * .32} cy={-r * .28} r={r * .55} fill={mid} /><circle cx={r * .35} cy={-r * .1} r={r * .45} fill={mid} /><circle cx={-r * .05} cy={r * .38} r={r * .42} fill={mid} />
    <circle cx={-r * .42} cy={-r * .4} r={r * .22} fill={light} /><circle cx={r * .3} cy={-r * .22} r={r * .16} fill={light} />
  </g>;
}
/** A palm seen from above: fronds around a cluster of coconuts. */
function Palm({ x, y, r = 30, turn = 0 }: { x: number; y: number; r?: number; turn?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <ellipse cx="5" cy="8" rx={r} ry={r * .9} fill="#0d2e1b" opacity=".28" />
    {[0, 51, 103, 154, 206, 257, 309].map(a => <g key={a} transform={`rotate(${a})`}><path d={`M0 0C${r * .3} ${-r * .28} ${r * .8} ${-r * .3} ${r} ${-r * .06}C${r * .75} ${r * .12} ${r * .3} ${r * .16} 0 0z`} fill={a % 2 ? '#2f9a4a' : '#3fae55'} /><path d={`M2 -1Q${r * .5} ${-r * .14} ${r * .95} ${-r * .07}`} stroke="#8fdc74" strokeWidth="2" fill="none" /></g>)}
    <circle r={r * .2} fill="#8a5a2b" /><circle cx={-r * .07} cy={-r * .06} r={r * .1} fill="#a87038" /><circle cx={r * .08} cy={r * .05} r={r * .09} fill="#6b4420" />
  </g>;
}
function Ruin({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="6" y="8" width={w} height={h} rx="6" fill="#0d2e1b" opacity=".3" />
    <rect width={w} height={h} rx="6" fill="#9a9a86" stroke="#6b6b5c" strokeWidth="3" />
    <path d={`M6 ${h * .5}H${w - 6}M${w * .5} 6V${h * .5}`} stroke="#6b6b5c" strokeWidth="2.5" />
    <path d={`M0 10Q${w * .3} -4 ${w * .6} 8T${w} 6V0H0z`} fill="#5fa84a" opacity=".85" />
  </g>;
}
function Flower({ x, y, c }: { x: number; y: number; c: string }) {
  return <g transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-6" rx="4" ry="6" fill={c} transform={`rotate(${a})`} />)}<circle r="3" fill="#ffe28c" /></g>;
}

/* ---------- Journey map ---------- */
const MAP_LAND = 'M70 640 C30 500 60 300 150 190 C240 80 470 60 650 70 C840 80 1020 40 1200 70 C1340 95 1410 210 1395 350 C1380 490 1415 620 1320 700 C1210 770 990 755 790 760 C590 765 370 772 230 748 C140 732 92 714 70 640Z';
function Temple({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="96" fill="#f6c445" opacity=".3" />
    <ellipse cx="8" cy="66" rx="92" ry="18" fill="#0d2e1b" opacity=".35" />
    {[[-84, 30, 168, 34], [-64, 0, 128, 32], [-44, -30, 88, 32], [-26, -58, 52, 30]].map(([x0, y0, w, h], k) => <g key={k}><rect x={x0} y={y0} width={w} height={h} fill={k % 2 ? '#b8a77a' : '#c9b98a'} stroke="#7d6e48" strokeWidth="3" /><path d={`M${x0 + 8} ${y0 + h / 2}H${x0 + w - 8}`} stroke="#9a8a5e" strokeWidth="2" strokeDasharray="10 8" /></g>)}
    <rect x="-12" y="34" width="24" height="30" fill="#4a3c1e" />
    <path d="M-20 -40Q-30 -10 -16 20" stroke="#4fae4a" strokeWidth="5" fill="none" /><path d="M40 6Q56 30 46 60" stroke="#4fae4a" strokeWidth="5" fill="none" />
    <g transform="translate(0 -84)"><path d="M0 -26L16 0L0 26L-16 0z" fill="#5fe3d0" stroke="#fff" strokeWidth="3" /><path d="M0 -26L6 0L0 26" fill="#bff7ee" /></g>
  </g>;
}
/** Milo's tree-top smoothie hut, the end of Decision Jungle. */
function Hut({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="96" fill="#ffb12e" opacity=".3" />
    <ellipse cx="8" cy="66" rx="80" ry="16" fill="#0d2e1b" opacity=".35" />
    <rect x="-10" y="-10" width="20" height="76" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    <path d="M-70 -10H70L56 30H-56z" fill="#c98a4a" stroke="#4a2c12" strokeWidth="3" />
    <path d="M-80 -10L0 -80L80 -10z" fill="#3fae55" stroke="#2f7a3a" strokeWidth="4" strokeLinejoin="round" />
    <path d="M-56 -30L0 -76L56 -30" stroke="#ffd54a" strokeWidth="5" fill="none" />
    <g transform="translate(0 8)"><path d="M-16 -6C-10 14 14 16 20 -4C12 6 -4 6 -16 -6z" fill="#ffd93b" stroke="#a87a00" strokeWidth="3" /></g>
  </g>;
}
/** Fix's factory, the end of Function Factory. */
function Factory({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="96" fill="#5fe3d0" opacity=".3" />
    <ellipse cx="8" cy="66" rx="96" ry="16" fill="#0d2e1b" opacity=".35" />
    <rect x="44" y="-96" width="22" height="70" fill="#8a8fa3" stroke="#3a3f52" strokeWidth="3" />
    <circle className="adv-bob" cx="56" cy="-110" r="14" fill="#fff" opacity=".7" />
    <path d="M-80 60V-20L-40 -44V-20L0 -44V-20L40 -44V-20H80V60z" fill="#e2865c" stroke="#8a3f22" strokeWidth="4" strokeLinejoin="round" />
    {[-56, -16, 24].map(wx => <rect key={wx} x={wx} y="4" width="26" height="20" rx="3" fill="#ffe28c" />)}
    <rect x="-14" y="30" width="28" height="30" fill="#3a3f52" />
    <g transform="translate(-50 -64)" className="adv-spin-slow">{[0, 45, 90, 135].map(a => <rect key={a} x="-5" y="-22" width="10" height="44" rx="3" fill="#c7ccd9" transform={`rotate(${a})`} />)}<circle r="14" fill="#c7ccd9" /><circle r="5" fill="#3a3f52" /></g>
  </g>;
}
/** Nova's great oak with its treasure chest, the end of Treasure Grove. */
function Oak({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="96" fill="#f6c445" opacity=".3" />
    <ellipse cx="8" cy="66" rx="90" ry="16" fill="#0d2e1b" opacity=".35" />
    <path d="M-16 64C-12 20 -18 -10 -10 -30H10C18 -10 12 20 16 64z" fill="#8a5a2b" stroke="#4a2c12" strokeWidth="3" />
    <circle cy="-60" r="62" fill="#e2865c" /><circle cx="-40" cy="-40" r="36" fill="#f6a33c" /><circle cx="40" cy="-46" r="34" fill="#f6c445" /><circle cx="-10" cy="-92" r="26" fill="#ffd27a" />
    <g transform="translate(0 44)"><rect x="-26" y="-18" width="52" height="34" rx="6" fill="#c98a4a" stroke="#5c331a" strokeWidth="3" /><rect x="-6" y="-10" width="12" height="12" rx="2" fill="#f6c445" /></g>
  </g>;
}
/** Pip's arcade tower, the end of Game Lab. */
function ArcadeTower({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="100" fill="#ff5fa8" opacity=".3" />
    <ellipse cx="8" cy="66" rx="80" ry="16" fill="#0d0a24" opacity=".45" />
    <path d="M-56 64V-60Q-56 -90 -26 -90H26Q56 -90 56 -60V64z" fill="#6d4aff" stroke="#241259" strokeWidth="5" />
    <rect x="-40" y="-70" width="80" height="22" rx="6" fill="#241259" /><text y="-54" textAnchor="middle" fontSize="15" fontWeight="800" fill="#ffe28c" fontFamily="Fredoka, sans-serif">ARCADE</text>
    <rect x="-38" y="-38" width="76" height="56" rx="6" fill="#0b1030" stroke="#5fe3d0" strokeWidth="3" />
    <rect x="-20" y="-6" width="14" height="14" fill="#5fe3d0" /><circle cx="18" cy="-16" r="7" fill="#f6c445" />
    <circle cx="-16" cy="40" r="7" fill="#ef5350" /><circle cx="4" cy="40" r="7" fill="#ffe28c" /><circle cx="24" cy="40" r="7" fill="#5fe3d0" />
  </g>;
}
/** Dash's carrot ranch, the end of Compass Canyon. */
function Ranch({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle className="adv-glow" r="96" fill="#ff8a1e" opacity=".3" />
    <ellipse cx="8" cy="66" rx="90" ry="16" fill="#3a1f0e" opacity=".35" />
    <path d="M-70 60V-10L0 -70L70 -10V60z" fill="#e2865c" stroke="#7a3f1e" strokeWidth="4" strokeLinejoin="round" />
    <path d="M-80 -4L0 -80L80 -4" stroke="#a8322f" strokeWidth="12" fill="none" strokeLinecap="round" />
    <rect x="-16" y="20" width="32" height="40" fill="#7a3f1e" /><circle cy="-20" r="14" fill="#fff3c4" stroke="#7a3f1e" strokeWidth="3" />
    {[-50, -36, 36, 50].map(cx => <g key={cx} transform={`translate(${cx} 60)`}><path d="M-6 0L6 0L0 -22z" fill="#ff8a1e" /><path d="M0 -22l-5 -8M0 -22l5 -8" stroke="#3f9a3a" strokeWidth="3" /></g>)}
  </g>;
}
/** Coral Reef's goal: a coral arch over a tide pool, with a little fish. */
function CoralArch({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cy="64" rx="110" ry="30" fill="#2f8fc0" /><ellipse cy="60" rx="94" ry="22" fill="#5ec4e8" />
    <path d="M-70 60C-80 -10 -40 -70 0 -70S80 -10 70 60" fill="none" stroke="#ff7f6e" strokeWidth="26" strokeLinecap="round" />
    <path d="M-70 60C-80 -10 -40 -70 0 -70S80 -10 70 60" fill="none" stroke="#ffb3a6" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 22" />
    {[[-74, -8], [76, 4], [-30, -64], [34, -60]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r="12" fill={k % 2 ? '#b06ad8' : '#ffd166'} />)}
    <g transform="translate(4 30)"><path d="M18 0l16 -10v20z" fill="#c64646" /><ellipse rx="22" ry="16" fill="#e57831" /><circle cx="-8" cy="-3" r="4" fill="#fff" /><circle cx="-8" cy="-3" r="2" fill="#1b1530" /></g>
  </g>;
}
/** Potion Tower's goal: Luna's wizard tower with a lit window. */
function WizardTower({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-46" y="-40" width="92" height="130" fill="#6b6688" stroke="#3d3a52" strokeWidth="5" />
    <path d="M-62 -36l62 -78l62 78z" fill="#3b2d6e" stroke="#241a4a" strokeWidth="5" strokeLinejoin="round" />
    <circle cy="-122" r="8" fill="#f6c445" />
    <path d="M-18 30v-30a18 18 0 0 1 36 0v30z" fill="#f6c445" stroke="#3d3a52" strokeWidth="4" />
    <path d="M-12 90v-26a12 12 0 0 1 24 0v26z" fill="#2a1d64" />
  </g>;
}
/** Lucky Coop's goal: a red henhouse with a basket of eggs. */
function HenHouse({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-56" y="-30" width="112" height="100" fill="#e8564a" stroke="#7a2a22" strokeWidth="5" />
    <path d="M-70 -26l70 -60l70 60z" fill="#8a2a22" stroke="#5c1a14" strokeWidth="5" strokeLinejoin="round" />
    <path d="M-16 70v-44a16 16 0 0 1 32 0v44z" fill="#5c1a14" />
    <g transform="translate(78 64)"><path d="M-26 -10h52l-8 22h-36z" fill="#c98a4a" stroke="#6b3f17" strokeWidth="4" />{[-12, 0, 12].map(ex => <ellipse key={ex} cx={ex} cy="-16" rx="7" ry="9" fill="#fffaf0" stroke="#b9a47a" strokeWidth="2" />)}</g>
  </g>;
}
/** Number Garden's goal: Bunny's burrow under a little hill, with a 10 on its sign. */
function BurrowHill({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-110 70q110 -150 220 0z" fill="#7cc35e" stroke="#4f9a3a" strokeWidth="5" />
    <ellipse cy="52" rx="34" ry="22" fill="#3d2410" />
    <path d="M52 30v-50" stroke="#8a5a2b" strokeWidth="7" /><rect x="26" y="-48" width="52" height="34" rx="6" fill="#f3e6c4" stroke="#8a5a2b" strokeWidth="4" />
    <text x="52" y="-23" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="24" fill="#3d2410">10</text>
    <g transform="translate(-60 40)"><path d="M-6 -8h12l-6 22z" fill="#ff8a1e" /><path d="M0 -8l-6 -8M0 -8l6 -8" stroke="#3f9a3a" strokeWidth="3" /></g>
  </g>;
}
/** Sobo's Meadow's goal: a barn with sheep in front. */
function Barn({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-60" y="-30" width="120" height="100" fill="#d98a4a" stroke="#7a4a1e" strokeWidth="5" />
    <path d="M-74 -26l74 -56l74 56z" fill="#a8603a" stroke="#6b3a1e" strokeWidth="5" strokeLinejoin="round" />
    <path d="M-22 70v-50h44v50zM-22 20l44 50M22 20l-44 50" fill="none" stroke="#fff3d6" strokeWidth="5" />
    {[-90, 84].map((sx, k) => <g key={k} transform={`translate(${sx} 62)`}><g fill="#fff" stroke="#6b6688" strokeWidth="2"><circle cx="-6" r="9" /><circle cx="6" cy="-3" r="9" /><circle cx="2" cy="6" r="8" /></g><ellipse cx="-14" cy="2" rx="5" ry="6" fill="#3d3a52" /></g>)}
  </g>;
}
export function JungleMapArt({ full, done, sunset = false, factory = false, autumn = false, neon = false, canyon = false, reef = false, moon = false, farm = false, meadow = false, pasture = false }: { full: string; done: string; sunset?: boolean; factory?: boolean; autumn?: boolean; neon?: boolean; canyon?: boolean; reef?: boolean; moon?: boolean; farm?: boolean; meadow?: boolean; pasture?: boolean }) {
  return <svg className="adv-map-art" viewBox="0 0 1440 780" aria-hidden="true">
    <defs><pattern id="adv-jmap-grass" width="60" height="60" patternUnits="userSpaceOnUse"><circle cx="12" cy="14" r="2.5" fill="#8fd16a" /><circle cx="42" cy="40" r="2" fill="#8fd16a" /><path d="M30 20l3-6 3 6" stroke="#6fb84e" strokeWidth="2" fill="none" /></pattern></defs>
    <rect width="1440" height="780" fill={pasture ? '#2f6a3a' : meadow ? '#3a7a55' : farm ? '#3f7a3a' : moon ? '#1a1240' : reef ? '#0f5a8a' : canyon ? '#5c2a12' : neon ? '#120c2c' : autumn ? '#3a2414' : factory ? '#1d2742' : sunset ? '#3d1f3a' : '#123d27'} />
    {scatter(34, 4, [-40, -40, 1520, 860]).map(([x, y, r], k) => <Canopy key={`e${k}`} x={x} y={y} r={50 + r * 30} tone={k} />)}
    <path d={MAP_LAND} fill="#1d5a32" transform="translate(0 20)" />
    <path d={MAP_LAND} fill={pasture ? '#9fd36a' : meadow ? '#c8ec8a' : farm ? '#b8dd7a' : moon ? '#6f8fb8' : reef ? '#ecd59c' : canyon ? '#e8a65a' : neon ? '#8f86c2' : autumn ? '#e8c27a' : factory ? '#b9c9a8' : sunset ? '#c9d86a' : '#7cc35e'} /><path d={MAP_LAND} fill="url(#adv-jmap-grass)" />
    <ellipse cx="1060" cy="170" rx="220" ry="96" fill="#93d06e" /><ellipse cx="420" cy="420" rx="200" ry="80" fill="#6fb84e" opacity=".6" />
    {/* Echo Falls: a cliff, a waterfall and its pool */}
    <path d="M140 70 Q230 30 320 80 L300 150 Q230 130 160 150z" fill="#8f8f80" stroke="#5c5c50" strokeWidth="4" />
    <rect className="adv-flow" x="214" y="120" width="34" height="70" fill="#9fe3f0" stroke="#e8fbff" strokeWidth="3" strokeDasharray="8 10" />
    <ellipse cx="232" cy="206" rx="70" ry="30" fill="#2f8f98" /><ellipse cx="232" cy="202" rx="56" ry="20" fill="#3aa0a8" />
    {/* Lily Lagoon */}
    <ellipse cx="800" cy="640" rx="160" ry="62" fill="#22717f" /><ellipse cx="800" cy="634" rx="144" ry="50" fill="#2f8f98" />
    <path className="adv-ripple" d="M720 630q10 -6 20 0t20 0M820 650q10 -6 20 0t20 0" stroke="#bff0e8" strokeWidth="3" fill="none" strokeLinecap="round" />
    {[[700, 620], [760, 655], [880, 615], [905, 650]].map(([x, y]) => <circle key={`lp${x}`} cx={x} cy={y} r="11" fill="#4fae4a" />)}
    <Flower x={760} y={655} c="#ff9ad5" />
    {[[640, 140, 70, 52], [700, 196, 48, 36], [1290, 420, 66, 50], [130, 470, 58, 44]].map(([x, y, w, h]) => <Ruin key={`r${x}`} x={x} y={y} w={w} h={h} />)}
    {[[120, 380], [600, 600], [980, 560], [1180, 520], [460, 150], [880, 160], [1300, 600], [300, 560], [1000, 690]].map(([x, y], k) => <Palm key={`mp${k}`} x={x} y={y} r={30} turn={k * 23} />)}
    {[[200, 300], [560, 330], [700, 420], [1060, 270], [340, 700], [1180, 680], [520, 720]].map(([x, y], k) => <Canopy key={`mc${k}`} x={x} y={y} r={30} tone={k} />)}
    <path d={full} fill="none" stroke="#1d5a32" strokeWidth="52" strokeLinecap="round" strokeLinejoin="round" opacity=".45" transform="translate(0 8)" />
    <path d={full} fill="none" stroke="#e9d3a0" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
    <path d={full} fill="none" stroke="#c9ad74" strokeWidth="3" strokeDasharray="10 14" strokeLinecap="round" />
    {done && <path d={done} fill="none" stroke="#0f9f8f" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />}
    {pasture ? <Barn x={1230} y={170} /> : meadow ? <BurrowHill x={1230} y={170} /> : farm ? <HenHouse x={1230} y={170} /> : moon ? <WizardTower x={1230} y={170} /> : reef ? <CoralArch x={1230} y={170} /> : canyon ? <Ranch x={1230} y={170} /> : neon ? <ArcadeTower x={1230} y={170} /> : autumn ? <Oak x={1230} y={170} /> : factory ? <Factory x={1230} y={170} /> : sunset ? <Hut x={1230} y={170} /> : <Temple x={1230} y={170} />}
  </svg>;
}
