# Dino Valley finals arc: The Desert King: full plan

Status: plan, 13 Dec 2026, revised 14 Dec 2026 with Frank's two changes and his answers on the crossing, strays and layout:
1. **The opening happens on the real Dino Valley island**, and the story gives a reason to cross from the island to the desert (section 6, scene 0).
2. **The stop-by-stop map is replaced by a faked open world**: the King's kingdom is a half-circle of walled layers. In each layer you ride freely, stray enemies wander, and a heavily guarded boss holds a fort on the far side. Beating the boss breaks open the gate to the next layer (sections 2 and 5).

All Desert King work lives on the **desert-test** branch, not in the live game, until Frank says it's ready.

Phase A (engine modules, question box, save) stays as built. Phase A's flat map and its separate Raid scene get replaced by this version.
Frank approved the fight lab (`Lemon/lab/`) as the base: riding with a saddle and rider, the encounter and roar, circling stand-offs over the shoulder, combos with blocks and dodges, wounds and torn-off limbs (no teeth or eyes), slicing, eating, growing, and the "taken" scene on a loss.

A top-down sketch of the layout is in `source/dino-desert/docs/kingdom-sketch.svg`.

---

## 0. The opening, rebuilt (Frank, 15 Dec)
Frank asked for the bridge from the island to the desert before anything else. It replaces scenes 0a, 0b and 1 above. Storyboard: docs/opening-storyboard.svg.
1. **The morning** (valley): Lemon finds the valley empty. Smashed fences, giant three-toed tracks, crown banners. No dinos anywhere.
2. **The rumble**: the ground shakes, the sea drains away and sand pours in under the islands, live.
3. **A roar from far off**: dust on the southern horizon, a roar. The King speaks from afar (speech box with no portrait) and teases the ranger. He is never shown. His towers are not shown in the valley any more either.
4. **Dash**: a small raptor peeks out from behind a rock near the edge. The only dino left. He joins Lemon.
5. **Off the edge**: Lemon walks to the edge with Dash and steps down onto the sand. The desert page starts.
6. **The first battle**: on the sand flats a raider (Scar) attacks. The King does not appear on the wall after it any more.
7. **The map**: the beaten raider drops the King's map; it unrolls. The map screen is only available after this.
8. **The sky view**: the camera rises over the whole kingdom (all 4 walled layers and the palace), then dives to the Red Badlands' wall, then the half-circle map opens.
Assumption: Tops was taken with the others (Dash is the only one left), so he can't guide in the opening; he is freed in the Red Badlands. Until Frank says otherwise.

### Build phases for the opening
| Phase | Covers | What Frank sees after it |
|---|---|---|
| O1 | Scenes 1-3 in the valley test copy: empty valley, rumble, sand rising, roar, the King's voice | Pictures of the story and speech boxes; the 3D on his tablet |
| O2 | Scenes 4-5: Dash behind the rock, walking off the edge onto the sand | Dash's entrance and the walk, on his tablet; the ride-off button picture |
| O3 | Scene 6: the first battle on the sand flats, no King reveal, the raider drops the map | The fight with questions (pictures), the map drop |
| O4 | Scenes 7-8: the map unrolling, the sky view of the kingdom, into the half-circle map | The map unrolling (pictures); the sky view on his tablet |

Progress (15 Dec): O1 built and tried by Frank. His fixes, done with O2: Tops (the valley's home triceratops) is now hidden from the start of the opening until he is freed in the desert; the King speaks in his own dark box with a crowned silhouette, and his text shows at once. O2 built: Dash (a valley raptor painted green, a bit smaller) peeks out from behind a rock near the edge, talks, then follows the ranger; walking onto the edge spot (or the "Step onto the sand" button) goes to the desert page. Still to do in O3: the desert's Dash must not carry Tops in his saddlebag until Tops is freed.
Added on 15 Dec at Frank's ask, between Dash and the first battle: (a) the saddle: Dash says the desert is too big to cross on foot and remembers the old saddle in the ranger's shed; you walk to the knocked-about shed (crooked red roof), dig it out of the hay and buckle it on Dash (red blanket, seat, an empty saddlebag "to fill with friends"). (b) The step onto the sand: at the edge, wind and a far rumble, Dash trembles and admits he is scared, the ranger is too, they count to three and step down together; then the desert page opens.


## 1. The story in one breath
Lemon comes home from an early-morning ride on Dash and finds Dino Valley empty: smashed fences, giant three-toed tracks, a red banner with a gold crown. **The Desert King** wants every dino working for him: hauling stone, digging iron, building his palace. He can't stand dinos who just play. In the night his sandstorm rolled in from the south and buried the water around the islands: the bottom of every island now sits in sand, and his raiders walked straight over it and took the whole valley. Dash is the only dino left, because he was out with Lemon. Lemon rides Dash off the island's edge onto the sand and fights his way in, wall by wall, to the King's palace.
Along the way he beats the King's army, eats them to grow, breaks open cages, and wins back three more fighters. Each one is needed for a new kind of enemy. At the palace, all four take on the King.

### Characters
| Who | Role |
|---|---|
| **The ranger** (Lemon's avatar) | Rides in the saddle. Never fights, but gets thrown, loses his hat and sits in the sand when things go wrong |
| **Dash** | The last dino. A young raptor, fast and brave |
| **Tops** (baby Triceratops) | Hid in the barn during the raid. Rides along in a saddlebag as the guide, too small to fight. All the "Tops:" lines |
| **Grandpa Bronto** | Taken. Seen hauling the King's statue in the forest (emotional scene). Freed at the very end |
| **The Desert King** | Giant sail-backed rex with a crown, scars and gold armour. Talks big, believes "dinos are for WORK" |
| **Four champions** | One per layer, each the King's general (section 4) |

---

## 2. The kingdom: a half-circle of walled layers
The King's land is a **half-circle** whose **flat edge faces the Dino Valley islands**. What used to be sea between them is now the King's sand, so the desert runs right up under the islands. The **Palace** stands at the centre of the half-circle, in the middle of that flat edge. Four layers curve around it like an onion cut in half, each with its own landscape and closed off by a **wall with one great gate**. You come in at the outermost layer and work inwards. The sketch is in `docs/kingdom-sketch.svg`.

```
          (  (  (  (  1. RED BADLANDS (outer)  )  )  )  )
             (  (  (  2. IRON QUARRY        )  )  )
                (  (  3. DUNE SEA & SPIRES  )  )
                   (  4. FOREST KINGDOM     )
  ===== flat edge =====[ THE PALACE ]===== flat edge =====
  ....... sand flats (the old sea, filled with the King's sand) .......
   ↑ walk off the island's edge
  ( Dino Valley islands )
```

### Getting there and back: the sand under the islands
- No bridge and no new island: the desert **has pushed into the valley**. Sand fills in under and around the bottom of the islands, where the water used to be, with drifts piled against the cliffs and a few half-buried fence posts and crown banners.
- In the valley game, the islands' bottoms get a sand underlay that spreads out into dunes toward the south. Riding off an island's edge onto the sand opens the desert page; you land on the sand flats in front of the outer wall's western tip.
- Going home is just as easy: ride back up onto the island's edge, or use **Ride home** at any oasis. The desert feels like it's in the valley's back yard.

### It's an open world, faked
- **Each layer is one ridable 3D area:** a curved band you ride freely on Dash, about 1–2 minutes from end to end. Both ends run out onto the open sand flats, where drifts and haze hide the edge, so there's never a hard wall in view.
- **Walls are real scenery:** stone or timber walls with towers and torches. The inner wall stays shut until the layer's boss falls.
- **Only one layer is loaded at a time.** Riding through a gate is a short scene that loads the next layer. Cleared layers stay open.
- **The map** is a top-down view of the half-circle that fills in as you ride (fog of war), showing you, the strays left, cages and the boss fort.

### What's in every layer
- **Where you come in:** layer 1 from the sand flats at its western tip; every later layer through the broken gate behind the last boss. **The gates zig-zag** (Frank, 14 Dec): forts and gates sit at different angles, alternating sides, so each gate lets you into the next layer far from its boss and you ride that layer end to end. Layer 1's fort is on the east side, layer 2's on the west, layer 3's on the east, layer 4's on the west, and its gate opens onto the Palace. An **oasis camp** sits just inside: heal leaves, swap dinos, save, ride home.
- **Stray enemies, required:** loose patrols and small packs wandering the open ground. **Beat 5 in a layer** and the boss fort's horns fall silent and its drawbridge drops. A counter shows it ("Guards beaten 3 / 5").
- **Finding strays is never a hunt:**
  - strays **come to you**: once one sees you, it rides at you, so standing in the open is enough;
  - **Tops points** at the nearest one ("Behind that mesa!") with a small arrow over his head;
  - each stray kicks up a **dust trail** you can see from far off;
  - more ride out of the fort when only a few are left, so the count can always be finished.
- **Each stray fight is short** (2–3 questions) and starts where you meet it. The camera swings into the over-the-shoulder fight view and back out when it's done.
- **The boss fort, across the layer from where you come in:** high walls, towers, banners, a ring of patrols, the boss's roar now and then. Its towers and banners show over the ridges from the moment you come in, and it's meant to look too dangerous to approach.
- **Beat the boss → the gate behind the fort breaks open** (the gate cracks and falls, dust, the next landscape beyond).
- **Cages to find:** valley dinos in small optional camps and hidden off the roads, with a "12 / 20 freed" counter. Freeing one sends it home across the sand. Cage camps are optional, but they give extra growth.

| Layer | Look | Strays | Hazard / set piece | Boss (fort) | You free |
|---|---|---|---|---|---|
| 1. Red Badlands | Red mesas, bones, raider camps | Raiders, **packs** of Sand Raptors | Quicksand; watchtowers that spot you | **Rattlejaw** | **Brick** (Triceratops) |
| 2. Iron Quarry | Grey-red canyons, mine carts, cranes, chains | **Armour** brutes, chained work gangs | Mine-cart chase; a crane drops crates | **Ironhide** | **Spike** (Stegosaurus) |
| 3. Dune Sea & Sky Spires | White dunes, tall rock spires, nests | **Sky** (pterosaurs diving) | Sandstorms roll across (fog, dives from the haze) | **Queen Shriek** | **Bo** (Brontosaurus) |
| 4. Forest Kingdom | Giant trees, vines, cage villages, the King's statue | **Giants** (war long-necks) and the King's Guard | Hide in ferns from the Guard | **Grumble the Tower** | Grandpa Bronto and the last cages |
| Palace | Temple on a red cliff above the sand flats, throne of bones | Everything | Final arena | **The Desert King** | Everyone home |

---

## 3. The four fighters
Only four, chosen so a 3rd grader can remember them: **each one beats one kind of enemy.** Enemies show their type as a big icon over their head (🐾 pack, 🛡 armour, 🪽 sky, ⛰ giant), and Tops says who to bring ("Armour! Bring Brick!").
**Matching rule:** every enemy has a grey **Guard** bar. The right dino breaks all of it with its first right answer. Any other dino needs two right answers to break it. Wrong dino = a longer fight, never a blocked one.

> Note: the earlier outline listed an Ankylosaurus for sky enemies. The model pack has no Ankylosaurus, so the **Stegosaurus** takes that job: its spiked tail swings high, and its back plates block dives.

| | **Dash** (raptor) | **Brick** (Triceratops) | **Spike** (Stegosaurus) | **Bo** (Brontosaurus) |
|---|---|---|---|---|
| Personality | Brave, jumpy, loyal. The hero | Stubborn, grumpy, soft inside | Shy and slow to trust, fierce when cornered | A gentle giant who only fights for friends |
| Beats | 🐾 Packs (fast, many) | 🛡 Armour | 🪽 Sky | ⛰ Giants |
| Look | Green, red bandana, saddle | Rust-orange, cracked frill, war paint | Teal with gold plates, chain marks from the cage | Huge, grey-blue, a long scar down its neck |
| Freed from | — (starts with you) | Rattlejaw's fort, chained to a wagon | Ironhide's mine, pulling an ore cart | Queen Shriek's spire, guarded by her nest |
| First scene | (prologue) | Snaps its chain, charges the last guard | Too scared to leave until Tops talks it out | Lifts the spire's gate with its neck |

### Growing (all four)
Four sizes: **Hatchling → Young → Adult → Titan.** Each size-up comes with one new look and one new power:
- **Young:** a new combo move.
- **Adult:** a **guard power**: once per fight, a wrong answer is blocked instead of costing a leaf. The block is animated, with the new body part doing it.
- **Titan:** size, a signature finisher, and a **Titan roar** that makes small enemies flee.

| Size | Dash | Brick | Spike | Bo |
|---|---|---|---|---|
| Young | Bone spikes on the back (built). New move: **Claw Rake** | Bigger horns. New move: **Horn Toss** (flips small enemies) | Sharper tail spikes. New move: **Spin Lash** | Thick neck armour. New move: **Neck Slam** |
| Adult | **Sickle claws** (block: slashes the attacker away) | **Iron-cap frill** (block: frill shield) | **Plate wall** (block: plates flare up) | **Stone hide** (block: shrugs it off) |
| Titan | Crest of feathers, scars. Finisher **Whirlwind Slice** | Three-horn crown. Finisher **Battering Ram** | Glowing plates. Finisher **Thunder Tail** | Twice as tall. Finisher **Earthquake Stomp** |

Growth comes from eating. Bigger enemies fill more of the meter. Champions fill a whole size.

### What they do in a fight (one right answer = one of these)
| Dino | Combos (rotate, so it never repeats twice) | Finisher |
|---|---|---|
| Dash | Lunge → blocked → flank bite and tear (built) · Dodge → arm rip (built) · Leap onto the back and bite the neck · Claw Rake (Young) | Tail sweep → leap → **slice in two** (built) |
| Brick | Charge and gore · Head-shove, pushing the enemy back · Horn hook to the leg (the enemy stumbles) · Horn Toss (Young) | **Horn Toss**: throws the enemy into the air; it lands broken in two |
| Spike | Tail swing to the flank · Plate block → counter swing · Tail swat a flyer out of the sky (a wing tears off) · Spin Lash (Young) | **Thagomizer chop**: the tail spikes cut through |
| Bo | Tail whip (a whip-crack sound) · Rear up and stomp (shockwave) · Body push into rocks · Neck Slam (Young) | **Double Stomp**, then **swallows the enemy whole** (bulge down the neck) |

**Eating style per dino** (it adds character): Dash tears and gulps, Brick crunches loudly, Spike nibbles fussily then gulps, Bo swallows whole.

### Swapping and losing
- **Swap** between questions with the dino buttons along the bottom. The rider leaps from one saddle to the other (a 1-second scene). Off-duty fighters wait at the edge of the arena, so no more than 2–3 dinos are animated at once.
- **Leaves:** each fighter has its own 3 leaves. They refill at an oasis or after a won fight at a camp or fort.
- **Losing a fighter:** the lab's "taken" scene. The enemy drags it off, and it's locked in a cage at the **next** fort. You keep going with the others and free it when you take that fort.
- **Losing your last free fighter** (or Dash in layer 1): the ranger is alone in the sand. A short **sneak-in scene** follows: one quiz gate to pick the cage lock at night. Then you're back at that camp with that dino. No game over, but it costs time and stings.

---

## 4. Enemies
All built from the six dino models we have (raptor, T-rex, Triceratops, Stegosaurus, Parasaurolophus, Brontosaurus), changed with gear, bone-scaling (bigger heads, longer necks, thicker arms) and colours. The pterosaur is the one new model (section 8).

| Enemy | Model | Type | How it fights | Weak spot / counter |
|---|---|---|---|---|
| **Sand Raptors** | raptor, sandy, bone masks | 🐾 | Come in packs of 3–5 that circle and dart in. **Horde rule:** one right answer = one raptor down | Dash sweeps two at a time |
| **Raiders** (like Scar) | T-rex, medium, war paint, armour pieces | — | Standard duel (the lab fight) | Anyone |
| **Horn-callers** | Parasaurolophus with war drums | support | Stay back and blow their crest: guards regrow, or a new wave arrives | Kill them first (Tops says so) |
| **Ironhides** | Triceratops with iron helmet and plates | 🛡 | Block most bites; charge | Brick cracks the helmet |
| **Chain-tails** | Stegosaurus with iron balls chained to the tail | 🛡 | Swing the chain; slow | Brick, or dodge and counter |
| **Skyclaws** | pterosaur (new) | 🪽 | Dive from the air, grab and lift your dino, drop it | Spike swats them down |
| **War Long-necks** | Brontosaurus with a wooden tower and raptor archers on its back | ⛰ | Stomp shockwaves; the tower riders throw spears | Bo pushes it over; the riders become a pack |
| **The King's Guard** | T-rex, black armour, gold trim, glowing eyes | 🛡⛰ | Palace elites: block, counter, combo | Mixed |

### The champions
Each has an entrance scene, 3 phases (like the Underworld generals), a scar or signature part you can break, and a defeat-and-eat scene.

1. **Rattlejaw**, raptor pack lord (Badlands)
   - **Look:** a raptor twice Dash's size, wearing a cow-skull-style mask, with bone rattles on the tail. His pack answers his whistle.
   - **Phase 1:** duel.
   - **Phase 2:** he calls the pack; horde rounds.
   - **Phase 3:** mask cracked, enraged, faster combos.
   - **Then:** you break the wagon chain and **free Brick**.
2. **Ironhide**, the Quarry boss (Iron Quarry)
   - **Look:** a massive Triceratops in a riveted iron face-plate, with a chain-and-anvil tail. He works the mine dinos with a whip-tail.
   - **Phase 1:** armour up; only Brick's charges crack it.
   - **Phase 2:** he charges down the mine track; dodge rounds.
   - **Phase 3:** plate off, scared eyes, and he tries to run.
   - **Then:** **free Spike**.
3. **Queen Shriek**, pterosaur queen (Sky Spires)
   - **Look:** huge, with tattered wings, a crest like a crown spike and a nest of stolen eggs.
   - **Phase 1:** dives from a sandstorm.
   - **Phase 2:** Spike tears a wing and she crashes; ground fight.
   - **Phase 3:** her Skyclaw swarm.
   - **Then:** you climb the spire and **free Bo**.
4. **Grumble the Tower**, war long-neck (Forest Kingdom)
   - **Look:** a giant Brontosaurus with a fortress tower on its back and a glowing crown-collar on its neck.
   - **Phase 1:** knock the tower riders off (pack).
   - **Phase 2:** Bo vs Grumble, giant pushing.
   - **Phase 3:** break the collar.
   - **Twist:** Grumble was a prisoner too. With the collar gone, he is himself again and **goes home to the valley**. You eat the tower riders instead. This teaches that the King's real victims are dinos like ours.
5. **The Desert King** (Palace): section 6.

---

## 5. Fights in a layer
- **Strays** (5 required per layer): 2–3 questions each, drawn from the layer's units.
- **Cage camps** (optional, about 2 per layer): 6–8 questions. Sneak up for a free first hit, fight the captain and a guard or a pack, then one question per lock; each lock is shown as a padlock snapping. Eat and grow, and the freed dinos run home.
- **The boss fort** reviews all of the layer's units: the patrols at the drawbridge first, then the boss's three phases.

---

## 6. Narrative scenes
| # | Scene | What happens |
|---|---|---|
| 0a | **The Raid** (on the real Dino Valley island) | Played inside the valley game itself. Dawn, Lemon rides home on Dash: the valley is empty and grey, fences smashed, giant three-toed tracks, red crown banners. Tops trembling in the barn: "Giant dinos with crowns… they took everyone!" |
| 0b | **The sand** | The tracks lead to the island's southern edge. Where the water was yesterday, there's sand as far as you can see, piled against the cliffs, with red cliffs and the King's towers on the horizon. Tops climbs into the saddlebag. Ride off the edge onto the sand |
| 1 | The landing | The sand flats lead to the western tip of the Red Badlands. Scar guards the landing (the lab fight), then the King's reveal from the outer wall (built). Then the layer opens up, with Rattlejaw's fort far off on the east side |
| 2 | Rattlejaw's fort | Pack ambush at the drawbridge; Brick chained to a wagon. Brick breaks free and fights alongside you, the first team-up. The Iron Gate cracks open |
| 3 | The Iron Quarry | Valley dinos digging in chains while Ironhide whips them. You free them camp by camp. Spike in the mine, too scared to leave |
| 4 | The Dune Sea | Sandstorm, shadows of wings. The giant skeleton. Queen Shriek's nest of stolen eggs; the eggs come home and hatch |
| 5 | The Forest Kingdom | Huge trees, chanting work songs. **Grandpa Bronto hauling the King's statue.** Tops cries. You can't reach him yet (sets up the end) |
| 6 | Grumble | The collar twist: Grumble walks home free |
| 7 | **The Palace** | The King on his throne: "Dinos should WORK for a king, not play!" |
| 8 | Ending | Cages open, every dino walks home across the sand, a festival in the valley. The King's crown is a trophy in the ranger's house. The kingdom stays open for free rides |

### The final fight: the Desert King
- **Round 1, four phases, one for each fighter:**
  1. **Armour phase:** he puts on his gold war-plates, so you need Brick.
  2. **Sky phase:** he calls Skyclaws, so you need Spike.
  3. **Pack phase:** his Guard pours in, so you need Dash.
  4. **Giant phase:** he stands up to full height, so you need Bo.
- **The twist** (like the Underworld's): he falls… then **eats his own Guard and grows** into the **Titan King**. Your own power, turned against you. He smashes you out of the palace; you land in the Forest Kingdom, outside the palace wall. Two freed dinos get re-caged (the consequence), and the valley turns grey again.
- **Round 2 (Hard Mode):** every question uses its harder version. You need your dinos at Adult or Titan. Final move: a **four-dino team-up finisher**, then Dash (the first and last) takes the crown and the King is eaten.
- **Grandpa Bronto** is freed from the throne chains, and everyone goes home.

---

## 7. Fight system: what's added to the lab
- **Stand-off** (built): circling, head-lock, fake lunges, direction switches.
- **Over-the-shoulder camera** (built). Scripted side shots for combos are chosen so neither body blocks the view (built).
- **Streak meter:** 3 right answers in a row fill it. Spend it to **call a buddy**: another freed fighter jumps in for one bonus combo. Cinematic, and it makes the team feel like a team.
- **Guard bars and type icons** for matching dinos (section 3).
- **Hordes:** fast question rounds, one enemy per right answer (built in the Underworld; re-skinned).
- **Visible damage that stays:** wounds keep bleeding, limps, missing arms, knocked-off armour on enemies (built). Dash's wounds heal into **scars** after each oasis, so he looks battle-worn by the end.
- **Gore level** stays where Frank set it: wounds, flesh, limbs off, slicing and eating; no teeth or eyes.

### Questions
- The 7 kinds from the Underworld (choose, true/false, number, type, letter tiles, put in order, match), each with a normal and a hard version.
- Content comes from Lemon's finals units. Strays, cage camps and the boss fort draw from the layer's units (about 2–3 units per layer); the King mixes everything.
- **Pacing:** layers open by date toward the finals, with a grown-ups switch to open everything (like the Underworld).

---

## 8. How it's built
- **Pages:** `Lemon/desert/`, its own page with one shared renderer, one layer loaded at a time. Source goes in `source/dino-desert/` from day one.
- **Open world, faked:** each layer is one curved ride area with walls at its edges, strays on simple wander paths, and fights that start where you meet an enemy. No streaming; a gate scene loads the next layer.
- **Engine:** the lab's kit becomes shared modules:
  - dinos with eyes, moods, gear and wounds
  - limb tearing, slicing and eating
  - the rider and saddle
  - the circling fight and camera
  - sound
  - the move library: each move is one small script, so new combos are cheap
- **From the Underworld:** the question box (7 kinds plus hard versions), map unlocks, date pacing, and hordes.
- **Valley hook** (small patch to the built valley, since its source is lost). The valley exposes its scene, camera, sky, dinos and cinema mode, which is enough to stage the Raid inside it:
  - the Raid opening (empty valley, grey sky, smashed fences, tracks, banners, Tops in the barn)
  - sand under and around the bottom of the islands, with dunes toward the south, and riding off the edge opens the desert page
  - freed dinos coming home across the sand
  - freed dinos reappearing
  - the crown trophy in the house
- **Save:** a `desert` section inside Lemon's existing DINO cloud save, so the valley can see who's been freed.

### Models
- **Free:** the 6 Quaternius dinos (recoloured, bone-scaled, geared) plus the Kenney rider. The **pterosaur** (Skyclaws, Queen Shriek) is built in code: a low-poly body with flapping wing membranes, in the same style.
- **Optional, paid:** Meshy can generate a true Spinosaurus King, an Ankylosaurus or a nicer pterosaur. This costs Meshy credits and needs Frank's OK; the plan works without it.

### Speed (iPad)
- Follows the Dino Valley performance budget:
  - 150 draw calls or fewer
  - one 1024 shadow that follows the fight
  - no more than 6 animated dinos (packs use simplified animation)
  - scenery instanced per region
  - gore particles capped and faded
- The lab already runs a whole fight in one ~1 MB page. Each region adds its scenery and enemy gear, not new big files.

### Testing
The lab's auto-play test (rides, answers right or wrong on purpose, takes screenshots) is kept and extended to strays, camps and bosses, plus a hidden frame-rate readout for the iPad.

---

## 9. Build order
Each phase ships something Lemon can play.

| Phase | Contents |
|---|---|
| **A. Foundation** | Lab → engine modules; question box with 7 kinds; save (all built). **To redo:** the Raid inside the valley, the sand under the islands, the half-circle map, and the first layer's open ride area |
| **B. Layer 1: Red Badlands** | The landing and Scar, 5 strays and the help to find them, cage camps, Sand Raptors, Raiders, Horn-callers, Rattlejaw's fort, cages, Dash's Young/Adult growth, **free Brick**, swapping, the Iron Gate breaking |
| **C. Chapter 2: Iron Quarry** | Ironhides, Chain-tails, mine-cart set piece, Brick's moves and growth, Ironhide, **free Spike** |
| **D. Chapter 3: Dune Sea** | Pterosaur model, sandstorm, Spike's moves, Queen Shriek, **free Bo** |
| **E. Chapter 4 + Palace** | Forest Kingdom, War Long-necks, Guard, Grumble twist, Bo's moves, the King, the twist, Round 2, ending, Titan forms |

If the finals are close, keep the full story but cut to **3 strays and 1 cage camp per layer**. If they're very close, merge the Quarry into the Badlands (Brick and Spike are freed in the same layer).

---

## 10. Still needed from Frank
1. **Finals dates and content:** units, word lists, maths and science chapters. These set how many units each layer reviews and the opening dates.
2. **The fighters' identities:** are Dash, Brick, Spike and Bo new characters, or should they be dinos Lemon already has in the valley (with their names)?
3. **Tops** as the saddlebag guide: OK?
4. **Pterosaur and King models:** build in code (free), or use Meshy (paid credits)?
5. **Story calls:** eating the King at the end; Bo swallowing enemies whole; Grumble's collar twist.
6. **Losing rule:** a taken fighter is caged at the next fort until you free it: OK?

### Settled on 14 Dec
- Crossing: no bridge and no new island. The King's sand fills in under the islands, and you ride off the island's edge into the desert (section 2).
- Strays: required, 5 per layer, made easy to find.
- Layout: the flat edge faces the islands and is where you arrive, the forts and gates zig-zag from side to side, four walled layers run from outside in, and the Palace is at the centre.

- Dec 15: island stations shut during the story (Dash explains); opening saddle, bag and bandana now match the desert gear.
- Dec 22: O3 built (first battle with no King, the raider drops the sealed map; Tops rides along only once freed).
- Dec 22: O4 built (the map unrolls, the sky view over the kingdom, then the map). The opening is complete.
