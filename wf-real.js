/* Realistic wonder renderer for Wonder Flight: each wonder is painted once into a 3x offscreen bitmap with lighting (sun from the right),
   stone grain, masonry courses, cast shadows and haze, then drawn from cache. window.WFReal.get(key) -> canvas (780x690, origin x=130,y=214 at 3x). */
(function (root) {
  'use strict';
  var C = {};
  function rng(seed) { var s = seed | 0; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function mk() { var cv = document.createElement('canvas'); cv.width = 780; cv.height = 690; var o = cv.getContext('2d'); o.scale(3, 3); o.translate(130, 214); return { cv: cv, o: o }; }
  function lg(o, x0, y0, x1, y1, st) { var g = o.createLinearGradient(x0, y0, x1, y1); st.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function poly(o, p) { o.beginPath(); p.forEach(function (q, i) { if (i) { o.lineTo(q[0], q[1]); } else { o.moveTo(q[0], q[1]); } }); o.closePath(); }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function grain(o, R, x, y, w, h, n, cols, sz) { for (var i = 0; i < n; i++) { o.fillStyle = cols[(R() * cols.length) | 0]; var s = sz * (.4 + R()); o.fillRect(x + R() * w, y + R() * h, s, s * (.4 + R())); } }
  function shadow(o, x, rx, a, y) { o.save(); o.translate(x, y == null ? 2 : y); o.scale(1, .14); var g = o.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(35,22,8,' + a + ')'); g.addColorStop(1, 'rgba(35,22,8,0)'); o.fillStyle = g; o.fillRect(-rx, -rx, rx * 2, rx * 2); o.restore(); }
  function haze(o, y0, y1, x0, x1, col) { o.fillStyle = lg(o, 0, y0, 0, y1, [[0, 'rgba(' + col + ',0)'], [1, 'rgba(' + col + ',.38)']]); o.fillRect(x0, y0, x1 - x0, y1 - y0); }
  function dune(o, y, amp, col1, col2, ph) { o.beginPath(); o.moveTo(-130, 8); for (var x = -130; x <= 130; x += 10) { o.lineTo(x, y - amp * Math.sin((x + ph) / 22) - amp * .5 * Math.sin((x + ph) / 9)); } o.lineTo(130, 8); o.closePath(); o.fillStyle = lg(o, 0, y - amp * 1.6, 0, 8, [[0, col1], [1, col2]]); o.fill(); }
  var STONE = ['#fff6dc', '#e8dcc0', '#c9bb99', '#b3a584', '#fffdf0'];
  var MARB = [['#a99d84', '#d9cfb6', '#f8f1dc', '#c2b79b'], ['#9a8f78', '#cfc4aa', '#efe6cd', '#b6ab90']];
  function col(o, R, x, y0, y1, w, ion) {
    var t = MARB[0]; poly(o, [[x - w / 2 + .8, y0], [x + w / 2 - .8, y0], [x + w / 2, y1], [x - w / 2, y1]]); o.fillStyle = lg(o, x - w / 2, 0, x + w / 2, 0, [[0, t[0]], [.3, t[1]], [.65, t[2]], [1, t[3]]]); o.fill();
    o.strokeStyle = 'rgba(70,55,30,.22)'; o.lineWidth = .35; for (var i = 1; i < 5; i++) { o.beginPath(); o.moveTo(x - w / 2 + i * w / 5, y0); o.lineTo(x - w / 2 + i * w / 5, y1); o.stroke(); }
    o.fillStyle = 'rgba(70,55,30,.18)'; for (var d = 0; d < 6; d++) { o.fillRect(x - w / 2 + R() * w, y0 + R() * (y1 - y0), .6, 2 + R() * 4); }
    // base and capital
    o.fillStyle = lg(o, x - w / 2, 0, x + w / 2, 0, [[0, '#a99d84'], [1, '#f1e8cf']]); o.fillRect(x - w / 2 - 1, y1 - 2.2, w + 2, 2.2);
    if (ion) { o.fillRect(x - w / 2 - 1.5, y0 - 2.2, w + 3, 2.2); o.fillStyle = '#efe6cd'; o.strokeStyle = 'rgba(70,55,30,.6)'; o.lineWidth = .5;[-1, 1].forEach(function (s) { o.beginPath(); o.arc(x + s * (w / 2 + .6), y0 - 1.4, 2, 0, 7); o.fill(); o.stroke(); o.beginPath(); o.arc(x + s * (w / 2 + .6), y0 - 1.4, .8, 0, 7); o.stroke(); }); }
    else { poly(o, [[x - w / 2 + .6, y0], [x + w / 2 - .6, y0], [x + w / 2 + 1.4, y0 - 2.4], [x - w / 2 - 1.4, y0 - 2.4]]); o.fillStyle = lg(o, x - w / 2, 0, x + w / 2, 0, [[0, '#b0a58b'], [1, '#f6eed8']]); o.fill(); o.fillRect(x - w / 2 - 2, y0 - 4.6, w + 4, 2.2); }
  }
  function temple(o, R, P) {
    var n = P.n, half = P.half, cw = P.cw, ch = P.ch, st = P.steps, base = -st * 3.4, top = base - ch, i, x;
    for (i = 0; i < st; i++) { var y0 = -(i + 1) * 3.4, hw = half + cw + 9 - i * 2.6; o.fillStyle = lg(o, 0, y0, 0, y0 + 3.4, [[0, '#f3ead2'], [1, '#bfb293']]); o.fillRect(-hw, y0, hw * 2, 3.4); o.fillStyle = 'rgba(255,255,255,.5)'; o.fillRect(-hw, y0, hw * 2, .5); grain(o, R, -hw, y0, hw * 2, 3.4, 40, STONE, .6); }
    // cella wall behind
    var wl = -half + 5, ww = 2 * half - 10;
    o.fillStyle = lg(o, wl, 0, wl + ww, 0, [[0, '#9a8a69'], [1, '#c9b98f']]); o.fillRect(wl, top, ww, ch); grain(o, R, wl, top, ww, ch, 260, ['#8b7a58', '#d1c39c', '#b6a77f'], .7);
    o.strokeStyle = 'rgba(60,45,20,.18)'; o.lineWidth = .3; for (var r = 1; r < ch / 6; r++) { o.beginPath(); o.moveTo(wl, top + r * 6); o.lineTo(wl + ww, top + r * 6); o.stroke(); }
    // doorway
    var dw = P.door || 22; o.fillStyle = lg(o, 0, top, 0, base, [[0, '#1d1710'], [1, '#43372a']]); o.fillRect(-dw / 2, top + 7, dw, ch - 7);
    if (P.statue) { statueZeus(o, R, base, ch); }
    if (P.deep) { for (i = 0; i < n - 1; i++) { x = -half + (i + .5) * 2 * half / (n - 1); col(o, R, x, top + 2, base - 1, cw * .7, P.ion); } o.fillStyle = 'rgba(30,20,8,.22)'; o.fillRect(wl, top, ww, ch); }
    // shadows of columns on wall
    for (i = 0; i < n; i++) { x = -half + i * 2 * half / (n - 1); o.fillStyle = 'rgba(25,15,5,.28)'; o.fillRect(x - cw / 2 - 4.5, top, 4.5, ch); }
    for (i = 0; i < n; i++) { x = -half + i * 2 * half / (n - 1); col(o, R, x, top, base, cw, P.ion); }
    // entablature
    var ew = half + cw / 2 + 4, ey = top - (P.ion ? 4.6 : 4.6);
    o.fillStyle = lg(o, 0, ey - 6, 0, ey, [[0, '#d8cdb2'], [1, '#a99c80']]); o.fillRect(-ew, ey - 6, ew * 2, 6);
    o.fillStyle = lg(o, -ew, 0, ew, 0, [[0, '#cfc3a5'], [1, '#f4ecd6']]); o.fillRect(-ew, ey - 15, ew * 2, 9);
    if (!P.ion) { for (i = 0; i <= n * 2; i++) { var tx = -ew + 3 + i * (ew * 2 - 6) / (n * 2); o.fillStyle = '#8f8467'; o.fillRect(tx - 1.6, ey - 15, 3.2, 9); o.fillStyle = 'rgba(40,30,15,.55)'; o.fillRect(tx - .9, ey - 15, .35, 9); o.fillRect(tx + .1, ey - 15, .35, 9); if (i < n * 2) { o.fillStyle = 'rgba(150,95,60,.55)'; o.fillRect(tx + 2.8, ey - 14, (ew * 2 - 6) / (n * 2) - 4, 7); } } }
    else { o.fillStyle = 'rgba(120,90,50,.55)'; for (i = 0; i < 60; i++) { var fx = -ew + 3 + i * (ew * 2 - 6) / 60; o.fillRect(fx, ey - 13 + (i % 3) * 2, 1.4, 4 - (i % 2)); } o.fillStyle = 'rgba(190,150,60,.8)'; o.fillRect(-ew, ey - 16, ew * 2, .9); }
    o.fillStyle = lg(o, 0, ey - 19, 0, ey - 15, [[0, '#f6efdb'], [1, '#bdb092']]); o.fillRect(-ew - 3, ey - 19, ew * 2 + 6, 4); var py = ey - 19;
    // pediment
    var ph = P.ped; poly(o, [[-ew - 3, py], [0, py - ph], [ew + 3, py]]); o.fillStyle = lg(o, -ew, 0, ew, 0, [[0, '#d5c9ab'], [1, '#f8f1dc']]); o.fill();
    poly(o, [[-ew + 5, py - 1], [0, py - ph + 7], [ew - 5, py - 1]]); o.fillStyle = lg(o, 0, py - ph, 0, py, [[0, '#7d8aa3'], [1, '#5e6a82']]); o.fill();
    o.fillStyle = 'rgba(244,236,214,.9)'; for (i = 0; i < 9; i++) { var fx2 = -ew * .6 + i * ew * 1.2 / 8, fh = ph * (.3 - Math.abs(i - 4) * .05); o.beginPath(); o.ellipse(fx2, py - 3 - fh * .3, 1.5, fh * .5 + 2, 0, 0, 7); o.fill(); o.fillRect(fx2 - 1, py - 3, 2, 3); }
    o.strokeStyle = 'rgba(255,255,255,.7)'; o.lineWidth = .8; o.beginPath(); o.moveTo(0, py - ph); o.lineTo(ew + 3, py); o.stroke();
    o.strokeStyle = 'rgba(80,60,30,.45)'; o.beginPath(); o.moveTo(-ew - 3, py); o.lineTo(0, py - ph); o.stroke();
    o.fillStyle = P.acro; o.beginPath(); o.arc(0, py - ph - 2, 2.6, 0, 7); o.fill(); o.fillRect(-1, py - ph, 2, 3);
    o.fillStyle = P.acro; [-1, 1].forEach(function (s) { o.beginPath(); o.arc(s * (ew + 1), py - 2, 2, 0, 7); o.fill(); });
    shadow(o, -20, half + 40, .35);
  }
  function statueZeus(o, R, base, ch) {
    var y = base; o.fillStyle = lg(o, -9, 0, 9, 0, [[0, '#7a5a1c'], [.5, '#f5cf5a'], [1, '#a47a22']]); o.fillRect(-9, y - 22, 18, 22); o.fillRect(-10, y - 44, 3, 22); o.fillRect(7, y - 44, 3, 22);
    o.fillStyle = lg(o, -6, 0, 6, 0, [[0, '#c9b891'], [.5, '#fff8e1'], [1, '#d9c7a0']]); o.beginPath(); o.ellipse(0, y - 34, 6, 10, 0, 0, 7); o.fill();
    o.fillStyle = lg(o, -7, 0, 7, 0, [[0, '#b8871f'], [.5, '#ffe08a'], [1, '#c5922a']]); poly(o, [[-7, y - 28], [7, y - 28], [9, y - 8], [-9, y - 8]]); o.fill();
    o.fillStyle = '#fff4d8'; o.beginPath(); o.arc(0, y - 47, 4.3, 0, 7); o.fill(); o.fillStyle = '#f2d36b'; o.fillRect(-4.6, y - 52, 9.2, 2.6); o.fillStyle = '#6d5a3c'; o.fillRect(-2.8, y - 45, 5.6, 4);
    o.strokeStyle = '#e8c04a'; o.lineWidth = 1; o.beginPath(); o.moveTo(8, y - 30); o.lineTo(8, y - 56); o.stroke();
  }
  function paintPyr(o, R) {
    haze(o, -90, 0, -130, 130, '255,230,180');
    var A2 = [-64, -52], l2 = [-110, 0], r2 = [-24, 0]; poly(o, [l2, A2, [-64, 0]]); o.fillStyle = '#a68a5e'; o.fill(); poly(o, [[-64, 0], A2, r2]); o.fillStyle = '#d2b784'; o.fill(); o.fillStyle = 'rgba(240,215,170,.3)'; o.fillRect(-130, -30, 130, 30);
    var L = [-86, 1], F = [4, 9], Rr = [94, -2], A = [10, -116];
    o.save(); poly(o, [L, A, F]); o.clip(); o.fillStyle = lg(o, L[0], 0, F[0], 0, [[0, '#6e4f2c'], [1, '#98723f']]); o.fillRect(-130, -130, 260, 140); grain(o, R, -90, -120, 110, 130, 900, ['#5e4224', '#a98450', '#7d5c32', '#43301b'], .9);
    for (var i = 1; i < 28; i++) { var t = i / 28, a = lerp(L, A, t), b = lerp(F, A, t); o.strokeStyle = 'rgba(30,18,6,.35)'; o.lineWidth = .35; o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke(); }
    o.fillStyle = 'rgba(0,0,0,.18)'; o.fillRect(-100, -20, 130, 22); o.restore();
    o.save(); poly(o, [F, A, Rr]); o.clip(); o.fillStyle = lg(o, 0, -116, 30, 8, [[0, '#ffe9b0'], [.55, '#efc578'], [1, '#c99447']]); o.fillRect(-10, -130, 120, 140); grain(o, R, 0, -120, 100, 130, 1100, ['#fff3cf', '#e2b565', '#c38f43', '#f8dc98', '#a77830'], .9);
    for (var j = 1; j < 28; j++) { var u = j / 28, c1 = lerp(F, A, u), c2 = lerp(Rr, A, u); o.strokeStyle = 'rgba(110,70,20,.34)'; o.lineWidth = .35; o.beginPath(); o.moveTo(c1[0], c1[1]); o.lineTo(c2[0], c2[1]); o.stroke(); o.strokeStyle = 'rgba(255,240,200,.3)'; o.beginPath(); o.moveTo(c1[0], c1[1] + .5); o.lineTo(c2[0], c2[1] + .5); o.stroke(); }
    for (var k = 0; k < 90; k++) { var ty = -R() * 110, tt = (ty + 116) / 116, xa = 10 + (4 - 10) * tt, xb = 10 + (94 - 10) * tt; var vx = xa + R() * (xb - xa); o.strokeStyle = 'rgba(110,70,20,.22)'; o.lineWidth = .3; o.beginPath(); o.moveTo(vx, ty); o.lineTo(vx, ty + 3.8); o.stroke(); }
    o.restore();
    o.strokeStyle = 'rgba(255,244,210,.8)'; o.lineWidth = .9; o.beginPath(); o.moveTo(F[0], F[1]); o.lineTo(A[0], A[1]); o.stroke(); o.fillStyle = '#fff3c6'; poly(o, [[7, -108], [10, -116], [13, -108]]); o.fill();
    shadow(o, -60, 90, .4, 3); dune(o, 4, 3, '#e8c887', '#c9a15d', 0); dune(o, 7, 2, '#dcb877', '#bf9650', 40);
    // caravan
    o.fillStyle = '#3b2a18';[[62, 1], [78, 0], [94, 1]].forEach(function (c) { var x = c[0], y = c[1]; o.beginPath(); o.ellipse(x, y - 8, 6, 3.2, 0, 0, 7); o.fill(); o.beginPath(); o.arc(x - 1, y - 12, 2.4, 0, 7); o.fill(); o.beginPath(); o.moveTo(x + 5, y - 9); o.lineTo(x + 9, y - 15); o.lineTo(x + 10.5, y - 14.5); o.lineTo(x + 6.5, y - 7.5); o.fill(); o.fillRect(x + 8.6, y - 16, 3.6, 1.6); o.fillRect(x - 4, y - 6, 1, 7); o.fillRect(x - 1.4, y - 6, 1, 7); o.fillRect(x + 2, y - 6, 1, 7); o.fillRect(x + 4.2, y - 6, 1, 7); });
  }
  function water(o, R, x0, x1, y0) { o.fillStyle = lg(o, 0, y0, 0, y0 + 14, [[0, '#4d9fbf'], [1, '#17587a']]); o.fillRect(x0, y0, x1 - x0, 14); o.strokeStyle = 'rgba(255,255,255,.55)'; o.lineWidth = .5; for (var i = 0; i < 30; i++) { var x = x0 + R() * (x1 - x0), y = y0 + 1 + R() * 11; o.beginPath(); o.moveTo(x, y); o.lineTo(x + 3 + R() * 6, y); o.stroke(); } o.fillStyle = 'rgba(255,255,255,.25)'; o.fillRect(x0, y0, x1 - x0, .8); }
  function paintLight(o, R) {
    haze(o, -170, 0, -130, 130, '210,225,240'); water(o, R, -125, 125, -2);
    o.beginPath(); o.moveTo(-60, 2); o.lineTo(-52, -6); o.lineTo(-36, -9); o.lineTo(36, -9); o.lineTo(52, -5); o.lineTo(62, 2); o.closePath(); o.fillStyle = lg(o, -60, 0, 62, 0, [[0, '#4d4333'], [.6, '#8a7a5e'], [1, '#b7a57f']]); o.fill(); grain(o, R, -58, -9, 118, 11, 260, ['#2e271c', '#a89873', '#6b5d45'], .9);
    var Y0 = -9, Y1 = -66, Y2 = -122, Y3 = -152;
    o.fillStyle = lg(o, -32, 0, 12, 0, [[0, '#b8ad92'], [1, '#d7ccb0']]); o.fillRect(-32, Y1, 44, Y0 - Y1); o.fillStyle = lg(o, 12, 0, 30, 0, [[0, '#efe5c9'], [1, '#fff8e2']]); o.fillRect(12, Y1, 20, Y0 - Y1); grain(o, R, -32, Y1, 64, Y0 - Y1, 500, STONE, .7);
    o.strokeStyle = 'rgba(70,55,30,.25)'; o.lineWidth = .3; for (var r = 0; r < 12; r++) { var yy = Y0 - r * 4.8; o.beginPath(); o.moveTo(-32, yy); o.lineTo(32, yy); o.stroke(); }
    o.fillStyle = 'rgba(0,0,0,.14)'; o.fillRect(-32, Y1, 3, Y0 - Y1); o.fillStyle = '#2a2117'; poly(o, [[-6, Y0], [-6, -18], [0, -23], [6, -18], [6, Y0]]); o.fill(); [[-24, -36], [-24, -50], [20, -36], [20, -50]].forEach(function (w) { o.fillStyle = '#2a2117'; o.fillRect(w[0], w[1], 4, 7); });
    o.fillStyle = lg(o, 0, Y1 - 3, 0, Y1, [[0, '#f0e7cb'], [1, '#a89c80']]); o.fillRect(-35, Y1 - 3, 70, 3);
    var g2 = lg(o, -21, 0, 21, 0, [[0, '#a99e84'], [.35, '#d3c9ac'], [.7, '#efe6cb'], [1, '#fff6dd']]); o.fillStyle = g2; o.fillRect(-21, Y2, 42, Y1 - 3 - Y2); grain(o, R, -21, Y2, 42, Y1 - Y2, 350, STONE, .7);
    o.strokeStyle = 'rgba(60,45,20,.28)'; o.lineWidth = .4;[-8, 7].forEach(function (x) { o.beginPath(); o.moveTo(x, Y2); o.lineTo(x, Y1 - 3); o.stroke(); }); for (r = 1; r < 11; r++) { o.beginPath(); o.moveTo(-21, Y1 - 3 - r * 5); o.lineTo(21, Y1 - 3 - r * 5); o.stroke(); }
    [[-14, -85], [0, -85], [12, -85], [-6, -105], [8, -105]].forEach(function (w) { o.fillStyle = '#2a2117'; poly(o, [[w[0] - 2, w[1] + 8], [w[0] - 2, w[1] + 2], [w[0], w[1]], [w[0] + 2, w[1] + 2], [w[0] + 2, w[1] + 8]]); o.fill(); });
    o.fillStyle = lg(o, 0, Y2 - 3, 0, Y2, [[0, '#f0e7cb'], [1, '#a89c80']]); o.fillRect(-24, Y2 - 3, 48, 3);
    o.fillStyle = lg(o, -12, 0, 12, 0, [[0, '#a89d83'], [.5, '#e6dcc1'], [1, '#fff6dd']]); o.fillRect(-12, Y3, 24, Y2 - 3 - Y3); grain(o, R, -12, Y3, 24, 28, 90, STONE, .6); o.fillStyle = '#2a2117'; o.fillRect(-1.5, -140, 3, 7);
    o.fillStyle = '#c2b79b'; o.fillRect(-15, Y3 - 3, 30, 3);
    var gl = o.createRadialGradient(0, -166, 2, 0, -166, 48); gl.addColorStop(0, 'rgba(255,220,120,.85)'); gl.addColorStop(.4, 'rgba(255,170,60,.3)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); o.fillStyle = gl; o.fillRect(-60, -215, 120, 100);
    for (var i = 0; i < 5; i++) { var cx = -10 + i * 5; o.fillStyle = lg(o, cx - 1.2, 0, cx + 1.2, 0, [[0, '#a89d83'], [1, '#f4ecd2']]); o.fillRect(cx - 1.2, -168, 2.4, 14); }
    o.fillStyle = '#6f6552'; o.fillRect(-13, -170, 26, 2.6); poly(o, [[-12, -170], [0, -182], [12, -170]]); o.fillStyle = lg(o, -12, 0, 12, 0, [[0, '#7a5a2a'], [1, '#d9a24a']]); o.fill();
    var fl = lg(o, 0, -168, 0, -155, [[0, '#fff3b0'], [.5, '#ffb02e'], [1, '#e5481d']]); o.fillStyle = fl; o.beginPath(); o.moveTo(-5, -154); o.quadraticCurveTo(-7, -164, -1, -168); o.quadraticCurveTo(0, -162, 3, -166); o.quadraticCurveTo(8, -160, 5, -154); o.closePath(); o.fill();
    o.strokeStyle = '#8a6a2a'; o.lineWidth = 1.2; o.beginPath(); o.moveTo(0, -182); o.lineTo(0, -192); o.stroke(); o.fillStyle = '#c99a3a'; o.beginPath(); o.arc(0, -196, 2.3, 0, 7); o.fill(); o.fillRect(-1.4, -194, 2.8, 5); o.strokeStyle = '#c99a3a'; o.lineWidth = .8; o.beginPath(); o.moveTo(3, -190); o.lineTo(7, -200); o.stroke();
    o.fillStyle = 'rgba(255,255,255,.4)'; o.fillRect(-30, -9, 62, .8); shadow(o, -30, 60, .25, -2);
  }
  function paintColossus(o, R) {
    haze(o, -190, 0, -130, 130, '200,220,235'); water(o, R, -125, 125, -2);
    o.fillStyle = lg(o, -50, 0, 50, 0, [[0, '#4d4333'], [1, '#a89673']]); poly(o, [[-70, 3], [-52, -8], [52, -8], [72, 3]]); o.fill(); grain(o, R, -60, -8, 120, 10, 200, ['#2e271c', '#b8a782', '#6b5d45'], .9);
    var bz = [[0, '#4f3716'], [.28, '#9a6a26'], [.62, '#e2ad4f'], [1, '#f9d98a']];
    function fill(p, x0, x1) { o.fillStyle = lg(o, x0, 0, x1, 0, bz); p(); o.fill(); }
    o.fillStyle = lg(o, -26, 0, 26, 0, [[0, '#b9ad92'], [.6, '#efe6cb'], [1, '#fff8e2']]); o.fillRect(-26, -34, 52, 26); grain(o, R, -26, -34, 52, 26, 160, STONE, .7); o.strokeStyle = 'rgba(70,55,30,.3)'; o.lineWidth = .3; for (var r = 1; r < 5; r++) { o.beginPath(); o.moveTo(-26, -8 - r * 5.2); o.lineTo(26, -8 - r * 5.2); o.stroke(); } o.fillStyle = '#d6cbb0'; o.fillRect(-29, -36, 58, 3);
    fill(function () { poly(o, [[-17, -36], [-3.5, -36], [-4, -66], [-6, -92], [-18, -92], [-17, -66]]); }, -18, -3);
    fill(function () { poly(o, [[3.5, -36], [17, -36], [17.5, -66], [18, -92], [6, -92], [4, -66]]); }, 3, 18);
    fill(function () { poly(o, [[-14, -88], [14, -88], [19, -104], [23, -122], [12, -128], [-12, -128], [-23, -122], [-19, -104]]); }, -23, 23);
    fill(function () { o.beginPath(); o.moveTo(-20, -90); o.quadraticCurveTo(-34, -60, -30, -34); o.lineTo(-18, -34); o.quadraticCurveTo(-20, -60, -8, -90); o.closePath(); }, -34, -8);
    o.fillStyle = lg(o, -30, 0, -8, 0, [[0, '#2f200c'], [1, '#7a5420']]); o.beginPath(); o.moveTo(-20, -90); o.quadraticCurveTo(-34, -60, -30, -34); o.lineTo(-24, -34); o.quadraticCurveTo(-26, -60, -14, -90); o.fill();
    for (var f = 0; f < 6; f++) { o.strokeStyle = 'rgba(40,25,5,.4)'; o.lineWidth = .5; o.beginPath(); o.moveTo(-24 + f * 2.5, -88); o.quadraticCurveTo(-28 + f * 3, -62, -26 + f * 1.6, -36); o.stroke(); }
    fill(function () { poly(o, [[-9, -126], [9, -126], [9, -134], [-9, -134]]); }, -9, 9);
    fill(function () { o.beginPath(); o.arc(0, -142, 9, 0, 7); }, -9, 9);
    fill(function () { o.beginPath(); o.moveTo(16, -122); o.lineTo(34, -156); o.lineTo(39, -153); o.lineTo(22, -116); o.closePath(); }, 16, 39);
    fill(function () { o.beginPath(); o.moveTo(36, -154); o.quadraticCurveTo(46, -164, 40, -178); o.lineTo(33, -178); o.quadraticCurveTo(30, -164, 36, -154); o.closePath(); }, 32, 44);
    var gl = o.createRadialGradient(36, -184, 1, 36, -184, 26); gl.addColorStop(0, 'rgba(255,230,140,.95)'); gl.addColorStop(.5, 'rgba(255,150,40,.35)'); gl.addColorStop(1, 'rgba(255,150,40,0)'); o.fillStyle = gl; o.fillRect(0, -215, 80, 60);
    o.fillStyle = lg(o, 0, -192, 0, -176, [[0, '#fff3b0'], [.5, '#ffb02e'], [1, '#e5481d']]); o.beginPath(); o.moveTo(31, -177); o.quadraticCurveTo(28, -186, 36, -196); o.quadraticCurveTo(38, -188, 42, -184); o.quadraticCurveTo(46, -180, 41, -177); o.closePath(); o.fill();
    o.fillStyle = '#ffd34a'; for (var s = 0; s < 9; s++) { var a = -Math.PI + (s / 8) * Math.PI, ra = 9; o.save(); o.translate(Math.cos(a) * ra, -142 + Math.sin(a) * ra * 1.0); o.rotate(a + Math.PI / 2); o.fillRect(-.9, -9, 1.8, 9); o.restore(); }
    o.fillStyle = '#3a280d'; o.fillRect(-4, -143, 2.2, 1.2); o.fillRect(2, -143, 2.2, 1.2); o.fillRect(-.6, -141, 1.2, 3);
    o.strokeStyle = 'rgba(255,240,190,.75)'; o.lineWidth = .8; o.beginPath(); o.moveTo(10, -124); o.lineTo(14, -92); o.lineTo(11, -38); o.stroke(); o.beginPath(); o.moveTo(8, -149); o.lineTo(8, -138); o.stroke();
    shadow(o, -25, 60, .3, -2);
  }
  function paintMaus(o, R) {
    haze(o, -130, 0, -130, 130, '240,225,200'); dune(o, 4, 3, '#d9c28f', '#b69a63', 20);
    var i, y;
    o.fillStyle = lg(o, -62, 0, 62, 0, [[0, '#968a74'], [1, '#d3c7ab']]); o.fillRect(-62, -12, 124, 12); o.fillStyle = lg(o, -56, 0, 56, 0, [[0, '#a69a82'], [1, '#e2d7bc']]); o.fillRect(-56, -34, 112, 22); grain(o, R, -62, -34, 124, 34, 500, STONE, .8);
    o.strokeStyle = 'rgba(70,55,30,.3)'; o.lineWidth = .3; for (i = 1; i < 7; i++) { o.beginPath(); o.moveTo(-62, -i * 5); o.lineTo(62, -i * 5); o.stroke(); } o.fillStyle = 'rgba(30,20,8,.25)'; o.fillRect(-56, -34, 112, 2);
    o.fillStyle = lg(o, -50, 0, 50, 0, [[0, '#7d705b'], [1, '#a99d83']]); o.fillRect(-50, -74, 100, 40);
    for (i = 0; i < 11; i++) { var x = -46 + i * 9.2; o.fillStyle = 'rgba(20,12,4,.4)'; o.fillRect(x + 1.5, -72, 3, 36); }
    for (i = 0; i < 11; i++) { var cx = -46 + i * 9.2; col(o, R, cx, -72, -34, 3.4, true); }
    for (i = 0; i < 10; i++) { o.fillStyle = 'rgba(235,225,200,.9)'; o.fillRect(-41.4 + i * 9.2 - 1, -63, 2, 20); o.beginPath(); o.arc(-41.4 + i * 9.2, -65, 1.3, 0, 7); o.fill(); }
    o.fillStyle = lg(o, 0, -82, 0, -74, [[0, '#eee3c6'], [1, '#a99d83']]); o.fillRect(-54, -82, 108, 8); o.fillStyle = '#4c78a8'; for (i = 0; i < 40; i++) { o.fillRect(-52 + i * 2.6, -80, 1.4, 4); } o.fillStyle = '#c4892f'; o.fillRect(-54, -83, 108, 1.2);
    for (i = 0; i < 12; i++) { var w = 92 - i * 6.2, yy = -83 - i * 3.4; o.fillStyle = lg(o, -w / 2, 0, w / 2, 0, [[0, '#a89c82'], [.5, '#d9cfb4'], [1, '#f7f0dc']]); o.fillRect(-w / 2, yy - 3.4, w, 3.4); o.fillStyle = 'rgba(0,0,0,.18)'; o.fillRect(-w / 2, yy - .6, w, .6); o.fillStyle = 'rgba(255,255,255,.35)'; o.fillRect(-w / 2, yy - 3.4, w, .5); }
    o.fillStyle = lg(o, -9, 0, 9, 0, [[0, '#cbbd9a'], [1, '#f2ead2']]); o.fillRect(-9, -126, 18, 4); var gd = lg(o, -9, -134, 9, -126, [[0, '#8f6420'], [.5, '#ffe08a'], [1, '#b8862b']]); o.fillStyle = gd; o.fillRect(-8, -131, 16, 5);
    [-5.5, -1.8, 1.8, 5.5].forEach(function (hx) { o.beginPath(); o.ellipse(hx, -134.5, 1.5, 3, .25, 0, 7); o.fill(); o.fillRect(hx - 1, -132, 2, 4); o.beginPath(); o.arc(hx + 1.2, -138, 1, 0, 7); o.fill(); });
    o.beginPath(); o.arc(7, -139, 1.7, 0, 7); o.fill(); o.fillRect(5.5, -139, 3, 5); o.strokeStyle = '#d9b04a'; o.lineWidth = .6; o.beginPath(); o.moveTo(-8, -130); o.lineTo(-9, -122); o.stroke();
    shadow(o, -30, 70, .3);
  }
  function paintGarden(o, R) {
    haze(o, -110, 0, -130, 130, '220,235,210'); var i, t, g;
    function palm(x, h, lean) { o.strokeStyle = '#5b3f22'; o.lineWidth = 2.2; o.beginPath(); o.moveTo(x, 0); o.quadraticCurveTo(x + lean * .3, -h * .5, x + lean, -h); o.stroke(); o.strokeStyle = 'rgba(255,230,170,.35)'; o.lineWidth = .6; o.beginPath(); o.moveTo(x + .6, 0); o.quadraticCurveTo(x + lean * .3 + .6, -h * .5, x + lean + .6, -h); o.stroke(); for (var f = 0; f < 9; f++) { var a = -Math.PI + (f / 8) * Math.PI; var ex = x + lean + Math.cos(a) * 19, ey = -h + Math.sin(a) * 9 + 6; o.strokeStyle = f % 2 ? '#2f7d3f' : '#4fa75a'; o.lineWidth = 1.6; o.beginPath(); o.moveTo(x + lean, -h); o.quadraticCurveTo(x + lean + Math.cos(a) * 10, -h + Math.sin(a) * 12 - 3, ex, ey); o.stroke(); } }
    var tiers = [[-60, 60, 0, -30], [-50, 50, -30, -58], [-40, 40, -58, -84], [-29, 29, -84, -108]];
    tiers.forEach(function (T, k) {
      var x0 = T[0], x1 = T[1], yb = T[2], yt = T[3];
      o.fillStyle = lg(o, x0, 0, x1, 0, [[0, '#8f5f3a'], [.55, '#c58f5a'], [1, '#e9b97d']]); o.fillRect(x0, yt, x1 - x0, yb - yt); grain(o, R, x0, yt, x1 - x0, yb - yt, 420, ['#7a4c2a', '#d9a56c', '#a8703f', '#f0c690'], .8);
      o.strokeStyle = 'rgba(60,30,10,.3)'; o.lineWidth = .3; for (var r = 1; r < 6; r++) { o.beginPath(); o.moveTo(x0, yb - r * 4.4); o.lineTo(x1, yb - r * 4.4); o.stroke(); }
      o.fillStyle = '#2b66a8'; o.fillRect(x0, yt + 3, x1 - x0, 2); o.fillStyle = '#e8c04a'; o.fillRect(x0, yt + 5, x1 - x0, .9); o.fillStyle = '#2b66a8'; for (i = 0; i < (x1 - x0) / 6; i++) { o.fillRect(x0 + 1 + i * 6, yt + 6.5, 3, 1.6); }
      var n = 6 - k; for (i = 0; i < n; i++) { var ax = x0 + (i + .5) * (x1 - x0) / n, aw = (x1 - x0) / n * .6; o.fillStyle = lg(o, 0, yt + 9, 0, yb, [[0, '#1d130a'], [1, '#4d3520']]); o.beginPath(); o.moveTo(ax - aw / 2, yb); o.lineTo(ax - aw / 2, yt + 15); o.quadraticCurveTo(ax, yt + 7, ax + aw / 2, yt + 15); o.lineTo(ax + aw / 2, yb); o.closePath(); o.fill(); o.strokeStyle = 'rgba(240,200,140,.6)'; o.lineWidth = .5; o.beginPath(); o.moveTo(ax - aw / 2, yt + 15); o.quadraticCurveTo(ax, yt + 7, ax + aw / 2, yt + 15); o.stroke(); }
      var gx = x0 - 6, gw = x1 - x0 + 12; for (i = 0; i < 110; i++) { var px = gx + R() * gw, py = yt - 2 + R() * 7; o.fillStyle = ['#2f7d3f', '#4fa75a', '#73bd5e', '#1f5a2a', '#95cf6b'][(R() * 5) | 0]; o.beginPath(); o.arc(px, py, 2 + R() * 2.4, 0, 7); o.fill(); }
      for (i = 0; i < 10; i++) { o.fillStyle = ['#e8567a', '#f6c445', '#ffffff', '#c05bd9'][i % 4]; o.beginPath(); o.arc(gx + R() * gw, yt - 3 + R() * 6, 1, 0, 7); o.fill(); }
      for (i = 0; i < 22; i++) { var vx = x0 - 3 + R() * (x1 - x0 + 6), vl = 6 + R() * 16; o.strokeStyle = R() > .5 ? '#2f7d3f' : '#4a9b4f'; o.lineWidth = .9; o.beginPath(); o.moveTo(vx, yt + 1); o.quadraticCurveTo(vx + (R() - .5) * 4, yt + vl / 2, vx + (R() - .5) * 3, yt + vl); o.stroke(); o.fillStyle = '#73bd5e'; for (var lf = 1; lf < 4; lf++) { o.beginPath(); o.arc(vx + (R() - .5) * 2, yt + vl * lf / 4, 1.2, 0, 7); o.fill(); } }
      o.fillStyle = 'rgba(0,0,0,.18)'; o.fillRect(x0, yt + 7, 5, yb - yt - 7);
    });
    palm(-68, 78, -4); palm(-76, 54, 5); palm(70, 70, 5); palm(78, 50, -4);
    for (i = 0; i < 6; i++) { var tx = -22 + i * 9, tl = 24 + R() * 20; o.fillStyle = '#2f7d3f'; o.beginPath(); o.arc(tx, -115 - R() * 6, 6 + R() * 3, 0, 7); o.fill(); o.fillStyle = '#5fb257'; o.beginPath(); o.arc(tx + 2, -117, 3.6, 0, 7); o.fill(); }
    o.strokeStyle = 'rgba(210,240,255,.85)'; o.lineWidth = 1.4; o.beginPath(); o.moveTo(0, -104); o.lineTo(0, -10); o.stroke(); o.strokeStyle = 'rgba(255,255,255,.7)'; o.lineWidth = .6; for (i = 0; i < 6; i++) { o.beginPath(); o.moveTo(-1 + i * .4, -100 + i * 5); o.lineTo(-1.6 + i * .4, -12); o.stroke(); }
    o.fillStyle = lg(o, 0, -8, 0, 6, [[0, '#6bb5da'], [1, '#21648a']]); o.beginPath(); o.ellipse(0, -2, 34, 6, 0, 0, 7); o.fill(); o.fillStyle = 'rgba(255,255,255,.5)'; o.beginPath(); o.ellipse(-8, -3, 9, 1.2, 0, 0, 7); o.fill(); shadow(o, -35, 80, .28);
  }
  function build(k) {
    var m = mk(), o = m.o, R = rng(k.length * 977 + k.charCodeAt(0) * 31);
    if (k === 'pyr') { paintPyr(o, R); }
    else if (k === 'light') { paintLight(o, R); }
    else if (k === 'colossus') { paintColossus(o, R); }
    else if (k === 'maus') { paintMaus(o, R); }
    else if (k === 'garden') { paintGarden(o, R); }
    else if (k === 'zeus') { dune(o, 3, 2, '#c9b78a', '#a99468', 10); temple(o, R, { n: 6, half: 44, cw: 9, ch: 64, steps: 3, ped: 22, ion: false, door: 24, statue: true, acro: '#c98b3a' }); }
    else if (k === 'artemis') { dune(o, 3, 2, '#c9b78a', '#a99468', 70); temple(o, R, { n: 8, half: 62, cw: 8, ch: 76, steps: 4, ped: 20, ion: true, deep: true, door: 20, acro: '#e0b04a' }); }
    return m.cv;
  }
  root.WFReal = { get: function (k) { if (!C[k]) { C[k] = build(k); } return C[k]; } };
})(window);
