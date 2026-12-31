/* THE WHITE RABBIT (the lobby bar): a big, lamp-lit back bar with a bartender who reads the guests' journal entries, a white rabbit painting on the wall, and seven
   bottles you can drag across the counter and pour into the glass at the end of the bar. Colors mix like real liquid (subtractive, by volume).
   Make the bartender's sunset drink (orange: red + yellow), drink it, blink, and you wake at an amber terminal, hear a door chime, and arrive on
   Rabbit Hole TV (#rabbithole). window.RabbitBar = { html(), mount(k, el), stop() }. Original dialogue; no politics. */
(function (root) {
  'use strict';
  var INK = '#1b1f33', timers = [], cleanups = [], waking = false;
  var W = 800, H = 470, LAMPS = [150, 400, 650], GX = 704, GB = 340, GTOP = 278, CAP = 60, RATE = 6, COUNTER_Y = 336;
  function T(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cleanup() { timers.forEach(clearTimeout); timers = []; cleanups.forEach(function (f) { try { f(); } catch (e) { } }); cleanups = []; document.querySelectorAll('.rb-ov').forEach(function (n) { n.remove(); }); }
  function css() {
    if (document.getElementById('rb-style')) { return; } var st = document.createElement('style'); st.id = 'rb-style';
    st.textContent = [
      '.rb h1{margin:0 0 6px}.rb-lead{max-width:66ch;margin:0 0 14px}.rb-scene{border:3px solid ' + INK + ';background:#1b1020;max-width:960px;box-shadow:0 4px 0 ' + INK + ';line-height:0}.rb-scene canvas{width:100%;height:auto;display:block;touch-action:none;cursor:default}',
      '.rb-tools{max-width:960px;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}.rb-tools .btn{min-height:40px}.rb-hint{max-width:960px;margin:8px 0 0;font:600 13px/1.4 "IBM Plex Mono",monospace;opacity:.85}',
      '.rb-dlg{max-width:960px;margin:14px 0 0;border:3px solid ' + INK + ';background:#fffaf0;color:#1b1b1b;padding:14px 16px;box-shadow:0 4px 0 ' + INK + ';min-height:150px}.rb-who{font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:#a52a22;margin:0 0 6px}.rb-say{margin:0 0 12px;font-size:16px;line-height:1.5;min-height:3em}',
      '.rb-card{border:2px solid ' + INK + ';background:#f3ebd3;padding:8px 10px;margin:0 0 12px;font:600 13px/1.4 "IBM Plex Mono",monospace;box-shadow:3px 3px 0 ' + INK + '33}.rb-card b{display:block;color:#a52a22;font-size:11px;letter-spacing:.08em;text-transform:uppercase}.rb-card q{display:block;font-size:15px;font-weight:700;quotes:none;margin-top:2px}',
      '.rb-ch{display:flex;flex-wrap:wrap;gap:8px}.rb-ch .btn{min-height:40px}.rb-drink{display:flex;align-items:center;gap:10px}.rb-sw{width:14px;height:20px;border:2px solid ' + INK + ';display:inline-block;border-radius:0 0 7px 7px}',
      '.rb-scene{position:relative}.rb-low .btn{min-height:34px;padding:5px 11px;font-size:13px;background:rgba(20,10,24,.78);color:#ffe9b8;border:1.5px solid rgba(255,211,74,.7);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}.rb-low .btn:hover{background:rgba(60,30,60,.9)}.rb-low .btn[disabled]{opacity:.45}.rb-low{position:absolute;left:72%;top:41%;width:26%;display:flex;flex-direction:column;gap:4px;z-index:3;line-height:1.2}.rb-low .btn{width:100%;justify-content:center;text-align:center;min-height:28px;padding:3px 8px;font-size:12px}.rb-scene .rb-hint{position:absolute;left:0;right:0;top:77.5%;margin:0;text-align:center;white-space:nowrap;overflow:hidden;font:600 clamp(8px,1.45vw,12px)/1.3 "IBM Plex Mono",monospace;color:#2a1f12;text-shadow:0 1px 0 rgba(255,255,255,.6);z-index:3}.rb-links{font:13px/1.5 "IBM Plex Mono",monospace;margin:8px 0}',
      '.rb-bubble{position:absolute;left:35%;top:11%;width:39%;min-width:260px;z-index:4;background:#fffdf6;color:#14161f;border:3px solid ' + INK + ';border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.55);line-height:1.4;overflow:hidden}.rb-bubble:before{content:"";position:absolute;left:-17px;bottom:34px;border:11px solid transparent;border-right:17px solid ' + INK + ';border-left:0}.rb-bubble:after{content:"";position:absolute;left:-11px;bottom:36px;border:9px solid transparent;border-right:14px solid #fffdf6;border-left:0}.rb-bubble[hidden]{display:none}.rb-bt{display:flex;align-items:center;gap:8px;background:#a52a22;color:#fff;padding:4px 12px;font:800 11px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase}.rb-bt i{width:8px;height:8px;border-radius:50%;background:#fff;animation:rbon 1.2s steps(1) infinite}@keyframes rbon{50%{opacity:.2}}.rb-bb{padding:10px 14px 12px;max-height:60vh;overflow:auto}.rb-bubble .rb-who{display:none}.rb-bubble .rb-say{font:600 15px/1.45 Georgia,"Times New Roman",serif;margin:0 0 10px;min-height:2.6em}.rb-bubble .rb-card a{display:inline-block;margin-top:5px;font:700 12px "IBM Plex Mono",monospace;color:#a52a22}.rb-bubble .rb-ch .btn{min-height:34px;font-size:13px;padding:5px 11px}@media(max-width:760px){.rb-bubble{left:3%;right:3%;width:auto;top:auto;bottom:62px}.rb-bubble:before,.rb-bubble:after{display:none}.rb-low{left:62%;width:36%}.rb-low .btn{font-size:11px;padding:3px 6px;min-height:30px}}',
      '.rb-ov{position:fixed;inset:0;z-index:3000;overflow:hidden;background:rgba(0,0,0,0);backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0);transition:background 2s,backdrop-filter 2s,-webkit-backdrop-filter 2s}.rb-ov.blur{background:rgba(20,0,10,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
      '.rb-term{position:absolute;inset:0;background:#0d0804;color:#ffb347;font:600 clamp(16px,3.2vw,26px)/1.6 "IBM Plex Mono",monospace;padding:12vh 8vw;opacity:0;transition:opacity .6s}.rb-term.on{opacity:1}.rb-term::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 1px,transparent 1px 3px)}.rb-term p{margin:0 0 .4em;text-shadow:0 0 8px #ffb34788}.rb-term .cur{display:inline-block;width:.6em;height:1em;background:#ffb347;vertical-align:-.1em;animation:rbcur 1s steps(1) infinite}@keyframes rbcur{50%{opacity:0}}.rb-term.knock{animation:rbknock .25s 2}@keyframes rbknock{30%{opacity:.55}60%{opacity:1}}',
      '.rb-lid{position:absolute;left:-5%;right:-5%;height:0;background:#000;transition:height 1.1s ease-in-out}.rb-lt{top:0;border-radius:0 0 50% 50%/0 0 14% 14%}.rb-lb{bottom:0;border-radius:50% 50% 0 0/14% 14% 0 0}.rb-ov.shut .rb-lid{height:52%}.rb-ov.quick .rb-lid{transition-duration:.5s}',
      '.rb-skip{position:absolute;right:14px;top:14px;z-index:5;background:#000a;color:#fff;border:1px solid #fff6;padding:6px 10px;font:600 12px "IBM Plex Mono",monospace;cursor:pointer}',
      '@media(prefers-reduced-motion:reduce){.rb-ov,.rb-lid,.rb-term{transition-duration:.01s!important}.rb-term .cur,.rb-term.knock{animation:none}}'
    ].join('\n'); document.head.appendChild(st);
  }
  /* liquids: color mixes by absorbance (subtractive), weighted by volume */
  var LIQ = [
    { k: 'red', n: 'Beet juice', v: 'beet', c: [206, 36, 52] }, { k: 'blue', n: 'Purple cabbage juice', v: 'cabbage', c: [36, 96, 214] }, { k: 'yellow', n: 'Yellow pepper juice', v: 'pepper', c: [248, 212, 28] },
    { k: 'cyan', n: 'Spirulina and sea greens', v: 'kelp', c: [20, 176, 220] }, { k: 'magenta', n: 'Radish juice', v: 'radish', c: [212, 40, 150] }, { k: 'water', n: 'Cucumber water', v: 'cuke', c: [255, 255, 255], clear: 1 }, { k: 'amber', n: 'Roasted sweet potato', v: 'sweet', c: [184, 116, 31] }];
  /* little vegetable icons for the bottle labels (centered on 0,0, about 14px tall) */
  function vegIcon(c, v) {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    var g = '#2f8f3a';
    if (v === 'beet') { c.fillStyle = '#8a1230'; c.beginPath(); c.arc(0, 1, 4.6, 0, 7); c.fill(); c.strokeStyle = '#8a1230'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 5); c.lineTo(0, 7.5); c.stroke(); c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -3.4); c.lineTo(-2.5, -6.5); c.moveTo(0, -3.4); c.lineTo(2.5, -6.5); c.stroke(); }
    else if (v === 'cabbage') { c.fillStyle = '#5b3a9a'; c.beginPath(); c.arc(0, 0, 5.8, 0, 7); c.fill(); c.strokeStyle = '#c9b2ee'; c.lineWidth = .9; c.beginPath(); c.arc(0, 0, 3.6, 3.4, 5.6); c.moveTo(0, -5.5); c.quadraticCurveTo(-3, 0, 0, 5.5); c.stroke(); }
    else if (v === 'pepper') { c.fillStyle = '#e8b800'; c.beginPath(); c.moveTo(-4.5, -3); c.quadraticCurveTo(-6, 4, -2, 6.5); c.quadraticCurveTo(0, 7.5, 2, 6.5); c.quadraticCurveTo(6, 4, 4.5, -3); c.quadraticCurveTo(0, -5, -4.5, -3); c.fill(); c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -4); c.lineTo(1.2, -7); c.stroke(); }
    else if (v === 'kelp') { c.strokeStyle = '#1f7a4a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-5, 3, 5, 0, -1, -7); c.stroke(); c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3, 6); c.bezierCurveTo(-7, 2, -3, -1, -5, -4); c.moveTo(3, 6); c.bezierCurveTo(7, 2, 3, -1, 5, -4); c.stroke(); }
    else if (v === 'radish') { c.fillStyle = '#d63a7a'; c.beginPath(); c.moveTo(-4.4, -2); c.quadraticCurveTo(-4.4, 4, 0, 7.5); c.quadraticCurveTo(4.4, 4, 4.4, -2); c.quadraticCurveTo(0, -4.5, -4.4, -2); c.fill(); c.fillStyle = '#f5d8e6'; c.beginPath(); c.moveTo(-1, 4.6); c.lineTo(0, 7.5); c.lineTo(1, 4.6); c.fill(); c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -3.5); c.lineTo(-2.4, -6.8); c.moveTo(0, -3.5); c.lineTo(2.4, -6.8); c.stroke(); }
    else if (v === 'cuke') { c.save(); c.rotate(-.6); c.fillStyle = '#3f9a3f'; c.beginPath(); c.ellipse(0, 0, 7.5, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#a6dc86'; c.beginPath(); c.ellipse(-.5, -.6, 5.2, 1.4, 0, 0, 7); c.fill(); c.restore(); }
    else { c.save(); c.rotate(-.5); c.fillStyle = '#b3541f'; c.beginPath(); c.ellipse(0, 0, 7.2, 3.8, 0, 0, 7); c.fill(); c.fillStyle = '#e29049'; c.beginPath(); c.ellipse(-1, -1, 4.6, 1.2, 0, 0, 7); c.fill(); c.restore(); }
    c.restore();
  }
  LIQ.forEach(function (l, i) { l.ab = l.c.map(function (v) { return -Math.log(Math.max(6, v) / 255); }); l.i = i; l.hx = 300 + i * 40; });
  function mixRGB(g) { if (g.vol <= 0) { return [255, 255, 255]; } return [0, 1, 2].map(function (i) { return Math.round(255 * Math.exp(-g.ab[i] / g.vol)); }); }
  function tint(g) { if (g.vol <= 0) { return 0; } var m = (g.ab[0] + g.ab[1] + g.ab[2]) / 3 / g.vol; return Math.min(1, m / .9); }
  function hsl(rgb) { var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0; if (d > 1e-4) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === r) { h = ((g - b) / d) % 6; } else if (mx === g) { h = (b - r) / d + 2; } else { h = (r - g) / d + 4; } h *= 60; if (h < 0) { h += 360; } } return { h: h, s: s, l: l }; }
  function colorName(g) {
    if (g.vol <= 0) { return 'nothing'; } var t = tint(g); if (t < .12) { return 'clear'; } var c = hsl(mixRGB(g)), n;
    if (c.l < .16) { return 'near-black'; } if (c.s < .16) { return c.l > .6 ? 'pale grey' : 'murky grey'; }
    var h = c.h; n = (h < 14 || h >= 345) ? 'red' : h < 40 ? 'orange' : h < 68 ? 'yellow' : h < 160 ? 'green' : h < 195 ? 'teal' : h < 255 ? 'blue' : h < 300 ? 'purple' : 'pink';
    if (n === 'orange' && c.l < .32) { n = 'amber-brown'; } return (t < .4 ? 'pale ' : '') + n;
  }
  function isSunset(g) { if (g.vol < 12) { return false; } var c = hsl(mixRGB(g)); return c.h >= 14 && c.h < 48 && c.s > .5 && c.l > .3 && tint(g) > .35; }

  /* ---------- static art ---------- */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function nearLamp(x) { var b = LAMPS[0]; LAMPS.forEach(function (l) { if (Math.abs(l - x) < Math.abs(b - x)) { b = l; } }); return b; }
  function bottlePath(c) { c.beginPath(); c.moveTo(-13, 38); c.lineTo(-13, -2); c.quadraticCurveTo(-13, -16, -4, -20); c.lineTo(-4, -38); c.lineTo(-5, -42); c.lineTo(5, -42); c.lineTo(4, -38); c.lineTo(4, -20); c.quadraticCurveTo(13, -16, 13, -2); c.lineTo(13, 38); c.quadraticCurveTo(13, 42, 9, 42); c.lineTo(-9, 42); c.quadraticCurveTo(-13, 42, -13, 38); c.closePath(); }
  function rgb(a, k) { k = k == null ? 1 : k; return 'rgb(' + Math.round(a[0] * k) + ',' + Math.round(a[1] * k) + ',' + Math.round(a[2] * k) + ')'; }
  function shadowOf(c, x, y, fn, alpha, hs) { var lx = nearLamp(x), sk = -(x - lx) / 240; c.save(); c.transform(1, 0, sk, .24 * (hs || 1), x, y); c.fillStyle = 'rgba(6,2,8,' + (alpha || .4) + ')'; fn(); c.restore(); }
  function mk(w, h) { var cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; var o = cv.getContext('2d'); o.scale(2, 2); cv.o = o; return cv; }
  function decoBottle(o, x, y, h, w, col, label) {
    /* y is the shelf surface; light from lamps above, so the shadow falls onto the mirror behind */
    o.save(); o.fillStyle = 'rgba(0,0,0,.3)'; o.translate(x + 5, y - h / 2 + 3); o.scale(w / 26, h / 84); bottlePath(o); o.fill(); o.restore();
    o.save(); o.translate(x, y - h / 2); o.scale(w / 26, h / 84); bottlePath(o); o.save(); o.clip();
    var g = o.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, rgb(col, .45)); g.addColorStop(.35, rgb(col, 1.1)); g.addColorStop(1, rgb(col, .5)); o.fillStyle = g; o.fillRect(-14, -44, 28, 90);
    o.fillStyle = 'rgba(245,235,205,.85)'; o.fillRect(-13, 6, 26, 20); o.fillStyle = 'rgba(0,0,0,.25)'; o.fillRect(-9, 11, 18, 2); o.fillRect(-9, 16, 12, 2);
    o.fillStyle = 'rgba(255,255,255,.35)'; o.fillRect(-9, -18, 3, 56); o.restore(); o.strokeStyle = 'rgba(0,0,0,.45)'; o.lineWidth = 1; bottlePath(o); o.stroke(); o.fillStyle = '#c9a24a'; o.fillRect(-5, -45, 10, 4); o.restore();
  }
  var GRAIN = (function () { var g = document.createElement('canvas'); g.width = 600; g.height = 355; var o = g.getContext('2d'), im = o.createImageData(600, 355), i, v; seed = 99; for (i = 0; i < im.data.length; i += 4) { v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } o.putImageData(im, 0, 0); return g; })();
  function buildBG() {
    var cv = mk(W, H), o = cv.o, i, j; seed = 7;
    var wg = o.createLinearGradient(0, 0, 0, 330); wg.addColorStop(0, '#0d211e'); wg.addColorStop(.55, '#163329'); wg.addColorStop(1, '#0f231d'); o.fillStyle = wg; o.fillRect(0, 0, W, 330);
    for (i = 0; i < W; i += 40) { o.fillStyle = 'rgba(226,190,96,.10)'; o.fillRect(i, 0, 1.5, 330); o.fillStyle = 'rgba(0,0,0,.2)'; o.fillRect(i + 2, 0, 2, 330); }
    /* white rabbit look: black and ivory checkerboard band under the beam, a faint damask of diamonds on the wall */
    for (i = 0; i < W; i += 10) { o.fillStyle = (i / 10) % 2 ? '#efe9d8' : '#14120f'; o.fillRect(i, 37, 10, 5); o.fillStyle = (i / 10) % 2 ? '#14120f' : '#efe9d8'; o.fillRect(i, 42, 10, 5); }
    o.fillStyle = 'rgba(0,0,0,.35)'; o.fillRect(0, 47, W, 5); o.fillStyle = 'rgba(226,190,96,.5)'; o.fillRect(0, 36, W, 1.5); o.fillRect(0, 47, W, 1.5);
    o.fillStyle = 'rgba(226,190,96,.055)'; for (j = 0; j < 7; j++) { for (i = 0; i < 21; i++) { var dx = i * 40 + (j % 2) * 20, dy = 64 + j * 38; o.beginPath(); o.moveTo(dx, dy - 12); o.lineTo(dx + 8, dy); o.lineTo(dx, dy + 12); o.lineTo(dx - 8, dy); o.closePath(); o.fill(); } }
    /* ceiling beam */
    var bg = o.createLinearGradient(0, 0, 0, 28); bg.addColorStop(0, '#120a14'); bg.addColorStop(1, '#2a1a22'); o.fillStyle = bg; o.fillRect(0, 0, W, 28); o.fillStyle = 'rgba(255,200,120,.18)'; o.fillRect(0, 27, W, 1.5); o.fillStyle = 'rgba(0,0,0,.35)'; o.fillRect(0, 29, W, 8);
    /* mirror panel behind the shelves */
    var mx = 26, my = 62, mw = 540, mh = 232; var mg = o.createLinearGradient(mx, my, mx + mw, my + mh); mg.addColorStop(0, '#5a4a5e'); mg.addColorStop(.5, '#3c2c44'); mg.addColorStop(1, '#2a1e32'); o.fillStyle = mg; o.fillRect(mx, my, mw, mh);
    o.save(); o.beginPath(); o.rect(mx, my, mw, mh); o.clip(); o.fillStyle = 'rgba(255,255,255,.06)'; o.beginPath(); o.moveTo(80, my); o.lineTo(150, my); o.lineTo(60, my + mh); o.lineTo(-10, my + mh); o.fill(); o.beginPath(); o.moveTo(330, my); o.lineTo(360, my); o.lineTo(270, my + mh); o.lineTo(240, my + mh); o.fill(); o.beginPath(); o.moveTo(480, my); o.lineTo(540, my); o.lineTo(450, my + mh); o.lineTo(390, my + mh); o.fill();
    LAMPS.forEach(function (lx) { var g = o.createRadialGradient(lx, my - 10, 4, lx, my + 40, 190); g.addColorStop(0, 'rgba(255,214,140,.28)'); g.addColorStop(1, 'rgba(255,214,140,0)'); o.fillStyle = g; o.fillRect(mx, my, mw, mh); }); o.restore();
    o.strokeStyle = '#f4f1e8'; o.lineWidth = 6; o.strokeRect(mx - 3, my - 3, mw + 6, mh + 6); o.strokeStyle = 'rgba(0,0,0,.25)'; o.lineWidth = 1; o.strokeRect(mx - .5, my - .5, mw + 1, mh + 1); o.strokeStyle = 'rgba(255,220,160,.35)'; o.lineWidth = 1; o.strokeRect(mx - 6, my - 6, mw + 12, mh + 12);
    /* shelves with bottles */
    var cols = [[42, 150, 140], [210, 150, 40], [120, 60, 170], [170, 50, 40], [60, 110, 180], [60, 150, 90], [224, 130, 40], [225, 200, 60], [90, 40, 60], [200, 220, 230]];
    [[122, 0], [190, 1], [258, 2]].forEach(function (s) {
      var y = s[0], x = 40;
      while (x < 536) { var h = 44 + Math.floor(rnd() * 26), w = 17 + Math.floor(rnd() * 8), col = cols[Math.floor(rnd() * cols.length)]; decoBottle(o, x + w / 2, y, h, w, col); x += w + 4 + rnd() * 8; if (rnd() < .12) { x += 18; } }
      var sg = o.createLinearGradient(0, y, 0, y + 8); sg.addColorStop(0, '#ffffff'); sg.addColorStop(1, '#c9c4b6'); o.fillStyle = sg; o.fillRect(mx, y, mw, 7); o.fillStyle = 'rgba(0,0,0,.3)'; o.fillRect(mx, y + 7, mw, 6); var lg = o.createLinearGradient(0, y + 7, 0, y + 22); lg.addColorStop(0, 'rgba(255,200,110,.30)'); lg.addColorStop(1, 'rgba(255,200,110,0)'); o.fillStyle = lg; o.fillRect(mx, y + 7, mw, 15);
    });
    /* neon sign: a white rabbit with a pocket watch face, THE WHITE RABBIT in white neon with a pink glow */
    o.save(); o.lineJoin = 'round'; o.lineCap = 'round';
    o.fillStyle = 'rgba(8,4,10,.78)'; o.fillRect(40, 17, 152, 40); o.strokeStyle = 'rgba(226,190,96,.8)'; o.lineWidth = 1.5; o.strokeRect(41, 18, 150, 38);
    o.shadowColor = '#ff5fa2'; o.shadowBlur = 12; o.strokeStyle = '#ffe3f0'; o.lineWidth = 2.2;
    o.beginPath(); o.ellipse(62, 44, 10, 7, 0, 0, 7); o.stroke(); o.beginPath(); o.ellipse(71, 33, 7, 6, 0, 0, 7); o.stroke();
    o.beginPath(); o.ellipse(68, 22, 2.6, 8, -.15, 0, 7); o.stroke(); o.beginPath(); o.ellipse(74.5, 22.5, 2.4, 7.6, .15, 0, 7); o.stroke();
    o.fillStyle = '#ff9ac6'; o.shadowBlur = 5; o.beginPath(); o.arc(73.5, 32, 1.1, 0, 7); o.fill(); o.beginPath(); o.arc(52.5, 44, 2.6, 0, 7); o.stroke();
    o.shadowBlur = 12; o.fillStyle = '#fff4fa'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.font = '700 8px "IBM Plex Mono",monospace'; o.fillText('THE', 138, 20); o.font = '900 13px Georgia,"Times New Roman",serif'; o.fillText('WHITE', 138, 28.5); o.fillText('RABBIT', 138, 40); o.font = '700 5px "IBM Plex Mono",monospace'; o.fillText('SMOOTHIES & JUICE', 138, 49);
    /* red return arrow: tells guests this sign takes them back to the lobby */
    o.save(); o.shadowColor = '#ff2a2a'; o.shadowBlur = 9; o.strokeStyle = '#ff3a3a'; o.lineWidth = 3; o.lineJoin = 'round'; o.lineCap = 'round'; o.beginPath(); o.moveTo(110, 46); o.lineTo(110, 37); o.quadraticCurveTo(110, 30, 103, 30); o.lineTo(95, 30); o.stroke(); o.fillStyle = '#ff3a3a'; o.beginPath(); o.moveTo(87, 30); o.lineTo(96, 24); o.lineTo(96, 36); o.closePath(); o.fill(); o.shadowBlur = 0; o.strokeStyle = 'rgba(255,200,200,.8)'; o.lineWidth = .9; o.beginPath(); o.moveTo(110, 45); o.lineTo(110, 37); o.quadraticCurveTo(110, 30, 103, 30); o.lineTo(96, 30); o.stroke(); o.restore();
    o.restore();
    /* painting wall light + frame (art drawn live for hover glow) */
    o.fillStyle = 'rgba(0,0,0,.42)'; o.fillRect(596, 54, 190, 136); o.fillStyle = 'rgba(0,0,0,.2)'; o.fillRect(600, 58, 190, 136);
    /* wall wainscot */
    var wd = o.createLinearGradient(0, 292, 0, 336); wd.addColorStop(0, '#2a2018'); wd.addColorStop(1, '#14100c'); o.fillStyle = wd; o.fillRect(0, 296, W, 44); for (i = 0; i < W; i += 14) { o.fillStyle = (i / 14) % 2 ? 'rgba(239,233,216,.16)' : 'rgba(0,0,0,.28)'; o.fillRect(i, 298, 14, 10); o.fillStyle = (i / 14) % 2 ? 'rgba(0,0,0,.28)' : 'rgba(239,233,216,.16)'; o.fillRect(i, 308, 14, 10); } o.fillStyle = 'rgba(255,200,120,.15)'; o.fillRect(0, 296, W, 2);
    /* pendant lamps (shade, cord) */
    LAMPS.forEach(function (lx) {
      o.strokeStyle = '#0a0608'; o.lineWidth = 2; o.beginPath(); o.moveTo(lx, 28); o.lineTo(lx, 50); o.stroke();
      var sg2 = o.createLinearGradient(lx - 30, 0, lx + 30, 0); sg2.addColorStop(0, '#6a4a22'); sg2.addColorStop(.4, '#e0b25a'); sg2.addColorStop(1, '#5a3c1a'); o.fillStyle = sg2; o.beginPath(); o.moveTo(lx - 7, 50); o.quadraticCurveTo(lx - 10, 58, lx - 32, 74); o.lineTo(lx + 32, 74); o.quadraticCurveTo(lx + 10, 58, lx + 7, 50); o.closePath(); o.fill(); o.strokeStyle = 'rgba(0,0,0,.5)'; o.lineWidth = 1; o.stroke();
      o.fillStyle = '#fff3c4'; o.beginPath(); o.ellipse(lx, 74, 22, 4, 0, 0, 7); o.fill();
    });
    return cv;
  }
  function buildFG() {
    var cv = mk(W, H), o = cv.o, i;
    /* counter top: polished surface, perspective strip */
    var tg = o.createLinearGradient(0, 318, 0, 358); tg.addColorStop(0, '#d9d4c6'); tg.addColorStop(.5, '#f4f1e8'); tg.addColorStop(1, '#ffffff'); o.fillStyle = tg; o.beginPath(); o.moveTo(0, 318); o.lineTo(W, 318); o.lineTo(W, 358); o.lineTo(0, 358); o.closePath(); o.fill();
    o.strokeStyle = 'rgba(90,90,110,.14)'; o.lineWidth = 1; for (i = 0; i < 12; i++) { var gy = 321 + i * 3.2; o.beginPath(); o.moveTo(0, gy); for (var gx = 0; gx <= W; gx += 40) { o.lineTo(gx, gy + Math.sin(gx * .03 + i) * .8); } o.stroke(); }
    LAMPS.forEach(function (lx) { var g = o.createRadialGradient(lx, 336, 2, lx, 336, 120); g.addColorStop(0, 'rgba(255,230,170,.55)'); g.addColorStop(.4, 'rgba(255,214,140,.2)'); g.addColorStop(1, 'rgba(255,214,140,0)'); o.save(); o.translate(lx, 336); o.scale(1, .17); o.translate(-lx, -336); o.fillStyle = g; o.beginPath(); o.arc(lx, 336, 120, 0, 7); o.fill(); o.restore(); });
    /* brass edge and front lip */
    var lg = o.createLinearGradient(0, 358, 0, 366); lg.addColorStop(0, '#f0d890'); lg.addColorStop(.5, '#b8873a'); lg.addColorStop(1, '#6a4a1a'); o.fillStyle = lg; o.fillRect(0, 358, W, 8);
    o.fillStyle = 'rgba(0,0,0,.45)'; o.fillRect(0, 366, W, 10);
    /* front face */
    var fg = o.createLinearGradient(0, 366, 0, H); fg.addColorStop(0, '#f2eee4'); fg.addColorStop(1, '#b4afa2'); o.fillStyle = fg; o.fillRect(0, 366, W, H - 366);
    for (i = 0; i < 8; i++) { var px = 14 + i * 100; var pg = o.createLinearGradient(0, 384, 0, 436); pg.addColorStop(0, '#fbf9f3'); pg.addColorStop(1, '#d6d1c3'); o.fillStyle = pg; o.fillRect(px, 384, 84, 50); o.strokeStyle = 'rgba(120,110,90,.35)'; o.lineWidth = 1; o.strokeRect(px + .5, 384.5, 84, 50); o.fillStyle = 'rgba(0,0,0,.18)'; o.fillRect(px, 434, 84, 3); }
    LAMPS.forEach(function (lx) { var g = o.createRadialGradient(lx, 376, 4, lx, 376, 130); g.addColorStop(0, 'rgba(255,214,140,.2)'); g.addColorStop(1, 'rgba(255,214,140,0)'); o.fillStyle = g; o.fillRect(lx - 130, 366, 260, 70); });
    /* brass foot rail */
    o.fillStyle = 'rgba(0,0,0,.5)'; o.fillRect(0, 446, W, 5); var rg = o.createLinearGradient(0, 438, 0, 448); rg.addColorStop(0, '#fff0b0'); rg.addColorStop(.4, '#c99a42'); rg.addColorStop(1, '#6a4a1a'); o.fillStyle = rg; o.fillRect(0, 438, W, 8);
    /* tip jar, napkins, coasters on the counter (with shadows from the nearest lamp) */
    o.save(); o.fillStyle = 'rgba(6,2,8,.35)'; o.beginPath(); o.ellipse(70, 346, 20, 4.5, 0, 0, 7); o.fill(); o.restore();
    var jg = o.createLinearGradient(52, 0, 88, 0); jg.addColorStop(0, 'rgba(200,225,235,.55)'); jg.addColorStop(.4, 'rgba(240,250,255,.3)'); jg.addColorStop(1, 'rgba(160,190,205,.5)'); o.fillStyle = jg; o.fillRect(54, 312, 32, 34); o.strokeStyle = 'rgba(0,0,0,.4)'; o.strokeRect(54.5, 312.5, 32, 34); o.fillStyle = '#4a8a46'; for (i = 0; i < 6; i++) { o.fillRect(58 + (i % 3) * 8, 336 - Math.floor(i / 3) * 6, 9, 3); } o.fillStyle = '#c9a24a'; o.fillRect(52, 309, 36, 4); o.fillStyle = '#f3ebd3'; o.font = '700 6px monospace'; o.textAlign = 'center'; o.fillText('TIPS', 70, 320);
    /* pronounced gold coin on the jar */
    o.save(); o.shadowColor = 'rgba(0,0,0,.5)'; o.shadowBlur = 4; o.shadowOffsetY = 2; var cgd = o.createRadialGradient(66, 328, 1, 70, 332, 13); cgd.addColorStop(0, '#fff3b0'); cgd.addColorStop(.55, '#f2c438'); cgd.addColorStop(1, '#a8741a'); o.fillStyle = cgd; o.beginPath(); o.arc(70, 332, 11.5, 0, 7); o.fill(); o.restore(); o.strokeStyle = '#7a5210'; o.lineWidth = 1.6; o.beginPath(); o.arc(70, 332, 11.5, 0, 7); o.stroke(); o.strokeStyle = 'rgba(255,245,190,.9)'; o.lineWidth = 1; o.beginPath(); o.arc(70, 332, 8.6, 0, 7); o.stroke(); o.fillStyle = '#7a5210'; o.font = '900 13px Georgia,serif'; o.textBaseline = 'middle'; o.fillText('$', 70, 332.5); o.textBaseline = 'alphabetic'; o.fillStyle = 'rgba(255,255,255,.7)'; o.beginPath(); o.ellipse(65.5, 327, 3, 1.4, -.6, 0, 7); o.fill();
    o.fillStyle = 'rgba(6,2,8,.32)'; o.beginPath(); o.ellipse(570, 348, 24, 4, 0, 0, 7); o.fill(); o.fillStyle = '#e8e0cc'; o.fillRect(552, 332, 30, 15); o.fillStyle = '#d9cfb4'; o.fillRect(552, 332, 30, 3); o.fillStyle = '#a52a22'; o.fillRect(562, 336, 10, 7);
    o.fillStyle = 'rgba(0,0,0,.45)'; o.beginPath(); o.ellipse(GX, GB + 1, 30, 7, 0, 0, 7); o.fill(); var cg = o.createLinearGradient(GX - 28, 0, GX + 28, 0); cg.addColorStop(0, '#2a1a2a'); cg.addColorStop(.5, '#4a2f4a'); cg.addColorStop(1, '#1e1020'); o.fillStyle = cg; o.beginPath(); o.ellipse(GX, GB, 28, 6.5, 0, 0, 7); o.fill(); o.strokeStyle = '#c9a24a'; o.lineWidth = 1.2; o.stroke();
    /* beer taps and a brass cash register on the counter, with shadows */
    o.fillStyle = 'rgba(6,2,8,.35)'; o.beginPath(); o.ellipse(300, 348, 0.1, 0.1, 0, 0, 7); o.fill();
    var rg2 = o.createLinearGradient(596, 0, 640, 0); rg2.addColorStop(0, '#6a4a1a'); rg2.addColorStop(.5, '#f0d890'); rg2.addColorStop(1, '#7a5a22'); o.fillStyle = 'rgba(6,2,8,.38)'; o.beginPath(); o.ellipse(626, 347, 30, 5, 0, 0, 7); o.fill(); o.fillStyle = rg2; o.fillRect(600, 316, 52, 28); o.fillStyle = '#1b1020'; o.fillRect(606, 320, 40, 10); o.fillStyle = '#7cf29a'; o.font = '700 8px monospace'; o.textAlign = 'center'; o.fillText('$0.00', 626, 328); o.fillStyle = 'rgba(255,255,255,.3)'; o.fillRect(601, 318, 2, 24); for (i = 0; i < 6; i++) { o.fillStyle = '#d9c488'; o.fillRect(606 + (i % 3) * 13, 334 + Math.floor(i / 3) * 5, 10, 3.5); }
    /* stools in the foreground */
    [140, 470, 640].forEach(function (sx) {
      o.fillStyle = 'rgba(0,0,0,.45)'; o.beginPath(); o.ellipse(sx + 14, 470, 42, 6, 0, 0, 7); o.fill(); o.strokeStyle = '#0e0810'; o.lineWidth = 5; o.lineCap = 'round'; o.beginPath(); o.moveTo(sx - 20, 456); o.lineTo(sx - 28, 472); o.moveTo(sx + 20, 456); o.lineTo(sx + 28, 472); o.stroke();
      var sg = o.createRadialGradient(sx - 10, 446, 4, sx, 454, 40); sg.addColorStop(0, '#7a3a50'); sg.addColorStop(1, '#2a1220'); o.fillStyle = sg; o.beginPath(); o.ellipse(sx, 454, 38, 10, 0, 0, 7); o.fill(); o.strokeStyle = 'rgba(255,200,150,.3)'; o.lineWidth = 1.2; o.stroke();
    });
    return cv;
  }

  function frameDone() { try { return sessionStorage.getItem('rhDone') === '1'; } catch (e) { return false; } }
  function html() {
    if (!frameDone()) { return '<section class="rb"><h1>The White Rabbit Smoothie &amp; Juice Bar</h1><p class="rb-lead">This door is not open yet. The way in is a picture frame in the News section: drag each story folder\u2019s photo onto the golden frame at the top of the page.</p><p><a class="btn" href="#news">Go to News</a></p></section>'; }
    return '<style>.rb-room{position:fixed;inset:0;background:#030206;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;z-index:5;animation:rbIn .8s}@keyframes rbIn{from{opacity:0}to{opacity:1}}.rb-room canvas{width:min(96vw,900px);height:auto;aspect-ratio:800/470;border:1px solid #2a2030;touch-action:manipulation;cursor:pointer}.rb-rh{color:#bfb3c9;font:13px system-ui,sans-serif;margin:0;text-align:center;padding:0 16px}.rb-go{background:rgba(20,10,24,.8);color:#ffe9b8;border:1.5px solid rgba(255,211,74,.7);border-radius:8px;padding:8px 16px;font:600 14px system-ui,sans-serif;cursor:pointer}.rb .rb-low{left:72%!important;top:42%!important;width:26%!important;display:grid!important;grid-template-columns:1fr 1fr;gap:3px!important;z-index:2}.rb .rb-low .btn{min-height:18px!important;padding:2px 4px!important;font-size:clamp(7px,1vw,10px)!important;line-height:1.15;border-width:1px!important;white-space:normal}@media(max-width:560px){.rb .rb-low{left:60%!important;width:39%!important}}</style><section class="rb"><h1>The White Rabbit</h1><p class="rb-lead">Low lamps, a polished counter, a bartender who keeps the guests\u2019 journals and reads the paper aloud, and a white rabbit on the wall. Drag any bottle to the glass at the end of the bar.</p>' +
      '<div class="rb-scene" data-scene><canvas class="rb-cv" aria-label="A lamp-lit hotel bar. A bartender stands behind the counter, a newspaper lies on the bar, a painting of a white rabbit hangs on the wall, seven bottles stand on the counter and an empty glass waits at the end."></canvas>' +
      '<div class="rb-bubble" data-dlg data-bubble hidden aria-live="polite"><div class="rb-bt"><i></i>Lobby news desk</div><div class="rb-bb"><p class="rb-who" data-who>Bartender</p><p class="rb-say" data-say></p><div class="rb-card" data-card hidden></div><div class="rb-ch" data-ch></div></div></div>' +
      '<div class="rb-low"><button type="button" class="btn" data-empty>Empty the glass</button><button type="button" class="btn" data-drink disabled>Drink it</button><button type="button" class="btn" data-offer disabled>Offer it to the bartender</button><button type="button" class="btn alt" data-deals>Tonight\u2019s travel deals</button></div><p class="rb-hint" data-hint>Drag a bottle over the glass at the right end of the bar. It pours a little at a time.</p></div>' +
      '<p class="rb-links"><a href="#lobby">&larr; Back to the lobby</a> &nbsp;|&nbsp; Tap the bartender to talk, the painting, the newspaper or the tip jar. Tap the WHITE RABBIT sign to leave.</p></section>';
  }
  function trim(t, n) { t = String(t || ''); if (t.length <= n) { return t; } var cut = t.slice(0, n), p = cut.lastIndexOf('. '); return (p > 40 ? cut.slice(0, p + 1) : cut.replace(/\s+\S*$/, '') + '…'); }

  function mount(k, el) {
    if (waking) { return; } cleanup(); if (k !== 'bar') { return; } css(); if (!el.querySelector('.rb-cv')) { return; }
    var E = (window.Folders && Folders.entries && Folders.entries()) || [], e1 = E[0] || { tab: 'Resort', date: 'Nov 17', title: 'A quiet day on the coast', paras: ['Dear journal, nothing happened today and it was lovely.', 'I watched the tide for an hour and wrote nothing down.'] }, e2 = E[1] || E[0] || e1;
    var cv = el.querySelector('.rb-cv'), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dlg = el.querySelector('[data-dlg]'), who = el.querySelector('[data-who]'), say = el.querySelector('[data-say]'), card = el.querySelector('[data-card]'), ch = el.querySelector('[data-ch]');
    var nb = function () { return document.createElement('button'); }, bTalk = nb(), bPaint = nb(), bEmpty = el.querySelector('[data-empty]'), bDrink = el.querySelector('[data-drink]'), bOffer = el.querySelector('[data-offer]'), bPaper = nb(), bub = el.querySelector('[data-bubble]'), hideT = 0, bJar = nb(), hint = el.querySelector('[data-hint]'), bDeals = el.querySelector('[data-deals]'); if (bDeals) { bDeals.addEventListener('click', function () { if (!an && !waking) { dealsTalk(); } }); }
    var BG = buildBG(), FG = buildFG(), typing = null, inConv = false, talking = false, calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, raf = 0, last = 0, mouse = { x: 400, y: 200 }, hover = '', paintSeen = false, spoke = false, focusLiq = null;
    var glass = { vol: 0, ab: [0, 0, 0], last: null, ripple: 0 }, drag = null, jarCoin = null, drips = [], gpos = { x: GX, y: 0 }, an = null, fullDone = false, fullT = 0;
    var B = LIQ.map(function (l) { return { l: l, x: l.hx, y: COUNTER_Y - 42 + 6, hx: l.hx, hy: COUNTER_Y - 42 + 6, tilt: 0, lift: 0, ret: 0 }; });
    cleanups.push(function () { clearInterval(typing); cancelAnimationFrame(raf); });
    function showCard(s) { if (!s) { card.hidden = true; return; } card.hidden = false; if (s.news) { card.innerHTML = '<b>' + esc(s.tab) + ' &middot; ' + esc(s.date || '') + ' &middot; news</b><q>' + esc(s.title) + '</q>' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">Read the full story &#8599;</a> ' : '') + '<a href="#news">Open it in News</a>'; } else { card.innerHTML = '<b>' + esc(s.tab) + ' &middot; ' + esc(s.date || '') + ' &middot; journal entry</b><q>' + esc(s.title) + '</q><a href="#blog">Read the whole entry in the Journal &rarr;</a>'; } }
    function showB(v, ms) { clearTimeout(hideT); bub.hidden = !v; if (v && ms) { hideT = setTimeout(function () { bub.hidden = true; }, ms); } }
    function line(speaker, text, choices, cardEntry, noLeave) {
      inConv = true; showB(true); clearInterval(typing); who.textContent = speaker; showCard(cardEntry); ch.innerHTML = ''; say.textContent = ''; talking = true;
      var i = 0, done = function () { clearInterval(typing); talking = false; say.textContent = text; ch.innerHTML = ''; (choices || []).forEach(function (cc) { if (cc.el) { ch.appendChild(cc.el); } else { addBtn(cc.html || esc(cc.t), cc.go, cc.alt, cc.href); } }); if (!noLeave) { addBtn('Leave the conversation', leave, 1); } if (ch.firstChild && ch.firstChild.focus) { ch.firstChild.focus({ preventScroll: true }); } };
      if (calm) { done(); return; } typing = setInterval(function () { i += 2; say.textContent = text.slice(0, i); if (i >= text.length) { done(); } }, 16);
      say.onclick = function () { if (i < text.length) { i = text.length; done(); } };
    }
    function addBtn(h, go, alt, href) { var b; if (href) { b = document.createElement('a'); b.href = href; b.target = '_blank'; b.rel = 'noopener sponsored'; b.className = 'btn'; b.innerHTML = h; ch.appendChild(b); return; } b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (alt ? ' alt' : ''); b.innerHTML = h; b.addEventListener('click', go); ch.appendChild(b); }
    function leave() { clearInterval(typing); talking = false; inConv = false; focusLiq = null; showCard(null); ch.innerHTML = ''; who.textContent = 'Bartender'; say.textContent = 'No rush. Come back whenever you like. I will be here, wiping this same glass.'; showB(true, 3500); }
    var BAR = 'Bartender', YOU = 'You', paperSeen = false;
    /* journal conversation */
    function dealsTalk() {
      var D = window.DEALS || [], L = window.LASTMIN || [], T2 = (window.Desk && Desk._d && Desk._d.t2) || function (d) { return d.total2 || (d.totalPP && d.nights ? d.totalPP * 2 : d.price) || null; };
      var pool = D.filter(function (d) { return !d.sample; }).map(function (d) { return { t: d.title, tot: T2(d), url: d.url, seen: d.seen }; }).concat(L.map(function (d) { return { t: d.title, tot: T2(d), url: d.url, seen: d.seen }; })).filter(function (x) { return x.url && x.tot; });
      pool.sort(function (a, b) { return a.tot - b.tot; }); var pick = [], used = {}; pool.forEach(function (x) { var k = x.t.split(/[,:]/)[0]; if (pick.length < 4 && !used[k]) { used[k] = 1; pick.push(x); } });
      if (!pick.length) { line(BAR, 'The deal board is empty tonight. Ask reception, or send a request through Activate Agent and a person will hunt one down.', [{ t: 'Open Activate Agent', go: function () { location.hash = '#agent'; } }]); return; }
      line(BAR, 'Tonight\u2019s board, cheapest first, totals for two: ' + pick.map(function (x) { return x.t + ', about $' + Math.round(x.tot).toLocaleString('en-US'); }).join('; ') + '. Tap one and it opens on our partner\u2019s co-branded page. Prices move, so confirm there.', pick.map(function (x) { return { html: esc(x.t.length > 44 ? x.t.slice(0, 42) + '\u2026' : x.t) + ' \u00b7 $' + Math.round(x.tot).toLocaleString('en-US') + ' &#8599;', href: x.url }; }).concat([{ t: 'See every deal', alt: 1, go: function () { location.hash = '#book-now'; } }, { t: 'Resort match quiz', alt: 1, go: function () { location.hash = '#hotelquiz'; } }, { t: 'Theme park quiz', alt: 1, go: function () { location.hash = '#parkquiz'; } }, { t: 'Cruise match quiz', alt: 1, go: function () { location.hash = '#cruisequiz'; } }]));
    }
    function intro() { spoke = true; line(BAR, 'Welcome in. Pull up a stool. Guests leave their field journals at the end of the bar, and I read them between orders.', [{ t: 'Sit down', go: j1 }, { t: 'What is in the paper?', alt: 1, go: paper }, { t: 'Any travel deals tonight?', alt: 1, go: dealsTalk }, { t: 'Buy anything lately?', alt: 1, go: buyLately }, { t: 'Leave a tip', alt: 1, go: tipAsk }]); }
    var buyIx = 0;
    function shopItems() { var D = window.TRAVEL_SITE_DATA || {}, out = []; (D.shop || []).forEach(function (sec) { (sec.products || []).forEach(function (pr) { if (pr && pr.name && pr.url) { out.push(pr); } }); }); return out; }
    function buyLately() {
      var L = shopItems(); if (!L.length) { line(BAR, 'Not tonight, but the Shop has been tempting me. Go have a look around.', [{ t: 'Take me to the Shop', go: function () { location.hash = 'shop'; } }, { t: 'Back to the bar', alt: 1, go: intro }]); return; }
      var pr = L[buyIx % L.length]; buyIx++;
      var d = String(pr.desc || '').split(/(?<=[.!?])\s+/)[0] || '';
      line(BAR, 'Funny you ask. I just picked up ' + pr.name + (pr.price ? ', ' + String(pr.price).toLowerCase() : '') + '. ' + d, [{ html: 'See it on ' + esc(pr.retailer || 'the retailer') + ' &#8599;', href: pr.url }, { t: 'What else?', alt: 1, go: buyLately }, { t: 'What else is in the Shop?', alt: 1, go: shopTalk }, { t: 'Back to the bar', alt: 1, go: intro }]);
    }
    var shopIx = 0;
    function shopTalk() {
      var D = window.TRAVEL_SITE_DATA || {}, S = (D.shop || []).filter(function (x) { return x && x.title && (x.products || []).length; });
      if (!S.length) { line(BAR, 'The Shop is mostly travel gear, I hear.', [{ t: 'Back to the bar', alt: 1, go: intro }]); return; }
      var sec = S[shopIx % S.length]; shopIx++;
      var names = sec.products.slice(0, 3).map(function (x) { return x.name; }), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
      line(BAR, 'There is a section in the Shop called \u201c' + sec.title + '\u201d. It has ' + list + '.', [{ t: 'Tell me about an item', go: buyLately }, { t: 'What else is in the Shop?', alt: 1, go: shopTalk }, { t: 'Back to the bar', alt: 1, go: intro }]);
    }
    var SEC = [['Travel', /travel/i, 'Travel desk'], ['Science', /scien|tech/i, 'Science desk'], ['Finance', /financ|market/i, 'Money desk'], ['Celebrity', /celeb|gossip/i, 'Gossip desk']];
    function paper() { paperSeen = true; line(BAR, 'Today\u2019s paper. I can read you a travel, science, finance or celebrity story. Which section?', SEC.map(function (x) { return { t: x[0], go: function () { readSec(x); } }; })); }
    function pool(x) {
      var D = window.NEWS_DATA || {}, out = [];
      (D.stories || []).forEach(function (n) { if (x[1].test(n.topic || '')) { out.push(n); (n.more || []).forEach(function (m) { out.push({ topic: n.topic, date: m.date, title: m.head, summary: m.text, source: m.source, url: m.url }); }); } });
      (window.NEWS_ARCHIVE || []).forEach(function (n) { if (x[1].test(n.topic || '') && !out.some(function (o) { return o.url === n.url; })) { out.push(n); } });
      return out;
    }
    function sf(t) { return window.NewsSafe ? NewsSafe.plain(t, '\u2588\u2588\u2588\u2588') : t; }
    function readSec(x) {
      var P = pool(x), st = null, key = 'sam-paper-' + x[0], n = 0;
      try { n = +sessionStorage.getItem(key) || 0; } catch (e) { }
      if (P.length) { st = P[n % P.length]; try { sessionStorage.setItem(key, String(n + 1)); } catch (e) { } }
      if (!st) { line(BAR, 'Hm, nothing in the ' + x[0].toLowerCase() + ' pages today. The paper boy must have lost it. Try another section?', [{ t: 'Another section', go: paper }]); return; }
      line(BAR, 'From the ' + x[2] + (n >= 1 ? ' (a back issue)' : '') + ': "' + sf(st.title) + '." ' + sf(trim(st.summary, 230)), (/^https?:\/\//.test(st.url || '') ? [{ html: 'Read the real article' + (st.source ? ' (' + esc(st.source) + ')' : '') + ' &#8599;', href: st.url }] : []).concat([{ t: 'Another ' + x[0].toLowerCase() + ' story', go: function () { readSec(x); } }, { t: 'Another section', alt: 1, go: paper }, { t: 'Back to the journals', alt: 1, go: j1 }]), { news: 1, tab: st.topic || x[0], date: st.date, title: st.title, url: st.url });
    }
    function j1() { line(BAR, 'This one came in last week. ' + trim(e1.paras[0] || '', 190), [{ t: 'What happened next?', go: j2 }, { t: 'I just like listening', alt: 1, go: j2 }], e1); }
    function j2() { line(BAR, trim(e1.paras[1] || e1.paras[0] || '', 210), [{ t: 'Is it all true?', go: j3 }, { t: 'Who writes these?', alt: 1, go: j3b }], e1); }
    function j3() { line(BAR, 'True to the person holding the pen. A journal is not a report, it is what someone noticed and kept. That is why I trust them.', [{ t: 'Read me another', go: j4 }]); }
    function j3b() { line(BAR, 'Travelers, mostly. Some sign their names, some draw a little sun instead. All of them wrote it down before it faded.', [{ t: 'Read me another', go: j4 }]); }
    function j4() { line(BAR, 'Here is a different one. ' + trim(e2.paras[0] || '', 200), [{ t: 'Nice', go: j5 }], e2); }
    function j5() { line(BAR, 'Funny thing. The best entries in that stack all mention a white rabbit somewhere. Have you looked at the painting on the wall?', [{ t: 'Look at the painting', go: rabbit }]); }
    /* painting conversation, then colored drinks */
    var TAG = 'Sunrise or Sunsets. Orange you glad there\u2019s both?';
    function rabbit() { paintSeen = true; line(BAR, 'Ah, you found him. Waistcoat, pocket watch, always running late.', [{ t: 'What do you know about the white rabbit.', go: rabbitNews }]); }
    function rabbitNews() {
      var L = storyList(), a = L.length ? L[storyIx % L.length] : null; if (a) { storyIx++; }
      var t = a ? 'Strange things keep turning up in the news, like this one on channel ' + a.ch + '. ' + oneSent(a) : 'Strange things keep turning up in the news, and the TV in the back is warming up.';
      line(BAR, t, [{ t: 'Tell me more', go: rabbitMix }]);
    }
    function rabbitMix() { line(BAR, 'That TV was found on the top floor of the hotel. There are more stories on it that I have not seen. You can probably see them if you stay up till sunrise. Or sunset. I cannot tell the time anymore. Orange you glad there\u2019s both?', [{ t: 'Which one is it?', go: rabbitOrange }]); }
    function rabbitOrange() { line(BAR, 'Do sunrises have more yellow? Do sunsets have more red?', [{ t: 'Let me find out', go: function () { focusLiq = 'red'; leave(); } }]); }
    function r2() { line(BAR, 'Because he has somewhere to be. In every story he is the one who gets you moving. Stay curious about where he is headed and you tend to end up somewhere interesting.', [{ t: 'And the bar?', go: drinks0 }]); }
    function r2b() { line(BAR, 'Unsigned, which is how the best ones come. The watch is painted a little crooked. I think that was on purpose.', [{ t: 'And the bar?', go: drinks0 }]); }
    function drinks0() { line(BAR, 'Funny you ask. The rabbit is why every bottle here is a different color. This is a smoothie and juice bar, and each bottle has a vegetable on its label. So what color are you in the mood for tonight?', [{ html: '<span class="rb-drink"><span class="rb-sw" style="background:#2460d6"></span>Something blue (cabbage)</span>', go: function () { colorTalk('blue'); } }, { html: '<span class="rb-drink"><span class="rb-sw" style="background:#ce2434"></span>Something red (beet)</span>', go: function () { colorTalk('red'); } }, { t: 'Surprise me', alt: 1, go: function () { colorTalk('mix'); } }]); }
    function colorTalk(w) {
      if (w === 'blue') { focusLiq = 'blue'; line(BAR, 'Blue it is: purple cabbage juice, cool and calm. Grab the blue bottle and pour some in the glass at the end of the bar. Add some yellow pepper juice if you want to see what happens.', [{ t: 'Show me the other colors', go: function () { colorTalk('mix'); } }]); }
      else if (w === 'red') { focusLiq = 'red'; line(BAR, 'Red. Bold choice: beet juice. Pour some in the glass. Pour a little yellow pepper juice in with it and you may like the result better.', [{ t: 'Show me the other colors', go: function () { colorTalk('mix'); } }]); }
      else { focusLiq = null; line(BAR, 'Seven bottles, seven colors, seven vegetables: beet, purple cabbage, yellow pepper, sea greens, radish, cucumber water and roasted sweet potato. Mix them in the glass at the end of the bar. Blue and yellow make green, red and yellow make orange. Whatever you pour, I will tell you what you made. My own favorite is a sunset smoothie: orange.', [{ t: 'A sunset, got it', go: function () { focusLiq = 'red'; leave(); } }], null, 0); }
    }
    /* drinking */
    function sipLine() {
      var nm = colorName(glass), ok = isSunset(glass);
      if (glass.vol < 12) { return; }
      if (ok) { drink(); return; }
      var rc = { red: 'Bold. Beet red, and honest about it.', blue: 'Cool and calm, like a lagoon at noon.', green: 'Green! Blue and yellow made friends.', yellow: 'Sunny. Almost too cheerful.', purple: 'Purple. Red and blue, very regal.', pink: 'Radish pink. Pretty.', teal: 'Teal, the color of a shallow bay.', orange: 'Orange, but a touch off the sunset I meant.', clear: 'Basically sparkling water. Honest, at least.', 'amber-brown': 'Rich amber, like roasted sweet potato.', 'near-black': 'Near black. Brave of you.' }, key = nm.replace('pale ', ''), rem = rc[key] || ('A ' + nm + ' drink. Interesting.');
      glass.vol = 0; glass.ab = [0, 0, 0]; updateBtns(); line(BAR, 'You made a ' + nm + ' smoothie. ' + rem + ' Good, but I had a sunset in mind: orange, from red and yellow. Care to try again?', [{ t: 'Try again', go: function () { focusLiq = 'yellow'; leave(); } }], null, 0);
      hint.textContent = 'Glass emptied. Pour a fresh mix.';
    }
    var storyIx = 0;
    function oneSent(a) { var parts = ((a.lines || []).join(' ') || a.title || '').split(/(?<=[.!?])\s+/), pick = parts.filter(function (x) { return x.length >= 40; })[0] || parts[0] || ''; return pick; }
    function storyList() { var C = window.CONSPIRACY; return (C && C.articles && C.articles.length) ? C.articles : []; }
    function drinkOpts() { line(BAR, 'Drink.', [{ t: 'Drink it', go: drinkIf }, { t: 'Offer it to the bartender', go: offer, alt: 1 }, { t: 'Return', go: leave, alt: 1 }], null, 1); }
    function storyAsk() { line(BAR, 'Nice pour. ' + TAG + ' Would you like to hear a story while that settles?', [{ t: 'Yes, tell me', go: storyTell }, { t: 'Offer it to the bartender', go: offer, alt: 1 }, { t: 'No, thanks', go: function () { line(BAR, 'Suit yourself. Drink when you are ready.', [{ t: 'Drink it', go: drinkIf }, { t: 'Offer it to the bartender', go: offer, alt: 1 }], null, 0); }, alt: 1 }], null, 1); }
    function storyTell() {
      var L = storyList(); if (!L.length) { drinkOpts(); return; }
      var a = L[storyIx % L.length]; storyIx++;
      var t = 'The old TV in the back picked this up on channel ' + a.ch + ', ' + a.show + '. ' + oneSent(a);
      line(BAR, t, [{ t: 'Tell me more', go: drinkOpts }, { t: 'Another story', go: drinkOpts, alt: 1 }], null, 1);
    }
    function drinkIf() { if (isSunset(glass)) { drink(); } else { sipLine(); } }
    function drink() { clearInterval(typing); talking = false; ch.innerHTML = ''; who.textContent = YOU; say.textContent = 'You take a sip of the sunset smoothie. The room tilts. The lamps smear into long gold lines...'; glass.vol = 0; glass.ab = [0, 0, 0]; wake(); }

    /* spooky room: a dark room, a CRT that flickers on, walk up to it */
    function spookyRoom(ov, enter) {
      var DEF = 'Look around: tap the piano, fridge, stove, nightstand, lamp or the view. The door on the right leads to the lobby. Tap the bed when you are ready.';
      var box = document.createElement('div'); box.className = 'rb-room';
      box.innerHTML = '<style>.rb-room canvas{transition:transform 2.2s ease-in-out,filter 1.2s}.rb-pn{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(94vw,780px);max-height:86vh;overflow:auto;background:rgba(10,12,18,.96);border:2px solid #d8b25a;border-radius:12px;padding:14px;color:#f4efe1;z-index:7;font:14px/1.45 system-ui,sans-serif}.rb-pn[hidden]{display:none}.rb-pn h3{margin:0 0 8px;font:700 18px Georgia,serif;color:#ffd34a}.rb-pn .rb-x{float:right;background:#f4ecd6;color:#1b1f33;border:2px solid #d8b25a;border-radius:8px;font-weight:700;padding:6px 12px;cursor:pointer}.rb-pn button.rb-b{background:#f4ecd6;color:#1b1f33;border:2px solid #d8b25a;border-radius:8px;font-weight:700;padding:8px 12px;margin:3px;cursor:pointer}.rb-pn button.rb-b:disabled{opacity:.45}.rb-pn button.rb-b:hover:not(:disabled){background:#ffd34a}.rb-chip{display:inline-block;margin:3px;padding:4px 10px;border-radius:99px;border:2px solid #d8b25a;background:#1b2230;color:#f4efe1;cursor:pointer}.rb-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid #fff6}.rb-msg{margin:8px 0 0;color:#ffd34a;min-height:1.4em}.rb-piano{position:relative;height:190px;user-select:none;touch-action:none;margin-top:8px}.rb-w{position:absolute;top:0;bottom:0;background:linear-gradient(#fff,#e9e4d8);border:1px solid #222;border-radius:0 0 5px 5px;cursor:pointer}.rb-w.on{background:#ffd34a}.rb-k{position:absolute;top:0;height:62%;background:linear-gradient(#333,#000);border-radius:0 0 4px 4px;z-index:2;cursor:pointer}.rb-k.on{background:#c98a00}.rb-jl{margin:8px 0 0;padding:0;list-style:none;counter-reset:t}.rb-jl li{counter-increment:t;padding:5px 8px;border-bottom:1px dashed #d8b25a55}.rb-jl li::before{content:counter(t) ". ";color:#d8b25a}.rb-jl li.x{text-decoration:line-through;color:#8a8a8a}.rb-seq{position:absolute;left:0;right:0;bottom:12%;text-align:center;z-index:6;pointer-events:none;font:700 clamp(22px,4.5vw,40px) Georgia,serif;color:#fff4d8;text-shadow:0 2px 12px #000,0 0 24px #000;opacity:0;transition:opacity .8s}.rb-seq.on{opacity:1}.rb-white{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity 1.6s;z-index:8}.rb-pn.rb-fp{padding:0;overflow:hidden;background:#000;width:min(96vw,880px);max-height:92vh}.rb-fp .rb-x{position:absolute;right:10px;top:10px;z-index:9}.rb-fpw{position:relative;aspect-ratio:16/9;width:100%;overflow:hidden;perspective:900px}.fp-bar{position:absolute;left:0;right:0;bottom:0;z-index:8;padding:10px 12px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.88) 40%);display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;color:#f4efe1}.fr-in{position:absolute;inset:0;background:linear-gradient(#e4f0f7,#bcd2e0 60%,#a2bccd);box-shadow:inset 0 0 130px rgba(40,90,130,.5)}.fr-sh{position:absolute;left:2%;right:2%;height:9px;background:linear-gradient(#fff,#a9c3d3);border-radius:3px;box-shadow:0 10px 16px rgba(0,0,0,.28)}.fr-it{position:absolute;width:20%;background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;transition:transform .2s;padding:0}.fr-it b{font:700 clamp(9px,1.5vw,14px) system-ui,sans-serif;color:#1b3a52;text-shadow:0 1px 0 rgba(255,255,255,.7)}.fr-it svg{width:60%;filter:drop-shadow(0 3px 3px rgba(0,0,0,.3))}.fr-it:hover:not(:disabled),.fr-it.got{transform:translateY(-6px) scale(1.06)}.fr-it:disabled{opacity:.4;cursor:default}.fr-it svg{width:58px!important;height:58px!important}.fr-it b{font-size:11px!important}.rb-tipf{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.rb-tipf label{font-weight:700;display:flex;gap:6px;align-items:center}.rb-tipf input{width:84px;font:700 16px system-ui,sans-serif;padding:6px 8px;border:2px solid #1b1f33;border-radius:8px}.tp-q{display:flex;gap:6px}.tp-m{flex-basis:100%;color:#a32;font-weight:700;font-size:13px}.rb-pi{perspective:none!important}.rb-pi .pkb{transform:none!important;top:37%!important;height:40%!important;border-top-width:6px!important;box-shadow:0 14px 30px rgba(0,0,0,.6)}.rb-pi .pkb .w,.rb-pi .pkb .b{transition:none!important;animation:none!important}.pkb .tgt{background:#fff3b0!important;box-shadow:0 0 0 3px #ffd34a,0 0 18px 6px rgba(255,211,74,.8);animation:tgtp .7s ease-in-out infinite alternate!important;z-index:3}.pkb .b.tgt{background:#b88a14!important}@keyframes tgtp{from{filter:brightness(1)}to{filter:brightness(1.25)}}.rb-pi .fp-bar .rb-b{font-size:12px!important;padding:5px 10px!important}.rb-pi .pi-tip{font-size:11px}.pi-ls{position:absolute;left:50%;top:4%;transform:translateX(-50%);width:min(78%,560px);z-index:5;background:rgba(251,243,217,.97);color:#2a1d14;border:3px solid #8a3b3b;border-radius:10px;padding:8px 12px;font:13px/1.4 system-ui,sans-serif;box-shadow:3px 4px 0 rgba(0,0,0,.45)}.pi-ls[hidden]{display:none}.pi-ls b{font:700 16px Georgia,serif}.pi-ls p{margin:4px 0}.ls-pg{height:6px;background:#d9ccaa;border-radius:3px;overflow:hidden}.ls-pg i{display:block;height:100%;background:#8a3b3b;transition:width .2s}.ls-n{display:block;margin:4px 0;font-weight:700;color:#8a3b3b}.ls-b{display:flex;gap:6px;flex-wrap:wrap}.el-cab{width:min(64vw,520px)!important;transition:transform 1.2s cubic-bezier(.5,0,.2,1),opacity .6s}.rb-elev.walk .el-cab{transform:scale(3.2);opacity:0;pointer-events:none}.el-int{position:absolute;inset:0;z-index:2;opacity:0;pointer-events:none;transition:opacity .5s;overflow:hidden}.rb-elev.inside .el-int{opacity:1}.in-lob{position:absolute;inset:0;background:linear-gradient(#3a1f2a,#b86a3a 52%,#f0e2c0 52%,#d8c898);opacity:0;transition:opacity .6s}.in-lob::after{content:"";position:absolute;left:30%;right:30%;top:8%;bottom:40%;background:radial-gradient(circle at 50% 20%,rgba(255,230,160,.9),rgba(255,230,160,0) 55%)}.el-int.lob .in-lob{opacity:1}.in-wall{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 20%,#ffe9b0,#b88a3a 55%,#4a3210);transition:opacity .6s}.el-int.lob .in-wall{opacity:0}.in-mir{position:absolute;left:24%;right:24%;top:10%;height:48%;background:linear-gradient(135deg,rgba(255,255,255,.6),rgba(255,255,255,.12) 40%,rgba(255,255,255,.35));border:6px solid #8a6a28;box-shadow:0 0 0 3px #d8b25a}.in-pan{position:absolute;right:5%;top:38%;width:min(11%,74px);background:#26201a;border:4px solid #d8b25a;border-radius:8px;padding:6px;display:grid;gap:5px}.in-pan i{display:block;text-align:center;font:700 11px ui-monospace,monospace;color:#e8d8a8;border:2px solid #8a6a28;border-radius:50%;aspect-ratio:1;display:flex;align-items:center;justify-content:center}.in-pan i.lit{background:#ffb347;color:#2a1a08;box-shadow:0 0 10px #ffb347}.in-rail{position:absolute;left:0;right:0;bottom:22%;height:12px;background:linear-gradient(#e8d8a8,#8a6a28);box-shadow:0 6px 10px rgba(0,0,0,.4)}.in-dr{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#9aa1a8,#eef1f3 45%,#aeb4ba);box-shadow:inset 0 0 0 4px #7e858c;transition:transform 1.1s cubic-bezier(.5,0,.2,1)}.in-dl{left:0;transform:translateX(-100%)}.in-dr2{right:0;transform:translateX(100%)}.el-int.shut .in-dl,.el-int.shut .in-dr2{transform:none}.rb-elev.ride .el-int{animation:elr .12s linear infinite}.rb-elev.inside .el-fl{top:4%}.rb-elev{overflow:hidden}.el-world{position:absolute;inset:0}.el-hall{position:absolute;inset:0;width:100%;height:100%;transform-origin:50% 45%}.el-cab{position:absolute!important;left:50%!important;top:30%!important;height:80%!important;width:auto!important;aspect-ratio:3/4.2;transform:translateX(-50%);transform-origin:50% 50%}.rb-elev:not(.w1):not(.ready):not(.in) .el-cab{transform:translateX(-50%) translateY(-27%) scale(.2)}.rb-elev.w1 .el-cab{animation:elapp 6.6s cubic-bezier(.35,.1,.4,1) forwards}@keyframes elapp{from{transform:translateX(-50%) translateY(-27%) scale(.2)}to{transform:translateX(-50%) translateY(0) scale(1)}}.rb-elev.w1 .el-hall{animation:elhl 6.6s cubic-bezier(.35,.1,.4,1) forwards}@keyframes elhl{from{transform:scale(1)}to{transform:scale(1.7)}}.rb-elev.w1 .el-world{animation:elbob .62s ease-in-out infinite alternate}@keyframes elbob{from{transform:translateY(0)}to{transform:translateY(5px)}}.rb-elev.walk .el-cab{transform:translateX(-50%) scale(3.2)}.el-call{opacity:0;pointer-events:none;right:16%!important;top:54%!important;transition:opacity .5s}.rb-elev.ready .el-call{opacity:1;pointer-events:auto}.el-fl{top:20%!important}.rb-elev.inside .el-fl{top:4%!important}.rb-pn.rb-bcfull{position:absolute;left:0;top:0;width:100%;height:100%;max-height:none;transform:none;border:0;border-radius:0;z-index:12;background:#05030a}.rb-bcfull .rb-x{left:12px;right:auto;top:max(12px,env(safe-area-inset-top,0px))}.rb-bcfull .rb-fpw{aspect-ratio:auto;height:100%}.rb-bcfull .bc-stage{width:auto;min-width:100%;aspect-ratio:2400/450;height:100%}.bc-stage{position:absolute;left:0;top:0;height:100%;width:300%;transition:transform .9s cubic-bezier(.4,.1,.3,1)}.bc-pan{width:100%;height:100%;display:block}.rb-room .bc-stage canvas.bc-pan{width:100%;height:100%;aspect-ratio:auto;border:0;cursor:pointer}.bc-rail{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.bc-ar{position:absolute;top:42%;z-index:6;width:44px;height:64px;border:2px solid #d8b25a;border-radius:10px;background:rgba(10,12,18,.7);color:#ffd34a;font-size:20px;cursor:pointer}.bc-ar:disabled{opacity:.25;cursor:default}.bc-l{left:8px}.bc-r{right:8px}.bc-hit{cursor:pointer}.bc-hit:hover{filter:brightness(1.3)}.bc-car{animation:bccar 22s linear infinite}.bc-c2{animation-duration:30s;animation-direction:reverse}@keyframes bccar{from{transform:translateX(-120px)}to{transform:translateX(2480px)}}.bc-walk{animation:bcwk 14s ease-in-out infinite alternate}@keyframes bcwk{from{transform:translateX(-26px)}to{transform:translateX(26px)}}.bc-hov{animation:bchv 3s ease-in-out infinite alternate}.bc-h2{animation-duration:4s}@keyframes bchv{from{transform:translateY(-4px) rotate(-2deg)}to{transform:translateY(5px) rotate(2deg)}}.bc-beam{animation:bcbm 2.4s ease-in-out infinite alternate}.bc-b2{animation-duration:3.1s}@keyframes bcbm{from{opacity:.55}to{opacity:1}}.bc-up{animation:bcup 8s ease-in infinite}.bc-u2{animation-duration:10s;animation-delay:-3s}@keyframes bcup{0%{transform:translateY(0);opacity:1}15%{transform:translateY(0);opacity:1}85%{transform:translateY(-240px);opacity:1}100%{transform:translateY(-250px);opacity:0}}.bc-fly{animation:bcfl 34s linear infinite}@keyframes bcfl{0%{transform:translate(-160px,120px)}35%{transform:translate(900px,40px)}70%{transform:translate(1700px,100px)}100%{transform:translate(2560px,30px)}}.bc-flap{transform-box:fill-box;transform-origin:50% 50%;animation:bcfp .9s ease-in-out infinite alternate}@keyframes bcfp{from{transform:scaleY(1)}to{transform:scaleY(.62)}}@media(prefers-reduced-motion:reduce){.bc-car,.bc-walk,.bc-hov,.bc-beam,.bc-up,.bc-fly,.bc-flap{animation:none}.bc-fly{transform:translate(1000px,60px)}}.st-rec{position:absolute;left:10px;top:10px;z-index:4;width:min(46%,300px);max-height:62%;overflow:auto;background:rgba(251,243,217,.96);color:#2a1d14;border:2px solid #8a3b3b;border-radius:6px;padding:8px 10px;font:12px/1.4 system-ui,sans-serif;box-shadow:3px 3px 0 rgba(0,0,0,.4)}.st-rec b{display:block;font:700 14px Georgia,serif}.st-rec i{display:block;color:#8a3b3b;font-size:11px;margin-bottom:4px}.st-rec ol{margin:0;padding-left:18px}.st-rec li{margin:0 0 3px}.fr-bkv{position:absolute;inset:5% 8%;z-index:5;background:#fbf3d9;color:#2a1d14;border:3px solid #8a3b3b;border-left-width:14px;border-radius:6px 12px 12px 6px;box-shadow:4px 6px 0 rgba(0,0,0,.4);display:flex;flex-direction:column;padding:10px 14px;font:13px/1.45 system-ui,sans-serif}.fr-bkv[hidden]{display:none}.bk-pg{flex:1;overflow:auto}.bk-pg h4{margin:0 0 2px;font:700 19px Georgia,serif}.bk-pg i{color:#8a3b3b}.bk-pg p{margin:6px 0}.bk-pg ol{padding-left:20px;margin:6px 0}.bk-idx{columns:2}.bk-idx a{color:#7a2a2a}.bk-nv{display:flex;gap:8px;align-items:center;justify-content:space-between;padding-top:8px}.bk-nv span{font-weight:700}.bk-nv .rb-b:disabled{opacity:.4}.fr-bkb b{color:#8a3b3b}.fr-mist{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 100%,rgba(255,255,255,.55),rgba(255,255,255,0) 60%);animation:frm 4s ease-in-out infinite alternate}@keyframes frm{to{opacity:.35}}.fr-door{position:absolute;inset:0;z-index:6;transform-origin:left center;transition:transform 1.4s cubic-bezier(.5,0,.2,1);background:linear-gradient(90deg,#aeb4ba,#eef1f3 35%,#c4c9ce 70%,#9aa1a8);box-shadow:inset 0 0 0 8px #8e959c;display:flex;align-items:center;justify-content:flex-end;cursor:pointer;backface-visibility:hidden}.fr-door.open{transform:rotateY(-112deg);pointer-events:none}.fr-hd{width:14px;height:42%;margin-right:5%;border-radius:8px;background:linear-gradient(90deg,#6a7076,#d8dde1,#6a7076)}.fr-lb{position:absolute;left:0;right:0;top:46%;text-align:center;font:700 16px system-ui,sans-serif;color:#566068}.st-fl ellipse{animation:stf .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%;fill:#ff8a2a}.st-fl ellipse:nth-child(odd){fill:#4aa8ff}@keyframes stf{from{transform:scaleY(.7);opacity:.7}to{transform:scaleY(1.15);opacity:1}}.st-sp{transform-origin:400px 256px}.st-sp.stir{animation:sts .5s linear infinite}@keyframes sts{to{transform:rotate(360deg)}}.st-sm{opacity:0;transition:opacity 1s}.st-sm.on{opacity:1;animation:stsm 2.4s ease-in-out infinite alternate}@keyframes stsm{to{transform:translateY(-14px)}}.pi-wall{position:absolute;inset:0;background:linear-gradient(#1a1018,#2a1a20 55%,#0a0608)}.pi-stand{position:absolute;left:50%;top:6%;width:44%;height:26%;transform:translateX(-50%);background:linear-gradient(#f6efdc,#d8cfb4);border:3px solid #2a1a10;border-radius:6px;padding:8px;color:#2a1a10;font:italic 700 clamp(10px,1.8vw,16px) Georgia,serif}.pi-stand i{display:block;height:2px;background:#2a1a10;margin:7px 0;opacity:.6}.pkb{position:absolute;left:3%;right:3%;top:36%;height:50%;transform:rotateX(34deg);transform-origin:50% 100%;background:#0a0a0a;border-top:12px solid #1a0f0a;box-shadow:0 20px 40px rgba(0,0,0,.6)}.pkb .w{position:absolute;top:0;bottom:0;background:linear-gradient(#fff,#ece7da 85%,#cfc8b6);border:1px solid #1b1b1b;border-radius:0 0 6px 6px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;font:700 clamp(8px,1.4vw,13px) ui-monospace,monospace;color:#555;cursor:pointer;transition:background .08s}.pkb .b{position:absolute;top:0;height:62%;background:linear-gradient(#3a3a3a,#000);border-radius:0 0 4px 4px;z-index:2;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;font:700 clamp(7px,1.2vw,11px) ui-monospace,monospace;color:#ffd34a;cursor:pointer}.pkb .w.on{background:#ffe9a8}.pkb .b.on{background:#8a6a14}.pi-tip{font-size:clamp(11px,1.5vw,14px)}.rb-cozy{position:absolute;inset:0;z-index:8;opacity:0;transition:opacity 1.2s;background:radial-gradient(ellipse at 50% 55%,rgba(255,200,120,.5),rgba(150,70,20,.8) 78%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#fff3dc;text-align:center;padding:0 8vw;font:italic clamp(16px,2.6vw,26px) Georgia,serif;text-shadow:0 2px 12px rgba(80,30,0,.7);cursor:pointer}.rb-cozy.on{opacity:1}.rb-cozy p{margin:0}.rb-cozy .cz-s{font-size:.8em;color:#ffe1a8}.rb-cozy small{opacity:.7;font:12px system-ui,sans-serif;margin-top:8px}.rb-cozy::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 14% 78%,rgba(255,226,160,.45) 0 28px,transparent 30px),radial-gradient(circle at 84% 66%,rgba(255,200,130,.4) 0 40px,transparent 42px),radial-gradient(circle at 70% 20%,rgba(255,236,180,.35) 0 22px,transparent 24px),radial-gradient(circle at 24% 28%,rgba(255,210,140,.3) 0 34px,transparent 36px);animation:czf 6s ease-in-out infinite alternate}@keyframes czf{to{transform:translateY(-14px);opacity:.7}}.cz-st{animation:czs 2.6s ease-in-out infinite alternate}@keyframes czs{to{transform:translateY(-8px);opacity:.5}}.rb-elev{position:absolute;inset:0;z-index:8;opacity:0;transition:opacity .8s;background:#07080c;display:flex;align-items:center;justify-content:center;perspective:900px}.rb-elev.on{opacity:1}.el-wall{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#2a1520 0 70px,#331a27 70px 140px),#2a1520;box-shadow:inset 0 0 160px #000}.el-fl{position:absolute;top:8%;left:50%;transform:translateX(-50%);z-index:3;background:#0a0a0a;color:#ff5a3a;border:3px solid #d8b25a;border-radius:6px;padding:4px 18px;font:700 clamp(20px,4vw,34px) ui-monospace,monospace;text-shadow:0 0 10px #ff5a3a}.el-cab{position:relative;width:min(46vw,380px);aspect-ratio:3/4.2;background:linear-gradient(#3a2a14,#1a1208);border:8px solid #d8b25a;border-radius:6px 6px 0 0;overflow:hidden;box-shadow:0 0 40px rgba(0,0,0,.8)}.el-in{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,#fff1c8,#b88a3a 55%,#4a3210);display:flex;align-items:flex-end;justify-content:center;transition:background 1s}.el-in i{position:absolute;left:12%;right:12%;top:12%;height:50%;background:linear-gradient(135deg,rgba(255,255,255,.55),rgba(255,255,255,.1) 40%,rgba(255,255,255,.35));border:3px solid #6a4a18}.el-in b{position:relative;margin-bottom:8%;font:italic 13px Georgia,serif;color:#3a2410}.el-cab.lobby .el-in{background:linear-gradient(#3a1f2a,#b86a3a 55%,#f0e2c0 55%,#d8c898);}.el-cab.lobby .el-in i{background:radial-gradient(circle at 50% 18%,rgba(255,230,160,.95),rgba(255,230,160,0) 40%),linear-gradient(90deg,transparent 14%,#e8d8a8 14% 22%,transparent 22% 78%,#e8d8a8 78% 86%,transparent 86%)}.el-cab.lobby .el-in b{color:#fff4d8}.el-d{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#9aa1a8,#eef1f3 45%,#aeb4ba);transition:transform 1.1s cubic-bezier(.5,0,.2,1);box-shadow:inset 0 0 0 3px #7e858c}.el-l{left:0;border-right:2px solid #555}.el-r{right:0;border-left:2px solid #555}.el-cab.open .el-l{transform:translateX(-100%)}.el-cab.open .el-r{transform:translateX(100%)}.el-call{position:absolute;right:12%;top:50%;width:26px;height:44px;border-radius:6px;border:3px solid #d8b25a;background:#2a2a2a;cursor:pointer;z-index:3}.el-call::after{content:"";position:absolute;left:5px;top:12px;width:10px;height:10px;border-radius:50%;background:#ffb347;box-shadow:0 0 8px #ffb347;animation:elp 1.2s ease-in-out infinite alternate}@keyframes elp{to{opacity:.35}}.el-call.lit::after{background:#7cf29a;box-shadow:0 0 12px #7cf29a;animation:none}.el-m{position:absolute;left:0;right:0;bottom:12%;margin:0;text-align:center;z-index:3;font:italic clamp(14px,2.4vw,22px) Georgia,serif;color:#fff4d8;text-shadow:0 2px 10px #000;padding:0 6vw}.el-go{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);z-index:4}.rb-elev.ride .el-cab{animation:elr .12s linear infinite}@keyframes elr{50%{transform:translateX(1px)}}.rb-elev.in .el-call{display:none}</style><canvas width="800" height="470"></canvas><p class="rb-rh">' + DEF + '</p><button type="button" class="rb-go">Lay on the bed</button><button type="button" class="rb-sr" style="position:absolute;left:-9999px">Lobby</button><div class="rb-seq" aria-live="polite"></div><div class="rb-pn" hidden role="dialog"></div><div class="rb-white"></div>'; ov.appendChild(box);
      var cv = box.querySelector('canvas'), c = cv.getContext('2d'), hint = box.querySelector('.rb-rh'), btn = box.querySelector('.rb-go'), pn = box.querySelector('.rb-pn'), seqEl = box.querySelector('.rb-seq'), whiteEl = box.querySelector('.rb-white');
      var TX = 400, TY = 228, me = { x: 130, y: 420, tx: 130, ty: 420 }, t0 = performance.now(), on = 0, raf, dead = 0, want = null, hintT = 0, GOLD = '#d8b25a', GOLD2 = '#8a6a22', busy = 0, lamp = 1, cook = 0, tray = [], AC = null, panelOpen = 0, SEQ = 0, pnOff = null, looking = 0;
      var BED = [296, 336, 504, 410];
      var SPOTS = [
        { id: 'lamp', b: [516, 296, 550, 342], sx: 534, sy: 384, f: function () { lamp = !lamp; flash(lamp ? 'The lamp glows warm.' : 'The lamp clicks off.'); } },
        { id: 'journal', b: [508, 342, 556, 394], sx: 534, sy: 410, f: openJournal },
        { id: 'piano', b: [572, 262, 792, 362], sx: 640, sy: 392, f: openPiano },
        { id: 'fridge', b: [14, 212, 88, 348], sx: 112, sy: 384, f: openFridge },
        { id: 'stove', b: [128, 276, 252, 350], sx: 190, sy: 388, f: openStove },
        { id: 'balcony', b: [556, 56, 664, 262], sx: 620, sy: 396, f: openBalcony },
        { id: 'view', b: [90, 30, 710, 260], sx: 330, sy: 372, f: openBalcony },
        { id: 'bed', b: BED, sx: 400, sy: 430, f: bedSeq },
        { id: 'lobby', b: [722, 30, 800, 316], now: 1, f: elevator }
      ];
      try { var pf = sessionStorage.getItem('sam-pent-focus'); if (pf) { sessionStorage.removeItem('sam-pent-focus'); setTimeout(function () { var sp = SPOTS.filter(function (q) { return q.id === pf; })[0]; if (sp && !dead) { look(sp); } }, 1600); } } catch (e) { }
      var FR = [['Beet', 0], ['Purple cabbage', 1], ['Yellow pepper', 2], ['Sea greens', 3], ['Radish', 4], ['Cucumber', 5], ['Sweet potato', 6], ['Leftover pasta', 100], ['Tomato', 101], ['Milk and cream', 102], ['Butter', 103], ['Rice', 104], ['Soy sauce', 105], ['Broth', 106], ['Spices', 107], ['Garlic', 108], ['Onion', 109]];
      var EXF = [[235, 200, 120, 'Leftover pasta'], [220, 50, 40, 'Tomato'], [250, 246, 235, 'Milk and cream'], [250, 220, 100, 'Butter'], [245, 240, 225, 'Rice'], [60, 30, 20, 'Soy sauce'], [200, 140, 60, 'Broth'], [190, 90, 30, 'Spices'], [240, 232, 210, 'Garlic'], [226, 190, 120, 'Onion']];
      function LQ(i) { if (i < 100) { return LIQ[i]; } var e = EXF[i - 100], c = [e[0], e[1], e[2]]; return { c: c, n: e[3], ab: c.map(function (v) { return -Math.log(Math.max(6, v) / 255); }) }; }
      var THEORIES = ['UFOs are real', 'The JFK files hide a second shooter', 'Bigfoot is out there', 'The Loch Ness monster is real', 'The Bermuda Triangle swallows ships', 'Area 51 hides alien technology', 'The moon landing was staged', 'Haunted hotels hold real ghosts', 'Roswell was not a weather balloon', 'Aliens helped build the pyramids'];
      function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); }
      function flash(t) { hint.textContent = t; clearTimeout(hintT); hintT = setTimeout(function () { hint.textContent = DEF; }, 6500); }
      function esc2(t) { return String(t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
      function openPn(html, after, fp) { if (pnOff) { pnOff(); pnOff = null; } pn.className = 'rb-pn' + (fp ? ' rb-fp' : ''); pn.innerHTML = '<button type="button" class="rb-x">Close</button>' + html; pn.hidden = false; panelOpen = 1; pn.querySelector('.rb-x').addEventListener('click', closePn); if (after) { after(); } }
      function closePn() { if (pnOff) { pnOff(); pnOff = null; } pn.hidden = true; pn.innerHTML = ''; panelOpen = 0; if (!SEQ) { cv.style.transition = 'transform .8s ease-out, filter 1.2s'; cv.style.transform = 'scale(1)'; } }
      function look(s) { if (SEQ || panelOpen || looking) { return; } looking = 1; var b = s.b, cx = (b[0] + b[2]) / 2 / 800 * 100, cy = (b[1] + b[3]) / 2 / 470 * 100; if (!calm) { cv.style.transition = 'transform .7s ease-in, filter 1.2s'; cv.style.transformOrigin = cx + '% ' + cy + '%'; cv.style.transform = 'scale(2.2)'; } setTimeout(function () { looking = 0; s.f(); }, calm ? 30 : 650); }
      box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closePn(); } });
      /* journal */
      function openJournal() { openPn('<h3>The journal</h3><p>Ten theories, written in a careful hand. The first one is crossed off.</p><ol class="rb-jl">' + THEORIES.map(function (t, i) { return '<li' + (i ? '' : ' class="x"') + '>' + esc2(t) + '</li>'; }).join('') + '</ol>'); }
      /* piano: three octaves, C3 to B5 */
      function tone(f) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') { AC.resume(); } var t = AC.currentTime, o1 = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(); o1.type = 'triangle'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f * 2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8); o1.connect(g); o2.connect(g); g.connect(AC.destination); o1.start(t); o2.start(t); o1.stop(t + 1.9); o2.stop(t + 1.9); } catch (e) { } }
      function openPiano() {
        var W = [0, 2, 4, 5, 7, 9, 11], n = 21, wpct = 100 / n, i, o, d, html, LAB = {};
        var LOW = [['Z', 48], ['S', 49], ['X', 50], ['D', 51], ['C', 52], ['V', 53], ['G', 54], ['B', 55], ['H', 56], ['N', 57], ['J', 58], ['M', 59]], UP = [['Q', 60], ['2', 61], ['W', 62], ['3', 63], ['E', 64], ['R', 65], ['5', 66], ['T', 67], ['6', 68], ['Y', 69], ['7', 70], ['U', 71], ['I', 72], ['9', 73], ['O', 74], ['0', 75], ['P', 76]], CODE = {};
        LOW.forEach(function (k) { CODE[/\d/.test(k[0]) ? 'Digit' + k[0] : 'Key' + k[0]] = k[1]; LAB[k[1]] = k[0]; });
        UP.forEach(function (k) { CODE[/\d/.test(k[0]) ? 'Digit' + k[0] : 'Key' + k[0]] = k[1]; LAB[k[1]] = k[0]; LAB[k[1] + 12] = '⇧' + k[0]; });
        html = '<div class="rb-fpw rb-pi"><div class="pi-wall"></div><div class="pi-stand"><b>Nocturne in Orange</b><i></i><i></i><i></i><i></i><i></i></div><div class="pkb" data-pi>';
        for (i = 0; i < n; i++) { o = Math.floor(i / 7); d = i % 7; var mw = 48 + o * 12 + W[d]; html += '<div class="w" data-m="' + mw + '" style="left:' + (i * wpct) + '%;width:' + wpct + '%"><span>' + (LAB[mw] || '') + '</span></div>'; }
        for (i = 0; i < n - 1; i++) { d = i % 7; if (d === 2 || d === 6) { continue; } o = Math.floor(i / 7); var mb = 48 + o * 12 + W[d] + 1; html += '<div class="b" data-m="' + mb + '" style="left:' + ((i + 1) * wpct - wpct * .3) + '%;width:' + wpct * .6 + '%"><span>' + (LAB[mb] || '') + '</span></div>'; }
        html += '</div><div class="pi-ls" data-ls hidden></div><div class="fp-bar"><button type="button" class="rb-b" data-learn>Learn to play: Moonlight Sonata</button><span class="pi-tip">Type to play. Left fingers: Q W E R T Y. Right fingers: U I O P. Those are the white keys, and the number row above (2 3 5 6 7 9 0) lines up with the black keys. Z to M (with S D G H J) plays the octave below. Hold Shift to go up an octave.</span></div></div>';
        openPn(html, function () {
          var pi = pn.querySelector('[data-pi]'), down = 0, last = null;
          function flashKey(m) { var el = pi.querySelector('[data-m="' + m + '"]'); if (el) { el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 200); } }
          function hit(el) { if (!el || !el.getAttribute('data-m') || el === last) { return; } last = el; var m = +el.getAttribute('data-m'); tone(440 * Math.pow(2, (m - 69) / 12)); flashKey(m); lsHit(m); }

          /* guided lesson: the opening of the Moonlight Sonata, simplified */
          var lsEl = pn.querySelector('[data-ls]'), LS = { on: 0, st: 0, i: 0, timer: 0, hits: 0, lit: 0, ok: 0 };
          var CELL = [56, 61, 64], BAR = [].concat(CELL, CELL, CELL, CELL), NAMES = { 49: 'C#3 (S)', 56: 'G#3 (H)', 61: 'C#4 (2)', 64: 'E4 (E)' };
          var STEPS = [
            { t: '1. Meet the three notes', d: 'The Moonlight Sonata rocks on three notes: G sharp, C sharp, E. Play the lit keys in order: H, then 2, then E.', n: CELL },
            { t: '2. Rock the cell', d: 'Play the three-note cell four times in a row, smooth and quiet, like a lullaby. That is one bar.', n: BAR },
            { t: '3. Add the bass', d: 'The left hand opens the bar with a low C sharp (S). Play S, then rock the cell four times.', n: [49].concat(BAR) },
            { t: '4. Two bars', d: 'The song repeats the same bar. Play bass, four cells, bass, four cells.', n: [49].concat(BAR, [49], BAR) },
            { t: '5. Play along', d: 'Now keep time. Each key lights on the beat. Press it as it lights, and do not wait for it.', n: [49].concat(BAR, [49], BAR), timed: 1 }
          ];
          function lsClear() { clearInterval(LS.timer); pi.querySelectorAll('.tgt').forEach(function (e) { e.classList.remove('tgt'); }); }
          function lsTarget() { pi.querySelectorAll('.tgt').forEach(function (e) { e.classList.remove('tgt'); }); var S = STEPS[LS.st], m = S.n[LS.i], el = pi.querySelector('[data-m="' + m + '"]'); if (el) { el.classList.add('tgt'); } LS.lit = performance.now(); }
          function lsDraw(msg) {
            var S = STEPS[LS.st], tot = S.n.length;
            lsEl.innerHTML = '<b>' + S.t + '</b><p>' + S.d + '</p><div class="ls-pg"><i style="width:' + Math.round(LS.i / tot * 100) + '%"></i></div><span class="ls-n">' + (msg || ('Note ' + Math.min(LS.i + 1, tot) + ' of ' + tot)) + '</span><span class="ls-b"><button type="button" class="rb-b" data-hear>Hear it</button><button type="button" class="rb-b" data-rs>Restart step</button><button type="button" class="rb-b" data-ex>Exit lesson</button></span>';
            lsEl.querySelector('[data-hear]').onclick = hear; lsEl.querySelector('[data-rs]').onclick = function () { lsStart(LS.st); }; lsEl.querySelector('[data-ex]').onclick = lsExit;
          }
          function hear() { var S = STEPS[LS.st], k = 0; lsClear(); LS.on = 2; (function nx() { if (LS.on !== 2 || k >= S.n.length) { if (LS.on === 2) { lsStart(LS.st); } return; } var m = S.n[k++]; tone(440 * Math.pow(2, (m - 69) / 12)); flashKey(m); setTimeout(nx, 330); })(); }
          function lsStart(n) {
            lsClear(); LS.on = 1; LS.st = n; LS.i = 0; LS.hits = 0; lsEl.hidden = false; pn.querySelector('.pi-stand').style.visibility = 'hidden'; lsDraw(); lsTarget();
            if (STEPS[n].timed) { var S = STEPS[n]; LS.i = -1; LS.timer = setInterval(function () { if (LS.i >= 0 && !LS.got) { /* missed */ } LS.i++; LS.got = 0; if (LS.i >= S.n.length) { clearInterval(LS.timer); lsDone(); return; } lsTarget(); lsDraw('Beat ' + (LS.i + 1) + ' of ' + S.n.length + ' &middot; in time: ' + LS.hits); }, 560); }
          }
          function lsDone() {
            lsClear(); var S = STEPS[LS.st], last = LS.st >= STEPS.length - 1;
            var msg = S.timed ? 'You were in time on ' + LS.hits + ' of ' + S.n.length + ' beats. ' + (LS.hits > S.n.length * .7 ? 'That is the sound of moonlight. Bravo.' : 'Try again and let the lit key lead you.') : 'Nicely done.';
            lsEl.innerHTML = '<b>' + (S.timed ? 'Lesson complete' : 'Step complete') + '</b><p>' + msg + '</p><span class="ls-b">' + (last ? '' : '<button type="button" class="rb-b" data-nx>Next step</button>') + '<button type="button" class="rb-b" data-rs>' + (last ? 'Play along again' : 'Repeat') + '</button><button type="button" class="rb-b" data-ex>Exit lesson</button></span>';
            var nx = lsEl.querySelector('[data-nx]'); if (nx) { nx.onclick = function () { lsStart(LS.st + 1); }; } lsEl.querySelector('[data-rs]').onclick = function () { lsStart(LS.st); }; lsEl.querySelector('[data-ex]').onclick = lsExit; LS.on = 3;
          }
          function lsExit() { lsClear(); LS.on = 0; lsEl.hidden = true; pn.querySelector('.pi-stand').style.visibility = ''; }
          function lsHit(m) {
            if (LS.on !== 1) { return; } var S = STEPS[LS.st];
            if (S.timed) { if (LS.i >= 0 && !LS.got && m === S.n[LS.i] && performance.now() - LS.lit < 560) { LS.got = 1; LS.hits++; } return; }
            if (m === S.n[LS.i]) { LS.i++; if (LS.i >= S.n.length) { lsDone(); } else { lsDraw(); lsTarget(); } } else { lsEl.querySelector('.ls-n').textContent = 'Not that one. Press the glowing key.'; }
          }
          pn.querySelector('[data-learn]').onclick = function () { lsStart(0); };
          pi.addEventListener('pointerdown', function (e) { down = 1; last = null; hit(e.target.closest('[data-m]')); e.preventDefault(); });
          pi.addEventListener('pointermove', function (e) { if (down) { hit(document.elementFromPoint(e.clientX, e.clientY)); } });
          function up() { down = 0; last = null; } window.addEventListener('pointerup', up);
          function kd(e) { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) { return; } var b = CODE[e.code]; if (b == null) { return; } var m = b + (e.shiftKey ? 12 : 0); if (m > 83) { return; } e.preventDefault(); tone(440 * Math.pow(2, (m - 69) / 12)); flashKey(m); lsHit(m); }
          window.addEventListener('keydown', kd); pnOff = function () { lsClear(); LS.on = 0; window.removeEventListener('keydown', kd); window.removeEventListener('pointerup', up); };
        }, 1);
      }
      /* fridge and stove, seen in first person */
      function chips() { return tray.length ? tray.map(function (i, k) { return '<span class="rb-chip" data-rm="' + k + '"><span class="rb-dot" style="background:' + rgbs(LQ(i).c) + '"></span>' + esc2(nameOf(i)) + ' &times;</span>'; }).join('') : '<em>Your hands are empty.</em>'; }
      function nameOf(i) { for (var k = 0; k < FR.length; k++) { if (FR[k][1] === i) { return FR[k][0]; } } return LQ(i).n; }
      function rgbs(a) { return 'rgb(' + a[0] + ',' + a[1] + ',' + a[2] + ')'; }
      var VEG = [
        '<circle cx="30" cy="36" r="18" fill="#7a1233"/><path d="M30 18c-8-4-10-12-6-16M30 18c2-8 8-12 14-10" fill="none" stroke="#2e8b3a" stroke-width="4" stroke-linecap="round"/><path d="M22 30q8-6 16 0" stroke="rgba(255,255,255,.25)" stroke-width="2" fill="none"/>',
        '<circle cx="30" cy="32" r="22" fill="#7b3f98"/><path d="M30 10q-12 22 0 44M30 10q12 22 0 44M10 32q20-10 40 0" fill="none" stroke="#c9a3dd" stroke-width="1.6" opacity=".7"/>',
        '<path d="M16 22q-4 22 8 32q6 4 12 0q12-10 8-32q-4-8-14-4q-10-4-14 4z" fill="#f4c20d"/><path d="M30 18q1-8 6-10" stroke="#3a8a2a" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M22 26q-2 12 4 20" stroke="rgba(255,255,255,.45)" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
        '<g fill="none" stroke="#2e8b57" stroke-width="4" stroke-linecap="round"><path d="M14 54q-6-16 4-26q6-8 2-20"/><path d="M26 54q-8-14 2-24q8-10 6-24"/><path d="M38 54q-4-14 4-24q6-10 12-18"/><path d="M48 54q4-12 0-20"/></g>',
        '<path d="M30 54C14 46 12 24 30 20C48 24 46 46 30 54z" fill="#e94b6a"/><path d="M30 54l0 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M30 20c-4-8-10-10-12-14M30 20c4-8 10-10 14-14" fill="none" stroke="#2e8b3a" stroke-width="3.5" stroke-linecap="round"/>',
        '<rect x="6" y="22" width="48" height="18" rx="9" transform="rotate(-24 30 30)" fill="#3a8a3a"/><path d="M12 36l32-20" stroke="rgba(255,255,255,.35)" stroke-width="2.4" stroke-linecap="round"/><g fill="#2a6a2a"><circle cx="20" cy="34" r="1.2"/><circle cx="30" cy="28" r="1.2"/><circle cx="40" cy="22" r="1.2"/></g>',
        '<path d="M8 38q4-16 24-16q22 0 20 14q-2 14-22 14q-22 0-22-12z" fill="#d9742a"/><path d="M14 36q10-10 26-6" stroke="rgba(255,255,255,.3)" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
        '<path d="M8 40q4-24 24-24q20 0 20 24z" fill="#f0d27a"/><g fill="none" stroke="#c9972f" stroke-width="3" stroke-linecap="round"><path d="M12 34q10-6 20 0t20 0M12 42q10-6 20 0t20 0"/></g><ellipse cx="30" cy="44" rx="24" ry="6" fill="#fff" stroke="#9aa3ad" stroke-width="2"/>',
        '<circle cx="30" cy="34" r="19" fill="#e03a2c"/><path d="M30 17c-6-4-10-3-12 1 5 0 8 2 12 4 4-2 7-4 12-4-2-4-6-5-12-1z" fill="#2e8b3a"/><path d="M20 28q4-6 10-6" stroke="rgba(255,255,255,.4)" stroke-width="3" fill="none" stroke-linecap="round"/>',
        '<path d="M18 14h24v8l4 8v24H14V30l4-8z" fill="#fbfbf6" stroke="#8aa0b4" stroke-width="2"/><rect x="18" y="30" width="24" height="16" fill="#4a86d8"/><text x="30" y="42" font-size="9" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">MILK</text>',
        '<rect x="8" y="30" width="44" height="22" rx="3" fill="#f6dc6a" stroke="#c9a824" stroke-width="2"/><path d="M8 38h44" stroke="#c9a824" stroke-width="2"/><rect x="14" y="24" width="32" height="8" rx="2" fill="#fff3a8" stroke="#c9a824" stroke-width="2"/>',
        '<path d="M10 28h40l-4 24H14z" fill="#f3efe0" stroke="#9a937c" stroke-width="2"/><ellipse cx="30" cy="28" rx="20" ry="6" fill="#fffdf4" stroke="#9a937c" stroke-width="2"/><g fill="#d8d2bc"><circle cx="22" cy="28" r="1.4"/><circle cx="30" cy="30" r="1.4"/><circle cx="38" cy="27" r="1.4"/></g>',
        '<rect x="22" y="10" width="16" height="8" fill="#222"/><path d="M20 18h20l4 8v28H16V26z" fill="#2a1a12" stroke="#000" stroke-width="2"/><rect x="20" y="32" width="20" height="14" fill="#c81e1e"/><text x="30" y="43" font-size="8" font-weight="700" text-anchor="middle" fill="#fff" font-family="sans-serif">SOY</text>',
        '<path d="M10 22h40v6l-2 24H12l-2-24z" fill="#e8a838" stroke="#8a5a14" stroke-width="2"/><rect x="10" y="22" width="40" height="7" fill="#c78a22"/><text x="30" y="46" font-size="9" font-weight="700" text-anchor="middle" fill="#5a3708" font-family="sans-serif">BROTH</text>',
        '<g stroke="#2a1a12" stroke-width="2"><rect x="8" y="24" width="14" height="28" rx="3" fill="#c7461a"/><rect x="23" y="24" width="14" height="28" rx="3" fill="#d9a21b"/><rect x="38" y="24" width="14" height="28" rx="3" fill="#7a3a1a"/></g><g fill="#eee"><rect x="8" y="20" width="14" height="5"/><rect x="23" y="20" width="14" height="5"/><rect x="38" y="20" width="14" height="5"/></g>',
        '<path d="M30 8q-3 6-2 10q-14 4-18 20q-2 14 12 18q6 2 8 0q2 2 8 0q14-4 12-18q-4-16-18-20q1-4-2-10z" fill="#f4eee0" stroke="#b9ae92" stroke-width="2"/><path d="M30 18q-8 12-6 36M30 18q8 12 6 36M30 18v38" fill="none" stroke="#cfc4a6" stroke-width="1.6"/>',
        '<path d="M30 6q-4 6 0 10q4-4 0-10z" fill="#9a7a3a"/><path d="M30 14q-20 6-20 26q0 14 20 16q20-2 20-16q0-20-20-26z" fill="#e0b564" stroke="#9a6a22" stroke-width="2"/><path d="M30 14q-10 14-8 42M30 14q10 14 8 42" fill="none" stroke="#c0873a" stroke-width="1.6"/>'
      ];
      var FPOS = [], SHY = [26, 46, 66, 86]; for (var fq = 0; fq < 20; fq++) { FPOS.push([2 + (fq % 5) * 19.6, Math.floor(fq / 5)]); }
      function openFridge() {
        var html = '<div class="rb-fpw rb-fr"><div class="fr-in">' + SHY.map(function (y) { return '<div class="fr-sh" style="top:' + y + '%"></div>'; }).join('') + FR.map(function (f, k) { var p = FPOS[k]; return '<button type="button" class="fr-it" data-i="' + f[1] + '" style="left:' + p[0] + '%;bottom:' + (100 - SHY[p[1]] + .5) + '%"><b>' + f[0] + '</b><svg viewBox="0 0 60 60" aria-hidden="true">' + VEG[k] + '</svg></button>'; }).join('') + '<button type="button" class="fr-it fr-bkb" data-bk style="left:' + FPOS[19][0] + '%;bottom:' + (100 - SHY[3] + .5) + '%"><b>Recipe book</b><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="8" y="6" width="44" height="48" rx="4" fill="#8a3b3b" stroke="#2a1d14" stroke-width="2"/><rect x="14" y="6" width="36" height="48" rx="3" fill="#fbf3d9" stroke="#2a1d14" stroke-width="1.5"/><path d="M20 18h24M20 26h24M20 34h16" stroke="#8a3b3b" stroke-width="2.4" stroke-linecap="round"/></svg></button><div class="fr-mist"></div></div><div class="fr-bkv" data-bkv hidden></div><div class="fr-door" data-door><span class="fr-hd"></span><span class="fr-lb">Tap to open</span></div><div class="fp-bar"><span>In your hands (<span data-n>0</span> of 5): <span data-tr></span></span><button type="button" class="rb-b" data-st>Take to the stove</button></div></div>';
        openPn(html, function () {
          var door = pn.querySelector('[data-door]');
          var bkv = pn.querySelector('[data-bkv]'), bkp = 0;
          function bookPage() {
            var n = RECIPES.length, h = '';
            if (bkp === 0) { h = '<h4>Recipe book</h4><p>What to cook with what is in this fridge. Pick ingredients, take them to the stove and stir. Each page lists what a dish needs and what makes it better.</p><ol class="bk-idx">' + RECIPES.map(function (r, k) { return '<li><a href="#" data-go="' + (k + 1) + '">' + esc2(r[2]) + '</a></li>'; }).join('') + '</ol>'; }
            else { var r = RECIPES[bkp - 1]; h = '<h4>' + esc2(r[2]) + '</h4><i>' + esc2(r[3]) + '</i><p><b>You need:</b> ' + r[0].map(nameOf).join(', ') + '.</p>' + (r[1].length ? '<p><b>Even better with:</b> ' + r[1].map(nameOf).join(', ') + '.</p>' : '') + '<ol>' + r[4].map(function (t) { return '<li>' + esc2(t) + '</li>'; }).join('') + '</ol>'; }
            bkv.innerHTML = '<div class="bk-pg">' + h + '</div><div class="bk-nv"><button type="button" class="rb-b" data-bp' + (bkp ? '' : ' disabled') + '>&#9664; Back</button><span>' + (bkp ? bkp + ' of ' + n : 'Contents') + '</span><button type="button" class="rb-b" data-bn' + (bkp >= n ? ' disabled' : '') + '>Next &#9654;</button><button type="button" class="rb-b" data-bx>Close book</button></div>';
            bkv.querySelector('[data-bp]').onclick = function () { bkp--; bookPage(); }; bkv.querySelector('[data-bn]').onclick = function () { bkp++; bookPage(); }; bkv.querySelector('[data-bx]').onclick = function () { bkv.hidden = true; };
            bkv.querySelectorAll('[data-go]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); bkp = +a.getAttribute('data-go'); bookPage(); }; });
          }
          pn.querySelector('[data-bk]').onclick = function () { bkp = 0; bookPage(); bkv.hidden = false; };
          function upd() { pn.querySelector('[data-tr]').innerHTML = chips(); pn.querySelector('[data-n]').textContent = tray.length; pn.querySelectorAll('[data-i]').forEach(function (b) { b.disabled = tray.length >= 5; }); pn.querySelectorAll('[data-rm]').forEach(function (s) { s.onclick = function () { tray.splice(+s.getAttribute('data-rm'), 1); upd(); }; }); }
          function opn() { door.classList.add('open'); }
          door.addEventListener('click', opn); setTimeout(opn, calm ? 30 : 650);
          pn.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (tray.length < 5) { tray.push(+b.getAttribute('data-i')); b.classList.add('got'); setTimeout(function () { b.classList.remove('got'); }, 400); upd(); } }; });
          pn.querySelector('[data-st]').onclick = function () { closePn(); setTimeout(function () { look(SPOTS[4]); }, 500); }; upd();
        }, 1);
      }
      /* real recipes for what ends up in the pan: [needs, nice-to-have, name, serves, steps] */
      var RECIPES = [
        [[100, 103, 108], [107, 102], 'Garlic butter pasta (aglio e burro)', 'Serves 2', ['Melt 3 tbsp butter over low heat and soften 3 sliced garlic cloves for 2 minutes without browning.', 'Add the leftover pasta with a splash of water and toss until glossy.', 'Season with black pepper, chili and salt.']],
        [[101, 108, 109], [100, 103, 107], 'Quick tomato sauce (sugo)', 'Serves 2', ['Soften diced onion in butter for 5 minutes, add minced garlic for 1 minute.', 'Add chopped tomato and a pinch of salt and simmer 12 minutes until saucy.', 'Toss with pasta or spoon over rice.']],
        [[109, 106, 103], [108, 107], 'French onion soup', 'Serves 2', ['Slice 2 onions and cook in 2 tbsp butter on medium-low for 25 to 30 minutes until deep golden brown, stirring often.', 'Add garlic for 1 minute, then 3 cups broth and simmer 15 minutes.', 'Season with salt and pepper.']],
        [[104, 108, 105], [2, 109, 103], 'Garlic soy fried rice', 'Serves 2', ['Fry minced garlic (and diced onion) in butter for 1 minute.', 'Add cold cooked rice and press flat to crisp for 2 minutes.', 'Toss with 1 to 2 tbsp soy sauce and finish with pepper.']],
        [[109, 2], [103, 107], 'Sauteed onion and pepper', 'Serves 2', ['Slice the onion and yellow pepper into strips.', 'Cook in butter on medium-high 8 to 10 minutes until soft and browned at the edges.', 'Season with salt and your spices.']],
        [[109, 103], [107], 'Caramelized onions', 'Serves 2', ['Slice the onions and cook in butter over medium-low 25 to 30 minutes, stirring, until deep brown and jammy.', 'Add a pinch of salt and a splash of water if they stick.']],
        [[100, 101, 103], [107, 105], 'Buttery tomato pasta', 'Serves 2', ['Warm the leftover pasta in a splash of water or broth.', 'Melt 2 tbsp butter in the pan, add the chopped tomato with a pinch of salt and cook 6 to 8 minutes until it breaks down into a sauce.', 'Toss the pasta through the sauce for a minute and season with black pepper or chili.', 'Finish with a little more butter off the heat.']],
        [[100, 101, 102], [103, 107], 'Tomato cream pasta (rose sauce)', 'Serves 2', ['Simmer the chopped tomato in the pan for 6 minutes until jammy.', 'Pour in about 1/2 cup cream or milk and simmer 3 minutes until it turns pink and coats a spoon.', 'Add the leftover pasta and toss until hot, loosening with a splash of pasta water or broth.', 'Season with salt, pepper and a pinch of chili.']],
        [[100, 102], [103, 107, 106], 'Creamy butter pasta (Alfredo style)', 'Serves 2', ['Melt 2 tbsp butter in the pan over low heat.', 'Add 1/2 cup cream or milk and simmer 2 minutes until slightly thick.', 'Fold in the leftover pasta and warm it through, loosening with a splash of broth.', 'Season generously with black pepper and salt.']],
        [[100, 106], [101, 107], 'Brothy pasta soup', 'Serves 2', ['Bring 2 cups broth to a simmer.', 'Add the leftover pasta and any chopped vegetables and simmer 4 minutes.', 'Season with salt, pepper and a pinch of dried herbs or chili.']],
        [[104, 105], [103, 2, 107], 'Soy butter fried rice', 'Serves 2', ['Heat 1 tbsp butter in the pan over high heat.', 'Add cold cooked rice (day-old works best) and press it flat for 2 minutes so it crisps.', 'Toss, then add diced yellow pepper if you have it and cook 2 minutes.', 'Splash in 1 to 2 tbsp soy sauce, toss to coat and finish with black pepper.']],
        [[104, 101], [106, 107, 103], 'Tomato rice (Spanish style)', 'Serves 2', ['Melt a knob of butter and cook the chopped tomato until it turns to paste, about 5 minutes.', 'Stir in 1 cup rice and 2 cups hot broth (or water with a pinch of salt) and a pinch of paprika or other spices.', 'Cover and simmer on low for 15 minutes without lifting the lid.', 'Rest 5 minutes, then fluff with a fork.']],
        [[104, 106], [103, 107, 105], 'Buttery broth pilaf', 'Serves 2', ['Toast 1 cup rice in 1 tbsp butter for 2 minutes.', 'Add 2 cups hot broth and a pinch of salt and spices.', 'Cover and simmer on low 15 minutes, rest 5 minutes and fluff.']],
        [[104, 102], [103, 107], 'Stovetop rice pudding', 'Serves 2', ['Simmer 1/2 cup cooked rice with 1 1/2 cups milk and a pinch of salt over low heat.', 'Stir often for 15 to 20 minutes until thick and creamy.', 'Stir in a little butter and a pinch of sweet spice such as cinnamon.']],
        [[0, 106], [1, 103, 107], 'Quick beet soup (borscht style)', 'Serves 2', ['Sweat chopped beet (and shredded cabbage) in a little butter for 5 minutes.', 'Add 3 cups broth and simmer 25 minutes until the beet is tender.', 'Season with salt, pepper and a splash of vinegar or lemon.', 'Serve with a spoon of cream if you have it.']],
        [[6, 106], [102, 107, 103], 'Spiced sweet potato soup', 'Serves 2', ['Soften diced sweet potato in butter for 4 minutes.', 'Add 3 cups broth and simmer 15 minutes until very soft.', 'Mash or blend, then stir in a splash of cream or milk and your spices.']],
        [[101, 106], [102, 103, 107], 'Cream of tomato soup', 'Serves 2', ['Cook chopped tomato in butter for 5 minutes.', 'Add 2 cups broth and simmer 15 minutes.', 'Blend or mash until smooth, stir in a splash of cream and season.']],
        [[3, 106, 105], [], 'Sea greens soup', 'Serves 2', ['Bring 2 cups broth to a simmer.', 'Add the sea greens and simmer 3 minutes.', 'Season with 1 tbsp soy sauce and serve right away.']],
        [[6, 103], [107, 102], 'Spiced butter sweet potato', 'Serves 2', ['Cube the sweet potato and cook it in butter over medium heat 12 to 15 minutes, turning, until tender and browned.', 'Season with salt and your spices.', 'Finish with a splash of cream if you like it softer.']],
        [[4, 103], [107], 'Butter braised radishes', 'Serves 2', ['Halve the radishes and put them in the pan with a knob of butter, a pinch of salt and a splash of water.', 'Cover and cook 6 to 8 minutes until tender and glossy.', 'Uncover, let the liquid reduce to a glaze and finish with pepper.']],
        [[5, 105], [4, 107], 'Smashed soy cucumber', 'Serves 2', ['Smash the cucumber and cut it into pieces.', 'Toss with 1 tbsp soy sauce, a pinch of salt and chili.', 'Chill 10 minutes and serve.']]
      ];
      function recipeFor(ids) {
        var best = null, bs = -1, set = {}; ids.forEach(function (i) { set[i] = 1; });
        RECIPES.forEach(function (r) { if (r[0].every(function (i) { return set[i]; })) { var sc = r[0].length * 10 + r[1].filter(function (i) { return set[i]; }).length; if (sc > bs) { bs = sc; best = r; } } });
        if (best) { return { name: best[2], serves: best[3], steps: best[4] }; }
        var nm = ids.map(nameOf).filter(function (v, k, a) { return a.indexOf(v) === k; }), fat = set[103] ? 'butter' : 'a drizzle of oil', liq = set[106] ? 'broth' : set[102] ? 'a splash of cream' : 'a splash of water';
        return { name: 'Skillet saute', serves: 'Serves 2', steps: ['Chop ' + (nm.filter(function (v) { return !/Rice|pasta|Broth|Soy|Spices|Milk|Butter/.test(v); }).join(', ') || 'everything') + ' into bite-size pieces; use the rest as seasoning and sauce.', 'Heat ' + fat + ' in the pan over medium-high heat and cook the firmest items first, 5 to 8 minutes.', 'Add the rest, season with salt and ' + (set[105] ? 'a splash of soy sauce' : set[107] ? 'your spices' : 'pepper') + ', then add ' + liq + ' and cook 2 more minutes until glossy.'] };
      }
      /* the balcony: step out through the glass and look along the city */
      function openBalcony() {
        var svg = '<canvas class="bc-pan" data-cv aria-label="The city grid far below the balcony: avenues, blocks, cars, commuters, and things that should not be there."></canvas>';
        var rail = '<svg class="bc-rail" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true"><rect y="424" width="800" height="26" fill="#2a2430"/><rect y="418" width="800" height="10" fill="#6a6272"/>' + (function () { var r = ''; for (var q = 0; q <= 800; q += 40) { r += '<rect x="' + (q - 3) + '" y="376" width="5" height="44" fill="#9a93a6"/>'; } return r + '<rect y="370" width="800" height="9" fill="#cfc8da"/><rect y="372" width="800" height="3" fill="#fff" opacity=".4"/>'; })() + '</svg>';
        var html = '<div class="rb-fpw rb-bc"><div class="bc-stage" data-st>' + svg + '</div>' + rail + '<button type="button" class="bc-ar bc-l" data-l aria-label="Look left">&#9664;</button><button type="button" class="bc-ar bc-r" data-r aria-label="Look right">&#9654;</button><div class="fp-bar"><span data-m>You slide the glass door open and step onto the balcony. The city hums below. Move your cursor left and right to look around, and tap anything strange.</span><button type="button" class="rb-b" data-scope aria-pressed="false">Use the scope</button><span class="bc-zm" data-zm hidden><button type="button" class="rb-b" data-zo aria-label="Zoom the scope out">&minus;</button> <b data-zv>3x</b> <button type="button" class="rb-b" data-zi aria-label="Zoom the scope in">+</button></span></div></div>';
        var MSG = { liz: ['Look closely at the crosswalk. That commuter in the long coat has a tail and slit eyes. Nobody on the sidewalk seems to mind.', 'A lizard person in a fedora waits for the light between two perfectly ordinary pedestrians.', 'The city folk and the lizard folk share the sidewalk like it is nothing. You decide not to wave.'], city: ['An ordinary commuter, heading home. Probably. Keep watching the people around them.', 'Just a person on a sidewalk, which is the most dangerous thing to be tonight.'], car: ['Headlights and brake lights, a river of traffic. The taxis never stop, even tonight.', 'A bus rolls down the avenue, full of people who have not looked up.'], snatch: ['Two lizard people have taken a commuter by the arms and are marching them toward the subway stairs. Nobody stops to help.', 'He struggles, but the stairway swallows them both. The sidewalk goes back to normal.'], ufo: ['A saucer slid between the blocks, and now a beam is lifting a commuter off the sidewalk, briefcase and all.', 'The craft hums over the avenue, taking its time. The traffic keeps moving.'], ufo2: ['A saucer drifts between the buildings, in no hurry. Another one passes high over the rooftops.', 'Lights blink around its rim as it glides past the blocks. Nobody in the street looks up.'], moth: ['Mothman is clinging to a window ledge across the city, red eyes glowing. It has someone by the arms.', 'A winged shadow with burning eyes crosses the skyline. Mothman is out tonight.'] }, mi = { liz: 0, city: 0, car: 0, snatch: 0, ufo: 0, ufo2: 0, moth: 0 };
        openPn(html, function () {
          pn.classList.add('rb-bcfull'); var xb = pn.querySelector('.rb-x'); if (xb) { xb.textContent = 'Close the door'; }
          var st = pn.querySelector('[data-st]'), m = pn.querySelector('[data-m]'), pos = 0, MIN = 0, STEP = 0;
          function meas() { var sw = st.offsetWidth, vw = pn.clientWidth; MIN = -Math.max(0, sw - vw); STEP = vw * .25; }
          var tx = 0, lx = null; st.style.transition = 'none';
          function go(d) { if (d === 'init') { meas(); pos = tx = MIN / 2; d = 0; } tx = Math.max(MIN, Math.min(0, tx + d)); pn.querySelector('[data-l]').disabled = tx >= -1; pn.querySelector('[data-r]').disabled = tx <= MIN + 1; }
          (function lp() { if (!st.isConnected) { return; } pos += (tx - pos) * .04; st.style.transform = 'translateX(' + pos.toFixed(1) + 'px)'; requestAnimationFrame(lp); })();
          /* look around with the cursor: the view follows it left and right (touch: drag) */
          pn.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') { if (lx !== null) { go((e.clientX - lx) * .5); } lx = e.clientX; return; } if (e.target.closest && e.target.closest('button')) { return; } var r = pn.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; tx = MIN * Math.max(0, Math.min(1, f)); });
          pn.addEventListener('pointerup', function () { lx = null; }); pn.addEventListener('pointerleave', function () { lx = null; });
          requestAnimationFrame(function () { go('init'); }); window.addEventListener('resize', onRz); function onRz() { meas(); go(0); }
          pn.querySelector('[data-l]').onclick = function () { go(STEP); }; pn.querySelector('[data-r]').onclick = function () { go(-STEP); };
          function kd(e) { if (e.key === 'ArrowLeft') { go(STEP); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(-STEP); e.preventDefault(); } }
          window.addEventListener('keydown', kd); pnOff = function () { window.removeEventListener('keydown', kd); window.removeEventListener('resize', onRz); };
          var cvEl = pn.querySelector('[data-cv]'), bal = window.Balcony ? window.Balcony.create(cvEl, { tone: tone }) : null;
          function view() { if (bal) { var sw = st.offsetWidth || 1; bal.setView(-pos / sw * 2400, pn.clientWidth / sw * 2400); } }
          (function vl() { if (!st.isConnected) { if (bal) { bal.stop(); } return; } view(); requestAnimationFrame(vl); })();
          var scOn = 0, scBtn = pn.querySelector('[data-scope]');
          function wpt(e) { var r = cvEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2400, (e.clientY - r.top) / r.height * 450]; }
          if (scBtn) { scBtn.onclick = function () { scOn = scOn ? 0 : 1; scBtn.setAttribute('aria-pressed', scOn ? 'true' : 'false'); scBtn.textContent = scOn ? 'Put the scope away' : 'Use the scope'; st.style.cursor = scOn ? 'none' : ''; if (bal) { bal.setScope(scOn, -999, -999); } var zb = pn.querySelector('[data-zm]'); if (zb) { zb.hidden = !scOn; } m.textContent = scOn ? 'Scope up. Slide over a lizard, a saucer or the Mothman until the reticle goes red, then click to fire.' : 'Scope stowed.'; }; }
          function zoomBy(d) { if (!bal) { return; } var z = bal.zoom(d); var zv = pn.querySelector('[data-zv]'); if (zv) { zv.textContent = (Math.round(z * 10) / 10) + 'x'; } }
          var zi = pn.querySelector('[data-zi]'), zo = pn.querySelector('[data-zo]'); if (zi) { zi.onclick = function () { zoomBy(.5); }; zo.onclick = function () { zoomBy(-.5); }; }
          st.addEventListener('wheel', function (e) { if (scOn) { e.preventDefault(); zoomBy(e.deltaY < 0 ? .4 : -.4); } }, { passive: false });
          function kz(e) { if (scOn && (e.key === '+' || e.key === '=')) { zoomBy(.5); } else if (scOn && (e.key === '-' || e.key === '_')) { zoomBy(-.5); } } window.addEventListener('keydown', kz); var po = pnOff; pnOff = function () { window.removeEventListener('keydown', kz); if (po) { po(); } };
          st.addEventListener('pointermove', function (e) { if (bal && scOn) { var p = wpt(e); bal.setScope(1, p[0], p[1]); } });
          st.addEventListener('click', function (e) { if (!bal) { return; } if (scOn) { var q = wpt(e); bal.setScope(1, q[0], q[1]); var res = bal.fire(q[0], q[1]); m.textContent = res.lament ? 'Three in a row! Listen to that...' : res.kind ? 'Direct hit. Proton ray, nice and steady. They look cross, and a bit grateful.' : res.busy ? '' : 'Missed. Line the reticle up until it goes red.'; return; } var r = cvEl.getBoundingClientRect(), k = bal.hit((e.clientX - r.left) / r.width * 2400, (e.clientY - r.top) / r.height * 450); if (!k) { return; } var a = MSG[k]; m.textContent = a[mi[k]++ % a.length]; try { tone(k === 'moth' ? 150 : k === 'liz' || k === 'snatch' ? 330 : 520); } catch (er) { } });
          var seen = {}; (function auto() { if (panelOpen && pn.querySelector('[data-st]')) { setTimeout(auto, 1000); } })();
        }, 1);
      }
      var pan = [], soup = null;
      function openStove() {
        var html = '<div class="rb-fpw rb-st"><svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420"/><stop offset="1" stop-color="#0d0b0a"/></linearGradient><radialGradient id="sg2" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#3a3c42"/><stop offset="1" stop-color="#17181c"/></radialGradient></defs><rect width="800" height="450" fill="url(#sg1)"/><ellipse cx="400" cy="262" rx="300" ry="122" fill="#101114" stroke="#3a3a40" stroke-width="4"/><g class="st-fl" fill="#ff8a2a">' + (function () { var s = '', a; for (a = 0; a < 18; a++) { s += '<ellipse cx="' + (400 + Math.cos(a / 18 * 6.283) * 262) + '" cy="' + (262 + Math.sin(a / 18 * 6.283) * 104) + '" rx="7" ry="11" style="animation-delay:' + (a * .07) + 's"/>'; } return s; })() + '</g><path d="M600 262L796 306L790 330L596 290z" fill="#4a3322"/><ellipse cx="400" cy="256" rx="232" ry="94" fill="#0e0f12"/><ellipse cx="400" cy="256" rx="214" ry="82" fill="url(#sg2)"/><g data-ct></g><g class="st-sp" data-sp><path d="M400 256L560 120" stroke="#b5833f" stroke-width="12" stroke-linecap="round"/><ellipse cx="400" cy="256" rx="22" ry="12" fill="#c99650"/></g><g class="st-sm" data-sm fill="none" stroke="rgba(255,255,255,.5)" stroke-width="5" stroke-linecap="round"><path d="M340 170q-14-26 0-48q14-24 0-46"/><path d="M400 160q-14-26 0-48q14-24 0-46"/><path d="M460 170q-14-26 0-48q14-24 0-46"/></g></svg><div class="fp-bar"><span>In your hands: <span data-tr></span></span><button type="button" class="rb-b" data-drop>Put it in the pan</button><button type="button" class="rb-b" data-mix>Stir</button><button type="button" class="rb-b" data-eat disabled>Eat it</button><span class="rb-msg" data-m></span></div></div>';
        openPn(html, function () {
          var ct = pn.querySelector('[data-ct]'), sp = pn.querySelector('[data-sp]'), sm = pn.querySelector('[data-sm]'), msg = pn.querySelector('[data-m]'), eat = pn.querySelector('[data-eat]'), drop = pn.querySelector('[data-drop]');
          function showRec(rc) { var c = pn.querySelector('.st-rec'); if (!c) { c = document.createElement('div'); c.className = 'st-rec'; pn.querySelector('.rb-st').appendChild(c); } if (!rc) { c.remove(); return; } c.innerHTML = '<b>' + esc2(rc.name) + '</b><i>' + esc2(rc.serves) + '. A real recipe</i><ol>' + rc.steps.map(function (t) { return '<li>' + esc2(t) + '</li>'; }).join('') + '</ol>'; }
          /* realistic pan contents: each ingredient drawn as itself; the finished dish looks like what the recipe makes */
          var sc = 1;
          function R(a, b) { return a + rnd(sc++) * (b - a); }
          function pos(rx, ry, cy) { var a = R(0, 6.283), r = Math.sqrt(R(0, 1)) * .85; return [400 + Math.cos(a) * r * rx, (cy || 256) + Math.sin(a) * r * ry]; }
          function G(x, y, rot, inner) { return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rot.toFixed(0) + ')">' + inner + '</g>'; }
          function bit(i, x, y, o) {
            o = o || {}; var r, t = '', rot = R(-35, 35), cv = o.coat ? '<ellipse rx="14" ry="6" fill="' + o.coat + '" opacity=".6"/>' : '';
            switch (i) {
              case 0: r = R(10, 14); return G(x, y, rot, '<ellipse rx="' + r + '" ry="' + r * .55 + '" fill="#6e0f2e" stroke="#3d0817" stroke-width="1.2"/><ellipse rx="' + r * .7 + '" ry="' + r * .38 + '" fill="none" stroke="#b3345c" stroke-width="1.4"/><ellipse rx="' + r * .3 + '" ry="' + r * .16 + '" fill="#8c1a3f"/>');
              case 1: return G(x, y, rot, '<path d="M-16 2q8-12 16 0t16 0" fill="none" stroke="#5c2a7a" stroke-width="6" stroke-linecap="round"/><path d="M-16 1q8-12 16 0t16 0" fill="none" stroke="#b58ad0" stroke-width="2" stroke-linecap="round"/>');
              case 2: return G(x, y, rot, '<rect x="-14" y="-3.5" width="28" height="7" rx="3.5" fill="#f4c20d" stroke="#b88a00" stroke-width="1.2"/><rect x="-11" y="-2.2" width="20" height="1.6" rx=".8" fill="#fff3a8"/>');
              case 3: return G(x, y, rot, '<path d="M-18 0q6-9 12 0t12 0t12 0" fill="none" stroke="#1f6a3a" stroke-width="3.2" stroke-linecap="round"/><path d="M-16 4q6-9 12 0t12 0" fill="none" stroke="#2e9a54" stroke-width="2.4" stroke-linecap="round"/>');
              case 4: r = R(9, 12); return G(x, y, rot, '<ellipse rx="' + r + '" ry="' + r * .52 + '" fill="#f7eaf0" stroke="#d63a7a" stroke-width="2.6"/><ellipse rx="' + r * .5 + '" ry="' + r * .25 + '" fill="#fff" opacity=".7"/>');
              case 5: r = R(10, 13); return G(x, y, rot, '<ellipse rx="' + r + '" ry="' + r * .52 + '" fill="#c4e6a0" stroke="#2f7a2f" stroke-width="3"/><ellipse rx="' + r * .55 + '" ry="' + r * .28 + '" fill="#e8f7d0"/><circle cx="-2" cy="0" r="1" fill="#8ab05a"/><circle cx="2" cy="1" r="1" fill="#8ab05a"/>');
              case 6: return G(x, y, rot, '<polygon points="-10,-4 0,-9 10,-4 0,1" fill="#f2a95f"/><polygon points="-10,-4 0,1 0,10 -10,5" fill="#d9742a"/><polygon points="0,1 10,-4 10,5 0,10" fill="#b95d1b"/>');
              case 100: return G(x, y, rot, '<rect x="-14" y="-5.5" width="28" height="11" rx="4.5" fill="#ecc66a" stroke="#b8893a" stroke-width="1.3"/><path d="M-10 -3v6M-5 -4v8M0 -4v8M5 -4v8" stroke="#c9993f" stroke-width="1"/><ellipse cx="13" cy="0" rx="3" ry="5" fill="#7a5418"/>' + (o.coat ? '<rect x="-14" y="-5.5" width="28" height="11" rx="4.5" fill="' + o.coat + '" opacity=".55"/>' : ''));
              case 101: return G(x, y, rot, '<path d="M-12 3Q-13-9 0-10Q13-9 12 3Q0 8-12 3z" fill="#d9301f" stroke="#8e1a10" stroke-width="1.3"/><ellipse cx="0" cy="-2" rx="7" ry="3.4" fill="#f4745a"/><circle cx="-3" cy="-2" r="1" fill="#ffe28a"/><circle cx="2" cy="-1" r="1" fill="#ffe28a"/>');
              case 108: return G(x, y, rot, '<path d="M-6 3Q-8-6 0-9Q8-6 6 3Q0 6-6 3z" fill="#f6efdc" stroke="#c9bd9b" stroke-width="1.2"/><path d="M0-8v11" stroke="#e0d6b8" stroke-width="1"/>');
              case 109: return G(x, y, rot, '<ellipse rx="13" ry="6.5" fill="#f1e2bc" stroke="#c78fd0" stroke-width="1.6"/><ellipse rx="8.5" ry="4.2" fill="none" stroke="#d8a6e0" stroke-width="1.3"/><ellipse rx="4" ry="2" fill="none" stroke="#c78fd0" stroke-width="1.1"/>');
              case 103: return G(x, y, rot, '<rect x="-13" y="-7" width="26" height="14" rx="3" fill="#fbe48a" stroke="#d8b94a" stroke-width="1.4"/><rect x="-10" y="-5" width="14" height="3" rx="1.5" fill="#fff6c0"/>');
              default: return '';
            }
          }
          function pool(i, x, y) {
            if (i === 102) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + R(40, 70) + '" ry="' + R(13, 22) + '" fill="rgba(255,252,238,.8)"/>'; }
            if (i === 105) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + R(26, 40) + '" ry="' + R(8, 13) + '" fill="#2a140c" opacity=".9"/><ellipse cx="' + (x - 8) + '" cy="' + (y - 3) + '" rx="10" ry="2.4" fill="#fff" opacity=".25"/>'; }
            return '<ellipse cx="400" cy="256" rx="170" ry="58" fill="rgba(214,150,60,.55)"/><ellipse cx="360" cy="240" rx="40" ry="7" fill="#fff" opacity=".18"/>';
          }
          function grains(n, rx, ry, cy, col, st) { var q = '', p, k; for (k = 0; k < n; k++) { p = pos(rx, ry, cy); q += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="3.6" ry="1.6" fill="' + col + '" stroke="' + st + '" stroke-width=".5" transform="rotate(' + R(0, 180).toFixed(0) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')"/>'; } return q; }
          function flecks(n, cols, rx, ry, cy) { var q = '', p, k; for (k = 0; k < n; k++) { p = pos(rx, ry, cy); q += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + R(.9, 2.2).toFixed(1) + '" fill="' + cols[Math.floor(R(0, cols.length))] + '"/>'; } return q; }
          function rawSVG(list) {
            sc = 1; var q = '', pools = [], solids = [], seen = {};
            list.forEach(function (i, n) { if (i === 102 || i === 105 || i === 106) { pools.push(i); } else { solids.push(i); } });
            pools.forEach(function (i) { var p = pos(120, 40); q += pool(i, p[0], p[1]); });
            var items = [];
            solids.forEach(function (i) {
              if (i === 104) { items.push({ y: 256, s: grains(70, 170, 58, 256, '#f8f5e8', '#cfc7a8') }); }
              else if (i === 107) { items.push({ y: 300, s: flecks(34, ['#c7461a', '#7a3a1a', '#d9a21b', '#3a6b2a'], 175, 60, 256) }); }
              else { for (var k = 0; k < (i === 103 ? 2 : i === 108 ? 9 : 7); k++) { var p = pos(165, 56); items.push({ y: p[1], s: bit(i, p[0], p[1]) }); } }
            });
            items.sort(function (a, b) { return a.y - b.y; }); items.forEach(function (it) { q += it.s; }); return q;
          }
          function dishSVG(sp) {
            sc = 40; var ids = sp.ids || [], has = {}, q = '', nm = (sp.rec && sp.rec.name) || '', k, p;
            ids.forEach(function (i) { has[i] = 1; });
            var kind = /soup/i.test(nm) ? 'soup' : /pudding/i.test(nm) ? 'pudding' : /pasta/i.test(nm) ? 'pasta' : /rice|pilaf/i.test(nm) ? 'rice' : 'veg';
            var sauce = has[101] && has[102] ? '#e9886f' : has[101] ? (has[103] ? '#d94a2c' : '#c9331f') : has[102] ? '#f3e6c8' : has[103] ? '#f2cf6a' : '#d9a35a';
            if (kind === 'soup' || kind === 'pudding') {
              var col = kind === 'pudding' ? '#f6efd9' : has[0] ? '#9b1b45' : has[101] ? (has[102] ? '#e08a6a' : '#cf432a') : has[6] ? '#e6903a' : has[3] ? '#bfa24a' : '#d9a050';
              q += '<ellipse cx="400" cy="256" rx="196" ry="68" fill="' + col + '" stroke="rgba(0,0,0,.3)" stroke-width="3"/><ellipse cx="380" cy="238" rx="90" ry="12" fill="#fff" opacity=".16"/>';
              if (has[102] && kind === 'soup') { q += '<path d="M300 256q50-24 100 0t100 0" fill="none" stroke="#fff6e4" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M340 272q40 10 80-4" fill="none" stroke="#fff6e4" stroke-width="5" stroke-linecap="round" opacity=".7"/>'; }
              if (kind === 'pudding') { q += flecks(40, ['#a8602a', '#d9a21b'], 150, 50, 252); }
              else { ids.forEach(function (i) { if (i < 100 || i === 100 || i === 101 || i >= 108) { for (k = 0; k < 4; k++) { p = pos(150, 48); q += bit(i, p[0], p[1], {}); } } }); if (has[107]) { q += flecks(26, ['#7a3a1a', '#c7461a', '#3a6b2a'], 160, 52, 256); } if (has[103]) { q += '<ellipse cx="' + R(330, 470).toFixed(0) + '" cy="250" rx="22" ry="6" fill="#ffe38a" opacity=".6"/>'; } }
              return q;
            }
            if (kind === 'pasta') {
              q += '<ellipse cx="400" cy="262" rx="182" ry="62" fill="' + sauce + '" opacity=".88"/><ellipse cx="400" cy="256" rx="150" ry="46" fill="rgba(0,0,0,.18)"/>';
              var arr = []; for (k = 0; k < 15; k++) { p = pos(125, 36, 252); arr.push({ y: p[1], s: bit(100, p[0], p[1], { coat: sauce }) }); }
              if (has[101]) { for (k = 0; k < 5; k++) { p = pos(135, 40, 250); arr.push({ y: p[1] + 1, s: bit(101, p[0], p[1]) }); } }
              arr.sort(function (a, b) { return a.y - b.y; }); arr.forEach(function (it) { q += it.s; });
              q += flecks(14, ['#1b1b1b', '#3a6b2a', '#c7461a'], 140, 40, 252) + '<ellipse cx="380" cy="238" rx="60" ry="8" fill="#fff" opacity=".18"/>';
              if (has[103]) { q += '<ellipse cx="420" cy="246" rx="16" ry="5" fill="#ffe38a" opacity=".7"/>'; }
              return q;
            }
            if (kind === 'rice') {
              var fried = has[105] && !has[101], tom = has[101], g1 = fried ? '#d7a468' : tom ? '#f0a158' : '#f6e8b4', g2 = fried ? '#a8743a' : tom ? '#c9602a' : '#d2c088';
              q += '<ellipse cx="400" cy="280" rx="170" ry="40" fill="rgba(0,0,0,.35)"/><ellipse cx="400" cy="262" rx="158" ry="52" fill="' + g1 + '" stroke="' + g2 + '" stroke-width="2"/>';
              q += grains(260, 150, 46, 258, g1, g2) + '<ellipse cx="400" cy="236" rx="110" ry="24" fill="' + g1 + '"/>' + grains(120, 100, 20, 238, '#fffaf0', g2) + '<ellipse cx="370" cy="232" rx="50" ry="7" fill="#fff" opacity=".2"/>';
              if (has[2]) { for (k = 0; k < 7; k++) { p = pos(125, 34, 252); q += bit(2, p[0], p[1]); } }
              if (has[101]) { for (k = 0; k < 6; k++) { p = pos(120, 32, 252); q += bit(101, p[0], p[1]); } }
              if (has[103]) { q += '<ellipse cx="420" cy="238" rx="15" ry="5" fill="#ffe38a" opacity=".8"/>'; }
              q += flecks(18, ['#3a6b2a', '#7a3a1a', '#1b1b1b'], 135, 36, 250); return q;
            }
            q += '<ellipse cx="400" cy="262" rx="176" ry="60" fill="rgba(250,214,100,' + (has[103] ? '.3' : '.12') + ')"/>';
            var arr2 = []; ids.forEach(function (i) { if (i < 100 || i >= 108) { for (k = 0; k < 9; k++) { p = pos(150, 48); arr2.push({ y: p[1], s: bit(i, p[0], p[1]) + '<ellipse cx="' + (p[0] - 4) + '" cy="' + (p[1] - 3) + '" rx="5" ry="1.6" fill="#fff" opacity=".35"/>' }); } } else if (i === 101) { for (k = 0; k < 6; k++) { p = pos(150, 48); arr2.push({ y: p[1], s: bit(101, p[0], p[1]) }); } } });
            arr2.sort(function (a, b) { return a.y - b.y; }); arr2.forEach(function (it) { q += it.s; });
            if (has[107]) { q += flecks(26, ['#7a3a1a', '#c7461a', '#d9a21b'], 160, 50, 256); } q += flecks(10, ['#fff', '#fff3a8'], 150, 44, 252); return q;
          }
          function paint() {
            var s = '';
            if (soup) { s += dishSVG(soup); sm.classList.add('on'); } else { s += rawSVG(pan); }
            ct.innerHTML = s; pn.querySelector('[data-tr]').innerHTML = chips(); drop.disabled = !tray.length; eat.disabled = !soup;
            pn.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { tray.splice(+b.getAttribute('data-rm'), 1); paint(); }; });
          }
          drop.onclick = function () { if (soup) { soup = null; pan = []; showRec(null); } tray.forEach(function (i) { pan.push(i); }); tray = []; msg.textContent = pan.length ? 'The pan fills up. Give it a stir.' : ''; paint(); };
          pn.querySelector('[data-mix]').onclick = function () {
            if (!pan.length) { msg.textContent = 'The pan is empty. Open the fridge and pull out some items.'; return; } if (soup) { return; }
            sp.classList.add('stir'); msg.textContent = 'Stirring...'; var mx = pn.querySelector('[data-mix]'); mx.disabled = true;
            setTimeout(function () {
              sp.classList.remove('stir'); mx.disabled = false; var g = { vol: pan.length * 10, ab: [0, 0, 0] }, rr = 0, gg = 0, bb = 0; pan.forEach(function (i) { for (var q = 0; q < 3; q++) { g.ab[q] += LQ(i).ab[q] * 10; } rr += LQ(i).c[0]; gg += LQ(i).c[1]; bb += LQ(i).c[2]; });
              var nm = colorName(g), names = pan.map(nameOf), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
              soup = { ids: pan.slice(), nm: nm, css: 'rgb(' + Math.round(rr / pan.length) + ',' + Math.round(gg / pan.length) + ',' + Math.round(bb / pan.length) + ')', list: list }; cook = 3;
              msg.textContent = 'You simmer ' + list + '. The pan turns ' + nm + '.' + (/orange/.test(nm) ? ' ' + TAG : ''); var rc = recipeFor(pan.slice()); soup.rec = rc; showRec(rc); paint();
            }, calm ? 200 : 2300);
          };
          eat.onclick = function () { showRec(null); var s = soup; pan = []; soup = null; closePn(); setTimeout(function () { cozy(s); }, 500); };
          paint();
        }, 1);
      }
      /* eating: the screen goes warm and cozy */
      function cozy(s) {
        var cz = document.createElement('div'), orange = /orange/.test(s.nm); cz.className = 'rb-cozy';
        cz.innerHTML = '<svg viewBox="0 0 200 150" width="240" aria-hidden="true"><g class="cz-st" fill="none" stroke="rgba(255,244,220,.75)" stroke-width="4" stroke-linecap="round"><path d="M70 50q-10-16 0-30q10-14 0-28"/><path d="M100 46q-10-16 0-30q10-14 0-28"/><path d="M130 50q-10-16 0-30q10-14 0-28"/></g><ellipse cx="100" cy="92" rx="72" ry="22" fill="#f4e6cf"/><path d="M28 92q4 50 72 52q68-2 72-52z" fill="#e8d3b2"/><path d="M28 92q4 50 72 52q68-2 72-52" fill="none" stroke="#b8946a" stroke-width="3"/><ellipse cx="100" cy="92" rx="62" ry="17" fill="' + s.css + '"/><ellipse cx="82" cy="88" rx="16" ry="4" fill="rgba(255,255,255,.3)"/></svg><p>Warm. Soft. Like a kitchen on a rainy afternoon.</p><p class="cz-s">A bowl of ' + esc2(s.nm) + '.' + (orange ? ' ' + esc2(TAG) : '') + '</p><small>tap to return</small>';
        box.appendChild(cz); cv.style.filter = 'sepia(.55) saturate(1.5) brightness(1.12)'; requestAnimationFrame(function () { cz.classList.add('on'); }); try { tone(196); setTimeout(function () { tone(246.9); }, 260); setTimeout(function () { tone(293.7); }, 520); } catch (e) { }
        var gone = 0; function end() { if (gone) { return; } gone = 1; cz.classList.remove('on'); cv.style.filter = ''; setTimeout(function () { cz.remove(); }, 1300); }
        cz.addEventListener('click', end); setTimeout(end, 12000);
      }
      /* the bed starts the sequence */
      /* out the door and into the elevator, down to the lobby */
      function hallSVG() {
        function f(z) { return (1 / (1 + 4 * z) - .2) / .8; }
        function wl(z) { var k = f(z); return { x: 300 - 300 * k, t: 150 - 150 * k, b: 260 + 190 * k }; }
        var o = '<defs><linearGradient id="hw1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a0f18"/><stop offset="1" stop-color="#3a2230"/></linearGradient><linearGradient id="hw2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#1a0f18"/><stop offset="1" stop-color="#3a2230"/></linearGradient><linearGradient id="hf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4a0e1e"/><stop offset="1" stop-color="#1c0a10"/></linearGradient><linearGradient id="hc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0808"/><stop offset="1" stop-color="#241418"/></linearGradient></defs>';
        o += '<rect width="800" height="450" fill="#05030a"/><polygon points="0,0 800,0 500,150 300,150" fill="url(#hc)"/><polygon points="0,450 800,450 500,260 300,260" fill="url(#hf)"/><polygon points="0,0 300,150 300,260 0,450" fill="url(#hw1)"/><polygon points="800,0 500,150 500,260 800,450" fill="url(#hw2)"/><rect x="300" y="150" width="200" height="110" fill="#120a10"/>';
        o += '<polygon points="330,450 470,450 408,260 392,260" fill="#7a1a2c" opacity=".55"/>';
        [.0, .1, .2, .32, .45, .6, .8].forEach(function (z) { var a = wl(z); o += '<line x1="' + a.x + '" y1="' + a.b + '" x2="' + (800 - a.x) + '" y2="' + a.b + '" stroke="#d8b25a" stroke-opacity=".18" stroke-width="1.5"/>'; });
        [[.06, .2], [.3, .42], [.54, .64]].forEach(function (d) { var a = wl(d[0]), b = wl(d[1]), h1 = (a.b - a.t) * .72, h2 = (b.b - b.t) * .72;
          o += '<polygon points="' + a.x + ',' + a.b + ' ' + a.x + ',' + (a.b - h1) + ' ' + b.x + ',' + (b.b - h2) + ' ' + b.x + ',' + b.b + '" fill="#2a1a12" stroke="#d8b25a" stroke-width="2"/>';
          o += '<polygon points="' + (800 - a.x) + ',' + a.b + ' ' + (800 - a.x) + ',' + (a.b - h1) + ' ' + (800 - b.x) + ',' + (b.b - h2) + ' ' + (800 - b.x) + ',' + b.b + '" fill="#2a1a12" stroke="#d8b25a" stroke-width="2"/>'; });
        [.02, .26, .5, .72].forEach(function (z) { var a = wl(z), y = a.t + (a.b - a.t) * .3, r = 10 * f(z) + 3;
          o += '<circle cx="' + a.x + '" cy="' + y + '" r="' + r * 3 + '" fill="#ffd9a0" opacity=".16"/><circle cx="' + a.x + '" cy="' + y + '" r="' + r + '" fill="#ffe9a8"/><circle cx="' + (800 - a.x) + '" cy="' + y + '" r="' + r * 3 + '" fill="#ffd9a0" opacity=".16"/><circle cx="' + (800 - a.x) + '" cy="' + y + '" r="' + r + '" fill="#ffe9a8"/>'; });
        [.12, .38, .62].forEach(function (z) { var a = wl(z); o += '<ellipse cx="400" cy="' + (a.t + 4) + '" rx="' + (30 * f(z) + 8) + '" ry="' + (6 * f(z) + 2) + '" fill="#ffe9a8" opacity=".5"/>'; });
        return '<svg class="el-hall" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>';
      }
      function elevator() {
        if (dead || SEQ || panelOpen) { return; } SEQ = 1; closePn(); btn.disabled = true; hint.textContent = '';
        var el = document.createElement('div'); el.className = 'rb-elev';
        el.innerHTML = '<div class="el-world">' + hallSVG() + '<div class="el-fl" data-fl>PH</div><div class="el-cab"><div class="el-in"><i></i><b>Mirror, brass and a soft hum.</b></div><div class="el-d el-l"></div><div class="el-d el-r"></div></div></div><div class="el-int" data-int><div class="in-lob"></div><div class="in-wall"><div class="in-mir"></div><div class="in-pan"><i>PH</i><i>38</i><i>31</i><i>24</i><i>17</i><i>9</i><i>3</i><i class="lit">L</i></div><div class="in-rail"></div></div><div class="in-dr in-dl"></div><div class="in-dr in-dr2"></div></div><button type="button" class="el-call" data-call aria-label="Call the elevator"></button><p class="el-m" data-m>You step out of the penthouse. The hallway is long. Walk to the elevator.</p><button type="button" class="rb-b el-go" data-go hidden></button>';
        box.appendChild(el); var cab = el.querySelector('.el-cab'), call = el.querySelector('[data-call]'), msg = el.querySelector('[data-m]'), go = el.querySelector('[data-go]'), fl = el.querySelector('[data-fl]'), it = el.querySelector('[data-int]'), q = calm ? .2 : 1;
        function ding() { tone(988); setTimeout(function () { tone(740); }, 160); }
        requestAnimationFrame(function () { el.classList.add('on'); });
        (function () { var steps = 0, st2 = null; function ready() { clearInterval(st2); el.classList.remove('w1'); el.classList.add('ready'); msg.textContent = 'The elevator, at last. Press the call button.'; }
          if (calm) { ready(); return; } setTimeout(function () { el.classList.add('w1'); st2 = setInterval(function () { steps++; tone(steps % 2 ? 88 : 80); }, 620); }, 700); setTimeout(ready, 7600); })();
        call.addEventListener('click', function () {
          call.disabled = true; call.classList.add('lit'); msg.textContent = 'Ding.'; setTimeout(function () { ding(); cab.classList.add('open'); msg.textContent = 'The doors slide open.'; go.textContent = 'Step inside'; go.hidden = false; }, 700 * q);
        });
        go.addEventListener('click', function () {
          go.hidden = true; el.classList.add('in'); msg.textContent = 'You step inside.'; el.classList.add('walk'); var fls = ['PH', '38', '31', '24', '17', '9', '3', 'L'], k = 0;
          function tick() { fl.textContent = fls[k]; k++; if (k < fls.length) { setTimeout(tick, 420 * q); } else { setTimeout(arrive, 500 * q); } }
          setTimeout(function () { el.classList.add('inside'); }, 1100 * q);
          setTimeout(function () { it.classList.add('shut'); msg.textContent = 'The doors close behind you. Going down.'; tone(110); }, 1900 * q);
          setTimeout(function () { el.classList.add('ride'); setTimeout(tick, 500 * q); }, 2900 * q);
        });
        function arrive() {
          el.classList.remove('ride'); ding(); msg.textContent = 'Lobby.'; it.classList.remove('shut'); it.classList.add('lob');
          setTimeout(function () { dead = 1; cancelAnimationFrame(raf); location.hash = 'lobby'; ov.style.transition = 'opacity .7s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); waking = false; }, 800); }, 1500 * q);
        }
      }
      function toLobby() { if (dead || SEQ) { return; } dead = 1; cancelAnimationFrame(raf); closePn(); location.hash = 'lobby'; ov.style.transition = 'opacity .6s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); waking = false; }, 700); }
      function bedSeq() {
        if (SEQ) { return; } closePn(); SEQ = 1; cv.style.transition = ''; btn.disabled = true; var lines = ['Don’t fall asleep.'], k = 0, sp = calm ? 400 : 2700;
        function step() {
          if (dead) { return; } seqEl.classList.remove('on');
          setTimeout(function () {
            if (k >= lines.length) { return; } seqEl.textContent = lines[k]; seqEl.classList.add('on');
            if (!calm) { cv.style.transitionDuration = '3.6s'; cv.style.transformOrigin = '50% 52%'; cv.style.transform = 'scale(2.8)'; }
            whiteEl.style.transitionDuration = calm ? '.2s' : '2.4s'; setTimeout(function () { whiteEl.style.opacity = '.85'; }, calm ? 50 : 1500); setTimeout(function () { dead = 1; cancelAnimationFrame(raf); enter(); }, calm ? 500 : 3900);
            k++;
          }, calm ? 20 : 300);
        }
        hint.textContent = ''; me.tx = 400; me.ty = 372; want = null; setTimeout(step, calm ? 100 : 1400);
      }
      /* static scene painted once */
      var bgc = document.createElement('canvas'); bgc.width = 800; bgc.height = 470; (function () {
        var o = bgc.getContext('2d'), i, g;
        g = o.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#171d2a'); g.addColorStop(1, '#0c1018'); o.fillStyle = g; o.fillRect(0, 0, 800, 470);
        for (i = 0; i < 40; i++) { o.fillStyle = 'rgba(216,178,90,.10)'; o.fillRect(i * 20 + 9, 0, 1.5, 316); }
        o.fillStyle = '#05070b'; o.fillRect(0, 0, 800, 26); o.fillStyle = GOLD; o.fillRect(0, 26, 800, 3);
        o.strokeStyle = GOLD; o.lineWidth = 1.2; for (i = 0; i < 17; i++) { var cx = 24 + i * 47; o.globalAlpha = .75; o.beginPath(); o.arc(cx, 26, 20, Math.PI, 0); o.stroke(); o.beginPath(); o.arc(cx, 26, 11, Math.PI, 0); o.moveTo(cx, 26); o.lineTo(cx, 8); o.stroke(); } o.globalAlpha = 1;
        var sk = o.createLinearGradient(0, 40, 0, 300); sk.addColorStop(0, '#1f1750'); sk.addColorStop(.5, '#a24a70'); sk.addColorStop(.85, '#ff9a5c'); sk.addColorStop(1, '#ffc783'); o.fillStyle = sk; o.fillRect(90, 40, 620, 260);
        o.fillStyle = 'rgba(255,214,150,.9)'; o.beginPath(); o.arc(255, 292, 26, Math.PI, 0); o.fill(); o.fillStyle = 'rgba(255,230,190,.18)'; o.beginPath(); o.arc(255, 292, 70, Math.PI, 0); o.fill();
        for (i = 0; i < 50; i++) { o.fillStyle = 'rgba(255,255,255,' + (.2 + rnd(i) * .4) + ')'; o.fillRect(94 + rnd(i + 3) * 612, 44 + rnd(i + 8) * 70, 1.4, 1.4); }
        o.fillStyle = 'rgba(255,170,150,.35)'; for (i = 0; i < 4; i++) { o.fillRect(120 + i * 130 + rnd(i) * 30, 130 + i * 18, 150, 5); }
        o.fillStyle = '#8a3f6e'; var px = 90; while (px < 710) { var w = 18 + rnd(px) * 26, h = 50 + rnd(px + 2) * 70; o.fillRect(px, 300 - h, w, h); px += w + 2; }
        px = 90; while (px < 710) { var w2 = 22 + rnd(px + 9) * 34, h2 = 70 + rnd(px + 5) * 120; o.fillStyle = '#34163f'; o.fillRect(px, 300 - h2, w2, h2); o.fillStyle = 'rgba(255,154,98,.5)'; o.fillRect(px, 300 - h2, 1.5, h2); o.fillStyle = '#34163f'; o.fillRect(px + w2 / 2 - 1, 300 - h2 - 14 - rnd(px) * 14, 2, 22); for (var r = 0; r < h2 / 11 - 1; r++) { for (var q = 0; q < 3; q++) { if ((r * 5 + q * 3 + (px | 0)) % 4) { o.fillStyle = 'rgba(255,214,138,' + (.45 + rnd(r * 7 + q + px) * .4) + ')'; o.fillRect(px + 4 + q * (w2 - 8) / 3, 300 - h2 + 8 + r * 11, 3, 5); } } } px += w2 + 14 + rnd(px) * 20; }
        /* a balcony rail just beyond the glass: posts, top rail and a dark ledge */
        o.fillStyle = 'rgba(10,8,16,.55)'; o.fillRect(90, 296, 620, 4); o.fillStyle = 'rgba(210,205,225,.8)'; for (px = 92; px < 710; px += 13) { o.fillRect(px, 238, 3, 58); } o.fillStyle = '#cfc8da'; o.fillRect(90, 232, 620, 6); o.fillStyle = 'rgba(255,255,255,.5)'; o.fillRect(90, 233, 620, 1.5); o.fillStyle = 'rgba(0,0,0,.35)'; o.fillRect(90, 238, 620, 2);
        o.fillStyle = 'rgba(255,255,255,.07)'; o.beginPath(); o.moveTo(90, 40); o.lineTo(250, 40); o.lineTo(130, 300); o.lineTo(90, 300); o.fill();
        o.fillStyle = GOLD; o.fillRect(294, 40, 6, 260); o.fillRect(500, 40, 6, 260); o.fillRect(84, 34, 632, 8); o.fillRect(84, 34, 8, 278); o.fillRect(708, 34, 8, 278); o.fillRect(84, 300, 632, 12); o.fillStyle = GOLD2; o.fillRect(84, 312, 632, 3);
        o.strokeStyle = GOLD; o.lineWidth = 2; [[90, 294], [300, 500], [506, 710]].forEach(function (p) { var m = (p[0] + p[1]) / 2; o.beginPath(); o.moveTo(p[0], 64); o.lineTo(m - 30, 64); o.lineTo(m - 22, 52); o.lineTo(m + 22, 52); o.lineTo(m + 30, 64); o.lineTo(p[1], 64); o.stroke(); });
        /* the glass door to the balcony, behind the piano */
        o.strokeStyle = GOLD; o.lineWidth = 3; o.strokeRect(560, 74, 100, 226); o.beginPath(); o.moveTo(610, 74); o.lineTo(610, 300); o.moveTo(560, 124); o.lineTo(660, 124); o.stroke(); o.fillStyle = 'rgba(255,255,255,.1)'; o.fillRect(562, 76, 46, 222); o.fillStyle = GOLD; o.fillRect(601, 188, 4, 24); o.fillRect(615, 188, 4, 24); o.fillStyle = '#ffe9a8'; o.font = '700 8px "IBM Plex Mono",monospace'; o.textAlign = 'center'; o.fillText('BALCONY', 610, 68); o.textAlign = 'left';
        var dg = o.createLinearGradient(0, 0, 80, 0); dg.addColorStop(0, '#3a0b16'); dg.addColorStop(.5, '#7a1c2c'); dg.addColorStop(1, '#3a0b16'); o.fillStyle = dg; o.fillRect(0, 30, 56, 284);
        o.strokeStyle = 'rgba(0,0,0,.35)'; o.lineWidth = 1.5; for (i = 0; i < 4; i++) { o.beginPath(); o.moveTo(8 + i * 13, 32); o.lineTo(8 + i * 13, 312); o.stroke(); }
        /* exit door on the right wall, with a painting of the lobby above it */
        o.fillStyle = '#0a0e15'; o.fillRect(722, 30, 78, 286); o.fillStyle = GOLD; o.fillRect(734, 84, 58, 232); o.fillStyle = '#2a1a12'; o.fillRect(738, 88, 50, 228); o.strokeStyle = GOLD2; o.lineWidth = 1.5; o.strokeRect(744, 98, 38, 90); o.strokeRect(744, 198, 38, 100); o.fillStyle = GOLD; o.beginPath(); o.arc(780, 210, 3, 0, 7); o.fill();
        /* a painting of the lobby above the door */
        (function () { var x = 730, y = 38, w = 68, h = 40; o.fillStyle = '#6a4a18'; o.fillRect(x - 3, y - 3, w + 6, h + 6); o.fillStyle = GOLD; o.fillRect(x - 1, y - 1, w + 2, h + 2); o.save(); o.beginPath(); o.rect(x + 2, y + 2, w - 4, h - 4); o.clip();
          var pg = o.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, '#3a1f2a'); pg.addColorStop(.6, '#b86a3a'); pg.addColorStop(1, '#e8b870'); o.fillStyle = pg; o.fillRect(x, y, w, h);
          o.fillStyle = '#f0e2c0'; o.fillRect(x, y + h - 12, w, 12); o.fillStyle = 'rgba(0,0,0,.18)'; for (var k = 0; k < 6; k++) { o.fillRect(x + k * 12, y + h - 12, 6, 12); }
          o.fillStyle = '#2a1a12'; o.fillRect(x + 28, y + 12, 12, 16); o.fillStyle = GOLD; o.fillRect(x + 33, y + 12, 1, 16);
          o.fillStyle = '#e8d8a8'; o.fillRect(x + 6, y + 6, 5, h - 18); o.fillRect(x + w - 11, y + 6, 5, h - 18);
          o.fillStyle = '#5a3a22'; o.fillRect(x + 14, y + h - 18, 40, 6); o.fillStyle = '#1b1f33'; o.fillRect(x + 30, y + h - 28, 6, 10);
          o.fillStyle = '#ffe9a8'; o.beginPath(); o.arc(x + 34, y + 7, 3, 0, 7); o.fill(); var cg = o.createRadialGradient(x + 34, y + 7, 1, x + 34, y + 7, 18); cg.addColorStop(0, 'rgba(255,230,160,.8)'); cg.addColorStop(1, 'rgba(255,230,160,0)'); o.fillStyle = cg; o.fillRect(x + 12, y, 44, 26); o.restore(); })();
        var fg = o.createLinearGradient(0, 315, 0, 470); fg.addColorStop(0, '#14171e'); fg.addColorStop(1, '#07080c'); o.fillStyle = fg; o.fillRect(0, 315, 800, 155);
        o.fillStyle = 'rgba(255,170,100,.13)'; o.beginPath(); o.moveTo(90, 315); o.lineTo(710, 315); o.lineTo(780, 470); o.lineTo(20, 470); o.fill();
        o.strokeStyle = 'rgba(216,178,90,.22)'; o.lineWidth = 1.4; for (i = -8; i < 17; i++) { o.beginPath(); o.moveTo(400 + (i - 4) * 42, 315); o.lineTo(400 + (i - 4) * 110, 470); o.stroke(); } for (i = 0; i < 4; i++) { var yy = 315 + Math.pow(i / 4, 1.6) * 155 + 10; o.beginPath(); o.moveTo(0, yy); o.lineTo(800, yy); o.stroke(); }
        o.fillStyle = GOLD; o.fillRect(0, 315, 800, 3);
        o.fillStyle = '#5a0f20'; o.beginPath(); o.ellipse(400, 420, 250, 40, 0, 0, 7); o.fill(); o.strokeStyle = GOLD; o.lineWidth = 3; o.stroke(); o.strokeStyle = 'rgba(216,178,90,.55)'; o.lineWidth = 1.5; o.beginPath(); o.ellipse(400, 420, 214, 31, 0, 0, 7); o.stroke();
        /* TV console (half size) */
        o.save(); o.translate(TX, TY + 62); o.scale(.5, .5); o.translate(-TX, -(TY + 62)); o.fillStyle = '#0a0a0e'; o.fillRect(TX - 120, TY + 66, 240, 22); o.fillStyle = GOLD; o.fillRect(TX - 124, TY + 62, 248, 4); o.fillRect(TX - 112, TY + 88, 6, 28); o.fillRect(TX + 106, TY + 88, 6, 28); o.restore();
        /* kitchen: tall steel fridge, marble counter with a stove, brass hood */
        var fgr = o.createLinearGradient(14, 0, 88, 0); fgr.addColorStop(0, '#9aa0a8'); fgr.addColorStop(.5, '#e6e9ec'); fgr.addColorStop(1, '#8b9199'); o.fillStyle = fgr; o.fillRect(14, 212, 74, 136); o.strokeStyle = '#2b2c2a'; o.lineWidth = 2; o.strokeRect(14, 212, 74, 136); o.beginPath(); o.moveTo(14, 262); o.lineTo(88, 262); o.stroke(); o.fillStyle = GOLD; o.fillRect(74, 222, 4, 30); o.fillRect(74, 272, 4, 40);
        o.fillStyle = '#0b0d12'; o.fillRect(92, 300, 170, 48); o.fillStyle = '#e8e4da'; o.fillRect(90, 294, 174, 8); o.fillStyle = GOLD; o.fillRect(90, 302, 174, 2);
        o.fillStyle = '#23262c'; o.fillRect(140, 286, 100, 10); o.strokeStyle = '#555'; o.lineWidth = 2; [[160, 291], [220, 291]].forEach(function (b) { o.beginPath(); o.ellipse(b[0], b[1], 14, 3.5, 0, 0, 7); o.stroke(); });
        o.fillStyle = '#c9a24a'; o.beginPath(); o.moveTo(130, 262); o.lineTo(250, 262); o.lineTo(236, 232); o.lineTo(144, 232); o.fill(); o.fillStyle = GOLD2; o.fillRect(188, 214, 14, 20); o.fillStyle = GOLD; for (i = 0; i < 5; i++) { o.fillRect(104 + i * 36, 322, 16, 3); }
        /* nightstand */
        o.fillStyle = '#0a0a0e'; o.fillRect(510, 350, 44, 36); o.fillStyle = GOLD; o.fillRect(506, 346, 52, 5); o.fillRect(514, 386, 5, 10); o.fillRect(545, 386, 5, 10); o.fillStyle = GOLD2; o.fillRect(524, 366, 16, 3);
        /* bed: low gold headboard, teal velvet cover, two pillows */
        o.fillStyle = '#3a1530'; o.beginPath(); o.moveTo(296, 352); o.lineTo(296, 328); o.quadraticCurveTo(400, 304, 504, 328); o.lineTo(504, 352); o.fill(); o.strokeStyle = GOLD; o.lineWidth = 2.5; o.stroke(); for (i = 0; i < 6; i++) { o.beginPath(); o.moveTo(400, 352); o.lineTo(310 + i * 36, 332 + Math.abs(i - 2.5) * 5); o.stroke(); }
        o.fillStyle = '#efe5cc'; o.fillRect(316, 342, 66, 22); o.fillRect(418, 342, 66, 22); o.fillStyle = '#12404a'; o.fillRect(296, 360, 208, 50); o.fillStyle = '#1b5d6a'; o.fillRect(296, 360, 208, 10); o.fillStyle = GOLD; o.fillRect(296, 404, 208, 5);
        /* grand piano */
        o.fillStyle = '#05060a'; o.beginPath(); o.moveTo(588, 346); o.lineTo(588, 300); o.quadraticCurveTo(600, 268, 690, 266); o.lineTo(786, 280); o.quadraticCurveTo(792, 312, 770, 346); o.closePath(); o.fill(); o.strokeStyle = GOLD; o.lineWidth = 1.6; o.stroke();
        o.fillStyle = '#10121a'; o.beginPath(); o.moveTo(600, 300); o.lineTo(700, 270); o.lineTo(780, 284); o.lineTo(700, 300); o.closePath(); o.fill();
        o.strokeStyle = '#333'; o.lineWidth = 3; o.beginPath(); o.moveTo(652, 268); o.lineTo(690, 232); o.stroke();
        o.fillStyle = '#f5f1e6'; o.fillRect(596, 326, 160, 18); o.fillStyle = '#05060a'; for (i = 0; i < 20; i++) { if (i % 7 !== 2 && i % 7 !== 6) { o.fillRect(600 + i * 7.6, 326, 4, 11); } } o.fillStyle = GOLD; o.fillRect(592, 322, 168, 3);
        o.fillStyle = '#05060a'; o.fillRect(594, 344, 8, 24); o.fillRect(752, 344, 8, 24); o.fillRect(630, 362, 80, 8); o.fillStyle = '#4a1022'; o.fillRect(628, 352, 84, 12);
        var cl = o.createLinearGradient(0, 0, 0, 470); cl.addColorStop(0, 'rgba(0,0,0,0)'); cl.addColorStop(1, 'rgba(0,0,0,.35)'); o.fillStyle = cl; o.fillRect(0, 0, 800, 470);
      })();
      function frame(now) {
        if (dead) { return; } var t = (now - t0) / 1000;
        var tv = t < 1.2 ? 0 : t < 2.6 ? (rnd(Math.floor(t * 18)) > .55 ? 1 : 0) : 1; on = tv;
        var dx = me.tx - me.x, dy = me.ty - me.y, d = Math.hypot(dx, dy); if (d > 2) { var sp = 2.8; me.x += dx / d * Math.min(sp, d); me.y += dy / d * Math.min(sp * .55, d); }
        else if (want) { var w = want; want = null; if (w.f) { w.f(); } }
        c.drawImage(bgc, 0, 0);
        if (cook > 0) { cook -= .02; c.fillStyle = 'rgba(255,120,40,' + (.4 + .3 * Math.sin(t * 18)) + ')'; c.beginPath(); c.ellipse(160, 291, 12, 3, 0, 0, 7); c.ellipse(220, 291, 12, 3, 0, 0, 7); c.fill(); }
        /* the static TV, in front of the windows */
        c.save(); c.translate(TX, TY + 62); c.scale(.5, .5); c.translate(-TX, -(TY + 62)); c.fillStyle = '#26211f'; c.beginPath(); c.roundRect ? c.roundRect(TX - 100, TY - 66, 200, 130, 14) : c.rect(TX - 100, TY - 66, 200, 130); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); c.fillStyle = '#16120f'; c.fillRect(TX - 88, TY - 54, 138, 104);
        c.strokeStyle = '#3a342f'; c.lineWidth = 3; c.beginPath(); c.moveTo(TX, TY - 66); c.lineTo(TX - 42, TY - 118); c.moveTo(TX, TY - 66); c.lineTo(TX + 40, TY - 120); c.stroke();
        c.fillStyle = '#3a342f'; c.beginPath(); c.arc(TX + 74, TY - 22, 10, 0, 7); c.arc(TX + 74, TY + 12, 10, 0, 7); c.fill();
        var sx = TX - 82, sy = TY - 48, sw = 126, sh = 92;
        if (on) {
          for (var yy = 0; yy < sh; yy += 3) { for (var xx = 0; xx < sw; xx += 3) { var v = rnd(xx * 7 + yy * 13 + Math.floor(t * 30) * 3.7); c.fillStyle = 'rgb(' + (v * 200 | 0) + ',' + (v * 215 | 0) + ',' + (v * 225 | 0) + ')'; c.fillRect(sx + xx, sy + yy, 3, 3); } }
          c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(sx + sw / 2 - 16, sy + sh / 2 - 7, 32, 14); c.fillStyle = '#ffd34a'; c.font = 'bold 9px monospace'; c.textAlign = 'center'; c.fillText('RABBIT', sx + sw / 2, sy + sh / 2 + 3); c.textAlign = 'left';
          var rg = c.createRadialGradient(TX - 20, TY, 10, TX - 20, TY, 340); rg.addColorStop(0, 'rgba(150,190,255,' + (.30 + .1 * rnd(Math.floor(t * 20))) + ')'); rg.addColorStop(1, 'rgba(60,70,140,0)'); c.fillStyle = rg; c.fillRect(0, 0, 800, 470);
        }
        c.restore();
        /* lamp on the nightstand */
        c.fillStyle = '#c9a24a'; c.fillRect(531, 330, 4, 18); c.fillStyle = lamp ? '#ffe9a8' : '#8a7a58'; c.beginPath(); c.moveTo(520, 332); c.lineTo(546, 332); c.lineTo(541, 312); c.lineTo(525, 312); c.fill();
        if (lamp) { var lg = c.createRadialGradient(533, 322, 4, 533, 322, 110); lg.addColorStop(0, 'rgba(255,214,130,.35)'); lg.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = lg; c.fillRect(420, 220, 220, 200); }
        c.fillStyle = '#6a1a2a'; c.fillRect(509, 342, 20, 6); c.fillStyle = GOLD; c.fillRect(509, 342, 20, 1.5);
        /* you, from behind */
        if (false) { var sc = .75 + (me.y - 330) / 300 * .5, px = me.x, py = me.y; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(px, py + 2, 24 * sc, 6 * sc, 0, 0, 7); c.fill();
        c.fillStyle = '#1b2230'; c.fillRect(px - 14 * sc, py - 34 * sc, 11 * sc, 34 * sc); c.fillRect(px + 3 * sc, py - 34 * sc, 11 * sc, 34 * sc);
        c.fillStyle = '#9b2a3a'; c.beginPath(); c.moveTo(px - 20 * sc, py - 34 * sc); c.lineTo(px - 16 * sc, py - 82 * sc); c.lineTo(px + 16 * sc, py - 82 * sc); c.lineTo(px + 20 * sc, py - 34 * sc); c.fill();
        c.fillStyle = '#d9a98a'; c.beginPath(); c.arc(px, py - 94 * sc, 12 * sc, 0, 7); c.fill(); c.fillStyle = '#2b1a10'; c.beginPath(); c.arc(px, py - 97 * sc, 12.5 * sc, Math.PI * .9, Math.PI * 2.1); c.fill(); }
        var vg = c.createRadialGradient(400, 235, 220, 400, 235, 560); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, 800, 470);
        raf = requestAnimationFrame(frame);
      }
      cv.addEventListener('click', function (e) {
        if (SEQ || panelOpen) { return; }
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 800, y = (e.clientY - r.top) / r.height * 470;
        if (x > TX - 64 && x < TX + 64 && y > TY - 34 && y < TY + 100) { flash('Static hisses on the little TV. Lay on the bed to watch it properly.'); return; }
        for (var k = 0; k < SPOTS.length; k++) { var s = SPOTS[k], b = s.b; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) { if (s.now || s.id === 'bed') { s.f(); return; } look(s); return; } }
      });
      box.querySelector('.rb-sr').addEventListener('click', toLobby);
      btn.addEventListener('click', function () { if (!SEQ) { bedSeq(); } });
      raf = requestAnimationFrame(frame); cleanups.push(function () { dead = 1; cancelAnimationFrame(raf); clearTimeout(hintT); });
    }
    function penthouse() {
      var ov = document.createElement('div'); ov.className = 'rb-ov'; document.body.appendChild(ov); waking = true;
      spookyRoom(ov, function () { try { sessionStorage.setItem('sam-tv', '1'); } catch (e) { } location.hash = 'rabbithole'; ov.style.transition = 'opacity .8s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); waking = false; }, 900); });
    }
    function wake() {
      var ov = document.createElement('div'); ov.className = 'rb-ov'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<div class="rb-term" data-term></div><div class="rb-lid rb-lt"></div><div class="rb-lid rb-lb"></div><button type="button" class="rb-skip">Skip</button>'; document.body.appendChild(ov);
      waking = true; var term = ov.querySelector('[data-term]'), done = false, ctx = null;
      function chime(f, v, d) { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(ctx.destination); var t = ctx.currentTime; g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + (d || .5)); o.start(t); o.stop(t + (d || .5) + .05); } catch (e) { } }
      function toTV() {
        if (done) { return; } done = true; ov.classList.add('quick', 'shut');
        setTimeout(function () { term.classList.remove('on'); ov.classList.remove('shut'); ov.querySelector('.rb-skip').remove(); spookyRoom(ov, function () { try { sessionStorage.setItem('sam-tv', '1'); } catch (e) { } location.hash = 'rabbithole'; ov.style.transition = 'opacity .8s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); waking = false; }, 900); }); }, calm ? 30 : 600);
      }
      ov.querySelector('.rb-skip').addEventListener('click', toTV);
      var lines = ['Signal received.', 'Field desk online.', 'Extraction from rabbit hole complete.'];
      function type(n) {
        if (n >= lines.length) { return; } var p = document.createElement('p'); term.appendChild(p); var cur = document.createElement('span'); cur.className = 'cur'; var i = 0, txt = lines[n];
        var iv = setInterval(function () { i++; p.textContent = txt.slice(0, i); p.appendChild(cur); if (i >= txt.length) { clearInterval(iv); if (n === lines.length - 1) { T(function () { cur.remove(); chime(880, .25, .6); T(function () { chime(660, .25, .8); }, 320); T(toTV, 1800); }, 700); } else { cur.remove(); T(function () { type(n + 1); }, calm ? 200 : 1100); } } }, calm ? 5 : 70);
        cleanups.push(function () { clearInterval(iv); });
      }
      requestAnimationFrame(function () { ov.classList.add('blur'); });
      T(function () { ov.classList.add('shut'); }, calm ? 100 : 2300);
      T(function () { term.classList.add('on'); ov.classList.remove('shut'); type(0); }, calm ? 300 : 3800);
    }
    function updateBtns() { bDrink.disabled = glass.vol < 12 || !!an; bOffer.disabled = glass.vol < 12 || !!an || waking; bOffer.style.outline = (!bOffer.disabled && glass.vol >= CAP - .05) ? '3px solid #ffd34a' : ''; }
    function offer() {
      if (an || waking) { return; } an = { st: 'slide', t: 0, v0: glass.vol, a0: glass.ab.slice() }; bDrink.disabled = true; bOffer.disabled = true; focusLiq = null; hint.textContent = 'You slide the full glass down the bar to the bartender.'; showB(true); who.textContent = YOU; clearInterval(typing); showCard(null); say.textContent = 'The glass is full. You slide it down the bar and offer it to the bartender.'; ch.innerHTML = ''; inConv = true;
    }
    /* Real tip jar: $1 through a hosted payment page (no card details are ever typed on this site). Replace TIP_URL with the live payment link before launch. */
    var TIP_URL = 'https://example.com/tip-link-bartender-1-dollar';
    function tipChoice() { return { t: 'Leave a tip', go: tipAsk }; }
    /* the amount is typed here; the payment itself happens on the hosted page (no card details are ever typed on this site) */
    function tipAsk() {
      var f = document.createElement('form'); f.className = 'rb-tipf'; f.noValidate = true;
      f.innerHTML = '<label>Tip amount <span class="tp-d">$<input type="number" inputmode="decimal" min="1" max="500" step="0.01" value="5" data-amt aria-label="Tip amount in dollars"></span></label><span class="tp-q"><button type="button" class="btn alt" data-q="3">$3</button><button type="button" class="btn alt" data-q="5">$5</button><button type="button" class="btn alt" data-q="10">$10</button></span><button type="submit" class="btn">Continue to secure payment</button><span class="tp-m" data-m role="status"></span>';
      var amt = f.querySelector('[data-amt]'), msg = f.querySelector('[data-m]');
      f.querySelectorAll('[data-q]').forEach(function (q) { q.addEventListener('click', function () { amt.value = q.getAttribute('data-q'); }); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var v = Math.round(parseFloat(amt.value) * 100) / 100;
        if (!(v >= 1 && v <= 500)) { msg.textContent = 'Enter an amount from $1 to $500.'; return; }
        if (/example\.com/.test(TIP_URL)) { line(BAR, 'Thank you. A $' + v.toFixed(2) + ' tip is very kind. The payment page opens very soon, so hold onto that for me.', [], null, 0); return; }
        line(BAR, 'A $' + v.toFixed(2) + ' tip. Thank you. It goes to the site owner, not a real bartender. The payment page opens in a new tab. You will confirm the amount there, and your card details never touch this site.', [{ html: 'Pay $' + v.toFixed(2) + ' securely &#8599;', href: TIP_URL + (TIP_URL.indexOf('?') < 0 ? '?' : '&') + 'amount=' + v.toFixed(2) }], null, 0);
      });
      line(BAR, 'Are you liking the site? Leave a tip to let us know. Any amount helps, you choose.', [{ el: f }], null, 0);
    }
    function tipJar() {
      if (an || waking) { return; } var C = window.Coin;
      if (C && C.held) {
        C.held = false; C.credit = false; document.documentElement.classList.remove('has-coin'); try { sessionStorage.setItem('sam-coin', ''); } catch (e) { } jarCoin = { t: 0 };
        clearInterval(typing); talking = false; ch.innerHTML = ''; showCard(null); inConv = true; showB(true); who.textContent = BAR; say.textContent = 'You drop the gold coin in the tip jar. It clinks. The bartender grins and tosses you an apron: "Shift starts now. Four bars, thirsty guests."'; T(function () { location.hash = 'barkeep'; }, calm ? 200 : 1900);
      } else { line(BAR, 'Are you liking the site? Leave a tip to let us know. And if you ever find a gold coin hidden in the Shop, bring it back and drop it in the jar for a bartending shift.', [tipChoice()], null, 0); }
    }
    function addLiquid(l, dv) { glass.vol = Math.min(CAP, glass.vol + dv); for (var i = 0; i < 3; i++) { glass.ab[i] += l.ab[i] * dv; } glass.last = l; glass.ripple = 1; }
    function pourTest(i, vol) { var l = LIQ[i]; while (vol > 0) { var d = Math.min(vol, 2); addLiquid(l, d); vol -= d; } updateBtns(); }
    function emptyGlass() { if (an) { return; } glass.vol = 0; glass.ab = [0, 0, 0]; updateBtns(); hint.textContent = 'Glass emptied. Pour a fresh mix.'; }

    /* ---------- live drawing ---------- */
    function mouthOf(b) { var th = b.tilt, H0 = 42; return { x: b.x + H0 * Math.sin(th), y: b.y - H0 * Math.cos(th) }; }
    function drawBottle(b, t) {
      var l = b.l, x = b.x, y = b.y;
      c.save(); c.translate(x, y); c.rotate(b.tilt); bottlePath(c); c.save(); c.clip();
      var gl = c.createLinearGradient(-13, 0, 13, 0); gl.addColorStop(0, 'rgba(210,225,235,.5)'); gl.addColorStop(.5, 'rgba(230,240,248,.35)'); gl.addColorStop(1, 'rgba(160,180,195,.5)'); c.fillStyle = gl; c.fillRect(-14, -44, 28, 90);
      var lv = l.clear ? 'rgba(220,240,250,.55)' : null, lg = c.createLinearGradient(-13, 0, 13, 0); lg.addColorStop(0, rgb(l.c, .45)); lg.addColorStop(.35, rgb(l.c, 1.08)); lg.addColorStop(1, rgb(l.c, .55)); c.fillStyle = lv || lg; c.fillRect(-14, -14, 28, 58);
      c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(0, -14, 12, 2.2, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(245,235,205,.95)'; c.fillRect(-13, 4, 26, 30); c.save(); c.translate(0, 14); vegIcon(c, l.v); c.restore(); c.fillStyle = INK; c.font = '700 5.5px monospace'; c.textAlign = 'center'; c.fillText(l.k.toUpperCase(), 0, 27); c.fillStyle = rgb(l.c, .95); c.fillRect(-10, 29.5, 20, 2.5);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-9, -16, 3, 52); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(6, -14, 2, 50); c.restore();
      c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1; bottlePath(c); c.stroke(); c.fillStyle = '#c9a24a'; c.fillRect(-5, -46, 10, 5); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-4, -46, 2, 5); c.restore();
    }
    function drawBottleShadow(b) {
      var h = Math.max(0, COUNTER_Y - (b.y + 42)), lift = Math.min(1, -h / 120); var lx = nearLamp(b.x), sk = -(b.x - lx) / 240;
      c.save(); c.globalAlpha = 1 - Math.min(.6, -h / 220); c.fillStyle = 'rgba(6,2,8,.35)'; c.beginPath(); c.ellipse(b.x + 2 + (-h) * .12 * (b.x < lx ? -1 : 1), COUNTER_Y + 4 + (-h) * .05, 13 * (1 + (-h) / 200) + Math.abs(Math.sin(b.tilt)) * 10, 3.8, 0, 0, 7); c.fill(); c.restore();
      if (Math.abs(b.tilt) < .3 && h > -6) { shadowOf(c, b.x, COUNTER_Y + 3, function () { c.translate(0, -42); bottlePath(c); c.fill(); }, .33); }
    }
    function drawReflect(b) { if (b.y + 42 < COUNTER_Y - 4) { return; } c.save(); c.beginPath(); c.rect(0, 318, W, 40); c.clip(); c.globalAlpha = .13; c.translate(b.x, COUNTER_Y + 2); c.scale(1, -.55); c.translate(0, -42); c.fillStyle = rgb(b.l.c, .9); bottlePath(c); c.fill(); c.restore(); }
    function drawGlass(t, active) {
      var gx = gpos.x, gb = GB - gpos.y; c.save();
      shadowOf(c, gx, GB + 2, function () { c.translate(0, -62); c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.lineTo(17, 62); c.lineTo(-17, 62); c.closePath(); c.fill(); }, .3);
      var col = mixRGB(glass), tn = tint(glass), lvlH = 50 * glass.vol / CAP;
      /* caustic of the drink on the counter */
      if (glass.vol > 0) { var lx = nearLamp(gx), dir = gx > lx ? 1 : -1; c.save(); c.globalAlpha = .28 * Math.max(.2, tn); c.fillStyle = rgb(col, 1); c.beginPath(); c.ellipse(gx + dir * 26, GB + 5, 16, 3.2, 0, 0, 7); c.fill(); c.restore(); }
      /* back rim and body */
      c.fillStyle = 'rgba(150,175,190,.25)'; c.beginPath(); c.ellipse(gx, gb - 62, 22, 5, 0, 0, 7); c.fill();
      c.save(); c.beginPath(); c.moveTo(gx - 22, gb - 62); c.lineTo(gx + 22, gb - 62); c.lineTo(gx + 17, gb - 2); c.lineTo(gx - 17, gb - 2); c.closePath(); c.clip();
      var bgl = c.createLinearGradient(gx - 22, 0, gx + 22, 0); bgl.addColorStop(0, 'rgba(200,225,240,.35)'); bgl.addColorStop(.5, 'rgba(240,250,255,.12)'); bgl.addColorStop(1, 'rgba(170,195,210,.3)'); c.fillStyle = bgl; c.fillRect(gx - 24, gb - 64, 48, 64);
      if (glass.vol > 0) { var top = gb - 5 - lvlH, lq = c.createLinearGradient(gx - 17, 0, gx + 17, 0); lq.addColorStop(0, rgb(col, .55)); lq.addColorStop(.3, rgb(col, 1.1)); lq.addColorStop(1, rgb(col, .6)); c.globalAlpha = .4 + .5 * tn; c.fillStyle = lq; c.fillRect(gx - 24, top, 48, lvlH + 4); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,' + (.18 + glass.ripple * .15) + ')'; c.beginPath(); c.ellipse(gx, top, 19 - (50 - lvlH) * .06, 3.4 + glass.ripple * .8, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = .8; c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(gx - 15, gb - 58, 3.5, 50); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(gx + 9, gb - 56, 2, 46); c.restore();
      c.fillStyle = 'rgba(210,230,240,.28)'; c.beginPath(); c.ellipse(gx, gb - 2, 17, 4, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(235,248,255,.7)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(gx - 22, gb - 62); c.lineTo(gx - 17, gb - 2); c.lineTo(gx + 17, gb - 2); c.lineTo(gx + 22, gb - 62); c.stroke(); c.beginPath(); c.ellipse(gx, gb - 62, 22, 5, 0, 0, 7); c.stroke();
      if (an && an.st === 'drain' && glass.vol > 0) { c.strokeStyle = rgb(col, 1); c.globalAlpha = .8; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx + 20, gb - 62); c.lineTo(gx + 26, gb - 30); c.stroke(); c.globalAlpha = 1; }
      if (active) { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,211,74,' + (.6 + .3 * Math.sin(t * 5)) + ')'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(gx, gb - 84, 30, 8, 0, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd34a'; c.font = '700 9px monospace'; c.textAlign = 'center'; c.fillText('POUR HERE', gx, gb - 98); }
      c.restore();
    }
    /* gaze: follows the cursor while idle; while he is talking he turns back to face the guest */
    var gz = { x: 0, y: 0 };
    function updateGaze() { var facing = talking || inConv, tx = facing ? 0 : Math.max(-1, Math.min(1, (mouse.x - 232) / 380)), ty = facing ? 0 : Math.max(-1, Math.min(1, (mouse.y - 196) / 220)); gz.x += (tx - gz.x) * .14; gz.y += (ty - gz.y) * .14; }
    var RB = null;
    function drawBartender(t) {
      updateGaze();
      if (window.RealBartender) {
        RB = RB || window.RealBartender.make(); var bxr = 232;
        RB.draw(c, bxr, 338, .95, t, { gx: gz.x, gy: gz.y, talking: talking });
        if (hover === 'sign') { c.save(); c.setLineDash([6, 4]); c.strokeStyle = 'rgba(255,211,74,.95)'; c.lineWidth = 2; c.strokeRect(40, 17, 152, 40); c.restore(); }
        if (hover === 'bar' && !inConv) { c.strokeStyle = 'rgba(255,211,74,.8)'; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); c.ellipse(bxr, 252, 70, 82, 0, 0, 7); c.stroke(); c.setLineDash([]); }
        return;
      }
      var bx = 232, by = 0, headTilt = Math.max(-.12, Math.min(.12, (gz.x * .12))), br = Math.sin(t * 1.6) * 1.2, wipe = Math.sin(t * 3) * 7, mouth = talking ? Math.abs(Math.sin(t * 14)) * 3.2 : 0;
      c.save(); c.translate(bx, 338); c.scale(.97, 1.13); c.translate(-bx, -338); /* taller, leaner build */
      /* wall shadow (lamp at 150 is to his left, so it falls right) */
      c.save(); c.fillStyle = 'rgba(8,3,10,.28)'; c.translate(16, 6); c.beginPath(); c.arc(bx, 184 + br * .3, 24, 0, 7); c.fill(); c.beginPath(); c.moveTo(bx - 52, 218); c.quadraticCurveTo(bx, 202, bx + 52, 218); c.lineTo(bx + 60, 330); c.lineTo(bx - 60, 330); c.closePath(); c.fill(); c.restore();
      /* torso */
      var jg = c.createLinearGradient(bx - 60, 0, bx + 60, 0); jg.addColorStop(0, '#fffdf8'); jg.addColorStop(.45, '#ece7da'); jg.addColorStop(1, '#a9a396'); c.fillStyle = jg; c.beginPath(); c.moveTo(bx - 62, 226 + br); c.quadraticCurveTo(bx, 202 + br, bx + 62, 226 + br); c.lineTo(bx + 18, 340); c.lineTo(bx - 18, 340); c.closePath(); c.fill();
      /* tailored for muscle: capped deltoids, chest and a tapered waist under the white suit */
      [-1, 1].forEach(function (sd) { var dg = c.createRadialGradient(bx + sd * 54, 236 + br, 2, bx + sd * 57, 240 + br, 22); dg.addColorStop(0, '#fffdf8'); dg.addColorStop(1, '#cfc9ba'); c.fillStyle = dg; c.beginPath(); c.ellipse(bx + sd * 56, 240 + br, 15, 21, sd * .25, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.07)'; c.beginPath(); c.ellipse(bx + sd * 22, 262 + br, 24, 17, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(bx + sd * 22, 254 + br, 20, 7, 0, 0, 7); c.fill(); });
      c.fillStyle = '#fbf8f0'; c.beginPath(); c.moveTo(bx - 14, 212 + br); c.lineTo(bx + 14, 212 + br); c.lineTo(bx + 8, 300); c.lineTo(bx - 8, 300); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(bx + 2, 214 + br, 12, 86);
      c.fillStyle = '#d8d3c5'; c.beginPath(); c.moveTo(bx - 14, 212 + br); c.lineTo(bx - 3, 252); c.lineTo(bx - 30, 290); c.lineTo(bx - 40, 232); c.closePath(); c.fill(); c.beginPath(); c.moveTo(bx + 14, 212 + br); c.lineTo(bx + 3, 252); c.lineTo(bx + 30, 290); c.lineTo(bx + 40, 232); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(bx - 54, 222 + br); c.quadraticCurveTo(bx, 204 + br, bx + 54, 222 + br); c.lineTo(bx + 54, 232 + br); c.quadraticCurveTo(bx, 214 + br, bx - 54, 232 + br); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = .8; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(bx - 14, 214 + br); c.lineTo(bx - 40, 232); c.moveTo(bx + 14, 214 + br); c.lineTo(bx + 40, 232); c.stroke(); c.setLineDash([]); c.fillStyle = '#c9c4b4'; for (var bi = 0; bi < 5; bi++) { c.beginPath(); c.arc(bx, 230 + bi * 14, 1.6, 0, 7); c.fill(); } c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx - 8, 236); c.lineTo(bx - 3, 262); c.lineTo(bx - 9, 290); c.stroke();
      c.fillStyle = '#d9376e'; c.beginPath(); c.moveTo(bx, 218 + br); c.lineTo(bx - 10, 213 + br); c.lineTo(bx - 10, 224 + br); c.closePath(); c.fill(); c.beginPath(); c.moveTo(bx, 218 + br); c.lineTo(bx + 10, 213 + br); c.lineTo(bx + 10, 224 + br); c.closePath(); c.fill();
      /* white rabbit logo patch on the jacket */
      c.save(); c.translate(bx + 28, 262 + br); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.beginPath(); c.ellipse(-3, -10, 2.2, 6, -.1, 0, 7); c.ellipse(3.4, -10.5, 2, 5.6, .1, 0, 7); c.fill(); c.fillStyle = '#d9376e'; c.beginPath(); c.arc(-3, -1, 1, 0, 7); c.arc(3, -1, 1, 0, 7); c.fill(); c.restore();
      /* left arm resting on the counter, right arm wiping a glass */
      c.strokeStyle = '#ddd8cb'; c.lineCap = 'round'; c.lineWidth = 23; c.beginPath(); c.moveTo(bx - 50, 228); c.lineTo(bx - 66, 280); c.lineTo(bx - 48, 322); c.stroke(); c.strokeStyle = '#d4a07a'; c.lineWidth = 8; c.beginPath(); c.moveTo(bx - 48, 318); c.lineTo(bx - 44, 328); c.stroke();
      c.strokeStyle = '#ddd8cb'; c.lineWidth = 23; c.beginPath(); c.moveTo(bx + 50, 228); c.lineTo(bx + 70, 274); c.lineTo(bx + 44 + wipe * .4, 292); c.stroke(); var hx = bx + 42 + wipe * .5, hy = 286; c.fillStyle = '#d4a07a'; c.beginPath(); c.arc(hx, hy, 7, 0, 7); c.fill();
      c.fillStyle = 'rgba(210,230,240,.65)'; c.beginPath(); c.moveTo(hx - 9, hy - 18); c.lineTo(hx + 9, hy - 18); c.lineTo(hx + 6, hy + 8); c.lineTo(hx - 6, hy + 8); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#e8e3d4'; c.beginPath(); c.arc(hx + 2, hy - 2, 7, 0, 7); c.fill(); c.fillStyle = '#c0c4cc'; c.fillRect(hx + 4, hy + 6, 8, 3); c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 8, hy + 7.5, 2.2, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(hx + 4, hy, 5, 0, 7); c.fill();
      /* head */
      c.save(); c.translate(bx + gz.x * 5, 196 + br * .6 + gz.y * 3); c.rotate(headTilt); var hg = c.createRadialGradient(-6, -8, 3, 0, 0, 28); hg.addColorStop(0, '#e6b890'); hg.addColorStop(1, '#a8724a'); c.fillStyle = '#c28c64'; c.fillRect(-7, 12, 14, 12); c.fillStyle = hg; c.beginPath(); c.ellipse(0, 0, 21, 25, 0, 0, 7); c.fill();
      c.fillStyle = '#241812'; c.beginPath(); c.moveTo(-22, -3); c.quadraticCurveTo(-24, -28, 0, -29); c.quadraticCurveTo(24, -28, 22, -3); c.quadraticCurveTo(14, -16, 0, -15); c.quadraticCurveTo(-14, -16, -22, -3); c.fill();
      var sti;
      c.fillStyle = '#a8724a'; c.beginPath(); c.ellipse(-21, 2, 3.6, 6, 0, 0, 7); c.ellipse(21, 2, 3.6, 6, 0, 0, 7); c.fill(); c.strokeStyle = '#241812'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-17, -9); c.quadraticCurveTo(-10, -12, -4, -9); c.moveTo(4, -9); c.quadraticCurveTo(10, -12, 17, -9); c.stroke(); c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(-2, 9, 5, 2.4, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(20,12,8,.7)'; c.lineWidth = .8; for (sti = 0; sti < 14; sti++) { c.beginPath(); c.moveTo(-19 + sti * 3, -16); c.quadraticCurveTo(-19 + sti * 3, -22, -17 + sti * 3, -25); c.stroke(); }
      var sgl = c.createLinearGradient(-17, -7, 17, 6); sgl.addColorStop(0, '#2a2e3c'); sgl.addColorStop(1, '#05060a'); c.fillStyle = sgl; c.beginPath(); c.arc(-9.5, -1, 7, 0, 7); c.arc(9.5, -1, 7, 0, 7); c.fill(); c.strokeStyle = '#d4af5a'; c.lineWidth = 1.7; c.beginPath(); c.arc(-9.5, -1, 7, 0, 7); c.moveTo(16.5, -1); c.arc(9.5, -1, 7, 0, 7); c.moveTo(-2.5, -2); c.quadraticCurveTo(0, -4, 2.5, -2); c.moveTo(-16.5, -2); c.lineTo(-21, -3); c.moveTo(16.5, -2); c.lineTo(21, -3); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-13.5 + gz.x * 2, -4.5); c.lineTo(-9 + gz.x * 2, -6); c.moveTo(5.5 + gz.x * 2, -4.5); c.lineTo(10 + gz.x * 2, -6); c.stroke();
      c.strokeStyle = '#4a2a1c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-2, 4); c.lineTo(-3, 10); c.lineTo(1, 10); c.stroke(); c.fillStyle = '#5c2a22'; c.beginPath(); c.ellipse(0, 16, 6, 1.6 + mouth, 0, 0, 7); c.fill(); c.strokeStyle = '#8a4a3a'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 14); c.quadraticCurveTo(0, 15.5, 5, 14); c.stroke();
      /* white silk top hat: brim shadow on the brow, shaded crown, pink band, rim light from the lamp on the left */
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(1, -17, 22, 5, 0, 0, 7); c.fill();
      var hcg = c.createLinearGradient(-18, 0, 18, 0); hcg.addColorStop(0, '#fffefa'); hcg.addColorStop(.4, '#efebe0'); hcg.addColorStop(1, '#a8a294'); c.fillStyle = hcg; c.beginPath(); c.moveTo(-17, -20); c.lineTo(-16, -56); c.quadraticCurveTo(0, -60, 16, -56); c.lineTo(17, -20); c.closePath(); c.fill();
      c.fillStyle = '#f7f4ec'; c.beginPath(); c.ellipse(0, -56, 16.5, 4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#d9376e'; c.fillRect(-17, -32, 34, 7); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(-17, -25, 34, 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-17, -32, 34, 1.4); c.fillStyle = '#d4af5a'; c.fillRect(8, -33, 6, 9); c.fillStyle = '#d9376e'; c.fillRect(9.4, -31.4, 3.2, 6);
      var hbg = c.createLinearGradient(0, -22, 0, -16); hbg.addColorStop(0, '#fffefa'); hbg.addColorStop(1, '#bdb7a8'); c.fillStyle = hbg; c.beginPath(); c.ellipse(0, -20, 31, 6.2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.stroke(); c.strokeStyle = 'rgba(255,240,200,.85)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-15, -52); c.lineTo(-14, -25); c.stroke();
      c.restore();
      c.restore();
      if (hover === 'sign') { c.save(); c.setLineDash([6, 4]); c.strokeStyle = 'rgba(255,211,74,.95)'; c.lineWidth = 2; c.strokeRect(40, 17, 152, 40); c.restore(); }
      if (hover === 'bar' && !inConv) { c.strokeStyle = 'rgba(255,211,74,.8)'; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); c.ellipse(bx, 252, 70, 82, 0, 0, 7); c.stroke(); c.setLineDash([]); }
    }
    function drawPaper(t) {
      var A = [102, 342], Bp = [118, 320], Cc = [206, 324], D = [196, 344], hl = hover === 'news' || (!paperSeen && spoke && !inConv);
      function P(u, v) { return [A[0] + u * (D[0] - A[0]) + v * (Bp[0] - A[0]), A[1] + u * (D[1] - A[1]) + v * (Bp[1] - A[1])]; }
      c.save(); c.fillStyle = 'rgba(6,2,8,.38)'; c.beginPath(); c.moveTo(A[0] + 3, A[1] + 3); c.lineTo(D[0] + 9, D[1] + 4); c.lineTo(D[0] + 4, D[1] + 8); c.lineTo(A[0] - 2, A[1] + 7); c.fill();
      var g = c.createLinearGradient(A[0], 0, D[0], 0); g.addColorStop(0, '#f6f1e2'); g.addColorStop(1, '#d8d0b6'); c.fillStyle = g; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(Bp[0], Bp[1]); c.lineTo(Cc[0], Cc[1]); c.lineTo(D[0], D[1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .8; c.stroke();
      var m1 = P(.5, 0), m2 = P(.5, 1); c.strokeStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(m1[0], m1[1]); c.lineTo(m2[0], m2[1]); c.stroke(); c.fillStyle = 'rgba(0,0,0,.06)'; c.beginPath(); var q1 = P(.5, 0), q2 = P(.5, 1), q3 = P(.56, 1), q4 = P(.56, 0); c.moveTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.lineTo(q3[0], q3[1]); c.lineTo(q4[0], q4[1]); c.fill();
      c.fillStyle = '#16161c'; var h1 = P(.04, .86), h2 = P(.46, .86), h3 = P(.46, .97), h4 = P(.04, .97); c.beginPath(); c.moveTo(h1[0], h1[1]); c.lineTo(h2[0], h2[1]); c.lineTo(h3[0], h3[1]); c.lineTo(h4[0], h4[1]); c.fill();
      c.strokeStyle = 'rgba(40,40,50,.55)'; c.lineWidth = .7; for (var r = 0; r < 6; r++) { var v = .74 - r * .1; var a1 = P(.05, v), a2 = P(.18 + (r % 2) * .05, v), b1 = P(.22, v), b2 = P(.46, v); c.beginPath(); c.moveTo(a1[0], a1[1]); c.lineTo(a2[0], a2[1]); c.moveTo(b1[0], b1[1]); c.lineTo(b2[0], b2[1]); c.stroke(); }
      var p1 = P(.58, .5), p2 = P(.94, .5), p3 = P(.94, .9), p4 = P(.58, .9); c.fillStyle = '#7d8896'; c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.lineTo(p4[0], p4[1]); c.fill(); for (r = 0; r < 4; r++) { var vv = .4 - r * .1, l1 = P(.58, vv), l2 = P(.94, vv); c.beginPath(); c.moveTo(l1[0], l1[1]); c.lineTo(l2[0], l2[1]); c.stroke(); }
      if (hl) { var pu = .5 + .5 * Math.sin(t * 4); c.strokeStyle = 'rgba(255,211,74,' + (.55 + pu * .4) + ')'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(A[0] - 4, A[1] + 3); c.lineTo(Bp[0] - 3, Bp[1] - 3); c.lineTo(Cc[0] + 4, Cc[1] - 3); c.lineTo(D[0] + 4, D[1] + 3); c.closePath(); c.stroke(); c.setLineDash([]); }
      c.restore();
    }
    function drawPainting(t) {
      var x = 590, y = 50, w = 190, h = 132, hl = hover === 'paint' || (!paintSeen && spoke && !inConv) ? (.5 + .5 * Math.sin(t * 3)) : 0;
      /* picture light */
      c.fillStyle = '#6a4a22'; c.fillRect(x + 50, y - 16, 90, 5); c.fillStyle = '#e0b25a'; c.fillRect(x + 52, y - 15, 86, 2); var cone = c.createLinearGradient(0, y - 11, 0, y + h); cone.addColorStop(0, 'rgba(255,230,160,.22)'); cone.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = cone; c.beginPath(); c.moveTo(x + 60, y - 11); c.lineTo(x + 130, y - 11); c.lineTo(x + w + 14, y + h + 10); c.lineTo(x - 14, y + h + 10); c.closePath(); c.fill();
      var fg = c.createLinearGradient(x, y, x + w, y + h); fg.addColorStop(0, '#f2d58a'); fg.addColorStop(.5, '#a8782c'); fg.addColorStop(1, '#6a4a18'); c.fillStyle = fg; c.fillRect(x - 10, y - 10, w + 20, h + 20); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 4, y - 4, w + 8, h + 8);
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      var sk = c.createLinearGradient(0, y, 0, y + h); sk.addColorStop(0, '#16304a'); sk.addColorStop(.6, '#2a5a6a'); sk.addColorStop(1, '#14301f'); c.fillStyle = sk; c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(255,255,255,.8)'; for (var i = 0; i < 16; i++) { c.fillRect(x + (i * 37) % w, y + (i * 19) % 50, 1.4, 1.4); }
      var mg = c.createRadialGradient(x + 40, y + 28, 2, x + 40, y + 28, 22); mg.addColorStop(0, '#fffbe0'); mg.addColorStop(.6, '#f2e6a8'); mg.addColorStop(1, 'rgba(242,230,168,0)'); c.fillStyle = mg; c.beginPath(); c.arc(x + 40, y + 28, 22, 0, 7); c.fill();
      c.fillStyle = '#0f2a1a'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + 70, y + h - 40, x + w, y + h - 20); c.lineTo(x + w, y + h); c.fill(); c.fillStyle = '#1c4a2a'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + 80, y + h - 26, x + w, y + h - 8); c.lineTo(x + w, y + h); c.fill();
      /* the white rabbit in a waistcoat, checking his watch */
      var rx = x + 112, ry = y + 116; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(rx + 8, ry + 4, 30, 6, 0, 0, 7); c.fill();
      var bg2 = c.createRadialGradient(rx - 8, ry - 40, 4, rx, ry - 30, 40); bg2.addColorStop(0, '#fff'); bg2.addColorStop(1, '#c4cbd6'); c.fillStyle = bg2; c.beginPath(); c.ellipse(rx, ry - 30, 20, 30, 0, 0, 7); c.fill();
      c.fillStyle = '#7a1f2c'; c.beginPath(); c.moveTo(rx - 17, ry - 48); c.lineTo(rx + 17, ry - 48); c.lineTo(rx + 20, ry - 10); c.lineTo(rx - 20, ry - 10); c.closePath(); c.fill(); c.fillStyle = '#d9b24a'; for (i = 0; i < 3; i++) { c.beginPath(); c.arc(rx, ry - 42 + i * 10, 1.6, 0, 7); c.fill(); } c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(rx + 6, ry - 46, 12, 36);
      c.fillStyle = bg2; c.beginPath(); c.ellipse(rx - 4, ry - 66, 13, 14, 0, 0, 7); c.fill(); c.fillStyle = '#f6dfe6'; c.beginPath(); c.ellipse(rx - 10, ry - 90, 4, 15, -.12, 0, 7); c.ellipse(rx + 1, ry - 91, 4, 15, .1, 0, 7); c.fill(); c.strokeStyle = '#e8ecf4'; c.lineWidth = 3; c.beginPath(); c.ellipse(rx - 10, ry - 90, 5, 16, -.12, 0, 7); c.stroke(); c.beginPath(); c.ellipse(rx + 1, ry - 91, 5, 16, .1, 0, 7); c.stroke();
      c.fillStyle = '#d9376e'; c.beginPath(); c.arc(rx - 10, ry - 68, 1.8, 0, 7); c.fill(); c.fillStyle = '#e8a0b4'; c.beginPath(); c.arc(rx - 16, ry - 63, 1.6, 0, 7); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(rx - 12, ry - 44); c.lineTo(rx - 26, ry - 32); c.stroke(); c.strokeStyle = '#d9b24a'; c.lineWidth = 1; c.beginPath(); c.moveTo(rx - 26, ry - 32); c.quadraticCurveTo(rx - 28, ry - 18, rx - 18, ry - 20); c.stroke(); c.fillStyle = '#f4d77a'; c.beginPath(); c.arc(rx - 28, ry - 31, 7, 0, 7); c.fill(); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(rx - 28, ry - 31, 5.4, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(rx - 28, ry - 31); c.lineTo(rx - 28, ry - 35); c.moveTo(rx - 28, ry - 31); c.lineTo(rx - 25, ry - 30); c.stroke();
      c.fillStyle = '#23283f'; c.fillRect(rx - 12, ry - 12, 8, 12); c.fillRect(rx + 2, ry - 12, 8, 12); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(rx - 8, ry - 1, 10, 4.2, 0, 0, 7); c.ellipse(rx + 8, ry - 1, 10, 4.2, 0, 0, 7); c.fill();
      c.restore(); c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60, y); c.lineTo(x, y + 80); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 1.5; c.strokeRect(x - 10, y - 10, w + 20, h + 20);
      if (hl > 0) { c.strokeStyle = 'rgba(255,211,74,' + (.4 + hl * .5) + ')'; c.lineWidth = 3; c.setLineDash([7, 5]); c.strokeRect(x - 15, y - 15, w + 30, h + 30); c.setLineDash([]); }
    }
    function lampGlow(t) { c.save(); c.globalCompositeOperation = 'lighter'; LAMPS.forEach(function (lx, i) { var f = .92 + .08 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 1.3 + i); var g = c.createRadialGradient(lx, 76, 2, lx, 76, 90); g.addColorStop(0, 'rgba(255,214,140,' + (.5 * f) + ')'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(lx - 90, 20, 180, 140); }); c.restore(); }
    function render(t, dt) {
      c.clearRect(0, 0, W, H); c.drawImage(BG, 0, 0, W, H); lampGlow(t); drawPainting(t); drawBartender(t); c.drawImage(FG, 0, 0, W, H); drawPaper(t);
      /* contact + cast shadows, reflections, then the bottles and glass */
      B.forEach(function (b) { drawBottleShadow(b); drawReflect(b); });
      var nearGlass = !an && drag && Math.abs(drag.b.x - GX) < 130 && drag.b.y < GB + 10;
      drawGlass(t, nearGlass);
      B.forEach(function (b) { if (drag && drag.b === b) { return; } drawBottle(b, t); if (focusLiq && b.l.k === focusLiq) { c.save(); c.strokeStyle = 'rgba(255,211,74,' + (.5 + .4 * Math.sin(t * 4)) + ')'; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.ellipse(b.x, b.y, 22, 52, 0, 0, 7); c.stroke(); c.setLineDash([]); c.restore(); } if (hover === 'b' + b.l.i && !drag) { c.save(); c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.textAlign = 'center'; var nm = b.l.n; c.fillStyle = 'rgba(5,8,24,.85)'; var tw = c.measureText(nm).width + 8; c.fillRect(b.x - tw / 2, b.y - 66, tw, 13); c.fillStyle = '#ffd34a'; c.fillText(nm, b.x, b.y - 56); c.restore(); } });
      if (drag) { drawBottle(drag.b, t); }
      if (jarCoin) { jarCoin.t += dt; var u = Math.min(1, jarCoin.t / .9), cx = 70, cy = 200 + (318 - 200) * u * u; if (jarCoin.t < 1.2) { c.save(); c.fillStyle = '#ffd34a'; c.strokeStyle = '#a8761a'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(cx, cy, 7 * Math.abs(Math.cos(jarCoin.t * 14)) + 1, 7, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } }
      /* pour stream */
      B.forEach(function (b) {
        if (!b.pouring) { return; } var m = mouthOf(b), surf = GB - 5 - 50 * glass.vol / CAP, col = b.l.clear ? [225, 240, 248] : b.l.c; c.save(); c.strokeStyle = rgb(col, 1); c.globalAlpha = b.l.clear ? .55 : .9; c.lineCap = 'round'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(m.x, m.y + 2); c.bezierCurveTo(m.x + (GX - m.x) * .2, m.y + 14, GX + (m.x - GX) * .1, surf - 18, GX + Math.sin(t * 30) * .6, surf); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(m.x - .5, m.y + 4); c.lineTo(GX - .5, surf); c.stroke(); c.restore();
        c.save(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.globalAlpha = .6; c.beginPath(); c.ellipse(GX, surf, 7 + glass.ripple * 5, 1.6 + glass.ripple, 0, 0, 7); c.stroke(); c.restore();
      });
      glass.ripple = Math.max(0, glass.ripple - dt * 1.5);
      /* dim vignette */
      c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,170,90,.14)'; c.fillRect(0, 0, W, H); c.restore();
      var vg = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 520); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,2,12,.45)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    }
    function step(dt, t) {
      B.forEach(function (b) {
        b.pouring = false;
        if (drag && drag.b === b) {
          var dx = GX - drag.px, near = Math.abs(dx) < 130 && drag.py < GB && drag.py > GB - 190, s = dx >= 0 ? 1 : -1, tt = near ? s * 1.78 : 0; b.tilt += (tt - b.tilt) * Math.min(1, dt * 9);
          var tgx = GX - s * 42 * Math.sin(1.78), tgy = GB - 86 + 0, dist = Math.hypot(drag.px - tgx, drag.py - tgy), w = near ? Math.max(0, Math.min(1, 1.15 - dist / 130)) : 0; w = w * w * (3 - 2 * w);
          var wx = drag.px + (tgx - drag.px) * w, wy = drag.py + (tgy - drag.py) * w; b.x += (wx - b.x) * Math.min(1, dt * 16); b.y += (wy - b.y) * Math.min(1, dt * 16);
          var m = mouthOf(b); if (!an && Math.abs(b.tilt) > 1.35 && Math.abs(m.x - GX) < 22 && m.y < GB - 56 && glass.vol < CAP) { b.pouring = true; addLiquid(b.l, RATE * dt); updateBtns(); if (!hint.dataset.p) { hint.dataset.p = 1; } }
        } else { var e = Math.min(1, dt * 10); b.x += (b.hx - b.x) * e; b.y += (b.hy - b.y) * e; b.tilt += (0 - b.tilt) * e; }
      });
      if (glass.vol < CAP - 3) { fullDone = false; }
      if (glass.vol >= CAP - .05 && !fullDone && !an && !waking && !inConv && !(drag && drag.b && drag.b.pouring)) { fullDone = true; }
      if (an) { an.t += dt; var e = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
        if (an.st === 'slide') { gpos.x = GX + (292 - GX) * e(an.t / 1.5); if (an.t > 1.5) { an.st = 'hold'; an.t = 0; line(BAR, 'Oh, that is kind of you, but I do not drink on shift. Thank you, though. You should drink it yourself. I have a feeling you will like where it takes you.', [], null, 1); } }
        else if (an.st === 'hold') { if (an.t > 3.2 && !talking) { an.st = 'return'; an.t = 0; } }
        else if (an.st === 'return') { var ur = e(an.t / 1.5); gpos.x = 292 + (GX - 292) * ur; if (an.t > 1.6) { gpos.x = GX; gpos.y = 0; an = null; updateBtns(); hint.textContent = 'The bartender slid your full glass back. Drink it.'; line(BAR, 'Go on. Drink up.', [{ t: 'Drink it', go: drinkIf }, { t: 'Hear a story first', go: storyTell, alt: 1 }, { t: 'Return', go: leave, alt: 1 }], null, 1); } }
        else if (an.st === 'lift') { gpos.y = 30 * e(an.t / .7); gpos.x = 292 - 16 * e(an.t / .7); if (an.t > .9) { an.st = 'drain'; an.t = 0; } }
        else if (an.st === 'drain') { var v0 = an.v0; var f = 1 - e(an.t / 1.2); glass.vol = v0 * f; for (var q = 0; q < 3; q++) { glass.ab[q] = an.a0[q] * f; } if (an.t > 1.3) { glass.vol = 0; glass.ab = [0, 0, 0]; an.st = 'back'; an.t = 0; updateBtns(); } }
        else if (an.st === 'back') { var u = e(an.t / 1.6); gpos.x = 276 + (GX - 276) * u; gpos.y = 30 * (1 - e(an.t / .5)); if (an.t > 1.7) { gpos.x = GX; gpos.y = 0; an = null; fullDone = false; fullT = 0; hint.textContent = 'The bartender put the empty glass back at the end of the bar.'; line(BAR, 'There you go. Fresh glass, ready whenever you are. Pour another and I will tell you what you made.', [], null, 0); } }
      }
      if (an) { /* keep the hint quiet while the glass is away */ } else if (glass.vol > 0) { hint.textContent = 'In the glass: ' + colorName(glass) + ' (' + Math.round(glass.vol / CAP * 100) + '% full). ' + (glass.vol >= CAP ? 'Full! You can offer it to the bartender, drink it, or empty it.' : 'Keep pouring or mix in another color.'); } else if (!hint.dataset.p) { hint.textContent = 'Drag a bottle over the glass at the right end of the bar. It pours a little at a time.'; }
    }
    function loop(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { cancelAnimationFrame(raf); return; } try { var t = ts / 1000; step(dt, t); render(t, dt); } catch (e) { } raf = requestAnimationFrame(loop); }

    /* ---------- pointer ---------- */
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function hit(p) {
      for (var i = B.length - 1; i >= 0; i--) { var b = B[i]; if (Math.abs(p.x - b.x) < 16 && p.y > b.y - 48 && p.y < b.y + 44) { return 'b' + i; } }
      if (p.x > 40 && p.x < 192 && p.y > 16 && p.y < 58) { return 'sign'; } if (p.x > 44 && p.x < 96 && p.y > 300 && p.y < 352) { return 'jar'; } if (p.x > 96 && p.x < 208 && p.y > 316 && p.y < 356) { return 'news'; } if (p.x > 580 && p.x < 790 && p.y > 36 && p.y < 196) { return 'paint'; } if (p.x > 168 && p.x < 300 && p.y > 160 && p.y < 330) { return 'bar'; } return '';
    }
    cv.addEventListener('pointermove', function (e) { var p = pt(e); mouse = p; if (drag) { drag.px = p.x - drag.ox; drag.py = p.y - drag.oy; return; } hover = hit(p); cv.style.cursor = hover ? (hover[0] === 'b' && hover !== 'bar' ? 'grab' : 'pointer') : 'default'; });
    cv.addEventListener('pointerdown', function (e) {
      var p = pt(e), h = hit(p); mouse = p; if (!h) { return; } e.preventDefault();
      if (h[0] === 'b' && h !== 'bar') { var b = B[+h.slice(1)]; drag = { b: b, px: b.x, py: b.y, ox: p.x - b.x, oy: p.y - b.y }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cv.style.cursor = 'grabbing'; }
      else if (h === 'sign') { location.hash = '#lobby'; } else if (h === 'news') { paper(); } else if (h === 'jar') { tipJar(); } else if (h === 'paint') { rabbit(); } else if (h === 'bar' && !inConv) { intro(); }
    });
    function up() { if (drag) { drag = null; cv.style.cursor = 'default'; } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', function () { hover = ''; });
    bTalk.addEventListener('click', function () { if (!inConv) { intro(); } }); bPaint.addEventListener('click', rabbit); bPaper.addEventListener('click', paper); bEmpty.addEventListener('click', emptyGlass); bDrink.addEventListener('click', function () { if (!an) { sipLine(); } }); bOffer.addEventListener('click', function () { if (!an && glass.vol >= CAP - .05) { offer(); } }); bJar.addEventListener('click', tipJar);
    raf = requestAnimationFrame(loop);
    try {
      if (sessionStorage.getItem('rbWake') === '1') {
        sessionStorage.removeItem('rbWake'); var wo = document.createElement('div'), wrm = calm;
        wo.setAttribute('aria-hidden', 'true'); wo.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#000;pointer-events:none;opacity:1;transition:opacity ' + (wrm ? .4 : 3.2) + 's ease-out,backdrop-filter 3.2s;backdrop-filter:blur(' + (wrm ? 0 : 14) + 'px)';
        document.body.appendChild(wo); setTimeout(function () { wo.style.opacity = '0'; wo.style.backdropFilter = 'blur(0px)'; }, 250);
        setTimeout(function () { wo.remove(); }, wrm ? 900 : 3700);
        setTimeout(function () { if (!inConv) { spoke = true; line(BAR, 'Look who woke up.', [{ t: 'Where am I?', go: function () { line(BAR, 'The White Rabbit. You took quite a fall. Pull up a stool.', [{ t: 'Sit down', go: j1 }, { t: 'What is in the paper?', alt: 1, go: paper }, { t: 'Any travel deals tonight?', alt: 1, go: dealsTalk }, { t: 'Leave a tip', alt: 1, go: tipAsk }]); } }, { t: 'Sit down', go: j1 }, { t: 'What is in the paper?', alt: 1, go: paper }, { t: 'Any travel deals tonight?', alt: 1, go: dealsTalk }]); } }, wrm ? 700 : 2600);
      }
    } catch (e) { }
    try { var pv = sessionStorage.getItem('sam-pent'); if (pv) { var pa = pv === '1' ? 0 : Date.now() - (+pv || 0); if (pv === '1') { sessionStorage.removeItem('sam-pent'); } if (pv === '1' || (pa >= 0 && pa < 8000)) { penthouse(); } else { sessionStorage.removeItem('sam-pent'); } } } catch (e) { }
    root.RabbitBar._d = { story: storyAsk, tip: tipJar, offer: offer, an: function () { return an; }, gpos: gpos, intro: intro, rabbit: rabbit, leave: leave, drink: drink, sip: sipLine, glass: glass, pour: pourTest, LIQ: LIQ, name: function () { return colorName(glass); }, sunset: function () { return isSunset(glass); }, mix: function () { return mixRGB(glass); }, B: B, empty: emptyGlass, inConv: function () { return inConv; }, hit: hit };
  }
  root.RabbitBar = { html: html, mount: mount, stop: cleanup };
})(window);
