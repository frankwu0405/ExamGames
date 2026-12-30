// Builds the hidden test copy of Dino Valley with the Desert King in it:  node make-test-copy.mjs [valley.html] [outdir]
//  - takes the built valley page (default ../../Lemon/index.html) and changes only what keeps it apart from Lemon's game:
//    its three save keys get test names, and the cloud address points nowhere, so it can't read or write Lemon's save;
//  - adds the valley add-on (the sand, the Raid, the ride into the desert, a small test menu);
//  - builds the desert page next to it (desert/index.html) with the same test save keys and no cloud.
// Needs three@0.169.0 and esbuild in a node_modules next to (or above) this folder, or NODE_PATH.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'fs';
import { execFileSync } from 'child_process';
const src = process.argv[2] || '../../Lemon/index.html', out = process.argv[3] || 'dist/test-copy';
const nodePaths = process.env.NODE_PATH ? [process.env.NODE_PATH] : [];

let html = readFileSync(src, 'utf8');
const swap = (from, to) => { const n = html.split(from).length - 1; if (n !== 1) throw new Error(`expected "${from}" once in the valley page, found ${n}`); html = html.replace(from, to); };
swap('"dinoValley.v1"', '"dinoValleyTest.v1"');
swap('"dinoValley.beforeRestore"', '"dinoValleyTest.beforeRestore"');
swap('"dinoValley.quality"', '"dinoValleyTest.quality"');
swap('`https://firestore.googleapis.com/v1/projects/${Ep}/databases/(default)/documents`', '`https://no-cloud.invalid/test-copy`');
if (/firestore\.googleapis/.test(html)) throw new Error('a cloud address is still in the page');
// the island's stations are shut during the Desert King story: every station opening and expedition stop asks the add-on first
swap('function Cd(t){let A=$M(t)', 'function Cd(t){if(window.__dvLock&&window.__dvLock(t))return;let A=$M(t)');
swap('function rd(t){let A=jo();', 'function rd(t){if(window.__dvLock&&window.__dvLock(t&&t.id))return;let A=jo();');
// the bridges to Ranch Meadow, Home Hill and Sunny Beach are built from the start: no amber needed to cross (Frank, 28 Dec: "Open them")
swap('(j.zones||[]).includes("beach")&&!j.st["beach-bridge"]&&(j.st["beach-bridge"]=1),', '(j.zones||[]).includes("beach")&&!j.st["beach-bridge"]&&(j.st["beach-bridge"]=1),j.st["ranch-bridge"]=j.st["home-bridge"]=j.st["beach-bridge"]=1,');
// the baby dinos' questions on the island come from the finals bank (the add-on's window.__dvFinalsQ); their misses skip the old Tar Pit (Frank, 30 Dec)
swap('function WZ(){', 'function WZ(){if(window.__dvFinalsQ){let q=window.__dvFinalsQ();if(q)return q}');
swap('if(o=!0,l){Bt(i.key,!0),', 'if(o=!0,l){i.finals||Bt(i.key,!0),');
swap('et("That egg went into the Tar Pit. You can save it later!",{mood:"sad",ms:4500})', 'et(i.finals?"Good try! Now you know that one.":"That egg went into the Tar Pit. You can save it later!",{mood:"sad",ms:4500})');
swap('${Jn[i.st]||""} \\xB7 ${i.tag||""}', '${i.finals?"":(Jn[i.st]||"")+" \\xB7 "}${i.tag||""}');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Dino Valley (test copy)</title><meta name="robots" content="noindex,nofollow">');

const r = await build({ entryPoints: ['src/valley/addon.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none', define: { __TEST__: 'true' }, nodePaths, logLevel: 'warning' });
const addon = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const at = html.lastIndexOf('</body>'); if (at < 0) throw new Error('no </body>');
html = html.slice(0, at) + '<script>/* Desert King add-on (test copy) */\n' + addon + '</script>' + html.slice(at);

mkdirSync(out + '/desert', { recursive: true });
writeFileSync(out + '/index.html', html);
console.log('valley test copy', out + '/index.html', (html.length / 1048576).toFixed(2) + ' MB, add-on', (addon.length / 1024).toFixed(0) + ' KB');
execFileSync('node', ['build.mjs', out + '/desert/index.html'], { stdio: 'inherit', env: { ...process.env, TEST: '1' } });
// Old Quill's pictures (from Lemon's class review files) sit next to the desert page and load only when a paper or scroll shows them
cpSync('pics', out + '/desert/pics', { recursive: true });
