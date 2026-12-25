# The Desert King and the lesson islands (source)

**Live:** everything starts in Dino Valley (`Lemon/index.html`).
- **The lesson islands are part of the valley world.** Four new islands sit next to the main land, like Ranch Meadow, Home Hill and Sunny Beach, with bridges, a sandy shore and the valley's own look. They're added to the valley's island list (Science Island takes Glow Lagoon's old spot) and filled by an add-on script (`src/valley-isles.js`) that's injected into the valley page.
- **The Desert Gate** stands on the main island by the Sunny Beach bridge. Walking up to it gives "Ride to the desert", which opens `Lemon/desert/index.html`. The desert is still its own scene, like the Wild Trails, because the valley's original source is lost and its world can't be rebuilt around a whole desert.
- A finals card shows once per visit ("Ride to the desert / Go to the lesson islands / Stay here"; see `valley-hook.html`).
- `Lemon/isles/index.html` (the old stand-alone Glow Lagoon page) now just redirects into the valley (`?go=story`).

## Building
- Desert: `node build.mjs` → `dist/index.html` → copy to `Lemon/desert/index.html`.
- Valley add-on: `ENTRY=valley-isles node build.mjs dist/valley-isles.js`, then `python3 inject.py ../../Lemon/index.html dist/valley-isles.js valley-hook.html` (it takes out the previous add-on block and swaps Glow Lagoon for the four islands in the valley's island list; safe to run again).
- `src/glbs.js` is made by the build from `models/`; it's not committed.
- Tests: `_vtest.cjs` (first-time tour, an arrival, a full home round in the valley), `_vgo.cjs` (`?go=` and the desert page), `_region.cjs <region>` (one desert region).

## How the valley add-on talks to the valley
It waits for `window.__dvApp` and uses the valley's own systems: `valley.islands.ensure/step(id, id+'-bridge')` to raise and bridge the islands, `islands.place()/goTo()`, `walker.ground()`, `valley.flyTo/lockControls/goHome` for camera moves, and `story.talk('tops'|'grandpa', text)` so all story lines use the valley's dialogue box and voices. Its own UI (questions, chip, action button) lives in a shadow root (`src/root.js`) so styles never clash.

## How the desert and the islands fit together
- **Desert → islands:** each cage holds one of Lemon's own valley dino families. Breaking it sends them home; the first time Lemon walks onto that island, they walk over the bridge to their home.
- **Islands → desert:** every finished home (★★★) lights a lantern, and each lantern is a spare leaf in desert fights (up to 3 per stop).
- **Moving between them:** the Desert Gate in the valley; the desert's "Valley" and "Lesson Islands" buttons.

## The islands
| Island | Subject | Homes | Families come from |
|---|---|---|---|
| Story Island | Reading, Lessons 9–14 | `L9`–`L14` | Red Badlands (built) |
| Science Island | Ch. 3 Food and Nutrients, Ch. 6 Animals | `sci1`–`sci6` | Iron Quarry |
| Word Island | all S1E2 review vocab (6 word nests) and grammar (3 homes) | `W1`–`W6`, `G1`–`G3` | Dune Sea |
| Number Island | maths: multiplying and dividing 2-digit numbers (questions made fresh every time) | `N1`–`N6` | Forest Kingdom |

**How a home grows:**
- Each home has three rounds of 8 questions. Six right answers win the star.
  - **★ Clear the mess:** easy versions.
  - **★★ Build the den:** harder versions.
  - **★★★ Make it theirs:** no answer choices.
- Every right answer adds one piece of the home.
- At ★★★ the home gets its lesson decorations, and the family acts the lesson out.

## Questions
- The bank is `src/bank.js`. Every item is one fact asked several ways, with its versions in `vs`.
- The question box picks a version by level:
  - easy: choose, true/false, match
  - hard: mostly typing and spelling
  - no choices: type, spell, number, order
- Each vocabulary word has a "what does it mean" item and at least 3 sentences of its own to complete.
- Each desert stop asks its reading lessons:
  - Scar's Camp: Lessons 9–10
  - Raptor Canyon: Lessons 11–12
  - the Watchtower: Lessons 13–14
  - the Fort: all six

## Files
- **Desert:**
  - `src/main.js`: the flow and stops
  - `src/fight.js`: fights, eating, growing, cages
  - `src/world.js`: the Badlands
  - `src/map.js`: the parchment map
- **Islands:**
  - `src/isles.js`: the flow, riding, home rounds, the map
  - `src/isles-world.js`: the lagoon and islands
  - `src/homes.js`: homes, decorations, act-outs
- **Shared:**
  - `src/families.js`: who lives where, and the cage for each family
  - `src/bank.js` and `src/questions.js`
  - `src/save.js`: device save and cloud save `DESERT-<NAME>`
  - `src/dino.js`, `src/fx.js`, `src/rider.js`, `src/sound.js`

## Build
Put this folder next to a `node_modules` that has three@0.169.0 and esbuild, then run:
- `node build.mjs ../../Lemon/desert/index.html` (the desert)
- `ENTRY=isles node build.mjs ../../Lemon/isles/index.html` (the islands)

## Tests
These use headless Chrome:
- `_auto.cjs` plays all of Part 1.
- `_isles.cjs` fixes homes, using `FIX=L9:3`.
- `_homes.cjs` photographs homes at a given star level, using `STAGE=3`.
