/* Newsroom: a studio with a hand-drawn, high-detail anchor ("Mara Voss", a made-up character) who reads the day's press-pool reports from around the world,
   following the sun from the Pacific westward. Pre-renders the face, hair, jacket and desk as 3x sprites with layered shading, then animates blinking, gaze,
   brows, head sway and lip movement live. Reads aloud with the browser's voice when it has one, and always shows captions.
   Window.Newsroom = { html, mount(k, el), stop }. Reads only WORLD_NEWS (press-pool stories). */
(function (root) {
  'use strict';
  var SC = 3, W = 1280, H = 720;
  var SKIN = [222, 172, 140], SHAD = [168, 116, 92], LITE = [244, 206, 178], HAIR = [52, 33, 24], HAIRL = [128, 84, 52];
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rg(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function sprite(x0, y0, w, h, fn) { var cv = mk(w * SC, h * SC), g = cv.getContext('2d'); g.scale(SC, SC); g.translate(-x0, -y0); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); return { cv: cv, x: x0, y: y0, w: w, h: h }; }
  function put(c, s) { c.drawImage(s.cv, s.x, s.y, s.w, s.h); }
  function smooth(g, p, close) {
    var n = p.length, i, a, b, d, e; g.moveTo(p[0][0], p[0][1]);
    for (i = 0; i < (close ? n : n - 1); i++) {
      a = close ? p[(i - 1 + n) % n] : p[Math.max(i - 1, 0)]; b = p[i]; d = p[(i + 1) % n]; e = close ? p[(i + 2) % n] : p[Math.min(i + 2, n - 1)];
      g.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
    }
    if (close) { g.closePath(); }
  }
  function blob(g, x, y, rx, ry, col, a, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(1, ry / rx);
    var r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, rgba(col, a)); r.addColorStop(1, rgba(col, 0));
    g.fillStyle = r; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
  }
  function soft(g, pts, w, col, a) { var k; for (k = 0; k < 5; k++) { g.strokeStyle = rgba(col, a / 5 * (k < 2 ? .8 : 1)); g.lineWidth = w * (1 - k * .19); g.beginPath(); smooth(g, pts, false); g.stroke(); } }
  var FACE = [[0, -80], [20, -78], [40, -66], [54, -42], [60, -14], [58, 14], [52, 40], [45, 60], [30, 76], [11, 85], [0, 87]];
  function facePts() { var r = FACE.slice(), i; for (i = FACE.length - 2; i > 0; i--) { r.push([-FACE[i][0], FACE[i][1]]); } return r; }
  function facePath(g) { g.beginPath(); smooth(g, facePts(), true); }

  /* ---------- sprites ---------- */
  function faceSprite() {
    return sprite(-84, -96, 168, 196, function (g) {
      var R = rg(77), i, x, y;
      [-1, 1].forEach(function (sd) { /* ears */
        g.fillStyle = rgba([205, 154, 122], 1); g.beginPath(); g.ellipse(sd * 58, -1, 7, 15, sd * -.1, 0, 7); g.fill();
        blob(g, sd * 59, 0, 6, 11, SHAD, .45); g.strokeStyle = rgba(SHAD, .5); g.lineWidth = .9; g.beginPath(); g.ellipse(sd * 59.5, 0, 3.2, 8.5, sd * -.1, 0, 7); g.stroke();
        g.fillStyle = '#d9b25a'; g.beginPath(); g.arc(sd * 57.5, 15, 1.9, 0, 7); g.fill(); blob(g, sd * 57, 14.4, 1.6, 1.6, [255, 245, 200], .9);
      });
      var gr = g.createLinearGradient(-60, 0, 60, 0); gr.addColorStop(0, rgba([232, 184, 152], 1)); gr.addColorStop(.5, rgba(SKIN, 1)); gr.addColorStop(1, rgba([196, 146, 116], 1));
      g.fillStyle = gr; facePath(g); g.fill();
      g.save(); facePath(g); g.clip();
      blob(g, 56, 10, 22, 70, SHAD, .55); blob(g, -57, 12, 16, 62, SHAD, .28); blob(g, 8, 90, 52, 18, SHAD, .35);
      blob(g, -6, -58, 44, 20, LITE, .42); blob(g, -28, 24, 17, 15, LITE, .32); blob(g, 22, 24, 15, 13, LITE, .18);
      blob(g, -33, 32, 15, 10, [226, 120, 112], .2); blob(g, 33, 32, 15, 10, [226, 120, 112], .16);
      blob(g, 0, 70, 12, 8, LITE, .26); blob(g, 0, 78, 8, 3, SHAD, .18); blob(g, 0, 88, 46, 14, SHAD, .5); soft(g, [[-46, 6], [-38, 36], [-26, 62]], 9, SHAD, .09); soft(g, [[46, 6], [38, 36], [26, 62]], 9, SHAD, .16); blob(g, -36, 8, 14, 6, LITE, .3, .5); blob(g, 36, 8, 14, 6, LITE, .16, -.5); blob(g, 0, 52, 17, 8, LITE, .14);
      [-1, 1].forEach(function (sd) {
        blob(g, sd * 24, -13, 20, 10, [150, 104, 100], .22); blob(g, sd * 24, -4, 16, 4, [160, 108, 100], .18);
        soft(g, [[sd * 7, -8], [sd * 8, 8], [sd * 11, 21]], 3.4, SHAD, .3); /* nose sides */
        g.fillStyle = rgba([110, 60, 56], .5); g.beginPath(); g.ellipse(sd * 5.6, 26, 3, 1.7, sd * .5, 0, 7); g.fill();
        soft(g, [[sd * 12, 20], [sd * 10, 27], [sd * 5, 30]], 1.6, SHAD, .35);
        soft(g, [[sd * 17, 32], [sd * 20, 46], [sd * 17, 54]], 3, SHAD, .15); /* smile lines */
        blob(g, sd * 4, -3, 3, 14, LITE, .3);
      });
      blob(g, 0, 21, 6.5, 5, LITE, .55); blob(g, 0, 31, 10, 3.2, SHAD, .42); blob(g, 0, 38, 5, 5, LITE, .22);
      soft(g, [[-4, 36], [-2, 41]], 1.2, SHAD, .2); soft(g, [[4, 36], [2, 41]], 1.2, SHAD, .2);
      for (i = 0; i < 900; i++) { x = (R() - .5) * 120; y = -78 + R() * 160; g.fillStyle = R() < .5 ? rgba(SHAD, .05 + R() * .05) : rgba(LITE, .05 + R() * .06); g.beginPath(); g.arc(x, y, .35 + R() * .5, 0, 7); g.fill(); }
      for (i = 0; i < 16; i++) { x = (R() - .5) * 70; y = 8 + R() * 30; g.fillStyle = rgba([150, 88, 70], .12); g.beginPath(); g.arc(x, y, .4 + R() * .35, 0, 7); g.fill(); }
      g.restore();
      g.strokeStyle = rgba([150, 100, 80], .35); g.lineWidth = .7; facePath(g); g.stroke();
    });
  }
  function hairBack() {
    return sprite(-150, -118, 300, 340, function (g) {
      var R = rg(5), i, p = [[0, -97], [38, -90], [68, -62], [84, -20], [92, 38], [100, 100], [116, 160], [104, 205], [60, 220], [30, 150], [20, 60], [-20, 60], [-30, 150], [-60, 220], [-104, 205], [-116, 160], [-100, 100], [-92, 38], [-84, -20], [-68, -62], [-38, -90]];
      var gr = g.createLinearGradient(-110, -100, 110, 200); gr.addColorStop(0, rgba([78, 50, 34], 1)); gr.addColorStop(.5, rgba(HAIR, 1)); gr.addColorStop(1, rgba([34, 22, 16], 1));
      g.fillStyle = gr; g.beginPath(); smooth(g, p, true); g.fill();
      g.save(); g.beginPath(); smooth(g, p, true); g.clip();
      for (i = 0; i < 110; i++) { var sx = (R() - .5) * 190, a = R() * 6; g.strokeStyle = R() < .5 ? rgba(HAIRL, .14 + R() * .16) : 'rgba(10,6,4,' + (.2 + R() * .2) + ')'; g.lineWidth = .5 + R() * .9; g.beginPath(); g.moveTo(sx * .6, -90 + R() * 30); g.bezierCurveTo(sx, -30, sx * 1.1 + Math.sin(a) * 8, 80, sx * 1.15, 120 + R() * 90); g.stroke(); }
      g.restore();
    });
  }
  function hairFront() {
    return sprite(-110, -112, 220, 190, function (g) {
      var R = rg(11), i, p = [[-62, 70], [-74, 22], [-76, -22], [-64, -62], [-32, -90], [10, -97], [50, -86], [70, -54], [74, -8], [72, 36], [66, 72], [60, 36], [58, -4], [52, -34], [38, -52], [14, -60], [-8, -56], [-28, -46], [-46, -28], [-55, 0], [-58, 36]];
      var gr = g.createLinearGradient(-70, -90, 70, 20); gr.addColorStop(0, rgba([104, 68, 44], 1)); gr.addColorStop(.45, rgba(HAIR, 1)); gr.addColorStop(1, rgba([30, 19, 14], 1));
      g.fillStyle = gr; g.beginPath(); smooth(g, p, true); g.fill();
      g.save(); g.beginPath(); smooth(g, p, true); g.clip();
      for (i = 0; i < 140; i++) { var t = R(); g.strokeStyle = R() < .5 ? rgba([176, 124, 80], .1 + R() * .24) : 'rgba(8,5,3,' + (.2 + R() * .25) + ')'; g.lineWidth = .4 + R() * .8; g.beginPath(); g.moveTo(-6 + (R() - .5) * 24, -96 + R() * 10); g.bezierCurveTo(-34 + t * 70, -84 + R() * 20, -58 + t * 118, -52 + R() * 30, -72 + t * 144, -6 + R() * 70); g.stroke(); }
      blob(g, -24, -80, 40, 8, [255, 224, 176], .26, -.15); blob(g, 0, -58, 44, 7, [0, 0, 0], .22);
      g.restore();
      soft(g, [[-30, -54], [-6, -58], [18, -58], [44, -50]], 3, [20, 10, 6], .22);
    });
  }
  function bodySprite() {
    return sprite(-190, 70, 380, 300, function (g) {
      var i, R = rg(21);
      /* neck */
      var ng = g.createLinearGradient(-26, 0, 26, 0); ng.addColorStop(0, rgba([196, 146, 116], 1)); ng.addColorStop(.4, rgba(SKIN, 1)); ng.addColorStop(1, rgba([172, 120, 94], 1));
      g.fillStyle = ng; g.beginPath(); g.moveTo(-31, 60); g.bezierCurveTo(-30, 100, -34, 120, -46, 140); g.lineTo(46, 140); g.bezierCurveTo(34, 120, 30, 100, 31, 60); g.closePath(); g.fill();
      blob(g, 0, 86, 30, 18, [120, 76, 62], .55); blob(g, 0, 128, 28, 14, [140, 92, 76], .3); blob(g, -6, 112, 10, 22, LITE, .18);
      /* blouse */
      g.fillStyle = '#f2efe9'; g.beginPath(); g.moveTo(-44, 132); g.lineTo(0, 205); g.lineTo(44, 132); g.lineTo(52, 370); g.lineTo(-52, 370); g.closePath(); g.fill();
      blob(g, 0, 190, 40, 40, [150, 144, 136], .25);
      g.fillStyle = rgba([205, 150, 120], 1); g.beginPath(); g.moveTo(-30, 128); g.lineTo(0, 196); g.lineTo(30, 128); g.bezierCurveTo(14, 134, -14, 134, -30, 128); g.fill();
      blob(g, 0, 160, 22, 30, SHAD, .25);
      /* jacket */
      var jg = g.createLinearGradient(-190, 120, 190, 340); jg.addColorStop(0, '#2d3c63'); jg.addColorStop(.5, '#1b2644'); jg.addColorStop(1, '#101830');
      g.fillStyle = jg; g.beginPath(); g.moveTo(-34, 128); g.bezierCurveTo(-90, 132, -150, 142, -178, 190); g.bezierCurveTo(-190, 230, -192, 300, -190, 370); g.lineTo(190, 370); g.bezierCurveTo(192, 300, 190, 230, 178, 190); g.bezierCurveTo(150, 142, 90, 132, 34, 128); g.lineTo(54, 200); g.lineTo(10, 372); g.lineTo(-10, 372); g.lineTo(-54, 200); g.closePath(); g.fill();
      g.save(); g.clip();
      g.lineWidth = .4; for (i = -200; i < 200; i += 3) { g.strokeStyle = 'rgba(255,255,255,' + (.025 + R() * .02) + ')'; g.beginPath(); g.moveTo(i, 130); g.lineTo(i + 80, 372); g.stroke(); }
      blob(g, -120, 170, 70, 28, [120, 150, 220], .22, -.5); blob(g, 130, 190, 60, 40, [0, 0, 0], .4);
      g.restore();
      /* lapels */
      [-1, 1].forEach(function (sd) {
        var lg = g.createLinearGradient(sd * 20, 140, sd * 90, 260); lg.addColorStop(0, '#2a3a60'); lg.addColorStop(1, '#0e1530');
        g.fillStyle = lg; g.beginPath(); g.moveTo(sd * 36, 126); g.lineTo(sd * 66, 150); g.lineTo(sd * 92, 198); g.lineTo(sd * 54, 244); g.lineTo(sd * 12, 214); g.lineTo(sd * 54, 200); g.lineTo(sd * 30, 150); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(160,184,235,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(sd * 36, 126); g.lineTo(sd * 66, 150); g.lineTo(sd * 92, 198); g.lineTo(sd * 54, 244); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .6; g.beginPath(); g.moveTo(sd * 40, 134); g.lineTo(sd * 66, 158); g.lineTo(sd * 86, 200); g.stroke();
      });
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(10, 214); g.lineTo(0, 372); g.moveTo(-10, 214); g.lineTo(0, 372); g.stroke();
      /* pin + necklace */
      g.strokeStyle = '#d9b25a'; g.lineWidth = .9; g.beginPath(); g.moveTo(-22, 126); g.bezierCurveTo(-12, 160, 12, 160, 22, 126); g.stroke();
      g.fillStyle = '#e8c870'; g.beginPath(); g.arc(0, 156, 3.2, 0, 7); g.fill(); blob(g, -1, 155, 2, 2, [255, 255, 230], .9);
      g.fillStyle = '#d9b25a'; g.beginPath(); g.arc(-64, 196, 4.2, 0, 7); g.fill(); blob(g, -65, 195, 2.4, 2.4, [255, 250, 220], .9);
      /* neck shadow from chin */
      blob(g, 0, 72, 34, 14, [110, 66, 56], .5);
    });
  }

  /* ---------- studio ---------- */
  function studio() {
    var c = mk(W, H), g = c.getContext('2d'), R = rg(3), i, x, y;
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1730'); bg.addColorStop(.6, '#12274a'); bg.addColorStop(1, '#070d1c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (i = 0; i < 9; i++) { var px = 20 + i * 150; var pg = g.createLinearGradient(px, 0, px + 130, 0); pg.addColorStop(0, 'rgba(120,170,255,.03)'); pg.addColorStop(.5, 'rgba(120,170,255,.12)'); pg.addColorStop(1, 'rgba(120,170,255,.03)'); g.fillStyle = pg; g.fillRect(px, 40, 130, 520); g.fillStyle = 'rgba(190,225,255,.35)'; g.fillRect(px, 40, 2, 520); }
    for (i = 0; i < 60; i++) { x = R() * W; y = 30 + R() * 90; var b = g.createRadialGradient(x, y, 0, x, y, 14 + R() * 18); b.addColorStop(0, 'rgba(255,214,150,.35)'); b.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = b; g.fillRect(x - 40, y - 40, 80, 80); }
    var skyl = g.createLinearGradient(0, 380, 0, 560); skyl.addColorStop(0, 'rgba(255,170,90,.0)'); skyl.addColorStop(1, 'rgba(255,170,90,.12)'); g.fillStyle = skyl; g.fillRect(0, 380, W, 180);
    g.fillStyle = 'rgba(8,14,30,.85)'; for (i = 0; i < 42; i++) { var bw = 20 + R() * 36, bh = 40 + R() * 120; g.fillRect(i * 31, 560 - bh, bw, bh); }
    g.fillStyle = 'rgba(255,220,150,.7)'; for (i = 0; i < 380; i++) { g.fillRect(R() * W, 480 + R() * 80, 1.6, 1.6); }
    return c;
  }
  function deskSprite() {
    var c = mk(W, 260), g = c.getContext('2d');
    var top = g.createLinearGradient(0, 40, 0, 120); top.addColorStop(0, '#f4f7fb'); top.addColorStop(.5, '#d9e0ea'); top.addColorStop(1, '#a9b4c6');
    g.fillStyle = top; g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(W * .3, 46, W * .7, 46, W, 70); g.lineTo(W, 132); g.bezierCurveTo(W * .7, 112, W * .3, 112, 0, 132); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(W * .3, 46, W * .7, 46, W, 70); g.stroke();
    var fr = g.createLinearGradient(0, 130, 0, 260); fr.addColorStop(0, '#16315c'); fr.addColorStop(1, '#091428'); g.fillStyle = fr; g.beginPath(); g.moveTo(0, 132); g.bezierCurveTo(W * .3, 112, W * .7, 112, W, 132); g.lineTo(W, 260); g.lineTo(0, 260); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,190,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 140); g.bezierCurveTo(W * .3, 120, W * .7, 120, W, 140); g.stroke();
    /* glossy reflection of papers and mug */
    g.fillStyle = '#fff'; g.save(); g.translate(250, 78); g.rotate(-.04); g.fillRect(0, 0, 150, 28); g.restore(); g.fillStyle = 'rgba(40,60,100,.35)'; g.fillRect(262, 82, 120, 2); g.fillRect(262, 90, 90, 2);
    g.fillStyle = '#2b3d62'; g.beginPath(); g.ellipse(830, 78, 20, 7, 0, 0, 7); g.fill(); g.fillStyle = '#34497a'; g.fillRect(810, 52, 40, 26); g.beginPath(); g.ellipse(830, 52, 20, 7, 0, 0, 7); g.fill(); g.fillStyle = '#18233f'; g.beginPath(); g.ellipse(830, 52, 16, 5, 0, 0, 7); g.fill();
    return c;
  }

  /* ---------- live face parts ---------- */
  function eyeLive(c, sd, gx, gy, open, brow, t) {
    var ex = sd * 24, ey = -13, w = 10.2, hu = 5.6 * open + .25, hl = 3.4;
    c.save(); c.translate(ex, ey); c.rotate(-sd * .07);
    blob(c, 0, -6, 13, 5, [130, 100, 150], .2 * (.4 + open * .6)); /* lid colour */
    c.strokeStyle = rgba(SHAD, .55); c.lineWidth = .8; c.beginPath(); c.moveTo(-w + 1, -3.2 * open - 3.4); c.bezierCurveTo(-w * .4, -hu * 1.9 - 3, w * .5, -hu * 1.9 - 3, w + .5, -2.2); c.stroke(); /* crease */
    c.save(); c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * .5, -hu * 1.38, w * .5, -hu * 1.38, w, 0); c.bezierCurveTo(w * .5, hl * 1.3, -w * .5, hl * 1.3, -w, 0); c.closePath(); c.clip();
    var sg = c.createRadialGradient(0, 0, 1, 0, 0, w + 1); sg.addColorStop(0, '#f8f6f2'); sg.addColorStop(.7, '#e8e2dc'); sg.addColorStop(1, '#bfaba0'); c.fillStyle = sg; c.fillRect(-w - 1, -9, 2 * w + 2, 18);
    var ix = gx * 3.2, iy = gy * 1.6 - .4, ir = 5.5, ig = c.createRadialGradient(ix, iy, .5, ix, iy, ir);
    ig.addColorStop(0, '#2a1a10'); ig.addColorStop(.35, '#6d4526'); ig.addColorStop(.8, '#9a6a3a'); ig.addColorStop(1, '#3b2515'); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, ir, 0, 7); c.fill();
    c.strokeStyle = 'rgba(210,160,100,.35)'; c.lineWidth = .35; for (var k = 0; k < 14; k++) { var a = k / 14 * 6.283; c.beginPath(); c.moveTo(ix + Math.cos(a) * 2.2, iy + Math.sin(a) * 2.2); c.lineTo(ix + Math.cos(a) * 4.8, iy + Math.sin(a) * 4.8); c.stroke(); }
    c.fillStyle = '#080503'; c.beginPath(); c.arc(ix, iy, 2.3, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(ix - 1.8, iy - 2, 1.3, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(ix + 1.9, iy + 1.6, .8, 0, 7); c.fill();
    var up = c.createLinearGradient(0, -hu * 1.4, 0, 0); up.addColorStop(0, 'rgba(60,30,20,.55)'); up.addColorStop(1, 'rgba(60,30,20,0)'); c.fillStyle = up; c.fillRect(-w, -hu * 1.4, 2 * w, hu * 1.4);
    c.restore();
    c.strokeStyle = '#150b07'; c.lineWidth = 1.7 - (1 - open) * .3; c.beginPath(); c.moveTo(-w, 0); c.bezierCurveTo(-w * .5, -hu * 1.38, w * .5, -hu * 1.38, w, 0); c.stroke();
    c.lineWidth = .7; for (var q = 0; q < 9; q++) { var u = q / 8, lx = -w + 2 + u * (2 * w - 2), ly = -hu * 1.05 * Math.sin(u * 3.14) * .98; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + (u - .2) * 2.6, ly - 2.4 - u * 1.6 * (open + .2)); c.stroke(); }
    c.strokeStyle = 'rgba(80,40,30,.4)'; c.lineWidth = .6; c.beginPath(); c.moveTo(-w + 1, .4); c.bezierCurveTo(-w * .5, hl * 1.28, w * .5, hl * 1.28, w - 1, .4); c.stroke();
    c.fillStyle = 'rgba(190,60,60,.35)'; c.beginPath(); c.arc(-w + .6, .6, 1, 0, 7); c.fill();
    c.restore();
    c.save(); c.translate(sd * 25, -30 - brow * 2.2); c.rotate(-sd * .05 - brow * sd * .06); /* brow */
    c.fillStyle = rgba(HAIR, .93); c.beginPath(); c.moveTo(-13, 2.6); c.bezierCurveTo(-9, -3.2, 4, -4.6, 14, -.8); c.lineTo(14, .6); c.bezierCurveTo(4, -2.2, -8, -.8, -13, 4.6); c.closePath(); if (sd < 0) { c.scale(1, 1); } c.fill();
    c.strokeStyle = rgba(HAIRL, .35); c.lineWidth = .35; for (var b = 0; b < 12; b++) { c.beginPath(); c.moveTo(-12 + b * 2.1, 3 - b * .2); c.lineTo(-10 + b * 2.1, -2.2 - Math.sin(b / 11 * 3.14) * 1.1); c.stroke(); }
    c.restore();
  }
  function mouthLive(c, o, smile) {
    var w = 15.5, cy = 51, gap = o * 9.5, cl = -smile * 1.5, up = cy - 1.2, lo = cy + gap, i;
    c.save(); c.translate(0, 0);
    if (gap > .6) {
      c.fillStyle = '#4a171d'; c.beginPath(); c.moveTo(-w + 1.5, cy); c.bezierCurveTo(-w * .5, up - 1.6, w * .5, up - 1.6, w - 1.5, cy); c.bezierCurveTo(w * .6, lo + 4.4, -w * .6, lo + 4.4, -w + 1.5, cy); c.closePath(); c.fill();
      c.save(); c.clip();
      var tg = c.createLinearGradient(0, up, 0, up + 4); tg.addColorStop(0, '#fbfaf5'); tg.addColorStop(1, '#d6d0c4'); c.fillStyle = tg; c.fillRect(-w + 3, up - 1, 2 * w - 6, Math.min(gap * .62, 3.8) + 1.2);
      c.strokeStyle = 'rgba(150,140,125,.5)'; c.lineWidth = .35; for (i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 3, up); c.lineTo(i * 3, up + Math.min(gap * .62, 3.8)); c.stroke(); }
      blob(c, 0, lo + 1, 9, Math.max(2, gap * .55), [196, 90, 100], .9);
      blob(c, 0, cy, 14, 5, [20, 4, 8], .6);
      c.restore();
    }
    var ug = c.createLinearGradient(0, up - 4, 0, cy + 1); ug.addColorStop(0, '#b9605f'); ug.addColorStop(1, '#9f4a52');
    c.fillStyle = ug; c.beginPath(); c.moveTo(-w, cy + cl); c.bezierCurveTo(-w * .7, cy - 2, -w * .45, up - 3.4, -w * .18, up - 3.9); c.bezierCurveTo(-w * .08, up - 2.6, w * .08, up - 2.6, w * .18, up - 3.9); c.bezierCurveTo(w * .45, up - 3.4, w * .7, cy - 2, w, cy + cl);
    c.bezierCurveTo(w * .6, up + .6, -w * .6, up + .6, -w, cy + cl); c.closePath(); c.fill();
    var lg = c.createLinearGradient(0, cy, 0, lo + 6); lg.addColorStop(0, '#b04e56'); lg.addColorStop(.5, '#cc6a70'); lg.addColorStop(1, '#a24850');
    c.fillStyle = lg; c.beginPath(); c.moveTo(-w, cy + cl); c.bezierCurveTo(-w * .55, lo + .4, -w * .3, lo + 6.2, 0, lo + 6.4); c.bezierCurveTo(w * .3, lo + 6.2, w * .55, lo + .4, w, cy + cl); c.bezierCurveTo(w * .6, lo - .4, -w * .6, lo - .4, -w, cy + cl); c.closePath(); c.fill();
    blob(c, -2, lo + 3.4, 6.5, 1.6, [255, 220, 220], .5); blob(c, 0, lo + 7.4, 8, 2, SHAD, .28);
    if (gap < .6) { c.strokeStyle = 'rgba(70,20,28,.85)'; c.lineWidth = .9; c.beginPath(); c.moveTo(-w, cy + cl); c.bezierCurveTo(-w * .5, cy + .4 - smile * .4, w * .5, cy + .4 - smile * .4, w, cy + cl); c.stroke(); }
    c.fillStyle = 'rgba(120,50,56,.5)'; c.beginPath(); c.arc(-w, cy + cl, .8, 0, 7); c.arc(w, cy + cl, .8, 0, 7); c.fill();
    c.restore();
  }

  /* ---------- page ---------- */
  var me = null;
  function css() {
    if (document.getElementById('nr-css')) { return; }
    var s = document.createElement('style'); s.id = 'nr-css';
    s.textContent = '.nr{max-width:1240px;margin:0 auto;color:#16161c;font-family:Georgia,serif}.nr h1{font:700 30px Georgia,serif;margin:6px 0 4px;color:#5a3a00}.nr .sub{color:#2b2b33;margin:0 0 12px;font:400 15px/1.5 Georgia,serif}' +
      '.nr-top{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 10px}.nr-top a{color:#5a3a00;font:700 13px Arial,sans-serif;text-decoration:none;border:1px solid #7a5200;padding:7px 12px;border-radius:3px}' +
      '.nr-stage{position:relative;background:#000;border:1px solid rgba(201,162,75,.5);aspect-ratio:16/9;overflow:hidden}.nr-stage canvas{width:100%;height:100%;display:block}' +
      '.nr-ctl{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;align-items:center}.nr-ctl button{min-height:38px;padding:0 14px;background:#10162a;border:1px solid rgba(201,162,75,.7);color:#f1ead6;font:700 13px Arial,sans-serif;cursor:pointer;border-radius:3px}.nr-ctl button:hover,.nr-ctl button[aria-pressed=true]{background:#c9a24b;color:#0b0b0d}.nr-ctl .go{background:#8c1c1c;border-color:#c25a5a;color:#fff}' +
      '.nr-ctl span{flex:1;min-width:0;font:italic 13px Georgia,serif;color:#2b2b33}' +
      '.nr-list{margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}.nr-list section{border-top:2px solid #7a5200;padding-top:6px;min-width:0}.nr-list h3{margin:0;font:700 12px/1.3 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#5a3a00}.nr-list a{display:block;color:#16161c;text-decoration:none;font:400 14px/1.35 Georgia,serif;padding:5px 0;border-bottom:1px dotted rgba(0,0,0,.3)}.nr-list a:hover,.nr-list a.on{color:#8c1c1c}.nr-list a.on:before{content:"\\25B6  ";font-size:10px}' +
      '.nr-note{font:italic 12.5px/1.5 Georgia,serif;color:#2b2b33;margin:12px 0 0}';
    document.head.appendChild(s);
  }
  function html() {
    var Wn = root.WORLD_NEWS, g = (root.SeenOnNews && Wn) ? SeenOnNews.reg(Wn.all) : -1, n = 0;
    return '<div class="nr" data-nr><div class="nr-top"><a href="#news">&lsaquo; Back to the newspaper</a><a href="#livenews">Live news globe</a></div><h1>The Newsroom</h1>' +
      '<p class="sub">Mara Voss (a made-up anchor) reads the press-pool reports from around the world, starting where the new day arrives first, in the Pacific, and working west. Every story links to its own \u201CSeen on news\u201D card.</p>' +
      '<div class="nr-stage"><canvas data-nr-c width="' + W + '" height="' + H + '"></canvas></div>' +
      '<div class="nr-ctl"><button type="button" class="go" data-nr="go">&#9654; Start the broadcast</button><button type="button" data-nr="prev">&lsaquo; Back</button><button type="button" data-nr="next">Next story &rsaquo;</button><button type="button" data-nr="voice" aria-pressed="true">Voice on</button><span data-nr-st>Standing by.</span></div>' +
      '<div class="nr-list">' + (Wn ? Wn.regions.filter(function (r) { return r.stories.length; }).map(function (r) { return '<section><h3>' + esc(r.name) + '</h3>' + r.stories.map(function (x) { var i = n++; return '<a href="#" data-son="' + g + '.' + i + '" data-nr-i="' + i + '">' + esc(x.t) + '</a>'; }).join('') + '</section>'; }).join('') : '') + '</div>' +
      '<p class="nr-note">The anchor is an illustration, not a real person. The reports are real articles from the outlets named on each card, dated as shown; the summaries are written in our own words.</p></div>';
  }
  function stop() { if (me) { me.stop = true; clearTimeout(me.tm); try { if (root.speechSynthesis) { speechSynthesis.cancel(); } } catch (e) { } me = null; } }
  function mount(k, el) {
    if (k !== 'newsroom') { stop(); return; }
    var host = el.querySelector('[data-nr]'); if (!host) { return; }
    css(); stop();
    var Wn = root.WORLD_NEWS, S = (Wn && Wn.all) || [], cv = host.querySelector('[data-nr-c]'), c = cv.getContext('2d');
    var st = host.querySelector('[data-nr-st]'), M = { stop: false, tm: 0 }; me = M;
    var BG = studio(), DESK = deskSprite(), FACE = faceSprite(), HB = hairBack(), HF = hairFront(), BODY = bodySprite();
    var S0 = { idx: -1, line: 0, lines: [], talking: false, started: false, voice: true, blinkAt: 1.5, blinkT: -1, gaze: [0, 0], gazeT: 0, tgtGaze: [0, 0], nod: 0, cap: '', lastChange: 0 };
    var canSpeak = !!(root.speechSynthesis && root.SpeechSynthesisUtterance);
    function regionOf(s) { return s.r || ''; }
    function chunk(t) { var m = String(t || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+(?:["')\u2019]+)?|[^.!?]+$/g) || [t], out = []; m.forEach(function (x) { x = x.trim(); if (!x) { return; } if (out.length && out[out.length - 1].length < 40) { out[out.length - 1] += ' ' + x; } else { out.push(x); } }); return out; }
    function linesFor(i) {
      var s = S[i], prev = S[i - 1], L = [];
      if (i === 0) { L.push('Good day, and welcome to the Secret Agent News newsroom. I am Mara Voss. We follow the sun, so we begin in the Pacific, where the new day arrives first.'); }
      if (!prev || prev.r !== s.r) { L.push(i === 0 ? 'First stop: ' + regionOf(s) + '.' : 'Moving west to ' + regionOf(s) + '.'); }
      L.push(s.t.replace(/[.!?]+$/, '') + '.'); chunk(s.s).forEach(function (x) { L.push(x); });
      L.push('That report is from ' + s.h + ', dated ' + s.d + '.');
      if (i === S.length - 1) { L.push('That completes our trip around the world. Thank you for watching, and we will pick up the sun again tomorrow.'); }
      return L;
    }
    function mark() { host.querySelectorAll('[data-nr-i]').forEach(function (a) { a.classList.toggle('on', +a.getAttribute('data-nr-i') === S0.idx); }); }
    function setStory(i, auto) {
      if (!S.length) { return; } i = Math.max(0, Math.min(S.length - 1, i)); S0.idx = i; S0.line = 0; S0.lines = linesFor(i); S0.lastChange = perf; S0.nod = 1; mark();
      try { if (root.speechSynthesis) { speechSynthesis.cancel(); } } catch (e) { }
      clearTimeout(M.tm); if (S0.started) { sayLine(); }
    }
    function sayLine() {
      if (M.stop) { return; } var tx = S0.lines[S0.line]; if (tx == null) { if (S0.idx < S.length - 1) { setStory(S0.idx + 1, true); } else { S0.talking = false; S0.cap = 'End of broadcast.'; st.textContent = 'End of broadcast. Press Start to run it again.'; S0.started = false; host.querySelector('[data-nr=go]').textContent = '\u25B6 Run it again'; } return; }
      S0.cap = tx; S0.talking = true; st.textContent = 'On air: story ' + (S0.idx + 1) + ' of ' + S.length;
      var done = false, next = function () { if (done || M.stop) { return; } done = true; S0.talking = false; S0.line++; M.tm = setTimeout(sayLine, 2000); };
      if (canSpeak && S0.voice) { try {
        var vs = speechSynthesis.getVoices() || [], en = vs.filter(function (x) { return /^en/i.test(x.lang); }), pr = en.filter(function (x) { return /en[-_](US|GB|AU)/i.test(x.lang) && /female|samantha|zira|aria|jenny|karen|natasha|serena|susan|hazel/i.test(x.name); }),
          v = pr.filter(function (x) { return x.localService; })[0] || en.filter(function (x) { return x.localService; })[0] || pr[0] || en[0];
        var parts = [], pi = 0, words = tx.split(/\s+/).length, t0 = 0, cur = 0;
        tx.split(/(?<=[,;:.!?\u2014])\s+/).filter(Boolean).forEach(function (ph) { var w = ph.split(/\s+/); for (var k = 0; k < w.length; k += 3) { parts.push(w.slice(k, k + 3).join(' ')); } });
        var say = function () {
          if (done || M.stop) { return; } if (pi >= parts.length) { next(); return; }
          cur = parts[pi].split(/\s+/).length; t0 = Date.now(); var u = new SpeechSynthesisUtterance(parts[pi++]); u.rate = .5; u.pitch = 1.04; if (v) { u.voice = v; }
          u.onend = function () { var want = cur * 1400 + (/[,;:.!?\u2014]$/.test(parts[pi - 1]) ? 500 : 0); M.tm = setTimeout(say, Math.max(250, want - (Date.now() - t0))); }; u.onerror = next; speechSynthesis.speak(u);
        };
        say(); M.tm = setTimeout(next, 12000 + words * 2000); return; } catch (e) { } }
      M.tm = setTimeout(next, 900 + tx.split(/\s+/).length * 1400);
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nr]'); if (!b || b === host) { return; } var a = b.getAttribute('data-nr');
      if (a === 'go') { S0.started = true; b.textContent = '\u275A\u275A Restart this story'; setStory(S0.idx < 0 || S0.idx >= S.length - 1 && !S0.talking && S0.lines[S0.line] == null ? 0 : S0.idx); }
      else if (a === 'next') { S0.started = true; setStory(S0.idx + 1); } else if (a === 'prev') { S0.started = true; setStory(Math.max(0, S0.idx - 1)); }
      else if (a === 'voice') { S0.voice = !S0.voice; b.setAttribute('aria-pressed', S0.voice ? 'true' : 'false'); b.textContent = S0.voice ? 'Voice on' : 'Voice off (captions only)'; if (!S0.voice) { try { speechSynthesis.cancel(); } catch (er) { } } }
    });
    var perf = 0, t0 = performance.now(), R = rg(99), tick = 0;
    function rect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function wrap(g, text, x, y, mw, lh, maxL) { var w = String(text).split(' '), ln = '', n = 0, i; for (i = 0; i < w.length; i++) { var t = ln + w[i] + ' '; if (g.measureText(t).width > mw && ln) { g.fillText(ln.trim(), x, y + n * lh); ln = w[i] + ' '; n++; if (n >= maxL) { return; } } else { ln = t; } } g.fillText(ln.trim(), x, y + n * lh); }
    function frame(now) {
      if (M.stop || !host.isConnected) { return; } perf = (now - t0) / 1000; var t = perf; tick++;
      var dt = 1 / 60;
      /* blink and gaze */
      if (t > S0.blinkAt && S0.blinkT < 0) { S0.blinkT = t; S0.blinkAt = t + 2 + R() * 3.2; }
      var open = 1; if (S0.blinkT >= 0) { var bt = (t - S0.blinkT) / .17; if (bt >= 1) { S0.blinkT = -1; } else { open = Math.abs(bt * 2 - 1); open = open * open; } }
      if (t > S0.gazeT) { S0.gazeT = t + 1.2 + R() * 2.4; S0.tgtGaze = S0.talking ? [(R() - .5) * .5, (R() - .5) * .3] : [(R() - .5) * .8, (R() - .3) * .6]; if (R() < .12) { S0.tgtGaze = [.2, .9]; } }
      S0.gaze[0] += (S0.tgtGaze[0] - S0.gaze[0]) * .12; S0.gaze[1] += (S0.tgtGaze[1] - S0.gaze[1]) * .12;
      S0.nod *= .94;
      var mo = 0; if (S0.talking) { var env = .5 + .5 * Math.sin(t * 2.6 + Math.sin(t * .7) * 2); mo = Math.max(0, (.28 + .72 * Math.abs(Math.sin(t * 9.4 + Math.sin(t * 3.3) * 1.6))) * (.55 + .45 * env)); } else { mo = 0; }
      var smile = S0.talking ? .25 : .55, brow = S0.talking ? .5 + .5 * Math.sin(t * 2.3) * .5 + S0.nod * .5 : S0.nod * .5;
      /* scene */
      c.drawImage(BG, 0, 0);
      /* video wall */
      var vx = 760, vy = 70, vw = 470, vh = 290; c.save(); rect(c, vx, vy, vw, vh, 6); c.clip();
      var wg = c.createLinearGradient(vx, vy, vx + vw, vy + vh); wg.addColorStop(0, '#0a2d5e'); wg.addColorStop(1, '#06162f'); c.fillStyle = wg; c.fillRect(vx, vy, vw, vh);
      c.fillStyle = 'rgba(110,190,255,.5)'; var rr2 = rg(8), d; for (d = 0; d < 520; d++) { var lx = rr2() * vw, ly = rr2() * vh, land = Math.sin(lx * .018 + 1) * Math.cos(ly * .03 + .4) + Math.sin(lx * .007 + ly * .011) > .35; if (land) { c.fillRect(vx + lx, vy + ly, 2.6, 2.6); } }
      for (d = 0; d < 7; d++) { c.fillStyle = 'rgba(110,190,255,.22)'; for (var gx2 = 0; gx2 < 60; gx2++) { if ((gx2 + d * 3) % 5 < 2) { c.fillRect(vx + (gx2 * 9 + d * 70) % vw, vy + (d * 42 + gx2 * 4) % vh, 2, 2); } } }
      var sx = vx + ((t * 38) % (vw + 80)) - 40; var sg2 = c.createLinearGradient(sx - 40, 0, sx + 40, 0); sg2.addColorStop(0, 'rgba(255,214,120,0)'); sg2.addColorStop(.5, 'rgba(255,214,120,.28)'); sg2.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = sg2; c.fillRect(sx - 40, vy, 80, vh);
      var cs = S[S0.idx]; c.fillStyle = 'rgba(255,255,255,.95)'; c.font = '700 22px Georgia,serif'; c.textAlign = 'left'; c.fillText(cs ? cs.r.toUpperCase() : 'THE WORLD TODAY', vx + 18, vy + 40); c.fillStyle = 'rgba(160,210,255,.9)'; c.font = '600 13px Arial,sans-serif'; c.fillText(cs ? cs.h + '  \u00B7  ' + cs.d : (Wn ? Wn.asOf : ''), vx + 18, vy + 62);
      c.restore(); c.strokeStyle = 'rgba(160,210,255,.7)'; c.lineWidth = 3; rect(c, vx, vy, vw, vh, 6); c.stroke();
      /* anchor */
      var ax = 410, ay = 268, sc = 1.5, sway = Math.sin(t * .55) * .012 + (S0.talking ? Math.sin(t * 1.9) * .014 : 0) + Math.sin(S0.nod * 3) * .01 * 0, bob = Math.sin(t * .9) * 1.2 + S0.nod * 3;
      c.save(); c.translate(ax, ay + bob * .3); c.scale(sc, sc);
      put(c, HB); c.save(); c.translate(0, -12); put(c, BODY); c.restore();
      c.save(); c.translate(0, 112); c.rotate(sway); c.translate(0, -112 + bob * .3);
      put(c, FACE); eyeLive(c, -1, S0.gaze[0], S0.gaze[1], open, brow, t); eyeLive(c, 1, S0.gaze[0], S0.gaze[1], open, brow, t); mouthLive(c, mo, smile); put(c, HF);
      c.restore(); c.restore();
      /* soft key light and vignette */
      var kl = c.createRadialGradient(330, 200, 20, 400, 280, 560); kl.addColorStop(0, 'rgba(255,240,215,.10)'); kl.addColorStop(1, 'rgba(0,0,0,.34)'); c.fillStyle = kl; c.fillRect(0, 0, W, 560);
      c.drawImage(DESK, 0, 468);
      /* lower third */
      var lt = cs ? { k: cs.r + '  \u00B7  ' + cs.h, h: cs.t } : { k: 'SECRET AGENT NEWS', h: 'Standing by for the broadcast' };
      c.fillStyle = 'rgba(8,16,36,.92)'; rect(c, 40, 566, 1200, 92, 4); c.fill(); c.fillStyle = '#8c1c1c'; c.fillRect(40, 566, 12, 92); c.fillStyle = '#ffd877'; c.font = '700 14px Arial,sans-serif'; c.textAlign = 'left'; c.fillText(lt.k.toUpperCase(), 68, 590);
      c.fillStyle = '#fff'; c.font = '700 21px Georgia,serif'; wrap(c, lt.h, 68, 618, 1150, 26, 2);
      /* caption */
      if (S0.cap) { c.font = '600 18px Georgia,serif'; var cw = Math.min(1000, c.measureText(S0.cap).width + 40); if (c.measureText(S0.cap).width > 960) { cw = 1000; } c.fillStyle = 'rgba(0,0,0,.62)'; rect(c, 640 - 500, 500, 1000, 0, 0); c.font = '600 17px Georgia,serif'; var capL = []; (function () { var w = S0.cap.split(' '), ln = ''; w.forEach(function (x) { var tt = ln + x + ' '; if (c.measureText(tt).width > 900 && ln) { capL.push(ln.trim()); ln = x + ' '; } else { ln = tt; } }); capL.push(ln.trim()); })(); capL = capL.slice(0, 2); var ch = capL.length * 24 + 10; c.fillStyle = 'rgba(0,0,0,.66)'; rect(c, 160, 548 - ch, 960, ch, 4); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; capL.forEach(function (l, i) { c.fillText(l, 640, 548 - ch + 24 + i * 24); }); c.textAlign = 'left'; }
      /* ticker */
      c.fillStyle = '#8c1c1c'; c.fillRect(0, 676, W, 44); c.fillStyle = '#fff'; c.font = '700 14px Arial,sans-serif'; c.fillText('WORLD', 14, 703);
      c.save(); c.beginPath(); c.rect(88, 676, W - 88, 44); c.clip(); c.font = '600 17px Georgia,serif'; var tx0 = 0, tape = S.map(function (s) { return s.r + ': ' + s.t; }).join('     \u25C6     '); var tw = c.measureText(tape).width + 120; var off = -((t * 70) % tw); c.fillText(tape + '     \u25C6     ' + tape, 100 + off, 705); c.restore();
      /* live bug */
      c.fillStyle = '#d6202a'; rect(c, 1130, 22, 100, 30, 4); c.fill(); c.fillStyle = '#fff'; c.font = '700 15px Arial,sans-serif'; c.fillText(S0.started ? '\u25CF ON AIR' : 'STANDBY', 1144, 43);
      requestAnimationFrame(frame);
    }
    mark(); requestAnimationFrame(frame);
    M.api = { S0: S0, setStory: setStory, frame: frame };
  }
  root.Newsroom = { html: html, mount: mount, stop: stop, _faceSprite: faceSprite };
})(window);
