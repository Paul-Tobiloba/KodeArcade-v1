// The animated nature meadow (public/rive/marketplace/nature.riv: grazing sheep, a barn,
// clouds, and a day/night switch) and SOBO the sprout (sobo-v01.riv). The meadow fills its box;
// `night` flips its own day/night switch. SOBO talks while `talking` is on. Both keep a
// drawing underneath until the Rive file is playing.
import { useEffect, useRef, useState } from 'react';
import { useRive, useStateMachineInput, Layout, Fit, Alignment, type ViewModelInstance } from '@rive-app/react-canvas';
import { riveAllowed, useIntroCleared } from './rive';

export const NATURE = '/rive/marketplace/nature.riv';
export const SOBO = '/rive/marketplace/sobo-v01.riv';

function MeadowPlayer({ night, onShown }: { night: boolean; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: NATURE, stateMachine: 'Start', autoplay: true, layout: new Layout({ fit: Fit.Cover, alignment: Alignment.BottomCenter }) });
  useIntroCleared(rive, canvas, onShown);
  const toggle = useStateMachineInput(rive, 'Start', 'on/off');
  useEffect(() => { if (toggle) toggle.value = night; }, [toggle, night]);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/** The meadow, filling `className`'s box. A plain sky-and-grass drawing shows until it plays. */
export function NatureMeadow({ night = false, className = '' }: { night?: boolean; className?: string }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive adv-meadow${night ? ' adv-meadow-night' : ''}${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <span className="adv-rive-fallback adv-meadow-drawn" />
    {allowed && <MeadowPlayer night={night} onShown={markReady} />}
  </span>;
}

/** A drawn SOBO: a round green sprout with two leaves and a glowing twig. */
export function SoboDrawing({ className, talking = false }: { className?: string; talking?: boolean }) {
  return <svg className={className} viewBox="-60 -80 120 140" aria-hidden="true">
    <path d="M0 -44q-4 -18 -20 -22q2 18 20 22zM0 -44q4 -18 20 -22q-2 18 -20 22z" fill="#7cc35e" stroke="#3f7a3a" strokeWidth="2.5" />
    <path d="M0 -44v-6" stroke="#3f7a3a" strokeWidth="3" />
    <path d="M-34 40q-6 -80 34 -84q40 4 34 84z" fill="#9fd37a" stroke="#4f8a3a" strokeWidth="3" />
    <ellipse cx="0" cy="18" rx="22" ry="18" fill="#f2b8a0" opacity=".45" />
    <circle cx="-11" cy="-6" r="6" fill="#5c3a1e" /><circle cx="11" cy="-6" r="6" fill="#5c3a1e" />
    <circle cx="-9" cy="-8" r="2" fill="#fff" /><circle cx="13" cy="-8" r="2" fill="#fff" />
    <ellipse cx="-20" cy="6" rx="6" ry="4" fill="#ff9a8a" opacity=".6" /><ellipse cx="20" cy="6" rx="6" ry="4" fill="#ff9a8a" opacity=".6" />
    {talking ? <ellipse cy="10" rx="5" ry="6" fill="#5c3a1e" /> : <path d="M-5 9q5 4 10 0" stroke="#5c3a1e" strokeWidth="2.5" fill="none" strokeLinecap="round" />}
    <path d="M40 50l6 -76" stroke="#8a5a2b" strokeWidth="5" strokeLinecap="round" /><circle cx="46" cy="-28" r="7" fill="#fff6a8" opacity=".9" />
  </svg>;
}

function SoboPlayer({ talking, onShown }: { talking: boolean; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: SOBO, artboard: 'SOBO-Idle', stateMachine: 'State Machine', autoplay: true, autoBind: true, layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }) });
  const vm: ViewModelInstance | null = rive?.viewModelInstance ?? null;
  useIntroCleared(rive, canvas, onShown);
  // Open and close the mouth while SOBO is talking.
  useEffect(() => {
    const mouth = vm?.number('mouthOpen');
    if (!mouth) return;
    if (!talking) { mouth.value = 0; return; }
    let open = false;
    const id = setInterval(() => { open = !open; mouth.value = open ? 1 : 0; }, 160);
    return () => { clearInterval(id); mouth.value = 0; };
  }, [vm, talking]);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/** SOBO in a box sized by `className`. */
export default function Sobo({ className = 'adv-gigi-face', talking = false }: { className?: string; talking?: boolean }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <SoboDrawing className="adv-rive-fallback" talking={talking} />
    {allowed && <SoboPlayer talking={talking} onShown={markReady} />}
  </span>;
}
