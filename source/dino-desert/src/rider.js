// The ranger who rides the dino: a Kenney character with its colour map, a ranger hat, and a riding pose
// (the "drive" clip with the legs spread around the saddle). Can be thrown off and tumble in the sand.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import GLB from './glbs.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
let TPL = null;
export async function loadRider() {
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
  const bin = Uint8Array.from(atob(GLB.ranger), c => c.charCodeAt(0)); const gl = await L.parseAsync(bin.buffer, '');
  const img = new Image(); img.src = 'data:image/png;base64,' + GLB.colormap; await img.decode();
  const tex = new THREE.Texture(img); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  TPL = { gl, tex };
}
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true, ...o });

export function makeRider(height = 1.7) {
  const sc = SkeletonUtils.clone(TPL.gl.scene); const root = new THREE.Group(); const body = new THREE.Group(); root.add(body); body.add(sc);
  sc.traverse(o => { if (o.isMesh) { o.material = new THREE.MeshStandardMaterial({ map: TPL.tex, roughness: .75 }); o.castShadow = true; o.frustumCulled = false; } });
  sc.scale.setScalar(height / .62);
  const bone = n => sc.getObjectByName(n);
  const B = { root: bone('root'), torso: bone('torso'), head: bone('head'), legL: bone('leg-left'), legR: bone('leg-right'), armL: bone('arm-left'), armR: bone('arm-right') };
  const mixer = new THREE.AnimationMixer(sc); const acts = {}; TPL.gl.animations.forEach(a => acts[a.name] = mixer.clipAction(a));
  // a ranger hat: wide brim, dented crown, red band
  const hat = new THREE.Group(); const felt = std(0xc9a46a), band = std(0xd8443a);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 14), felt); hat.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .14, 10), felt); crown.position.y = .08; hat.add(crown);
  const rb = new THREE.Mesh(new THREE.CylinderGeometry(.162, .162, .035, 10), band); rb.position.y = .03; hat.add(rb);
  hat.position.set(0, .215, -.005); hat.rotation.x = -.08; B.head.add(hat); hat.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const rest = Object.values(B).map(b => [b, b.quaternion.clone()]);
  const r = { rest, root, body, sc, B, mixer, acts, hat, mode: 'ride', lean: 0, bounce: 0, jolt: 0, t: 0, h: height };
  setPose(r, 'drive');
  return r;
}
export function setPose(r, name, fade = .2) { const a = r.acts[name]; if (!a || r.cur === a) return; if (r.cur) r.cur.fadeOut(fade); a.reset().fadeIn(fade).play(); r.cur = a; r.pose = name; }

// per frame. ride mode: legs around the saddle, bob with the dino's stride, lean into turns and hits
export function updateRider(r, dt, { stride = 0, speed = 0 } = {}) {
  r.t += dt; r.rest.forEach(([b, q]) => b.quaternion.copy(q)); r.mixer.update(dt);
  if (r.mode === 'ride') {
    r.B.legL.rotation.z += .32; r.B.legR.rotation.z -= .32; // straddle
    r.B.legL.rotation.x += .35; r.B.legR.rotation.x += .35;
    r.jolt *= Math.exp(-dt * 6);
    r.body.position.y = Math.abs(Math.sin(stride)) * .07 * Math.min(1, speed) + r.jolt * .12;
    r.body.rotation.x = -.12 * Math.min(1, speed) + r.lean + r.jolt * -.35;
    r.body.rotation.z = Math.sin(r.t * 7) * r.jolt * .25;
    r.B.torso.rotation.x += -.1 * Math.min(1, speed);
  }
}
// the hat flies off (the first hit you take)
export function loseHat(r, scene) { if (r.hat.parent === scene) return null; scene.attach(r.hat); return r.hat; }
// back in the saddle, hat on (after being thrown off)
export function remount(r, seat, fx) {
  if (fx) fx.debris = fx.debris.filter(d => d.m !== r.hat);
  r.B.head.add(r.hat); r.hat.position.set(0, .215, -.005); r.hat.rotation.set(-.08, 0, 0); r.hat.scale.setScalar(1);
  seat.add(r.root); r.root.position.set(0, 0, 0); r.root.rotation.set(0, 0, 0); r.root.scale.setScalar(1); r.mode = 'ride'; setPose(r, 'drive', .1);
}
