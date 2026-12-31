/* Rabbit Hole TV realism layer: depth, curved glass, cabinet bevel, floor shadow, screen glow and a gentle mouse parallax.
   Visual only. It never changes the TV's content or controls, and is removed by deleting this one script tag. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function css() {
    if (document.getElementById('rh3-css')) { return; }
    var s = document.createElement('style'); s.id = 'rh3-css';
    s.textContent = [
      '.rh-set{perspective:1500px;perspective-origin:50% 35%}',
      /* the whole page is the penthouse: dusk wall, gold deco trim, no white anywhere */
      'body:has(main[data-view="rabbithole"]){background-color:#140d22!important;background-image:linear-gradient(180deg,#0f0a1c 0,#241238 38%,#3d1c40 68%,#1a0f26 100%),repeating-linear-gradient(90deg,rgba(214,170,70,.07) 0 2px,transparent 2px 120px)!important;background-blend-mode:normal}',
      'main[data-view="rabbithole"]{color:#f2e6c9;background:transparent!important;position:relative}',
      'main[data-view="rabbithole"]::before{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:linear-gradient(90deg,#8a6a22,#f0cf72,#8a6a22);box-shadow:0 2px 0 #3a2a08}',
      'main[data-view="rabbithole"] h1,main[data-view="rabbithole"] h2,main[data-view="rabbithole"] h3,main[data-view="rabbithole"] .sub,main[data-view="rabbithole"] > p,main[data-view="rabbithole"] .rh-srcs ~ p{color:#f6ecd0!important;text-shadow:0 2px 6px rgba(0,0,0,.6)}',
      'main[data-view="rabbithole"] h1{color:#f0cf72!important}',
      'main[data-view="rabbithole"] .crumb,main[data-view="rabbithole"] a.crumb{color:#f0cf72!important}',
      'main[data-view="rabbithole"] .rh-srcs li,main[data-view="rabbithole"] .rh-srcs>*{background:rgba(255,235,190,.08)!important;color:#f2e6c9!important;border-left-color:#d6aa46!important}',
      'main[data-view="rabbithole"] .rh-srcs a{color:#ffd978!important}',
      'main[data-view="rabbithole"] .rh-srcs li *:not(a),main[data-view="rabbithole"] .rh-srcs b{color:#f2e6c9}',
      'main[data-view="rabbithole"] .rh-srcs em,main[data-view="rabbithole"] .rh-note{color:#d9c9a2!important}',
      /* manual keeps dark ink on its cream paper */
      '.rh-set .rh-book,.rh-set .rh-book *{color:#2a1d14!important;text-shadow:none!important}',
      /* Get out of bed: a bright, glowing gold button you cannot miss */
      '.rh-set .rh-outbed{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:13px 24px!important;font:800 16px/1 "IBM Plex Mono",monospace!important;letter-spacing:.06em;text-transform:uppercase;color:#1b1f33!important;background:linear-gradient(180deg,#fff0a6,#ffd34a 55%,#e0a82a)!important;border:3px solid #fff6c8!important;border-radius:12px!important;box-shadow:0 0 0 3px #1b1f33,0 0 22px rgba(255,211,74,.85),0 6px 0 #8a6a22,0 12px 18px rgba(0,0,0,.5)!important;}',
      '.rh-set .rh-outbed::before{content:"\\2191";font-size:20px}',
      '.rh-set .rh-outbed:hover,.rh-set .rh-outbed:focus-visible{filter:brightness(1.08)}.rh-set .rh-outbed:focus-visible{outline:3px solid #fff;outline-offset:4px}',
      '@keyframes rh3pulse{0%,100%{box-shadow:0 0 0 3px #1b1f33,0 0 16px rgba(255,211,74,.6),0 6px 0 #8a6a22,0 12px 18px rgba(0,0,0,.5)}50%{box-shadow:0 0 0 3px #1b1f33,0 0 34px rgba(255,211,74,1),0 6px 0 #8a6a22,0 12px 18px rgba(0,0,0,.5)}}@media(prefers-reduced-motion:reduce){.rh-set .rh-outbed{animation:none}}',
      /* the cabinet becomes a solid block: stacked edge shadows read as its side wall, then a soft contact shadow on the shelf */
      '.rh-tv{transform-style:preserve-3d;transform:none;',
      'box-shadow:0 1px 0 #4a2c14,0 2px 0 #432712,0 3px 0 #3c2210,0 4px 0 #351d0e,0 5px 0 #2f190c,0 6px 0 #29150a,0 7px 0 #231208,0 8px 0 #1d0f07,0 9px 0 #170c05,0 10px 0 #120a04,',
      '0 22px 22px -6px rgba(0,0,0,.55),0 40px 50px -14px rgba(0,0,0,.6),0 0 90px rgba(110,255,170,.10),inset 0 2px 0 rgba(255,225,180,.28),inset 0 -3px 6px rgba(0,0,0,.45),inset 3px 0 6px rgba(255,210,150,.10),inset -3px 0 8px rgba(0,0,0,.35)}',
      /* satin sheen sweeping across the walnut */
      '.rh3-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:3;mix-blend-mode:soft-light;background:linear-gradient(115deg,rgba(255,255,255,0) 0 22%,rgba(255,240,210,.55) 34%,rgba(255,255,255,0) 46% 100%),radial-gradient(120% 90% at 50% 0%,rgba(255,235,200,.25),rgba(0,0,0,0) 60%),linear-gradient(0deg,rgba(0,0,0,.30),rgba(0,0,0,0) 40%);background-size:220% 100%,100% 100%,100% 100%;background-position:30% 0,0 0,0 0}',
      /* recessed bezel: the glass sits deep inside the plastic frame */
      '.rh-screenwrap{box-shadow:inset 0 0 0 3px #000,inset 0 8px 14px rgba(0,0,0,.9),inset 0 -4px 8px rgba(255,255,255,.08),inset 0 0 30px #000,0 1px 0 rgba(255,225,180,.3),0 -1px 0 rgba(0,0,0,.6)!important}',
      /* convex glass: hot spot, edge vignette, faint reflection of the room */
      '.rh3-glass{position:absolute;inset:14px;border-radius:46px/38px;pointer-events:none;z-index:6;overflow:hidden;',
      'background:radial-gradient(ellipse 60% 42% at 28% 14%,rgba(255,255,255,.30),rgba(255,255,255,.06) 55%,rgba(255,255,255,0) 72%),linear-gradient(128deg,rgba(255,255,255,.14) 0 18%,rgba(255,255,255,0) 19% 100%),radial-gradient(ellipse 85% 80% at 50% 50%,rgba(0,0,0,0) 62%,rgba(0,0,0,.34) 100%);',
      'box-shadow:inset 0 0 0 1px rgba(255,255,255,.10),inset 0 0 26px rgba(0,0,0,.55)}',
      '.rh3-glass::after{content:"";position:absolute;left:8%;right:50%;bottom:7%;height:22%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0));filter:blur(6px);transform:rotate(-4deg)}',
      /* window and cityscape sit further back than the TV */
      
      
      /* console and manual rest on the shelf with their own contact shadows */
      '.rh-cons svg{filter:drop-shadow(0 10px 6px rgba(0,0,0,.55)) drop-shadow(0 2px 1px rgba(0,0,0,.6))}',
      '.rh-tv .rh-knob{box-shadow:0 5px 5px rgba(0,0,0,.55),inset 0 2px 2px rgba(255,255,255,.25),inset 0 -3px 4px rgba(0,0,0,.5)}',
      '@media(max-width:620px),(prefers-reduced-motion:reduce){.rh-set{perspective:none}.rh-tv,.rh-win,.rh-wall{transform:none!important;transition:none}.rh3-sheen{display:none}}'
    ].join('');
    document.head.appendChild(s);
  }
  function wire(set) {
    if (set.getAttribute('data-rh3')) { return; }
    set.setAttribute('data-rh3', '1');
    var tv = set.querySelector('.rh-tv'), sw = set.querySelector('.rh-screenwrap');
    if (tv && !tv.querySelector('.rh3-sheen')) { var sh = document.createElement('div'); sh.className = 'rh3-sheen'; sh.setAttribute('aria-hidden', 'true'); tv.appendChild(sh); }
    if (sw && !sw.querySelector('.rh3-glass')) { var g = document.createElement('div'); g.className = 'rh3-glass'; g.setAttribute('aria-hidden', 'true'); sw.appendChild(g); }
    return;
    var raf = 0, down = false, px = 0, py = 0;
    function apply() {
      raf = 0; if (down) { return; }
      set.style.setProperty('--ry', (px * 4.5).toFixed(2) + 'deg'); set.style.setProperty('--rx', (-py * 3).toFixed(2) + 'deg');
      set.style.setProperty('--wx', (-px * 14).toFixed(1) + 'px'); set.style.setProperty('--wy', (-py * 8).toFixed(1) + 'px');
      set.style.setProperty('--sx', (30 + px * 40).toFixed(0) + '%');
      if (tv) { tv.style.setProperty('--ry', (px * 4.5).toFixed(2) + 'deg'); tv.style.setProperty('--rx', (-py * 3).toFixed(2) + 'deg'); tv.style.setProperty('--sx', (30 + px * 40).toFixed(0) + '%'); }
      var w = set.querySelector('.rh-win'), wl = set.querySelector('.rh-wall');
      if (w) { w.style.setProperty('--wx', (-px * 14).toFixed(1) + 'px'); w.style.setProperty('--wy', (-py * 8).toFixed(1) + 'px'); }
      if (wl) { wl.style.setProperty('--wx', (-px * 14).toFixed(1) + 'px'); wl.style.setProperty('--wy', (-py * 8).toFixed(1) + 'px'); }
    }
    set.addEventListener('pointermove', function (e) {
      if (e.buttons) { return; }
      var r = set.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width - .5) * 2; py = ((e.clientY - r.top) / r.height - .5) * 2;
      if (!raf) { raf = requestAnimationFrame(apply); }
    });
    /* hold still while a control is being dragged so the dial and antenna aim true */
    set.addEventListener('pointerdown', function () { down = true; if (tv) { tv.style.setProperty('--ry', '0deg'); tv.style.setProperty('--rx', '0deg'); } });
    window.addEventListener('pointerup', function () { down = false; });
    set.addEventListener('pointerleave', function () { px = 0; py = 0; down = false; if (!raf) { raf = requestAnimationFrame(apply); } });
  }
  function scan() { var s = document.querySelector('.rh-set'); if (s) { css(); wire(s); } }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
