// Builds the LIVE Dino Valley with the Desert King in it:  node make-live.mjs [original valley.html] [outdir]
// Same as make-test-copy.mjs, but keeps Lemon's real save keys and cloud save, and adds no test menu.
//  - takes the original built valley page (its source is lost) and adds two one-line hooks so the island's stations can be shut during the story;
//  - adds the valley add-on (the sand under the islands, the opening, the ride off the edge into the desert);
//  - builds the desert page next to it (desert/index.html).
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'fs';
import { execFileSync } from 'child_process';
const src = process.argv[2] || 'valley-original.html', out = process.argv[3] || 'dist/live';
const nodePaths = process.env.NODE_PATH ? [process.env.NODE_PATH] : [];
let html = readFileSync(src, 'utf8');
if (/Desert King add-on/.test(html)) throw new Error('this valley page already has the add-on: start from the original');
const swap = (from, to) => { const n = html.split(from).length - 1; if (n !== 1) throw new Error(`expected "${from}" once in the valley page, found ${n}`); html = html.replace(from, to); };
swap('function Cd(t){let A=$M(t)', 'function Cd(t){if(window.__dvLock&&window.__dvLock(t))return;let A=$M(t)');
swap('function rd(t){let A=jo();', 'function rd(t){if(window.__dvLock&&window.__dvLock(t&&t.id))return;let A=jo();');
// the bridges to Ranch Meadow, Home Hill and Sunny Beach are built from the start: no amber needed to cross (Frank, 28 Dec: "Open them")
swap('(j.zones||[]).includes("beach")&&!j.st["beach-bridge"]&&(j.st["beach-bridge"]=1),', '(j.zones||[]).includes("beach")&&!j.st["beach-bridge"]&&(j.st["beach-bridge"]=1),j.st["ranch-bridge"]=j.st["home-bridge"]=j.st["beach-bridge"]=1,');
// the baby dinos' questions on the island come from the finals bank (the add-on's window.__dvFinalsQ); their misses skip the old Tar Pit (Frank, 30 Dec)
swap('function WZ(){', 'function WZ(){if(window.__dvFinalsQ){let q=window.__dvFinalsQ();if(q)return q}');
swap('if(o=!0,l){Bt(i.key,!0),', 'if(o=!0,l){i.finals||Bt(i.key,!0),');
swap('et("That egg went into the Tar Pit. You can save it later!",{mood:"sad",ms:4500})', 'et(i.finals?"Good try! Now you know that one.":"That egg went into the Tar Pit. You can save it later!",{mood:"sad",ms:4500})');
swap('${Jn[i.st]||""} \\xB7 ${i.tag||""}', '${i.finals?"":(Jn[i.st]||"")+" \\xB7 "}${i.tag||""}');
const r = await build({ entryPoints: ['src/valley/addon.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none', define: { __TEST__: 'false' }, nodePaths, logLevel: 'warning' });
const addon = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const at = html.lastIndexOf('</body>');
html = html.slice(0, at) + '<script>/* Desert King add-on (live) */\n' + addon + '</script>' + html.slice(at);
mkdirSync(out + '/desert', { recursive: true }); writeFileSync(out + '/index.html', html);
console.log('live valley', out + '/index.html', (html.length / 1048576).toFixed(2) + ' MB');
execFileSync('node', ['build.mjs', out + '/desert/index.html'], { stdio: 'inherit', env: { ...process.env, TEST: '' } });
// Old Quill's pictures (from Lemon's class review files) sit next to the desert page and load only when a paper or scroll shows them
cpSync('pics', out + '/desert/pics', { recursive: true });
