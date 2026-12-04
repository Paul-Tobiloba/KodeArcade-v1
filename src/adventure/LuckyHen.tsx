// Lucky the Hen, played from the slot-machine Rive file's Chicken artboard (a saved Rive
// marketplace file, public/rive/marketplace). She is tall, with a slot machine on her belly.
// In a small square (map, mission panel) she is cropped to her head and machine; on the stage
// she is shown whole. A drawn hen covers the Rive intro until the real one appears.
import { useRef, useState } from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import { riveAllowed, useIntroCleared } from './rive';

export const SLOT_HEN = '/rive/marketplace/slot-machine-game-with-scripting.riv';

/** A drawn Lucky: white hen, red comb, a little slot machine on her belly. `whole` adds her legs. */
export function HenDrawing({ className, whole = false }: { className?: string; whole?: boolean }) {
  return <svg className={className} viewBox={whole ? '-60 -100 120 220' : '-60 -76 120 120'} aria-hidden="true">
    <path d="M-10 -66q4 -14 12 -2q6 -12 12 2q8 -6 8 6h-34z" fill="#e8455a" />
    <path d="M-38 30v-56a38 38 0 0 1 76 0v56z" fill="#f6f2ea" stroke="#3d3a52" strokeWidth="4" />
    <circle cx="-4" cy="-30" r="12" fill="#fff" stroke="#3d3a52" strokeWidth="3" /><circle cx="-2" cy="-29" r="6" fill="#1b1530" />
    <path d="M30 -30l16 6l-16 6z" fill="#f2a43a" stroke="#a8560c" strokeWidth="2.5" strokeLinejoin="round" />
    <rect x="-30" y="-4" width="60" height="28" rx="6" fill="#c2304a" stroke="#6b1424" strokeWidth="3" />
    {[-18, 0, 18].map(x => <rect key={x} x={x - 7} y="2" width="14" height="16" rx="3" fill="#fff8e6" />)}
    {whole && <><path d="M-14 30v40M14 30v40M-14 70l-10 8M-14 70l4 10M14 70l10 8M14 70l-4 10" stroke="#f2a43a" strokeWidth="5" strokeLinecap="round" /><ellipse cy="96" rx="30" ry="10" fill="#c2304a" stroke="#6b1424" strokeWidth="3" /></>}
  </svg>;
}

function HenPlayer({ whole, onShown }: { whole: boolean; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: SLOT_HEN, artboard: 'Chicken', stateMachine: 'State Machine', autoplay: true, autoBind: true,
    layout: new Layout(whole ? { fit: Fit.Contain, alignment: Alignment.BottomCenter } : { fit: Fit.Cover, alignment: Alignment.TopCenter }) });
  useIntroCleared(rive, canvas, onShown);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/** Lucky in a box sized by `className`. `whole` shows her from comb to feet (the stage). */
export default function LuckyHen({ className = 'adv-gigi-face', whole = false }: { className?: string; whole?: boolean }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <HenDrawing className="adv-rive-fallback" whole={whole} />
    {allowed && <HenPlayer whole={whole} onShown={markReady} />}
  </span>;
}
