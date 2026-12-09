/* Effects ride inside #world, inheriting its existing pan and crop unchanged. */
const E11FX=(()=>{
 let active=null,timers=[],audio=null,master=null,nodes=[],serial=0;
 const events={'0:0':'fleet','0:2':'impact','1:1':'release','1:2':'portal','2:1':'steps','3:2':'bite','3:3':'shutdown'};
 function later(fn,ms){const token=serial;const t=setTimeout(()=>{if(token===serial&&E11ON)fn();},ms);timers.push(t);}
 function unlock(){try{if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=S.muted?0:.34;master.connect(audio.destination);}audio.resume?.();}catch{audio=null;}}
 function silence(){nodes.forEach(n=>{try{n.stop();}catch{}try{n.disconnect();}catch{}});nodes=[];}
 function clear(){serial++;timers.forEach(clearTimeout);timers=[];silence();active?.remove();active=null;}
 function tone(freq,end,duration,delay=0,type='sine',volume=.3){
  if(S.muted||!audio||!master)return;const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(15,end),now+duration);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(volume,now+.025);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.connect(g);g.connect(master);o.start(now);o.stop(now+duration+.03);nodes.push(o);
 }
 function noise(duration,delay,cutoff,volume=.4){
  if(S.muted||!audio)return;const n=Math.ceil(audio.sampleRate*duration),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(master);s.start(audio.currentTime+delay);nodes.push(s);
 }
 function sound(kind){
  if(S.muted||e11Speaking)return;Snd.music(false);if(master)master.gain.value=.34;
  if(kind==='fleet'){tone(65,105,1.4,0,'sine',.2);tone(130,210,1.4,0,'triangle',.08);}
  if(kind==='impact'){tone(900,100, .3,0,'sawtooth',.12);[.25,.52,.78].forEach(d=>{noise(.8,d,700,.6);tone(105,23,.65,d,'sine',.6);});}
  if(kind==='release'){tone(1200,1800,.15,0,'sine',.25);tone(650,90,1.1,.18,'triangle',.15);}
  if(kind==='portal'){tone(90,480,1.7,0,'sine',.22);tone(135,720,1.7,0,'triangle',.07);noise(.9,1.2,1800,.12);}
  if(kind==='steps'){[0,.65].forEach(d=>{tone(65,22,.38,d,'sine',.55);noise(.35,d,200,.35);});}
  if(kind==='bite'){noise(.16,0,2200,.35);[.15,.3,.48,.75,1].forEach(d=>{noise(.09,d,3200,.15);tone(230,930,.12,d,'sawtooth',.06);});tone(90,600,1.1,.15,'triangle',.07);}
  if(kind==='shutdown'){tone(1200,35,1.4,0,'sine',.2);noise(.08,1.4,700,.2);}
 }
 function svg(html){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1000 600');s.setAttribute('preserveAspectRatio','none');s.innerHTML=html;return s;}
 function decorate(panel,kind){
  if(kind==='fleet')panel.append(el('div','fx11window'));
  if(kind==='impact'){
   panel.append(svg('<g class="fx11beams" stroke="#a3ff9c" stroke-width="7"><path d="M60 0L420 270M300 0L470 200M630 0L580 260M950 0L660 270"/></g>'));
   [30,43,56,64].forEach((x,i)=>{const bloom=el('i','fx11explosion');bloom.style.left=x+'%';bloom.style.top=(47+i%2*12)+'%';bloom.style.setProperty('--delay',i*.18+'s');panel.append(bloom);const smoke=el('i','fx11smoke');smoke.style.left=x+'%';smoke.style.top='42%';smoke.style.setProperty('--delay',i*.18+'s');panel.append(smoke);});
  }
  if(kind==='release')panel.append(el('div','fx11pass'),el('div','fx11bars'));
  if(kind==='portal'){const aperture=el('div','fx11opening');aperture.append(el('i','fx11cover'));panel.append(aperture);}
  if(kind==='steps'){panel.append(el('div','fx11foot fx11footA'),el('div','fx11foot fx11footB'));}
  if(kind==='bite'){
   panel.append(svg('<g class="fx11current" fill="none" stroke-linejoin="round"><path d="M210 580L300 470L440 390L510 365L565 370L610 310L650 340L680 270L720 300L755 230"/><path d="M565 370L590 400L610 370M650 340L630 300L660 290M680 270L710 250L700 220"/></g>'));
   const spark=el('i','fx11spark');spark.style.left='72%';spark.style.top='48%';panel.append(spark);
  }
  if(kind==='shutdown'){
   // The final panel already contains the flat, inactive wall. Temporarily place
   // the earlier forest view ONLY inside its arch and collapse that overlay.
   const aperture=el('div','fx11tv');const forest=el('div','fx11forest');aperture.append(forest,el('i','fx11tvline'),el('i','fx11tvdot'));panel.append(aperture);
  }
 }
 function settled(layer){layer.classList.remove('playing');layer.classList.add('settled');}
 function attach(ch,beat,host=null,force=false){
  clear();const kind=events[ch+':'+beat];if(!kind||!E11ON)return null;
  const E=e11State(),key=ch+':'+beat;E.effects ||= {};const seen=!!E.effects[key];const layer=el('div','fx11layer');layer.dataset.effect=kind;layer.setAttribute('aria-hidden','true');
  let panel;
  if(host){host.append(layer);panel=el('div','fx11panel');layer.append(panel);}
  else{layer.classList.add('fx11world');layer.style.width=IW+'px';layer.style.height=IH+'px';const r=E11_RECTS[ch][beat];panel=el('div','fx11panel');panel.style.cssText=`left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%`;layer.append(panel);world.append(layer);}
  active=layer;decorate(panel,kind);if(force||!seen)layer.classList.add('awaiting');else settled(layer);
  const playEffect=()=>{
   if(!layer.isConnected||!E11ON)return;layer.classList.remove('awaiting','settled','playing');void layer.offsetWidth;layer.classList.add('playing');sound(kind);E.effects[key]=true;e11Save();later(()=>{settled(layer);silence();},kind==='impact'?2800:2200);
  };
  if(force||!seen)later(playEffect,host?50:1150);
  return ()=>{clear();attach(ch,beat,host,true);};
 }
 const mute=()=>{if(master)master.gain.value=S.muted?0:.34;};document.addEventListener('click',e=>{if(e.target.closest?.('#mute'))mute();});
 return {attach,clear,unlock,silence,events};
})();
