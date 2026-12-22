# The Desert King (source)

Dino Valley's finals arc. The built page is `Lemon/desert/index.html`. The plan is in the Claude project doc "Dino Valley finals arc: The Desert King".

**Part 1, the Red Badlands (complete):**
- Title screen, then the prologue at the smashed Trail Gate, then the parchment map.
- Riding with Tops in the saddlebag.
- Scar's Camp (a duel) and Raptor Canyon (a pack).
- The Watchtower: knock the horn-caller down first, or more raptors come, then Grit.
- Fort Rattlejaw: three phases (duel, pack, angry duel). Then free Brick, who joins and can be ridden.
- After each win: eat, grow, break the cage locks, and the babies run home.
- On a loss, Dash is taken; you sneak in at night and untie him.

**Build:** put this folder next to a `node_modules` that has three@0.169.0 and esbuild, then run `node build.mjs ../../Lemon/desert/index.html`.

**Files**
- `src/main.js`: flow, riding, stops, scenes
- `src/fight.js`: duel, pack, moves, losing, eating, growing, cages
- `src/world.js`: the region
- `src/questions.js`: the question box (7 kinds plus hard versions) and the SAMPLE bank. Swap in the finals units here.
- `src/save.js`: device save plus a cloud save under `DESERT-<NAME>`
- `src/map.js`: the hand-drawn map
- `src/dino.js`, `src/fx.js`, `src/rider.js`, `src/sound.js`: the dino kit from the fight lab, at the toned-down gore level

**Test:** `_auto.cjs` plays the whole part by itself with headless Chrome (`?auto=1`).
