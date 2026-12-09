/* Effects ride inside #world, inheriting its existing pan and crop unchanged. */
const E11FX=(()=>{
 let active=null,timers=[],audio=null,master=null,nodes=[],serial=0;
 const events={
  '0:0':'fleet','0:1':'standoff','0:2':'impact','0:3':'armor',
  '1:0':'recoil','1:1':'release','1:2':'portal','1:3':'crossing',
  '2:0':'forest','2:1':'steps','2:2':'reveal','2:3':'memory',
  '3:0':'chase','3:1':'reach','3:2':'bite','3:3':'shutdown'
 };
 function later(fn,ms){const token=serial;const t=setTimeout(()=>{if(token===serial&&E11ON)fn();},ms);timers.push(t);}
 function unlock(){try{if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=S.muted?0:.34;master.connect(audio.destination);}audio.resume?.();}catch{audio=null;}}
 function silence(){nodes.forEach(({source,chain})=>{source.onended=null;try{source.stop();}catch{}chain.forEach(n=>{try{n.disconnect();}catch{}});});nodes=[];}
 function track(source,...chain){const entry={source,chain:[source,...chain]};nodes.push(entry);source.onended=()=>{entry.chain.forEach(n=>{try{n.disconnect();}catch{}});nodes=nodes.filter(n=>n!==entry);};}
 function clear(){serial++;timers.forEach(clearTimeout);timers=[];silence();active?.remove();active=null;}
 function tone(freq,end,duration,delay=0,type='sine',volume=.3){
  if(S.muted||!audio||!master)return;const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),now+duration);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(volume,now+.025);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.connect(g);g.connect(master);track(o,g);o.start(now);o.stop(now+duration+.03);
 }
 function noise(duration,delay,cutoff,volume=.4){
  if(S.muted||!audio)return;const n=Math.ceil(audio.sampleRate*duration),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(master);track(s,f,g);s.start(audio.currentTime+delay);
 }
 function sound(kind){
  if(S.muted||e11Speaking)return;Snd.music(false);if(master)master.gain.value=.34;
  if(kind==='fleet'){tone(65,105,1.4,0,'sine',.2);tone(130,210,1.4,0,'triangle',.08);}
  if(kind==='standoff'){[0,.45].forEach(d=>{tone(180,410,.55,d,'triangle',.1);noise(.18,d,1500,.08);});}
  if(kind==='impact'){tone(900,100, .3,0,'sawtooth',.12);[.25,.52,.78].forEach(d=>{noise(.8,d,700,.6);tone(105,23,.65,d,'sine',.6);});}
  if(kind==='armor'){tone(240,720,1.2,0,'sine',.13);noise(.8,.5,900,.08);}
  if(kind==='recoil'){tone(140,48,1.6,0,'triangle',.12);noise(.6,.1,350,.07);}
  if(kind==='release'){tone(1200,1800,.15,0,'sine',.25);tone(650,90,1.1,.18,'triangle',.15);}
  if(kind==='portal'){tone(90,480,1.7,0,'sine',.22);tone(135,720,1.7,0,'triangle',.07);noise(.9,1.2,1800,.12);}
  if(kind==='crossing'){noise(1.3,0,1500,.18);tone(280,660,1.3,0,'sine',.09);}
  if(kind==='forest'){noise(1.9,0,1000,.07);tone(1400,1800,.18,.4,'sine',.045);tone(1750,1300,.22,.7,'sine',.035);}
  if(kind==='steps'){[0,.65].forEach(d=>{tone(65,22,.38,d,'sine',.55);noise(.35,d,200,.35);});}
  if(kind==='reveal'){tone(85,32,1.3,0,'sawtooth',.09);noise(1.1,.1,400,.16);}
  if(kind==='memory'){[440,554,660].forEach((f,i)=>tone(f,f*1.01,.9,i*.25,'sine',.09));}
  if(kind==='chase'){noise(1.25,0,650,.2);tone(105,38,1.1,0,'sawtooth',.12);[.4,.85].forEach(d=>{tone(70,25,.3,d,'sine',.25);noise(.25,d,450,.15);});}
  if(kind==='reach'){noise(1.6,0,2000,.16);tone(220,880,1.3,0,'triangle',.08);}
  if(kind==='bite'){noise(.16,0,2200,.35);[.15,.3,.48,.75,1].forEach(d=>{noise(.09,d,3200,.15);tone(230,930,.12,d,'sawtooth',.06);});tone(90,600,1.1,.15,'triangle',.07);}
  if(kind==='shutdown'){tone(1200,35,1.4,0,'sine',.2);noise(.08,1.4,700,.2);}
 }
 function svg(html){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1000 600');s.setAttribute('preserveAspectRatio','none');s.innerHTML=html;return s;}
 function specks(panel,cls,points){points.forEach(([x,y],i)=>{const p=el('i',cls);p.style.left=x+'%';p.style.top=y+'%';p.style.setProperty('--delay',i*.12+'s');panel.append(p);});}
 function decorate(panel,kind){
  if(kind==='fleet'){panel.append(el('div','fx11window'));specks(panel,'fx11shiplight',[[31,27],[43,42],[61,32],[54,51]]);}
  if(kind==='standoff')panel.append(svg('<g class="fx11charge" fill="none" stroke="#ff5e66" stroke-width="8"><path d="M245 165L380 310"/><path d="M20 210L73 192M170 300L230 275M870 185L930 165"/></g>'));
  if(kind==='impact'){
   panel.append(svg('<g class="fx11beams" stroke="#a3ff9c" stroke-width="7"><path d="M60 0L420 270M300 0L470 200M630 0L580 260M950 0L660 270"/></g>'));
   [30,43,56,64].forEach((x,i)=>{const bloom=el('i','fx11explosion');bloom.style.left=x+'%';bloom.style.top=(47+i%2*12)+'%';bloom.style.setProperty('--delay',i*.18+'s');panel.append(bloom);const smoke=el('i','fx11smoke');smoke.style.left=x+'%';smoke.style.top='42%';smoke.style.setProperty('--delay',i*.18+'s');panel.append(smoke);});
  }
  if(kind==='armor'){
   panel.append(svg('<g class="fx11armor" fill="none" stroke="#b7ff84" stroke-width="9" stroke-linecap="round"><path d="M438 527L442 440L450 390L550 390L565 440L567 527M407 423L385 380M592 423L620 380"/></g>'));
   specks(panel,'fx11ember',[[26,87],[34,82],[65,86],[71,78]]);
  }
  if(kind==='recoil'){panel.append(el('div','fx11warning'),el('div','fx11haze'));}
  if(kind==='release')panel.append(el('div','fx11pass'),el('div','fx11bars'));
  if(kind==='portal'){const aperture=el('div','fx11opening');aperture.append(el('i','fx11cover'));panel.append(aperture);}
  if(kind==='crossing')panel.append(svg('<g class="fx11crossing" fill="none" stroke="#9bffff" stroke-width="4"><path d="M620 390Q450 420 310 330M720 480Q480 490 330 390M550 240Q420 210 300 260"/></g>'));
  if(kind==='forest'){panel.append(el('div','fx11sunshaft'));specks(panel,'fx11mote',[[12,45],[26,26],[42,55],[65,19],[83,63],[18,72]]);specks(panel,'fx11leaf',[[9,22],[22,37],[85,35]]);}
  if(kind==='steps'){panel.append(el('div','fx11foot fx11footA'),el('div','fx11foot fx11footB'),el('div','fx11ripple fx11rippleA'),el('div','fx11ripple fx11rippleB'));}
  if(kind==='reveal')panel.append(svg('<g class="fx11threat" fill="none" stroke="#ffd38f" stroke-width="5"><path d="M695 225Q635 190 675 135M735 240Q790 200 765 140"/></g>'));
  if(kind==='memory'){panel.append(el('div','fx11memory'));specks(panel,'fx11memoryMote',[[43,32],[52,18],[65,26],[58,43]]);}
  if(kind==='chase'){
   panel.append(svg('<g class="fx11roar" fill="none" stroke="#f1d6a5" stroke-width="5"><path d="M460 270Q500 315 475 360M500 240Q565 310 520 390M540 220Q620 310 570 420"/></g>'));
   specks(panel,'fx11dust',[[36,84],[52,83],[63,77]]);specks(panel,'fx11leaf fx11chaseleaf',[[31,50],[58,62],[71,31]]);
  }
  if(kind==='reach'){
   panel.append(svg('<g class="fx11speed" fill="none" stroke="#c7f9ff" stroke-width="3"><path d="M130 80L760 190M270 100L840 200M60 450L650 360M180 540L800 400"/></g>'));
   panel.append(el('div','fx11rim'));
  }
  if(kind==='bite'){
   panel.append(svg('<g class="fx11current" fill="none" stroke-linejoin="round"><path d="M210 580L300 470L440 390L510 365L565 370L610 310L650 340L680 270L720 300L755 230"/><path d="M565 370L590 400L610 370M650 340L630 300L660 290M680 270L710 250L700 220"/></g>'));
   const spark=el('i','fx11spark');spark.style.left='72%';spark.style.top='48%';panel.append(spark);
  }
  if(kind==='shutdown'){
   // The final panel already contains the flat, inactive wall. Temporarily place
   // the earlier forest view ONLY inside its arch and collapse that overlay.
   const aperture=el('div','fx11tv');const forest=el('div','fx11forest');aperture.append(forest,el('i','fx11tvline'),el('i','fx11tvdot'));panel.append(aperture);specks(panel,'fx11cablesmoke',[[69,64],[72,63]]);
  }
 }
 function settled(layer){layer.classList.remove('playing');layer.classList.add('settled');}
 function attach(ch,beat,host=null){
  clear();const kind=events[ch+':'+beat];if(!kind||!E11ON)return null;
  const layer=el('div','fx11layer');layer.dataset.effect=kind;layer.setAttribute('aria-hidden','true');
  let panel;
  if(host){host.append(layer);panel=el('div','fx11panel');layer.append(panel);}
  else{layer.classList.add('fx11world');layer.style.width=IW+'px';layer.style.height=IH+'px';const r=E11_RECTS[ch][beat];panel=el('div','fx11panel');panel.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;layer.append(panel);world.append(layer);}
  active=layer;decorate(panel,kind);layer.classList.add('awaiting');
  const playEffect=()=>{
   if(!layer.isConnected||!E11ON)return;layer.classList.remove('awaiting','settled','playing');void layer.offsetWidth;layer.classList.add('playing');sound(kind);later(()=>{settled(layer);silence();},kind==='impact'||kind==='shutdown'?2800:2200);
  };
  later(playEffect,host?50:1150);
  return ()=>attach(ch,beat,host);
 }
 const mute=()=>{if(master)master.gain.value=S.muted?0:.34;if(S.muted)silence();};document.addEventListener('click',e=>{if(e.target.closest?.('#mute'))mute();});
 return {attach,clear,unlock,silence,events};
})();
