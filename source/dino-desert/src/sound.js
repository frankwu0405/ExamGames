// Every sound is made in the browser: roars, bites, rips, gulps.
let A = null, master = null, noiseBuf = null;
function ctx() {
  if (A) return A; try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  master = A.createDynamicsCompressor(); master.connect(A.destination); const g = A.createGain(); g.gain.value = .9; g.connect(master); master.inG = g;
  noiseBuf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return A;
}
const out = () => master.inG;
function noise(t, dur, { f = 1000, q = 1, type = 'bandpass', g = .6, f2 } = {}) {
  const s = A.createBufferSource(); s.buffer = noiseBuf; const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  const gn = A.createGain(); gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t, Math.random()); s.stop(t + dur + .05);
}
function tone(t, dur, f1, f2, { type = 'sine', g = .4, attack = .005 } = {}) {
  const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  const gn = A.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + attack); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn); gn.connect(out()); o.start(t); o.stop(t + dur + .05);
}
function growl(t, dur, base, g = .5) { // a rough, buzzing voice
  const o = A.createOscillator(), o2 = A.createOscillator(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.setValueAtTime(base * 1.3, t); o.frequency.exponentialRampToValueAtTime(base * .7, t + dur); o2.frequency.setValueAtTime(base * .5, t); o2.frequency.exponentialRampToValueAtTime(base * .35, t + dur);
  const lfo = A.createOscillator(), lg = A.createGain(); lfo.frequency.value = 28; lg.gain.value = base * .35; lfo.connect(lg); lg.connect(o.frequency);
  const ws = A.createWaveShaper(); const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 4); } ws.curve = c;
  const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(1400, t); fl.frequency.exponentialRampToValueAtTime(500, t + dur);
  const gn = A.createGain(); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .08); gn.gain.setValueAtTime(g, t + dur * .6); gn.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(ws); o2.connect(ws); ws.connect(fl); fl.connect(gn); gn.connect(out()); [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + .05); });
  noise(t, dur, { f: 700, q: .7, g: g * .5, f2: 300 });
}
export function sound(name, pitch = 1) {
  if (!ctx()) return; if (A.state === 'suspended') A.resume(); const t = A.currentTime + .01, p = pitch;
  switch (name) {
    case 'start': tone(t, .25, 300, 600, { type: 'square', g: .15 }); tone(t + .12, .3, 450, 900, { type: 'square', g: .15 }); break;
    case 'roar': growl(t, 1.4 / p, 140 * p, .55); break;
    case 'growl': growl(t, .6, 90 * p, .3); break;
    case 'bite': noise(t, .09, { f: 2400, q: 1.2, g: .9 }); tone(t, .18, 160, 45, { g: .7 }); noise(t + .03, .25, { f: 600, q: .6, g: .6, f2: 200 }); break;
    case 'chomp': noise(t, .07, { f: 1800, q: 1.5, g: .6 }); tone(t, .12, 130, 50, { g: .5 }); break;
    case 'rip': noise(t, .55, { f: 3000, q: .9, g: .7, f2: 400 }); noise(t + .1, .5, { f: 900, q: 2, g: .5, f2: 150 }); break;
    case 'splat': noise(t, .35, { f: 400, q: .6, g: .8, f2: 120 }); tone(t, .3, 90, 35, { g: .6 }); break;
    case 'smash': noise(t, .2, { f: 1200, q: .5, g: .9 }); tone(t, .3, 110, 40, { g: .8, type: 'triangle' }); break;
    case 'whoosh': noise(t, .35, { f: 400, q: 2, g: .5, f2: 2600 }); break;
    case 'clang': tone(t, .5, 900, 860, { type: 'triangle', g: .3 }); tone(t, .4, 1430, 1400, { type: 'sine', g: .2 }); noise(t, .05, { f: 5000, g: .3 }); break;
    case 'yelp': tone(t, .28, 900 * p, 380 * p, { type: 'sawtooth', g: .18 }); break;
    case 'gulp': tone(t, .14, 240, 90, { g: .55 }); tone(t + .16, .14, 200, 80, { g: .45 }); break;
    case 'slurp': noise(t, 1.2, { f: 500, q: 4, g: .35, f2: 1500 }); break;
    case 'grow': [0, 4, 7, 12, 16].forEach((s, i) => tone(t + i * .09, .3, 330 * Math.pow(2, s / 12), 340 * Math.pow(2, s / 12), { type: 'square', g: .12 })); break;
    case 'spot': tone(t, .12, 1200, 1500, { type: 'square', g: .16 }); tone(t + .1, .35, 1500, 1500, { type: 'square', g: .14 }); break;
    case 'horn': [[0, 147], [.55, 196], [1.1, 147]].forEach(([d, f]) => { tone(t + d, .6, f, f * .98, { type: 'sawtooth', g: .22, attack: .08 }); tone(t + d, .6, f * 2, f * 1.96, { type: 'triangle', g: .1, attack: .08 }); }); break;
    case 'whistle': tone(t, .18, 1700, 2600, { g: .18 }); tone(t + .25, .35, 2600, 1500, { g: .18 }); break;
    case 'chain': for (let i = 0; i < 4; i++) { tone(t + i * .06, .18, 1300 + Math.random() * 400, 1200, { type: 'triangle', g: .14 }); } noise(t, .25, { f: 4000, q: 2, g: .2 }); break;
    case 'pop': tone(t, .09, 500, 900, { g: .2 }); break;
    case 'spike': noise(t, .12, { f: 3500, q: 3, g: .4 }); break;
    case 'right': tone(t, .12, 660, 660, { type: 'square', g: .12 }); tone(t + .1, .2, 990, 990, { type: 'square', g: .12 }); break;
    case 'wrong': tone(t, .3, 220, 140, { type: 'sawtooth', g: .12 }); break;
    case 'quake': noise(t, 1.6, { f: 90, q: .5, g: 1, type: 'lowpass' }); tone(t, 1.5, 50, 30, { g: .7 }); break;
  }
}
