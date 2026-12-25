// Fights. A duel: the two circle each other, every question is one exchange (right = your combo, wrong = theirs).
// A pack: raptors circle you, every right answer takes one down. After a win: the beaten dinos burst into meat,
// your dino eats and grows. If you lose: you are knocked down and your dino is dragged off.
import * as THREE from 'three';
import { V, lerp, clamp, ease, eOut, eIn, wrapA, angLerp, flat, dirTo, rightOf, yawOf, facing, E, slowmo, tween, wait, setShot, freeShot, CAM, portraitK, say, ban, flash, h } from './engine.js';
import { play, setMood, wound, mouthAt, addSpikes, healMarks } from './dino.js';
import { setPose, loseHat } from './rider.js';
import { sound } from './sound.js';

export const X = {}; // filled by main: scene, fx, groundY, rider, me, ask, tags
const ground = p => (p.y = X.groundY(p.x, p.z), p);
const face = (d, p) => { d.root.rotation.y = yawOf(flat(p.root ? p.root.position : p).sub(flat(d.root.position))); };
const mouth = d => mouthAt(d);
export function glide(d, to, dur, base = 'run', ez = ease) { const from = d.root.position.clone(); ground(to); d.base = base; return tween(dur, k => { d.root.position.lerpVectors(from, to, ez(k)); ground(d.root.position); }).then(() => { d.base = 'idle'; }); }
function hitReact(d, side = 1, big = 1) {
  if (d === X.me) X.rider.jolt = 1.2 * big;
  return tween(.7, k => { const e = k < .15 ? k / .15 : Math.pow(1 - (k - .15) / .85, 2); d.add.headPitch = -.5 * e * big; d.add.headYaw = .45 * side * e * big; d.add.neckPitch = -.35 * e * big; d.add.bodyRoll = .18 * side * e * big; })
    .then(() => { d.add.headPitch = d.add.headYaw = d.add.neckPitch = d.add.bodyRoll = 0; });
}
function knockPlate(d, dir) { const p = d.plates && d.plates.find(q => q.parent && q.parent !== X.scene); if (!p) return null; X.scene.attach(p); X.fx.flyPart(p, dir.clone().multiplyScalar(6).add(V(0, 7, 0))); sound('clang'); return p; }
function sparks(p) { X.fx.ring(p.clone(), 0xffe08a, 6); X.fx.dust(p, 3, .6, 0xffe9a0); sound('clang'); }
const scratch = (d, p, s) => wound(d, p, s);
// a shot from the side of the two, a little toward a
function camSide(a, t, side = 1, dist = 1, hh = .35) { const c = a.root.position.clone().lerp(t.root.position, .5), d = dirTo(a, t), r = rightOf(d).multiplyScalar(side); const span = a.root.position.distanceTo(t.root.position) + t.len * .6;
  return { p: c.clone().addScaledVector(r, span * .95 * dist).addScaledVector(d, -span * .15).add(V(0, t.len * hh, 0)), l: c.clone().add(V(0, t.len * .3, 0)) }; }
const sideShot = (a, t, side, dist, hgt, g = .35) => { const s = camSide(a, t, side, dist, hgt); setShot(s.p, s.l, g); };
function clearShot(a, t, l, dist, hgt, g) { const d = dirTo(a, t), r = rightOf(d); let best = null, bs = -1;
  [1, -1].forEach(sd => { const p = l.clone().addScaledVector(r, sd * dist).addScaledVector(d, -dist * .2); p.y = l.y + hgt; const sc = Math.min(flat(p).distanceTo(flat(a.root.position)) / a.len, flat(p).distanceTo(flat(t.root.position)) / t.len); if (sc > bs) { bs = sc; best = p; } });
  setShot(best, l.clone(), g); }

// ================= the duel =================
export const F = { on: false, circling: false, c: V(), th: 0, dir: 1, r: 5, t: 0, flip: 6, feint: 3, foe: null, hp: 3, foeHp: 3, pack: null };
const hurt = () => 3 - F.hp;
function circleFrom() { const me = X.me, foe = F.foe; F.c.copy(me.root.position).add(foe.root.position).multiplyScalar(.5); const d = flat(me.root.position).sub(flat(F.c)); F.th = Math.atan2(d.z, d.x); F.r = (me.len * me.root.scale.x * .5 + foe.len * .5 + 3.2) / 2; F.circling = true; }
function circleTargets() { const u = V(Math.cos(F.th), 0, Math.sin(F.th)); return { m: ground(F.c.clone().addScaledVector(u, F.r)), f: ground(F.c.clone().addScaledVector(u, -F.r)), u }; }
const ringPos = d => { const T = circleTargets(); return d === X.me ? T.m : T.f; };
export function fightCam() { const me = X.me, foe = F.pack ? F.target : F.foe; if (!foe) return null; const m = me.root.position, fp = foe.root.position, d = dirTo(me, foe), r = rightOf(d), k = portraitK(), L = me.len * me.root.scale.x;
  const l = m.clone().lerp(fp, .55).add(V(0, Math.max(foe.len * .26, L * .3), 0)); const p0 = m.clone().addScaledVector(d, -L * 1.15).addScaledVector(r, L * .95).add(V(0, L * .8, 0));
  return { p: l.clone().add(p0.sub(l).multiplyScalar(k * (F.pack ? 1.15 : 1))), l }; }
export function updateFight(dt) {
  if (!F.on || !F.circling) return; if (F.pack) return packCircling(dt);
  const me = X.me, foe = F.foe; F.t += dt; F.flip -= dt; F.feint -= dt;
  if (F.flip < 0) { F.flip = 5 + Math.random() * 4; F.pause = .9; F.dir *= -1; sound('growl', .8 + Math.random() * .3); }
  const moving = !(F.pause > 0); if (F.pause > 0) F.pause -= dt;
  const w = (1.7 - hurt() * .25) / F.r; if (moving) F.th += F.dir * w * dt;
  const T = circleTargets(); const k = 1 - Math.exp(-dt * 4);
  [[me, T.m, T.u.clone().negate()], [foe, T.f, T.u]].forEach(([d, p, toOther], i) => {
    const mv = V(-Math.sin(F.th), 0, Math.cos(F.th)).multiplyScalar(F.dir * (i ? -1 : 1));
    d.root.position.lerp(p, k); if (d.off) d.root.position.add(d.off);
    const bodyDir = moving ? toOther.clone().multiplyScalar(.55).addScaledVector(mv, .5) : toOther; d.root.rotation.y = angLerp(d.root.rotation.y, yawOf(bodyDir), Math.min(1, dt * 4));
    const look = wrapA(yawOf(toOther) - d.root.rotation.y); d.add.neckYaw = lerp(d.add.neckYaw || 0, look * .55, Math.min(1, dt * 6)); d.add.headYaw = lerp(d.add.headYaw || 0, look * .35, Math.min(1, dt * 6));
    d.base = moving ? 'walk' : 'idle'; d.speed = moving ? .75 - (d === me ? hurt() * .1 : 0) : 1;
    d.add.neckPitch = lerp(d.add.neckPitch || 0, d === me ? .12 + hurt() * .06 : .18, Math.min(1, dt * 3));
  });
  limp(me, dt);
  if (F.feint < 0) { F.feint = 2.8 + Math.random() * 3; feint(Math.random() < .6 ? foe : me, Math.random() < .6 ? me : foe); }
}
function limp(me, dt) { if (hurt()) { me.add.bodyRoll = Math.sin(F.t * 5.2) * .05 * hurt(); me.add.bodyPitch = Math.sin(F.t * 3.1) * .025 * hurt(); } }
function feint(d, o) { if (d === o) o = d === X.me ? F.foe : X.me; const dir = dirTo(d, o); sound(d === X.me ? 'growl' : 'chomp', d === X.me ? 1.3 : (d.len < 5 ? 1.5 : .8)); d.off = V();
  tween(.55, k => { const e = Math.sin(k * Math.PI); d.off.copy(dir).multiplyScalar(e * .09); d.add.bodyPitch = e * .14; d.add.headPitch = -e * .3; }).then(() => { d.off = null; d.add.bodyPitch = 0; d.add.headPitch = 0; });
  if (o === X.me) { setMood(X.me, 'scared', .8); X.rider.jolt = .5; } }

// ---- Dash's combos (right answers). Hits leave scratches and knock armour off; nothing gets torn off
async function comboBite(a, t) { // lunge, blocked by his armoured head, duck around to the side and bite the neck
  const d0 = dirTo(a, t); setMood(a, 'fierce', 3); sound('growl', .7); X.rider.lean = .25;
  await tween(.22, k => { a.add.neckPitch = .3 * k; a.add.bodyPitch = .15 * k; });
  play(a, 'attack', { speed: 1.4 }); const g1 = glide(a, t.root.position.clone().addScaledVector(d0, -(a.len * .45 + t.len * .25)), .3, 'run', eIn);
  tween(.3, k => { t.add.neckYaw = -.6 * Math.sin(k * Math.PI); t.add.headPitch = .3 * Math.sin(k * Math.PI); });
  await g1; slowmo(.3, .25); sparks(mouth(t)); E.shake = .5; hitReact(a, -1, .8); setMood(t, 'angry');
  await glide(a, a.root.position.clone().addScaledVector(d0, -2.2), .25, 'walk', eOut);
  sideShot(a, t, 1, .8, .15, .3); a.add.neckPitch = .35; a.add.bodyPitch = .22;
  const flank = t.root.position.clone().addScaledVector(rightOf(dirTo(t, a)), -(t.len * .28 + a.len * .25)).addScaledVector(facing(t), t.len * .12);
  face(a, flank); await glide(a, flank, .35, 'run'); face(a, t.B.neck.getWorldPosition(V())); a.add.neckPitch = 0; a.add.bodyPitch = 0;
  const atk = play(a, 'attack', { speed: 1.3, at: .42 }); await atk.hit;
  slowmo(.12, .45); sound('bite'); E.shake = .7; flash(.5); const m = mouth(a);
  X.fx.blood(m, 0, 18, .7); scratch(t, m, t.len * .06); knockPlate(t, rightOf(facing(t))); setMood(t, 'hurt', 1.4); hitReact(t, 1, 1.2); sound('yelp', .8);
  sound('rip'); await tween(.55, k => { a.add.headYaw = Math.sin(k * Math.PI * 6) * .45; a.add.neckYaw = Math.sin(k * Math.PI * 6 + .6) * .25; a.root.position.addScaledVector(dirTo(t, a), .02); });
  a.add.headYaw = a.add.neckYaw = 0; X.fx.dust(mouth(a), 3, .8);
  await wait(.3, true); await glide(a, ringPos(a), .5, 'walk'); freeShot(); X.rider.lean = 0;
}
async function dodgeRip(a, t) { // he charges, Dash dodges, then grabs his armour in its jaws and rips it off
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); sound('roar', .85); sideShot(a, t, -1, .9, .3, .3);
  await tween(.4, k => { t.add.neckPitch = -.5 * Math.sin(k * Math.PI / 2); t.add.headPitch = -.4 * Math.sin(k * Math.PI / 2); });
  t.add.neckPitch = t.add.headPitch = 0; play(t, 'attack', { speed: 1.1 });
  const g = glide(t, a.root.position.clone().addScaledVector(d0, -1 - t.len * .35), .45, 'run', eIn);
  await wait(.2); slowmo(.22, .7, .5); sound('whoosh'); play(a, 'jump', { speed: 1.4 }); const side = rightOf(d0).multiplyScalar(Math.random() < .5 ? 1 : -1);
  const from = a.root.position.clone(); await tween(.4, k => { a.root.position.copy(from).addScaledVector(side, 4.5 * eOut(k)); ground(a.root.position); a.root.position.y += Math.sin(k * Math.PI) * 1.4; X.rider.jolt = .6; });
  sound('chomp', .7); await g; setMood(t, 'angry');
  const plate = t.plates && t.plates.find(q => q.parent && q.parent !== X.scene); const tp = () => plate ? plate.getWorldPosition(V()) : t.B.body.getWorldPosition(V());
  face(a, tp()); setMood(a, 'fierce', 3); await glide(a, tp().clone().addScaledVector(dirTo(t, a), a.len * .45).setY(0), .3, 'run');
  const atk = play(a, 'attack', { speed: 1.3, at: .42 }); await atk.hit;
  sound('bite'); sound('clang'); slowmo(.15, .4); E.shake = .6; setMood(t, 'hurt', 2.5); hitReact(t, 1, 1); clearShot(a, t, tp(), a.len * 1.5, a.len * .3, .25);
  sound('rip'); const back = dirTo(t, a); await tween(.7, k => { a.root.position.addScaledVector(back, .035); ground(a.root.position); a.add.headYaw = Math.sin(k * Math.PI * 7) * .35; t.add.bodyRoll = Math.sin(k * Math.PI) * .2; });
  a.add.headYaw = 0; t.add.bodyRoll = 0;
  const p = knockPlate(t, back); if (!p) scratch(t, tp(), t.len * .07); else { scratch(t, tp(), t.len * .05); }
  slowmo(.15, .5, .4); flash(.6); E.shake = .9; sound('roar', 1.35); X.fx.blood(tp(), 0, 14, .6); X.fx.dust(tp(), 5, 1.2);
  await wait(.8, true); await glide(a, ringPos(a), .5, 'walk'); freeShot();
}
async function finisher(a, t) { // tail sweep to the legs, he stumbles; leap on his back and slice him in two. The halves burst into meat
  const d0 = dirTo(a, t); setMood(a, 'fierce', 5); setMood(t, 'scared', 4); ban('FINISH HIM!', '', 1000); sound('roar', 1.1); sideShot(a, t, 1, 1, .2, .35);
  await glide(a, t.root.position.clone().addScaledVector(d0, -(t.len * .3 + a.len * .3)), .32, 'run');
  sound('whoosh'); const r0 = a.root.rotation.y; a.wave = 0;
  await tween(.42, k => { a.root.rotation.y = r0 + ease(k) * Math.PI * 2; a.add.tailYaw = Math.sin(k * Math.PI) * .9; a.wave = k * 12; });
  a.root.rotation.y = r0; a.add.tailYaw = 0; sound('smash'); E.shake = .7; flash(.4);
  tween(.4, k => { t.add.bodyRoll = .35 * eOut(k); t.add.bodyPitch = .25 * eOut(k); t.root.position.y = X.groundY(t.root.position.x, t.root.position.z) - .7 * eOut(k); }); hitReact(t, -1, 1);
  await wait(.4);
  const tp = t.root.position.clone(); const c0 = tp.clone().add(V(0, t.len * .3, 0)); clearShot(a, t, c0, t.len * 1.1, t.len * .15, .45);
  await tween(.4, k => { a.add.neckPitch = -.5 * Math.sin(k * Math.PI); }); play(a, 'jump', { speed: 1.3 }); sound('whoosh');
  const from = a.root.position.clone(), top = tp.clone().addScaledVector(facing(t), -t.len * .08).add(V(0, t.len * .34, 0));
  await tween(.5, k => { a.root.position.lerpVectors(from, top, eOut(k)); a.root.position.y = lerp(from.y, top.y, k) + Math.sin(k * Math.PI) * 1.6; });
  face(a, tp.clone().addScaledVector(facing(t), t.len)); const atk = play(a, 'attack', { speed: .9, at: .45 }); await atk.hit;
  slowmo(.08, .9, .3); sound('bite'); sound('rip'); E.shake = 1.1; flash(1);
  const cutP = tp.clone().add(V(0, t.len * .3, 0)), n = facing(t).multiplyScalar(.95).add(V(0, .35, 0)).normalize();
  setShot(cutP.clone().addScaledVector(rightOf(facing(t)), t.len * 1.25).addScaledVector(facing(t), -t.len * .3).add(V(0, 1.8, 0)), cutP.clone().add(V(0, -.5, 0)), .6);
  const halves = fx().slice(t, cutP, n); t.alive = false; X.fx.blood(cutP, 0, 30, 1); sound('splat');
  const land = ground(cutP.clone().addScaledVector(facing(t), -a.len * .7).addScaledVector(rightOf(facing(t)), a.len * .5));
  await tween(.6, k => { a.root.position.lerpVectors(top, land, k); a.root.position.y = lerp(top.y, land.y, eIn(k)); });
  await wait(.25, true); sound('pop'); sound('splat', 1.4); X.fx.burst(halves, t.len * .22, Math.round(t.len * .7)); E.shake = .5;
  await wait(.9, true);
}
const fx = () => X.fx;
// ---- the raider's attacks (wrong answers). Each one leaves scratches on Dash
async function bitShake(t, a) {
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); setMood(a, 'scared', 3); sound('roar', .8); sideShot(a, t, 1, .9, .25, .3);
  play(t, 'attack', { speed: 1.1 }); await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .42 + a.len * .12)), .32, 'run', eIn);
  sound('bite'); slowmo(.2, .35); E.shake = .8; flash(.7); X.fx.blood(mouth(t), 0, 14, .6);
  scratch(a, a.B.neck.getWorldPosition(V()).addScaledVector(d0, -a.len * .2), a.len * .06); setMood(a, 'hurt', 2.5); sound('yelp', 1.25);
  const base = a.root.position.clone(), r = rightOf(d0);
  await tween(.8, k => { const s = Math.sin(k * Math.PI * 5) * (1 - k); a.root.position.copy(base).addScaledVector(r, s * 1.2); a.add.bodyRoll = s * .5; t.add.neckYaw = s * .5; X.rider.jolt = 1; });
  t.add.neckYaw = 0; sound('whoosh'); const to = ground(base.clone().addScaledVector(r, 4).addScaledVector(d0, 2));
  await tween(.45, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyRoll = .9 * Math.sin(k * Math.PI); });
  a.add.bodyRoll = 0; X.fx.dust(ground(a.root.position.clone()), 5, 1.5);
  await Promise.all([glide(t, ringPos(t), .6, 'walk'), glide(a, ringPos(a), .7, 'walk')]); freeShot();
}
async function tailSmash(t, a) {
  const d0 = dirTo(t, a); setMood(t, 'fierce', 3); sound('growl', .6); sideShot(a, t, -1, 1, .25, .3);
  await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .5)), .3, 'run');
  const r0 = t.root.rotation.y; sound('whoosh'); t.wave = 0;
  await tween(.5, k => { t.root.rotation.y = r0 + ease(k) * Math.PI * 2; t.add.tailYaw = Math.sin(k * Math.PI) * .8; t.wave = k * 12; });
  t.root.rotation.y = r0; t.add.tailYaw = 0; sound('smash'); slowmo(.25, .4); E.shake = 1; flash(.6);
  const hp = a.B.body.getWorldPosition(V()).addScaledVector(d0, -a.len * .3); X.fx.blood(hp, 0, 10, .5); scratch(a, hp, a.len * .07); setMood(a, 'hurt', 3); sound('yelp', 1.1);
  const hat = loseHat(X.rider, X.scene); if (hat) X.fx.flyPart(hat, d0.clone().multiplyScalar(4).add(V(0, 6, 0)));
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(rightOf(d0), -1).addScaledVector(d0, 4.5));
  await tween(.5, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyRoll = -1.1 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2); X.rider.jolt = 1.6; X.rider.lean = -.6 * k; });
  await wait(.5); X.fx.dust(ground(a.root.position.clone()), 7, 2);
  await tween(.5, k => { a.add.bodyRoll = -1.1 * (1 - eOut(k)); X.rider.lean = -.6 * (1 - k); }); a.add.bodyRoll = 0; X.rider.lean = 0;
  await Promise.all([glide(t, ringPos(t), .6, 'walk'), glide(a, ringPos(a), .6, 'walk')]); freeShot();
}
async function blockHeadbutt(t, a) {
  const d0 = dirTo(a, t); setMood(a, 'fierce', 2); sideShot(a, t, 1, .9, .25, .3);
  play(a, 'attack', { speed: 1.3, at: .42 }); await glide(a, t.root.position.clone().addScaledVector(d0, -(a.len * .5 + t.len * .2)), .3, 'run', eIn);
  sparks(t.plates && t.plates[0] && t.plates[0].parent !== X.scene ? t.plates[0].getWorldPosition(V()) : mouth(a)); slowmo(.25, .3); setMood(a, 'scared', 1.5); setMood(t, 'fierce', 2);
  await tween(.25, k => { t.add.neckPitch = -.4 * k; t.add.headPitch = -.4 * k; });
  sound('smash'); E.shake = .9; flash(.6); await tween(.12, k => { t.add.neckPitch = -.4 + .9 * k; t.add.headPitch = -.4 + .8 * k; });
  const hp = a.B.head.getWorldPosition(V()).addScaledVector(d0, a.len * .2).add(V(0, .3, 0)); X.fx.blood(hp, 0, 8, .5); scratch(a, hp, a.len * .05); setMood(a, 'hurt', 2.5); sound('yelp', 1.3);
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(d0, -5)); hitReact(a, 1, 1.3);
  await tween(.5, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); a.add.bodyPitch = -.3 * Math.sin(k * Math.PI); X.rider.jolt = 1.2; });
  t.add.neckPitch = t.add.headPitch = 0; a.add.bodyPitch = 0; X.fx.dust(ground(a.root.position.clone()), 5, 1.5);
  await Promise.all([glide(t, ringPos(t), .5, 'walk'), glide(a, ringPos(a), .5, 'walk')]); freeShot();
}
// the Adult guard: sickle claws slash the attacker away, so a wrong answer costs nothing (once per fight)
async function guardBlock(a, t) {
  const d0 = dirTo(t, a); setMood(t, 'fierce', 2); sideShot(a, t, 1, .9, .25, .3); play(t, 'attack', { speed: 1.1 });
  await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .5 + a.len * .15)), .3, 'run', eIn);
  play(a, 'jump', { speed: 1.6 }); slowmo(.15, .6, .4); sound('whoosh'); ban('BLOCKED!', 'Sickle claws', 1200); await wait(.2);
  sound('clang'); sound('yelp', .8); flash(.5, '#ffe9a0'); E.shake = .7; scratch(t, mouth(t), t.len * .05); hitReact(t, -1, 1.2);
  await glide(t, ringPos(t), .5, 'walk'); freeShot();
}

// a heavy hit that ends a boss phase: tail whip, he slides back and stumbles
async function knockBack(a, t) {
  const d0 = dirTo(a, t); setMood(a, 'fierce', 2); sideShot(a, t, -1, 1, .3, .3); await glide(a, t.root.position.clone().addScaledVector(d0, -(a.len * a.root.scale.x * .45 + t.len * .2)), .3, 'run');
  sound('whoosh'); const r0 = a.root.rotation.y; await tween(.4, k => { a.root.rotation.y = r0 + ease(k) * Math.PI * 2; a.add.tailYaw = Math.sin(k * Math.PI) * .9; a.wave = k * 12; }); a.root.rotation.y = r0; a.add.tailYaw = 0;
  sound('smash'); E.shake = .9; flash(.5); slowmo(.25, .4); scratch(t, t.B.body.getWorldPosition(V()).addScaledVector(d0, -t.len * .2), t.len * .06); setMood(t, 'hurt', 2); sound('yelp', t.len > 8 ? .7 : 1.1); hitReact(t, 1, 1.3);
  const from = t.root.position.clone(), to = ground(from.clone().addScaledVector(d0, 6)); await tween(.5, k => { t.root.position.lerpVectors(from, to, eOut(k)); ground(t.root.position); t.add.bodyRoll = .4 * Math.sin(k * Math.PI); });
  X.fx.dust(ground(t.root.position.clone()), 6, 2); t.add.bodyRoll = 0; await wait(.4, true); freeShot();
}
// ---- the duel loop. hp = hits to win; keep = carry Dash's leaves over from the last phase; finish = end with the slice. Returns true if you win
export async function duel(foe, { hp = 3, keep = false, finish = true, title } = {}) {
  const me = X.me; F.foe = foe; F.pack = null; F.foeHp = hp; F.on = true; if (!keep) { F.hp = 3; F.guard = X.stage() >= 2; F.fi = 0; } circleFrom();
  X.tags.show(true, title || foe.title || "The King's raider", foe.name, hp); X.tags.pips(F.hp, hp);
  const foeMoves = [bitShake, tailSmash, blockHeadbutt], combos = [comboBite, dodgeRip]; let ci = 0;
  while (F.foeHp > 0 && F.hp > 0) {
    F.circling = true; const ok = await X.ask(); F.circling = false; me.add.neckYaw = me.add.headYaw = foe.add.neckYaw = foe.add.headYaw = 0;
    if (ok) { const dm = X.dmg ? X.dmg(foe) : 1; F.foeHp = Math.max(0, F.foeHp - dm); X.tags.pips(F.hp, F.foeHp); if (dm > 1) ban('SUPER HIT!', 'The right dino for this enemy', 1000); if (F.foeHp === 0) await (finish ? finisher(me, foe) : knockBack(me, foe)); else await combos[ci++ % combos.length](me, foe); }
    else if (F.guard) { F.guard = false; await guardBlock(foe, me); }
    else { F.hp--; X.tags.pips(F.hp, F.foeHp); if (F.hp <= 0) { if (X.useSpare && await X.useSpare()) { F.hp = 1; X.tags.pips(F.hp, F.foeHp); } else break; } await foeMoves[F.fi++ % 3](foe, me); if (F.hp === 1) say('Tops', (X.me.name || 'Dash') + ' is hurt! One leaf left. Read it slowly.', 3000); }
    if (F.foeHp > 0) circleFrom();
  }
  F.on = false; X.tags.show(false);
  if (F.hp <= 0) { await taken([foe]); return false; }
  if (finish) { ban('YOU WIN!', '', 1400); await wait(1, true); }
  return true;
}

// ================= the pack =================
function packCircling(dt) {
  const me = X.me, P = F.pack.filter(r => r.alive); F.t += dt; F.feint -= dt; F.th += dt * .22 * F.dir; F.flip -= dt; if (F.flip < 0) { F.flip = 6 + Math.random() * 4; F.dir *= -1; }
  const c = me.root.position, k = 1 - Math.exp(-dt * 3.5);
  P.forEach((r, i) => { const a = F.th + i / P.length * Math.PI * 2 + (r.jit || 0); const want = ground(c.clone().add(V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(F.r)));
    if (r.fly) want.y += 3 + Math.sin(F.t * 2.6 + i * 2) * 1.2;
    const prev = r.root.position.clone(); r.root.position.lerp(want, k); if (r.off) r.root.position.add(r.off);
    const mv = r.root.position.clone().sub(prev); const sp = mv.length() / Math.max(dt, 1e-3);
    const to = dirTo(r, me); const bd = sp > .6 ? to.clone().multiplyScalar(.5).addScaledVector(mv.normalize(), .6) : to; r.root.rotation.y = angLerp(r.root.rotation.y, yawOf(bd), Math.min(1, dt * 5));
    const look = wrapA(yawOf(to) - r.root.rotation.y); r.add.neckYaw = look * .5; r.add.headYaw = look * .3; r.base = sp > .6 ? 'walk' : 'idle'; r.speed = 1; r.look = me.B.head.getWorldPosition(V()); });
  // Dash turns to face the one he will go for next
  if (F.target && F.target.alive) { const ty = yawOf(dirTo(me, F.target)); me.root.rotation.y = angLerp(me.root.rotation.y, ty, Math.min(1, dt * 3)); me.base = 'idle'; me.add.neckPitch = lerp(me.add.neckPitch || 0, .12 + hurt() * .06, Math.min(1, dt * 3)); me.look = F.target.B.head.getWorldPosition(V()); }
  limp(me, dt);
  if (F.feint < 0) { F.feint = 1.6 + Math.random() * 2.2; const r = P[(Math.random() * P.length) | 0]; if (r) feint(r, me); }
}
const pickTarget = () => { const me = X.me, P = F.pack.filter(r => r.alive); const f = facing(me); P.sort((a, b) => dirTo(me, b).dot(f) - dirTo(me, a).dot(f)); F.target = P[0]; };
// right answers: one raptor down, in one of three ways
async function packKill(a, t, last) {
  const d0 = dirTo(a, t); setMood(a, 'fierce', 3);
  const kind = last ? 'slice' : ['pounce', 'tail', 'slice'][F.kills++ % 3];
  if (kind === 'pounce') { // leap on it, bite, it pops
    sideShot(a, t, 1, 1.1, .5, .3); play(a, 'jump', { speed: 1.3 }); sound('whoosh'); const from = a.root.position.clone(), to = t.root.position.clone().addScaledVector(d0, -a.len * .35);
    await tween(.4, k => { a.root.position.lerpVectors(from, to, eOut(k)); ground(a.root.position); a.root.position.y += Math.sin(k * Math.PI) * 2; X.rider.jolt = .7; });
    const atk = play(a, 'attack', { speed: 1.4, at: .42 }); await atk.hit; sound('bite'); slowmo(.15, .4); E.shake = .7; flash(.4); X.fx.blood(mouth(a), 0, 14, .6); sound('yelp', 1.6); hitReact(t, 1, 1.5);
    await wait(.35); sound('pop'); sound('splat', 1.5); t.alive = false; X.fx.pop(t, 5, t.len * .3); E.shake = .4;
  } else if (kind === 'tail') { // tail whip sends it flying; it lands and pops
    sideShot(a, t, -1, 1.1, .45, .3); await glide(a, t.root.position.clone().addScaledVector(d0, -(a.len * .45)), .25, 'run');
    sound('whoosh'); const r0 = a.root.rotation.y; await tween(.38, k => { a.root.rotation.y = r0 + ease(k) * Math.PI * 2; a.add.tailYaw = Math.sin(k * Math.PI) * .9; a.wave = k * 12; }); a.root.rotation.y = r0; a.add.tailYaw = 0;
    sound('smash'); E.shake = .8; flash(.4); sound('yelp', 1.7); const from = t.root.position.clone(), to = ground(from.clone().addScaledVector(d0, 9).addScaledVector(rightOf(d0), 3)); t.alive = false;
    const sp = t.root.rotation.clone(); await tween(.6, k => { t.root.position.lerpVectors(from, to, k); t.root.position.y = lerp(from.y, to.y, k) + Math.sin(k * Math.PI) * 4; t.root.rotation.set(sp.x + k * 5, sp.y, sp.z + k * 3); });
    sound('pop'); sound('splat', 1.5); X.fx.pop(t, 5, t.len * .3); E.shake = .5;
  } else { // dodge its lunge, slash: it falls in two halves that pop
    sideShot(a, t, 1, 1, .4, .3); play(t, 'attack', { speed: 1.3 }); const g = glide(t, a.root.position.clone().addScaledVector(dirTo(t, a), -1.5), .35, 'run', eIn);
    await wait(.15); slowmo(.2, .6, .5); sound('whoosh'); play(a, 'jump', { speed: 1.5 }); const side = rightOf(d0).multiplyScalar(Math.random() < .5 ? 1 : -1), from = a.root.position.clone();
    await tween(.35, k => { a.root.position.copy(from).addScaledVector(side, 3.5 * eOut(k)); ground(a.root.position); a.root.position.y += Math.sin(k * Math.PI) * 1.2; X.rider.jolt = .6; }); await g;
    face(a, t); const atk = play(a, 'attack', { speed: 1.5, at: .42 }); await atk.hit; sound('rip'); slowmo(.08, .7, .3); flash(.8); E.shake = .8;
    const cutP = t.root.position.clone().add(V(0, t.len * .3, 0)), n = facing(t).multiplyScalar(.9).add(V(0, .4, 0)).normalize(); const halves = X.fx.slice(t, cutP, n); t.alive = false; X.fx.blood(cutP, 0, 18, .7); sound('yelp', 1.7);
    await wait(.7, true); sound('pop'); X.fx.burst(halves, t.len * .25, 3);
  }
  await wait(.4, true); freeShot();
}
// wrong answers: one (sometimes two) of them dart in and bite
async function packBite(a) {
  const P = F.pack.filter(r => r.alive); const n = P.length > 1 && Math.random() < .5 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const t = P[(Math.random() * P.length) | 0]; const d0 = dirTo(t, a); if (i === 0) sideShot(a, t, 1, 1, .5, .3); setMood(t, 'fierce', 2); sound('growl', 1.6);
    const home = t.root.position.clone(); play(t, 'attack', { speed: 1.5, at: .45 }); await glide(t, a.root.position.clone().addScaledVector(d0, -(a.len * .3 + t.len * .3)), .25, 'run', eIn);
    sound('bite'); E.shake = .6; flash(.5); const hp = a.B.body.getWorldPosition(V()).addScaledVector(d0, -a.len * .25).add(V(0, -.3 * i, 0)); X.fx.blood(hp, 0, 8, .4); scratch(a, hp, a.len * .05); setMood(a, 'hurt', 2); sound('yelp', 1.25); hitReact(a, i ? -1 : 1, 1);
    await glide(t, home, .35, 'run', eOut);
  }
  freeShot();
}
export async function pack(raptors, { keep = false, title = 'Sand Raptors', banner = 'PACK BEATEN!' } = {}) {
  const me = X.me; F.pack = raptors; if (!keep) { F.hp = 3; F.guard = X.stage() >= 2; } F.on = true; F.kills = 0; F.th = 0; F.dir = 1; F.flip = 6; F.feint = 2; F.r = me.len * me.root.scale.x * .5 + 5.5;
  raptors.forEach((r, i) => r.jit = (Math.random() - .5) * .3); pickTarget(); F.circling = true;
  X.tags.show(true, title, 'The pack', raptors.length); X.tags.pips(F.hp, raptors.length);
  while (F.hp > 0 && raptors.some(r => r.alive)) {
    pickTarget(); F.circling = true; const ok = await X.ask(); F.circling = false;
    const alive = raptors.filter(r => r.alive);
    if (ok) { await packKill(me, F.target, alive.length === 1); X.tags.pips(F.hp, raptors.filter(r => r.alive).length); }
    else if (F.guard) { F.guard = false; await guardBlock(F.target, me); }
    else { F.hp--; X.tags.pips(F.hp, alive.length); if (F.hp <= 0) { if (X.useSpare && await X.useSpare()) { F.hp = 1; X.tags.pips(F.hp, alive.length); } else break; } await packBite(me); if (F.hp === 1) say('Tops', (X.me.name || 'Dash') + ' is hurt! One leaf left!', 2800); }
  }
  F.on = false; X.tags.show(false); F.pack = null;
  if (F.hp <= 0) { await taken(raptors.filter(r => r.alive)); return false; }
  if (banner) { ban(banner, '', 1400); await wait(1, true); } return true;
}

// ================= losing: knocked down, the ranger thrown off, Dash dragged away =================
async function taken(attackers) {
  const a = X.me, t = attackers[0], d0 = dirTo(t, a), rider = X.rider; setMood(t, 'fierce', 20); setMood(a, 'scared', 3);
  sideShot(a, t, 1, 1.1, .25, .3); sound('roar', t.len < 5 ? 1.4 : .75); play(t, 'attack', { speed: 1 });
  await glide(t, a.root.position.clone().addScaledVector(d0, -(t.len * .45)), .4, 'run', eIn);
  sound('smash'); sound('yelp', 1.2); slowmo(.15, .8, .4); E.shake = 1.2; flash(1);
  const rp = rider.root.getWorldPosition(V()); X.scene.attach(rider.root); rider.mode = 'thrown'; setPose(rider, 'jump', .1);
  const land = ground(rp.clone().addScaledVector(d0, 6).addScaledVector(rightOf(d0), 3)); const rq = rider.root.rotation.clone();
  tween(.9, k => { rider.root.position.lerpVectors(rp, land, k); rider.root.position.y = lerp(rp.y, land.y, k) + Math.sin(k * Math.PI) * 2.2; rider.root.rotation.set(rq.x - k * Math.PI * 1.5, rq.y, rq.z + k * .8); })
    .then(() => { rider.root.rotation.set(-Math.PI / 2, yawOf(d0.clone().negate()), 0); rider.root.position.y = land.y + .25; sound('splat', 1.5); X.fx.dust(land, 6, 1.5); setPose(rider, 'idle', .1); });
  const hat = loseHat(rider, X.scene); if (hat) X.fx.flyPart(hat, d0.clone().multiplyScalar(3).add(V(0, 5, 0)));
  const base = a.root.position.clone(), to = ground(base.clone().addScaledVector(d0, 3.5)); play(a, 'death', { speed: 1.1, hold: true }); setMood(a, 'hurt', 30);
  await tween(.6, k => { a.root.position.lerpVectors(base, to, eOut(k)); ground(a.root.position); }); X.fx.dust(to, 8, 2.5); sound('smash', .7);
  await wait(.8, true);
  const rpos = rider.root.position.clone(), fromD = flat(rpos).sub(flat(a.root.position)).normalize(); setShot(rpos.clone().addScaledVector(fromD, 3).add(V(0, 1.3, 0)), a.root.position.clone().lerp(t.root.position, .5).add(V(0, t.len * .25, 0)), .8);
  await Promise.all(attackers.map((r, i) => glide(r, a.root.position.clone().addScaledVector(rightOf(dirTo(a, rpos)), (i - (attackers.length - 1) / 2) * 3).addScaledVector(dirTo(a, r), r.len * .35), .8, 'walk')));
  attackers.forEach(r => face(r, a.root.position));
  await tween(.6, k => attackers.forEach(r => { r.add.neckPitch = -.8 * Math.sin(k * Math.PI / 2); r.add.headPitch = -.6 * Math.sin(k * Math.PI / 2); })); attackers.forEach(r => play(r, 'attack', { speed: .5 })); sound('roar', t.len < 5 ? 1.3 : .6); E.shake = 1;
  say('Tops', 'NO! Get off him!', 2400); await wait(1.6, true); attackers.forEach(r => { r.add.neckPitch = r.add.headPitch = 0; });
  const away = dirTo(X.FORT || V(0, 0, -200), V(0, 0, 0)).negate(); const aw = flat(X.FORT ? X.FORT.clone().sub(t.root.position) : V(0, 0, -1)).normalize();
  attackers.forEach(r => face(r, r.root.position.clone().add(aw))); t.add.neckPitch = .55; a.root.rotation.y = yawOf(aw.clone().negate()) + .3;
  rider.root.rotation.set(0, yawOf(flat(t.root.position).sub(flat(rpos))), 0); rider.root.position.y = X.groundY(rpos.x, rpos.z); setPose(rider, 'sit', .3);
  const tp0 = t.root.position.clone(), far = tp0.clone().addScaledVector(aw, 10).add(V(0, 1.5, 0)), back = flat(rpos).sub(flat(far)).normalize(); setShot(rpos.clone().addScaledVector(back, 5).add(V(0, 2.6, 0)), far, 1.2);
  say('Tops', 'They\'re taking ' + (X.me.name || 'Dash') + ' to the King\'s cages!', 3800); sound('growl', .6); attackers.forEach(r => { r.base = 'walk'; r.speed = .6; }); const p0s = attackers.map(r => r.root.position.clone());
  await tween(4.5, k => { attackers.forEach((r, i) => { r.root.position.copy(p0s[i]).addScaledVector(aw, k * 14); ground(r.root.position); }); const m = mouth(t); a.root.position.copy(m).addScaledVector(aw, -a.len * .55); ground(a.root.position); });
  ban((X.me.name || 'Dash').toUpperCase() + ' WAS TAKEN!', '', 2400); await wait(2.2, true); void away;
}

// ================= after a win: eat the meat and grow =================
export async function eat(a) {
  setMood(a, 'happy', 8); say('Tops', 'Eat up, ' + (a.name || 'Dash') + '! It makes you stronger!', 2600);
  const meat = X.fx.bits.filter(b => b.meat); if (!meat.length) return;
  const c = V(); meat.forEach(b => c.add(b.m.position)); c.multiplyScalar(1 / meat.length); ground(c);
  face(a, c); await glide(a, c.clone().addScaledVector(dirTo(c, a), a.len * a.root.scale.x * .55), .6, 'walk');
  const sr = rightOf(dirTo(a, c)); setShot(c.clone().addScaledVector(sr, a.len * 1.4).addScaledVector(dirTo(c, a), a.len * .8).add(V(0, 2.6, 0)), c.clone().add(V(0, 1.2, 0)), .4);
  for (let i = 0; i < 2; i++) { const atk = play(a, 'attack', { speed: 1.6, at: .45 }); await atk.hit; sound('chomp'); E.shake = .25; await atk.end; }
  a.add.neckPitch = .3; sound('slurp'); const each = (X.food || .5) / meat.length;
  await X.fx.suck(() => mouth(a), Math.min(2.2, .25 * meat.length + .4), () => { sound('gulp'); X.grow(each); }); a.add.neckPitch = 0;
  await wait(.4, true); setMood(a, 'happy', 2);
}
// size-ups: Hatchling → Young (bone spikes) → Adult (sickle claws: a guard that blocks one wrong answer a fight)
export const STAGES = ['Hatchling', 'Young', 'Adult', 'Titan'];
export const SCALE = [1, 1.28, 1.55, 1.9];
export function addClaws(a) { const out = []; ['BackFootL', 'BackFootR'].forEach(n => { const f = a.root.getObjectByName(n); if (!f) return; const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.ConeGeometry(.09, .55, 5), new THREE.MeshStandardMaterial({ color: 0x241810, roughness: .4, flatShading: true }));
  m.rotation.x = -1.1; m.position.set(0, .25, .2); g.add(m); g.position.copy(f.getWorldPosition(V())); X.scene.add(g); g.updateMatrixWorld(true); f.attach(g); out.push(g); }); return out; }
export function applyStage(a, st) { a.root.scale.setScalar(SCALE[st]); if (st >= 1 && !a.spikes) a.spikes = addSpikes(a, 0xf1e6cc, 9, 1.1, [a.saddleZ, a.len * .13]); if (st >= 2 && !a.claws) a.claws = addClaws(a); }
export async function growUp(a, st) {
  const f = facing(a), ap = a.root.position.clone(); setShot(ap.clone().addScaledVector(f, a.len * 1.6 * SCALE[st]).addScaledVector(rightOf(f), a.len * 1.2 * SCALE[st]).add(V(0, 3, 0)), ap.clone().add(V(0, 3, 0)), .6);
  ban('DASH IS GROWING!', STAGES[st - 1] + ' → ' + STAGES[st], 1800); sound('grow');
  const s0 = a.root.scale.x; for (let i = 0; i < 3; i++) { await tween(.18, k => a.root.scale.setScalar(s0 * (1 + .1 * i / 3) * (1 + Math.sin(k * Math.PI) * .06))); sound('pop'); }
  await tween(.6, k => a.root.scale.setScalar(lerp(s0 * 1.03, SCALE[st], eOut(k))), true); X.fx.ring(ground(a.root.position.clone()).add(V(0, .1, 0)), 0xffd34a);
  await wait(.6, true);
  const L = a.len * a.root.scale.x; setShot(a.root.position.clone().addScaledVector(rightOf(f), L * 1.05).addScaledVector(f, -L * .15).add(V(0, L * .5, 0)), a.root.position.clone().add(V(0, L * .2, 0)), .4);
  if (st === 1) { ban('NEW!', 'Bone spikes', 1500); sound('spike'); const sp = addSpikes(a, 0xf1e6cc, 9, 1.1, [a.saddleZ, a.len * .13]); a.spikes = sp; sp.forEach(s => { s.userData.s0 = s.scale.clone(); s.scale.multiplyScalar(.01); });
    for (const s of sp) { await tween(.09, k => s.scale.copy(s.userData.s0).multiplyScalar(Math.max(.01, k * 1.2))); s.scale.copy(s.userData.s0); sound('pop'); } }
  if (st === 2) { ban('NEW!', 'Sickle claws: they block one wrong answer every fight!', 2600); sound('spike'); a.claws = addClaws(a); a.claws.forEach(c => { const s0c = c.scale.clone(); tween(.4, k => c.scale.copy(s0c).multiplyScalar(Math.max(.01, k))); }); await wait(1.2, true); }
  await tween(.5, k => { a.add.neckPitch = -.6 * Math.sin(k * Math.PI); }); play(a, 'attack', { speed: .7 }); sound('roar', 1.3); setMood(a, 'proud', 3); X.rider.jolt = .6;
  await wait(1.4, true);
}

// ================= break the cage: one question per lock, then the babies run home =================
export async function breakCage(cage, captives) {
  const a = X.me; const fr = cage.front(); ground(fr); face(a, fr); await glide(a, fr, 1.1, 'walk'); face(a, cage.inside());
  const ins = cage.inside(); const out = dirTo(ins, fr), mid = fr.clone().lerp(ins, .5); const cp = [1, -1].map(sd => mid.clone().addScaledVector(rightOf(out), sd * 11).addScaledVector(out, 3).add(V(0, 5, 0))).sort((p, q) => q.distanceTo(CAM.p) - p.distanceTo(CAM.p))[1]; setShot(cp, mid.clone().add(V(0, 1.6, 0)), .6);
  captives.forEach(c => { setMood(c, 'scared'); c.look = a.B.head.getWorldPosition(V()); });
  await say('Tops', captives.length > 1 ? 'Babies from the valley! Break the locks!' : 'A baby from the valley! Break the locks!', 2600);
  for (let i = 0; i < cage.locks.length; i++) {
    let ok = false; while (!ok) { ok = await X.ask({ title: 'Break lock ' + (i + 1) + ' of ' + cage.locks.length }); if (!ok) { sound('clang'); E.shake = .3; say('Tops', 'It held! Try another one.', 1800); } }
    const atk = play(a, 'attack', { speed: 1.5, at: .42 }); await atk.hit; sound('clang'); sound('smash', 1.4); E.shake = .5; flash(.4, '#ffe9a0');
    const l = cage.locks[i]; X.scene.attach(l); X.fx.flyPart(l, dirTo(ins, a).multiplyScalar(4).add(V(0, 6, 0)));
  }
  sound('grow'); await tween(.8, k => cage.open(eOut(k))); captives.forEach(c => { setMood(c, 'happy', 6); });
  for (const c of captives) { const out = ground(cage.front().clone().addScaledVector(rightOf(dirTo(ins, a)), (captives.indexOf(c) - (captives.length - 1) / 2) * 2.5)); face(c, out);
    play(c, 'jump', { speed: 1.2 }); glide(c, out, .9, 'walk'); }
  await wait(1, true); captives.forEach(c => { face(c, a); c.look = a.B.head.getWorldPosition(V()); }); sound('pop', 1); say('Tops', 'They\'re free! Off home to the islands, little ones!', 2600);
  captives.forEach(c => { c.add.headPitch = .3; }); await tween(.6, k => captives.forEach(c => { c.add.headPitch = Math.sin(k * Math.PI * 4) * .3; }));
  // they run off south, toward the valley
  const home = X.HOME; captives.forEach(c => { face(c, home); c.base = 'run'; c.speed = 1.2; });
  const p0 = captives.map(c => c.root.position.clone()); await tween(2.4, k => captives.forEach((c, i) => { c.root.position.copy(p0[i]).addScaledVector(dirTo(p0[i], home), k * 26); ground(c.root.position); }), true);
  captives.forEach(c => { c.root.visible = false; }); freeShot();
}
