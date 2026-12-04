// The customer mascots: five colours of a fluffy mascot ("Blinky" by VinCrea, CC BY 4.0,
// https://rive.app/marketplace/29117-55196-fully-customizable-mascot-rig-and-dynamic-accessory-system/ ;
// colour variants by KodeArcade). They play from public/rive/mascot-customers/mascot-customers.riv,
// one artboard per colour (CustomerViolet … CustomerBlue) running CustomerState. Until that file is
// exported, and while Rive loads, a drawn mascot in the same colours stands in.
// The rig has no walk-in, happy or sad moves, so the game shows moods on the drawing and with the
// hop and wobble it already uses for customers.
import { useEffect, useRef, useState } from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import { riveAllowed, useIntroCleared } from './rive';

import type { MascotColor } from './types';
export type { MascotColor };
export const MASCOT_COLORS: MascotColor[] = ['violet', 'teal', 'coral', 'gold', 'blue'];
export const MASCOT_FILE = '/rive/mascot-customers/mascot-customers.riv';
export const MASCOT_CREDIT = 'Customer mascot: “Blinky” by VinCrea (rive.app), CC BY 4.0. Colour variants by KodeArcade.';
/** Highlight, body and shadow, from the colour presets in the Rive file. */
export const MASCOT_PALETTE: Record<MascotColor, [string, string, string]> = {
  violet: ['#E1D3FF', '#A98AF3', '#7454BC'], teal: ['#C6F4E8', '#59C9B2', '#278D7F'], coral: ['#FFD7CA', '#F18F88', '#BC565F'],
  gold: ['#FFF1C7', '#EDC56D', '#B6893C'], blue: ['#D1EAFF', '#75B6F0', '#477FC5'],
};
type Mood = 'idle' | 'happy' | 'sad';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** A spiky fur outline around an ellipse: points alternate between the fur tips and roots. */
const fur = (cx: number, cy: number, rx: number, ry: number, n: number, depth: number) =>
  Array.from({ length: n * 2 }, (_, k) => { const a = (k / (n * 2)) * Math.PI * 2, r = k % 2 ? 1 - depth : 1; return `${(cx + Math.cos(a) * rx * r).toFixed(1)},${(cy + Math.sin(a) * ry * r).toFixed(1)}`; }).join(' ');
const BODY = fur(0, -54, 52, 50, 26, .1), BELLY = fur(0, -46, 34, 30, 18, .12);

/** The drawn mascot as SVG, standing on (0, 0) and about 120 units tall. For use inside SVG scenes. */
export function MascotShape({ color, mood = 'idle' }: { color: MascotColor; mood?: Mood }) {
  const [light, body, shadow] = MASCOT_PALETTE[color];
  const id = `mascot-${color}`;
  const eye = (x: number) => <g key={x}><ellipse cx={x} cy="-64" rx="13" ry="14" fill="#fff" stroke={shadow} strokeWidth="2" />
    {mood === 'happy' ? <path d={`M${x - 7} -63q7 -8 14 0`} stroke="#1d1d2b" strokeWidth="4" fill="none" strokeLinecap="round" />
      : <><circle cx={x + 2} cy="-62" r="7.5" fill="#1d1d2b" /><circle cx={x + 4.5} cy="-65" r="2.6" fill="#fff" /></>}</g>;
  return <g>
    <defs><radialGradient id={id} cx=".45" cy=".25" r=".8"><stop offset="0" stopColor={light} /><stop offset=".45" stopColor={body} /><stop offset="1" stopColor={shadow} /></radialGradient></defs>
    <ellipse cx="0" cy="2" rx="44" ry="8" fill="#1d1d2b" opacity=".18" />
    {/* arms up, behind the body */}
    <path d="M-44 -64q-14 -26 -4 -38q10 6 16 26z" fill={body} stroke={shadow} strokeWidth="2" />
    <path d="M44 -64q14 -26 4 -38q-10 6 -16 26z" fill={body} stroke={shadow} strokeWidth="2" />
    <ellipse cx="-18" cy="-2" rx="14" ry="7" fill={shadow} /><ellipse cx="18" cy="-2" rx="14" ry="7" fill={shadow} />
    <polygon points={BODY} fill={`url(#${id})`} stroke={shadow} strokeWidth="2" strokeLinejoin="round" />
    <polygon points={BELLY} fill={light} opacity=".35" />
    {eye(-18)}{eye(18)}
    {mood === 'sad' ? <path d="M-8 -36q8 -6 16 0" stroke="#1d1d2b" strokeWidth="3" fill="none" strokeLinecap="round" />
      : <path d="M-9 -42q9 12 18 0z" fill="#7a1f2a" stroke="#1d1d2b" strokeWidth="2.5" strokeLinejoin="round" />}
    <ellipse cx="-31" cy="-46" rx="6" ry="4" fill="#ff8fab" opacity=".5" /><ellipse cx="31" cy="-46" rx="6" ry="4" fill="#ff8fab" opacity=".5" />
  </g>;
}

/** The drawn mascot in its own SVG, for HTML. */
export function MascotDrawing({ color, mood = 'idle', className }: { color: MascotColor; mood?: Mood; className?: string }) {
  return <svg className={className} viewBox="-70 -122 140 132" aria-hidden="true"><MascotShape color={color} mood={mood} /></svg>;
}

/** Is the exported mascot file there? Checked once. A missing public file comes back as the app's HTML page. */
let fileCheck: Promise<boolean> | null = null;
const mascotFileReady = () => fileCheck ??= fetch(MASCOT_FILE, { method: 'HEAD', cache: 'no-store' })
  .then(r => r.ok && !(r.headers.get('content-type') ?? '').includes('text/html')).catch(() => false);

function MascotPlayer({ color, onShown }: { color: MascotColor; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: MASCOT_FILE, artboard: `Customer${cap(color)}`, stateMachine: 'CustomerState', autoplay: true, autoBind: true, layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }) });
  useIntroCleared(rive, canvas, onShown);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/** A customer mascot in a box sized by `className`: Rive when the file is there, the drawing until then. */
export default function Mascot({ color, mood = 'idle', className = 'adv-gigi-face' }: { color: MascotColor; mood?: Mood; className?: string }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const [file, setFile] = useState(false);
  useEffect(() => { let live = true; if (allowed) void mascotFileReady().then(ok => { if (live) setFile(ok); }); return () => { live = false; }; }, [allowed]);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive adv-mascot adv-mascot-${mood}${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <MascotDrawing className="adv-rive-fallback" color={color} mood={mood} />
    {file && <MascotPlayer color={color} onShown={markReady} />}
  </span>;
}
