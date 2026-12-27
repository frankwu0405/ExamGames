// TEST PAGE ONLY (Qin/study-test.html, Dec 27): the Lighthouse Study and the Exam Hall papers without the 3D town,
// with its own save key and the cloud switched off, so the Study, the photos, the paper links and the paper record can be checked.
//   ?view=study[&page=w12]   the Study (or one page)
//   ?view=paper&paper=en|ma|sci[&fill=1|mark]   a paper; fill=mark fills it, marks it, and shows the saved record below
import { HALL } from './examhall.js'; import { S, h, save } from './core.js'; import { T } from './town3d.js'; import { STUDY, openAt } from './study.js';
const q = new URLSearchParams(location.search);
window.addEventListener('DOMContentLoaded', () => { try { run(); } catch (e) { document.body.append(h('pre', { style: { background: '#fff', padding: '12px', color: '#900' } }, 'Error: ' + (e && e.stack || e))); } });
function mount(A) {
  document.body.innerHTML = ''; document.documentElement.style.overflow = 'auto'; document.documentElement.style.height = 'auto'; document.body.style.overflow = 'auto'; document.body.style.height = 'auto';
  const stage = h('div', { class: 'stage', style: { position: 'static', overflow: 'visible', height: 'auto' } }); document.body.append(h('div', { style: { background: A.bg, minHeight: '100vh' } }, stage));
  const ui = { stage, bg: null, setTitle() {}, clear: () => { stage.innerHTML = ''; }, home() { A.enter(ui); }, leave() {} };
  A.enter(ui); return ui;
}
function run() {
  S.name = S.name || 'Tester';
  T.openStudy = page => { history.replaceState(null, '', '?view=study&page=' + encodeURIComponent(page)); mount(openAt(page)); };
  if (q.get('view') === 'study') { mount(openAt(q.get('page'))); return; }
  mount(HALL); const id = q.get('paper') || 'en'; T.examStart(id);
  if (q.get('fill')) { T.examFill(); if (q.get('fill') === 'mark') { T.examMark(); save();
    document.body.append(h('pre', { id: 'mocklog', style: { background: '#fff', padding: '12px', whiteSpace: 'pre-wrap', fontSize: '12px' } }, JSON.stringify(S.mockLog && S.mockLog[0], null, 1))); } }
}
