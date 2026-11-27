const {chromium}=require('playwright');
const path=require('path');
exports.ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m); if(!c) process.exitCode=1;};
exports.open=async({save=null,vw=1180,vh=820,touch=false}={})=>{
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const c=await b.newContext({viewport:{width:vw,height:vh},hasTouch:touch}); const p=await c.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message+' | '+(e.stack||'').split('\n').slice(1,3).join(' ')));
  await p.route('https://firestore.googleapis.com/**',r=>r.abort());
  if(save) await p.addInitScript(s=>{ if(!sessionStorage.getItem('seeded')){ localStorage.setItem('rocketbase_g4_v1',s); sessionStorage.setItem('seeded',1);} }, JSON.stringify(save));
  await p.goto('file://'+path.resolve(__dirname,'../Rocket_Base.html')); await p.waitForTimeout(900);
  return {b,p,errs};
};
exports.login=async(p,name='Tester')=>{ await p.fill('#nameIn',name); await p.click('text=/Start mission|Continue mission/'); };
exports.dialogs=async(p,max=40)=>{ for(let i=0;i<max;i++){ const busy=await p.evaluate(()=>STORY_BUSY); if(!busy) return true; const nx=await p.$('.dlg:not(.hidden) .dlg-next'); if(nx){ await nx.click().catch(()=>{}); await p.waitForTimeout(250);} else await p.waitForTimeout(500);} return false; };
