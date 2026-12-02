const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {JSDOM}=require('jsdom');
const script=fs.readFileSync(__dirname+'/ep10.js','utf8');
function harness(progress){const dom=new JSDOM('<body><div id="world"></div><div id="bezel"></div><div id="ret"></div><div id="curtain"></div><div id="tray"></div><div id="play"></div></body>',{runScripts:'outside-only'});const w=dom.window;let saves=0,mic=0;
Object.assign(w,{S:{parts:10,e10:progress},E9ON:false,RUN:0,trayEpisode:8,IW:2576,IH:1438,SHOT:{},CARD:{},pgs:Array.from({length:8},()=>w.document.createElement('img')),stage:w.document.createElement('div'),world:w.document.querySelector('#world'),bez:w.document.querySelector('#bezel'),play:w.document.querySelector('#play'),micBtn:w.document.createElement('button'),partsEl:w.document.createElement('div'),Mic:{off(){mic++;},on(){throw Error('Microphone must not start');}},Snd:{theme(){},music(){}},$:s=>w.document.querySelector(s),renderTray(){},save(){saves++;},stageH(){},cam(){},cap(){},setStatic(){},burst(){},sfx(){},zoomCard(){},title(){},cardEl(){return w.document.createElement('div');},shuffle:a=>a.slice().reverse(),el:(tag,cls='',txt='')=>{const n=w.document.createElement(tag);n.className=cls;n.textContent=txt;return n;}});
w.partsEl.append(w.document.createElement('i'),w.document.createElement('span'));w.setTimeout=fn=>{fn();return 1;};w.eval(script+"\nwindow.testTargets=E10_TARGETS;");w.startEp10();return {w,dom,get saves(){return saves;}};}
const h=harness(),w=h.w;
const active=()=>Object.values(w.S.e10.tasks).find(t=>t._active&&!t.done);
const button=text=>[...w.play.querySelectorAll('button')].find(b=>b.textContent===text&&!b.disabled);
// Wrong answer does not advance, is logged, and returns later. Exact question resumes.
w.S.e10.step=3;w.e10Render();let t=active(),it=t.queue[t.index];button(it.no[0]).click();assert.equal(t.index,0);assert.equal(w.S.e10.misses,1);button('Try again ↻').click();
const snap=JSON.parse(JSON.stringify(w.S.e10));const fresh=harness(snap);assert.equal(active().index,0);assert.equal(fresh.w.S.e10.step,3);fresh.dom.window.close();
// A partial spelling survives a new document with identical tile identities.
const partial=harness();partial.w.S.e10.step=5;partial.w.e10Render();let pt=Object.values(partial.w.S.e10.tasks).find(t=>t._active);const first=pt.tiles.find(x=>x.c==='m');[...partial.w.play.querySelectorAll('.e10pool button')].find(b=>b.textContent==='m').click();const partialSave=JSON.parse(JSON.stringify(partial.w.S.e10));partial.dom.window.close();const restored=harness(partialSave);assert.deepEqual(JSON.parse(JSON.stringify(Object.values(restored.w.S.e10.tasks).find(t=>t._active).selection)),[first.id]);restored.dom.window.close();
let actions=0;
while(!w.S.e10.complete&&actions++<650){
 const E=w.S.e10;
 if(E.ch<4&&E.step<w.E10_TEXT?.[E.ch]?.length)throw Error('lexical only');
 if(button('Next ▸')){button('Next ▸').click();continue;}
 if(button('Enter mission ▸')){button('Enter mission ▸').click();continue;}
 if(button('Keep card ▸')){button('Keep card ▸').click();continue;}
 if(button('Continue ▸')){button('Continue ▸').click();continue;}
 t=active();if(!t)throw Error('No active task '+JSON.stringify({ch:E.ch,step:E.step,html:w.play.textContent}));
 it=t.queue[t.index];
 if(it.parts){button(it.parts[t.selection.length]).click();}
 else if(it.gap!==undefined){button(it.chunks[it.gap]).click();}
 else if(t.tiles){const answer=t.selection.map(id=>t.tiles.find(x=>x.id===id).c).join('');assert(it.word.startsWith(answer));for(let i=answer.length;i<it.word.length;i++){[...w.play.querySelectorAll('.e10pool button')].find(b=>b.textContent===it.word[i]&&!b.disabled).click();}button('Send ▸').click();}
 else if(w.play.querySelector('.e10map')){const correct=w.testTargets[it.id].find(x=>x.ok);w.play.querySelector(`[aria-label="${correct.name}"]`).click();}
 else button(it.a).click();
}
assert(actions<650);assert(w.S.e10.complete);assert.equal(w.S.e10.earned.length,4);assert.equal(w.S.parts,18);
assert(Object.values(w.S.e10.tasks['machine.circuit'].retry).includes(1));
const paid=w.S.parts;button('Replay mission ↻').click();w.S.e10.step=6;w.e10Render();button('Continue ▸').click();assert.equal(w.S.parts,paid,'cards cannot farm parts');
const html=fs.readFileSync(__dirname+'/index.html','utf8');for(const x of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(x[1]);
assert(html.includes('startEp10()'));assert(html.includes('trayEpisode===10?CARDS10'));assert.equal((html.match(/class="pg"/g)||[]).length,8);
assert(!/Mic\.(on|start)|sprint\(/.test(script));assert(w.SHOT.e10_3_3[2]>w.SHOT.e10_0_0[2]);
console.log('PASS: full four-section touch playthrough, all mission types, delayed mistake replay, account save, four whole cards, bounded first-time rewards, carousel/tray integration, panel geometry and no speech recognition. Actions: '+actions);
h.dom.window.close();
