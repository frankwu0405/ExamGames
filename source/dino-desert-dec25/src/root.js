// The add-on's own screen layer inside Dino Valley: a shadow root, so its styles never touch the valley's and the valley's never touch it.
import css from './style.css';
const host = document.createElement('div'); host.id = 'dvx-host'; host.style.cssText = 'position:fixed;inset:0;z-index:8500;pointer-events:none';
document.body.append(host); const root = host.attachShadow({ mode: 'open' });
const st = document.createElement('style'); st.textContent = css.replace(':root', ':host').replace(/html, body \{[^}]*\}/, '') + `
  :host { font-family: var(--body); color: var(--ink); } .ui { position: absolute; inset: 0; pointer-events: none; font-family: var(--body); } .ui > * { pointer-events: auto; }
  .act { left: 50%; right: auto; transform: translateX(-50%); bottom: calc(96px + env(safe-area-inset-bottom, 0px)); }
  .chip { position: absolute; left: 50%; transform: translateX(-50%); top: calc(64px + env(safe-area-inset-top, 0px)); display: flex; gap: 8px; align-items: center; font: 400 18px var(--display); color: #fff; background: rgba(43,29,18,.62); border-radius: 14px; padding: 5px 8px 5px 14px; pointer-events: auto; }
  .chip button { font: 400 16px var(--display); border: 3px solid var(--ink); border-radius: 12px; background: var(--paper); padding: 3px 10px; cursor: pointer; }
  .skipi { position: absolute; right: 14px; bottom: calc(150px + env(safe-area-inset-bottom, 0px)); font: 400 18px var(--display); border: 3px solid var(--ink); border-radius: 14px; background: var(--paper); color: var(--ink); padding: 6px 14px; box-shadow: 0 4px 0 var(--ink); cursor: pointer; z-index: 5; }
  .hidden { display: none !important; }
  .start, .imap, .flash, .cine { pointer-events: auto; } .flash, .cine { pointer-events: none; }`;
root.append(st); window.__dvxRoot = root;
export default root;
