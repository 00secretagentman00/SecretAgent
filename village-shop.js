/* TRAVEL SHOP: a small travel shop on the Shop page (replaces the product grids). Click it to step inside:
   items sit on shelves, and the shopkeeper reads each item's description aloud (browser voice) and in a speech bubble.
   Items, descriptions and prices come from TRAVEL_SITE_DATA.shop (the same data the old grids used). */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function items() { var out = []; ((root.TRAVEL_SITE_DATA || {}).shop || []).forEach(function (s) { (s.products || []).forEach(function (p) { out.push(p); }); }); return out; }
  function art(p) { return root.artBox ? root.artBox('p_' + p.id, p.image, p.name) : ''; }
  var CSS = '.vs-front{display:flex;flex-wrap:wrap;gap:22px 34px;align-items:flex-end;margin:6px 0 22px}.vs-bldg{display:block;width:min(100%,360px);text-decoration:none;color:inherit;position:relative;transition:transform .2s}.vs-bldg:hover,.vs-bldg:focus-visible{transform:translateY(-3px)}.vs-bldg svg{display:block;width:100%;height:auto;overflow:visible}.vs-bldg .vs-go{display:block;text-align:center;margin-top:4px;font:700 14px "IBM Plex Sans",sans-serif;color:#7d0c0a;text-decoration:underline;text-underline-offset:3px}.vs-aw{transform-origin:50% 0;animation:vsAw 4s ease-in-out infinite}@keyframes vsAw{0%,100%{transform:skewX(0)}50%{transform:skewX(-1.2deg)}}.vs-b{fill:#ffe38a;filter:drop-shadow(0 0 2px #ffb02a)}.vs-b.b0{animation:vsBl 1.2s steps(1) infinite}.vs-b.b1{animation:vsBl 1.2s steps(1) infinite .6s}@keyframes vsBl{0%{opacity:1}50%{opacity:.25}}.vs-sign{transform-origin:180px 58px;animation:vsSign 3.6s ease-in-out infinite}@keyframes vsSign{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}' +
    '.vs-scene{width:min(100%,470px);margin-right:26px;position:relative}.vs-art{position:relative;aspect-ratio:360/300}.vs-art .vs-bldg{width:100%}.vs-door{position:absolute;left:55%;width:28.9%;top:51.3%;display:block;aspect-ratio:312/396;overflow:hidden}.vs-door canvas{width:100%;height:100%;display:block}.vs-hand{position:absolute;left:72.3%;top:77.5%;width:4px;height:4px}.vs-art .gb-tied{position:absolute;right:auto;z-index:5}.vs-right{display:flex;flex-direction:column;gap:12px;max-width:250px;align-self:flex-start;margin-top:0;margin-left:-84px;transform:translateY(205px);position:relative;z-index:6}.vs-say{position:relative;padding:11px 13px;background:#fffdf3;color:#1b1f33;border:3px solid #1b1f33;border-radius:14px;font:600 14px/1.4 "IBM Plex Sans",sans-serif;box-shadow:3px 4px 0 rgba(0,0,0,.2)}.vs-say::before{content:"";position:absolute;left:-17px;top:24px;border:9px solid transparent;border-right:14px solid #1b1f33}'+
    '.vs-note{position:relative;display:block;width:150px;min-height:150px;padding:20px 12px 12px;background:#fff27a;color:#1b1f33;text-decoration:none;box-shadow:3px 5px 0 rgba(27,31,51,.25);transform:rotate(2.5deg);font:600 13px/1.25 "Special Elite","Courier New",monospace;align-self:flex-start;margin-top:6px}.vs-note::before{content:"";position:absolute;top:-8px;left:50%;width:46px;height:16px;margin-left:-23px;background:rgba(255,255,255,.55);border:1px solid rgba(0,0,0,.12);transform:rotate(-3deg)}.vs-note .ex-mark{top:-17px;right:-10px}.vs-note b{display:block;font-size:11px;letter-spacing:.08em;color:#b3140f;margin-bottom:4px}.vs-note .vs-n{display:block;font-size:13px}.vs-note .vs-p{display:block;margin-top:6px;font-weight:700}.vs-note:hover{transform:rotate(0) scale(1.03)}' +
    '.vs-room{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start;padding:18px;border:4px solid #3a2410;border-radius:10px;background:linear-gradient(180deg,#8a5a2f,#6d4522);box-shadow:inset 0 0 40px rgba(0,0,0,.45)}.vs-shelves{display:flex;flex-direction:column;gap:0}.vs-shelf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:12px 10px 0;border-bottom:14px solid #4a2c12;background:linear-gradient(180deg,rgba(0,0,0,.18),rgba(0,0,0,.04));position:relative;margin-bottom:12px;box-shadow:0 6px 0 #2e1a09}.vs-it{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 4px 8px;background:none;border:2px solid transparent;border-radius:8px;cursor:pointer;color:#fff7e0;font:600 12px/1.25 "IBM Plex Sans",sans-serif;text-align:center;min-width:0}.vs-it .ph{width:100%;max-width:130px;height:74px;border-radius:6px;overflow:hidden;border:2px solid #2e1a09;background:#fff}.vs-it .ph svg,.vs-it .ph canvas{width:100%;height:100%;display:block}.vs-it:hover,.vs-it:focus-visible,.vs-it.on{border-color:#ffd34a;background:rgba(255,211,74,.16);outline:none}.vs-it .vs-tag{display:inline-block;background:#fff7e0;color:#3a2410;padding:1px 6px;border-radius:2px;font-size:11px;font-weight:700}' +
    '.vs-counterscene{display:flex;align-items:flex-end;gap:12px;margin:14px 0;padding:14px;background:linear-gradient(#7a4f2a,#5b3b1f);border:4px solid #2a1a0c;border-radius:10px}.vs-cman{flex:0 0 210px}.vs-cman .vs-man{background:none;border:0;padding:0;cursor:pointer;width:100%}.vs-cman .vs-cv{width:100%;height:auto;display:block}.vs-cwrap{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}.vs-cbub{padding:12px 14px;background:#fffdf3;color:#1b1f33;border:3px solid #1b1f33;border-radius:14px;font:15px/1.5 Inter,sans-serif;box-shadow:3px 4px 0 rgba(0,0,0,.3)}.vs-cbub p{margin:4px 0 0}.vs-cnt{position:relative;height:150px;background:linear-gradient(#c89a5f,#a8783f);border-top:6px solid #e0b878;border-radius:6px;display:flex;align-items:flex-end;justify-content:center}.vs-placed{width:128px;transform:translateY(-190px) scale(.6);opacity:0;margin-bottom:8px;border:3px solid #1b1f33;border-radius:8px;overflow:hidden;background:#fff;box-shadow:0 8px 12px rgba(0,0,0,.35)}.vs-placed.in{animation:vsplace 1.1s .35s cubic-bezier(.3,1.4,.5,1) forwards}@keyframes vsplace{0%{opacity:1;transform:translateY(-190px) scale(.9)}70%{opacity:1;transform:translateY(4px) scale(1)}100%{opacity:1;transform:none}}.vs-info{max-width:760px}.vs-info h2{font-size:18px;margin:18px 0 4px}.vs-info p,.vs-info li{line-height:1.55}.vs-fine{font-size:13px;opacity:.75}.vs-buy{margin-top:18px;padding:12px;border:2px dashed #1b1f33;border-radius:8px}.vs-mores{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.vs-more{display:block;text-align:center;font-size:13px;text-decoration:none;color:inherit}@media(max-width:620px){.vs-counterscene{flex-direction:column;align-items:stretch}.vs-cman{flex:none;width:170px;align-self:center}}@media(prefers-reduced-motion:reduce){.vs-placed{opacity:1;transform:none;animation:none!important}}'+
    '.vs-cart{margin:22px 0;padding:14px;border:3px solid #1b1f33;border-radius:10px;background:#fffdf3;color:#1b1f33;max-width:760px}.vs-cart h2{margin:0 0 4px;font-size:18px}.vs-cl{list-style:none;margin:10px 0;padding:0;display:grid;gap:6px}.vs-cl label{display:flex;gap:8px;align-items:center;cursor:pointer}.vs-cl input{width:20px;height:20px;flex:none}.vs-cl span{flex:1;min-width:0}.vs-cart .vs-acts{display:flex;flex-wrap:wrap;gap:8px}'+
    '.vs-ask{padding:10px 12px;background:#fffdf3;border:3px solid #1b1f33;border-radius:10px}.vs-ask label{display:block;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px;color:#1b1f33}.vs-ar{display:flex;gap:8px}.vs-ar input{flex:1 1 auto;min-width:0;padding:9px 10px;font:16px Inter,system-ui,sans-serif;border:2px solid #1b1f33;background:#fff;color:#1b1f33}.vs-ar input:focus{outline:3px solid #2a6df4}.vs-qs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.vs-qs button{font:700 12px "IBM Plex Mono",monospace;padding:4px 8px;border:1.5px solid #1b1f33;border-radius:99px;background:#f3ebd3;color:#1b1f33;cursor:pointer}.vs-qs button:hover{background:#ffd34a}'+
    '.vs-keep{position:sticky;top:12px;display:flex;flex-direction:column;gap:8px}.vs-bub{position:relative;min-height:150px;padding:12px 14px;background:#fffdf3;color:#1b1f33;border:3px solid #1b1f33;border-radius:14px;font:14px/1.45 "IBM Plex Sans",sans-serif;box-shadow:3px 4px 0 rgba(0,0,0,.3)}.vs-bub::after{content:"";position:absolute;left:46%;bottom:-17px;border:9px solid transparent;border-top:14px solid #1b1f33}.vs-bub h3{margin:0 0 4px;font-size:15px}.vs-bub p{margin:4px 0}.vs-bub .vs-st{font-size:12px;color:#555}.vs-acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.vs-acts .btn,.vs-acts button{min-height:0;padding:6px 10px;font-size:13px}.vs-cv{width:100%;height:auto;display:block}.vs-man{display:block;width:100%;max-width:240px;margin:6px auto 0;background:none;border:0;cursor:pointer;padding:0}.vs-man svg{width:100%;height:auto;display:block}.vs-man:focus-visible{outline:3px solid #ffd34a;border-radius:8px}.vs-man.talk .vs-mouth{animation:vsTalk .28s steps(2) infinite}@keyframes vsTalk{0%{transform:scaleY(.4)}100%{transform:scaleY(1.3)}}.vs-counter{height:14px;background:#4a2c12;border-top:4px solid #2e1a09;border-radius:3px}.vs-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}' +
    '.vs-stage{position:relative}.vs-pc{position:absolute;right:-4px;bottom:6px;width:98px;background:none;border:0;padding:0;cursor:pointer;z-index:2}.vs-pc svg{width:100%;height:auto;display:block}.vs-pc:hover,.vs-pc:focus-visible{outline:none;filter:drop-shadow(0 0 6px #ffd34a)}.vs-pc .vs-scr{animation:vsScr 2.4s steps(2) infinite}@keyframes vsScr{0%{opacity:1}50%{opacity:.8}}.vs-go4{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.vs-go4 .btn{display:flex;align-items:center;justify-content:center;min-height:42px;padding:6px 8px;text-align:center;text-decoration:none;line-height:1.2}' +
    '@media(min-width:761px){.vs-sec .sd{display:none}.vs-sec .sechead{margin-bottom:4px}.vs-scene{width:282px;margin-right:12px}.vs-art{zoom:.6}.vs-go{font-size:13px}.vs-right{margin-left:-48px;transform:translateY(100px);max-width:440px;flex-direction:row;align-items:flex-start;gap:14px}.vs-right .vs-say{flex:1 1 200px;min-width:0}.vs-right .vs-note{flex:0 0 140px}.vs-say{font-size:13px}}'+
    '@media(max-width:760px){.vs-right{margin-left:0;margin-top:14px;transform:none}}@media(max-width:560px){.vs-scene{margin-right:56px}.vs-right{max-width:100%}.vs-say::before{display:none}}@media(max-width:760px){.vs-room{grid-template-columns:1fr;padding:12px}.vs-shelf{grid-template-columns:repeat(2,minmax(0,1fr))}.vs-keep{position:static;order:-1}}@media(prefers-reduced-motion:reduce){.vs-pc .vs-scr,.vs-b{animation:none!important}.vs-aw,.vs-sign,.vs-man.talk .vs-mouth{animation:none}.vs-bub.pop,.vs-bub.pop::after,.vs-bub .vs-dots i{animation:none!important}}'+
    '@media(min-width:761px){.vs-keep .vs-bub{order:1;margin-bottom:12px}.vs-keep .vs-stage{order:2}.vs-keep .vs-ask{order:3}}@media(max-width:760px){.vs-keep .vs-bub{margin-bottom:12px}}'+
    '.vs-bub{transform-origin:50% 100%}.vs-bub::after{left:calc(50% - 9px)!important;transform-origin:50% 0}.vs-bub.pop{animation:vsPop .45s cubic-bezier(.2,1.4,.4,1)}.vs-bub.pop::after{animation:vsTail .45s ease-out}@keyframes vsPop{0%{transform:scale(.7) translateY(14px);opacity:0}100%{transform:none;opacity:1}}@keyframes vsTail{0%{transform:scaleY(.2)}100%{transform:scaleY(1)}}.vs-cbub{position:relative;transform-origin:0 40px}.vs-cbub::before{content:"";position:absolute;left:-21px;top:14px;border:10px solid transparent;border-right:14px solid #1b1f33;border-left:0}.vs-cbub::after{content:"";position:absolute;left:-14px;top:17px;border:7px solid transparent;border-right:10px solid #fffdf3;border-left:0}.vs-cbub.pop{animation:vsPopL .45s cubic-bezier(.2,1.4,.4,1)}.vs-cbub.pop::before{animation:vsTailL .45s ease-out}@keyframes vsPopL{0%{transform:scale(.7) translateX(-18px);opacity:0}100%{transform:none;opacity:1}}@keyframes vsTailL{0%{transform:scaleX(.2)}100%{transform:scaleX(1)}}.vs-cbub.talking{animation:vsBob 1.1s ease-in-out infinite}.vs-cbub .vs-dots{display:none;position:absolute;right:12px;bottom:6px;gap:3px}.vs-cbub.talking .vs-dots{display:inline-flex}.vs-cbub .vs-dots i{width:5px;height:5px;border-radius:50%;background:#1b1f33;animation:vsDot .9s ease-in-out infinite}.vs-cbub .vs-dots i:nth-child(2){animation-delay:.15s}.vs-cbub .vs-dots i:nth-child(3){animation-delay:.3s}.vs-counterscene{gap:22px!important}.vs-cwrap{flex-direction:column-reverse!important}@media(max-width:560px){.vs-cbub::before,.vs-cbub::after{display:none}.vs-counterscene{gap:12px!important}}@media(prefers-reduced-motion:reduce){.vs-cbub.pop,.vs-cbub.talking,.vs-cbub .vs-dots i{animation:none!important}}.vs-bub.talking{animation:vsBob 1.1s ease-in-out infinite}@keyframes vsBob{50%{transform:translateY(-3px)}}.vs-bub .vs-dots{display:none;position:absolute;right:12px;bottom:6px;gap:3px}.vs-bub.talking .vs-dots{display:inline-flex}.vs-bub .vs-dots i{width:5px;height:5px;border-radius:50%;background:#1b1f33;animation:vsDot .9s ease-in-out infinite}.vs-bub .vs-dots i:nth-child(2){animation-delay:.15s}.vs-bub .vs-dots i:nth-child(3){animation-delay:.3s}@keyframes vsDot{50%{transform:translateY(-4px);opacity:.4}}';
  function css() { if (document.getElementById('vs-css')) { return; } var s = document.createElement('style'); s.id = 'vs-css'; s.textContent = CSS; document.head.appendChild(s); }
  /* realistic shopkeeper: the same hand-painted canvas engine as the bartender and Marisol */
  function keeper() { return '<canvas class="vs-cv" width="300" height="340" role="img" aria-label="The shopkeeper"></canvas>'; }
  function animate(cv, opts) {
    if (!root.RealShopkeeper) { return; } var RB = root.RealShopkeeper.make(), gx = 0, gy = 0, ptr = null, big = opts.scale || .9;
    function mv(e) { ptr = e; } window.addEventListener('pointermove', mv);
    (function loop(t) {
      if (!document.body.contains(cv)) { window.removeEventListener('pointermove', mv); return; }
      var c = cv.getContext('2d'), r = cv.getBoundingClientRect(); c.clearRect(0, 0, cv.width, cv.height);
      if (ptr) { gx = Math.max(-3, Math.min(3, (ptr.clientX - (r.left + r.width / 2)) / 160)); gy = Math.max(-2, Math.min(2, (ptr.clientY - (r.top + r.height * .4)) / 160)); }
      var talking = !!(opts.talking && opts.talking());
      RB.draw(c, cv.width / 2, cv.height - (opts.legs ? 6 : 8), big, t / 1000, { gx: gx, gy: gy, talking: talking, wipe: opts.still ? 0 : undefined, legs: !!opts.legs });
      requestAnimationFrame(loop);
    })(performance.now());
  }
  function keeperSvgOld() {
    return '<svg viewBox="0 0 200 230" role="img" aria-label="The shopkeeper"><ellipse cx="100" cy="222" rx="70" ry="7" fill="rgba(0,0,0,.25)"/><path d="M52 230v-70c0-26 20-42 48-42s48 16 48 42v70z" fill="#f2ead2" stroke="#1b1f33" stroke-width="3"/><path d="M68 232V150h64v82z" fill="#9a5b2a" stroke="#1b1f33" stroke-width="3"/><rect x="80" y="160" width="40" height="26" rx="3" fill="#b9753c" stroke="#1b1f33" stroke-width="2"/><path d="M52 160l-16 40h22zM148 160l16 40h-22z" fill="#f2ead2" stroke="#1b1f33" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="86" r="38" fill="#f1c59b" stroke="#1b1f33" stroke-width="3"/><path d="M58 76c-2-34 20-52 42-52s44 18 42 52c-8-14-22-20-42-20s-34 6-42 20z" fill="#5b3a1e" stroke="#1b1f33" stroke-width="3" stroke-linejoin="round"/><path d="M52 78h96l-8-10c-8-30-24-40-40-40s-32 10-40 40z" fill="#3c6e47" stroke="#1b1f33" stroke-width="3" stroke-linejoin="round"/><rect x="48" y="76" width="104" height="9" rx="4" fill="#2c5336" stroke="#1b1f33" stroke-width="3"/><circle cx="86" cy="92" r="4" fill="#1b1f33"/><circle cx="114" cy="92" r="4" fill="#1b1f33"/><path d="M80 84q6-5 12 0M108 84q6-5 12 0" fill="none" stroke="#1b1f33" stroke-width="2.5"/><circle cx="100" cy="102" r="6" fill="#e6a77a" stroke="#1b1f33" stroke-width="2"/><path d="M72 110q14-12 28-4 14-8 28 4-6 12-28 6-22 6-28-6z" fill="#d8d8d8" stroke="#1b1f33" stroke-width="2.5" stroke-linejoin="round"/><ellipse class="vs-mouth" cx="100" cy="122" rx="9" ry="4" fill="#7a2418" stroke="#1b1f33" stroke-width="2" style="transform-origin:100px 122px"/></svg>';
  }
  function pcSvg() {
    return '<svg viewBox="0 0 100 90" role="img" aria-label="A computer on the counter"><rect x="10" y="4" width="80" height="58" rx="6" fill="#d8d0b8" stroke="#1b1f33" stroke-width="3"/><rect x="17" y="11" width="66" height="42" rx="3" fill="#0b2a6b" stroke="#1b1f33" stroke-width="2"/><g class="vs-scr"><rect x="22" y="16" width="14" height="10" fill="#c0c0c0"/><rect x="40" y="16" width="14" height="10" fill="#c0c0c0"/><rect x="58" y="16" width="14" height="10" fill="#c0c0c0"/><path d="M24 36l8-5 4 3 8-6 8 8 6-4 8 6" fill="none" stroke="#7cf29a" stroke-width="2"/><rect x="20" y="44" width="30" height="6" fill="#c0c0c0"/></g><rect x="40" y="62" width="20" height="8" fill="#c8bfa4" stroke="#1b1f33" stroke-width="2.5"/><rect x="22" y="70" width="56" height="14" rx="3" fill="#e4dcc4" stroke="#1b1f33" stroke-width="2.5"/><path d="M28 75h44M28 80h44" stroke="#9a937c" stroke-width="2" stroke-dasharray="3 2"/></svg>';
  }
  function bulbs() {
    var o = '', i, x, y; for (i = 0; i < 15; i++) { x = 124 + i * 8; o += '<circle class="vs-b b' + (i % 2) + '" cx="' + x + '" cy="86.5" r="1.9"/><circle class="vs-b b' + ((i + 1) % 2) + '" cx="' + x + '" cy="111.5" r="1.9"/>'; }
    for (i = 0; i < 2; i++) { y = 94 + i * 9; o += '<circle class="vs-b b' + (i % 2) + '" cx="121.5" cy="' + y + '" r="1.9"/><circle class="vs-b b' + ((i + 1) % 2) + '" cx="238.5" cy="' + y + '" r="1.9"/>'; }
    return o;
  }
  function building() {
    var tiny = '<rect x="64" y="146" width="13" height="16" rx="1" fill="#4aa3c2"/><rect x="81" y="151" width="11" height="11" rx="1" fill="#e8b36a"/><rect x="96" y="144" width="12" height="18" rx="1" fill="#c0392b"/><rect x="112" y="149" width="14" height="13" rx="1" fill="#6aa84f"/><rect x="130" y="147" width="14" height="15" rx="1" fill="#d9c27a"/>' +
      '<rect x="66" y="172" width="16" height="12" rx="1" fill="#f2c14e"/><rect x="87" y="170" width="13" height="14" rx="1" fill="#8e6bbf"/><rect x="105" y="174" width="15" height="10" rx="1" fill="#c9684a"/><rect x="125" y="168" width="12" height="16" rx="1" fill="#4a7fb5"/>' +
      '<rect x="64" y="196" width="22" height="12" rx="1" fill="#e9e1cf"/><rect x="92" y="194" width="16" height="14" rx="1" fill="#2f6b4f"/><rect x="114" y="197" width="26" height="11" rx="1" fill="#d6a24a"/>';
    var slate = '<pattern id="vsSl" width="14" height="9" patternUnits="userSpaceOnUse"><rect width="14" height="9" fill="#8c3b2a"/><path d="M0 8.5h14M7 0v8.5" stroke="#5a2216" stroke-width="1" opacity=".8"/><path d="M0 .5h14" stroke="#c4694f" stroke-width=".8" opacity=".6"/></pattern>';
    var brick = '<pattern id="vsBr" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="6" fill="#a24f3a"/><path d="M0 5.5h10M5 0v5.5" stroke="#d9c7b0" stroke-width="1" opacity=".75"/></pattern>';
    var stone = '<pattern id="vsSt" width="22" height="12" patternUnits="userSpaceOnUse"><rect width="22" height="12" fill="#8d8a82"/><path d="M0 11.5h22M11 0v11.5M0 5.5h22" stroke="#4d4a44" stroke-width="1" opacity=".7"/><path d="M1 1h9M12 6h9" stroke="#b7b3a8" stroke-width="1" opacity=".5"/></pattern>';
    var defs = '<defs>' + slate + brick + stone +
      '<filter id="vsPl" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .35  0 0 0 0 .28  0 0 0 0 .18  0 0 0 .55 -.18" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>' +
      '<filter id="vsWd" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03 .6" numOctaves="3" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .10  0 0 0 0 .05  0 0 0 0 .02  0 0 0 1.1 -.35" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge></filter>' +
      '<linearGradient id="vsLt" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>' +
      '<linearGradient id="vsAwS" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>' +
      '<linearGradient id="vsSh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1b0f06" stop-opacity=".55"/><stop offset="1" stop-color="#1b0f06" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="vsGl" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#e6f6ff" stop-opacity=".55"/><stop offset=".45" stop-color="#bfe6ff" stop-opacity=".12"/><stop offset="1" stop-color="#6a8aa0" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="vsMt" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fbe9a8"/><stop offset=".4" stop-color="#c9922c"/><stop offset="1" stop-color="#6a4a12"/></linearGradient>' +
      '<linearGradient id="vsBd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6b4222"/><stop offset=".5" stop-color="#4a2c14"/><stop offset="1" stop-color="#2e1a0b"/></linearGradient></defs>';
    var K = '#1b1f33';
    return '<svg viewBox="0 0 360 300" role="img" aria-label="A small half-timbered travel shop with a striped awning, a hanging sign and a shopkeeper in the doorway">' + defs +
      '<ellipse cx="180" cy="291" rx="170" ry="7" fill="rgba(0,0,0,.28)"/>' +
      /* gable wall, plaster with timber frame */
      '<path d="M26 96L180 22L334 96V286H26Z" fill="#ecdcb4" filter="url(#vsPl)"/><path d="M26 96L180 22L334 96V286H26Z" fill="url(#vsLt)"/>' +
      '<g filter="url(#vsWd)"><g fill="#5e3a1b" stroke="#2a1608" stroke-width="1.2"><rect x="24" y="94" width="10" height="194"/><rect x="326" y="94" width="10" height="194"/><rect x="175" y="96" width="10" height="190"/><rect x="26" y="92" width="308" height="9"/><rect x="26" y="186" width="308" height="8"/><rect x="88" y="54" width="184" height="8"/>' +
      '<path d="M34 96L88 58l5 6L40 102zM326 96L272 58l-5 6 53 38z"/></g></g>' +
      '<circle cx="180" cy="38" r="0" fill="none"/>' +
      /* roof edges (barge boards + slate) */
      '<path d="M10 100L180 8L350 100L350 112L180 20L10 112Z" fill="url(#vsSl)" stroke="#2a1008" stroke-width="2.5" stroke-linejoin="round"/><path d="M10 100L180 8L350 100" fill="none" stroke="#e08a6a" stroke-width="1.2" opacity=".55"/><path d="M10 112L180 20L350 112" fill="none" stroke="#2a1008" stroke-width="5" opacity=".35"/>' +
      '<path d="M10 112L180 20L350 112" fill="none" stroke="#5e3a1b" stroke-width="3"/>' +
      /* chimney on the right slope */
      '<g><path d="M262 40h30v38h-30z" fill="url(#vsBr)" stroke="#2a1008" stroke-width="2"/><rect x="259" y="34" width="36" height="8" fill="#6f6a60" stroke="#2a1008" stroke-width="2"/><path d="M262 40h30v38h-30z" fill="url(#vsLt)"/><ellipse cx="277" cy="34" rx="12" ry="2.5" fill="#1a1512"/></g>' +
      /* ground floor: window */
      '<rect x="52" y="132" width="108" height="82" fill="#3d2713" stroke="#2a1608" stroke-width="3"/><rect x="58" y="138" width="96" height="70" fill="#2a2018"/>' + '<g>' + '<rect x="58" y="138" width="96" height="70" fill="#f6ecd2"/><path d="M58 164h96M58 190h96" stroke="#7a5430" stroke-width="5"/>' + tiny + '</g>' +
      '<rect x="58" y="138" width="96" height="70" fill="url(#vsGl)"/><path d="M106 138v70M58 173h96" stroke="#3d2713" stroke-width="3.5"/><path d="M66 140l22 0-34 68h-0z" fill="#fff" opacity=".10"/><path d="M118 140l16 0-30 68-16 0z" fill="#fff" opacity=".12"/>' +
      '<rect x="46" y="212" width="120" height="8" fill="#6e4a28" stroke="#2a1608" stroke-width="2.5"/><rect x="46" y="212" width="120" height="3" fill="#a77a48" opacity=".6"/>' +
      /* flower box */
      '<rect x="56" y="220" width="100" height="14" rx="2" fill="url(#vsBd)" stroke="#2a1608" stroke-width="2"/><g fill="#5b9a3b"><circle cx="70" cy="219" r="6"/><circle cx="86" cy="217" r="7"/><circle cx="104" cy="218" r="6"/><circle cx="122" cy="217" r="7"/><circle cx="140" cy="219" r="6"/></g><g><circle cx="72" cy="214" r="2.6" fill="#e0405a"/><circle cx="90" cy="212" r="2.6" fill="#f2c14e"/><circle cx="106" cy="214" r="2.6" fill="#fff"/><circle cx="124" cy="212" r="2.6" fill="#e0405a"/><circle cx="141" cy="215" r="2.6" fill="#f2c14e"/></g>' +
      /* door opening (shopkeeper canvas sits here) with stone lintel */
      '<rect x="190" y="146" width="120" height="140" fill="#4a2c14" stroke="#2a1608" stroke-width="3"/><rect x="198" y="154" width="104" height="132" fill="#2c1b0c"/><path d="M198 154h104v40H198z" fill="url(#vsSh)"/><rect x="184" y="138" width="132" height="10" fill="url(#vsSt)" stroke="#2a1608" stroke-width="2"/>' +
      '<rect x="190" y="146" width="8" height="140" fill="url(#vsLt)"/><path d="M296 154l12-2v134l-12 0z" fill="#3a2410" stroke="#2a1608" stroke-width="1.5"/><circle cx="300" cy="224" r="2.4" fill="#d9a838"/>' +
      '<rect x="194" y="284" width="112" height="4" fill="#8d8a82" stroke="#2a1608" stroke-width="1.5"/>' +
      /* lantern by the door */
      '<g><path d="M322 130v8" stroke="#1b1f33" stroke-width="2"/><path d="M316 138h12l-2 22h-8z" fill="#f6d36a" stroke="#1b1f33" stroke-width="1.6"/><path d="M314 138h16l-3-5h-10z" fill="#1b1f33"/><ellipse cx="322" cy="150" rx="14" ry="16" fill="#ffd34a" opacity=".18"/></g>' +
      /* stone foundation */
      '<rect x="26" y="262" width="308" height="24" fill="url(#vsSt)" stroke="#2a1608" stroke-width="2"/><rect x="26" y="262" width="308" height="24" fill="url(#vsLt)"/>' +
      /* awning: striped canvas with folds and a scalloped edge */
      '<g class="vs-aw"><path d="M22 124h316l-10 26H32z" fill="#fff" stroke="#1b1f33" stroke-width="2.5"/><path d="M22 124h40l-2.5 26H32zM102 124h40l-2 26h-40zM182 124h40l-2 26h-40zM262 124h40l-2 26h-40z" fill="#c0392b"/>' +
      '<path d="M22 124h316l-10 26H32z" fill="url(#vsAwS)"/><path d="M60 124l-4 26M110 124l-3 26M180 124l0 26M250 124l3 26M300 124l4 26" stroke="#000" stroke-width=".8" opacity=".14"/>' +
      '<path d="M32 150q9 9 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0" fill="#fff" stroke="#1b1f33" stroke-width="2.2" transform="translate(-2 0)"/></g>' +
      '<path d="M32 158h296v12H32z" fill="url(#vsSh)" opacity=".5"/>' +
      /* hanging sign: wrought-iron hooks, two chains, swings from the tie beam */
      '<g class="vs-sign"><g stroke="#1b1f33" stroke-width="1.6" fill="none"><path d="M132 62v-3a2.6 2.6 0 1 1 5 0v3" stroke-width="2.4"/><path d="M223 62v-3a2.6 2.6 0 1 1 5 0v3" stroke-width="2.4"/></g>' +
      '<g fill="none" stroke="#2b2f3a" stroke-width="2"><path d="M135 62l3 4-3 4 3 4-3 4 3 4-3 4" stroke-dasharray="3 1.4" stroke-width="2.6"/><path d="M226 62l-3 4 3 4-3 4 3 4-3 4 3 4" stroke-dasharray="3 1.4" stroke-width="2.6"/></g>' +
      '<g filter="url(#vsWd)"><rect x="120" y="84" width="120" height="30" rx="3" fill="#3a2410" stroke="#1b0f06" stroke-width="2.5"/></g><rect x="123" y="87" width="114" height="24" rx="2" fill="none" stroke="#c9922c" stroke-width="1.4"/><circle cx="126" cy="90" r="1.6" fill="#d9a838"/><circle cx="234" cy="90" r="1.6" fill="#d9a838"/><circle cx="126" cy="108" r="1.6" fill="#d9a838"/><circle cx="234" cy="108" r="1.6" fill="#d9a838"/>' +
      '<rect x="124" y="89" width="112" height="20" rx="2" fill="#120a05"/><text x="180" y="104" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#fff3b0" style="paint-order:stroke" stroke="#ffb02a" stroke-width=".5">TRAVEL SHOP</text><g class="vs-bulbs">'+bulbs()+'</g></g>' +
      /* barrel + crate + fruit box at the base */
      '<g><rect x="30" y="252" width="14" height="0" fill="none"/></g>' +
      '<rect x="232" y="276" width="0" height="0"/>' +
      '</svg>';
  }
  /* Shop page block: shop + the #1 top seller shrunk to a sticky note. Keeps .sec.hasgb / .ex-mark so the golden balloon still ties to the note. */
  function front() {
    css(); var all = items(), top = all.filter(function (p) { return p.rank === 1; })[0] || all[0];
    var note = top ? '<a class="vs-note has-ex" href="' + esc(top.url) + '" target="_blank" rel="noopener sponsored" aria-label="Number one top seller: ' + esc(top.name) + ', ' + esc(top.price || '') + '"><span class="ex-mark" aria-hidden="true">!</span><b>#1 TOP SELLER</b><span class="vs-n">' + esc(top.name) + '</span><span class="vs-p">' + esc(top.price || '') + '</span></a>' : '';
    var say = top ? 'Our number one top seller: the ' + esc(top.name) + (top.price ? ', ' + esc(top.price.toLowerCase()) : '') + '. Step inside and I will tell you all about it!' : 'Step inside and have a look around!';
    return '<section class="sec hasgb vs-sec"><div class="sechead"><div><h2>The Travel Shop</h2><p class="sd">Everything our team trusts, all under one roof. Step inside and the shopkeeper will tell you about each item.</p></div></div>' +
      '<div class="vs-front"><div class="vs-scene"><div class="vs-art"><a class="vs-bldg" href="#village-shop" aria-label="Enter the travel shop">' + building() + '</a>' +
      '<a class="vs-door" href="#village-shop" aria-label="The shopkeeper stands in the doorway holding a balloon. Step inside."><canvas class="vs-cv vs-cvf" width="312" height="396" aria-hidden="true"></canvas></a><span class="vs-hand" aria-hidden="true"></span>' + (root.GBTIE || '') + '</div>' +
      '<a class="vs-go" href="#village-shop">Step inside &rarr;</a></div>' +
      '<div class="vs-right"><div class="vs-say" role="note">' + say + '</div>' + note + '</div></div></section>';
  }

  /* product pages: extra detail the shopkeeper gives. No invented ratings or reviews: counts come from each product's own stat line. */
  var DET = {
    cubes: { use: 'Packing cubes are zip fabric boxes that split a suitcase into sections: tops, bottoms, underwear, swimwear. Packed this way, you can find a shirt without unpacking everything.', who: 'Cruisers and resort guests living out of one suitcase for a week or more, and anyone who changes hotels during a trip.', tips: ['Roll clothes before they go in. They pack tighter and wrinkle less.', 'Use one cube per person on a family trip so each traveller can find their own things.', 'Keep one cube empty on the way out for dirty laundry.'], watch: 'Cheap zips can fail if you overstuff. Fill them about three quarters full.', pair: ['cruisetags', 'airtag'], guide: ['Packing list game', '#list'] },
    neckpillow: { use: 'A memory foam U-shaped pillow that cradles the neck so your head does not drop sideways when you doze on a plane, train or in the car.', who: 'Red-eye and long-haul flyers, and anyone who sleeps in the window seat.', tips: ['Wear it backwards, with the opening at the back, if you like your chin supported.', 'Clip it to your bag strap so it does not take up space in your carry-on.', 'Foam compresses, but it springs back, so squash it into a packing cube for the suitcase.'], watch: 'Memory foam is bulkier than inflatable pillows. If space is tight, an inflatable one packs flatter.', pair: ['hammock', 'cubes'], guide: ['Flight times guide', '#flight-times'] },
    bottles: { use: 'Four small silicone bottles you fill from your own big bottles, so shampoo, lotion and sunscreen fit the carry-on liquid limit.', who: 'Carry-on only travellers and anyone who wants to skip checking a bag.', tips: ['Check the TSA liquid rule before you fly: 3.4 ounces (100 ml) per container, all in one quart-size bag.', 'Fill them only about 80 percent so pressure on the plane does not push the contents out.', 'Label each bottle with tape. Shampoo and conditioner look alike.'], watch: 'Silicone can hold on to strong scents, so pick a bottle for each product and keep it that way.', pair: ['cubes', 'pouch'], guide: ['Prohibited items guide', '#flight-prohibited'] },
    hammock: { use: 'A fabric sling that hangs from the tray table hook and holds your feet up off the floor so your legs rest during long flights.', who: 'Taller travellers, long-haul flyers and anyone whose legs swell on a plane.', tips: ['Adjust the height so your knees are slightly bent, not hanging.', 'Do not use it during takeoff and landing, or when the tray table has to be stowed.', 'Be polite: check that it is not in the way of the person in front of you.'], watch: 'Not every tray table has a sturdy hook, and some airlines frown on it. Use it only where it fits.', pair: ['neckpillow'], guide: ['Flight times guide', '#flight-times'] },
    pouch: { use: 'A clear waterproof pouch with a neck lanyard. It keeps your phone, cards and cash dry at the pool, on a boat or on a beach.', who: 'Cruise guests, snorkelers, waterpark visitors and anyone on a shore excursion.', tips: ['Test it with a tissue inside, in the sink, before you trust your phone to it.', 'Press all the air out, seal it, and fold the closure the way the instructions show.', 'Wipe the seal dry after each use and rinse off salt water.'], watch: 'It is splash and shallow-water protection, not a diving case. Check the rated depth on the listing.', pair: ['badge', 'cruisetags'], guide: ['Cruise quiz', '#cruisequiz'] },
    cruisetags: { use: 'Clear plastic holders that wrap the paper luggage tags the cruise line sends, so the tag does not tear off on its way to your cabin.', who: 'Anyone cruising, especially on lines that deliver bags to the cabin door.', tips: ['Print the tags and attach them before you leave home.', 'Put a second tag with your phone number inside the bag.', 'Take a photo of each bag and tag in case one goes missing.'], watch: 'Fit varies by tag size. Check that the holder matches your cruise line’s tag.', pair: ['airtag', 'cubes'], guide: ['Book Cruise', '#shop-cruise'] },
    badge: { use: 'A clip with a retractable reel for your ship card. It hangs at your hip so you can tap it at the cabin door, the gift shop and the gangway without digging through a bag.', who: 'Cruise guests and resort guests with a room key card.', tips: ['Keep it away from your phone. Magnets can damage some cards.', 'Check the cruise line rules: some want the card shown at the gangway.', 'Use a holder with a stiff clip so it does not fall in the pool.'], watch: 'Do not leave your card on view in port towns. Tuck it away when you leave the ship.', pair: ['pouch', 'cruisetags'], guide: ['Cruise quiz', '#cruisequiz'] },
    airtag: { use: 'A small coin-shaped tracker that works with an iPhone. Slip one in each bag and see on a map where it is if the airline loses it.', who: 'Anyone checking a bag, and families with several suitcases.', tips: ['Put the tracker inside the bag, not on a handle that can be pulled off.', 'Check that Find My is turned on, and that Bluetooth and location are enabled.', 'If a bag is delayed, share the tracker location with the airline baggage desk.'], watch: 'It only works with Apple devices. Android owners should look for a tracker built for Android.', pair: ['cruisetags', 'cubes'], guide: ['Travel times guide', '#flight-times'] },
    adapter: { use: 'One compact plug that has the pin shapes for most countries, with AC outlets and USB ports so you can charge a phone, a camera and a tablet from one socket.', who: 'International travellers, and cruisers who cannot bring a power strip.', tips: ['Check the voltage. Most phone and laptop chargers take 100 to 240 volts, but hair dryers often do not.', 'Pick one with a built-in fuse.', 'Keep it in your day bag so you can charge in airport lounges too.'], watch: 'An adapter changes the plug shape, not the voltage. It will not run a 120-volt appliance on 240 volts.', pair: ['powerbank'], guide: ['ID and passports guide', '#flight-id'] },
    powerbank: { use: 'A slim 10,000 mAh battery that charges most phones about two times over. Keeps maps, tickets and boarding passes alive between the airport and the hotel.', who: 'Anyone relying on a phone for tickets, maps and photos on a travel day.', tips: ['Keep it in your carry-on. Airlines do not allow lithium batteries in checked bags.', 'Charge it the night before and charge your phone with the cable that came with it.', 'Pack a short cable, so you can charge while walking.'], watch: 'Check the airline limit: batteries over 100 watt-hours need approval, but 10,000 mAh is well under it.', pair: ['adapter', 'pouch'], guide: ['Prohibited items guide', '#flight-prohibited'] }
  };

  /* shopping list: pick items, then send them to the retailer's cart. Amazon's add-to-cart link needs each product's ASIN (p.asin) and your Associates tag (VS_CART.tag); items without one fall back to individual buy links. */
  var VS_CART = { tag: '', base: 'https://www.amazon.com/gp/aws/cart/add.html' };
  function cartGet() { try { return JSON.parse(localStorage.getItem('sam-vs-cart') || '[]'); } catch (e) { return []; } }
  function cartSet(a) { try { localStorage.setItem('sam-vs-cart', JSON.stringify(a)); } catch (e) { } }
  function cartUrl(sel) {
    var ps = sel.map(find).filter(Boolean), withAsin = ps.filter(function (p) { return p.asin; });
    if (!withAsin.length || withAsin.length !== ps.length) { return ''; }
    return VS_CART.base + '?' + withAsin.map(function (p, i) { return 'ASIN.' + (i + 1) + '=' + encodeURIComponent(p.asin) + '&Quantity.' + (i + 1) + '=1'; }).join('&') + (VS_CART.tag ? '&tag=' + encodeURIComponent(VS_CART.tag) : '');
  }
  function cartHTML() {
    var sel = cartGet(), all = items();
    return '<section class="vs-cart" data-cart aria-label="Your shopping list"><h2>Your shopping list</h2><p class="vs-fine">Tick what you want, then add it all to your cart in one go. You finish checking out on the retailer’s site.</p><ul class="vs-cl">' +
      all.map(function (p) { return '<li><label><input type="checkbox" data-pick="' + esc(p.id) + '"' + (sel.indexOf(p.id) > -1 ? ' checked' : '') + '> <span>' + esc(p.name) + '</span> <b>' + esc(p.price || '') + '</b></label></li>'; }).join('') +
      '</ul><div class="vs-acts"><button type="button" class="btn alt" data-pickall>Select all ' + all.length + '</button> <button type="button" class="btn alt" data-pickno>Clear</button> <a class="btn" data-cartgo href="#" target="_blank" rel="noopener sponsored">Add to Amazon cart</a></div><p class="vs-fine" data-cartmsg aria-live="polite"></p></section>';
  }
  function cartMount(el) {
    var box = el.querySelector('[data-cart]'); if (!box) { return; }
    var go = box.querySelector('[data-cartgo]'), msg = box.querySelector('[data-cartmsg]');
    function paint() {
      var sel = cartGet(), u = cartUrl(sel), n = sel.length; box.querySelectorAll('[data-pick]').forEach(function (c) { c.checked = sel.indexOf(c.getAttribute('data-pick')) > -1; });
      go.textContent = n ? 'Add ' + n + ' item' + (n > 1 ? 's' : '') + ' to Amazon cart' : 'Add to Amazon cart'; go.style.opacity = n ? '' : '.5';
      go.href = u || '#';
    }
    box.addEventListener('change', function (e) { var c = e.target.closest('[data-pick]'); if (!c) { return; } var s = cartGet(), id = c.getAttribute('data-pick'), i = s.indexOf(id); if (c.checked && i < 0) { s.push(id); } if (!c.checked && i > -1) { s.splice(i, 1); } cartSet(s); paint(); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('[data-pickall]')) { cartSet(items().map(function (p) { return p.id; })); paint(); return; }
      if (e.target.closest('[data-pickno]')) { cartSet([]); paint(); return; }
      var g = e.target.closest('[data-cartgo]'); if (!g) { return; }
      var sel = cartGet(); if (!sel.length) { e.preventDefault(); msg.textContent = 'Tick at least one item first.'; return; }
      if (!cartUrl(sel)) {
        e.preventDefault(); var ps = sel.map(find).filter(Boolean);
        msg.innerHTML = 'Amazon’s one-click cart link is not switched on yet, so add each item from its own listing: ' + ps.map(function (p) { return '<a href="' + esc(p.url) + '" target="_blank" rel="noopener sponsored">' + esc(p.name) + '</a>'; }).join(', ') + '.';
      } else { msg.textContent = 'Opening Amazon with your items in the cart.'; }
    });
    paint();
  }
  function pickBtn(id) { return '<button type="button" class="btn alt" data-addlist="' + esc(id) + '">' + (cartGet().indexOf(id) > -1 ? '✓ On my shopping list' : '+ Add to my shopping list') + '</button>'; }
  function find(id) { return items().filter(function (x) { return x.id === id; })[0]; }
  function itemMeta(id) {
    var p = find(id); if (!p) { return null; }
    var d = (DET[id] || {}).use || p.desc; return [p.name + ' (what to know)', (p.desc + ' ' + d).slice(0, 154)];
  }
  function itemHTML(id) {
    css(); var p = find(id), d = DET[id] || {};
    if (!p) { return '<a class="crumb" href="#village-shop">&larr; Back to the travel shop</a><h1>Item not found</h1><p class="sub">That item is not on our shelves.</p><p><a class="btn" href="#village-shop">Back to the travel shop</a></p>'; }
    var stat = p.stat ? '<li>' + esc(p.stat) + '</li>' : '';
    var more = (d.pair || []).map(find).filter(Boolean).map(function (q) { return '<a class="vs-more" href="#item-' + esc(q.id) + '">' + art(q) + '<span>' + esc(q.name) + '</span></a>'; }).join('');
    return '<a class="crumb" href="#village-shop">&larr; Back to the travel shop</a><article class="vs-item" data-item="' + esc(id) + '">' +
      '<h1>' + esc(p.name) + '</h1><p class="sub">' + esc(p.desc) + '</p>' +
      '<div class="vs-counterscene"><div class="vs-cman"><button type="button" class="vs-man" data-man aria-label="Hear the shopkeeper again">' + keeper() + '</button></div><div class="vs-cwrap"><div class="vs-cbub" data-bub aria-live="polite"></div><div class="vs-cnt"><div class="vs-placed" data-placed>' + art(p) + '</div></div></div></div>' +
      '<div class="vs-info"><section><h2>What it is</h2><p>' + esc(d.use || p.desc) + '</p>' + (d.who ? '<h2>Who it is for</h2><p>' + esc(d.who) + '</p>' : '') + '</section>' +
      (d.tips ? '<section><h2>The shopkeeper’s tips</h2><ul>' + d.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' : '') +
      '<section><h2>Reviews and popularity</h2><ul>' + stat + '</ul><p class="vs-fine">Star ratings and customer comments change daily, so we do not copy them here. Read the current reviews on ' + esc(p.retailer || 'Amazon') + ' before you buy.</p></section>' +
      (d.watch ? '<section><h2>Worth knowing</h2><p>' + esc(d.watch) + '</p></section>' : '') +
      '<section class="vs-buy"><p><b>' + esc(p.price || '') + '</b> at ' + esc(p.retailer || 'Amazon') + '</p>' + pickBtn(id) + ' <a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener sponsored">Buy on ' + esc(p.retailer || 'Amazon') + ' &#8599;</a> <a class="btn alt" href="#village-shop">Back to the travel shop</a>' + (d.guide ? ' <a class="btn alt" href="' + esc(d.guide[1]) + '">' + esc(d.guide[0]) + '</a>' : '') + '</section>' +
      cartHTML() + (more ? '<section><h2>Goes well with</h2><div class="vs-mores">' + more + '</div></section>' : '') + '</div></article>' +
      '<p class="note">As an Amazon Associate we may earn from qualifying purchases. Prices are estimates and change often.</p>';
  }
  function itemMount(el, id) {
    var p = find(id); if (!p) { return; } css();
    var man = el.querySelector('.vs-man'), bub = el.querySelector('[data-bub]'), cv = el.querySelector('.vs-cv'), d = DET[id] || {}, timer = 0;
    var line = 'Ah, the ' + p.name + '. Let me set it right here on the counter. ' + plain2(d.use || p.desc) + (d.watch ? ' One thing to know: ' + plain2(d.watch) : '') + (p.price ? ' It runs ' + plain2(p.price).toLowerCase() + '.' : '');
    bub.innerHTML = '<b>Shopkeeper</b><p>' + esc(line) + '</p>';
    function plain2(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
    var tts = !!(root.speechSynthesis && root.SpeechSynthesisUtterance), on = false; try { on = sessionStorage.getItem('sam-vs-voice') !== '0'; } catch (e) { on = true; } try { on = on || false; } catch (e) { }
    function say() {
      clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) { }
      if (!on || !tts) { man.classList.add('talk'); timer = setTimeout(function () { man.classList.remove('talk'); }, 5000); return; }
      var u = new SpeechSynthesisUtterance(line); u.rate = .95; u.pitch = .75; try { var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang) && /male|daniel|alex|fred|david|george|james/i.test(x.name) && !/female/i.test(x.name); })[0]; if (v) { u.voice = v; } } catch (e) { }
      u.onstart = function () { man.classList.add('talk'); }; u.onend = u.onerror = function () { man.classList.remove('talk'); }; try { speechSynthesis.speak(u); } catch (e) { }
    }
    cartMount(el); el.addEventListener('click', function (e) { var b = e.target.closest('[data-addlist]'); if (!b) { return; } var s = cartGet(), i = s.indexOf(id); if (i < 0) { s.push(id); } else { s.splice(i, 1); } cartSet(s); b.textContent = i < 0 ? '\u2713 On my shopping list' : '+ Add to my shopping list'; var c = el.querySelector('[data-pick="' + id + '"]'); if (c) { c.checked = i < 0; c.dispatchEvent(new Event('change', { bubbles: true })); } });
    man.addEventListener('click', say); el.querySelector('[data-placed]').classList.add('in'); say();
    animate(cv, { scale: .95, talking: function () { return man.classList.contains('talk'); } });
    bubFx(bub, man);
    window.addEventListener('hashchange', function () { clearTimeout(timer); try { speechSynthesis.cancel(); } catch (e) { } }, { once: true });
  }
  function html() {
    css(); var all = items(), rows = [all.slice(0, 4), all.slice(4, 8), all.slice(8)].filter(function (r) { return r.length; });
    var shelves = rows.map(function (r) { return '<div class="vs-shelf" role="list">' + r.map(function (p) { return '<button type="button" role="listitem" class="vs-it" data-id="' + esc(p.id) + '" aria-label="' + esc(p.name) + ', ' + esc(p.price || '') + '. Ask the shopkeeper about it.">' + art(p) + '<span>' + esc(p.name) + '</span><span class="vs-tag">' + esc(p.price || '') + '</span></button>'; }).join('') + '</div>'; }).join('');
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>The Travel Shop</h1><p class="sub">Tap an item on the shelves and the shopkeeper will bring it to the counter and tell you all about it. Tap the shopkeeper to chat, or use the computer on the counter to book travel.</p>' +
      '<div class="vs-room" data-vs><div class="vs-shelves">' + shelves + '</div><div class="vs-keep"><div class="vs-bub" aria-live="polite" data-bub></div><form class="vs-ask" data-ask novalidate><label for="vs-q">Ask the shopkeeper</label><div class="vs-ar"><input id="vs-q" type="text" autocomplete="off" placeholder="Try: theme park tickets, passport, cruise..."><button type="submit" class="btn">Ask</button></div><div class="vs-qs"><button type="button" data-q="theme park tickets">Theme park tickets</button><button type="button" data-q="passport">Passport</button><button type="button" data-q="cruise deals">Cruises</button><button type="button" data-q="what should I pack">Packing</button></div></form><div class="vs-stage"><button type="button" class="vs-man" data-man aria-label="Talk to the shopkeeper">' + keeper() + '</button><button type="button" class="vs-pc" data-pc aria-label="Use the computer to book travel">' + pcSvg() + '</button></div><div class="vs-counter"></div><div class="vs-top"><button type="button" class="btn alt" data-voice>Voice: on</button></div></div></div>' +
      cartHTML() + '<p class="note">As an Amazon Associate we may earn from qualifying purchases. Descriptions and prices are placeholders until the live listings are connected.</p>';
  }
  var TIPS = ['Roll, do not fold: packing cubes pay for themselves on the first trip.', 'Cruise ships are strict about power strips, so a travel adapter with USB ports is the safe pick.', 'A waterproof pouch is the cheapest insurance for a phone near a pool or a boat.', 'Tag everything. Luggage rolls off belts and onto the wrong carousel more often than you would think.', 'Take what you need and leave room in the bag. The souvenirs are coming home with you.'];
  function bubFx(bub, man) {
    if (!bub || !man || !root.MutationObserver) { return; } var busy = false;
    var d = document.createElement('span'); d.className = 'vs-dots'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<i></i><i></i><i></i>';
    new MutationObserver(function () { if (busy) { return; } busy = true; if (!bub.querySelector('.vs-dots')) { bub.appendChild(d); } bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); setTimeout(function () { busy = false; }, 0); }).observe(bub, { childList: true });
    new MutationObserver(function () { bub.classList.toggle('talking', man.classList.contains('talk')); }).observe(man, { attributes: true, attributeFilter: ['class'] });
  }
  function placeBalloon(el) {
    var art = el.querySelector('.vs-art'), hand = art && art.querySelector('.vs-hand'), gb = art && art.querySelector('.gb-tied'); if (!gb) { return; }
    var a = art.getBoundingClientRect(), h = hand.getBoundingClientRect(), z = (art.offsetWidth ? a.width / art.offsetWidth : 1) || 1, hx = (h.left - a.left) / z + 2, hy = (h.top - a.top) / z + 2;
    gb.style.left = (hx + 54 - 29) + 'px'; gb.style.top = (hy - 62 - 75) + 'px';
  }
  /* what the shopkeeper knows about the rest of the site: [pattern, what he says, [button label, link]...] */
  var GUIDE = [
    [/theme ?park|disney|universal|water ?park|amusement|roller ?coaster|zoo|aquarium|attraction|show|ticket/, 'For theme park tickets, go to the computer and open Book Land. Inside the Land and Hotels folder you will find the Entertainment folder, and in there are theme park tickets, water parks, attractions and tours, shows, and zoos. Not sure which park? Take the theme park quiz.', [['Take me to theme park tickets', '#shop-land', 'Entertainment'], ['Theme park quiz', '#parkquiz']]],
    [/tour|excursion|day trip|activit|things to do/, 'Tours live inside the Entertainment folder on the Land computer. If you would rather be matched to the right kind of day out, the tour quiz does that in a minute.', [['Take me to tours', '#shop-land', 'Entertainment'], ['Tour quiz', '#tourquiz']]],
    [/cruise|ship|sail|norwegian|royal caribbean|celebrity/, 'Cruises are on the computer under Book Cruise. Open the Cruises folder for the cruise lines. If you do not know which line suits you, the cruise quiz will pick one.', [['Book Cruise', '#shop-cruise'], ['Cruise quiz', '#cruisequiz']]],
    [/vrbo|rental|villa|cabin|condo|beach house|airbnb|apartment/, 'For a vacation rental, use the computer and open Book VRBO. The folder has villas, cabins, beach houses and apartments. The rental quiz can tell you which suits your group.', [['Book VRBO / Rentals', '#shop-rentals'], ['Rental quiz', '#rentalquiz']]],
    [/new to travel|first time|never (flown|traveled|travelled)|beginner|how do i (start|begin)/, 'Everyone starts somewhere. The Flight Info desk has a floppy disc called New to Travel that walks you through a first trip, step by step.', [['New to Travel guide', '#flight-new'], ['Flight Info desk', '#flights']]],
    [/global entry|precheck|pre-check|trusted traveler|tsa pre/, 'Global Entry and TSA PreCheck are explained on a disc at the Flight Info desk: what they cost, how to apply and whether they are worth it.', [['Global Entry guide', '#flight-global'], ['Flight Info desk', '#flights']]],
    [/prohibit|liquid|carry.?on|allowed|bring on|banned|security|tsa|can i (pack|bring)/, 'The rules for what you can pack, liquids and batteries included, are on the Prohibited Items disc at the Flight Info desk. Always double check with the airline before you fly.', [['Prohibited items guide', '#flight-prohibited'], ['Flight Info desk', '#flights']]],
    [/passport|real id|visa|id (card|needed)|identification|documents/, 'The ID and Passports disc at the Flight Info desk covers REAL ID, passports and what to bring.', [['ID and passports guide', '#flight-id'], ['Flight Info desk', '#flights']]],
    [/how long|travel time|flight time|arrive at the airport|when should i get to the airport|layover|connection/, 'The Travel Times disc at the Flight Info desk covers how long flights take and when to arrive at the airport.', [['Travel times guide', '#flight-times'], ['Flight Info desk', '#flights']]],
    [/flight|fly|flying|airfare|airline|plane|air ticket|seat|gate/, 'Flights are at the Flight Info desk in the travel agency. Tap the old computer to book, and there are discs with guides too. You can also use my computer here and open Book Air.', [['Book Air / Flights', '#shop-air'], ['Flight Info desk', '#flights'], ['Book a flight', '#flight-book']]],
    [/last.?minute|leaving soon|this week|urgent|spontaneous|right now/, 'For trips leaving soon, the Last Minute page has deals that depart within the month. Read the small print first, because they are usually non-refundable.', [['Last minute deals', '#lastminute']]],
    [/deal|cheap|budget|discount|sale|save money|under \$?3/, 'Deals for two are posted by price. Value deals are under three thousand dollars, and the splurge page is for luxury trips.', [['Value deals', '#value'], ['Splurge deals', '#splurge']]],
    [/luxury|splurge|butler|fancy|premium/, 'For something special, have a look at the Splurge page. Butler suites and club-level stays are there.', [['Splurge deals', '#splurge']]],
    [/sandals|all.?inclusive|resort|honeymoon|romantic|couples|swim.?up|jamaica|saint vincent|st vincent|montego/, 'For resorts, open Book Land on the computer. For Sandals-style all-inclusives, the resort quiz will match you with the right one, and Special Access has our themed and group programs.', [['Resort quiz', '#quiz'], ['Book Land / Hotels', '#shop-land'], ['Sandals rates', '#sap']]],
    [/hotel|motel|inn|boutique|stay|where to sleep/, 'Hotels are on the computer under Book Land. The hotel quiz can help you choose a style.', [['Book Land / Hotels', '#shop-land'], ['Hotel quiz', '#hotelquiz']]],
    [/family|kids|children|child|toddler|teen|grandparent/, 'Travelling with children? The family quiz is for ages five to fifteen, alone or together, and it matches your family to a trip.', [['Family quiz', '#familyquiz'], ['Theme park quiz', '#parkquiz']]],
    [/group|themed|reunion|wedding|bachelor|party of|special access|large party/, 'Themed and group travel is handled through Special Access. It is the padlock icon on the Land computer. Clearance takes a moment.', [['Open Special Access', '#sap'], ['Book Land / Hotels', '#shop-land']]],
    [/agent|human|person|talk to|call|phone|email|contact|quote|help me book|book for me/, 'You can ask a real agent. Tell them your trip in three short steps and they will reply with options and a quote. You will find the agents in the travel agency too.', [['Ask an agent', '#agent'], ['Visit the travel agency', '#office']]],
    [/match|recommend|suggest|where should i go|not sure where|ideas|inspiration|surprise me/, 'Not sure where to go? Marisol, the bartender at the lobby bar, can match you to a trip with a few questions. Or tap Match Me on any computer.', [['Match me to a trip', '#desk-match']]],
    [/game|play|arcade|fun|bored|minesweeper|solitaire/, 'There are free travel games in the arcade. Minesweeper and Solitaire are in the Start menu on each computer.', [['Travel games', '#games'], ['Packing list game', '#list']]],
    [/news|headline|story|journal|blog|article|read/, 'The Journal has travel guides and the News page has the day’s headlines.', [['Journal', '#blog'], ['News', '#news']]],
    [/who are you|about|licen|seller of travel|trust|legit|real agency|florida/, 'We are a travel agent team, registered with the State of Florida as a Seller of Travel. The About page explains how booking works and how to check a seller.', [['About us', '#about']]],
    [/pack|luggage|suitcase|bag|cube|adapter|charger|gear|essential|buy|shop|item/, null, []]
  ];
  function mount(k, el) {
    if (k === 'shop') { var cf = el.querySelector('.vs-cvf'); if (cf) { css(); animate(cf, { scale: 1, still: true, legs: true }); placeBalloon(el); window.addEventListener('resize', function () { placeBalloon(el); }); } return; }
    if (k !== 'village-shop') { return; }
    var room = el.querySelector('[data-vs]'); if (!room) { return; }
    var bub = room.querySelector('[data-bub]'), man = room.querySelector('[data-man]'), vb = room.querySelector('[data-voice]'), all = items(), tip = 0, timer = 0, voiceOn = true, cur = null;
    bubFx(bub, man);
    try { voiceOn = sessionStorage.getItem('sam-vs-voice') !== '0'; } catch (e) { }
    var tts = 'speechSynthesis' in root && root.SpeechSynthesisUtterance;
    function paintVoice() { vb.textContent = 'Voice: ' + (voiceOn && tts ? 'on' : 'off'); vb.disabled = !tts; }
    function hush() { clearTimeout(timer); man.classList.remove('talk'); if (tts) { try { speechSynthesis.cancel(); } catch (e) { } } }
    function say(text) {
      hush(); if (!voiceOn || !tts) { man.classList.add('talk'); timer = setTimeout(function () { man.classList.remove('talk'); }, Math.min(6000, 600 + text.length * 40)); return; }
      var u = new SpeechSynthesisUtterance(text); u.rate = .95; u.pitch = .75;
      try { var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang) && /male|daniel|alex|fred|david|george|james/i.test(x.name) && !/female/i.test(x.name); })[0]; if (v) { u.voice = v; } } catch (e) { }
      u.onstart = function () { man.classList.add('talk'); }; u.onend = u.onerror = function () { man.classList.remove('talk'); };
      try { speechSynthesis.speak(u); } catch (e) { }
    }
    function plain(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
    function greet() { cur = null; room.querySelectorAll('.vs-it.on').forEach(function (b) { b.classList.remove('on'); }); var t = 'Welcome in, traveller. Pick anything off the shelves and I will tell you all about it.'; bub.innerHTML = '<h3>Shopkeeper</h3><p>' + esc(t) + '</p>'; say(t); }
    function chat() { var t = TIPS[tip++ % TIPS.length]; cur = null; room.querySelectorAll('.vs-it.on').forEach(function (b) { b.classList.remove('on'); }); bub.innerHTML = '<h3>Shopkeeper</h3><p>' + esc(t) + '</p><div class="vs-acts"><button type="button" class="btn alt" data-tip>Another tip</button><button type="button" class="btn alt" data-askpc>What is the computer for?</button></div>'; say(t); }
    function pcTalk() {
      cur = null; room.querySelectorAll('.vs-it.on').forEach(function (b) { b.classList.remove('on'); });
      var t = 'Ah, that computer. You can book travel options on there: hotels, cruises, vacation rentals and flights. Pick where you want to go.';
      bub.innerHTML = '<h3>Book travel</h3><p>' + esc(t) + '</p><div class="vs-go4"><a class="btn" href="#shop-land">Book Land / Hotels</a><a class="btn" href="#shop-cruise">Book Cruise</a><a class="btn" href="#shop-rentals">Book VRBO / Rentals</a><a class="btn" href="#shop-air">Book Air / Flights</a></div>'; say(t);
    }
    function show(id) {
      var p = all.filter(function (x) { return x.id === id; })[0]; if (!p) { return; } cur = p;
      room.querySelectorAll('.vs-it').forEach(function (b) { b.classList.toggle('on', b.dataset.id === id); });
      var read = p.name + '. ' + plain(p.desc) + ' ' + (p.stat ? plain(p.stat) + ' ' : '') + (p.price ? 'Price: ' + plain(p.price) + ' on ' + (p.retailer || 'Amazon') + '.' : '');
      bub.innerHTML = '<h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p>' + (p.stat ? '<p class="vs-st">' + esc(p.stat) + '</p>' : '') + (p.price ? '<p><b>' + esc(p.price) + '</b> on ' + esc(p.retailer || 'Amazon') + '</p>' : '') +
        '<div class="vs-acts"><a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener sponsored">Buy on ' + esc(p.retailer || 'Amazon') + ' &#8599;</a><button type="button" class="btn alt" data-again>Read it again</button></div>';
      bub._read = read; say(read);
    }
    /* ask the shopkeeper: match the question to a shelf item first, then to the site guide */
    function route(q) {
      q = plain(q).toLowerCase(); if (!q) { return; } cur = null; room.querySelectorAll('.vs-it.on').forEach(function (b) { b.classList.remove('on'); });
      var toks = q.split(/[^a-z0-9$]+/).filter(function (w) { return w.length > 2; });
      var hit = all.filter(function (p) { var hay = (p.name + ' ' + (p.desc || '')).toLowerCase(); return toks.some(function (w) { return /^(the|and|for|you|with|get|what|where|can|how)$/.test(w) ? false : hay.indexOf(w) > -1; }); })[0];
      var g = null; for (var i = 0; i < GUIDE.length; i++) { if (GUIDE[i][0].test(q)) { g = GUIDE[i]; break; } }
      if (g && g[1]) { reply(g[1], g[2]); return; }
      if (hit) { reply('That sounds like the ' + hit.name + '. Let me bring it over.', [['See the ' + hit.name, '#item-' + hit.id]]); return; }
      reply('Hmm, I am not sure that is on my shelves. Try asking about tickets, cruises, flights, passports, packing, deals or rentals. Or ask one of our agents, who know a great deal more than I do.', [['Ask an agent', '#agent'], ['Match me to a trip', '#desk-match'], ['Visit the travel agency', '#office']]);
    }
    function reply(t, links) {
      bub.innerHTML = '<h3>Shopkeeper</h3><p>' + esc(t) + '</p>' + (links && links.length ? '<div class="vs-go4">' + links.map(function (l, i) { return '<a class="btn' + (i ? ' alt' : '') + '" href="' + esc(l[1]) + '"' + (l[2] ? ' data-vsopen="' + esc(l[2]) + '"' : '') + '>' + esc(l[0]) + '</a>'; }).join('') + '</div>' : ''); bub._read = t; say(t);
    }
    cartMount(el);
    var ask = room.querySelector('[data-ask]');
    if (ask) {
      ask.addEventListener('submit', function (e) { e.preventDefault(); var i = ask.querySelector('input'); route(i.value); });
      ask.addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { ask.querySelector('input').value = b.getAttribute('data-q'); route(b.getAttribute('data-q')); } });
    }
    room.addEventListener('click', function (e) {
      var vo = e.target.closest('[data-vsopen]'); if (vo) { try { sessionStorage.setItem('sam-vs-open', vo.getAttribute('data-vsopen')); } catch (x) { } }
      var it = e.target.closest('.vs-it'); if (it) { location.hash = '#item-' + it.dataset.id; return; }
      if (e.target.closest('[data-pc]') || e.target.closest('[data-askpc]')) { pcTalk(); return; }
      if (e.target.closest('[data-man]')) { chat(); return; }
      if (e.target.closest('[data-tip]')) { chat(); return; }
      if (e.target.closest('[data-again]')) { say(bub._read || ''); return; }
      if (e.target.closest('[data-voice]')) { voiceOn = !voiceOn; try { sessionStorage.setItem('sam-vs-voice', voiceOn ? '1' : '0'); } catch (x) { } paintVoice(); if (!voiceOn) { hush(); } }
    });
    var cvI = room.querySelector('.vs-cv'); if (cvI) { animate(cvI, { scale: .95, talking: function () { return man.classList.contains('talk'); } }); }
    paintVoice(); greet_silent();
    function greet_silent() { var t = 'Welcome in, traveller. Pick anything off the shelves and I will tell you all about it.'; bub.innerHTML = '<h3>Shopkeeper</h3><p>' + esc(t) + '</p><div class="vs-acts"><button type="button" class="btn alt" data-askpc>What is the computer for?</button></div>'; }
    window.addEventListener('hashchange', hush, { once: true });
  }
  root.VillageShop = { front: front, html: html, mount: mount, itemHTML: itemHTML, itemMount: itemMount, itemMeta: itemMeta, ids: function () { return items().map(function (p) { return p.id; }); } };
})(window);
