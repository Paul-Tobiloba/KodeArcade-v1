# Use the Adventure Rive assets in a project

The web exports are ready in `public/rive/adventure/`. Load a `.riv` file with the Rive runtime, select an artboard and its state machine, then send animation commands through the bound View Model. Keep the `.rev` files in `assets/rive/exports/` for editing in Rive.

For another project, `assets/rive/exports/adventure-project-assets.zip` contains the public asset folders, editable files, this guide and the React example. Copy its public folders into that project's public/static directory.

## What goes where

| Location in KodeArcade | Purpose | Example served URL |
| --- | --- | --- |
| `public/rive/adventure/*.riv` | Signed runtime animations for your web app | `/rive/adventure/byte.riv` |
| `assets/rive/exports/*.rev` | Editable files to reopen in the Rive editor | Keep these out of the public folder |
| `assets/rive/<character>/` | Native geometry and performance source | Development files |
| `public/rive/adventure/fallback/` | Static expressions for loading errors or a static-only experience | `/rive/adventure/fallback/byte/ByteFront-normal.svg` |
| `public/images/adventure-props/` | SVG props and optional inline-SVG motion helper | `/images/adventure-props/Carrot.svg` |
| `public/rive/adventure/*.manifest.json` | Exact character names, controls and action durations | `/rive/adventure/byte.manifest.json` |

Vite serves files inside `public` from the URL root, so the URL does not include the word `public`. For a deployment under a subdirectory, prepend the app's base URL, such as `import.meta.env.BASE_URL`, instead of assuming `/` is the deployment root. Copy the same runtime and fallback folders into another project's static/public directory to reuse them. A Rive file needs its renderer runtime; it is not an image you can display with `<img>`.

## Start with React

KodeArcade uses React. From the folder containing the target project's `package.json`, install the verified package version:

```sh
npm install @rive-app/react-webgl2@4.33.0
```

The dependency is not installed into KodeArcade by this export task. Install it when you wire the assets into the app. The example passed strict TypeScript checking against React 19.2 and Rive React 4.33.0 in an isolated folder; it has not been mounted or browser-tested in the production app. Copy `examples/rive/ByteCharacter.tsx` into your React source and render it:

```tsx
import ByteCharacter from './ByteCharacter';

export default function MyGame() {
  return <ByteCharacter moving={false} speed={1} reducedMotion={false} />;
}
```

The example loads Byte's front view and provides Cheer and Reset buttons. It accepts movement, speed and reduced-motion settings. Give the animation a container with a real width and height; the example uses 200 by 240 pixels. Pass the app's reduced-motion preference, including the operating system setting, into `reducedMotion`. The Rive React hook manages the runtime lifecycle when the component mounts and unmounts. The example is provided for integration; it is not mounted on a KodeArcade route.

The essential setup inside the component is:

```tsx
const { rive, RiveComponent } = useRive({
  src: '/rive/adventure/byte.riv',
  artboard: 'ByteFront',
  stateMachine: 'ByteState',
  autoplay: true,
  autoBind: true,
});
```

`autoBind` creates and binds the artboard's default View Model instance. Only send commands after `rive.viewModelInstance` is available. Each mounted runtime should have its own instance. The setup and property access follow Rive's [React guide](https://rive.app/docs/runtimes/react/react) and [data binding documentation](https://rive.app/docs/runtimes/react/data-binding).

## Tell the character what happened

An action is a one-off trigger. A property describes an ongoing state. The property and trigger names are case sensitive.

```ts
const character = rive?.viewModelInstance;

// Start or stop the local walk pose.
const moving = character?.boolean('isMoving');
if (moving) moving.value = true;

// Fire a one-off action after stopping movement.
if (moving) moving.value = false;
character?.trigger('cheer')?.trigger();

// Select a static expression or playback speed.
const expression = character?.number('expression');
if (expression) expression.value = 1; // happy
const rate = character?.number('playbackRate');
if (rate) rate.value = 2.5; // fast

// Start a new attempt. Also cancel old app timers and callbacks.
character?.trigger('reset')?.trigger();
```

These files use View Model properties, not legacy `stateMachineInputs()`. `walk` is represented by `isMoving=true`; there is no public `walk` trigger. The trigger API is `trigger('cheer').trigger()`. Boolean and number properties use `.value`. This distinction follows Rive's [web data binding API](https://rive.app/docs/runtimes/web/data-binding).

| When the game does this | Send to the animation |
| --- | --- |
| Starts travelling | `isMoving=true`; app animates world coordinates |
| Stops travelling | `isMoving=false` |
| Hops | Fire `hop`; app supplies the travel and jump arc |
| Collects an item | Fire `collect`; app removes the item and updates the count |
| Hits an obstacle | Fire `bump` |
| Completes a level | Stop movement, then fire `cheer` once |
| Shows a hint while idle | Fire `hintWink` |
| Restarts | Cancel old app callbacks, fire `reset`, restore app position and counts |

For reduced motion, set the `reducedMotion` boolean, choose a static expression and show the game's normal accessible result text. Pause the runtime's rendering when hidden/offscreen; `isPaused` freezes the script pose but does not itself stop render scheduling. The app still owns collisions, position, heading, scores, sounds and exact values.

## Choose another character

| Runtime file | Available artboards | State machine |
| --- | --- | --- |
| `byte.riv` | ByteFront, ByteSide, ByteTopDown | ByteState |
| `dash.riv` | DashFront, DashTopDown | DashState |
| `gigi.riv` | GigiFront, GigiSide | GigiState |
| `milo.riv` | MiloFront | MiloState |
| `fix.riv` | FixFront, FixSide | FixState |
| `nova.riv` | NovaFront, NovaSide | NovaState |
| `pip.riv` | PipFront | PipState |
| `customers.riv` | CustomerMonkey, CustomerRabbit, CustomerBear, CustomerOwl, CustomerDeer, CustomerElephant | CustomerState |
| `props.riv` | Bolt; ChargingDock | BoltState; DockState respectively |

Change `src`, `artboard` and `stateMachine` together. For example, Gigi climbing uses `/rive/adventure/gigi.riv`, `GigiSide`, `GigiState`, then the `climb` trigger. Milo uses `greet`, `check`, `add` and `serve`; Fix uses `call`, `place`, `paint` and `pack`; Nova uses `dig`, `say` and `nextRound`; Pip uses `flap`, `caught` and `missed`. Read the corresponding manifest for the full supported action list.

For ChargingDock, set `number('charge').value` between 0 and 1 and fire `complete` when charging finishes. The exact count belongs in app text. For a simple prop use `<img src="/images/adventure-props/Carrot.svg" alt="Carrot" />`. The optional `props-motion.mjs` helper needs a mounted inline SVG if you want to animate its internal parts.

## Use another framework

For plain JavaScript, install `@rive-app/webgl2@2.40.1`, construct `new Rive(...)` with a canvas, the same file/artboard/stateMachine names and `autoBind: true`, then use the same property API after loading. Resize the drawing surface to the canvas and call `cleanup()` when removing the animation. See the official [JavaScript guide](https://rive.app/docs/runtimes/web/web-js).

For Flutter, native mobile or a game engine, copy the `.riv` into that platform's asset directory and use its official Rive runtime. Property names and game ownership stay the same, while the code for binding and triggering varies by platform. Start from Rive's [runtime guides](https://rive.app/docs/runtimes/getting-started).

## Refresh exports after editor changes

From the KodeArcade repository root, using Python with the same dependencies as the existing export helpers:

```sh
python scripts/export-rive-for-project.py --from-web
```

This imports fresh editor snapshots through the official CLI into an isolated `.build` directory, signs the scripts, checks the artboard names and native inspection, and copies the runtime/editor files into the folders above. It preserves the authored local RML projects. It needs the existing `rive login` session. The runtime and editor manifests record hashes, sizes and export time.

To edit the native project instead, use `rive assets/rive/byte` for local preview, or open `assets/rive/exports/byte.rev` in Rive. Local source changes are separate from an export of current web editor contents. Decide which copy is authoritative before pushing edits back.

The current Rive plan adds a splash screen. The files use signed Luau pose scripts, so retain a runtime with scripting support. These exports include the KodeArcade cast and props; the saved marketplace assets have not been incorporated into the game or assigned the cast's trigger API. Check each marketplace file's own artboards, controls and attribution terms when selecting it for use.

For exact runner event mappings and action priorities, see [Adventure asset delivery](ADVENTURE_ASSET_DELIVERY.md).
