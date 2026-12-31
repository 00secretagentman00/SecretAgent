/* Pack your bags: pixel-art packing game, checklist, print sheet and QR code.
   Everything about the items (names, rooms, spots, shop links) comes from
   packing-game-data.js. This file only draws and runs the game. */
(function () {
  'use strict';

  var D = window.TRAVEL_SITE_DATA || {};
  var SW = 160, SH = 144, SP = 18, SOFF = 3;               /* house picture size, item size */
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pct(v, of) { return (v / of * 100).toFixed(3); }

  /* ---------- data lookups ---------- */
  var ROOMS = {};
  (D.rooms || []).forEach(function (r) { ROOMS[r.id] = r.name; });
  var ITEMS = (D.items || []).filter(function (it) { return /^[A-Za-z0-9]+$/.test(it.id || ''); });
  var BY_ID = {};
  ITEMS.forEach(function (it) { BY_ID[it.id] = it; });
  var PRODUCTS = {};
  (D.shop || []).forEach(function (s) { (s.products || []).forEach(function (p) { PRODUCTS[p.id] = p; }); });

  /* a picture of an item: your own photo if the item has  image: "url", otherwise the drawn illustration */
  function thumb(it, cls) {
    if (it.image) { return '<img class="' + cls + '" src="' + esc(it.image) + '" alt="" loading="lazy">'; }
    return '<canvas class="' + cls + '" width="96" height="96" data-sprite="' + esc(it.sprite) + '" aria-hidden="true"></canvas>';
  }
  function where(it) { return (ROOMS[it.room] || it.room || '') + (it.spot ? ', ' + it.spot : ''); }
  function shopProduct(it) {
    var p = it.shop ? PRODUCTS[it.shop] : null;
    if (!p) { return null; }
    return (p.verified === true || D.previewMode === true) ? p : null;
  }

  /* ---------- pixel art: palette and item sprites (12 x 12) ---------- */
  var K = '#1d1b2e', WH = '#f6f1e3';
  function r(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function cube(c, x, y, w, h, fill, hi, dk) {
    r(c, K, x, y, w, h); r(c, fill, x + 1, y + 1, w - 2, h - 2);
    r(c, hi, x + 1, y + 1, w - 2, 1); r(c, dk, x + 1, y + h - 2, w - 2, 1);
    r(c, K, x + 1, y + 3, w - 2, 1); r(c, WH, x + w - 3, y + 2, 1, 3);
  }
  function band(c, y, col) { r(c, K, 1, y, 10, 4); r(c, col, 2, y + 1, 8, 2); r(c, WH, 5, y + 1, 2, 2); }
  function hook(c, x) {
    r(c, K, x, 2, 5, 5); r(c, '#b6bfcb', x + 1, 3, 3, 3); r(c, '#6a7384', x + 1, 5, 3, 1);
    r(c, K, x + 2, 7, 1, 3); r(c, K, x + 2, 9, 3, 1);
  }
  var SPRITES = {
    cubes: function (c) {
      cube(c, 0, 4, 7, 8, '#f29b38', '#f8c36a', '#c76f1c');
      cube(c, 5, 0, 7, 9, '#2fb8a3', '#6fd8c6', '#1b7f72');
    },
    toiletry: function (c) {
      r(c, K, 9, 0, 3, 5); r(c, WH, 10, 2, 1, 3); r(c, '#d9444b', 10, 1, 1, 1);
      r(c, K, 4, 2, 4, 1); r(c, K, 3, 3, 1, 2); r(c, K, 8, 3, 1, 2);
      r(c, K, 1, 4, 10, 8); r(c, '#9168dc', 2, 5, 8, 6); r(c, '#b79af0', 2, 5, 8, 1);
      r(c, '#5f3fa3', 2, 10, 8, 1); r(c, K, 2, 7, 8, 1); r(c, WH, 8, 6, 1, 2);
    },
    scale: function (c) {
      r(c, K, 4, 0, 4, 1); r(c, K, 4, 1, 1, 1); r(c, K, 7, 1, 1, 1);
      r(c, K, 3, 2, 6, 8); r(c, '#b6bfcb', 4, 3, 4, 6);
      r(c, K, 4, 3, 4, 3); r(c, '#a7e87c', 5, 4, 2, 1);
      r(c, '#d9444b', 5, 7, 2, 1); r(c, '#6a7384', 4, 8, 4, 1);
      r(c, K, 5, 10, 1, 2); r(c, K, 6, 11, 2, 1);
    },
    crossbody: function (c) {
      r(c, '#5e3a21', 3, 0, 6, 1); r(c, '#5e3a21', 3, 1, 1, 3); r(c, '#5e3a21', 8, 1, 1, 3);
      r(c, K, 2, 4, 8, 8); r(c, '#9a6338', 3, 5, 6, 6); r(c, '#5e3a21', 3, 5, 6, 4);
      r(c, '#f8d44c', 5, 8, 2, 1); r(c, '#b88252', 3, 10, 6, 1);
    },
    journal: function (c) {
      r(c, K, 2, 0, 8, 12); r(c, '#4a86e8', 3, 1, 6, 10); r(c, '#2b57a6', 3, 1, 1, 10);
      r(c, '#d9444b', 8, 1, 1, 10); r(c, '#f8d44c', 5, 4, 2, 3); r(c, '#fff0a8', 5, 4, 2, 1);
    },
    bands: function (c) { band(c, 1, '#2fb8a3'); band(c, 6, '#ef86b0'); },
    adapter: function (c) {
      r(c, '#6a7384', 3, 0, 2, 3); r(c, '#6a7384', 7, 0, 2, 3);
      r(c, K, 2, 3, 8, 8); r(c, WH, 3, 4, 6, 6); r(c, '#d9d3c4', 3, 9, 6, 1);
      r(c, K, 4, 5, 2, 2); r(c, K, 7, 5, 2, 2); r(c, '#52b36a', 4, 8, 1, 1);
    },
    pouch: function (c) {
      r(c, '#d9444b', 5, 0, 2, 1); r(c, K, 2, 1, 8, 10); r(c, '#d4f1f8', 3, 2, 6, 8);
      r(c, K, 4, 3, 4, 7); r(c, '#4a86e8', 5, 4, 2, 5); r(c, '#f8d44c', 3, 2, 6, 1);
    },
    hooks: function (c) { hook(c, 1); hook(c, 6); },
    gift: function (c) {
      r(c, K, 1, 3, 10, 9); r(c, '#d9444b', 2, 4, 8, 7); r(c, '#f8d44c', 5, 3, 2, 9);
      r(c, '#f8d44c', 2, 7, 8, 2); r(c, '#f8d44c', 3, 1, 3, 2); r(c, '#f8d44c', 6, 1, 3, 2);
    }
  };
  function paintSprite(cv) {
    if (window.ItemArt) { ItemArt.paint(cv, cv.getAttribute('data-sprite')); return; }
    var c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    (SPRITES[cv.getAttribute('data-sprite')] || SPRITES.gift)(c);
  }
  function paintSuitcase(cv) {
    var c = cv.getContext('2d');
    c.clearRect(0, 0, 24, 18);
    r(c, K, 7, 0, 10, 1); r(c, K, 7, 1, 1, 2); r(c, K, 16, 1, 1, 2);
    r(c, K, 1, 3, 22, 14); r(c, '#d9444b', 2, 4, 20, 12); r(c, '#f07a7f', 2, 4, 20, 1); r(c, '#9c2a34', 2, 15, 20, 1);
    r(c, '#8a5230', 6, 4, 2, 12); r(c, '#8a5230', 16, 4, 2, 12);
    r(c, '#f8d44c', 6, 9, 2, 2); r(c, '#f8d44c', 16, 9, 2, 2);
    r(c, '#4a86e8', 10, 6, 4, 3); r(c, '#f8d44c', 11, 11, 3, 3); r(c, '#52b36a', 9, 12, 2, 2);
  }

  /* ---------- pixel art: the house, seen from above (160 x 144) ---------- */
  var seed = 11;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }

  function paintScene(cv) {
    cv.width = SW * 2; cv.height = SH * 2;
    var c = cv.getContext('2d');
    c.scale(2, 2);
    seed = 11;
    function R(col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
    function box(x, y, w, h, fill, hi, sh) {
      R('rgba(0,0,0,.22)', x + 1.5, y + 2, w, h);
      R(K, x, y, w, h); R(fill, x + 1, y + 1, w - 2, h - 2);
      if (hi) { R(hi, x + 1, y + 1, w - 2, 1); }
      if (sh) { R(sh, x + 1, y + h - 2, w - 2, 1); }
    }
    function shade(x, y, w, h) { R('rgba(0,0,0,.16)', x, y, w, 2); R('rgba(0,0,0,.16)', x, y, 2, h); }

    /* garden */
    R('#5cae4f', 0, 0, SW, SH);
    for (var g = 0; g < 700; g++) { R(rnd() < 0.5 ? '#4f9f46' : '#7ccd68', rnd() * SW, rnd() * SH, 0.5, 1.5); }
    for (var i = 0; i < 260; i++) {
      R(rnd() < 0.5 ? '#4b9a43' : '#70c25f', (rnd() * SW) | 0, (rnd() * SH) | 0, rnd() < 0.5 ? 1 : 2, 1);
    }
    function bush(x, y, w) {
      R('#2f7d3a', x, y + 2, w, 5); R('#2f7d3a', x + 2, y, w - 4, 7);
      R('#4caf50', x + 2, y + 1, w - 5, 2); R('#8be07a', x + 3, y + 1, 2, 1);
    }
    bush(6, 133, 16); bush(26, 135, 12); bush(100, 133, 18); bush(146, 132, 12);
    [[24, 141, '#ef86b0'], [46, 139, '#f8d44c'], [60, 141, '#ffffff'], [74, 138, '#ef86b0'],
     [88, 141, '#f8d44c'], [122, 142, '#ffffff'], [150, 141, '#ef86b0']].forEach(function (f) {
      R(f[2], f[0], f[1], 2, 2); R('#f8d44c', f[0], f[1], 1, 1);
    });

    /* house walls */
    R('rgba(0,0,0,.28)', 6, 7, 154, 126);
    R(K, 3, 3, 154, 126);
    R('#6c5a82', 4, 4, 152, 124);
    R('#8d7aa6', 4, 4, 152, 1);

    /* bedroom floor: wooden planks */
    R('#d99a5b', 8, 8, 78, 64);
    for (var row = 0; row * 6 < 64; row++) {
      var ry = 8 + row * 6;
      if (ry + 5 < 72) { R('#c4824a', 8, ry + 5, 78, 1); }
      for (var jx = 8 + ((row * 7) % 18) + 4; jx < 86; jx += 18) { R('#c4824a', jx, ry, 1, Math.min(5, 72 - ry)); }
    }
    shade(8, 8, 78, 64);

    /* bathroom floor: checkered tile */
    for (var ty = 0; ty < 11; ty++) {
      for (var tx = 0; tx < 11; tx++) {
        var x0 = 90 + tx * 6, y0 = 8 + ty * 6;
        R((tx + ty) % 2 ? '#c3e6f0' : '#d7f0f7', x0, y0, Math.min(6, 152 - x0), Math.min(6, 72 - y0));
      }
    }
    shade(90, 8, 62, 64);

    /* living room floor: cream tile */
    R('#ead7ab', 8, 76, 144, 48);
    for (var lx = 8; lx < 152; lx += 8) { R('#d8c08a', lx, 76, 1, 48); }
    for (var ly = 76; ly < 124; ly += 8) { R('#d8c08a', 8, ly, 144, 1); }
    shade(8, 76, 144, 48);

    /* doorways */
    R('#ead7ab', 36, 72, 16, 4); R(K, 35, 72, 1, 4); R(K, 52, 72, 1, 4);
    R('#ead7ab', 96, 72, 14, 4); R(K, 95, 72, 1, 4); R(K, 110, 72, 1, 4);
    R('#d99a5b', 86, 54, 4, 12); R(K, 86, 53, 4, 1); R(K, 86, 66, 4, 1);
    /* front door and doormat */
    R('#8a5230', 126, 124, 16, 4); R('#b5784a', 126, 124, 16, 1); R('#f8d44c', 139, 126, 1, 1);
    box(124, 129, 20, 7, '#b5483a', '#d9604f', null); R('#f2a03d', 125, 132, 18, 1);
    R('#b9b3a3', 129, 137, 9, 2); R('#a7a191', 132, 140, 9, 2); R('#b9b3a3', 129, 143, 9, 1);

    /* --- bedroom --- */
    R(K, 26, 44, 36, 24); R('#7b4fa0', 27, 45, 34, 22); R('#b48ad8', 29, 47, 30, 18); R('#e6d2f3', 33, 53, 22, 6);
    box(12, 10, 28, 32, '#8a5230', '#b5784a', '#5e3a21');                       /* bed */
    R('#f3efe6', 14, 12, 24, 28);
    box(15, 13, 10, 6, '#ffffff', '#ffffff', '#d9d3c4'); box(27, 13, 10, 6, '#ffffff', '#ffffff', '#d9d3c4');
    R('#ffffff', 14, 21, 24, 1); R('#4a86e8', 14, 22, 24, 18); R('#6ea0f0', 14, 24, 24, 2);
    R('#6ea0f0', 14, 30, 24, 2); R('#2b57a6', 14, 38, 24, 2);
    box(43, 10, 18, 14, '#b57842', '#d49a62', '#7a4a2b');                       /* nightstand + lamp */
    R('#f8d44c', 57, 10, 4, 3); R('#5e3a21', 58, 13, 2, 2);
    box(64, 10, 20, 14, '#9a6338', '#c28552', '#5e3a21');                       /* dresser + open drawer */
    box(66, 24, 16, 7, '#9a6338', '#c28552', null); R('#3a2416', 67, 25, 14, 4); R('#b5784a', 67, 29, 14, 1);
    box(12, 46, 16, 20, '#6b4a2f', '#8d6642', '#4a2f1c');                       /* wardrobe */
    R(K, 19, 47, 1, 18); R('#f8d44c', 17, 56, 1, 2); R('#f8d44c', 21, 56, 1, 2);
    box(68, 47, 14, 4, '#7a2f20', '#a8452f', null);                             /* chair */
    box(68, 51, 14, 12, '#c0553d', '#e07a5a', '#8a3a28');

    /* --- bathroom --- */
    box(94, 10, 10, 4, '#f5fbff', '#ffffff', '#bfd6e0');                        /* toilet */
    box(95, 14, 8, 9, '#f5fbff', '#ffffff', '#bfd6e0'); R('#bfe2ef', 97, 16, 4, 5);
    box(110, 10, 40, 17, '#f5fbff', '#ffffff', '#bfd6e0');                      /* bathtub */
    R('#7fd0ee', 112, 13, 36, 11); R('#a8e4f7', 114, 15, 10, 1); R('#a8e4f7', 130, 19, 14, 1);
    R('#b6bfcb', 112, 14, 2, 3);
    box(118, 30, 22, 8, '#ef86b0', '#f6b5cf', null);                            /* bath mat */
    box(92, 34, 13, 17, '#d9b27a', '#ecd0a0', '#a98250');                       /* towel shelf */
    R('#5ac8c0', 93, 35, 11, 5); R('#3a9f98', 93, 39, 11, 1);
    R('#f08a5d', 93, 41, 11, 5); R('#c26a40', 93, 45, 11, 1); R(WH, 93, 47, 11, 3);
    box(136, 32, 14, 28, '#e9d5b0', '#f7e8c8', '#b89b6a');                      /* vanity + sink */
    box(139, 35, 8, 10, '#cfe6f7', '#ffffff', '#9cc3de'); R('#6a7384', 142, 40, 2, 2); R('#b6bfcb', 141, 33, 4, 2);

    /* --- living room --- */
    R(K, 22, 92, 50, 22); R('#a83a3a', 23, 93, 48, 20); R('#d95d5d', 25, 95, 44, 16); R('#f0c04a', 25, 95, 44, 1); R('#f0c04a', 25, 110, 44, 1);
    box(88, 77, 32, 9, '#8a5a3b', '#b5784a', '#5e3a21');                        /* bookshelf */
    var spines = ['#d9444b', '#4a86e8', '#f8d44c', '#52b36a', '#9168dc', '#f29b38'];
    for (var s = 0; s < 14; s++) { R(spines[s % 6], 89 + s * 2, 78 + (s % 3 === 0 ? 1 : 0), 2, 7 - (s % 3 === 0 ? 1 : 0)); }
    box(28, 78, 38, 16, '#2a8f84', '#3fb8a9', '#1d6b62');                       /* sofa */
    R('#1f7a70', 29, 79, 36, 5);
    box(31, 84, 15, 9, '#3fb8a9', '#66d3c4', '#2a8f84'); box(47, 84, 15, 9, '#3fb8a9', '#66d3c4', '#2a8f84');
    R('#1f7a70', 29, 80, 3, 13); R('#1f7a70', 62, 80, 3, 13);
    box(34, 98, 26, 12, '#a8723f', '#cf9a62', '#6e4626');                       /* coffee table */
    box(28, 114, 34, 8, '#3a3a4a', '#5a5a6e', '#26262f');                       /* TV unit */
    R('#274a8c', 31, 115, 28, 4); R('#5a8fe0', 32, 115, 10, 1);
    R('#f29b38', 90, 104, 9, 5); R('#f29b38', 87, 103, 4, 4); R('#f29b38', 87, 102, 1, 1); R('#f29b38', 90, 102, 1, 1);
    R('#c76f1c', 92, 105, 1, 3); R('#c76f1c', 95, 105, 1, 3); R('#f29b38', 99, 105, 3, 1); R('#c76f1c', 101, 104, 1, 1);
    R(K, 88, 105, 2, 1);                                                         /* sleeping cat */
    box(142, 86, 8, 6, '#c0553d', '#e07a5a', '#8a3a28');                        /* plant */
    R('#2f7d3a', 140, 80, 12, 5); R('#3ea04f', 142, 77, 8, 9); R('#6cc96a', 143, 78, 3, 2); R('#6cc96a', 147, 82, 2, 2);
    box(126, 116, 16, 6, '#6b4a2f', '#8d6642', null); R('#c9a15a', 128, 118, 12, 1); /* mat inside front door */

    /* finishing passes at full resolution: window light, warm glow, soft edges */
    c.setTransform(1, 0, 0, 1, 0, 0);
    function beam(x, y, w, h, sk) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w + sk, y + h); c.lineTo(x + sk, y + h); c.closePath(); c.fillStyle = 'rgba(255,248,214,.16)'; c.fill(); }
    beam(24, 20, 24, 100, 40); beam(60, 20, 14, 100, 40);          /* sun through the bedroom window */
    beam(208, 150, 40, 90, 50); beam(100, 160, 40, 80, 40);        /* and the living room */
    var warm = c.createRadialGradient(150, 110, 10, 150, 110, 260); warm.addColorStop(0, 'rgba(255,236,190,.20)'); warm.addColorStop(1, 'rgba(255,236,190,0)');
    c.fillStyle = warm; c.fillRect(0, 0, SW * 2, SH * 2);
    var vg = c.createRadialGradient(SW, SH, SH * 0.55, SW, SH, SW * 1.25); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,40,.30)');
    c.fillStyle = vg; c.fillRect(0, 0, SW * 2, SH * 2);
  }

  /* ---------- game state ---------- */
  var state = { packed: [] };

  /* ---------- QR code ---------- */
  function baseUrl() {
    var b = String(D.siteUrl || '').replace(/#.*$/, '');
    if (!b) { try { b = String(location.href).replace(/#.*$/, ''); } catch (e) { b = ''; } }
    return b;
  }
  function listLink(items) {
    return baseUrl() + '#list-' + items.map(function (it) { return it.id; }).join('-');
  }
  function drawQR(cv, text) {
    var L = window.QRCodeLib;
    if (!L) { return false; }
    try {
      var qr = new L.QRCode(0, L.QRErrorCorrectLevel.M);
      qr.addData(text); qr.make();
      var n = qr.getModuleCount(), q = 4, sc = Math.max(4, Math.floor(320 / (n + q * 2)));
      cv.width = cv.height = (n + q * 2) * sc;
      var c = cv.getContext('2d');
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, cv.width, cv.height);
      c.fillStyle = '#000000';
      for (var y = 0; y < n; y++) { for (var x = 0; x < n; x++) { if (qr.isDark(y, x)) { c.fillRect((x + q) * sc, (y + q) * sc, sc, sc); } } }
      return true;
    } catch (e) { return false; }
  }

  /* ---------- overlays: print sheet and QR code ---------- */
  var sheet, qrwrap, lastFocus;
  function ensureOverlays() {
    if (sheet) { return; }
    sheet = document.createElement('div');
    sheet.id = 'sheetwrap'; sheet.className = 'overlay'; sheet.hidden = true; sheet.tabIndex = -1;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Printable packing list');
    qrwrap = document.createElement('div');
    qrwrap.id = 'qrwrap'; qrwrap.className = 'overlay'; qrwrap.hidden = true; qrwrap.tabIndex = -1;
    qrwrap.setAttribute('role', 'dialog'); qrwrap.setAttribute('aria-modal', 'true'); qrwrap.setAttribute('aria-label', 'QR code for your packing list');
    document.body.appendChild(sheet); document.body.appendChild(qrwrap);
    [sheet, qrwrap].forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-close]')) { closeOverlay(el); }
        else if (e.target === el && el === qrwrap) { closeOverlay(el); }
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeOverlay(el); } });
    });
  }
  function openOverlay(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    var b = el.querySelector('button');
    if (b) { b.focus(); } else { el.focus(); }
  }
  function closeOverlay(el) {
    el.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function openSheet(items) {
    ensureOverlays();
    var date = '';
    try { date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) {}
    sheet.innerHTML =
      '<div class="toolbar"><button type="button" class="btn" data-close>Close</button>' +
      '<p>To print, use your browser’s Print command (Ctrl+P, or ⌘P on a Mac). On a phone, use the Share or menu button and choose Print.</p></div>' +
      '<article class="sheet"><h1>Packing list</h1>' +
      '<p class="sheet-sub">' + esc(D.agencyName || '') + (date ? ' • ' + esc(date) : '') + '</p>' +
      '<ul class="sheet-list">' + items.map(function (it) {
        return '<li><span class="cb" aria-hidden="true"></span><span class="t">' + esc(it.name) + '<small>' + esc(where(it)) + '</small></span></li>';
      }).join('') + '</ul>' +
      '<p class="sheet-foot">' + items.length + (items.length === 1 ? ' item' : ' items') + '. Check each one off as you pack it.</p></article>';
    openOverlay(sheet);
  }

  function openQR(items) {
    ensureOverlays();
    var link = listLink(items);
    qrwrap.innerHTML =
      '<div class="qr-card"><h2 id="qr-title">Scan to open your list</h2>' +
      '<p>Point your phone’s camera at the code. Your packing list opens on any device.</p>' +
      '<canvas width="10" height="10" role="img" aria-label="QR code that opens your packing list"></canvas>' +
      '<p class="qr-fail" hidden>The QR code could not be drawn. Copy the link below instead.</p>' +
      '<div class="qr-link" id="qr-link">' + esc(link) + '</div>' +
      '<div class="qr-actions"><button type="button" class="btn" id="qr-copy">Copy link</button>' +
      '<button type="button" class="btn alt" data-close>Close</button></div>' +
      '<p class="qr-status" id="qr-status" role="status" aria-live="polite"></p></div>';
    var cv = qrwrap.querySelector('canvas');
    if (!drawQR(cv, link)) { cv.hidden = true; qrwrap.querySelector('.qr-fail').hidden = false; }
    qrwrap.querySelector('#qr-copy').addEventListener('click', function () {
      var st = qrwrap.querySelector('#qr-status');
      function manual() {
        try {
          var rg = document.createRange(); rg.selectNodeContents(qrwrap.querySelector('#qr-link'));
          var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg);
        } catch (e) {}
        st.textContent = 'Select the link above and copy it.';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(link).then(function () { st.textContent = 'Link copied.'; }, manual);
      } else { manual(); }
    });
    openOverlay(qrwrap);
  }

  /* ---------- checklist ticks, remembered on this device only ---------- */
  var TICK_KEY = 'pack-your-bags-ticks-v1';
  function loadTicks() { try { return JSON.parse(localStorage.getItem(TICK_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveTicks(t) { try { localStorage.setItem(TICK_KEY, JSON.stringify(t)); } catch (e) {} }

  /* ---------- views ---------- */
  function bannerHTML() {
    return '<section class="gamebanner" aria-label="Packing game">' +
      '<div class="gb-prev">' + (window.Arcade && Arcade.preview ? Arcade.preview('game') : '<canvas class="gb-ico" width="24" height="18" aria-hidden="true"></canvas>') + '</div>' +
      
      '<a class="btn play" href="#game">Play the packing game</a></section>';
  }

  var LABELS = { bedroom: [33, 61], bathroom: [112, 61], living: [84, 115] };

  function gameHTML() {
    var spots = ITEMS.map(function (it, i) {
      return '<button type="button" class="spot" data-id="' + it.id + '" style="left:' + pct(it.x - SOFF, SW) + '%;top:' + pct(it.y - SOFF, SH) +
        '%;width:' + pct(SP, SW) + '%;height:' + pct(SP, SH) + '%;--i:' + i + '" aria-label="Pack ' + esc(it.name) + ' (' + esc(where(it)) + ')">' +
        thumb(it, 'art') + '</button>';
    }).join('');
    var finds = ITEMS.map(function (it) {
      return '<li><button type="button" class="find" data-id="' + it.id + '" aria-label="' + esc(it.name) + '. Show me which room.">' + thumb(it, 'art') + '<span>' + esc(it.name) + '</span></button></li>';
    }).join('');
    var chips = (D.rooms || []).map(function (rm) {
      var p = LABELS[rm.id];
      return p ? '<span class="gm-room" aria-hidden="true" style="left:' + pct(p[0], SW) + '%;top:' + pct(p[1], SH) + '%">' + esc(rm.name) + '</span>' : '';
    }).join('');
    return '<h1>Pack your bags</h1>' +
      '<p class="sub">' + ITEMS.length + ' travel items are hidden around the house. Tap an item to put it in your suitcase, then finish packing whenever you are ready.</p>' +
      '<div class="gm">' +
      '<section class="gm-house" aria-label="Floor plan of the house">' +
        '<div class="gm-bar"><p class="gm-count">Packed <b id="gm-n">0</b> of ' + ITEMS.length + '</p>' +
        '<button type="button" class="gm-hint" id="gm-hint">Hint</button></div>' +
        '<div class="gm-stage"><canvas class="gm-scene" id="gm-scene" width="' + SW + '" height="' + SH + '" aria-hidden="true"></canvas>' + chips + spots + '</div>' +
        '<p class="gm-msg" id="gm-msg" role="status" aria-live="polite"></p>' +
        '<h3 class="gm-fh">What to find</h3><ul class="gm-find" id="gm-find">' + finds + '</ul>' +
      '</section>' +
      '<aside class="gm-case" aria-label="Your suitcase">' +
        '<div class="gm-head"><canvas class="gm-suit" id="gm-suit" width="24" height="18" aria-hidden="true"></canvas><h2>Your suitcase</h2></div>' +
        '<p class="gm-empty" id="gm-empty">Nothing packed yet. Tap an item in the house to put it here.</p>' +
        '<ul class="gm-list" id="gm-list"></ul>' +
        '<button type="button" class="btn gm-finish" id="gm-finish" disabled>Finish packing</button>' +
        '<button type="button" class="gm-clear" id="gm-clear" hidden>Empty suitcase</button>' +
      '</aside></div>';
  }

  function listHTML(arg) {
    var ids = String(arg || '').split('-').filter(Boolean);
    var items = ITEMS.filter(function (it) { return ids.indexOf(it.id) > -1; });
    if (!items.length) {
      return '<h1>Packing list</h1><p class="sub">This list is empty or out of date. Play the game to build a new one.</p>' +
        '<a class="btn play" href="#game">Play the packing game</a>';
    }
    var ticks = loadTicks();
    var rows = items.map(function (it) {
      var p = shopProduct(it);
      return '<li><label class="pl-row" for="pl-' + it.id + '"><input type="checkbox" id="pl-' + it.id + '" data-id="' + it.id + '"' + (ticks[it.id] ? ' checked' : '') + '>' +
        thumb(it, 'art') + '<span class="t"><span class="nm">' + esc(it.name) + '</span><small>' + esc(where(it)) + '</small></span></label>' +
        (p ? '<a class="btn pl-shop" href="#shop-' + esc(p.id) + '">View in shop</a>' : '') + '</li>';
    }).join('');
    return '<h1>Packing list</h1>' +
      '<p class="sub">' + items.length + (items.length === 1 ? ' item' : ' items') + ' from the Pack your bags game. Tick each one off as you pack it.</p>' +
      '<div class="pl"><ul class="pl-items">' + rows + '</ul>' +
      '<div class="pl-actions"><button type="button" class="btn" id="pl-print">Print my list</button>' +
      '<button type="button" class="btn" id="pl-qr">Show QR code</button></div>' +
      (window.Leads ? '<div class="lf-wrap">' + window.Leads.formHTML({ kind: 'packing', title: 'Packing list', lines: ['Packing list (' + items.length + ' items)'].concat(items.map(function (it) { return it.name; })) }, { intro: 'Get this list, plus a quote for the trip it is for.' }) + '</div>' : '') +
      '<p class="fine">View in shop opens our shop page, and you buy on our partners’ websites.</p>' + (window.DiscPit ? window.DiscPit() : '') +
      '<p class="pl-more"><a href="#game">Keep packing</a> <a href="#shop">Back to Travel Shop</a></p></div>';
  }

  /* ---------- game behavior ---------- */
  function mountGame(root) {
    var $ = function (s) { return root.querySelector(s); };
    paintScene($('#gm-scene'));
    paintSuitcase($('#gm-suit'));
    root.querySelectorAll('canvas[data-sprite]').forEach(paintSprite);
    var msgTimer;
    function say(t) { var m = $('#gm-msg'); if (m) { m.textContent = t; } clearTimeout(msgTimer); msgTimer = setTimeout(function () { if (m) { m.textContent = ''; } }, 4500); }

    function renderSpots() {
      root.querySelectorAll('.spot').forEach(function (b) {
        b.hidden = state.packed.indexOf(b.getAttribute('data-id')) > -1;
        b.classList.remove('pop');
      });
      root.querySelectorAll('.find').forEach(function (b) {
        var got = state.packed.indexOf(b.getAttribute('data-id')) > -1;
        b.classList.toggle('got', got); b.setAttribute('aria-pressed', got ? 'true' : 'false');
      });
    }
    function renderPanel() {
      var n = state.packed.length;
      $('#gm-n').textContent = n;
      $('#gm-empty').hidden = n > 0;
      $('#gm-finish').disabled = n === 0;
      $('#gm-clear').hidden = n === 0;
      var ul = $('#gm-list');
      ul.innerHTML = state.packed.map(function (id) {
        var it = BY_ID[id];
        return '<li>' + thumb(it, 'art') +
          '<span class="nm">' + esc(it.name) + '<small>' + esc(where(it)) + '</small></span>' +
          '<button type="button" class="rm" data-id="' + it.id + '" aria-label="Remove ' + esc(it.name) + ' from suitcase">Remove</button></li>';
      }).join('');
      ul.querySelectorAll('canvas[data-sprite]').forEach(paintSprite);
    }
    function pack(id, btn) {
      if (state.packed.indexOf(id) > -1) { return; }
      state.packed.push(id);
      renderPanel();
      if (btn && !reduced) { btn.classList.add('pop'); setTimeout(renderSpots, 300); } else { renderSpots(); }
      var left = ITEMS.length - state.packed.length;
      say('Packed ' + BY_ID[id].name + '.' + (left === 0 ? ' Everything is packed. Finish packing when you are ready.' : ''));
    }
    function unpack(id) {
      state.packed = state.packed.filter(function (x) { return x !== id; });
      renderPanel(); renderSpots();
      var it = BY_ID[id];
      say('Removed ' + it.name + '. It is back in the ' + (ROOMS[it.room] || 'house').toLowerCase() + '.');
    }

    root.querySelectorAll('.spot').forEach(function (b) {
      b.addEventListener('click', function () { pack(b.getAttribute('data-id'), b); });
    });
    $('#gm-list').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.rm') : null;
      if (b) { unpack(b.getAttribute('data-id')); }
    });
    $('#gm-clear').addEventListener('click', function () {
      state.packed = []; renderPanel(); renderSpots(); say('Suitcase emptied. All items are back in the house.');
    });
    $('#gm-finish').addEventListener('click', function () {
      if (state.packed.length) { location.hash = '#list-' + state.packed.join('-'); }
    });
    root.querySelectorAll('.find').forEach(function (b) {
      b.addEventListener('click', function () {
        var it = BY_ID[b.getAttribute('data-id')];
        if (state.packed.indexOf(it.id) > -1) { say(it.name + ' is already in your suitcase.'); return; }
        var sp = root.querySelector('.spot[data-id="' + it.id + '"]');
        if (sp) { sp.classList.add('hint'); setTimeout(function () { sp.classList.remove('hint'); }, 3400); }
        say(it.name + ': look in the ' + (ROOMS[it.room] || 'house').toLowerCase() + '.');
      });
    });
    $('#gm-hint').addEventListener('click', function () {
      var left = ITEMS.filter(function (it) { return state.packed.indexOf(it.id) < 0; });
      if (!left.length) { say('You have found everything.'); return; }
      var it = left[Math.floor(Math.random() * left.length)];
      var b = root.querySelector('.spot[data-id="' + it.id + '"]');
      if (b) { b.classList.add('hint'); setTimeout(function () { b.classList.remove('hint'); }, 3400); }
      say('Hint: look in the ' + (ROOMS[it.room] || 'house').toLowerCase() + '.');
    });
    renderSpots(); renderPanel();
  }

  function mountList(root, arg) {
    if (window.Leads) { window.Leads.wire(root); }
    var ids = String(arg || '').split('-').filter(Boolean);
    var items = ITEMS.filter(function (it) { return ids.indexOf(it.id) > -1; });
    root.querySelectorAll('canvas[data-sprite]').forEach(paintSprite);
    var pr = root.querySelector('#pl-print'), qr = root.querySelector('#pl-qr');
    if (pr) { pr.addEventListener('click', function () { openSheet(items); }); }
    if (qr) { qr.addEventListener('click', function () { openQR(items); }); }
    root.querySelectorAll('.pl-row input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var t = loadTicks();
        if (cb.checked) { t[cb.getAttribute('data-id')] = 1; } else { delete t[cb.getAttribute('data-id')]; }
        saveTicks(t);
      });
    });
  }

  function mountShop(root, arg) {
    var cv = root.querySelector('.gb-ico');
    if (cv) { paintSuitcase(cv); }
    if (!arg) { return; }
    var card = root.querySelector('#p-' + arg.replace(/[^A-Za-z0-9_-]/g, ''));
    if (!card) { return; }
    card.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    card.classList.add('hit');
    setTimeout(function () { card.classList.remove('hit'); }, 3500);
  }

  function mount(k, arg, root) {
    /* close any open overlay when the page changes */
    if (sheet && !sheet.hidden) { closeOverlay(sheet); }
    if (qrwrap && !qrwrap.hidden) { closeOverlay(qrwrap); }
    if (k === 'game') { mountGame(root); }
    else if (k === 'list') { mountList(root, arg); }
    else if (k === 'shop') { mountShop(root, arg); }
  }

  (window.EXTRA_GAMES = window.EXTRA_GAMES || []).push({ title: 'Pack Your Bags', route: 'game', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3M4 13h16"/></svg>', blurb: 'Pack the suitcase before the taxi leaves: the right things in, the wrong things out.' });
  window.PackingGame = { bannerHTML: bannerHTML, gameHTML: gameHTML, listHTML: listHTML, mount: mount };
})();
