/* VHS GAMES: ten small original games, one for each tape in the arcade box. Each one is inspired by the KIND of scene its film is known for
   (an arena fight, a sail to the edge of the set, a neon crossing, a night-time stealth walk, a dance on a jetty, a jungle chase, a stair-step song,
   a walk through a market, a trap-filled temple, a swim to a hidden lagoon). They use no characters, art, music or names from the films.
   window.VhsGames = { routes, html, mount, stop }. Controls: arrows or WASD, Space, touch or mouse, plus an on-screen pad. */
(function (root) {
  'use strict';
  var W = 480, H = 320, INK = '#1b1f33', G = {}, ORDER = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var actx = null;
  function tone(f, d, type, v, f2) {
    try { actx = actx || new (root.AudioContext || root.webkitAudioContext)(); if (actx.state === 'suspended') { actx.resume(); }
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) { o.frequency.exponentialRampToValueAtTime(f2, t + d); }
      g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + .02); } catch (e) { }
  }
  function icon(col) { return '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="13" rx="2"/><rect x="5" y="8.5" width="14" height="5" rx="1" fill="' + col + '"/><circle cx="8" cy="16.5" r="1.4"/><circle cx="16" cy="16.5" r="1.4"/></svg>'; }
  function prevSvg(d) { return '<svg viewBox="0 0 80 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="80" height="54" fill="' + d.col + '"/><rect y="34" width="80" height="20" fill="rgba(0,0,0,.28)"/><text x="40" y="31" text-anchor="middle" font-size="22">' + d.emo + '</text><text x="40" y="47" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="7" fill="#fff">' + esc(d.title.toUpperCase()) + '</text></svg>'; }
  function add(route, d) {
    d.route = route; G[route] = d; ORDER.push(route);
    (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: d.title, route: route, blurb: d.blurb, cabBlurb: d.blurb, icon: icon(d.col) });
    (root.EXTRA_CAT = root.EXTRA_CAT || {})[route] = d.cat; (root.EXTRA_PREV = root.EXTRA_PREV || {})[route] = function () { return prevSvg(d); };
  }
  function txt(c, s, x, y, size, col, al) { c.font = '700 ' + size + 'px "Courier New",monospace'; c.textAlign = al || 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillText(s, x + 1.5, y + 1.5); c.fillStyle = col || '#fff'; c.fillText(s, x, y); }
  function hearts(c, n, x, y) { for (var i = 0; i < 3; i++) { c.fillStyle = i < n ? '#ff4d5e' : 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(x + i * 18, y, 6, 0, 7); c.arc(x + i * 18 + 8, y, 6, 0, 7); c.moveTo(x + i * 18 - 6, y + 2); c.lineTo(x + i * 18 + 4, y + 14); c.lineTo(x + i * 18 + 14, y + 2); c.fill(); } }
  function bar(c, p, x, y, w, col) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(x, y, w, 8); c.fillStyle = col || '#ffd34a'; c.fillRect(x, y, w * cl(p, 0, 1), 8); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, 7); }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r); } else { c.rect(x, y, w, h); } }

  /* ============ 1. SAND CIRCLE (arena fight) ============ */
  add('vg-arena', {
    title: 'Sand Circle', film: 'Gladiator', col: '#b5651d', emo: '\uD83D\uDEE1\uFE0F', cat: 0,
    blurb: 'Hold the sand against three waves of rival fighters.',
    how: 'Move with the arrow keys, WASD or by holding your finger on the sand. Swing with Space or by tapping. Clear all three waves to win. You have three hearts.',
    init: function () { return { x: 240, y: 190, fx: 1, fy: 0, hp: 3, wave: 0, foes: [], sw: 0, swA: 0, cool: 0, inv: 0, gap: 1, sc: 0 }; },
    update: function (S, dt, I) {
      var mx = (I.r ? 1 : 0) - (I.l ? 1 : 0), my = (I.d ? 1 : 0) - (I.u ? 1 : 0);
      if (I.down && !mx && !my) { var dx = I.px - S.x, dy = I.py - S.y, dd = Math.hypot(dx, dy); if (dd > 14) { mx = dx / dd; my = dy / dd; } }
      var m = Math.hypot(mx, my) || 1; if (mx || my) { S.x += mx / m * 130 * dt; S.y += my / m * 130 * dt; S.fx = mx / m; S.fy = my / m; }
      S.x = cl(S.x, 40, 440); S.y = cl(S.y, 70, 292); S.cool -= dt; S.inv -= dt; S.sw -= dt;
      if ((I.aT || I.tap) && S.cool <= 0) {
        S.cool = .4; S.sw = .22; var nf = null, nd = 999; S.foes.forEach(function (f) { var q = dist(f.x, f.y, S.x, S.y); if (q < nd) { nd = q; nf = f; } });
        if (nf && nd < 110) { S.fx = (nf.x - S.x) / nd; S.fy = (nf.y - S.y) / nd; } S.swA = Math.atan2(S.fy, S.fx);
        S.foes.forEach(function (f) { var q = dist(f.x, f.y, S.x, S.y); if (q < 62) { var an = Math.atan2(f.y - S.y, f.x - S.x), dA = Math.abs(Math.atan2(Math.sin(an - S.swA), Math.cos(an - S.swA))); if (dA < 1.3) { f.hp--; f.kx = (f.x - S.x) / q * 190; f.ky = (f.y - S.y) / q * 190; if (f.hp <= 0) { f.dead = 1; S.sc++; } } } });
        tone(300, .1, 'sawtooth', .05, 150);
      }
      S.foes.forEach(function (f) { var q = dist(f.x, f.y, S.x, S.y) || 1; f.x += ((S.x - f.x) / q * f.v + (f.kx || 0)) * dt; f.y += ((S.y - f.y) / q * f.v + (f.ky || 0)) * dt; f.kx = (f.kx || 0) * .86; f.ky = (f.ky || 0) * .86; if (q < 24 && S.inv <= 0) { S.hp--; S.inv = 1; tone(150, .2, 'sawtooth', .06, 70); S.x += (S.x - f.x) / q * 16; S.y += (S.y - f.y) / q * 16; } });
      S.foes = S.foes.filter(function (f) { return !f.dead; });
      if (S.hp <= 0) { S.end = 'lose'; S.msg = 'You were overwhelmed. The crowd wants another round.'; return; }
      if (!S.foes.length) {
        S.gap -= dt;
        if (S.gap <= 0) { if (S.wave >= 3) { S.end = 'win'; S.msg = 'The crowd is on its feet. You held the sand!'; return; } S.wave++; var n = [0, 4, 6, 8][S.wave]; for (var i = 0; i < n; i++) { var a = Math.random() * 6.283; S.foes.push({ x: cl(240 + Math.cos(a) * 250, 10, 470), y: cl(190 + Math.sin(a) * 160, 60, 310), hp: S.wave === 3 ? 2 : 1, v: 38 + S.wave * 14 + rnd(0, 10), kx: 0, ky: 0 }); } S.gap = 1.4; }
      }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6d4a2b'); g.addColorStop(.22, '#b98a52'); g.addColorStop(1, '#e2c58a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var r = 0; r < 3; r++) { for (var i = 0; i < 40; i++) { c.fillStyle = ['#c0392b', '#f1c40f', '#2e86c1', '#ecf0f1', '#8e44ad'][(i * 7 + r * 3) % 5]; c.beginPath(); c.arc(8 + i * 12 + (r % 2) * 6, 12 + r * 15 + Math.sin(S.t * 3 + i + r) * 1.6, 4.4, 0, 7); c.fill(); } }
      c.fillStyle = '#8a6a43'; c.fillRect(0, 54, W, 8); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 62, W, 6);
      c.strokeStyle = 'rgba(120,80,40,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(240, 190, 210, 112, 0, 0, 7); c.stroke();
      S.foes.forEach(function (f) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(f.x, f.y + 11, 12, 4, 0, 0, 7); c.fill(); c.fillStyle = f.hp > 1 ? '#5a2a6e' : '#8a2f2a'; c.beginPath(); c.arc(f.x, f.y, 12, 0, 7); c.fill(); c.fillStyle = '#d8d0c0'; c.beginPath(); c.arc(f.x - 6, f.y + 2, 6, 0, 7); c.fill(); c.strokeStyle = '#2a2a2a'; c.lineWidth = 2; c.stroke(); });
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(S.x, S.y + 12, 13, 4, 0, 0, 7); c.fill();
      if (S.inv > 0 && Math.floor(S.t * 14) % 2) { c.globalAlpha = .4; } c.fillStyle = '#3a6ea5'; c.beginPath(); c.arc(S.x, S.y, 12, 0, 7); c.fill(); c.fillStyle = '#d8b04a'; c.beginPath(); c.arc(S.x, S.y - 3, 8, Math.PI, 0); c.fill(); c.strokeStyle = '#cfd6e0'; c.lineWidth = 3; c.beginPath(); c.moveTo(S.x, S.y); c.lineTo(S.x + S.fx * 24, S.y + S.fy * 24); c.stroke(); c.globalAlpha = 1;
      if (S.sw > 0) { c.strokeStyle = 'rgba(255,255,255,' + S.sw * 4 + ')'; c.lineWidth = 5; c.beginPath(); c.arc(S.x, S.y, 46, S.swA - 1.3, S.swA + 1.3); c.stroke(); }
      hearts(c, S.hp, 14, 82); txt(c, 'WAVE ' + Math.max(1, S.wave) + ' / 3', W - 14, 90, 13, '#fff', 'right'); if (!S.foes.length && S.t > 0 && S.wave < 3 && S.hp > 0) { txt(c, S.wave ? 'Next wave...' : 'Get ready...', W / 2, 150, 20, '#fff', 'center'); }
    }
  });

  /* ============ 2. PAINTED HORIZON (sail to the edge of a painted world) ============ */
  add('vg-horizon', {
    title: 'Painted Horizon', film: 'The Truman Show', col: '#3aa0d8', emo: '\u26F5', cat: 2,
    blurb: 'Sail across a too-perfect sea to the door at the edge of the sky.',
    how: 'Steer up and down with the arrow keys, W and S, or by dragging. Dodge buoys, swells and crates for 32 seconds to reach the door. Three hearts.',
    init: function () { return { y: 220, obs: [], spawn: 1, hp: 3, inv: 0, dur: 32 }; },
    update: function (S, dt, I) {
      var dy = (I.d ? 1 : 0) - (I.u ? 1 : 0); if (I.down && !dy) { dy = cl((I.py - S.y) / 18, -1, 1); } S.y = cl(S.y + dy * 150 * dt, 158, 292); S.inv -= dt; S.spawn -= dt;
      if (S.spawn <= 0 && S.t < S.dur - 3) { S.spawn = rnd(.55, .95); var k = ['buoy', 'swell', 'crate'][Math.floor(Math.random() * 3)]; S.obs.push({ x: W + 20, y: rnd(160, 292), k: k }); }
      var sp = 150 + S.t * 3; S.obs.forEach(function (o) { o.x -= sp * dt; if (!o.hit && S.inv <= 0 && dist(o.x, o.y, 96, S.y) < 24) { o.hit = 1; S.hp--; S.inv = 1.1; tone(170, .22, 'sawtooth', .06, 80); } }); S.obs = S.obs.filter(function (o) { return o.x > -30; });
      if (S.hp <= 0) { S.end = 'lose'; S.msg = 'The boat went down. The sea looks so calm again.'; } else if (S.t >= S.dur) { S.end = 'win'; S.msg = 'You touched the door at the edge of the sky. What is on the other side?'; }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, 140); g.addColorStop(0, '#6cc3ec'); g.addColorStop(1, '#d7f1fb'); c.fillStyle = g; c.fillRect(0, 0, W, 140);
      [[60, 30, 1], [200, 56, .8], [350, 24, 1.2], [440, 70, .7]].forEach(function (q) { var cx = (q[0] - S.t * 6 * q[2] + 600) % 560 - 40; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(cx, q[1], 34 * q[2], 11 * q[2], 0, 0, 7); c.ellipse(cx + 20, q[1] - 5, 22 * q[2], 10 * q[2], 0, 0, 7); c.fill(); });
      c.fillStyle = '#2b2f45'; c.fillRect(0, 0, W, 5); for (var i = 0; i < 12; i++) { c.fillStyle = '#ffe9a8'; c.fillRect(20 + i * 40, 5, 10, 3); }
      var dp = cl((S.t - (S.dur - 9)) / 9, 0, 1); if (dp > 0) { var dx = W + 40 - dp * 330, dh = 30 + dp * 40; c.fillStyle = '#c9a24b'; c.fillRect(dx - dh * .35, 140 - dh * 1.3, dh * .7, dh * 1.3); c.fillStyle = '#3a2a1a'; c.fillRect(dx - dh * .27, 140 - dh * 1.2, dh * .54, dh * 1.2); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(dx + dh * .14, 140 - dh * .6, 2.4, 0, 7); c.fill(); }
      var sg = c.createLinearGradient(0, 140, 0, H); sg.addColorStop(0, '#2c8fc7'); sg.addColorStop(1, '#0f5a8a'); c.fillStyle = sg; c.fillRect(0, 140, W, H - 140);
      for (var r = 0; r < 9; r++) { var yy = 150 + r * 19; c.strokeStyle = 'rgba(255,255,255,' + (.12 + r * .02) + ')'; c.lineWidth = 2; c.beginPath(); for (var x = 0; x <= W; x += 12) { var y2 = yy + Math.sin((x + S.t * (70 + r * 18)) / (18 + r * 2)) * (1.5 + r * .4); if (x) { c.lineTo(x, y2); } else { c.moveTo(x, y2); } } c.stroke(); }
      S.obs.forEach(function (o) { if (o.k === 'buoy') { c.fillStyle = '#e63946'; c.beginPath(); c.arc(o.x, o.y, 11, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(o.x - 11, o.y - 3, 22, 6); } else if (o.k === 'crate') { c.fillStyle = '#a0713b'; c.fillRect(o.x - 12, o.y - 10, 24, 20); c.strokeStyle = '#5a3a1a'; c.lineWidth = 2; c.strokeRect(o.x - 12, o.y - 10, 24, 20); } else { c.fillStyle = '#12486d'; c.beginPath(); c.ellipse(o.x, o.y + 3, 24, 10, 0, Math.PI, 0); c.fill(); } });
      if (S.inv > 0 && Math.floor(S.t * 14) % 2) { c.globalAlpha = .4; } c.fillStyle = '#f4efe0'; c.beginPath(); c.moveTo(96, S.y - 44); c.lineTo(96, S.y - 4); c.lineTo(64, S.y - 4); c.closePath(); c.fill(); c.fillStyle = '#e8b04a'; c.beginPath(); c.moveTo(100, S.y - 36); c.lineTo(100, S.y - 4); c.lineTo(122, S.y - 4); c.closePath(); c.fill(); c.fillStyle = '#7a3b1a'; c.beginPath(); c.moveTo(56, S.y - 2); c.lineTo(130, S.y - 2); c.lineTo(116, S.y + 12); c.lineTo(70, S.y + 12); c.closePath(); c.fill(); c.globalAlpha = 1;
      hearts(c, S.hp, 14, 22); bar(c, S.t / S.dur, W - 164, 14, 150, '#ffd34a'); txt(c, 'DOOR', W - 164, 36, 11, '#fff');
    }
  });

  /* ============ 3. NEON SCRAMBLE (cross a packed neon junction) ============ */
  add('vg-scramble', {
    title: 'Neon Scramble', film: 'Lost in Translation', col: '#e0457b', emo: '\uD83D\uDEA6', cat: 0,
    blurb: 'Cross the glowing junction three times without being clipped by a cab.',
    how: 'Step with the arrow keys or WASD, or tap the side of the screen you want to step toward. Cross to the top three times. Three hearts.',
    init: function () {
      var lanes = [], i; for (i = 1; i <= 6; i++) { var dir = i % 2 ? 1 : -1, cars = [], n = 3, sp = rnd(55, 110) * dir; for (var k = 0; k < n; k++) { cars.push({ x: k * (W / n) + rnd(0, 60), w: rnd(34, 62), c: ['#ff4fa0', '#3ff2d0', '#ffd34a', '#7a5cff', '#ff7a45'][Math.floor(Math.random() * 5)] }); } lanes.push({ row: i, v: sp, cars: cars }); }
      return { col: 6, row: 7, hp: 3, done: 0, lanes: lanes, inv: 0, hop: 0 };
    },
    update: function (S, dt, I) {
      var mv = null; if (I.lT) { mv = [-1, 0]; } else if (I.rT) { mv = [1, 0]; } else if (I.uT) { mv = [0, -1]; } else if (I.dT) { mv = [0, 1]; }
      if (I.tap) { var px = S.col * 40 + 20, py = S.row * 40 + 20, dx = I.tap.x - px, dy = I.tap.y - py; mv = Math.abs(dx) > Math.abs(dy) * 1.2 ? [dx < 0 ? -1 : 1, 0] : [0, dy < 0 ? -1 : 1]; }
      if (mv && S.inv <= 0) { S.col = cl(S.col + mv[0], 0, 11); S.row = cl(S.row + mv[1], 0, 7); S.hop = .12; tone(520, .05, 'square', .03); }
      S.inv -= dt; S.hop -= dt;
      S.lanes.forEach(function (L) { L.cars.forEach(function (q) { q.x += L.v * dt; if (L.v > 0 && q.x > W + 20) { q.x = -q.w - 20; } if (L.v < 0 && q.x < -q.w - 20) { q.x = W + 20; } if (S.inv <= 0 && L.row === S.row && S.col * 40 + 30 > q.x && S.col * 40 + 10 < q.x + q.w) { S.hp--; S.inv = 1; S.col = 6; S.row = 7; tone(140, .25, 'sawtooth', .07, 60); } }); });
      if (S.row === 0) { S.done++; S.col = 6; S.row = 7; tone(660, .2, 'triangle', .06, 1000); }
      if (S.hp <= 0) { S.end = 'lose'; S.msg = 'The crowd closed in and the cabs did not stop. Try again.'; } else if (S.done >= 3) { S.end = 'win'; S.msg = 'Across three times, and not a scratch. The lights change behind you.'; }
    },
    draw: function (c, S) {
      c.fillStyle = '#10101c'; c.fillRect(0, 0, W, H); for (var r = 0; r < 8; r++) { c.fillStyle = r === 0 || r === 7 ? '#2a2a3c' : '#17172a'; c.fillRect(0, r * 40, W, 40); if (r === 0 || r === 7) { for (var s = 0; s < 12; s++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(s * 40 + 6, r * 40 + 6, 26, 28); } } else { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, r * 40 + 19, W, 2); } }
      for (var n = 0; n < 12; n++) { c.fillStyle = ['rgba(255,79,160,.5)', 'rgba(63,242,208,.5)', 'rgba(255,211,74,.5)'][n % 3]; c.fillRect(n * 40 + 4, 0, 32, 6); }
      S.lanes.forEach(function (L) { L.cars.forEach(function (q) { var y = L.row * 40 + 8; c.fillStyle = q.c; rr(c, q.x, y, q.w, 24, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(q.x + q.w * .25, y + 4, q.w * .4, 8); c.fillStyle = '#fff6c8'; c.fillRect(L.v > 0 ? q.x + q.w - 4 : q.x, y + 4, 4, 5); c.shadowColor = q.c; c.shadowBlur = 8; c.fillStyle = q.c; c.fillRect(q.x, y + 22, q.w, 2); c.shadowBlur = 0; }); });
      var x = S.col * 40 + 20, y = S.row * 40 + 20 - (S.hop > 0 ? 4 : 0); if (S.inv > 0 && Math.floor(S.t * 14) % 2) { c.globalAlpha = .4; } c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(x, y - 9, 6, 0, 7); c.fill(); c.fillStyle = '#3ff2d0'; rr(c, x - 7, y - 3, 14, 16, 4); c.fill(); c.fillStyle = '#ff4fa0'; c.beginPath(); c.arc(x, y - 12, 13, Math.PI, 0); c.fill(); c.globalAlpha = 1;
      hearts(c, S.hp, 14, 306 - 288 + 14); txt(c, 'CROSSINGS ' + S.done + ' / 3', W - 14, 300, 13, '#ffd34a', 'right');
    }
  });

  /* ============ 4. STAND UNTIL DAWN (tower defense: a keep in the centre, a mountain behind it, waves marching in from the front) ============ */
  var TY = [
    { id: 'archer', nm: 'ARCHER', cost: 50, g: 0, rng: 190, dmg: 9, rate: .7 },
    { id: 'sword', nm: 'SWORD', cost: 40, g: 1, hp: 80, dmg: 8, rate: .7 },
    { id: 'cannon', nm: 'CANNON', cost: 100, g: 0, rng: 230, dmg: 40, rate: 2.4 },
    { id: 'wizard', nm: 'WIZARD', cost: 150, g: 0, rng: 170, dmg: 24, rate: 1.3 },
    { id: 'warden', nm: 'WARDEN', cost: 130, g: 1, hp: 240, dmg: 17, rate: .6 }
  ];
  var EN = {
    o: { nm: 'orc', hp: 24, v: 22, dmg: 5, rate: 1.1, gold: 12, sc: 1 },
    b: { nm: 'black orc', hp: 65, v: 19, dmg: 9, rate: 1.2, gold: 22, sc: 1.12 },
    t: { nm: 'troll', hp: 200, v: 12, dmg: 24, rate: 1.8, gold: 60, sc: 1.6 },
    r: { nm: 'ram', hp: 140, v: 16, dmg: 40, rate: 2, gold: 40, sc: 1.2 }
  };
  var WAVES = ['oooo', 'ooooob', 'oooobbr', 'ooobbbbt', 'ooobbbrb', 'bbbbbtro', 'oooobbbtrb', 'bbbboooottrbb'];
  var GX = 240, GY = 178, PALY = 268;
  function persp(y) { return .5 + cl((y - GY) / 92, 0, 1.2) * .55; }
  function mixc(a, b, t) { return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')'; }
  function glow(c, x, y, r, col, a) { var g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function hit(S, e, d) { if (e.k === 'b') { d *= .8; } e.hp -= d; e.hf = .1; }
  add('vg-ridge', {
    title: 'Stand Until Dawn', film: 'The Lord of the Rings', col: '#4b6b3a', emo: '\uD83C\uDFF0', cat: 0,
    blurb: 'Hold the keep through eight waves of orcs, black orcs, trolls and battering rams marching in from the front, until the sun comes up.',
    how: 'Pick a defender from the bar (tap it or press 1 to 5), then tap a glowing spot. Archers, cannons and the Old Wizard stand on the keep wall. Swordsmen and Wardens hold the ground in front of the gate. Press Space or the round button for the Wizard\u2019s Light Burst. Every enemy you defeat drops coins: orc 12, black orc 22, ram 40, troll 60. That is your only income, so make each coin count. Don\u2019t let the gate fall.',
    init: function () {
      var sl = [128, 160, 192, 288, 320, 352].map(function (x) { return { x: x, y: 102, g: 0, u: null }; });
      [[170, 208], [222, 220], [258, 220], [310, 208]].forEach(function (p) { sl.push({ x: p[0], y: p[1], g: 1, u: null }); });
      return { gold: 200, gate: 450, gateMax: 450, sel: 0, slots: sl, units: [], en: [], fx: [], balls: [], wave: 0, wt: 6, queue: [], burst: 0, flash: 0, msg: 'Night falls. Build your defenders!', msgT: 4, kills: 0, dawn: 0, em: [] };
    },
    update: function (S, dt, I) {
      var i, j;
      S.msgT -= dt; S.flash -= dt; S.burst = Math.max(0, S.burst - dt);
      I.keys.forEach(function (k) { var n = +k - 1; if (n >= 0 && n < 5) { S.sel = S.sel === n ? -1 : n; } });
      if (I.tap) {
        var tx = I.tap.x, ty = I.tap.y;
        if (ty >= PALY) { var bi = Math.floor((tx - 4) / 94); if (bi >= 0 && bi < 5) { S.sel = S.sel === bi ? -1 : bi; tone(600, .05, 'square', .03); } }
        else if (S.sel >= 0) {
          var T = TY[S.sel], best = null, bd = 36;
          S.slots.forEach(function (s) { if (s.g === T.g && !s.u) { var d = dist(tx, ty, s.x, s.y - 12); if (d < bd) { bd = d; best = s; } } });
          if (best) {
            if (S.gold >= T.cost) { S.gold -= T.cost; var u = { k: S.sel, x: best.x, y: best.y, hp: T.hp || 1, mx: T.hp || 1, cd: .3, hf: 0, ph: Math.random() * 6 }; best.u = u; S.units.push(u); S.fx.push({ k: 'boom', x: best.x, y: best.y - 10, t: .3, r: 14, col: '#ffe9a3' }); tone(380, .12, 'triangle', .05, 700); }
            else { S.msg = 'Not enough gold yet.'; S.msgT = 1.2; tone(150, .1, 'square', .04); }
          }
        }
      }
      if (I.aT && S.burst <= 0 && S.units.some(function (u) { return u.k === 3; })) {
        S.burst = 22; S.flash = .5; tone(300, .6, 'sawtooth', .07, 1200);
        S.en.slice().forEach(function (e) { hit(S, e, 45); S.fx.push({ k: 'boom', x: e.x, y: e.y - 8, t: .5, r: 24, col: '#fff7c2' }); });
        S.msg = 'LIGHT BURST!'; S.msgT = 1.4;
      } else if (I.aT && S.burst <= 0) { S.msg = 'Place a Wizard to use the Light Burst.'; S.msgT = 1.6; }
      if (S.wave < WAVES.length && !S.queue.length) {
        if (S.wave === 0 || !S.en.length) { S.wt -= dt; } else { S.wt -= dt * .3; }
        if (S.wt <= 0) { var w = WAVES[S.wave], tt = 0; for (i = 0; i < w.length; i++) { tt += .8 + Math.random() * .7; S.queue.push({ t: tt, k: w[i] }); } S.wave++; S.msg = 'Wave ' + S.wave + ' of ' + WAVES.length + (S.wave === WAVES.length ? ' \u2013 the last charge!' : ''); S.msgT = 3; tone(110, .6, 'sawtooth', .07, 70); S.dawn = (S.wave - 1) / WAVES.length; }
      }
      for (i = S.queue.length - 1; i >= 0; i--) { var q = S.queue[i]; q.t -= dt; if (q.t <= 0) { var D = EN[q.k]; S.en.push({ k: q.k, x: 60 + Math.random() * 360, y: PALY + 14, tx: GX - 34 + Math.random() * 68, hp: D.hp, mx: D.hp, v: D.v * (.9 + Math.random() * .2), cd: 0, hf: 0, ph: Math.random() * 6, D: D }); S.queue.splice(i, 1); if (!S.queue.length) { S.wt = 14; } } }
      S.en.forEach(function (e) {
        e.cd -= dt; e.hf -= dt; var blk = null, bdist = 22;
        if (e.k !== 'r') { S.units.forEach(function (u) { if (TY[u.k].g === 1) { var d = dist(u.x, u.y, e.x, e.y); if (d < bdist) { bdist = d; blk = u; } } }); }
        var gd = dist(e.tx, GY + 8, e.x, e.y);
        if (blk) { if (e.cd <= 0) { e.cd = e.D.rate; blk.hp -= e.D.dmg; blk.hf = .12; tone(160, .05, 'square', .03); } }
        else if (gd > 6) { var dx = (e.tx - e.x) / gd, dy = (GY + 8 - e.y) / gd; e.x += dx * e.v * dt; e.y += dy * e.v * dt * .75; }
        else if (e.cd <= 0) { e.cd = e.D.rate; var dm = e.k === 'r' ? e.D.dmg : e.D.dmg * .5; S.gate -= dm; S.fx.push({ k: 'boom', x: GX + (Math.random() - .5) * 20, y: GY - 12, t: .25, r: 12, col: '#ff9a4a' }); tone(90, .12, 'sawtooth', .06, 50); }
      });
      S.units.forEach(function (u) {
        var T = TY[u.k]; u.cd -= dt; u.hf -= dt; if (u.cd > 0) { return; }
        var ux = u.x, uy = u.y - 18, tg = null, bd = 1e9;
        if (T.g === 1) { S.en.forEach(function (e) { var d = dist(u.x, u.y, e.x, e.y); if (d < 30 && d < bd) { tg = e; bd = d; } }); if (tg) { u.cd = T.rate; hit(S, tg, T.dmg); tone(250, .04, 'square', .03); } return; }
        S.en.forEach(function (e) { var d = dist(ux, uy, e.x, e.y - 8), gdist = dist(e.x, e.y, GX, GY); if (d <= T.rng && gdist < bd) { tg = e; bd = gdist; } });
        if (!tg) { return; }
        u.cd = T.rate;
        if (u.k === 0) { hit(S, tg, T.dmg); S.fx.push({ k: 'line', x1: ux, y1: uy, x2: tg.x, y2: tg.y - 10, t: .1, col: '#f3ecc0' }); tone(900, .04, 'triangle', .02, 500); }
        else if (u.k === 2) { S.balls.push({ x0: ux, y0: uy, x1: tg.x + (GX - tg.x) * .02, y1: tg.y - 4, t: 0, T: .7 }); tone(120, .2, 'sawtooth', .07, 60); }
        else if (u.k === 3) {
          var chain = [tg]; S.en.forEach(function (e) { if (chain.length < 3 && e !== tg && dist(e.x, e.y, tg.x, tg.y) < 70) { chain.push(e); } });
          var px = ux, py = uy - 14; chain.forEach(function (e) { hit(S, e, T.dmg); S.fx.push({ k: 'line', x1: px, y1: py, x2: e.x, y2: e.y - 10, t: .16, col: '#bfe6ff', w: 2.5 }); px = e.x; py = e.y - 10; }); tone(700, .15, 'sawtooth', .04, 1400);
        }
      });
      for (i = S.balls.length - 1; i >= 0; i--) { var b = S.balls[i]; b.t += dt; if (b.t >= b.T) { S.fx.push({ k: 'boom', x: b.x1, y: b.y1, t: .35, r: 38, col: '#ffb25a' }); S.en.slice().forEach(function (e) { if (dist(e.x, e.y, b.x1, b.y1) < 38) { hit(S, e, TY[2].dmg); } }); tone(70, .3, 'sawtooth', .09, 40); S.balls.splice(i, 1); } }
      for (i = S.en.length - 1; i >= 0; i--) { if (S.en[i].hp <= 0) { S.gold += S.en[i].D.gold; S.kills++; S.fx.push({ k: 'coin', x: S.en[i].x, y: S.en[i].y - 26, t: 1, n: S.en[i].D.gold }); S.fx.push({ k: 'boom', x: S.en[i].x, y: S.en[i].y - 8, t: .3, r: 14, col: '#c9c9c9' }); S.en.splice(i, 1); } }
      for (i = S.units.length - 1; i >= 0; i--) { if (S.units[i].hp <= 0) { for (j = 0; j < S.slots.length; j++) { if (S.slots[j].u === S.units[i]) { S.slots[j].u = null; } } S.fx.push({ k: 'boom', x: S.units[i].x, y: S.units[i].y - 10, t: .3, r: 14, col: '#ff6a6a' }); S.units.splice(i, 1); } }
      for (i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t -= dt; if (S.fx[i].t <= 0) { S.fx.splice(i, 1); } }
      if (S.gate <= 0) { S.gate = 0; S.end = 'lose'; S.msg = 'The gate fell before the dawn. Rebuild the line and hold again.'; }
      else if (S.wave >= WAVES.length && !S.queue.length && !S.en.length) { S.end = 'win'; S.dawn = 1; S.msg = 'The sun climbs over the mountain and the last raiders flee. The keep held!'; }
    },
    draw: function (c, S) {
      var p = S.end === 'win' ? 1 : Math.min(1, S.dawn + Math.min(.12, S.t * .002)), i, T = S.t;
      c.save(); c.beginPath(); c.rect(0, 0, W, PALY); c.clip();
      /* sky */
      var g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, mixc([5, 8, 26], [88, 140, 210], p)); g.addColorStop(1, mixc([40, 34, 70], [255, 196, 120], p)); c.fillStyle = g; c.fillRect(0, 0, W, 180);
      for (i = 0; i < 50; i++) { c.fillStyle = 'rgba(255,255,255,' + ((.6 - p * .55) * (.5 + .5 * Math.sin(T * 2 + i))) + ')'; c.fillRect((i * 97) % W, (i * 53) % 90, 1.4, 1.4); }
      glow(c, 240, 112 - p * 44, 120 + p * 40, '255,214,140', .25 + p * .5);
      /* mountain behind the keep */
      var mc = mixc([22, 26, 52], [96, 100, 128], p), mc2 = mixc([14, 17, 36], [66, 70, 96], p);
      c.fillStyle = mc; c.beginPath(); c.moveTo(0, 120); c.lineTo(40, 86); c.lineTo(86, 100); c.lineTo(136, 58); c.lineTo(188, 76); c.lineTo(240, -4); c.lineTo(292, 70); c.lineTo(340, 52); c.lineTo(392, 90); c.lineTo(436, 70); c.lineTo(480, 100); c.lineTo(480, 150); c.lineTo(0, 150); c.fill();
      c.fillStyle = mc2; c.beginPath(); c.moveTo(240, -4); c.lineTo(292, 70); c.lineTo(262, 84); c.lineTo(250, 40); c.closePath(); c.fill(); c.beginPath(); c.moveTo(136, 58); c.lineTo(188, 76); c.lineTo(160, 92); c.closePath(); c.fill(); c.beginPath(); c.moveTo(340, 52); c.lineTo(392, 90); c.lineTo(360, 100); c.closePath(); c.fill();
      c.fillStyle = mixc([150, 170, 215], [255, 240, 215], p); c.beginPath(); c.moveTo(240, -4); c.lineTo(214, 34); c.lineTo(228, 28); c.lineTo(240, 40); c.lineTo(252, 30); c.lineTo(262, 36); c.lineTo(250, 14); c.closePath(); c.fill();
      c.fillStyle = mixc([8, 12, 26], [44, 62, 58], p); c.beginPath(); c.moveTo(0, 150); for (var x = 0; x <= W; x += 12) { c.lineTo(x, 124 + Math.sin(x / 31) * 6 + Math.sin(x / 11) * 3); } c.lineTo(W, 180); c.lineTo(0, 180); c.fill();
      for (i = 0; i < 3; i++) { c.fillStyle = 'rgba(200,210,230,' + (.07 + p * .05) + ')'; c.fillRect(0, 118 + i * 8 + Math.sin(T * .4 + i) * 2, W, 10); }
      /* ground */
      var gg = c.createLinearGradient(0, 170, 0, PALY); gg.addColorStop(0, mixc([22, 24, 24], [70, 74, 50], p)); gg.addColorStop(1, mixc([40, 32, 26], [118, 96, 60], p)); c.fillStyle = gg; c.fillRect(0, 170, W, 100);
      c.fillStyle = mixc([66, 54, 40], [150, 124, 84], p); c.beginPath(); c.moveTo(214, 176); c.lineTo(266, 176); c.lineTo(340, PALY); c.lineTo(140, PALY); c.fill();
      for (i = 0; i < 30; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect((i * 71) % W, 182 + (i * 37) % 84, 7 + i % 5, 2); }
      /* fortress: rocky base, wall, towers, keep */
      c.fillStyle = mixc([30, 30, 38], [96, 92, 90], p); c.beginPath(); c.moveTo(70, 182); c.quadraticCurveTo(120, 160, 160, 172); c.lineTo(320, 172); c.quadraticCurveTo(360, 160, 410, 182); c.lineTo(410, 188); c.lineTo(70, 188); c.fill();
      var kg = c.createLinearGradient(0, 24, 0, 104); kg.addColorStop(0, mixc([52, 54, 78], [150, 140, 150], p)); kg.addColorStop(1, mixc([36, 36, 52], [110, 104, 112], p)); c.fillStyle = kg; c.fillRect(208, 38, 64, 68);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(260, 38, 12, 68); c.fillStyle = mixc([30, 36, 70], [120, 70, 70], p); c.beginPath(); c.moveTo(200, 40); c.lineTo(240, 8); c.lineTo(280, 40); c.fill(); for (i = 0; i < 5; i++) { c.fillStyle = mixc([60, 60, 84], [160, 150, 160], p); c.fillRect(208 + i * 14, 34, 8, 8); }
      [[222, 54], [244, 54], [226, 76], [250, 76]].forEach(function (w, wi) { var f = .75 + .25 * Math.sin(T * 7 + wi * 2); glow(c, w[0] + 3, w[1] + 5, 16, '255,200,90', .35 * f); c.fillStyle = 'rgba(255,214,110,' + (.9 * f) + ')'; c.fillRect(w[0], w[1], 6, 10); });
      c.fillStyle = '#2a1a1a'; c.fillRect(239, -6, 2, 18); c.fillStyle = '#c2272d'; c.beginPath(); c.moveTo(241, -4); c.quadraticCurveTo(252, -2 + Math.sin(T * 6) * 2, 262, -4 + Math.sin(T * 6 + 1) * 3); c.lineTo(241, 6); c.fill();
      var wg = c.createLinearGradient(0, 100, 0, 178); wg.addColorStop(0, mixc([78, 76, 96], [170, 160, 160], p)); wg.addColorStop(1, mixc([44, 42, 58], [112, 104, 106], p)); c.fillStyle = wg; c.fillRect(100, 104, 280, 74);
      c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (var rw = 0; rw < 6; rw++) { c.beginPath(); c.moveTo(100, 112 + rw * 12); c.lineTo(380, 112 + rw * 12); c.stroke(); for (var cl2 = 0; cl2 < 14; cl2++) { c.beginPath(); c.moveTo(106 + cl2 * 20 + (rw % 2) * 10, 104 + rw * 12); c.lineTo(106 + cl2 * 20 + (rw % 2) * 10, 116 + rw * 12); c.stroke(); } }
      [[80, 100], [380, 100]].forEach(function (tw) { var tg2 = c.createLinearGradient(tw[0], 0, tw[0] + 24, 0); tg2.addColorStop(0, mixc([84, 82, 104], [180, 170, 170], p)); tg2.addColorStop(1, mixc([40, 38, 54], [100, 94, 98], p)); c.fillStyle = tg2; c.fillRect(tw[0], 74, 24, 106); for (i = 0; i < 3; i++) { c.fillStyle = mixc([84, 82, 104], [180, 170, 170], p); c.fillRect(tw[0] + i * 9, 68, 6, 8); } c.fillStyle = 'rgba(255,200,90,.8)'; c.fillRect(tw[0] + 9, 92, 5, 9); });
      /* gate */
      var gp = S.gate / S.gateMax; c.fillStyle = '#1a1208'; c.beginPath(); c.moveTo(224, 178); c.lineTo(224, 150); c.quadraticCurveTo(240, 132, 256, 150); c.lineTo(256, 178); c.fill(); var dg = c.createLinearGradient(224, 0, 256, 0); dg.addColorStop(0, '#5a3b22'); dg.addColorStop(.5, '#7a5230'); dg.addColorStop(1, '#4a3019'); c.fillStyle = dg; c.beginPath(); c.moveTo(227, 178); c.lineTo(227, 151); c.quadraticCurveTo(240, 137, 253, 151); c.lineTo(253, 178); c.fill();
      c.fillStyle = '#2b1d10'; c.fillRect(227, 156, 26, 2.5); c.fillRect(227, 166, 26, 2.5); c.fillStyle = '#9aa0ac'; c.fillRect(239, 140, 2, 38); c.beginPath(); c.arc(235, 168, 1.6, 0, 7); c.arc(245, 168, 1.6, 0, 7); c.fill();
      if (gp < .6) { c.strokeStyle = '#0d0804'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(230, 154); c.lineTo(238, 164); c.lineTo(233, 174); c.stroke(); } if (gp < .3) { glow(c, 240, 160, 26, '255,120,40', .4 + .2 * Math.sin(T * 12)); }
      [[212, 132], [268, 132]].forEach(function (tc, ti) { var fl = .7 + .3 * Math.sin(T * 10 + ti * 3); glow(c, tc[0], tc[1], 34, '255,150,50', .4 * fl * (1 - p * .5)); c.fillStyle = '#3a2c1a'; c.fillRect(tc[0] - 1, tc[1], 2, 9); c.fillStyle = 'rgba(255,170,50,' + fl + ')'; c.beginPath(); c.moveTo(tc[0] - 3, tc[1]); c.quadraticCurveTo(tc[0], tc[1] - 9 * fl, tc[0] + 3, tc[1]); c.fill(); });
      /* field fires, mist */
      [[40, 226], [440, 226], [90, 252], [390, 252]].forEach(function (f, fi) { var fl = .6 + .4 * Math.sin(T * 9 + fi * 2); glow(c, f[0], f[1] - 4, 54, '255,140,40', .32 * fl * (1 - p * .6)); c.fillStyle = '#2f2214'; c.fillRect(f[0] - 4, f[1], 8, 4); c.fillStyle = 'rgba(255,170,50,' + (.9 * fl) + ')'; c.beginPath(); c.moveTo(f[0] - 5, f[1]); c.quadraticCurveTo(f[0], f[1] - 14 * fl, f[0] + 5, f[1]); c.fill(); });
      /* slot markers */
      if (S.sel >= 0 && !S.end) { var Ts = TY[S.sel]; S.slots.forEach(function (s) { if (s.g === Ts.g && !s.u) { var pu = .5 + .5 * Math.sin(T * 6); c.strokeStyle = 'rgba(255,225,90,' + (.5 + .4 * pu) + ')'; c.lineWidth = 2; c.setLineDash([4, 3]); c.strokeRect(s.x - 14, s.y - 32, 28, 34); c.setLineDash([]); glow(c, s.x, s.y - 14, 26, '255,225,90', .15 * pu); } }); }
      /* units and enemies, back to front */
      var list = []; S.units.forEach(function (u) { list.push({ y: u.y, u: u }); }); S.en.forEach(function (e) { list.push({ y: e.y, e: e }); }); list.sort(function (a, b) { return a.y - b.y; });
      list.forEach(function (o) { if (o.u) { drawUnit(c, o.u, S); } else { drawEn(c, o.e, S); } });
      /* front parapet over the wall-top feet */
      c.fillStyle = mixc([84, 82, 102], [176, 166, 166], p); for (i = 0; i < 14; i++) { c.fillRect(104 + i * 20, 98, 12, 10); } c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(100, 106, 280, 3);
      S.balls.forEach(function (b) { var f = b.t / b.T, bx = b.x0 + (b.x1 - b.x0) * f, by = b.y0 + (b.y1 - b.y0) * f - Math.sin(f * Math.PI) * 40; c.fillStyle = '#111'; c.beginPath(); c.arc(bx, by, 4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,200,120,.6)'; c.beginPath(); c.arc(bx - 1, by - 1, 1.5, 0, 7); c.fill(); });
      S.fx.forEach(function (f) { if (f.k === 'coin') { var cy = f.y - (1 - f.t) * 26; c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(f.x - 9, cy - 3, 4, 0, 7); c.fill(); c.strokeStyle = '#b8860b'; c.lineWidth = 1; c.stroke(); txt(c, '+' + f.n, f.x - 3, cy, 11, '#fff3b0'); c.globalAlpha = 1; } else if (f.k === 'line') { c.strokeStyle = f.col; c.lineWidth = f.w || 1.5; c.globalAlpha = Math.min(1, f.t * 10); c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.globalAlpha = 1; } else { c.fillStyle = f.col; c.globalAlpha = Math.max(0, f.t * 2.5); c.beginPath(); c.arc(f.x, f.y, f.r * (1.2 - f.t), 0, 7); c.fill(); c.globalAlpha = 1; } });
      for (i = 0; i < 18; i++) { var ex = (i * 53 + T * (6 + i % 5)) % W, ey = PALY - ((T * (12 + i % 7) + i * 31) % 190); c.fillStyle = 'rgba(255,170,70,' + (.5 * (1 - p)) + ')'; c.fillRect(ex, ey, 1.5, 1.5); }
      var vg = c.createRadialGradient(W / 2, 140, 120, W / 2, 140, 340); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,4,12,' + (.5 - p * .25) + ')'); c.fillStyle = vg; c.fillRect(0, 0, W, PALY);
      if (S.flash > 0) { c.fillStyle = 'rgba(255,255,230,' + Math.min(.7, S.flash * 1.5) + ')'; c.fillRect(0, 0, W, PALY); }
      c.restore();
      txt(c, 'WAVE ' + Math.max(1, S.wave) + '/' + WAVES.length, 10, 18, 13, '#ffd34a'); txt(c, 'GOLD ' + Math.floor(S.gold), 10, 34, 13, '#fff');
      txt(c, 'GATE', 130, 18, 11, '#fff'); bar(c, gp, 168, 10, 90, gp > .4 ? '#7bd36a' : '#ff5a4a');
      var hasW = S.units.some(function (u) { return u.k === 3; }); txt(c, hasW ? (S.burst > 0 ? 'LIGHT ' + Math.ceil(S.burst) + 's' : 'LIGHT BURST READY [SPACE]') : 'LIGHT BURST: needs a Wizard', W - 10, 18, 11, hasW && S.burst <= 0 ? '#bfe6ff' : '#9aa', 'right');
      if (S.msgT > 0 && !S.end) { txt(c, S.msg, W / 2, 62, 14, '#fff', 'center'); }
      c.fillStyle = '#14172a'; c.fillRect(0, PALY, W, H - PALY);
      for (i = 0; i < 5; i++) { var Tt = TY[i], bx2 = 4 + i * 94, can = S.gold >= Tt.cost, sel = S.sel === i; c.fillStyle = sel ? '#ffe14d' : (can ? '#2a2f4e' : '#1c1f33'); rr(c, bx2, PALY + 4, 88, 44, 6); c.fill(); c.strokeStyle = sel ? '#fff' : '#454b78'; c.lineWidth = 2; c.stroke();
        txt(c, (i + 1) + ' ' + Tt.nm, bx2 + 6, PALY + 20, 11, sel ? '#1b1f33' : (can ? '#fff' : '#777')); txt(c, Tt.cost + 'g  ' + (Tt.g ? 'ground' : 'wall'), bx2 + 6, PALY + 38, 10, sel ? '#3a3f66' : (can ? '#ffd34a' : '#666')); }
    }
  });
  function drawUnit(c, u, S) {
    var k = u.k, x = u.x, y = u.y, T = TY[k], sc = TY[k].g ? .85 + (y - 200) / 100 * .5 : .72; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, y + 1, 10 * sc, 3 * sc, 0, 0, 7); c.fill(); c.save(); c.translate(x, y); c.scale(sc, sc);
    if (u.hf > 0 && T.g === 1) { c.globalAlpha = .6; }
    if (k === 0) { c.fillStyle = '#2f6b38'; rr(c, -5, -20, 10, 16, 3); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(0, -24, 5, 0, 7); c.fill(); c.fillStyle = '#3f8f4a'; c.beginPath(); c.arc(0, -25, 6, Math.PI, 0); c.fill(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.beginPath(); c.arc(-8, -16, 10, -1.3, 1.3); c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -26); c.lineTo(-6, -6); c.stroke(); }
    else if (k === 1) { c.fillStyle = '#7d8594'; rr(c, -5, -19, 10, 17, 3); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(0, -23, 4.5, 0, 7); c.fill(); c.fillStyle = '#b9c2d6'; c.beginPath(); c.arc(0, -24, 5.5, Math.PI, 0); c.fill(); c.fillRect(-1, -24, 2, 6); c.fillStyle = '#3a5ab0'; c.beginPath(); c.arc(-7, -12, 6, 0, 7); c.fill(); c.strokeStyle = '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(7, -24); c.lineTo(7, -8); c.stroke(); }
    else if (k === 2) { c.fillStyle = '#5a3f26'; rr(c, -12, -9, 24, 8, 3); c.fill(); c.fillStyle = '#2b2b33'; c.save(); c.translate(0, -13); c.rotate(.28); rr(c, -16, -5, 30, 10, 4); c.fill(); c.restore(); c.fillStyle = '#222'; c.beginPath(); c.arc(-7, -3, 5, 0, 7); c.arc(8, -3, 5, 0, 7); c.fill(); c.fillStyle = '#7a5a3a'; c.beginPath(); c.arc(-7, -3, 2, 0, 7); c.arc(8, -3, 2, 0, 7); c.fill(); }
    else if (k === 3) { c.fillStyle = '#8f98b3'; c.beginPath(); c.moveTo(-8, -2); c.lineTo(-4, -22); c.lineTo(4, -22); c.lineTo(8, -2); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(0, -26, 5, 0, 7); c.fill(); c.fillStyle = '#eee'; c.beginPath(); c.moveTo(-3, -23); c.lineTo(3, -23); c.lineTo(0, -14); c.fill(); c.fillStyle = '#7a84a3'; c.beginPath(); c.moveTo(-8, -29); c.lineTo(8, -29); c.lineTo(0, -46); c.fill(); c.fillRect(-9, -30, 18, 3); c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -2); c.lineTo(-10, -34); c.stroke(); var gl = .6 + .4 * Math.sin(S.t * 5 + u.ph); c.fillStyle = 'rgba(191,230,255,' + gl + ')'; c.beginPath(); c.arc(-10, -36, 4 + gl * 2, 0, 7); c.fill(); }
    else { c.fillStyle = '#a02a2a'; c.beginPath(); c.moveTo(3, -26); c.lineTo(11, -2); c.lineTo(2, -2); c.fill(); c.fillStyle = '#8a8f9c'; rr(c, -7, -23, 14, 21, 3); c.fill(); c.fillStyle = '#d6a63a'; c.fillRect(-7, -14, 14, 3); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(0, -27, 5, 0, 7); c.fill(); c.fillStyle = '#d6a63a'; c.beginPath(); c.arc(0, -28, 6.5, Math.PI, 0); c.fill(); c.fillRect(-1, -28, 2, 8); c.fillStyle = '#d6a63a'; c.beginPath(); c.arc(-9, -12, 8, 0, 7); c.fill(); c.fillStyle = '#7a1f1f'; c.beginPath(); c.arc(-9, -12, 4, 0, 7); c.fill(); c.strokeStyle = '#eee'; c.lineWidth = 3; c.beginPath(); c.moveTo(9, -30); c.lineTo(9, -6); c.stroke(); }
    c.restore(); if (T.g === 1 && u.hp < u.mx) { bar(c, u.hp / u.mx, x - 12, y - 42 * sc, 24, '#7bd36a'); }
  }
  function drawEn(c, e, S) {
    var ps = persp(e.y), s = e.D.sc * ps, bob = Math.sin(S.t * 8 + e.ph) * 1.2 * ps, x = e.x, y = e.y; c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(x, y + 1, 11 * s, 3.5 * s, 0, 0, 7); c.fill(); if (e.k !== 'r') { glow(c, x + 2 * s, y - 22 * s, 7 * s, '255,60,40', .5); } c.save(); c.translate(x, y + bob); c.scale(s, s); if (e.hf > 0) { c.globalAlpha = .75; }
    if (e.k === 'o') { c.fillStyle = '#3a3a2a'; rr(c, -5, -17, 10, 14, 3); c.fill(); c.fillStyle = '#6b8a3a'; c.beginPath(); c.arc(0, -21, 5, 0, 7); c.fill(); c.fillStyle = '#555'; c.beginPath(); c.arc(0, -22, 5.5, Math.PI, 0); c.fill(); c.fillStyle = '#ff4a2a'; c.fillRect(1, -22, 3, 2); c.strokeStyle = '#c9c9c9'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, -12); c.lineTo(14, -22); c.stroke(); }
    else if (e.k === 'b') { c.fillStyle = '#1a1a20'; rr(c, -6, -19, 12, 17, 3); c.fill(); c.fillStyle = '#4a5a35'; c.beginPath(); c.arc(0, -23, 5, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.moveTo(-6, -22); c.lineTo(0, -32); c.lineTo(6, -22); c.fill(); c.fillRect(-6, -24, 12, 3); c.fillStyle = '#ff3a2a'; c.fillRect(1, -22, 3, 2); c.fillStyle = '#6b6f7a'; c.beginPath(); c.arc(-6, -11, 6, 0, 7); c.fill(); c.strokeStyle = '#bcbcc4'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(7, -10); c.lineTo(16, -24); c.stroke(); }
    else if (e.k === 't') { c.fillStyle = '#6a7388'; rr(c, -8, -20, 16, 20, 5); c.fill(); c.fillStyle = '#7d879c'; c.beginPath(); c.arc(1, -25, 6, 0, 7); c.fill(); c.fillStyle = '#ffd34a'; c.fillRect(2, -26, 3, 2); c.fillStyle = '#2b2b33'; c.fillRect(-8, -9, 16, 3); c.strokeStyle = '#5a3f26'; c.lineWidth = 4; c.beginPath(); c.moveTo(7, -10); c.lineTo(16, -26); c.stroke(); c.fillStyle = '#6a7388'; c.beginPath(); c.arc(16, -27, 5, 0, 7); c.fill(); }
    else { c.fillStyle = '#4a3320'; c.fillRect(-18, -22, 36, 4); c.fillStyle = '#6b4a2a'; c.beginPath(); c.moveTo(-18, -22); c.lineTo(0, -34); c.lineTo(18, -22); c.fill(); c.fillStyle = '#3a2814'; rr(c, -14, -16, 32, 8, 3); c.fill(); c.fillStyle = '#9aa0ac'; c.beginPath(); c.moveTo(18, -16); c.lineTo(26, -12); c.lineTo(18, -8); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(-10, -4, 5, 0, 7); c.arc(10, -4, 5, 0, 7); c.fill(); c.fillStyle = '#6b8a3a'; c.beginPath(); c.arc(-2, -22, 0, 0, 7); c.fill(); }
    c.restore(); if (e.hp < e.mx) { bar(c, e.hp / e.mx, x - 10, y - 26 * s - 8, 20, '#ff5a4a'); }
  }

  /* ============ 5. JETTY JIVE (rhythm dance on a jetty) ============ */
  add('vg-jetty', {
    title: 'Jetty Jive', film: 'Mamma Mia!', col: '#17a2b8', emo: '\uD83D\uDC83', cat: 3,
    blurb: 'Hit the beat on a sunny island jetty. Land 28 of 40 steps to win.',
    how: 'Press the arrow keys (left, down, up, right) as each step reaches the glowing line, or tap the lanes. 28 hits out of 40 wins.',
    init: function () { var n = [], i, t0 = 2.2; for (i = 0; i < 40; i++) { n.push({ t: t0 + i * .52 + (i % 7 === 6 ? .26 : 0), ln: Math.floor(Math.random() * 4), st: 0 }); } return { notes: n, hits: 0, miss: 0, combo: 0, fb: '', fbT: 0, beat: -1, last: n[39].t + 1.3 }; },
    update: function (S, dt, I) {
      var bt = Math.floor((S.t - 2.2) / .52 + 1e-6); if (S.t > 1.7 && bt !== S.beat) { S.beat = bt; tone(bt % 4 === 0 ? 196 : 262, .12, 'triangle', .05); }
      var presses = []; if (I.lT) { presses.push(0); } if (I.dT) { presses.push(1); } if (I.uT) { presses.push(2); } if (I.rT) { presses.push(3); } if (I.tap) { presses.push(cl(Math.floor((I.tap.x - 100) / 70), 0, 3)); }
      presses.forEach(function (ln) { var best = null, bd = .2; S.notes.forEach(function (n) { if (!n.st && n.ln === ln && Math.abs(n.t - S.t) < bd) { bd = Math.abs(n.t - S.t); best = n; } }); if (best) { best.st = 1; S.hits++; S.combo++; S.fb = bd < .08 ? 'GREAT!' : 'GOOD'; S.fbT = .5; tone(520 + ln * 110, .12, 'sine', .07); } else { S.combo = 0; S.fb = 'oops'; S.fbT = .35; } });
      S.notes.forEach(function (n) { if (!n.st && S.t > n.t + .2) { n.st = 2; S.miss++; S.combo = 0; } }); S.fbT -= dt;
      if (S.t > S.last) { if (S.hits >= 28) { S.end = 'win'; S.msg = 'You landed ' + S.hits + ' of 40 steps. The whole jetty is dancing!'; } else { S.end = 'lose'; S.msg = 'You landed ' + S.hits + ' of 40. You need 28. One more go?'; } }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffb86b'); g.addColorStop(.38, '#ff8fa3'); g.addColorStop(.39, '#2aa7b8'); g.addColorStop(1, '#0d6f86'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(380, 90, 26, 0, 7); c.fill(); c.fillStyle = '#e9efe9'; for (var h = 0; h < 6; h++) { c.fillRect(20 + h * 26, 92 - (h % 3) * 8, 20, 22 + (h % 3) * 8); c.fillStyle = '#3a77c8'; c.fillRect(26 + h * 26, 100 - (h % 3) * 8, 6, 9); c.fillStyle = '#e9efe9'; }
      c.fillStyle = '#9a7040'; c.fillRect(90, 0 + 124, 300, H - 124); for (var p = 0; p < 12; p++) { c.fillStyle = p % 2 ? '#8a6234' : '#a97d48'; c.fillRect(90, 124 + p * 17, 300, 16); }
      for (var l = 0; l < 4; l++) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(100 + l * 70, 124, 66, H - 124); }
      var hy = 262; c.fillStyle = 'rgba(255,243,196,.9)'; c.shadowColor = '#ffd34a'; c.shadowBlur = 14; c.fillRect(96, hy - 3, 288, 6); c.shadowBlur = 0;
      var cols = ['#ff4fa0', '#3ff2d0', '#ffd34a', '#7a5cff']; for (var q = 0; q < 4; q++) { var x = 135 + q * 70; c.strokeStyle = cols[q]; c.lineWidth = 3; c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); if (q === 0) { c.moveTo(x - 14, hy); c.lineTo(x + 10, hy - 14); c.lineTo(x + 10, hy + 14); } else if (q === 1) { c.moveTo(x, hy + 14); c.lineTo(x - 14, hy - 10); c.lineTo(x + 14, hy - 10); } else if (q === 2) { c.moveTo(x, hy - 14); c.lineTo(x - 14, hy + 10); c.lineTo(x + 14, hy + 10); } else { c.moveTo(x + 14, hy); c.lineTo(x - 10, hy - 14); c.lineTo(x - 10, hy + 14); } c.closePath(); c.fill(); c.stroke(); }
      var vy = (hy + 30) / 1.7; S.notes.forEach(function (n) { if (n.st === 1) { return; } var y = hy - (n.t - S.t) * vy; if (y < 118 || y > H + 20) { return; } var x2 = 135 + n.ln * 70; c.globalAlpha = n.st === 2 ? .3 : 1; c.fillStyle = cols[n.ln]; c.beginPath(); c.arc(x2, y, 13, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; });
      var dy = Math.abs(Math.sin(S.t * 6.28 / .52)) * 6; c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(430, 224 - dy, 7, 0, 7); c.fill(); c.fillStyle = '#ff4fa0'; c.beginPath(); c.moveTo(430, 232 - dy); c.lineTo(414, 262); c.lineTo(446, 262); c.closePath(); c.fill();
      txt(c, 'HITS ' + S.hits + ' / 28', 14, 24, 14, '#fff'); txt(c, 'COMBO ' + S.combo, 14, 44, 12, '#ffd34a'); if (S.fbT > 0) { txt(c, S.fb, 240, 206, 22, S.fb === 'oops' ? '#ff9a9a' : '#fff', 'center'); }
    }
  });

  /* big theropod + jeep for Roar Road: shaded, textured, animated (original design) */
  function rexPath(c, ox) {
    c.beginPath(); c.moveTo(ox - 380, 238);
    c.bezierCurveTo(ox - 320, 218, ox - 270, 205, ox - 232, 172);
    c.bezierCurveTo(ox - 196, 128, ox - 136, 114, ox - 92, 126);
    c.bezierCurveTo(ox - 72, 130, ox - 58, 118, ox - 46, 108);
    c.lineTo(ox - 40, 168);
    c.bezierCurveTo(ox - 78, 208, ox - 140, 228, ox - 192, 224);
    c.bezierCurveTo(ox - 236, 228, ox - 290, 250, ox - 380, 238); c.closePath();
  }
  function rexLeg(c, hx, hy, ph, dark) {
    var a1 = Math.PI / 2 + Math.sin(ph) * .5, kx = hx + Math.cos(a1) * 54, ky = hy + Math.sin(a1) * 54, a2 = Math.PI / 2 + .45 - Math.sin(ph) * .8, ax = kx + Math.cos(a2) * 56, ay = Math.min(304, ky + Math.sin(a2) * 56);
    c.lineCap = 'round'; c.strokeStyle = dark; c.lineWidth = 30; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.stroke();
    c.lineWidth = 15; c.beginPath(); c.moveTo(kx, ky); c.lineTo(ax, ay); c.stroke();
    c.lineWidth = 11; c.beginPath(); c.moveTo(ax - 4, ay); c.lineTo(ax + 24, ay + 1); c.stroke();
    c.fillStyle = '#e8e2c8'; for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(ax + 12 + i * 8, ay - 4); c.lineTo(ax + 30 + i * 3, ay + 3); c.lineTo(ax + 12 + i * 8, ay + 6); c.fill(); }
    return ax;
  }
  function drawRex(c, ox, t, gap) {
    var ph = t * 9, jaw = .16 + .14 * (.5 + .5 * Math.sin(t * 7)) + (gap < 70 ? .12 : 0), i;
    /* dust behind the feet */
    for (i = 0; i < 8; i++) { var dx = ox - 150 - i * 22 - ((t * 140) % 22), dy = 298 - (i % 3) * 3, a = Math.max(0, .3 - i * .035); c.fillStyle = 'rgba(112,84,48,' + a + ')'; c.beginPath(); c.arc(dx, dy - i * 1.5, 8 + i * 1.8, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(ox - 150, 304, 170, 11, 0, 0, 7); c.fill();
    /* far leg, then body, then near leg */
    rexLeg(c, ox - 175, 204, ph + Math.PI, '#1d3a24');
    var g = c.createLinearGradient(0, 100, 0, 240); g.addColorStop(0, '#1f4a2a'); g.addColorStop(.55, '#2f6b3a'); g.addColorStop(1, '#6e8a4a');
    rexPath(c, ox); c.fillStyle = g; c.fill();
    c.save(); rexPath(c, ox); c.clip();
    c.fillStyle = 'rgba(214,200,140,.35)'; c.beginPath(); c.moveTo(ox - 380, 240); c.bezierCurveTo(ox - 300, 232, ox - 240, 222, ox - 190, 205); c.bezierCurveTo(ox - 130, 200, ox - 80, 178, ox - 40, 150); c.lineTo(ox - 40, 260); c.lineTo(ox - 380, 260); c.fill();
    c.strokeStyle = 'rgba(8,28,14,.5)'; c.lineWidth = 7; for (i = 0; i < 16; i++) { var sx = ox - 360 + i * 20; c.beginPath(); c.moveTo(sx, 130 + Math.abs(i - 8) * 4 + 40); c.lineTo(sx + 16, 250); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.18)'; for (i = 0; i < 40; i++) { c.beginPath(); c.arc(ox - 40 - (i * 53) % 330, 128 + (i * 37) % 100, 2 + (i % 3), 0, 7); c.fill(); }
    var sh = c.createLinearGradient(0, 100, 0, 240); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = sh; c.fillRect(ox - 390, 100, 360, 150);
    c.restore();
    /* back ridge + rim light */
    c.fillStyle = '#16321d'; for (i = 0; i < 9; i++) { var bx = ox - 100 - i * 14, by = 126 + Math.max(0, i - 3) * 6 + (i > 5 ? i * 3 : 0); c.beginPath(); c.moveTo(bx, by + 4); c.lineTo(bx - 5, by - 12 + i * .6); c.lineTo(bx - 10, by + 6); c.fill(); }
    c.strokeStyle = 'rgba(190,255,170,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ox - 232, 172); c.bezierCurveTo(ox - 196, 128, ox - 136, 114, ox - 92, 126); c.stroke();
    /* small arm */
    c.strokeStyle = '#25502f'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(ox - 78, 168); c.lineTo(ox - 60, 184 + Math.sin(ph) * 2); c.lineTo(ox - 44, 188 + Math.sin(ph) * 3); c.stroke(); c.fillStyle = '#e8e2c8'; c.beginPath(); c.moveTo(ox - 44, 184); c.lineTo(ox - 34, 192); c.lineTo(ox - 46, 194); c.fill();
    rexLeg(c, ox - 150, 208, ph, '#27552f');
    /* head */
    var hg = c.createLinearGradient(0, 100, 0, 170); hg.addColorStop(0, '#244f2e'); hg.addColorStop(1, '#5a8040');
    c.fillStyle = hg; c.beginPath(); c.moveTo(ox - 60, 112); c.bezierCurveTo(ox - 40, 98, ox - 14, 104, ox + 2, 124); c.bezierCurveTo(ox + 8, 134, ox + 6, 146, ox + 2, 156); c.lineTo(ox - 50, 158); c.bezierCurveTo(ox - 62, 140, ox - 66, 124, ox - 60, 112); c.fill();
    c.fillStyle = '#16321d'; c.beginPath(); c.moveTo(ox - 36, 114); c.quadraticCurveTo(ox - 18, 104, ox - 2, 118); c.lineTo(ox - 8, 120); c.quadraticCurveTo(ox - 20, 113, ox - 34, 120); c.fill();
    c.save(); c.translate(ox - 46, 154); c.rotate(jaw);
    var jg = c.createLinearGradient(0, 0, 0, 24); jg.addColorStop(0, '#d8caa0'); jg.addColorStop(1, '#8a9a60'); c.fillStyle = jg; c.beginPath(); c.moveTo(0, 0); c.lineTo(46, 2); c.quadraticCurveTo(54, 6, 52, 14); c.lineTo(36, 22); c.lineTo(0, 20); c.closePath(); c.fill();
    c.fillStyle = '#7a1f2a'; c.fillRect(2, -4, 44, 6);
    c.fillStyle = '#f4eed8'; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(6 + i * 8, 2); c.lineTo(10 + i * 8, -9); c.lineTo(14 + i * 8, 2); c.fill(); }
    c.restore();
    c.fillStyle = '#f4eed8'; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(ox - 44 + i * 8, 155); c.lineTo(ox - 40 + i * 8, 166 + (i > 3 ? 2 : 0)); c.lineTo(ox - 36 + i * 8, 155); c.fill(); }
    c.fillStyle = '#0d1a10'; c.beginPath(); c.arc(ox - 3, 136, 2.4, 0, 7); c.fill();
    var gl = c.createRadialGradient(ox - 24, 124, 1, ox - 24, 124, 16); gl.addColorStop(0, 'rgba(255,225,70,.75)'); gl.addColorStop(1, 'rgba(255,200,40,0)'); c.fillStyle = gl; c.fillRect(ox - 42, 106, 36, 36);
    c.fillStyle = '#ffd83a'; c.beginPath(); c.arc(ox - 24, 124, 5.2, 0, 7); c.fill(); c.fillStyle = '#000'; c.fillRect(ox - 25, 119, 2.2, 11);
    c.fillStyle = 'rgba(210,235,255,.7)'; for (i = 0; i < 2; i++) { c.fillRect(ox - 20 + i * 14, 166 + ((t * 40 + i * 9) % 18), 1.5, 5); }
  }
  function drawJeep(c, x, y, t) {
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 17, 42, 7, 0, 0, 7); c.fill();
    var bg = c.createLinearGradient(0, y - 16, 0, y + 12); bg.addColorStop(0, '#e24a36'); bg.addColorStop(1, '#8e231a');
    c.fillStyle = bg; rr(c, x - 34, y - 14, 68, 26, 6); c.fill(); c.fillStyle = '#f4f0e0'; c.fillRect(x - 34, y - 2, 68, 4);
    c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 20, y - 14); c.lineTo(x - 20, y - 30); c.lineTo(x + 8, y - 30); c.lineTo(x + 12, y - 14); c.stroke();
    c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(x - 6, y - 20, 5, 0, 7); c.fill(); c.fillStyle = '#2f5aa8'; c.beginPath(); c.arc(x - 6, y - 22, 5.5, Math.PI, 0); c.fill(); c.fillRect(x - 1, y - 23, 7, 2);
    c.fillStyle = 'rgba(160,215,235,.85)'; c.beginPath(); c.moveTo(x + 14, y - 14); c.lineTo(x + 20, y - 26); c.lineTo(x + 24, y - 26); c.lineTo(x + 24, y - 14); c.fill();
    c.fillStyle = '#fff6c8'; c.fillRect(x + 31, y - 8, 4, 5); var lg = c.createLinearGradient(x + 35, 0, x + 110, 0); lg.addColorStop(0, 'rgba(255,246,200,.35)'); lg.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(x + 35, y - 7); c.lineTo(x + 110, y - 20); c.lineTo(x + 110, y + 6); c.lineTo(x + 35, y - 3); c.fill();
    [x - 20, x + 20].forEach(function (wx) { c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(wx, y + 12, 9, 0, 7); c.fill(); c.strokeStyle = '#b9bcc4'; c.lineWidth = 1.5; for (var k = 0; k < 3; k++) { var a = t * 18 + k * 1.047; c.beginPath(); c.moveTo(wx - Math.cos(a) * 6, y + 12 - Math.sin(a) * 6); c.lineTo(wx + Math.cos(a) * 6, y + 12 + Math.sin(a) * 6); c.stroke(); } });
    c.fillStyle = 'rgba(120,90,50,.4)'; for (var d = 0; d < 4; d++) { c.beginPath(); c.arc(x - 42 - d * 10 - (t * 60 % 10), y + 14 - d, 4 + d, 0, 7); c.fill(); }
  }

  /* ============ 6. ROAR ROAD (jungle jeep chase) ============ */
  add('vg-roar', {
    title: 'Roar Road', film: 'Jurassic Park', col: '#2f7d32', emo: '\uD83E\uDD96', cat: 0,
    blurb: 'Outrun something huge down a muddy jungle track. Dodge the logs.',
    how: 'Change lane with the up and down arrows or W and S, or tap above or below the jeep. Dodge logs, mud and rocks. Grab fuel cans to pull away. Survive 35 seconds.',
    init: function () { return { ln: 1, y: 235, obs: [], spawn: .8, gap: 150, shake: 0, dur: 35 }; },
    update: function (S, dt, I) {
      if (I.uT) { S.ln = Math.max(0, S.ln - 1); } if (I.dT) { S.ln = Math.min(2, S.ln + 1); } if (I.tap) { S.ln = cl(S.ln + (I.tap.y < S.y ? -1 : 1), 0, 2); }
      S.y += ((190 + S.ln * 45) - S.y) * Math.min(1, dt * 12); S.spawn -= dt; S.shake -= dt; var sp = 230 + S.t * 3;
      if (S.spawn <= 0) { S.spawn = rnd(.5, .9); S.obs.push({ x: W + 30, ln: Math.floor(Math.random() * 3), k: Math.random() < .22 ? 'can' : ['log', 'mud', 'rock'][Math.floor(Math.random() * 3)] }); }
      S.obs.forEach(function (o) { o.x -= sp * dt; if (!o.hit && Math.abs(o.x - 140) < 26 && o.ln === S.ln) { o.hit = 1; if (o.k === 'can') { S.gap = Math.min(200, S.gap + 32); tone(700, .12, 'triangle', .06, 1000); } else { S.gap -= 48; S.shake = .35; tone(120, .25, 'sawtooth', .07, 60); } } }); S.obs = S.obs.filter(function (o) { return o.x > -40 && !(o.hit && o.k === 'can'); });
      S.gap += 3 * dt * 0 - 4 * dt * 0; if (S.gap <= 0) { S.end = 'lose'; S.msg = 'Something very large caught up. Faster lane changes next time.'; } else if (S.t >= S.dur) { S.end = 'win'; S.msg = 'The gates are ahead and the roar is far behind. You made it!'; }
    },
    draw: function (c, S) {
      var sx = S.shake > 0 ? rnd(-3, 3) : 0, ry = Math.sin(S.t * 18) * 1.4 * (1 - Math.min(1, S.gap / 200)); c.save(); c.translate(sx, ry); var g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0, '#7fc5a0'); g.addColorStop(1, '#2f6b45'); c.fillStyle = g; c.fillRect(-5, 0, W + 10, 170);
      c.fillStyle = '#1f4f33'; for (var i = 0; i < 9; i++) { var tx = ((i * 80 - S.t * 40) % 720 + 720) % 720 - 60; c.fillRect(tx + 12, 70, 8, 100); c.beginPath(); c.arc(tx + 16, 70, 34, 0, 7); c.fill(); }
      c.fillStyle = '#8a6a3a'; c.fillRect(-5, 170, W + 10, H - 170); for (var l = 0; l < 3; l++) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-5, 188 + l * 45, W + 10, 2); } for (var d = 0; d < 14; d++) { var dx = ((d * 60 - S.t * 230) % 840 + 840) % 840 - 40; c.fillStyle = 'rgba(70,45,20,.35)'; c.fillRect(dx, 172 + (d * 37) % 140, 22, 3); }
      S.obs.forEach(function (o) { var y = 190 + o.ln * 45; if (o.k === 'log') { c.fillStyle = '#6b4423'; rr(c, o.x - 22, y - 8, 44, 16, 6); c.fill(); c.fillStyle = '#a5784a'; c.beginPath(); c.ellipse(o.x - 22, y, 5, 8, 0, 0, 7); c.fill(); } else if (o.k === 'mud') { c.fillStyle = '#3a2a1a'; c.beginPath(); c.ellipse(o.x, y + 4, 28, 10, 0, 0, 7); c.fill(); } else if (o.k === 'rock') { c.fillStyle = '#7a7f88'; c.beginPath(); c.moveTo(o.x - 16, y + 10); c.lineTo(o.x - 8, y - 12); c.lineTo(o.x + 10, y - 10); c.lineTo(o.x + 18, y + 10); c.fill(); } else { c.fillStyle = '#d84a2a'; c.fillRect(o.x - 9, y - 12, 18, 22); c.fillStyle = '#fff'; c.fillRect(o.x - 4, y - 18, 8, 6); c.fillRect(o.x - 5, y - 6, 10, 3); } });
      var tip = 250 - S.gap; c.save(); c.translate(tip, 304); c.scale(.62, .62); c.translate(-tip, -304); drawRex(c, tip, S.t, S.gap); c.restore(); drawJeep(c, 140, S.y, S.t); c.restore();
      var vg = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 330); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,4,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      if (S.gap < 70) { c.fillStyle = 'rgba(200,20,20,' + (.12 + .08 * Math.sin(S.t * 10)) * (1 - S.gap / 70) + ')'; c.fillRect(0, 0, W, H); }
      bar(c, S.t / S.dur, W - 164, 14, 150, '#ffd34a'); txt(c, 'GAP', 14, 24, 12, '#fff'); bar(c, S.gap / 200, 50, 14, 110, S.gap < 60 ? '#ff4d5e' : '#7ff0a0');
    }
  });

  /* ============ 7. SCALE STEPS (hop a sung staircase) ============ */
  var NOTE_F = [262, 294, 330, 349, 392, 440, 494, 523], NOTE_N = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do'];
  add('vg-scale', {
    title: 'Scale Steps', film: 'The Sound of Music', col: '#d9a441', emo: '\uD83C\uDFB5', cat: 3,
    blurb: 'Watch the steps light up and sing, then hop them back in the same order.',
    how: 'Watch and listen, then repeat the song: tap the steps, or press the number keys 1 to 8. The tune grows by one note each round. Finish an 8-note tune to win. Three hearts.',
    init: function () { var s = []; for (var i = 0; i < 2; i++) { s.push(Math.floor(Math.random() * 8)); } return { seq: s, ph: 'show', i: 0, tm: 1, pos: 0, lit: -1, litT: 0, hp: 3, flash: '' }; },
    update: function (S, dt, I) {
      S.litT -= dt; if (S.litT <= 0) { S.lit = -1; }
      function press(n) { S.lit = n; S.litT = .3; tone(NOTE_F[n], .3, 'sine', .08); }
      if (S.ph === 'show') { S.tm -= dt; if (S.tm <= 0) { if (S.i < S.seq.length) { press(S.seq[S.i]); S.i++; S.tm = .6; } else { S.ph = 'input'; S.pos = 0; } } }
      else if (S.ph === 'input') {
        var n = -1; (I.keys || []).forEach(function (k) { if (/^[1-8]$/.test(k)) { n = +k - 1; } }); if (I.tap && I.tap.x > 30 && I.tap.x < 450) { n = cl(Math.floor((I.tap.x - 30) / 52.5), 0, 7); }
        if (n >= 0) { press(n); if (S.seq[S.pos] === n) { S.pos++; if (S.pos >= S.seq.length) { if (S.seq.length >= 8) { S.end = 'win'; S.msg = 'All eight notes, in order. The hillside is singing along!'; return; } S.seq.push(Math.floor(Math.random() * 8)); S.ph = 'show'; S.i = 0; S.tm = 1; S.flash = 'Nice! One more note...'; } } else { S.hp--; tone(110, .3, 'sawtooth', .07, 70); if (S.hp <= 0) { S.end = 'lose'; S.msg = 'A wrong note too many. Listen again and try once more.'; return; } S.ph = 'show'; S.i = 0; S.tm = 1.2; S.flash = 'Oops. Listen again...'; } }
      }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd3ee'); g.addColorStop(.55, '#d9efc3'); g.addColorStop(1, '#6fae5a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8eef2'; c.beginPath(); c.moveTo(0, 150); c.lineTo(80, 60); c.lineTo(130, 110); c.lineTo(210, 40); c.lineTo(300, 120); c.lineTo(380, 70); c.lineTo(480, 140); c.lineTo(480, 170); c.lineTo(0, 170); c.fill(); c.fillStyle = '#5b9a4b'; c.beginPath(); c.moveTo(0, 190); c.quadraticCurveTo(120, 130, 240, 175); c.quadraticCurveTo(360, 215, 480, 160); c.lineTo(480, H); c.lineTo(0, H); c.fill();
      var cols = ['#e63946', '#f4a261', '#f1c40f', '#52b788', '#3a86ff', '#7a5cff', '#d65db1', '#e63946'];
      for (var i = 0; i < 8; i++) { var x = 30 + i * 52.5, h = 40 + i * 20, lit = S.lit === i; c.fillStyle = lit ? '#fff7b0' : cols[i]; c.fillRect(x, 292 - h, 48, h); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, 292 - h, 48, 7); c.strokeStyle = lit ? '#fff' : 'rgba(0,0,0,.35)'; c.lineWidth = lit ? 3 : 2; c.strokeRect(x, 292 - h, 48, h); txt(c, NOTE_N[i], x + 24, 292 - h + 24, 13, lit ? '#1b1f33' : '#fff', 'center'); txt(c, String(i + 1), x + 24, 288, 12, 'rgba(255,255,255,.8)', 'center'); }
      if (S.lit >= 0) { var lx = 30 + S.lit * 52.5 + 24, lh = 40 + S.lit * 20; c.fillStyle = '#fff'; c.beginPath(); c.arc(lx, 292 - lh - 20 - Math.sin(S.litT * 10) * 6, 7, 0, 7); c.fill(); c.fillStyle = '#e63946'; c.fillRect(lx - 6, 292 - lh - 13 - Math.sin(S.litT * 10) * 6, 12, 14); }
      hearts(c, S.hp, 14, 22); txt(c, 'TUNE ' + S.seq.length + ' / 8 NOTES', W - 14, 28, 13, '#1b1f33', 'right'); txt(c, S.ph === 'show' ? 'Listen...' : 'Your turn', W / 2, 60, 20, '#1b1f33', 'center'); if (S.ph === 'show' && S.flash) { txt(c, S.flash, W / 2, 84, 13, '#1b1f33', 'center'); }
    }
  });

  /* ============ 8. MARKET SEASONS (hop a market through the year) ============ */
  var SEAS = [{ n: 'Spring', sky: '#bfe6f5', gr: '#a8d18d', pt: '#ffc0d9' }, { n: 'Summer', sky: '#7fd0f2', gr: '#8fc46a', pt: '#ffe14d' }, { n: 'Autumn', sky: '#f0cfa0', gr: '#c9955a', pt: '#d9692a' }, { n: 'Winter', sky: '#cdd8e6', gr: '#eef2f6', pt: '#ffffff' }];
  add('vg-market', {
    title: 'Market Seasons', film: 'Notting Hill', col: '#e07a5f', emo: '\uD83C\uDF3C', cat: 2,
    blurb: 'Stroll a busy market as the seasons turn. Hop the crates and gather flowers.',
    how: 'Press Space, the up arrow or tap to hop. Jump crates, puddles and slow walkers. Gather 20 flowers to win. Three bumps and you are out.',
    init: function () { return { y: 0, vy: 0, obs: [], spawn: 1, fl: 0, hp: 3, inv: 0, parts: [] }; },
    update: function (S, dt, I) {
      if ((I.aT || I.uT || I.tap) && S.y === 0) { S.vy = -430; tone(420, .12, 'triangle', .05, 700); } S.vy += 1200 * dt; S.y += S.vy * dt; if (S.y > 0) { S.y = 0; S.vy = 0; } S.inv -= dt; S.spawn -= dt;
      var sp = 170 + S.fl * 3; if (S.spawn <= 0) { S.spawn = rnd(.9, 1.5); var r = Math.random(); if (r < .45) { S.obs.push({ x: W + 20, k: 'crate', w: 26, h: 26 }); } else if (r < .6) { S.obs.push({ x: W + 20, k: 'puddle', w: 46, h: 6 }); } else if (r < .72) { S.obs.push({ x: W + 20, k: 'walker', w: 18, h: 46, v: 60 }); } else { S.obs.push({ x: W + 20, k: 'flower', w: 16, h: 16, y: rnd(70, 125) }); } }
      S.obs.forEach(function (o) { o.x -= (sp + (o.v || 0)) * dt; var px = 100, py = 250 + S.y;
        if (o.k === 'flower') { if (!o.got && Math.abs(o.x - px) < 18 && Math.abs((250 - o.y) - py) < 30) { o.got = 1; S.fl++; tone(880, .1, 'triangle', .06, 1320); } }
        else if (!o.hit && S.inv <= 0 && Math.abs(o.x - px) < (o.w + 18) / 2 && py > 250 - o.h - 4) { o.hit = 1; S.hp--; S.inv = 1.2; tone(150, .22, 'sawtooth', .06, 80); } });
      S.obs = S.obs.filter(function (o) { return o.x > -40 && !o.got; });
      if (Math.random() < dt * 14) { S.parts.push({ x: rnd(0, W), y: -4, v: rnd(30, 60), s: rnd(2, 4) }); } S.parts.forEach(function (p) { p.y += p.v * dt; p.x -= 20 * dt; }); S.parts = S.parts.filter(function (p) { return p.y < H; });
      if (S.hp <= 0) { S.end = 'lose'; S.msg = 'Too many bumps. The market is very busy this time of year.'; } else if (S.fl >= 20) { S.end = 'win'; S.msg = 'A bouquet from every season. What a lovely walk!'; }
    },
    draw: function (c, S) {
      var se = SEAS[Math.floor(S.t / 9) % 4]; c.fillStyle = se.sky; c.fillRect(0, 0, W, H); c.fillStyle = se.gr; c.fillRect(0, 250, W, 70); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, 250, W, 4);
      for (var i = 0; i < 6; i++) { var x = ((i * 130 - S.t * 40) % 780 + 780) % 780 - 100, col = ['#e63946', '#2a9d8f', '#f4a261', '#7a5cff', '#e9c46a', '#3a86ff'][i]; c.fillStyle = '#7a5a3a'; c.fillRect(x + 10, 150, 5, 100); c.fillRect(x + 95, 150, 5, 100); c.fillStyle = col; c.beginPath(); c.moveTo(x, 150); c.lineTo(x + 110, 150); c.lineTo(x + 100, 128); c.lineTo(x + 10, 128); c.fill(); for (var s = 0; s < 5; s++) { c.fillStyle = s % 2 ? '#fff' : col; c.fillRect(x + s * 22, 150, 22, 9); } c.fillStyle = '#b99060'; c.fillRect(x + 12, 200, 86, 50); }
      S.obs.forEach(function (o) { if (o.k === 'crate') { c.fillStyle = '#b98650'; c.fillRect(o.x - 13, 224, 26, 26); c.strokeStyle = '#6b4a22'; c.lineWidth = 2; c.strokeRect(o.x - 13, 224, 26, 26); c.beginPath(); c.moveTo(o.x - 13, 224); c.lineTo(o.x + 13, 250); c.stroke(); } else if (o.k === 'puddle') { c.fillStyle = 'rgba(70,120,190,.7)'; c.beginPath(); c.ellipse(o.x, 250, 24, 4, 0, 0, 7); c.fill(); } else if (o.k === 'walker') { c.fillStyle = '#6a4f9a'; c.fillRect(o.x - 8, 224, 16, 26); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(o.x, 216, 7, 0, 7); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.arc(o.x, 214, 17, Math.PI, 0); c.fill(); } else { var fy = 250 - o.y; c.fillStyle = '#3a8a3a'; c.fillRect(o.x - 1, fy, 2, 14); for (var p = 0; p < 5; p++) { c.fillStyle = se.pt === '#ffffff' ? '#ff8fb8' : se.pt; c.beginPath(); c.arc(o.x + Math.cos(p * 1.256) * 5, fy + Math.sin(p * 1.256) * 5, 4, 0, 7); c.fill(); } c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(o.x, fy, 3, 0, 7); c.fill(); } });
      var py = 250 + S.y; if (S.inv > 0 && Math.floor(S.t * 14) % 2) { c.globalAlpha = .4; } c.fillStyle = '#2a6f97'; rr(c, 92, py - 30, 16, 26, 4); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(100, py - 36, 7, 0, 7); c.fill(); c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(100, py - 39, 7, Math.PI, 0); c.fill(); c.fillStyle = '#333'; var lg = Math.sin(S.t * 14) * 5 * (S.y === 0 ? 1 : 0); c.fillRect(94 + lg, py - 6, 5, 8); c.fillRect(102 - lg, py - 6, 5, 8); c.globalAlpha = 1;
      S.parts.forEach(function (p) { c.fillStyle = se.pt; c.globalAlpha = .85; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 7); c.fill(); }); c.globalAlpha = 1;
      hearts(c, S.hp, 14, 22); txt(c, se.n.toUpperCase(), W / 2, 28, 16, '#1b1f33', 'center'); txt(c, 'FLOWERS ' + S.fl + ' / 20', W - 14, 28, 13, '#1b1f33', 'right');
    }
  });

  /* ============ 9. CHASM TILES (temple floor memory trial) ============ */
  add('vg-chasm', {
    title: 'Chasm Tiles', film: 'Indiana Jones and the Last Crusade', col: '#c9803a', emo: '\uD83D\uDDDD\uFE0F', cat: 3,
    blurb: 'Memorize the safe stones, then cross the dark chasm one step at a time.',
    how: 'Watch the golden safe stones, then they vanish. Step forward with the left, up and right arrows, or tap a column. One wrong stone crumbles. Three hearts. Cross six rows.',
    init: function () { var p = []; for (var i = 0; i < 6; i++) { p.push(Math.floor(Math.random() * 3)); } return { path: p, row: -1, col: 1, hp: 3, ph: 'show', tm: 3.2, fall: null, crumb: -1 }; },
    update: function (S, dt, I) {
      if (S.ph === 'show') { S.tm -= dt; if (S.tm <= 0) { S.ph = 'go'; } return; }
      if (S.ph === 'fall') { S.tm -= dt; if (S.tm <= 0) { if (S.hp <= 0) { S.end = 'lose'; S.msg = 'The floor gave way one time too many.'; return; } S.row = -1; S.col = 1; S.ph = 'show'; S.tm = 2; S.crumb = -1; } return; }
      var c = -1; if (I.lT) { c = 0; } else if (I.uT) { c = 1; } else if (I.rT) { c = 2; } if (I.tap) { c = cl(Math.floor((I.tap.x - 105) / 90), 0, 2); }
      if (c >= 0) { var nr = S.row + 1; if (S.path[nr] === c) { S.row = nr; S.col = c; tone(420 + nr * 50, .12, 'triangle', .06); if (nr >= 5) { S.end = 'win'; S.msg = 'Six stones, one breath, and the far ledge is yours.'; } } else { S.hp--; S.crumb = nr; S.col = c; S.ph = 'fall'; S.tm = 1.2; tone(200, .5, 'sawtooth', .07, 60); } }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8a4a2a'); g.addColorStop(.4, '#c98a55'); g.addColorStop(1, '#2a140a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#6b3a20'; c.fillRect(0, 0, 80, H); c.fillRect(400, 0, 80, H); for (var q = 0; q < 8; q++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(8, 20 + q * 38, 64, 3); c.fillRect(408, 20 + q * 38, 64, 3); }
      c.fillStyle = '#0a0503'; c.fillRect(80, 40, 320, 250);
      for (var r = 0; r < 6; r++) { for (var k = 0; k < 3; k++) { var x = 105 + k * 90, y = 250 - r * 40, safe = S.path[r] === k, show = S.ph === 'show' && safe, gone = S.crumb === r && S.col === k && S.ph === 'fall';
        if (gone) { y += (1.2 - S.tm) * 90; c.globalAlpha = Math.max(0, S.tm / 1.2); } c.fillStyle = show ? '#ffd34a' : '#b8895a'; rr(c, x, y, 80, 32, 5); c.fill(); c.strokeStyle = show ? '#fff3b0' : '#6b4a2a'; c.lineWidth = 2; c.stroke(); if (show) { c.shadowColor = '#ffd34a'; c.shadowBlur = 14; c.stroke(); c.shadowBlur = 0; } c.globalAlpha = 1; } }
      c.fillStyle = '#9a6a3c'; c.fillRect(80, 276, 320, 24); c.fillStyle = '#9a6a3c'; c.fillRect(80, 22, 320, 20); txt(c, 'FAR LEDGE', W / 2, 38, 12, '#fff', 'center'); txt(c, 'START', W / 2, 294, 12, '#fff', 'center');
      var px = 105 + S.col * 90 + 40, py = (S.row < 0 ? 288 : 250 - S.row * 40 + 16) - (S.ph === 'fall' ? -(1.2 - S.tm) * 120 : 0); c.globalAlpha = S.ph === 'fall' ? Math.max(0, S.tm / 1.2) : 1; c.fillStyle = '#6a4a2a'; c.beginPath(); c.arc(px, py - 24, 8, Math.PI, 0); c.fill(); c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(px, py - 22, 6, 0, 7); c.fill(); c.fillStyle = '#7a5a3a'; rr(c, px - 8, py - 16, 16, 20, 4); c.fill(); c.globalAlpha = 1;
      hearts(c, S.hp, 14, 22); txt(c, S.ph === 'show' ? 'MEMORIZE THE GOLD STONES' : 'STEP: left, up, right', W / 2, 20, 12, '#fff', 'center');
    }
  });

  /* ============ 10. LAGOON SWIM (swim to a hidden lagoon) ============ */
  add('vg-lagoon', {
    title: 'Lagoon Swim', film: 'The Beach', col: '#1fb5ad', emo: '\uD83C\uDFDD\uFE0F', cat: 2,
    blurb: 'Swim past the reef to a secret lagoon. Come up for air when you need it.',
    how: 'Swim up and down with the arrow keys, W and S, or by dragging. Touch the surface to refill your breath. Dodge jellyfish and urchins. Pearls are bonus. Reach the lagoon.',
    init: function () { var o = [], x; for (x = 260; x < 1800; x += rnd(110, 170)) { var r = Math.random(); o.push(r < .5 ? { x: x, k: 'jelly', y: rnd(90, 230), ph: rnd(0, 6) } : r < .75 ? { x: x, k: 'urchin', y: 292 } : { x: x, k: 'pearl', y: rnd(70, 260) }); } return { x: 0, y: 150, air: 1, hp: 3, L: 1900, obs: o, inv: 0, pearls: 0 }; },
    update: function (S, dt, I) {
      var dy = (I.d ? 1 : 0) - (I.u ? 1 : 0); if (I.down && !dy) { dy = cl((I.py - S.y) / 20, -1, 1); } S.y = cl(S.y + dy * 140 * dt, 30, 296); S.x += 64 * dt; S.inv -= dt;
      if (S.y < 48) { S.air = Math.min(1, S.air + dt * .7); } else { S.air -= dt / 11; }
      if (S.air <= 0) { S.hp--; S.air = .45; S.inv = 1; tone(150, .3, 'sawtooth', .06, 70); }
      S.obs.forEach(function (o) { if (o.got) { return; } var oy = o.k === 'jelly' ? o.y + Math.sin(S.t * 2 + o.ph) * 50 : o.y, ox = o.x - S.x + 110; o.dy = oy; if (Math.abs(ox - 110) < 20) { var d = Math.abs(oy - S.y); if (o.k === 'pearl' && d < 20) { o.got = 1; S.pearls++; tone(900, .12, 'triangle', .06, 1400); } else if (o.k !== 'pearl' && d < 22 && S.inv <= 0) { S.hp--; S.inv = 1.2; tone(170, .25, 'sawtooth', .06, 80); } } });
      if (S.hp <= 0) { S.end = 'lose'; S.msg = 'The current won this time. Surface early and keep clear of the reef.'; } else if (S.x >= S.L) { S.end = 'win'; S.msg = 'You surfaced in the lagoon with ' + S.pearls + ' pearl' + (S.pearls === 1 ? '' : 's') + '. Nobody else is here.'; }
    },
    draw: function (c, S) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7fe9e0'); g.addColorStop(.25, '#1fb5ad'); g.addColorStop(1, '#073b4c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var r = 0; r < 5; r++) { c.fillStyle = 'rgba(255,255,255,.06)'; var rx = ((r * 120 - S.x * .3) % 600 + 600) % 600 - 80; c.beginPath(); c.moveTo(rx, 0); c.lineTo(rx + 40, 0); c.lineTo(rx + 140, H); c.lineTo(rx + 60, H); c.fill(); }
      c.fillStyle = '#e9d9a7'; c.fillRect(0, 306, W, 14); for (var f = 0; f < 10; f++) { var cx = ((f * 90 - S.x * .8) % 900 + 900) % 900 - 60; c.fillStyle = ['#ff6f91', '#ff9671', '#ffc75f', '#845ec2'][f % 4]; c.beginPath(); c.arc(cx, 306, 12 + (f % 3) * 4, Math.PI, 0); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, 44, W, 2);
      var lp = cl((S.x - (S.L - 380)) / 380, 0, 1); if (lp > 0) { c.fillStyle = 'rgba(255,255,255,' + lp * .5 + ')'; c.fillRect(0, 0, W, H); c.fillStyle = '#f3e3a8'; c.fillRect(W - lp * 260, 200, 300, 120); c.fillStyle = '#2d9e5b'; c.fillRect(W - lp * 200 + 40, 90, 6, 120); c.beginPath(); c.arc(W - lp * 200 + 43, 90, 30, Math.PI, 0); c.fill(); }
      S.obs.forEach(function (o) { var ox = o.x - S.x + 110; if (o.got || ox < -30 || ox > W + 30) { return; } var oy = o.dy != null ? o.dy : o.y; if (o.k === 'jelly') { c.fillStyle = 'rgba(255,160,220,.85)'; c.beginPath(); c.arc(ox, oy, 16, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(255,160,220,.8)'; c.lineWidth = 2; for (var t = -2; t <= 2; t++) { c.beginPath(); c.moveTo(ox + t * 6, oy); c.lineTo(ox + t * 6 + Math.sin(S.t * 5 + t) * 3, oy + 18); c.stroke(); } } else if (o.k === 'urchin') { c.fillStyle = '#2a1a3a'; c.beginPath(); c.arc(ox, oy - 6, 9, 0, 7); c.fill(); c.strokeStyle = '#2a1a3a'; c.lineWidth = 2; for (var s = 0; s < 10; s++) { c.beginPath(); c.moveTo(ox + Math.cos(s * .63) * 9, oy - 6 + Math.sin(s * .63) * 9); c.lineTo(ox + Math.cos(s * .63) * 16, oy - 6 + Math.sin(s * .63) * 16); c.stroke(); } } else { c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 8; c.beginPath(); c.arc(ox, oy, 6, 0, 7); c.fill(); c.shadowBlur = 0; } });
      if (S.inv > 0 && Math.floor(S.t * 14) % 2) { c.globalAlpha = .4; } c.fillStyle = '#ffe0bd'; c.beginPath(); c.arc(124, S.y - 4, 7, 0, 7); c.fill(); c.fillStyle = '#e63946'; c.beginPath(); c.ellipse(108, S.y + 2, 18, 7, 0, 0, 7); c.fill(); c.fillStyle = '#5a3a22'; c.beginPath(); c.arc(121, S.y - 7, 7, Math.PI, 0); c.fill(); c.globalAlpha = 1;
      hearts(c, S.hp, 14, 22); txt(c, 'BREATH', W - 174, 30, 11, '#fff'); bar(c, S.air, W - 120, 22, 106, S.air < .3 ? '#ff4d5e' : '#aef'); bar(c, S.x / S.L, 14, 306, 140, '#ffd34a'); txt(c, 'PEARLS ' + S.pearls, W - 14, 306, 12, '#fff', 'right');
    }
  });

  /* ---------- the engine ---------- */
  var CSS = '.vg{max-width:560px;margin:0 auto}.vg .crumb{display:inline-block;margin:0 0 8px}.vg-stage{position:relative;line-height:0;border:3px solid ' + INK + ';background:#000;border-radius:6px;overflow:hidden}.vg-cv{width:100%;height:auto;aspect-ratio:3/2;display:block;touch-action:none;outline:none;cursor:crosshair;user-select:none;-webkit-user-select:none}' +
    '.vg-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.8);color:#fff;padding:14px;line-height:1.35}.vg-ov[hidden]{display:none}.vg-ov h2{margin:0;font-size:clamp(20px,6vw,30px)}.vg-ov p{margin:0;max-width:34ch}' +
    '.vg-how{margin:10px 0 0;font-size:14px}.vg-note{margin:6px 0 0;font-size:12px;opacity:.75}.vg-pad{display:flex;justify-content:center;align-items:center;gap:8px;margin:10px 0 0;flex-wrap:wrap}.vg-pad button{min-width:52px;min-height:52px;font:800 20px "IBM Plex Mono",monospace;border:3px solid ' + INK + ';border-radius:10px;background:#ffe14d;color:' + INK + ';cursor:pointer;touch-action:none}.vg-pad button:active{background:#fff}.vg-pad .sp{width:14px}';
  var run = null;
  function stop() { if (run) { run.kill(); run = null; } }
  function html(k) {
    var d = G[k]; if (!d) { return ''; }
    return '<div class="vg" data-vg="' + k + '"><a class="crumb" href="#games">&larr; Back to the games</a><h1>' + esc(d.title) + '</h1><p class="sub">' + esc(d.blurb) + '</p>' +
      '<div class="vg-stage"><canvas class="vg-cv" width="' + W + '" height="' + H + '" tabindex="0" aria-label="' + esc(d.title) + ' game"></canvas><div class="vg-ov" data-ov><h2 data-h>' + esc(d.title) + '</h2><p data-p>' + esc(d.how) + '</p><button type="button" class="btn play" data-go>Start</button></div></div>' +
      '<div class="vg-pad" data-pad aria-label="On-screen controls"><button type="button" data-k="l" aria-label="Left">&#9664;</button><button type="button" data-k="u" aria-label="Up">&#9650;</button><button type="button" data-k="d" aria-label="Down">&#9660;</button><button type="button" data-k="r" aria-label="Right">&#9654;</button><span class="sp"></span><button type="button" data-k="a" aria-label="Action">&#9679;</button></div>' +
      '<p class="vg-how"><b>How to play:</b> ' + esc(d.how) + '</p><p class="vg-note">An original game inspired by the kind of scene the film &ldquo;' + esc(d.film) + '&rdquo; is known for. It uses no characters, art or music from the film.</p></div>';
  }
  function mount(k, el) {
    stop(); var d = G[k]; if (!d) { return; } var host = el.querySelector('[data-vg]'); if (!host) { return; }
    if (!document.getElementById('vg-css')) { var st = document.createElement('style'); st.id = 'vg-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = host.querySelector('canvas'), c = cv.getContext('2d'), ov = host.querySelector('[data-ov]'), hh = host.querySelector('[data-h]'), pp = host.querySelector('[data-p]'), go = host.querySelector('[data-go]');
    var I = { l: 0, r: 0, u: 0, d: 0, a: 0, lT: 0, rT: 0, uT: 0, dT: 0, aT: 0, tap: null, px: 0, py: 0, down: 0, keys: [] }, S = d.init(), phase = 'ready', raf = 0, last = performance.now(), alive = true;
    S.t = 0;
    function begin() { S = d.init(); S.t = 0; phase = 'play'; ov.hidden = true; last = performance.now(); try { cv.focus({ preventScroll: true }); } catch (e) { } tone(520, .12, 'triangle', .05, 880); }
    function showEnd() { var w = S.end === 'win'; hh.textContent = w ? 'You made it!' : 'Not this time'; pp.textContent = S.msg || ''; go.textContent = 'Play again'; ov.hidden = false; go.focus(); tone(w ? 880 : 180, .4, w ? 'triangle' : 'sawtooth', .07, w ? 1320 : 90); }
    go.addEventListener('click', begin);
    function frame(now) { if (!alive) { return; } var dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; S.t += dt;
      if (phase === 'play') { d.update(S, dt, I); if (S.end) { phase = 'over'; showEnd(); } }
      d.draw(c, S);
      I.tap = null; I.lT = I.rT = I.uT = I.dT = I.aT = 0; I.keys = []; raf = requestAnimationFrame(frame); }
    var KM = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', Space: 'a', Enter: 'a' };
    function kd(e) { var tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.isContentEditable)) { return; } var m = KM[e.code]; if (e.key && /^[1-8]$/.test(e.key)) { I.keys.push(e.key); } if (!m) { return; } if (tg && tg.tagName === 'BUTTON' && (m === 'a')) { return; } if (phase === 'play') { e.preventDefault(); } if (!I[m] && !e.repeat) { I[m + 'T'] = 1; } I[m] = 1; }
    function ku(e) { var m = KM[e.code]; if (m) { I[m] = 0; } }
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    function pt(e) { var r = cv.getBoundingClientRect(); I.px = (e.clientX - r.left) * W / r.width; I.py = (e.clientY - r.top) * H / r.height; }
    cv.addEventListener('pointerdown', function (e) { pt(e); I.down = 1; I.tap = { x: I.px, y: I.py }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) { pt(e); }); cv.addEventListener('pointerup', function () { I.down = 0; }); cv.addEventListener('pointercancel', function () { I.down = 0; });
    host.querySelectorAll('[data-pad] button').forEach(function (b) { var m = b.getAttribute('data-k'); b.addEventListener('pointerdown', function (e) { e.preventDefault(); I[m] = 1; I[m + 'T'] = 1; if (m === 'a') { I.down = 0; } }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { I[m] = 0; }); }); });
    raf = requestAnimationFrame(frame);
    run = { kill: function () { alive = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); }, _s: function () { return S; }, _I: I, _force: function (f) { f(S, d); } };
    root.VhsGames._run = run;
  }
  /* headless self-test: step a game's logic with a bot input for n seconds (no drawing loop needed) */
  function sim(k, secs, bot) { var d = G[k], S = d.init(), I = { l: 0, r: 0, u: 0, d: 0, a: 0, lT: 0, rT: 0, uT: 0, dT: 0, aT: 0, tap: null, px: 0, py: 0, down: 0, keys: [] }, dt = 1 / 60, n = Math.round(secs / dt), cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d'); S.t = 0;
    for (var i = 0; i < n && !S.end; i++) { S.t += dt; if (bot) { bot(S, I, i); } d.update(S, dt, I); if (i % 30 === 0) { d.draw(c, S); } I.tap = null; I.lT = I.rT = I.uT = I.dT = I.aT = 0; I.keys = []; } return { end: S.end, t: S.t, S: S }; }
  root.VhsGames = { routes: function () { return ORDER.slice(); }, html: html, mount: mount, stop: stop, G: G, _sim: sim };
})(window);
