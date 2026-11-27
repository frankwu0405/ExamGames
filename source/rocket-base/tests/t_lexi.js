const {open,login,dialogs,ok}=require('./lib');
const vw=+process.argv[2]||1280, vh=+process.argv[3]||800, touch=process.argv[4]==='touch';
(async()=>{
const sv={name:'Tester',stars:40,gems:20,story:{intro:1,toured:1,finale:0,quests:3},home:{escaped:1,starsMoved:40,trips:0},settings:{view:'sky',music:false},base:{lvl:1,items:[],drill:{}}};
const {b,p,errs}=await open({save:sv,vw,vh,touch});
await login(p); await p.waitForTimeout(2500); await dialogs(p);
const chk=await p.evaluate(()=>{const bad=[];for(const v of WORDS){ if(!v.s.includes('___')) bad.push('noblank '+v.w); for(const k of WORD_KINDS){const q=wordQ(`w:${k}:${v.w}`); if(!q) {bad.push(k+v.w);continue;} if(q.o&&(q.o.length<3||!q.o.includes(q.a))) bad.push(k+' opts '+v.w+' '+q.o.length);}} return bad;});
console.log('word check', chk.length?chk:'all good', await p.evaluate(()=>wordsNow().length));
ok(await p.evaluate(()=>/Lexi/.test(HOME.goal().t)),'goal points to Lexi');
await p.evaluate(()=>openTrip()); await p.waitForTimeout(700); await p.screenshot({path:`view/x1_menu_${vw}.png`});
ok(await p.$$eval('.tm-card:not(.soon)',e=>e.length)===1,'only Lexi on the map for a new player');
await p.click('.trip-menu .tm-go'); await p.waitForTimeout(2500);
let n=0;
for(let i=0;i<300 && n<3;i++){
  const st=await p.evaluate(()=>{const r=__trip&&__trip.run; return r?{qm:!!r.qm,state:r.state}:null;}); if(!st) break;
  if(st.qm){ n++; await p.waitForTimeout(1800); await p.screenshot({path:`view/x2_q${n}_${vw}.png`});
    const sp=await p.evaluate(()=>__trip.run.P.speed.toFixed(1)); console.log('speed while reading',sp, await p.evaluate(()=>__trip.run.qm.q.q.replace(/<[^>]+>/g,'')));
    await p.waitForTimeout(5000); const hold=await p.evaluate(()=>({sp:__trip.run.P.speed,qm:!!__trip.run.qm,left:__trip.run.qm.gates[0].pos.x-__trip.run.P.pos.x}));
    ok(hold.qm && hold.sp<.5,'holds still while waiting ('+hold.sp.toFixed(2)+', rings '+hold.left.toFixed(0)+' ahead)');
    if(n===2){ const ed=await p.evaluate(()=>{const qm=__trip.run.qm; const g=qm.gates.reduce((a,b)=>b.pos.z<a.pos.z?b:a); return {o:g.o,ok:g.o===qm.q.a, i:qm.gates.indexOf(g)};});
      const L=(await p.$$('.r-gatel'))[ed.i]; if(touch) await L.tap({force:true}); else await L.click({force:true}); await p.waitForTimeout(3500);
      console.log('edge ring picked',ed.o,ed.ok,'clue:',await p.evaluate(()=>document.querySelector('.tr-clue').textContent)); await p.screenshot({path:`view/x2_clue_${vw}.png`});
      if(!await p.evaluate(()=>!!__trip.run.qm)) continue; }
    // tap the right label
    const idx=await p.evaluate(()=>{const qm=__trip.run.qm;return qm.gates.findIndex(g=>g.o===qm.q.a);});
    const lab=(await p.$$('.r-gatel'))[idx]; if(touch) await lab.tap({force:true}); else await lab.click({force:true});
    const t0=Date.now(); while(await p.evaluate(()=>!!__trip.run.qm) && Date.now()-t0<15000) await p.waitForTimeout(200);
    console.log('answered by tap in',Date.now()-t0,'ms; gems',await p.evaluate(()=>__trip.run.gems));
    continue; }
  await p.evaluate(()=>{const r=__trip.run; if(r.state==='fly') __trip.jump(r.P.pos.x+30);}); await p.waitForTimeout(150);
}
for(let i=0;i<300;i++){ const st=await p.evaluate(()=>{const r=window.__trip&&__trip.run; return r?{qm:!!r.qm}:null;}); if(!st) break;
  if(st.qm){ await p.evaluate(()=>{const r=__trip.run,qm=r.qm; const g=qm.gates.find(g=>g.o===qm.q.a)||qm.gates[0]; r.P.pos.set(g.pos.x-3,g.pos.y,g.pos.z);}); await p.waitForTimeout(400); continue; }
  await p.evaluate(()=>{const r=__trip.run; if(r.state==='fly') __trip.jump(r.P.pos.x+30);}); await p.waitForTimeout(150); }
await p.waitForTimeout(4000);
ok(await p.evaluate(()=>!!window.__colony && __colony.C.id==='lexi'),'landed on Lexi');
await p.waitForTimeout(3000); await p.screenshot({path:`view/x3_land_${vw}.png`});
await p.evaluate(()=>{const C=__colony.C; C.yaw=1.2; C.dist=40; C.pitch=.5; __colony.to(0,-4);}); await p.waitForTimeout(2500); await p.screenshot({path:`view/x4_wide_${vw}.png`});
await p.evaluate(()=>{S.gems=200; const ids=['l8','l9','l10','l11']; const c=colonyOf('lexi'); ids.forEach(id=>{c.built[id]=3;c.stage[id]=3;c.paid[id]=1;}); });
await p.evaluate(()=>{const b=COLONY.DEFS.lexi.builds[0]; __colony.to(b.at[0]+5.5,b.at[1]+1);}); await p.waitForTimeout(500);
await p.evaluate(()=>{__colony.build('l8');}); await p.waitForTimeout(100);
await p.evaluate(()=>{ __colony.C.c.built.l8=0; });
await b.close();
// colony with everything built, fresh load
const sv2={...sv,gems:80,home:{escaped:1,starsMoved:40,trips:2},colony:{lexi:{built:{l8:3,l9:3,l10:2,l11:3},stage:{l8:3,l9:3,l10:3,l11:3},paid:{l8:1,l9:1,l10:1,l11:1},residents:0,visits:1}}};
const o2=await open({save:sv2,vw,vh,touch}); const p2=o2.p; await login(p2); await p2.waitForTimeout(2500); await dialogs(p2);
await p2.evaluate(()=>COLONY.enter('lexi')); await p2.waitForTimeout(5000);
await p2.evaluate(()=>{const C=__colony.C; C.yaw=1.0; C.dist=30; C.pitch=.42; __colony.to(2,-10);}); await p2.waitForTimeout(2500); await p2.screenshot({path:`view/x5_built_${vw}.png`});
await p2.evaluate(()=>{const b=COLONY.DEFS.lexi.builds[4]; __colony.to(b.at[0]+5.5,b.at[1]+1.5);}); await p2.waitForTimeout(800);
await p2.evaluate(()=>{__colony.build('homes');}); await p2.waitForTimeout(1500); await p2.screenshot({path:`view/x6_sheet_${vw}.png`});
console.log('render',await p2.evaluate(()=>JSON.stringify(HUB.gl().info.render)));
console.log([...new Set(errs.concat(o2.errs))]); await o2.b.close();})();
