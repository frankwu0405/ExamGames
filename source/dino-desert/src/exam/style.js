// Old Quill's tent and the paper: a school exam sheet on parchment (kept here so the desert's own style.css is untouched)
export const CSS = `
.exam { position: fixed; inset: 0; z-index: 6; overflow-y: auto; -webkit-overflow-scrolling: touch; background: radial-gradient(ellipse at 50% 0%, #f6dfae, #c98f55); padding: calc(10px + env(safe-area-inset-top,0px)) 10px 60px; user-select: text; -webkit-user-select: text; }
.exam input, .exam textarea, .exam select { font: 700 19px var(--body); color: #1d3f8a; user-select: text; -webkit-user-select: text; }
.ex-top { display: flex; gap: 10px; align-items: center; justify-content: space-between; max-width: 880px; margin: 0 auto 10px; }
.ex-small { font-size: 14px; opacity: .75; }
.ex-printrow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; margin: 6px 0 12px; }
.ex-tent { max-width: 880px; margin: 0 auto; }
.ex-tenthead { display: flex; align-items: center; gap: 14px; } .ex-tenthead b { font: 400 30px var(--display); }
.ex-quill { display: flex; gap: 14px; align-items: center; background: var(--paper); border: 4px solid var(--ink); border-radius: 20px 20px 20px 4px; padding: 12px 16px; margin: 14px 0; box-shadow: 0 6px 0 rgba(43,29,18,.85); }
.ex-quill p { font-size: 19px; margin: 0; } .ex-quillpic { font-size: 46px; white-space: nowrap; }
.ex-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.ex-card { background: #fffaf0; border: 4px solid var(--ink); border-radius: 18px; padding: 14px; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; box-shadow: 0 6px 0 rgba(43,29,18,.85); }
.ex-card b { font: 400 30px var(--display); } .ex-card-ic { font-size: 44px; }
.go.small { font-size: 22px; padding: 10px 20px; }
.linkish { background: none; border: 0; text-decoration: underline; font: 700 15px var(--body); color: var(--ink); cursor: pointer; }
.ex-seal { display: inline-block; font: 400 16px var(--display); padding: 6px 12px; border-radius: 30px; border: 3px solid var(--ink); }
.ex-seal.gold { background: radial-gradient(#ffe58a, #e0a51c); } .ex-seal.silver { background: radial-gradient(#ffffff, #b8c0c8); } .ex-seal.bronze { background: radial-gradient(#f3c08a, #b0692c); } .ex-seal.none { opacity: .55; border-style: dashed; }
.ex-paper { max-width: 880px; margin: 0 auto; background: #fffdf7; color: #1b1b1b; border-radius: 6px; padding: 26px 30px 40px; box-shadow: 0 8px 28px rgba(43,29,18,.45); font-family: Arial, 'Helvetica Neue', sans-serif; font-size: 19px; line-height: 1.5; }
.ex-head { display: flex; gap: 14px; align-items: center; justify-content: center; text-align: center; }
.ex-crest { font-size: 42px; } .ex-school { font-size: 22px; letter-spacing: .04em; } .ex-title { font-size: 20px; }
.ex-meta { display: flex; flex-wrap: wrap; gap: 8px 26px; margin: 12px 0 8px; font-size: 17px; } .ex-meta u { color: #1d3f8a; font-weight: 700; text-decoration-color: #555; }
.ex-scorebox table { border-collapse: collapse; width: 100%; font-size: 14px; } .ex-scorebox th, .ex-scorebox td { border: 1.5px solid #222; padding: 4px 5px; text-align: center; }
.ex-scorebox td { height: 40px; font-size: 18px; } .ex-scorebox td.teacher { font-family: 'Lilita One', cursive; color: #1d3f8a; } .red { color: #d1261c !important; } td.big { font-size: 24px; font-weight: 700; }
.ex-sec { margin-top: 22px; }
.ex-part { font-size: 23px; margin: 18px 0 4px; text-decoration: underline; }
.ex-story { font-size: 20px; margin: 10px 0 2px; text-decoration: underline; font-weight: 700; }
.ex-ins { display: flex; justify-content: space-between; gap: 12px; align-items: flex-end; margin: 4px 0 8px; }
.ex-ins b { font-style: italic; }
.ex-pts { white-space: nowrap; font-weight: 700; } .ex-gap { display: inline-block; width: 46px; border-bottom: 2px solid #222; }
.ex-example { font-style: italic; margin: 0 0 8px 18px; }
.ex-bank { display: flex; flex-wrap: wrap; justify-content: space-around; gap: 6px 22px; border: 2px solid #222; padding: 8px 14px; margin: 6px 0 12px; font-size: 19px; }
.ex-note { font-size: 14px; color: #7a5a2a; margin: -4px 0 8px; }
.ex-items { display: grid; gap: 14px; } .ex-items.cols2 { grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); } .ex-items.cols3 { grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); }
.ex-items.table { gap: 0; border: 2px solid #222; } .ex-items.table .ex-item { display: flex; justify-content: space-between; align-items: center; border-top: 1.5px solid #222; padding: 6px 10px; gap: 12px; } .ex-items.table .ex-item:first-child { border-top: 0; }
.ex-row { display: grid !important; grid-template-columns: 1fr 1fr; } .ex-row.head { font-weight: 700; border: 2px solid #222; border-bottom: 0; text-align: center; }
.ex-row.head > div { padding: 6px; border-left: 1.5px solid #222; } .ex-row.head > div:first-child { border-left: 0; }
.ex-items.grid { gap: 0; border: 2px solid #222; } .ex-items.grid .ex-item { border-top: 1.5px solid #222; } .ex-items.grid .cell { padding: 6px; text-align: center; border-left: 1.5px solid #222; } .ex-items.grid .cell:first-child { border-left: 0; }
.ex-item { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 6px; }
.ex-item.prose { display: block; line-height: 2.3; } .ex-item.prose .ex-in { display: inline-flex; }
.ex-br { flex-basis: 100%; height: 0; }
.ex-pic { font-size: 56px; line-height: 1.1; } .ex-items.cols3 .ex-item { align-items: center; }
.ex-say { font-size: 22px; border: 2px solid #222; border-radius: 10px; background: #fff3cf; padding: 2px 8px; cursor: pointer; margin-right: 4px; }
.ex-words { font-size: 19px; letter-spacing: .01em; }
.ex-col { font: 700 26px 'Courier New', monospace; text-align: right; display: inline-block; min-width: 90px; margin-right: 10px; white-space: pre; } .ex-col .u { border-bottom: 2.5px solid #222; }
.ex-in { display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 6px; } .ex-in.wide { flex-basis: 100%; }
.ex-blank, .ex-line, .ex-sel { border: 0; border-bottom: 2px solid #333; background: transparent; padding: 2px 4px; outline: none; border-radius: 0; }
.ex-blank:focus, .ex-line:focus, .ex-text:focus { background: #fff6d8; }
.ex-line { width: 100%; max-width: 780px; }
.ex-sel { border: 2px solid #333; border-radius: 8px; padding: 4px 8px; background: #fff; }
.ex-circ { display: inline-flex; flex-wrap: wrap; gap: 6px 16px; } .ex-circ.abc { gap: 6px 34px; }
.ex-opt { cursor: pointer; padding: 1px 10px; border: 2.5px solid transparent; border-radius: 50%; } .ex-circ:not(.abc):not(.tf)::before { content: '('; } .ex-circ:not(.abc):not(.tf)::after { content: ')'; }
.ex-opt.on { border-color: #1d3f8a; color: #1d3f8a; font-weight: 700; } .marked .ex-opt.want { outline: 2.5px dashed #d1261c; outline-offset: 2px; border-radius: 40%; }
.ex-mark { font: 700 22px 'Comic Sans MS', 'Marker Felt', cursive; color: #d1261c; } .ex-mark.half { font-size: 17px; }
.ex-fix { font: 700 18px 'Comic Sans MS', 'Marker Felt', cursive; color: #d1261c; } .ex-fixnote { font: 15px 'Comic Sans MS', 'Marker Felt', cursive; color: #d1261c; flex-basis: 100%; }
.ex-est { font-size: 12px; background: #f1e6ce; border-radius: 6px; padding: 1px 6px; color: #6b4a1f; }
.ex-passage { border: 2px solid #222; padding: 10px 18px; margin: 8px auto 14px; max-width: 560px; } .ex-ptitle { font: 900 28px Arial Black, Arial, sans-serif; } .ex-passage p { text-indent: 2em; margin: 4px 0; font-size: 19px; line-height: 1.6; }
.ex-essay { flex-basis: 100%; display: grid; gap: 8px; }
.ex-topics { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .ex-topics .ex-opt { border-radius: 14px; border-color: #bbb; }
.ex-rules { border: 2px solid #222; padding: 6px 14px; font-size: 17px; } .ex-rules p { margin: 3px 0; }
.ex-rubric { border-collapse: collapse; justify-self: end; font-size: 14px; } .ex-rubric th, .ex-rubric td { border: 1.5px solid #222; padding: 3px 10px; text-align: center; }
.ex-lab { display: block; } .exam .ex-text { width: 100%; border: 2px solid #333; border-radius: 6px; padding: 8px 10px; line-height: 38px; padding: 0 10px; background: repeating-linear-gradient(#fffdf7 0 37px, #c9d3e6 37px 38px); background-attachment: local; resize: vertical; }
.ex-eq { display: flex; flex-wrap: wrap; gap: 8px 24px; }
.ex-end { text-align: center; margin-top: 30px; display: grid; gap: 14px; justify-items: center; } .ex-bubble { font-size: 21px; border: 2px solid #222; border-radius: 30px; padding: 10px 22px; }
.ex-result { max-width: 880px; margin: 0 auto 12px; background: var(--paper); border: 4px solid var(--ink); border-radius: 20px; padding: 14px 18px; text-align: center; box-shadow: 0 6px 0 rgba(43,29,18,.85); }
.ex-big { font: 400 54px var(--display); color: #d1261c; } .ex-result p { font-size: 18px; margin: 8px 0 0; }
.ex-hist details { margin-top: 4px; } .ex-hist summary { cursor: pointer; font-weight: 700; font-size: 14px; }
.ex-step { display: inline-flex; gap: 6px; align-items: center; } .mbtn.tiny { padding: 0 10px; font-size: 16px; box-shadow: 0 2px 0 var(--ink); }
.ex-adj { margin: 4px 0; } .ex-wtext { white-space: pre-wrap; font-size: 15px; background: #fffdf7; border: 1px solid #c9b48a; padding: 6px 8px; border-radius: 6px; margin: 4px 0; }
@media (max-width: 600px) { .ex-paper { padding: 16px 14px 30px; font-size: 17px; } .ex-scorebox th, .ex-scorebox td { font-size: 11px; padding: 2px; } .ex-items.cols2, .ex-items.cols3 { grid-template-columns: 1fr; } }

.ex-img { width: 150px; height: 110px; object-fit: contain; background: #fff; border: 2px solid #333; border-radius: 6px; }
.ex-img.small { width: 64px; height: 48px; border-width: 1.5px; flex: none; }
.ex-items.table .ex-t { flex: 1; }
.ex-wp { flex-basis: 100%; display: flex; gap: 10px; align-items: baseline; } .ex-wp p { margin: 0; font-size: 18px; line-height: 1.45; }
.ex-wplab { display: inline-block; min-width: 92px; font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: .04em; color: #555; }
.ex-bar { flex-basis: 100%; margin: 4px 0 2px 102px; max-width: 440px; }
.ex-barrow { display: flex; border: 2px solid #222; } .ex-barpart { flex: 1; text-align: center; padding: 6px 0; border-left: 2px solid #222; background: #fff6d8; font-weight: 700; } .ex-barpart:first-child { border-left: 0; }
.ex-bartot { position: relative; text-align: center; margin-top: 4px; border-top: 2px solid #555; padding-top: 2px; font-weight: 700; } .ex-bartot::before, .ex-bartot::after { content: ''; position: absolute; top: -8px; height: 10px; border-left: 2px solid #555; } .ex-bartot::before { left: 0; } .ex-bartot::after { right: 0; }
.ex-wpbox { display: grid; gap: 6px; border: 2px solid #333; border-radius: 8px; padding: 10px; width: 100%; box-sizing: border-box; }
.ex-wpbox label { display: flex; align-items: flex-start; gap: 10px; } .ex-wpbox .ex-ansrow { align-items: center; }
.exam .ex-calc { flex: 1; border: 1.5px dashed #888; border-radius: 6px; padding: 6px 8px; font: inherit; font-size: 18px; min-height: 64px; resize: vertical; background: #fffdf6; }
.ex-plab { margin-top: 6px; } .exam .ex-text.p3 { min-height: 120px; }
.ex-scrollbtns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.ex-scrollbtn { border: 2px dashed #8a5a2b; background: #fbecd2; color: #5a3511; border-radius: 10px; padding: 8px 12px; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; }
.ex-wall { margin-top: 22px; background: #c9a978; border-radius: 10px; padding: 14px; box-shadow: inset 0 0 0 3px #a8834f; }
.ex-wallhead { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; } .ex-wallhead b { font-size: 20px; color: #3a2408; }
.ex-scrolls { display: grid; gap: 12px; margin-top: 8px; } .ex-scrollgrp { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; } .ex-scrollgrp > small { flex-basis: 100%; font-weight: 700; color: #3a2408; }
.ex-scroll { position: relative; display: flex; gap: 6px; align-items: center; border: 0; padding: 8px 12px 8px 10px; font: inherit; font-size: 15px; cursor: pointer; color: #5b4a33; background: #e9dcc1;
  clip-path: polygon(0 6%, 9% 0, 22% 7%, 37% 1%, 52% 8%, 66% 0, 80% 6%, 100% 2%, 97% 30%, 100% 55%, 96% 78%, 100% 100%, 84% 94%, 68% 100%, 50% 93%, 33% 100%, 18% 94%, 0 100%, 4% 70%, 0 45%, 3% 22%); transform: rotate(-1.5deg); filter: grayscale(.5); }
.ex-scroll:nth-child(odd) { transform: rotate(1.5deg); } .ex-scroll .ic { font-size: 20px; }
.ex-scroll.mended { clip-path: none; filter: none; background: #fff3d6; color: #2c1a05; border-radius: 6px; box-shadow: 0 2px 0 #8a6a3a; transform: none; font-weight: 700; }
.ex-scroll .tape { position: absolute; top: -7px; left: 50%; transform: translateX(-50%) rotate(-4deg); background: rgba(255,240,170,.9); border: 1px solid #d9c27a; padding: 0 10px; font-size: 12px; color: #6b5512; }
.ex-scrollpage { max-width: 760px; margin: 0 auto; background: #f6ead0; border-radius: 10px; padding: 18px 20px 24px; box-shadow: 0 6px 24px rgba(0,0,0,.25); color: #2c1a05; }
.ex-scrollpage h2 { margin: 2px 0 12px; font-size: 26px; } .ex-scrollkind { font-size: 13px; text-transform: uppercase; letter-spacing: .08em; color: #8a5a2b; font-weight: 700; }
.ex-scrollpics { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 12px; } .ex-scrollpics figure { margin: 0; width: 150px; } .ex-scrollpics figcaption { font-size: 14px; line-height: 1.3; margin-top: 4px; }
.ex-scrolllines { font-size: 19px; line-height: 1.5; padding-left: 22px; margin: 0 0 16px; } .ex-scrolllines li { margin-bottom: 6px; }
.ex-check { max-width: 760px; margin: 0 auto; }

/* the same buttons and cards as the desert page, so the exam also looks right on the valley page (Frank, 28 Dec) */
.exam, .dkx { --ink: #2b1d12; --paper: #fff7e6; --display: 'Lilita One', 'Arial Rounded MT Bold', sans-serif; --body: 'Andika', system-ui, sans-serif; font-family: var(--body); color: var(--ink); }
.exam .mbtn { font: 400 18px var(--display); padding: 8px 14px; border: 3px solid var(--ink); border-radius: 12px; background: var(--paper); color: var(--ink); text-decoration: none; cursor: pointer; box-shadow: 0 4px 0 var(--ink); }
.exam .go, .dkx .go { font: 400 26px var(--display); padding: 14px 30px; border: 4px solid var(--ink); border-radius: 18px; background: #ffb64a; color: var(--ink); box-shadow: 0 6px 0 var(--ink); cursor: pointer; }
.exam .go:active, .dkx .go:active { transform: translateY(4px); box-shadow: 0 2px 0 var(--ink); } .exam .go.ghost, .dkx .go.ghost { background: var(--paper); margin-right: 10px; }
.dkx.start { position: fixed; inset: 0; display: grid; place-items: center; background: radial-gradient(ellipse at 50% 40%, rgba(255,214,150,.2), rgba(43,29,18,.82)); z-index: 9200; }
.dkx .card { background: var(--paper); border: 4px solid var(--ink); border-radius: 26px; padding: 22px 26px 24px; width: min(520px, 92vw); text-align: center; box-shadow: 0 10px 0 rgba(43,29,18,.9); transform: rotate(-1deg); }
.dkx .card h1 { font: 400 42px var(--display); margin: 0; line-height: 1; } .dkx .card p { font-size: 18px; margin: 10px 0 18px; } .dkx .card .kick { font: 400 14px var(--display); letter-spacing: .18em; color: #b3562a; text-transform: uppercase; }
body.dk-exam-on .exam { z-index: 9100; } .exam .go.small, .dkx .go.small { font-size: 22px; padding: 10px 20px; }

/* the Royal Exam page, laid out like Rocket Base's Star Academy (Frank, 28 Dec) */
.ex-study { display: flex; gap: 14px; align-items: center; width: 100%; text-align: left; margin: 4px 0 12px; padding: 12px 16px; border: 4px solid var(--ink); border-radius: 18px; background: linear-gradient(#fff3d6, #f6d79a); box-shadow: 0 6px 0 var(--ink); cursor: pointer; font: inherit; color: var(--ink); }
.ex-study .ic { font-size: 44px; } .ex-study b { display: block; font: 400 24px var(--display); } .ex-study small { font-size: 15px; }
.ex-row2 { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; margin: 10px 0; padding: 12px 14px; background: var(--paper); border: 3px solid var(--ink); border-radius: 16px; }
.ex-row2-ic { font-size: 42px; } .ex-row2-txt { flex: 1; min-width: 140px; display: flex; flex-direction: column; gap: 2px; align-items: flex-start; } .ex-row2-txt b { font: 400 24px var(--display); }
.ex-due { color: #c2410c; font-weight: 700; }
.ex-hist2 { margin-top: 16px; background: var(--paper); border: 3px solid var(--ink); border-radius: 16px; padding: 12px 14px; } .ex-hist2 b { font: 400 20px var(--display); }
.ex-hist2 table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 16px; } .ex-hist2 th, .ex-hist2 td { text-align: left; padding: 5px 6px; border-top: 1px solid #e6d9bd; }
`;
