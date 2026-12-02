const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const rules=require('./guard-rules.js'),T=rules.tuning;
const {JSDOM}=require('jsdom');
const THREE=require('three');
const cover=[[0,0]],player={x:.5,z:0};
assert(rules.hidden(player,cover));assert(!rules.hidden({x:.8,z:0},cover));
const guard={x:0,z:0,yaw:0,st:'patrol'};
assert(rules.sees(guard,{x:0,z:1},[]));assert(!rules.sees(guard,{x:0,z:1.6},[]));
assert(!rules.sees(guard,{x:1,z:0},[]));assert(!rules.sees(guard,{x:0,z:1.2},[[0,.6]]));
assert(!rules.canCatch({...guard,st:'alert'},{x:0,z:.1},false,false));
assert(!rules.canCatch({...guard,st:'chase'},{x:0,z:.8},false,false));
assert(!rules.canCatch({...guard,st:'chase'},{x:0,z:.1},true,false));
assert(!rules.canCatch({...guard,st:'chase'},{x:0,z:.1},false,true));
assert(rules.canCatch({...guard,st:'chase'},{x:0,z:.1},false,false));
assert(rules.suspicion(0,true,1)<.5);assert.equal(rules.suspicion(.5,false,1),0);
assert.equal(rules.captureFrame(4).done,false);assert.equal(rules.captureFrame(4.6).done,true);
const dom=new JSDOM('<body></body>',{runScripts:'outside-only'}),w=dom.window;
const makeNode=()=>w.document.createElement('div'),messages=[];
function actor(){const g=new THREE.Group(),arm=new THREE.Bone();arm.name='mixamorigRightArm';g.add(arm);return {g,set(){},mixer:{update(){}}};}
const g={...guard,x:0,z:.1,C:actor(),x0:0,x1:1,z0:.1,wait:0,dirn:1,look:0,lost:0,lx:0,lz:0,go:true,t:0,
 beam:{visible:true,position:new THREE.Vector3(),rotation:{},material:{color:{setHex(){}}}},q:{position:new THREE.Vector3()},e:{position:new THREE.Vector3()}};
const c={window:{GateGuardRules:rules},document:w.document,ie:[g],ne:{x:0,z:.3,yaw:0,pitch:0},oe:[],D:false,
 C:0,re:0,fe:1,k:false,$:false,me:{},Xe:{},nt:{x:1,y:1,m:1},I:new Map(),Ft:makeNode(),
 pe:makeNode(),M:makeNode(),le:makeNode(),z:makeNode(),W:makeNode(),he:.17,j:2,U:5,St:'',se:1,
 parent:{postMessage:m=>messages.push(m)},K:{x:0,z:0},Q:{x:0,z:1},Re:0,
 Ct:new THREE.PerspectiveCamera(),Qe:new THREE.Euler(0,0,0,'YXZ'),Ln:(a,b,t)=>a+(b-a)*t,
 ve:a=>Math.atan2(Math.sin(a),Math.cos(a)),Ve:()=>{},rt:()=>{},ze:0,
 de:(g,yaw)=>g.yaw=yaw,ge:()=>false};
vm.createContext(c);const source=fs.readFileSync(__dirname+'/gate.js','utf8');
const body=source.slice(source.indexOf('const guardRules='),source.indexOf('let Ve=()=>',source.indexOf('const guardRules=')));
vm.runInContext(body,c);
c.ue(.05,18,0);assert(!c.$,'entry grace prevents capture');
g.st='alert';g.t=0;c.fe=1;c.ue(.05,30,0);assert(!c.$,'full meter alone never catches');
g.st='chase';g.x=0;g.z=-.6;c.ue(.05,30,0);assert(!c.$,'distant chase never catches');
g.st='chase';g.z=.1;c.ue(.05,30,0);assert(c.$);assert(c.k);assert.equal(messages.filter(m=>m.peekCaptureStart).length,1);
assert.equal(messages.filter(m=>m.peekCaught).length,0,'capture does not eject immediately');
for(let n=0;n<80;n++)c.captureView(.05);
assert.equal(messages.filter(m=>m.peekCaught).length,0,'guard sequence plays before ejecting');
for(let n=0;n<25;n++)c.captureView(.05);
assert.equal(messages.filter(m=>m.peekCaught).length,1);assert.equal(messages.filter(m=>m.peekCaptureBeat).length,3);
assert(Number.isFinite(c.Ct.position.x)&&Number.isFinite(c.Ct.quaternion.w));
assert.equal(c.nt.m,0,'movement is cleared');
// Parent HUD must retain iframe during capture and block exits/late pickups.
const d=w.document.createElement('div');w.document.body.append(d);const sounds=[];let saves=0;
w.d=d;w.pk={contentWindow:{}};w.G={seal:{},loot:{cnt:{}}};w.GATES=[{ep:8}];w.cur=0;w.RELICS=[];
w.relics=()=>({});w.sfx=x=>sounds.push(x);w.save=()=>saves++;w.toast=()=>{};
w.el=(tag,cls='',text='')=>{const n=w.document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const dash=fs.readFileSync(__dirname+'/dash.js','utf8'),hs=dash.indexOf('  function hud(){'),he=dash.indexOf("  if(initialTab===",hs);
w.eval(dash.slice(hs,he)+'\nhud();');
const send=data=>w.dispatchEvent(new w.MessageEvent('message',{source:w.pk.contentWindow,data}));
send({peekCaptureStart:1});assert(d.querySelector('button').hidden);assert.equal(d.querySelectorAll('.caught').length,0);
send({peekExit:1});send({peekCollected:'late',id:'late'});assert.equal(saves,0);
send({peekCaught:1});assert.equal(d.querySelectorAll('.caught').length,1);assert.equal(saves,1);
send({peekCaught:1});assert.equal(d.querySelectorAll('.caught').length,1);assert.equal(saves,1);
console.log('PASS: forgiving visibility/cover/grace; physical-contact-only capture; 4.6s camera/guard sequence; single final event; parent blocks banking, late pickups and duplicate results.');
