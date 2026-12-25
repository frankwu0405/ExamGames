// The Desert King: one HTML file with the models inside. node build.mjs [outfile]
// Needs three@0.169.0 and esbuild in a node_modules next to (or above) this folder.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const glbs = { raptor: 'models/raptor.glb', trex: 'models/trex.glb', trike: 'models/tri.glb', para: 'models/para.glb', stego: 'models/stego.glb', apato: 'models/apato.glb', ranger: 'models/ranger.glb', colormap: 'models/colormap.png' };
writeFileSync('src/engine/glbs.js', 'export default ' + JSON.stringify(Object.fromEntries(Object.entries(glbs).map(([k, f]) => [k, readFileSync(f).toString('base64')]))) + ';\n');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: !process.env.DEV, format: 'iife', write: false, target: 'es2019', legalComments: 'none', define: { __TEST__: process.env.TEST ? 'true' : 'false' }, nodePaths: process.env.NODE_PATH ? [process.env.NODE_PATH] : [] });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/style.css', 'utf8');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>Dino Valley: The Desert King</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Andika:wght@400;700&display=swap" rel="stylesheet"><style>${css}</style></head><body><script>(function(){function show(m){var d=document.getElementById('oops');if(!d){d=document.createElement('div');d.id='oops';d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#7a1d12;color:#fff;font:13px/1.4 monospace;padding:8px 10px;border-radius:8px;white-space:pre-wrap;max-height:40vh;overflow:auto';(document.body||document.documentElement).appendChild(d);}d.textContent+=(d.textContent?'\\n':'')+'Something broke: '+m;}addEventListener('error',function(e){show((e.message||e)+(e.filename?' @'+e.lineno+':'+e.colno:''));});addEventListener('unhandledrejection',function(e){var r=e.reason;show(r&&r.stack?r.stack.split('\\n').slice(0,3).join(' | '):String(r));});})();</script><script>${js}</script></body></html>`;
const out = process.argv[2] || 'dist/index.html'; mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true }); writeFileSync(out, html);
console.log('built', out, (html.length / 1024).toFixed(0) + ' KB');
