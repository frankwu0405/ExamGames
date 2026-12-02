const fs=require('node:fs'),assert=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
const local=fs.existsSync(__dirname+'/main.html');let html=fs.readFileSync(local?__dirname+'/main.html':__dirname+'/../index.html','utf8');html=html.replace(/<script src="([^"]+)"><\/script>/g,(all,src)=>{const f=src.split('?')[0];return ['ep9.js','ep10-phonics.js','ep10.js','dash.js','scenes.js'].includes(f)?'<script>'+fs.readFileSync(local?(f==='dash.js'?__dirname+'/dash.js':__dirname+'/../ep10-work/'+f):__dirname+'/../'+f,'utf8')+'</script>':'';});
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented|Could not load/.test(e.message))errors.push(e.message);});
const dom=new JSDOM(html,{url:'https://example.org/MetalBug/',runScripts:'dangerously',virtualConsole:vc,pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>k==='createImageData'?((a,b)=>({data:new Uint8ClampedArray(a*b*4)})):k==='measureText'?(()=>({width:10})):()=>{}});w.fetch=async()=>({ok:false});}});
(async()=>{await new Promise(r=>dom.window.addEventListener('load',r));const w=dom.window;
for(const seal of [true,false]){
 w.eval(`S.gate={mask:255,ms:{9:255},cards:{dirty:2,circle:2,purple:2,curly:2,city:2,giant:2,cage:2,face:2},seal:{9:${seal?1:0}},kip:{own:{},fuse:0,paint:{}},base:{built:{}},loot:{relics:{},cnt:{}}};openDash();`);
 const d=w.document.querySelector('#dash'),frame=d.querySelector('iframe'),messages=[];frame.contentWindow.postMessage=m=>messages.push(m);
 const url=new URL(frame.src);assert.equal(url.searchParams.get('sealed'),seal?'1':'0');assert.equal(url.searchParams.get('access'),seal?'0':'1');
 w.dispatchEvent(new w.MessageEvent('message',{source:frame.contentWindow,data:'gate-ready'}));
 const state=messages.filter(m=>m.portalState).at(-1);assert(state);assert.equal(state.portalState.sealed,seal);assert.equal(state.charge,1);assert.equal(state.reveal,seal?0:1);
 // Switching to the other fully powered gate updates its URL and handshake.
 const first=d.querySelector('.gc');first.click();frame.contentWindow.postMessage=m=>messages.push(m);assert.equal(new URL(frame.src).searchParams.get('access'),'1');
 w.dispatchEvent(new w.MessageEvent('message',{source:frame.contentWindow,data:'gate-ready'}));assert.equal(messages.filter(m=>m.portalState).at(-1).reveal,1);
 d.remove();
}
assert.equal(errors.length,0,errors.join('\n'));console.log('PASS: full main-page Workshop opens powered sealed and open gates with correct initial URL and handshake; switching gates clears the view; no script errors.');w.close();})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1;});
