/* BALCONY: the view from a penthouse balcony, high above a night city seen as a near-grid of avenues and blocks. Canvas, 2400x450 world units.
   Cars, commuters and lizard people share the sidewalks at their true relative sizes. Scripted happenings: a saucer slides between the blocks and beams a
   commuter up; lizard people drag someone down a subway stairway; Mothman clings to a tower window and pulls a resident out.
   Balcony.create(canvas, { tone(freq) }) -> { setView(x0, w), hit(wx, wy) -> key|null, stop() }. */
(function (root) {
  'use strict';
  var WW = 2400, WH = 450, SC = 1.5, P = 240, ROWS = [{ base: 96, dd: 32, hmin: 6, hmax: 18 }, { base: 196, dd: 46, hmin: 8, hmax: 22 }, { base: 318, dd: 56, hmin: 10, hmax: 30 }];
  var ENT = [200, 680, 1160, 1640, 2120], HERO = [{ col: 1 }, { col: 4 }, { col: 7 }, { col: 9 }];
  function rg(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w * SC); c.height = Math.ceil(h * SC); var g = c.getContext('2d'); g.scale(SC, SC); return { cv: c, g: g }; }
  function sc(y) { return .45 + (y - 96) / 316 * .75; }
  function glow(g, x, y, r, col, a) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col.replace('A', a)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  /* ------------------------------------------------------------- the static city, baked once into layers */
  var HEROES = [];
  function building(g, R, x0, w, base, dd, H, hero) {
    var pal = [['#4a4560', '#6a6485'], ['#3f4a5c', '#5f6e85'], ['#52424f', '#78627a'], ['#3b3b4d', '#585a73'], ['#48503f', '#6a7a5e'], ['#5a4a3e', '#826c58']][R() * 6 | 0];
    var rt = base - H - dd, k, i, j;
    /* facade */
    var fg = g.createLinearGradient(x0, 0, x0 + w, 0); fg.addColorStop(0, pal[1]); fg.addColorStop(.55, pal[0]); fg.addColorStop(1, '#14121e'); g.fillStyle = fg; g.fillRect(x0, base - H, w, H);
    var vg = g.createLinearGradient(0, base - H, 0, base); vg.addColorStop(0, 'rgba(255,200,150,.0)'); vg.addColorStop(1, 'rgba(10,6,20,.38)'); g.fillStyle = vg; g.fillRect(x0, base - H, w, H);
    var cols = Math.max(1, Math.floor((w - 3) / 5.2)), rows = Math.max(1, Math.floor((H - 7) / 6.2)), wins = [];
    for (j = 0; j < rows; j++) { for (i = 0; i < cols; i++) { var wx = x0 + 2 + i * ((w - 4) / cols), wy = base - H + 2 + j * 6.2, lit = R() < .52, wc = lit ? (R() < .78 ? (R() < .5 ? '#ffd88a' : '#ffecc0') : '#9fd0ff') : '#1b1a2c'; g.fillStyle = wc; g.fillRect(wx, wy, 2.8, 3.8); if (lit) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(wx, wy, 2.8, .7); } wins.push([wx + 1.4, wy + 1.9, lit]); } }
    /* ground floor: shopfront with a lit awning and a neon strip */
    var nc = ['#ff4d8d', '#4de1ff', '#ffd34a', '#7dff8a', '#c58bff'][R() * 5 | 0];
    g.fillStyle = '#0e0c18'; g.fillRect(x0, base - 5, w, 5); g.fillStyle = nc; g.globalAlpha = .85; g.fillRect(x0 + 2, base - 5, Math.min(w - 4, 8 + R() * 22), 1.1); g.globalAlpha = 1; glow(g, x0 + 10, base - 4, 14, 'rgba(255,200,160,A)', .12);
    for (k = x0 + 3; k < x0 + w - 3; k += 9) { g.fillStyle = R() < .7 ? 'rgba(255,214,150,.75)' : 'rgba(150,200,255,.6)'; g.fillRect(k, base - 3.2, 5, 2.6); }
    /* cornice and right-edge shade */
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x0, base - H, w, .8); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x0 + w - 1.2, base - H, 1.2, H);
    /* roof, seen from above */
    var rgd = g.createLinearGradient(0, rt, 0, rt + dd); rgd.addColorStop(0, '#2d2a3c'); rgd.addColorStop(1, '#4a465c'); g.fillStyle = rgd; g.fillRect(x0, rt, w, dd);
    g.strokeStyle = 'rgba(190,180,210,.55)'; g.lineWidth = .9; g.strokeRect(x0 + .5, rt + .5, w - 1, dd - 1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x0 + 1, rt + 1, w - 2, 2);
    var n = 1 + (R() * 3 | 0), rx;
    for (k = 0; k < n; k++) {
      rx = x0 + 5 + R() * (w - 22); var ry = rt + 5 + R() * (dd - 16), t = R();
      if (t < .4) { g.fillStyle = '#6b6a78'; g.fillRect(rx, ry, 9, 6); g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(rx + 4.5, ry + 3, 2.3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(rx, ry, 9, .8); }
      else if (t < .62) { g.fillStyle = '#5a4030'; g.beginPath(); g.ellipse(rx + 5, ry + 7, 5.4, 2, 0, 0, 7); g.fill(); g.fillStyle = '#7a5a40'; g.fillRect(rx, ry + 1, 10, 6); g.fillStyle = '#9a7a58'; g.beginPath(); g.ellipse(rx + 5, ry + 1, 5, 1.8, 0, 0, 7); g.fill(); g.strokeStyle = '#2a2018'; g.lineWidth = .5; g.beginPath(); g.moveTo(rx + 1, ry + 7); g.lineTo(rx - 1, ry + 11); g.moveTo(rx + 9, ry + 7); g.lineTo(rx + 11, ry + 11); g.stroke(); }
      else if (t < .78) { g.fillStyle = '#2d5a38'; g.fillRect(rx, ry, 12, 8); g.fillStyle = '#3f7a4a'; for (i = 0; i < 6; i++) { g.beginPath(); g.arc(rx + 2 + R() * 8, ry + 2 + R() * 4, 1.6, 0, 7); g.fill(); } }
      else if (t < .9) { g.strokeStyle = '#d8d4e6'; g.lineWidth = .7; g.beginPath(); g.arc(rx + 7, ry + 7, 6.2, 0, 7); g.stroke(); g.fillStyle = '#d8d4e6'; g.fillRect(rx + 4, ry + 4.4, .8, 5.2); g.fillRect(rx + 9, ry + 4.4, .8, 5.2); g.fillRect(rx + 4, ry + 6.8, 5.6, .8); }
      else { g.fillStyle = '#35333f'; g.fillRect(rx, ry, 7, 5); g.fillStyle = '#ffd34a'; g.fillRect(rx + 1, ry + 1, 5, 3); }
    }
    var anc = null; if (R() < .45 || hero) { var ax = x0 + 6 + R() * (w - 12); g.strokeStyle = '#999'; g.lineWidth = .6; g.beginPath(); g.moveTo(ax, rt + dd * .6); g.lineTo(ax, rt - 3); g.stroke(); anc = [ax, rt - 3]; }
    var sw = g.createLinearGradient(0, base, 0, base + 7); sw.addColorStop(0, '#6a6580'); sw.addColorStop(1, '#4a465c'); g.fillStyle = sw; g.fillRect(x0 - 1, base, w + 2, 7);
    return { wins: wins, anc: anc, x0: x0, w: w, base: base, H: H, rt: rt };
  }
  var BLINK = [], LAMPS = [];
  function bake() {
    var L0 = mk(WW, WH), L1 = mk(WW, WH), L2 = mk(WW, WH), LT = mk(WW, WH), g = L0.g, R = rg(1234), i, x, y, r;
    /* sky and a long skyline at the horizon */
    var sk = g.createLinearGradient(0, 0, 0, 100); sk.addColorStop(0, '#1d1840'); sk.addColorStop(.55, '#7a3a68'); sk.addColorStop(1, '#ff9a62'); g.fillStyle = sk; g.fillRect(0, 0, WW, 110);
    for (i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,255,255,' + (.25 + R() * .55) + ')'; g.fillRect(R() * WW, R() * 40, 1, 1); }
    glow(g, 1250, 70, 130, 'rgba(255,214,140,A)', .35); g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(1250, 52, 18, 0, 7); g.fill(); g.fillStyle = 'rgba(210,180,120,.5)'; g.beginPath(); g.arc(1244, 48, 4, 0, 7); g.arc(1256, 58, 3, 0, 7); g.fill();
    for (x = -10; x < WW; x += 14 + R() * 20) { var hh = 14 + R() * 46; g.fillStyle = R() < .5 ? '#3a2850' : '#2a1f40'; g.fillRect(x, 100 - hh, 12 + R() * 18, hh); if (R() < .3) { g.fillStyle = '#ff3b3b'; g.fillRect(x + 4, 98 - hh, 1.2, 1.2); BLINK.push([x + 4.6, 98.6 - hh]); } }
    for (x = 0; x < WW; x += 5) { if (R() < .3) { g.fillStyle = 'rgba(255,214,150,.6)'; g.fillRect(x, 70 + R() * 28, 1.4, 1.4); } }
    g.fillStyle = '#14101e'; g.fillRect(0, 96, WW, WH - 96);
    /* streets */
    var ag = g.createLinearGradient(0, 96, 0, WH); ag.addColorStop(0, '#242233'); ag.addColorStop(.5, '#2c2a3c'); ag.addColorStop(1, '#383648'); g.fillStyle = ag; g.fillRect(0, 96, WW, WH - 96);
    /* block footprints (paved) and sidewalks, then lane paint */
    ROWS.forEach(function (rw, ri) { for (i = 0; i < 10; i++) { var bx = i * P + 14, bw = P - 44; g.fillStyle = '#3c394c'; g.fillRect(bx - 3, rw.base - rw.dd, bw + 6, rw.dd + 7); } g.fillStyle = '#585470'; g.fillRect(0, rw.base, WW, 7); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, rw.base + 6, WW, .8); g.fillStyle = '#4a4660'; g.fillRect(0, rw.base - rw.dd - 6, WW, 6); });
    /* lane markings */
    function dash(yy, col, dw, gp, lw) { g.fillStyle = col; for (var q = 0; q < WW; q += dw + gp) { g.fillRect(q, yy, dw, lw); } }
    dash(113, 'rgba(255,214,90,.7)', 10, 8, .8); dash(214, 'rgba(255,214,90,.7)', 14, 10, .9);
    g.fillStyle = 'rgba(255,200,90,.75)'; g.fillRect(0, 361, WW, 1); g.fillRect(0, 363.4, WW, 1); dash(344, 'rgba(255,255,255,.5)', 16, 14, 1.1); dash(381, 'rgba(255,255,255,.5)', 16, 14, 1.1); dash(398, 'rgba(255,255,255,.5)', 16, 14, 1.1);
    /* zebra crossings at every cross street + vertical lane paint through the gaps */
    for (i = 0; i < 10; i++) { var gx = i * P + P - 30 + 22; ROWS.forEach(function (rw, ri) { var y0 = rw.base + 8, y1 = ri === 0 ? 150 : ri === 1 ? 262 : 424; g.fillStyle = 'rgba(255,255,255,.5)'; for (var zy = y0; zy < Math.min(y1, y0 + 100); zy += 4) { /* nothing: the crossing spans the street, not the gap */ } });
      var xs = i * P + P - 30; [[102, 128], [202, 232], [326, 420]].forEach(function (s) { g.fillStyle = 'rgba(255,255,255,.55)'; for (var zx = xs + 3; zx < xs + 42; zx += 4.4) { g.fillRect(zx, s[0], 2.4, s[1] - s[0] > 40 ? 8 : 4.6); } });
      g.fillStyle = 'rgba(255,214,90,.5)'; for (y = 100; y < 440; y += 12) { g.fillRect(xs + 21.5, y, 1, 6); } }
    /* buildings: three layers so people and vehicles can pass in front of or behind them */
    var Ls = [L0.g, L1.g, L2.g];
    ROWS.forEach(function (rw, ri) {
      var gg = Ls[ri];
      for (i = 0; i < 10; i++) {
        var bx = i * P + 14, bw = P - 44, hero = ri === 2 && HERO.some(function (h) { return h.col === i; }), nb = hero ? 2 : 2 + (R() * 2 | 0), cur = bx;
        for (var b = 0; b < nb; b++) {
          var w = b === nb - 1 ? bx + bw - cur : (bw / nb) * (.7 + R() * .6), hH = rw.hmin + R() * (rw.hmax - rw.hmin), isHero = hero && b === 0;
          if (isHero) { w = 62; hH = 84; }
          var info = building(gg, R, cur, w, rw.base, rw.dd, hH, isHero); if (isHero) { var wn = info.wins.filter(function (q) { return q[2]; }); var pick = info.wins[Math.floor(info.wins.length * .55)] || info.wins[0]; HEROES.push({ col: i, x0: cur, w: w, base: rw.base, H: hH, wx: pick[0], wy: pick[1] }); gg.fillStyle = '#ffd88a'; gg.fillRect(pick[0] - 1.4, pick[1] - 1.9, 2.8, 3.8); }
          if (info.anc) { BLINK.push(info.anc.concat([ri])); }
          cur += w + 1.5;
        }
      }
    });
    /* near street: kerb lamps and subway stairways in the top layer */
    var t = LT.g;
    for (x = 70; x < WW; x += 150) { var ly = 326; t.strokeStyle = '#3a3a48'; t.lineWidth = 1; t.beginPath(); t.moveTo(x, ly); t.lineTo(x, ly - 13); t.lineTo(x + 5, ly - 14); t.stroke(); t.fillStyle = '#ffe2a0'; t.beginPath(); t.ellipse(x + 5.5, ly - 13.4, 2.2, 1, 0, 0, 7); t.fill(); LAMPS.push([x + 5.5, ly - 13, 3]); glow(L0.g, x + 5, ly + 3, 26, 'rgba(255,214,140,A)', .22); }
    for (x = 40; x < WW; x += 130) { glow(L0.g, x, 230, 14, 'rgba(255,214,140,A)', .15); glow(L0.g, x + 60, 130, 10, 'rgba(255,214,140,A)', .13); }
    ENT.forEach(function (ex) {
      t.fillStyle = '#0a0810'; t.fillRect(ex - 14, 322, 28, 11); t.fillStyle = '#1c1a26'; for (var s = 0; s < 6; s++) { t.fillRect(ex - 13 + s * 4.4, 323 + s * 1.5, 4, 1.2); } t.strokeStyle = '#2a8a4a'; t.lineWidth = 1; t.strokeRect(ex - 14.5, 321.5, 29, 12); t.fillStyle = '#6a6a7e'; t.fillRect(ex - 15, 320.4, 30, 1.6);
      t.strokeStyle = '#2a2a34'; t.lineWidth = 1; t.beginPath(); t.moveTo(ex - 15, 321); t.lineTo(ex - 15, 308); t.moveTo(ex + 15, 321); t.lineTo(ex + 15, 308); t.stroke(); t.fillStyle = '#2ee66a'; t.beginPath(); t.arc(ex - 15, 307, 2, 0, 7); t.arc(ex + 15, 307, 2, 0, 7); t.fill(); glow(t, ex - 15, 307, 10, 'rgba(60,255,120,A)', .45); glow(t, ex + 15, 307, 10, 'rgba(60,255,120,A)', .45); glow(t, ex, 330, 24, 'rgba(60,255,120,A)', .12);
      t.fillStyle = '#12452a'; t.fillRect(ex - 9, 301, 18, 5); t.fillStyle = '#7dffa8'; t.font = 'bold 4.4px sans-serif'; t.textAlign = 'center'; t.fillText('SUBWAY', ex, 305);
    });
    return { L0: L0.cv, L1: L1.cv, L2: L2.cv, LT: LT.cv };
  }

  /* ------------------------------------------------------------- people (same look as the lobby crowd, drawn at their true size) */
  var TOPS = ['#2f6fb0', '#b5493c', '#3d8a5a', '#6a4a9a', '#d8c9a0', '#2a2a36', '#c9783a', '#8a8f9a', '#a83a62', '#e6e2d6'], BOTS = ['#2a2f45', '#3a2f28', '#22262e', '#4a4254', '#5a5448'], SKINS = ['#e0ac84', '#c98a62', '#a8683f', '#7a4a2a', '#f0c9a4', '#d9a37a'], HAIRS = ['#1a120c', '#3a2415', '#6a4a2a', '#b8a070', '#8a2a1a', '#d8d0c4', '#101010'];
  function look(R, liz) {
    return { skin: SKINS[R() * SKINS.length | 0], hair: HAIRS[R() * HAIRS.length | 0], top: TOPS[R() * TOPS.length | 0], bot: BOTS[R() * BOTS.length | 0], hs: ['short', 'long', 'bun', 'cap', 'fedora', 'bald', 'beanie'][R() * 7 | 0], coat: R() < .35, bag: R() < .25, brief: R() < .15, liz: !!liz, dress: R() < .15 };
  }
  function person(c, x, fy, h, o, t, ph, flip, moving, pose) {
    var u = h / 100, sw = moving ? Math.sin(ph) * 10 : 0, liz = o.liz, sk = liz ? '#5aa83c' : o.skin;
    c.save(); c.translate(x, fy); c.scale(flip ? -u : u, u);
    c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(3, 0, 14, 4, 0, 0, 7); c.fill();
    if (liz) { var ts = Math.sin(t * 3 + ph) * 7; c.strokeStyle = '#3f8a2a'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(-7, -44); c.quadraticCurveTo(-26, -34 + ts * .4, -34 + ts, -12); c.stroke(); c.strokeStyle = '#5fb83c'; c.lineWidth = 3; c.stroke(); }
    c.lineCap = 'round';
    if (pose === 'carried') { c.strokeStyle = o.bot; c.lineWidth = 9; c.beginPath(); c.moveTo(-4, -46); c.lineTo(-7 + Math.sin(t * 5) * 5, -12); c.moveTo(4, -46); c.lineTo(6 - Math.sin(t * 5) * 5, -12); c.stroke(); }
    else { c.strokeStyle = o.bot; c.lineWidth = 9; c.beginPath(); c.moveTo(-5, -46); c.lineTo(-5 + sw, -6); c.moveTo(5, -46); c.lineTo(5 - sw, -6); c.stroke(); c.fillStyle = '#16120e'; c.beginPath(); c.ellipse(-4 + sw, -3, 6, 3, 0, 0, 7); c.ellipse(6 - sw, -3, 6, 3, 0, 0, 7); c.fill(); }
    var tg = c.createLinearGradient(-14, 0, 14, 0); tg.addColorStop(0, o.top); tg.addColorStop(1, 'rgba(10,8,20,.55)');
    if (o.dress) { c.fillStyle = o.top; c.beginPath(); c.moveTo(-12, -80); c.lineTo(12, -80); c.lineTo(17, -36); c.lineTo(-17, -36); c.closePath(); c.fill(); c.fillStyle = 'rgba(10,8,20,.3)'; c.beginPath(); c.moveTo(0, -80); c.lineTo(12, -80); c.lineTo(17, -36); c.lineTo(0, -36); c.fill(); }
    else { c.fillStyle = o.top; c.beginPath(); c.moveTo(-14, -82); c.lineTo(14, -82); c.lineTo(11, o.coat ? -24 : -44); c.lineTo(-11, o.coat ? -24 : -44); c.closePath(); c.fill(); c.fillStyle = 'rgba(10,8,20,.32)'; c.beginPath(); c.moveTo(1, -82); c.lineTo(14, -82); c.lineTo(11, o.coat ? -24 : -44); c.lineTo(1, o.coat ? -24 : -44); c.fill(); if (o.coat) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, -24); c.stroke(); } }
    c.strokeStyle = o.top; c.lineWidth = 7; if (pose === 'carried') { c.beginPath(); c.moveTo(-13, -78); c.lineTo(-18, -100); c.moveTo(13, -78); c.lineTo(18, -100); c.stroke(); c.fillStyle = sk; c.beginPath(); c.arc(-18, -102, 4, 0, 7); c.arc(18, -102, 4, 0, 7); c.fill(); }
    else if (pose === 'struggle') { var a = Math.sin(t * 14) * 8; c.beginPath(); c.moveTo(-13, -78); c.lineTo(-24, -98 + a); c.moveTo(13, -78); c.lineTo(24, -96 - a); c.stroke(); c.fillStyle = sk; c.beginPath(); c.arc(-24, -100 + a, 4, 0, 7); c.arc(24, -98 - a, 4, 0, 7); c.fill(); }
    else { c.beginPath(); c.moveTo(-13, -78); c.lineTo(-15 - sw * .5, -50); c.moveTo(13, -78); c.lineTo(15 + sw * .5, -50); c.stroke(); c.fillStyle = sk; c.beginPath(); c.arc(-15 - sw * .5, -47, 4, 0, 7); c.arc(15 + sw * .5, -47, 4, 0, 7); c.fill(); }
    if (o.bag) { c.fillStyle = '#2aa7a0'; c.fillRect(11, -62, 12, 15); } if (o.brief) { c.fillStyle = '#3a2a1a'; c.fillRect(14, -50, 14, 11); }
    c.fillStyle = sk; c.fillRect(-4, -88, 8, 8);
    if (liz) { c.fillStyle = '#4f9a34'; c.beginPath(); c.ellipse(1, -95, 10, 9.5, 0, 0, 7); c.fill(); c.fillStyle = '#6bc443'; c.beginPath(); c.ellipse(9, -92, 8, 4.6, 0, 0, 7); c.fill(); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(4, -98, 2.6, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(3.6, -100, 1, 4.6); c.fillStyle = '#2f7a22'; for (var q = 0; q < 4; q++) { c.beginPath(); c.moveTo(-5 + q * 2.4, -103 - q * .3); c.lineTo(-3.4 + q * 2.4, -110); c.lineTo(-1.8 + q * 2.4, -103); c.fill(); } }
    else { var hg = c.createRadialGradient(-2, -97, 1, 0, -94, 11); hg.addColorStop(0, sk); hg.addColorStop(1, 'rgba(60,30,20,.6)'); c.fillStyle = sk; c.beginPath(); c.ellipse(0, -95, 8.6, 10.2, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(40,20,10,.25)'; c.beginPath(); c.ellipse(3, -94, 5, 9, 0, 0, 7); c.fill();
      if (o.hs !== 'bald') { c.fillStyle = o.hair; c.beginPath(); c.ellipse(0, -100, 9.2, 6.4, 0, Math.PI, 0); c.fill(); if (o.hs === 'long') { c.fillRect(-9.4, -101, 4, 20); c.fillRect(5.4, -101, 4, 20); } if (o.hs === 'bun') { c.beginPath(); c.arc(-6, -108, 4.4, 0, 7); c.fill(); } }
      if (o.hs === 'fedora') { c.fillStyle = '#2a2420'; c.beginPath(); c.ellipse(0, -102, 15, 3.6, 0, 0, 7); c.fill(); c.fillRect(-7.4, -113, 14.8, 11); c.fillStyle = '#b5493c'; c.fillRect(-7.4, -105, 14.8, 2.6); }
      if (o.hs === 'cap') { c.fillStyle = '#c9553a'; c.beginPath(); c.ellipse(0, -102, 9.6, 6.4, 0, Math.PI, 0); c.fill(); c.fillRect(0, -103, 13, 2.4); }
      if (o.hs === 'beanie') { c.fillStyle = '#d83a62'; c.beginPath(); c.ellipse(0, -101, 10, 8, 0, Math.PI, 0); c.fill(); c.fillRect(-10, -102, 20, 3.4); } }
    if (liz && o.hs === 'fedora') { c.fillStyle = '#2a2420'; c.beginPath(); c.ellipse(0, -103, 15, 3.6, 0, 0, 7); c.fill(); c.fillRect(-7.4, -114, 14.8, 11); c.fillStyle = '#d4a63a'; c.fillRect(-7.4, -106, 14.8, 2.6); }
    c.restore();
  }
  var CARCOL = ['#c2332b', '#2f5fa8', '#d9d9de', '#1f1f28', '#3a8a5a', '#8a8f9a', '#e6a52a', '#7a3a8a'];
  function car(c, x, y, len, dir, kind, col, t) {
    var h = len * .42, w = len, f = dir;
    c.save(); c.translate(x, y); if (dir < 0) { c.scale(-1, 1); }
    c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(0, 1, w * .56, h * .2, 0, 0, 7); c.fill();
    if (kind === 'bus') { w = len * 1.7; var bg = c.createLinearGradient(0, -h * 1.1, 0, 0); bg.addColorStop(0, '#f2f2f6'); bg.addColorStop(1, '#8a9ab8'); c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(-w / 2, -h * 1.15, w, h * 1.1, 2) : c.rect(-w / 2, -h * 1.15, w, h * 1.1); c.fill(); c.fillStyle = '#1c2434'; for (var q = 0; q < 8; q++) { c.fillRect(-w / 2 + 3 + q * (w - 8) / 8, -h * .98, (w - 8) / 8 - 1, h * .42); } c.fillStyle = '#e6a52a'; c.fillRect(-w / 2, -h * .38, w, h * .1); }
    else {
      var bgd = c.createLinearGradient(0, -h * .7, 0, 0); bgd.addColorStop(0, col); bgd.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = col; c.beginPath(); c.moveTo(-w / 2, -h * .12); c.lineTo(-w / 2, -h * .46); c.quadraticCurveTo(-w / 2 + 1, -h * .56, -w * .34, -h * .58); c.lineTo(-w * .2, -h * .88); c.lineTo(w * .16, -h * .88); c.lineTo(w * .36, -h * .58); c.quadraticCurveTo(w / 2, -h * .56, w / 2, -h * .42); c.lineTo(w / 2, -h * .12); c.closePath(); c.fill();
      c.fillStyle = bgd; c.globalAlpha = .5; c.fill(); c.globalAlpha = 1;
      c.fillStyle = 'rgba(160,200,240,.85)'; c.beginPath(); c.moveTo(-w * .17, -h * .84); c.lineTo(-w * .29, -h * .58); c.lineTo(w * .31, -h * .58); c.lineTo(w * .14, -h * .84); c.closePath(); c.fill(); c.fillStyle = 'rgba(10,14,30,.55)'; c.fillRect(-w * .27, -h * .6, w * .56, h * .06); c.fillStyle = col; c.fillRect(-w * .02, -h * .86, w * .03, h * .3);
      c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w * .45, -h * .5, w * .88, h * .05);
      if (kind === 'taxi') { c.fillStyle = '#fff3a8'; c.fillRect(-w * .06, -h * 1.0, w * .14, h * .12); }
    }
    c.fillStyle = '#0a0a10'; c.beginPath(); c.ellipse(-w * .32, -h * .08, h * .17, h * .13, 0, 0, 7); c.ellipse(w * .32, -h * .08, h * .17, h * .13, 0, 0, 7); c.fill();
    c.fillStyle = '#fff4c2'; c.fillRect(w / 2 - 1.2, -h * .4, 1.4, h * .14); c.fillStyle = '#ff3a3a'; c.fillRect(-w / 2 - .2, -h * .42, 1.2, h * .14);
    c.globalCompositeOperation = 'lighter'; var lg = c.createLinearGradient(w / 2, 0, w / 2 + w * .7, 0); lg.addColorStop(0, 'rgba(255,238,170,.34)'); lg.addColorStop(1, 'rgba(255,238,170,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(w / 2, -h * .38); c.lineTo(w / 2 + w * .75, -h * .1); c.lineTo(w / 2 + w * .75, h * .22); c.lineTo(w / 2, -h * .22); c.fill(); glow(c, -w / 2, -h * .35, h * .6, 'rgba(255,60,60,A)', .3); c.globalCompositeOperation = 'source-over';
    c.restore();
  }

  /* ------------------------------------------------------------- saucer, Mothman */
  function ufo(c, x, y, s, t, beam, gy) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (beam > 0.01) {
      var len = gy - y, bw = 8 + (len / s) * .05; c.save(); c.globalCompositeOperation = 'lighter'; var bg = c.createLinearGradient(0, 4, 0, len / s); bg.addColorStop(0, 'rgba(160,255,230,' + .55 * beam + ')'); bg.addColorStop(1, 'rgba(120,200,255,' + .16 * beam + ')'); c.fillStyle = bg; c.beginPath(); c.moveTo(-7, 5); c.lineTo(7, 5); c.lineTo(bw * 1.6, len / s); c.lineTo(-bw * 1.6, len / s); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(230,255,250,' + .5 * beam + ')'; c.lineWidth = .5; for (var k = 0; k < 7; k++) { var pp = ((t * .9 + k / 7) % 1), yy = 5 + pp * (len / s - 5), ww = 7 + (bw * 1.6 - 7) * pp; c.beginPath(); c.ellipse(0, yy, ww, ww * .22, 0, 0, 7); c.stroke(); } c.restore(); }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 6, 18, 3, 0, 0, 7); c.fill();
    var dg = c.createRadialGradient(-2, -9, 1, 0, -5, 10); dg.addColorStop(0, 'rgba(210,255,250,.95)'); dg.addColorStop(1, 'rgba(70,150,170,.7)'); c.fillStyle = dg; c.beginPath(); c.ellipse(0, -4, 9, 8, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(40,200,120,.9)'; c.beginPath(); c.ellipse(0, -6, 3, 4, 0, 0, 7); c.fill();
    var sg = c.createLinearGradient(0, -4, 0, 6); sg.addColorStop(0, '#e2e6f0'); sg.addColorStop(.45, '#8a92a8'); sg.addColorStop(1, '#3a3e52'); c.fillStyle = sg; c.beginPath(); c.ellipse(0, 0, 21, 6.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-4, -2.2, 12, 1.6, 0, 0, 7); c.fill();
    for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283 + t * 1.5, lx = Math.cos(a) * 16, on = Math.sin(a) > -.2; c.fillStyle = (i + Math.floor(t * 3)) % 2 ? '#ffe36a' : '#ff6ad0'; if (Math.sin(a) > 0) { c.beginPath(); c.arc(lx, 1.4 + Math.sin(a) * .8, 1.1, 0, 7); c.fill(); } }
    c.globalCompositeOperation = 'lighter'; glow(c, 0, 6, 16, 'rgba(120,255,220,A)', .35 + beam * .2); c.restore();
  }
  function moth(c, x, y, s, t, pose, fl) {
    c.save(); c.translate(x, y); c.scale(s, s); var f = pose === 'cling' ? .25 + Math.sin(t * 2) * .05 : Math.sin(t * 9 + (fl || 0)) * .5 + .5;
    [-1, 1].forEach(function (sd) { c.save(); c.scale(sd, 1); c.rotate(-.55 * f + .15); var wg = c.createLinearGradient(0, 0, 40, -10); wg.addColorStop(0, '#2a2234'); wg.addColorStop(1, '#0c0812'); c.fillStyle = wg; c.beginPath(); c.moveTo(3, -4); c.quadraticCurveTo(18, -30, 44, -26); c.quadraticCurveTo(36, -16, 42, -8); c.quadraticCurveTo(32, -4, 36, 6); c.quadraticCurveTo(22, 4, 20, 14); c.quadraticCurveTo(10, 8, 3, 10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,100,140,.35)'; c.lineWidth = .5; c.beginPath(); c.moveTo(4, -2); c.lineTo(38, -22); c.moveTo(4, 2); c.lineTo(32, 0); c.moveTo(4, 5); c.lineTo(22, 10); c.stroke(); c.restore(); });
    c.fillStyle = '#1a1422'; c.beginPath(); c.ellipse(0, 2, 5, 13, 0, 0, 7); c.fill(); c.fillStyle = '#241c2e'; c.beginPath(); c.arc(0, -13, 5, 0, 7); c.fill(); c.strokeStyle = '#1a1422'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, 12); c.lineTo(-4, 24); c.moveTo(3, 12); c.lineTo(4, 24); c.stroke();
    c.globalCompositeOperation = 'lighter'; glow(c, -2.4, -13, 5, 'rgba(255,40,40,A)', .9); glow(c, 2.4, -13, 5, 'rgba(255,40,40,A)', .9); c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(-2.4, -13, 1.2, 0, 7); c.arc(2.4, -13, 1.2, 0, 7); c.fill(); c.restore();
  }

  /* ------------------------------------------------------------- the live scene */
  function create(canvas, hooks) {
    hooks = hooks || {}; var BK = bake(), g = canvas.getContext('2d'), R = rg(77), alive = true, last = 0, T = 0, view = { x0: 0, w: 800 }, i, hits = [];
    canvas.width = WW * SC; canvas.height = WH * SC;
    var LANES = [{ y: 108, d: -1, sp: 22, l: 0 }, { y: 118, d: 1, sp: 26, l: 0 }, { y: 209, d: -1, sp: 30, l: 1 }, { y: 220, d: 1, sp: 36, l: 1 }, { y: 344, d: -1, sp: 44, l: 2 }, { y: 362, d: -1, sp: 54, l: 2 }, { y: 381, d: 1, sp: 50, l: 2 }, { y: 399, d: 1, sp: 40, l: 2 }];
    var cars = []; LANES.forEach(function (ln, li) { var n = ln.l === 2 ? 11 : 9; for (i = 0; i < n; i++) { cars.push({ ln: ln, x: (i + R() * .7) * (WW / n), kind: R() < .1 ? 'bus' : R() < .22 ? 'taxi' : 'sedan', col: CARCOL[R() * CARCOL.length | 0] }); } });
    var WK = [{ y: 126, l: 0, n: 16 }, { y: 101, l: 0, n: 10 }, { y: 228, l: 1, n: 22 }, { y: 202, l: 1, n: 14 }, { y: 331, l: 2, n: 28 }, { y: 411, l: 2, n: 24 }], walkers = [];
    WK.forEach(function (lane) { for (i = 0; i < lane.n; i++) { var liz = R() < .17; walkers.push({ x: R() * WW, fy: lane.y, l: lane.l, d: R() < .5 ? -1 : 1, sp: 7 + R() * 7, o: look(R, liz), ph: R() * 6, liz: liz }); } });
    var amb = [{ x: 400, y: 168, s: .75, v: 38, l: 1, k: 'ufo2' }, { x: 1700, y: 70, s: 1.1, v: -62, l: 3, k: 'ufo2' }, { x: 900, y: 38, s: .5, v: 20, l: 0, k: 'ufo2' }];
    var mothIdle = { x: -200, y: 52, v: 46, t: 0 };
    amb.forEach(function (a, ai) { a.id = 'a' + ai; }); walkers.forEach(function (w, wi) { w.id = 'w' + wi; });
    var ev = { ufo: null, snatch: null, moth: null }, nxt = { ufo: 3, snatch: 7, moth: 11 };
    function nearest(arr, f) { var b = arr[0], bd = 1e9; arr.forEach(function (a) { var d = Math.abs(f(a) - (view.x0 + view.w / 2)); if (d < bd) { bd = d; b = a; } }); return b; }
    function tone(f) { if (hooks.tone) { try { hooks.tone(f); } catch (e) { } } }
    function startUfo() { var tx = Math.max(60, Math.min(WW - 60, view.x0 + view.w * (.3 + Math.random() * .4))), dir = Math.random() < .5 ? 1 : -1; ev.ufo = { ph: 0, t: 0, x: tx - dir * (view.w * .7), y: 150, tx: tx, dir: dir, beam: 0, h: { x: tx, fy: 228, lift: 0, o: look(R, false), sc: 1 }, o2: look(R, false) }; tone(110); }
    function startSnatch() { var e = nearest(ENT, function (a) { return a; }), dir = Math.random() < .5 ? 1 : -1; ev.snatch = { ph: 0, t: 0, ex: e, lx: e - dir * 84, hx: e - dir * 40, dir: dir, sink: 0, lo: look(R, true), ho: look(R, false) }; ev.snatch.lo.hs = 'fedora'; ev.snatch.lo.coat = true; ev.snatch.lo.top = '#6a5a3a'; }
    function startMoth() { var hr = nearest(HEROES, function (a) { return a.x0 + a.w / 2; }), side = Math.random() < .5 ? 1 : -1; ev.moth = { ph: 0, t: 0, hr: hr, x: hr.x0 + hr.w / 2 + side * 420, y: 20, side: side, px: 0, py: 0, o: look(R, false) }; tone(150); }
    function step(dt) {
      T += dt; stepShoot(dt); cars.forEach(function (cr) { cr.x += cr.ln.d * cr.ln.sp * dt; if (cr.x > WW + 60) { cr.x = -60; } if (cr.x < -60) { cr.x = WW + 60; } });
      walkers.forEach(function (w) { w.x += w.d * w.sp * dt; w.ph += dt * w.sp * .55; if (w.x > WW + 20) { w.x = -20; } if (w.x < -20) { w.x = WW + 20; } });
      amb.forEach(function (a) { a.x += a.v * dt; a.y += Math.sin(T * .7 + a.s) * .05; if (a.x > WW + 80) { a.x = -80; } if (a.x < -80) { a.x = WW + 80; } });
      mothIdle.x += mothIdle.v * dt; mothIdle.t += dt; if (mothIdle.x > WW + 200) { mothIdle.x = -900 - Math.random() * 800; }
      ['ufo', 'snatch', 'moth'].forEach(function (k) { if (!ev[k] && T > nxt[k]) { if (k === 'ufo') { startUfo(); } else if (k === 'snatch') { startSnatch(); } else { startMoth(); } } });
      var u = ev.ufo; if (u) {
        u.t += dt;
        if (u.ph === 0) { var d = u.tx - u.x; u.x += d * Math.min(1, dt * 1.5) + u.dir * 8 * dt * (Math.abs(d) > 4 ? 1 : 0); if (Math.abs(d) < 3) { u.ph = 1; u.t = 0; tone(90); } }
        else if (u.ph === 1) { u.beam = Math.min(1, u.t / 1.2); if (u.t > 1.4) { u.ph = 2; u.t = 0; } }
        else if (u.ph === 2) { u.h.lift = Math.min(1, u.t / 4.2); u.h.x = u.tx + Math.sin(u.t * 3) * 3 * u.h.lift; if (u.t > 4.2) { u.ph = 3; u.t = 0; tone(700); } }
        else if (u.ph === 3) { u.beam = Math.max(0, 1 - u.t / .7); if (u.t > .8) { u.ph = 4; u.t = 0; } }
        else { u.x += u.dir * (60 + u.t * 220) * dt; u.y -= 26 * dt; if (Math.abs(u.x - u.tx) > 900 || u.t > 7) { ev.ufo = null; nxt.ufo = T + 16 + Math.random() * 10; } }
      }
      var s = ev.snatch; if (s) {
        s.t += dt;
        if (s.ph === 0) { s.lx += s.dir * 22 * dt; if ((s.hx - s.lx) * s.dir < 9) { s.ph = 1; s.t = 0; tone(330); } }
        else if (s.ph === 1) { if (s.t > .9) { s.ph = 2; s.t = 0; } }
        else if (s.ph === 2) { s.lx += s.dir * 15 * dt; s.hx = s.lx + s.dir * 9; if ((s.ex - s.lx) * s.dir < 2) { s.ph = 3; s.t = 0; tone(200); } }
        else { s.sink = Math.min(1, s.t / 1.8); if (s.t > 2) { ev.snatch = null; nxt.snatch = T + 14 + Math.random() * 10; } }
      }
      var m = ev.moth; if (m) {
        m.t += dt; var hr = m.hr, wx = hr.wx, wy = hr.wy - hr.H + hr.H; /* window position is already in world units */
        if (m.ph === 0) { var gx = wx + m.side * 6, gy = wy - 2; m.x += (gx - m.x) * Math.min(1, dt * .9); m.y += (gy - m.y) * Math.min(1, dt * .9); if (Math.hypot(gx - m.x, gy - m.y) < 2.2) { m.ph = 1; m.t = 0; tone(150); } }
        else if (m.ph === 1) { m.x = wx + m.side * 6; m.y = wy - 2; if (m.t > 2.2) { m.ph = 2; m.t = 0; } }
        else if (m.ph === 2) { m.px = Math.min(1, m.t / 2.2); if (m.t > 2.2) { m.ph = 3; m.t = 0; tone(260); } }
        else { m.x += m.side * (14 + m.t * 40) * dt; m.y -= (14 + m.t * 22) * dt; if (m.y < -60 || m.t > 6) { ev.moth = null; nxt.moth = T + 18 + Math.random() * 10; } }
      }
    }

    /* ---- the scope: lock on, fire the proton-style ray, they say thanks and look for another target; three in a row and they lament ---- */
    var scope = { on: 0, x: 0, y: 0, r: 110, lk: 0 }, lock = null, beam = null, bubbles = [], later = [], streak = { id: '', n: 0 }, lament = null, ZM = 3;
    var THX = ['Thanks!', 'Much obliged!', 'Thank you kindly!', 'Bless you, friend!', 'Grateful, truly!', 'Cheers, pal!', 'Appreciate it!', 'You are too kind!', 'Thank you so much!', 'Gracious of you!'];
    var FRU = ['Hmph. Next target.', 'Grr... someone else then.', 'Fine. Another one.', 'Hrmph! Try again.'];
    function idOf(ref) { return ref === mothIdle || ref === ev.moth ? 'moth' : ref === ev.ufo ? 'evufo' : ref.id; }
    function say(ref, text, life) { bubbles.push({ ref: ref, text: text, t: 0, life: life || 2.4 }); }
    function posOf(ref) {
      if (ref === mothIdle || ref === ev.moth || ref === ev.ufo) { return { x: ref.x, y: ref.y }; }
      if (ref.fy != null) { return { x: ref.x, y: ref.fy - 17 * sc(ref.fy) * 1.15 }; } return { x: ref.x, y: ref.y };
    }
    function otherWalker(w) { var best = null, bd = 1e9; walkers.forEach(function (o) { if (o !== w && !o.liz) { var d = Math.abs(o.x - w.x); if (d > 30 && d < bd) { bd = d; best = o; } } }); return best; }
    function react(ref, kind) {
      ref.frus = 3.6; tone(kind === 'ufo' ? 520 : kind === 'moth' ? 420 : 380);
      if (kind === 'liz') { var o = otherWalker(ref); if (o) { ref.d = o.x > ref.x ? 1 : -1; } ref.sp0 = ref.sp0 || ref.sp; ref.sp = 24; }
      else if (kind === 'ufo') {
        if (ref === ev.ufo) { var u = ref; if (u.ph < 3) { u.ph = 0; u.t = 0; u.beam = 0; u.tx = Math.max(60, Math.min(WW - 60, view.x0 + view.w * (.15 + Math.random() * .7))); u.h.lift = 0; u.h.x = u.tx; u.h.o = look(R, false); } }
        else { ref.v = (ref.v > 0 ? -1 : 1) * Math.max(40, Math.abs(ref.v)) * 1.6; ref.y = Math.max(30, Math.min(200, ref.y + (Math.random() < .5 ? -24 : 24))); }
      } else if (kind === 'moth') {
        if (ref === ev.moth) { var m = ref; m.ph = 0; m.t = 0; m.hr = HEROES[(Math.random() * HEROES.length) | 0]; m.side = Math.random() < .5 ? 1 : -1; m.px = 0; }
        else { ref.v = -ref.v * 1.5 || -60; ref.y = 26 + Math.random() * 60; }
      }
    }
    function shoot(t) {
      var id = idOf(t.ref); beam = { ref: t.ref, t: 0, x1: view.x0 + view.w / 2, y1: WH + 6 }; tone(780);
      streak = streak.id === id ? { id: id, n: streak.n + 1 } : { id: id, n: 1 };
      say(t.ref, THX[(Math.random() * THX.length) | 0], 2.3); later.push({ at: 1.9, ref: t.ref, text: FRU[(Math.random() * FRU.length) | 0] });
      if (streak.n >= 3) { startLament(t); streak = { id: '', n: 0 }; return { kind: t.kind, n: 3, lament: 1 }; }
      react(t.ref, t.kind); return { kind: t.kind, n: streak.n };
    }
    function startLament(t) {
      var texts = { liz: 'Stopped again... You have not seen the last of the lizard people. I will be back!', ufo: 'My poor ship... stopped three times. We will return to your skies, human. I will be back!', moth: 'Three times! The Mothman is humbled... but I shall return. I will be back!' };
      lament = { kind: t.kind, ref: t.ref, o: t.kind === 'liz' ? t.ref.o : null, t: 0, text: texts[t.kind] || 'I will be back!', cx: view.x0 + view.w / 2 }; tone(180);
    }
    function endLament() {
      var ref = lament.ref, k = lament.kind; lament = null;
      if (k === 'liz') { ref.x = Math.random() < .5 ? -30 : WW + 30; ref.d = ref.x < 0 ? 1 : -1; ref.sp = ref.sp0 || ref.sp; ref.frus = 0; }
      else if (k === 'ufo') { if (ref === ev.ufo) { ev.ufo = null; nxt.ufo = T + 18; } else { ref.x = ref.v > 0 ? -90 : WW + 90; ref.frus = 0; } }
      else { if (ref === ev.moth) { ev.moth = null; nxt.moth = T + 20; } else { mothIdle.x = -900 - Math.random() * 600; mothIdle.frus = 0; } }
    }
    function stepShoot(dt) {
      walkers.forEach(function (w) { if (w.frus > 0) { w.frus -= dt; if (w.frus <= 0 && w.sp0) { w.sp = w.sp0; } } });
      amb.forEach(function (a) { if (a.frus > 0) { a.frus -= dt; } }); if (mothIdle.frus > 0) { mothIdle.frus -= dt; } if (ev.ufo && ev.ufo.frus > 0) { ev.ufo.frus -= dt; } if (ev.moth && ev.moth.frus > 0) { ev.moth.frus -= dt; }
      bubbles.forEach(function (b) { b.t += dt; }); bubbles = bubbles.filter(function (b) { return b.t < b.life; });
      later.forEach(function (l) { l.at -= dt; if (l.at <= 0) { say(l.ref, l.text, 2); l.done = 1; } }); later = later.filter(function (l) { return !l.done; });
      if (beam) { beam.t += dt; if (beam.t > .95) { beam = null; } }
      if (lament) { lament.t += dt; if (lament.t > 7) { endLament(); } }
    }
    function frusMark(ref) { var pp = posOf(ref), k = 1 + Math.sin(T * 14) * .12; g.save(); g.translate(pp.x + 9, pp.y - 15); g.scale(k, k); g.strokeStyle = '#e03a2a'; g.lineWidth = 1.2; g.lineCap = 'round'; for (var z = 0; z < 4; z++) { g.beginPath(); var an = z * 1.571 + .4; g.arc(Math.cos(an) * 3.2, Math.sin(an) * 3.2, 2.1, an + 2.6, an + 4.1); g.stroke(); } g.restore(); }
    function drawShoot() {
      if (beam) {
        var tp = posOf(beam.ref), x1 = beam.x1, y1 = beam.y1, x2 = tp.x, y2 = tp.y, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, a = beam.t > .7 ? 1 - (beam.t - .7) / .25 : 1, N = 38, q, p;
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
        [[7, '255,90,10', .35, 1], [3.4, '255,180,40', .8, 1], [1.3, '255,255,230', 1, .5]].forEach(function (ly, li) {
          for (var s2 = 0; s2 < (li === 0 ? 2 : 3); s2++) {
            g.strokeStyle = 'rgba(' + ly[1] + ',' + (ly[2] * a) + ')'; g.lineWidth = ly[0] * (s2 ? .6 : 1); g.beginPath();
            for (q = 0; q <= N; q++) { var f = q / N, amp = (3 + 4 * Math.sin(f * 3.14)) * ly[3] * (s2 ? .8 : 1), wv = Math.sin(f * 22 - T * 46 + s2 * 2.1) * amp + Math.sin(f * 9 - T * 27) * amp * .5; p = [x1 + dx * f + nx * wv, y1 + dy * f + ny * wv]; if (q === 0) { g.moveTo(p[0], p[1]); } else { g.lineTo(p[0], p[1]); } }
            g.stroke();
          }
        });
        glow(g, x2, y2, 22, 'rgba(255,170,50,A)', .9 * a); glow(g, x1, y1, 14, 'rgba(255,200,90,A)', .8 * a);
        for (q = 0; q < 9; q++) { var ang = (q / 9) * 6.283 + T * 12, rr0 = 5 + (T * 53 + q * 7) % 12; g.fillStyle = 'rgba(255,235,150,' + (.85 * a) + ')'; g.fillRect(x2 + Math.cos(ang) * rr0, y2 + Math.sin(ang) * rr0, 1.4, 1.4); }
        g.restore();
      }
      walkers.forEach(function (w) { if (w.liz && w.frus > 0 && vis(w.x)) { frusMark(w); } }); amb.forEach(function (a) { if (a.frus > 0 && vis(a.x)) { frusMark(a); } }); if (mothIdle.frus > 0 && vis(mothIdle.x)) { frusMark(mothIdle); } if (ev.ufo && ev.ufo.frus > 0) { frusMark(ev.ufo); } if (ev.moth && ev.moth.frus > 0) { frusMark(ev.moth); }
      bubbles.forEach(function (b) {
        var pp = posOf(b.ref); if (!vis(pp.x)) { return; } var al = Math.max(0, Math.min(1, (b.life - b.t) * 3, b.t * 8 + .3)), fs = 6.4; g.save(); g.globalAlpha = al; g.font = '700 ' + fs + 'px "IBM Plex Sans",Arial,sans-serif'; g.textAlign = 'center'; var tw = g.measureText(b.text).width + 8, bx = pp.x, by = pp.y - 20 - Math.min(5, b.t * 4);
        g.fillStyle = '#fffdf3'; g.strokeStyle = '#1b1f33'; g.lineWidth = .9; g.beginPath(); g.moveTo(bx - tw / 2 + 3, by - 9); g.lineTo(bx + tw / 2 - 3, by - 9); g.quadraticCurveTo(bx + tw / 2, by - 9, bx + tw / 2, by - 6); g.lineTo(bx + tw / 2, by + 1); g.quadraticCurveTo(bx + tw / 2, by + 4, bx + tw / 2 - 3, by + 4); g.lineTo(bx + 3, by + 4); g.lineTo(bx - 1, by + 9); g.lineTo(bx - 2, by + 4); g.lineTo(bx - tw / 2 + 3, by + 4); g.quadraticCurveTo(bx - tw / 2, by + 4, bx - tw / 2, by + 1); g.lineTo(bx - tw / 2, by - 6); g.quadraticCurveTo(bx - tw / 2, by - 9, bx - tw / 2 + 3, by - 9); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#1b1f33'; g.fillText(b.text, bx, by); g.restore();
      });
      if (scope.on) {
        lock = null; var bd = 1e9; hits.forEach(function (h) { if (!h.ref) { return; } var d = Math.hypot(h.x - scope.x, h.y - scope.y); if (d < Math.max(16, h.r + 8) && d < scope.r / ZM + 6 && d < bd) { bd = d; lock = h; } });
        var cx = scope.x, cy = scope.y, rr = scope.r;
        g.save(); g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.clip();
        try { g.drawImage(canvas, (cx - rr / ZM) * SC, (cy - rr / ZM) * SC, (2 * rr / ZM) * SC, (2 * rr / ZM) * SC, cx - rr, cy - rr, 2 * rr, 2 * rr); } catch (e1) { }
        g.fillStyle = 'rgba(40,120,70,.12)'; g.fillRect(cx - rr, cy - rr, 2 * rr, 2 * rr);
        scope.lk = lock ? Math.min(1, scope.lk + .03) : 0; var lc = lock ? (scope.lk >= 1 ? '#ff4a3a' : '#ffd34a') : '#aef3b8';
        g.strokeStyle = lc; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.moveTo(cx - 26, cy); g.lineTo(cx - 8, cy); g.moveTo(cx + 8, cy); g.lineTo(cx + 26, cy); g.moveTo(cx, cy - 26); g.lineTo(cx, cy - 8); g.moveTo(cx, cy + 8); g.lineTo(cx, cy + 26); g.stroke();
        g.lineWidth = .7; for (var tk = -2; tk <= 2; tk++) { if (!tk) { continue; } g.beginPath(); g.moveTo(cx - 3, cy + tk * 8 + (tk > 0 ? 18 : -18) * 0); g.lineTo(cx + 3, cy + tk * 8); g.stroke(); }
        g.fillStyle = lc; g.fillRect(cx - .8, cy - .8, 1.6, 1.6);
        if (lock) { g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, 20 - scope.lk * 4, -1.57, -1.57 + 6.283 * scope.lk); g.stroke(); }
        if (lock) { var lx = cx + (lock.x - cx) * ZM, ly = cy + (lock.y - cy) * ZM, lr = Math.min(rr - 6, lock.r * ZM * .8 + 5), pul = 1 + Math.sin(T * 12) * .06; g.strokeStyle = '#ff2a1a'; g.lineWidth = 1.5; g.save(); g.translate(lx, ly); g.scale(pul, pul); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (sg) { g.beginPath(); g.moveTo(sg[0] * lr, sg[1] * (lr - 6)); g.lineTo(sg[0] * lr, sg[1] * lr); g.lineTo(sg[0] * (lr - 6), sg[1] * lr); g.stroke(); }); g.restore(); }
        g.restore();
        g.save(); g.fillStyle = 'rgba(0,0,0,.62)'; g.beginPath(); g.rect(view.sx, 0, view.sw, WH); g.arc(cx, cy, rr, 0, 7, true); g.fill('evenodd'); g.strokeStyle = '#15181c'; g.lineWidth = 3.4; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); g.strokeStyle = 'rgba(200,210,220,.55)'; g.lineWidth = .8; g.beginPath(); g.arc(cx, cy, rr - 2.4, 0, 7); g.stroke();
        g.font = '700 5.6px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillStyle = lock ? '#ff4a3a' : '#9fe6b0'; g.fillText((lock ? (scope.lk >= 1 ? 'LOCKED  FIRE' : 'LOCKING') : 'SCANNING') + '  ' + (Math.round(ZM * 10) / 10) + 'x', cx, cy + rr + 9); g.restore();
      }
      if (lament) {
        var Lm = lament, tt = Lm.t, al = Math.max(0, Math.min(1, tt * 2.5, (7 - tt) * 2)), cxm = Lm.cx, cym = WH * .5; g.save(); g.fillStyle = 'rgba(8,10,20,' + (.74 * al) + ')'; g.fillRect(view.sx, 0, view.sw, WH);
        var leave = tt > 4.6, off = leave ? (tt - 4.6) * (tt - 4.6) * 90 : 0, bob = Math.sin(tt * 5) * (leave ? 0 : 1.6);
        g.globalAlpha = al; var spot = g.createRadialGradient(cxm, cym + 10, 10, cxm, cym + 10, 150); spot.addColorStop(0, 'rgba(255,230,160,.28)'); spot.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = spot; g.fillRect(cxm - 160, cym - 140, 320, 300);
        if (Lm.kind === 'liz') { person(g, cxm + off, cym + 118 + bob, 120, Lm.o, T, leave ? tt * 6 : 0, leave, leave, ''); if (!leave) { g.fillStyle = 'rgba(150,200,255,.9)'; for (var td = 0; td < 3; td++) { var ty = ((tt * 40 + td * 17) % 50); g.beginPath(); g.ellipse(cxm - 6 + (td % 2) * 12, cym + 12 + ty, 1.4, 2.4, 0, 0, 7); g.fill(); } } }
        else if (Lm.kind === 'ufo') { var sink = leave ? -off * 1.2 : Math.min(26, tt * 9), wob = leave ? 0 : Math.sin(tt * 14) * 1.6; ufo(g, cxm + (leave ? off * 1.6 : wob), cym + 20 + sink, 3.4, T, 0, 0); if (!leave) { for (var sm = 0; sm < 7; sm++) { var sy2 = ((tt * 30 + sm * 11) % 60); g.fillStyle = 'rgba(70,70,76,' + Math.max(0, .5 - sy2 / 140) + ')'; g.beginPath(); g.arc(cxm - 14 + sm * 5 + Math.sin(sm + tt) * 3, cym + 4 + sink - sy2, 3 + sy2 / 14, 0, 7); g.fill(); } } }
        else { moth(g, cxm - off * .6, cym + 26 - (leave ? off * 1.1 : -Math.sin(tt * 3) * 2), 1.25, T, leave ? 'fly' : 'cling'); }
        g.globalAlpha = al; var shown = Lm.text.slice(0, Math.min(Lm.text.length, Math.floor(tt * 24))), words = shown.split(' '), lines = [], cur = ''; g.font = '700 9.5px "Special Elite","Courier New",monospace'; words.forEach(function (wd) { if (g.measureText(cur + wd).width > 200) { lines.push(cur); cur = ''; } cur += wd + ' '; }); lines.push(cur);
        var bw = 220, bh = 14 + lines.length * 12, bx2 = cxm - bw / 2, by2 = cym - 138; g.fillStyle = '#fffdf3'; g.strokeStyle = '#1b1f33'; g.lineWidth = 1.2; g.beginPath(); g.rect(bx2, by2, bw, bh); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cxm - 6, by2 + bh); g.lineTo(cxm, by2 + bh + 10); g.lineTo(cxm + 6, by2 + bh); g.closePath(); g.fillStyle = '#fffdf3'; g.fill(); g.stroke(); g.fillStyle = '#1b1f33'; g.textAlign = 'center'; lines.forEach(function (ln, li) { g.fillText(ln.trim(), cxm, by2 + 16 + li * 12); });
        g.restore();
      }
    }
    function layer(l) { g.drawImage(BK['L' + l], view.sx * SC, 0, view.sw * SC, WH * SC, view.sx, 0, view.sw, WH); }
    function vis(x) { return x > view.sx - 60 && x < view.sx + view.sw + 60; }
    function draw() {
      view.sx = Math.max(0, view.x0 - 80); view.sw = Math.min(WW - view.sx, view.w + 160); hits = [];
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(view.sx * SC, 0, view.sw * SC, WH * SC); g.setTransform(SC, 0, 0, SC, 0, 0);
      g.save(); g.beginPath(); g.rect(view.sx, 0, view.sw, WH); g.clip();
      layer(0);
      /* sky traffic behind the blocks: the far saucer and Mothman crossing the moon */
      amb.forEach(function (a) { if (a.l === 0 && vis(a.x)) { ufo(g, a.x, a.y, a.s, T + a.x * .01, 0, 0); hits.push({ k: 'ufo2', x: a.x, y: a.y, r: 22 * a.s, ref: a, kind: 'ufo' }); } });
      if (vis(mothIdle.x)) { moth(g, mothIdle.x, mothIdle.y, .42, T, 'fly'); hits.push({ k: 'moth', x: mothIdle.x, y: mothIdle.y, r: 34, ref: mothIdle, kind: 'moth' }); }
      function lanePass(l) {
        cars.forEach(function (cr) { if (cr.ln.l === l && vis(cr.x)) { var k = sc(cr.ln.y); car(g, cr.x, cr.ln.y + 2, 36 * k, cr.ln.d, cr.kind, cr.col, T); hits.push({ k: 'car', x: cr.x, y: cr.ln.y - 5 * k, r: 22 * k }); } });
        walkers.forEach(function (w) { if (w.l === l && vis(w.x)) { var h = 17 * sc(w.fy); person(g, w.x, w.fy, h, w.o, T, w.ph, w.d < 0, true); hits.push({ k: w.liz ? 'liz' : 'city', x: w.x, y: w.fy - h * .5, r: Math.max(7, h * .75), ref: w.liz ? w : null, kind: w.liz ? 'liz' : '' }); } });
      }
      lanePass(0); layer(1); lanePass(1);
      /* the saucer slides between the blocks along the avenue, then beams up a commuter */
      amb.forEach(function (a) { if (a.l === 1 && vis(a.x)) { ufo(g, a.x, a.y, a.s, T + a.x * .01, 0, 0); hits.push({ k: 'ufo2', x: a.x, y: a.y, r: 24, ref: a, kind: 'ufo' }); } });
      var u = ev.ufo; if (u) {
        var gyr = 232, ghh = 17 * sc(228), lift = u.h.lift, hy = gyr - lift * (gyr - (u.y + 10)), hh = ghh * (1 - lift * .55);
        if (u.ph < 3) { person(g, u.h.x, hy, hh, u.h.o, T, 0, false, false, lift > 0 ? 'carried' : ''); hits.push({ k: 'ufo', x: u.h.x, y: hy - hh / 2, r: 12 }); }
        else if (u.t < .15) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, u.x, u.y + 6, 24, 'rgba(255,255,255,A)', .9); g.restore(); }
        ufo(g, u.x, u.y, 1.3, T, u.beam, gyr); hits.push({ k: 'ufo', x: u.x, y: u.y, r: 30, ref: u, kind: 'ufo' });
      }
      layer(2); g.drawImage(BK.LT, view.sx * SC, 0, view.sw * SC, WH * SC, view.sx, 0, view.sw, WH);
      lanePass(2);
      var s = ev.snatch; if (s) {
        var fy = 331, hgt = 17 * sc(fy), sink = s.sink * 13;
        g.save(); g.beginPath(); g.rect(s.ex - 60, 200, 120, 333 - 200); g.clip();
        if (s.ph < 1.5 && s.ph === 0) { person(g, s.hx, fy, hgt, s.ho, T, 0, s.dir < 0, false); person(g, s.lx, fy, hgt, s.lo, T, T * 2.6, s.dir < 0, true); }
        else { var pose = s.ph >= 1 ? 'struggle' : ''; person(g, s.hx, fy + sink, hgt, s.ho, T, 0, s.dir < 0, false, pose); person(g, s.lx, fy + sink, hgt, s.lo, T, T * 1.8, s.dir < 0, s.ph === 2); }
        g.restore(); hits.push({ k: 'snatch', x: s.lx, y: fy - hgt / 2, r: 16 });
        if (s.ph === 1) { g.fillStyle = '#fff'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillText('!', s.hx, fy - hgt - 3); }
      }
      var m = ev.moth; if (m) {
        var hr = m.hr; g.save(); g.globalCompositeOperation = 'lighter'; if (m.ph >= 1) { glow(g, hr.wx, hr.wy, 14, 'rgba(255,214,140,A)', .6 + Math.sin(T * 6) * .15); } g.restore();
        if (m.ph === 1 || m.ph === 2) { var pp = m.ph === 2 ? m.px : 0; person(g, hr.wx + m.side * pp * 4, hr.wy + 4, 8.5, m.o, T, 0, false, false, m.ph === 2 ? 'struggle' : ''); }
        var carry = m.ph === 3; moth(g, m.x, m.y, .36, T, m.ph === 1 || m.ph === 2 ? 'cling' : 'fly');
        if (carry) { person(g, m.x, m.y + 11, Math.max(4, 9 - m.t * .5), m.o, T, 0, false, false, 'carried'); }
        hits.push({ k: 'moth', x: m.x, y: m.y, r: 30, ref: m, kind: 'moth' });
      }
      amb.forEach(function (a) { if (a.l === 3 && vis(a.x)) { ufo(g, a.x, a.y, a.s, T + a.x * .01, 0, 0); hits.push({ k: 'ufo2', x: a.x, y: a.y, r: 40, ref: a, kind: 'ufo' }); } });
      /* beacons on the rooftops */
      var on = Math.sin(T * 3) > 0; if (on) { g.save(); g.globalCompositeOperation = 'lighter'; BLINK.forEach(function (b) { if (vis(b[0])) { glow(g, b[0], b[1], 5, 'rgba(255,50,50,A)', .9); } }); g.restore(); }
      /* warm haze over everything: the city glow rising */
      var hz = g.createLinearGradient(0, 300, 0, 450); hz.addColorStop(0, 'rgba(255,140,80,0)'); hz.addColorStop(1, 'rgba(255,120,70,.12)'); g.fillStyle = hz; g.fillRect(view.sx, 300, view.sw, 150);
      drawShoot();
      g.restore();
    }
    function frame(ts) { if (!alive || !canvas.isConnected) { return; } var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; step(dt); draw(); requestAnimationFrame(frame); }
    requestAnimationFrame(function (ts) { last = ts; frame(ts); });
    return {
      setView: function (x0, w) { view.x0 = Math.max(0, x0); view.w = w; },
      hit: function (wx, wy) { var best = null, bd = 1e9; hits.forEach(function (h) { var d = Math.hypot(wx - h.x, wy - h.y); if (d < h.r + 6 && d < bd) { bd = d; best = h.k; } }); return best; },
      setScope: function (on, wx, wy) { scope.on = on ? 1 : 0; scope.x = wx; scope.y = wy; if (!on) { lock = null; } },
      zoom: function (d) { ZM = Math.max(1.5, Math.min(5, ZM + d)); return ZM; },
      locked: function () { return lock ? lock.kind : null; },
      fire: function (wx, wy) { if (lament) { return { busy: 1 }; } if (scope.on && lock) { return shoot(lock); } beam = { ref: { x: wx, y: wy }, t: 0, x1: view.x0 + view.w / 2, y1: WH + 6 }; tone(300); return { miss: 1 }; },
      stop: function () { alive = false; }
    };
  }
  root.Balcony = { create: create };
}(window));
