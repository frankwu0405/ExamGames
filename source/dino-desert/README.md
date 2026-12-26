# Dino Valley: The Desert King (source)

**Live since 25 Dec 2026.** This is the version Frank tested on the desert-test branch (the opening in the valley, the sand under the islands, Dash, the saddle, stepping off the edge, the first battle, the King's map). Build the live game with `node make-live.mjs valley-original.html dist/live`, then copy `dist/live/index.html` to `Lemon/index.html` and `dist/live/desert/index.html` to `Lemon/desert/index.html`. `valley-original.html` is Lemon's valley exactly as built before the Desert King (its source is lost); never build from `Lemon/index.html`, which already has the add-on. `make-test-copy.mjs` still makes a hidden test copy with its own save.

26 Dec: `valley-original.html` now ends with one small script ("Look button + smarter signs") that puts back the 👁 Look button (hides every sign) and hides finished places' signs when far away. It was added to `Lemon/index.html` by hand in the same place, so the next live build gives the same page.

`source/dino-desert-dec25/` is a separate desert built on 22–25 Dec from the old stop-by-stop plan by mistake. It is kept only to borrow from: the finals question bank, the four swappable fighters, and the region bosses.

The finals arc for Dino Valley, built on the approved fight lab (`source/dino-lab`). Plan of record: "Dino Valley finals arc: The Desert King" (13 Dec).
Built page: `Lemon/desert/index.html`.

Build: put a `node_modules` with `three@0.169.0` and `esbuild` next to this folder (or link one in), then run
`node build.mjs ../../Lemon/desert/index.html`.

## Layout
- `src/engine/` shared kit, taken from the lab: `core.js` (renderer, sky, camera shots, slow motion, tweens, speech line, cards), `dino.js` (dinos with eyes, moods, gear, wounds, limb tearing), `fx.js` (blood, chunks, slicing, eating), `rider.js`, `sound.js`.
- `src/fight.js` stop 1 of the Red Badlands (Scar's camp): the lab fight, now one scene among many.
- `src/raid.js` Chapter 0, the Raid opening in Dino Valley.
- `src/map.js` the parchment world map: 4 regions, oases, stops, forts, unlocks, grown-ups switch.
- `src/qbox.js` the question box: 7 kinds (choice, tf, num, type, tiles, order, match), each with a hard version.
- `src/bank.js` PLACEHOLDER questions until the finals units arrive (same shape as the Underworld bank).
- `src/save.js` the `desert` section inside the valley save (`dinoValley.v1`) and its cloud copy.
- `src/tops.js` Tops, the baby Triceratops guide.
- `models/` Quaternius CC0 dinos (`tri.glb` is the Triceratops from the valley build), Kenney ranger.

## Test links
`?raid` replays the opening, `?map` goes to the map, `?stop=b1` starts a stop, `?auto` plays by itself (`?auto=wrong`, `?auto=mix`), `?fresh` ignores the save.
