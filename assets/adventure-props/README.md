# Adventure SVG props

52 standalone SVGs accompany the native Bolt and ChargingDock Rive artboards. Keep each SVG's viewBox and semantic group IDs intact. Exact item names, values, required counts, game state, world movement, hit boxes and audio belong to the app.

| Group | Filenames without the .svg suffix |
| --- | --- |
| Travel and collection | Bolt, ChargingDock, Carrot, Basket, Leaf, GoldenLeaf, Log, Vine, Plank, River, DockUncharged, DockReady |
| Smoothie stand | Banana, Mango, Berry, Coconut, Blender, SmoothieCup, MenuBoard, StandCounter |
| Factory | ToyBody, Wheel, Wing, Gear, Light, PaintCan, PaintRed, PaintBlue, PaintYellow, PaintGreen, Conveyor, Crate, PartsBin, PartsBinToyBody, PartsBinWheel, PartsBinWing, PartsBinGear, PartsBinLight, OrderBoard, Workbench |
| Grove | Hollow, Acorn, AcornBasket, Coin, Gem, Key, Shell |
| Arcade | Player, Enemy, Star, KeyPanel, ArcadeCabinet |

`props-motion.mjs` exports `applyPropPose(svg, options)` for optional animation of an **inline** SVG element. An `<img>` element cannot expose its internal groups. The function updates local transforms only; the app supplies elapsed time and calls it from its own animation loop. Do not apply it to an entire scene SVG containing multiple prop instances.

```js
import { applyPropPose } from './props-motion.mjs';
applyPropPose(boltSvg, { elapsed: pickupSeconds, state: 'collect' });
applyPropPose(dockSvg, { charge: collected / required, reducedMotion });
```

| Option | Default | Meaning |
| --- | --- | --- |
| elapsed | 0 | Seconds since entering current state; reset when state changes |
| playbackRate | 1 | Time multiplier, clamped 0.1–4 |
| state | idle | idle, collect, collected, complete or activate |
| charge | 0 | Normalized 0–1 light/fill amount |
| progress | 1 | Normalized lid closure amount where a lid exists |
| reducedMotion | false | Suppresses motion; collection hides immediately |
| isActive | false | Runs rotor/belt/ripple; highlights KeyPanel |
| isCollectible | false | Adds gentle idle bob |

Collection shrinks and spins for 0.32 seconds; completion pulses for 0.5 seconds. Use `state='collected'` until reset or remove the object from the app. The SVG adapter has no hidden clock; leaving its loop paused freezes its pose. Returning to idle with elapsed=0 restores its local transforms. Keep a full cup at charge=1; the default charge=0 empties fill geometry. Only groups present in each prop are affected. Fill scaling uses `getBBox()` and therefore requires the SVG to be mounted. Text labels and exact totals remain accessible DOM content.

Source geometry is `assets/rive/_shared/props.svg`. `scripts/prepare-rive-review.py` extracts the standalone props and creates fixed color/bin/dock variants. Current world background scenery remains in the app; these files do not replace entire backgrounds.
