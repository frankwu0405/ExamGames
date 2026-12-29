// Mock exams: the papers each child handed in, read from the save's mockLog (shared format, Dec 27 alignment plan).
// Read-only. Nothing here writes to a save, to the cloud or to the games.
const SUBJECTS={en:'English',ma:'Math',sci:'Science'};
const subjectName=(sub,world)=>sub==='ma'&&world==='lemon'?'Maths':SUBJECTS[sub]||String(sub||'Paper');
const num=v=>typeof v==='number'&&isFinite(v)?v:Number(v)||0;
const fmt=n=>String(Math.round(num(n)*2)/2);
export function mockPapers(record){
 const log=record?.state?.mockLog;
 if(!Array.isArray(log))return null;
 return log.filter(e=>e&&typeof e==='object'&&e.at).map(e=>({
  sub:String(e.sub||''),at:num(e.at),ms:num(e.ms),score:num(e.score),teach:e.teach!=null?num(e.teach):null,est:!!e.est,
  secs:(Array.isArray(e.secs)?e.secs:[]).filter(Array.isArray).map(s=>({name:String(s[0]??''),got:num(s[1]),of:num(s[2])})),
  miss:(Array.isArray(e.miss)?e.miss:[]).filter(Array.isArray).map(m=>({q:String(m[0]??''),given:String(m[1]??''),right:String(m[2]??''),sec:String(m[3]??'')}))
 })).sort((a,b)=>b.at-a.at);
}
export function mockSummary(record){
 const papers=mockPapers(record)||[],out={};
 for(const p of papers){const s=out[p.sub]=out[p.sub]||{n:0,best:0,last:null};s.n++;s.best=Math.max(s.best,p.score);if(!s.last)s.last=p;}
 return out;
}
const when=t=>new Date(t).toLocaleString('en',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const minutes=ms=>ms>0?Math.max(1,Math.round(ms/60000))+' min':'';
const tone=n=>n>=80?'good':n>=60?'ok':'low';
export function mockStyles(){
 if(document.getElementById('mock-styles'))return;
 const s=document.createElement('style');s.id='mock-styles';s.textContent=`
.mock-student{grid-column:1/-1;width:100%;box-sizing:border-box;border:1px solid #dce3d4;border-radius:7px;background:#fff;margin:0 0 18px;overflow:hidden}
.mock-student>header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px 20px;border-bottom:1px solid #edf0e8}
.mock-student>header h3{font-size:16px;color:#293a2e;margin:0}
.mock-bests{display:flex;gap:18px;flex-wrap:wrap;font-size:12px;color:#6b746d}
.mock-bests b{display:block;font-size:18px;color:#293a2e;font-variant-numeric:tabular-nums}
.mock-note{padding:16px 20px;font-size:13px;color:#7c876f;line-height:1.7}
.mock-paper{border-bottom:1px solid #edf0e8}.mock-paper:last-child{border:0}
.mock-paper summary{display:grid;grid-template-columns:minmax(120px,1fr) 90px 80px minmax(0,2.2fr) 18px;gap:14px;align-items:center;padding:13px 20px;cursor:pointer;list-style:none;font-size:13px;color:#485442}
.mock-paper summary::-webkit-details-marker{display:none}
.mock-paper summary:hover{background:#fbfcf8}
.mock-paper summary::after{content:'▸';color:#9ba48f;transition:transform .15s}
.mock-paper[open] summary::after{transform:rotate(90deg)}
.mock-paper .date small{display:block;font-size:10px;color:#9ba48f;margin-top:3px}
.mock-score{font-weight:700;font-size:15px;font-variant-numeric:tabular-nums}
.mock-score.good{color:#2b6b4c}.mock-score.ok{color:#a47e47}.mock-score.low{color:#b0533c}
.mock-score small{font-weight:400;font-size:11px;color:#9ba48f}
.mock-bars{display:flex;gap:3px;align-items:flex-end;height:22px;min-width:0;overflow:hidden}
.mock-bars i{flex:1;max-width:26px;background:#e3e9dc;border-radius:2px;position:relative;height:100%}
.mock-bars i b{position:absolute;left:0;right:0;bottom:0;background:var(--world);border-radius:2px;opacity:.75}
.mock-body{padding:4px 20px 20px;background:#fbfcf8}
.mock-body h4{font-size:12px;letter-spacing:.5px;color:#85907d;margin:16px 0 8px;font-weight:600}
.mock-secs{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:6px 18px;font-size:12px;color:#485442}
.mock-secs div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px dashed #e1e6db;padding:5px 0}
.mock-secs div.lost span:last-child{color:#b0533c;font-weight:600}
.mock-miss{width:100%;border-collapse:collapse;font-size:12px;background:#fff;border:1px solid #e5e9df}
.mock-miss th{font-size:10px;letter-spacing:.6px;color:#85907d;text-align:left;padding:8px 10px;background:#f8f9f5;border-bottom:1px solid #e1e6db;font-weight:600}
.mock-miss td{padding:9px 10px;border-bottom:1px solid #edf0e8;vertical-align:top;color:#485442;line-height:1.5}
.mock-miss td.given{color:#b0533c}.mock-miss td.right{color:#2b6b4c;font-weight:600}
.mock-miss td.sec{color:#9ba48f;font-size:11px}
.mock-flags{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}
.mock-flags span{background:#faf1df;color:#a47e47;font-size:11px;border-radius:5px;padding:4px 7px}
@media (max-width:700px){.mock-paper summary{grid-template-columns:1fr auto 14px;row-gap:6px}.mock-paper summary .subj{grid-column:1}.mock-paper summary .mock-bars{grid-column:1/-1;grid-row:3}.mock-paper summary::after{grid-column:3;grid-row:1}.mock-miss thead{display:none}.mock-miss tr{display:block;border-bottom:1px solid #edf0e8;padding:8px 0}.mock-miss td{display:block;border:0;padding:2px 10px}.mock-miss td::before{content:attr(data-label)' ';font-size:10px;color:#9ba48f;letter-spacing:.5px}}
`;document.head.append(s);
}
export function paperRows(el,record,world){
 const papers=mockPapers(record);
 if(papers==null)return [el('p',{class:'mock-note'},record.world==='seven'
  ?'No papers yet. Rocket Base\u2019s Star Academy isn\u2019t in Seven\u2019s live game yet, so his papers will show here once it is.'
  :'No mock papers handed in yet.')];
 if(!papers.length)return [el('p',{class:'mock-note'},'No mock papers handed in yet.')];
 return papers.map(p=>{
  const lost=p.secs.reduce((n,s)=>n+Math.max(0,s.of-s.got),0);
  const bars=el('span',{class:'mock-bars','aria-hidden':'true'},...p.secs.map(s=>el('i',{title:s.name+': '+fmt(s.got)+' / '+fmt(s.of)},el('b',{style:{height:(s.of?Math.round(s.got/s.of*100):0)+'%'}}))));
  const missText=p.miss.length?p.miss.length+' wrong':p.secs.length?'none wrong':'';
  const summary=el('summary',{},
   el('span',{class:'date'},when(p.at),el('small',{},[minutes(p.ms),missText].filter(Boolean).join(' · '))),
   el('span',{class:'subj'},el('span',{class:'world-tag'},subjectName(p.sub,record.world))),
   el('span',{class:'mock-score '+tone(p.score)},fmt(p.score),el('small',{},' / 100')),
   bars);
  const body=el('div',{class:'mock-body'});
  if(p.secs.length){body.append(el('h4',{},'SECTIONS'),el('div',{class:'mock-secs'},...p.secs.map(s=>el('div',{class:s.got<s.of?'lost':''},el('span',{},s.name),el('span',{},fmt(s.got)+' / '+fmt(s.of))))));}
  if(p.miss.length){
   const t=el('table',{class:'mock-miss'},el('thead',{},el('tr',{},...['QUESTION','THEIR ANSWER','RIGHT ANSWER','SECTION'].map(x=>el('th',{},x)))));
   const tb=el('tbody');for(const m of p.miss)tb.append(el('tr',{},el('td',{'data-label':'Q'},m.q),el('td',{class:'given','data-label':'Answered'},m.given||'(blank)'),el('td',{class:'right','data-label':'Right'},m.right),el('td',{class:'sec','data-label':'Section'},m.sec)));
   t.append(tb);body.append(el('h4',{},'QUESTIONS GOT WRONG ('+p.miss.length+')'),el('div',{class:'table-wrap'},t));
   if(p.miss.length>=30)body.append(el('p',{class:'muted'},'The game keeps up to 30 wrong questions per paper.'));
  }else if(p.secs.length&&lost>0){body.append(el('p',{class:'muted'},'Points were lost on writing or partly-right answers, which the game doesn\u2019t list as wrong questions.'));}
  else if(!p.secs.length){body.append(el('p',{class:'muted'},'This paper was handed in before the game kept sections and wrong answers, so only its score and date were saved.'));}
  else body.append(el('p',{class:'muted'},'Full marks: nothing wrong on this paper.'));
  const flags=[];if(p.est)flags.push('Writing was marked by the game\u2019s estimate');if(p.teach!=null)flags.push('Re-marked by a grown-up: '+fmt(p.teach));
  if(flags.length)body.append(el('div',{class:'mock-flags'},...flags.map(f=>el('span',{},f))));
  return el('details',{class:'mock-paper'},summary,body);
 });
}
export const tint=(node,color)=>{node.style.setProperty('--world',color);return node;};
export function studentBlock(el,record,world){
 const sum=mockSummary(record),bests=Object.entries(sum);
 return tint(el('article',{class:'mock-student'},
  el('header',{},el('div',{},el('h3',{},record.name),el('div',{class:'save-code'},world.label+' · '+world.title+' · '+record.id)),
   bests.length?el('div',{class:'mock-bests'},...bests.map(([sub,s])=>el('div',{},el('b',{},fmt(s.last.score)),subjectName(sub,record.world)+' latest · best '+fmt(s.best)+' · '+s.n+' paper'+(s.n===1?'':'s')))):null),
  ...paperRows(el,record,world)),world.color);
}
