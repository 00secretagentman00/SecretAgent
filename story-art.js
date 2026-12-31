/* Story art: 16-bit style pixel illustrations (160x100) for News and Journal cards.
   Used when a story/post has no real photo. To use a real, free-to-use photo instead, set
   image: 'https://...' and imageAlt: '...' on the story (news-data.js) and keep the credit in "source". */
(function (root) {
  'use strict';
  var W = 160, H = 100;
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mix(a, b, t) { var p = function (h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }; var o = '#'; for (var i = 0; i < 3; i++) { var v = Math.round(p(a, i) + (p(b, i) - p(a, i)) * t); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
  var K = 2; /* 2x resolution: every art pixel becomes a 2x2 block with its own light and shade */
  function Ctx(c) {
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    var r = function (x, y, w, h, col) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      g.fillStyle = col; g.fillRect(x * K, y * K, w * K, h * K);
      if (w >= 3 && h >= 3) { g.fillStyle = mix(col, '#ffffff', 0.28); g.fillRect(x * K, y * K, w * K, 1); g.fillRect(x * K, y * K, 1, h * K);
        g.fillStyle = mix(col, '#000000', 0.3); g.fillRect(x * K, (y + h) * K - 1, w * K, 1); g.fillRect((x + w) * K - 1, y * K, 1, h * K); }
    };
    var sky = function (y0, y1, a, b) { var n = (y1 - y0) * K; for (var i = 0; i < n; i++) { g.fillStyle = mix(a, b, i / (n - 1)); g.fillRect(0, y0 * K + i, W * K, 1); } };
    var glow = function (cx, cy, rad, col, al) { var gr = g.createRadialGradient(cx * K, cy * K, 0, cx * K, cy * K, rad * K); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al; g.fillStyle = gr; g.fillRect((cx - rad) * K, (cy - rad) * K, rad * 2 * K, rad * 2 * K); g.restore(); };
    var disc = function (cx, cy, rad, col) { for (var y = -rad; y <= rad; y++) { var w = Math.floor(Math.sqrt(rad * rad - y * y)); for (var k = 0; k < K; k++) { var t = (y + rad) / (rad * 2); g.fillStyle = mix(mix(col, '#ffffff', 0.22), mix(col, '#000000', 0.25), t); g.fillRect((cx - w) * K, (cy + y) * K + k, (w * 2 + 1) * K, 1); } } };
    var finish = function () {
      var v = g.createRadialGradient(W * K / 2, H * K / 2, H * K * 0.45, W * K / 2, H * K / 2, W * K * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.38)'); g.fillStyle = v; g.fillRect(0, 0, W * K, H * K);
      g.fillStyle = 'rgba(0,0,0,0.07)'; for (var y = 0; y < H * K; y += 2) { g.fillRect(0, y, W * K, 1); }
    };
    return { r: r, sky: sky, disc: disc, glow: glow, finish: finish, g: g };
  }
  var S = {};
  S.world = function (c) {
    var q = Ctx(c), R = rng(3), r = q.r;
    q.sky(0, 62, '#0b1030', '#7a3b5e');
    for (var i = 0; i < 40; i++) { r(R() * W, R() * 36, 1, 1, '#ffeeb0'); }
    q.glow(128, 18, 26, '#7a8ac8', 0.55); q.disc(128, 18, 7, '#f4ecd0'); q.disc(131, 16, 6, '#0f1538');
    q.sky(62, 100, '#2a2f5c', '#0b1030');
    for (var y = 66; y < 100; y += 4) { for (var x = (y % 8); x < W; x += 9) { r(x, y, 4, 1, '#3d4684'); } }
    r(0, 62, W, 1, '#c9729a');
    for (var p = 0; p < 6; p++) { var px = 14 + p * 26; r(px, 50, 4, 14, '#111426'); r(px, 62, 4, 14, '#181c38'); }
    r(0, 48, W, 3, '#111426'); r(0, 51, W, 1, '#2d3360');
    for (var a = 0; a < 5; a++) { var ax = 14 + a * 26; for (var k = 0; k < 20; k++) { r(ax + 4 + k, 48 - Math.round(Math.sin(k / 20 * Math.PI) * 10), 1, 1, '#111426'); } }
    q.glow(64, 49, 44, '#ff7a1a', 0.8); q.disc(64, 49, 9, '#ff7a1a'); q.disc(64, 49, 6, '#ffc233'); q.disc(64, 49, 3, '#fff3b0');
    r(58, 38, 2, 2, '#ff7a1a'); r(70, 40, 2, 2, '#ffc233'); r(61, 56, 3, 2, '#ff7a1a');
  };
  S.tech = function (c) {
    var q = Ctx(c), R = rng(9), r = q.r;
    r(0, 0, W, H, '#07142a');
    for (var x = 0; x < W; x += 8) { r(x, 0, 1, H, '#0d2447'); } for (var y = 0; y < H; y += 8) { r(0, y, W, 1, '#0d2447'); }
    for (var i = 0; i < 16; i++) { var tx = ((R() * 20) | 0) * 8, ty = ((R() * 12) | 0) * 8; r(tx, ty, 8 + ((R() * 3) | 0) * 8, 2, '#1d8fff'); r(tx, ty, 2, 8 + ((R() * 3) | 0) * 8, '#1d8fff'); r(tx - 1, ty - 1, 4, 4, '#4ff0ff'); }
    r(46, 20, 68, 60, '#0b1220'); r(48, 22, 64, 56, '#1c2a4a'); r(50, 24, 60, 52, '#26385f');
    for (var p = 0; p < 9; p++) { r(52 + p * 6, 14, 3, 8, '#c8d2e6'); r(52 + p * 6, 78, 3, 8, '#c8d2e6'); r(40, 26 + p * 5, 8, 3, '#c8d2e6'); r(112, 26 + p * 5, 8, 3, '#c8d2e6'); }
    r(60, 34, 40, 32, '#0b1220'); r(62, 36, 36, 28, '#13d6c8'); r(64, 38, 32, 24, '#0a8f9a');
    for (var k = 0; k < 6; k++) { r(66 + k * 5, 40, 2, 20, '#4ff0ff'); r(66, 42 + k * 3, 28, 1, '#0b1220'); }
    r(74, 46, 12, 8, '#ff3b4a'); r(76, 48, 8, 4, '#ffd0d4');
    q.glow(80, 50, 50, '#13d6c8', 0.45); r(52, 26, 6, 2, '#fff'); r(52, 26, 2, 6, '#fff');
  };
  S.politics = function (c) {
    var q = Ctx(c), r = q.r, R = rng(5);
    q.sky(0, 70, '#233a7a', '#f0a070'); q.glow(30, 70, 60, '#ffb070', 0.6);
    for (var i = 0; i < 6; i++) { var cx = 10 + i * 28, cy = 14 + (i % 3) * 10; r(cx, cy, 16, 3, '#f7dccb'); r(cx + 4, cy - 2, 10, 2, '#f7dccb'); }
    r(0, 70, W, 30, '#2b2f3a'); r(0, 70, W, 2, '#4b5163');
    for (var x = 0; x < W; x += 16) { r(x, 84, 9, 2, '#f2e7b0'); } for (var l = 0; l < W; l += 12) { r(l, 73, 2, 2, '#ffd34a'); }
    r(120, 30, 8, 42, '#8b93a8'); r(116, 24, 16, 8, '#4b5163'); r(118, 25, 12, 5, '#9fe8ff'); r(121, 18, 2, 6, '#8b93a8'); r(120, 15, 4, 3, '#ff3030');
    r(112, 72, 24, 3, '#4b5163'); r(122, 40, 4, 2, '#cdd3e0'); r(122, 50, 4, 2, '#cdd3e0');
    r(124, 6, 28, 10, '#a52a22'); r(126, 8, 24, 6, '#d94a3d'); r(130, 10, 16, 2, '#fff');
  };
  S.finance = function (c) {
    var q = Ctx(c), r = q.r, R = rng(21);
    r(0, 0, W, H, '#0a1a14');
    for (var y = 10; y < H; y += 14) { r(0, y, W, 1, '#143528'); } for (var x = 0; x < W; x += 20) { r(x, 0, 1, H, '#143528'); }
    var v = 60, pts = [];
    for (var i = 0; i < 14; i++) { var o = v, cl = v + ((R() * 24) - 11) | 0; cl = Math.max(14, Math.min(84, cl)); var up = cl <= o; var x = 8 + i * 8; var top = Math.min(o, cl), h = Math.max(3, Math.abs(o - cl)); r(x + 2, top - 5, 1, h + 10, up ? '#37d67a' : '#ff4a4a'); r(x, top, 5, h, up ? '#37d67a' : '#ff4a4a'); r(x + 1, top, 3, 1, up ? '#9bf0bd' : '#ffa0a0'); v = cl - 1; pts.push([x + 2, cl]); }
    finPts = pts; pts.forEach(function (p, i) { if (i) { var a = pts[i - 1]; var n = 8; for (var s = 0; s < n; s++) { r(a[0] + (p[0] - a[0]) * s / n, a[1] + (p[1] - a[1]) * s / n, 1, 1, '#ffd34a'); } } });
    r(122, 40, 28, 40, '#1a1a1a'); r(124, 42, 24, 36, '#3a3f4a'); r(122, 48, 28, 3, '#1a1a1a'); r(122, 68, 28, 3, '#1a1a1a'); r(126, 44, 4, 32, '#5b6272'); r(130, 54, 12, 8, '#ffd34a'); r(132, 56, 8, 4, '#1a1a1a'); r(134, 36, 4, 4, '#ffd34a'); q.glow(136, 62, 26, '#ffd34a', 0.3); r(120, 80, 32, 3, '#07100c');
  };
  S.celeb = function (c) {
    var q = Ctx(c), r = q.r, R = rng(12);
    r(0, 0, W, H, '#1a0b2e'); q.sky(0, 70, '#1a0b2e', '#4b1b6e');
    r(0, 70, W, 30, '#7b1020'); r(0, 70, W, 2, '#b3243a'); for (var y2 = 74; y2 < 100; y2 += 5) { r(0, y2, W, 1, '#5e0c19'); }
    q.glow(80, 34, 46, '#ffd34a', 0.5); var star = function (cx, cy, s, col) { r(cx - 1, cy - s, 3, s * 2 + 1, col); r(cx - s, cy - 1, s * 2 + 1, 3, col); r(cx - s + 2, cy - s + 2, s * 2 - 3, s * 2 - 3, col); };
    star(80, 34, 12, '#ffd34a'); star(80, 34, 7, '#fff3a8');
    r(72, 56, 16, 14, '#14111f'); r(74, 50, 12, 8, '#14111f'); r(76, 46, 8, 6, '#e6b48a'); r(74, 44, 12, 3, '#14111f');
    for (var i = 0; i < 22; i++) { var fx = (R() * W) | 0, fy = 74 + ((R() * 24) | 0); r(fx, fy, 2, 2, i % 3 ? '#fff' : '#ffd34a'); }
    for (var s = 0; s < 8; s++) { r(8 + s * 20, 8 + (s % 3) * 14, 1, 1, '#fff'); }
    r(6, 84, 22, 12, '#14111f'); r(10, 80, 14, 6, '#14111f'); r(14, 87, 6, 6, '#9aa7c0'); r(15, 88, 4, 4, '#3d4b6b');
    r(130, 84, 22, 12, '#14111f'); r(134, 80, 14, 6, '#14111f'); r(138, 87, 6, 6, '#9aa7c0'); r(139, 88, 4, 4, '#3d4b6b');
  };
  S.coast = function (c) {
    var q = Ctx(c), r = q.r, R = rng(33);
    q.sky(0, 56, '#ff9a6b', '#6a4fa0'); q.glow(104, 40, 40, '#ffd08a', 0.8); q.disc(104, 40, 10, '#ffe9a6'); q.disc(104, 40, 7, '#fff6cf');
    q.sky(56, 100, '#2c6fa8', '#0e3a6a');
    for (var y = 58; y < 100; y += 3) { for (var x = (y % 6); x < W; x += 8) { r(x, y, 4, 1, '#4a95cf'); } }
    r(96, 56, 16, 44, '#ffd88a'); for (var s = 58; s < 100; s += 4) { r(100 + ((s * 3) % 8), s, 6, 1, '#ffe9a6'); }
    r(0, 56, 90, 8, '#3b2f45');
    var cols = ['#f4e1c4', '#e8a07a', '#d9d4e8', '#f2c14e', '#e57373']; for (var h = 0; h < 7; h++) { var hx = 4 + h * 12, hh = 14 + ((h * 7) % 10); r(hx, 56 - hh, 11, hh, cols[h % 5]); r(hx - 1, 56 - hh - 3, 13, 3, '#8d3a2b'); r(hx + 2, 56 - hh + 4, 3, 4, '#ffe9a6'); r(hx + 7, 56 - hh + 4, 3, 4, '#ffe9a6'); }
    r(130, 36, 2, 28, '#4a3320'); r(124, 34, 14, 3, '#2f7d3a'); r(126, 31, 10, 3, '#3ea04f'); r(122, 38, 5, 2, '#2f7d3a'); r(135, 38, 5, 2, '#2f7d3a');
    for (var b = 0; b < 8; b++) { r(R() * W, 90 + R() * 8, 3, 1, '#9ad0f0'); }
  };
  S.compare = function (c) {
    var q = Ctx(c), r = q.r;
    q.sky(0, 70, '#86c8f0', '#e8f5ff'); r(0, 70, W, 30, '#2c6fa8'); for (var y = 74; y < 100; y += 4) { for (var x = (y % 8); x < W; x += 10) { r(x, y, 5, 1, '#4a95cf'); } }
    r(8, 24, 40, 50, '#c9a27a'); r(8, 24, 40, 4, '#8d3a2b'); for (var wy = 0; wy < 5; wy++) { for (var wx = 0; wx < 4; wx++) { r(12 + wx * 9, 32 + wy * 8, 5, 5, wy % 2 ? '#ffe9a6' : '#6aa8d8'); } } r(22, 64, 12, 10, '#5a3a2a');
    r(62, 52, 34, 22, '#f2e7d0'); r(58, 46, 42, 8, '#c0392b'); r(60, 44, 38, 3, '#7a2318'); r(72, 60, 8, 14, '#5a3a2a'); r(64, 58, 6, 6, '#6aa8d8'); r(84, 58, 6, 6, '#6aa8d8'); r(92, 38, 6, 8, '#9a9a9a');
  };
  /* ---- animated layer: drawn on top of the cached still, every frame while hovered ---- */
  var O = {}, finPts = [];
  var sin = Math.sin;
  O.world = function (q, t) {
    var r = q.r;
    q.glow(64, 49, 30 + 5 * sin(t * 9), '#ff7a1a', 0.35 + 0.15 * sin(t * 7));
    [[22, 20, 14], [88, 12, 19], [112, 30, 11]].forEach(function (d, i) {
      var x = ((d[0] + 12 + t * d[2]) % 190) - 12, y = d[1] + sin(t * 2.2 + i) * 2;
      r(x, y + 1, 9, 2, '#1b1f33'); r(x + 3, y, 3, 4, '#1b1f33'); r(x - 2, y - 1, 3, 1, '#1b1f33'); r(x + 8, y - 1, 3, 1, '#1b1f33');
      r(x + 4, y + 2, 1, 1, sin(t * 10 + i) > 0 ? '#ff3030' : '#661010');
    });
  };
  O.tech = function (q, t) {
    var r = q.r;
    q.glow(80, 50, 34 + 6 * sin(t * 4), '#13d6c8', 0.25 + 0.2 * sin(t * 4));
    for (var i = 0; i < 6; i++) { var x = (t * (36 + i * 7) + i * 41) % 170 - 5, y = 8 + i * 16; r(x, y, 3, 2, '#bffcff'); q.glow(x + 1, y + 1, 5, '#4ff0ff', 0.5); }
    r(76, 48, 8, 4, sin(t * 6) > 0 ? '#ff3b4a' : '#7a1420');
  };
  O.politics = function (q, t) {
    var r = q.r, x = ((60 + t * 28) % 190) - 30, y = 56 - Math.max(0, x - 30) * 0.08, dx = x - 30, dy = y - 56;
    r(30 + dx, 56 + dy, 52, 6, '#e8edf5'); r(34 + dx, 54 + dy, 36, 2, '#e8edf5'); r(72 + dx, 50 + dy, 6, 6, '#c6cfdd'); r(46 + dx, 62 + dy, 28, 2, '#8a93a8'); r(18 + dx, 52 + dy, 6, 8, '#c6cfdd'); r(16 + dx, 50 + dy, 4, 4, '#a52a22'); r(62 + dx, 58 + dy, 2, 2, '#2b2f3a');
    if (dy > -2) { r(44 + dx, 62 + dy, 4, 6, '#2b2f3a'); r(56 + dx, 62 + dy, 4, 6, '#2b2f3a'); }
    r(124, 6, 28, 10, '#a52a22'); r(126, 8, 24, 6, '#d94a3d'); r(130, 10, 16, 2, '#fff');
    r(120, 15, 4, 3, sin(t * 7) > 0 ? '#ff3030' : '#661010'); q.glow(122, 16, 9, '#ff3030', sin(t * 7) > 0 ? 0.6 : 0);
    var k = Math.floor(t * 8); for (var l = 0; l < W; l += 12) { if (((l / 12) + k) % 4 === 0) { r(l, 73, 2, 2, '#fff7c0'); q.glow(l + 1, 74, 6, '#ffd34a', 0.5); } }
  };
  O.finance = function (q, t) {
    var r = q.r, n = finPts.length; if (n > 1) { var f = (t * 2.4) % (n - 1), i = Math.floor(f), u = f - i, a = finPts[i], b = finPts[i + 1]; var x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; r(x - 1, y - 1, 3, 3, '#fff'); q.glow(x, y, 9, '#ffd34a', 0.7); }
    q.glow(136, 62, 18 + 5 * sin(t * 4), '#ffd34a', 0.3);
  };
  O.celeb = function (q, t) {
    var r = q.r, g = q.g;
    g.save(); g.globalAlpha = 0.28; g.fillStyle = '#c3a6ff';
    for (var b = 0; b < 2; b++) { var bx = b ? 112 : 48; for (var y = 0; y < 66; y++) { var wdt = 4 + y * 0.45, off = sin(t * 1.6 + b * 2.4) * y * 0.3; g.fillRect(Math.round(bx + 8 - wdt / 2 + off) * 2, y * 2, Math.round(wdt) * 2, 2); } }
    g.restore();
    q.glow(80, 34, 40 + 8 * sin(t * 4), '#ffd34a', 0.25 + 0.15 * sin(t * 4));
    var R = rng(77); for (var i = 0; i < 8; i++) { var fx = R() * 150 + 5, fy = 76 + R() * 18, v = Math.pow(Math.max(0, sin(t * 9 + i * 2.1)), 8); if (v > 0.05) { q.glow(fx, fy, 9, '#ffffff', v); r(fx, fy, 2, 2, '#fff'); } }
  };
  O.coast = function (q, t) {
    var r = q.r, dx = Math.round(sin(t * 0.8) * 3), bob = Math.round(sin(t * 2) * 1.5);
    q.glow(104, 40, 34 + 5 * sin(t * 2), '#ffd08a', 0.35);
    r(36 + dx, 78 + bob, 16, 4, '#f4f4f4'); r(42 + dx, 66 + bob, 2, 12, '#4a3320'); r(44 + dx, 68 + bob, 8, 8, '#fff'); r(30 + dx, 80 + bob, 28, 3, '#7a4a2a');
    var R = rng(5); for (var i = 0; i < 18; i++) { var x = R() * 158, y = 60 + R() * 38; if (sin(t * 5 + i * 1.7) > 0.55) { r(x, y, 2, 1, '#e6f6ff'); } }
  };
  O.compare = function (q, t) {
    var r = q.r, dx = Math.round(sin(t * 0.9) * 5), bob = Math.round(sin(t * 2.4) * 1);
    r(104 + dx, 62 + bob, 48, 10, '#f4f4f4'); r(108 + dx, 54 + bob, 40, 8, '#e0e6ee'); r(116 + dx, 48 + bob, 20, 6, '#c8d2e0'); r(122 + dx, 40 + bob, 4, 8, '#c0392b'); for (var p = 0; p < 10; p++) { r(108 + dx + p * 4, 64 + bob, 2, 2, '#2c6fa8'); } r(104 + dx, 72 + bob, 48, 2, '#14305a');
    for (var s = 0; s < 3; s++) { r(124 + dx + s * 3, 36 + bob - ((t * 6 + s * 5) % 14), 2, 2, 'rgba(230,230,230,0.6)'.replace('rgba(230,230,230,0.6)', '#dfe6ee')); }
    var bx = (t * 22) % 190 - 15; r(bx, 14 + sin(t * 3) * 2, 3, 1, '#2a3550'); r(bx + 3, 13 + sin(t * 3 + 1) * 2, 3, 1, '#2a3550');
    var R = rng(8); for (var i = 0; i < 16; i++) { var x = R() * 158, y = 74 + R() * 24; if (sin(t * 5 + i * 1.3) > 0.5) { r(x, y, 2, 1, '#cfe9ff'); } }
  };
  var timers = new WeakMap();
  function frame(cv, key, t) {
    var g = cv.getContext('2d'); g.drawImage(cv._base, 0, 0);
    var q = Ctx(cv); if (O[key]) { O[key](q, t); } q.finish();
  }
  function paint(cv, key) {
    var f = S[key] || S.world, off = document.createElement('canvas'); off.width = W * K; off.height = H * K; f(off);
    cv.width = W * K; cv.height = H * K; cv._base = off; cv._key = S[key] ? key : 'world'; frame(cv, cv._key, 0);
  }
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) {}
  function play(cv) {
    if (reduce || timers.get(cv)) { return; }
    var t0 = performance.now(), id;
    var tick = function (now) { frame(cv, cv._key, (now - t0) / 1000); id = requestAnimationFrame(tick); timers.set(cv, id); };
    id = requestAnimationFrame(tick); timers.set(cv, id);
  }
  function stop(cv) { var id = timers.get(cv); if (id) { cancelAnimationFrame(id); timers.delete(cv); frame(cv, cv._key, 0); } }
  function mount(el) {
    (el || document).querySelectorAll('canvas[data-art]').forEach(function (c) {
      try { paint(c, c.getAttribute('data-art')); } catch (e) { return; }
      var host = c.closest('a.ph-link') || c;
      host.addEventListener('pointerenter', function () { play(c); });
      host.addEventListener('pointerleave', function () { stop(c); });
      host.addEventListener('focus', function () { play(c); });
      host.addEventListener('blur', function () { stop(c); });
      host.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { play(c); setTimeout(function () { stop(c); }, 2500); } });
    });
  }
  root.StoryArt = { paint: paint, mount: mount, keys: Object.keys(S), add: function (k, still, anim) { S[k] = still; if (anim) { O[k] = anim; } }, _: { Ctx: Ctx, mix: mix, rng: rng } };
})(window);
