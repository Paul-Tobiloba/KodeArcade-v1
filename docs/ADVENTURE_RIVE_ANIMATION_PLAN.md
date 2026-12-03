# KodeArcade Adventure Rive Animation Plan

Draft for animation production and web integration · 2 December 2026

Build Byte as a reusable Rive character, starting with Robot City. His movement should make the child's program easy to follow: look toward the destination, move, react to what happened, then wait for the next instruction. This plan specifies the poses, motion, transitions, and game signals an animator and developer need to build that behavior.

The first delivery covers Byte in the top-down Code Creators stage, plus the bolt and charging dock. Side-view hopping for Little Coders and front-view guide reactions follow using the same character design. Other mascots are a later production batch.

## Visual direction and reference assets

Use the attached **Byte character model sheet** as the draft's visual authority: a small, curious helper robot, approximately 2.5 heads tall, expressing himself through his visor eyes, antenna, and arms. Preserve the front, side, back, and top-down silhouettes shown there.

| Part | Model sheet color |
| --- | --- |
| Outline and visor | Navy `#241259` |
| Head and head shade | White `#ffffff`, pale lavender `#eeeaff` |
| Body and body shade | Lavender `#e9e4ff`, `#d6ccfa` |
| Hands, feet, ear bolts | Violet `#6d4aff` |
| Eyes | Teal `#5fe3d0` |
| Antenna light | Coral `#f26b5e` |
| Chest light | Gold `#f6c445` |

Keep flat two-tone shading, rounded shapes, a navy outline, and a soft ground shadow. At game size, keep outlines legible at approximately 2 screen pixels or more. Byte has **no mouth** in this direction. Use soft surprise and curiosity when code fails; the model sheet excludes pain, crying, and broken-body reactions.

**Art choice before rigging:** the repository also contains a painted purple Byte with a smile, cyan chest light, and glossy shading. That is a different treatment from the attached model sheet. This draft follows the model sheet; choosing the painted treatment would require a revised turnaround and expressions before building the rig. Keep this choice consistent across the stage, map, and result character.

Relevant repository references, with paths relative to the KodeArcade root:

| Reference | Use in production |
| --- | --- |
| `src/adventure/ByteArt.tsx` | Existing model-sheet-style front face and eye expressions |
| `src/adventure/Stage.tsx` | Existing top-down Byte, heading convention, bolt, dock, and failure effects |
| `src/adventure/TileStage.tsx` | Existing side-view stage, foot placement, hops, and ground shadow |
| `assets/plates/byte-actor.png` | Painted purple full-body alternative; flattened reference, not a separated rig |
| `assets/plates/dock-byte.png` | Painted waving mascot alternative; cropped lower body |
| `public/images/worlds/byte.png` | Existing six-cell terrain, Byte, and dock atlas; reference for the painted treatment |
| `assets/plates/city-panorama.png`, `game-plaza.png` | Background references; keep backgrounds separate from the character file |
| `public/images/worlds/{gigi,milo,fix,nova,pip,dash}.png` | References for subsequent mascot batches |

Rebuild the selected character in editable layers. Importing a flattened PNG alone will not provide independent eyes, arms, feet, or hidden joints. The existing SVG shapes can guide vector preparation; the animator must check their import and cleanup in Rive.

## Poses to draw before animating

Use one consistent resting pose as the starting and finishing pose. Motion should feel springy and deliberate, with a stable head and clear feet. Percentages below refer to the character's resting height; they are proposed motion targets for the first preview.

| Pose | Body and limbs | Face and lights | Where it is used |
| --- | --- | --- | --- |
| Ready | Feet apart, arms relaxed, head upright, slight forward interest | Normal oval eyes; steady chest light | Idle, reset, end of each reaction |
| Focused | Lean 3–5 degrees toward travel; hands slightly back | Slightly narrowed eyes, never angry | Walking and turning |
| Left contact | Left foot forward and planted; right foot behind; opposite arm forward | Focused | First half of walk |
| Passing | Support leg straightens; moving foot passes underneath | Focused; head remains level | Middle of each half-step |
| Right contact | Mirror of left contact | Focused | Second half of walk |
| Anticipation | Compress body 8%; bend legs; lower hands | Eyes briefly narrow | Hop and celebration takeoff |
| Airborne | Stretch body up to 6%; feet tucked; arms open | Wide attentive eyes | Hop apex |
| Landing | Feet planted; compress 8–10%; antenna follows through | Brief closed eyes, then normal | Hop and cheer landing |
| Reach | One hand toward the item; other hand balances; feet keep their current action | Happy crescent eyes; short chest pulse | Collect overlay |
| Surprise | Hands open; head pulls back slightly; feet stay near contact point | Wide eyes; one antenna pulse | Bump and splash |
| Encouragement | Head dips slightly, then lifts; one small reassuring hand gesture | Soft sad eyes briefly, then normal; antenna recovers | Try again |
| Celebration | Both arms raised, happy eyes; finish with hands lowered and feet grounded | Happy eyes; warm antenna and chest pulse | Win |
| Wink | Ready pose, one eye closes and reopens | Other eye remains normal | Hint opens |

The top-down rig uses the same intent through smaller hand, foot, visor, and antenna changes. Do not switch to a front-view character halfway through a top-down action. Use the front-view artboard separately in the result panel.

## Animation clips and game triggers

Timings are proposed at normal playback speed. Preserve the model sheet's 0.6-second walk cycle and approximately 0.4-second turn per 90 degrees. Other timings can be refined after the first motion preview.

| Clip name | Poses and timing | Loop and exit | What the game sends |
| --- | --- | --- | --- |
| `idle` | Ready pose; 1–2% body bob over 2 seconds; antenna softly pulses; blink about every 4 seconds | Loops while available; stop ambient bob during a precise action | Default when no action is active |
| `walk` | 0 ms left contact; 150 ms passing; 300 ms right contact; 450 ms passing; 600 ms left contact. Two small body dips per cycle; opposite arm swings | Loops during movement; blend out over 80–120 ms without changing the logical endpoint | `isMoving=true`; clear it at the end of the move |
| `hop` | 0–90 ms anticipation; 90–210 ms takeoff; apex around 290 ms; contact around 470 ms; settle by 600 ms | One hop per successful arrow event; return to Ready or begin the next hop | `hop` once at arrow start; app supplies the travel arc |
| `turn` | Focused pose; small foot shuffle and arm balance; antenna lags the head slightly | Active for the app's turn segment; settle when it ends | `isTurning=true`; app updates heading continuously |
| `collect` | Reach by 90 ms; happy eyes and chest pulse around 140 ms; hand returns by 320 ms | One-shot upper-body reaction over walking or hopping; does not stop travel | `collect` once per logical pickup; effects get that item's position |
| `bump` | Surprise at 0–80 ms; local recoil up to 4% of body width; two diminishing shakes; recover by 450 ms | One-shot, then `try-again`; no extra movement through the obstacle | `bump` at the failed move's endpoint |
| `try-again` | 0–180 ms head dip and antenna dim; 180–450 ms small sway; head lifts and light returns by 700 ms | One-shot, then Ready; failure message stays visible | `tryAgain` after a non-collision failure, or after a bump/splash reaction |
| `cheer` | Anticipation to 100 ms; arms up and first small jump to 380 ms; second smaller jump to 720 ms; grounded happy pose to 950 ms | Plays once per successful run; happy hold follows until dismiss/reset | `cheer` only when the runner returns `win` |
| `splash` | Surprise; small droplets and ripple; short local body bob; stable recoverable pose by 550 ms | One-shot, then `try-again`; recovery does not move Byte back to spawn | `splash` for a move ending in water |
| `hint-wink` | Close one eye over 70 ms; hold 80 ms; reopen and settle by 300 ms | Face overlay while idle; suppress during travel or terminal reactions | `hintWink` when a hint actually opens |

`splash` and `hint-wink` extend the eight named states in the attached model sheet. `try-again` remains the clip name; `tryAgain` is its game-facing property name.

**Walking backward:** negative movement preserves heading, as in the existing runner. Reverse the step cycle or supply a backward variation; move in the direction given by the event. Byte must not silently turn around when the child's program says `step -5`.

**Hopping ownership:** the app already computes horizontal position and vertical lift. Animate squash, limbs, and antenna in Rive, with no additional root jump arc. Keep the ground shadow at the ground position; reduce and soften it near the apex. This prevents the jump height being applied twice.

**Turning ownership:** author the top-down art facing up. The app's heading convention is 0 degrees right, 90 down, and -90 up, so display rotation is `heading + 90` degrees. Rotate the character once, about its ground center. Keep the shadow outside that rotation. Interpolate from the runner's supplied `from` to `to`; it already resolves the shortest turn.

## Moves between states

Use three animation layers so collecting does not interrupt a step:

1. **Body:** Ready, walk, hop, turn, bump, splash, cheer, and try-again. Bump, splash, and cheer override movement.
2. **Face and hands:** normal/focused eyes, collect reach, happy/surprised/sad eyes, and hint wink. Terminal reactions override collect; collect overrides a hint wink.
3. **Secondary motion:** antenna follow-through and light pulses. These may soften the action, but must not hide the eyes or indicate a different heading.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Walk: move starts
    Walk --> Idle: move ends
    Idle --> Turn: turn starts
    Turn --> Idle: turn ends
    Idle --> Hop: arrow starts
    Hop --> Idle: landing finishes
    Walk --> Bump: collision endpoint
    Walk --> Splash: water endpoint
    Bump --> TryAgain: recoil finishes
    Splash --> TryAgain: reaction finishes
    Idle --> TryAgain: incomplete route or code error
    TryAgain --> Idle: encouragement finishes
    Idle --> Cheer: run wins after final action
    Cheer --> HappyHold: celebration finishes
    HappyHold --> Idle: retry resets the run
```

Consecutive actions can blend directly: walk to turn, turn to walk, and hop to hop. Avoid inserting a visible idle pause between every instruction. Keep the current line or arrow highlighted until its travel finishes. Overlay collections at their recorded points along that travel.

Use 80–120 ms body blends for ordinary transitions, 40–60 ms into a collision reaction, and 120–180 ms back to Ready after encouragement. A win starts after the last movement or turn has finished and any final pickup reach has settled. The success panel may appear immediately with a smaller celebratory Byte; it must not force the child to wait for the full cheer before continuing.

Reset, Stop, route exit, and level change interrupt every layer immediately. Cancel pending animations and effects, clear transient properties, and restore the app's intended pose. Stop follows the current app behavior of resetting to the start. Pausing because the tab becomes hidden is a separate operation: freeze presentation time and resume from the same point.

## Signals sent by the game

The names below are a proposed integration contract, not claims about signals already exported by a Rive file. The developer translates the existing runner events into these controls.

Use a Rive View Model named `ByteController`, bound to state machine `ByteState`. Expose booleans, numbers, and triggers through data binding. Rive recommends data binding for new work; older state-machine inputs and runtime event listeners are legacy APIs. See [Rive's migration guide](https://rive.app/docs/editor/data-binding/migration-guide) and [React data binding](https://rive.app/docs/runtimes/react/data-binding).

| Property | Type and default | Meaning |
| --- | --- | --- |
| `isMoving` | Boolean, false | Runs the walk layer while the app translates the actor |
| `isTurning` | Boolean, false | Runs turning posture while the app rotates the actor |
| `moveDirection` | Number, 1 | 1 forward, -1 backward; derived from displacement relative to heading |
| `actionProgress` | Number, 0 | Normalized 0–1 pose progress for the synchronized hop, or a timed reaction if built with pose blending |
| `walkPhase` | Number, 0 | Optional app-driven 0–1 cycle control if needed to synchronize feet at different speeds |
| `reducedMotion` | Boolean, false | Selects stable poses and disables ambient motion |
| `hop` | Trigger | Starts a hop posture; no root translation or root lift inside the rig |
| `collect` | Trigger | Starts the short reach and happy-eye overlay |
| `bump` | Trigger | Starts collision surprise and recoil |
| `splash` | Trigger | Starts the water reaction |
| `tryAgain` | Trigger | Starts encouragement; never resets game state |
| `cheer` | Trigger | Starts the win celebration |
| `hintWink` | Trigger | Starts the optional idle wink |
| `reset` | Trigger | Clears reactions and returns all layers to their defaults |

`actionProgress` and `walkPhase` are normalized controls designed for this asset, not built-in Rive API names. For the integration sample, the animator must demonstrate their chosen pose-blend or playback-control setup at normal and fast speed. The developer should not assume that changing a numeric property automatically changes timeline speed.

World position, heading, jump lift, active line, item IDs, score, and star count remain in the app. Avoid adding world coordinates to Byte's View Model when the outer stage wrapper already positions him.

### Mapping the current engine

| Current source event or action | Presentation response |
| --- | --- |
| `RunEvent.type='move'` | Set `isMoving`; translate from `from` to `to`; preserve heading; clear movement at completion |
| `RunEvent.type='turn'` | Set `isTurning`; interpolate supplied headings; clear turning at completion |
| `move.collects[]` | At each item's `at` fraction, mark that item collected once, fire `collect`, start the item effect, and update dock charge |
| Move ending `bump` | Stop at the supplied endpoint; fire `bump`, then encouragement; show the failed line |
| Move ending `splash` | Stop at the supplied endpoint; fire `splash`, then encouragement; show the failed line |
| Move ending `edge` | Stop at the supplied endpoint; use a small surprise and `tryAgain`; no invented fall off the map |
| `RunResult.status='error'` | Keep Byte at the start, show the parser's message and line, and play encouragement once |
| `RunResult.status='fail'` without a collision | Finish the recorded events, then encouragement; retain the actual last position |
| `RunResult.status='win'` | Finish the events; fire `cheer` once; show the runner's stars and existing success UI |
| Successful `TileEvent` | Start one `hop`; drive pose progress from the tile scheduler; use its `from`, `to`, and lift |
| Unsuccessful `TileEvent` | Use the tile engine's existing brief approach/recoil; fire `bump`; keep the source tile as the resting position |
| Hint opens | Fire `hintWink` if Byte is idle; retain the existing hint and star rules |
| Stop, retry, new level, or exit | Invalidate the previous playback, discard queued callbacks, clear all effects, and reset the visual instance |

The current typed stage uses `Pose`, `walking`, and `Effect`; the Little Coders stage uses `KidView` and `KidEngine.during`. Add a presentation adapter at those boundaries. Keep the pure runners and their win, collision, collection, and star calculations intact.

## Timing and interruption rules

The game owns a single presentation clock. It controls movement, heading, action progress, code highlighting, and when a pickup becomes visible. Rive animates the character inside that placement. Every scheduled callback belongs to a run identifier; ignore it if Stop or retry has invalidated that run.

The existing typed screen travels at 14 world steps per second and turns at 300 degrees per second, with a minimum segment duration of 150 ms. The model sheet proposes a slower turn of about 400 ms per 90 degrees. For this draft, use the model sheet turn target in the integration sample and make the final turn speed a shared presentation constant. This is a proposed timing change, not a runner rule change.

Fast playback currently uses 2.5 times normal speed. Shorten travel, hop poses, and timed reactions consistently using the same presentation clock. A hop must land when its tile movement completes. Do not restart the walk cycle on each frame or use repeated trigger firing to imitate speed control.

If collections occur closer together than the 320 ms reach, show each item's effect and counter update, but coalesce the body reach into one continuing reaction. A terminal bump or splash cancels the reach. A final win may finish the latest reach before cheer. Collection counts must never depend on whether a decorative reach was visible.

Use optional animation-completion feedback only to coordinate presentation. Never let it award stars, collect a bolt, unlock a level, or determine success. If a Rive instance is unavailable or a completion signal is missed, finish the presentation using the scheduled duration and show the runner's result.

## Bolt dock and reward motion

| Element | Waiting pose and motion | Game trigger and response |
| --- | --- | --- |
| Bolt | Model-sheet gold bolt; 1.4-second bob and 1.6-second soft glow | On pickup, a brief spin, shrink, and local sparkle over 250–350 ms. The app owns any flight toward the DOM counter |
| Charging dock | Uncharged lights with a soft glow | `charge` number 0–1 reflects collected divided by required bolts. When ready, show a steady teal glow. Dock-ready does not mean win until Byte reaches it |
| Dock arrival | Ready dock | `complete` trigger gives one 500 ms light sweep when the runner wins; Byte cheer follows the same win |
| Stars | Gold earned stars; dashed lavender missing stars | Keep the existing `RewardStars` component for the first integration. Show the actual 1–5 value from the runner, even though the mockups contain older three-star examples |
| Confetti | Hidden | One short burst on a new win; stop by 1 second. Use one app-owned burst to avoid duplicate canvas and DOM confetti |
| Map pin | Stable 40 px Byte | A small idle pulse on the current playable stop only; add after the stage integration is accepted |

Expose `BoltController` with `collect` trigger and `reducedMotion` boolean. Expose `DockController` with `charge` number, `complete` trigger, `reset` trigger, and `reducedMotion` boolean. The app supplies exact counts as accessible HTML; the animation shows progress without owning the score.

Keep crates, cones, bridge planks, and buildings static for the first delivery. Water may use a subtle loop later. Background activity should not compete with the character or conceal the route.

## Rive file and rig structure

Proposed deliverable: `robot-city.riv`, with editable source access or a source copy as well as its runtime export. Keep a versioned asset manifest listing artboards, state machines, View Models, properties, clip durations, and export settings.

| Artboard | Purpose | Delivery batch |
| --- | --- | --- |
| `ByteTopDown` | Freely rotating typed-code actor | First |
| `Bolt` | Collectible idle and pickup effects | First |
| `ChargingDock` | Charge progress and completion | First |
| `ByteSide` | Right-facing side actor; horizontal mirror for left movement | Second |
| `ByteFront` | Guide, hint, and result character | Second |

Build Byte with separate head, visor mask, left and right eyes, antenna stem and tip, torso and chest light, upper and lower arms, hands, legs, feet, and shade shapes. Put pivots at the actual joints. Add hidden overlap under joints so bends do not expose gaps. Keep a dedicated local animation group beneath the app-controlled placement group.

For front/side artboards, anchor at the midpoint between the planted feet. For top-down, anchor at the ground center. Leave enough artboard padding for raised hands, antenna movement, and local recoil. Keep shadow placement independent of head and body squash. Small-size art may simplify highlights while retaining the silhouette and visible eyes.

Test at the model sheet's 40 px map size, 64 px side actor, and 140 px blocks actor. Also check the current typed stage's actual rendered actor size; do not enlarge its collision footprint to accommodate the rig. If a global rotation turns a canvas, give it square padding to avoid clipping at diagonal headings.

A `.riv` export needs a web runtime and an adapter; it is not an automatic replacement for the SVG component. For this React app, evaluate the current `@rive-app/react-webgl2` runtime with data binding in a small sample before choosing the integration package and version. Keep the existing stage/background rendering, overlay the character canvas with matching coordinates, and verify device-pixel-ratio scaling and resizing. Rive's [data binding overview](https://rive.app/docs/editor/data-binding/overview) explains the View Model boundary.

## Reduced motion sound and loading

When reduced motion is enabled, keep the existing immediate-result behavior. Show static start/result poses, collected objects, exact counters, and the relevant failure message. Disable bobbing, screen shake, confetti, repeated blinks, and celebratory jumps. Do not make success wait for animation completion.

Use existing app sound controls and sounds for the first delivery. Keep audio outside the Rive file so mute, speech, and retry behavior remain consistent. Fire one pickup sound per pickup, and one success or retry sound per result; the character should not independently duplicate them.

Show the existing SVG/static character while the asset loads or if it fails. When Rive becomes ready, apply the current pose and status rather than replaying stale actions. An unavailable animation must leave Play, Stop, retry, hints, and progression usable. Pause idle instances when their scene is offscreen and dispose instances and observers on unmount.

## Production order and handoff

1. **Character preparation:** settle the flat-versus-painted art choice; prepare layered top-down artwork and the six expressions; verify pivots, silhouette, and padding. Use this draft's flat model-sheet direction for the first sample.
2. **Small integration sample:** build top-down idle, walk, collect, bump, and cheer. Deliver the editable Rive source, runtime export, and a control panel that can fire each signal independently. This is the appropriate first practice task or freelancer milestone.
3. **Playable Robot City sample:** add turn posture, splash, encouragement, bolt, and dock. Connect one real move/turn/collect/win sequence and one failure sequence, including Stop and retry.
4. **First production delivery:** verify the same assets across the existing Code Creators Robot City levels, normal/fast speed, tablet sizing, reduced motion, and asset loading failure. Record the accepted naming contract and timings.
5. **Second delivery:** add side-view hop and front-view guide/result reactions, then connect the existing Little Coders stage. Share expressions and character identity across views.
6. **Later worlds:** give Gigi walk/jump/climb/pick/drop/plank, Milo check/add/serve, Fix place/paint/pack, Nova dig/say, and Pip arcade reactions based on each engine's actual events. Estimate each mascot separately.

The older blocks mockup shows Byte repairing red, blue, and yellow customer robots with a wrench, battery, and oil. The current Decision Jungle code instead uses Milo's smoothie stand. Customer repair rigs are an optional future scene, separate from the initial commission. If commissioned, specify arrive, waiting-with-symptom, correct-repair, recovered, and leave; retain each color's distinct symptom from the attached props sheet.

The attached Word plan's earlier instruction to retain SVG/CSS describes its previous phase. This request commissions the Rive animation plan. Its older first-world scope is useful for sequencing the animation work, but does not require removing the additional worlds already present in the repository.

## Acceptance scenes

Deliver short recordings plus the interactive integration sample. Check behavior in the web app as well as in the Rive editor.

| Scene | What must be visible |
| --- | --- |
| Idle for 10 seconds | Seamless loop, readable eyes, restrained pulse, no position drift |
| Walk, turn, walk backward | Feet move coherently; antenna/visor show heading; negative step keeps heading; endpoint matches the runner |
| Several pickups in one move | Every item disappears once; counters are exact; dock fills correctly; reach does not pause movement |
| Bump, splash, edge, incomplete route, syntax error | Distinct relevant feedback; failed line remains identifiable; Byte ends at the correct position; retry is encouraging |
| Final pickup and dock arrival | One win, one cheer, one confetti burst, actual 1–5 star result, usable Continue button |
| Stop during move, hop, pickup, and cheer | Immediate reset; no delayed particles, old sound, or stale callback changes the new run |
| Replay and level change | Rig returns to normal; no retained sad eyes, charge, or collected-item effects |
| Normal and 2.5 times speed | Travel and poses agree; hops land on time; highlights follow the action |
| Reduced motion, muted sound, hidden tab | Correct static results, no unwanted sound, no clock jump on resume |
| Resize, tablet, and high pixel density | Actor, shadow, route, and hit locations stay aligned; raised hands and antenna are not clipped |
| Slow or failed Rive load | Static fallback remains usable and the runner's result is preserved |

Completion means the selected art is consistent, these scenes work, and another developer can load the exported file and drive every documented property without opening the Rive editor to discover names.

## Source references

- User-supplied `KodeArcade v2 — Adventure model mockups.html`: Byte turnaround, palette, expressions, eight core states, sizes, Robot City props, and customer repair robots.
- User-supplied `KodeArcade v2 — Adventure mockups.html`: journey map, typed stage, result panel, arrow stage, and blocks repair scene.
- User-supplied `KodeArcade v2 Adventure Mode — Plan.docx`, dated 1 December 2026: age bands, learning loop, initial world priority, and five-star progression rules.
- Repository files listed above, plus `src/adventure/types.ts`, `runner.ts`, `LevelScreen.tsx`, `KidLevelScreen.tsx`, and `kidEngines.tsx`: current events, presentation timing, reset behavior, and stage integration boundaries.
- Rive official documentation linked in the integration sections, checked 2 December 2026. Motion amplitudes, added clips, names, file structure, and delivery batches are proposals in this draft.
