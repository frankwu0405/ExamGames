const fs=require('fs'),assert=require('assert/strict');const {JSDOM,VirtualConsole}=require('jsdom');
const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errors.push(e.message);});
let html=fs.readFileSync(__dirname+'/index.html','utf8');html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{const f=src.split('?')[0];return fs.existsSync(__dirname+'/'+f)?'<script>Object.defineProperty(document.currentScript,"src",{value:'+JSON.stringify(new URL(src,'https://example.org/MetalBug/').href)+'});'+fs.readFileSync(__dirname+'/'+f,'utf8')+'</script>':'';});
const dom=new JSDOM(html,{url:'https://example.org/MetalBug/?preview=11',runScripts:'dangerously',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==='createImageData'?((a,b)=>({data:new Uint8ClampedArray(a*b*4)})):k==='measureText'?(()=>({width:10})):()=>{}});w.fetch=()=>{throw Error('Preview must not touch cloud')};w.speechSynthesis={cancel(){},getVoices(){return[]},speak(u){u.onend?.()}};w.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};}});
(async()=>{await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window,ev=x=>w.eval(x),buttons=()=>[...w.document.querySelectorAll('#play button')],click=text=>{const b=buttons().find(b=>b.textContent===text);assert(b,'Missing: '+text+' :: '+w.document.querySelector('#play').textContent);assert(!b.disabled,'Disabled: '+text);b.click();};
assert.equal(errors.length,0,errors.join('\n'));assert(w.document.querySelector('.e11preview'));assert.equal(ev('E11ON'),true);ev('e11Success=(r,f)=>f()');
const rectangles=JSON.stringify(ev('E11_RECTS'));const wrongModes=['contrast','change','sentence','transfer'];
for(let bank=0;bank<2;bank++)for(let ch=0;ch<4;ch++){
 ev(`e11State().ch=${ch};e11State().step=5;e11State().bank=${bank};e11Render()`);
 // Discover both changes, with independent sound controls, then two guided contrasts.
 click(w.document.querySelector('.e11lever').textContent);
 const tab=w.document.querySelectorAll('.e11sides button')[1];tab.click();click(w.document.querySelector('.e11lever').textContent);click('Try it ▸');
 for(const guide of ev(`E11_LESSONS[${ch}].guide`)){click('◖ Hear word');const b=[...w.document.querySelectorAll('.e11pool button')].find(b=>b.textContent===guide[0]);assert(b);b.click();}
 click('Use the signal ▸');assert.equal(ev('e11State().step'),6);let injected=false;
 while(ev('e11State().step')===6){
  const t=ev('e11PracticeState()'),item=t.queue[t.index];assert(t.version===3);const before=ev('S.parts');
  if(item.mode!=='sentence'){const b=buttons().find(b=>/^◖ Hear (target|transmission)$/.test(b.textContent));assert(b);b.click();}
  if(bank===0&&!injected&&item.mode===wrongModes[ch]){
   let bad=item.mode==='transfer'?item.extra:item.options.find(x=>x!==item.answer);
   if(item.mode==='sentence'){const idx=ev('e11PracticeState().options').indexOf(bad);const row=w.document.querySelectorAll('.e11signal')[idx];row.querySelector('.e11signalListen').click();row.querySelector('.e11signalUse').click();}
   else click(bad);
   assert(w.document.querySelector('.e11contrastHelp'));assert.equal(ev('e11PracticeState().index'),t.index);assert.equal(ev('S.parts'),before);injected=true;
   const feedback=ev('JSON.stringify(e11PracticeState().feedback)');ev('e11Render()');assert.equal(ev('JSON.stringify(e11PracticeState().feedback)'),feedback);
  }
  if(item.mode==='sentence'){
   const idx=ev('e11PracticeState().options').indexOf(item.answer);const row=w.document.querySelectorAll('.e11signal')[idx];assert(row.querySelector('.e11signalUse').disabled);row.querySelector('.e11signalListen').click();row.querySelector('.e11signalUse').click();
  }else if(item.mode==='transfer'||item.mode==='spell'){
   const chunks=item.mode==='spell'?item.units:item.chunks;for(let i=0;i<chunks.length;i++){click(chunks[i]);if(i===0){const saved=ev('JSON.stringify(e11PracticeState())');ev('applyProgress(JSON.parse(JSON.stringify(S)));e11Render()');assert.equal(ev('JSON.stringify(e11PracticeState())'),saved);}}
  }else click(item.answer);
 }
 assert.equal(ev('e11State().step'),7);assert.equal(ev('e11State().tasks["phon:'+ch+'"].queue.length'),bank===0?6:5);assert(ev('Object.keys(e11State().skills).length')>=ch+1);
 ev(`e11Pay('mission:${ch}',4);if(e11State().run)e11Pay('practice:mission:'+e11State().run+':${ch}',1)`);click(bank===0?'Keep card ▸':'Continue ▸');
 if(ch===3&&bank===0){assert.equal(ev('S.parts'),56);click('Replay ↻');}
}
assert.equal(ev('S.parts'),72);const parts=ev('S.parts');ev('e11Finish();e11Finish()');assert.equal(ev('S.parts'),parts);assert.equal(JSON.stringify(ev('E11_RECTS')),rectangles);
// Preserve an in-flight legacy queue; no reset and no reinterpretation as a new task.
ev('S.e11.ch=0;S.e11.step=6;S.e11.tasks={};S.e11.tasks["phon:0"]={queue:e11MakeQueue(0,0),index:1,selected:[],mistakes:0,reviewAdded:false};e11Render()');assert.equal(ev('e11PracticeState().index'),1);assert(!ev('e11PracticeState().version'));assert(w.document.querySelector('.e11signal'));
// Effects stay in world, never replace/transform camera or panel image. Every pan visit replays, independently of saved history.
ev('S.e11.ch=0;S.e11.step=2;e11Render()');const layer=w.document.querySelector('.fx11world');assert(layer);assert.equal(layer.dataset.effect,'impact');assert.equal(layer.parentElement.id,'world');assert(layer.querySelectorAll('.fx11explosion').length===4);
ev('S.e11.effects["0:2"]=true;e11Render()');assert(w.document.querySelector('.fx11layer.awaiting'));ev('S.e11.ch=3;S.e11.step=3;e11Render()');assert(w.document.querySelector('.fx11tv'));ev('e11Stop()');assert(!w.document.querySelector('.fx11layer'));
assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: both ordered practice sets, all 4 task modes, spelling reviews, guided introductions, close corrections, audio gating, actual-word skill records, partial-save restore, reward invariants, legacy migration, panel-contained effects and effect cleanup.');w.close();})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1;});
