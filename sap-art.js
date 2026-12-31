/* Special Access Programs art: animated 32-bit scenes (registered into StoryArt). */
(function (root) {
  'use strict';
  var X = root.StoryArt && root.StoryArt._; if (!X) { return; }
  var mix = X.mix, rng = X.rng, sin = Math.sin;
  function add(key, bgFn, animFn) { root.StoryArt.add(key, function (c) { bgFn(X.Ctx(c)); }, animFn); }
  function rot(q, px, py, a, fn) { var g = q.g; g.save(); g.translate(px * 2, py * 2); g.rotate(a); g.translate(-px * 2, -py * 2); fn(); g.restore(); }
  add('sap_boat', function (q) {
    var r = q.r; q.sky(0, 56, '#7fd0f0', '#e8f8ff'); q.glow(130, 14, 30, '#fff3b0', 0.6);
    for (var i = 0; i < 24; i++) { var h = 6 + Math.round(Math.sin(i / 3.5) * 5 + 5); r(i * 7, 56 - h, 8, h, '#2f7d5a'); }
    q.sky(56, 100, '#1d9fc8', '#0b4f7a');
  }, function (q, t) {
    var r = q.r, bob = Math.round(sin(t * 4) * 1.5);
    for (var y = 60; y < 100; y += 5) { for (var x = ((y * 3) - t * 30) % 14; x < 160; x += 14) { r(x < 0 ? x + 14 : x, y, 6, 1, '#7fd8f0'); } }
    rot(q, 80, 54 + bob, -0.05 + sin(t * 3) * 0.02, function () {
      r(58, 48 + bob, 44, 10, '#e5322d'); r(54, 52 + bob, 8, 6, '#e5322d'); r(60, 52 + bob, 40, 2, '#ffffff'); r(72, 40 + bob, 18, 8, '#f4f4f4'); r(75, 42 + bob, 12, 4, '#9ee7ff');
      r(100, 50 + bob, 5, 10, '#333'); r(74, 35 + bob, 4, 5, '#d9a47a'); r(82, 35 + bob, 4, 5, '#e6b48a'); r(73, 34 + bob, 6, 2, '#2b2f3a');
    });
    for (var k = 0; k < 14; k++) { r(106 + k * 4 + ((t * 30) % 4), 58 + sin(t * 6 + k) * 2, 2, 2, '#ffffff'); }
    for (var s = 0; s < 8; s++) { var u = (t * 24 + s * 7) % 22; r(56 - u * 0.4, 52 - u * 0.9, 2, 2, '#ffffff'); }
  });
  add('sap_horse', function (q) {
    var r = q.r; q.sky(0, 64, '#ff9a6b', '#6a4fa0'); q.sky(64, 76, '#2c6fa8', '#1a4a80'); r(0, 76, 160, 24, '#e9d3a0'); r(0, 76, 160, 1, '#fff2c8');
    for (var x = 0; x < 160; x += 6) { r(x, 77 + (x % 4), 2, 1, '#cdb57f'); }
  }, function (q, t) {
    var r = q.r, ph = Math.floor(t * 8) % 2, bob = ph ? 1 : 0, tail = Math.round(sin(t * 8) * 2);
    q.glow(120, 40, 36 + sin(t * 2) * 3, '#ffd08a', 0.5);
    for (var i = 0; i < 12; i++) { r((i * 13 + t * 20) % 160, 66 + (i % 3) * 3, 5, 1, '#9ad0f0'); }
    var lg = function (x, up) { r(x, 70 - (up ? 4 : 0), 3, 10 - (up ? 0 : 0), '#6b3f1e'); r(x, 78, 3, 2, '#2b1a0e'); };
    lg(64, ph); lg(70, !ph); lg(94, !ph); lg(100, ph);
    r(62, 54 + bob, 42, 16, '#8a4f25'); r(96, 44 + bob, 8, 14, '#8a4f25'); r(102, 42 + bob, 12, 7, '#8a4f25'); r(94, 44 + bob, 3, 12, '#2b1a0e'); r(58 - tail, 56 + bob, 5, 14, '#2b1a0e');
    r(74, 52 + bob, 12, 3, '#5a3a2a'); r(76, 40 + bob, 8, 13, '#2b2f3a'); r(77, 34 + bob, 6, 6, '#e6b48a'); r(75, 32 + bob, 10, 3, '#c0392b');
    if (ph) { r(60 - ((t * 30) % 8), 78, 3, 2, '#d8c294'); }
  });
  add('sap_paint', function (q) {
    var r = q.r, R = rng(4); q.sky(0, 78, '#2f6b3a', '#a8d88a'); r(0, 78, 160, 22, '#6b4a2a'); r(0, 78, 160, 1, '#8a6a42');
    for (var i = 0; i < 8; i++) { var x = 6 + i * 20, h = 28 + ((i * 7) % 14); r(x + 3, 78 - h, 5, h, '#4a2f1a'); q.disc(x + 5, 78 - h - 6, 11, i % 2 ? '#1f6b34' : '#2a8040'); }
    r(30, 66, 18, 12, '#2f6fb5'); r(30, 70, 18, 2, '#1d4a80'); r(110, 62, 20, 16, '#f08a3c'); r(110, 68, 20, 2, '#a85a1a'); r(76, 70, 16, 8, '#c9b27a');
  }, function (q, t) {
    var r = q.r, cols = ['#ff3b8d', '#37d6ff', '#ffd34a', '#9bff4a', '#ff7a1a', '#c04cff'], pos = [[34, 62], [118, 56], [84, 66], [52, 40], [132, 74], [20, 52]], n = Math.floor((t * 2.2) % 7);
    for (var i = 0; i < 6 && i < n; i++) { var p = pos[i]; q.disc(p[0], p[1], 5, cols[i]); r(p[0] + 6, p[1] - 3, 2, 2, cols[i]); r(p[0] - 8, p[1] + 2, 2, 2, cols[i]); r(p[0] + 2, p[1] + 7, 2, 3, cols[i]); }
    var x = (t * 90) % 170; r(x, 60 - sin(x / 30) * 8, 3, 3, '#ffffff'); q.glow(x + 1, 61, 6, '#ffffff', 0.5);
  });
  add('sap_resort', function (q) {
    var r = q.r; q.sky(0, 62, '#ffb36b', '#7fc4e8'); q.sky(62, 100, '#1fa0c8', '#0d6a9a'); r(0, 80, 160, 20, '#f2dfae');
    r(26, 34, 78, 6, '#e5732a'); r(30, 40, 70, 28, '#f7efe0'); for (var i = 0; i < 6; i++) { r(34 + i * 11, 46, 6, 14, '#5aa8d8'); r(34 + i * 11, 44, 6, 2, '#c9e8f7'); }
    r(104, 70, 44, 10, '#4fd8f0'); r(104, 70, 44, 1, '#bff6ff');
  }, function (q, t) {
    var r = q.r; q.glow(20, 64, 40 + sin(t * 2) * 4, '#fff0a0', 0.55);
    for (var i = 0; i < 10; i++) { r((i * 17 + t * 8) % 160, 66 + (i % 4) * 3, 5, 1, '#9ee7ff'); }
    r(106 + (t * 12) % 36, 72, 4, 1, '#ffffff');
    var sw = sin(t * 2) * 0.06;
    rot(q, 134, 76, sw, function () { r(132, 46, 4, 30, '#6b4a2a'); r(120, 42, 28, 4, '#2f9d4a'); r(124, 38, 20, 4, '#3ea04f'); r(116, 46, 8, 3, '#2f9d4a'); r(144, 46, 8, 3, '#2f9d4a'); });
    var bx = (t * 14) % 190 - 10; r(bx, 14 + sin(t * 3) * 2, 3, 1, '#2a3550'); r(bx + 3, 13 + sin(t * 3 + 1) * 2, 3, 1, '#2a3550');
  });
  add('sap_dive', function (q) {
    var r = q.r; q.sky(0, 100, '#1a8fc4', '#04264a'); r(0, 88, 160, 12, '#c9b27a');
    [[14, '#ff7ab0'], [36, '#ff9a4a'], [118, '#c04cff'], [140, '#ff7ab0']].forEach(function (c) { r(c[0], 76, 10, 12, c[1]); r(c[0] + 2, 70, 4, 6, c[1]); r(c[0] + 7, 72, 3, 4, c[1]); });
  }, function (q, t) {
    var r = q.r, b = Math.round(sin(t * 2) * 2);
    for (var k = 0; k < 4; k++) { q.g.fillStyle = 'rgba(255,255,255,0.07)'; q.g.fillRect((30 + k * 36 + sin(t + k) * 4) * 2, 0, 14, 150); }
    r(64, 42 + b, 18, 8, '#2b2f3a'); r(62, 41 + b, 6, 6, '#cfd6df'); r(58, 41 + b, 5, 4, '#9ee7ff'); r(84, 44 + b, 10, 3, '#ffd34a'); r(76, 38 + b, 5, 4, '#e6b48a');
    [[(t * 18) % 190 - 15, 28, '#ffd34a'], [190 - ((t * 24) % 200) , 60, '#ff7a1a']].forEach(function (f, i) { r(f[0], f[1], 8, 4, f[2]); r(f[0] + (i ? 8 : -3), f[1], 3, 4, f[2]); r(f[0] + 2, f[1] + 1, 1, 1, '#000'); });
    for (var i = 0; i < 6; i++) { r(70 + sin(i) * 4, 40 - ((t * 16 + i * 9) % 38) + b, 2, 2, '#e6f8ff'); }
  });
})(window);
