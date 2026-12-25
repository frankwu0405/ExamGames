// The Desert King: one HTML file with the models inside. node build.mjs [outfile]
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const glbs = { raptor: 'models/raptor.glb', trex: 'models/trex.glb', trike: 'models/trike.glb', para: 'models/para.glb', stego: 'models/stego.glb', apato: 'models/apato.glb', ranger: 'models/ranger.glb', colormap: 'models/colormap.png' };
writeFileSync('src/glbs.js', 'export default ' + JSON.stringify(Object.fromEntries(Object.entries(glbs).map(([k, f]) => [k, readFileSync(f).toString('base64')]))) + ';\n');
const ENTRY = process.env.ENTRY || 'main', TITLE = ENTRY === 'isles' ? 'Glow Lagoon · Dino Valley' : 'The Desert King · Dino Valley';
const r = await build({ entryPoints: ['src/' + ENTRY + '.js'], bundle: true, minify: !process.env.DEV, format: 'iife', write: false, target: 'es2019', legalComments: 'none', loader: { '.css': 'text' } });
if (ENTRY === 'valley-isles') { const out = process.argv[2] || 'dist/valley-isles.js'; writeFileSync(out, r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')); console.log('built', out, (r.outputFiles[0].text.length / 1024).toFixed(0) + ' KB'); process.exit(0); }
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/style.css', 'utf8');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>${TITLE}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Andika:wght@400;700&display=swap" rel="stylesheet"><style>${css}</style></head><body><script>${js}</script></body></html>`;
const out = process.argv[2] || 'dist/index.html'; mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true }); writeFileSync(out, html);
console.log('built', out, (html.length / 1024).toFixed(0) + ' KB');
