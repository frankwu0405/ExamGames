const fs=require('fs'),assert=require('assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errors.push(e.message);});
let html=fs.readFileSync(__dirname+'/index.html','utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{const f=src.split('?')[0];return fs.existsSync(__dirname+'/'+f)?'<script>Object.defineProperty(document.currentScript,"src",{value:'+JSON.stringify(new URL(src,'https://example.org/MetalBug/').href)+'});'+fs.readFileSync(__dirname+'/'+f,'utf8')+'</script>':'';});
let micStarts=0,fetches=0;
const dom=new JSDOM(html,{url:'https://example.org/MetalBug/?preview=8&test',runScripts:'dangerously',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){
 const timeout=w.setTimeout.bind(w);w.setTimeout=(fn,ms,...args)=>timeout(fn,ms<=3000?0:ms,...args);
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==='createImageData'?((a,b)=>({data:new Uint8ClampedArray(a*b*4)})):k==='measureText'?(()=>({width:10})):()=>{}});
 w.fetch=()=>{fetches++;throw Error('Preview cannot access cloud');};w.SpeechRecognition=class{constructor(){micStarts++;throw Error('Episode 8 must never instantiate recognition');}};
 w.speechSynthesis={cancel(){},getVoices(){return[]},speak(u){u.onend?.()}};w.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 w.localStorage.setItem('gate8-students','{"active":"existing","students":[]}');
}});
(async()=>{await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window,ev=x=>w.eval(x),tick=()=>new Promise(r=>setTimeout(r,8));
const click=text=>{const b=[...w.document.querySelectorAll('#play button')].find(b=>b.textContent===text);assert(b,'Missing '+text+' :: '+w.document.querySelector('#play').textContent);assert(!b.disabled,'Disabled '+text);b.click();};
assert.equal(errors.length,0,errors.join('\n'));assert(ev('E8.active()'));assert(w.document.querySelector('.e8preview'));assert.equal(ev('S.parts'),0);
// Every source sentence must produce real, unique decoding contrasts.
const missing=[];for(const text of ev('BANK.flat().concat(FINALE)')){
 ev('S.e8Touch={version:1,next:1,pending:null,results:{}}');ev(`E8.readOne({t:${JSON.stringify(text)}},0)`);const t=ev('S.e8Touch.pending');assert.equal(t.mode,'decode');if(new Set(t.options).size!==3)missing.push(text);assert(t.options.includes(text));
}
assert.deepEqual(missing,[]);
// Phrase boundaries preserve noun groups instead of splitting at fixed word counts.
ev('S.e8Touch={version:1,next:2,pending:null,results:{}};E8.readOne({t:"Kip turns the dirty bug over."},0)');assert(ev('S.e8Touch.pending.parts.includes("the dirty bug")'));
// Partial construction, assisted hint and an error all survive progress restoration.
ev('S.e8Touch={version:1,next:2,pending:null,results:{}}');ev('E8.readOne({t:"A bright light shines out of the bug."},0)');let t=ev('S.e8Touch.pending');click(t.parts[0]);click('Show message');const old=ev('JSON.stringify(S.e8Touch.pending)');ev('applyProgress(JSON.parse(JSON.stringify(S)))');ev('E8.readOne({t:"A bright light shines out of the bug."},0)');assert.equal(ev('JSON.stringify(S.e8Touch.pending)'),old);
t=ev('S.e8Touch.pending');for(let i=t.selected.length;i<t.parts.length;i++)click(t.parts[i]);const before=ev('S.parts');click('Continue ▸');assert(ev('S.e8Touch.results.bright.assisted')===1);assert.equal(ev('S.parts'),before+1);
// Replaying an existing checkpoint does not ask again or pay twice.
ev('checkpointCursor=0;replayUntil=S.checkpoint.events.length');const paid=ev('S.parts');await ev('readOne({t:"A bright light shines out of the bug."},0)');assert.equal(ev('S.parts'),paid);
// Original voice-era event values are accepted without changing student data.
ev('S.checkpoint={chapter:0,events:[{key:"line:Finn hides in a dirty shed.",value:{clean:true}}]};checkpointCursor=0;replayUntil=1');const wallet=ev('S.parts');assert.equal((await ev('readOne({t:"Finn hides in a dirty shed."},0)')).clean,true);assert.equal(ev('S.parts'),wallet);
// Multi-evidence decisions retain corrections and original scene callbacks.
ev('S.checkpoint={chapter:0,events:[]};checkpointCursor=0;replayUntil=0;var e8Good=0,e8Bad=0;var choiceDone=choose({ask:"Reasons",need:2,opts:[{t:"A reason",ok:1},{t:"Another reason",ok:1},{t:"Only true",why:"True, but not a reason."}],good:async()=>{e8Good++},bad:async()=>{e8Bad++}})');
click('Only true');click('Use this clue ▸');await tick();assert(w.document.querySelector('.e8notice').textContent.includes('not a reason'));click('A reason');click('Use this clue ▸');await tick();click('Another reason');click('Use this clue ▸');await ev('choiceDone');assert.equal(ev('e8Good'),2);assert.equal(ev('e8Bad'),1);
// Full original Episode 8 flow, including all scene puzzles and the finale.
ev('title();S.ch=0;S.earned=[];S.parts=0;S.stats={};S.checkpoint=null;delete S.e8Touch;startChapter(0)');
const answers=new Set(['Kip opens his box of tools.','Kip bends the thin wings back.','Kip pushes in the short wire.','Kip taps the bug three times.','The bug wakes up because Kip taps it.','It flies up and turns in a happy circle.','Hello again, Finn.','This little bug can talk to the Watcher ships.','Keep it close. You will need it soon.','It can talk to the ships? Wow.','Hurry. Show me the red dot.','Finn has seen the man before.','The empty space shows a machine was here.','Vex took the machine.','The man drew Finn, Kip and the dog.','The man put the red dot on the map long ago.','The man helped them all this time.']);
const modes=new Set();let deliberate=false,finished=false;
for(let step=0;step<1200;step++){
 await tick();const root=w.document.querySelector('.e8touch'),pending=ev('S.e8Touch?.pending');
 if(root&&pending){modes.add(pending.mode);if(!pending.solved){
   if(pending.mode==='decode'&&!pending.heard&&!pending.assisted){click('◖ Hear message');continue;}
   if(!deliberate&&pending.mode==='gap'){click(pending.options.find(o=>o!==pending.word));deliberate=true;continue;}
   if(pending.mode==='build')click(pending.parts[pending.selected.length]);else click(pending.mode==='decode'?pending.text:pending.mode==='spell'?pending.team:pending.word);
  }else click(pending.card?'Keep caption ▸':'Continue ▸');continue;}
 const choices=[...w.document.querySelectorAll('.e8clue:not(:disabled)')];if(choices.length){const use=[...w.document.querySelectorAll('#play button')].find(b=>b.textContent==='Use this clue ▸');if(!use.disabled)use.click();else{const correct=choices.find(b=>answers.has(b.textContent));assert(correct,'No expected evidence: '+choices.map(b=>b.textContent));correct.click();}continue;}
 const jump=[...w.document.querySelectorAll('#play button')].find(b=>b.textContent==='TEST · jump to next clue');if(jump){jump.click();continue;}
 const order=w.document.querySelector('.ord');if(order){const next=ev('CARDS').find(c=>![...order.querySelectorAll('.c')].some(d=>d.querySelector('b')&&d.querySelector('img')?.getAttribute('src')===ev('CARD['+JSON.stringify(c)+']')));if(next){const img=[...order.querySelectorAll('img')].find(im=>im.getAttribute('src')===ev('CARD['+JSON.stringify(next)+']'));assert(img);img.closest('.c').click();}continue;}
 const go=[...w.document.querySelectorAll('#play .go:not(:disabled)')].find(b=>b.textContent!=='Use this clue ▸');if(go){if(go.textContent==='Back to start'){finished=true;go.click();await tick();break;}go.click();}
}
assert(finished,'Flow stuck: '+w.document.querySelector('#play').textContent);assert.equal(ev('S.earned.length'),4);assert.deepEqual([...modes].sort(),['build','decode','gap','spell']);assert(deliberate);assert.equal(ev('E8ON'),false);assert.equal(micStarts,0);assert.equal(fetches,0);assert.equal(w.localStorage.getItem('gate8-students'),'{"active":"existing","students":[]}');assert.equal(errors.length,0,errors.join('\n'));
ev('startEp10()');assert(!ev('E8.active()'));assert(w.document.querySelector('.e10paper'));ev('title();startEp11()');assert(!ev('E8.active()'));assert(w.document.querySelector('.e11story'));
console.log('PASS: every source contrast, all four touch modes, real mistakes, assisted/partial-save restore, voice-era checkpoint compatibility, rewards, original multi-clue callbacks, complete four-part investigation and finale, no microphone/cloud access, and Episode 10/11 routing.');w.close();})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1;});
