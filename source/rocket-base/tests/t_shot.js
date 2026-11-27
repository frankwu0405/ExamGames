const {open,login,dialogs}=require('./lib');
(async()=>{
const save={name:'Tester',stars:0,gems:30,story:{intro:1,toured:1},home:{escaped:1,starsMoved:-1,trips:0},settings:{view:'sky',music:false}};
const {b,p,errs}=await open({save});
await login(p); await p.waitForTimeout(2500); await dialogs(p);
const views=JSON.parse(process.argv[2]);
for(let i=0;i<views.length;i++){ await p.evaluate(v=>{ eval(v.js||''); if(v.cam) HUB.fly(v.cam,10); },views[i]); await p.waitForTimeout(views[i].wait||2000); await p.screenshot({path:`view/s${i}.png`}); }
console.log([...new Set(errs)]); await b.close();})();
