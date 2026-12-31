/* RealBartender: a high-detail, hand-coded canvas portrait. Pre-renders the head, hat, torso and forearm as 4x sprites with layered shading, skin texture,
   stubble, hair strands, fabric folds and satin, then animates eyes (gaze, blink), brows, mouth (talking) and the wiping arm live.
   RealBartender.make() -> { draw(c, x, baseY, scale, t, o) }  o = { gx, gy, talking, wipe }.  Local origin = centre of the head. */
(function (root) {
  'use strict';
  var SC = 4, SKIN = [201, 150, 115];
  function rg(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { var cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); return cv; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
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
  /* soft stroke: stacked strokes of falling width = feathered edge (no blur filter needed) */
  function soft(g, pts, w, col, a) {
    var k; for (k = 0; k < 5; k++) { g.strokeStyle = rgba(col, a / 5 * (k < 2 ? .8 : 1)); g.lineWidth = w * (1 - k * .19); g.beginPath(); smooth(g, pts, false); g.stroke(); }
  }
  var FACE = [[0, -30], [11, -29], [20, -22], [23.5, -10], [24, 2], [23, 11], [20.5, 20], [15.5, 28], [8.5, 33], [0, 35]];
  function facePts() { var r = FACE.slice(), i; for (i = FACE.length - 2; i > 0; i--) { r.push([-FACE[i][0], FACE[i][1]]); } return r; }
  function facePath(g) { g.beginPath(); smooth(g, facePts(), true); }

  /* ---------------------------------------------------------------- HEAD */
  function headSprite(F) {
    var sp = sprite(-44, -48, 88, 96, function (g) {
      var R = rg(7), i, k, x, y;
      /* ears */
      [-1, 1].forEach(function (sd) {
        g.save(); g.translate(sd * 24.2, 3); g.scale(sd, 1);
        var eg = g.createLinearGradient(-2, 0, 6, 0); eg.addColorStop(0, '#b27c58'); eg.addColorStop(1, '#8a5a3e'); g.fillStyle = sd < 0 ? '#bd8864' : '#9a6848';
        g.beginPath(); g.moveTo(-1, -8); g.bezierCurveTo(4, -11, 8.5, -6, 7.5, 1); g.bezierCurveTo(7, 7, 4, 11, 0, 12); g.lineTo(-1, 6); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(70,32,20,.55)'; g.lineWidth = .7; g.beginPath(); g.moveTo(1, -6); g.bezierCurveTo(5, -7, 6, -2, 5, 2); g.bezierCurveTo(4, 6, 2.5, 8, 1, 8); g.stroke();
        g.fillStyle = 'rgba(60,24,16,.5)'; g.beginPath(); g.ellipse(2, 0, 1.5, 3, 0, 0, 7); g.fill(); g.restore();
      });
      /* hair behind the face (skull cap + side hair) */
      var hg = g.createLinearGradient(-26, -34, 26, 10); hg.addColorStop(0, '#3a2a20'); hg.addColorStop(1, '#120a07'); g.fillStyle = hg;
      g.beginPath(); g.moveTo(-26, 4); g.bezierCurveTo(-30, -24, -14, -40, 0, -40); g.bezierCurveTo(14, -40, 30, -24, 26, 4); g.lineTo(23, -4); g.lineTo(-23, -4); g.closePath(); g.fill();
      /* the face */
      facePath(g);
      var fg = g.createLinearGradient(-24, -6, 24, 8); fg.addColorStop(0, '#e1ae88'); fg.addColorStop(.38, '#cf9a76'); fg.addColorStop(.75, '#a9744f'); fg.addColorStop(1, '#7b4b33'); g.fillStyle = fg; g.fill();
      g.save(); facePath(g); g.clip();
      var S1 = [95, 44, 28], S2 = [60, 26, 18], L1 = [255, 228, 196];
      /* form shadows */
      blob(g, 25, 0, 12, 34, S2, .55); blob(g, 22, 14, 14, 18, S2, .35); blob(g, -26, 2, 8, 30, S1, .18);
      blob(g, 0, 36, 22, 9, S2, .5); blob(g, 15, 25, 9, 8, S1, .3); blob(g, 0, 27.5, 9, 3.2, S1, .35);
      blob(g, -11, -3.6, 9, 5.6, S1, .30); blob(g, 11, -3.6, 9, 5.6, S1, .38); blob(g, -11.5, -7, 10, 3, S2, .22); blob(g, 11.5, -7, 10, 3, S2, .30);
      blob(g, 6.2, 5, 3.2, 10, S1, .30, .06); blob(g, -6.4, 5, 2.6, 9, S1, .12, -.06); blob(g, 0, 15.6, 7.5, 2.2, S2, .5); blob(g, 7, 13, 4, 4, S1, .28);
      blob(g, -12, 15, 3, 7, S1, .13, .35); blob(g, 12, 15, 3.2, 7, S1, .2, -.35); blob(g, 0, 18.4, 2.4, 1.6, S1, .3);
      blob(g, -22, -16, 5, 9, S1, .2); blob(g, 22, -16, 5, 9, S2, .35); blob(g, 0, 31, 6, 3, S1, .3);
      /* light from the lamp (upper left) */
      blob(g, -6, -15, 12, 7, L1, .26); blob(g, -14, 7, 8, 6, L1, .3); blob(g, -1.2, -2, 1.7, 10, L1, .22); blob(g, -.8, 11.5, 2.8, 2.4, L1, .34);
      blob(g, -3, 28, 5, 2.6, L1, .18); blob(g, 13, 6, 6, 5, L1, .09); blob(g, -11, 1.8, 5.6, 1.8, L1, .12); blob(g, 11, 1.6, 5.6, 1.8, L1, .07);
      blob(g, -1, 21.2, 5, 1.6, L1, .1);
      /* warmth in cheeks, nose tip and ears' edges; faint blue-green under the eyes and beard zone */
      blob(g, -13, 11, 8, 6, [196, 92, 82], .15); blob(g, 13, 11, 8, 6, [150, 70, 60], .14); blob(g, 0, 12.2, 3.6, 2.8, [200, 96, 84], .2);
      blob(g, -11, 2.6, 6, 2, [120, 100, 130], .12); blob(g, 11, 2.6, 6, 2, [100, 80, 110], .13);
      blob(g, 0, 24, 18, 10, [70, 62, 76], .13); blob(g, 0, 17, 9, 4, [70, 58, 70], .1);
      /* pores / skin grain */
      for (i = 0; i < 1500; i++) { x = (R() - .5) * 52; y = -30 + R() * 66; g.fillStyle = R() < .5 ? 'rgba(90,45,30,' + (.05 + R() * .08) + ')' : 'rgba(255,225,195,' + (.04 + R() * .07) + ')'; g.beginPath(); g.arc(x, y, .16 + R() * .24, 0, 7); g.fill(); }
      /* fine forehead lines & crow's feet & nasolabial folds */
      g.strokeStyle = 'rgba(95,48,32,.13)'; g.lineWidth = .5; [-17, -14.2].forEach(function (yy) { g.beginPath(); g.moveTo(-14, yy); g.quadraticCurveTo(0, yy - 1.2, 14, yy); g.stroke(); });
      [-1, 1].forEach(function (sd) { for (k = 0; k < 3; k++) { g.beginPath(); g.moveTo(sd * 17, -3 + k * 2); g.quadraticCurveTo(sd * 20, -3 + k * 2.6, sd * 22, -4 + k * 3.6); g.stroke(); }
        soft(g, [[sd * 7.6, 12], [sd * 10.2, 17.5], [sd * 10.6, 23]], 1.6, S2, sd < 0 ? .16 : .26); soft(g, [[sd * 6.4, 29.6], [sd * 3, 30.4], [sd * -1, 30]], 1, S2, .12);
        soft(g, [[sd * 5, 4.4], [sd * 10, 4.2], [sd * 16, 3.2]], 1.2, S2, .12); });
      /* stubble: dense on the jaw, chin and upper lip, thinning up the cheeks */
      for (i = 0; i < (F ? 0 : 2600); i++) {
        x = (R() - .5) * 50; y = 5 + R() * 31; var d = 0, ax = Math.abs(x);
        if (y < 14) { d = Math.max(0, (ax - 12) / 12) * (y > 6 ? .8 : .3); } else if (y < 25) { d = .62 + (ax < 11 ? .12 : 0) - (ax < 8 && y < 19.5 ? .25 : 0); } else { d = .98; }
        if (y < 13.5 && ax < 12) { d = 0; } if (y > 17 && y < 20.5 && ax < 7.8) { d = .66; }
        if (R() > d * .92) { continue; }
        g.fillStyle = 'rgba(40,26,20,' + (.07 + R() * .16) + ')'; g.beginPath(); g.arc(x, y, .1 + R() * .12, 0, 7); g.fill();
      }
      /* the soft grey shadow of a day-old beard */
      if (!F) { blob(g, 0, 27, 21, 11, [48, 40, 46], .18); blob(g, 0, 17.8, 8.5, 2.6, [48, 40, 46], .16); }
      g.restore();
      /* head edge: gentle ambient occlusion rim so the face sits in the light */
      g.save(); facePath(g); g.lineWidth = 1.6; g.strokeStyle = 'rgba(40,16,10,.22)'; g.stroke(); g.restore();
      /* the nose: dorsum edge, wings, nostrils, tip */
      g.save();
      soft(g, [[2.2, -3], [3.4, 4], [4.2, 9.6]], 1.5, S1, .3); soft(g, [[-2, -3], [-3, 4], [-3.8, 9.8]], 1.2, S1, .1);
      [-1, 1].forEach(function (sd) {
        var wg = g.createRadialGradient(sd * 5.1 - 1, 12.2, .4, sd * 5.2, 13, 3.8); wg.addColorStop(0, sd < 0 ? 'rgba(236,178,142,.9)' : 'rgba(190,120,92,.9)'); wg.addColorStop(1, 'rgba(160,96,70,0)'); g.fillStyle = wg; g.beginPath(); g.ellipse(sd * 5.2, 13, 3.5, 2.8, sd * .4, 0, 7); g.fill();
        g.strokeStyle = 'rgba(70,28,18,' + (sd < 0 ? .4 : .55) + ')'; g.lineWidth = .6; g.beginPath(); g.moveTo(sd * 3.4, 10.4); g.quadraticCurveTo(sd * 7.6, 11.4, sd * 7, 14.4); g.quadraticCurveTo(sd * 6.4, 15.6, sd * 4.6, 15.4); g.stroke();
        g.fillStyle = 'rgba(28,10,8,.85)'; g.beginPath(); g.ellipse(sd * 2.7, 15.2, 1.7, .95, sd * .35, 0, 7); g.fill();
      });
      var tg = g.createRadialGradient(-.9, 11.4, .2, 0, 12, 3.6); tg.addColorStop(0, 'rgba(255,226,196,.75)'); tg.addColorStop(1, 'rgba(255,226,196,0)'); g.fillStyle = tg; g.beginPath(); g.ellipse(0, 12, 3.2, 3, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(60,24,16,.3)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-1.4, 15.8); g.quadraticCurveTo(0, 16.6, 1.4, 15.8); g.stroke();
      g.restore();
      /* philtrum */
      soft(g, [[-1.8, 16.4], [-1.9, 19], [-2.1, 20.6]], .9, S2, .13); soft(g, [[1.8, 16.4], [1.9, 19], [2.1, 20.6]], .9, S2, .2);
      /* a strong, neatly kept pair of brows, drawn hair by hair */
      [-1, 1].forEach(function (sd) {
        for (k = 0; k < (F ? 16 : 46); k++) {
          var u = R(), bx = sd * (4.8 + u * 13.4), by = -8.4 - Math.sin(u * 3.1) * 2.1 + u * 1.6 - (1 - u) * .2 + (R() - .5) * (2.2 - u * 1.2);
          var ang = -Math.PI / 2 + sd * (.5 + u * .5) + (R() - .5) * .3, len = 2.6 + R() * 1.8 - u * .6;
          if (F) { g.strokeStyle = 'rgba(78,46,28,' + (.3 + R() * .25) + ')'; g.lineWidth = .2 + R() * .1; } else { g.strokeStyle = 'rgba(' + (28 + (R() * 14 | 0)) + ',' + (18 + (R() * 10 | 0)) + ',14,' + (.45 + R() * .3) + ')'; g.lineWidth = .24 + R() * .16 + (1 - u) * .1; }
          g.beginPath(); g.moveTo(bx, by + 1.2); g.quadraticCurveTo(bx + Math.cos(ang) * len * .5 + sd * .5, by + 1.2 + Math.sin(ang) * len * .5, bx + sd * (.7 + u * 1.3) * (1) + Math.cos(ang) * len * .3, by + 1.2 + Math.sin(ang) * len); g.stroke();
        }
      });
      /* sideburns and the fine hair at the temples: individual strands */
      [-1, 1].forEach(function (sd) {
        for (k = 0; k < (F ? 40 : 230); k++) {
          var yy = -27 + R() * 28, xx = sd * (21.4 + R() * 3.6 - (yy > -8 ? (yy + 8) * .08 : 0)); if (yy > -2 && R() < .5) { continue; }
          var lenH = 3 + R() * 6; g.strokeStyle = 'rgba(' + (24 + (R() * 30 | 0)) + ',' + (16 + (R() * 20 | 0)) + ',' + (12 + (R() * 12 | 0)) + ',' + (.5 + R() * .45) + ')'; g.lineWidth = .3 + R() * .3;
          g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + sd * (.8 + R()), yy + lenH * .5, xx + sd * (R() * 1.2 - .4), yy + lenH); g.stroke();
        }
        g.fillStyle = 'rgba(30,20,16,.5)'; g.beginPath(); g.moveTo(sd * 21.5, -26); g.lineTo(sd * 25.6, -22); g.lineTo(sd * 25, -4); g.lineTo(sd * 22.4, 0); g.lineTo(sd * 21.6, -8); g.closePath(); g.fill();
      });
      /* fringe peeking from under the hat */
      for (k = 0; k < (F ? 0 : 140); k++) {
        var fx = (R() - .5) * 44, fy = -27 + R() * 5; g.strokeStyle = 'rgba(' + (22 + (R() * 34 | 0)) + ',' + (14 + (R() * 20 | 0)) + ',' + (10 + (R() * 12 | 0)) + ',' + (.55 + R() * .4) + ')'; g.lineWidth = .3 + R() * .35;
        g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + (R() - .5) * 3, fy + 3, fx + (R() - .5) * 5 + fx * .06, fy + 5.5 + R() * 3); g.stroke();
      }
    });
    if (F) { var tg2 = sp.cv.getContext('2d'); tg2.save(); tg2.globalCompositeOperation = 'source-atop'; tg2.fillStyle = 'rgba(255,214,174,.36)'; tg2.fillRect(0, 0, sp.cv.width, sp.cv.height); tg2.restore(); }
    return sp;
  }

  /* ---------------------------------------------------------------- HAT */
  function hatSprite() {
    return sprite(-40, -78, 80, 66, function (g) {
      var R = rg(3), k;
      /* crown */
      var cg = g.createLinearGradient(-19, 0, 19, 0); cg.addColorStop(0, '#fffdf8'); cg.addColorStop(.28, '#f5f1e6'); cg.addColorStop(.7, '#d2ccbd'); cg.addColorStop(1, '#8f897b');
      g.fillStyle = cg; g.beginPath(); g.moveTo(-18.5, -22); g.bezierCurveTo(-19.5, -40, -19, -58, -17.4, -66); g.bezierCurveTo(-8, -69.6, 8, -69.6, 17.4, -66); g.bezierCurveTo(19, -58, 19.5, -40, 18.5, -22); g.closePath(); g.fill();
      /* silk nap: fine vertical sheen streaks */
      g.save(); g.clip(); for (k = 0; k < 90; k++) { var xx = -19 + R() * 38; g.strokeStyle = R() < .5 ? 'rgba(255,255,255,' + (.05 + R() * .12) + ')' : 'rgba(80,70,55,' + (.03 + R() * .07) + ')'; g.lineWidth = .3 + R() * .5; g.beginPath(); g.moveTo(xx, -66 + R() * 6); g.lineTo(xx + (R() - .5) * 2, -24); g.stroke(); }
      var sh = g.createLinearGradient(-19, 0, 19, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.16, 'rgba(255,255,255,.55)'); sh.addColorStop(.26, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(-19, -70, 38, 48);
      var vg = g.createLinearGradient(0, -70, 0, -22); vg.addColorStop(0, 'rgba(0,0,0,.0)'); vg.addColorStop(1, 'rgba(50,30,30,.22)'); g.fillStyle = vg; g.fillRect(-20, -70, 40, 48);
      g.restore();
      /* flat top with a rolled edge */
      var tg = g.createLinearGradient(-17, 0, 17, 0); tg.addColorStop(0, '#fffefb'); tg.addColorStop(1, '#cfc9ba'); g.fillStyle = tg; g.beginPath(); g.ellipse(0, -66, 17.8, 4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,60,45,.35)'; g.lineWidth = .6; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .6; g.beginPath(); g.ellipse(0, -66.4, 16.6, 3.3, 0, Math.PI * 1.02, Math.PI * 1.7); g.stroke();
      /* grosgrain band with ribs, a satin pink shine and a gold buckle */
      var bg = g.createLinearGradient(-19, 0, 19, 0); bg.addColorStop(0, '#ec5a8c'); bg.addColorStop(.3, '#d9376e'); bg.addColorStop(1, '#6d1432'); g.fillStyle = bg; g.beginPath(); g.moveTo(-18.6, -36); g.quadraticCurveTo(0, -33.6, 18.6, -36); g.lineTo(18.4, -28); g.quadraticCurveTo(0, -25.6, -18.4, -28); g.closePath(); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = .3; for (k = -20; k < 20; k += 1.1) { g.beginPath(); g.moveTo(k, -38); g.lineTo(k, -24); g.stroke(); } g.restore();
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(-18.4, -28); g.quadraticCurveTo(0, -25.6, 18.4, -28); g.lineTo(18.4, -26.6); g.quadraticCurveTo(0, -24, -18.4, -26.6); g.fill();
      var bk = g.createLinearGradient(7, 0, 14, 0); bk.addColorStop(0, '#fbe8a0'); bk.addColorStop(.5, '#c99a38'); bk.addColorStop(1, '#8a6420'); g.fillStyle = bk; g.fillRect(8, -35.4, 6.4, 8.6); g.fillStyle = '#7c5c1c'; g.fillRect(9.2, -34, 4, 5.8); g.fillStyle = '#d9376e'; g.fillRect(9.6, -33.5, 3.2, 4.8); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(8.2, -35.2, 6, .6);
      /* brim: underside shadow, curled edge */
      var br = g.createLinearGradient(-32, 0, 32, 0); br.addColorStop(0, '#fffefa'); br.addColorStop(.5, '#e9e4d6'); br.addColorStop(1, '#a29c8c');
      g.fillStyle = br; g.beginPath(); g.moveTo(-33, -24); g.bezierCurveTo(-30, -17.6, -14, -15, 0, -14.8); g.bezierCurveTo(14, -15, 30, -17.6, 33, -24); g.bezierCurveTo(34, -27.6, 28, -29.6, 18.6, -28.4); g.quadraticCurveTo(0, -26.4, -18.6, -28.4); g.bezierCurveTo(-28, -29.6, -34, -27.6, -33, -24); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-32.4, -24.6); g.bezierCurveTo(-28, -18.2, -14, -15.8, 0, -15.6); g.stroke();
      g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(-31, -22.5); g.bezierCurveTo(-26, -19.4, -12, -17.6, 0, -17.4); g.bezierCurveTo(12, -17.6, 26, -19.4, 31, -22.5); g.stroke();
      blob(g, 0, -13, 30, 4, [20, 8, 6], .34);
    });
  }

  /* ---------------------------------------------------------------- TORSO */
  function fabric(g, R, x, y, w, h, a) { var k; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = .28; for (k = 0; k < w * h / 4.5; k++) { g.strokeStyle = R() < .5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(60,50,40,' + a * .8 + ')'; var xx = x + R() * w, yy = y + R() * h; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + 1.6, yy + 1.6 * (R() < .5 ? 1 : -1)); g.stroke(); } g.restore(); }
  function bodySprite() {
    return sprite(-120, 14, 240, 200, function (g) {
      var R = rg(11), k, SH = [70, 62, 52], i;
      /* neck, in shadow under the chin */
      var ng = g.createLinearGradient(-12, 0, 12, 0); ng.addColorStop(0, '#c18c68'); ng.addColorStop(.55, '#a8744f'); ng.addColorStop(1, '#6f4430');
      g.fillStyle = ng; g.beginPath(); g.moveTo(-15, 20); g.bezierCurveTo(-15, 30, -18, 36, -24, 44); g.lineTo(24, 44); g.bezierCurveTo(18, 36, 15, 30, 15, 20); g.closePath(); g.fill();
      blob(g, 0, 28, 14, 9, [30, 14, 10], .6); soft(g, [[-8, 26], [-6, 36], [-3, 42]], 3, [60, 30, 20], .22); soft(g, [[8, 26], [6, 36], [3, 42]], 3, [40, 20, 14], .3); blob(g, -4, 38, 4, 6, [255, 220, 190], .08);
      for (i = 0; i < 260; i++) { g.fillStyle = 'rgba(40,20,14,' + (.05 + R() * .08) + ')'; g.beginPath(); g.arc((R() - .5) * 24, 22 + R() * 22, .2, 0, 7); g.fill(); }
      g.save(); g.fillStyle = 'rgba(30,20,16,.28)'; for (i = 0; i < 400; i++) { var ny = 20 + R() * 12; g.beginPath(); g.arc((R() - .5) * 22, ny, .2, 0, 7); g.fill(); } g.restore();
      /* shoulders/torso of the white dinner jacket */
      var T = [[-15, 38], [-50, 42], [-84, 52], [-92, 74], [-54, 100], [-36, 118], [-33, 150], [-33, 180], [33, 180], [33, 150], [36, 118], [54, 100], [92, 74], [84, 52], [50, 42], [15, 38]];
      var jg = g.createLinearGradient(-66, 0, 66, 0); jg.addColorStop(0, '#fffefa'); jg.addColorStop(.3, '#f6f2e8'); jg.addColorStop(.62, '#d6d0c1'); jg.addColorStop(1, '#8c867a');
      g.fillStyle = jg; g.beginPath(); smooth(g, T, true); g.fill();
      g.save(); g.beginPath(); smooth(g, T, true); g.clip();
      fabric(g, R, -70, 40, 140, 140, .09);
      var vg = g.createLinearGradient(0, 40, 0, 180); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.6, 'rgba(30,20,20,.12)'); vg.addColorStop(1, 'rgba(10,6,8,.45)'); g.fillStyle = vg; g.fillRect(-70, 40, 140, 140);
      blob(g, -34, 56, 20, 10, [255, 255, 255], .5); blob(g, 36, 56, 20, 10, [30, 24, 20], .12);
      blob(g, 0, 40, 30, 8, [40, 24, 20], .22);
      /* the chest and shoulder structure under the cloth */
      blob(g, -28, 80, 20, 16, [255, 255, 255], .22); blob(g, 28, 80, 20, 16, [60, 50, 44], .1); blob(g, 0, 98, 8, 22, [60, 50, 44], .08);
      /* heavy trapezius, deltoids and pectorals under the tight cloth */
      blob(g, -34, 50, 26, 9, [255, 255, 255], .3, .25); blob(g, 34, 50, 26, 9, [30, 24, 20], .16, -.25); blob(g, -62, 70, 14, 16, [255, 255, 255], .28); blob(g, 62, 70, 14, 16, [30, 24, 20], .16);
      blob(g, -22, 84, 22, 14, [255, 255, 255], .3); blob(g, 22, 84, 22, 14, [60, 50, 44], .16); soft(g, [[-2, 70], [-3, 96]], 2.4, [50, 40, 34], .3); soft(g, [[-40, 98], [-20, 104], [-4, 100]], 2.6, [50, 40, 34], .3); soft(g, [[40, 98], [20, 104], [4, 100]], 2.6, [50, 40, 34], .34);
      /* soft folds */
      soft(g, [[-52, 64], [-48, 96], [-52, 140]], 5, SH, .2); soft(g, [[54, 64], [50, 96], [54, 140]], 6, SH, .3);
      soft(g, [[-36, 112], [-20, 122], [-8, 120]], 3.2, SH, .22); soft(g, [[36, 112], [20, 122], [8, 120]], 3.2, SH, .26); soft(g, [[-26, 128], [-12, 134], [-4, 132]], 2.6, SH, .16);
      soft(g, [[-60, 72], [-52, 84], [-54, 104]], 2.4, [255, 255, 255], .3);
      g.restore();
      /* shirt front: V of white pleated bib */
      var sg = g.createLinearGradient(-14, 0, 14, 0); sg.addColorStop(0, '#fffefd'); sg.addColorStop(1, '#d6d2c8'); g.fillStyle = sg;
      g.beginPath(); g.moveTo(-14, 36); g.lineTo(14, 36); g.lineTo(6, 104); g.lineTo(-6, 104); g.closePath(); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(80,70,60,.18)'; g.lineWidth = .35; for (k = -12; k <= 12; k += 2.6) { g.beginPath(); g.moveTo(k, 40); g.lineTo(k * .45, 104); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(k + .6, 40); g.lineTo(k * .45 + .6, 104); g.stroke(); g.strokeStyle = 'rgba(80,70,60,.18)'; }
      blob(g, 0, 40, 14, 8, [20, 10, 8], .25); g.restore();
      /* studs */
      [52, 66, 80].forEach(function (yy) { var sx = (yy - 36) * -.0; var sd = g.createRadialGradient(-.3, yy - .3, .1, 0, yy, 1.5); sd.addColorStop(0, '#fff6c8'); sd.addColorStop(.6, '#c99a38'); sd.addColorStop(1, '#6a4a14'); g.fillStyle = sd; g.beginPath(); g.arc(0, yy, 1.3, 0, 7); g.fill(); });
      /* shawl lapels in satin */
      [-1, 1].forEach(function (sd) {
        g.save(); g.scale(sd, 1);
        var L = [[-13, 33], [-22, 37], [-35, 50], [-36, 70], [-30, 90], [-16, 104], [-3, 112], [-5, 84], [-6, 56]];
        var lg = g.createLinearGradient(-36, 40, -4, 100); lg.addColorStop(0, '#fbf8ef'); lg.addColorStop(.35, '#e6e0cf'); lg.addColorStop(.6, '#f3efe3'); lg.addColorStop(1, '#b6af9d');
        g.fillStyle = lg; g.beginPath(); smooth(g, L, true); g.fill(); g.save(); g.clip();
        for (k = 0; k < 14; k++) { g.strokeStyle = 'rgba(255,255,255,' + (.05 + R() * .08) + ')'; g.lineWidth = .3 + R() * .4; g.beginPath(); g.moveTo(-34 + R() * 28, 38 + R() * 20); g.lineTo(-24 + R() * 20, 70 + R() * 40); g.stroke(); }
        blob(g, -22, 62, 7, 26, [255, 255, 255], .5, .18); blob(g, -8, 90, 6, 18, [70, 60, 50], .22); blob(g, -30, 76, 8, 20, [60, 50, 44], .13); g.restore();
        g.strokeStyle = 'rgba(70,60,48,.55)'; g.lineWidth = .6; g.beginPath(); smooth(g, L, true); g.stroke();
        g.strokeStyle = 'rgba(70,60,48,.22)'; g.setLineDash([1.1, .9]); g.lineWidth = .4; g.beginPath(); smooth(g, [[-14, 36], [-21, 40], [-32, 52], [-33, 70], [-28, 88], [-15, 101]], false); g.stroke(); g.setLineDash([]);
        g.restore();
      });
      /* collar wings, bow tie */
      [-1, 1].forEach(function (sd) { g.save(); g.scale(sd, 1); var cgd = g.createLinearGradient(-16, 28, -2, 40); cgd.addColorStop(0, '#ffffff'); cgd.addColorStop(1, '#c8c4ba'); g.fillStyle = cgd; g.beginPath(); g.moveTo(-3, 33); g.lineTo(-13, 27); g.lineTo(-17, 34); g.lineTo(-9, 39); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = .4; g.stroke(); g.restore(); });
      [-1, 1].forEach(function (sd) { g.save(); g.scale(sd, 1);
        var wg = g.createLinearGradient(-14, 33, -1, 44); wg.addColorStop(0, '#f06a98'); wg.addColorStop(.5, '#d9376e'); wg.addColorStop(1, '#8c1c46'); g.fillStyle = wg;
        g.beginPath(); g.moveTo(-1.5, 38.6); g.bezierCurveTo(-8, 33, -14, 32.4, -15.4, 34.4); g.bezierCurveTo(-16.6, 38, -16.2, 42.4, -15, 44.6); g.bezierCurveTo(-11, 44, -6, 42.4, -1.5, 40.4); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(70,6,30,.35)'; g.lineWidth = .35; for (k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-2.6, 39.4); g.lineTo(-14.4, 34.4 + k * 2); g.stroke(); } g.strokeStyle = 'rgba(255,200,220,.5)'; g.beginPath(); g.moveTo(-3, 38); g.quadraticCurveTo(-9, 34.6, -14.4, 34.8); g.stroke(); g.restore(); });
      var kn = g.createLinearGradient(-3, 35, 3, 44); kn.addColorStop(0, '#ee5a8e'); kn.addColorStop(1, '#8c1c46'); g.fillStyle = kn; g.beginPath(); g.roundRect ? g.roundRect(-3, 35.4, 6, 6.6, 1.6) : g.rect(-3, 35.4, 6, 6.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-2.2, 36, 1, 5);
      /* pocket square (pink silk) and a tiny gold rabbit pin on the left lapel */
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(22, 82); g.lineTo(27, 73); g.lineTo(31, 80); g.lineTo(36, 74); g.lineTo(40, 83); g.closePath(); g.fill(); g.fillStyle = '#e66a96'; g.beginPath(); g.moveTo(22.5, 82); g.lineTo(27, 76); g.lineTo(31, 81); g.lineTo(36, 76); g.lineTo(39.5, 83); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(50,30,30,.5)'; g.lineWidth = .4; g.strokeRect(21, 82, 20, 0.1); g.fillStyle = 'rgba(60,40,40,.5)'; g.fillRect(21, 82, 20, 1.2);
      /* gold rabbit lapel pin: big enough to read, with a dark outline and a bright edge */
      (function () {
        var rx = -22, ry = 64, rg2 = g.createLinearGradient(rx - 6, ry - 14, rx + 6, ry + 8); rg2.addColorStop(0, '#fff2b0'); rg2.addColorStop(.45, '#e0b440'); rg2.addColorStop(1, '#8a6420');
        g.save(); g.shadowColor = 'rgba(255,214,90,.55)'; g.shadowBlur = 3; g.fillStyle = rg2; g.strokeStyle = 'rgba(70,44,6,.85)'; g.lineWidth = .7;
        g.beginPath(); g.ellipse(rx - 2.4, ry - 10.5, 1.7, 6.2, -.16, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(rx + 2.4, ry - 10.5, 1.7, 6.2, .16, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.arc(rx, ry - 3.2, 4.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(rx, ry + 4.6, 5.6, 6.4, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(rx + 5.2, ry + 8.4, 2.1, 0, 7); g.fill(); g.stroke(); g.restore();
        g.fillStyle = '#3a2204'; g.beginPath(); g.arc(rx - 1.6, ry - 3.6, .6, 0, 7); g.arc(rx + 1.6, ry - 3.6, .6, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(rx - 2, ry + 2.4, 1.2, 2.4, -.3, 0, 7); g.fill(); g.fillRect(rx - 3.2, ry - 14, .8, 3);
      })();
      /* jacket button */
      var bt = g.createRadialGradient(-.5, 119.5, .2, 0, 120, 2.8); bt.addColorStop(0, '#fffdf4'); bt.addColorStop(.7, '#d8d0b8'); bt.addColorStop(1, '#8a826c'); g.fillStyle = bt; g.beginPath(); g.arc(0, 120, 2.7, 0, 7); g.fill(); g.fillStyle = 'rgba(50,40,30,.7)'; [[-.7, 119.3], [.7, 119.3], [-.7, 120.7], [.7, 120.7]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], .3, 0, 7); g.fill(); });
      /* left (viewer's) arm resting: upper arm and forearm to the bar */
      tube(g, R, [[-80, 62], [-98, 104]], 30, 1); tube(g, R, [[-98, 104], [-70, 152]], 24, 1);
      blob(g, -94, 84, 14, 18, [255, 255, 255], .26, .3); blob(g, -100, 92, 10, 14, [40, 30, 26], .16, .3);
      cuff(g, -70, 150, -1.1, 24); handFlat(g, -62, 160);
      /* right upper arm (the forearm is its own animated sprite) */
      tube(g, R, [[80, 62], [100, 100]], 30, -1); blob(g, 96, 82, 14, 18, [30, 24, 20], .2, -.3); blob(g, 92, 78, 8, 12, [255, 255, 255], .2, -.3);
    });
  }
  function tube(g, R, p, w, side) {
    var a = p[0], b = p[1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, k;
    var g1 = g.createLinearGradient(a[0] - 14, 0, a[0] + 14, 0); g1.addColorStop(0, '#fffefa'); g1.addColorStop(.35, '#f1ede2'); g1.addColorStop(.75, '#cdc7b8'); g1.addColorStop(1, '#8f897c');
    g.strokeStyle = g1; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.save(); g.beginPath(); g.moveTo(a[0] + nx * w / 2, a[1] + ny * w / 2); g.lineTo(b[0] + nx * w / 2, b[1] + ny * w / 2); g.lineTo(b[0] - nx * w / 2, b[1] - ny * w / 2); g.lineTo(a[0] - nx * w / 2, a[1] - ny * w / 2); g.closePath(); g.clip();
    for (k = 0; k < 2; k++) { g.strokeStyle = 'rgba(40,30,26,' + (.06 + k * .04) + ')'; g.lineWidth = w * (.5 - k * .22); g.beginPath(); g.moveTo(a[0] + 8 * (side || 1), a[1]); g.lineTo(b[0] + 8 * (side || 1), b[1]); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = w * .12; g.beginPath(); g.moveTo(a[0] - 6, a[1]); g.lineTo(b[0] - 6, b[1]); g.stroke();
    fabric(g, R, Math.min(a[0], b[0]) - 16, Math.min(a[1], b[1]) - 14, Math.abs(dx) + 32, Math.abs(dy) + 28, .09); g.restore();
  }
  function cuff(g, x, y, ang, w) {
    g.save(); g.translate(x, y); g.rotate(ang); var cg = g.createLinearGradient(-w / 2, 0, w / 2, 0); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#b9b4a8');
    g.fillStyle = cg; g.fillRect(-w / 2 + 1.5, -1, w - 3, 7); g.strokeStyle = 'rgba(60,50,40,.4)'; g.lineWidth = .4; g.strokeRect(-w / 2 + 1.5, -1, w - 3, 7);
    var cl = g.createRadialGradient(w / 4 - .4, 2, .2, w / 4, 2.4, 2); cl.addColorStop(0, '#fff6c8'); cl.addColorStop(1, '#8a6420'); g.fillStyle = cl; g.beginPath(); g.arc(w / 4, 2.6, 1.5, 0, 7); g.fill(); g.restore();
  }
  /* a relaxed hand lying on the counter, seen from above-front */
  function handFlat(g, x, y) {
    g.save(); g.translate(x, y); var R = rg(5), k;
    var hg = g.createLinearGradient(-9, -4, 9, 6); hg.addColorStop(0, '#dca880'); hg.addColorStop(.6, '#c18c66'); hg.addColorStop(1, '#8a5a3c');
    g.fillStyle = hg; g.beginPath(); g.moveTo(-8, -3); g.bezierCurveTo(-9, 3, -9.5, 9, -7.5, 13); g.lineTo(8, 13); g.bezierCurveTo(10, 8, 9, 2, 7, -3); g.closePath(); g.fill();
    for (k = 0; k < 4; k++) { var fx = -7 + k * 4.7, fl = 10 + (k === 1 || k === 2 ? 1.6 : 0) - (k === 3 ? 1.4 : 0); var fgd = g.createLinearGradient(fx - 2, 0, fx + 2.4, 0); fgd.addColorStop(0, '#d7a47c'); fgd.addColorStop(1, '#9a6644'); g.fillStyle = fgd; g.beginPath(); g.moveTo(fx - 2.1, 10); g.lineTo(fx - 2, 10 + fl - 2); g.quadraticCurveTo(fx, 10 + fl + .8, fx + 2.1, 10 + fl - 2); g.lineTo(fx + 2.2, 10); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(70,32,20,.35)'; g.lineWidth = .4; g.stroke(); g.fillStyle = 'rgba(240,215,200,.85)'; g.beginPath(); g.ellipse(fx + .05, 10 + fl - 1.4, 1.3, 1, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,32,20,.25)'; g.beginPath(); g.moveTo(fx - 1.6, 10 + fl * .5); g.lineTo(fx + 1.6, 10 + fl * .5); g.stroke(); blob(g, fx, 9.4, 2.3, 1.4, [255, 230, 205], .3); }
    g.fillStyle = '#c18c66'; g.beginPath(); g.ellipse(-9.6, 6, 2.5, 6.4, .5, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,32,20,.4)'; g.lineWidth = .4; g.stroke();
    for (k = 0; k < 40; k++) { g.fillStyle = 'rgba(30,18,12,' + (.25 + R() * .3) + ')'; g.beginPath(); g.arc(-6 + R() * 12, -2 + R() * 9, .2, 0, 7); g.fill(); }
    soft(g, [[-4, 1], [-4.4, 6], [-4, 9]], 1, [70, 36, 24], .25); soft(g, [[3, 1], [3.4, 6], [3, 9]], 1, [70, 36, 24], .25);
    g.restore();
  }

  /* ---------------------------------------------------------------- the polishing arm: forearm, hand, towel and glass (origin = the elbow) */
  function armSprite() {
    return sprite(-70, -20, 100, 80, function (g) {
      var R = rg(21), k;
      /* sleeve from the elbow */
      var ang = Math.atan2(22, -45), L = 36;
      g.save(); g.rotate(ang);
      var sg = g.createLinearGradient(0, -12, 0, 12); sg.addColorStop(0, '#fffefa'); sg.addColorStop(.4, '#efebe0'); sg.addColorStop(.8, '#c8c2b3'); sg.addColorStop(1, '#8c867a');
      g.fillStyle = sg; g.beginPath(); g.moveTo(0, -13); g.lineTo(L - 3, -10.5); g.lineTo(L - 3, 10.5); g.lineTo(0, 13); g.arc(0, 0, 13, Math.PI / 2, -Math.PI / 2, false); g.closePath(); g.fill();
      g.save(); g.clip(); fabric(g, R, -14, -14, L + 16, 28, .09); soft(g, [[4, 2], [18, 4], [L - 8, 3]], 4, [40, 30, 26], .16); soft(g, [[-2, -5], [14, -6], [L - 6, -4.5]], 3, [255, 255, 255], .25); soft(g, [[2, 8], [12, 8], [20, 9]], 1.4, [50, 40, 34], .2);
      for (k = 0; k < 4; k++) { soft(g, [[-4 + k * 1.6, -9 + k * 1.4], [-1 + k * 1.2, 0], [-4 + k * 1.6, 9 - k * 1.2]], 1.2, [60, 50, 44], .13); } g.restore();
      /* cuff */
      var cg = g.createLinearGradient(0, -10, 0, 10); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#b2ada1'); g.fillStyle = cg; g.fillRect(L - 3, -10.4, 6.4, 20.8); g.strokeStyle = 'rgba(60,50,40,.45)'; g.lineWidth = .4; g.strokeRect(L - 3, -9.4, 6.4, 18.8);
      var cl = g.createRadialGradient(L, -4.4, .2, L + .2, -4, 2); cl.addColorStop(0, '#fff6c8'); cl.addColorStop(1, '#8a6420'); g.fillStyle = cl; g.beginPath(); g.arc(L + .2, -4.2, 1.5, 0, 7); g.fill();
      /* the wrist and the back of the hand, pointing along the arm */
      var hg = g.createLinearGradient(0, -8, 0, 8); hg.addColorStop(0, '#e2b08a'); hg.addColorStop(.6, '#c18c66'); hg.addColorStop(1, '#85563a'); g.fillStyle = hg;
      g.beginPath(); g.moveTo(L + 3, -7); g.lineTo(L + 13, -8); g.bezierCurveTo(L + 18, -7, L + 19, 5, L + 14, 8.4); g.lineTo(L + 3, 7.6); g.closePath(); g.fill();
      for (k = 0; k < 30; k++) { g.fillStyle = 'rgba(30,18,12,' + (.3 + R() * .3) + ')'; g.beginPath(); g.arc(L + 3 + R() * 11, -6 + R() * 12, .2, 0, 7); g.fill(); }
      soft(g, [[L + 5, -3], [L + 12, -3.4]], .7, [80,40,24], .3); soft(g, [[L + 5, 2], [L + 12, 2.4]], .7, [80,40,24], .25);
      g.restore();
      /* the glass (a tall tumbler) held at an angle, a white towel in it */
      g.save(); g.translate(-45, 22); g.rotate(-.12);
      var gg = g.createLinearGradient(-8, 0, 8, 0); gg.addColorStop(0, 'rgba(205,228,240,.7)'); gg.addColorStop(.3, 'rgba(235,246,252,.35)'); gg.addColorStop(.75, 'rgba(180,205,222,.38)'); gg.addColorStop(1, 'rgba(120,150,170,.65)');
      g.fillStyle = gg; g.beginPath(); g.moveTo(-8.2, -17); g.lineTo(8.2, -17); g.lineTo(6.8, 17); g.quadraticCurveTo(0, 19.4, -6.8, 17); g.closePath(); g.fill();
      g.fillStyle = '#fbfaf5'; g.beginPath(); g.moveTo(-7, -14); g.bezierCurveTo(-4, -20, 4, -21, 8, -15); g.lineTo(7, -5); g.lineTo(-6, -2); g.closePath(); g.fill(); soft(g, [[-5, -12], [0, -9], [5, -11]], 1.2, [120, 110, 100], .3);
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = .9; g.beginPath(); g.moveTo(-5.6, -16); g.lineTo(-4.8, 14); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .5; g.beginPath(); g.moveTo(3.6, -16); g.lineTo(3.2, 14); g.stroke();
      g.strokeStyle = 'rgba(210,230,242,.9)'; g.lineWidth = .7; g.beginPath(); g.ellipse(0, -17, 8.2, 1.6, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(160,190,210,.55)'; g.beginPath(); g.ellipse(0, 16.4, 6.6, 1.4, 0, 0, 7); g.fill();
      g.restore();
      /* the fingers wrapping the glass: four rounded fingers with knuckles, creases and nails */
      for (k = 0; k < 4; k++) {
        g.save(); g.translate(-39 + k * 0.2, 12 + k * 3.7); g.rotate(-.16 + k * .03);
        var fgd = g.createLinearGradient(0, -2.2, 0, 2.4); fgd.addColorStop(0, '#e4b38c'); fgd.addColorStop(.6, '#c4906a'); fgd.addColorStop(1, '#8c5c40'); g.fillStyle = fgd;
        g.beginPath(); g.moveTo(5, -2.2); g.lineTo(-14, -2); g.quadraticCurveTo(-16.6, 0, -14, 2.4); g.lineTo(5, 2.6); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(70,32,20,.45)'; g.lineWidth = .4; g.stroke();
        g.strokeStyle = 'rgba(70,32,20,.3)'; g.beginPath(); g.moveTo(-5, -1.8); g.lineTo(-5.4, 2.2); g.moveTo(-10, -1.8); g.lineTo(-10.4, 2.2); g.stroke();
        g.fillStyle = 'rgba(244,214,196,.9)'; g.beginPath(); g.ellipse(-13.2, -.1, 1.8, 1.1, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(100,50,36,.4)'; g.stroke();
        g.fillStyle = 'rgba(255,236,214,.35)'; g.beginPath(); g.ellipse(0, -1.4, 4, .6, 0, 0, 7); g.fill(); g.restore();
      }
      var th = g.createLinearGradient(-30, 10, -18, 22); th.addColorStop(0, '#c9966f'); th.addColorStop(1, '#8e5e40'); g.fillStyle = th; g.beginPath(); g.ellipse(-52, 31, 4.4, 2, -.7, 0, 7); g.fill();
    });
  }

  /* ---------------------------------------------------------------- live face parts */
  function eye(c, sd, gx, gy, blink, brow) {
    gx = gx * sd; /* the eye is mirrored, so mirror the gaze too: both look the same way */
    c.save(); c.translate(sd * 11.2, -2.3); c.scale(sd, 1);
    var A = [[-5.6, .6], [-3.4, -2.3], [0, -3.7], [3.4, -3], [5.8, -.7], [3.4, 1.6], [0, 2.5], [-3.4, 1.8]];
    /* socket crease and shadow */
    soft(c, [[-5.6, -3.2], [-2, -6.2], [2.8, -6.1], [6.6, -3.2]], 1.7, [90, 40, 26], .22); soft(c, [[-5, -2.6], [0, -5.6], [5.8, -3]], .8, [70, 30, 20], .4);
    soft(c, [[-4.4, 3.6], [0, 4.6], [4.6, 3.4]], 1.5, [110, 60, 60], .12);
    c.save(); c.beginPath(); smooth(c, A, true); c.clip();
    var sg = c.createLinearGradient(0, -3.8, 0, 2.6); sg.addColorStop(0, '#b9aca0'); sg.addColorStop(.35, '#ece6dc'); sg.addColorStop(1, '#d5c8bc'); c.fillStyle = sg; c.fillRect(-7, -5, 14, 8);
    c.fillStyle = 'rgba(200,80,70,.18)'; c.fillRect(-7, -5, 3.2, 8); blob(c, -5, .6, 2, 1.6, [200, 110, 100], .4);
    var ix = gx * 1.9 + .5, iy = gy * 1.0 - .2, ir = 2.75;
    var ig = c.createRadialGradient(ix, iy, .3, ix, iy, ir); ig.addColorStop(0, '#a46a3a'); ig.addColorStop(.45, '#6e4020'); ig.addColorStop(.85, '#3c2412'); ig.addColorStop(1, '#17100a');
    c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, ir, 0, 7); c.fill();
    c.strokeStyle = 'rgba(214,160,96,.5)'; c.lineWidth = .16; for (var k = 0; k < 26; k++) { var a = k / 26 * 6.283; c.beginPath(); c.moveTo(ix + Math.cos(a) * 1.2, iy + Math.sin(a) * 1.2); c.lineTo(ix + Math.cos(a) * 2.5, iy + Math.sin(a) * 2.5); c.stroke(); }
    c.strokeStyle = 'rgba(10,6,4,.85)'; c.lineWidth = .35; c.beginPath(); c.arc(ix, iy, ir - .1, 0, 7); c.stroke();
    c.fillStyle = '#050403'; c.beginPath(); c.arc(ix, iy, 1.12, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(ix - .95, iy - 1.0, .62, 0, 7); c.fill(); c.fillStyle = 'rgba(255,238,210,.55)'; c.beginPath(); c.arc(ix + 1, iy + 1.1, .34, 0, 7); c.fill();
    var lg = c.createLinearGradient(0, -4, 0, 0); lg.addColorStop(0, 'rgba(30,14,8,.55)'); lg.addColorStop(1, 'rgba(30,14,8,0)'); c.fillStyle = lg; c.fillRect(-7, -4.4, 14, 4.6);
    if (blink > .02) { var ly = -4 + blink * 7.6; var skg = c.createLinearGradient(0, -5, 0, ly); skg.addColorStop(0, '#a87250'); skg.addColorStop(1, '#c79670'); c.fillStyle = skg; c.fillRect(-7, -6, 14, ly + 6 - -0); c.strokeStyle = 'rgba(30,14,8,.9)'; c.lineWidth = .55; c.beginPath(); c.moveTo(-6, ly - .2); c.quadraticCurveTo(0, ly + 1.2 * blink, 6, ly - .2); c.stroke(); }
    c.restore();
    /* lids, lashes, tear duct */
    c.strokeStyle = 'rgba(24,12,8,.9)'; c.lineWidth = .8; c.beginPath(); smooth(c, [[-5.6, .5], [-3.4, -2.4], [0, -3.8], [3.4, -3.1], [5.8, -.9]], false); c.stroke();
    if (blink < .6) { c.lineWidth = .3; for (k = 0; k < 11; k++) { var u = k / 10, lx = -4.4 + u * 9.6, ly2 = -3.2 - Math.sin(u * 3.14) * .8 + (u > .5 ? (u - .5) * 1.6 : 0); c.beginPath(); c.moveTo(lx, ly2 + .3); c.quadraticCurveTo(lx + .3 + u * .9, ly2 - .8, lx + .3 + u * 1.6, ly2 - 1.6 - u * .5); c.stroke(); } }
    c.strokeStyle = 'rgba(120,62,48,.5)'; c.lineWidth = .35; c.beginPath(); smooth(c, [[-5, 1.3], [-2, 2.4], [2, 2.6], [5.2, .6]], false); c.stroke();
    c.strokeStyle = 'rgba(255,218,186,.35)'; c.lineWidth = .4; c.beginPath(); c.moveTo(-3, 3.2); c.quadraticCurveTo(0, 3.8, 3.4, 3); c.stroke();
    c.fillStyle = 'rgba(210,110,100,.8)'; c.beginPath(); c.ellipse(-5.4, .7, .8, .6, 0, 0, 7); c.fill();
    c.restore();
  }
  /* Marisol: swept-back hair with a high bun, in place of the bartender's hat */
  function hairSprite() {
    return sprite(-40, -78, 80, 66, function (g) {
      var R = rg(5), k, base = [74, 42, 26];
      var hg = g.createLinearGradient(-26, -50, 26, -10); hg.addColorStop(0, '#6a4228'); hg.addColorStop(.5, '#4a2a18'); hg.addColorStop(1, '#22120a');
      /* bun */
      var bg = g.createRadialGradient(-3, -60, 1, 0, -56, 13); bg.addColorStop(0, '#7a4e30'); bg.addColorStop(.6, '#4a2a18'); bg.addColorStop(1, '#1f1008');
      g.fillStyle = bg; g.beginPath(); g.arc(0, -55, 11.5, 0, 7); g.fill();
      g.strokeStyle = 'rgba(20,10,5,.5)'; g.lineWidth = .35; for (k = 0; k < 10; k++) { g.beginPath(); g.arc(0, -55, 3 + k * .9, R() * 6, R() * 6 + 2); g.stroke(); }
      /* cap of hair */
      g.fillStyle = hg; g.beginPath(); g.moveTo(-27, -4); g.bezierCurveTo(-31, -30, -18, -46, 0, -46); g.bezierCurveTo(18, -46, 31, -30, 27, -4); g.lineTo(24, -10); g.bezierCurveTo(22, -24, 12, -30, 0, -29); g.bezierCurveTo(-12, -30, -22, -24, -24, -10); g.closePath(); g.fill();
      g.save(); g.clip(); for (k = 0; k < 160; k++) { var xx = -28 + R() * 56, yy = -46 + R() * 40; g.strokeStyle = R() < .4 ? 'rgba(150,100,64,' + (.1 + R() * .2) + ')' : 'rgba(15,8,4,' + (.15 + R() * .25) + ')'; g.lineWidth = .22 + R() * .2; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx * .8, yy - 6, xx * .5, yy - 12 - R() * 6); g.stroke(); } g.restore();
      /* centre parting and sheen */
      g.strokeStyle = 'rgba(20,10,5,.55)'; g.lineWidth = .5; g.beginPath(); g.moveTo(0, -29); g.lineTo(0, -45); g.stroke();
      soft(g, [[-18, -36], [-8, -42], [4, -42]], 4, [255, 220, 180], .22);
      /* a gold hair comb */
      g.fillStyle = '#d4aa4a'; g.fillRect(-16, -43, 9, 1.6); g.fillStyle = '#fff2b0'; g.fillRect(-16, -43, 9, .5);
    });
  }
  /* a woman's blouse and shoulders: cream silk, pearls, a brass name pin */
  function femaleBodySprite() {
    return sprite(-100, 14, 200, 200, function (g) {
      var R = rg(31), k, SH = [70, 60, 50];
      var ng = g.createLinearGradient(-11, 0, 11, 0); ng.addColorStop(0, '#f0c9a4'); ng.addColorStop(.55, '#dba87f'); ng.addColorStop(1, '#a8724e');
      g.fillStyle = ng; g.beginPath(); g.moveTo(-10.5, 20); g.bezierCurveTo(-10, 30, -12, 36, -16, 44); g.lineTo(16, 44); g.bezierCurveTo(12, 36, 10, 30, 10.5, 20); g.closePath(); g.fill();
      blob(g, 0, 28, 12, 8, [90, 44, 30], .35);
      var T = [[-12, 38], [-38, 45], [-54, 58], [-57, 92], [-52, 150], [-46, 180], [46, 180], [52, 150], [57, 92], [54, 58], [38, 45], [12, 38]];
      var jg = g.createLinearGradient(-56, 0, 56, 0); jg.addColorStop(0, '#fffaec'); jg.addColorStop(.35, '#f6ecd6'); jg.addColorStop(.7, '#d9cdb2'); jg.addColorStop(1, '#8f8570');
      g.fillStyle = jg; g.beginPath(); smooth(g, T, true); g.fill();
      g.save(); g.beginPath(); smooth(g, T, true); g.clip();
      fabric(g, R, -60, 40, 120, 140, .07);
      var vg = g.createLinearGradient(0, 40, 0, 180); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(.7, 'rgba(40,30,20,.12)'); vg.addColorStop(1, 'rgba(10,6,8,.4)'); g.fillStyle = vg; g.fillRect(-60, 40, 120, 140);
      blob(g, -26, 62, 18, 12, [255, 255, 255], .45); blob(g, 28, 70, 16, 18, [60, 48, 36], .12); blob(g, -14, 98, 16, 12, [255, 255, 255], .2); blob(g, 14, 98, 16, 12, [60, 48, 36], .1);
      soft(g, [[-40, 72], [-34, 110], [-38, 150]], 4, SH, .18); soft(g, [[42, 72], [38, 110], [42, 150]], 5, SH, .26); soft(g, [[-24, 108], [-12, 118], [-2, 116]], 3, SH, .18); soft(g, [[24, 108], [12, 118], [2, 116]], 3, SH, .2);
      g.restore();
      /* V neckline with a soft collar */
      var vgd = g.createLinearGradient(0, 36, 0, 84); vgd.addColorStop(0, '#e4b995'); vgd.addColorStop(1, '#c8946e'); g.fillStyle = vgd; g.beginPath(); g.moveTo(-14, 37); g.lineTo(14, 37); g.lineTo(0, 82); g.closePath(); g.fill();
      blob(g, 0, 46, 12, 7, [90, 44, 30], .22);
      [-1, 1].forEach(function (sd) { g.save(); g.scale(sd, 1); var cg = g.createLinearGradient(-26, 36, -2, 80); cg.addColorStop(0, '#fffdf4'); cg.addColorStop(1, '#cfc4a8'); g.fillStyle = cg; g.beginPath(); g.moveTo(-13, 34); g.lineTo(-25, 42); g.lineTo(-8, 70); g.lineTo(0, 84); g.lineTo(-1, 60); g.lineTo(-1.5, 38); g.closePath(); g.fill(); g.strokeStyle = 'rgba(80,66,46,.5)'; g.lineWidth = .5; g.stroke(); g.restore(); });
      /* pearls */
      for (k = 0; k < 15; k++) { var pa = .12 + k * (Math.PI - .24) / 14, px = Math.cos(pa) * 17, py = 36 + Math.sin(pa) * 15; var pg = g.createRadialGradient(px - .6, py - .6, .1, px, py, 2.3); pg.addColorStop(0, '#fffffa'); pg.addColorStop(.7, '#eadfc8'); pg.addColorStop(1, '#a89a7e'); g.fillStyle = pg; g.beginPath(); g.arc(px, py, 2.1, 0, 7); g.fill(); }
      /* brass name pin */
      var pg2 = g.createLinearGradient(0, 80, 0, 88); pg2.addColorStop(0, '#f4d982'); pg2.addColorStop(1, '#a8801f'); g.fillStyle = pg2; g.fillRect(24, 84, 20, 6); g.strokeStyle = 'rgba(70,48,10,.6)'; g.lineWidth = .4; g.strokeRect(24, 84, 20, 6); g.fillStyle = 'rgba(60,38,6,.8)'; g.font = '700 3.6px sans-serif'; g.textAlign = 'center'; g.fillText('MARISOL', 34, 88.4);
      /* sleeves down to the counter */
      tube(g, R, [[-50, 62], [-56, 108]], 24, 1); tube(g, R, [[-56, 108], [-46, 160]], 20, 1);
      tube(g, R, [[50, 62], [56, 108]], 24, -1); tube(g, R, [[56, 108], [46, 160]], 20, -1);
    });
  }
  /* round tortoiseshell glasses, drawn live over the eyes so they follow the head */
  function glasses(c, gold) {
    c.save(); c.lineCap = 'round';
    [-1, 1].forEach(function (sd) {
      var cx = sd * 11.4, cy = -2.2, w = gold ? 10.2 : 11.6, h = gold ? 8.6 : 8.4;
      if (!gold) { var lg = c.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); lg.addColorStop(0, '#2a2e3a'); lg.addColorStop(.5, '#0a0a10'); lg.addColorStop(1, '#14141c'); c.fillStyle = lg; c.beginPath(); c.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(cx - w * .18, cy - h * .22, w * .2, h * .1, -.5, 0, 7); c.fill(); }
      c.fillStyle = gold ? 'rgba(190,215,235,.12)' : 'rgba(0,0,0,0)'; c.beginPath(); c.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); c.fill();
      var fg = c.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2); if (gold) { fg.addColorStop(0, '#fff0b0'); fg.addColorStop(.5, '#c99a38'); fg.addColorStop(1, '#8a6420'); } else { fg.addColorStop(0, '#2a2a30'); fg.addColorStop(.5, '#08080b'); fg.addColorStop(1, '#1c1c22'); }
      c.strokeStyle = fg; c.lineWidth = gold ? 1.5 : 1.9; c.beginPath(); c.ellipse(cx, cy, w / 2, h / 2, 0, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = .55; c.beginPath(); c.arc(cx, cy, w / 2 - 1.2, Math.PI * 1.1, Math.PI * 1.45); c.stroke();
      c.strokeStyle = '#2b1a10'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(sd * (cx * sd + w / 2), cy - 1); c.lineTo(sd * 23.8, cy - .4); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.14)'; c.beginPath(); c.ellipse(cx + sd * .6, cy + h / 2 + 1.2, w / 2 - 1, 1.2, 0, 0, 7); c.fill();
    });
    c.strokeStyle = '#2b1a10'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-6.2, -3.2); c.quadraticCurveTo(0, -5, 6.2, -3.2); c.stroke();
    c.restore();
  }
  function brows(c, sd, raise) { /* animated brow lift is drawn as a soft highlight under the arch */ }
  function mouth(c, open, talk, t) {
    c.save(); c.translate(0, 22.4);
    var o = open, W = 7.6;
    c.strokeStyle = 'rgba(70,24,20,.25)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-W - .6, .4); c.quadraticCurveTo(0, 1.4 + o * .4, W + .6, .4); c.stroke();
    var lowY = 1.1 + o * 1.05;
    if (o > .25) {
      c.fillStyle = '#1e0707'; c.beginPath(); c.moveTo(-W + .4, .3); c.quadraticCurveTo(0, -.6, W - .4, .3); c.quadraticCurveTo(W * .7, lowY + 1, 0, lowY + 1.6); c.quadraticCurveTo(-W * .7, lowY + 1, -W + .4, .3); c.fill();
      var tg = c.createLinearGradient(0, -.3, 0, 2); tg.addColorStop(0, '#fffdf6'); tg.addColorStop(1, '#d8d0bd'); c.fillStyle = tg; c.beginPath(); c.moveTo(-4.6, -.1); c.quadraticCurveTo(0, -.7, 4.6, -.1); c.lineTo(4.2, Math.min(1.8, .4 + o * .55)); c.quadraticCurveTo(0, Math.min(2.1, .7 + o * .6), -4.2, Math.min(1.8, .4 + o * .55)); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(80,60,50,.3)'; c.lineWidth = .2; for (var k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 1.2, -.1); c.lineTo(k * 1.2, Math.min(1.5, .4 + o * .5)); c.stroke(); }
      if (o > 1.4) { c.fillStyle = '#7c2a2c'; c.beginPath(); c.ellipse(0, lowY + .6, 3, .9, 0, 0, 7); c.fill(); }
    }
    var ug = c.createLinearGradient(0, -3.2, 0, .6); ug.addColorStop(0, '#c07468'); ug.addColorStop(1, '#8c453c'); c.fillStyle = ug;
    c.beginPath(); c.moveTo(-W, .3); c.bezierCurveTo(-5.4, -1.2, -4, -2.2, -3, -2.5); c.quadraticCurveTo(-1.5, -1.5, 0, -1.9); c.quadraticCurveTo(1.5, -1.5, 3, -2.5); c.bezierCurveTo(4, -2.2, 5.4, -1.2, W, .3); c.quadraticCurveTo(3.4, o > .25 ? -.3 : .4, 0, o > .25 ? -.5 : .5); c.quadraticCurveTo(-3.4, o > .25 ? -.3 : .4, -W, .3); c.fill();
    c.strokeStyle = 'rgba(90,30,28,.4)'; c.lineWidth = .3; c.beginPath(); c.moveTo(0, -1.8); c.lineTo(0, -.2); c.stroke();
    var lgd = c.createLinearGradient(0, lowY - .6, 0, lowY + 4.6); lgd.addColorStop(0, '#c97a6c'); lgd.addColorStop(.55, '#b4645a'); lgd.addColorStop(1, '#8a463f'); c.fillStyle = lgd;
    c.beginPath(); c.moveTo(-W + .1, .4); c.quadraticCurveTo(-W * .5, o > .25 ? lowY - .6 : .6, 0, o > .25 ? lowY - .4 : .6); c.quadraticCurveTo(W * .5, o > .25 ? lowY - .6 : .6, W - .1, .4); c.bezierCurveTo(W - 1, lowY + 3.6, 3, lowY + 4.8, 0, lowY + 4.8); c.bezierCurveTo(-3, lowY + 4.8, -W + 1, lowY + 3.6, -W + .1, .4); c.fill();
    blob(c, -1, lowY + 1.9, 3.4, 1, [255, 214, 200], .5); blob(c, 2.6, lowY + 3.4, 2.6, .8, [255, 200, 190], .18);
    c.strokeStyle = 'rgba(40,10,10,.55)'; c.lineWidth = .35; if (o <= .25) { c.beginPath(); c.moveTo(-W, .4); c.quadraticCurveTo(-3.4, .8, 0, .6); c.quadraticCurveTo(3.4, .8, W, .4); c.stroke(); }
    blob(c, -W - .2, .3, 1.4, 1.1, [60, 20, 16], .5); blob(c, W + .2, .3, 1.4, 1.1, [60, 20, 16], .5);
    blob(c, 0, lowY + 6.4, 4.6, 1.5, [60, 24, 20], .3); blob(c, 0, lowY + 6.9, 1.8, 1, [255, 220, 190], .15);
    c.restore();
  }

  function make(opts) {
    var F = opts && opts.female, head = headSprite(F), hat = F ? hairSprite() : hatSprite(), body = F ? femaleBodySprite() : bodySprite(), arm = F ? null : armSprite(), blinkT = 3, blinkN = 0, bl = 0, last = 0, gx = 0, gy = 0;
    return {
      draw: function (c, x, base, s, t, o) {
        o = o || {}; var dt = Math.min(.1, Math.max(0, t - last)); last = t;
        if (t > blinkT) { blinkN = 1; blinkT = t + 2.6 + Math.abs(Math.sin(t * 7.1)) * 3.6; bl = 0; } if (blinkN) { bl += dt * 9 * blinkN; if (bl >= 1) { bl = 1; blinkN = -1; } if (blinkN < 0 && bl > 0) { bl -= dt * 18; if (bl <= 0) { bl = 0; blinkN = 0; } } }
        var blink = blinkN === 1 ? bl : blinkN === -1 ? Math.max(0, bl) : 0;
        gx += ((o.gx || 0) - gx) * .2; gy += ((o.gy || 0) - gy) * .2;
        var br = Math.sin(t * 1.6) * .8, wipe = (o.wipe !== undefined ? o.wipe : Math.sin(t * 3)), open = o.talking ? (Math.abs(Math.sin(t * 13)) * .6 + Math.abs(Math.sin(t * 7.3)) * .5) * 2.4 : 0;
        c.save(); c.translate(x, base - 150 * s - (F ? 0 : 22 * s)); c.scale(s, s); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.save(); c.translate(0, br * .5); if (!F) { c.translate(0, 38); c.scale(.8, 1.17); c.translate(0, -38); } put(c, body); c.restore();
        /* the polishing arm swings from the elbow */
        if (arm) { c.save(); c.translate(0, 38); c.scale(1, 1.17); c.translate(0, -38); c.translate(80, 100 + br * .5); c.rotate(wipe * .028); put(c, arm); c.restore(); }
        /* head: turns a touch with the gaze */
        c.save(); c.translate(gx * 1.6, br * .4 + gy * .8); c.rotate(Math.max(-.07, Math.min(.07, gx * .06)));
        put(c, head);
        eye(c, -1, gx, gy, blink); eye(c, 1, gx, gy, blink);
        mouth(c, open, o.talking, t);
        if (F) { c.save(); blob(c, 0, 23.4, 6.4, 2.6, [176, 28, 52], .55); blob(c, 0, 24.6, 5, 1.6, [150, 20, 44], .35); blob(c, -14.5, 10, 5.5, 3.6, [226, 110, 110], .26); blob(c, 14.5, 10, 5.5, 3.6, [226, 110, 110], .26); c.strokeStyle = 'rgba(20,10,8,.85)'; c.lineWidth = .7; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(sd * 5.6, -3.6); c.quadraticCurveTo(sd * 11.4, -8.2, sd * 17, -3.4); c.stroke(); c.beginPath(); c.moveTo(sd * 16.4, -3.6); c.lineTo(sd * 19, -5.4); c.stroke(); }); var ea = c.createRadialGradient(-24.6, 8.6, .2, -24.6, 9.6, 2.2); ea.addColorStop(0, '#fff2b0'); ea.addColorStop(1, '#a8801f'); c.fillStyle = ea; c.beginPath(); c.arc(-24.6, 9.6, 1.7, 0, 7); c.fill(); c.beginPath(); c.arc(24.6, 9.6, 1.7, 0, 7); c.fill(); c.restore(); }
        glasses(c, F);
        put(c, hat);
        c.restore(); c.restore();
      }
    };
  }
  root.RealBartender = { make: make };
}(window));
