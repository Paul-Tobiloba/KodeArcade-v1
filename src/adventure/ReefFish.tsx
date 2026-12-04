// Finn the Fish and the reef fish, played from the aquarium Rive file (a saved Rive marketplace
// file, public/rive/marketplace). Each fish keeps one player mounted; a drawn fish covers the
// Rive intro until the real one appears. The app owns where each fish is; Rive owns its face.
import { useEffect, useRef, useState } from 'react';
import { useRive, Layout, Fit, Alignment, type ViewModelInstance } from '@rive-app/react-canvas';
import { prefersStill, riveAllowed, useIntroCleared } from './rive';

export const AQUARIUM = '/rive/marketplace/interactive-aquarium.riv';
/** Colours of the five fish saved in the aquarium file. Finn is the last one. */
export const FISH_PALETTES: Record<string, string>[] = [
  { Base: '#f8be3d', Eyelids: '#df7272', Eye: '#ffffff', Forehead: '#f8be3d', Face: '#f8be3d', Lips: '#fa4b99', TopFin: '#c64646', Tail: '#c64646', Fin: '#c64646' },
  { Base: '#4f5581', Eyelids: '#323e68', Eye: '#ffffff', Forehead: '#f8be3d', Face: '#769f9f', Lips: '#ffadd2', TopFin: '#b6cbd2', Tail: '#b6cbd2', Fin: '#b6cbd2' },
  { Base: '#ffdd33', Eyelids: '#7c3b4d', Eye: '#ffffff', Forehead: '#5572d2', Face: '#7c3b4d', Lips: '#fa4b99', TopFin: '#4b6fb3', Tail: '#5383c9', Fin: '#5fb0d5' },
  { Base: '#637ccb', Eyelids: '#463e6d', Eye: '#ffffff', Forehead: '#e5f9ff', Face: '#b8c2de', Lips: '#ffc5f5', TopFin: '#7787bc', Tail: '#7787bc', Fin: '#cbd8ff' },
  { Base: '#e57831', Eyelids: '#4e4646', Eye: '#ffdd33', Forehead: '#4f3123', Face: '#c1442f', Lips: '#fd7e7e', TopFin: '#7c6f89', Tail: '#7c6f89', Fin: '#60559a' },
];
export const FINN = 4;
export type FishMood = 'full' | 'calm' | 'hungry' | 'sad';
/** The aquarium fish shows its feelings through hunger: 0 is a happy, full fish. */
const HUNGER: Record<FishMood, number> = { full: 0, calm: 40, hungry: 70, sad: 100 };
const argb = (hex: string) => (0xff000000 | parseInt(hex.slice(1), 16)) >>> 0;

/** A drawn fish in the same colours, shown until the Rive fish is playing. */
export function FishDrawing({ palette = FINN, mood = 'calm', className }: { palette?: number; mood?: FishMood; className?: string }) {
  const p = FISH_PALETTES[palette % FISH_PALETTES.length];
  const mouth = mood === 'full' ? 'M-9 18q9 8 18 0' : mood === 'sad' ? 'M-8 22q8 -6 16 0' : 'M-6 19q6 3 12 0';
  return <svg className={className} viewBox="-60 -56 120 112" aria-hidden="true">
    <path d="M-2 -40q8 -16 16 -4z" fill={p.TopFin} />
    <path d="M-44 6q-14 -4 -12 10q4 10 14 2zM44 6q14 -4 12 10q-4 10 -14 2z" fill={p.Fin} />
    <circle r="40" fill={p.Base} />
    <path d="M-30 -24a40 40 0 0 1 60 0q-30 -10 -60 0z" fill={p.Forehead} opacity=".85" />
    <ellipse cx="0" cy="14" rx="26" ry="16" fill={p.Face} opacity=".6" />
    {[-15, 15].map(x => <g key={x}><circle cx={x} cy="-2" r="11" fill={p.Eye} /><circle cx={x} cy="-1" r="6.5" fill="#1b1530" />{mood === 'sad' || mood === 'hungry' ? <path d={`M${x - 11} ${mood === 'sad' ? -7 : -9}h22`} stroke={p.Eyelids} strokeWidth="7" strokeLinecap="round" /> : null}</g>)}
    <path d={mouth} stroke={p.Lips} strokeWidth="5" fill="none" strokeLinecap="round" />
  </svg>;
}

function FishPlayer({ palette, mood, eat, onShown }: { palette: number; mood: FishMood; eat: number; onShown: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({ src: AQUARIUM, artboard: 'fish', stateMachine: 'State Machine 1', autoplay: true, autoBind: true, layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }) });
  const vm: ViewModelInstance | null = rive?.viewModelInstance ?? null;
  const shown = useIntroCleared(vm, canvas, onShown);
  useEffect(() => {
    if (!vm) return;
    // The app moves the fish; the fish only shows its face, and never gets hungry on its own.
    const wander = vm.boolean('boolisWandering'); if (wander) wander.value = false;
    const rate = vm.number('numHungerRate'); if (rate) rate.value = 0;
    const p = FISH_PALETTES[palette % FISH_PALETTES.length];
    for (const [k, hex] of Object.entries(p)) { const c = vm.color(`color${k}`); if (c) c.value = argb(hex); }
    if (prefersStill()) { const speed = vm.number('numSpeed'); if (speed) speed.value = 0; }
  }, [vm, palette]);
  useEffect(() => { const h = vm?.number('numHunger'); if (h) h.value = HUNGER[mood]; }, [vm, mood]);
  const ate = useRef(eat);
  useEffect(() => { if (!vm || !shown || eat === ate.current) return; ate.current = eat; vm.trigger('trigEat')?.trigger(); }, [vm, shown, eat]);
  return <RiveComponent className="adv-rive-canvas adv-fish-canvas" aria-hidden="true" />;
}

/** One fish. `className` sizes the box. Change `eat` to play the eating move once. */
export default function ReefFish({ palette = FINN, mood = 'calm', eat = 0, className = 'adv-gigi-face' }: { palette?: number; mood?: FishMood; eat?: number; className?: string }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className} adv-rive${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    <FishDrawing palette={palette} mood={mood} className="adv-rive-fallback" />
    {allowed && <FishPlayer palette={palette} mood={mood} eat={eat} onShown={markReady} />}
  </span>;
}
