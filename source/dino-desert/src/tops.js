// Tops, the baby Triceratops who hid in the barn during the raid. Too small to fight, so he rides along in Dash's saddlebag as the guide.
import { makeDino, setMood } from './engine/dino.js';
export function makeTops(len = 1) {
  const d = makeDino('tri', { len, colors: { Brown: 0x9cc25a, LightBrown: 0xf3e2a0, Purple: 0xe0843c },
    eyes: { f: .3, u: .62, r: .24, iris: 0x5a3a1c, slit: false, lid: 0x6f9a3e, brow: 0x55762f, fwd: .35, sink: .2 } });
  d.name = 'Tops'; setMood(d, 'happy'); d.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return d;
}
