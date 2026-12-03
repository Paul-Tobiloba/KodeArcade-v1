# Byte Rive Motion Prototype

Native Rive source for the first Robot City animation milestone. The character follows the attached flat Byte model sheet and faces up. All character shapes and keyframes remain editable in RML. No generated illustration service or agent credits were used; the layered source adapts the supplied model-sheet shapes.

## Open the preview

With the official Rive CLI installed, run this from the KodeArcade repository:

```powershell
rive assets/rive/robot-city --artboard=MotionPreview --fit=contain
```

Alternatively run `Preview.ps1` in this folder. It also finds the workspace-local CLI. The preview window watches for changes and begins in idle. `output/rive-byte-prototype/byte-motion-preview.gif` is a recording rendered from this actual Rive scene, cycling through idle, walk, collect, bump, and cheer.

## Game contract in this milestone

Artboard `ByteTopDown` is transparent, 160 by 160 design units, centered at 80 80. State machine `ByteState` uses View Model `ByteController`, instance `Default`.

| Property | Type | Effect |
| --- | --- | --- |
| `isMoving` | Boolean | Start or stop the 600 ms walk loop |
| `collect` | Trigger | 317 ms reach and happy squint, layered over locomotion |
| `bump` | Trigger | 450 ms recoil with surprised eyes |
| `cheer` | Trigger | 950 ms two-beat celebratory lift and raised hands |
| `reset` | Trigger | Immediately restore the body and expression layers |
| `reducedMotion` | Boolean | Stable normal pose; disables bob, blink, walk, and reactions |

Set `isMoving=false` before `bump`, `cheer`, or `reset`. The host remains responsible for movement, heading, collection counts, collision decisions, sounds, and result UI. The character has no root travel. When integrating, the host should rotate this up-facing artwork by `heading + 90` degrees; this prototype does not include that adapter.

The `collect` state can enter from the normal expression only: closely spaced collections coalesce, and a late collection cannot interrupt bump or cheer. Those higher-priority reactions can interrupt collect. Reset can interrupt any reaction. The body and expression layers have different targets so reaching does not stop the walking feet.

This first sample does not yet implement side-view hop, turn posture, splash, try-again, a dedicated hint wink, bolt/dock artboards, fast-speed synchronization, or the web adapter. The wider plan is in `docs/ADVENTURE_RIVE_ANIMATION_PLAN.md`. The sample uses happy squints; curved happy eyes and the remaining expressions belong to the next art pass.

## Source files

- `byte.rml`: converted vector hierarchy, two animation layers, and ten timelines, including reset and expression helpers.
- `controller.rml`: six properties and their defaults.
- `preview.rml`: separate lavender preview artboard, preserving the transparent actor.
- `../byte-source/byte-topdown.svg`: layered SVG source before native conversion.
- `tools/render_preview.py`: native Rive capture commands and the review GIF; never rewrites RML.

Keep the authored IDs when changing the scene. Do not re-run SVG conversion over the animated `byte.rml`.

## Verify and export

```powershell
rive assets/rive/robot-city --verify
rive inspect assets/rive/robot-city --summary
```

Rive CLI 1.12.0 can compile and render this source without an account. A local build used for verification stays in memory. Rive requires a signed-in CLI session to write the runtime `.riv` or the editor `.rev`:

```powershell
rive login
rive assets/rive/robot-city --publish
rive assets/rive/robot-city --rev=robot-city.rev
```

`--publish` with no `web` target writes the runtime file locally; it does not create a public page. This scene contains no scripts, so Rive reports that no script signing is needed. The account's plan determines whether the export includes a Rive splash screen.

Exports completed on 2 December 2026 using Rive CLI 1.12.0. The runtime file is `output/rive-byte-prototype/robot-city.riv` and the editable file is `output/rive-byte-prototype/robot-city.rev`, relative to the KodeArcade repository. The current export includes Rive's splash screen under the account plan. Both exports completed with zero errors and warnings. Re-importing the `.rev` preserved the two artboards, two Byte animation layers, ten Byte timelines, and six-property controller, with a clean verification and inspect report. Production web integration remains pending.

Official instructions: [Rive CLI installation and exports](https://rive.app/docs/cli/getting-started).
