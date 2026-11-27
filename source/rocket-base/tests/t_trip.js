const {open,login,dialogs,ok}=require('./lib');
(async()=>{
const sv={name:'Tester',stars:40,gems:12,story:{intro:1,toured:1,finale:0,quests:3},home:{escaped:1,starsMoved:40,trips:0},settings:{view:'sky',music:false},base:{lvl:1,items:[],drill:{}}};
const {b,p,errs}=await open({save:sv});
await login(p); await p.waitForTimeout(2500); await dialogs(p);
await p.evaluate(()=>openTrip()); await p.waitForTimeout(600);
await p.click('.trip-menu .tm-go'); await p.waitForTimeout(2500);
ok(await p.evaluate(()=>!!window.__trip&&!!__trip.run),'trip started');
await p.screenshot({path:'view/t1_launch.png'});
const qs=[]; let wrongDone=false;
for(let i=0;i<400;i++){
  const st=await p.evaluate(()=>{const r=__trip&&__trip.run; if(!r) return {gone:true}; return {x:r.P.pos.x,qm:!!r.qm,state:r.state,freeze:r.freeze,colony:!!window.__colony};});
  if(st.gone) break;
  if(await p.$('.overlay .btn.orange')){ await p.click('.overlay .btn.orange'); continue; }
  if(st.qm){
    const info=await p.evaluate(()=>{const qm=__trip.run.qm;return {q:qm.q.q,a:qm.q.a,opts:qm.opts,reveal:qm.reveal,tries:qm.tries};});
    if(!qs.length||qs[qs.length-1].q!==info.q){ qs.push(info); await p.waitForTimeout(700); await p.screenshot({path:`view/t2_q${qs.length}.png`}); }
    const pickWrong=!wrongDone&&qs.length===2&&!info.reveal&&info.tries===0;
    await p.evaluate(w=>{const r=__trip.run,qm=r.qm; const g=qm.gates.find(g=>w?g.o!==qm.q.a:g.o===qm.q.a)||qm.gates[0]; r.P.pos.y=g.pos.y; r.P.pos.z=g.pos.z; r.P.pos.x=g.pos.x-3; r.maxX=Math.max(r.maxX,r.P.pos.x);},pickWrong);
    if(pickWrong){wrongDone=true; await p.waitForTimeout(500); await p.screenshot({path:'view/t3_clue.png'}); ok(await p.evaluate(()=>/Clue|answer/.test(document.querySelector('.tr-clue').textContent)),'wrong ring gives a clue');}
    await p.waitForTimeout(400); continue;
  }
  if(i===6) await p.screenshot({path:'view/t4_rocks.png'});
  await p.evaluate(()=>{const r=__trip.run; if(r.state==='fly') __trip.jump(r.P.pos.x+30);});
  await p.waitForTimeout(160);
  if(i===30) await p.screenshot({path:'view/t5_mid.png'});
}
console.log('questions',qs.map(q=>q.q.replace(/<[^>]+>/g,'').slice(0,90)+' => '+q.a));
await p.waitForTimeout(3000);
ok(await p.evaluate(()=>!!window.__colony),'landed in the colony');
await p.waitForTimeout(2500); await p.screenshot({path:'view/c1_land.png'});
const g0=await p.evaluate(()=>S.gems); console.log('gems on landing',g0, await p.evaluate(()=>S.home.trips));
// collect crystals
const cr=await p.evaluate(()=>__colony.C.crystals.map(c=>[c.x,c.z]));
for(const [x,z] of cr.slice(0,3)){ await p.evaluate(([x,z])=>__colony.to(x+1.2,z),[x,z]); await p.waitForTimeout(400); const lab=await p.evaluate(()=>document.querySelector('.co-act b').textContent); if(/Collect/.test(lab)) await p.click('.co-act'); await p.waitForTimeout(200);}
console.log('gems after crystals',await p.evaluate(()=>S.gems));
// go to the pad blueprint
await p.evaluate(()=>{const b=COLONY.DEFS.nimbus.builds[0]; __colony.to(b.at[0]+5.5,b.at[1]+1);}); await p.waitForTimeout(800);
const lab=await p.evaluate(()=>document.querySelector('.co-act b').textContent); console.log('action at pad:',lab);
await p.screenshot({path:'view/c2_pad.png'});
// answer all builds
async function answerSheet(right=true){ for(let k=0;k<40;k++){ if(!(await p.$('.build-sheet'))) return; 
  const nx=await p.$('.build-sheet .bs-foot .btn'); if(nx){ await nx.click(); await p.waitForTimeout(300); continue; }
  const inp=await p.$('.build-sheet #qin');
  if(inp&&!(await inp.isDisabled())){ const a=await p.evaluate(()=>window.__lastQ&&__lastQ.a); await inp.fill(right?(a||'x'):'zzz'); await p.click('.build-sheet .typein .btn'); await p.waitForTimeout(300); continue; }
  const opts=await p.$$('.build-sheet .opt:not([disabled])'); if(opts.length){ const a=await p.evaluate(()=>window.__lastQ&&__lastQ.a); let hit=null; for(const o of opts){ const t=(await o.textContent()).trim(); if(right?t===a:t!==a){hit=o;break;} } await (hit||opts[0]).click(); await p.waitForTimeout(350); continue; }
  await p.waitForTimeout(300);} }
await p.evaluate(()=>{ const o=askQ; window.askQ=function(h,q,x){ window.__lastQ=q; return o(h,q,x); }; });
const builds=await p.evaluate(()=>COLONY.DEFS.nimbus.builds.map(b=>b.id));
for(const id of builds){
  await p.evaluate(()=>S.gems=Math.max(S.gems,40));
  await p.evaluate(id=>{const b=COLONY.DEFS.nimbus.builds.find(x=>x.id===id); __colony.to(b.at[0]+5.5,b.at[1]+1.5);},id); await p.waitForTimeout(700);
  const l=await p.evaluate(()=>{const e=document.querySelector('.co-act');return e.classList.contains('hidden')?'(none)':e.textContent;}); console.log(id,'action:',l);
  await p.evaluate(id=>{__colony.build(id);},id); await p.waitForTimeout(700);
  if(id==='pad'){ await p.screenshot({path:'view/c3_sheet.png'}); }
  await answerSheet(id!=='water'); await p.waitForTimeout(1600);
  if(id==='habitat') await p.screenshot({path:'view/c4_habitat.png'});
  console.log(' built?',await p.evaluate(id=>JSON.stringify(colonyOf('nimbus').built[id]),id));
}
await p.waitForTimeout(9000); await p.screenshot({path:'view/c5_residents.png'});
ok(await p.evaluate(()=>colonyOf('nimbus').residents===4),'residents moved in');
await p.evaluate(()=>{__colony.C.yaw=2.2;__colony.C.dist=34;__colony.C.pitch=.55;__colony.to(-2,-6);}); await p.waitForTimeout(2500); await p.screenshot({path:'view/c6_colony.png'});
console.log('render info',await p.evaluate(()=>JSON.stringify(HUB.gl().info.render)));
// fly home
await p.evaluate(()=>{__colony.to(__colony.C.bikeAt.x+1.5,__colony.C.bikeAt.z);}); await p.waitForTimeout(600);
console.log('bike action:',await p.evaluate(()=>document.querySelector('.co-act b').textContent));
await p.click('.co-act'); await p.waitForTimeout(3500);
ok(await p.evaluate(()=>!window.__colony&&!document.body.classList.contains('away')),'back at the home base');
await p.screenshot({path:'view/c7_home.png'});
console.log('goal:',await p.evaluate(()=>HOME.goal().t));
console.log([...new Set(errs)]); await b.close();})();
