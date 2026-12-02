const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname,source=fs.readFileSync(root+'/gate.js','utf8'),dash=fs.readFileSync(fs.existsSync(root+'/dash.js')?root+'/dash.js':root+'/../dash.js','utf8');
const controls=source.slice(source.indexOf('var gateManaged='),source.indexOf('var Ct=new Zt'));
const entry=source.slice(source.indexOf('window.enterGate=()=>'),source.indexOf('function Sv()'));
const c={Math,performance:{now:()=>100},It:{uC:{value:0},uR:{value:0},uSeal:{value:0},uAccess:{value:1}},Zr:null};c.window=c;vm.createContext(c);vm.runInContext(controls+entry,c);
c.setCharge(1);c.setReveal(.35);assert.equal(c.It.uR.value,.35,'standalone test controls retain their preview');
c.setGateState({sealed:true,passable:false});c.setReveal(1);c.enterGate();assert.equal(c.It.uR.value,0);assert.equal(c.It.uC.value,1,'powered frame remains lit');assert.equal(c.Zr,null,'sealed gate cannot start entry');
c.setGateState({sealed:false,passable:true});c.setReveal(0);assert.equal(c.It.uR.value,1,'passage stays clear despite stale reveal values');c.enterGate();assert(c.Zr);
c.setGateState({sealed:true,passable:true});assert.equal(c.It.uAccess.value,0);assert.equal(c.It.uR.value,0);assert.equal(c.Zr,null);
c.setGateState({sealed:false,passable:false});c.setReveal(1);c.enterGate();assert.equal(c.It.uR.value,0);assert.equal(c.Zr,null);
// Exercise the actual workshop payload builder for initial loading and later updates.
const stateCode=dash.match(/const portalState=i=>\([^\n]+/)[0];
const sendCode=dash.slice(dash.indexOf('const post=o=>'),dash.indexOf('  let thumbs=',dash.indexOf('const post=o=>')));
const sent=[],p={Number,flags:[{built:false,on:false,sealed:false}],frLoc:0,fr:{contentWindow:{postMessage:o=>sent.push(o)}}};p.gateOn=i=>p.flags[i].on;p.sealed=i=>p.flags[i].sealed;p.built=i=>p.flags[i].built;vm.createContext(p);vm.runInContext(stateCode+'\n'+sendCode+'\nglobalThis.send=post;',p);
p.send({charge:.4,reveal:1});assert.equal(sent.at(-1).reveal,0);assert.equal(sent.at(-1).charge,.4);
p.flags[0]={built:true,on:true,sealed:true};p.send({charge:.12,reveal:1});assert.equal(sent.at(-1).charge,1);assert.equal(sent.at(-1).reveal,0);assert.equal(sent.at(-1).portalState.sealed,true);
p.flags[0].sealed=false;p.send({charge:.2,reveal:0});assert.equal(sent.at(-1).charge,1);assert.equal(sent.at(-1).reveal,1);assert.equal(sent.at(-1).portalState.passable,true);
p.frLoc='base';p.send({baseView:'in'});assert.equal(sent.at(-1).portalState,undefined,'base-view messages are unaffected');
// A seal returns before texture lookup, and blocked portals are not rendered to the destination target.
const shader=source.slice(source.indexOf('fragmentShader:`varying vec2 w;'),source.indexOf('}`}),Cl=',source.indexOf('fragmentShader:`varying vec2 w;')));
assert(shader.indexOf('if(uSeal>.5)')<shader.indexOf('texture2D(uWorld'));assert(shader.includes('gl_FragColor=vec4(broken,inside);return;'));assert(shader.includes('if(uAccess<.5){gl_FragColor=vec4(0.);return;}'));
assert(source.includes('It.uAccess.value>.5&&It.uSeal.value<.5&&It.uR.value>.001'));
assert(!dash.includes('to=dim?0:.85'));assert(dash.includes("'&access='"));assert(dash.includes('post({charge:1,reveal:1});'));
new vm.Script(source);new vm.Script(dash);
console.log('PASS: sealed frame stays powered; sealed/inactive centers never reveal destination or allow entry; passable centers stay fully clear; old reveal/charge messages cannot override state; base messages unchanged; shader branch ordering and JS syntax.');
