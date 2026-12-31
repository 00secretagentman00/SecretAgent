/* JOURNAL BOOK: the Journal page as a real diary. It opens to the newest page and you turn BACK through older entries.
   Each page has two sides: the journal entry (with the travel record for that trip) and the facts side. Reads posts from Folders.posts() and TRAVEL (travel-data.js).
   Also restyles "Search past articles" as a small retro computer. */
(function (root) {
  'use strict';
  var KEY = 'jbPage', cur = 0, side = 0, fact = 0, posts = [], el = null;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var PAPER = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'320\' height=\'320\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.75\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .42 0 0 0 0 .32 0 0 0 0 .18 0 0 0 .22 0\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")', FIB = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'400\' height=\'400\'%3E%3Cfilter id=\'f\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.012 .35\' numOctaves=\'2\' seed=\'4\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .5 0 0 0 0 .38 0 0 0 0 .2 0 0 0 .13 0\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23f)\'/%3E%3C/svg%3E")', LEATH = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'260\' height=\'260\'%3E%3Cfilter id=\'l\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.55\' numOctaves=\'4\' seed=\'9\'/%3E%3CfeDiffuseLighting surfaceScale=\'2.2\' diffuseConstant=\'1.1\' lighting-color=\'%23d89a7a\'%3E%3CfeDistantLight azimuth=\'225\' elevation=\'58\'/%3E%3C/feDiffuseLighting%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23l)\' opacity=\'.55\'/%3E%3C/svg%3E")';
  var CSS = '.jb{max-width:400px;margin:22px 0 30px;position:relative;touch-action:pan-y}' +
    '.jb-cover{position:relative;overflow:hidden;border-radius:8px 18px 18px 8px;padding:14px 16px 16px 30px;background:' + LEATH + ',radial-gradient(ellipse at 30% 20%,#7d3524 0,#5b2216 55%,#35120b 100%);box-shadow:0 1px 0 #a65a40 inset,0 -2px 6px rgba(0,0,0,.5) inset,0 2px 2px rgba(0,0,0,.4),0 14px 20px -6px rgba(0,0,0,.55),0 26px 34px -10px rgba(0,0,0,.4)}' +
    '.jb-cover:before{content:"";position:absolute;left:14px;top:0;bottom:0;width:3px;background:rgba(0,0,0,.5);box-shadow:1px 0 0 rgba(255,200,160,.18),10px 0 14px rgba(0,0,0,.35)}' +
    '.jb,.jb *:not(svg):not(svg *){font-family:"Special Elite","Courier New",ui-monospace,monospace!important}'+
    '.jb-cover:after{content:"";position:absolute;inset:6px 8px 6px 20px;border:2px dashed rgba(235,190,120,.42);border-radius:6px 13px 13px 6px;pointer-events:none}' +
    '.jb-top{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;margin:2px 4px 8px 6px;font:700 12px/1.2 "Special Elite",ui-monospace,Menlo,monospace;letter-spacing:.22em;text-transform:uppercase;color:#d8aa5a;text-shadow:0 -1px 0 rgba(0,0,0,.7),0 1px 0 rgba(255,220,150,.3)}' +
    '.jb-tabs{position:relative;z-index:2;display:flex;gap:4px;flex-wrap:wrap;margin:0 0 -1px 6px}.jb-tabs button{font:700 13px "Special Elite",ui-monospace,Menlo,monospace;color:#3a2a14;border:0;border-radius:7px 7px 0 0;padding:7px 11px 6px;cursor:pointer;min-height:34px;background:linear-gradient(180deg,#e9d49a,#cdb26a);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 -1px 2px rgba(0,0,0,.35)}.jb-tabs button:nth-child(2n){background:linear-gradient(180deg,#d9a89a,#b9786a)}.jb-tabs button:nth-child(3n){background:linear-gradient(180deg,#a9c3a0,#7f9c76)}' +
    '.jb-tabs button[aria-current=true]{background:linear-gradient(180deg,#fbf3d8,#f3e8c6);transform:translateY(1px);box-shadow:inset 0 1px 0 #fff}' +
    '.jb-stage{position:relative;z-index:1;margin:0 4px 0 6px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}' +
    '.jb-stage:before{content:"";position:absolute;inset:3px -5px -6px 4px;z-index:-1;border-radius:2px;background:#efe6cc;box-shadow:1px 1px 0 #d8cca8,2px 2px 0 #f3ebd2,3px 3px 0 #d3c7a2,4px 4px 0 #efe6cc,5px 5px 0 #cfc29c}' +
    '.jb-sheet{position:relative;box-sizing:border-box;height:470px;padding:16px 14px 16px 46px;color:#1d2b4a;background:' + FIB + ',' + PAPER + ',radial-gradient(ellipse at 85% 12%,rgba(190,140,70,.0) 0,rgba(190,140,70,.0) 40%,rgba(150,105,50,.16) 100%),linear-gradient(90deg,rgba(60,40,10,.34) 0,rgba(60,40,10,.1) 14px,rgba(255,255,255,0) 44px),linear-gradient(180deg,#f7efd6,#f1e6c6);border-radius:2px 5px 5px 2px;overflow:hidden}' +
    '.jb-sheet:before{content:"";position:absolute;left:34px;top:0;bottom:0;width:2px;background:rgba(185,65,65,.5);box-shadow:3px 0 0 rgba(185,65,65,.25)}' +
    '.jb-sheet:after{content:"";position:absolute;right:26px;bottom:20px;width:86px;height:86px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,transparent 58%,rgba(120,75,35,.22) 60%,rgba(120,75,35,.1) 66%,transparent 70%);transform:rotate(-12deg)}' +
    '.jb-meta{position:relative;display:inline-block;margin:0 0 12px -6px;padding:5px 14px;font:700 12px/1.2 "Special Elite",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5a3a24;background:linear-gradient(180deg,#f4ecd0,#e6d9b0);transform:rotate(-1.2deg);box-shadow:0 1px 2px rgba(0,0,0,.3)}.jb-meta:before,.jb-meta:after{content:"";position:absolute;top:-4px;width:26px;height:16px;background:rgba(236,226,170,.7);box-shadow:0 0 2px rgba(0,0,0,.2)}.jb-meta:before{left:-12px;transform:rotate(-30deg)}.jb-meta:after{right:-12px;transform:rotate(28deg)}' +
    '.jb-sheet h2{margin:2px 0 10px;font:700 24px/28px Caveat,"Segoe Script","Bradley Hand",cursive;color:#14213d;text-shadow:0 0 .6px rgba(20,33,61,.7);transform:rotate(-.6deg)}' +
    '.jb-sheet .jr{font:500 18px/23px Caveat,"Segoe Script","Bradley Hand",cursive;color:#1d2b4a;text-shadow:0 0 .5px rgba(29,43,74,.65)}.jb-sheet .jr p{margin:0 0 9px}.jb-sheet .jr p:nth-child(2n){transform:rotate(.25deg)}.jb-sheet .jr .jr-d{font:700 13px "Special Elite",ui-monospace,monospace;color:#7a3a2a;text-transform:uppercase;text-shadow:none}' +
    '.jb-sheet .fl-big{max-width:150px;height:auto;margin:6px auto;padding:8px 8px 22px;background:#fffdf5;box-shadow:0 2px 5px rgba(0,0,0,.4);transform:rotate(-2deg)}.jb-sheet .fl-big svg{display:block;max-width:100%;height:auto}' +
    '.jb-sheet>h2~p,.jb-sheet>h2~ul,.jb-sheet>h2~ol,.jb-sheet>h2~div:not(.jr):not(.jb-rec):not(.jb-lk):not(.fl-big){font:15px/1.55 "Special Elite",ui-monospace,monospace;color:#2a2a2a}.jb-sheet li{line-height:1.55;margin-bottom:6px}.jb-sheet a{color:#8a2a1a}.jb-sheet .fl-steps{padding-left:20px}' +
    '.jb-rec{position:relative;max-width:240px;margin:12px 0 8px;padding:10px 12px;background:linear-gradient(180deg,#f6f1df,#ebe2c4);box-shadow:0 2px 5px rgba(0,0,0,.35);transform:rotate(.6deg);font-family:"Special Elite",ui-monospace,monospace}.jb-rec:before{content:"";position:absolute;top:-8px;left:42%;width:60px;height:16px;background:rgba(236,226,170,.75);box-shadow:0 0 2px rgba(0,0,0,.25);transform:rotate(-2deg)}.jb-rec b{font:700 12px "Special Elite",ui-monospace,monospace;letter-spacing:.1em;color:#7a3a2a;text-transform:uppercase}.jb-rec dl{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:6px 0;font-size:12px;color:#222}.jb-rec dt{font-weight:700}.jb-rec dd{margin:0;min-width:0}.jb-rec i{color:#7a7364}.jb-rec p,.jb-rec small{font-size:13px;color:#222}' +
    '.jb-lk{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}.jb-lk a,.jb-lk button{font:700 12px "Special Elite",Inter,system-ui,sans-serif;border:2px solid #3a2a14;border-radius:3px;padding:8px 12px;background:#f8f1da;color:#2a1c0c;text-decoration:none;cursor:pointer;min-height:32px;box-shadow:2px 2px 0 rgba(58,42,20,.6)}' +
    '.jb-fs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}.jb-fs button{font:700 12px "Special Elite",ui-monospace,monospace;border:1px solid #3a2a14;background:#f8f1da;color:#2a1c0c;border-radius:2px;padding:5px 10px;cursor:pointer}.jb-fs button[aria-pressed=true]{background:#3a2a14;color:#f8f1da}' +
    '.jb-ribbon{position:absolute;right:46px;bottom:-20px;width:16px;height:46px;z-index:4;background:linear-gradient(90deg,#8e1f1f,#c23a32 50%,#8e1f1f);clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);box-shadow:0 2px 3px rgba(0,0,0,.5);pointer-events:none}' +
    '.jb-band{position:absolute;right:7px;top:0;bottom:0;width:12px;z-index:3;background:linear-gradient(90deg,#1a1210,#3a2a24 45%,#150d0b);box-shadow:-2px 0 4px rgba(0,0,0,.45);pointer-events:none}' +
    '.jb-nav{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;margin:12px 20px 0 6px}.jb-nav button{white-space:nowrap;font:700 13px "Special Elite",ui-monospace,monospace;color:#2a1a0a;border:0;border-radius:5px;padding:10px 12px;min-height:44px;cursor:pointer;background:linear-gradient(180deg,#e7c777,#b98f3f);box-shadow:0 2px 0 #6e4f14,0 3px 5px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.5)}.jb-nav button:active{transform:translateY(1px);box-shadow:0 1px 0 #6e4f14}.jb-nav button:disabled{opacity:.4;cursor:default}.jb-pg{white-space:nowrap;color:#d8aa5a;font:700 12px "Special Elite",ui-monospace,monospace;letter-spacing:.1em}' +
    /* the page turn: the leaf hinges on the spine, bends, catches the light and casts a moving shadow */
    '.jb-leaf{position:absolute;inset:0;z-index:5;transform-origin:left center;transform-style:preserve-3d;pointer-events:none;will-change:transform}' +
    '.jb-leaf.to-left{animation:jbTurnL 1.05s cubic-bezier(.42,.02,.3,1) forwards}.jb-leaf.from-left{animation:jbTurnR 1.05s cubic-bezier(.3,.02,.42,1) forwards}' +
    '@keyframes jbTurnL{0%{transform:perspective(1900px) rotateY(0) skewY(0)}30%{transform:perspective(1900px) rotateY(-38deg) skewY(1.2deg)}60%{transform:perspective(1900px) rotateY(-104deg) skewY(-1.6deg)}100%{transform:perspective(1900px) rotateY(-172deg) skewY(0);opacity:.0}}' +
    '@keyframes jbTurnR{0%{transform:perspective(1900px) rotateY(-172deg) skewY(0);opacity:0}25%{opacity:1}40%{transform:perspective(1900px) rotateY(-104deg) skewY(-1.6deg)}70%{transform:perspective(1900px) rotateY(-38deg) skewY(1.2deg)}100%{transform:perspective(1900px) rotateY(0) skewY(0)}}' +
    '.jb-face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:2px 5px 5px 2px}' +
    '.jb-back{transform:rotateY(180deg);background:' + FIB + ',' + PAPER + ',linear-gradient(270deg,rgba(60,40,10,.3),rgba(255,255,255,0) 40%),linear-gradient(180deg,#eadfbd,#e2d5b0)}' +
    '.jb-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,0) 0,rgba(0,0,0,.4) 100%);animation:jbShade 1.05s ease-in-out forwards}@keyframes jbShade{0%,100%{opacity:0}50%{opacity:.8}}' +
    '.jb-gloss{position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.35) 48%,rgba(255,255,255,0) 62%);animation:jbShade 1.05s ease-in-out forwards}' +
    '.jb-stage.turning:after{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;background:linear-gradient(90deg,rgba(30,15,0,.34),rgba(30,15,0,0) 55%);animation:jbCast 1.05s ease-in-out forwards}@keyframes jbCast{0%,100%{opacity:0}45%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.jb-leaf,.jb-shade,.jb-gloss,.jb-stage.turning:after{animation:none!important;display:none}}' +
    '@media (max-width:520px){.jb-cover{padding:12px 12px 14px 26px}}.jb-measure{position:absolute;left:0;top:0;right:0;visibility:hidden;pointer-events:none}.jb-sheet>*{max-width:100%}.jb-sheet h2{margin:0 0 6px}.jb-sheet ul,.jb-sheet ol{padding-left:18px;margin:6px 0}.jb-sheet p{margin:6px 0}.jb-sheet>h2~p,.jb-sheet>h2~ul,.jb-sheet>h2~ol{font-size:13px!important}.jb-sheet li{font-size:13px;margin-bottom:3px}.jb-meta{font-size:11px!important;margin-bottom:8px!important}.jb-cont{opacity:.8}' +
    /* the desk: the computer and the closed travel journal side by side */
    '.jb-desk{position:relative;display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px 28px;margin:26px 0 30px;padding:6px 14px 34px}.jb-desk:after{content:"";position:absolute;left:-6px;right:-6px;bottom:0;height:30px;border-radius:5px;background:repeating-linear-gradient(90deg,rgba(60,30,8,.0) 0 38px,rgba(60,30,8,.18) 38px 40px),repeating-linear-gradient(0deg,rgba(255,225,170,.12) 0 3px,rgba(60,30,8,.1) 3px 6px),linear-gradient(180deg,#b37b42,#8b5a2b 55%,#6e4622);box-shadow:inset 0 2px 0 rgba(255,225,170,.45),0 10px 14px rgba(0,0,0,.35)}' +
    '.jb-desk>*{position:relative;z-index:1;margin:0!important}.jb-desk .sc{flex:1 1 300px;max-width:440px}' +
    '.tj-book{display:block;position:relative;flex:0 0 190px;width:190px;height:250px;margin-bottom:-4px;text-decoration:none;color:#f3dca0;transform:rotate(-2.5deg);border-radius:4px 11px 11px 4px;background:' + LEATH + ',radial-gradient(ellipse at 30% 20%,#7d3524 0,#5b2216 55%,#35120b 100%);box-shadow:inset 0 1px 0 #a65a40,inset 0 -2px 6px rgba(0,0,0,.5),7px 6px 0 -1px #efe6cc,8px 7px 0 0 #b9ad88,10px 9px 0 -1px #efe6cc,11px 10px 0 0 #b9ad88,0 14px 14px -4px rgba(0,0,0,.5);transition:transform .25s}' +
    '.tj-book:hover,.tj-book:focus-visible{transform:rotate(-1deg) translateY(-4px)}.tj-book:before{content:"";position:absolute;left:12px;top:0;bottom:0;width:3px;background:rgba(0,0,0,.5);box-shadow:1px 0 0 rgba(255,200,160,.2),8px 0 12px rgba(0,0,0,.3)}.tj-book:after{content:"";position:absolute;inset:8px 8px 8px 20px;border:2px dashed rgba(235,190,120,.4);border-radius:3px 8px 8px 3px}' +
    '.tj-in{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:0 14px 0 26px;text-align:center}.tj-in i{font-style:normal;font-size:34px;filter:drop-shadow(0 -1px 0 rgba(0,0,0,.7)) sepia(1) saturate(2.5) hue-rotate(-10deg) brightness(1.05)}.tj-in b{font:700 15px/1.25 "Special Elite",ui-monospace,monospace;letter-spacing:.2em;text-transform:uppercase;color:#d8aa5a;text-shadow:0 -1px 0 rgba(0,0,0,.75),0 1px 0 rgba(255,220,150,.3)}.tj-in span{font:11px/1.3 "Special Elite",ui-monospace,monospace;color:#e8c98a;opacity:.85}' +
    '.tj-rib{position:absolute;right:22px;bottom:-14px;width:12px;height:34px;z-index:3;background:linear-gradient(90deg,#8e1f1f,#c23a32 50%,#8e1f1f);clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);box-shadow:0 2px 3px rgba(0,0,0,.5)}.tj-pen{position:absolute;right:-26px;bottom:14px;width:70px;height:6px;border-radius:3px;background:linear-gradient(180deg,#2a2a33,#0e0e14);transform:rotate(64deg);box-shadow:0 2px 3px rgba(0,0,0,.4);z-index:3}' +
    /* the search computer, like the airline ticketing terminal: a small screen with small text that expands when opened */
    '.sc{max-width:440px;margin:20px 0 26px}' +
    '.sc-box{background:#cfc7b0;border:3px solid #1b1f33;border-radius:12px;padding:14px 14px 12px;box-shadow:0 5px 0 #1b1f33}.sc-bez{background:#b6ad92;border:3px solid #1b1f33;border-radius:10px;padding:10px}' +
    '.sc-scr{position:relative;background:#06140c;border-radius:14px/18px;overflow:hidden;box-shadow:inset 0 0 22px #000;color:#7cf29a;max-height:196px;transition:max-height .55s ease}.sc-scr:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 1px,transparent 1px 3px);pointer-events:none}' +
    '.sc-idle{display:block;width:100%;text-align:left;background:none;border:0;cursor:pointer;padding:12px 14px;font:400 12px/1.5 VT323,"IBM Plex Mono",ui-monospace,monospace;color:#7cf29a;text-shadow:0 0 6px rgba(124,242,154,.7);min-height:196px;letter-spacing:.04em}.sc-idle b{display:block;font-weight:400}.sc-idle u{display:inline-block;width:7px;height:11px;background:#7cf29a;vertical-align:-1px;animation:scbl 1s steps(2) infinite}@keyframes scbl{50%{opacity:0}}' +
    '.sc-live{padding:14px 16px 16px;font-size:16px}.sc.open .sc-idle{display:none}.sc:not(.open) .sc-live{display:none}' +
    '.sc-row{display:flex;justify-content:space-between;align-items:center;margin:8px 4px 6px;font:700 11px/1 "IBM Plex Mono",monospace;letter-spacing:.2em;color:#4a4232}.sc-x{font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;background:#ffd34a;color:#1b1f33;border:2px solid #1b1f33;border-radius:4px;padding:6px 12px;cursor:pointer;min-height:32px}' +
    '.sc-kb{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:8px;background:#a59d86;border:2px solid #1b1f33;border-radius:6px}.sc-kb i{display:block;height:11px;background:#ece6d2;border:1.5px solid #1b1f33;border-radius:2px}.sc-kb button{grid-column:3/9;grid-row:4;font:700 10px/11px "IBM Plex Mono",monospace;background:#ffd34a;border:1.5px solid #1b1f33;border-radius:2px;color:#1b1f33;cursor:pointer;padding:0;min-height:14px}' +
    '.sc-cap{font:13px/1.4 Inter,system-ui,sans-serif;margin:8px 2px 0;color:var(--muted,#555)}' +
    '.sc-tabs{display:flex;gap:6px;margin:0 0 10px}.sc-tabs button{flex:1;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.12em;padding:8px 6px;border:2px solid #7cf29a;background:#06210f;color:#7cf29a;border-radius:4px;cursor:pointer}.sc-tabs button[aria-selected=true]{background:#7cf29a;color:#06210f}' +
    '.sp-wrap{position:relative;max-width:460px;margin:0 auto}.sp-wrap svg{touch-action:none;cursor:grab;width:100%;max-height:none;height:auto;aspect-ratio:520/512}.sp-obs{display:none}.sp-zoomed .sp-obs{display:inline}.sp-lyr{position:absolute;right:6px;top:6px;display:flex;gap:3px}.sp-lyr button{font:700 10px monospace;background:#031a0c;color:#7cf29a;border:1px solid #7cf29a;border-radius:3px;padding:3px 6px;cursor:pointer}.sp-lyr button[aria-pressed=true]{background:#7cf29a;color:#031a0c}.sc-polar[data-l=civ] .L-mil,.sc-polar[data-l=civ] .L-his,.sc-polar[data-l=mil] .L-his{display:none}.sc-polar[data-l=his] .L-mil{display:none}.sc-polar[data-l=mil] .L-civ,.sc-polar[data-l=his] .L-civ{opacity:.12}.sp-deep{display:none}.sp-dz .sp-deep{display:inline}.sp-lab{position:absolute;left:8px;top:6px;font:11px monospace;color:#7cf29a;pointer-events:none}.sp-ctl{position:absolute;right:6px;bottom:22px;display:flex;gap:4px}.sp-ctl button{font:700 12px monospace;background:#0b3a1c;color:#7cf29a;border:1px solid #7cf29a;border-radius:4px;padding:5px 9px;cursor:pointer}.sp-ctl button:hover{background:#7cf29a;color:#031a0c}.sp-hint{position:absolute;left:8px;bottom:6px;font:10px monospace;color:#7cf29a;opacity:.8;pointer-events:none}' + '.sc-radar{display:block;width:100%;height:auto;border:2px solid #7cf29a;border-radius:6px}.sc-sweep{transform-origin:0 0;animation:scsw 6s linear infinite}@keyframes scsw{to{transform:rotate(360deg)}}.sc-h{font:700 14px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#7cf29a;margin:0 0 8px}.sc-n{font:15px/1.45 VT323,"IBM Plex Mono",monospace;color:#b8ffcb;margin:10px 0}.sc-lk{display:flex;flex-wrap:wrap;gap:8px}.sc-lk a{font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;color:#06210f;background:#7cf29a;border-radius:4px;padding:9px 12px;text-decoration:none}.sc-lk a:hover{background:#c9ffd8}' +
    /* News and Deployment: the computer is centred under the page title and enlarged so the screen is easy to read */
    '.jb-desk.jb-solo{justify-content:center;padding-bottom:48px}.jb-desk.jb-solo .sc{flex:0 1 640px!important;width:min(640px,100%)!important;max-width:640px!important;height:auto!important}.jb-solo .sc-box{height:auto!important;min-height:420px;padding:14px 14px 10px}.jb-solo .sc-scr{min-height:340px;max-height:none!important}.jb-solo .sc-idle{font-size:22px;padding:22px 24px;min-height:340px}.jb-solo .sc-live{padding:18px 20px 20px;font-size:18px}.jb-solo .sc-live .ss{font-size:17px!important}.jb-solo .ss input{font-size:18px!important}.jb-solo .sc-kb{padding:12px}.jb-solo .sc-kb i{height:16px}.jb-solo .sc-kb button{min-height:20px;font-size:12px;line-height:16px}.jb-solo .sc-row{font-size:13px}.jb-solo .sc-keys{left:50%;margin-left:-100px;width:200px;height:28px}.jb-solo .sc-mouse{left:calc(50% + 120px)}.jb-solo .sc-desk{left:0;right:0}.jb-solo .sc-cap{text-align:center;font-size:15px}' +
    '@media (prefers-reduced-motion:reduce){.sc,.sc-scr{transition:none}.sc-idle u{animation:none}}' +
    /* same footprint as the flight-info terminal and the travel journal book (190 x 250), open or closed: the screen scrolls inside */
    '.sc,.jb-desk .sc{flex:0 0 190px!important;width:190px;max-width:190px!important;height:250px;margin:0!important}.sc-box{height:250px;box-sizing:border-box;padding:8px 8px 6px;display:flex;flex-direction:column;border-radius:10px}.sc-bez{flex:1 1 auto;min-height:0;padding:6px;display:flex;border-radius:8px}' +
    '.sc-scr{flex:1 1 auto;max-height:none!important;min-height:0;overflow-y:auto;overflow-x:hidden;border-radius:10px/12px;transition:none}.sc-idle{min-height:100%;padding:10px 10px;font-size:11px}.sc-live{padding:8px 8px 10px;font-size:12px}.sc-live .ss{font-size:12px!important}.ss input{font-size:14px!important}' +
    /* the desktop unit the monitor sits on */
    '.sc-box{height:228px!important}.sc-base{position:absolute;left:4px;right:4px;bottom:0;height:24px;border:2px solid #1b1f33;border-radius:4px 4px 6px 6px;background:linear-gradient(180deg,#e0d9c2,#c4bba0 60%,#a79e84);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),0 4px 0 #1b1f33,0 8px 8px rgba(0,0,0,.3);z-index:1}' +
    '.sc-slot{position:absolute;left:14px;top:7px;width:70px;height:5px;background:#1b1f33;border-radius:2px;box-shadow:0 1px 0 rgba(255,255,255,.5)}.sc-slot:after{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:rgba(27,31,51,.4)}.sc-led{position:absolute;right:30px;top:8px;width:6px;height:6px;border-radius:50%;background:#35e06f;box-shadow:0 0 5px #35e06f}.sc-btn{position:absolute;right:12px;top:7px;width:10px;height:8px;border-radius:2px;border:1.5px solid #1b1f33;background:#d8d0b6}' +
    /* desktop keyboard and mouse sitting on the desk in front of the computer */
    '.sc{position:relative;overflow:visible}.sc-desk{position:absolute;left:-6px;right:-52px;bottom:-34px;height:34px;pointer-events:none;z-index:3}' +
    '.sc-keys{position:absolute;left:0;bottom:2px;width:156px;height:24px;border:2px solid #1b1f33;border-radius:4px;background:repeating-linear-gradient(90deg,#f1ecd9 0 9px,#1b1f33 9px 10px),#cfc7b0;background-blend-mode:normal;box-shadow:0 3px 0 #8f8873,0 5px 0 #1b1f33,0 8px 6px rgba(0,0,0,.35);transform:perspective(160px) rotateX(24deg);transform-origin:50% 100%}' +
    '.sc-keys:before{content:"";position:absolute;left:0;right:0;top:8px;height:1px;background:#1b1f33}.sc-keys:after{content:"";position:absolute;left:30px;right:30px;bottom:3px;height:5px;border:1.5px solid #1b1f33;border-radius:2px;background:#f1ecd9}' +
    '.sc-mouse{position:absolute;left:176px;bottom:5px;width:18px;height:26px;border:2px solid #1b1f33;border-radius:9px 9px 11px 11px;background:linear-gradient(90deg,#e9e3cf 49%,#1b1f33 49% 52%,#e9e3cf 52%) top/100% 11px no-repeat,#cfc7b0;box-shadow:0 3px 0 #1b1f33,0 7px 5px rgba(0,0,0,.35)}' +
    '.sc-cord{position:absolute;left:150px;bottom:20px;width:34px;height:20px;border:2px solid #1b1f33;border-width:2px 2px 0 0;border-radius:0 14px 0 0}' +
    '.sc-row{margin:5px 2px 2px}.sc-kb,.sc-cap{display:none}.sc-x{padding:3px 8px;min-height:24px;font-size:10px}.sc-row span{font-size:9px}' +
    '.sc .ss{border:0!important;box-shadow:none!important;background:transparent!important;margin:0!important;padding:0!important;max-width:none!important;color:#8cf5a8!important;font-family:ui-monospace,Menlo,monospace}' +
    '.ss *{color:inherit}.ss .ss-l{color:#8cf5a8!important;text-shadow:0 0 6px rgba(80,255,150,.5)}.ss input{background:#06100a!important;color:#b9ffd0!important;border:2px solid #3fae6a!important;border-radius:4px!important;caret-color:#b9ffd0;font-size:16px!important}.ss input::placeholder{color:#4a9a68!important}' +
    '.ss button,.ss .ss-sc button{background:#0f2a1a!important;color:#8cf5a8!important;border:1px solid #3fae6a!important;text-shadow:0 0 4px rgba(80,255,150,.4)}.ss button[aria-pressed=true]{background:#8cf5a8!important;color:#06100a!important;text-shadow:none}' +
    '.ss a,.ss .ss-n,.ss small,.ss p,.ss b{color:#8cf5a8!important}.ss [class*="ss-card"],.ss .ss-c,.ss .ss-out>*{background:#0f2a1a!important;border-color:#3fae6a!important;color:#b9ffd0!important}.ss mark{background:#8cf5a8!important;color:#06100a!important}' +
    '.ss .ss-chip{background:#0f2a1a!important;color:#8cf5a8!important;border:1px solid #3fae6a!important}.ss .ss-out{margin-bottom:0}';
  function css() { fontLink(); if (document.getElementById('jb-css')) { return; } var s = document.createElement('style'); s.id = 'jb-css'; s.textContent = CSS; document.head.appendChild(s); }
  function recFor(k) {
    var T = root.TRAVEL || [], r = null; T.forEach(function (l) { if (l.post === k) { r = l; } }); if (!r) { return ''; }
    var v = function (x, u) { return x ? (u ? '<a href="' + esc(u) + '"' + (u.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' + esc(x) + (u.charAt(0) === '#' ? '' : ' &#8599;') + '</a>' : esc(x)) : '<i>To be added</i>'; };
    return '<div class="jb-rec"><b>Travel journal record</b><dl><dt>Location</dt><dd>' + esc(r.place || r.to) + '</dd><dt>Stayed at</dt><dd>' + v(r.stay, r.stayU) + '</dd><dt>Dates</dt><dd>' + v(r.dates) + '</dd><dt>Rate</dt><dd>' + v(r.rate, r.rateU) + '</dd></dl>' + (r.links || []).filter(function (x) { return x.u && x.u.charAt(0) !== '#'; }).map(function (x) { return '<p><a href="' + esc(x.u) + '" target="_blank" rel="noopener sponsored">' + esc(x.l) + ' &#8599;</a></p>'; }).join('') + (r.deals ? '<p><small>' + esc(r.deals) + '</small></p>' : '') + '<a href="#travel-journal">Follow the Agent on the travel journal &rarr;</a></div>';
  }
  function sheet() { return leaves[cur] ? leaves[cur].html : ''; }
  function fontLink() { if (document.getElementById('jb-font')) { return; } var l = document.createElement('link'); l.id = 'jb-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Special+Elite&display=swap'; document.head.appendChild(l); }
  function paint(dir) {
    if (!el) { return; }
    var stage = el.querySelector('.jb-stage'), box = stage.querySelector('.jb-sheet'), n = leaves.length;
    var oldHTML = box.innerHTML, fresh = sheet();
    var chrome = function () {
      el.querySelectorAll('.jb-pg').forEach(function (x) { x.textContent = 'Page ' + (cur + 1) + ' of ' + n; });
      el.querySelector('[data-go="newer"]').disabled = cur === 0; el.querySelector('[data-go="older"]').disabled = cur === n - 1;
      el.querySelectorAll('.jb-tabs button').forEach(function (b, i) { b.setAttribute('aria-current', leaves[cur] && i === leaves[cur].pi ? 'true' : 'false'); });
    };
    var calm = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!dir || calm) { box.innerHTML = fresh; chrome(); return; }
    var old = stage.querySelector('.jb-leaf'); if (old) { old.remove(); }
    var leaf = document.createElement('div'); leaf.className = 'jb-leaf ' + (dir > 0 ? 'to-left' : 'from-left');
    leaf.innerHTML = '<div class="jb-face"><div class="jb-sheet">' + (dir > 0 ? oldHTML : fresh) + '</div><div class="jb-shade"></div><div class="jb-gloss"></div></div><div class="jb-face jb-back"><div class="jb-shade"></div></div>';
    /* going to an older page: the current page lifts away and the older page is underneath. Going newer: the newer page falls back over the current one. */
    if (dir > 0) { box.innerHTML = fresh; }
    stage.style.minHeight = stage.offsetHeight + 'px'; stage.classList.add('turning'); stage.appendChild(leaf); chrome();
    var done = false, fin = function () { if (done) { return; } done = true; if (dir < 0) { box.innerHTML = fresh; } leaf.remove(); stage.classList.remove('turning'); stage.style.minHeight = ''; };
    leaf.addEventListener('animationend', function (e) { if (e.target === leaf) { fin(); } }); setTimeout(fin, 1300);
  }
  var leaves = [];
  function blocksOf(h) {
    var d = document.createElement('div'), out = []; d.innerHTML = h;
    [].slice.call(d.childNodes).forEach(function (n) {
      if (n.nodeType === 3) { if (n.textContent.trim()) { out.push('<p>' + esc(n.textContent) + '</p>'); } return; } if (n.nodeType !== 1) { return; }
      if ((n.tagName === 'UL' || n.tagName === 'OL') && n.children.length > 1) { [].slice.call(n.children).forEach(function (li, i) { var w = document.createElement(n.tagName); w.className = n.className; if (n.tagName === 'OL') { w.start = i + 1; } w.appendChild(li.cloneNode(true)); out.push(w.outerHTML); }); }
      else if (n.querySelector && n.querySelector('p,ul,ol') && n.children.length > 1 && n.tagName === 'DIV' && !/jb-rec|jb-lk|fl-big/.test(n.className)) { out.push.apply(out, blocksOf(n.innerHTML)); }
      else { out.push(n.outerHTML); }
    });
    return out;
  }
  /* split blocks into fixed-size pages by measuring them in an off-screen sheet of the same size */
  function paginate(stage, blocks, head) {
    var m = document.createElement('div'); m.className = 'jb-sheet jb-measure'; stage.appendChild(m);
    var pages = [], bufs = [], put = function (b) { m.insertAdjacentHTML('beforeend', b); };
    var fits = function () { return m.scrollHeight <= m.clientHeight + 1; };
    m.innerHTML = ''; blocks.forEach(function (b) {
      put(b);
      if (!fits() && bufs.length) { m.lastElementChild.remove(); pages.push(bufs.join('')); bufs = []; m.innerHTML = head ? head : ''; if (head) { bufs.push(head); } put(b); }
      bufs.push(b);
    });
    if (bufs.length) { pages.push(bufs.join('')); }
    m.remove(); return pages;
  }
  function makeLeaves(stage) {
    leaves = [];
    posts.forEach(function (p, pi) {
      var cont = '<p class="jb-meta jb-cont">' + esc(p.title.split(':')[0]) + ' (continued)</p>', add = function (blocks, head) { paginate(stage, blocks, head).forEach(function (h) { leaves.push({ pi: pi, html: h }); }); };
      if (p.html) { add(['<p class="jb-meta">' + esc(p.tab) + ' &middot; ' + esc(p.date) + '</p>', '<h2>' + esc(p.title) + '</h2>'].concat(blocksOf(p.html)), cont); return; }
      var ent = String(p.entry || '').replace(/Tap the yellow Facts tab[^<]*/g, 'Turn the page for the Facts.');
      add(['<p class="jb-meta">' + esc(p.tab) + ' &middot; ' + esc(p.date) + ' &middot; ' + esc(p.read) + '</p>', '<h2>' + esc(p.title) + '</h2>'].concat(blocksOf(ent)), cont);
      var rec = recFor(p.k); if (rec) { add(['<p class="jb-meta">Travel record &middot; ' + esc(p.date) + '</p>'].concat(blocksOf(rec)), cont); }
      (p.pages || []).forEach(function (pg, i) {
        var last = i === p.pages.length - 1, bl = ['<p class="jb-meta">Facts ' + (i + 1) + ' of ' + p.pages.length + '</p>', '<h2>' + esc(pg[0]) + '</h2>'].concat(blocksOf(pg[1]));
        if (last && p.photos && p.photos.length) { bl.push('<div class="jb-lk">' + p.photos.map(function (x) { return '<a href="' + esc(x.url) + '" target="_blank" rel="noopener sponsored">' + esc(x.label) + ' &#8599;</a>'; }).join('') + '</div>'); }
        add(bl, cont);
      });
    });
  }
  function go(i, dir) { if (i < 0 || i >= leaves.length || i === cur) { return; } var d = i > cur ? 1 : -1; cur = i; paint(dir === undefined ? d : dir); }
  function build(main, custom, label) {
    var holder = main.querySelector('[data-jb]'); if (!holder) { return; }
    posts = custom || ((root.Folders && Folders.posts) ? Folders.posts() : []); if (!posts.length) { holder.textContent = 'The journal is empty.'; return; }
    cur = 0; /* always opens on the newest page */
    holder.innerHTML = '<div class="jb-cover"><div class="jb-top"><span>' + esc(label || 'Field journal') + '</span><span class="jb-pg"></span></div><div class="jb-tabs" role="tablist" aria-label="Entries, newest first">' + posts.map(function (p, i) { return '<button type="button" data-i="' + i + '">' + esc(p.date) + '</button>'; }).join('') + '</div><div class="jb-stage"><div class="jb-sheet" aria-live="polite"></div></div><div class="jb-band" aria-hidden="true"></div><div class="jb-ribbon" aria-hidden="true"></div>' +
      '<div class="jb-nav"><button type="button" data-go="newer">&lsaquo; Newer</button><span class="jb-pg" aria-hidden="true"></span><button type="button" data-go="older">Next page &rsaquo;</button></div></div>';
    el = holder; makeLeaves(holder.querySelector('.jb-stage'));
    holder.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) { return; }
      if (b.hasAttribute('data-i')) { var t = +b.getAttribute('data-i'); for (var n = 0; n < leaves.length; n++) { if (leaves[n].pi === t) { go(n); break; } } }
      else if (b.getAttribute('data-go') === 'older') { go(cur + 1); } else if (b.getAttribute('data-go') === 'newer') { go(cur - 1); }
    });
    var x0 = null; holder.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    holder.addEventListener('touchend', function (e) { if (x0 == null) { return; } var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) { go(cur + (dx < 0 ? 1 : -1)); } }, { passive: true });
    holder.tabIndex = 0; holder.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); } else if (e.key === 'ArrowLeft') { go(cur - 1); } });
    paint(0);
    computer(main, holder);
    var sc = main.querySelector('.sc');
    if (sc && !custom) {
      var desk = document.createElement('div'); desk.className = 'jb-desk'; sc.parentNode.insertBefore(desk, sc); desk.appendChild(sc);
      var tb = document.createElement('a'); tb.className = 'tj-book'; tb.href = '#travel-journal'; tb.setAttribute('aria-label', 'Open the Travel Journal: follow the Agent');
      tb.innerHTML = '<span class="tj-in"><i aria-hidden="true">&#9992;</i><b>Travel<br>Journal</b><span>Follow the Agent</span></span><span class="tj-rib" aria-hidden="true"></span><span class="tj-pen" aria-hidden="true"></span>';
      desk.appendChild(tb);
    }
  }
  /* Real-time trackers. The page cannot load live positions itself (it may only talk to its own files), so these screens show a Pacific radar map
     starting at Kiribati and open the real live trackers in a new tab, centred on Kiribati. No aircraft or ship positions are drawn here: none would be real. */
  var KIR = { tarawa: [173, 1.4], kanton: [188.3, -2.8], kiritimati: [202.6, 1.9] };
  var LIVE = {
    fly: [['FlightRadar24', 'https://www.flightradar24.com/1.87,-157.4/5'], ['ADS-B Exchange', 'https://globe.adsbexchange.com/?lat=1.87&lon=-157.4&zoom=5']],
    ship: [['MarineTraffic', 'https://www.marinetraffic.com/en/ais/home/centerx:-157.4/centery:1.87/zoom:5'], ['VesselFinder', 'https://www.vesselfinder.com/?lat=1.87&lon=-157.4&zoom=5']]
  };
  function radarSVG() {
    var G = root.WorldGeo || {}, X0 = 100, X1 = 300, Y0 = 45, W = 400, H = 200, sx = W / (X1 - X0), sy = H / 90, out = '', k, i, a, d, lon, lat;
    var SH = false;
    function P(lo, la) { lo = (lo < 0 && (SH || lo < -170)) ? lo + 360 : lo; return ((lo - X0) * sx).toFixed(1) + ' ' + ((Y0 - la) * sy).toFixed(1); }
    Object.keys(G).forEach(function (nm) { if (nm === 'Antarctica' || nm === 'Black Sea' || nm === 'Caspian') { return; } a = G[nm]; d = ''; var sm = 0; for (i = 0; i + 1 < a.length; i += 2) { sm += a[i]; } SH = sm / (a.length / 2) < -25; for (i = 0; i + 1 < a.length; i += 2) { d += (i ? 'L' : 'M') + P(a[i], a[i + 1]); } out += '<path d="' + d + 'Z" fill="#0b3a1c" stroke="#7cf29a" stroke-width=".8" stroke-linejoin="round"/>'; });
    var grid = ''; for (lon = 100; lon <= 300; lon += 20) { grid += '<path d="M' + P(lon, 45) + 'L' + P(lon, -45) + '" stroke="#7cf29a" stroke-opacity=".2"/>'; } for (lat = -40; lat <= 40; lat += 20) { grid += '<path d="M' + P(100, lat) + 'L' + P(299.9, lat) + '" stroke="#7cf29a" stroke-opacity="' + (lat === 0 ? .5 : .2) + '"/>'; }
    var dl = '<path d="M' + P(180, 45) + 'L' + P(180, -45) + '" stroke="#ffd34a" stroke-dasharray="4 4" stroke-width="1"/><text x="' + ((180 - X0) * sx + 3).toFixed(0) + '" y="12" font-size="8" fill="#ffd34a" font-family="monospace">DATE LINE</text>';
    var ctr = P(KIR.kiritimati[0], KIR.kiritimati[1]).split(' '), mk = '';
    [['TARAWA', KIR.tarawa, -4], ['KANTON', KIR.kanton, 10], ['KIRITIMATI', KIR.kiritimati, -7]].forEach(function (q) { var c = P(q[1][0], q[1][1]).split(' '); mk += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3" fill="#ffd34a" stroke="#000"><animate attributeName="r" values="3;6;3" dur="2s" repeatCount="indefinite"/></circle><text x="' + (+c[0] + 6) + '" y="' + (+c[1] + q[2]) + '" font-size="8" fill="#ffd34a" font-family="monospace">' + q[0] + '</text>'; });
    var KI = P(190, 0).split(' ');
    return '<svg class="sc-radar" viewBox="0 0 400 200" role="img" aria-label="A radar-style map of the Pacific with Kiribati marked: Tarawa, Kanton and Kiritimati"><rect width="400" height="200" fill="#031a0c"/>' + grid + out + dl +
      '<g transform="translate(' + KI[0] + ' ' + KI[1] + ')"><g class="sc-sweep"><path d="M0 0 L190 -30 A192 192 0 0 1 190 30 Z" fill="#7cf29a" opacity=".16"/><path d="M0 0 L192 0" stroke="#7cf29a" stroke-width="1.4"/></g></g>' + mk +
      '<text x="6" y="194" font-size="9" fill="#7cf29a" font-family="monospace">KIRIBATI · START POINT · 5N-5S · PACIFIC</text></svg>';
  }
  function tracker(m) {
    var L = LIVE[m], fly = m === 'fly';
    return '<p class="sc-h">' + (fly ? 'REAL-TIME FLIGHT TRACKER' : 'REAL-TIME SHIP TRACKER') + '</p>' + (root.Landing && root.Landing.polar ? root.Landing.polar(m) : radarSVG()) +
      '<p class="sc-n">Gleason polar map, north pole at the centre. Marked in yellow: <b>Kiribati</b>, the start point, among the first places on Earth to see each new day. ' + (fly ? 'Flight paths are idealised great-circle lines between airports with scheduled service (some, like Kiritimati–Tarawa, are seasonal). Colour key: yellow = usual routes, <b style="color:#ff5a5a">red = the most obscure routes</b>, orange = military (US Air Force Pacific channel, Operation Deep Freeze, the Falklands airbridge); purple dots are routes that ended in 2004–05 (Aloha Airlines to Majuro, Pago Pago and Rarotonga, and the Samoan airline to Hawaii). Also Christmas Island (Australia) and the Cocos Islands in the Indian Ocean, Mount Pleasant in the Falklands (Islas Malvinas) and Tierra del Fuego. Also the polar links: Khatanga to the Barneo ice camp and the North Pole, and Antarctic flights from Punta Arenas, Cape Town, Hobart and Rothera. Zoom in for the small island hops: the Gilbert Islands from Tarawa, the Line Islands from Kiritimati, the United Island Hopper, Chatham, Lord Howe, Easter Island, St Helena, Svalbard and McMurdo.' : 'Shipping lanes are hand-drawn approximations of the main sea routes, not tracked vessel data, and the small Kiribati lanes are indicative only. Colour key: blue = usual sea lanes, <b style="color:#ff5a5a">red = the most obscure lanes</b>, orange = Military Sealift Command ships supplying McMurdo (Port Hueneme via Lyttelton, and Cherry Point via Pago Pago). Also the Fremantle supply run to Christmas Island (Australia) and cruise routes from Ushuaia to the Antarctic Peninsula and South Georgia. Also a nuclear icebreaker run from Murmansk to the North Pole. Zoom in for the Northern Sea Route, the Northwest Passage, Antarctic supply runs and the supply ships to Tristan da Cunha and Pitcairn.') + ' Live ' + (fly ? 'aircraft' : 'vessel') + ' positions open on the tracker’s own site in a new tab, centred on Kiribati.</p>' +
      '<div class="sc-lk">' + L.map(function (x) { return '<a href="' + x[1] + '" target="_blank" rel="noopener">OPEN ' + x[0].toUpperCase() + ' &#8599;</a>'; }).join('') + '</div>';
  }
  function computer(main, after) {
    var ss = main.querySelector('.ss'); if (!ss || main.querySelector('.sc')) { return; }
    var n = (ss.querySelector('.ss-n') || {}).textContent || '', m = n.match(/(\d+) entries/), cnt = m ? m[1] : 'ALL';
    var sc = document.createElement('section'); sc.className = 'sc';
    var keys = ''; for (var i = 0; i < 30; i++) { keys += '<i></i>'; }
    sc.innerHTML = '<div class="sc-box"><div class="sc-bez"><div class="sc-scr"><button type="button" class="sc-idle" aria-expanded="false" aria-label="Open the search computer"><b>SEARCH-TERM 80</b><b>&nbsp;</b><b>' + cnt + ' ENTRIES ON FILE</b><b>&gt; SEARCH PAST ARTICLES</b><b>&gt; REAL-TIME FLIGHT TRACKER</b><b>&gt; REAL-TIME SHIP TRACKER</b><b>&nbsp;</b><b>** CLICK TO OPEN **<u></u></b></button><div class="sc-live"></div></div></div>' +
      '<div class="sc-row"><span>SEARCH-TERM 80</span><button type="button" class="sc-x" hidden>EXIT</button></div><div class="sc-kb" aria-hidden="true">' + keys + '<button type="button" tabindex="-1">ENTER</button></div></div><p class="sc-cap">Search past articles, or switch to the flight and ship trackers. Click the computer to open the screen.</p><div class="sc-base" aria-hidden="true"><i class="sc-slot"></i><i class="sc-led"></i><i class="sc-btn"></i></div><div class="sc-desk" aria-hidden="true"><i class="sc-keys"></i><i class="sc-cord"></i><i class="sc-mouse"></i></div>';
    var live = sc.querySelector('.sc-live'), scr = sc.querySelector('.sc-scr'), idle = sc.querySelector('.sc-idle'), x = sc.querySelector('.sc-x');
    var MODE = 'search', trk = null;
    var tabs = document.createElement('div'); tabs.className = 'sc-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Computer programs');
    tabs.innerHTML = '<button type="button" role="tab" data-m="search" aria-selected="true">SEARCH</button><button type="button" role="tab" data-m="fly" aria-selected="false">FLIGHTS</button><button type="button" role="tab" data-m="ship" aria-selected="false">SHIPS</button>';
    var pSearch = document.createElement('div'); pSearch.className = 'sc-p'; pSearch.appendChild(ss);
    var pTrk = document.createElement('div'); pTrk.className = 'sc-p sc-trk'; pTrk.hidden = true;
    live.appendChild(tabs); live.appendChild(pSearch); live.appendChild(pTrk);
    function setMode(m) {
      MODE = m; tabs.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
      pSearch.hidden = m !== 'search'; pTrk.hidden = m === 'search'; if (m !== 'search') { pTrk.innerHTML = tracker(m); }
      scr.style.maxHeight = 'none';
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { setMode(b.getAttribute('data-m')); } });
    sc._setMode = setMode;
    if (after) { after.insertAdjacentElement('afterend', sc); } else {
      /* News and Deployment: the same computer and keyboard on the same wooden desk as the Journal page */
      var dk = document.createElement('div'); dk.className = 'jb-desk jb-solo'; dk.appendChild(sc); main.appendChild(dk);
    }
    function setOpen(v) {
      var h0 = scr.offsetHeight; sc.classList.toggle('open', v); idle.setAttribute('aria-expanded', v ? 'true' : 'false'); x.hidden = !v;
      if (v) { scr.style.maxHeight = h0 + 'px'; void scr.offsetHeight; scr.style.maxHeight = scr.scrollHeight + 'px'; setTimeout(function () { scr.style.maxHeight = 'none'; }, 600); var inp = ss.querySelector('input'); if (inp && !/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) { inp.focus({ preventScroll: true }); } }
      else { scr.style.maxHeight = h0 + 'px'; void scr.offsetHeight; scr.style.maxHeight = '196px'; idle.focus({ preventScroll: true }); }
    }
    idle.addEventListener('click', function () { setOpen(true); });
    sc.querySelector('.sc-kb button').addEventListener('click', function () { setOpen(!sc.classList.contains('open')); });
    x.addEventListener('click', function () { setOpen(false); });
    sc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sc.classList.contains('open')) { setOpen(false); } });
  }
  function mount(k, main) { if (!main) { return; } if (k === 'news' || k === 'book-now') { css(); computer(main); return; } if (k !== 'blog') { return; } css(); build(main); }
  function book(main, items, label) { css(); build(main, items, label); }
  function open(title) {
    for (var n = 0; n < leaves.length; n++) { if (posts[leaves[n].pi].title === title) { if (!el) { return false; } cur = -1; go(n, 0); el.scrollIntoView({ block: 'start' }); return true; } }
    return false;
  }
  function html() {
    return '<h1>Journal</h1><p class="sub">Dispatches from the field. The diary opens to the newest page: turn back to read older entries, and flip each page over for the facts.</p><div class="jb" data-jb></div>' + (root.DiscPit ? root.DiscPit() : '');
  }
  root.JournalBook = { html: html, mount: mount, open: open, book: book };
})(window);
