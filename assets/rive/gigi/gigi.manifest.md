# Gigi Rive Asset Manifest

Runtime `gigi.riv` · editor `gigi.rev`

Artboards: `GigiFront`, `GigiSide`.
State machine `GigiState` · View Model `GigiController`.

Editable vector hierarchy with shared Luau pose performance; state machine supplies data context.

## Controls

| Property | Default |
| --- | --- |
| `isMoving` | `false` |
| `isTurning` | `false` |
| `moveDirection` | `1` |
| `reducedMotion` | `false` |
| `isPaused` | `false` |
| `playbackRate` | `1` |
| `actionProgress` | `-1` |
| `expression` | `0` |
| `checkResult` | `true` |
| `actionOk` | `true` |

Expression values: 0 normal, 1 happy, 2 focused, 3 surprised, 4 sad, 5 wink.

## Action timings

| Trigger | Seconds at normal speed |
| --- | --- |
| `tryAgain` | 0.7 |
| `cheer` | 0.95 |
| `hintWink` | 0.3 |
| `greet` | 0.45 |
| `reset` | 0 |
| `hop` | 0.6 |
| `jump` | 0.65 |
| `climb` | 0.9 |
| `collect` | 0.32 |
| `pick` | 0.5 |
| `drop` | 0.55 |
| `plank` | 0.7 |
| `bump` | 0.45 |
| `splash` | 0.55 |
| `edge` | 0.4 |

Idle loops with a blink about every four seconds. Walking uses a 0.6 second cycle. Set `playbackRate=2.5` for fast playback. For app-driven hop/jump/climb, set `actionProgress` from 0 to 1; restore -1 for automatic timing.

Set `isMoving=false` before terminal reactions and reset. Reset interrupts immediately. Collect is a short overlay, coalesces closely spaced pickups, and cannot interrupt cheer or collision reactions. Sound and exact values remain in the host app.

Static expression SVGs are in `fallback/`. The original SVGs and editable RML/Luau sources are included. Names and controller fields are stable integration APIs.

The account plan adds a Rive splash screen. These are signed standalone assets; production app wiring and real-device acceptance remain separate.

Use the JSON manifest for exact artboard names and defaults. The shared controller contains extra generic actions; the table above defines this hero’s supported subset.
