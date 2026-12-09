const fs=require('fs'),assert=require('assert/strict');
const {JSDOM}=require('jsdom');
const dom=new JSDOM('<button id="mute"></button><div id="world"></div><div id="host"></div>',{runScripts:'outside-only'});
const w=dom.window,ev=s=>require('vm').runInContext(s,dom.getInternalVMContext());let now=0,next=0,musicStops=0;const timers=new Map(),sources=[],graph=[];
w.setTimeout=(fn,delay)=>{const id=++next;timers.set(id,{fn,at:now+delay});return id;};w.clearTimeout=id=>timers.delete(id);
function tick(ms){const end=now+ms;for(;;){const due=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!due)break;now=due[1].at;timers.delete(due[0]);due[1].fn();}now=end;}
function node(source=false){const n={disconnected:false,stopped:false,connect(){},disconnect(){this.disconnected=true;},start(){this.started=true;},stop(){this.stopped=true;},frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}}};graph.push(n);if(source)sources.push(n);return n;}
w.AudioContext=class{constructor(){this.sampleRate=100;this.destination={};}get currentTime(){return now/1000;}resume(){}createGain(){return node();}createOscillator(){return node(true);}createBufferSource(){return node(true);}createBiquadFilter(){return node();}createBuffer(c,n){return {getChannelData:()=>new Float32Array(n)};}};
ev(`var S={muted:false,e11:{ch:0,step:0,receipts:{},correct:7},parts:42};var E11ON=true,e11Speaking=false,IW=1360,IH=765;const world=document.querySelector('#world');function el(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e;}function e11Save(){throw Error('Effects must not write learner progress');}`);
w.Snd={music(value){assert.equal(value,false);musicStops++;}};
ev(fs.readFileSync(__dirname+'/ep11-data.js','utf8'));
ev(fs.readFileSync(__dirname+'/ep11-effects.js','utf8'));
const fx=ev('E11FX'),snapshot=ev('JSON.stringify(S)');
const expected=['fleet','standoff','impact','armor','recoil','release','portal','crossing','forest','steps','reveal','memory','chase','reach','bite','shutdown'];assert.equal(Object.keys(fx.events).length,16);fx.unlock();
for(let ch=0;ch<4;ch++)for(let beat=0;beat<4;beat++){
 const before=sources.length,replay=fx.attach(ch,beat),layer=w.document.querySelector('.fx11world');assert.equal(layer.dataset.effect,expected[ch*4+beat]);assert.equal(layer.parentNode.id,'world');assert(layer.querySelector('.fx11panel').children.length);assert(layer.classList.contains('awaiting'));
 const rect=ev(`E11_RECTS[${ch}][${beat}]`),panel=layer.firstChild;assert.equal(parseFloat(panel.style.left),rect[0]*100);assert.equal(parseFloat(panel.style.width),rect[2]*100);
 tick(1149);assert.equal(sources.length,before);tick(1);assert(layer.classList.contains('playing'));assert(sources.length>before,'Sound missing: '+layer.dataset.effect);
 tick(2800);assert(layer.classList.contains('settled'));assert(sources.slice(before).every(s=>s.stopped&&s.disconnected));
 replay();assert(!layer.isConnected);assert(w.document.querySelector('.fx11layer.awaiting'));tick(1150);assert(w.document.querySelector('.fx11layer.playing'));
}
assert.equal(ev('JSON.stringify(S)'),snapshot);
// Rapid navigation cancels both the unstarted effect and all scheduled sources.
fx.clear();const before=sources.length;fx.attach(0,2);tick(700);fx.attach(2,3);tick(450);assert.equal(sources.length,before);tick(700);assert.equal(w.document.querySelector('.playing').dataset.effect,'memory');const old=sources.slice(before);assert(old.length);fx.attach(3,0);assert(old.every(s=>s.stopped&&s.disconnected));tick(1150);tick(1000);assert.equal(w.document.querySelector('.playing').dataset.effect,'chase');tick(1200);assert(w.document.querySelector('.settled'));
// A discarded settling callback must never silence the next scene's sound.
fx.attach(0,2);tick(1150);tick(1000);fx.attach(1,2);tick(1800);assert.equal(w.document.querySelector('.playing').dataset.effect,'portal');assert(sources.some(s=>!s.stopped&&!s.disconnected));
// Narration cancels active audio, and a pending effect stays silent during speech.
fx.silence();assert(sources.every(s=>s.stopped||s.disconnected));ev('e11Speaking=true');const speaking=sources.length;fx.attach(2,0);tick(1150);assert.equal(sources.length,speaking);ev('e11Speaking=false');
// Mute stops already scheduled sounds, and unmuting does not resurrect them.
fx.attach(3,2);tick(1150);ev('S.muted=true');w.document.querySelector('#mute').click();assert(sources.every(s=>s.stopped||s.disconnected));const muted=sources.length;fx.attach(3,3);tick(1150);assert.equal(sources.length,muted);ev('S.muted=false');w.document.querySelector('#mute').click();tick(500);assert.equal(sources.length,muted);
// Local ending overlays replay and cancel just like the story-world overlay.
const host=w.document.querySelector('#host');fx.attach(3,2,host);assert.equal(host.querySelectorAll('.fx11layer').length,1);tick(50);assert(host.querySelector('.playing'));fx.attach(3,3,host);assert.equal(host.querySelectorAll('.fx11layer').length,1);tick(50);assert(host.querySelector('.fx11tv'));fx.clear();assert(!w.document.querySelector('.fx11layer'));assert.equal(timers.size,0);assert(sources.every(s=>s.stopped||s.disconnected));
// Ended sources release their gain/filter chains before a later navigation.
fx.attach(0,2);tick(1150);const active=sources.filter(s=>!s.stopped&&!s.disconnected);active.forEach(s=>s.onended());assert(active.every(s=>s.disconnected));fx.clear();
ev('E11ON=false');assert.equal(fx.attach(0,0),null);assert.equal(timers.size,0);assert(musicStops>=16);
console.log('PASS: all 16 pan visuals/sounds; timed start, revisit/replay, fast navigation, stale callback and source cancellation, narration, mute, ending overlays, audio graph cleanup, and no progress/reward writes.');w.close();
