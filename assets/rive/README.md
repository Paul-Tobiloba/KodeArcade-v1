# Adventure Rive assets

The complete cast is in `byte`, `dash`, `gigi`, `milo`, `fix`, `nova`, `pip`, `customers` and `props`. Each folder is an independent official Rive CLI project. Native geometry and controllers are editable RML; pose performances are editable Luau scripts. The named state machine provides View Model context. The new actions are script-driven, rather than one keyframed timeline per trigger.

Read `docs/ADVENTURE_ASSET_DELIVERY.md` from the repository root for artboard names, game event mappings, priorities, timing and release limits. Each character folder includes a JSON and Markdown manifest plus static expression SVGs in `fallback/`. `_shared` holds the original artwork and common script source.

The earlier `robot-city` timeline prototype remains separate. Its adapter contract differs from the extended `byte` project.

Signed exports are in `output/adventure-cast/runtime`. The current Rive plan adds a splash screen. Production app integration is pending.

From the repository root:

```text
rive assets/rive/dash --verify
rive assets/rive/dash --publish --rev=output/dash.rev
```

Use a local export path. Signing scripts requires the user's authorized Rive login; public web publishing is not required. Keep semantic node names and controller fields stable. After editing the common performance, synchronize its project copies before exporting.
