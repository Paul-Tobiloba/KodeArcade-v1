// Luna the Cat, played from the black-cat Rive file (a saved Rive marketplace file,
// public/rive/marketplace). It is a square card with its own purple sky, so it is shown in a
// round frame. Its one control, Hover, makes the orb glow: Luna glows it when she brews.
import { useEffect, useRef, useState } from 'react';
import { useRive, useStateMachineInput, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import { riveAllowed, useIntroCleared } from './rive';

export const BLACK_CAT = '/rive/marketplace/black-cat.riv';
const MACHINE = 'BLACK CATW';

/** A drawn Luna: a black cat in a wizard hat with a glowing orb, on her purple sky. */
export function LunaDrawing({ className, glow = false }: { className?: string; glow?: boolean }) {
  return <svg className={className} viewBox="-60 -60 120 120" aria-hidden="true">
    <circle r="60" fill="#5a2be0" />
    <circle cy="22" r={glow ? 30 : 22} fill="#9fd8ff" opacity={glow ? .5 : .28} />
    <path d="M-24 -16l-8 -30l20 14zM24 -16l8 -30l-20 14z" fill="#1a1530" />
    <path d="M-34 -22q34 -12 68 0l-10 -14q-24 -28 -48 0z" fill="#3b2d6e" /><path d="M-4 -50l30 -8l-18 22z" fill="#3b2d6e" />
    <ellipse cy="-4" rx="30" ry="24" fill="#1a1530" />
    <ellipse cx="-11" cy="-4" rx="7" ry="5" fill="#f2a43a" /><ellipse cx="11" cy="-4" rx="7" ry="5" fill="#f2a43a" />
    <path d="M-11 -8v8M11 -8v8" stroke="#1a1530" strokeWidth="3" strokeLinecap="round" />
    <path d="M-16 20q16 -10 32 0v40h-32z" fill="#1a1530" />
    <circle cy="22" r="10" fill="#dff4ff" stroke="#9fd8ff" strokeWidth="3" />
  </svg>;
}

function LunaPlayer({ glow, onShown }: { glow: number; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: BLACK_CAT, artboard: 'WCT 01', stateMachine: MACHINE, autoplay: true, layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }) });
  const shown = useIntroCleared(rive, canvas, onShown);
  const hover = useStateMachineInput(rive, MACHINE, 'Hover');
  const last = useRef(glow);
  useEffect(() => {
    if (!hover || !shown || glow === last.current) return;
    last.current = glow;
    hover.value = true;
    const off = setTimeout(() => { hover.value = false; }, 1200);
    return () => clearTimeout(off);
  }, [hover, shown, glow]);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/** Luna in her round frame. Change `glow` to make the orb glow once. `className` sizes the box. */
export default function LunaCard({ glow = 0, className = 'adv-gigi-face' }: { glow?: number; className?: string }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive adv-luna${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <LunaDrawing className="adv-rive-fallback" />
    {allowed && <LunaPlayer glow={glow} onShown={markReady} />}
  </span>;
}
