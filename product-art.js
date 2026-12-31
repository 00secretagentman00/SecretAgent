/* Product art: 32-bit style product "photos" for the Shop (and the floppy-disk game icon).
   Registered into StoryArt, so they animate on hover the same way. Key = 'p_' + product id (see packing-game-data.js).
   To use a real product photo instead, put image: 'https://...' on the product in packing-game-data.js. */
(function (root) {
  'use strict';
  var X = root.StoryArt && root.StoryArt._; if (!X) { return; }
  var mix = X.mix, rng = X.rng, sin = Math.sin;
  function add(key, bgFn, animFn) { root.StoryArt.add(key, function (c) { bgFn(X.Ctx(c)); }, animFn); }
  function bg(q, a, b, floor) { q.sky(0, 100, a, b); if (floor) { q.r(0, 78, 160, 22, floor); q.r(0, 78, 160, 1, mix(floor, '#ffffff', 0.4)); } }
  function shadow(q, cx, w) { for (var i = 0; i < 4; i++) { q.g.fillStyle = 'rgba(0,0,0,0.12)'; q.g.fillRect((cx - w / 2 + i * 2) * 2, (80 + i) * 2, (w - i * 4) * 2, 2); } }
  function rot(q, px, py, a, fn) { var g = q.g; g.save(); g.translate(px * 2, py * 2); g.rotate(a); g.translate(-px * 2, -py * 2); fn(); g.restore(); }
  var FONT = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111', '.': '000000000000010' };
  function digits(q, str, x, y, col) { for (var i = 0; i < str.length; i++) { var p = FONT[str[i]] || FONT['0']; for (var k = 0; k < 15; k++) { if (p[k] === '1') { q.r(x + i * 5 + (k % 3), y + ((k / 3) | 0), 1, 1, col); } } } }

  /* packing cubes */
  add('p_cubes', function (q) { bg(q, '#cfe9f2', '#f4f9fb', '#c9a875'); }, function (q, t) {
    var r = q.r; shadow(q, 80, 80);
    function cube(x, y, w, h, col) { r(x, y, w, h, col); r(x, y + h - 4, w, 4, mix(col, '#000000', 0.22)); r(x + 2, y + 5, w - 4, 1, '#ffffff'); r(x + w / 2 - 3, y - 3, 6, 3, mix(col, '#000000', 0.3)); r(x + w - 7, y + 3, 3, 3, '#ffd34a'); }
    cube(40, 52, 34, 26, '#13a89e'); cube(78, 52, 34, 26, '#f08a3c');
    cube(52, 28 + Math.round(sin(t * 3) * 2), 30, 24, '#7b4fa0'); cube(88, 32 + Math.round(sin(t * 3 + 2) * 2), 30, 20, '#2f6fb5');
    q.glow(72 + sin(t * 4) * 6, 42, 10, '#ffffff', 0.25);
  });
  /* carry-on spinner */
  add('p_spinner', function (q) { bg(q, '#d8e6f5', '#f6faff', '#b6bdc9'); }, function (q, t) {
    var r = q.r, ext = Math.round((sin(t * 2) * 0.5 + 0.5) * 6); shadow(q, 80, 56);
    rot(q, 80, 78, sin(t * 2) * 0.06, function () {
      r(68, 12 - ext, 2, 12 + ext, '#9aa3b2'); r(90, 12 - ext, 2, 12 + ext, '#9aa3b2'); r(66, 10 - ext, 28, 3, '#2b2f3a');
      r(58, 22, 44, 52, '#1f4e79'); for (var k = 0; k < 5; k++) { r(63 + k * 8, 24, 2, 48, '#2f6fb5'); }
      r(58, 22, 44, 4, '#163a5c'); r(58, 70, 44, 4, '#163a5c'); r(58, 22, 5, 5, '#cfd6df'); r(97, 22, 5, 5, '#cfd6df'); r(58, 69, 5, 5, '#cfd6df'); r(97, 69, 5, 5, '#cfd6df');
      r(94, 34, 6, 10, '#e5322d'); r(62, 74, 6, 4, '#222'); r(92, 74, 6, 4, '#222'); r(64 + (Math.floor(t * 8) % 2), 75, 1, 1, '#aaa'); r(94 + (Math.floor(t * 8) % 2), 75, 1, 1, '#aaa');
    });
  });
  /* anti-theft crossbody */
  add('p_crossbody', function (q) { bg(q, '#f2d9b8', '#fff3df', '#b98a5a'); }, function (q, t) {
    var r = q.r; shadow(q, 80, 56);
    rot(q, 80, 6, sin(t * 2) * 0.09, function () {
      r(62, 6, 3, 36, '#8d5a2b'); r(95, 6, 3, 36, '#8d5a2b'); r(62, 5, 36, 3, '#8d5a2b');
      r(54, 40, 52, 34, '#9a5b2b'); r(54, 40, 52, 13, '#b9753a'); r(54, 52, 52, 1, '#6e3d18');
      r(76, 48, 8, 8, '#ffd34a'); r(78, 50, 4, 4, '#9a5b2b'); r(60, 62, 40, 2, '#2b1a0e'); r(60, 64, 40, 1, '#d9b27a');
      for (var k = 0; k < 8; k++) { r(58 + k * 6, 70, 2, 1, '#d9b27a'); }
    });
  });
  /* magnetic cabin hooks */
  add('p_hooks', function (q) { bg(q, '#98a3b3', '#c9d1db'); var R = rng(2); for (var i = 0; i < 14; i++) { q.r(R() * 156 + 2, R() * 96 + 2, 2, 2, '#7d8798'); } }, function (q, t) {
    var r = q.r;
    [[36, '#d9444b'], [80, '#2b2f3a'], [124, '#2f6fb5']].forEach(function (h, i) {
      var x = h[0]; r(x - 9, 14, 18, 18, '#2b2f3a'); r(x - 6, 17, 12, 12, h[1]); r(x - 2, 32, 4, 16, h[1]); r(x - 2, 46, 10, 4, h[1]); r(x + 6, 40, 4, 10, h[1]);
      rot(q, x + 6, 44, sin(t * 2.2 + i * 1.7) * 0.12, function () {
        if (i === 0) { r(x - 6, 52, 24, 4, '#f2d27a'); r(x - 1, 46, 14, 6, '#e9c25a'); r(x - 1, 49, 14, 2, '#c0392b'); }
        if (i === 1) { r(x + 4, 50, 2, 6, '#8a5a2b'); r(x - 4, 56, 20, 18, '#13a89e'); r(x - 4, 56, 20, 3, '#0b7f78'); }
        if (i === 2) { r(x + 5, 50, 2, 16, '#333'); r(x, 66, 12, 9, '#ffffff'); r(x + 2, 68, 8, 2, '#2f6fb5'); }
      });
    });
  });
  /* travel neck pillow with floating Zs */
  add('p_neckpillow', function (q) { bg(q, '#c9d6f2', '#eef2fb', '#b9a9d6'); }, function (q, t) {
    var r = q.r, b = Math.round(sin(t * 2) * 2); shadow(q, 80, 70);
    var c = '#6c7fd1', c2 = '#8fa0e6';
    r(44, 30 + b, 18, 34, c); r(98, 30 + b, 18, 34, c); r(48, 58 + b, 64, 18, c); r(44, 62 + b, 8, 12, c); r(108, 62 + b, 8, 12, c);
    r(52, 62 + b, 56, 2, c2); r(46, 32 + b, 2, 26, c2); r(100, 32 + b, 2, 26, c2); r(54, 70 + b, 52, 2, '#4f61b4');
    r(50, 28 + b, 10, 4, '#ffd34a'); r(100, 28 + b, 10, 4, '#ffd34a');
    function z(x, y, k, col) { r(x, y, 6 * k, k, col); r(x + 5 * k, y + k, k, k, col); r(x + 3 * k, y + 2 * k, k, k, col); r(x + k, y + 3 * k, k, k, col); r(x, y + 4 * k, 6 * k, k, col); }
    for (var i = 0; i < 3; i++) { var ph = (t * 0.6 + i / 3) % 1; q.g.globalAlpha = 1 - ph; z(112 + ph * 16 + i * 3, 30 - ph * 22, 1 + (i > 0 ? 1 : 0), '#4f61b4'); q.g.globalAlpha = 1; }
  });
  /* luggage tracker with pulsing signal rings */
  add('p_airtag', function (q) { bg(q, '#d8e6f5', '#f6faff', '#b6bdc9'); }, function (q, t) {
    var r = q.r, g = q.g; shadow(q, 90, 80);
    r(96, 46, 40, 32, '#c9372c'); r(104, 40, 24, 6, '#8a2a22'); r(96, 60, 40, 2, '#7d211b'); r(108, 78, 4, 4, '#333'); r(122, 78, 4, 4, '#333');
    for (var i = 0; i < 3; i++) { var ph = (t * 0.5 + i / 3) % 1; g.strokeStyle = 'rgba(47,111,181,' + (0.7 * (1 - ph)).toFixed(2) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(52 * 2, 44 * 2, (16 + ph * 26) * 2, 0, 6.3); g.stroke(); }
    q.disc(52, 44, 16, '#f4f4f6'); q.disc(52, 44, 6, '#c9ccd3'); r(48, 40, 8, 8, '#e4e6ea');
    r(46, 66, 12, 3, '#2f6fb5');
  });
  /* UNO Splash and waterproof playing cards */
  add('p_unosplash', function (q) { bg(q, '#3aa7d9', '#bfe8f7', '#e8d7a8'); }, function (q, t) {
    var r = q.r, bob = sin(t * 2) * 2; shadow(q, 80, 70);
    function card(x, y, col, ch, tilt) { rot(q, x + 14, y + 20, tilt, function () { r(x, y, 28, 40, '#ffffff'); r(x + 2, y + 2, 24, 36, col); r(x + 6, y + 10, 16, 20, '#ffffff'); r(x + 9, y + 13, 10, 14, col); digits(q, ch, x + 12, y + 17, '#ffffff'); r(x + 3, y + 3, 3, 3, '#ffffff'); }); }
    card(42, 30 + bob, '#d6291f', '5', -0.25); card(68, 24 - bob, '#2460d6', '7', 0.02); card(94, 30 + bob, '#f2c218', '2', 0.25);
    r(60, 62, 40, 14, '#1b1f2b'); r(62, 64, 36, 10, '#e5322d'); r(70, 66, 20, 6, '#ffffff');
    for (var i = 0; i < 4; i++) { r(28 + i * 34, 6 + ((t * 20 + i * 9) % 26), 2, 4, '#e6f8ff'); }
  });
  add('p_hoylecards', function (q) { bg(q, '#0f6b4a', '#2a9a6a', '#0b4f37'); }, function (q, t) {
    var r = q.r, bob = sin(t * 2) * 2; shadow(q, 80, 70);
    function card(x, y, tilt, suit) { rot(q, x + 14, y + 20, tilt, function () { r(x, y, 28, 40, '#e8f2f6'); r(x + 1, y + 1, 26, 38, '#fbfeff'); var red = suit === 'h' || suit === 'd'; var c = red ? '#d6291f' : '#1b1f2b'; r(x + 3, y + 3, 5, 1, c); r(x + 3, y + 3, 1, 5, c); if (suit === 'h') { r(x + 8, y + 16, 5, 5, c); r(x + 15, y + 16, 5, 5, c); r(x + 9, y + 20, 10, 5, c); r(x + 11, y + 25, 6, 3, c); } else if (suit === 's') { r(x + 12, y + 14, 4, 4, c); r(x + 9, y + 18, 10, 6, c); r(x + 13, y + 24, 2, 5, c); } else { r(x + 12, y + 14, 4, 4, c); r(x + 8, y + 19, 12, 5, c); r(x + 13, y + 23, 2, 6, c); } r(x + 20, y + 32, 5, 1, c); r(x + 24, y + 28, 1, 5, c); }); }
    card(40, 32 + bob, -0.3, 'h'); card(66, 24 - bob, -0.05, 's'); card(92, 32 + bob, 0.3, 'd');
    for (var i = 0; i < 6; i++) { r(20 + i * 24, 8 + ((t * 18 + i * 11) % 30), 2, 3, '#bfeaff'); }
  });
  /* waterproof phone pouch */
  add('p_pouch', function (q) { bg(q, '#3aa7d9', '#bfe8f7'); for (var y = 8; y < 100; y += 6) { for (var x = (y % 12); x < 160; x += 14) { q.r(x, y, 5, 1, '#e6f8ff'); } } }, function (q, t) {
    var r = q.r, bob = sin(t * 2) * 2;
    rot(q, 80, 52 + bob, sin(t * 1.5) * 0.05, function () {
      r(78, 2 + bob, 4, 16, '#e5322d'); r(52, 22 + bob, 56, 54, '#8fd8f2'); r(52, 22 + bob, 56, 3, '#d8f6ff');
      r(60, 30 + bob, 40, 40, '#1b1f2b'); r(62, 32 + bob, 36, 36, mix('#1d8fff', '#4ff0ff', (sin(t * 4) + 1) / 2)); r(66, 38 + bob, 18, 4, '#ffffff'); r(66, 46 + bob, 28, 2, '#bfe8ff'); r(66, 52 + bob, 22, 2, '#bfe8ff');
      r(50, 14 + bob, 60, 9, '#ff8a2a'); r(72, 10 + bob, 16, 6, '#e07018');
    });
    for (var i = 0; i < 5; i++) { r(40 + i * 18, 98 - ((t * 14 + i * 17) % 70), 2, 2, '#ffffff'); }
  });
  /* seasickness relief bands */
  add('p_bands', function (q) { bg(q, '#9fd8f5', '#e6f6ff'); q.r(0, 58, 160, 42, '#2c6fa8'); for (var y = 62; y < 100; y += 4) { for (var x = (y % 8); x < 160; x += 10) { q.r(x, y, 5, 1, '#4a95cf'); } } }, function (q, t) {
    var r = q.r;
    [[28, 0], [90, 1.6]].forEach(function (b, i) {
      rot(q, b[0] + 20, 56, sin(t * 2 + b[1]) * 0.08, function () {
        r(b[0], 36, 40, 34, '#2f5fb5'); r(b[0] + 7, 43, 26, 20, '#2c6fa8'); r(b[0], 36, 40, 3, '#5a8fe0');
        var p = (sin(t * 5 + i) + 1) / 2; r(b[0] + 16, 30, 8, 8, '#ffffff'); r(b[0] + 18, 32, 4, 4, mix('#ffd34a', '#ff8a2a', p)); q.glow(b[0] + 20, 34, 10 + p * 6, '#ffd34a', 0.5);
      });
    });
    for (var k = 0; k < 10; k++) { var x = (t * 12 + k * 19) % 160, y = 64 + (k * 7) % 32; r(x, y, 4, 1, '#bfe8ff'); }
  });
  /* universal travel adapter */
  add('p_adapter', function (q) { bg(q, '#e8edf5', '#ffffff', '#cfd6df'); }, function (q, t) {
    var r = q.r, ext = (sin(t * 3) * 0.5 + 0.5) * 8; shadow(q, 80, 70);
    r(58, 22 - ext, 3, 14, '#c8d0dc'); r(66, 22 - ext, 3, 14, '#c8d0dc'); r(88, 24 - ext, 4, 12, '#c8d0dc'); r(98, 24 - ext, 4, 12, '#c8d0dc'); r(76, 28 - ext, 2, 8, '#c8d0dc');
    r(50, 34, 60, 42, '#f4f4f4'); r(50, 34, 60, 8, '#2b2f3a');
    for (var k = 0; k < 3; k++) { r(58 + k * 14, 58, 10, 6, '#1b1b1b'); r(60 + k * 14, 60, 6, 2, mix('#1d8fff', '#4ff0ff', (sin(t * 4 + k) + 1) / 2)); }
    r(98, 38, 8, 3, sin(t * 6) > 0 ? '#37d67a' : '#145a31'); r(56, 46, 22, 6, '#c8d0dc'); r(80, 46, 22, 6, '#e5322d');
  });
  /* portable luggage scale */
  add('p_scale', function (q) { bg(q, '#f2e6c9', '#fff6e0', '#b99a6a'); }, function (q, t) {
    var r = q.r, v = Math.min(23.4, t * 9), str = v.toFixed(1); if (str.length < 4) { str = '0' + str; } shadow(q, 80, 44);
    r(74, 8, 12, 14, '#c0392b'); r(77, 11, 6, 8, '#fff3df');
    r(62, 22, 36, 50, '#2b2f3a'); r(64, 24, 32, 46, '#3a4252'); r(68, 28, 24, 16, '#9ae6a8'); digits(q, str, 71, 33, '#0f3b1d');
    r(70, 50, 8, 8, '#c0392b'); r(82, 50, 8, 8, '#13a89e'); r(70, 62, 20, 3, '#5b6272');
    rot(q, 80, 72, sin(t * 3) * 0.12, function () { r(78, 72, 4, 6, '#aab2c0'); r(74, 76, 12, 2, '#d6dbe4'); });
  });
  /* travel journal */
  add('p_journal', function (q) { bg(q, '#e9dcc3', '#fbf3e2', '#a97b4f'); }, function (q, t) {
    var r = q.r, bob = Math.round(sin(t * 2) * 1); shadow(q, 80, 56);
    r(56, 16 + bob, 48, 60, '#1f3a6b'); r(56, 16 + bob, 6, 60, '#142852'); r(98, 16 + bob, 3, 60, '#c0392b');
    q.disc(81, 38 + bob, 10, '#ffd34a'); q.disc(81, 38 + bob, 7, '#1f3a6b');
    rot(q, 81, 38 + bob, t * 3, function () { r(80, 32 + bob, 2, 6, '#ff5a4a'); r(80, 38 + bob, 2, 6, '#ffffff'); });
    r(66, 58 + bob, 28, 2, '#ffd34a'); r(70, 63 + bob, 20, 2, '#ffd34a');
    rot(q, 88, 76 + bob, sin(t * 3) * 0.2, function () { r(86, 76 + bob, 4, 14, '#e5322d'); });
    q.glow(70 + sin(t * 2) * 10, 28, 14, '#ffffff', 0.18);
  });
  /* airplane foot hammock: swings under a tray table */
  add('p_hammock', function (q) { bg(q, '#cfe0ef', '#f2f7fb', '#8e9fb5'); }, function (q, t) {
    var r = q.r; r(28, 18, 104, 6, '#5b6272'); r(28, 18, 104, 1, '#8c93a3'); r(36, 24, 3, 8, '#2b2f3a'); r(121, 24, 3, 8, '#2b2f3a');
    rot(q, 80, 26, sin(t * 2.4) * 0.07, function () {
      r(46, 24, 2, 30, '#e5322d'); r(112, 24, 2, 30, '#e5322d'); r(44, 52, 72, 10, '#13a89e'); r(44, 52, 72, 2, '#4fd1c7'); r(44, 60, 72, 2, '#0b7f78'); r(60, 44 + Math.round(sin(t * 2.4) * 1), 40, 8, '#f0d9b5'); r(60, 44, 40, 2, '#d1b78c');
    });
    r(70, 78, 20, 6, '#7a5230');
  });
  /* cruise luggage tag holders */
  add('p_cruisetags', function (q) { bg(q, '#bfe3f2', '#eaf6fb', '#b99a6a'); }, function (q, t) {
    var r = q.r;
    [[36, '#e5322d', 0], [80, '#2f6fb5', 1.4], [124, '#f2b01e', 2.8]].forEach(function (h) {
      rot(q, h[0], 8, sin(t * 2.3 + h[2]) * 0.14, function () {
        r(h[0] - 2, 4, 4, 18, '#2b2f3a'); r(h[0] - 14, 22, 28, 38, '#f7f7f2'); r(h[0] - 14, 22, 28, 38, '#f7f7f2'); r(h[0] - 14, 22, 28, 5, h[1]); r(h[0] - 10, 32, 20, 2, '#9aa3b2'); r(h[0] - 10, 38, 14, 2, '#9aa3b2'); r(h[0] - 10, 48, 20, 8, h[1]); r(h[0] - 2, 20, 4, 4, '#ffffff');
      });
    });
  });
  /* retractable badge holder: the cord stretches and snaps back */
  add('p_badge', function (q) { bg(q, '#e1e8f5', '#f8faff', '#a6b2c6'); }, function (q, t) {
    var r = q.r, ext = Math.round((sin(t * 2.2) * 0.5 + 0.5) * 22);
    r(74, 6, 12, 14, '#2b2f3a'); r(77, 9, 6, 8, '#5b6272'); r(79, 20, 2, 14 + ext, '#c8d0dc');
    r(56, 34 + ext, 48, 32, '#ffffff'); r(56, 34 + ext, 48, 7, '#2f6fb5'); r(62, 46 + ext, 14, 14, '#9ad0e6'); r(80, 48 + ext, 20, 3, '#9aa3b2'); r(80, 54 + ext, 16, 3, '#9aa3b2'); r(76, 30 + ext, 8, 6, '#2b2f3a');
  });
  /* portable power bank: charge bars fill up */
  add('p_powerbank', function (q) { bg(q, '#1f2a44', '#3a4a70'); }, function (q, t) {
    var r = q.r, n = Math.floor((t * 1.6) % 5);
    r(52, 18, 56, 62, '#e8ecf3'); r(52, 18, 56, 6, '#ffffff'); r(52, 74, 56, 6, '#b9c2d3'); r(56, 28, 48, 40, '#2b2f3a');
    for (var k = 0; k < 4; k++) { r(60 + k * 11, 34, 8, 28, k < n ? '#37d67a' : '#2f4b3a'); }
    r(76, 12, 8, 6, '#9aa3b2'); r(110, 70, 10, 4, '#2b2f3a'); r(120, 72, 14, 2, '#2b2f3a');
    var f = (sin(t * 8) + 1) / 2; q.glow(80, 48, 22 + f * 6, '#37d67a', 0.18 + f * 0.1);
  });
  /* rooftop extraction: floppy disk */
  add('floppy', function (q) { bg(q, '#3b2f45', '#241d2d'); }, function (q, t) {
    var r = q.r, dy = (1 - Math.cos(t * 2)) / 2 * 14;
    rot(q, 80, 44 + dy, -0.12, function () {
      var y = 10 + dy;
      r(50, y, 60, 62, '#2b3a8c'); r(100, y, 10, 8, '#241d2d'); r(66, y, 30, 20, '#cfd6df'); r(84, y + 3, 6, 14, '#555b66');
      r(58, y + 30, 44, 30, '#f4f4f0'); r(58, y + 30, 44, 6, '#e5322d'); r(63, y + 42, 34, 2, '#333'); r(63, y + 47, 24, 2, '#333'); r(63, y + 52, 29, 2, '#333');
      r(86, y + 48, 12, 8, '#d9444b'); r(88, y + 49, 8, 2, '#9ee7ff'); r(84, y + 46, 16, 1, '#333');
    });
    r(26, 72, 108, 24, '#9aa3b2'); r(26, 72, 108, 2, '#cfd6df'); r(36, 80, 88, 5, '#111'); r(118, 89, 5, 3, dy > 8 ? '#37d67a' : '#145a31');
    q.glow(80, 80, 20 + dy, '#37d67a', dy > 8 ? 0.25 : 0.05);
  });
})(window);
