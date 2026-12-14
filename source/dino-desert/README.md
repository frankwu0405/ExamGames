# Dino Valley: The Desert King (source)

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
