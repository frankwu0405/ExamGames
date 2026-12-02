const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {JSDOM}=require('jsdom');
const script=fs.readFileSync(__dirname+'/ep10.js','utf8'),phon=fs.readFileSync(__dirname+'/ep10-phonics.js','utf8');
function harness(progress,hold=false){const dom=new JSDOM('<body><div id="world"></div><div id="bezel"></div><div id="ret"></div><div id="curtain"></div><div id="tray"></div><div id="play"></div></body>',{runScripts:'outside-only'});const w=dom.window;let pending=null;const spoken=[];
Object.assign(w,{S:{parts:10,e10:progress},E9ON:false,RUN:0,trayEpisode:8,IW:2576,IH:1438,SHOT:{},CARD:{},pgs:Array.from({length:8},()=>w.document.createElement('img')),stage:w.document.createElement('div'),world:w.document.querySelector('#world'),bez:w.document.querySelector('#bezel'),play:w.document.querySelector('#play'),micBtn:w.document.createElement('button'),partsEl:w.document.createElement('div'),Mic:{off(){},on(){throw Error('Microphone must not start');}},Snd:{theme(){},music(){},setMuted(){}},$:s=>w.document.querySelector(s),renderTray(){},save(){},stageH(){},cam(){},cap(){},setStatic(){},burst(){},sfx(){},zoomCard(){},title(){},cardEl(){return w.document.createElement('div');},shuffle:a=>a.slice().reverse(),el:(tag,cls='',txt='')=>{const n=w.document.createElement(tag);n.className=cls;n.textContent=txt;return n;}});
w.SpeechSynthesisUtterance=function(text){this.text=text;};w.speechSynthesis={cancel(){},getVoices:()=>[{lang:'en-US',name:'Test'}],speak(u){spoken.push(u.text);if(hold)pending=u;else u.onend?.();}};
w.Audio=function(){this.pause=()=>{};this.play=()=>{this.onended?.();return Promise.resolve();};};
w.partsEl.append(w.document.createElement('i'),w.document.createElement('span'));w.setTimeout=(fn,ms)=>{if(ms<1000)fn();return 1;};w.eval(phon+'\nwindow.cfgs=E10_PHONICS;window.data=E10_SENTENCES;window.shape=e10SentenceShape;window.makeItems=e10SentenceItems;window.banks=E10_SENTENCE_SETS;');w.eval(script+'\nwindow.targets=E10_TARGETS;');w.startEp10();return {w,dom,spoken,finish:()=>pending.onend?.(),fail:()=>pending.onerror?.()};}
const button=(w,text)=>[...w.play.querySelectorAll('button')].find(b=>b.textContent===text&&!b.disabled),active=w=>Object.values(w.S.e10.tasks).find(t=>t._active&&!t.done);
// Every distractor changes only one or two words within a correct phrase.
const bank=harness(),bw=bank.w;
assert.equal(bw.banks.length,2);assert.equal(new Set(bw.banks.flat(2).map(x=>x.s)).size,64);for(const b of bw.banks[1].flat())for(const a of bw.banks[0].flat())if(a.gap===b.gap)assert.notEqual([...a.no].sort().join('|'),[...b.no].sort().join('|'),'shared words need new distractors');
for(const original of bw.banks.flat(2)){
 const shaped=bw.shape({...original},'soundBuild');assert(shaped.extras.length>=1&&shaped.extras.length<=2);
 for(const wrong of shaped.extras)assert(shaped.parts.some(right=>{const a=right.split(' '),b=wrong.split(' ');const n=a.filter((v,i)=>v!==b[i]).length;return a.length===b.length&&n>=1&&n<=2;}));
 const printed=bw.shape({...original},'build');assert(printed.extras.length>=1);assert(printed.extras.every(word=>original.no.some(alt=>alt.split(' ').includes(word))));
}
for(let ch=0;ch<4;ch++)for(const mode of ['gap','sound','build','soundBuild','mixed'])assert.equal(bw.makeItems(ch,mode).length,5);
const finalSet=bw.makeItems(3,'mixed',true);assert.equal(finalSet.length,5);assert.equal(new Set(finalSet.map(x=>x.pattern)).size,4);bank.dom.window.close();
// Replay alternates complete sentence banks and preserves the bank on resume.
const alternate=harness({ch:4,step:2,phonicsVersion:2,phonicsSet:0,complete:true,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0});const aw=alternate.w;
for(const expected of [1,0,1]){button(aw,'Replay mission ↻').click();assert.equal(aw.S.e10.phonicsSet,expected);for(let ch=0;ch<4;ch++){
 const qs=aw.makeItems(ch,'mixed');assert.equal(qs.length,5);const allowed=new Set(aw.banks[expected].flat().map(x=>x.s));assert(qs.every(x=>x.setId===expected&&allowed.has(x.s)));}
 aw.S.e10.ch=4;aw.S.e10.step=2;aw.S.e10.complete=true;aw.e10Render();}
alternate.dom.window.close();
// Drive every exercise direction in the second bank, including the final mix.
for(const [ch,step] of [[0,5],[0,6],[1,6],[1,7],[2,6],[2,7],[3,7],[3,8],[4,1]]){
 const second=harness({ch,step,phonicsVersion:2,phonicsSet:1,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0});const sw=second.w,st=active(sw);let taps=0;
 assert(st.queue.every(x=>x.setId===1));const originalQueue=JSON.parse(JSON.stringify(st.queue));
 while(!st.done&&taps++<120){const item=st.queue[st.index],audioBox=['sound','soundBuild'].includes(item.format),building=['build','soundBuild'].includes(item.format),expected=building?item.parts:[item.gap];
  if(!audioBox&&!st.promptHeard){button(sw,'◖ Listen').click();continue;}
  if(st.selection.length<expected.length){const text=expected[st.selection.length],option=st.options.find(o=>o.text===text&&!st.selection.includes(o.id)),index=st.options.indexOf(option);
   if(audioBox){if(!st.heard.includes(option.id)){sw.play.querySelectorAll('.p10audioListen')[index].click();continue;}sw.play.querySelectorAll('.p10choose')[index].click();}
   else [...sw.play.querySelectorAll('.p10tile')].find(b=>b.textContent===text&&!b.disabled).click();
   if(taps===3){const copy=harness(JSON.parse(JSON.stringify(sw.S.e10)));assert.equal(copy.w.S.e10.phonicsSet,1);assert.deepEqual(JSON.parse(JSON.stringify(active(copy.w).queue)),originalQueue);assert.deepEqual(JSON.parse(JSON.stringify(active(copy.w).selection)),JSON.parse(JSON.stringify(st.selection)));copy.dom.window.close();}
   continue;
  }button(sw,'Connect ▸').click();
 }
 assert(st.done);assert.equal(st.mistakes,0);assert(taps<120);second.dom.window.close();
}
// Shorten an old ten-question round without losing its current correct tiles.
const source=JSON.parse(JSON.stringify({s:'His long black coat sweeps the floor.',gap:'coat',no:['cot','cut'],word:'coat'}));
const words=source.s.replace(/[.!?]$/,'').split(' '),oldQueue=Array.from({length:10},(_,id)=>({...source,id,format:'build',parts:words,extras:['near','opens']}));
const oldTask={queue:oldQueue,index:1,part:0,selection:[0,1],options:[...words,'near','opens'].map((text,id)=>({text,id})),mistakes:0,retry:{},done:false};
const upgrade=harness({ch:0,step:6,phonicsVersion:2,earned:[],paid:{},tasks:{'phon.0.build':oldTask},words:{},misses:0,correct:0});const ut=active(upgrade.w);assert.equal(ut.queue.length,6);assert.equal(ut.index,1);assert.deepEqual(JSON.parse(JSON.stringify(ut.selection)),[0,1]);assert(!ut.options.some(o=>['near','opens'].includes(o.text)));assert.equal(ut.optionBankVersion,2);upgrade.dom.window.close();
// Playback completion is required, and a failure has no scoring side effects.
const audio=harness({ch:0,step:5,phonicsVersion:2,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0},true);let w=audio.w;
let t=active(w);assert(t);assert([...w.play.querySelectorAll('.p10tile')].every(b=>b.disabled));button(w,'◖ Listen').click();audio.fail();assert.equal(w.S.e10.misses,0);assert([...w.play.querySelectorAll('.p10tile')].every(b=>b.disabled));button(w,'◖ Listen').click();audio.finish();assert([...w.play.querySelectorAll('.p10tile')].some(b=>!b.disabled));audio.dom.window.close();
// Refresh between a correct answer and its animation settles once.
const pending=harness({ch:0,step:5,phonicsVersion:2,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0});const pw=pending.w;button(pw,'◖ Listen').click();let pendingTask=active(pw),pi=pendingTask.queue[pendingTask.index];[...pw.play.querySelectorAll('.p10tile')].find(b=>b.textContent===pi.gap).click();pw.setTimeout=()=>1;button(pw,'Connect ▸').click();assert(pendingTask.ready);const receipt=JSON.parse(JSON.stringify(pw.S.e10));pending.dom.window.close();const resumed=harness(receipt);assert.equal(active(resumed.w).index,1);assert.equal(resumed.w.S.e10.correct,1);resumed.dom.window.close();
// A Read button is independent of answer selection, including already placed strips.
const order=harness({ch:1,step:4,phonicsVersion:2,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0});const ow=order.w,ot=active(ow);let oi=ot.queue[ot.index];
const firstRow=ow.play.querySelector('.e10orderOption'),line=firstRow.querySelector('.e10strip').textContent;
firstRow.querySelector('.e10orderRead').click();assert.equal(order.spoken.at(-1),line);assert.equal(ot.selection.length,0);assert.equal(ow.S.e10.correct,0);assert.equal(ow.S.e10.misses,0);
button(ow,oi.parts[0]).click();assert.equal(ot.selection.length,1);const orderedRead=ow.play.querySelector('.e10built .e10orderRead');assert(orderedRead);orderedRead.click();assert.equal(order.spoken.at(-1),oi.parts[0]);assert.equal(ot.selection.length,1);order.dom.window.close();
// Every delivery map scales the source image equally on both axes.
const delivery=harness({ch:3,step:4,phonicsVersion:2,earned:[],paid:{},tasks:{},words:{},misses:0,correct:0});const dw=delivery.w,dt=active(dw);
for(const id of [0,3,4,5,6]){dt.index=dt.queue.findIndex(x=>x.id===id);dw.e10Render();const map=dw.play.querySelector('.e10map'),ratio=map.style.aspectRatio.split('/').map(Number),aspect=ratio[0]/ratio[1],size=map.style.backgroundSize.split(' ').map(parseFloat),width=360,height=width/aspect;
 assert(Math.abs(width*size[0]/100/1376-height*size[1]/100/768)<1e-6,'source image must not stretch');if(id>=4)assert(aspect>3,'wide final panel retains its wide proportions');}
delivery.dom.window.close();
// Legacy position migration retains all earned rewards and comprehension work.
const migrated=harness({ch:2,step:7,earned:['machine'],paid:{machine:true},tasks:{'machine.circuit':{done:true}},words:{},misses:2,correct:4});assert.equal(migrated.w.S.e10.step,5);assert.equal(migrated.w.S.e10.earned[0],'machine');assert(migrated.w.S.e10.tasks['machine.circuit'].done);migrated.dom.window.close();
const h=harness();w=h.w;let actions=0,wrongDone=false,restored=false;const formats=new Set();
while(!w.S.e10.complete&&actions++<1500){const E=w.S.e10,cfg=w.cfgs[Math.min(E.ch,3)];
 if(button(w,'Next ▸')){button(w,'Next ▸').click();continue;}if(button(w,'Enter mission ▸')){button(w,'Enter mission ▸').click();continue;}
 if(w.play.querySelector('.p10models')){const st=E.intros[E.ch],i=cfg.models.findIndex((x,i)=>!st.heard.includes(i));if(i<0)button(w,'Connect ▸').click();else w.play.querySelectorAll('.p10modelSound')[i].click();continue;}
 if(button(w,'Connect ▸')&&w.play.querySelector('.p10models')){button(w,'Connect ▸').click();continue;}
 if(E.intros?.[E.ch]&&!E.intros[E.ch].finished&&w.play.querySelector('.p10groupButtons')){const st=E.intros[E.ch],g=st.practice<2?cfg.models[st.practice][1]:cfg.tryGroup;button(w,g==='air'?'th · airy':g==='buzz'?'th · buzzy':g).click();continue;}
 if(button(w,'Keep card ▸')){button(w,'Keep card ▸').click();continue;}if(button(w,'Continue ▸')){button(w,'Continue ▸').click();continue;}
 t=active(w);if(!t)throw Error('No active task '+w.play.textContent);const it=t.queue[t.index];
 if(t._phon){formats.add(it.format);
  if(!['sound','soundBuild'].includes(it.format)&&!t.promptHeard){button(w,'◖ Listen').click();continue;}
  const isBuild=['build','soundBuild'].includes(it.format),answer=isBuild?it.parts:[it.gap];
  if(!wrongDone&&it.format==='gap'){
   const wrong=t.options.find(o=>o.text!==it.gap);[...w.play.querySelectorAll('.p10tile')].find(b=>b.textContent===wrong.text).click();button(w,'Connect ▸').click();assert.equal(E.misses,1);button(w,'Try again ↻').click();wrongDone=true;continue;
  }
  if(t.selection.length<answer.length){const text=answer[t.selection.length],o=t.options.find(o=>o.text===text&&!t.selection.includes(o.id)),i=t.options.indexOf(o);
   if(['sound','soundBuild'].includes(it.format)){if(!t.heard.includes(o.id)){w.play.querySelectorAll('.p10audioListen')[i].click();continue;}w.play.querySelectorAll('.p10choose')[i].click();}
   else [...w.play.querySelectorAll('.p10tile')].find(b=>b.textContent===text&&!b.disabled).click();
   if(!restored&&it.format==='build'&&t.selection.length===2){const snapshot=JSON.parse(JSON.stringify(E)),copy=harness(snapshot),ct=active(copy.w);assert.deepEqual(JSON.parse(JSON.stringify(ct.options)),JSON.parse(JSON.stringify(t.options)));assert.deepEqual(JSON.parse(JSON.stringify(ct.selection)),JSON.parse(JSON.stringify(t.selection)));copy.dom.window.close();restored=true;}
   continue;
  }button(w,'Connect ▸').click();continue;
 }
 if(it.parts){button(w,it.parts[t.selection.length]).click();continue;}
 if(w.play.querySelector('.e10map')){const target=w.targets[it.id].find(x=>x.ok);w.play.querySelector(`[aria-label="${target.name}"]`).click();continue;}
 button(w,it.a).click();
}
assert(actions<1500);for(const task of Object.values(w.S.e10.tasks)){assert(task.queue.length<=6);assert((task.reviewCount||0)<=1);}assert.equal(w.S.e10.earned.length,4);assert.equal(w.S.parts,74);assert.equal(Object.keys(w.S.e10.rewardReceipts).filter(k=>k.startsWith('activity:')).length,15);assert(w.S.e10.complete);assert.equal(formats.size,4);assert(wrongDone&&restored);assert(Object.values(w.S.e10.tasks['phon.0.gap'].retry).includes(1));assert(w.S.e10.tasks['phon.0.gap'].queue.some(x=>x.format==='sound'));
assert(w.data.flat().some(x=>x.word==='dinosaurs'));assert(new Set(w.data.flat().map(x=>x.word)).size>20);
// Reward receipts survive refresh, top up old rewards once, and pay small clean replays.
const legacy=harness({ch:4,step:2,phonicsVersion:2,earned:['machine','memory','picture','danger'],paid:{machine:true,memory:true,picture:true,danger:true},tasks:{'machine.circuit':{done:true,mistakes:0}},words:{},misses:0,correct:0,complete:true});
assert.equal(legacy.w.S.parts,25); // +8 card difference, +3 activity, +4 finale
legacy.w.e10RewardCatchup();assert.equal(legacy.w.S.parts,25);
const rewardSnapshot=JSON.parse(JSON.stringify(legacy.w.S.e10));legacy.dom.window.close();const rewardResume=harness(rewardSnapshot);assert.equal(rewardResume.w.S.parts,10,'fresh harness wallet receives no duplicate top-up');rewardResume.dom.window.close();
const replay=harness(),rw=replay.w;rw.S.e10.runSerial=1;rw.S.e10.rewardReceipts={'activity:phon.0.gap':3};rw.e10ActivityReward('phon.0.gap',{mistakes:0});assert.equal(rw.S.parts,11);rw.e10ActivityReward('phon.0.gap',{mistakes:0});assert.equal(rw.S.parts,11);rw.e10ActivityReward('phon.0.sound',{mistakes:2});assert.equal(rw.S.parts,13);rw.e10ActivityReward('phon.0.sound',{mistakes:0});assert.equal(rw.S.parts,15,'clean upgrade plus one practice bonus');rw.e10ActivityReward('phon.0.sound',{mistakes:0});assert.equal(rw.S.parts,15,'one clean replay bonus per run');rw.e10ActivityReward('phon.0.sound',{mistakes:0});assert.equal(rw.S.parts,15);replay.dom.window.close();
const wallet=w.S.parts;w.S.e10.ch=0;w.S.e10.step=7;w.e10Render();button(w,'Continue ▸').click();assert.equal(w.S.parts,wallet);
assert(fs.readFileSync(__dirname+'/ep10.css','utf8').includes('.e10map{box-sizing:content-box'));
const html=fs.readFileSync(__dirname+'/index.html','utf8');for(const x of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(x[1]);assert(!/Mic\.(on|start)|sprint\(/.test(script+phon));
console.log('PASS: two disjoint 32-sentence banks; A/B replay rotation and stable refresh; both banks fully exercised; five-question sets with one review maximum; close word/phrase distractors; old partial-answer upgrade; unstretched delivery panels; independent ordering Read controls; four guided sound discoveries, all four sentence directions, playback gating/error handling, >20 target words, cross-format mistake review, duplicate word identities, partial assembly resume, legacy migration, boosted rewards, legacy top-ups and bounded clean replay receipts; '+actions+' touch actions.');h.dom.window.close();
