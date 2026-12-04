// Bunny, played from the interactive-bunny Rive file (a saved Rive marketplace file,
// public/rive/marketplace). Its artboard has a white page and pose buttons built in, so the
// canvas is enlarged and shifted to show the bunny alone, in a round frame. Its state machine kept the file
// on the Rive intro, so it plays without one. A drawn Bunny covers the intro until it appears.
import { useRef, useState } from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import { riveAllowed, useIntroCleared } from './rive';

export const BUNNY = '/rive/marketplace/interactive-bunny-character.riv';

/** A drawn Bunny: yellow, long ears, blue shirt. Used on the stage and while Rive loads. */
export function BunnyDrawing({ className, mood = 'normal', ...place }: { className?: string; mood?: 'normal' | 'happy' | 'sad'; x?: number; y?: number; width?: number; height?: number }) {
  const mouth = mood === 'happy' ? 'M-8 8q8 8 16 0' : mood === 'sad' ? 'M-7 12q7 -6 14 0' : 'M-5 9q5 4 10 0';
  return <svg className={className} viewBox="-50 -78 100 132" aria-hidden="true" {...place}>
    <path d="M-20 -30q-14 -44 0 -46q12 2 6 46zM20 -30q14 -44 0 -46q-12 2 -6 46z" fill="#f6c445" stroke="#c98a1a" strokeWidth="3" />
    <path d="M-17 -34q-8 -30 0 -34q6 4 3 34zM17 -34q8 -30 0 -34q-6 4 -3 34z" fill="#ffd9a8" />
    <path d="M-24 22q0 26 24 26t24 -26z" fill="#3f7be0" stroke="#1f3f80" strokeWidth="3" />
    <circle cy="-4" r="30" fill="#f6c445" stroke="#c98a1a" strokeWidth="3" />
    <circle cx="-11" cy="-8" r="5" fill="#3d2410" /><circle cx="11" cy="-8" r="5" fill="#3d2410" />
    <circle cx="-9.5" cy="-9.5" r="1.6" fill="#fff" /><circle cx="12.5" cy="-9.5" r="1.6" fill="#fff" />
    <ellipse cx="-19" cy="4" rx="5" ry="3" fill="#ff9a8a" opacity=".7" /><ellipse cx="19" cy="4" rx="5" ry="3" fill="#ff9a8a" opacity=".7" />
    <path d={mouth} stroke="#3d2410" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </svg>;
}

function BunnyPlayer({ onShown }: { onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: BUNNY, artboard: 'Artboard', autoplay: true, layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }) });
  useIntroCleared(rive, canvas, onShown);
  // The canvas is bigger than the frame and shifted (adventure.css) so only the bunny shows.
  return <RiveComponent className="adv-rive-canvas adv-bunny-canvas" aria-hidden="true" />;
}

/** Bunny in a round frame sized by `className` (maps, mission panels). */
export default function BunnyCard({ className = 'adv-gigi-face', mood = 'normal' }: { className?: string; mood?: 'normal' | 'happy' | 'sad' }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive adv-bunny${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <BunnyDrawing className="adv-rive-fallback" mood={mood} />
    {allowed && <BunnyPlayer onShown={markReady} />}
  </span>;
}
