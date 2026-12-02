# Gate expedition guards

`guard-rules.js` defines the visibility and capture timing independently of the
bundled renderer. Load it before `gate.js`. The integration is confined to the
city expedition (`Hv`), leaving the gate renderer and other scenes intact.

Guards see 1.35 world units in a 0.8-radian cone, respect cover, and allow four
seconds of grace after the opening scene. Continuous sight for 1.5 seconds starts
a chase. They move at 0.44 units/second (player running: 0.62) and lose sight after
1.05 seconds. Only physical contact within 0.22 units catches the player; a full
suspicion meter does not. Nearby guards no longer share instant detection.
Cloak still reduces the cone through its existing scale. Decoy drones retain
escape behavior and give additional grace after returning to cover.

A catch disables movement, pickups and exits. The actual patrol model faces the
camera, approaches and reaches out; the camera reacts to a shoulder grab and
backward shove. Captions, three sound beats and a dark fade finish the 4.6-second
sequence. `peekCaptureStart` tells the parent to lock the HUD immediately;
`peekCaught` is emitted once after the sequence. The existing carried-loot loss
and seal result then appear. The parent rejects exits/late pickups during capture
and ignores duplicate result messages.

Regression checks (install dependencies in `../airdrop` first):

```sh
NODE_PATH=../airdrop/node_modules node guards.test.cjs
```

Checks run both pure stealth rules and the real capture/HUD handlers with Three.js
and jsdom. They do not replace a touch-device gameplay and animation tryout.
