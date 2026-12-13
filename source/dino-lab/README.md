# Dino Fight Lab (source)

A one-fight look test for the Desert King arc in Dino Valley. The built page is at `Lemon/lab/index.html`.

To build it: put this folder next to a `node_modules` that has three@0.169.0 and esbuild, then run `node build.mjs ../../Lemon/lab/index.html`.
`build.mjs` writes `src/glbs.js` from `raptor.glb`, `trex.glb` (Quaternius dinos), `ranger.glb` and `colormap.png` (the Kenney rider character used in Dino Valley).

Test URLs: `?near=1` starts close to the raider's camp; `?auto=1` rides there by itself.
