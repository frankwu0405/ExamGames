# Episode 11 redesign blueprint

## Fixed contract

Keep E11_RECTS, e11Shot, cam(), story text, paragraph order, Previous/Next/Listen controls and camera timing unchanged. Effects live in a separate, clipped overlay tracking the existing bezel. They never transform the camera, scene image or text. Reading stays untimed. Replay is optional and independent of grading.

## Story effects, specified before implementation

| Reading beat | Overlay and final state | Sound |
| --- | --- | --- |
| 1.0 fleet | moving green window glow, settles transparent | distant rising hum |
| 1.2 lasers | angled green beams, three located amber impact blooms, smoke; settles transparent | beam sweep, staggered filtered impacts |
| 2.1 pass | silver pulse, diminishing red bars; settles transparent | contact ping and descending release |
| 2.2 portal | traced blue arch, dark aperture opens to the existing forest art; settles transparent | rising resonance, airy release |
| 3.1 footsteps | two low localized pulses and dust; settles transparent | two low thuds |
| 4.2 bite | branching current follows the cable beside Toby's mouth; dissipates | crunch, crackles, current sweep |
| 4.3 shutdown | forest image copied into the existing inactive arch, destabilises, collapses to a TV line and dot; final arch shows original flat wall | falling whine and click, silence |

Effects begin after the unchanged pan, only once per beat per run. Revisit/refresh restores the settled state. Replay runs only that overlay. Reduced motion uses short fades; no full-screen flashes. Mute applies to effects. Speech interrupts effects audio and music. Leaving cancels timers, observers and sound nodes. Effects attach also to the final incident replay without changing its camera calls.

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
