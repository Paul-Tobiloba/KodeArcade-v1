---
version: 1
slug: "src-adventure-adventureapp-tsx"
primary_target: "src/adventure/AdventureApp.tsx"
related_targets: ["src/adventure/LevelScreen.tsx","src/adventure/Stage.tsx","src/adventure/adventure.css"]
---

# Adventure redesign

Mode: Operate. Grades 5–6 learners choose their next stop and run real code. Scope: Journey and coding/game screens on v2/adventure. Preserve Byte, the navy platform header, lesson IDs, runner, rewards and existing save contracts. Approval: user selected C on 2026-12-02.

## Direction contract

THESIS: Robot City is a place to explore; the visible route makes the next coding mission obvious without a classroom dashboard covering the world.

OWN-WORLD: Detailed sunlit dimensional city illustration, cyan water and lush planting, violet and teal buildings, gold charging tower. Navy platform bar, white/lavender controls, Fredoka headings and legible ordinary web navigation.

STORY: See completed stops, find Byte at the current stop, continue the actual next lesson, then return to the same saved journey.

FIRST VIEWPORT: Slim navy bar; compact Robot City title/progress strip; broad panoramic city with twelve semantic route markers; shallow white mission dock with Byte, actual next goal and violet Continue adventure. Coding inherits the light shell around a generous live game stage and readable numbered editor.

FORM: Panoramic journey, grounded rank 1, chosen option C; surface seed 2b1862b6. Signature interaction is choosing a route stop and entering its working scene, with progress reflected back on the map.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Implementation boundaries

The map plate contains scenery only. Level markers, labels, progress and mission actions are semantic live UI. Gameplay coordinates, collisions and dynamic objects remain driven by the existing runner; decorative scenery must not suggest extra obstacles or collectible objects. Future worlds stay Coming soon. All controls remain keyboard usable, motion honors reduced motion, and the desktop first viewport fits the journey and mission action together.
