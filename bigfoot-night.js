/* Bigfoot Night: a first-person horror cartridge for the Rabbit Hole TV console. Walk a dark forest trail 120 m to your truck.
   Something is stalking you and it is faster than you. You cannot fight it and you cannot outrun it: the only ways to make it back off are
   to throw it BIGFOOT JERKY or to blast it with the powerful FLASHLIGHT. window.BigfootNight = { mount(screenEl, ctlEl), stop() }. */
(function (root) {
  'use strict';
  var W = 480, H = 360, HOR = 170, F = 300, CAMH = 1.6, LEN = 120, HIT = .22, THROW = .38, AIMY = 196;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Big Night', route: 'bigfoot', cabBlurb: 'First-person horror in the woods. Bigfoot only backs off for jerky or a powerful flashlight.', blurb: 'A Rabbit Hole TV cartridge: first-person horror in the woods. Bigfoot only backs off for jerky or a powerful flashlight.', icon: '' });
  var timers = { raf: 0, keys: null, keysUp: null }, actx = null;
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } if (timers.keysUp) { window.removeEventListener('keyup', timers.keysUp); timers.keysUp = null; } }
  function thump(vol, f) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f || 55; g.gain.value = 0; o.connect(g); g.connect(actx.destination); var t = actx.currentTime; g.gain.linearRampToValueAtTime(Math.min(.3, vol), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .25); o.start(t); o.stop(t + .3); } catch (e) { } }

  /* ---- hyper-real painted sprites (cached offscreen bitmaps) ---- */
  var BM = null;
  function mk(w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
  function rngf(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function sm(g, pts) { g.beginPath(); g.moveTo((pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2); for (var i = 1; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); }
  function makeBigfoot() {
    var W2 = 360, H2 = 620, cv = mk(W2, H2), g = cv.getContext('2d'), r = rngf(11), i;
    var half = [[180, 36], [199, 44], [213, 64], [221, 90], [224, 114], [217, 138], [228, 152], [264, 168], [306, 194], [328, 232], [338, 292], [344, 362], [348, 432], [352, 492], [360, 532], [357, 562], [346, 582], [334, 570], [330, 540], [322, 500], [312, 440], [304, 392], [297, 346], [289, 328], [281, 362], [273, 422], [269, 482], [267, 552], [275, 592], [286, 613], [250, 619], [214, 613], [197, 592], [191, 540], [183, 480], [180, 440]];
    var pts = half.slice(); for (i = half.length - 2; i >= 1; i--) { pts.push([360 - half[i][0], half[i][1]]); }
    g.save(); sm(g, pts); g.clip();
    var base = g.createLinearGradient(0, 0, 0, H2); base.addColorStop(0, '#2d1f16'); base.addColorStop(.5, '#241810'); base.addColorStop(1, '#190f0a'); g.fillStyle = base; g.fillRect(0, 0, W2, H2);
    var pal = [[24, 15, 10], [46, 31, 22], [70, 48, 34], [98, 68, 47], [132, 96, 66], [168, 128, 92]];
    g.lineCap = 'round';
    for (var pass = 0; pass < 3; pass++) {
      var N = pass === 0 ? 9000 : pass === 1 ? 9000 : 5000;
      for (i = 0; i < N; i++) {
        var x = 40 + r() * 280, y = 30 + r() * 590, len = pass === 2 ? 6 + r() * 10 : 10 + r() * 20, ang = Math.PI / 2 + ((x - 180) / 180) * .38 + (r() - .5) * .7;
        var lit = Math.max(0, Math.min(1, .75 - (x - 120) / 330 - y / 1500 + (r() - .5) * .5)), pi = pass === 0 ? Math.floor(lit * 2.2) : pass === 1 ? 1 + Math.floor(lit * 3) : 2 + Math.floor(lit * 3.6), c0 = pal[Math.max(0, Math.min(5, pi))];
        g.strokeStyle = 'rgba(' + c0[0] + ',' + c0[1] + ',' + c0[2] + ',' + (pass === 0 ? .75 : .3 + r() * .4) + ')'; g.lineWidth = pass === 2 ? .5 + r() * .6 : .7 + r() * 1.1;
        var ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2 + (r() - .5) * 5, (y + ey) / 2, ex, ey); g.stroke();
      }
    }
    /* volume: edge falloff, occlusion between arms and torso, mass shading */
    var vg = g.createRadialGradient(180, 300, 70, 180, 300, 300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.7, 'rgba(0,0,0,.18)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W2, H2);
    [[292, 340, 20, 110], [68, 340, 20, 110], [180, 430, 50, 80]].forEach(function (o) { var og = g.createRadialGradient(o[0], o[1], 2, o[0], o[1], o[3]); og.addColorStop(0, 'rgba(0,0,0,.55)'); og.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = og; g.beginPath(); g.ellipse(o[0], o[1], o[2] * 2, o[3], 0, 0, 7); g.fill(); });
    var hl = g.createLinearGradient(80, 150, 300, 330); hl.addColorStop(0, 'rgba(190,140,95,.22)'); hl.addColorStop(.6, 'rgba(190,140,95,0)'); g.fillStyle = hl; g.fillRect(0, 140, W2, 260);
    /* face */
    var fg = g.createRadialGradient(180, 104, 4, 180, 104, 46); fg.addColorStop(0, 'rgba(58,42,36,.98)'); fg.addColorStop(.75, 'rgba(34,24,20,.95)'); fg.addColorStop(1, 'rgba(34,24,20,0)'); g.fillStyle = fg; g.beginPath(); g.ellipse(180, 106, 34, 40, 0, 0, 7); g.fill();
    var cg = g.createRadialGradient(168, 112, 2, 168, 112, 16); cg.addColorStop(0, 'rgba(110,84,70,.4)'); cg.addColorStop(1, 'rgba(110,84,70,0)'); g.fillStyle = cg; g.beginPath(); g.arc(168, 112, 16, 0, 7); g.fill();
    var brow = g.createLinearGradient(0, 70, 0, 96); brow.addColorStop(0, 'rgba(18,11,8,.95)'); brow.addColorStop(1, 'rgba(18,11,8,0)'); g.fillStyle = brow; g.beginPath(); g.ellipse(180, 82, 40, 13, 0, 0, 7); g.fill();
    g.fillStyle = '#080403'; [[160, 91], [200, 91]].forEach(function (e) { g.beginPath(); g.ellipse(e[0], e[1], 11, 7, 0, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(14,9,8,.95)'; g.beginPath(); g.ellipse(180, 112, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = '#030201'; g.beginPath(); g.ellipse(173, 115, 3.2, 2.2, .3, 0, 7); g.ellipse(187, 115, 3.2, 2.2, -.3, 0, 7); g.fill();
    g.strokeStyle = 'rgba(6,3,2,.95)'; g.lineWidth = 3; g.beginPath(); g.moveTo(158, 130); g.quadraticCurveTo(180, 138, 202, 130); g.stroke(); g.strokeStyle = 'rgba(120,88,74,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(164, 136); g.quadraticCurveTo(180, 143, 196, 136); g.stroke();
    g.strokeStyle = 'rgba(205,190,170,.5)'; g.lineWidth = .9; [[170, 132], [176, 133], [184, 133], [190, 132]].forEach(function (t) { g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0], t[1] + 2.5); g.stroke(); });
    for (i = 0; i < 260; i++) { var hx = 150 + r() * 60, hy = 42 + r() * 36; g.strokeStyle = 'rgba(' + (70 + r() * 70 | 0) + ',' + (48 + r() * 50 | 0) + ',' + (34 + r() * 30 | 0) + ',' + (.35 + r() * .4) + ')'; g.lineWidth = .7 + r(); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + (hx - 180) * .12 + (r() - .5) * 3, hy + 9 + r() * 10); g.stroke(); }
    /* hands */
    [[348, 566, 1], [12, 566, -1]].forEach(function (h) { var hx = h[0], d = h[2]; g.fillStyle = 'rgba(58,44,38,.96)'; g.beginPath(); g.ellipse(hx - d * 4, 560, 14, 20, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,30,26,.98)'; g.lineWidth = 5; for (var f = -2; f <= 2; f++) { g.beginPath(); g.moveTo(hx - d * 4 + f * 5, 572); g.lineTo(hx - d * 4 + f * 6, 596 - Math.abs(f) * 3); g.stroke(); } g.strokeStyle = 'rgba(150,118,100,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx - d * 8, 548); g.lineTo(hx - d * 8, 590); g.stroke(); });
    g.restore();
    /* fuzzy edge, rim light */
    g.save(); g.lineCap = 'round'; for (i = 0; i < 1400; i++) { var p = pts[(r() * pts.length) | 0], q = pts[(pts.indexOf(p) + 1) % pts.length], tt = r(), px = p[0] + (q[0] - p[0]) * tt, py = p[1] + (q[1] - p[1]) * tt, nx = px - 180, ny = py - 330, nl = Math.hypot(nx, ny) || 1, len2 = 4 + r() * 11, an = Math.atan2(ny, nx) * .35 + Math.PI / 2 * .65 * (nx > 0 ? 1 : -1) * 0 + (r() - .5) * .9;
      var ux = nx / nl * .55 + Math.cos(Math.PI / 2 + (r() - .5)) * .45, uy = ny / nl * .55 + Math.sin(Math.PI / 2 + (r() - .5)) * .45; var rim = px > 200 && py < 330 ? 1 : 0; g.strokeStyle = 'rgba(' + (rim ? 150 : 46) + ',' + (rim ? 112 : 31) + ',' + (rim ? 80 : 22) + ',' + (.35 + r() * .35) + ')'; g.lineWidth = .6 + r() * .9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + ux * len2, py + uy * len2); g.stroke(); }
    g.restore();
    var dk = mk(W2, H2), dg = dk.getContext('2d'); dg.drawImage(cv, 0, 0); dg.globalCompositeOperation = 'source-atop'; dg.fillStyle = 'rgba(4,7,16,.88)'; dg.fillRect(0, 0, W2, H2);
    return { lit: cv, dark: dk, w: W2, h: H2 };
  }
  function makeJerky() {
    var cv = mk(150, 200), g = cv.getContext('2d'), r = rngf(5), i;
    g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(76, 190, 52, 7, 0, 0, 7); g.fill(); g.restore();
    /* bag */
    g.beginPath(); g.moveTo(24, 36); g.lineTo(126, 36); g.quadraticCurveTo(136, 110, 128, 184); g.lineTo(22, 184); g.quadraticCurveTo(14, 110, 24, 36); g.closePath(); g.save(); g.clip();
    var bgl = g.createLinearGradient(20, 0, 130, 0); bgl.addColorStop(0, '#caa88a'); bgl.addColorStop(.5, '#e2d0bc'); bgl.addColorStop(1, '#bf9c80'); g.fillStyle = bgl; g.fillRect(0, 30, 150, 160);
    /* jerky strips */
    for (i = 0; i < 9; i++) { var y0 = 62 + i * 13 + (r() - .5) * 5, x0 = 24 + r() * 10, len = 80 + r() * 20, th = 9 + r() * 5; var sg = g.createLinearGradient(0, y0 - th, 0, y0 + th); sg.addColorStop(0, '#9a5a38'); sg.addColorStop(.45, '#6e3720'); sg.addColorStop(1, '#3d1b0e'); g.fillStyle = sg; g.beginPath(); g.moveTo(x0, y0); for (var u = 0; u <= 10; u++) { g.lineTo(x0 + u * len / 10, y0 - th / 2 + Math.sin(u * 1.3 + i) * 2.6 - (u === 0 || u === 10 ? th * .3 : 0)); } for (u = 10; u >= 0; u--) { g.lineTo(x0 + u * len / 10, y0 + th / 2 + Math.sin(u * 1.1 + i * 2) * 2.4); } g.closePath(); g.fill();
      g.strokeStyle = 'rgba(210,140,100,.25)'; g.lineWidth = .8; for (u = 0; u < 7; u++) { var fy = y0 - th / 2 + 2 + r() * (th - 3); g.beginPath(); g.moveTo(x0 + 3 + r() * 10, fy); g.lineTo(x0 + len - 4 - r() * 12, fy + (r() - .5) * 2); g.stroke(); } g.strokeStyle = 'rgba(30,12,6,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 2, y0 + th / 2); g.lineTo(x0 + len - 2, y0 + th / 2 + 1); g.stroke(); g.fillStyle = 'rgba(255,225,190,.22)'; g.beginPath(); g.ellipse(x0 + len * .35, y0 - th * .22, len * .18, 1.6, 0, 0, 7); g.fill(); for (u = 0; u < 5; u++) { g.fillStyle = 'rgba(240,215,190,.3)'; g.fillRect(x0 + r() * len, y0 - th / 2 + r() * th, 1.2, 1.2); } }
    /* label */
    g.fillStyle = '#b02a1e'; g.fillRect(20, 96, 112, 44); g.fillStyle = '#e6b43c'; g.fillRect(20, 96, 112, 4); g.fillRect(20, 136, 112, 4); g.fillStyle = '#fff'; g.font = '900 15px Arial Black,Arial'; g.textAlign = 'center'; g.fillText('BIGFOOT', 76, 117); g.font = '900 17px Arial Black,Arial'; g.fillStyle = '#ffe9a0'; g.fillText('JERKY', 76, 134);
    /* plastic sheen and wrinkles */
    var sh = g.createLinearGradient(30, 40, 120, 180); sh.addColorStop(0, 'rgba(255,255,255,.38)'); sh.addColorStop(.3, 'rgba(255,255,255,0)'); sh.addColorStop(.7, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(255,255,255,.18)'); g.fillStyle = sh; g.fillRect(0, 30, 150, 160);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(34, 110, 3, 50, .05, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.2; for (i = 0; i < 6; i++) { g.beginPath(); g.moveTo(26 + r() * 20, 150 + r() * 30); g.quadraticCurveTo(70, 140 + r() * 40, 120 + r() * 8, 150 + r() * 30); g.stroke(); }
    g.restore();
    g.strokeStyle = 'rgba(60,40,30,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(24, 36); g.lineTo(126, 36); g.quadraticCurveTo(136, 110, 128, 184); g.lineTo(22, 184); g.quadraticCurveTo(14, 110, 24, 36); g.closePath(); g.stroke();
    /* crimped header */
    var hg = g.createLinearGradient(0, 10, 0, 36); hg.addColorStop(0, '#f0e6d4'); hg.addColorStop(1, '#bfae92'); g.fillStyle = hg; g.fillRect(24, 12, 102, 24); g.strokeStyle = 'rgba(90,70,50,.55)'; g.lineWidth = 1; for (var zx = 24; zx < 126; zx += 3) { g.beginPath(); g.moveTo(zx, 12); g.lineTo(zx + 1.5, 36); g.stroke(); } g.fillStyle = 'rgba(40,25,15,.85)'; g.beginPath(); g.ellipse(75, 22, 7, 3.5, 0, 0, 7); g.fill(); g.fillStyle = '#e6e0d0'; g.beginPath(); g.ellipse(75, 22, 4.2, 1.8, 0, 0, 7); g.fill();
    return cv;
  }
  function makeBattery() {
    var cv = mk(90, 170), g = cv.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(45, 162, 30, 6, 0, 0, 7); g.fill();
    var body = g.createLinearGradient(14, 0, 76, 0); body.addColorStop(0, '#06130c'); body.addColorStop(.18, '#1c5a36'); body.addColorStop(.4, '#2f8a55'); body.addColorStop(.7, '#1a4f30'); body.addColorStop(1, '#04100a');
    g.fillStyle = body; g.beginPath(); g.moveTo(14, 40); g.lineTo(76, 40); g.lineTo(76, 152); g.quadraticCurveTo(45, 160, 14, 152); g.closePath(); g.fill();
    var band = g.createLinearGradient(14, 0, 76, 0); band.addColorStop(0, '#5a3c10'); band.addColorStop(.35, '#f0cf6c'); band.addColorStop(.55, '#fff0b0'); band.addColorStop(1, '#6a4710'); g.fillStyle = band; g.fillRect(14, 62, 62, 7); g.fillRect(14, 124, 62, 7);
    g.fillStyle = '#e8f6ea'; g.font = '900 15px Arial Black,Arial'; g.textAlign = 'center'; g.fillText('HEAVY', 45, 88); g.fillText('DUTY', 45, 103); g.fillStyle = '#ffe36a'; g.font = '800 11px Arial'; g.fillText('D  1.5V', 45, 119);
    var cap = g.createLinearGradient(14, 0, 76, 0); cap.addColorStop(0, '#7a7d84'); cap.addColorStop(.3, '#f4f6fa'); cap.addColorStop(.55, '#b8bcc6'); cap.addColorStop(1, '#5d6068'); g.fillStyle = cap; g.beginPath(); g.moveTo(14, 40); g.lineTo(76, 40); g.quadraticCurveTo(45, 30, 14, 40); g.closePath(); g.fill(); g.fillRect(34, 22, 22, 14); g.beginPath(); g.ellipse(45, 22, 11, 3.4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(45, 22, 11, 3.4, 0, 0, 7); g.stroke();
    g.fillStyle = '#e8d9a0'; g.font = '900 12px Arial'; g.fillText('+', 45, 56);
    var bot = g.createLinearGradient(14, 0, 76, 0); bot.addColorStop(0, '#5d6068'); bot.addColorStop(.4, '#d8dbe2'); bot.addColorStop(1, '#4a4d54'); g.fillStyle = bot; g.beginPath(); g.moveTo(14, 148); g.quadraticCurveTo(45, 158, 76, 148); g.lineTo(76, 154); g.quadraticCurveTo(45, 164, 14, 154); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(26, 70, 5, 52); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(34, 70, 2, 52); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(66, 44, 8, 104);
    return cv;
  }
  function makeStrip() { var cv = mk(70, 22), g = cv.getContext('2d'); var sg = g.createLinearGradient(0, 3, 0, 19); sg.addColorStop(0, '#a35f3a'); sg.addColorStop(.5, '#6a331c'); sg.addColorStop(1, '#3a190c'); g.fillStyle = sg; g.beginPath(); g.moveTo(3, 10); for (var u = 0; u <= 10; u++) { g.lineTo(3 + u * 6.4, 5 + Math.sin(u * 1.4) * 2); } for (u = 10; u >= 0; u--) { g.lineTo(3 + u * 6.4, 16 + Math.sin(u * 1.1 + 2) * 2); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(230,160,110,.3)'; g.lineWidth = .7; for (u = 0; u < 5; u++) { g.beginPath(); g.moveTo(6, 8 + u * 2); g.lineTo(64, 8 + u * 2 + (u % 2)); g.stroke(); } g.fillStyle = 'rgba(255,230,200,.3)'; g.fillRect(14, 7, 24, 1.5); return cv; }
  function mount(host, ctl) {
    stop();
    host.innerHTML = '<canvas class="bn-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none"></canvas><div class="bn-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:0 4% 3%;text-align:center;color:#fff;font:600 clamp(9px,2vw,13px)/1.35 \'IBM Plex Mono\',monospace"><p data-t style="position:absolute;left:4%;right:4%;bottom:15%;margin:0;text-shadow:0 1px 2px #000,0 0 6px #000"></p><button type="button" class="btn" data-go style="background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800;min-height:36px;font-size:clamp(11px,2.2vw,15px);padding:6px 16px">Walk into the woods</button></div>';
    ctl.innerHTML = '<span class="rh-note" style="margin:0">Use the arrow keys or joystick: up walks, left and right turn, down steps back. Hold A for the flashlight, press B to throw jerky. (Keyboard: arrows, F, J. Or drag the screen to look.)</span>';
    if (!BM) { BM = { bf: makeBigfoot(), jk: makeJerky(), bt: makeBattery(), st: makeStrip() }; }
    var cv = host.querySelector('.bn-cv'), tx = host.querySelector('[data-t]'), go = host.querySelector('[data-go]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var trees = [], i, seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (i = 0; i < 260; i++) { var tx0 = (rnd() - .5) * 60; if (Math.abs(tx0) < 3.2) { tx0 += tx0 < 0 ? -4 : 4; } trees.push({ x: tx0, z: -10 + rnd() * (LEN + 70), h: 7 + rnd() * 4, w: .35 + rnd() * .3 }); }
    var S = null, K = { l: 0, r: 0, w: 0, f: 0, s: 0 }, P = null, last = 0;
    var ITEMS = [{ k: 'jerky', x: -1.2, z: 35 }, { k: 'batt', x: 1.4, z: 55 }, { k: 'jerky', x: -1.4, z: 76 }, { k: 'batt', x: 1.2, z: 96 }];
    function fresh() { return { ph: 'brief', px: 0, pz: 0, h: 0, jerky: 2, bat: 100, t: 0, flash: false, bf: { on: false, x: 0, z: 0, st: 'lurk', t: 5, scare: 0, eat: 0 }, items: ITEMS.map(function (o) { return { k: o.k, x: o.x, z: o.z, got: 0 }; }), msg: '', msgT: 0, thumpT: 0, shake: 0, flinch: 0, thrown: [], dead: 0 }; }
    function say(m, t) { S.msg = m; S.msgT = t || 3; }
    function begin() { S = fresh(); S.ph = 'play'; say('It is quiet. Too quiet. Find the truck.', 3.5); tx.style.display = 'none'; go.style.display = 'none'; thump(.2, 60); }
    function finish(win) { S.ph = win ? 'win' : 'lose'; S.flash = false; tx.style.display = ''; go.style.display = ''; go.textContent = 'Try again'; tx.textContent = win ? 'The engine catches, the truck lurches, and something huge swipes the air where your head just was. Nobody will believe you.' : 'It was too close. You cannot outrun it. Only jerky or light.'; if (!win) { S.dead = 1; thump(.4, 40); } }
    function rel(x, z) { var dx = x - S.px, dz = z - S.pz, s = Math.sin(S.h), cs = Math.cos(S.h); return { xc: dx * cs - dz * s, zc: dx * s + dz * cs }; }
    function dist() { var b = S.bf; return Math.hypot(b.x - S.px, b.z - S.pz); }
    function spawn(d) { var b = S.bf, ang = S.h + (Math.random() - .5) * 1.8; b.x = S.px + Math.sin(ang) * d; b.z = Math.min(LEN + 30, S.pz + Math.cos(ang) * d); b.on = true; b.st = 'stalk'; b.scare = 0; }
    function throwJerky() {
      if (S.ph !== 'play') { return; } if (S.jerky <= 0) { say('No jerky left!', 1.5); return; } S.jerky--;
      var b = S.bf, r = rel(b.x, b.z), ang = Math.atan2(r.xc, r.zc);
      if (b.on && b.st !== 'flee' && r.zc > 0 && Math.abs(ang) < .38 && dist() < 30) { b.st = 'eat'; b.eat = 4.5; b.scare = 0; S.thrown.push({ x: b.x, z: b.z, t: 5 }); say('It stops to sniff the jerky... and eats.', 3); thump(.15, 80); }
      else { say('The jerky lands in the dirt. It was not looking at you.', 2.2); }
    }
    function update(dt) {
      var s = S; if (s.ph === 'car') { carUpdate(dt); return; } if (s.ph !== 'play') { return; }
      s.t += dt; s.msgT = Math.max(0, s.msgT - dt); s.shake = Math.max(0, s.shake - dt); s.flinch = Math.max(0, s.flinch - dt);
      var turn = (K.r ? 1 : 0) - (K.l ? 1 : 0); s.h += turn * 1.7 * dt; if (P && P.dx) { s.h += P.dx * .006; P.dx = 0; }
      if (K.w) { s.px += Math.sin(s.h) * 3 * dt; s.pz += Math.cos(s.h) * 3 * dt; } else if (K.s) { s.px -= Math.sin(s.h) * 1.6 * dt; s.pz -= Math.cos(s.h) * 1.6 * dt; }
      s.px = Math.max(-22, Math.min(22, s.px)); s.pz = Math.max(-4, Math.min(LEN, s.pz));
      s.flash = !!K.f && s.bat > 0; if (s.flash) { s.bat = Math.max(0, s.bat - 14 * dt); if (s.bat <= 0) { say('The flashlight dies!', 2); } }
      s.items.forEach(function (o) { if (!o.got && Math.hypot(o.x - s.px, o.z - s.pz) < 1.8) { o.got = 1; if (o.k === 'jerky') { s.jerky++; say('Found a bag of Bigfoot jerky! (' + s.jerky + ')', 2.5); } else { s.bat = Math.min(100, s.bat + 45); say('Fresh flashlight batteries!', 2.5); } thump(.1, 120); } });
      s.thrown = s.thrown.filter(function (j) { j.t -= dt; return j.t > 0; });
      var b = s.bf, d = dist();
      if (b.st === 'lurk') { b.t -= dt; if (b.t <= 0) { spawn(40); say('Something heavy moves in the trees...', 2.5); } }
      else if (b.st === 'stalk') {
        var sp = 3.6 + Math.min(1, s.t / 90), ang = Math.atan2(s.px - b.x, s.pz - b.z) + Math.sin(s.t * 1.7) * .25;
        b.x += Math.sin(ang) * sp * dt; b.z += Math.cos(ang) * sp * dt; d = dist();
        var r = rel(b.x, b.z), a = Math.atan2(r.xc, r.zc);
        if (s.flash && r.zc > 0 && Math.abs(a) < HIT && d < 32) { b.scare += dt; s.shake = .1; if (b.scare >= 1.1) { b.st = 'flee'; b.t = 5; s.flinch = .5; say('It shrieks at the light and crashes into the dark!', 3.2); thump(.3, 45); } } else { b.scare = Math.max(0, b.scare - dt * .6); }
        if (d < 2.3) { finish(false); return; }
        s.thumpT -= dt; if (s.thumpT <= 0) { thump(Math.max(.02, .5 / Math.max(2, d)), 50); s.thumpT = Math.max(.25, d / 22); }
      }
      else if (b.st === 'eat') { b.eat -= dt; if (b.eat <= 0) { b.st = 'flee'; b.t = 5; say('It grunts, finished, and lopes away.', 2.5); } }
      else if (b.st === 'flee') { var fa = Math.atan2(b.x - s.px, b.z - s.pz); b.x += Math.sin(fa) * 7 * dt; b.z += Math.cos(fa) * 7 * dt; b.t -= dt; if (b.t <= 0 || d > 60) { b.st = 'lurk'; b.on = false; b.t = 6 + Math.random() * 5; say('Silence again... for now.', 2); } }
      if (s.pz >= LEN - 1.5) { startCar(); }
    }
    function fog(zc, extra) { return Math.max(0, Math.min(1, .3 * (1 - zc / 60) + (extra || 0))); }
    function litBy(sx, zc) { return S.flash && Math.abs(sx - W / 2) < 110 && zc < 48 ? .62 * (1 - zc / 52) : 0; }
    function proj(xc, zc, y) { return { x: W / 2 + xc / zc * F, y: HOR + (CAMH - y) * F / zc }; }
    function col(r, g, b, k) { return 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')'; }
    function drawBF() {
      var b = S.bf; if (!b.on) { return; } var r = rel(b.x, b.z); if (r.zc < .6) { return; }
      var p0 = proj(r.xc, r.zc, 0), top = proj(r.xc, r.zc, 2.5), sc = F / r.zc, lt = litBy(p0.x, r.zc), k = fog(r.zc) + lt + .05;
      if (r.zc > 46 && !S.flash) { return; }
      var h = (p0.y - top.y) * 1.02, w = h * BM.bf.w / BM.bf.h, bob = Math.sin(S.t * 4.2) * .012 * h, tilt = Math.sin(S.t * 2.1) * .035, cx = p0.x;
      c.save(); c.translate(cx, p0.y); c.rotate(tilt); var fadeA = Math.max(.25, Math.min(1, 1.15 - r.zc / 62));
      /* ground shadow */
      c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(0, 0, w * .38, h * .03, 0, 0, 7); c.fill();
      c.globalAlpha = fadeA; c.drawImage(BM.bf.dark, -w / 2, -h + bob, w, h); var lv = Math.max(0, Math.min(1, (k - .08) / .62)); if (lv > .02) { c.globalAlpha = lv * fadeA; c.drawImage(BM.bf.lit, -w / 2, -h + bob, w, h); } c.globalAlpha = 1;
      /* glowing eyes */
      var ex = w * (20 / 360), ey = -h + bob + h * (91 / 620), es = Math.max(1.1, h * .0085); c.fillStyle = b.st === 'eat' ? '#ffd34a' : '#ff3b2a'; c.shadowColor = c.fillStyle; c.shadowBlur = Math.min(18, 4 + h * .03); c.beginPath(); c.ellipse(-ex, ey, es * 1.5, es, 0, 0, 7); c.ellipse(ex, ey, es * 1.5, es, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(-ex + es * .4, ey - es * .3, es * .35, 0, 7); c.arc(ex + es * .4, ey - es * .3, es * .35, 0, 7); c.fill(); c.restore();
    }
    /* bottom progress bar: the runner heads for the red line at the truck, Bigfoot closes in behind */
    function truckBar(s) {
      var bx0 = 96, bx1 = 396, bw = bx1 - bx0, by = H - 17, fr = Math.max(0, Math.min(1, s.pz / LEN)), rx = bx0 + bw * fr, left = Math.max(0, Math.ceil(LEN - s.pz)), b = s.bf, dd = b.on ? dist() : 99, near = b.on && b.st !== 'flee' ? Math.max(0, Math.min(1, 1 - dd / 40)) : 0;
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(bx0 - 78, by - 24, bw + 170, 38); c.textBaseline = 'middle';
      c.fillStyle = '#1a2036'; c.fillRect(bx0, by - 3, bw, 7); c.fillStyle = '#e8c86a'; c.fillRect(bx0, by - 3, bw * fr, 7); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.strokeRect(bx0 + .5, by - 2.5, bw - 1, 7);
      c.fillStyle = 'rgba(255,255,255,.4)'; for (var m = 20; m < LEN; m += 20) { c.fillRect(bx0 + bw * m / LEN, by + 4, 1, 3); }
      /* red line at the truck */
      c.shadowColor = '#ff2a1a'; c.shadowBlur = 8; c.fillStyle = '#ff2a1a'; c.fillRect(bx1 - 1, by - 13, 3, 24); c.shadowBlur = 0; c.fillStyle = '#2a3a52'; c.fillRect(bx1 + 6, by - 4, 18, 8); c.fillRect(bx1 + 9, by - 9, 9, 6); c.fillStyle = '#0a0f18'; c.beginPath(); c.arc(bx1 + 10, by + 5, 2.4, 0, 7); c.arc(bx1 + 20, by + 5, 2.4, 0, 7); c.fill();
      c.font = '700 9px monospace'; c.textAlign = 'left'; c.fillStyle = '#ffd34a'; c.fillText(left + ' m', bx0 - 72, by - 6); c.fillStyle = '#cfe0ff'; c.font = '600 8px monospace'; c.fillText('to the truck', bx0 - 72, by + 6);
      /* Bigfoot behind the runner: the closer, the bigger and the redder */
      if (b.on && b.st !== 'flee') {
        var gx = Math.max(bx0 - 10, rx - 10 - (1 - near) * 70), sc = .9 + near * .9, sw = Math.sin(s.t * 9) * 3 * sc; c.save(); c.translate(gx, by - 2); c.scale(sc, sc); c.fillStyle = near > .6 ? '#4a2a18' : '#3a2616'; c.fillRect(-5, -15, 10, 13); c.beginPath(); c.arc(0, -18, 4.6, 0, 7); c.fill(); c.fillRect(-4, -3, 3, 5 + sw * .3); c.fillRect(1, -3, 3, 5 - sw * .3); c.fillRect(-8, -14 + sw * .4, 3, 9); c.fillRect(5, -14 - sw * .4, 3, 9); c.fillStyle = '#ff3b2a'; c.fillRect(-2.5, -19, 1.8, 1.6); c.fillRect(1, -19, 1.8, 1.6); c.restore();
        c.font = '700 8px monospace'; c.textAlign = 'center'; c.fillStyle = near > .6 ? '#ff6a5e' : '#ffb46a'; c.fillText(Math.ceil(dd) + ' m', gx, by - 24 * sc - 6);
      } else { c.font = '700 9px monospace'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.4)'; c.fillText(b.on ? 'it ran off' : '?', Math.max(bx0, rx - 40), by - 12); }
      /* the runner: legs pump when you are walking */
      var run = K.w ? 1 : 0, lp = Math.sin(s.t * (run ? 16 : 4)) * (run ? 4 : 1); c.save(); c.translate(rx, by - 2); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(0, -17, 3.4, 0, 7); c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -14); c.lineTo(1, -6); c.moveTo(0, -12); c.lineTo(5 - lp * .4, -9); c.moveTo(0, -12); c.lineTo(-4 + lp * .4, -9); c.moveTo(1, -6); c.lineTo(1 + lp, 2); c.moveTo(1, -6); c.lineTo(1 - lp, 2); c.stroke(); c.restore();
      c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    }
    function draw() {
      if (S.car && (S.ph === 'car' || S.ph === 'win')) { drawCar(); return; }
      var s = S, g = c.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, '#02030a'); g.addColorStop(1, '#0d1626'); c.fillStyle = g; c.fillRect(0, 0, W, HOR);
      var g2 = c.createLinearGradient(0, HOR, 0, H); g2.addColorStop(0, '#0b120d'); g2.addColorStop(1, '#030503'); c.fillStyle = g2; c.fillRect(0, HOR, W, H - HOR);
      var ox = s.shake > 0 ? (Math.random() - .5) * 6 : 0, oy = s.shake > 0 ? (Math.random() - .5) * 6 : 0; c.save(); c.translate(ox, oy);
      for (var z = Math.max(-4, Math.floor(s.pz) - 4); z < s.pz + 60 && z < LEN + 4; z += 4) { var q = [[-2, z], [2, z], [2, z + 4], [-2, z + 4]].map(function (p) { var r = rel(p[0], p[1]); return { zc: r.zc, xc: r.xc }; }); if (q.some(function (u) { return u.zc < .5; })) { continue; } var pp = q.map(function (u) { return proj(u.xc, u.zc, 0); }); var zk = q[0].zc; c.fillStyle = col(70, 58, 40, fog(zk, litBy(W / 2, zk) * .8) + .03); c.beginPath(); c.moveTo(pp[0].x, pp[0].y); pp.slice(1).forEach(function (u) { c.lineTo(u.x, u.y); }); c.fill(); }
      var list = []; trees.forEach(function (t) { var r = rel(t.x, t.z); if (r.zc > .8 && r.zc < 62 && Math.abs(r.xc) < r.zc * 1.2 + 4) { list.push({ t: t, r: r }); } });
      s.items.forEach(function (o) { if (!o.got) { var r = rel(o.x, o.z); if (r.zc > .8 && r.zc < 62) { list.push({ o: o, r: r }); } } });
      s.thrown.forEach(function (j) { var r = rel(j.x, j.z); if (r.zc > .8) { list.push({ j: j, r: r }); } });
      list.push({ truck: 1, r: rel(0, LEN + 4) }); list.push({ bf: 1, r: s.bf.on ? rel(s.bf.x, s.bf.z) : { zc: -1 } });
      list.sort(function (a, b) { return b.r.zc - a.r.zc; });
      list.forEach(function (e) {
        var r = e.r; if (r.zc < .8) { return; }
        if (e.t) { var t = e.t, p0 = proj(r.xc, r.zc, 0), pt = proj(r.xc, r.zc, t.h), k = fog(r.zc, litBy(p0.x, r.zc)) + .02, wd = t.w * F / r.zc; c.fillStyle = col(50, 36, 28, k * 2); c.fillRect(p0.x - wd / 2, pt.y, wd, p0.y - pt.y); c.fillStyle = col(20, 46, 30, k * 2.1); var cy = proj(r.xc, r.zc, 2.5), cw = 2.2 * F / r.zc; c.beginPath(); c.moveTo(p0.x, pt.y - 1.5 * F / r.zc); c.lineTo(p0.x - cw, cy.y); c.lineTo(p0.x + cw, cy.y); c.fill(); c.beginPath(); c.moveTo(p0.x, cy.y - 2 * F / r.zc); c.lineTo(p0.x - cw * 1.25, cy.y + F / r.zc * 1.2); c.lineTo(p0.x + cw * 1.25, cy.y + F / r.zc * 1.2); c.fill(); }
        else if (e.o) { var pi = proj(r.xc, r.zc, 0), pulse = .6 + .4 * Math.sin(s.t * 5), jk = e.o.k === 'jerky', hh = (jk ? .62 : .5) * F / r.zc, bm = jk ? BM.jk : BM.bt, ww = hh * bm.width / bm.height, lk = Math.max(.5, Math.min(1, fog(r.zc, litBy(pi.x, r.zc)) * 2.6 + .45)); c.save(); var ag = c.createRadialGradient(pi.x, pi.y - hh * .4, 1, pi.x, pi.y - hh * .4, hh * 1.1); ag.addColorStop(0, jk ? 'rgba(255,150,70,' + (.3 * pulse) + ')' : 'rgba(120,255,170,' + (.3 * pulse) + ')'); ag.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = ag; c.fillRect(pi.x - hh * 1.2, pi.y - hh * 1.5, hh * 2.4, hh * 2.2); c.globalAlpha = lk; c.drawImage(bm, pi.x - ww / 2, pi.y - hh, ww, hh); c.restore(); }
        else if (e.j) { var p2 = proj(r.xc, r.zc, 0), sw = Math.max(8, .5 * F / r.zc); c.drawImage(BM.st, p2.x - sw / 2, p2.y - sw * .3, sw, sw * .31); }
        else if (e.truck) { var tp = proj(r.xc, r.zc, 0), sc = F / r.zc; c.fillStyle = '#2a3a52'; c.fillRect(tp.x - 1.1 * sc, tp.y - 1.3 * sc, 2.2 * sc, 1.3 * sc); c.fillStyle = '#16202f'; c.fillRect(tp.x - .8 * sc, tp.y - 1.9 * sc, 1.6 * sc, .7 * sc); c.save(); c.shadowColor = '#fff6c0'; c.shadowBlur = 24; c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(tp.x - .7 * sc, tp.y - .8 * sc, Math.max(2, .22 * sc), 0, 7); c.arc(tp.x + .7 * sc, tp.y - .8 * sc, Math.max(2, .22 * sc), 0, 7); c.fill(); c.restore(); }
        else if (e.bf) { drawBF(); }
      });
      c.restore();
      /* flashlight cone and darkness vignette */
      if (s.flash) { var fg = c.createRadialGradient(W / 2, AIMY, 8, W / 2, AIMY, 210); fg.addColorStop(0, 'rgba(255,250,220,.36)'); fg.addColorStop(.5, 'rgba(255,245,200,.12)'); fg.addColorStop(1, 'rgba(255,245,200,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H); }
      var vg = c.createRadialGradient(W / 2, H / 2, 70, W / 2, H / 2, 300); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.78)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      if (s.flinch > 0) { c.fillStyle = 'rgba(255,255,255,' + s.flinch + ')'; c.fillRect(0, 0, W, H); }
      /* aim ring: the flashlight kill zone and the jerky throw zone */
      if (s.ph === 'play') {
        var bf = s.bf, rr = bf.on ? rel(bf.x, bf.z) : null, an = rr && rr.zc > 0 ? Math.atan2(rr.xc, rr.zc) : 9, dd0 = bf.on ? dist() : 99, vis = bf.on && bf.st !== 'flee' && rr && rr.zc > 0;
        var inL = vis && Math.abs(an) < HIT && dd0 < 32, inJ = vis && Math.abs(an) < THROW && dd0 < 30, ringR = Math.tan(HIT) * F;
        c.save(); c.lineWidth = 2; c.strokeStyle = inL ? (s.flash ? '#ff5148' : '#7cf0a0') : 'rgba(255,255,255,.5)'; c.setLineDash(inL ? [] : [5, 4]); c.beginPath(); c.arc(W / 2, AIMY, ringR, 0, 7); c.stroke(); c.setLineDash([]); c.strokeStyle = c.fillStyle = inL ? '#7cf0a0' : 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(W / 2 - 8, AIMY); c.lineTo(W / 2 + 8, AIMY); c.moveTo(W / 2, AIMY - 8); c.lineTo(W / 2, AIMY + 8); c.stroke();
        c.font = '700 8px monospace'; c.textAlign = 'center'; c.fillStyle = inL ? '#7cf0a0' : 'rgba(255,255,255,.55)'; c.fillText(inL ? 'ON TARGET' : 'LIGHT ZONE', W / 2, AIMY + ringR + 11);
        if (s.jerky > 0) { var jx = Math.tan(THROW) * F; c.strokeStyle = inJ ? 'rgba(255,170,90,.9)' : 'rgba(255,170,90,.35)'; c.lineWidth = 1; c.setLineDash([3, 5]); c.beginPath(); c.moveTo(W / 2 - jx, AIMY - 60); c.lineTo(W / 2 - jx, AIMY + 60); c.moveTo(W / 2 + jx, AIMY - 60); c.lineTo(W / 2 + jx, AIMY + 60); c.stroke(); c.setLineDash([]); c.fillStyle = inJ ? '#ffb27a' : 'rgba(255,170,90,.5)'; c.fillText(inJ ? 'JERKY IN RANGE' : 'JERKY ZONE', W / 2 + jx - 2, AIMY - 64); }
        c.restore();
        /* Bigfoot meter */
        var lab, pct, colr, sub = ''; if (bf.on && bf.st === 'stalk') { lab = 'BIGFOOT  ' + Math.round(dd0) + ' m'; pct = Math.min(1, bf.scare / 1.1); colr = '#ffe9a0'; sub = inL && s.flash ? 'BLINDING IT...' : (dd0 >= 32 ? 'too far for the light' : 'aim the light, hold A'); }
        else if (bf.on && bf.st === 'eat') { lab = 'BIGFOOT EATING'; pct = Math.max(0, bf.eat / 4.5); colr = '#ff9a4a'; sub = Math.ceil(bf.eat) + ' s left'; }
        else if (bf.on && bf.st === 'flee') { lab = 'BIGFOOT FLEEING'; pct = Math.max(0, bf.t / 5); colr = '#9fb6e8'; sub = 'it is running'; }
        else { lab = 'BIGFOOT'; pct = 0; colr = '#555'; sub = 'out of sight'; }
        var mw = 200, mx = W / 2 - mw / 2, my = 56; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(mx - 6, my - 12, mw + 12, 34); c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.fillText(lab, mx, my - 3); c.textAlign = 'right'; c.fillStyle = colr; c.font = '600 8px monospace'; c.fillText(sub, mx + mw, my - 3); c.fillStyle = '#26324f'; c.fillRect(mx, my + 2, mw, 9); c.fillStyle = colr; c.fillRect(mx, my + 2, mw * pct, 9); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.strokeRect(mx + .5, my + 2.5, mw - 1, 8);
      }
      /* HUD */
      c.textBaseline = 'middle'; c.font = '700 11px monospace'; c.textAlign = 'left'; c.fillStyle = '#ffd34a'; c.fillStyle = '#ff9a4a'; c.drawImage(BM.jk, 8, 3, 13, 17); c.fillText('x' + s.jerky, 24, 12);
      c.drawImage(BM.bt, 60, 3, 9, 17); c.fillStyle = '#26324f'; c.fillRect(100, 7, 70, 9); c.fillStyle = s.bat < 25 ? '#ff7a6e' : '#ffe9a0'; c.fillRect(100, 7, 70 * s.bat / 100, 9); c.fillStyle = '#fff'; c.font = '600 8px monospace'; c.fillText('LIGHT', 175, 12);
      if (s.ph === 'play') { truckBar(s); }
      var b = s.bf; if (s.ph === 'play' && b.on && b.st === 'stalk') { var r = rel(b.x, b.z), a = Math.atan2(r.xc, r.zc), dd = dist(); if (Math.abs(a) > .6) { c.fillStyle = 'rgba(255,60,40,' + Math.min(.9, 14 / dd) + ')'; c.font = '700 30px monospace'; c.textAlign = a > 0 ? 'right' : 'left'; c.fillText(a > 0 ? '▶' : '◀', a > 0 ? W - 10 : 10, HOR); } }
      c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 11px monospace'; if (s.msgT > 0) { c.globalAlpha = Math.min(1, s.msgT); c.fillText(s.msg, W / 2, 92); c.globalAlpha = 1; }
      if (s.ph === 'brief') { c.fillStyle = 'rgba(0,0,0,.88)'; c.fillRect(0, 24, W, 294); c.fillStyle = '#c0392b'; c.font = '700 24px "Special Elite","Courier New",monospace'; c.fillText('BIG NIGHT', W / 2, 58); c.fillStyle = '#cfe0ff'; c.font = '600 10px monospace';
        ['Your truck is 120 metres down the trail. Something is following you.', 'It is faster than you. You cannot fight it. You cannot outrun it.', 'Only two things make it back off:', '', 'BIGFOOT JERKY: throw it while it faces you, and it stops to eat.', 'A POWERFUL FLASHLIGHT: hold the beam on it for a second and it flees.', '', 'Find more jerky and batteries on the trail. Watch for its red eyes.'].forEach(function (l, n) { c.fillText(l, W / 2, 96 + n * 20); }); }
      if (s.ph === 'lose') { c.fillStyle = 'rgba(120,0,0,.55)'; c.fillRect(0, 0, W, H); var b2 = s.bf, sc2 = 5; c.fillStyle = '#120a07'; c.beginPath(); c.ellipse(W / 2, H * .6, 140, 190, 0, 0, 7); c.fill(); c.fillStyle = '#ff3b2a'; c.shadowColor = '#ff3b2a'; c.shadowBlur = 20; c.beginPath(); c.arc(W / 2 - 40, H * .42, 9, 0, 7); c.arc(W / 2 + 40, H * .42, 9, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = '700 22px "Special Elite","Courier New",monospace'; c.fillText('IT GOT YOU', W / 2, 60); }
      if (s.ph === 'win') { c.fillStyle = 'rgba(255,246,192,.2)'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6c0'; c.font = '700 22px "Special Elite","Courier New",monospace'; c.fillText('YOU MADE IT', W / 2, 90); }
      c.textBaseline = 'alphabetic';
    }

    /* ending: the truck. Tap to crank the engine; the car starts as Bigfoot lunges and misses. */
    function startCar() { S.ph = 'car'; S.flash = false; S.bf.on = false; S.car = { bar: 0, t: 0, st: 'crank', mt: 0, bd: 22, fwd: 0, tap: 0, key: 0 }; say('You tumble into the truck. Turn the key! Tap A or click to crank it.', 5); thump(.3, 70); }
    function carTap() { var k = S.car; if (!k || k.st !== 'crank') { return; } k.bar = Math.min(100, k.bar + 11); k.tap = .12; thump(.08, 90 + k.bar); if (k.bar >= 100) { k.st = 'start'; k.mt = 0; thump(.6, 42); say('The engine roars!', 2); } }
    function carUpdate(dt) {
      var s = S, k = s.car; k.t += dt; s.msgT = Math.max(0, s.msgT - dt); k.tap = Math.max(0, k.tap - dt);
      if (k.st === 'crank') {
        k.bar = Math.max(0, k.bar - 11 * dt); k.key = k.bar / 100; k.bd -= dt * (1.1 + (1 - k.bar / 100) * 1.1);
        if (k.bar >= 100) { k.st = 'start'; k.mt = 0; thump(.6, 42); say('The engine roars!', 2); }
        else if (k.bd <= 1.2) { finish(false); }
      } else if (k.st === 'start') {
        k.mt += dt; if (k.mt > 1.7) { k.fwd += dt * (k.mt - 1.7 + .6); } if (k.mt > 1.5 && !k.sw) { k.sw = 1; thump(.7, 35); say('It swings at the windshield... and misses by inches!', 3); }
        if (k.mt > 4.3) { finish(true); }
      }
    }
    function drawCar() {
      var s = S, k = s.car, t = k.t, i, sh = k.st === 'start' ? (k.mt < 1.7 ? 4 : 7) : (k.tap > 0 ? 1.5 : .5), ox = Math.sin(t * 61) * sh, oy = Math.cos(t * 47) * sh, lit = k.st === 'start' || s.ph === 'win';
      c.save(); c.translate(ox, oy); var sc = 1 + k.fwd * .18; c.translate(W / 2, 150); c.scale(sc, sc); c.translate(-W / 2, -150);
      var g = c.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#02030a'); g.addColorStop(1, '#101c2c'); c.fillStyle = g; c.fillRect(-40, -40, W + 80, 300);
      c.fillStyle = '#060b08'; c.fillRect(-40, 190, W + 80, 80);
      for (i = 0; i < 9; i++) { var tx1 = 20 + i * 56 + (i % 2) * 14, th = 120 + (i * 37 % 60); c.fillStyle = i % 2 ? '#07110c' : '#050c09'; c.beginPath(); c.moveTo(tx1 - 24, 200); c.lineTo(tx1, 200 - th); c.lineTo(tx1 + 24, 200); c.fill(); }
      if (lit) { var hl = c.createLinearGradient(0, 190, 0, 90); hl.addColorStop(0, 'rgba(255,240,170,.5)'); hl.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = hl; c.beginPath(); c.moveTo(110, 215); c.lineTo(370, 215); c.lineTo(470, 95); c.lineTo(10, 95); c.fill(); }
      /* Bigfoot at the side window, then lunging */
      var bf = BM.bf, p = k.st === 'start' ? Math.min(1, Math.max(0, (k.mt - .3) / 1.1)) : 0, bx, bh, ba = 1;
      if (k.st === 'crank') { bh = 70 + (22 - k.bd) * 9; bx = W * .86 - (22 - k.bd) * 2.2; ba = Math.min(1, .35 + (22 - k.bd) / 14); }
      else { bh = 70 + (22 - 4) * 9 + p * 90; bx = (W * .86 - 18 * 2.2) + (W * .5 - (W * .86 - 18 * 2.2)) * p; if (k.mt > 1.5) { var q = (k.mt - 1.5) / 1.2; bx -= q * 330; bh -= q * 60; ba = Math.max(0, 1 - Math.max(0, q - .7) * 3); } }
      var bw = bh * bf.w / bf.h; c.globalAlpha = ba; c.drawImage(bf.dark, bx - bw / 2, 250 - bh, bw, bh); var lv = lit ? .85 : .25; c.globalAlpha = ba * lv; c.drawImage(bf.lit, bx - bw / 2, 250 - bh, bw, bh); c.globalAlpha = 1;
      if (k.st === 'start' && k.mt > 1.45 && k.mt < 1.9) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(250 + i * 22, 70); c.quadraticCurveTo(270 + i * 22, 130, 220 + i * 22, 220); c.stroke(); } }
      /* windshield frame, dash, wheel, key */
      c.fillStyle = '#0a0d14'; c.fillRect(-40, 250, W + 80, 130); c.fillStyle = '#141a26'; c.fillRect(-40, 246, W + 80, 6); c.fillRect(-40, -10, 14, 270); c.fillRect(W + 26, -10, 14, 270);
      c.fillStyle = '#0b0f18'; c.fillRect(150, 0, 180, 24); var mx = 160, my = 4; c.fillStyle = '#1b2433'; c.fillRect(mx, my, 160, 40); c.fillStyle = '#0a1019'; c.fillRect(mx + 4, my + 4, 152, 32);
      if (k.st === 'start' && k.mt > 2) { var mb = 40 + (k.mt - 2) * 6; c.globalAlpha = .9; c.drawImage(bf.lit, mx + 80 - mb * bf.w / bf.h / 2, my + 36 - mb, mb * bf.w / bf.h, mb); c.globalAlpha = 1; }
      c.fillStyle = '#10151f'; c.beginPath(); c.arc(130, 355, 92, 0, 7); c.fill(); c.strokeStyle = '#1d2636'; c.lineWidth = 12; c.beginPath(); c.arc(130, 355, 84, Math.PI, 0); c.stroke(); c.fillStyle = '#05070b'; c.beginPath(); c.arc(130, 355, 46, 0, 7); c.fill();
      for (var d2 = 0; d2 < 2; d2++) { var gx = 210 + d2 * 60, gy = 296, ang = -2.3 + (d2 ? (lit ? 1.6 : .1) : (lit ? 1 : 0)) * 1.8 + (d2 === 0 ? 0 : Math.sin(t * 30) * (lit ? .05 : 0)); c.fillStyle = '#05070b'; c.beginPath(); c.arc(gx, gy, 24, 0, 7); c.fill(); c.strokeStyle = lit ? '#7cd66b' : '#2a3350'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#ff6a5e'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(ang) * 19, gy + Math.sin(ang) * 19); c.stroke(); }
      c.fillStyle = lit ? '#ff4a3a' : '#60221d'; c.beginPath(); c.arc(300, 270, 4, 0, 7); c.fill(); c.fillStyle = '#ffd34a'; c.globalAlpha = lit ? 1 : .35; c.beginPath(); c.arc(314, 270, 4, 0, 7); c.fill(); c.globalAlpha = 1;
      var kx = 372, ky = 316; c.fillStyle = '#1a202e'; c.beginPath(); c.arc(kx, ky, 26, 0, 7); c.fill(); c.strokeStyle = '#3a4560'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#05070b'; c.fillRect(kx - 3, ky - 8, 6, 16);
      c.save(); c.translate(kx, ky); c.rotate(-.9 + (lit ? 1.1 : k.key * .9) + (k.tap > 0 ? .05 : 0)); c.fillStyle = '#c9ccd4'; c.fillRect(-3, -30, 6, 30); c.beginPath(); c.arc(0, -36, 9, 0, 7); c.fill(); c.fillStyle = '#05070b'; c.beginPath(); c.arc(0, -36, 4, 0, 7); c.fill(); c.restore();
      c.restore();
      /* HUD */
      c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 0, W, 20); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 11px monospace'; c.fillStyle = '#ffd34a'; c.fillText('THE TRUCK', 8, 10);
      if (k.st === 'crank') {
        c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 12px monospace'; c.fillText('TURN THE KEY: TAP A OR CLICK, FAST!', W / 2, 40); c.fillStyle = '#1a2036'; c.fillRect(120, 52, 240, 16); c.fillStyle = k.bar > 66 ? '#7cd66b' : k.bar > 33 ? '#ffd34a' : '#ff6a5e'; c.fillRect(122, 54, 236 * k.bar / 100, 12); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(120, 52, 240, 16);
        c.fillStyle = k.bd < 8 ? '#ff6a5e' : '#cfe0ff'; c.font = '600 10px monospace'; c.fillText(k.bd < 8 ? 'IT IS RIGHT OUTSIDE!' : 'Something is coming through the trees...', W / 2, 82);
      } else if (s.msgT > 0) { c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 12px monospace'; c.fillText(s.msg, W / 2, 40); }
      if (k.st === 'start' && k.mt < .2) { c.fillStyle = 'rgba(255,240,170,' + (.5 - k.mt * 2.5) + ')'; c.fillRect(0, 0, W, H); }
      if (s.ph === 'win') { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 24, W, 296); c.textAlign = 'center'; c.fillStyle = '#fff6c0'; c.font = '700 22px "Special Elite","Courier New",monospace'; c.fillText('YOU MADE IT', W / 2, 120); }
      c.textBaseline = 'alphabetic';
    }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); draw(); } catch (e) { } timers.raf = requestAnimationFrame(frame); }
    S = fresh(); tx.textContent = 'Cartridge loaded. Turn off the lights. Ready when you are.'; go.addEventListener('click', begin);
    cv.addEventListener('pointerdown', function (e) { if (S && S.ph === 'car') { carTap(); return; } P = { x: e.clientX, dx: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) { if (P) { P.dx += e.clientX - P.x; P.x = e.clientX; } }); ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { P = null; }); });
    timers.keys = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 1; e.preventDefault(); } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.w = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.s = 1; e.preventDefault(); } else if (k === 'f' || k === 'F' || k === ' ' || k === 'GamepadA') { K.f = 1; e.preventDefault(); } else if (k === 'j' || k === 'J' || k === 'GamepadB') { throwJerky(); } };
    timers.keysUp = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 0; } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.w = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.s = 0; } else if (k === 'f' || k === 'F' || k === ' ' || k === 'GamepadA') { K.f = 0; } };
    var kd0 = timers.keys; timers.keys = function (e) { if (S && S.ph === 'car') { if ((e.key === ' ' || e.key === 'GamepadA' || e.key === 'Enter' || e.key === 'f' || e.key === 'F') && !e.repeat) { carTap(); } e.preventDefault(); return; } kd0(e); };
    window.addEventListener('keydown', timers.keys); window.addEventListener('keyup', timers.keysUp);
    draw(); timers.raf = requestAnimationFrame(frame);
    root.BigfootNight._d = { S: function () { return S; }, begin: begin, update: update, K: K, throwJerky: throwJerky, spawn: spawn };
  }
  root.BigfootNight = { mount: mount, stop: stop, pad: { dpad: 'Up walks, left/right turn, down steps back', a: 'Hold: powerful flashlight. At the truck: tap to turn the key', b: 'Throw jerky' } };
})(window);
