# Customer Rive Asset Manifest

Runtime `customers.riv` · editor `customers.rev`

Artboards: `CustomerMonkey`, `CustomerRabbit`, `CustomerBear`, `CustomerOwl`, `CustomerDeer`, `CustomerElephant`.
State machine `CustomerState` · View Model `CustomerController`.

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
| `walkIn` | 0.65 |
| `wait` | 0 |
| `happy` | 0.65 |
| `sad` | 0.65 |
| `leave` | 0.65 |

Idle loops with a blink about every four seconds. Walking uses a 0.6 second cycle. Set `playbackRate=2.5` for fast playback. For app-driven hop/jump/climb, set `actionProgress` from 0 to 1; restore -1 for automatic timing.

Set `isMoving=false` before terminal reactions and reset. Reset interrupts immediately. Collect is a short overlay, coalesces closely spaced pickups, and cannot interrupt cheer or collision reactions. Sound and exact values remain in the host app.

Static expression SVGs are in `fallback/`. The original SVGs and editable RML/Luau sources are included. Names and controller fields are stable integration APIs.

The account plan adds a Rive splash screen. These are signed standalone assets; production app wiring and real-device acceptance remain separate.

Use the JSON manifest for exact artboard names and defaults. The shared controller contains extra generic actions; the table above defines this hero’s supported subset.
