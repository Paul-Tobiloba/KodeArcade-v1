# KodeArcade Adventure asset delivery

2 December 2026 · Native Rive asset pack and developer handoff

The seven Adventure heroes, six smoothie customers, animated bolt and charging dock are built as editable Rive assets. The pack also contains 52 SVG props and 114 static expression fallbacks. This delivery is ready for standalone asset review and integration. The production web app has not been wired to these files.

The artwork follows the flat model-sheet direction: rounded navy outlines, restrained two-tone shading, violet and teal accents, and gentle reactions. Byte has no mouth. These are newly authored simplified vectors informed by the supplied documents and local references. The existing painted world atlases remain reference material; they have not been converted into layered character rigs.

## Open the package

| Folder | Contents |
| --- | --- |
| `runtime/` | Nine signed `.riv` runtime files and nine editable `.rev` exports |
| `source/` | Native `.rml` geometry, controllers, Luau scripts, project configuration and manifests |
| `source/_shared/` | Original SVG artwork and shared performance source |
| `source/<character>/fallback/` | Six expression SVGs for each supported view |
| `props/` | 52 standalone SVGs, optional SVG motion adapter and prop inventory |
| `previews/` | Cast motion GIF, cast and customer lineups, and seven game-view model sheets |
| `verification/` | Native capture results, representative proof images, inspection and export checks |
| `handoff/` | This specification, a short Word guide and the original Byte animation plan |

Open a `.rev` in Rive to inspect and edit the exported asset. Use `.riv` in a web runtime that supports signed Rive scripts and View Model data binding. The source projects were built with official Rive CLI 1.12.0. From the repository root, `rive assets/rive/dash --verify` validates a project. Use `--publish --rev=<local-path>` to sign and export edited scripts; this requires an authorized Rive account. Local publishing here did not create a public web page.

**Export limitation:** the current Rive account plan adds a Rive splash screen. All nine runtime exports carry that plan limitation. No subscription change was made. The vector generation service refused workspace write access and charged no credits; these assets use hand-authored vectors.

## Character inventory

| File | Artboards | View Model | State machine |
| --- | --- | --- | --- |
| `byte.riv` | ByteFront, ByteSide, ByteTopDown | ByteController | ByteState |
| `dash.riv` | DashFront, DashTopDown | DashController | DashState |
| `gigi.riv` | GigiFront, GigiSide | GigiController | GigiState |
| `milo.riv` | MiloFront | MiloController | MiloState |
| `fix.riv` | FixFront, FixSide | FixController | FixState |
| `nova.riv` | NovaFront, NovaSide | NovaController | NovaState |
| `pip.riv` | PipFront | PipController | PipState |
| `customers.riv` | CustomerMonkey, CustomerRabbit, CustomerBear, CustomerOwl, CustomerDeer, CustomerElephant | CustomerController | CustomerState |
| `props.riv` | Bolt; ChargingDock | BoltController; DockController | BoltState; DockState |

There are 21 artboards: 13 hero views, six customer views and two native props. The customer monkey and rabbit intentionally share their corresponding hero visual family. The sheets show the game views delivered; full front/side/back illustration turnarounds are not included.

The new cast uses editable vector groups animated by a shared Luau pose-performance script. The named state machine supplies the View Model context. Actions are **script-driven poses rather than individual keyframed timeline clips**. An animator can refine the geometry and scripts or convert performances to timelines. Do not rename semantic groups such as `head`, `left-arm`, `right-eye`, `tail` or `actor-root` without updating the script. Each project contains its own script copy for standalone export; keep copies synchronized with `_shared/Performance.luau` after edits.

The earlier `robot-city` Byte timeline prototype remains separate. The new `byte` project extends the cast contract; the files are not drop-in replacements for a state-machine-input-only adapter written for that earlier prototype.

## Runtime contract

Bind a fresh default View Model instance to each displayed artboard and its named state machine. Multiple customers must have separate instances. Access the controls through View Model number, boolean and trigger properties; they are not legacy state machine inputs. Select the artboard and bind its data before sending triggers. Each project's JSON manifest is the exact supported public API.

| Control | Default | Meaning |
| --- | --- | --- |
| `isMoving` | false | Walk cycle while the host translates the character |
| `isTurning` | false | Short turning attitude while the host changes heading |
| `moveDirection` | 1 | Positive or negative travel attitude; host handles facing/heading |
| `playbackRate` | 1 | Pose speed; 2.5 matches fast playback; clamped to 0.1–4 |
| `actionProgress` | -1 | Automatic timing; use 0–1 to scrub hop, jump or climb |
| `expression` | 0 | 0 normal, 1 happy, 2 focused, 3 surprised, 4 sad, 5 wink |
| `checkResult` | true | Set immediately before Milo's `check`; false is a neutral branch |
| `actionOk` | true | Set before `serve`, `pack` or `say` to choose outcome expression |
| `reducedMotion` | false | Static expression, with motion reactions suppressed |
| `isPaused` | false | Freezes script time and pose |

The app owns world position, heading, jump lift, collision coordinates, object removal, exact values, counters, scoring, speech and sound. Use a stable wrapper at the authored foot/ground position; preserve artboard bounds. Do not move the DOM wrapper vertically for idle bobbing. For a hop, the app supplies the travel arc while Rive supplies anticipation, tuck and landing. Reset `actionProgress=-1` after host-driven traversal.

For hidden tabs and offscreen scenes, pause or stop the runtime render loop as well as setting `isPaused`; this script flag freezes the pose but does not stop the renderer scheduling. Dispose runtime instances and app event subscriptions when leaving a level. The assets contain no sound or outbound network behavior.

## Poses and moves

Idle uses a small breathing motion and a blink roughly every four seconds. Walking alternates feet and arms on a 0.6-second cycle. Turning adds a small lean. Ready, focused, anticipation, airborne/tucked, landing, reach, surprise, encouragement and celebration are the reusable poses.

All characters expose the common supported actions `greet` (0.45 s), `hintWink` (0.3 s), `tryAgain` (0.7 s), `cheer` (0.95 s), and immediate `reset`.

| Character | Additional supported triggers and duration at normal speed |
| --- | --- |
| Byte | hop 0.6; collect 0.32; bump 0.45; splash 0.55; edge 0.4 |
| Dash | hop 0.6; collect 0.32; bump 0.45; edge 0.4 |
| Gigi | hop 0.6; jump 0.65; climb 0.9; collect 0.32; pick 0.5; drop 0.55; plank 0.7; bump 0.45; splash 0.55; edge 0.4 |
| Milo | check 0.4; add 0.5; serve 0.75 |
| Fix | call 0.6; place 0.5; paint 0.65; pack 0.7 |
| Nova | dig 0.75; say 0.55; nextRound 0.5 |
| Pip | flap 0.28; caught 0.6; missed 0.65 |
| Customers | walkIn 0.65; wait idle; happy 0.65; sad 0.65; leave 0.65 |

The shared compiled controller contains extra generic triggers. Use only the subset in each character's manifest. These durations are visual timing contracts, not emitted completion events. The host schedules transitions against its playback clock, dividing durations by `playbackRate` when appropriate.

Reset interrupts immediately and clears movement, turning, expression and progress. Cheer takes precedence over collisions; collisions take precedence over try-again and ordinary gestures. Collection is a short reach overlay, coalesces closely spaced pickups and cannot interrupt cheer or a collision reaction. Set `isMoving=false` before terminal reactions. Fire `tryAgain` after a collision has finished, so its lower priority does not cause the request to be discarded. Actions normally return to the requested expression and idle. For a static win under reduced motion, set `expression=1` and show the app's success text.

## Connect existing game events

These mappings refer to `src/adventure/types.ts` and the current runners. They describe integration to implement, rather than app wiring already delivered.

| Game signal | Rive response and host work |
| --- | --- |
| `RunEvent.move` | Set `isMoving=true`; translate from `from` to `to`; fire collect at each `collects[].at` fraction; stop moving at the end. Map end bump/splash/edge to its reaction. |
| `RunEvent.turn` | Set `isTurning=true`, animate host heading from/to, then clear it. |
| Successful `TileEvent` | Fire hop and animate app travel arc. For G/Y interaction tiles use collect when an item is obtained; keep logical pickup counts in the app. |
| Failed `TileEvent` | Edge → edge; high/rock → bump. Green/empty are neutral unavailable-item feedback, not damage. |
| Gigi `SideEvent` walk/jump/climb | Translate between spots; use isMoving for walk and corresponding trigger for jump/climb. Schedule leaves[] pickups using the existing stage timing. End fall → splash; bump/edge → matching reaction. |
| Gigi pick/drop/plank | Fire matching action; app updates bag, basket or bridge and exact counts. |
| Milo arrive | Greet; select the customer animal, fire walkIn, translate the customer into place and then wait. |
| Milo check | Set checkResult from result, then fire check. Both outcomes are valid control-flow paths. |
| Milo add | Fire add; app moves the specified fruit and updates the cup. |
| Milo serve | Set actionOk=ok, fire serve, customer happy/sad, then leave. App moves cup and tracks orders. |
| Fix call/place/paint/pack | Fire matching action. Set actionOk before pack. App chooses part, paint variant and assembled toy. |
| Nova round/dig/say | Round → nextRound. For dig, app reaches hollow at event.at then fires dig. Set actionOk before say; render event.value in DOM speech. |
| Pip frame | Fire flap once when the event has a non-null key; render event.objects in app. Do not retrigger on every animation frame. |
| Pip variant, real=false | ok=true → caught; ok=false → missed. |
| Pip variant, real=true | ok=true → normal/happy validation; ok=false → tryAgain. A correct real function is not a caught bug. |
| Final result win | Fire cheer once; app owns stars, narration and result overlay. |
| Final fail/error | Finish any collision reaction, then tryAgain; app displays message and line. |
| Restart or new run | Cancel old run callbacks using app run identity, clear moving/turning, restore default expression and fire reset on characters and props. |
| Hint opened | Fire hintWink only while idle. |

## Props and world coverage

`props.riv` supplies native Bolt and ChargingDock. Bolt idles, collects over 0.32 s and stays hidden until reset. ChargingDock uses normalized `charge` (0–1) for its five indicator lights; `complete` adds a 0.5 s pulse. Exact bolt requirements and totals remain app text. Both expose `playbackRate`, `reducedMotion`, `isPaused`, `isActive`, `isCollectible`, `progress`, and collect/complete/activate/reset triggers; only geometry present in the artboard responds. Dock defaults to non-collectible. Reset does not alter charge or other data properties; the host resets them explicitly.

The 52 SVG props cover pickups, fruit, workshop pieces, bins, paint variants, grove treasures and arcade objects. `props/README.md` lists every filename and the optional inline-SVG adapter. SVG objects are lightweight app artwork; they are not all separate `.riv` exports. For editable multi-part toys, the app composes the individual part SVGs according to game data.

| Built world | Delivered character and prop coverage | Existing scenery to retain |
| --- | --- | --- |
| Little Robot City Hops | ByteSide; bolt/dock | TileStage and current city plate |
| Compass Canyon | DashTopDown; carrot/basket/river | TileStage and canyon map art |
| Looping Jungle Jr | GigiSide; leaves/log/vine/banana/plank/basket | TileStage and jungle map art |
| Robot City | ByteTopDown; bolt/dock | Stage and current city map/terrain |
| Looping Jungle | GigiSide; leaves/log/vine/plank/banana/basket | SideStage and JungleArt |
| Decision Jungle | MiloFront; six customers; fruit/blender/cup/menu/counter | StandStage scenery |
| Function Factory | FixFront/Side; toy parts/paint/bins/conveyor/orders/workbench/crate | FactoryStage scenery |
| Treasure Grove | NovaFront/Side; hollow/acorn/basket/coin/gem/key/shell | GroveStage scenery |
| Game Lab | PipFront; player/enemy/star/key panel/cabinet | ArcadeStage scenery |

Hero front views also support map greetings, hints and results. Original world reference PNGs are at `public/images/worlds/{byte,dash,gigi,milo,fix,nova,pip}.png`. Those atlases and current TSX scenery were inventoried for reuse, not re-illustrated in this pack. New full world background paintings, optional future shop/repair-robot characters, and full back-view turnarounds remain a separate art scope.

## Verification and acceptance

Native captures cover all 19 character views, six expressions, 64px readability, every supported trigger sample, reduced motion, reset, collection priority, actual pause and resume. Native prop captures verify idle, collect, reset, charge, completion pulse and reduced motion. Inspection reports contain no problems. All nine signed runtime files are below the 300 KB per-file budget; see the delivered runtime manifest for exact bytes and SHA-256 hashes.

The finish review accepted the standalone cast direction and sampled performances. These checks do not certify production app integration, device performance or browser runtime compatibility. Before release, integrate one Byte scene using the exact runtime version chosen by the app, verify its View Model API and script support, then exercise each event family, fast playback, restart, touch-screen sizing and reduced-motion settings on actual target devices. User approval of this first cast pass has not been assumed.

Regeneration helpers in `scripts/` capture native proof, export local signed files and assemble the handoff. They do not write native RML. Account/build logs are excluded from the package.
