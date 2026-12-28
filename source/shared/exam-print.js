// EXAM PRINT (Frank, 28 Dec): one print layout for every ExamGames mock exam (Pebble Town, Dino Valley, Rocket Base).
// Each game turns its own paper into the plain "print model" below; this file turns the model into a paper that prints
// like a school exam sheet: A3 landscape in two columns (or A4 portrait in one), black and white, a header with Name,
// Class, Date and Score / 100, the sections and points as on screen, write-on lines for typed answers, circle-the-answer
// choices, pictures sized for paper, no question split across a page break, page numbers, and an answer key at the end
// (on its own page, so a grown-up can leave it out). Printing never changes the child's save.
//
// Source of truth: source/shared/exam-print.js. Pebble Town and Dino Valley import it in their builds. Rocket Base has no
// build, so Seven/test/index.html carries a copy of this file between "EXAM PRINT (shared copy)" markers: copy it again
// after changing this file (node source/shared/copy-to-rocket.mjs).
//
// The print model:
//   { game: 'pebble' | 'dino' | 'rocket', crest: '🦕', school: 'OLD QUILL’S SCROLL SCHOOL', title: 'GRADE 3 ENGLISH ...',
//     tag: 'one line of the game's story', fields: [['Name', 'Lemon'], ['Class', 'Dino Valley'], ['Date', '']],
//     total: 100, code: 'paper version', sections: [SECTION], key: [KEYSEC], keyNote: 'line for the grown-up' }
//   SECTION = { part: 'Part A: Words', title: 'Spelling', ins: 'Listen and write.', pts: 10, ex: 'example text',
//     bank: ['word', ...], passage: { title, paras: [...], pic }, note, cols: 1-4, num: true (number the items), items: [ITEM] }
//   ITEM = { segs: [SEG], wide, num: false (no number: the item text has its own), split: true (a long item, like an essay, that may run over a page) } · SEG =
//     'text' · { br } · { pic: '🦷' } big emoji picture · { img: url, alt, pic: emoji fallback, small }
//     { line: width in em (default 7), num } a write-on line · { circle: [options], style: 'paren' | 'abc' | 'tf' | 'list' }
//     { write: number of ruled lines } · { words: 'scrambled / words' } · { col: ['34', '× 6'] } column sum
//     { box: [[label, lines], ...] } labelled answer boxes (Equation / Calculation / Answer) · { listen: 'word' } (said by a grown-up)
//     { check } a box to tick or cross · { html: '...' } (already escaped, for a game's own table or graph)
//   KEYSEC = { title: 'Part A · Spelling', pts: 10, items: [{ ans: 'answer text', read: 'what to read aloud' }] }
export const ExamPrint = (() => {
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const abc = 'abcdefgh';

  function seg(g) {
    if (g == null || g === '' || g === false) return '';
    if (typeof g === 'string' || typeof g === 'number') return `<span class="t">${esc(g)}</span>`;
    if (g.br) return '<span class="br"></span>';
    if (g.html) return g.html;
    // every picture, photo or emoji, sits in the same size of box (Frank, 28 Dec: pictures all the same size)
    if (g.img) return `<span class="ph"><img src="${esc(g.img)}" alt="${esc(g.alt || '')}" onerror="this.parentNode.className='ph emo';this.parentNode.textContent=${esc(JSON.stringify(g.pic || ''))}"></span>`;
    if (g.pic) return `<span class="ph emo">${esc(g.pic)}</span>`;
    if (g.listen != null) return `<span class="listen">(listen)</span>`;
    if (g.line != null) return `<span class="ln" style="width:${Math.max(2.5, +g.line || 7)}em"></span>`;
    if (g.check) return '<span class="chk"></span>';
    if (g.words) return `<span class="words">${esc(g.words)}</span>`;
    if (g.col) return `<span class="col"><span>${esc(g.col[0])}</span><span class="u">${esc(g.col[1])}</span><span class="res"></span></span>`;
    if (g.write) return `<div class="write">${'<div class="rl"></div>'.repeat(Math.max(1, g.write))}</div>`;
    if (g.box) return `<div class="boxes">${g.box.map(([lab, n]) => `<div class="bx"><b>${esc(lab)}</b>${n > 1 ? `<div class="write">${'<div class="rl"></div>'.repeat(n)}</div>` : '<span class="ln fill"></span>'}</div>`).join('')}</div>`;
    if (g.circle) {
      const o = g.circle, st = g.style || 'paren';
      if (st === 'paren') return `<span class="paren">( ${o.map(esc).join(' <i>/</i> ')} )</span>`;
      if (st === 'tf') return `<span class="opts tf">${o.map(x => `<span class="opt">${esc(x)}</span>`).join('')}</span>`;
      if (st === 'list') return `<span class="opts">${o.map(x => `<span class="opt">${esc(x)}</span>`).join('')}</span>`;
      return `<span class="opts abc">${o.map((x, i) => `<span class="opt"><b>${abc[i]}.</b> ${esc(x)}</span>`).join('')}</span>`;
    }
    return '';
  }
  const fmt = n => String(Math.round(n * 2) / 2);
  function section(s, n0) {
    const head = [];
    if (s.part) head.push(`<div class="part">${esc(s.part)}</div>`);
    if (s.title || s.ins || s.pts) head.push(`<div class="ins"><span>${s.title ? `<b>${esc(s.title)}</b> ` : ''}${esc(s.ins || '')}</span>${s.pts ? `<span class="pts">____ / ${fmt(s.pts)}</span>` : ''}</div>`);
    if (s.ex) head.push(`<div class="ex">Example: ${esc(s.ex)}</div>`);
    if (s.note) head.push(`<div class="note">${esc(s.note)}</div>`);
    if (s.bank && s.bank.length) head.push(`<div class="bank">${s.bank.map(w => `<span>${esc(w)}</span>`).join('')}</div>`);
    if (s.html) head.push(s.html);
    const pas = s.passage ? `<div class="pas">${s.passage.title ? `<div class="ptitle">${esc(s.passage.title)}${s.passage.pic ? ' ' + esc(s.passage.pic) : ''}</div>` : ''}${(s.passage.paras || []).map(p => `<p>${esc(p)}</p>`).join('')}</div>` : '';
    let n = n0;
    const items = (s.items || []).map(it => { const num = s.num === false || it.num === false ? '' : `<span class="n">${++n}.</span>`;
      // a picture followed by its sentence sits beside it; a long writing item (an essay) may run on to the next page
      const g0 = (it.segs || [])[0], side = g0 && (g0.img || g0.pic) && typeof it.segs[1] === 'string';
      return `<div class="it${it.wide ? ' wide' : ''}${side ? ' side' : ''}${it.split ? ' split' : ''}">${num}<span class="body">${(it.segs || []).map(seg).join('')}</span></div>`; });
    const cols = Math.max(1, Math.min(4, s.cols || 1));
    // the heading travels with the first question (or the passage), so a section never starts at the foot of a column
    const first = items.length && !/class="it[^"]*split/.test(items[0]) ? (cols === 1 ? items.shift() : `<div class="items c${cols}">${items.splice(0, cols).join('')}</div>`) : '';
    const top = pas.length > 1400 ? `<div class="keep">${head.join('')}</div>${pas}<div class="keep">${first}</div>` : `<div class="keep">${head.join('')}${pas}${first}</div>`;
    return { html: `<section class="sec">${top}<div class="items c${cols}">${items.join('')}</div></section>`, n };
  }
  function keyHTML(m) {
    if (!m.key || !m.key.length) return '';
    let reads = [];
    const secs = m.key.map(k => { const lis = k.items.map(it => { if (it.read) reads.push([k.title, it.read]); return `<li>${it.read ? `<span class="rd">Read: “${esc(it.read)}”</span> ` : ''}${esc(it.ans == null ? '' : it.ans)}</li>`; }).join('');
      return `<div class="ksec"><b>${esc(k.title)}${k.pts ? ` (${fmt(k.pts)})` : ''}</b><ol>${lis}</ol></div>`; }).join('');
    return `<div class="key"><div class="khead"><b>Answer key</b> · ${esc(m.title)}${m.code ? ` · version ${esc(m.code)}` : ''}</div>` +
      `<p class="knote">${esc(m.keyNote || 'For the grown-up. Read the listening words aloud, then mark the paper with this key.')}</p>${secs}</div>`;
  }
  // one paper: the header, the fields and the sections
  function paperHTML(m) {
    // items are numbered from 1 in each section (like the papers on screen); a section with cont: true carries on the count
    let n = 0; const secs = (m.sections || []).map(s => { const r = section(s, s.cont ? n : 0); n = r.n; return r.html; }).join('');
    const fields = (m.fields || [['Name', ''], ['Class', ''], ['Date', '']]).map(([l, v]) => `<span class="fld"><b>${esc(l)}:</b><span class="fv">${esc(v || '')}</span></span>`).join('');
    return `<div class="one g-${esc(m.game || 'x')}"><header class="head"><div class="crest">${esc(m.crest || '')}</div><div class="hmid"><div class="school">${esc(m.school || '')}</div><div class="title">${esc(m.title || '')}</div>${m.tag ? `<div class="tag">${esc(m.tag)}</div>` : ''}</div>
<div class="score"><small>Score</small><span></span><small>/ ${esc(m.total || 100)}</small></div></header>
<div class="fields">${fields}${m.code ? `<span class="fld code">Version ${esc(m.code)}</span>` : ''}</div>
<div class="paper">${secs}<div class="end">End of the paper. Go back and check all your answers!</div></div></div>`;
  }
  // the whole printable document: one paper, or several (each starts on a new page; their keys follow at the end).
  // opts.size 'A3' | 'A4', opts.key true | false, opts.after = extra HTML after the keys (a tips sheet), opts.heading = the bar's name
  function html(models, opts = {}) {
    const ms = [].concat(models), m = ms[0] || {}, size = opts.size === 'A4' || (!opts.size && touchDevice()) ? 'A4' : 'A3', key = opts.key !== false, name = opts.heading || m.title || 'Practice exam';
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(name)}</title><style id="page">${pageCSS(size)}</style><style>${CSS}</style></head>
<body class="g-${esc(m.game || 'x')} s-${size}${key ? '' : ' nokey'}">
<div class="bar"><b>🖨 ${esc(name)}</b>
 <label><input type="radio" name="sz" value="A3"${size === 'A3' ? ' checked' : ''}> A3 sideways, 2 columns</label>
 <label><input type="radio" name="sz" value="A4"${size === 'A4' ? ' checked' : ''}> A4 upright</label>
 <label><input type="checkbox" id="k"${key ? ' checked' : ''}> Answer key at the end</label>
 <button id="go">Print</button><span class="hint">${esc(opts.hint || 'A new paper each time. Printing does not change the game.')}</span></div>
<main class="sheet">${ms.map(paperHTML).join('')}${ms.map(keyHTML).join('')}${opts.after ? `<div class="after">${opts.after}</div>` : ''}</main>
<script>${SCRIPT}</script></body></html>`;
  }
  // iPhones and iPads ignore the page size and margins, so they start on A4 upright, one column
  const touchDevice = () => { try { return /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)); } catch (e) { return false; } };
  const pageCSS = size => size === 'A4'
    ? '@page{size:A4 portrait;margin:11mm 11mm 13mm;@bottom-center{content:"Page " counter(page) " of " counter(pages);font:9pt Arial,sans-serif;color:#444}}'
    : '@page{size:A3 landscape;margin:11mm 12mm 13mm;@bottom-center{content:"Page " counter(page) " of " counter(pages);font:9pt Arial,sans-serif;color:#444}}';
  // runs inside the print page: the size and key switches, and Print waits for the pictures
  const SCRIPT = `(function(){var b=document.body,pg=document.getElementById('page');
function css(s){return s==='A4'?${JSON.stringify(pageCSS('A4'))}:${JSON.stringify(pageCSS('A3'))};}
document.querySelectorAll('input[name=sz]').forEach(function(r){r.onchange=function(){b.classList.remove('s-A3','s-A4');b.classList.add('s-'+r.value);pg.textContent=css(r.value);};});
document.getElementById('k').onchange=function(e){b.classList.toggle('nokey',!e.target.checked);};
function ready(cb){var im=[].slice.call(document.images).filter(function(i){return !i.complete;}),n=im.length,t=setTimeout(cb,4000);if(!n){clearTimeout(t);return cb();}im.forEach(function(i){i.onload=i.onerror=function(){if(--n<=0){clearTimeout(t);cb();}};});}
document.getElementById('go').onclick=function(){ready(function(){window.print();});};
if(location.hash==='#print'||window.__autoPrint)ready(function(){setTimeout(function(){window.print();},200);});})();`;
  const CSS = `
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#d9d6cf;color:#000;font:13pt/1.45 Andika,"Comic Neue",Arial,"Noto Sans TC","Microsoft JhengHei",sans-serif}
.bar{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;padding:10px 16px;background:#222;color:#fff;font:15px Arial,sans-serif}
.bar b{font-size:17px}.bar label{display:flex;gap:6px;align-items:center;cursor:pointer}.bar button{font:700 16px Arial,sans-serif;padding:8px 22px;border:0;border-radius:8px;background:#ffb000;color:#000;cursor:pointer}.bar .hint{opacity:.7;font-size:13px}
.sheet{background:#fff;width:min(100% - 24px,200mm);margin:16px auto 40px;padding:12mm 12mm 16mm;box-shadow:0 2px 12px rgba(0,0,0,.25)}
.head{display:flex;align-items:center;gap:4mm;border:.6mm solid #000;padding:2.5mm 4mm;border-radius:2mm}
.crest{font-size:26pt;line-height:1;filter:grayscale(1)}.hmid{flex:1;text-align:center}.school{font-weight:700;letter-spacing:.12em;font-size:12pt}
.title{font-weight:700;font-size:17pt;line-height:1.2}.tag{font-size:10pt;font-style:italic;margin-top:1mm}
.score{border:.6mm solid #000;border-radius:2mm;min-width:30mm;height:20mm;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:1mm 2mm;font-size:9pt}.score span{flex:1}
.fields{display:flex;flex-wrap:wrap;gap:2mm 8mm;margin:3mm 0 4mm;font-size:12pt}.fld{display:flex;align-items:flex-end;gap:2mm;flex:1 1 auto}.fld .fv{flex:1;min-width:30mm;border-bottom:.35mm solid #000;padding:0 1mm;min-height:1.3em}.fld.code{flex:0 0 auto;font-size:9pt;color:#444}
.sec{margin:0 0 4.5mm}
.part{font-weight:700;font-size:13.5pt;border-bottom:.5mm solid #000;margin:1mm 0 1.5mm;padding-bottom:.5mm}
.ins{display:flex;justify-content:space-between;gap:4mm;align-items:baseline;margin:1mm 0 1.5mm}.ins .pts{white-space:nowrap;font-weight:700}
.ex{font-style:italic;margin:0 0 1.5mm 3mm;font-size:11.5pt}.note{font-size:11pt;margin:0 0 1.5mm 3mm}
.bank{display:flex;flex-wrap:wrap;gap:1.5mm 5mm;border:.4mm solid #000;border-radius:1.5mm;padding:1.5mm 3mm;margin:0 0 2mm;justify-content:center}.bank span{white-space:nowrap}
.pas{border:.3mm solid #666;padding:2mm 4mm;margin:0 0 2mm;font-size:12pt}.pas p{margin:.8mm 0}.ptitle{font-weight:700;text-align:center}
.items{display:block;margin-right:-6mm}.items.c1{margin-right:0}.items>.it{width:100%}.items.c2>.it{width:calc(50% - 6mm);margin-right:6mm}.items.c3>.it{width:calc(33.3% - 6mm);margin-right:6mm}.items.c4>.it{width:calc(25% - 6mm);margin-right:6mm}
.it{display:block;padding-left:7mm;break-inside:avoid;page-break-inside:avoid;margin:0 0 1.4mm;min-width:0}.it .n{float:left;width:7mm;margin-left:-7mm;font-weight:700;line-height:2}.it .body{display:block;line-height:2}.items.c2>.it,.items.c3>.it,.items.c4>.it{display:inline-block;vertical-align:top}
.keep{break-inside:avoid;page-break-inside:avoid}.it.split{break-inside:auto;page-break-inside:auto}.it.side .body{position:relative;padding-left:29mm;min-height:27.5mm}.it.side .body>.ph:first-child{position:absolute;left:0;top:0;margin:.5mm 0 0}.keep .it{margin-bottom:1.6mm}
.t{white-space:pre-wrap}.br{display:block;height:0}
.ln{display:inline-block;border-bottom:.35mm solid #000;height:1.25em;vertical-align:baseline;margin:0 1mm;max-width:100%}.ln.fill{flex:1;width:auto;min-width:30mm}
.chk{display:inline-block;width:6mm;height:6mm;border:.35mm solid #000;vertical-align:middle;margin:0 2mm}
.listen{font-style:italic;font-size:10pt;color:#333}
.paren{white-space:nowrap}.paren i{font-style:normal;margin:0 1mm}
.opts{display:flex;flex-wrap:wrap;gap:.5mm 7mm;margin-top:.5mm;line-height:1.6}.opts .opt b{margin-right:1mm}.opts.tf .opt{border:.3mm solid #000;border-radius:3mm;padding:0 3mm}
.words{display:inline-block;border:.3mm dashed #000;border-radius:1.5mm;padding:0 2mm;margin:0 1mm;line-height:1.6}
.write{width:100%}.rl{height:9mm;border-bottom:.3mm solid #000}
.col{display:inline-grid;font:13pt "Courier New",monospace;text-align:right;margin:0 2mm;vertical-align:top;line-height:1.4}.col .u{border-bottom:.35mm solid #000}.col .res{height:7mm}
.boxes{display:flex;flex-direction:column;gap:1.5mm;width:100%;margin-top:1mm}.bx{display:flex;gap:2mm;align-items:flex-end;border:.3mm solid #000;padding:1mm 2mm;flex-wrap:wrap}.bx>b{min-width:24mm}.bx .write{flex:1;width:auto}
.grp{display:inline-flex;gap:2mm;flex-wrap:wrap}.grp span{border:.35mm solid #000;border-radius:3mm;padding:0 1.5mm;font-size:15pt;line-height:1.4}.erow{font-size:15pt;letter-spacing:.4mm;line-height:1.4}.cap{display:block;font-size:11pt;line-height:1.3}
.emo{font-size:26pt;line-height:1.15;margin:0 1.5mm;vertical-align:middle}
.ph{display:inline-block;width:26mm;height:26mm;border:.35mm solid #000;overflow:hidden;vertical-align:middle;margin:.5mm 2mm .5mm 0;background:#fff}.ph img{width:100%;height:100%;object-fit:contain;display:block}.ph.emo{display:inline-flex;align-items:center;justify-content:center;font-size:30pt;line-height:1;margin:.5mm 2mm .5mm 0;letter-spacing:-1mm}
table{border-collapse:collapse}td,th{border:.3mm solid #000;padding:.8mm 2mm;font-size:11pt}
.end{text-align:center;font-style:italic;margin:4mm 0 0;font-size:11pt;break-inside:avoid}
.key{break-before:page;page-break-before:always;margin-top:12mm;padding-top:6mm;border-top:.6mm dashed #888;font-size:11pt}
.khead{font-size:15pt;border-bottom:.5mm solid #000;margin-bottom:1mm}.knote{font-style:italic;margin:1mm 0 3mm}
.ksec{break-inside:avoid;margin:0 0 3mm}.ksec ol{margin:1mm 0 0 7mm;padding:0;columns:2;column-gap:8mm}.ksec li{break-inside:avoid;margin:0 0 .6mm}.rd{font-weight:700}
.nokey .key{display:none}.one+.one{break-before:page;page-break-before:always;margin-top:14mm;padding-top:8mm;border-top:.6mm dashed #888}.after{break-before:page;page-break-before:always;margin-top:12mm}
.s-A4 .title{font-size:15pt}.s-A4 .items.c3>.it,.s-A4 .items.c4>.it{width:calc(50% - 6mm)}.s-A4 .school{font-size:10.5pt}
.g-dino .head,.g-dino.one .head{border-style:double;border-width:1.6mm}
.g-rocket .school::before,.g-rocket .school::after{content:" ★ "}
.g-pebble .head{border-radius:5mm}
@media print{
 body{background:#fff}.bar{display:none}
 .sheet{width:auto;margin:0;padding:0;box-shadow:none}
 .s-A3 .paper{columns:2;column-gap:12mm;column-rule:.3mm solid #999;column-fill:auto}
 .s-A3 .key{columns:3;column-gap:8mm;column-rule:.3mm solid #ccc}.s-A3 .key .khead,.s-A3 .key .knote{column-span:all}
 .s-A3 .ksec ol{columns:1}
 .key,.one+.one,.after{margin-top:0;padding-top:0;border-top:0}
 /* A4 pages printed two to a sheet: each paper and the answer key start on a fresh sheet (an odd page), with a blank page before them when needed */
 .s-A4 .key,.s-A4 .one+.one{break-before:right;page-break-before:right}
 .s-A3 .head{width:100%}
 /* stay inside the printable area even where the device ignores the page margins (iPhone, iPad) */
 html,body{width:auto;margin:0;padding:0;overflow:visible}
 .sheet{padding:0 7mm}
 .sheet,.one,.paper,.sec,.items,.it,.it .body,.opts,.bank,.pas,.fields,.head,.key{max-width:100%;min-width:0}
 .it .body,.opts .opt,.pas,.bank span{overflow-wrap:anywhere}.bank span{white-space:normal}
 .it .n{width:9mm;margin-left:-9mm}.it{padding-left:9mm}
 img,svg,table{max-width:100%}
 .opts,.bank,.head,.fields,tr{break-inside:avoid;page-break-inside:avoid}
 .part,.ins{break-after:avoid;page-break-after:avoid}
}`;
  // open the print page: a new tab (works on iPads too); if pop-ups are blocked, print from a hidden frame instead
  function open(models, opts = {}) {
    const doc = html(models, opts);
    let w = null; try { w = window.open('', '_blank'); } catch (e) { }
    if (w && w.document) { w.document.open(); w.document.write(doc); w.document.close(); return w; }
    const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    document.body.append(f); const d = f.contentWindow.document; f.contentWindow.__autoPrint = true; d.open(); d.write(doc); d.close();
    setTimeout(() => f.remove(), 120000); return null;
  }
  // a small "Print" button for a game's exam screen
  function button(label, onclick, cls) { const b = document.createElement('button'); b.type = 'button'; b.className = cls || 'xp-print'; b.textContent = label || '🖨 Print a paper'; b.onclick = onclick; return b; }
  const abs = src => { try { return new URL(src, location.href).href; } catch (e) { return src; } };
  return { html, paperHTML, open, button, esc, abs };
})();
