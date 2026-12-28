// PRINTABLE MOCK PAPERS (Dec 26, for Frank's lesson): the three Exam Hall papers, an answer key for each, and a quick-tips
// sheet. A new set every time the page opens. Built as its own page: Qin/print-papers.html.
// 28 Dec: the papers now use the shared print layout of all the ExamGames (source/shared/exam-print.js): A3 sideways in
// two columns (or A4 upright), black and white, page numbers, keys at the end. Making the set never changes her save.
import { PAPERS, makeSecs, modelFor } from './examhall.js';
import { ExamPrint } from '../../shared/exam-print.js';
const NAMES = { en: 'English', ma: 'Math', sci: 'Science' };
const TIPS = {
  en: [['There is / There are', 'One thing: there is. Two or more: there are. Asking: Is there a…? Are there any …s?'],
    ['my / mine', 'my, your, his, her, our, their + a thing (my bike). mine, yours, his, hers, ours, theirs stand alone at the end (The bike is mine).'],
    ['Whose…?', 'Whose asks who owns it. One thing: It’s Tom’s. Two or more: They’re Tom’s.'],
    ['Comparing', 'Short words add -er + than (taller than). Long words use more + than (more beautiful than). Than, not then.'],
    ['He, she, it, one name', 'Add s (plays). Add es after s, sh, ch, x, o (watches, goes). y turns into ies (flies). have → has, do → does.'],
    ['don’t / doesn’t', 'I, you, we, they: don’t. He, she, it: doesn’t, and the verb loses its s (He doesn’t play).'],
    ['Do / Does questions', 'Does he…? Does she…? The verb has no s after Does (Does Tom get up early?).'],
    ['Long vowel spelling', 'Long a: ai in the middle (rain, paint), ay at the end (play, tray). Long e: ee or ea (teeth, beach).']],
  ma: [['× means equal groups', '3 groups of 5 is 5 + 5 + 5, which is 3 × 5 = 15.'],
    ['÷ means sharing or grouping', 'Share 12 among 3 friends: 12 ÷ 3 = 4 each. Groups of 2 from 8: 8 ÷ 2 = 4 groups.'],
    ['Which sign?', '“In all”, “each has”, “groups of” → ×. “Shares equally”, “how many in each”, “how many groups” → ÷.'],
    ['Word problems', 'Understand, plan, answer, check. Write the number sentence first, then the answer with its word (15 eggs).'],
    ['Times tables 2, 5, 10', 'The 2s are even. The 5s end in 5 or 0. The 10s end in 0.'],
    ['Capacity', 'A bigger container holds more. Count the cups it fills to compare.']],
  sci: [['Sound', 'Sounds are made when things vibrate. We hear with our ears. Far away sounds are softer, close sounds are louder.'],
    ['Loud and soft', 'Loud: thunder, a siren, a drum. Soft: a whisper, leaves, a clock ticking. Noisy places have lots of sound, quiet places have little.'],
    ['Living or non-living', 'Living things grow, need food and water, breathe and have babies. A car, a rock, a cloud and a toy are non-living.'],
    ['Float or sink', 'Light things like wood, leaves and plastic bottles float. Metal, stone and glass sink.'],
    ['Materials', 'Cotton and wood come from plants. Wool and leather come from animals. Metal, glass and plastic do not come from living things.'],
    ['Describing things', 'We sort things by size, shape, colour and texture. Texture is how something feels: soft, rough, smooth.']],
};
function tipsSheet() {
  const e = ExamPrint.esc;
  return `<div class="khead"><b>Quick tips to go over after marking</b></div><p class="knote">Mark each paper with its key, then look at the sections she lost points on and go over the tips for them. In the game, each island’s Town Hall has a 2-minute drill for the same lesson, and the Lighthouse Study has a page for each.</p>` +
    Object.entries(TIPS).map(([id, list]) => `<div class="ksec"><b>${NAMES[id]}</b>${list.map(([t, d]) => `<p style="margin:1mm 0"><b>${e(t)}:</b> ${e(d)}</p>`).join('')}</div>`).join('');
}
window.addEventListener('DOMContentLoaded', () => { try { build(); } catch (e) { document.body.textContent = 'Could not build the papers: ' + (e && e.stack || e); } });
function build() {
  const models = PAPERS.map(P => modelFor(P, makeSecs(P.id)));
  models.forEach(m => { m.fields = [['Name', ''], ['Class', ''], ['Date', '']]; });
  const doc = ExamPrint.html(models, { heading: 'Pebble Town practice papers', after: tipsSheet(), hint: 'A new set each time you open this page (reload for another). Papers first, then the answer keys and the tips.' });
  document.open(); document.write(doc); document.close();
}
