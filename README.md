# Krillion: skit build

A frontend-only, single-run copy of the Krillion daily dive, for filming.
There's no backend and nothing is saved. Refreshing the page starts over.

## Run

```bash
cd public && python3 -m http.server 4173
# open http://localhost:4173
```

It has to be served from `public/` as the web root, because asset paths start with `/`.

## Set the questions and answers

Edit `public/config.js`. It has 7 prompts. Each answer maps to a tier:

| tier        | pts | depth   |
|-------------|-----|---------|
| `plankton`  | 10  | 100m    |
| `tooclever` | 15  | 150m    |
| `schooler`  | 30  | 300m    |
| `rare`      | 60  | 600m    |
| `deepcut`   | 85  | 850m    |
| `krillion`  | 100 | 1,000m (gold) |

```js
answers: {
  "injera": "rare",
  "lavash": { tier: "deepcut", display: "Lavash", quip: "custom subtitle line" },
}
```

Matching ignores case, punctuation, a leading "the/a/an", and a trailing "s".
`unknownAnswer` sets what happens to unlisted answers: `"reject"` (the default,
same as the real game), `"miss"`, or a tier name.

## Hidden hotkeys for filming

Nothing shows on screen when you use these:

- **Ctrl+1 … Ctrl+6**: force the tier of the next answer you submit
  (1 plankton, 2 too clever, 3 schooler, 4 rare, 5 deep cut, 6 krillion)
- **Ctrl+0**: force the next answer to miss · **Ctrl+Backspace**: clear the forced tier
- **Ctrl+P**: pause or resume the clock
- **Enter**: after a plunge, descend to the next prompt (same as the real game)

## What's in here

- `public/vendor/descent-engine.js` is the production descent-engine module, unmodified.
  It draws the canvas sea, the HUD, the tier lines, the plunge and landing
  animations, and the WebAudio sound effects.
- `public/js/engine-shim.js` is a tiny stand-in for the Turbopack runtime so that module can run.
- `public/js/game.js` runs the game: intro → preview → answering → plunge → results.
- `public/css/*` holds the production stylesheets. Only the font URLs were changed, to point at local files.
# hackduke-krillion
