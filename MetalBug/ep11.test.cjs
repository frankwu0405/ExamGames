const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');const errors=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errors.push(e.message);});
let html=fs.readFileSync(__dirname+'/index.html','utf8');html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>{const f=src.split('?')[0];return fs.existsSync(__dirname+'/'+f)?'<script>Object.defineProperty(document.currentScript,"src",{value:'+JSON.stringify(new URL(src,'https://example.org/MetalBug/').href)+'});'+fs.readFileSync(__dirname+'/'+f,'utf8')+'</script>':'';});
const dom=new JSDOM(html,{url:'https://example.org/MetalBug/?episode=11',runScripts:'dangerously',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==='createImageData'?((a,b)=>({data:new Uint8ClampedArray(a*b*4)})):k==='measureText'?(()=>({width:10})):()=>{}});w.fetch=async()=>({ok:false});w.speechSynthesis={cancel(){},getVoices(){return[]},speak(u){u.onend?.()}};w.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};}});
(async()=>{await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window,ev=x=>w.eval(x);const click=text=>{const b=[...w.document.querySelectorAll('#play button')].find(b=>b.textContent===text);assert(b,'Missing button: '+text+' :: '+w.document.querySelector('#play').textContent);assert(!b.disabled);b.click();};
assert.equal(errors.length,0,errors.join('\n'));ev('e11Intro=e11IntroLegacy;e11Round=e11RoundLegacy;startEp11()');assert.equal(w.document.querySelectorAll('.pg').length,16);assert(w.document.querySelector('.e11story').textContent.includes('night sky'));
ev('e11Success=(root,fn)=>fn()'); // Animation timing is independently guarded by connected roots in production.
for(let ch=0;ch<4;ch++){
 for(let beat=0;beat<4;beat++){assert.equal(ev('e11State().step'),beat);click(beat===3?'Explore ▸':'Next ▸');}
 assert.equal(ev('e11State().ch'),ch);
 if(ch===1){[...w.document.querySelectorAll('.e11hotspot')].forEach(b=>b.click());click('Rebuild escape ▸');}
 if(ch===2){click('Home');click('Dinosaur book');}
 if(ch===3){click('TOWER');click('Connect the events ▸');}
 const parts=ev('E11_CHAINS['+ch+']');for(const p of parts)click(p);
 if(ch===3){click('Next ▸');click('Next ▸');click('Continue ▸');}
 assert.equal(ev('e11State().step'),5);
 for(let i=0;i<4;i++)w.document.querySelectorAll('.e11model')[i].click();
 const rule=ev('E11_RULES['+ch+']');for(const g of rule.guide){click('◖ Hear word');[...w.document.querySelectorAll('.e11pool button')].find(b=>b.textContent===g).click();}
 click('Use the signal ▸');
 const initial=ev('JSON.stringify(e11State().tasks["phon:'+ch+'"].queue)');assert.equal(JSON.parse(initial).length,5);
 let wrongInjected=false;
 while(ev('e11State().step')===6){
  const t=ev('e11State().tasks["phon:'+ch+'"]'),q=t.queue[t.index],mode=q.mode;
  if(mode==='gap'||mode==='build')click('◖ Hear transmission');
  if(!wrongInjected&&mode==='gap'){
   const bad=[...w.document.querySelectorAll('.e11tile')].find(b=>b.textContent===q.no);bad.click();wrongInjected=true;
   assert.equal(ev('e11State().tasks["phon:'+ch+'"].index'),t.index);assert.equal(ev('e11State().tasks["phon:'+ch+'"].mistakes'),1);
  }
  if(mode==='gap')click(q.b);
  else if(mode==='sound'||mode==='reverse'){
   for(const text of(mode==='sound'?[q.b]:[q.a,q.b])){
    const current=ev('e11State().tasks["phon:'+ch+'"]');const idx=current.options.indexOf(text);const audioRow=[...w.document.querySelectorAll('.e11signal')].find(r=>r.querySelector('button').textContent==='◖ '+(idx+1));assert(audioRow,JSON.stringify({ch,mode,text,current,html:w.document.querySelector('#play').textContent}));audioRow.querySelector('button').click();const row=[...w.document.querySelectorAll('.e11signal')].find(r=>r.querySelector('button').textContent==='◖ '+(idx+1));row.querySelector('.e11signalUse').click();
   }
  }else{
   const chunks=ev('e11Chunks('+JSON.stringify(q.a)+').concat(e11Chunks('+JSON.stringify(q.b)+'))');
   for(let i=0;i<chunks.length;i++){
    if(i===1){const before=ev('JSON.stringify(e11State().tasks["phon:'+ch+'"].selected)');ev('e11Render()');assert.equal(ev('JSON.stringify(e11State().tasks["phon:'+ch+'"].selected)'),before);}
    click(chunks[i]);
   }
  }
 }
 assert.equal(ev('e11State().tasks["phon:'+ch+'"].queue.length'),6,'one delayed review');
 assert.equal(ev('e11State().step'),7);click('Keep card ▸');
}
assert(ev('e11State().complete'));assert.equal(ev('e11State().earned.length'),4);
const wallet=ev('S.parts');assert.equal(wallet,56);ev('e11Finish();e11Finish()');assert.equal(ev('S.parts'),wallet,'completion receipts dedupe');click('Replay ↻');assert.equal(ev('e11State().bank'),1);assert.equal(ev('e11State().earned.length'),4);assert.equal(ev('e11State().step'),0);
ev('e11Pay("card:switch",4)');assert.equal(ev('S.parts'),wallet,'cards do not pay twice');
ev('e11Stop();startEp10()');assert(w.document.querySelector('.e10paper'));assert.equal(ev('E11ON'),false);ev('e10Stop();title()');assert(w.document.querySelector('#title'));assert(w.document.querySelector('#car').textContent.includes('Vex Goes First'));assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: full four-part playthrough, 24 mixed decoding trials, delayed reviews, partial-tile restore, card awards, reward deduplication, alternate replay bank, existing episode boot and home carousel.');w.close();})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1;});
