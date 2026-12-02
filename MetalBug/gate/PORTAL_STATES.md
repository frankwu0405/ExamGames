# Workshop portal states

The frame charge and the availability of a passage are independent. The parent
sends a `portalState` object with every gate payload, including initial URL
parameters before the iframe's ready handshake.

| State | Frame | Center | Entry |
| --- | --- | --- | --- |
| Incomplete or not fully powered | Existing build/power progress | No portal | Blocked |
| Built and sealed | Full glowing frame | Dark fractured membrane with faint energy cracks | Blocked |
| Built, powered and unsealed | Full glowing frame | Clear live destination view, no swirl distortion | Allowed |

The renderer enforces access independently of parent click handling. A seal
clears any ongoing entry animation. A sealed shader returns before sampling the
destination texture; the destination render target is not updated while blocked.
For a passable gate, managed reveal stays at 1, eliminating the former .85 reveal
and the timed fade back to a cloudy portal. Old charge/reveal messages cannot
override the current passage state. Standalone preview sliders remain available
when the renderer is not controlled by a Workshop state message. Peek scenes and
the base retain their existing default behavior.

The seal is still earned/broken by the existing gameplay. This change does not
alter the recall requirement, gate purchases, loot loss or guard difficulty.

From MetalBug, after installing the existing airdrop test dependencies:

```
node gate/portal.test.cjs
NODE_PATH=airdrop/node_modules node gate/workshop.test.cjs
```

Tests exercise actual renderer controls, parent payload construction, initial
iframe parameters, ready handshakes, gate switching, shader branch ordering and
script syntax. They do not replace an actual-device WebGL visual check.
