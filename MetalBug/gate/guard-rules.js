/* Gate expedition: forgiving stealth rules, independent of rendering. */
(function(root){
  const tuning=Object.freeze({range:1.35,halfAngle:.40,coverRadius:.56,alertTime:1.5,
    loseTime:1.05,catchDistance:.22,chaseSpeed:.44,spawnGrace:4,noiseRadius:.95,
    caughtDuration:4.6});
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
  function hidden(player,cover){return cover.some(p=>Math.hypot(player.x-p[0],player.z-p[1])<tuning.coverRadius);}
  function blocked(guard,player,cover){
    const dx=player.x-guard.x,dz=player.z-guard.z,d2=dx*dx+dz*dz;
    if(!d2)return false;
    return cover.some(p=>{
      const t=((p[0]-guard.x)*dx+(p[1]-guard.z)*dz)/d2;
      return t>.12&&t<.92&&Math.hypot(p[0]-guard.x-t*dx,p[1]-guard.z-t*dz)<.22;
    });
  }
  function sees(guard,player,cover,scale=1){
    if(hidden(player,cover)||blocked(guard,player,cover))return false;
    const dx=player.x-guard.x,dz=player.z-guard.z,d=Math.hypot(dx,dz);
    const chase=guard.st==='chase';
    return d>.05&&d<tuning.range*scale*(chase?1.15:1)&&
      (dx*Math.sin(guard.yaw)+dz*Math.cos(guard.yaw))/d>Math.cos(chase?.62:tuning.halfAngle);
  }
  function suspicion(value,visible,dt){return clamp(value+(visible?.36:-.75)*dt,0,1);}
  function canCatch(guard,player,isHidden,grace){return !grace&&!isHidden&&guard.st==='chase'&&Math.hypot(player.x-guard.x,player.z-guard.z)<tuning.catchDistance;}
  function captureFrame(seconds){return {turn:ease(seconds/.65),approach:ease((seconds-.5)/1.25),
    reach:ease((seconds-1.65)/.65),push:ease((seconds-2.55)/1.35),
    fade:ease((seconds-3.7)/.7),done:seconds>=tuning.caughtDuration,
    caption:seconds<1.5?'Don’t move.':seconds<2.6?'The guard grabs your shoulder.':seconds<3.7?'Back through the gate!':'The gate slams shut.'};}
  root.GateGuardRules=Object.freeze({tuning,hidden,blocked,sees,suspicion,canCatch,captureFrame});
  if(typeof module!=='undefined'&&module.exports)module.exports=root.GateGuardRules;
})(typeof window!=='undefined'?window:globalThis);
