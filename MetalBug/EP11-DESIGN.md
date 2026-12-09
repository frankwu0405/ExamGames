# Episode 11 redesign blueprint

## Fixed contract

Keep E11_RECTS, e11Shot, cam(), story text, paragraph order, Previous/Next/Listen controls and camera timing unchanged. Effects live in a separate, clipped overlay tracking the existing bezel. They never transform the camera, scene image or text. Reading stays untimed. Replay is optional and independent of grading.

## Story effects, specified before implementation

| Reading beat (part.pan) | Overlay and final state | Sound |
| --- | --- | --- |
| 1.1 fleet | green window illumination and upward ship light trails | distant rising hum |
| 1.2 standoff | guard baton charge and red visor glints | two restrained electrical charges |
| 1.3 lasers | green beams, located amber impact blooms, rising smoke | beam sweep and staggered impacts |
| 1.4 Nara free | green armor contour lights, fading floor sparks | bright energy release and settling debris |
| 2.1 Vex recoils | dim red gate warning arc, low floor haze | descending tension tone |
| 2.2 cage release | silver pass pulse and red bars draining downward | contact ping and descending release |
| 2.3 portal opens | traced blue arch reveals existing forest art | rising resonance and airy release |
| 2.4 Vex crosses | converging cyan trails toward the doorway | directional airy sweep |
| 3.1 wrong world | forest light shafts, drifting motes and leaves | soft forest air and distant birds |
| 3.2 ground shakes | concentric puddle ripples and two low dust pulses | two heavy footsteps |
| 3.3 dinosaur reveal | localized amber threat pulses inside the doorway | low creature rumble |
| 3.4 memory | golden halo and orbiting motes around the existing book bubble | gentle rising memory chimes |
| 4.1 chase | running dust, airborne leaves, roar contours beside the T. rex | roar and paired running thuds |
| 4.2 near escape | converging speed streaks and a cyan rim pulse at the doorway | urgent rushing air |
| 4.3 cable bite | branching current follows the illustrated cable by Toby's mouth | crunch, crackles and current sweep |
| 4.4 connection lost | forest view collapses inside the inactive arch to a TV line and dot, followed by cable smoke | falling whine and click, then silence |

Every reading pan starts its effect after the unchanged 1100 ms camera pan, including backward navigation and reload. The last two effects follow the images of the bite and inactive gate, preserving the existing text and panel sequence. All overlays settle transparent. Replay restarts only that overlay and never writes progress or pays rewards. Fast navigation cancels pending starts, settling callbacks and all scheduled audio sources before attaching the new pan. Reduced motion uses short fades; no full-screen flashes. Mute applies to effects; narration suppresses their audio. Leaving cancels timers and sound nodes. Final incident replays use the same effects inside their local scene without changing camera calls.

## Learning contract

Five main tasks per part: contrast → transform → discriminate a whole word → read meaning in a sentence → apply pattern in a new sentence. One delayed review maximum; use a different task direction. Two alternate task sets, fixed progression, shuffled saved choices. No time pressure or mandatory microphone.

Part 1: igh and i_e for long i; contrast shin/shine, light/lit, then read all consonants in light/flight and night/right.
Part 2: a_e and ai for long a; contrast cap/cape, gat/gate only use real-word pairs; transfer gate/late, train/trail. Both distractors may have the target pattern.
Part 3: /aʊ/ represented by ou/ow in this word family; round/ground/found, house/mouse, shout/shut. Do not teach ou/ow as universally /aʊ/.
Part 4: tch represents /tʃ/ as one unit; contrast catch/cash and fetch/fresh; transform match/catch, stretch/fetch. Explain common short-vowel + tch pattern, plus consonant + ch (bench/lunch), while acknowledging much/such/rich exceptions.

An ungraded interactive introduction changes a highlighted grapheme in a word, plays both word forms, then asks two short contrasts. Corrections identify the actual target contrast and highlight changed spelling. Track rule + target word + activity + independent first try. Assisted answers cannot count as clean. Fresh transfer items have no initial highlighting. Sentence tasks require close decoding and a meaning decision, rather than a target team being the only option.

Keep wallet amounts and receipt keys. Old in-progress phonics queues use the legacy renderer until finished; subsequent sections/replays get the new progression. Persist task version, queue, choices, assembly, audio state, errors, review and feedback-ready status. Never reset an existing account or replay paid rewards.

## Validation

Test each new interaction, both banks, all four complete sections, mistakes and alternate reviews, partial assemblies across render/reload, audio gating, legacy queue migration, reward receipts, and cancellation. Assert the camera rectangles, story reader and camera function remain unchanged. Check the live deployed layout and panel-contained effects in the browser; synthetic audio still requires teaching-device listening.
