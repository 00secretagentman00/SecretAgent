/* Item illustrations for Pack your Bags. Each is drawn at 96 x 96 with soft shading so it reads clearly.
   Use:  ItemArt.paint(canvas, "cubes")      names: cubes toiletry scale crossbody journal bands adapter pouch hooks gift
   To use a real photo instead, put  image: "<url>"  on the item in packing-game-data.js. */
(function (root) {
  'use strict';
  var K = '#1d1b2e';
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lg(c, x0, y0, x1, y1, a, b, m) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); if (m) { g.addColorStop(0.5, m); } g.addColorStop(1, b); return g; }
  function body(c, x, y, w, h, r, a, b, line) { rr(c, x, y, w, h, r); c.fillStyle = lg(c, x, y, x + w * 0.4, y + h, a, b); c.fill(); c.lineWidth = 3; c.strokeStyle = line || K; c.stroke(); }
  function gloss(c, x, y, w, h, r) { rr(c, x, y, w, h, r); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); }
  function shadow(c, cx, cy, rx, ry) { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,.22)'; c.fill(); }
  function line(c, pts, w, col, cap) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) { c.lineTo(pts[i], pts[i + 1]); } c.lineWidth = w; c.strokeStyle = col; c.lineCap = cap || 'round'; c.lineJoin = 'round'; c.stroke(); }
  function circ(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (stroke) { c.lineWidth = lw || 2.5; c.strokeStyle = stroke; c.stroke(); } }

  function cubeBag(c, x, y, w, h, a, b, trim) {
    line(c, [x + w * 0.3, y + 2, x + w * 0.3, y - 8, x + w * 0.7, y - 8, x + w * 0.7, y + 2], 4, K);
    body(c, x, y, w, h, 8, a, b);
    gloss(c, x + 5, y + 5, w - 10, 9, 4);
    c.fillStyle = 'rgba(255,255,255,.3)'; for (var i = 0; i < 3; i++) { rr(c, x + 7 + i * 6, y + h * 0.5, 4, h * 0.3, 2); c.fill(); }   /* mesh window */
    rr(c, x + 5, y + h * 0.5 - 2, w - 10, h * 0.34, 4); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
    line(c, [x + 8, y + 18, x + w - 8, y + 18], 3, trim); circ(c, x + w - 9, y + 18, 3.5, '#f6f1e3', K, 2);
  }
  var ART = {
    cubes: function (c) {
      shadow(c, 48, 86, 38, 6);
      cubeBag(c, 8, 38, 44, 46, '#ffb450', '#d77a1c', '#8a4a10');
      cubeBag(c, 38, 18, 48, 62, '#46d6bf', '#198a7a', '#0e5a50');
    },
    toiletry: function (c) {
      shadow(c, 48, 86, 38, 6);
      body(c, 66, 8, 14, 34, 4, '#ffffff', '#c9d2e0'); c.fillStyle = '#e24b57'; rr(c, 68, 4, 10, 8, 2); c.fill(); c.fillStyle = '#5a76d8'; c.fillRect(66, 20, 14, 8);   /* bottle */
      line(c, [30, 34, 30, 24, 62, 24, 62, 34], 4, K);
      body(c, 8, 32, 80, 52, 14, '#b490ff', '#6a43c2');
      gloss(c, 14, 36, 68, 12, 6);
      line(c, [14, 56, 82, 56], 4, K); line(c, [14, 56, 82, 56], 1.5, '#e6dcff');
      circ(c, 80, 56, 5, '#f6f1e3', K, 2.5);
      rr(c, 20, 64, 24, 12, 4); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); c.font = 'bold 9px sans-serif'; c.fillStyle = '#fff'; c.fillText('TRAVEL', 22, 73);
    },
    scale: function (c) {
      shadow(c, 48, 88, 22, 5);
      c.lineWidth = 4; c.strokeStyle = K; c.beginPath(); c.arc(48, 12, 9, Math.PI, 0); c.stroke();
      body(c, 26, 18, 44, 56, 12, '#e6ebf3', '#8f9bb0');
      gloss(c, 31, 22, 34, 8, 4);
      rr(c, 33, 31, 30, 18, 4); c.fillStyle = K; c.fill(); rr(c, 35, 33, 26, 14, 3); c.fillStyle = lg(c, 0, 33, 0, 47, '#b9f59a', '#6fd06a'); c.fill();
      c.font = 'bold 12px monospace'; c.fillStyle = '#1b3a1b'; c.fillText('23.4', 38, 45);
      circ(c, 40, 61, 5, '#e24b57', K, 2); circ(c, 56, 61, 5, '#5a76d8', K, 2);
      c.lineWidth = 4; c.strokeStyle = K; c.beginPath(); c.moveTo(48, 74); c.lineTo(48, 82); c.arc(52, 82, 4, Math.PI, Math.PI * 0.2, true); c.stroke();
    },
    crossbody: function (c) {
      shadow(c, 48, 88, 34, 5);
      c.lineWidth = 5; c.strokeStyle = '#5e3a21'; c.beginPath(); c.moveTo(24, 40); c.bezierCurveTo(20, 4, 76, 4, 72, 40); c.stroke();
      body(c, 12, 38, 72, 48, 12, '#b9733f', '#6e4222');
      rr(c, 12, 38, 72, 26, 12); c.fillStyle = lg(c, 0, 38, 0, 64, '#d08c52', '#8a5430'); c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      c.setLineDash([4, 3]); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,230,190,.8)'; rr(c, 16, 42, 64, 18, 8); c.stroke(); c.setLineDash([]);
      circ(c, 48, 62, 6, '#f6c445', K, 2.5); gloss(c, 18, 70, 60, 6, 3);
    },
    journal: function (c) {
      shadow(c, 50, 88, 30, 5);
      body(c, 20, 6, 58, 80, 8, '#4f8cf0', '#27479a');
      c.fillStyle = '#1b2f6e'; c.fillRect(20, 9, 8, 74);
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(22, 14, 1.6, 64);
      rr(c, 66, 6, 7, 80, 2); c.fillStyle = '#e24b57'; c.fill();
      circ(c, 48, 38, 14, '#f6c445', K, 2.5); circ(c, 48, 38, 9, 'rgba(255,255,255,.2)'); c.fillStyle = K; c.beginPath(); c.moveTo(48, 28); c.lineTo(52, 38); c.lineTo(48, 48); c.lineTo(44, 38); c.fill();
      line(c, [34, 62, 64, 62], 3, 'rgba(255,255,255,.75)'); line(c, [38, 70, 60, 70], 3, 'rgba(255,255,255,.5)');
    },
    bands: function (c) {
      shadow(c, 48, 86, 36, 5);
      function band(cx, cy, a, b) {
        c.beginPath(); c.ellipse(cx, cy, 26, 16, 0, 0, 7); c.lineWidth = 13; c.strokeStyle = K; c.stroke();
        c.beginPath(); c.ellipse(cx, cy, 26, 16, 0, 0, 7); c.lineWidth = 9; c.strokeStyle = lg(c, 0, cy - 16, 0, cy + 16, a, b); c.stroke();
        c.beginPath(); c.ellipse(cx, cy, 26, 16, 0, Math.PI * 1.1, Math.PI * 1.7); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke();
        circ(c, cx, cy + 16, 5, '#f6f1e3', K, 2.5);
      }
      band(48, 28, '#6ee8d2', '#1f9f8a'); band(48, 62, '#ffa6c8', '#d65a8e');
    },
    adapter: function (c) {
      shadow(c, 48, 88, 30, 5);
      body(c, 34, 6, 8, 20, 2, '#e6e9ef', '#8d96a8'); body(c, 54, 6, 8, 20, 2, '#e6e9ef', '#8d96a8');
      body(c, 20, 22, 56, 62, 12, '#ffffff', '#c3cad8');
      gloss(c, 25, 26, 46, 8, 4);
      rr(c, 28, 40, 18, 12, 4); c.fillStyle = K; c.fill(); rr(c, 50, 40, 18, 12, 4); c.fillStyle = K; c.fill();
      circ(c, 37, 46, 2.6, '#5b6377'); circ(c, 59, 46, 2.6, '#5b6377');
      rr(c, 28, 58, 40, 8, 3); c.fillStyle = '#dfe3ec'; c.fill(); c.lineWidth = 2; c.strokeStyle = K; c.stroke(); c.fillStyle = K; c.fillRect(32, 61, 10, 3); c.fillRect(46, 61, 10, 3);
      circ(c, 62, 74, 3.5, '#52d37a', K, 2);
    },
    pouch: function (c) {
      shadow(c, 48, 88, 30, 5);
      line(c, [48, 12, 48, 2], 4, '#e24b57'); circ(c, 48, 4, 5, 'rgba(0,0,0,0)', '#e24b57', 3);
      body(c, 22, 12, 52, 74, 12, '#d9f6ff', '#8fd3ea');
      rr(c, 22, 12, 52, 12, 8); c.fillStyle = '#f6c445'; c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      body(c, 31, 30, 34, 50, 6, '#2d3a63', '#12172b');
      rr(c, 34, 34, 28, 38, 3); c.fillStyle = lg(c, 34, 34, 62, 72, '#5aa0ff', '#8b5cf0'); c.fill();
      circ(c, 48, 76, 2, '#e6ecff'); gloss(c, 26, 28, 7, 52, 3);
    },
    neckpillow: function (c) {
      shadow(c, 48, 86, 36, 6);
      c.beginPath(); c.moveTo(22, 20); c.bezierCurveTo(8, 24, 8, 70, 30, 76); c.bezierCurveTo(40, 78, 42, 66, 38, 58); c.bezierCurveTo(30, 52, 30, 44, 38, 36); c.bezierCurveTo(44, 28, 40, 16, 22, 20); c.closePath();
      c.fillStyle = lg(c, 10, 20, 44, 76, '#7aa8ff', '#3b5fc4'); c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      c.beginPath(); c.moveTo(74, 20); c.bezierCurveTo(88, 24, 88, 70, 66, 76); c.bezierCurveTo(56, 78, 54, 66, 58, 58); c.bezierCurveTo(66, 52, 66, 44, 58, 36); c.bezierCurveTo(52, 28, 56, 16, 74, 20); c.closePath();
      c.fillStyle = lg(c, 86, 20, 52, 76, '#8db6ff', '#3b5fc4'); c.fill(); c.stroke();
      rr(c, 30, 14, 36, 10, 5); c.fillStyle = '#5b82e8'; c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      circ(c, 48, 19, 3, '#f6f1e3', K, 2); line(c, [14, 32, 12, 52], 3, 'rgba(255,255,255,.5)');
    },
    bottles: function (c) {
      shadow(c, 48, 88, 38, 6);
      var cols = [['#ff8fb0', '#d64a7a'], ['#7fe0c8', '#1fa088'], ['#ffd45e', '#d9962a'], ['#9ab8ff', '#4a6ad8']];
      cols.forEach(function (k, i) { var x = 8 + i * 20, h = 40 + (i % 2) * 8; body(c, x, 84 - h, 16, h, 6, k[0], k[1]); rr(c, x + 2, 84 - h - 10, 12, 10, 3); c.fillStyle = '#f6f1e3'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = K; c.stroke(); rr(c, x + 4, 84 - h + 8, 8, 12, 2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); gloss(c, x + 2, 84 - h + 3, 3, h - 10, 1.5); });
    },
    hammock: function (c) {
      shadow(c, 48, 88, 34, 5);
      line(c, [10, 10, 10, 40], 4, K); line(c, [86, 10, 86, 40], 4, K); rr(c, 4, 6, 88, 8, 4); c.fillStyle = '#c9d2e6'; c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      c.beginPath(); c.moveTo(10, 38); c.bezierCurveTo(24, 82, 72, 82, 86, 38); c.closePath(); c.fillStyle = lg(c, 10, 38, 86, 80, '#ff9a6b', '#d9503a'); c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(22 + i * 16, 44); c.lineTo(26 + i * 15, 74); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(20, 44, 56, 3);
    },
    cruisetags: function (c) {
      shadow(c, 48, 88, 36, 5);
      [[8, 30, '#ff7a6e', '#d63a3a'], [30, 18, '#5ec8ff', '#2a82c8'], [52, 30, '#ffd45e', '#d9962a']].forEach(function (t) { line(c, [t[0] + 15, t[1] + 6, t[0] + 15, t[1] - 10], 3, K); circ(c, t[0] + 15, t[1] - 10, 4, 'rgba(0,0,0,0)', K, 2.5); body(c, t[0], t[1], 30, 46, 6, 'rgba(255,255,255,.85)', 'rgba(210,225,240,.9)'); rr(c, t[0] + 4, t[1] + 8, 22, 28, 3); c.fillStyle = lg(c, t[0] + 4, t[1] + 8, t[0] + 26, t[1] + 36, t[2], t[3]); c.fill(); c.lineWidth = 2; c.strokeStyle = K; c.stroke(); c.fillStyle = '#fff'; c.fillRect(t[0] + 8, t[1] + 14, 14, 2); c.fillRect(t[0] + 8, t[1] + 20, 10, 2); circ(c, t[0] + 15, t[1] + 40, 2.2, K); });
    },
    badge: function (c) {
      shadow(c, 48, 88, 30, 5);
      line(c, [48, 4, 48, 24], 4, '#3b5fc4'); rr(c, 38, 18, 20, 12, 3); c.fillStyle = '#9aa3b8'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = K; c.stroke();
      circ(c, 48, 34, 7, '#cfd6e6', K, 2.5); line(c, [48, 40, 48, 50], 3, '#555');
      body(c, 20, 48, 56, 36, 6, '#ffffff', '#dfe6f2'); rr(c, 24, 52, 20, 24, 3); c.fillStyle = lg(c, 24, 52, 44, 76, '#6fb6e8', '#2f6fb0'); c.fill(); c.lineWidth = 2; c.strokeStyle = K; c.stroke();
      c.fillStyle = K; c.fillRect(50, 54, 20, 3); c.fillRect(50, 61, 16, 3); c.fillStyle = '#e24b57'; c.fillRect(50, 70, 20, 8); gloss(c, 22, 50, 52, 6, 3);
    },
    airtag: function (c) {
      shadow(c, 48, 88, 32, 5);
      circ(c, 36, 56, 26, '#dfe5ef', K, 3); circ(c, 36, 56, 22, lg(c, 18, 38, 56, 76, '#ffffff', '#c3ccdc'), null); circ(c, 36, 56, 9, '#e9eef6', 'rgba(0,0,0,.35)', 2); c.fillStyle = '#9aa3b8'; c.font = '700 9px sans-serif'; c.textAlign = 'center'; c.fillText('\u25cf', 36, 60);
      circ(c, 66, 34, 14, '#dfe5ef', K, 3); circ(c, 66, 34, 5, '#aeb7c8', 'rgba(0,0,0,.3)', 2); circ(c, 62, 70, 12, '#dfe5ef', K, 3); circ(c, 62, 70, 4, '#aeb7c8', 'rgba(0,0,0,.3)', 2);
      c.strokeStyle = '#2f9bff'; c.lineWidth = 2.5; [10, 15].forEach(function (r) { c.beginPath(); c.arc(80, 18, r, Math.PI * .9, Math.PI * 1.6); c.stroke(); });
    },
    powerbank: function (c) {
      shadow(c, 48, 88, 34, 5);
      body(c, 14, 20, 68, 56, 10, '#4a5578', '#232a44'); gloss(c, 20, 24, 56, 8, 4); rr(c, 22, 38, 52, 26, 4); c.fillStyle = '#12172b'; c.fill();
      [0, 1, 2, 3].forEach(function (i) { rr(c, 26 + i * 12, 44, 9, 14, 2); c.fillStyle = i < 3 ? '#52d37a' : '#3a4262'; c.fill(); });
      rr(c, 62, 70, 14, 6, 2); c.fillStyle = '#aeb7c8'; c.fill(); c.lineWidth = 2; c.strokeStyle = K; c.stroke(); line(c, [78, 52, 90, 52, 90, 36], 4, '#52d37a');
    },
    hooks: function (c) {
      shadow(c, 48, 86, 36, 5);
      function hook(x) { body(c, x, 16, 28, 28, 8, '#d7dde8', '#6f7a90'); circ(c, x + 14, 30, 7, '#aeb7c8', K, 2); line(c, [x + 14, 44, x + 14, 64, x + 26, 70], 6, K); line(c, [x + 14, 44, x + 14, 64, x + 26, 70], 3, '#c3cad8'); }
      hook(10); hook(54);
    },
    gift: function (c) {
      shadow(c, 48, 88, 34, 5);
      body(c, 12, 38, 72, 46, 8, '#f0545e', '#a82633'); body(c, 8, 28, 80, 16, 6, '#ff7480', '#c23645');
      c.fillStyle = '#f6c445'; c.fillRect(42, 28, 12, 56); c.strokeStyle = K; c.lineWidth = 2; c.strokeRect(42, 28, 12, 56);
      c.beginPath(); c.ellipse(36, 22, 14, 9, -0.4, 0, 7); c.fillStyle = '#f6c445'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(60, 22, 14, 9, 0.4, 0, 7); c.fill(); c.stroke();
    }
  };
  function paint(cv, name) {
    if (!cv.getContext) { return; }
    if (cv.width !== 96) { cv.width = 96; cv.height = 96; }
    var c = cv.getContext('2d'); c.clearRect(0, 0, 96, 96); c.save();
    (ART[name] || ART.gift)(c); c.restore();
  }
  root.ItemArt = { paint: paint, names: Object.keys(ART) };
})(window);
