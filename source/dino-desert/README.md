# The Desert King and Glow Lagoon (source)

**Live:** Dino Valley (`Lemon/index.html`) links to both pages (Trail Gate and Glow Lagoon buttons, plus a finals card each time the valley opens; see `valley-hook.html`). The desert has five regions on one page (`?r=badlands|quarry|dunes|forest|palace`); `_region.cjs <region>` plays one region by itself.

Dino Valley's finals arc, as two pages that share one save:
- `Lemon/desert/index.html`: **The Desert King**. Ride out, fight the King's army (one hit = one question), free the caged dino families.
- `Lemon/isles/index.html`: **Glow Lagoon**. The freed families live on four subject islands, and every home is one lesson.

The plan is in the Claude project doc "Dino Valley finals arc: The Desert King" (section 12 covers the islands). The finals content is in "Lemon's finals content".

## How the two pages fit together
- **Desert → islands:** each cage holds one of Lemon's own valley dino families. Breaking it sends them to their home on an island.
- **Islands → desert:** every finished home (★★★) lights a lantern, and each lantern is a spare leaf in desert fights (up to 3 per stop).
- **Moving between them:** the desert's "Glow Lagoon" button and the islands' "To the Desert" signpost.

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
