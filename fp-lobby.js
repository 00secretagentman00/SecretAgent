/* FIRST-PERSON LOBBY: a Wolfenstein / System Shock style raycaster. Walk the hotel lobby, walk up to the specialists, reception, the white rabbit and the arcade, and speak to them.
   window.FPLobby = { html, mount }. Rendered at low resolution on purpose (early-90s look), scaled up with pixelated filtering. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var VRBO = 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI';
  var MW = 62, MH = 26;

  /* ---------- tiny helpers ---------- */
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function pack(c, w, h, jit) { var d = c.getContext('2d').getImageData(0, 0, w, h).data, o = new Uint32Array(w * h), j = jit || 0; for (var i = 0; i < w * h; i++) { var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (j) { var n = (Math.random() - .5) * j; r = Math.max(0, Math.min(255, r + n)); g = Math.max(0, Math.min(255, g + n)); b = Math.max(0, Math.min(255, b + n)); } o[i] = (d[i * 4 + 3] << 24) | (b << 16) | (g << 8) | r; } o.w = w; o.h = h; return o; }
  var TS = 128;

  /* ---------- textures (64x64) ---------- */
  var TEX = null;
  function buildTex() {
    var T = {}, R;
    function make(id, fn, seed) { var c = cv(TS, TS), g = c.getContext('2d'); g.scale(TS / 64, TS / 64); R = rng(seed || id * 77 + 5); fn(g, R); T[id] = pack(c, TS, TS, 9); return g; }
    function noise(g, n, a, dark) { for (var i = 0; i < n; i++) { g.fillStyle = (dark ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (R() * a) + ')'; g.fillRect((R() * 64) | 0, (R() * 64) | 0, 1 + ((R() * 2) | 0), 1); } }
    function paper(g) {
      g.fillStyle = '#18293b'; g.fillRect(0, 0, 64, 64);
      for (var x = 0; x < 64; x += 16) { g.fillStyle = 'rgba(201,162,75,.55)'; g.fillRect(x, 0, 1, 40); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 1, 0, 1, 40); }
      for (var m = 8; m < 64; m += 16) { g.strokeStyle = 'rgba(201,162,75,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(m, 10); g.lineTo(m + 4, 17); g.lineTo(m, 24); g.lineTo(m - 4, 17); g.closePath(); g.stroke(); g.fillStyle = 'rgba(201,162,75,.4)'; g.fillRect(m - 1, 16, 2, 2); }
      noise(g, 260, .06); noise(g, 160, .1, 1);
      g.fillStyle = '#3a2315'; g.fillRect(0, 42, 64, 22);
      for (var p = 0; p < 64; p += 16) { g.fillStyle = '#5a3a22'; g.fillRect(p + 1, 45, 14, 16); g.fillStyle = '#2a190d'; g.fillRect(p + 2, 46, 12, 14); g.fillStyle = 'rgba(255,200,130,.08)'; g.fillRect(p + 2, 46, 12, 1); }
      g.fillStyle = '#c9a24b'; g.fillRect(0, 41, 64, 2); g.fillStyle = '#7a5a20'; g.fillRect(0, 43, 64, 1);
    }
    make(1, function (g) { paper(g); });
    make(2, function (g) { g.fillStyle = '#3a2315'; g.fillRect(0, 0, 64, 64); for (var x = 0; x < 64; x += 21) { g.fillStyle = '#58381f'; g.fillRect(x + 2, 4, 17, 56); g.fillStyle = '#2b190c'; g.fillRect(x + 4, 7, 13, 50); g.fillStyle = 'rgba(255,190,120,.09)'; g.fillRect(x + 4, 7, 13, 1); g.fillStyle = '#c9a24b'; g.fillRect(x + 2, 4, 17, 1); } for (var i = 0; i < 80; i++) { g.fillStyle = 'rgba(0,0,0,' + R() * .22 + ')'; g.fillRect((R() * 64) | 0, (R() * 64) | 0, 1, 4 + (R() * 8 | 0)); } });
    make(3, function (g) { g.fillStyle = '#ddd5c0'; g.fillRect(0, 0, 64, 64); for (var i = 0; i < 9; i++) { g.strokeStyle = 'rgba(70,60,50,' + (.15 + R() * .25) + ')'; g.beginPath(); var x = R() * 64, y = 0; g.moveTo(x, y); for (var k = 0; k < 8; k++) { x += R() * 10 - 5; y += 8; g.lineTo(x, y); } g.stroke(); } noise(g, 200, .12); g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 61, 64, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 3, 64, 1); });
    make(4, function (g) { g.fillStyle = '#2b190c'; g.fillRect(0, 0, 64, 64); for (var x = 0; x < 64; x += 16) { g.fillStyle = '#4a2c18'; g.fillRect(x + 1, 6, 14, 52); g.fillStyle = '#34200f'; g.fillRect(x + 3, 9, 10, 46); } g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 5); g.fillStyle = '#7a5a20'; g.fillRect(0, 5, 64, 1); g.fillStyle = '#5a3a1e'; g.fillRect(8, 24, 48, 15); g.fillStyle = '#3a2412'; g.fillRect(10, 26, 44, 11); g.fillStyle = '#c9a24b'; g.fillRect(8, 24, 48, 1); g.fillRect(8, 38, 48, 1); noise(g, 120, .08); });
    make(5, function (g) { g.fillStyle = '#07070b'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#4a2c18'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 62); g.fillStyle = '#0d0d14'; g.fillRect(6, 6, 52, 58); g.strokeStyle = '#ff4fa0'; g.lineWidth = 2; g.shadowColor = '#ff4fa0'; g.shadowBlur = 5; g.beginPath(); g.ellipse(32, 30, 7, 8, 0, 0, 7); g.moveTo(27, 23); g.quadraticCurveTo(22, 6, 26, 8); g.quadraticCurveTo(30, 12, 30, 22); g.moveTo(37, 23); g.quadraticCurveTo(42, 6, 38, 8); g.quadraticCurveTo(34, 12, 34, 22); g.stroke(); g.shadowBlur = 0; g.fillStyle = '#c9a24b'; g.fillRect(51, 34, 3, 5); });
    make(6, function (g, r) { paper(g); g.fillStyle = '#0b1a24'; g.fillRect(0, 0, 64, 40); paper(g); g.fillStyle = '#c9a24b'; g.fillRect(8, 5, 48, 38); g.fillStyle = '#7a5a20'; g.fillRect(10, 7, 44, 34); g.fillStyle = '#0a1a2a'; g.fillRect(11, 8, 42, 32); g.fillStyle = '#e9e6d4'; g.beginPath(); g.arc(44, 17, 5, 0, 7); g.fill(); g.fillStyle = 'rgba(10,26,42,.9)'; g.beginPath(); g.arc(46, 16, 4.5, 0, 7); g.fill();
      g.fillStyle = '#f5f2e6'; g.beginPath(); g.ellipse(27, 32, 10, 6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(35, 26, 5, 0, 7); g.fill(); g.beginPath(); g.ellipse(33, 17, 1.8, 6, -.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(38, 17, 1.8, 6, .15, 0, 7); g.fill(); g.beginPath(); g.arc(17, 31, 2.4, 0, 7); g.fill(); g.fillStyle = '#e5322d'; g.fillRect(37, 25, 2, 2); g.fillStyle = '#c9a24b'; g.fillRect(20, 44, 24, 5); });
    make(7, function (g) { g.fillStyle = '#6b5420'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#a8883a'; g.fillRect(3, 8, 28, 56); g.fillRect(33, 8, 28, 56); g.fillStyle = '#c9a24b'; g.fillRect(5, 10, 24, 52); g.fillRect(35, 10, 24, 52); g.strokeStyle = '#6b5420'; g.lineWidth = 1; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8 + i * 5, 14); g.lineTo(8 + i * 5, 58); g.stroke(); g.beginPath(); g.moveTo(38 + i * 5, 14); g.lineTo(38 + i * 5, 58); g.stroke(); } g.fillStyle = '#0a0b10'; g.fillRect(20, 1, 24, 6); g.fillStyle = '#ff9a2a'; g.fillRect(30, 3, 4, 2); g.fillStyle = '#0a0b10'; g.fillRect(31, 8, 2, 56); });
    make(8, function (g, r) { g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#07101f'; g.fillRect(3, 6, 58, 52); var gr = g.createLinearGradient(0, 6, 0, 58); gr.addColorStop(0, '#0b1d3a'); gr.addColorStop(1, '#24304a'); g.fillStyle = gr; g.fillRect(3, 6, 58, 52); g.fillStyle = '#e9e6d4'; g.beginPath(); g.arc(48, 17, 4, 0, 7); g.fill(); g.fillStyle = '#0b0f1a'; for (var x = 3; x < 61; x += 6) { var h = 12 + ((r() * 26) | 0); g.fillRect(x, 58 - h, 6, h); for (var y = 58 - h + 2; y < 56; y += 4) { if (r() < .45) { g.fillStyle = r() < .8 ? '#ffd877' : '#7ff0ff'; g.fillRect(x + 1 + ((r() * 3) | 0), y, 1, 2); g.fillStyle = '#0b0f1a'; } } } g.fillStyle = '#c9a24b'; g.fillRect(31, 6, 2, 52); g.fillRect(3, 30, 58, 2); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(3, 6, 20, 52); });
    /* floor: two marble tiles and carpet; ceiling coffer */
    make(11, function (g) { g.fillStyle = '#d6cdb4'; g.fillRect(0, 0, 64, 64); for (var i = 0; i < 6; i++) { g.strokeStyle = 'rgba(90,80,70,' + (.12 + R() * .2) + ')'; g.beginPath(); var x = R() * 64, y = R() * 64; g.moveTo(x, y); for (var k = 0; k < 6; k++) { x += R() * 14 - 4; y += R() * 14 - 7; g.lineTo(x, y); } g.stroke(); } noise(g, 160, .12); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, 64, 1); g.fillRect(0, 0, 1, 64); });
    make(12, function (g) { g.fillStyle = '#17171e'; g.fillRect(0, 0, 64, 64); for (var i = 0; i < 6; i++) { g.strokeStyle = 'rgba(200,190,170,' + (.07 + R() * .1) + ')'; g.beginPath(); var x = R() * 64, y = R() * 64; g.moveTo(x, y); for (var k = 0; k < 6; k++) { x += R() * 14 - 4; y += R() * 14 - 7; g.lineTo(x, y); } g.stroke(); } noise(g, 120, .06); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, 64, 1); g.fillRect(0, 0, 1, 64); });
    make(13, function (g) { g.fillStyle = '#5e1420'; g.fillRect(0, 0, 64, 64); for (var y = 0; y < 64; y += 4) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y, 64, 1); } for (var x = 0; x < 64; x += 4) { g.fillStyle = 'rgba(255,150,150,.06)'; g.fillRect(x, 0, 1, 64); } noise(g, 220, .08); noise(g, 180, .14, 1); });
    make(14, function (g) { g.fillStyle = '#10161f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1b2431'; g.fillRect(2, 2, 60, 60); g.fillStyle = '#0b1018'; g.fillRect(6, 6, 52, 52); g.strokeStyle = '#7a5a20'; g.strokeRect(2.5, 2.5, 59, 59); noise(g, 80, .05); });
    make(15, function (g) {
      g.fillStyle = '#1a0f09'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,200,130,.07)'; g.fillRect(2, 2, 60, 60);
      var BC = ['#ce2434', '#2460d6', '#f8d41c', '#14b0dc', '#d42896', '#dfeaf0', '#e08a20', '#3aa84a'];
      for (var sh = 0; sh < 3; sh++) { var by = 18 + sh * 20; g.fillStyle = '#7a5a20'; g.fillRect(0, by, 64, 2); g.fillStyle = '#c9a24b'; g.fillRect(0, by, 64, 1);
        for (var b = 0; b < 8; b++) { var bx = 3 + b * 7.6, col = BC[(b + sh * 3) % 8], bh = 11 + ((b * 5 + sh * 3) % 4); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(bx + 1, by - bh + 1, 5, bh); g.fillStyle = col; g.fillRect(bx, by - bh, 5, bh); g.fillRect(bx + 1.5, by - bh - 4, 2, 4); g.fillStyle = '#d9c9a0'; g.fillRect(bx + 1.5, by - bh - 5, 2, 1.5); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(bx + .8, by - bh + 1.5, 1, bh - 3); g.fillStyle = 'rgba(255,250,230,.8)'; g.fillRect(bx + 1, by - bh * .55, 3, 3); } }
      g.fillStyle = 'rgba(255,230,160,.12)'; g.fillRect(0, 0, 64, 16); noise(g, 80, .06, 1);
    });
    function deco(g) { g.fillStyle = '#10161f'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(201,162,75,.16)'; g.lineWidth = 1; for (var i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); } g.fillStyle = '#3a2315'; g.fillRect(0, 0, 64, 3); g.fillStyle = '#c9a24b'; g.fillRect(0, 3, 64, 1); g.fillStyle = '#3a2315'; g.fillRect(0, 58, 64, 6); g.fillStyle = '#c9a24b'; g.fillRect(0, 58, 64, 1); }
    function keyAt(g, kx, ky, rab) { g.fillStyle = '#05080c'; g.fillRect(kx - 3, ky - 1, 6.4, 11); g.fillStyle = rab ? '#ff7ac0' : '#e3bd55'; g.beginPath(); g.arc(kx, ky + 2, 1.6, 0, 7); g.fill(); g.fillStyle = '#05080c'; g.beginPath(); g.arc(kx, ky + 2, .6, 0, 7); g.fill(); g.fillStyle = rab ? '#ff7ac0' : '#e3bd55'; g.fillRect(kx - .5, ky + 3.4, 1, 4); g.fillRect(kx, ky + 6, 1.5, .8); g.fillRect(kx, ky + 4.6, 1.2, .8); g.fillStyle = rab ? '#ffe0f0' : '#a42a54'; g.fillRect(kx - 1.6, ky + 7.6, 3.2, 1.8); }
    function cab(side) { return function (g) {
      deco(g); var x0 = side ? 0 : 2, x1 = side ? 62 : 64;
      g.fillStyle = '#c9a24b'; g.fillRect(side ? 0 : 2, 6, side ? 62 : 62, 50); g.fillStyle = '#6b4a1a'; g.fillRect(side ? 0 : 3, 7, side ? 60 : 61, 48); g.fillStyle = '#080c12'; g.fillRect(side ? 0 : 4, 8, side ? 59 : 60, 46);
      for (var r = 0; r < 4; r++) { var ky = 10 + r * 11.4; g.fillStyle = '#c9a24b'; g.fillRect(side ? 0 : 4, ky + 10.4, side ? 59 : 60, .8); for (var c = 0; c < 3; c++) { var kx = (side ? 10 : 14) + c * 18 - (side ? 0 : 0); if (kx > 59 && side) { continue; } keyAt(g, kx, ky, !side && r === 0 && c === 0); } }
      g.fillStyle = 'rgba(255,214,140,.08)'; g.fillRect(4, 8, 56, 8); noise(g, 50, .05, 1); }; }
    make(16, cab(0)); make(17, cab(1));
    function poster(bg, fn) { return function (g) { deco(g); g.fillStyle = '#c9a24b'; g.fillRect(10, 8, 44, 46); g.fillStyle = '#6b4a1a'; g.fillRect(11, 9, 42, 44); g.fillStyle = bg; g.fillRect(13, 11, 38, 40); fn(g); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(13, 11, 38, 8); noise(g, 40, .05, 1); }; }
    make(18, poster('#0d4a52', function (g) { g.fillStyle = '#f2a73a'; g.beginPath(); g.arc(32, 36, 12, Math.PI, 0); g.fill(); g.strokeStyle = '#f2a73a'; g.lineWidth = 1; for (var i = 0; i < 7; i++) { var an = Math.PI + i * Math.PI / 6; g.beginPath(); g.moveTo(32 + Math.cos(an) * 14, 36 + Math.sin(an) * 14); g.lineTo(32 + Math.cos(an) * 19, 36 + Math.sin(an) * 19); g.stroke(); } g.fillStyle = '#073038'; g.fillRect(13, 36, 38, 15); g.fillStyle = '#f7efd6'; g.fillRect(19, 43, 26, 1.6); g.fillRect(22, 46, 20, 1.2); }));
    make(19, poster('#0e2a52', function (g) { g.fillStyle = '#e9e6d4'; g.fillRect(20, 33, 24, 7); g.fillRect(25, 28, 12, 5); g.fillStyle = '#c9392b'; g.fillRect(28, 24, 3, 4); g.fillRect(33, 24, 3, 4); g.fillStyle = '#0e2a52'; for (var i = 0; i < 5; i++) { g.fillRect(23 + i * 4, 35, 2, 2); } g.fillStyle = '#2d6fb7'; g.fillRect(13, 41, 38, 10); g.fillStyle = '#f7efd6'; g.fillRect(17, 15, 30, 2); g.fillRect(20, 18.5, 24, 1.4); }));
    make(20, function (g) { deco(g); g.fillStyle = '#c9a24b'; g.beginPath(); g.moveTo(10, 56); g.lineTo(10, 24); g.bezierCurveTo(10, 6, 54, 6, 54, 24); g.lineTo(54, 56); g.closePath(); g.fill(); g.fillStyle = '#16233a'; g.beginPath(); g.moveTo(13, 56); g.lineTo(13, 25); g.bezierCurveTo(13, 10, 51, 10, 51, 25); g.lineTo(51, 56); g.closePath(); g.fill(); g.fillStyle = '#2a4268'; for (var i = 0; i < 6; i++) { g.fillRect(16 + (i % 3) * 3 + i * 1, 24 + ((i * 7) % 20), 2, 6 + (i % 3) * 3); } var BR = ['#d9453d', '#2fa8a3', '#e2b45a', '#a42a54']; for (var j = 0; j < 4; j++) { var bx = 16 + j * 8.4, by = 36 + (j % 2) * 5; g.fillStyle = BR[j]; g.fillRect(bx, by, 7, 13); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(bx + 1, by + 2, 5, 1); g.fillRect(bx + 1, by + 5, 4, 1); } });
    make(22, function (g) { g.fillStyle = '#1a0f09'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,200,130,.07)'; g.fillRect(2, 2, 60, 60); g.fillStyle = '#d9b24a'; g.fillRect(6, 6, 52, 52); g.fillStyle = '#6b4a1a'; g.fillRect(8, 8, 48, 48); g.fillStyle = '#12284a'; g.fillRect(10, 10, 44, 44); g.fillStyle = '#e9d9a0'; g.beginPath(); g.arc(20, 21, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,180,.25)'; g.beginPath(); g.arc(20, 21, 9, 0, 7); g.fill(); g.fillStyle = '#1b4a34'; g.beginPath(); g.ellipse(32, 56, 30, 10, 0, Math.PI, 0); g.fill(); g.fillStyle = '#eef0f2'; g.beginPath(); g.ellipse(36, 44, 5, 7, 0, 0, 7); g.fill(); g.beginPath(); g.arc(36, 33, 4, 0, 7); g.fill(); g.fillRect(33, 22, 2, 9); g.fillRect(37, 22, 2, 9); g.fillStyle = '#8c1f2c'; g.fillRect(32, 39, 8, 8); g.fillStyle = '#d9b24a'; g.fillRect(34, 41, 1, 4); g.fillStyle = '#e0457f'; g.fillRect(37.5, 32, 1, 1); });
    make(21, function (g) { deco(g); g.fillStyle = '#c9a24b'; g.beginPath(); g.arc(32, 30, 17, 0, 7); g.fill(); g.fillStyle = '#f4ecd2'; g.beginPath(); g.arc(32, 30, 14.5, 0, 7); g.fill(); g.strokeStyle = '#2a190d'; g.lineWidth = 1; for (var i = 0; i < 12; i++) { var an = i * Math.PI / 6; g.beginPath(); g.moveTo(32 + Math.cos(an) * 12, 30 + Math.sin(an) * 12); g.lineTo(32 + Math.cos(an) * 14, 30 + Math.sin(an) * 14); g.stroke(); } g.lineWidth = 1.4; g.beginPath(); g.moveTo(32, 30); g.lineTo(32, 20); g.stroke(); g.beginPath(); g.moveTo(32, 30); g.lineTo(39, 33); g.stroke(); g.fillStyle = '#c9392b'; g.fillRect(31.5, 29.5, 1.5, 1.5); g.fillStyle = '#3a2315'; g.fillRect(0, 50, 64, 2); });

    function mirrorGlass(g, fig) {
      g.fillStyle = '#23262c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#3a3e46'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 61, 64, 3);
      var gr = g.createLinearGradient(0, 4, 0, 60); gr.addColorStop(0, '#24424f'); gr.addColorStop(1, '#0f1f28'); g.fillStyle = gr; g.fillRect(0, 3, 64, 58);
      g.fillStyle = 'rgba(160,200,220,.10)'; g.beginPath(); g.moveTo(6, 3); g.lineTo(22, 3); g.lineTo(2, 61); g.lineTo(-10, 61); g.fill();
      g.fillStyle = 'rgba(160,200,220,.06)'; g.beginPath(); g.moveTo(30, 3); g.lineTo(38, 3); g.lineTo(18, 61); g.lineTo(10, 61); g.fill();
      if (fig) { g.fillStyle = 'rgba(255,214,140,.24)'; g.fillRect(0, 3, 64, 58); g.fillStyle = '#07090c'; g.beginPath(); g.arc(32, 27, 7, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 46, 17, 13, 0, Math.PI, 0); g.fill(); g.fillRect(15, 46, 34, 15); if (fig === 2) { g.fillRect(21, 17, 22, 3); g.fillRect(25, 9, 14, 9); } g.fillStyle = '#e8d9a0'; g.fillRect(28.5, 26, 2, 1.3); g.fillRect(34, 26, 2, 1.3); }
      g.fillStyle = '#3a3e46'; g.fillRect(0, 0, 2, 64); g.fillRect(62, 0, 2, 64);
    }
    make(24, function (g) { mirrorGlass(g, 0); }); make(32, function (g) { mirrorGlass(g, 1); }); make(33, function (g) { mirrorGlass(g, 2); });
    T[30] = T[24]; T[31] = T[24];
    make(23, function (g) { g.fillStyle = '#56615b'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.28)'; for (var r = 0; r < 4; r++) { g.fillRect(0, r * 16, 64, 1); g.fillRect((r % 2) * 16, r * 16, 1, 16); g.fillRect((r % 2) * 16 + 32, r * 16, 1, 16); } g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 1, 64, 1); g.fillStyle = '#2f3834'; g.fillRect(0, 50, 64, 14); g.fillStyle = '#6a7a70'; g.fillRect(0, 49, 64, 1); g.fillStyle = 'rgba(20,18,10,.25)'; g.beginPath(); g.ellipse(14, 10, 9, 16, 0, 0, 7); g.fill(); noise(g, 200, .08, 1); noise(g, 120, .06); });
    make(35, function (g) { var sg = g.createLinearGradient(0, 0, 0, 64); sg.addColorStop(0, '#05081a'); sg.addColorStop(1, '#2b3b72'); g.fillStyle = sg; g.fillRect(0, 0, 64, 64); g.fillStyle = '#e9e6d4'; g.beginPath(); g.arc(48, 12, 5, 0, 7); g.fill(); g.fillStyle = '#05081a'; g.beginPath(); g.arc(50, 11, 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; for (var i = 0; i < 12; i++) { g.fillRect(R() * 60 | 0, R() * 24 | 0, 1, 1); } for (i = 0; i < 9; i++) { var bw = 6 + R() * 8, bx = i * 7.5 - 2, bh = 14 + R() * 26; g.fillStyle = i % 2 ? '#0a0e22' : '#0e1330'; g.fillRect(bx, 64 - bh, bw, bh); for (var wy = 64 - bh + 3; wy < 62; wy += 4) { for (var wx = bx + 1.5; wx < bx + bw - 1.5; wx += 3) { if (R() > .5) { g.fillStyle = R() > .75 ? '#ffd77a' : '#8fb0e0'; g.fillRect(wx, wy, 1.4, 1.8); } } } } g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 3); g.fillRect(0, 61, 64, 3); g.fillRect(0, 0, 3, 64); g.fillRect(61, 0, 3, 64); g.fillRect(30, 0, 3, 64); g.fillStyle = '#6b5420'; g.fillRect(0, 3, 64, 1); });
    make(36, function (g) { g.fillStyle = '#3a0f1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#4a1624'; g.fillRect(2, 2, 60, 60); g.strokeStyle = '#c9a24b'; g.lineWidth = 1.2; g.strokeRect(4.5, 4.5, 55, 55); for (var i = 0; i < 6; i++) { g.beginPath(); g.moveTo(32, 60); g.lineTo(6 + i * 10.4, 8); g.stroke(); } g.beginPath(); g.arc(32, 60, 22, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(32, 60, 12, Math.PI, 0); g.stroke(); g.fillStyle = '#26080f'; g.fillRect(0, 56, 64, 8); g.fillStyle = '#c9a24b'; g.fillRect(0, 56, 64, 1.5); });
    make(37, function (g) { g.fillStyle = '#3a0f1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#6b4a22'; g.fillRect(6, 12, 52, 44); g.fillStyle = '#2a1a0c'; g.fillRect(9, 15, 34, 38); g.fillStyle = '#0c1a1e'; g.beginPath(); g.moveTo(14, 18); g.quadraticCurveTo(26, 15, 38, 18); g.lineTo(38, 49); g.quadraticCurveTo(26, 52, 14, 49); g.closePath(); g.fill(); var tg = g.createRadialGradient(26, 33, 2, 26, 33, 22); tg.addColorStop(0, 'rgba(160,255,240,.55)'); tg.addColorStop(1, 'rgba(60,140,140,.1)'); g.fillStyle = tg; g.fillRect(12, 16, 28, 34); for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(220,255,250,' + (.1 + R() * .3) + ')'; g.fillRect(14 + R() * 24, 18 + R() * 30, 2, 1); } g.fillStyle = '#f5f2e6'; g.beginPath(); g.ellipse(24, 40, 6, 4, 0, 0, 7); g.fill(); g.beginPath(); g.arc(29, 35, 3, 0, 7); g.fill(); g.beginPath(); g.ellipse(28, 29, 1.1, 4, -.15, 0, 7); g.fill(); g.beginPath(); g.ellipse(31, 29, 1.1, 4, .15, 0, 7); g.fill(); g.fillStyle = '#c9a24b'; g.beginPath(); g.arc(49, 24, 3, 0, 7); g.fill(); g.beginPath(); g.arc(49, 36, 3, 0, 7); g.fill(); g.fillStyle = '#1a1008'; for (i = 0; i < 6; i++) { g.fillRect(45, 44 + i * 1.6, 8, .7); } g.strokeStyle = '#c9a24b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(26, 12); g.lineTo(16, 3); g.moveTo(34, 12); g.lineTo(46, 3); g.stroke(); });
    make(38, function (g) { g.fillStyle = '#2a170d'; g.fillRect(0, 0, 64, 64); for (var y = 0; y < 8; y++) { for (var x = 0; x < 8; x++) { var o = (x + y) % 2; g.fillStyle = ['#3a2112', '#46291a', '#33200f', '#4c2e1c'][(R() * 4) | 0]; if (o) { g.fillRect(x * 8 + .5, y * 8 + .5, 7, 3.4); g.fillRect(x * 8 + .5, y * 8 + 4, 7, 3.5); } else { g.fillRect(x * 8 + .5, y * 8 + .5, 3.4, 7); g.fillRect(x * 8 + 4, y * 8 + .5, 3.5, 7); } } } });
    make(39, function (g) { g.fillStyle = '#3a0f1a'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c9a24b'; g.fillRect(8, 8, 48, 44); g.fillStyle = '#12162a'; g.fillRect(11, 11, 42, 38); g.strokeStyle = '#ffd877'; g.lineWidth = 1.4; g.beginPath(); g.arc(32, 30, 12, 0, 7); g.moveTo(32, 14); g.lineTo(32, 46); g.moveTo(16, 30); g.lineTo(48, 30); g.stroke(); g.fillStyle = '#c9455a'; g.beginPath(); g.arc(32, 30, 5, 0, 7); g.fill(); g.fillStyle = '#c9a24b'; g.fillRect(22, 54, 20, 4); });
    make(40, function (g) { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; for (var i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 8 + .5); g.lineTo(64, i * 8 + .5); g.stroke(); for (var j = 0; j < 4; j++) { g.beginPath(); g.moveTo(j * 16 + (i % 2 ? 8 : 0) + .5, i * 8); g.lineTo(j * 16 + (i % 2 ? 8 : 0) + .5, i * 8 + 8); g.stroke(); } } g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 60, 64, 4); });
    make(41, function (g) { var sg = g.createLinearGradient(0, 0, 0, 64); sg.addColorStop(0, '#05081a'); sg.addColorStop(1, '#2b3b72'); g.fillStyle = sg; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; for (var i = 0; i < 10; i++) { g.fillRect(R() * 60 | 0, R() * 30 | 0, 1, 1); } g.fillStyle = '#0a0e22'; for (i = 0; i < 7; i++) { g.fillRect(i * 9, 44 - R() * 16, 8, 30); } g.fillStyle = '#c9a24b'; g.fillRect(0, 0, 64, 4); g.fillRect(0, 0, 4, 64); g.fillRect(60, 0, 4, 64); g.fillRect(0, 60, 64, 4); g.fillRect(30, 0, 4, 64); g.fillStyle = '#ffd877'; g.fillRect(24, 30, 3, 8); g.fillRect(37, 30, 3, 8); });
    make(42, function (g) { g.fillStyle = '#2a0710'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c9a24b'; g.fillRect(4, 6, 56, 58); g.fillStyle = '#12040a'; g.fillRect(8, 10, 48, 54); g.fillStyle = '#ffe9a8'; for (var i = 0; i < 9; i++) { g.beginPath(); g.arc(10 + i * 5.5, 8, 1.4, 0, 7); g.fill(); } g.fillStyle = '#ff9ac0'; g.font = 'bold 9px serif'; g.textAlign = 'center'; g.fillText('CASINO', 32, 24); g.fillStyle = '#b3121c'; g.beginPath(); g.arc(32, 42, 11, 0, 7); g.fill(); g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#ffe9a8'; g.font = 'bold 11px serif'; g.fillText('7', 32, 46); });
    make(34, function (g) { g.fillStyle = '#3c4048'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5a606a'; g.fillRect(4, 4, 56, 60); g.fillStyle = '#2b2f36'; g.fillRect(4, 4, 56, 3); g.fillStyle = '#7a1a16'; g.fillRect(8, 10, 48, 8); g.fillStyle = '#f3ead3'; g.font = 'bold 6px monospace'; g.fillText('SPECIAL ACCESS', 11, 16); g.fillStyle = '#16181d'; g.fillRect(40, 26, 16, 24); g.fillStyle = '#0c3a22'; g.fillRect(42, 28, 12, 5); g.fillStyle = '#6cf0a0'; g.fillRect(43, 29, 10, 1); g.fillStyle = '#c9a24b'; for (var kk = 0; kk < 9; kk++) { g.fillRect(42 + (kk % 3) * 4, 35 + ((kk / 3) | 0) * 4, 3, 3); } g.fillStyle = '#ff3b3b'; g.fillRect(47, 47, 3, 2); g.fillStyle = '#8a9099'; g.beginPath(); g.arc(22, 38, 9, 0, 7); g.fill(); g.fillStyle = '#434951'; g.beginPath(); g.arc(22, 38, 6, 0, 7); g.fill(); g.fillStyle = '#8a9099'; g.fillRect(20, 30, 4, 16); g.fillRect(14, 36, 16, 4); });
    make(26, function (g) { g.fillStyle = '#5f666f'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#7d858f'; g.fillRect(4, 10, 56, 50); g.fillStyle = '#434951'; g.fillRect(4, 10, 56, 2); g.fillRect(4, 58, 56, 2); g.fillStyle = '#1a1a20'; g.fillRect(23, 16, 18, 14); g.fillStyle = '#8a929c'; g.fillRect(25, 18, 14, 10); g.strokeStyle = 'rgba(30,35,40,.6)'; g.lineWidth = .6; for (var i = 26; i < 39; i += 3) { g.beginPath(); g.moveTo(i, 18); g.lineTo(i, 28); g.stroke(); } g.fillStyle = '#d9b24a'; g.fillRect(48, 36, 3, 12); g.fillStyle = '#b01e24'; g.fillRect(14, 2, 36, 7); for (var k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#15151a' : '#e8c050'; g.fillRect(4 + k * 7, 52, 7, 6); } noise(g, 70, .06, 1); });
    make(27, function (g) { g.fillStyle = '#4d5056'; g.fillRect(0, 0, 64, 64); noise(g, 500, .1); noise(g, 300, .1, 1); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(8, 0); g.lineTo(14, 22); g.lineTo(10, 40); g.lineTo(20, 64); g.stroke(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(40, 40, 14, 8, 0, 0, 7); g.fill(); });
    make(28, function (g) { g.fillStyle = '#5d646e'; g.fillRect(0, 0, 64, 64); var gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(.5, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(255,255,255,.14)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); g.fillStyle = '#a4abb5'; g.fillRect(0, 0, 64, 5); g.fillStyle = '#3b4048'; g.fillRect(0, 5, 64, 2); g.fillStyle = '#3d424a'; g.fillRect(0, 40, 64, 24); g.fillStyle = '#2b2f35'; g.fillRect(0, 40, 64, 1); [6, 58].forEach(function (x) { g.fillStyle = '#c9cfd8'; g.beginPath(); g.arc(x, 22, 1.6, 0, 7); g.fill(); }); noise(g, 120, .06, 1); });

    /* ---- extra room textures: shop front, shop shelves, arcade cabinets, floors ---- */
    make(43, function (g) { g.fillStyle = '#2b190c'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c9a24b'; g.fillRect(3, 4, 58, 56); g.fillStyle = '#3a2410'; g.fillRect(5, 6, 54, 52); var gl = g.createLinearGradient(0, 6, 0, 58); gl.addColorStop(0, '#ffe7ae'); gl.addColorStop(1, '#a8743a'); g.fillStyle = gl; g.fillRect(6, 7, 52, 50);
      g.fillStyle = '#6b4a22'; g.fillRect(6, 44, 52, 13); g.fillStyle = '#8a6030'; g.fillRect(6, 44, 52, 2);
      g.fillStyle = '#2a5a8a'; g.fillRect(10, 32, 14, 12); g.fillStyle = '#e5322d'; g.fillRect(26, 34, 12, 10); g.fillStyle = '#e0b643'; g.fillRect(42, 30, 12, 14); g.fillStyle = '#1b1f2b'; g.fillRect(10, 36, 14, 1.5); g.fillRect(26, 38, 12, 1.5);
      g.fillStyle = '#e9e6d4'; g.beginPath(); g.arc(20, 22, 7, 0, 7); g.fill(); g.strokeStyle = '#7a5a20'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#2a8aa0'; g.fillRect(16, 19, 5, 4); g.fillRect(21, 24, 4, 3);
      g.fillStyle = '#d9376e'; g.fillRect(34, 14, 18, 12); g.fillStyle = '#fff'; g.fillRect(36, 17, 14, 1.5); g.fillRect(36, 21, 10, 1.5);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(8, 7); g.lineTo(24, 7); g.lineTo(10, 57); g.lineTo(6, 57); g.fill(); noise(g, 60, .06); });
    make(44, function (g) { g.fillStyle = '#1a0f09'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,200,130,.07)'; g.fillRect(2, 2, 60, 60);
      var IC = ['#ce2434', '#2460d6', '#f2c218', '#14b0dc', '#d42896', '#e9e6d4', '#e08a20', '#3aa84a', '#7b4fa0'];
      for (var sh = 0; sh < 3; sh++) { var by = 19 + sh * 20; g.fillStyle = '#7a5a20'; g.fillRect(0, by, 64, 2); g.fillStyle = '#c9a24b'; g.fillRect(0, by, 64, 1);
        for (var b = 0; b < 6; b++) { var bx = 3 + b * 10, col = IC[(b * 2 + sh * 4) % 9], kind = (b + sh) % 3, bh = 9 + ((b * 3 + sh) % 5); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(bx + 1, by - bh + 1, 8, bh);
          g.fillStyle = col; if (kind === 0) { g.fillRect(bx, by - bh, 8, bh); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(bx + 1, by - bh + 2, 6, 2); } else if (kind === 1) { g.beginPath(); g.arc(bx + 4, by - 4, 4, 0, 7); g.fill(); g.fillRect(bx + 3, by - 12, 2, 5); } else { g.fillRect(bx, by - 8, 9, 8); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bx, by - 4, 9, 1); } } }
      g.fillStyle = 'rgba(255,230,160,.12)'; g.fillRect(0, 0, 64, 14); noise(g, 80, .06, 1); });
    make(45, function (g) { g.fillStyle = '#0a0b12'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1c1f33'; g.fillRect(0, 0, 3, 64); g.fillRect(61, 0, 3, 64);
      var mq = g.createLinearGradient(0, 3, 64, 3); mq.addColorStop(0, '#ff3fa0'); mq.addColorStop(.5, '#ffd23f'); mq.addColorStop(1, '#2fe0ff'); g.fillStyle = mq; g.fillRect(6, 4, 52, 8); g.fillStyle = '#0a0b12'; g.font = 'bold 6px monospace'; g.fillText('ARCADE', 18, 10.5);
      g.fillStyle = '#2b2f4a'; g.fillRect(6, 14, 52, 26); g.fillStyle = '#04120c'; g.fillRect(9, 16, 46, 22);
      g.fillStyle = '#7cff9a'; for (var i = 0; i < 4; i++) { for (var j = 0; j < 2; j++) { g.fillRect(14 + i * 9, 19 + j * 6, 5, 3); g.fillRect(15 + i * 9, 18 + j * 6, 3, 1); } } g.fillStyle = '#ffd23f'; g.fillRect(30, 33, 5, 3); g.fillRect(31, 32, 3, 1);
      g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(9, 16, 46, 5);
      g.fillStyle = '#3a3f66'; g.fillRect(6, 42, 52, 10); g.fillStyle = '#111'; g.fillRect(15, 41, 1, 4); g.fillStyle = '#ff4f4f'; g.beginPath(); g.arc(15.5, 41, 2.2, 0, 7); g.fill();
      var bc = ['#ffd23f', '#2fe0ff', '#7cff9a']; for (var k = 0; k < 3; k++) { g.fillStyle = bc[k]; g.beginPath(); g.arc(30 + k * 8, 47, 2.2, 0, 7); g.fill(); }
      g.fillStyle = '#ff3fa0'; g.fillRect(0, 54, 64, 1.5); g.fillStyle = '#2fe0ff'; g.fillRect(0, 57, 64, 1.5); noise(g, 40, .05, 1); });
    make(46, function (g) { g.fillStyle = '#0a0b16'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(47,224,255,.5)'; g.lineWidth = 1; for (var i = 0; i <= 64; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke(); }
      g.fillStyle = '#ff3fa0'; g.beginPath(); g.moveTo(14, 38); g.quadraticCurveTo(12, 20, 26, 22); g.lineTo(38, 22); g.quadraticCurveTo(52, 20, 50, 38); g.quadraticCurveTo(48, 46, 42, 40); g.lineTo(22, 40); g.quadraticCurveTo(16, 46, 14, 38); g.fill(); g.fillStyle = '#0a0b16'; g.fillRect(19, 28, 8, 2.5); g.fillRect(21.7, 25.3, 2.5, 8); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(40, 27, 2.2, 0, 7); g.fill(); g.fillStyle = '#2fe0ff'; g.beginPath(); g.arc(45, 31, 2.2, 0, 7); g.fill(); noise(g, 40, .05, 1); });
    make(47, function (g) { g.fillStyle = '#0d0f2a'; g.fillRect(0, 0, 64, 64); for (var i = 0; i < 18; i++) { var c = ['#ff3fa0', '#2fe0ff', '#ffd23f', '#7cff9a'][i % 4], x = R() * 60, y = R() * 60; g.fillStyle = c; g.globalAlpha = .75; if (i % 3 === 0) { g.fillRect(x, y, 5, 1.5); g.fillRect(x + 1.8, y - 1.8, 1.5, 5); } else if (i % 3 === 1) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); } else { g.fillRect(x, y, 4, 4); g.fillStyle = '#0d0f2a'; g.fillRect(x + 1, y + 1, 2, 2); } g.globalAlpha = 1; } noise(g, 160, .06); noise(g, 120, .12, 1); });
    make(48, function (g) { g.fillStyle = '#5a0f1c'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(224,182,67,.55)'; g.lineWidth = 1.4; for (var i = 0; i < 2; i++) { for (var j = 0; j < 2; j++) { var cx = 16 + i * 32, cy = 16 + j * 32; g.beginPath(); g.moveTo(cx, cy - 13); g.lineTo(cx + 13, cy); g.lineTo(cx, cy + 13); g.lineTo(cx - 13, cy); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(cx, cy - 6); g.lineTo(cx + 6, cy); g.lineTo(cx, cy + 6); g.lineTo(cx - 6, cy); g.closePath(); g.stroke(); } }
      for (var y = 0; y < 64; y += 3) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, y, 64, 1); } noise(g, 200, .06); noise(g, 140, .1, 1); });
    make(49, function (g) { g.fillStyle = '#2b1709'; g.fillRect(0, 0, 64, 64); for (var r = 0; r < 8; r++) { var off = (r % 2) * 16; for (var c = -1; c < 3; c++) { g.fillStyle = ['#3a2112', '#46291a', '#33200f', '#503019'][(R() * 4) | 0]; g.fillRect(c * 32 + off, r * 8, 31, 7); } g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, r * 8 + 7, 64, 1); }
      for (var q = 0; q < 40; q++) { g.fillStyle = 'rgba(255,200,130,' + R() * .1 + ')'; g.fillRect(R() * 64, R() * 64, 6 + R() * 10, 1); } noise(g, 120, .06, 1); });
    return T;
  }

  /* ---------- sprites ---------- */
  function px(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = Math.max(0, Math.min(255, ((n >> 16) & 255) * k)) | 0, g = Math.max(0, Math.min(255, ((n >> 8) & 255) * k)) | 0, b = Math.max(0, Math.min(255, (n & 255) * k)) | 0; return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function personSprite(o) { return pack(personCanvas(o), 128, 192); }
  function personCanvas(o) {
    var c = cv(128, 192), g = c.getContext('2d'); g.scale(2, 2);
    var coat = o.coat || '#3a3f4a', skin = o.skin || '#e8b890', pants = o.pants || '#16181f';
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(32, 92, 17, 4, 0, 0, 7); g.fill();
    function lim(x0, y0, x1, y1, w0, w1, col) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; g.fillStyle = col; g.beginPath(); g.moveTo(x0 + nx * w0 / 2, y0 + ny * w0 / 2); g.lineTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.arc(x1, y1, w1 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true); g.lineTo(x0 - nx * w0 / 2, y0 - ny * w0 / 2); g.arc(x0, y0, w0 / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true); g.fill(); }
    var bodyBot = o.long === 0 ? 70 : 82, gp = shade(pants, 1.15);
    lim(27, 62, 26.5, 88, 10, 7, pants); lim(37, 62, 37.5, 88, 10, 7, gp);
    g.fillStyle = '#08080b'; g.beginPath(); g.ellipse(25.5, 90, 6, 2.8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(38.5, 90, 6, 2.8, 0, 0, 7); g.fill();
    /* arms behind the coat edge */
    lim(17, 35, 13.5, 60, 8, 6, shade(coat, .8)); lim(47, 35, 50.5, 60, 8, 6, shade(coat, 1.0));
    g.fillStyle = o.gloves || skin; g.beginPath(); g.arc(13, 63, 3.6, 0, 7); g.fill(); g.beginPath(); g.arc(51, 63, 3.6, 0, 7); g.fill(); if (o.gloves) { px(g, 10.5, 58.5, 5, 1.6, '#d9b24a'); px(g, 48.5, 58.5, 5, 1.6, '#d9b24a'); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(11.5, 61, 1.2, 3); g.fillRect(49.5, 61, 1.2, 3); }
    if (o.bag) { g.fillStyle = o.bag; g.beginPath(); g.moveTo(47, 58); g.lineTo(58, 58); g.quadraticCurveTo(60, 70, 56, 73); g.lineTo(49, 73); g.closePath(); g.fill(); px(g, 49, 56, 8, 2, shade(o.bag, .6)); }
    /* torso: rounded shoulders, waist and hips */
    g.beginPath(); g.moveTo(16.5, 36); g.bezierCurveTo(17, 28.5, 25, 27, 32, 27); g.bezierCurveTo(39, 27, 47, 28.5, 47.5, 36); g.bezierCurveTo(46, 44, 43.5, 52, 44.5, bodyBot - 4); g.quadraticCurveTo(44.5, bodyBot, 40, bodyBot); g.lineTo(24, bodyBot); g.quadraticCurveTo(19.5, bodyBot, 19.5, bodyBot - 4); g.bezierCurveTo(20.5, 52, 18, 44, 16.5, 36); g.closePath();
    var tg = g.createLinearGradient(16, 0, 48, 0); tg.addColorStop(0, shade(coat, .62)); tg.addColorStop(.3, shade(coat, 1.12)); tg.addColorStop(.62, shade(coat, 1)); tg.addColorStop(1, shade(coat, .6)); g.fillStyle = tg; g.fill();
    g.strokeStyle = shade(coat, .5); g.lineWidth = .7; g.stroke();
    g.fillStyle = '#eee9da'; g.beginPath(); g.moveTo(28, 28); g.lineTo(36, 28); g.lineTo(32, 42); g.closePath(); g.fill();
    g.fillStyle = o.tie || '#9a1826'; g.beginPath(); g.moveTo(31, 31); g.lineTo(33, 31); g.lineTo(34, 46); g.lineTo(32, 50); g.lineTo(30, 46); g.closePath(); g.fill();
    g.fillStyle = shade(coat, 1.3); g.beginPath(); g.moveTo(24, 29); g.lineTo(32, 48); g.lineTo(28.5, 28); g.closePath(); g.fill(); g.beginPath(); g.moveTo(40, 29); g.lineTo(32, 48); g.lineTo(35.5, 28); g.closePath(); g.fill();
    g.strokeStyle = shade(coat, .45); g.lineWidth = .8; g.beginPath(); g.moveTo(32, 48); g.lineTo(32, bodyBot); g.stroke(); for (var by = 52; by < bodyBot - 6; by += 10) { g.fillStyle = '#c9a24b'; g.beginPath(); g.arc(34.2, by, 1.1, 0, 7); g.fill(); }
    g.fillStyle = shade(skin, .85); g.beginPath(); g.moveTo(28, 22); g.lineTo(36, 22); g.lineTo(37, 29); g.quadraticCurveTo(32, 31, 27, 29); g.closePath(); g.fill();
    g.fillStyle = skin; g.beginPath(); g.ellipse(32, 17, 9.5, 10.5, 0, 0, 7); g.fill(); g.fillStyle = shade(skin, .88); g.beginPath(); g.ellipse(36, 19, 5, 8, 0, 0, 7); g.fill();
    if (!o.helmet) { px(g, 28, 17, 2, 2, '#15110e'); px(g, 35, 17, 2, 2, '#15110e'); px(g, 30, 23, 5, 1, shade(skin, .55)); px(g, 31, 20, 2, 3, shade(skin, .82)); if (o.shades) { px(g, 26, 16, 13, 4, '#0a0a0f'); px(g, 27, 16, 4, 1, '#667'); } if (o.glasses) { g.strokeStyle = '#222'; g.strokeRect(26.5, 15.5, 5, 5); g.strokeRect(33.5, 15.5, 5, 5); px(g, 31, 17, 3, 1, '#222'); } }
    var h = o.hat, hc = o.hatc || '#2a2a30';
    if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.ellipse(32, 11, 10, 6, 0, Math.PI, 0); g.fill(); px(g, 22, 10, 3, 9, o.hair); px(g, 39, 10, 3, 9, o.hair); if (o.bun) { g.beginPath(); g.arc(32, 3, 4.5, 0, 7); g.fill(); } }
    if (h === 'fedora') { px(g, 19, 9, 26, 3, hc); px(g, 23, 1, 18, 9, hc); px(g, 23, 7, 18, 2, o.band || '#9a1826'); px(g, 23, 1, 18, 1, shade(hc, 1.4)); }
    if (h === 'tophat') { px(g, 20, 9, 24, 2.4, '#f2eee2'); px(g, 24, 0, 16, 9.5, '#f7f3e8'); px(g, 24, 6.4, 16, 2.4, '#e0457f'); px(g, 24, 0, 2, 9.5, '#d9d2c0'); px(g, 24, 0, 16, 1, '#fff'); }
    if (h === 'cap') { px(g, 22, 3, 20, 8, hc); px(g, 21, 9, 24, 3, '#0a0a0f'); px(g, 30, 5, 4, 3, '#c9a24b'); px(g, 22, 3, 20, 1, '#fff'); }
    if (h === 'beanie') { px(g, 22, 3, 20, 8, hc); px(g, 22, 9, 20, 2, shade(hc, .7)); px(g, 30, 0, 4, 4, '#eee'); }
    if (h === 'headset') { g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.arc(32, 15, 11, Math.PI, 0); g.stroke(); px(g, 20, 14, 4, 7, '#111'); px(g, 40, 14, 4, 7, '#111'); px(g, 22, 22, 9, 2, '#111'); }
    if (h === 'top') { px(g, 20, 9, 24, 3, '#0a0a0f'); px(g, 24, -2, 16, 12, '#0a0a0f'); px(g, 24, 6, 16, 2, '#c9a24b'); }
    if (h === 'safari') { px(g, 17, 9, 30, 3, hc); px(g, 23, 2, 18, 8, hc); px(g, 23, 8, 18, 2, '#5a4a2a'); }
    if (o.helmet === 'moto') {
      g.fillStyle = '#0c0c10'; g.beginPath(); g.ellipse(32, 15.5, 13.2, 14, 0, 0, 7); g.fill();
      g.fillStyle = '#f4f1e6'; g.beginPath(); g.moveTo(19.5, 12); g.quadraticCurveTo(32, -2, 44.5, 12); g.quadraticCurveTo(32, 5, 19.5, 12); g.fill();
      g.fillStyle = '#d9b24a'; g.beginPath(); g.moveTo(19, 14); g.quadraticCurveTo(32, 1.5, 45, 14); g.lineTo(45, 15.6); g.quadraticCurveTo(32, 4, 19, 15.6); g.closePath(); g.fill();
      g.fillStyle = '#d9b24a'; g.fillRect(31, 1.5, 2, 9);
      g.fillStyle = '#05080e'; g.beginPath(); g.moveTo(21, 15); g.quadraticCurveTo(32, 11.5, 43, 15); g.lineTo(42, 23); g.quadraticCurveTo(32, 25.5, 22, 23); g.closePath(); g.fill();
      g.fillStyle = 'rgba(120,170,220,.5)'; g.beginPath(); g.moveTo(23, 16.5); g.quadraticCurveTo(30, 14.5, 34, 15.5); g.lineTo(31, 19); g.lineTo(24, 20); g.closePath(); g.fill();
      g.fillStyle = '#d9b24a'; g.fillRect(21, 24.5, 22, 1.4); g.fillStyle = '#111116'; g.beginPath(); g.ellipse(32, 28, 9, 3.6, 0, 0, 3.14); g.fill(); g.fillStyle = '#f4f1e6'; g.fillRect(29, 26.5, 6, 1.6);
    } else if (o.helmet) { g.fillStyle = '#e9e6d6'; g.beginPath(); g.ellipse(32, 16, 12.5, 13, 0, 0, 7); g.fill(); g.fillStyle = '#b8b4a0'; g.beginPath(); g.ellipse(37, 18, 7, 11, 0, 0, 7); g.fill(); px(g, 22, 13, 20, 8, '#08111c'); px(g, 23, 14, 8, 2, '#4a7090'); px(g, 30, 4, 4, 4, '#d9376e'); }
    if (o.suit) { g.save(); g.strokeStyle = 'rgba(210,215,235,.18)'; g.lineWidth = .6; for (var sx_ = 21; sx_ < 44; sx_ += 3.4) { g.beginPath(); g.moveTo(sx_, 32); g.lineTo(sx_ + (sx_ - 32) * .08, bodyBot - 1); g.stroke(); } g.restore(); px(g, 37, 40, 5, 1.6, '#f4efe1'); px(g, 37.5, 38.6, 3.6, 1.4, '#f4efe1'); px(g, 11.2, 58, 4.4, 2, '#f4efe1'); px(g, 48.4, 58, 4.4, 2, '#f4efe1'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(24, 29); g.lineTo(28.5, 28); g.lineTo(32, 48); g.closePath(); g.fill(); px(g, 20, bodyBot - 2, 24, 2, 'rgba(0,0,0,.45)'); }
    if (o.pearls) { for (var p = 0; p < 7; p++) { px(g, 26 + p * 2, 31 + (p < 4 ? p : 6 - p), 2, 2, '#f4efe1'); } }
    if (o.skirt) { g.fillStyle = o.skirt; g.beginPath(); g.moveTo(20, 58); g.lineTo(44, 58); g.quadraticCurveTo(48, 72, 49, 82); g.lineTo(15, 82); g.quadraticCurveTo(16, 72, 20, 58); g.fill(); px(g, 20, 58, 24, 2, shade(o.skirt, .7)); }
    if (o.camera) { px(g, 24, 40, 14, 10, '#111'); px(g, 28, 42, 6, 6, '#4a7090'); px(g, 24, 34, 2, 8, '#6a4a2a'); }
    g.save(); g.globalCompositeOperation = 'source-atop'; var sh1 = g.createLinearGradient(8, 0, 56, 0); sh1.addColorStop(0, 'rgba(0,0,0,.42)'); sh1.addColorStop(.35, 'rgba(0,0,0,0)'); sh1.addColorStop(.7, 'rgba(255,240,210,.07)'); sh1.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = sh1; g.fillRect(0, 0, 64, 96);
    var sh2 = g.createLinearGradient(0, 0, 0, 96); sh2.addColorStop(0, 'rgba(255,235,200,.12)'); sh2.addColorStop(.6, 'rgba(0,0,0,0)'); sh2.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = sh2; g.fillRect(0, 0, 64, 96);
    var sh3 = g.createRadialGradient(32, 16, 2, 32, 16, 14); sh3.addColorStop(0, 'rgba(255,230,200,.10)'); sh3.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = sh3; g.fillRect(16, 2, 32, 30); g.restore();
    return c;
  }
  function propSprite(kind) {
    var w = 64, h = 96, c = cv(128, 192), g = c.getContext('2d'); g.scale(2, 2);
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(32, 92, 20, 4, 0, 0, 7); g.fill();
    if (kind === 'plant') { px(g, 22, 70, 20, 22, '#6a3a1c'); px(g, 20, 68, 24, 5, '#8a4a22'); g.fillStyle = '#1f6a38'; for (var i = 0; i < 9; i++) { var a = -2.6 + i * .5; g.beginPath(); g.moveTo(32, 70); g.quadraticCurveTo(32 + Math.cos(a) * 20, 40 + Math.sin(a) * 20 - 10, 32 + Math.cos(a) * 28, 54 + Math.sin(a) * 40); g.quadraticCurveTo(32 + Math.cos(a) * 14, 50 + Math.sin(a) * 22, 32, 70); g.fill(); } g.fillStyle = '#2e9a50'; g.beginPath(); g.ellipse(32, 38, 10, 14, 0, 0, 7); g.fill(); }
    if (kind === 'lamp') { px(g, 31, 30, 2, 60, '#7a5a20'); px(g, 24, 88, 16, 3, '#7a5a20'); g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(22, 30); g.lineTo(42, 30); g.lineTo(38, 12); g.lineTo(26, 12); g.fill(); var rg = g.createRadialGradient(32, 22, 2, 32, 22, 30); rg.addColorStop(0, 'rgba(255,226,160,.5)'); rg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = rg; g.fillRect(0, 0, 64, 60); }
    if (kind === 'fridge') { px(g, 14, 6, 36, 84, '#9aa3b0'); px(g, 14, 6, 36, 3, '#c9d0da'); px(g, 14, 36, 36, 2, '#4a5260'); px(g, 18, 14, 3, 18, '#e8ecf2'); px(g, 18, 44, 3, 30, '#e8ecf2'); px(g, 14, 6, 4, 84, 'rgba(255,255,255,.2)'); px(g, 46, 6, 4, 84, 'rgba(0,0,0,.25)'); g.fillStyle = '#ffd34a'; g.fillRect(36, 16, 8, 3); }
    if (kind === 'stove') { px(g, 6, 52, 52, 38, '#e9e4d6'); px(g, 6, 50, 52, 4, '#c9a24b'); px(g, 10, 56, 44, 28, '#2a2d34'); px(g, 12, 58, 40, 24, '#3a3e46'); px(g, 20, 86, 24, 2, '#c9a24b'); g.fillStyle = '#15171d'; [[18, 48], [46, 48]].forEach(function (b) { g.beginPath(); g.ellipse(b[0], b[1], 8, 2.4, 0, 0, 7); g.fill(); }); px(g, 12, 18, 40, 6, '#c9a24b'); g.fillStyle = '#b8902e'; g.beginPath(); g.moveTo(10, 24); g.lineTo(54, 24); g.lineTo(46, 38); g.lineTo(18, 38); g.fill(); px(g, 29, 4, 6, 14, '#8a6a22'); g.fillStyle = '#d65a2a'; g.beginPath(); g.arc(46, 47, 1.6, 0, 7); g.fill(); }
    if (kind === 'tv') { px(g, 8, 66, 48, 24, '#5a3a1c'); px(g, 8, 66, 48, 3, '#7a5428'); px(g, 12, 90, 6, 4, '#2a1a0c'); px(g, 46, 90, 6, 4, '#2a1a0c'); px(g, 12, 72, 18, 14, '#3a2410'); px(g, 34, 72, 18, 14, '#3a2410'); px(g, 6, 22, 52, 44, '#2b2118'); px(g, 9, 25, 46, 38, '#15110c'); px(g, 12, 28, 40, 32, '#0c2018'); g.fillStyle = 'rgba(120,255,190,.16)'; g.fillRect(12, 28, 40, 32); g.fillStyle = '#e9f5ee'; g.beginPath(); g.ellipse(32, 50, 8, 7, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(28, 38, 2.2, 7, -.15, 0, 6.3); g.ellipse(35, 38, 2.2, 7, .15, 0, 6.3); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(30, 49, 2, 2); g.fillRect(34, 49, 2, 2); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; for (var tl = 30; tl < 60; tl += 3) { g.beginPath(); g.moveTo(12, tl); g.lineTo(52, tl); g.stroke(); } px(g, 56, 30, 2, 6, '#c9a24b'); px(g, 56, 40, 2, 6, '#8a6a30'); g.strokeStyle = '#b9b9b9'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(32, 22); g.lineTo(20, 4); g.moveTo(32, 22); g.lineTo(46, 6); g.stroke(); }
    if (kind === 'slot') { px(g, 12, 18, 40, 72, '#8a1620'); px(g, 12, 18, 40, 5, '#c9a24b'); px(g, 15, 26, 34, 24, '#0b0b10'); for (var sl = 0; sl < 3; sl++) { px(g, 17 + sl * 11, 28, 9, 20, '#f4efe1'); g.fillStyle = sl === 1 ? '#c0392b' : '#1b1f33'; g.font = 'bold 14px serif'; g.fillText(sl === 2 ? '7' : sl === 1 ? '\u2665' : '7', 19 + sl * 11, 44); } px(g, 18, 56, 28, 6, '#2a2d34'); px(g, 22, 66, 20, 4, '#c9a24b'); px(g, 54, 26, 3, 22, '#b9b9b9'); g.fillStyle = '#e03a3a'; g.beginPath(); g.arc(55.5, 25, 4.5, 0, 6.3); g.fill(); g.fillStyle = '#ffd877'; for (var bl = 0; bl < 4; bl++) { g.fillRect(15 + bl * 9, 20.5, 3, 2); } px(g, 14, 90, 36, 3, '#2a0a10'); }
    if (kind === 'felt') { g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(32, 62, 30, 13, 0, 0, 6.3); g.fill(); g.fillStyle = '#0f6a3a'; g.beginPath(); g.ellipse(32, 60, 27, 10.5, 0, 0, 6.3); g.fill(); px(g, 29, 70, 6, 20, '#3a2410'); px(g, 20, 88, 24, 3, '#3a2410'); g.fillStyle = '#f4efe1'; g.fillRect(24, 56, 6, 8); g.fillRect(32, 57, 6, 8); g.fillStyle = '#c0392b'; g.fillRect(25, 57, 3, 3); g.fillStyle = '#111'; g.fillRect(34, 58, 3, 3); var chc = ['#c0392b', '#1b6ac9', '#ffd877']; for (var ch = 0; ch < 3; ch++) { g.fillStyle = chc[ch]; g.beginPath(); g.ellipse(44, 62 - ch * 2, 3.4, 1.6, 0, 0, 6.3); g.fill(); } }
    if (kind === 'piano') { px(g, 2, 44, 60, 22, '#101015'); g.fillStyle = '#101015'; g.beginPath(); g.moveTo(2, 44); g.lineTo(52, 24); g.lineTo(62, 28); g.lineTo(62, 44); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(6, 43); g.lineTo(50, 26); g.lineTo(54, 28); g.lineTo(10, 44); g.fill(); px(g, 6, 66, 4, 24, '#07070a'); px(g, 54, 66, 4, 24, '#07070a'); px(g, 26, 66, 4, 20, '#07070a'); px(g, 0, 60, 64, 6, '#f3eee0'); g.fillStyle = '#15151a'; for (var pk = 0; pk < 14; pk++) { g.fillRect(3 + pk * 4.3, 60, 2, 3.5); } px(g, 12, 76, 40, 6, '#5a1a24'); px(g, 12, 82, 3, 8, '#2a0a10'); px(g, 49, 82, 3, 8, '#2a0a10'); }
    if (kind === 'cab') { px(g, 14, 8, 36, 82, '#10121a'); px(g, 14, 8, 4, 82, '#0a0b10'); px(g, 18, 12, 28, 6, '#d9376e'); g.fillStyle = '#ffd34a'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText('ARCADE', 32, 17); px(g, 18, 22, 28, 24, '#06121a'); px(g, 20, 24, 24, 20, '#0b3a2a'); px(g, 24, 30, 4, 4, '#39ff88'); px(g, 34, 36, 6, 2, '#39ff88'); px(g, 30, 26, 2, 2, '#fff'); px(g, 16, 50, 32, 12, '#1a1d28'); px(g, 22, 54, 3, 3, '#e5322d'); px(g, 28, 53, 5, 5, '#222'); px(g, 38, 54, 4, 4, '#ffd34a'); px(g, 18, 64, 28, 3, '#c9a24b'); px(g, 24, 66, 16, 4, '#000'); px(g, 30, 67, 4, 2, '#ffd34a'); px(g, 14, 90, 36, 2, '#c9a24b'); }
    if (kind === 'coffee') { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(32, 90, 26, 4, 0, 0, 7); g.fill(); px(g, 12, 66, 40, 5, '#7a4a22'); px(g, 12, 66, 40, 1.5, '#a8703a'); px(g, 15, 71, 3, 19, '#4a2c14'); px(g, 46, 71, 3, 19, '#4a2c14'); g.save(); g.translate(32, 64); g.rotate(-.08); px(g, -15, -4, 30, 8, '#eee8d6'); px(g, -15, -4, 30, 1, '#cfc8b4'); px(g, -13, -3, 12, 2, '#222'); for (var nl = 0; nl < 4; nl++) { px(g, -13, 0 + nl * 1.4 - .6, 10, .7, '#777'); px(g, 1, -3 + nl * 1.6, 12, .7, '#777'); } g.restore(); }
    if (kind === 'sofa') { var cw = 64; px(g, 2, 50, 60, 30, '#4a1620'); px(g, 2, 42, 60, 14, '#5e1c28'); px(g, 0, 56, 8, 24, '#3a0f18'); px(g, 56, 56, 8, 24, '#3a0f18'); px(g, 8, 60, 48, 18, '#6e2230'); px(g, 12, 80, 4, 8, '#2a1d14'); px(g, 48, 80, 4, 8, '#2a1d14'); for (var q = 0; q < 3; q++) { px(g, 10 + q * 16, 46, 14, 2, 'rgba(255,255,255,.08)'); } px(g, 0, 56, 64, 1, '#c9a24b'); }
    if (kind === 'bottle' || kind.indexOf('bottle:') === 0) { var bc = kind.slice(7) || '#ce2434'; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(32, 92, 9, 2.5, 0, 0, 7); g.fill(); g.fillStyle = bc; g.beginPath(); g.moveTo(24, 92); g.lineTo(24, 46); g.quadraticCurveTo(24, 38, 28, 34); g.lineTo(28, 14); g.lineTo(36, 14); g.lineTo(36, 34); g.quadraticCurveTo(40, 38, 40, 46); g.lineTo(40, 92); g.closePath(); g.fill(); px(g, 28, 8, 8, 8, '#d9c9a0'); px(g, 26, 56, 12, 20, 'rgba(250,244,225,.85)'); px(g, 29, 60, 6, 3, 'rgba(60,40,20,.5)'); px(g, 26, 40, 2, 48, 'rgba(255,255,255,.5)'); }
    if (kind === 'glass') { g.fillStyle = 'rgba(200,230,255,.45)'; g.beginPath(); g.moveTo(20, 40); g.lineTo(44, 40); g.lineTo(40, 92); g.lineTo(24, 92); g.closePath(); g.fill(); px(g, 24, 70, 16, 20, 'rgba(255,255,255,.5)'); px(g, 21, 41, 22, 2, 'rgba(255,255,255,.8)'); }
    if (kind === 'bell') { g.fillStyle = '#d9b24a'; g.beginPath(); g.moveTo(14, 90); g.quadraticCurveTo(14, 40, 32, 40); g.quadraticCurveTo(50, 40, 50, 90); g.closePath(); g.fill(); px(g, 10, 88, 44, 6, '#b8902c'); px(g, 29, 30, 6, 10, '#d9b24a'); px(g, 21, 54, 6, 28, 'rgba(255,245,200,.45)'); }
    if (kind === 'globe') { g.fillStyle = '#c9a24b'; g.fillRect(28, 78, 8, 14); g.fillRect(16, 88, 32, 5); g.fillStyle = '#1f5a8f'; g.beginPath(); g.arc(32, 50, 28, 0, 7); g.fill(); g.fillStyle = '#3e9a5a'; g.beginPath(); g.ellipse(24, 44, 9, 12, .4, 0, 7); g.fill(); g.beginPath(); g.ellipse(42, 58, 8, 6, 0, 0, 7); g.fill(); g.strokeStyle = '#c9a24b'; g.lineWidth = 2; g.beginPath(); g.arc(32, 50, 29, -2.2, 1.2); g.stroke(); px(g, 20, 36, 8, 4, 'rgba(255,255,255,.35)'); }
    if (kind === 'rack') { px(g, 12, 20, 40, 70, '#3a2412'); px(g, 12, 20, 40, 3, '#c9a24b'); for (var rr = 0; rr < 3; rr++) { var cc = ['#d9376e', '#2a7ab8', '#e8a020'][rr]; for (var q = 0; q < 3; q++) { px(g, 15 + q * 12, 28 + rr * 21, 10, 17, cc); px(g, 15 + q * 12, 28 + rr * 21, 10, 3, 'rgba(255,255,255,.4)'); } } }
    if (kind === 'chair') { px(g, 20, 50, 24, 4, '#6a717b'); px(g, 20, 26, 24, 22, '#5a606a'); px(g, 20, 26, 24, 2, '#8a929c'); px(g, 22, 54, 2, 36, '#444a52'); px(g, 40, 54, 2, 36, '#444a52'); px(g, 22, 28, 3, 22, '#3a3f46'); }
    if (kind === 'folder') { px(g, 8, 78, 48, 12, '#d8bd82'); px(g, 8, 75, 24, 4, '#c9a864'); px(g, 12, 84, 40, 1.5, '#8a6a30'); px(g, 44, 80, 7, 7, '#ff7ac0'); px(g, 12, 80, 14, 2, '#6b4a1a'); }
    if (kind === 'cup') { px(g, 26, 72, 12, 18, '#e9e4d4'); px(g, 37, 76, 5, 8, '#e9e4d4'); px(g, 28, 74, 8, 3, '#3a2214'); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(30, 70); g.quadraticCurveTo(26, 62, 31, 56); g.moveTo(35, 70); g.quadraticCurveTo(39, 62, 34, 54); g.stroke(); }
    if (kind === 'hanglamp') { g.clearRect(0, 0, 64, 96); px(g, 31, 0, 2, 34, '#15151a'); g.fillStyle = '#3a3f48'; g.beginPath(); g.moveTo(10, 62); g.lineTo(54, 62); g.lineTo(42, 34); g.lineTo(22, 34); g.closePath(); g.fill(); g.fillStyle = '#575e69'; g.fillRect(22, 34, 20, 3); var rg2 = g.createRadialGradient(32, 66, 1, 32, 66, 22); rg2.addColorStop(0, 'rgba(255,240,190,1)'); rg2.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = rg2; g.beginPath(); g.arc(32, 66, 22, 0, 7); g.fill(); g.fillStyle = '#fff6d0'; g.beginPath(); g.ellipse(32, 62, 11, 3.4, 0, 0, 7); g.fill(); }
    if (kind === 'rabbit') { g.fillStyle = '#f4f4f6'; g.beginPath(); g.ellipse(32, 72, 13, 16, 0, 0, 7); g.fill(); g.beginPath(); g.arc(32, 50, 9, 0, 7); g.fill(); g.beginPath(); g.ellipse(27, 32, 3.2, 11, -.12, 0, 7); g.fill(); g.beginPath(); g.ellipse(37, 32, 3.2, 11, .12, 0, 7); g.fill(); g.fillStyle = '#e8a0b0'; g.beginPath(); g.ellipse(27, 33, 1.5, 8, -.12, 0, 7); g.fill(); g.beginPath(); g.ellipse(37, 33, 1.5, 8, .12, 0, 7); g.fill(); g.fillStyle = '#8c1f2c'; g.fillRect(21, 66, 22, 16); g.fillStyle = '#d9b24a'; g.fillRect(31, 68, 2, 12); g.fillStyle = '#111'; g.fillRect(28, 49, 2, 2.5); g.fillRect(35, 49, 2, 2.5); g.fillStyle = '#f4f4f6'; g.beginPath(); g.ellipse(22, 86, 6, 3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(42, 86, 6, 3, 0, 0, 7); g.fill(); g.fillStyle = '#e8a0b0'; g.fillRect(31, 54, 2, 1.5); }
    g.save(); g.globalCompositeOperation = 'source-atop'; var q1 = g.createLinearGradient(0, 0, 64, 0); q1.addColorStop(0, 'rgba(0,0,0,.3)'); q1.addColorStop(.5, 'rgba(255,255,255,.04)'); q1.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = q1; g.fillRect(0, 0, 64, 96); g.restore();
    return pack(c, 128, 192);
  }

  /* ---------- game data ---------- */
  var SPECS = {
    land: { at: [44.5, 9.8], o: { coat: '#6a5c3e', hat: 'fedora', hatc: '#3a3328', shades: 1, hair: '#241812' } },
    cruise: { at: [51.5, 9.8], o: { coat: '#24407a', hat: 'cap', hatc: '#f4f0e0', skin: '#8a5a3a', hair: '#111' } },
    vrbo: { at: [44.5, 15.4], o: { coat: '#4f8a5b', hat: 'beanie', hatc: '#c9553d', glasses: 1, skin: '#f0c8a0', hair: '#7a4a24', tie: '#e8c766' } },
    flights: { at: [51.5, 15.4], o: { coat: '#4e555f', hat: 'headset', shades: 1, skin: '#c88a5c', hair: '#111' } },
    fun: { at: [46.2, 13.0], o: { coat: '#6a2a7a', hat: 'top', skin: '#f0c8a0', hair: '#2a1d14', tie: '#ffd34a' } },
    tours: { at: [49.8, 13.0], o: { coat: '#8a6a3a', hat: 'safari', hatc: '#c9b27a', camera: 1, skin: '#c9926a', hair: '#2a1d14' } },
    sam: { at: [50.8, 21.8], o: { coat: '#15171d', pants: '#15171d', suit: 1, long: 0, helmet: 'moto', gloves: '#0a0a0d', tie: '#d9b24a', bag: '#2a2d36' } }
  };
  var GUESTQ = ['Lovely lobby. I still do not trust that rabbit.', 'I am just waiting for my plus-one. And the elevator.', 'Shh. Someone is listening. Probably the plant.', 'I came for the sofa. I stayed for the intrigue.', 'Ask the badge-wearers. They actually know things.', 'My cover story is that I am a tourist. It is going well.', 'The bar is behind the rabbit. You did not hear that from me.', 'I heard the arcade cabinet remembers your high score. Creepy.'];
  var TOPICS = [['cruise', /cruise|cruising|\bship\b|ocean liner|river boat|sail|norwegian|royal caribbean|carnival|ncl\b/i], ['vrbo', /rental|vrbo|airbnb|\bhouse\b|condo|cabin|villa|vacation home|beach house/i], ['flights', /flight|\bfly\b|flying|airline|airport|\bfare|layover|\bplane\b/i], ['fun', /theme park|\bpark\b|disney|universal|attraction|water park|\bshow\b|tickets?\b/i], ['tours', /\btour|excursion|shore|guided|day trip|sightsee/i], ['land', /hotel|resort|all.?inclusive|sandals|\bsuite\b|\bstay\b|beach resort|honeymoon/i]];
  var STOP = ['what', 'with', 'that', 'this', 'does', 'have', 'from', 'your', 'about', 'there', 'would', 'could', 'should', 'will', 'when', 'where', 'which', 'they', 'them', 'been', 'into', 'than', 'then', 'some', 'tell', 'need', 'want', 'know'];
  function words(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3 && STOP.indexOf(w) < 0; }); }

  /* ---------- html ---------- */
  function html() {
    return '<section class="fp" data-fp-root><h1>The lobby</h1>' +
      '<div class="fp-lead fp-term" data-fp-type aria-label="To book travel, visit reception. To shop, visit the shop. For all the latest, visit the rabbit hole or the arcade. Enjoy."><span class="fp-tt"></span><i class="fp-cur"></i></div>' +
      '<div class="fp-stage" tabindex="0" aria-label="First-person view of a hotel lobby. Use W A S D or the arrow keys to move, E to speak.">' +
      '<canvas class="fp-gl"></canvas><canvas class="fp-cv" width="768" height="432"></canvas><canvas class="fp-ov"></canvas>' +
      '<div class="fp-vig"></div><div class="fp-scan"></div>' +
      '<div class="fp-tag">SECRET AGENT // LOBBY</div><canvas class="fp-map" width="132" height="96"></canvas>' +
      '<div class="fp-cross"></div><div class="fp-tgt" aria-live="polite"></div><div class="fp-toast" aria-live="polite"></div>' +
      '<div class="fp-talk" hidden><div class="fp-who"></div><div class="fp-say" aria-live="polite"></div><div class="fp-btns"></div>' +
      '<form class="fp-ask" autocomplete="off"><input type="text" maxlength="240" placeholder="Say something…" aria-label="Say something"><button type="submit">Speak</button><button type="button" class="fp-leave">Leave</button></form></div>' +
      '<div class="fp-fade"></div><canvas class="fp-car" width="576" height="324" hidden></canvas><button type="button" class="fp-skip" hidden>Skip the ride</button>' +
      '<div class="fp-start"><div><b>Click or tap to step inside</b><span>WASD / arrows to move · drag to look · E or click to speak</span></div></div>' +
      '</div>' +
      '<div class="fp-pad" aria-label="On-screen controls"><button type="button" data-k="tl">◀</button><button type="button" data-k="f">▲</button><button type="button" data-k="b">▼</button><button type="button" data-k="tr">▶</button><button type="button" data-k="talk" class="fp-talkb">SPEAK</button></div>' +
      '<p class="fp-keys">Move: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or arrows · Turn: drag the view or <kbd>←</kbd><kbd>→</kbd> · Speak / use: <kbd>E</kbd> or click · Close: <kbd>Esc</kbd></p>' +
      '<nav class="fp-dir" aria-label="Skip the walk: go straight to a person or place"><b>Skip the walk:</b> <a href="#quiz">Find your match</a><a href="#bar" data-rabbit>The White Rabbit</a><a href="#games">Arcade</a><a href="#room-land">Hotels</a><a href="#room-cruise">Cruises</a><a href="#room-vrbo">Rentals</a><a href="#room-flights">Flights</a><a href="#room-fun">Parks</a><a href="#room-tours">Tours</a><a href="#room-sam">Secret Agent</a></nav></section>';
  }

  /* ---------- mount ---------- */
  function mount(el) {
    var root_ = el.querySelector('[data-fp-root]'); if (!root_ || root_.__fp) { return; } root_.__fp = 1;
    var stage = root_.querySelector('.fp-stage'), cvs = root_.querySelector('.fp-cv'), mm = root_.querySelector('.fp-map'), tgtEl = root_.querySelector('.fp-tgt'), toastEl = root_.querySelector('.fp-toast'),
      talk = root_.querySelector('.fp-talk'), whoEl = root_.querySelector('.fp-who'), sayEl = root_.querySelector('.fp-say'), btnsEl = root_.querySelector('.fp-btns'), askF = root_.querySelector('.fp-ask'), askI = askF.querySelector('input'), startEl = root_.querySelector('.fp-start'), pad = root_.querySelector('.fp-pad');
    var tt = root_.querySelector('.fp-tt'); if (tt) { var TXT = 'To book travel, visit reception.\nTo shop, visit the shop.\nFor all the latest, visit the rabbit hole or the arcade.\nEnjoy.', ti = 0, redu = false; try { redu = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { } if (redu) { tt.textContent = TXT; } else { var tmr = setInterval(function () { if (!document.body.contains(tt)) { clearInterval(tmr); return; } ti++; tt.textContent = TXT.slice(0, ti); if (ti >= TXT.length) { clearInterval(tmr); } }, 55); } }
    var glcv = root_.querySelector('.fp-gl'), glOK = !!(root.FPGL && glcv && !/[?&]nogl\b/.test(location.search) && root.FPGL.supported(glcv));
    var WH = 1.75, narrow = stage.clientWidth < 600, W = narrow ? 576 : 960, H = narrow ? 432 : 540, PL = .66 * (W / H) / (4 / 3);
    var GW = W, GH = H; if (glOK) { W = narrow ? 288 : 384; H = narrow ? 216 : 216; PL = .66 * (GW / GH) / (4 / 3); }
    if (narrow) { stage.classList.add('nw'); } cvs.width = W; cvs.height = H;
    var ov = root_.querySelector('.fp-ov'), og = ov.getContext('2d');
    var g = cvs.getContext('2d'), img = g.createImageData(W, H), buf = new Uint32Array(img.data.buffer), zbuf = new Float32Array(W), wallCell = new Int16Array(W), wallDist = new Float32Array(W), wallTop = new Float32Array(W), lowTop = new Float32Array(W), lowDist = new Float32Array(W), LOWT = { 4: 1, 28: 1 };
    function realloc() { cvs.width = W; cvs.height = H; img = g.createImageData(W, H); buf = new Uint32Array(img.data.buffer); zbuf = new Float32Array(W); wallCell = new Int16Array(W); wallDist = new Float32Array(W); wallTop = new Float32Array(W); lowTop = new Float32Array(W); lowDist = new Float32Array(W); }
    if (!TEX) { TEX = buildTex(); }
    var T = TEX;

    var SIGNS_ = [{ x: 47.5 + 0, y: 2.0, z: 1.95, t: 'RECEPTION', c: '#ffd877' }, { x: 42.9, y: 4.0, z: 1.55, t: 'CASINO', c: '#ffd877' }, { x: 42.9, y: 12.0, z: 1.55, t: 'THE RABBIT HOLE', c: '#ff8ac6' }, { x: 42.9, y: 20.0, z: 1.55, t: 'ARCADE', c: '#7ff0ff' }, { x: 53.1, y: 4.0, z: 1.55, t: 'ELEVATORS', c: '#7ff0ff' }, { x: 53.1, y: 12.0, z: 1.55, t: 'THE SHOP', c: '#9be07a' }, { x: 53.1, y: 20.0, z: 1.55, t: 'SPECIAL ACCESS', c: '#ff8a8a' }, { x: 47.5, y: 23.9, z: 1.3, t: 'SECRET AGENT', c: '#ffd877' }, { x: 61.0 - .05, y: 20.5, z: 1.5, t: 'SPECIAL ACCESS', c: '#ff8a8a' }, { x: 38.5, y: 8.0 - .05, z: 1.55, t: 'THE WHITE RABBIT', c: '#ff8ac6' }, { x: 34.05, y: 4.0, z: 1.5, t: 'THE CASINO', c: '#ffd877' }, { x: 58.5, y: 7.95, z: 1.4, t: 'PENTHOUSE ELEVATORS', c: '#7ff0ff' }];
    /* map */
    var map = []; for (var y = 0; y < MH; y++) { map.push(new Array(MW).fill(0)); }
    for (var x = 0; x < MW; x++) { map[0][x] = 1; map[15][x] = 1; for (var yy2 = 16; yy2 < MH; yy2++) { map[yy2][x] = 2; } }
    var DX = 23;
    for (y = 0; y < MH; y++) { map[y][0] = 2; map[y][DX] = 2; map[y][MW - 1] = 2; }
    for (y = 0; y < MH; y++) { for (x = DX + 1; x < MW - 1; x++) { map[y][x] = (y >= 5 && y <= 11) ? 0 : 2; } }
    for (x = DX; x < MW; x++) { map[4][x] = 2; map[12][x] = 2; }
    [[2, 0], [3, 0], [7, 0], [8, 0], [15, 0], [16, 0], [20, 0], [21, 0], [6, 15], [7, 15], [16, 15], [17, 15]].forEach(function (p) { map[p[1]][p[0]] = 8; });
    map[4][0] = 6; for (x = 0; x <= 6; x++) { map[4][x] = (x === 0 ? 6 : 2); map[12][x] = 2; } for (y = 4; y <= 12; y++) { map[y][6] = 2; } map[9][6] = 0; map[10][6] = 0; map[6][0] = 7; map[7][0] = 7; map[8][0] = 7; map[15][12] = 34; map[0][5] = 1; map[4][24] = 42; for (y = 17; y <= 20; y++) { for (x = 2; x <= 14; x++) { map[y][x] = 0; } map[y][1] = 36; map[y][15] = 36; } for (x = 1; x <= 15; x++) { map[21][x] = (x >= 3 && x <= 13 && x !== 8) ? 35 : 36; map[16][x] = (x >= 2 && x <= 6) ? 40 : (x === 9 || x === 11 || x === 13) ? 39 : 36; } map[21][8] = 41; for (y = 22; y <= 24; y++) { for (x = 1; x <= 15; x++) { map[y][x] = 2; } } for (y = 22; y <= 24; y++) { for (x = 4; x <= 12; x++) { map[y][x] = 0; } } for (x = 3; x <= 13; x++) { map[25][x] = 2; } map[18][1] = 7; map[19][1] = 7; map[18][15] = 36; map[19][15] = 36; map[10][DX] = 5; map[8][MW - 1] = 6; map[10][MW - 1] = 5; [[26, 4], [29, 4], [31, 12], [27, 12]].forEach(function (p) { map[p[1]][p[0]] = 8; });
    for (x = 8; x <= 15; x++) { map[3][x] = 4; } map[1][8] = 4; map[2][8] = 4; map[1][15] = 4; map[2][15] = 4; map[3][10] = 0; map[3][11] = 0; [16, 17, 18, 19, 20, 21].forEach(function (id, i) { map[0][9 + i] = id; }); for (x = 25; x <= 32; x++) { map[4][x] = 15; } map[4][28] = 22; map[4][29] = 22; for (x = 27; x <= 31; x++) { map[7][x] = 4; }
    [[6, 7], [17, 7], [6, 11], [17, 11], [6, 4], [17, 4]].forEach(function (p) { map[p[1]][p[0]] = 3; });
    /* ---- layout v2: proper shop, arcade, casino and bar rooms with wide doorways ---- */
    map[4][17] = 0; map[4][6] = 2;
    for (x = 15; x <= 22; x++) { map[6][x] = 43; } map[6][15] = 3; map[6][22] = 3; map[6][18] = 0; map[6][19] = 0; map[6][20] = 0;
    for (y = 1; y <= 5; y++) { map[y][15] = 44; } for (x = 16; x <= 22; x++) { map[0][x] = 44; }
    for (x = 17; x <= 21; x++) { map[3][x] = 4; } map[3][19] = 0;
    for (y = 8; y <= 11; y++) { map[y][6] = 0; } map[7][6] = 3; map[12][6] = 2;
    for (x = 1; x <= 5; x++) { map[4][x] = (x % 2) ? 45 : 46; } for (y = 9; y <= 11; y++) { map[y][0] = 45; } map[5][0] = 46; map[12][1] = 45; map[12][2] = 45; map[12][3] = 46; map[12][4] = 45; map[12][5] = 45;
    for (y = 1; y <= 11; y++) { for (x = 24; x <= 32; x++) { map[y][x] = 0; } }
    for (y = 1; y <= 11; y++) { map[y][33] = 36; } map[8][33] = 6; map[10][33] = 5; for (y = 1; y <= 5; y++) { map[y][23] = 36; } map[11][23] = 3; map[6][23] = 3; for (y = 7; y <= 10; y++) { map[y][23] = 0; }
    for (x = 24; x <= 32; x++) { map[0][x] = 36; } for (x = 26; x <= 30; x++) { map[0][x] = 42; }
    for (x = 24; x <= 33; x++) { map[12][x] = 2; } for (x = 25; x <= 32; x++) { map[12][x] = (x === 28 || x === 29) ? 22 : 15; }
    for (x = 26; x <= 31; x++) { map[9][x] = 4; }
    for (x = 24; x <= 32; x++) { map[6][x] = 36; } map[6][27] = 0; map[6][28] = 0; map[6][29] = 0; map[6][26] = 3; map[6][30] = 3;
    /* special access: the keypad door sits beside the reception desk */
    map[15][12] = 1; map[2][8] = 34; map[4][6] = 0;

    /* ---- LOBBY v3: one long central lobby (reception at the far end) with three square rooms down each side ---- */
    var OX = 34;
    for (y = 0; y < 15; y++) { for (x = 0; x < MW; x++) { map[y][x] = 2; } }
    for (y = 0; y < MH; y++) { for (x = 34; x < MW; x++) { map[y][x] = 2; } }
    function W3(lx, ly, v) { map[ly][OX + lx] = v; }
    function carve(x0, y0, x1, y1) { for (var yy = y0; yy <= y1; yy++) { for (var xx = x0; xx <= x1; xx++) { W3(xx, yy, 0); } } }
    carve(9, 1, 18, 23);
    [[1, 1], [1, 9], [1, 17], [20, 1], [20, 9], [20, 17]].forEach(function (r) { carve(r[0], r[1], r[0] + 6, r[1] + 6); });
    /* lobby-facing walls (x=8 and x=19): wallpaper, with a three-wide doorway into every room */
    for (y = 0; y <= 24; y++) { W3(8, y, 36); W3(19, y, 36); }
    for (y = 0; y <= 24; y += 8) { W3(8, y, 3); W3(19, y, 3); }
    [[3, 4, 5], [11, 12, 13], [19, 20, 21]].forEach(function (r) { r.forEach(function (yy) { W3(8, yy, 0); W3(19, yy, 0); }); });
    /* facades seen from the lobby */
    [9, 10, 14, 15].forEach(function (yy) { W3(19, yy, 43); W3(8, yy, 36); }); [17, 18, 22, 23].forEach(function (yy) { W3(8, yy, 46); W3(19, yy, 2); });
    /* room dividers and outer shell */
    for (x = 0; x <= 27; x++) { W3(x, 0, 2); W3(x, 24, 2); }
    for (y = 0; y <= 24; y++) { W3(0, y, 2); W3(27, y, 2); }
    for (x = 1; x <= 7; x++) { W3(x, 8, 36); W3(x, 16, 36); } for (x = 20; x <= 26; x++) { W3(x, 8, 36); W3(x, 16, 36); }
    /* south wall of the lobby: city windows either side of the doors */
    for (x = 9; x <= 18; x++) { W3(x, 24, (x === 9 || x === 10 || x === 17 || x === 18) ? 35 : 36); }
    /* reception back wall: cabinets and keys */
    for (x = 9; x <= 18; x++) { W3(x, 0, 1); } [16, 17, 18, 19, 20, 21].forEach(function (id, i) { W3(11 + i, 0, id); });
    /* reception desk: a low U-shaped counter */
    for (x = 11; x <= 16; x++) { W3(x, 5, 4); } W3(11, 4, 4); W3(11, 3, 4); W3(16, 4, 4); W3(16, 3, 4);
    /* pillars flank the cross-halls */
    [[10, 8], [17, 8], [10, 16], [17, 16]].forEach(function (p) { W3(p[0], p[1], 3); });
    /* ARCADE (front left): cabinet walls and neon */
    for (y = 17; y <= 23; y++) { W3(0, y, (y % 2) ? 45 : 46); } for (x = 1; x <= 7; x++) { W3(x, 24, (x % 2) ? 45 : 46); W3(x, 16, (x % 2) ? 46 : 45); }
    /* RABBIT HOLE (centre left): the bar, back shelves, the neon rabbit door */
    for (y = 10; y <= 14; y++) { W3(0, y, 15); W3(4, y, 4); } W3(0, 12, 22); W3(3, 8, 6); W3(4, 8, 5); W3(5, 8, 6); W3(0, 9, 36); W3(0, 15, 36);
    /* CASINO (back left): the red-seven marquee door and damask */
    for (y = 3; y <= 5; y++) { W3(0, y, 42); }
    /* ELEVATORS (back right): three brass cars */
    W3(27, 2, 7); W3(27, 4, 7); W3(27, 6, 7); W3(27, 3, 8); W3(27, 5, 8); for (y = 1; y <= 7; y++) { if (y !== 2 && y !== 3 && y !== 4 && y !== 5 && y !== 6) { W3(27, y, 3); } }
    /* SHOP (centre right): shelves on three walls and a counter */
    for (y = 9; y <= 15; y++) { W3(27, y, 44); } for (y = 10; y <= 14; y++) { W3(23, y, 4); }
    /* SPECIAL ACCESS (front right): the steel keypad door at the back */
    for (y = 19; y <= 21; y++) { W3(27, y, 34); }
    /* floors */
    var FL = new Uint8Array(MW * MH);
    for (y = 0; y < MH; y++) { for (x = 34; x < MW; x++) { var lx = x - OX; FL[y * MW + x] = (lx >= 12 && lx <= 15 && y >= 6 && y <= 23) ? 13 : ((x + y) & 1) ? 12 : 11; } }
    function fillFL(x0, y0, x1, y1, id) { for (var yy = y0; yy <= y1; yy++) { for (var xx = x0; xx <= x1; xx++) { FL[yy * MW + OX + xx] = id; } } }
    fillFL(1, 1, 7, 7, 48); fillFL(1, 9, 7, 15, 49); fillFL(1, 17, 7, 23, 47); fillFL(20, 9, 26, 15, 38); fillFL(20, 17, 26, 23, 27);
    /* the doorway thresholds take the room floor */
    fillFL(8, 3, 8, 5, 48); fillFL(8, 11, 8, 13, 49); fillFL(8, 19, 8, 21, 47); fillFL(19, 11, 19, 13, 38); fillFL(19, 19, 19, 21, 27);

    function cellAt(cx, cy) { return (cx < 0 || cy < 0 || cx >= MW || cy >= MH) ? 1 : map[cy | 0][cx | 0]; }

    /* things */
    var things = [], protos = {};
    var inRoom = false, seq = null, RM = { key: '', lamp: 0, rt: 0, mirT: 6, peek: 0, peekT: 0, caught: 0, done: {} }, LAMPS = [[28.5, 17.4], [25.4, 17.0], [31.3, 17.9]];
    function addThing(t) { things.push(t); return t; }
    function sprFor(key, o) { return protos[key] || (protos[key] = personSprite(o)); }
    var SPEC = (root.Lobby && root.Lobby.SPEC) || {};

    /* ---- v3 things ---- */
    function Q(lx, ly) { return [OX + lx, ly]; }
    var recepPos = Q(14.0, 3.7);
    addThing({ id: 'recep', kind: 'recep', name: 'Marisol', sub: 'Reception', x: recepPos[0], y: recepPos[1], uw: .56, uh: .84, spr: sprFor('recep', { coat: '#1c2a3e', hair: '#3a2214', bun: 1, pearls: 1, skin: '#e8b890', long: 0, tie: '#d9376e', skirt: '#1c2a3e', pants: '#1c2a3e' }), solid: .4, tag: 'RECEPTION', col: '#ff9ac0' });
    Object.keys(SPECS).forEach(function (k) { var S = SPEC[k] || { name: k, tag: k.toUpperCase() }, d = SPECS[k]; addThing({ id: k, kind: 'spec', key: k, name: S.name, sub: S.field || '', tag: S.tag, x: d.at[0], y: d.at[1], uw: .56, uh: .82, spr: sprFor(k, d.o), solid: .32, col: '#ffd34a', sway: Math.random() * 6 }); });
    var GCOL = ['#4a3a3a', '#3a4a4a', '#4a4a3a', '#3a3a52', '#52413a', '#2f4a40'];
    [[11.2, 7.0, 16.8, 7.0], [11.5, 17.0, 16.5, 17.0], [11.6, 19.2, 16.4, 19.2], [10.4, 12.0, 17.6, 12.0], [10.6, 9.0, 10.6, 15.0], [17.4, 18.0, 17.4, 14.0]].forEach(function (w, i) {
      var a = Q(w[0], w[1]), b = Q(w[2], w[3]); addThing({ id: 'g' + i, kind: 'guest', name: 'Guest', sub: 'Just a guest', x: a[0], y: a[1], wp: [[a[0], a[1]], [b[0], b[1]]], wi: 0, uw: .56, uh: .82, spr: sprFor('g' + i, { coat: GCOL[i % 6], hat: i % 2 ? 'fedora' : null, hatc: '#25252b', skin: ['#e8b890', '#c88a5c', '#8a5a3a', '#f0c8a0'][i % 4], hair: ['#241812', '#7a4a24', '#111', '#c9b27a'][i % 4], shades: i % 3 === 0 ? 1 : 0, bag: i % 2 ? null : '#4a3a2a' }), solid: .3, walk: 1, spd: .35 + (i % 3) * .08, ph: i * 1.3 });
    });
    /* props: plants, lamps, sofas in the lobby */
    [[9.6, 1.6], [18.4, 1.6], [9.6, 22.4], [18.4, 22.4], [10.4, 6.4], [17.6, 6.4], [9.6, 8.6], [18.4, 8.6], [9.6, 16.6], [18.4, 16.6]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'p' + i, kind: 'prop', x: q[0], y: q[1], uw: .7, uh: .78, spr: propSprite('plant'), solid: .26 }); });
    [[10.0, 3.0], [18.0, 3.0], [9.6, 12.0], [18.4, 12.0], [9.6, 20.0], [18.4, 20.0]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'l' + i, kind: 'prop', x: q[0], y: q[1], uw: .45, uh: .8, spr: propSprite('lamp'), solid: .18 }); });
    [[11.4, 22.2], [16.6, 22.2]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 's' + i, kind: 'prop', x: q[0], y: q[1], uw: 1.3, uh: .6, spr: propSprite('sofa'), solid: .55 }); });
    var gq = Q(13.4, 4.4); addThing({ id: 'globe', kind: 'prop', x: gq[0], y: gq[1], uw: .42, uh: .5, lift: .46, spr: propSprite('globe'), solid: 0 });
    var rq = Q(14.6, 4.4); addThing({ id: 'rack', kind: 'prop', x: rq[0], y: rq[1], uw: .42, uh: .56, lift: .46, spr: propSprite('rack'), solid: 0 });
    /* arcade */
    [[1.7, 18.4], [1.7, 20.0], [1.7, 21.6], [3.2, 23.3], [5.2, 23.3], [3.6, 17.7], [5.6, 17.7], [4.4, 20.4]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: i ? 'cab' + i : 'cab', kind: 'cab', name: 'Arcade cabinet', sub: 'Press start', x: q[0], y: q[1], uw: .56, uh: .86, spr: propSprite('cab'), solid: .3, tag: 'ARCADE', col: '#7ff0ff' }); });
    var q1 = Q(6.6, 22.4); addThing({ id: 'pa0', kind: 'prop', x: q1[0], y: q1[1], uw: .7, uh: .78, spr: propSprite('plant'), solid: .26 });
    /* casino */
    for (var si = 0; si < 6; si++) { var qs = Q(1.9 + si * .98, 1.45); addThing({ id: 'slot' + (si + 1), kind: 'pen', name: 'Slot machine: vacation match', sub: 'Casino', x: qs[0], y: qs[1], uw: .8, uh: 1, spr: propSprite('slot'), solid: .3 }); }
    var qf = Q(3.0, 3.6); addThing({ id: 'felt', kind: 'pen', name: 'Card table: blackjack and poker', sub: 'Casino', x: qf[0], y: qf[1], uw: 1.3, uh: 1, spr: propSprite('felt'), solid: .45 });
    var qf2 = Q(3.0, 6.0); addThing({ id: 'felt2', kind: 'pen', name: 'Card table: blackjack', sub: 'Casino', x: qf2[0], y: qf2[1], uw: 1.3, uh: 1, spr: propSprite('felt'), solid: .45 });
    var qu = Q(5.6, 3.3); addThing({ id: 'uno', kind: 'pen', name: 'Uno table', sub: 'Casino', x: qu[0], y: qu[1], uw: 1.3, uh: 1, spr: propSprite('felt'), solid: .45 });
    [[1.8, 4.4], [4.2, 4.5], [4.2, 6.2], [4.2, 2.6], [6.9, 4.3], [1.8, 6.8]].forEach(function (c, i) { var q = Q(c[0], c[1]); addThing({ id: 'cc' + i, kind: 'prop', x: q[0], y: q[1], uw: .5, uh: .5, spr: propSprite('chair'), solid: 0 }); });
    /* rabbit hole bar */
    var bq = Q(2.4, 12.0); addThing({ id: 'bart', kind: 'bar', name: 'The Bartender', sub: 'The Rabbit Hole', x: bq[0], y: bq[1], uw: .56, uh: .84, spr: sprFor('bart', { coat: '#efeadc', hair: '#c9b27a', skin: '#e8b890', tie: '#e0457f', long: 0, pants: '#e8e2d2', skirt: '#e8e2d2', hat: 'tophat', shades: 1, suit: 1 }), solid: .4, tag: 'BAR', col: '#ff9ac0' });
    ['#ce2434', '#2460d6', '#f8d41c', '#14b0dc', '#d42896', '#dfeaf0', '#e08a20'].forEach(function (c, i) { var q = Q(4.5, 10.3 + i * .5); addThing({ id: 'bt' + i, kind: 'prop', x: q[0], y: q[1], uw: .2, uh: .5, lift: .46, spr: (protos['b' + c] || (protos['b' + c] = propSprite('bottle:' + c))), solid: 0, c: c }); });
    var gl_ = Q(4.5, 13.9); addThing({ id: 'glass', kind: 'prop', x: gl_[0], y: gl_[1], uw: .2, uh: .3, lift: .46, spr: propSprite('glass'), solid: 0 });
    [10.6, 11.6, 12.6, 13.6].forEach(function (cy, i) { var q = Q(5.6, cy); addThing({ id: 'stool' + i, kind: 'prop', x: q[0], y: q[1], uw: .42, uh: .46, spr: propSprite('chair'), solid: 0 }); });
    var cq = Q(6.2, 9.7); addThing({ id: 'coffee', kind: 'news', name: 'The coffee table', sub: 'Rabbit hole lounge', x: cq[0], y: cq[1], uw: .7, uh: .6, spr: propSprite('coffee'), solid: .3 });
    [[2.0, 9.8], [2.0, 14.4], [6.7, 14.4]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'bp' + i, kind: 'prop', x: q[0], y: q[1], uw: .7, uh: .78, spr: propSprite('plant'), solid: .26 }); });
    /* shop */
    var sk = Q(24.8, 12.0); addThing({ id: 'shopk', kind: 'shop', name: 'The shopkeeper', sub: 'The shop', x: sk[0], y: sk[1], uw: .56, uh: .84, spr: sprFor('shopk', { coat: '#3a5a3a', hair: '#7a4a24', skin: '#d9a47c', tie: '#e8c766', long: 0, pants: '#2a3a2a', skirt: '#2a3a2a', hat: null, shades: 0, bag: null }), solid: .4, tag: 'SHOP', col: '#9be07a' });
    [[26.2, 9.6], [26.2, 14.4], [24.0, 9.5], [24.0, 14.5]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'shk' + i, kind: 'prop', x: q[0], y: q[1], uw: .42, uh: .56, spr: propSprite('rack'), solid: 0 }); });
    [[21.2, 9.6], [21.2, 14.4]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'sp' + i, kind: 'prop', x: q[0], y: q[1], uw: .7, uh: .78, spr: propSprite('plant'), solid: .26 }); });
    /* elevators and special access dressing */
    [[20.8, 1.6], [26.4, 1.6], [20.8, 7.4], [26.4, 7.4]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'ep' + i, kind: 'prop', x: q[0], y: q[1], uw: .7, uh: .78, spr: propSprite('plant'), solid: .26 }); });
    var eb = Q(23.5, 6.9); addThing({ id: 'ebench', kind: 'prop', x: eb[0], y: eb[1], uw: 1.3, uh: .6, spr: propSprite('sofa'), solid: .55 });
    [[20.8, 17.6], [20.8, 22.4], [26.2, 17.6], [26.2, 22.4]].forEach(function (p, i) { var q = Q(p[0], p[1]); addThing({ id: 'sa' + i, kind: 'prop', x: q[0], y: q[1], uw: .45, uh: .8, spr: propSprite('lamp'), solid: .18 }); });
    var sb_ = Q(23.5, 22.4); addThing({ id: 'sbench', kind: 'prop', x: sb_[0], y: sb_[1], uw: 1.3, uh: .6, spr: propSprite('sofa'), solid: .55 });

    var specs = things.filter(function (t) { return t.kind === 'spec'; });
    /* ---------- the interrogation room: same engine, same lobby ---------- */
    for (y = 13; y <= 21; y++) { for (x = 23; x <= 33; x++) { map[y][x] = 23; } }
    for (y = 14; y <= 20; y++) { for (x = 24; x <= 32; x++) { map[y][x] = 0; } }
    [[25, 24], [26, 24], [27, 30], [28, 24], [29, 31], [30, 24], [31, 24]].forEach(function (c) { map[13][c[0]] = c[1]; });
    map[19][33] = 26; map[17][27] = 28; map[17][28] = 28; map[17][29] = 28;
    function isIW(c) { return c === 5 || c === 6 || c === 7 || c === 4 || c === 24 || c === 26 || c === 30 || c === 31 || c === 34 || c === 35 || c === 37 || c === 41 || c === 42; }
    var WN = { 42: 'The casino', 41: 'Balcony door', 35: 'The city window', 37: 'The old television', 34: 'Special Access door', 24: 'The one-way mirror', 30: 'The one-way mirror', 31: 'The one-way mirror', 26: 'Exit door' };
    var agentO = { coat: '#0b0c12', pants: '#0b0c12', suit: 1, long: 1, shades: 1, hair: '#111', tie: '#8c1f2c', skin: '#d9a47c', bag: null };
    [[6.4, 20.2, 's20'], [9.8, 20.2, 's21']].forEach(function (p) { addThing({ id: p[2], kind: 'prop', x: p[0], y: p[1], uw: 1.3, uh: .6, spr: propSprite('sofa') }); });
    [[2.5, 20.3], [14.5, 20.3], [14.5, 17.4]].forEach(function (p, i) { addThing({ id: 'l2' + i, kind: 'prop', x: p[0], y: p[1], uw: .4, uh: .8, spr: propSprite('lamp') }); });
    addThing({ id: 'pp0', kind: 'prop', x: 3.6, y: 20.4, uw: .5, uh: .8, spr: propSprite('plant') });
    addThing({ id: 'fridge', kind: 'pen', name: 'The steel fridge', sub: 'Penthouse kitchen', x: 2.7, y: 17.5, uw: .8, uh: 1, spr: propSprite('fridge') });
    addThing({ id: 'stove', kind: 'pen', name: 'The brass-hooded stove', sub: 'Penthouse kitchen', x: 4.3, y: 17.5, uw: 1.2, uh: .95, spr: propSprite('stove') });
    addThing({ id: 'tv', kind: 'pen', name: 'The old television', sub: 'Rabbit hole TV', x: 14.3, y: 18.5, uw: 1.2, uh: 1.3, spr: propSprite('tv') });
    addThing({ id: 'piano', kind: 'pen', name: 'The grand piano', sub: 'Three octaves', x: 12.3, y: 19.4, uw: 1.7, uh: 1, spr: propSprite('piano') });
    var xa1 = addThing({ id: 'xa1', kind: 'agent', name: 'Agent', sub: 'Extraction', x: 1.6, y: 7.0, uw: .56, uh: .86, spr: sprFor('xa1', agentO), hide: true });
    var xa2 = addThing({ id: 'xa2', kind: 'agent', name: 'Agent', sub: 'Extraction', x: 1.6, y: 8.2, uw: .56, uh: .86, spr: sprFor('xa2', { coat: '#0b0c12', pants: '#0b0c12', suit: 1, long: 1, shades: 1, hair: '#3a2a1a', tie: '#8c1f2c', skin: '#b87f5a' }), hide: true });
    var rspec = addThing({ id: 'rspec', kind: 'rspec', name: '', sub: '', x: 28.5, y: 15.7, uw: .56, uh: .84, spr: xa1.spr, hide: true, solid: .3 });
    addThing({ id: 'rchair', kind: 'prop', x: 28.5, y: 15.1, uw: .8, uh: .8, spr: propSprite('chair'), solid: 0 });
    addThing({ id: 'rfolder', kind: 'prop', x: 28.0, y: 17.45, uw: .46, uh: .3, lift: .46, spr: propSprite('folder'), solid: 0 });
    addThing({ id: 'rcup', kind: 'prop', x: 29.1, y: 17.45, uw: .3, uh: .34, lift: .46, spr: propSprite('cup'), solid: 0 });
    var rlamp = addThing({ id: 'rlamp', kind: 'lamp', name: 'Overhead lamp', sub: 'Swings on a rail', x: LAMPS[0][0], y: LAMPS[0][1], uw: .8, uh: .74, lift: 1.0, spr: propSprite('hanglamp'), solid: 0 });
    var rrab = addThing({ id: 'rrab', kind: 'rabbit', name: 'The white rabbit', sub: 'Waistcoat, pocket watch', x: 32.3, y: 18.4, uw: .46, uh: .66, spr: propSprite('rabbit'), hide: true, solid: 0 });
    [[24.6, 20.5], [32.4, 14.6]].forEach(function (p, i) { addThing({ id: 'rp' + i, kind: 'prop', x: p[0], y: p[1], uw: .6, uh: .6, spr: propSprite('chair'), solid: .2 }); });
    SIGNS_.push({ x: 33 - .05, y: 19.5, z: 1.34, t: 'EXIT', c: '#ff6a6a' }); SIGNS_.push({ x: 28.5, y: 13.06, z: 1.5, t: 'INTERROGATION', c: '#ff8a8a' });
    function setPeek(on) { RM.peek = on; T[30] = on ? T[32] : T[24]; T[31] = on ? T[33] : T[24]; }
    setPeek(0);


    /* lightmap: warm lamp pools, ceiling lights, window moonlight and the neon rabbit */
    var LR = 8, LWd = MW * LR, LHt = MH * LR, LMr = new Float32Array(LWd * LHt), LMg = new Float32Array(LWd * LHt), LMb = new Float32Array(LWd * LHt), LMs = new Float32Array(LWd * LHt);
    var srcBase = null, bakeRoom = null, GLR = null;
    function bake() {
      var src = srcBase ? srcBase.slice() : [], first = !srcBase; if (first) { things.forEach(function (t) { if (/^l\d/.test(t.id)) { src.push([t.x, t.y, 1.5, 5.2, 1, .8, .55]); } });
      for (var cy = 1; cy < MH; cy += 3) { for (var cx = 34; cx < MW; cx += 3) { if (map[cy][cx] === 0) { src.push([cx + .5, cy + .5, .75, 4.3, 1, .88, .66]); } } }
      /* v3 rooms: each gets its own coloured light */
      [[38, 4.5, 1.4, 6, 1, .72, .4], [38, 2.0, .9, 4, 1, .25, .35], [38.5, 12, 1.5, 6, 1, .3, .65], [37.5, 12, .8, 4, .5, .3, 1], [38, 20.5, 1.5, 6, .3, .8, 1], [36, 20.5, .9, 4, 1, .2, .8], [56, 12, 1.3, 6, 1, .9, .62], [56.5, 4.5, 1.0, 5, 1, .8, .5], [56, 20.5, 1.1, 6, 1, .15, .15], [60, 20.5, 1.0, 4, 1, .2, .2], [48, 3.2, 1.5, 6, 1, .86, .6], [48, 23, 1.0, 5, .6, .7, 1]].forEach(function (z) { src.push([z[0] + (z[0] > 0 ? 0 : 0) + (z[0] < 34 ? 0 : 0), z[1], z[2], z[3], z[4], z[5], z[6]]); });
      src.push([8, 20.8, 1.6, 8, .4, .5, 1]); src.push([3.6, 18, .9, 4, 1, .9, .7]); src.push([14.2, 18.5, 1.2, 4, .3, .9, .9]); src.push([8, 19, .8, 6, 1, .78, .5]); 
      for (var y = 0; y < MH; y++) { for (var x = 0; x < MW; x++) { if (map[y][x] === 8) { src.push([x + .5, y + .5, .8, 4.2, .55, .7, 1]); } } } srcBase = src.slice(); }
      src.push([28.5, 17.4, .5, 6, .5, .62, .8]); src.push([24.4, 19.6, .4, 3, .6, .7, .9]); var LP = LAMPS[RM.lamp]; src.push([LP[0], LP[1], 1.25, 3.4, 1, .84, .5]);
      for (var j = 0; j < LHt; j++) { for (var i = 0; i < LWd; i++) { var wx = (i + .5) / LR, wy = (j + .5) / LR, r = .16, g2 = .15, b = .19, sp = 0; for (var q = 0; q < src.length; q++) { var S = src[q], d = Math.hypot(wx - S[0], wy - S[1]); if (d < S[3]) { var f = 1 - d / S[3]; f = f * f * S[2]; r += f * S[4]; g2 += f * S[5]; b += f * S[6]; sp += f * f * .35; } } var k = j * LWd + i; LMr[k] = Math.min(1.5, r); LMg[k] = Math.min(1.5, g2); LMb[k] = Math.min(1.5, b); LMs[k] = Math.min(.5, sp); } }
      if (GLR) { GLR.setLM(); }
    }

    /* player */
    bake();
    function floorIdAt(cx, cy) { if (cx >= 34) { return FL[cy * MW + cx] || 11; } if (cx + .5 > 23 && cy + .5 > 13) { return 27; } if (cy + .5 > 16 && cx + .5 < 15.6) { return 38; } return ((cx + cy) & 1) ? 12 : 11; }
    if (glOK) {
      try {
        GLR = root.FPGL.create(glcv, { map: map, MW: MW, MH: MH, TS: TS, T: T, WH: WH, PL: PL, LOWT: LOWT, floorId: floorIdAt,
          lampCell: function (cx, cy) { return ((cx % 3 + 3) % 3 === 1) && ((cy % 3 + 3) % 3 === 1) && !(cx > 23 && cx < 34 && cy > 13); },
          gloss: { 11: .72, 12: .72, 13: .06, 38: .4, 27: .16, 47: .14, 48: .05, 49: .45 },
          LM: { w: LWd, h: LHt, r: LMr, g: LMg, b: LMb, s: LMs },
          extras: function () { var y = .003, q = [{ p0: [4.6, y, 17.4], p1: [11.4, y, 17.4], p2: [11.4, y, 19.8], p3: [4.6, y, 19.8], layer: 13, gloss: .05 }], bc = [.8, .3, .17], e = .22; q.push({ p0: [4.6, y + .001, 17.4], p1: [11.4, y + .001, 17.4], p2: [11.4, y + .001, 17.4 + e], p3: [4.6, y + .001, 17.4 + e], col: bc, gloss: .2 }, { p0: [4.6, y + .001, 19.8 - e], p1: [11.4, y + .001, 19.8 - e], p2: [11.4, y + .001, 19.8], p3: [4.6, y + .001, 19.8], col: bc, gloss: .2 }, { p0: [4.6, y + .001, 17.4], p1: [4.6 + e, y + .001, 17.4], p2: [4.6 + e, y + .001, 19.8], p3: [4.6, y + .001, 19.8], col: bc, gloss: .2 }, { p0: [11.4 - e, y + .001, 17.4], p1: [11.4, y + .001, 17.4], p2: [11.4, y + .001, 19.8], p3: [11.4 - e, y + .001, 19.8], col: bc, gloss: .2 }); return q; } });
      } catch (e) { GLR = null; try { console.warn('3D renderer unavailable, using the classic one', e); } catch (e2) { } }
      if (GLR) { stage.classList.add('fp-glon'); } else { glOK = false; W = narrow ? 576 : 960; H = narrow ? 432 : 540; PL = .66 * (W / H) / (4 / 3); realloc(); }
    }
    var P = { x: 48.0, y: 21.4, a: -Math.PI / 2 }, engaged = 1, xfer = 0, armT = 2.5, saveT = 0;
    try { var sv = JSON.parse(sessionStorage.getItem('fpPos') || 'null'); if (sv && Date.now() - sv.t < 1200000 && isFinite(sv.x) && !blocked(sv.x, sv.y)) { P.x = sv.x; P.y = sv.y; P.a = sv.a; } } catch (e) { }
    var _P0 = P, keys = {}, turnTo = null, talking = null, started = false, alive = true, tgt = null, lastT = 0, T0 = 0, toastT = 0, typeTimer = null;
    function toast(t, d) { toastEl.textContent = t; toastEl.classList.add('on'); toastT = d || 2.4; }

    /* collision */
    function blocked(nx, ny) {
      if (cellAt(nx - .22, ny - .22) || cellAt(nx + .22, ny - .22) || cellAt(nx - .22, ny + .22) || cellAt(nx + .22, ny + .22)) { return true; }
      for (var i = 0; i < things.length; i++) { var t = things[i]; if (!t.solid || t.hide) { continue; } var dx = nx - t.x, dy = ny - t.y; if (dx * dx + dy * dy < (t.solid + .16) * (t.solid + .16)) { return true; } }
      return false;
    }

    window.__fp = { P: P, blocked: blocked, map: map, things: things, ext: function (k) { return startExtraction(k); }, RM: RM };
    /* ---------- render ---------- */
    function shadeK(d) { var s = 1.05 - d * .04; return s < .3 ? .3 : s > 1 ? 1 : s; }
    var order = [], bl = null, bg_ = null;
    var glList = [];
    function glFrame(t, dirX, dirY) {
      var dpr = Math.min(root.devicePixelRatio || 1, 1.5), gw = Math.max(320, Math.min(1600, Math.round(stage.clientWidth * dpr))), gh = Math.round(gw * GH / GW);
      if (glcv.width !== gw || glcv.height !== gh) { glcv.width = gw; glcv.height = gh; }
      glList.length = 0;
      for (var i = 0; i < things.length; i++) {
        var th = things[i]; if (th.hide || !th.spr) { continue; } var dd = (th.x - P.x) * dirX + (th.y - P.y) * dirY; if (dd < .12) { continue; }
        var bob = th.kind === 'spec' ? Math.sin(t * 1.6 + th.sway) * .6 : th.walk ? Math.abs(Math.sin(t * 6 + th.ph)) * .8 : 0;
        glList.push({ x: th.x, y: th.y, uw: th.uw, uh: th.uh, lift: th.lift || 0, bobY: bob * dd / H, face: th.face, spr: th.spr, depth: dd, noShadow: th.kind === 'lamp' || th.id.indexOf('bt') === 0 });
      }
      GLR.draw({ x: P.x, y: P.y, a: P.a, t: t, things: glList });
    }
    function render(t) {
      var dirX = Math.cos(P.a), dirY = Math.sin(P.a), plX = -dirY * PL, plY = dirX * PL, hh = H >> 1, x, y;
      /* floor and ceiling */
      var dx0 = dirX - plX, dy0 = dirY - plY, dx1 = dirX + plX, dy1 = dirY + plY;
      for (y = hh + 1; y < H; y++) {
        var rp = y - hh, rd = (.5 * H) / rp, sk = shadeK(rd), stx = rd * (dx1 - dx0) / W, sty = rd * (dy1 - dy0) / W, fx = P.x + rd * dx0, fy = P.y + rd * dy0, ro = y * W, co = (H - 1 - y) * W, rdc = rd * 2 * (WH - .5), ckx = rdc * (dx1 - dx0) / W, cky = rdc * (dy1 - dy0) / W, cfx = P.x + rdc * dx0, cfy = P.y + rdc * dy0, skc = shadeK(rdc * .8);
        for (x = 0; x < W; x++, fx += stx, fy += sty, cfx += ckx, cfy += cky) {
          var ix = Math.floor(fx), iy = Math.floor(fy), u = ((fx - ix) * TS) | 0, v = ((fy - iy) * TS) | 0, col;
          var onC = fx < 34 && fy > 3.6 && fy < 14.6 && fx > 10.15 && fx < 12.85; var edge = onC && (fx < 10.4 || fx > 12.6);
          if (fx >= 34) { col = T[FL[iy * MW + ix] || 11][v * TS + u]; } else if (onC) { col = edge ? 0xff4ba2c9 : T[13][v * TS + u]; } else if (fx > 24 && fx < 33 && fy > 0 && fy < 12) { col = fy < 6 ? T[48][v * TS + u] : T[49][v * TS + u]; } else if (fx > 16 && fx < 23 && fy > 0 && fy < 6) { col = T[38][v * TS + u]; } else if (fx > 0 && fx < 6 && fy > 4 && fy < 12) { col = T[47][v * TS + u]; } else if (fx > 23 && fy > 13) { col = T[27][v * TS + u]; } else if (fy > 16 && fx < 15.6) { col = (fx > 4.6 && fx < 11.4 && fy > 17.4 && fy < 19.8) ? (((fx - 4.6) < .25 || (11.4 - fx) < .25 || (fy - 17.4) < .25 || (19.8 - fy) < .25) ? 0xff2a4cc9 : T[13][v * TS + u]) : T[38][v * TS + u]; } else { col = ((ix + iy) & 1) ? T[12][v * TS + u] : T[11][v * TS + u]; }
          var li = ((((fy * LR) | 0) * LWd + ((fx * LR) | 0))), lr = LMr[li] || .2, lg = LMg[li] || .2, lb = LMb[li] || .2, gl = LMs[li] || 0; if (onC) { gl *= .35; } var r = ((col & 255) * sk * lr + 255 * gl * .55) | 0, gg = (((col >> 8) & 255) * sk * lg + 255 * gl * .5) | 0, b = (((col >> 16) & 255) * sk * lb + 255 * gl * .42) | 0; buf[ro + x] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((gg > 255 ? 255 : gg) << 8) | (r > 255 ? 255 : r);
          var cix = Math.floor(cfx), ciy = Math.floor(cfy), cu = ((cfx - cix) * TS) | 0, cv_ = ((cfy - ciy) * TS) | 0, cc = ((cix + ciy) & 1) ? T[14][cv_ * TS + cu] : T[14][(TS - 1 - cv_) * TS + cu], lamp = !(cfx > 23 && cfx < 34 && cfy > 13) && ((cix % 3 + 3) % 3 === 1) && ((ciy % 3 + 3) % 3 === 1) && cu > TS * .28 && cu < TS * .72 && cv_ > TS * .28 && cv_ < TS * .72, cli = ((((cfy * LR) | 0) * LWd + ((cfx * LR) | 0))), clr = LMr[cli] || .2, clg = LMg[cli] || .2, clb = LMb[cli] || .2;
          if (lamp) { buf[co + x] = 0xff9fe2ff; } else { var cr = ((cc & 255) * skc * (.5 + clr * .9)) | 0, cg = (((cc >> 8) & 255) * skc * (.5 + clg * .9)) | 0, cb = (((cc >> 16) & 255) * skc * (.55 + clb * .9)) | 0; buf[co + x] = 0xff000000 | ((cb > 255 ? 255 : cb) << 16) | ((cg > 255 ? 255 : cg) << 8) | (cr > 255 ? 255 : cr); }
        }
      }
      /* walls (a low counter lets you see over it) */
      var LOWH = .46;
      function drawCol(x, tid, side, pd, rdx, rdy, low) {
        var wx = side ? P.x + pd * rdx : P.y + pd * rdy; wx -= Math.floor(wx); var tu = (wx * TS) | 0; if ((!side && rdx < 0) || (side && rdy > 0)) { tu = TS - 1 - tu; }
        var tx = T[tid], u1 = H / pd, yb = hh + .5 * u1, k = shadeK(pd) * (side ? .78 : 1), hx = P.x + pd * rdx - (side ? 0 : (rdx > 0 ? .02 : -.02)), hy = P.y + pd * rdy - (side ? (rdy > 0 ? .02 : -.02) : 0), wli = ((((hy * LR) | 0) * LWd + ((hx * LR) | 0))), wr_ = LMr[wli] || .2, wg_ = LMg[wli] || .2, wb_ = LMb[wli] || .2, yy, c2, vf, wr, wg, wb;
        if (pd > 40) { return; }
        if (low) {
          var ytl = yb - LOWH * u1, yal = Math.max(0, Math.ceil(ytl)), yzl = Math.min(H, Math.floor(yb));
          for (yy = yal; yy < yzl; yy++) { var hz2 = (yb - yy) / u1, vv2 = ((1 - hz2 / LOWH) * TS) | 0; if (vv2 < 0) { vv2 = 0; } if (vv2 > TS - 1) { vv2 = TS - 1; } c2 = tx[vv2 * TS + tu]; vf = 1; wr = ((c2 & 255) * k * wr_ * 1.1) | 0; wg = (((c2 >> 8) & 255) * k * wg_ * 1.1) | 0; wb = (((c2 >> 16) & 255) * k * wb_ * 1.1) | 0; buf[yy * W + x] = 0xff000000 | ((wb > 255 ? 255 : wb) << 16) | ((wg > 255 ? 255 : wg) << 8) | (wr > 255 ? 255 : wr); }
          lowTop[x] = ytl; lowDist[x] = pd; return;
        }
        var yt = hh - (WH - .5) * u1, ya = Math.max(0, Math.ceil(yt)), yz = Math.min(H, Math.floor(yb)), up = T[1], upv0 = (TS * .06) | 0, upv1 = (TS * .56) | 0;
        for (yy = ya; yy < yz; yy++) {
          var hz = (yb - yy) / u1, uf = 1;
          if (hz <= 1 || tid === 3) { var vv = tid === 3 ? (1 - hz / WH) * TS : (1 - hz) * TS; vv = vv | 0; if (vv < 0) { vv = 0; } if (vv > TS - 1) { vv = TS - 1; } c2 = tx[vv * TS + tu]; vf = 1 - Math.abs((yy - hh) / (u1 * WH)) * .3; }
          else { var q = (hz - 1) / (WH - 1); if (q > .94) { c2 = 0xff4ba2c9; uf = .9; } else if (q > .9) { c2 = 0xff1a1a24; } else { var vu = (upv0 + (1 - q) * (upv1 - upv0)) | 0; c2 = up[vu * TS + tu]; uf = .8 - q * .25; } vf = uf; }
          wr = ((c2 & 255) * k * wr_ * vf) | 0; wg = (((c2 >> 8) & 255) * k * wg_ * vf) | 0; wb = (((c2 >> 16) & 255) * k * wb_ * vf) | 0; buf[yy * W + x] = 0xff000000 | ((wb > 255 ? 255 : wb) << 16) | ((wg > 255 ? 255 : wg) << 8) | (wr > 255 ? 255 : wr);
        }
        wallTop[x] = yt;
      }
      for (x = 0; x < W; x++) {
        var cam = 2 * x / W - 1, rdx = dirX + plX * cam, rdy = dirY + plY * cam, mx = P.x | 0, my = P.y | 0, ddx = Math.abs(1 / (rdx || 1e-9)), ddy = Math.abs(1 / (rdy || 1e-9)), sx, sy, sdx, sdy, side = 0, hit = 0, low = null;
        if (rdx < 0) { sx = -1; sdx = (P.x - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - P.x) * ddx; }
        if (rdy < 0) { sy = -1; sdy = (P.y - my) * ddy; } else { sy = 1; sdy = (my + 1 - P.y) * ddy; }
        var guard = 0; while (!hit && guard++ < 64) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; } if (mx < 0 || my < 0 || mx >= MW || my >= MH) { hit = 1; mx = Math.max(0, Math.min(MW - 1, mx)); my = Math.max(0, Math.min(MH - 1, my)); } else { var cv0 = map[my][mx]; if (cv0) { if (LOWT[cv0] && !low) { low = { tid: cv0, side: side, pd: Math.max(.05, side ? (sdy - ddy) : (sdx - ddx)) }; } else if (!LOWT[cv0]) { hit = 1; } } } }
        var pd = side ? (sdy - ddy) : (sdx - ddx); if (pd < .05) { pd = .05; }
        var tid = map[my][mx] || 1; if (LOWT[tid]) { tid = 1; }
        lowDist[x] = 1e9; lowTop[x] = H; drawCol(x, tid, side, pd, rdx, rdy, false);
        if (low) { drawCol(x, low.tid, low.side, low.pd, rdx, rdy, true); }
        zbuf[x] = pd; wallCell[x] = low ? low.tid : tid; wallDist[x] = low ? low.pd : pd;
      }
      /* sprites */
      var inv = 1 / (plX * dirY - dirX * plY), list = [];
      for (var i = 0; i < things.length; i++) { var th = things[i]; if (th.hide) { continue; } var sxx = th.x - P.x, syy = th.y - P.y, tX = inv * (dirY * sxx - dirX * syy), tY = inv * (-plY * sxx + plX * syy); if (tY > .18) { list.push({ t: th, tX: tX, tY: tY }); } }
      list.sort(function (a, b) { return b.tY - a.tY; }); order = [];
      list.forEach(function (s) {
        var th = s.t, scx = (W / 2) * (1 + s.tX / s.tY), sh = Math.abs(H / s.tY) * th.uh, sw = Math.abs(H / s.tY) * th.uw * (64 / 64), floorY = hh + (H / s.tY) * (.5 - (th.lift || 0)), top = floorY - sh, bob = th.kind === 'spec' ? Math.sin(t * 1.6 + th.sway) * .6 : th.walk ? Math.abs(Math.sin(t * 6 + th.ph)) * .8 : 0;
        top -= bob; var x0 = Math.floor(scx - sw / 2), x1 = Math.floor(scx + sw / 2), spr = th.spr, SW = spr.w, SH = spr.h, sli = ((((th.y * LR) | 0) * LWd + ((th.x * LR) | 0))), kk0 = shadeK(s.tY), slr = (LMr[sli] || .25) * kk0 * 1.15, slg = (LMg[sli] || .25) * kk0 * 1.15, slb = (LMb[sli] || .25) * kk0 * 1.15;
        if (th.flip == null) { th.flip = 0; }
        var vis = false;
        for (var xx = Math.max(0, x0); xx < Math.min(W, x1); xx++) {
          if (s.tY >= zbuf[xx]) { continue; } var u = (((xx - x0) / (x1 - x0)) * SW) | 0; if (th.face) { u = SW - 1 - u; } if (u < 0 || u >= SW) { continue; }
          var ya = Math.max(0, Math.floor(top)), yb = Math.min(H, Math.floor(top + sh)); if (s.tY > lowDist[xx] && !th.lift) { yb = Math.min(yb, Math.ceil(lowTop[xx])); } else if (s.tY > lowDist[xx] + .01 && th.lift) { yb = Math.min(yb, Math.ceil(lowTop[xx]) + 1); }
          for (var yy = ya; yy < yb; yy++) { var v = (((yy - top) / sh) * SH) | 0; if (v < 0 || v >= SH) { continue; } var pc = spr[v * SW + u]; if ((pc >>> 24) < 140) { continue; } var r = ((pc & 255) * slr) | 0, gg = (((pc >> 8) & 255) * slg) | 0, b = (((pc >> 16) & 255) * slb) | 0; if (r > 255) { r = 255; } if (gg > 255) { gg = 255; } buf[yy * W + xx] = 0xff000000 | ((b > 255 ? 255 : b) << 16) | (gg << 8) | r; vis = true; }
        }
        if (th.kind !== 'prop' || th.spr) { var bot = Math.floor(top + sh + bob), rh = Math.floor(sh * .4); for (var xr = Math.max(0, x0); xr < Math.min(W, x1); xr++) { if (s.tY >= zbuf[xr] || s.tY > lowDist[xr] || th.lift) { continue; } var ur = (((xr - x0) / (x1 - x0)) * SW) | 0; if (th.face) { ur = SW - 1 - ur; } if (ur < 0 || ur >= SW) { continue; } for (var yr = bot; yr < Math.min(H, bot + rh); yr++) { var fr = (yr - bot) / rh, vr = SH - 1 - ((((yr - bot) / sh) * SH) | 0); if (vr < 0 || vr >= SH) { continue; } var pr = spr[vr * SW + ur]; if ((pr >>> 24) < 140) { continue; } var al = .26 * (1 - fr) * (1 - fr), ex = buf[yr * W + xr], er = ex & 255, eg = (ex >> 8) & 255, eb = (ex >> 16) & 255; er += ((((pr & 255) * slr) - er) * al) | 0; eg += (((((pr >> 8) & 255) * slg) - eg) * al) | 0; eb += (((((pr >> 16) & 255) * slb) - eb) * al) | 0; buf[yr * W + xr] = 0xff000000 | (eb << 16) | (eg << 8) | er; } } }
        if (vis && x1 > 0 && x0 < W) { order.push({ t: th, x0: x0, x1: x1, top: top, bot: top + sh, d: s.tY, cx: scx }); }
      });
      if (GLR) { glFrame(t, dirX, dirY); } else { g.putImageData(img, 0, 0); }
      if (!GLR) { if (!bl) { bl = document.createElement('canvas'); bl.width = W >> 2; bl.height = H >> 2; bg_ = bl.getContext('2d'); } bg_.drawImage(cvs, 0, 0, bl.width, bl.height); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .28; g.imageSmoothingEnabled = true; g.drawImage(bl, 0, 0, W, H); g.restore(); }
      /* crisp overlay: signs, name tags, speech bubbles (drawn at screen resolution) */
      var dpr = Math.min(2, root.devicePixelRatio || 1), cw = Math.max(1, stage.clientWidth * dpr | 0), ch = Math.max(1, stage.clientHeight * dpr | 0); if (ov.width !== cw || ov.height !== ch) { ov.width = cw; ov.height = ch; }
      var ox = cw / W, oy = ch / H, fsz = function (css) { return css * dpr; }; og.clearRect(0, 0, cw, ch); og.textAlign = 'center'; og.textBaseline = 'alphabetic';
      SIGNS_.forEach(function (sg) {
        var sxw = sg.x - P.x, syw = sg.y - P.y, tX = inv * (dirY * sxw - dirX * syw), tY = inv * (-plY * sxw + plX * syw); if (tY < .35 || tY > 11) { return; }
        var scx2 = (W / 2) * (1 + tX / tY), ci = scx2 | 0; if (ci < 0 || ci >= W || tY > zbuf[ci] + .5) { return; }
        var fs = Math.max(fsz(11), Math.min(fsz(30), (H / tY) * .12 * oy)), sy2 = (hh - (sg.z - .5) * (H / tY)) * oy, lab = sg.t;
        og.font = '700 ' + fs + 'px "IBM Plex Mono",ui-monospace,monospace'; var tw = og.measureText(lab).width + fs * 1.1, px0 = scx2 * ox;
        og.fillStyle = 'rgba(6,8,14,.9)'; og.fillRect(px0 - tw / 2, sy2 - fs * .95, tw, fs * 1.5); og.strokeStyle = sg.c; og.lineWidth = Math.max(1, fs * .08); og.strokeRect(px0 - tw / 2, sy2 - fs * .95, tw, fs * 1.5);
        og.shadowColor = sg.c; og.shadowBlur = fs * .5; og.fillStyle = sg.c; og.fillText(lab, px0, sy2 + fs * .22); og.shadowBlur = 0;
      });
      var bubUsed = [];
      order.forEach(function (o) {
        var th = o.t, cx = Math.max(fsz(40), Math.min(cw - fsz(40), o.cx * ox)), ty = Math.max(fsz(40), o.top * oy - fsz(6));
        if (th.tag && o.d < 9) { var fs = fsz(13), lab = th.tag; og.font = '700 ' + fs + 'px "IBM Plex Mono",monospace'; var w = og.measureText(lab).width + fs; og.fillStyle = 'rgba(8,10,16,.92)'; og.fillRect(cx - w / 2, ty - fs * 1.05, w, fs * 1.5); og.strokeStyle = th.col; og.lineWidth = 1.5; og.strokeRect(cx - w / 2, ty - fs * 1.05, w, fs * 1.5); og.fillStyle = th.col; og.fillText(lab, cx, ty + fs * .12); ty -= fs * 1.8; }
        if (th.bub && o.d < 9) {
          var fb = fsz(15), maxw = Math.min(cw * .5, fsz(260)); og.font = '600 ' + fb + 'px "IBM Plex Sans",sans-serif'; var ws = th.bub.t.split(' '), lines = [], cur = '';
          ws.forEach(function (wd) { var tt = cur ? cur + ' ' + wd : wd; if (og.measureText(tt).width > maxw && cur) { lines.push(cur); cur = wd; } else { cur = tt; } }); if (cur) { lines.push(cur); }
          var bw = 0; lines.forEach(function (l) { bw = Math.max(bw, og.measureText(l).width); }); bw += fb * 1.2; var bh = lines.length * fb * 1.35 + fb * .9, bx = Math.max(4, Math.min(cw - bw - 4, cx - bw / 2)), by = Math.max(4, ty - bh - fb * .6);
          var gn = 0; while (gn++ < 8 && bubUsed.some(function (r) { return bx < r.x + r.w + 6 && bx + bw + 6 > r.x && by < r.y + r.h + 6 && by + bh + 6 > r.y; })) { by -= bh + 8; if (by < 4) { by = 4; bx += bw + 10; if (bx + bw > cw - 4) { bx = Math.max(4, cw - bw - 4); by = Math.min(ch - bh - 4, by + bh + 12); } } }
          bubUsed.push({ x: bx, y: by, w: bw, h: bh });
          og.fillStyle = 'rgba(250,246,232,.96)'; og.strokeStyle = '#1b1812'; og.lineWidth = 1.5; og.beginPath(); og.rect(bx, by, bw, bh); og.fill(); og.stroke();
          og.beginPath(); og.moveTo(cx - fb * .5, by + bh); og.lineTo(cx, by + bh + fb * .7); og.lineTo(cx + fb * .5, by + bh); og.closePath(); og.fill(); og.fillStyle = '#16120c'; og.textAlign = 'left'; lines.forEach(function (l, i) { og.fillText(l, bx + fb * .6, by + fb * 1.2 + i * fb * 1.35); }); og.textAlign = 'center';
        }
      });
      /* aim target */
      tgt = null; var cxm = W >> 1, best = 9;
      order.forEach(function (o) { if (o.t.kind === 'prop' || (o.t.kind === 'lamp' && !(hh >= o.top && hh <= o.bot))) { return; } if (cxm >= o.x0 - 6 && cxm <= o.x1 + 6 && o.d < best && o.d < 3.4 && o.d < zbuf[cxm] + .6) { best = o.d; tgt = o.t; } });
      if (!tgt) { var wc = wallCell[cxm], wd = wallDist[cxm]; if (wd < 3.2 && (isIW(wc))) { tgt = { kind: 'wall', id: wc, name: wc === 5 ? 'The White Rabbit' : wc === 6 ? 'The white rabbit painting' : wc === 7 ? 'Elevator' : wc === 34 ? 'Special Access door' : wc === 35 ? 'The city window' : wc === 41 ? 'Balcony door' : wc === 42 ? 'The casino' : wc === 37 ? 'The old television' : (P.x < 43 ? 'The bar' : P.x > 53 ? 'The shop counter' : 'Reception desk'), wall: wc }; } }
    }

    /* ---------- minimap ---------- */
    var mg = mm.getContext('2d');
    function drawMap() {
      var w = mm.width, h = mm.height, X0 = inRoom ? 23 : inPent() ? 0 : 34, Y0 = inRoom ? 13 : inPent() ? 16 : 0, X1 = inPent() ? 16 : inRoom ? 34 : MW, Y1 = inRoom || inPent() ? MH : 25, sx = w / (X1 - X0), sy = h / (Y1 - Y0); mg.fillStyle = 'rgba(4,10,14,.88)'; mg.fillRect(0, 0, w, h);
      for (var y = Y0; y < Y1; y++) { for (var x = X0; x < X1; x++) { var c = map[y][x]; if (c) { mg.fillStyle = c === 5 ? '#ff4fa0' : c === 4 ? '#8a5a2a' : c === 8 ? '#2a4a7a' : c === 26 ? '#ff6a6a' : '#2f6a6a'; mg.fillRect((x - X0) * sx, (y - Y0) * sy, Math.ceil(sx), Math.ceil(sy)); } } }
      things.forEach(function (t) { if (t.kind === 'prop' || t.hide || t.y < Y0 || t.y >= Y1 || t.x < X0) { return; } mg.fillStyle = t.kind === 'spec' || t.kind === 'rspec' ? '#ffd34a' : t.kind === 'recep' ? '#ff9ac0' : t.kind === 'cab' ? '#7ff0ff' : t.kind === 'agent' ? '#ff6a6a' : '#6a8a8a'; mg.fillRect((t.x - X0) * sx - 1.5, (t.y - Y0) * sy - 1.5, 3, 3); });
      mg.save(); mg.translate((P.x - X0) * sx, (P.y - Y0) * sy); mg.rotate(P.a); mg.fillStyle = 'rgba(57,255,136,.25)'; mg.beginPath(); mg.moveTo(0, 0); mg.arc(0, 0, 18, -.7, .7); mg.fill(); mg.fillStyle = '#39ff88'; mg.beginPath(); mg.moveTo(4, 0); mg.lineTo(-3, -3); mg.lineTo(-3, 3); mg.fill(); mg.restore();
      mg.strokeStyle = '#2f6a6a'; mg.strokeRect(.5, .5, w - 1, h - 1);
    }

    /* ---------- talking ---------- */
    function inPent() { return P.y > 16 && P.x < 16; }
    function say(text, instant) { clearInterval(typeTimer); var i = 0; sayEl.textContent = ''; if (instant || window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { sayEl.textContent = text; return; } typeTimer = setInterval(function () { i += 2; sayEl.textContent = text.slice(0, i); if (i >= text.length) { clearInterval(typeTimer); } }, 22); sayEl.__full = text; }
    function setBtns(arr) { btnsEl.innerHTML = ''; (arr || []).forEach(function (b) { var a = document.createElement(b[2] === 1 || b[1] === '#' ? 'button' : 'a'); a.className = 'fp-b'; a.textContent = b[0]; if (typeof b[1] === 'function') { a = document.createElement('button'); a.type = 'button'; a.className = 'fp-b'; a.textContent = b[0]; a.addEventListener('click', b[1]); } else if (/^https?:/.test(b[1])) { a.href = b[1]; a.target = '_blank'; a.rel = 'noopener sponsored'; } else { a.href = b[1]; } btnsEl.appendChild(a); }); }
    function openTalk(t) {
      if (t.kind === 'recep') { goTo('#desk-marisol', 'Stepping up to the front desk…', { x: P.x, y: P.y, a: P.a }); return; }
      if (t.kind === 'news') { goTo('#news', 'Picking up the newspaper…', { x: P.x, y: P.y, a: P.a }); return; }
      if (t.kind === 'shop') { goTo('#village-shop', 'Stepping into the shop…', { x: P.x, y: P.y, a: P.a }); return; }
      if (t.kind === 'bar') { goTo('#bar', 'Stepping up to the White Rabbit bar…', { x: P.x, y: P.y, a: P.a }); return; }
      if (t.kind === 'wall' && WN[t.wall]) { t.name = WN[t.wall]; }
      talking = t; talk.hidden = false; stage.classList.add('talking'); whoEl.innerHTML = '<b>' + esc(t.name) + '</b><span>' + esc(t.sub || '') + '</span>'; keys = {}; tgtEl.textContent = '';
      var g1 = greet(t); say(g1.t); setBtns(g1.b); setTimeout(function () { try { askI.focus({ preventScroll: true }); } catch (e) { } }, 50);
    }
    function closeTalk() { talking = null; talk.hidden = true; stage.classList.remove('talking'); clearInterval(typeTimer); try { stage.focus({ preventScroll: true }); } catch (e) { } }
    function rhOk() { return true; }
    var LOCKED = { t: 'The door is locked. A note is taped to it: the way in is a picture frame in the News section. Hang each story photo in the frame and the rabbit will let you through.', b: [['Go to the News frame', '#news']] };
    function doorSync() { }
    var lockCd = 0, AMB = { recep: ['Welcome to Secret Agent. I am Marisol. Come around the desk.', 'Tell me where you want to go and I will point you the right way.', 'Press E, or tap me, and we can find your perfect trip.'], bar: ['Welcome to The White Rabbit. First drink is on the house.', 'Planning a trip? Ask me anything.', 'Press E, or tap me, for the bar menu.'] };
    function goTo(h, msg, back) { xfer = 1; toast(msg, 3); try { sessionStorage.setItem('rhDone', '1'); sessionStorage.setItem('fpPos', JSON.stringify({ x: back.x, y: back.y, a: back.a, t: Date.now() })); } catch (e) { } setTimeout(function () { location.hash = h; }, 500); }
    function faceTo(t) { turnTo = { a: Math.atan2(t.y - P.y, t.x - P.x) }; closeTalk(); toast(t.name + ' is straight ahead.', 2.6); }
    function specBtns(key, noRoom) { var S = SPEC[key]; if (!S) { return []; } var b = []; (S.tools || []).slice(0, 2).forEach(function (x) { b.push([x[0], x[1]]); }); (S.partners || []).slice(0, 2).forEach(function (x) { b.push([x[0].replace(/:.*/, ''), x[2]]); }); if (!noRoom) { b.push(['Question ' + S.name.replace('Agent ', '') + ' in the interrogation room', function () { startExtraction(key); }]); } return b; }

    function backTo(t) { var g2 = rmGreet(t); say(g2.t, 1); setBtns(g2.b); }
    function rmGreet(t) {
      var Q = root.Lobby && root.Lobby.QA, key = RM.key, S = SPEC[key] || {};
      if (!Q) { return { t: 'Sit down. Ask me anything.', b: specBtns(key, 1) }; }
      var sam = key === 'sam', b = [];
      (sam ? Q.SAMQ : Q.QS).forEach(function (q, i) { b.push([q, function () { rmAsk(i, t); }]); });
      if (!sam) { (Q.SPECQ[key] || []).forEach(function (x) { b.push([x[0], function () { say(x[1], 1); setBtns([[x[2], x[3]], ['More questions', function () { backTo(t); }]]); }]); }); }
      b.push(['Nudge the overhead lamp', nudgeLamp]);
      b.push(['Open the folder', function () { say('The folder on the table. Everything I can point you to is in it.'); setBtns(specBtns(key, 1).concat([['Back', function () { backTo(t); }]])); }]);
      return { t: sam ? 'The file is open. Ask away. But a man in a helmet gets thirsty. Give me something.' : 'Three questions, that is the deal. But I think better when I am comfortable. Ask away, then give me something.', b: b };
    }
    function rmAsk(i, t) {
      var Q = root.Lobby.QA, key = RM.key, sam = key === 'sam', ANSL = sam ? Q.samAns() : Q.ANS[key], idx = Q.ORDER.indexOf(key), fav = Q.ITEMS[(idx + i) % 3];
      say(RM.done[i] ? 'You asked me that. Fine, I will say it again. Hand me something first.' : 'Hm. That I can answer. But not on an empty stomach. What have you got for me?');
      setBtns(Q.ITEMS.map(function (it) { return [it[1], function () { if (it[0] === fav[0]) { var a = ANSL[i]; RM.done[i] = 1; say(a[0], 1); setBtns([[a[1], a[2]], ['Another question', function () { backTo(t); }]]); } else { say('Not that. ' + fav[2]); } }]; }).concat([['Never mind', function () { backTo(t); }]]));
    }
    function nudgeLamp() {
      RM.lamp = (RM.lamp + 1) % 3; rlamp.x = LAMPS[RM.lamp][0]; rlamp.y = LAMPS[RM.lamp][1]; bake(); RM.rt = 0; closeTalk();
      toast(['The lamp swings back over the table.', 'The lamp swings left. The shadows slide.', 'The lamp swings toward the exit door. Something in the dark shifts.'][RM.lamp], 3);
    }
    function greet(t) {
      if (t.kind === 'rspec') { return rmGreet(t); }
      if (t.kind === 'lamp') { return { t: 'The overhead lamp hangs from a rail. It can swing left, right, or toward the exit door.', b: [['Nudge the lamp', nudgeLamp]] }; }
      if (t.kind === 'rabbit') { return { t: 'A white rabbit in a red waistcoat checks a pocket watch. It nods at the exit door. Follow it?', b: [['Follow the white rabbit', function () { leaveRoom(1); }]] }; }
      if (t.kind === 'agent') { return { t: 'Eyes front. We are only here to escort you.', b: [] }; }
      if (t.kind === 'wall' && (t.wall === 24 || t.wall === 30 || t.wall === 31)) { if (RM.peek) { setPeek(0); RM.mirT = 7 + Math.random() * 7; RM.caught++; return { t: RM.caught > 1 ? 'Caught them again. They really should not be that curious.' : 'Caught them. Two figures ducked out of sight behind the glass.', b: [] }; } return { t: 'A one-way mirror. You see a tired face. Someone is watching from the other side.', b: [] }; }
      if (t.kind === 'wall' && t.wall === 26) { return { t: 'A steel door. Not locked. Leave the room?', b: [['Back to the lobby', function () { leaveRoom(0); }]] }; }
      if (t.kind === 'bar') { return { t: 'Welcome to The White Rabbit. First drink is on the house, tips are on you. Ask me anything about the trip you are planning, or step up to the bar for the full menu.', b: [['Open the bar menu', '#bar'], ['Find your match', '#quiz'], ['Ask an agent', '#agent']] }; }
      if (t.kind === 'recep') { return { t: 'Welcome to Secret Agent. I am Marisol. Tell me what kind of trip you are dreaming about and I will point you to the right specialist, or I can match you with one in a few questions.', b: [['Find your match', '#quiz'], ['Ask an agent', '#agent']] }; }
      if (t.kind === 'spec') { var S = SPEC[t.key] || {}; if (t.key === 'sam') { return { t: 'Mmm-hmm. Helmet stays on. Ask me about the business, how booking works, or who is really behind the visor.', b: [['Open the case file', '#about'], ['Activate Agent', '#agent'], ['Question me in the interrogation room', function () { startExtraction('sam'); }]] }; } return { t: (S.intro || 'Good day. How can I help?'), b: specBtns(t.key) }; }
      if (t.kind === 'pen') { var K = { uno: ['A green felt table with a fresh deck, laid for three. Play Uno against two house players. Waterproof Uno and playing cards for the pool are in the shop.', 'Play Uno'], felt2: ['A second card table with a deck, chips and two empty chairs. Blackjack, all for fun.', 'Take a seat in the casino'], fridge: ['A tall steel fridge, humming. Inside: beets, a purple cabbage, leftover pasta and a very good butter.', 'Open the fridge'], stove: ['A marble counter, a gas stove and a brass hood. Take what you found in the fridge and cook something.', 'Cook at the stove'], slot1: ['A red-and-gold slot machine with a brass lever. Pull it and the reels line up a real vacation deal. No money changes hands.', 'Step up to the machine'], slot2: ['Another machine, flashing sevens. They are all wired to the same casino next door.', 'Step into the casino'], felt: ['A green felt table with a deck, a pile of chips and two empty chairs. Blackjack, poker and more, all for fun.', 'Take a seat in the casino'], tv: ['A real set on a wooden console, with rabbit-ear antennae and a screen that glows green. On it, a white rabbit checks its watch. The channel should not exist.', 'Watch the rabbit hole TV'], piano: ['A black grand piano, lid up, three octaves ready. The keys are cool under your fingers.', 'Play the piano'] }[/^slot\d/.test(t.id) ? (t.id === 'slot1' ? 'slot1' : 'slot2') : t.id]; var extra = t.id === 'felt' ? [['Play video poker', function () { goTo('#casino-poker', 'Stepping up to the table…', { x: P.x, y: P.y, a: P.a }); }]] : []; return { t: K[0], b: [[K[1], function () { if (/^slot\d/.test(t.id) || t.id === 'felt' || t.id === 'felt2' || t.id === 'uno') { goTo(/^slot/.test(t.id) ? '#casino-machine' : t.id === 'uno' ? '#casino-uno' : '#casino-blackjack', 'Stepping up to the table…', { x: P.x, y: P.y, a: P.a }); return; } if (t.id === 'tv') { try { sessionStorage.setItem('sam-tv', '1'); } catch (e) { } goTo('#rabbithole', 'The screen flickers on…', { x: P.x, y: P.y, a: P.a }); return; } penRoom(t.id); }]].concat(extra) }; }
      if (t.kind === 'cab') { var coin = root.Coin && root.Coin.held; return { t: coin ? 'You are holding a gold coin. The slot is hungry.' : 'INSERT COIN? There is a free-play button on the side, if you know where to look.', b: [coin ? ['Insert the gold coin', function () { closeTalk(); try { root.Coin.held = false; document.documentElement.classList.remove('has-coin'); sessionStorage.setItem('sam-coin', ''); if (!root.Coin.unlocked) { root.Coin.unlocked = true; localStorage.setItem('sam-unlock', '1'); } } catch (e) { } location.hash = '#conquest'; }] : ['Play the arcade', '#games']] }; }
      if (t.kind === 'wall') {
        if (t.wall === 34) { return { t: 'SPECIAL ACCESS PROGRAMS. A steel door with a keypad and a green screen: ENTER 6-DIGIT ACCESS CODE. Type it in the box below.', b: [['Watch the clearance check to see the code', '#sapgate']] }; }
        if (t.wall === 5) { if (!rhOk()) { return LOCKED; } return { t: 'A velvet-black door with a pink neon rabbit. Music leaks out from underneath.', b: [['Step into The White Rabbit', '#bar']] }; }
        if (t.wall === 6) { if (!rhOk()) { return LOCKED; } return { t: 'A painting of a white rabbit under a moon. Underneath: KNOCK TWICE. You knock twice. Somewhere, a glass is set down.', b: [['Follow the sound: The White Rabbit', '#bar']] }; }
        if (t.wall === 7 && inPent()) { return { t: 'The brass elevator. Back down to the lobby?', b: [['Ride down to the lobby', function () { leavePent(); }]] }; }
        if (t.wall === 7 && root.PKey && root.PKey.held()) { return { t: 'The brass elevator. A small slot glows beside the doors. You are holding the rabbit key.', b: [['Insert the rabbit key', function () { usePKey(); }]] }; }
        if (t.wall === 42) { return { t: 'A neon door with a red seven. Behind it, the match machine and a lot of felt.', b: [['Step into the casino', function () { goTo('#casino', 'Stepping into the casino…', { x: P.x, y: P.y, a: P.a }); }]] }; }
        if (t.wall === 41) { return { t: 'A glass door onto the balcony. The city hums thirty-eight floors below, and some of it looks wrong.', b: [['Step onto the balcony', function () { closeTalk(); openBalcony(); }]] }; }
        if (t.wall === 35) { return { t: 'The whole city, thirty-eight floors down. Moonlight on the glass.', b: [] }; }
        if (t.wall === 37) { return { t: 'An old television, tuned to a channel that should not exist. On the screen, a white rabbit checks its watch.', b: [['Watch the rabbit hole TV', function () { try { sessionStorage.setItem('sam-tv', '1'); } catch (e) { } goTo('#rabbithole', 'The screen flickers on…', { x: P.x, y: P.y, a: P.a }); }]] }; }
        if (t.wall === 7) { return { t: 'The brass elevator. The penthouse needs a key, and the key is the kind of thing you ask reception about.', b: [['Ask at reception', function () { var r = things[0]; faceTo(r); }]] }; }
        return { t: 'The reception desk. Marisol is just behind it.', b: [['Talk to Marisol', function () { openTalk(things[0]); }]] };
      }
      return { t: GUESTQ[(Math.random() * GUESTQ.length) | 0], b: [['Find your match', '#quiz']] };
    }
    function reply(t, q) {
      if (t.kind === 'wall' && t.wall === 34) { var dg = String(q).replace(/\D/g, ''); if (dg === '749103') { setTimeout(function () { goTo('#sap', 'Access granted. The Special Access terminal powers up…', { x: P.x, y: P.y, a: P.a }); }, 400); return { t: 'ACCESS GRANTED. The vault door slides open on a glowing computer.', b: [] }; } return { t: dg.length === 6 ? 'ACCESS DENIED. The keypad buzzes.' : 'The code is six digits. Type it in the box below and press Ask.', b: [['Watch the clearance check to see the code', '#sapgate']] }; }
      var low = q.toLowerCase();
      if (t.kind === 'guest') { return { t: GUESTQ[(Math.random() * GUESTQ.length) | 0], b: [] }; }
      if (t.kind === 'cab') { return { t: 'The cabinet blinks. It only understands one word: START.', b: [['Play the arcade', '#games']] }; }
      if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(low)) { return greet(t); }
      /* the site FAQ */
      var qw = words(q), bestF = null, bs = 0; (root.SITE_FAQ || []).forEach(function (f) { var hay = words(f[0]), ha = words(f[1]), sc = 0; qw.forEach(function (w) { if (hay.some(function (y) { return y.indexOf(w) === 0 || w.indexOf(y) === 0; })) { sc += 2; } else if (ha.some(function (y) { return y === w; })) { sc += 1; } }); if (sc > bs) { bs = sc; bestF = f; } });
      var topic = null; TOPICS.forEach(function (tp) { if (!topic && tp[1].test(q)) { topic = tp[0]; } });
      if (topic) {
        var S = SPEC[topic] || {}, extra = topic === 'vrbo' ? [['Browse rentals on Vrbo', VRBO]] : [];
        if (t.kind === 'spec' && t.key === topic) { return { t: 'That is my field. Here is where I would start. Tell me your dates, who is going and a rough budget, and an agent can price it for you.', b: extra.concat(specBtns(topic)) }; }
        var who = things.filter(function (x) { return x.key === topic; })[0];
        return { t: 'That sounds like ' + (S.name || 'a specialist') + '’s field (' + (S.field || topic) + '). ' + (t.kind === 'recep' ? 'They are somewhere in the lobby, look for the ' + (S.tag || '') + ' badge.' : 'I mostly do something else, but they will know.'), b: extra.concat([['Point them out', function () { if (who) { faceTo(who); } }], ['Open their file', '#room-' + topic], ['Find your match', '#quiz']]) };
      }
      if (bestF && bs >= 3) { var bt = []; if (bestF[3]) { bt.push([bestF[2] || 'Read more', bestF[3]]); } bt.push(['Ask an agent', '#agent']); return { t: bestF[1], b: bt }; }
      if (/book|quote|price|how much|cost|plan|trip|vacation|honeymoon|help/.test(low)) { return { t: 'Happy to. The fastest way is a short match, then a real agent prices it for you. No fee to ask.', b: [['Find your match', '#quiz'], ['Ask an agent', '#agent']] }; }
      if (/who are you|who is|real|scam|legit|verify|trust/.test(low)) { return { t: 'Fair question. Everything is in the case file: who is behind the site, the seller of travel details, and how booking works.', b: [['Open the case file', '#about']] }; }
      return { t: 'I am not sure I caught that. Try a place, a kind of trip (cruise, rental, flights, resort) or ask how booking works. Or let the match game choose for you.', b: [['Find your match', '#quiz'], ['Ask an agent', '#agent']] };
    }
    askF.addEventListener('submit', function (e) { e.preventDefault(); var q = askI.value.trim(); if (!q || !talking) { return; } askI.value = ''; var r = reply(talking, q); say(r.t); setBtns(r.b); });
    askF.querySelector('.fp-leave').addEventListener('click', closeTalk);
    askI.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeTalk(); } e.stopPropagation(); });
    sayEl.addEventListener('click', function () { if (sayEl.__full) { clearInterval(typeTimer); sayEl.textContent = sayEl.__full; } });

    function interact() {
      if (talking) { return; } if (!started) { return; }
      if (!tgt) { toast('Nobody to speak to. Walk up to a person and aim at them.', 2.2); return; }
      if (tgt.kind === 'prop') { return; }
      openTalk(tgt);
    }

    /* ---------- input ---------- */
    function beginPlay() { if (started) { return; } started = true; startEl.classList.add('off'); try { stage.focus({ preventScroll: true }); } catch (e) { } toast('Reception is straight ahead. Walk right up to people and they will greet you.', 4); }
    function onKey(e, down) {
      if (!alive || !root_.isConnected) { return; } var tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) { return; }
      var k = e.key.toLowerCase(), map_ = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'sl', d: 'sr', arrowleft: 'tl', arrowright: 'tr', q: 'tl' }; if (e.ctrlKey || e.metaKey || e.altKey) { return; }
      if (map_[k]) { if (!started && down) { beginPlay(); } if (started && !talking) { keys[map_[k]] = down; e.preventDefault(); } return; }
      if (down && (k === 'e' || k === ' ' || k === 'enter')) { if (!started) { if (k === 'enter' || k === ' ') { beginPlay(); e.preventDefault(); } return; } if (document.activeElement && /^(A|BUTTON)$/.test(document.activeElement.tagName) && (k === 'enter' || k === ' ') && root_.contains(document.activeElement) && document.activeElement !== stage) { return; } interact(); e.preventDefault(); }
      if (down && k === 'escape') { if (talking) { closeTalk(); } }
    }
    var kd = function (e) { onKey(e, true); }, ku = function (e) { onKey(e, false); }; window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    window.addEventListener('blur', function () { keys = {}; });
    /* drag to look, tap to speak */
    var drag = null; cvs.addEventListener('pointerdown', function (e) { if (talking) { return; } if (!started) { beginPlay(); } drag = { x: e.clientX, y: e.clientY, a: P.a, moved: 0, t: performance.now(), px: e.clientX, py: e.clientY }; try { cvs.setPointerCapture(e.pointerId); } catch (x) { } });
    cvs.addEventListener('pointermove', function (e) { if (!drag) { return; } var dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(e.clientY - drag.y)); P.a = drag.a + dx * .007; turnTo = null; });
    function pickAt(e) {
      var r = cvs.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * H, best = null;
      order.forEach(function (o) { if (o.t.kind === 'prop') { return; } if (sx >= o.x0 && sx <= o.x1 && sy >= o.top && sy <= o.bot && (!best || o.d < best.d)) { best = o; } }); if (best) { return best.d < 4 ? best.t : { far: best.t }; }
      var cx = Math.max(0, Math.min(W - 1, sx | 0)), wc = wallCell[cx], wd = wallDist[cx]; if (isIW(wc)) { return wd < 3.6 ? { kind: 'wall', id: wc, wall: wc, name: wc === 5 ? 'The White Rabbit' : wc === 6 ? 'The painting' : wc === 7 ? 'Elevator' : 'Reception desk' } : { far: { name: wc === 5 ? 'The White Rabbit' : 'that' } }; } return null;
    }
    cvs.addEventListener('pointerup', function (e) { var d = drag; drag = null; if (!d) { return; } if (d.moved < 8 && performance.now() - d.t < 500) { var p = pickAt(e); if (p && p.far) { toast('Walk closer to ' + p.far.name + '.', 2); } else if (p) { openTalk(p); } } });
    cvs.addEventListener('pointercancel', function () { drag = null; });
    startEl.addEventListener('click', beginPlay);
    stage.addEventListener('wheel', function (e) { if (talking || !started) { return; } e.preventDefault(); var d = Math.max(-1, Math.min(1, -e.deltaY / 100)); var nx = P.x + Math.cos(P.a) * d * .5, ny = P.y + Math.sin(P.a) * d * .5; if (!blocked(nx, P.y)) { P.x = nx; } if (!blocked(P.x, ny)) { P.y = ny; } }, { passive: false });
    /* on-screen buttons */
    Array.prototype.forEach.call(pad.querySelectorAll('button'), function (b) { var k = b.getAttribute('data-k'), m = { f: 'f', b: 'b', tl: 'tl', tr: 'tr' }[k]; if (m) { var on = function (ev) { ev.preventDefault(); if (!started) { beginPlay(); } if (!talking) { keys[m] = true; } }, off = function () { keys[m] = false; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); } else { b.addEventListener('click', function () { if (!started) { beginPlay(); } interact(); }); } });


    /* ---------- extraction: two agents come out of the elevator, a car ride, then the room ---------- */
    var fadeEl = root_.querySelector('.fp-fade'), carCv = root_.querySelector('.fp-car'), skipBtn = root_.querySelector('.fp-skip'), carG = carCv.getContext('2d'), SEQ = { seq: 1, name: '' };
    skipBtn.addEventListener('click', function () { if (seq && seq.st === 'car') { seq.skip = 1; } });
    function startExtraction(key) {
      if (seq || inRoom || !SPEC[key]) { return; } closeTalk(); RM.key = key; talking = SEQ; keys = {}; turnTo = null;
      var src = things.filter(function (x) { return x.id === key; })[0] || { x: P.x + 2, y: P.y, name: 'The specialist' };
      xa1.x = 52.4; xa1.y = 7.2; xa2.x = 52.4; xa2.y = 8.2; xa1.hide = false; xa2.hide = false; xa1.bub = null; xa2.bub = null;
      toast('The elevator dings. Two agents step out of the elevators and head straight for ' + src.name + '.', 3.6);
      seq = { st: 'come', t: 0, key: key, src: src };
    }
    function angTo(a, b, k) { var d = b - a; while (d > Math.PI) { d -= 2 * Math.PI; } while (d < -Math.PI) { d += 2 * Math.PI; } return a + d * Math.min(1, k); }
    function seqStep(dt) {
      if (!seq) { return; } seq.t += dt;
      if (seq.st === 'come') {
        var src = seq.src, near = 0; [xa1, xa2].forEach(function (a, i) { var tx = src.x + (i ? .5 : -.5), ty = src.y + (i ? .95 : -.95); var dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); if (d > .25) { a.x += dx / d * 3.4 * dt; a.y += dy / d * 3.4 * dt; } else { near++; } });
        if (seq.t > .3) { P.a = angTo(P.a, Math.atan2(src.y - P.y, src.x - P.x), dt * 3); }
        if (near === 2 || seq.t > 14) { seq.st = 'talk'; seq.t = 0; var S = SPEC[seq.key] || {}; xa1.bub = { t: (S.name || 'Agent') + '. Do not speak. You are coming with us for questioning.', life: 3.6 }; setTimeout(function () { src.bub = { t: 'Me? I have not done anything.', life: 2.4 }; }, 1600); setTimeout(function () { xa2.bub = { t: 'The car is outside. Move.', life: 2.2 }; }, 3000); }
      } else if (seq.st === 'talk') { if (seq.t > 5.2) { seq.st = 'fade'; seq.t = 0; fadeEl.classList.add('on'); } }
      else if (seq.st === 'fade') { if (seq.t > .8) { seq.st = 'car'; seq.t = 0; carCv.hidden = false; skipBtn.hidden = false; xa1.hide = true; xa2.hide = true; seq.src.hide = true; fadeEl.classList.remove('on'); } }
      else if (seq.st === 'car') {
        carDraw(seq.t);
        if ((seq.t > 7.3 || seq.skip) && !seq.out) { seq.out = 1; fadeEl.classList.add('on'); setTimeout(function () { try { sessionStorage.setItem('rhDone', '1'); sessionStorage.setItem('fpPos', JSON.stringify({ x: P.x, y: P.y, a: P.a, t: Date.now() })); } catch (e) { } location.hash = '#room-' + seq.key; }, 800); }
      }
    }
    function carDraw(tt) {
      var c = carG, w = carCv.width, h = carCv.height, hz = h * .46, sway = Math.sin(tt * 1.3) * 7 + Math.sin(tt * 3.3) * 2.5, bob = Math.sin(tt * 6.1) * 1.8, turn = Math.sin(tt * .9) * 60;
      c.save(); c.fillStyle = '#04050a'; c.fillRect(0, 0, w, h); c.translate(sway, bob);
      var sg = c.createLinearGradient(0, 0, 0, hz); sg.addColorStop(0, '#070b18'); sg.addColorStop(1, '#232f55'); c.fillStyle = sg; c.fillRect(-30, 0, w + 60, hz);
      /* skyline, parallax */
      var r = rng(91); for (var i = 0; i < 26; i++) { var bw = 22 + r() * 40, bx = ((i * 41 + r() * 30 - tt * (14 + (i % 3) * 8) - turn * .4) % (w + 80) + w + 80) % (w + 80) - 40, bh = 30 + r() * 80; c.fillStyle = i % 2 ? '#0a0e1c' : '#0d1226'; c.fillRect(bx, hz - bh, bw, bh); for (var wy = hz - bh + 6; wy < hz - 4; wy += 9) { for (var wx = bx + 4; wx < bx + bw - 4; wx += 8) { if (r() > .55) { c.fillStyle = r() > .8 ? '#ffd77a' : '#7ea0d6'; c.globalAlpha = .55; c.fillRect(wx, wy, 3, 4); c.globalAlpha = 1; } } } }
      /* road in perspective */
      var vx = w * .5 + turn; c.fillStyle = '#0c0d12'; c.beginPath(); c.moveTo(vx - 6, hz); c.lineTo(vx + 6, hz); c.lineTo(w + 260, h); c.lineTo(-260, h); c.closePath(); c.fill();
      c.fillStyle = '#1b1c24'; for (var k = 0; k < 9; k++) { var z = ((k / 9 + tt * .55) % 1), y1 = hz + (h - hz) * z * z, y2 = hz + (h - hz) * Math.min(1, (z + .06)) * Math.min(1, (z + .06)), ww = 2 + z * z * 18; c.fillRect(vx + (turn * -.1) - ww / 2 + (z * z) * (w * .5 - vx) * -.2, y1, ww, Math.max(1, y2 - y1)); }
      /* street lights sweeping past */
      for (var q = 0; q < 6; q++) { var z2 = ((q / 6 + tt * .5) % 1), lx = vx + (q % 2 ? 1 : -1) * (30 + z2 * z2 * 360), ly = hz - 40 + z2 * z2 * 80, rr = 3 + z2 * z2 * 26; var lg = c.createRadialGradient(lx, ly, 0, lx, ly, rr * 2.6); lg.addColorStop(0, 'rgba(255,225,160,.95)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, rr * 2.6, 0, 7); c.fill(); }
      /* front seats and the two agents' heads and earpieces */
      c.fillStyle = '#07080c'; c.fillRect(-20, hz + 40, w + 40, h); c.fillStyle = '#10121a'; c.beginPath(); c.moveTo(60, h); c.lineTo(88, hz + 54); c.lineTo(230, hz + 54); c.lineTo(250, h); c.fill(); c.beginPath(); c.moveTo(w - 60, h); c.lineTo(w - 88, hz + 54); c.lineTo(w - 230, hz + 54); c.lineTo(w - 250, h); c.fill();
      [[170, 1], [w - 170, -1]].forEach(function (hd) { var hx = hd[0] + Math.sin(tt * .7 + hd[1]) * 3, hy = hz + 36; c.fillStyle = '#050609'; c.beginPath(); c.ellipse(hx, hy, 30, 36, 0, 0, 7); c.fill(); c.fillRect(hx - 42, hy + 24, 84, 60); c.fillStyle = '#16181f'; c.fillRect(hx - 8, hy + 18, 16, 14); c.strokeStyle = '#2a2d36'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + hd[1] * 28, hy - 2); c.quadraticCurveTo(hx + hd[1] * 40, hy + 24, hx + hd[1] * 22, hy + 42); c.stroke(); c.fillStyle = '#ff5a5a'; c.fillRect(hx + hd[1] * 28 - 1, hy - 2, 3, 3); });
      /* rear-view mirror with a pair of dark glasses in it */
      c.fillStyle = '#0a0b10'; c.fillRect(w / 2 - 54, 10, 108, 30); c.fillStyle = '#1a2036'; c.fillRect(w / 2 - 50, 13, 100, 24); c.fillStyle = '#05060a'; c.fillRect(w / 2 - 22, 22, 16, 6); c.fillRect(w / 2 + 6, 22, 16, 6); c.fillRect(w / 2 - 6, 24, 12, 2);
      c.restore();
      /* disorientation: smear, vignette, flicker */
      c.globalAlpha = .18 + .1 * Math.sin(tt * 4); c.drawImage(carCv, Math.sin(tt * 2.2) * 6, Math.cos(tt * 1.9) * 4); c.globalAlpha = 1;
      var vg = c.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, h * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.88)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
      var cap = tt < 2.2 ? 'The back seat. Nobody tells you where.' : tt < 4.2 ? 'Left. Right. Left again. You stop counting.' : tt < 6.2 ? 'One of them hums. It is not a tune you know.' : 'The car stops. A door opens.';
      c.font = '700 15px "IBM Plex Mono",monospace'; c.textAlign = 'center'; var tw = c.measureText(cap).width + 26; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(w / 2 - tw / 2, h - 44, tw, 28); c.fillStyle = '#f3ead3'; c.fillText(cap, w / 2, h - 25);
    }
    function enterRoom(key) {
      inRoom = true; RM.key = key; RM.lamp = 0; RM.rt = 0; RM.done = {}; RM.caught = 0; setPeek(0); RM.mirT = 5; rlamp.x = LAMPS[0][0]; rlamp.y = LAMPS[0][1]; rrab.hide = true;
      var src = things.filter(function (x) { return x.id === key; })[0]; if (src) { src.hide = true; rspec.spr = src.spr; rspec.name = src.name; rspec.sub = src.sub || ''; rspec.key = key; }
      rspec.hide = false; xa1.x = 25.0; xa1.y = 20.2; xa2.x = 32.2; xa2.y = 20.3; xa1.hide = false; xa2.hide = false; xa1.bub = xa2.bub = null;
      P.x = 28.5; P.y = 19.3; P.a = -Math.PI / 2; turnTo = null; bake(); talking = null; engaged = 1;
      setTimeout(function () { fadeEl.classList.remove('on'); }, 150);
      toast('The interrogation room. ' + (src ? src.name : 'The specialist') + ' sits across the steel table. Talk, nudge the lamp, and watch the glass.', 5.5);
      rspec.bub = { t: 'Sit. Press E, or tap me, and ask.', life: 5 };
    }
    function penRoom(id) { try { sessionStorage.setItem('sam-pent', '1'); sessionStorage.setItem('sam-pent-focus', id); } catch (e) { } goTo('#bar', 'You go to it…', { x: P.x, y: P.y, a: P.a }); }
    /* ---------- the balcony: a first-person proton-ray gallery over the night city, status bar and all ---------- */
    function openBalcony() {
      if (!root.Balcony) { toast('The balcony door is stuck.', 3); return; } talking = SEQ; keys = {};
      var el = document.createElement('div'); el.className = 'fp-bal'; el.style.cssText = 'position:absolute;inset:0;z-index:9;background:#010208;overflow:hidden;cursor:crosshair;font:700 12px "IBM Plex Mono",monospace;color:#ffd877';
      el.innerHTML = '<div data-vp style="position:absolute;left:0;right:0;top:0;bottom:15%;overflow:hidden"><canvas data-c style="position:absolute;left:0;top:0;height:100%;will-change:transform"></canvas><div data-xh style="position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border:2px solid rgba(255,216,119,.9);border-radius:50%;pointer-events:none"><i style="position:absolute;left:calc(50% - 1px);top:-8px;width:2px;height:8px;background:#ffd877"></i><i style="position:absolute;left:calc(50% - 1px);bottom:-8px;width:2px;height:8px;background:#ffd877"></i><i style="position:absolute;top:calc(50% - 1px);left:-8px;width:8px;height:2px;background:#ffd877"></i><i style="position:absolute;top:calc(50% - 1px);right:-8px;width:8px;height:2px;background:#ffd877"></i></div><canvas data-w width="240" height="140" style="position:absolute;left:50%;bottom:-4px;width:240px;margin-left:-120px;pointer-events:none"></canvas><div data-flash style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none"></div><div data-msg style="position:absolute;left:12px;right:12px;top:10px;padding:6px 10px;background:rgba(0,0,0,.6);border:1px solid #c9a24b;font:600 13px/1.4 Georgia,serif;color:#f3ead3">You slide the door open. Move the mouse to look around. Click to fire the proton ray at anything that should not be there.</div></div><div style="position:absolute;left:0;right:0;bottom:0;height:15%;background:linear-gradient(#3a2a12,#1a1208);border-top:3px solid #c9a24b;display:flex;align-items:center;justify-content:space-around"><div style="text-align:center">HITS<br><span data-k style="font-size:24px;color:#fff">0</span></div><div style="text-align:center">SHOTS<br><span data-s style="font-size:24px;color:#fff">0</span></div><div style="width:46px;height:46px;border:2px solid #c9a24b;background:#d8b48a;border-radius:6px;position:relative"><i style="position:absolute;left:5px;right:5px;top:15px;height:10px;background:#111"></i><i style="position:absolute;left:12px;right:12px;bottom:8px;height:3px;background:#7a1a12"></i></div><div style="text-align:center">ZOOM<br><span data-z style="font-size:24px;color:#fff">1.5x</span></div><button type="button" data-x style="background:#7a1a12;color:#f3ead3;border:1px solid #c9a24b;padding:8px 12px;font:700 12px \'IBM Plex Mono\',monospace;cursor:pointer;pointer-events:auto">Back inside [Esc]</button></div>';
      stage.appendChild(el); var vp = el.querySelector('[data-vp]'), cvb = el.querySelector('[data-c]'), wp = el.querySelector('[data-w]'), msg = el.querySelector('[data-msg]'), fl = el.querySelector('[data-flash]'), hits = 0, shots = 0, tx = 0, pos = 0, rec = 0, alive2 = true, mx = .5;
      var bal = root.Balcony.create(cvb, { tone: function () { } }); bal.setScope(1, -999, -999);
      function dims() { var h = vp.clientHeight; var xh = el.querySelector('[data-xh]'); if (xh) { var d = Math.round(220 * h / 450); xh.style.width = xh.style.height = d + 'px'; xh.style.margin = (-d / 2) + 'px'; } cvb.style.width = (h * 2400 / 450) + 'px'; return h * 2400 / 450; }
      var sw = dims(), MIN = -Math.max(0, sw - vp.clientWidth); pos = tx = MIN / 2;
      function wpt(e) { var r = cvb.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2400, (e.clientY - r.top) / r.height * 450]; }
      vp.addEventListener('pointermove', function (e) { var r = vp.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; tx = MIN * Math.max(0, Math.min(1, mx)); var p = wpt(e); bal.setScope(1, p[0], p[1]); var xh2 = el.querySelector('[data-xh]'); if (xh2) { xh2.style.left = (e.clientX - r.left) + 'px'; xh2.style.top = (e.clientY - r.top) + 'px'; } });
      vp.addEventListener('click', function (e) { var p = wpt(e); bal.setScope(1, p[0], p[1]); var res = bal.fire(p[0], p[1]); shots++; rec = 1; fl.style.opacity = .45; setTimeout(function () { fl.style.opacity = 0; }, 70); el.querySelector('[data-s]').textContent = shots; if (res.kind) { hits++; el.querySelector('[data-k]').textContent = hits; msg.textContent = res.lament ? 'Three in a row! Listen to that.' : 'Direct hit. They look cross, and a bit grateful.'; } else if (!res.busy) { msg.textContent = 'Missed. Line the crosshair up until it locks on.'; } });
      vp.addEventListener('wheel', function (e) { e.preventDefault(); var z = bal.zoom(e.deltaY < 0 ? .4 : -.4); el.querySelector('[data-z]').textContent = (Math.round(z * 10) / 10) + 'x'; }, { passive: false });
      function close() { if (!alive2) { return; } alive2 = false; window.removeEventListener('keydown', kd, true); bal.stop(); el.remove(); talking = null; engaged = 1; armT = 2.5; try { stage.focus({ preventScroll: true }); } catch (e) { } }
      function kd(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'ArrowLeft') { tx = Math.min(0, tx + 120); } else if (e.key === 'ArrowRight') { tx = Math.max(MIN, tx - 120); } }
      window.addEventListener('keydown', kd, true); el.querySelector('[data-x]').addEventListener('click', function (e) { e.stopPropagation(); close(); });
      var wg = wp.getContext('2d');
      (function lp(ts) { if (!alive2) { return; } pos += (tx - pos) * .08; cvb.style.transform = 'translateX(' + pos.toFixed(1) + 'px)'; bal.setView(-pos / sw * 2400, vp.clientWidth / sw * 2400); rec *= .84; var bob = Math.sin(ts / 300) * 2 + rec * 10; wg.clearRect(0, 0, 240, 140); wg.save(); wg.translate(120, 140 + bob); wg.fillStyle = '#15161c'; wg.beginPath(); wg.moveTo(-26, 0); wg.lineTo(-18, -62); wg.lineTo(18, -62); wg.lineTo(26, 0); wg.fill(); wg.fillStyle = '#6a7080'; wg.fillRect(-12, -92, 24, 34); wg.fillStyle = '#c9a24b'; wg.fillRect(-14, -96, 28, 6); wg.fillStyle = '#2a2d36'; wg.fillRect(-6, -110, 12, 20); wg.fillStyle = 'rgba(255,200,120,' + (.2 + rec * .7) + ')'; wg.beginPath(); wg.arc(0, -114, 8 + rec * 14, 0, 7); wg.fill(); wg.fillStyle = '#ff5a5a'; wg.fillRect(-3, -76, 6, 3); wg.restore(); requestAnimationFrame(lp); })(0);
    }
    function usePKey() {
      closeTalk(); talking = SEQ; keys = {}; try { root.PKey.use(); } catch (e) { } toast('You slide the rabbit key into the slot. The key turns. Penthouse.', 3);
      function toOrig() { try { sessionStorage.setItem('sam-pent', '1'); sessionStorage.removeItem('sam-pent-focus'); sessionStorage.setItem('sam-tv', '1'); } catch (e) { } goTo('#bar', 'The penthouse.', { x: P.x, y: P.y, a: P.a }); }
      setTimeout(function () { if (root.PentArrive) { root.PentArrive.play(function () { toOrig(); }); } else { toOrig(); } }, 1400);
    }
    function enterPent() { P.x = 3.3; P.y = 18.5; P.a = 0; turnTo = null; talking = null; engaged = 1; armT = 2.5; toast('The penthouse. Walk the room. The old television is on the far wall.', 5); }
    function leavePent() { if (xfer) { return; } xfer = 1; closeTalk(); fadeEl.classList.add('on'); setTimeout(function () { P.x = 58.4; P.y = 4.0; P.a = Math.PI; turnTo = null; engaged = 1; armT = 2.5; xfer = 0; setTimeout(function () { fadeEl.classList.remove('on'); }, 150); toast('Back in the lobby.', 3); }, 800); }
    function leaveRoom(viaRabbit) {
      if (!inRoom || xfer) { return; } xfer = 1; closeTalk(); fadeEl.classList.add('on');
      setTimeout(function () {
        inRoom = false; setPeek(0); rspec.hide = true; rrab.hide = true; xa1.hide = true; xa2.hide = true;
        things.forEach(function (x) { if (x.id === RM.key) { x.hide = false; } });
        if (viaRabbit) { P.x = 43.6; P.y = 12.0; P.a = Math.PI; } else { P.x = 48.0; P.y = 20.6; P.a = -Math.PI / 2; }
        turnTo = null; engaged = 1; armT = 2.5; xfer = 0; setTimeout(function () { fadeEl.classList.remove('on'); }, 150);
        toast(viaRabbit ? 'The rabbit hopped ahead and vanished through the neon door.' : 'Back in the lobby.', 4);
      }, 800);
    }
    function roomStep(dt) {
      if (!inRoom) { return; }
      if (RM.peek) { RM.peekT -= dt; if (RM.peekT <= 0) { setPeek(0); RM.mirT = 7 + Math.random() * 7; } } else { RM.mirT -= dt; if (RM.mirT <= 0) { setPeek(1); RM.peekT = 3.6; } }
      if (RM.lamp === 2) { RM.rt += dt; if (RM.rt > .8 && rrab.hide) { rrab.hide = false; rrab.bub = { t: 'Psst. This way. I am late, I am late.', life: 4 }; toast('Something white moves by the exit door.', 3); } } else { RM.rt = 0; if (!rrab.hide) { rrab.hide = true; } }
    }
    /* ---------- loop ---------- */
    function step(dt, t) {
      if (!talking && started) {
        var sp = 3.0 * dt, tr = 2.1 * dt, fx = 0, fy = 0;
        if (keys.tl) { P.a -= tr; turnTo = null; } if (keys.tr) { P.a += tr; turnTo = null; }
        if (keys.f) { fx += Math.cos(P.a); fy += Math.sin(P.a); } if (keys.b) { fx -= Math.cos(P.a); fy -= Math.sin(P.a); } if (keys.sl) { fx += Math.sin(P.a); fy -= Math.cos(P.a); } if (keys.sr) { fx -= Math.sin(P.a); fy += Math.cos(P.a); }
        var m = Math.hypot(fx, fy); if (m) { fx = fx / m * sp; fy = fy / m * sp; var nx = P.x + fx, ny = P.y + fy; if (!blocked(nx, P.y)) { P.x = nx; } if (!blocked(P.x, ny)) { P.y = ny; } }
        if (turnTo) { var d = turnTo.a - P.a; while (d > Math.PI) { d -= 2 * Math.PI; } while (d < -Math.PI) { d += 2 * Math.PI; } if (Math.abs(d) < .02) { P.a = turnTo.a; turnTo = null; } else { P.a += d * Math.min(1, dt * 5); } }
      }
      if (started && !talking && !xfer && !inRoom) {
        armT -= dt; saveT -= dt; if (saveT <= 0) { saveT = .8; if (!inRoom) try { sessionStorage.setItem('fpPos', JSON.stringify({ x: P.x, y: P.y, a: P.a, t: Date.now() })); } catch (e) { } }
        if (armT <= 0) {
          var bt = things.filter(function (q) { return q.id === 'bart'; })[0], nearBar = Math.hypot(P.x - 40.0, P.y - 12.0) < 1.6 || (bt && Math.hypot(P.x - bt.x, P.y - bt.y) < 1.7), nearRec = P.y > 0 && P.y < 7.2 && P.x > 43.5 && P.x < 52.5;
          var rc = things.filter(function (q) { return q.id === 'recep'; })[0], far = Math.hypot(P.x - 40.0, P.y - 12.0) > 3.4 && Math.hypot(P.x - 48, P.y - 4.6) > 3.8;
          if (far) { engaged = 0; }
          if (!engaged && (nearBar || nearRec)) { engaged = 1; var who = nearBar ? bt : rc; if (who) { turnTo = { a: Math.atan2(who.y - P.y, who.x - P.x) }; tgt = who; openTalk(who); } }
        }
      }
      if (seq) { seqStep(dt); } roomStep(dt);
      doorSync(); if (lockCd > 0) { lockCd -= dt; } if (map[10][DX] === 5 && Math.hypot(P.x - 22.6, P.y - 10.5) < 1.0 && lockCd <= 0) { lockCd = 5; toast('Locked. The way in is the picture frame in News.', 3.6); }
      if (started) { things.forEach(function (th) {
        if (th.hide) { return; }
        if (th.bub) { th.bub.life -= dt; if (th.bub.life <= 0) { th.bub = null; } }
        if (th.kind !== 'recep' && th.kind !== 'bar' && th.kind !== 'spec') { return; }
        var d = Math.hypot(th.x - P.x, th.y - P.y), lim = th.kind === 'spec' ? 3.6 : 5.2; if (d > lim + 1.2) { th.heard = 0; }
        if (d < lim && !th.bub && !talking && t >= (th.nextSay || 0)) { var L = AMB[th.kind === 'spec' ? 'spec' : th.kind], line = th.kind === 'spec' ? ((SPEC[th.key] && SPEC[th.key].intro) || 'Good day. How can I help?').split(/(?<=[.!?])\s/)[0] + ' Press E to talk.' : L[(th.heard || 0) % L.length]; th.heard = (th.heard || 0) + 1; th.bub = { t: line, life: 6.5 }; th.nextSay = t + 11; }
      }); }
      /* guests wander */
      things.forEach(function (th) { if (!th.walk) { return; } var wp = th.wp[th.wi], dx = wp[0] - th.x, dy = wp[1] - th.y, d = Math.hypot(dx, dy); if (d < .15) { th.wi = 1 - th.wi; return; } var nx = th.x + dx / d * th.spd * dt, ny = th.y + dy / d * th.spd * dt; if (Math.hypot(nx - P.x, ny - P.y) > .55 && !talking) { th.x = nx; th.y = ny; } th.face = dx < 0 ? 1 : 0; });
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) { toastEl.classList.remove('on'); } }
    }
    function frame(ts) {
      if (!alive) { return; } if (!root_.isConnected || (location.hash !== '#lobby' && location.hash !== '' && location.hash !== '#home')) { stop(); return; }
      var t = ts / 1000, dt = Math.min(.05, t - lastT || .016); lastT = t; step(dt, t); render(t); drawMap();
      if (tgt && tgt.kind === 'wall' && WN[tgt.wall]) { tgt.name = WN[tgt.wall]; }
      tgtEl.textContent = (!talking && started && tgt && tgt.kind !== 'prop') ? '[E] ' + (tgt.kind === 'guest' ? 'Speak to the guest' : tgt.kind === 'wall' ? tgt.name : tgt.kind === 'cab' ? 'Arcade cabinet' : tgt.kind === 'news' ? 'Read the newspaper' : tgt.kind === 'shop' ? 'Visit the shop' : tgt.kind === 'pen' ? tgt.name : 'Speak with ' + tgt.name) : '';
      requestAnimationFrame(frame);
    }
    try { var exK = sessionStorage.getItem('fpExtract'); if (exK) { sessionStorage.removeItem('fpExtract'); setTimeout(function () { if (!started) { beginPlay(); } startExtraction(SPEC[exK] ? exK : 'land'); }, 700); } } catch (e) { }
    function stop() { alive = false; window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); clearInterval(typeTimer); }
    window.addEventListener('hashchange', function () { if (location.hash !== '#lobby') { stop(); } }, { once: true });
    requestAnimationFrame(function (ts) { lastT = ts / 1000; frame(ts); });
    root_.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[data-rabbit]'); if (a && !rhOk()) { e.preventDefault(); toast('Locked. The way in is the picture frame in News.', 3.6); location.hash = '#news'; } });
    root_.__fpApi = { P: P, things: things, openTalk: openTalk, closeTalk: closeTalk, begin: beginPlay, state: function () { return { x: P.x, y: P.y, a: P.a, talking: !!talking, tgt: tgt && tgt.name }; } };
    if (location.search.indexOf('fpdemo') > -1) { beginPlay(); }
  }

  /* ---------- styles ---------- */
  (function () {
    var s = document.createElement('style'); s.id = 'fp-css';
    s.textContent = '.fp .fp-term{background:#000;color:#39ff6a;margin:0 0 14px;font:600 15px/1.6 "IBM Plex Mono",ui-monospace,monospace;padding:12px 16px;border:2px solid #14541f;border-radius:6px;text-shadow:0 0 6px rgba(57,255,106,.6);min-height:6.4em;white-space:pre-line}.fp-cur{display:inline-block;width:.6em;height:1.05em;background:#39ff6a;vertical-align:-.15em;animation:fpb 1s steps(1) infinite}@keyframes fpb{50%{opacity:0}}' + '.fp{max-width:1100px;margin:0 auto}.fp h1{margin:0 0 6px}.fp-lead{margin:0 0 14px;color:#b9b3a3;max-width:70ch}' +
      '.fp-stage{position:relative;aspect-ratio:16/9;background:#04060a;border:3px solid #c9a24b;border-radius:3px;box-shadow:0 0 0 1px #000,0 18px 50px rgba(0,0,0,.6);overflow:hidden;outline:none;user-select:none;-webkit-user-select:none;touch-action:none}.fp-stage.nw{aspect-ratio:4/3}' +
      '.fp-ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.fp-gl{position:absolute;inset:0;width:100%;height:100%;display:block}.fp-glon .fp-cv{opacity:0}.fp-cv{position:absolute;inset:0;width:100%;height:100%;image-rendering:auto;display:block;cursor:grab}' +
      '.fp-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 65%,rgba(0,0,0,.35) 100%)}.fp-scan{position:absolute;inset:0;pointer-events:none;background:none}' +
      '.fp-tag{position:absolute;left:10px;top:8px;font:700 13px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.14em;color:#39ff88;text-shadow:0 0 6px rgba(57,255,136,.6);pointer-events:none}.fp-map{position:absolute;right:8px;top:8px;width:132px;height:96px;border:1px solid #2f6a6a;pointer-events:none;image-rendering:pixelated;opacity:.92}.nw .fp-map{width:96px;height:70px}' +
      '.fp-cross{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;pointer-events:none;opacity:.8}.fp-cross::before,.fp-cross::after{content:"";position:absolute;background:#39ff88;box-shadow:0 0 4px rgba(57,255,136,.8)}.fp-cross::before{left:6px;top:0;width:2px;height:14px;clip-path:polygon(0 0,100% 0,100% 35%,0 35%,0 65%,100% 65%,100% 100%,0 100%)}.fp-cross::after{top:6px;left:0;height:2px;width:14px;clip-path:polygon(0 0,35% 0,35% 100%,0 100%,65% 0,100% 0,100% 100%,65% 100%)}' +
      '.fp-tgt{position:absolute;left:50%;top:calc(50% + 22px);transform:translateX(-50%);font:700 15px "IBM Plex Mono",monospace;color:#ffd34a;background:rgba(6,10,16,.88);border:1px solid #c9a24b;padding:3px 9px;pointer-events:none;white-space:nowrap}.fp-tgt:empty{display:none}' +
      '.fp-toast{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);max-width:86%;text-align:center;font:600 15px/1.4 "IBM Plex Sans",sans-serif;color:#fff;background:rgba(6,16,16,.9);border:1px solid #2f6a6a;padding:6px 12px;opacity:0;transition:opacity .3s;pointer-events:none}.fp-toast.on{opacity:1}.talking .fp-toast{display:none}' +
      '.fp-talk{position:absolute;left:0;right:0;bottom:0;max-height:62%;overflow:auto;background:linear-gradient(180deg,rgba(6,14,20,.9),rgba(4,8,12,.96));border-top:2px solid #c9a24b;padding:12px 16px 12px;color:#f4f8f6;font:17px/1.55 "IBM Plex Sans",sans-serif}' +
      '.fp-who{display:flex;gap:10px;align-items:baseline;margin:0 0 4px}.fp-who b{font:700 15px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#ffd34a;text-transform:uppercase}.fp-who span{font:12px "IBM Plex Mono",monospace;color:#8fb3b3}' +
      '.fp-say{min-height:3em;margin:0 0 10px;cursor:pointer}.fp-btns{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.fp-b{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border:1.5px solid #c9a24b;background:rgba(201,162,75,.16);color:#fff1c4;font:600 15px "IBM Plex Sans",sans-serif;text-decoration:none;cursor:pointer;border-radius:2px}.fp-b:hover,.fp-b:focus-visible{background:#c9a24b;color:#0b0b0d}' +
      '.fp-ask{display:flex;gap:8px}.fp-ask input{flex:1;min-width:0;min-height:38px;padding:0 10px;background:#05090e;color:#e8f6ee;border:1.5px solid #2f6a6a;font:16px "IBM Plex Mono",monospace;border-radius:2px}.fp-ask input:focus{outline:none;border-color:#39ff88}.fp-ask button{min-height:38px;padding:0 14px;background:#39ff88;color:#04120a;border:0;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;cursor:pointer;text-transform:uppercase;border-radius:2px}.fp-ask .fp-leave{background:transparent;color:#b9b3a3;border:1.5px solid #4a5a5a}' +
      '.fp-start{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(3,6,10,.55);cursor:pointer;text-align:center;color:#ffe9a8}.fp-start.off{display:none}.fp-start div{border:2px solid #c9a24b;background:rgba(6,12,18,.9);padding:16px 24px}.fp-start b{display:block;font:700 18px "Special Elite","Courier New",monospace;letter-spacing:.06em}.fp-start span{display:block;margin-top:6px;font:12px "IBM Plex Mono",monospace;color:#8fb3b3}' +
      '.fp-pad{display:none;gap:8px;justify-content:center;margin:10px 0 0;flex-wrap:wrap}.fp-pad button{min-width:58px;min-height:52px;font:700 18px sans-serif;background:#10161f;color:#ffd34a;border:1.5px solid #c9a24b;border-radius:6px;touch-action:none}.fp-pad .fp-talkb{font:700 13px "IBM Plex Mono",monospace;letter-spacing:.08em;background:#c9a24b;color:#0b0b0d;padding:0 16px}' +
      '@media(pointer:coarse),(max-width:760px){.fp-pad{display:flex}.fp-keys{display:none}}' +
      '.fp-keys{margin:10px 0 0;font:12px "IBM Plex Mono",monospace;color:#8fb3b3}.fp-keys kbd{display:inline-block;margin:0 2px;padding:1px 6px;border:1px solid #4a5a5a;border-bottom-width:2px;border-radius:3px;color:#e8f6ee;background:#10161f}' +
      '.fp-dir{margin:12px 0 0;font:13px/2 "IBM Plex Sans",sans-serif;color:#b9b3a3}.fp-dir b{color:#ffd34a;margin-right:6px}.fp-dir a{margin-right:12px;color:#ffe9a8}' +
      '.fp-fade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .7s;z-index:6}.fp-fade.on{opacity:1}.fp-car{position:absolute;inset:0;width:100%;height:100%;z-index:5;background:#000}.fp-skip{position:absolute;right:12px;bottom:12px;z-index:7;background:rgba(8,10,16,.85);color:#f3ead3;border:1px solid #c9a24b;padding:8px 12px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}' +
      '@media(max-width:560px){.fp-talk{max-height:75%;padding:10px 12px;font-size:14px}.fp-tag{font-size:9px}}';
    document.head.appendChild(s);
  })();
  var figs = {};
  /* the same drawn character the 3D lobby uses for each specialist, so the interrogation room can show them identically */
  function figure(key) { if (!SPECS[key]) { return null; } return figs[key] || (figs[key] = personCanvas(SPECS[key].o)); }
  root.FPLobby = { html: html, mount: mount, figure: figure };
})(window);
