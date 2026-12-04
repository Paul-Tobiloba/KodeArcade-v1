// A cast character played from its Rive file (public/rive/adventure), with the existing
// drawing shown until the file loads, and kept if Rive cannot run. The Rive file owns the
// pose; the app owns position, sizing, speech and scoring (docs/ADVENTURE_ASSET_DELIVERY.md).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRive, Layout, Fit, Alignment } from '@rive-app/react-canvas';
import { ByteFace } from './ByteArt';
import ReefFish, { FINN } from './ReefFish';
import LunaCard from './LunaCat';
import LuckyHen from './LuckyHen';
import BunnyCard from './BunnyCard';
import Sobo from './NatureScene';
import { prefersStill, riveAllowed, useIntroCleared } from './rive';

export type CastHero = 'byte' | 'dash' | 'gigi' | 'milo' | 'fix' | 'nova' | 'pip';
/** Heroes that can appear on maps and mission panels: the cast, plus Finn from the aquarium file. */
export type AnyHero = CastHero | 'finn' | 'luna' | 'lucky' | 'bunny' | 'sobo';
export type HeroMood = 'normal' | 'happy' | 'focused' | 'surprised' | 'sad' | 'wink';
/** One-shot moves every hero supports. Customers also have walkIn, happy, sad and leave. */
export type HeroCue = 'greet' | 'hintWink' | 'tryAgain' | 'cheer' | 'walkIn' | 'happy' | 'sad' | 'leave';
/** The cast file version, so a re-exported file is fetched again. */
export const CAST_REVISION = '20261204-materials-names';

const EXPRESSION: Record<HeroMood, number> = { normal: 0, happy: 1, focused: 2, surprised: 3, sad: 4, wink: 5 };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Plays one artboard of a cast file (public/rive/adventure/<file>.riv) through its View Model. */
function Player({ file, artboard, stateMachine, mood, cue, onReady }: { file: string; artboard: string; stateMachine: string; mood: HeroMood; cue?: { name: HeroCue; key: number }; onReady: () => void }) {
  const { rive, canvas, RiveComponent } = useRive({
    src: `/rive/adventure/${file}.riv?revision=${CAST_REVISION}`,
    artboard,
    stateMachine,
    autoplay: true,
    autoBind: true,
    layout: new Layout({ fit: Fit.Contain, alignment: Alignment.BottomCenter }),
  });
  const vm = rive?.viewModelInstance ?? null;
  useEffect(() => {
    if (!vm) return;
    const still = vm.boolean('reducedMotion');
    if (still) still.value = prefersStill();
  }, [vm]);
  const shown = useIntroCleared(vm, canvas, onReady);
  useEffect(() => { const e = vm?.number('expression'); if (e) e.value = EXPRESSION[mood]; }, [vm, mood]);
  const fired = useRef(-1);
  useEffect(() => {
    if (!vm || !shown || !cue || cue.key === fired.current) return;
    fired.current = cue.key;
    vm.trigger(cue.name)?.trigger();
  }, [vm, shown, cue]);
  return <RiveComponent className="adv-rive-canvas" aria-hidden="true" />;
}

/**
 * The hero for maps, mission panels and win cards. `className` sizes the box, exactly as it
 * sized the drawing before. Change `cue.key` to play `cue.name` again.
 */
type HeroProps<H> = { hero: H; mood?: HeroMood; cue?: { name: HeroCue; key: number }; className?: string };
export default function RiveHero({ hero, mood = 'normal', cue, className = 'adv-gigi-face' }: HeroProps<AnyHero>) {
  if (hero === 'sobo') return <Sobo className={className} />;
  if (hero === 'bunny') return <BunnyCard className={className} mood={mood === 'happy' || mood === 'sad' ? mood : 'normal'} />;
  if (hero === 'lucky') return <LuckyHen className={className} />;
  if (hero === 'luna') return <LunaCard glow={cue?.name === 'cheer' ? cue.key : 0} className={className} />;
  if (hero === 'finn') return <ReefFish palette={FINN} mood={mood === 'happy' ? 'full' : mood === 'sad' ? 'sad' : 'calm'} eat={cue?.name === 'cheer' ? cue.key : 0} className={className} />;
  return <CastHeroArt hero={hero} mood={mood} cue={cue} className={className} />;
}

function CastHeroArt({ hero, mood = 'normal', cue, className }: HeroProps<CastHero>) {
  const drawn = mood === 'happy' || mood === 'sad' ? mood : 'normal';
  return <CastActor file={hero} artboard={`${cap(hero)}Front`} stateMachine={`${cap(hero)}State`} mood={mood} cue={cue} className={className}
    drawing={hero === 'byte' ? <ByteFace mood={drawn} className="adv-rive-fallback" /> : <span className={`adv-rive-fallback adv-sprite-${hero} adv-mood-${drawn}`} />} />;
}

/**
 * Any artboard of a cast file, like the customers' CustomerOwl, with `drawing` covering the
 * Rive intro until the character appears. `className` sizes the box.
 */
export function CastActor({ file, artboard, stateMachine, mood = 'normal', cue, className, drawing }: { file: string; artboard: string; stateMachine: string; mood?: HeroMood; cue?: { name: HeroCue; key: number }; className?: string; drawing: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [allowed] = useState(riveAllowed);
  const markReady = useRef(() => setReady(true)).current;
  return <span className={`${className ?? ''} adv-rive${ready ? ' adv-rive-ready' : ''}`} aria-hidden="true">
    {drawing}
    {allowed && <Player file={file} artboard={artboard} stateMachine={stateMachine} mood={mood} cue={cue} onReady={markReady} />}
  </span>;
}
