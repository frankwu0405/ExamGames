# Dino Valley finals arc: The Desert King: full plan

Status: plan, 13 Dec 2026, revised 14 Dec 2026 with Frank's two changes:
1. **The opening happens on the real Dino Valley island**, and the story gives a reason to cross from the island to the desert (section 6, scene 0).
2. **The stop-by-stop map is replaced by a faked open world**: the King's kingdom is a half-circle of walled layers. In each layer you ride freely, stray enemies wander, and a heavily guarded boss sits in the middle. Beating the boss breaks open the gate to the next layer (sections 2 and 5).

Phase A (engine modules, question box, save) stays as built. Phase A's flat map and its separate Raid scene get replaced by this version.
Frank approved the fight lab (`Lemon/lab/`) as the base: riding with a saddle and rider, the encounter and roar, circling stand-offs over the shoulder, combos with blocks and dodges, wounds and torn-off limbs (no teeth or eyes), slicing, eating, growing, and the "taken" scene on a loss.

A top-down sketch of the layout is in `source/dino-desert/docs/kingdom-sketch.svg`.

---

## 1. The story in one breath
Lemon comes home from an early-morning ride on Dash and finds Dino Valley empty: smashed fences, giant three-toed tracks, a red banner with a gold crown. **The Desert King** wants every dino working for him: hauling stone, digging iron, building his palace. He can't stand dinos who just play. His raiders came over the sea on war-rafts and took the whole valley back to his kingdom on the desert coast. Dash is the only dino left, because he was out with Lemon. Lemon and Dash find one raft the raiders left stuck on the rocks, sail it across, and fight their way in, wall by wall, to the King's palace.
Along the way he beats the King's army, eats them to grow, breaks open cages, and wins back three more fighters. Each one is needed for a new kind of enemy. At the palace, all four take on the King.

### Characters
| Who | Role |
|---|---|
| **The ranger** (Lemon's avatar) | Rides in the saddle. Never fights, but gets thrown, loses his hat and sits in the sand when things go wrong |
| **Dash** | The last dino. A young raptor, fast and brave |
| **Tops** (baby Triceratops) | Hid in the barn during the raid. Rides along in a saddlebag as the guide, too small to fight. All the "Tops:" lines |
| **Grandpa Bronto** | Taken. Seen hauling the King's statue in the forest (emotional scene). Freed at the very end |
| **The Desert King** | Giant sail-backed rex with a crown, scars and gold armour. Talks big, believes "dinos are for WORK" |
| **Four champions** | One per region, each the King's general (section 5) |

---

## 2. The kingdom: a half-circle of walled layers
The King's land is a **half-circle on the desert coast**. Its flat side is a wall of mountains, with the **Palace** at the middle of it. Four layers curve around the palace like rings of an onion cut in half, each with its own landscape. Each layer is closed off by a **wall with one great gate**. You arrive from the sea at the outermost layer and work inwards.

```
                 ~~~~~~ mountains ~~~~~~
                 (  [ THE PALACE ]  )
              (   4. FOREST KINGDOM   )        each ring = one layer
           (    3. DUNE SEA & SPIRES     )     each ")" = a wall with one gate,
        (       2. IRON QUARRY             )   opened by that layer's boss
     (          1. RED BADLANDS               )
   ~~~~~~~~~~~~~~~ landing beach ~~~~~~~~~~~~~~~~
   ~~~~~~~~~~~~~~~~~~~~ the sea ~~~~~~~~~~~~~~~~~~
                    ( Dino Valley island )
```

### It's an open world, faked
- **Each layer is one ridable 3D area:** a curved band you can ride around freely on Dash, about 1–2 minutes from one end to the other. Its two ends close against the sea cliffs and the mountains, so it never needs a hard edge in view.
- **Walls are real scenery:** stone or timber walls with towers and torches. The outer wall is behind you; the inner wall ahead is closed until its boss falls.
- **Only one layer is loaded at a time.** Going through a gate is a short ride-through scene that loads the next layer. Layers you've cleared stay open to ride back to.
- **The map** becomes a top-down view of the half-circle that fills in as you ride (fog of war), with your position, cages found, camps and the boss fort.

### What's in every layer
- **The gate you came in by** at the middle of the outer wall, with an **oasis camp** just inside it: heal leaves, swap dinos, save.
- **Stray enemies** that wander in loose groups across the open ground: lone raiders, small raptor packs, patrols on the roads. Ride into one, or let one spot you, and a short fight starts right there (2–3 questions). They come back over time, so there's always something to fight.
- **Three guard camps**, spread over the left and right arms of the layer: a captain, guards and a cage of valley dinos. These are the old "stops": each one is one school unit and its word list. You can take them in **any order**.
- **The boss fort in the middle**, right in front of the inner gate, so you see it from the moment you arrive: high walls, towers, banners, a ring of patrols, and the boss's roar now and then. It's meant to look too dangerous at first. **When all three camps fall, the horn-calls stop and the fort's drawbridge drops** (suggestion: this keeps a clear structure and stops a 3rd grader walking into the boss too early).
- **Beat the boss → the gate in the inner wall breaks open** (a big scene: the gate cracks, falls, dust, the next landscape beyond).
- **Cages to find:** valley dinos in the camps and hidden off the roads, with a "12 / 20 freed" counter. Freeing one sends it home to the valley.
- **Guidance without a minimap:** tracks, smoke from the camps, Tops pointing. A small compass arrow appears only if he wanders a long way.

| Layer | Look | Strays | Hazard / set piece | Boss in the middle | You free |
|---|---|---|---|---|---|
| 1. Red Badlands | Red mesas, bones, raider camps | Raiders, **packs** of Sand Raptors | Quicksand; watchtowers that spot you | **Rattlejaw** | **Brick** (Triceratops) |
| 2. Iron Quarry | Grey-red canyons, mine carts, cranes, chains | **Armour** brutes, chained work gangs | Mine-cart chase; a crane drops crates | **Ironhide** | **Spike** (Stegosaurus) |
| 3. Dune Sea & Sky Spires | White dunes, tall rock spires, nests | **Sky** (pterosaurs diving) | Sandstorms roll across (fog, dives from the haze) | **Queen Shriek** | **Bo** (Brontosaurus) |
| 4. Forest Kingdom | Giant trees, vines, cage villages, the King's statue | **Giants** (war long-necks) and the King's Guard | Hide in ferns from the Guard | **Grumble the Tower** | Grandpa Bronto and the last cages |
| Palace | Temple courtyard against the mountains, throne of bones | Everything | Final arena | **The Desert King** | Everyone home |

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
- **Leaves:** each fighter has its own 3 leaves. They refill at an oasis or after a won camp.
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
- **Strays:** 2–3 questions from the layer's units, mixed. The fight happens where you meet them; the camera swings into the over-the-shoulder fight view and back out when it's over.
- **Guard camps** (one school unit plus its word list each, like the Underworld), about 8–12 questions:
  1. **Ride in.** Sneak past the lookouts behind rocks for a free first hit (ambush), or charge.
  2. **Encounter scene.** The captain spots you, the "!", the roar.
  3. **The fight.** The captain and one or two guards, or a pack.
  4. **Horn-call wave.** Reinforcements, horde rounds.
  5. **Break the cage.** One question per lock; each lock is shown as a padlock snapping.
  6. **Eat and grow,** then free the valley dinos in the cage. They run off home.
- **The boss fort** reviews all of the layer's units: the patrols at the drawbridge first, then the boss's three phases.

---

## 6. Narrative scenes
| # | Scene | What happens |
|---|---|---|
| 0a | **The Raid** (on the real Dino Valley island) | Played inside the valley game itself. Dawn, Lemon rides home on Dash; the valley is empty and grey, fences smashed, giant three-toed tracks, red crown banners. Tops trembling in the barn: "Giant dinos with crowns… they came from the sea! They took everyone!" |
| 0b | **The crossing** | The tracks end at Sunny Beach in drag marks into the sea. One war-raft is stuck on the rocks, crown flag on its sail. Lemon and Tops free it (one question per rope), Dash jumps aboard, and they sail east. A night at sea, a storm, then red cliffs at dawn: the King's coast |
| 1 | The landing | They land on the beach below the outer wall of the Red Badlands. The gate is guarded: Scar (the lab fight) is the gatekeeper, then the King's reveal on the wall (built). Through the gate, the first layer opens up |
| 2 | Rattlejaw's fort | Pack ambush at the drawbridge; Brick chained to a wagon. Brick breaks free and fights alongside you, the first team-up. The Iron Gate cracks open |
| 3 | The Iron Quarry | Valley dinos digging in chains while Ironhide whips them. You free them camp by camp. Spike in the mine, too scared to leave |
| 4 | The Dune Sea | Sandstorm, shadows of wings. The giant skeleton. Queen Shriek's nest of stolen eggs; the eggs come home and hatch |
| 5 | The Forest Kingdom | Huge trees, chanting work songs. **Grandpa Bronto hauling the King's statue.** Tops cries. You can't reach him yet (sets up the end) |
| 6 | Grumble | The collar twist: Grumble walks home free |
| 7 | **The Palace** | The King on his throne: "Dinos should WORK for a king, not play!" |
| 8 | Ending | Cages open, every dino sails home on the King's rafts, a festival in the valley. The King's crown is a trophy in the ranger's house. The kingdom stays open for free rides |

### The final fight: the Desert King
- **Round 1, four phases, one for each fighter:**
  1. **Armour phase:** he puts on his gold war-plates, so you need Brick.
  2. **Sky phase:** he calls Skyclaws, so you need Spike.
  3. **Pack phase:** his Guard pours in, so you need Dash.
  4. **Giant phase:** he stands up to full height, so you need Bo.
- **The twist** (like the Underworld's): he falls… then **eats his own Guard and grows** into the **Titan King**. Your own power, turned against you. He smashes you out of the palace; you land outside the Forest Kingdom's gate. Two freed dinos get re-caged (the consequence), and the valley turns grey again.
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
- Content comes from Lemon's finals units. Each guard camp is one unit; strays and the boss fort mix the layer's units; the King mixes everything.
- **Pacing:** layers (or camps) open by date toward the finals, with a grown-ups switch to open everything (like the Underworld).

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
  - the raft on Sunny Beach, which takes you to the desert page (the crossing plays there)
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
The lab's auto-play test (rides, answers right or wrong on purpose, takes screenshots) is kept and extended to every camp and boss, plus a hidden frame-rate readout for the iPad.

---

## 9. Build order
Each phase ships something Lemon can play.

| Phase | Contents |
|---|---|
| **A. Foundation** | Lab → engine modules; question box with 7 kinds; save (all built). **To redo:** the Raid inside the valley, the crossing, the half-circle map, and the first layer's open ride area |
| **B. Layer 1: Red Badlands** | The landing and Scar at the gate, strays, 3 guard camps, Sand Raptors, Raiders, Horn-callers, Rattlejaw's fort, cages, Dash's Young/Adult growth, **free Brick**, swapping, the Iron Gate breaking |
| **C. Chapter 2: Iron Quarry** | Ironhides, Chain-tails, mine-cart set piece, Brick's moves and growth, Ironhide, **free Spike** |
| **D. Chapter 3: Dune Sea** | Pterosaur model, sandstorm, Spike's moves, Queen Shriek, **free Bo** |
| **E. Chapter 4 + Palace** | Forest Kingdom, War Long-necks, Guard, Grumble twist, Bo's moves, the King, the twist, Round 2, ending, Titan forms |

If the finals are close, keep the full story but cut to **2 guard camps per layer**. If they're very close, merge the Quarry into the Badlands (Brick and Spike are freed in the same layer).

---

## 10. Still needed from Frank
1. **Finals dates and content:** units, word lists, maths and science chapters. These set the number of camps and the opening dates.
2. **The fighters' identities:** are Dash, Brick, Spike and Bo new characters, or should they be dinos Lemon already has in the valley (with their names)?
3. **Tops** as the saddlebag guide: OK?
4. **Pterosaur and King models:** build in code (free), or use Meshy (paid credits)?
5. **Story calls:** eating the King at the end; Bo swallowing enemies whole; Grumble's collar twist.
6. **Losing rule:** a taken fighter is caged at the next fort until you free it: OK?
7. **Boss forts:** open once the layer's three camps fall (suggested), or open from the start?
8. **The crossing:** sailing the raiders' raft from Sunny Beach (as written), or another way across?
9. **Strays:** optional, or must he beat a number of them (say 5) before the boss fort opens?
10. **Layout:** mountains on the flat side with the palace there and the sea on the curved side (as written), or the coast on the flat side where you land?
