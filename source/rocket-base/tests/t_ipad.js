const {open,login,dialogs,ok}=require('./lib');
(async()=>{
const sv={name:'Tester',stars:40,gems:60,story:{intro:1,toured:1,finale:0,quests:3},home:{escaped:1,starsMoved:40,trips:1},colony:{nimbus:{built:{pad:3},stage:{pad:3},paid:{pad:1},residents:0,visits:1,stones:{},best:{}}},settings:{view:'sky',music:false},base:{lvl:1,items:[],drill:{}}};
const {b,p,errs}=await open({save:sv,vw:1024,vh:768,touch:true});
await login(p); await p.waitForTimeout(2500); await dialogs(p);
await p.screenshot({path:'view/i0_hub.png'});
await p.evaluate(()=>openTrip()); await p.waitForTimeout(700); await p.screenshot({path:'view/i1_menu.png'});
await p.click('.trip-menu .tm-go'); await p.waitForTimeout(2500);
for(let i=0;i<60;i++){ const qm=await p.evaluate(()=>!!(__trip&&__trip.run&&__trip.run.qm)); if(qm) break; await p.evaluate(()=>{const r=__trip.run; if(r.state==='fly') __trip.jump(r.P.pos.x+25);}); await p.waitForTimeout(150); }
await p.waitForTimeout(1500); await p.screenshot({path:'view/i2_q.png'});
await p.evaluate(()=>{const r=__trip.run; r.over=true;}); 
await p.evaluate(()=>{ document.querySelectorAll('.rideui').forEach(e=>e.remove()); });
await b.close();
const o2=await open({save:sv,vw:1024,vh:768,touch:true}); const p2=o2.p;
await login(p2); await p2.waitForTimeout(2500); await dialogs(p2);
await p2.evaluate(()=>COLONY.enter('nimbus',{gems:18,right:3,total:4})); await p2.waitForTimeout(5000);
await p2.screenshot({path:'view/i3_colony.png'});
await p2.evaluate(()=>{const b=COLONY.DEFS.nimbus.builds[1]; __colony.to(b.at[0]+5.5,b.at[1]+1.5);}); await p2.waitForTimeout(1200);
await p2.screenshot({path:'view/i4_near.png'});
await p2.tap('.co-act'); await p2.waitForTimeout(1500); await p2.screenshot({path:'view/i5_sheet.png'});
await p2.tap('.bs-x'); await p2.waitForTimeout(800);
ok(await p2.evaluate(()=>__colony.C.mode==='walk'&&!__colony.C.sheet),'Later closes the sheet and frees walking');
console.log('stage',await p2.evaluate(()=>JSON.stringify(colonyOf('nimbus'))));
console.log([...new Set(errs.concat(o2.errs))]); await o2.b.close();})();
