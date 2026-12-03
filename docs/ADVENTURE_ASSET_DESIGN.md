# Adventure asset design extension

2 December 2026 · Observed standalone cast and prop handoff

## Overview

This is a scoped extension for the seven Adventure heroes, six smoothie customers, native Bolt/ChargingDock and accompanying SVG props. It records the supplied flat model-sheet direction and implemented artwork. The incumbent [DESIGN.md](../DESIGN.md) and `.impeccable/design.json` continue to govern the product UI; this document introduces no global UI tokens or component system.

The cast uses large readable heads, compact rounded bodies, simple eyes and restrained two-tone fills. Byte remains mouthless: reactions come from eyes, antenna, head and body. Monkey and rabbit customers intentionally reuse Milo's and Dash's visual families. These are newly authored simplified vectors; painted world atlases retain their own illustration treatment.

## Colors

The shared asset palette follows the existing violet, teal and gold identity with a consistent navy outline. Values below are observed in `assets/rive/_shared/*.svg`; individual files remain the geometry and color source of truth.

| Role | Observed colors and use |
| --- | --- |
| Structure | Navy `#241259` outlines, pupils, screen and ground shadows |
| Robot and equipment | Violet `#6d4aff`; lavender `#e9e4ff`, `#d6ccfa`, `#eeeaff`; white `#ffffff` |
| Teal accents | Teal `#0f9f8f`, deep teal `#08796e`, mint `#5fe3d0` on scarves, vest, satchel, plumage, eyes and charge lights |
| Attention | Gold `#f6c445` on bolt, chest light, treasures and beaks; coral `#f26b5e` on Byte's antenna and Pip's head |
| Warm light | Cream `#fff4df` on animal faces, bellies, feet and prop surfaces |
| Hero identities | Dash tan `#f4dfbd`; Gigi green `#69c653`/`#c9ef8b`; Milo brown `#a96b3e`/`#edc69c`; Fix orange `#ec8236`/`#b6542e`; Nova rust `#b66137`/`#f5d5a6` |
| Additional customers | Bear `#8a5a36`/`#d9a878`; owl `#8a6ac4`/`#e8dcff`; deer `#c98a4f`/`#f4dcbc`; elephant `#9aa4b8`/`#cfd6e4` with `#b8b7d4` inner ears |

Props add material-specific fruit, wood, water and paint colors. Preserve those distinctions rather than recoloring every object to the accent palette. Color supports the silhouette and app-owned labels; exact item names and quantities remain accessible app text.

## Layout

Preserve authored SVG viewBoxes and artboard bounds. Front and side actors stand at the midpoint between the feet; top-down views use ground center. Keep a stable wrapper at this anchor. The app owns world translation, heading, jump lift and collisions; internal breathing or squash must not shift the world coordinate system. The delivered 21 artboards comprise 13 hero views, six customer views and two props. They are selected game views, not full front/side/back turnarounds.

## Elevation & Depth

Depth comes from overlapping vector shapes and small flat shade regions. Character ground shadows are navy ellipses at 12% opacity. The artwork uses no gradients or painted texture. Do not infer a new product shadow or elevation scale from these illustrations.

## Shapes

Character outlines generally use 3.5-unit strokes with round joins and caps; props generally use 3-unit outlines. Rounded rectangles, ellipses, tapered limbs and broad curved tails keep the cast legible at small sizes. Preserve identifying silhouettes: Byte's screen and antenna, Dash's ears, Gigi's curled tail/backpack, Milo's curled tail/scarf, Fix's pointed ears/tail, Nova's large tail/satchel and Pip's wings/beak.

## Components

### Editable actor hierarchy and motion

`_shared/Performance.luau` looks up semantic nodes including `actor-root`, `head`, `left-arm`, `right-arm`, `left-foot`, `right-foot`, `tail`, `left-eye`, `right-eye`, `eyes-happy`, `mouth`, `mouth-sad`, `antenna` and `shadow`. Nodes absent from a view are safely skipped. Preserve names, rest transforms and grouping when editing; update the shared script and synchronized project copies if the hierarchy changes. Do not add mouth geometry to Byte to satisfy the generic controller.

Performances are shared Luau poses, not individual keyframed timeline clips. Idle breathes subtly and blinks roughly every four seconds; walking alternates limbs on a 0.6-second cycle. Gestures use small leans, reaches, squash and eye changes. Collection lasts 0.32 seconds and cannot interrupt cheer or collision reactions. Each manifest defines the supported trigger subset and six expressions; extra generic compiled triggers are outside that character's public contract.

Bind a separate View Model instance per displayed actor. `reducedMotion` suppresses moving reactions while preserving static expressions; `isPaused` freezes script time and pose. The host must also pause rendering for hidden/offscreen scenes. Timing values do not emit completion events. [Delivery specification](ADVENTURE_ASSET_DELIVERY.md) carries integration mappings and reset/priority details.

### Props

Native Bolt and ChargingDock use `_shared/PropPerformance.luau`. Preserve `prop-root`, `rotor`, `fill`, `lid` and `charge1`–`charge5` where present. Dock charge uses five normalized thresholds; completion pulses for 0.5 seconds. Bolt collection hides the geometry until reset. The app resets logical data properties explicitly.

The 52 standalone SVGs share this form language. The optional `props-motion.mjs` adapter affects one mounted inline SVG at a time and uses host-supplied elapsed time; it owns no animation loop. Keep group IDs and viewBoxes intact. The adapter cannot animate an `<img>`'s internal groups. Exact counts, speech, sound, object removal and composed toy assembly remain app responsibilities.

## Do's and Don'ts

Do reuse the authored cast, props and existing scenery within their documented boundaries. Nine local script-signed `.riv` exports and editable `.rev` files are delivered, all carrying the account-plan Rive splash. App wiring remains pending; the earlier `robot-city` Byte timeline prototype has a different contract.

Do preserve the standalone review evidence: `output/adventure-cast/cast-lineup.png` and `customer-lineup.png` show the observed forms; `native-checks.json` records passing expressions, reduced motion, reset, actual pause/resume and collection priority across all 19 character views; `prop-checks.json` records nine passing native prop checks. The runtime manifest records nine files at 20,107–51,807 bytes, below the 300 KB per-file budget. The supplied finish disposition is **ship for the standalone asset handoff**, with no blocking findings. This documentation pass inspected existing evidence and performed no new captures or tests.

Do retain the distinction between standalone acceptance and production verification. These records do not establish app integration, target-device performance, browser runtime compatibility or user approval. Full background paintings, optional future characters and back-view turnarounds are separate scope. Preserve the existing global design files.
