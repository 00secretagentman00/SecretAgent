/* Naval Strike: two games launched from the boat on the Flight Info desk.
   #pirates   Broadside: Angry Birds style. Pull back the agent's cannon, aim and release to smash the enemy battleship's
              wooden and steel structures and sink the pirates standing on them. Tap in flight to split the shot.
   #submarine Periscope Patrol: first-person shooter. Look through the periscope, aim the crosshair and click to fire torpedoes at
              mines, sharks and enemy subs swimming toward you, then the leviathan. */
(function (root) {
  'use strict';
  var W = 480, H = 270, INK = '#1b1f33', CREAM = '#f3ebd3', CORAL = '#ff6b4a', SUN = '#ffd34a', TEAL = '#2aa7a0', SEA = '#2f6fb0', DEEP = '#1d4a82', PLUM = '#5a3a6e', GREEN = '#3f9a58', WOOD = '#8a5a2b', DWOOD = '#5d3b1a';
  var M = {
    pirates: { title: 'Broadside', sub: 'Pull back the cannon, aim and fire. Smash the enemy battleship and sink every pirate aboard.',
      ready: 'Agent at the cannon. Pull back to aim, let go to fire at the enemy battleship. Knock out the supports and the pirates come down with it. Tap while the ball flies to split it in three.',
      help: '<b>Controls:</b> press on the cannon side and pull back (drag away from the ship) to aim, then let go to fire. The dotted line shows your shot. <b>Tap or click while the cannonball is flying to split it into three.</b> Sink every pirate with the cannonballs you have. Wood breaks easily, steel takes a few hits, and anything that loses its support falls.' },
    submarine: { title: 'Periscope Patrol', sub: 'Eyes to the periscope. Aim, fire torpedoes and stop everything coming for the sub.',
      ready: 'Soldier at the periscope. Mines, sharks and enemy subs swim straight at you, and a leviathan guards the deep. Move the crosshair with your mouse or finger and click or tap to fire a torpedo.',
      help: '<b>Controls:</b> move the mouse or drag a finger to aim the crosshair, <b>click or tap to fire a torpedo</b> (arrow keys move the crosshair, Space fires). Watch the sonar gauge and the distance under each enemy. Shoot mines and sharks before they reach you, and shoot enemy torpedoes out of the water. Shoot floating crates to repair (red cross), get a blast shot (star) or pick up <b>homing missiles</b> (green crate): press the HOMING MISSILE button, M or right-click to launch one that locks onto the nearest enemy. Sink the leviathan to win.' }
  };
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push(
    { title: 'Broadside', route: 'pirates', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 16h18l-3 4H6z"/><path d="M12 3v13"/><path d="M12 4l6 6h-6"/><path d="M12 7L7 12h5"/></svg>', blurb: 'Angry Birds style: pull back the cannon and smash the enemy battleship.' },
    { title: 'Periscope Patrol', route: 'submarine', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>', blurb: 'First-person periscope shooter: torpedo mines, sharks and the leviathan.' });

  var CSS = '.ns-stage{position:relative;max-width:720px;border:3px solid ' + INK + ';line-height:0}.ns-cv{width:100%;height:auto;aspect-ratio:16/9;display:block;touch-action:none;user-select:none;-webkit-user-select:none}main[data-view="pirates"] .ns-cv{cursor:grab}main[data-view="submarine"] .ns-cv{cursor:none}' +
    '.ns-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.72);color:#fff;padding:12px;line-height:1.35}.ns-ov[hidden]{display:none}.ns-ov h2{margin:0;font:400 clamp(22px,5vw,34px) "Special Elite","Courier New",monospace;letter-spacing:.08em}.ns-ov p{margin:0;max-width:34em;font-size:14px}.ns-ov .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
    '.ns-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;max-width:720px;margin:12px 0 6px}.ns-help{max-width:720px;font-size:14px;margin:6px 0 0}' +
    'main[data-view="pirates"] h1::after{content:"Cannon Fire"}main[data-view="submarine"] h1::after{content:"Deep Water"}';

  function html(k) {
    var m = M[k];
    return '<a class="crumb" href="#games">&larr; Games</a><h1>' + m.title + '</h1><p class="sub">' + m.sub + '</p>' +
      '<section class="ns"><div class="ns-stage"><canvas class="ns-cv" aria-label="' + m.title + ' game. ' + (k === 'pirates' ? 'Drag back from the cannon and release to fire. Tap while the ball flies to split it.' : 'Aim the crosshair with the mouse or your finger and click or tap to fire a torpedo.') + '"></canvas><div class="ns-ov" data-ov></div></div>' +
      '<div class="ns-bar">' + (k === 'submarine' ? '<button class="btn ns-hm" type="button" data-hm disabled>HOMING MISSILE &nbsp;<b data-hn>0</b></button>' : '') + '<a class="btn alt" href="#flights">Back to the desk</a></div><p class="ns-help">' + m.help + '</p></section>';
  }

  var raf = 0, cleanup = [];
  function stop() { cancelAnimationFrame(raf); cleanup.forEach(function (f) { f(); }); cleanup = []; }
  function R(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function poly(c, pts, fill, lw) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { c.lineTo(pts[i][0], pts[i][1]); } c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw || 1.8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  function ell(c, x, y, rx, ry, fill, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 1.8; c.strokeStyle = INK; c.stroke(); } }
  function heart(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -1, -5, -8, 0, -3); c.bezierCurveTo(5, -8, 9, -1, 0, 5); c.fillStyle = f; c.fill(); c.lineWidth = 1.4 / s; c.strokeStyle = INK; c.stroke(); c.restore(); }

  /* ---------- sprites (all drawn facing right at the origin) ---------- */
  function agentHead(c, x, y) { ell(c, x, y, 3.4, 3.4, '#f0c9a0', 1.2); ell(c, x, y - 2, 6, 1.4, INK, 0); c.fillStyle = INK; c.fillRect(x - 3, y - 6, 6, 4); c.fillStyle = CORAL; c.fillRect(x - 3, y - 3.4, 6, 1.2); }
  function soldierHead(c, x, y) { ell(c, x, y, 3.4, 3.4, '#f0c9a0', 1.2); c.beginPath(); c.arc(x, y - 1, 4.4, Math.PI, 0); c.closePath(); c.fillStyle = '#5b7a34'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
  function drawShip(c, t, flash, enemy, ghost) {
    var hull = flash ? '#fff' : (ghost ? '#4a8f8b' : enemy ? DWOOD : WOOD), sail = ghost ? 'rgba(207,238,232,.92)' : enemy ? '#2a2e45' : CREAM;
    poly(c, [[-32, -2], [32, -2], [24, 13], [-26, 13]], hull);
    c.fillStyle = 'rgba(27,31,51,.35)'; c.fillRect(-26, 5, 50, 1.6);
    c.fillStyle = INK; for (var i = 0; i < 3; i++) { c.fillRect(-12 + i * 14, 2, 7, 4); }
    poly(c, [[-32, -2], [-38, -10], [-26, -2]], hull, 1.4);
    c.fillStyle = INK; c.fillRect(-2, -34, 3, 33);
    poly(c, [[2, -32], [24, -24], [2, -12]], sail, 1.6); poly(c, [[-2, -30], [-22, -22], [-2, -12]], sail, 1.6);
    poly(c, [[1, -34], [1, -40], [11, -37]], enemy || ghost ? INK : CORAL, 1.2);
    if (enemy || ghost) { ell(c, 12, -20, 3, 3, '#fff', 1); c.fillStyle = INK; c.fillRect(10.5, -19, 1, 1.6); c.fillRect(12.5, -19, 1, 1.6); } else { agentHead(c, -22, -6); c.fillStyle = INK; c.fillRect(-25, -3, 6, 2); }
    c.fillStyle = INK; c.fillRect(30, -1, 10, 4); ell(c, 40, 1, 2.2, 2.2, INK, 0);
  }
  function drawSub(c, t, flash, enemy, mega) {
    var col = flash ? '#fff' : (mega ? PLUM : enemy ? CORAL : SUN);
    var pr = Math.sin(t * 50) * 5; ell(c, -34, 0, 2.5, 6 + Math.abs(pr) * .4, 'rgba(27,31,51,.45)', 0);
    poly(c, [[-26, -3], [-36, -12], [-28, -12], [-20, -3]], enemy ? INK : CORAL, 1.4);
    ell(c, 0, 0, 32, 12, col); c.fillStyle = 'rgba(27,31,51,.12)'; c.beginPath(); c.ellipse(0, 4, 28, 6, 0, 0, 3.1416); c.fill();
    c.beginPath(); c.ellipse(0, 0, 32, 12, 0, 0, 6.2832); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    c.fillStyle = col; c.fillRect(-8, -20, 16, 9); c.lineWidth = 1.6; c.strokeRect(-8, -20, 16, 9);
    c.fillStyle = INK; c.fillRect(2, -27, 2.4, 8); c.fillRect(2, -27, 9, 2.4);
    ell(c, -14, 0, 4.2, 4.2, '#cfeee8', 1.4); ell(c, 14, 0, 4.2, 4.2, '#cfeee8', 1.4);
    if (!enemy && !mega) { soldierHead(c, -14, 0.4); } else { ell(c, 14, 0, 2.2, 2.2, enemy ? '#e5322d' : '#e5322d', 0); }
    c.fillStyle = INK; c.fillRect(30, -2, 8, 4);
  }
  function drawMine(c, t) { c.strokeStyle = INK; c.lineWidth = 2; for (var i = 0; i < 8; i++) { var a = i * .785 + t * .8; c.beginPath(); c.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); c.stroke(); } ell(c, 0, 0, 10, 10, '#3a3f5c'); ell(c, -3, -3, 3, 3, '#8a90b0', 0); c.fillStyle = CORAL; c.fillRect(-1.5, -1.5, 3, 3); }
  function drawShark(c, t, flash) {
    var w = Math.sin(t * 8) * 3, col = flash ? '#fff' : '#7a8fa6';
    poly(c, [[-24, 0], [-34, -9 + w], [-30, 0], [-34, 9 - w]], col, 1.4);
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-6, -13, 20, -4); c.quadraticCurveTo(30, 0, 22, 5); c.quadraticCurveTo(0, 12, -26, 0); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    poly(c, [[-4, -9], [2, -20], [8, -8]], col, 1.4); poly(c, [[2, 6], [8, 14], [10, 5]], col, 1.2);
    ell(c, 14, -2, 1.8, 1.8, INK, 0); c.fillStyle = '#fff'; for (var i = 0; i < 4; i++) { c.fillRect(17 + i * 1.8, 1.4, 1.2, 2.4); }
  }
  function drawBarrel(c) { ell(c, 0, 0, 10, 12, '#a8742f'); c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 10, 12, 0, 0, 6.2832); c.stroke(); c.fillStyle = INK; c.fillRect(-10, -6, 20, 2); c.fillRect(-10, 4, 20, 2); c.fillStyle = CORAL; c.fillRect(-2, -3, 4, 6); }
  function drawCrate(c, k, ph) { if (k === 'hom') { c.save(); c.rotate(Math.sin(ph) * .15); c.fillStyle = '#9be3a8'; c.fillRect(-11, -11, 22, 22); c.lineWidth = 1.8; c.strokeStyle = INK; c.strokeRect(-11, -11, 22, 22); c.beginPath(); c.moveTo(-8, 5); c.lineTo(5, -4); c.lineTo(9, -8); c.lineWidth = 2.2; c.stroke(); poly(c, [[3, -9], [10, -10], [9, -3]], '#e5322d', 1.2); c.restore(); return; } c.save(); c.rotate(Math.sin(ph) * .15); c.fillStyle = '#e8c88a'; c.fillRect(-11, -11, 22, 22); c.lineWidth = 1.8; c.strokeStyle = INK; c.strokeRect(-11, -11, 22, 22); c.beginPath(); c.moveTo(-11, -11); c.lineTo(11, 11); c.moveTo(11, -11); c.lineTo(-11, 11); c.lineWidth = .8; c.stroke(); ell(c, 0, 0, 7, 7, k === 'fix' ? '#fff' : SUN, 1.4); if (k === 'fix') { c.fillStyle = '#e5322d'; c.fillRect(-1.6, -4.5, 3.2, 9); c.fillRect(-4.5, -1.6, 9, 3.2); } else { c.fillStyle = INK; c.font = '700 10px IBM Plex Mono, monospace'; c.textAlign = 'center'; c.fillText('★', 0, 3.6); } c.restore(); }

  /* ---------- shared bits ---------- */
  function setupCanvas(el) {
    var cv = el.querySelector('.ns-cv'); if (!cv) { return null; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { cv: cv, c: c, ov: el.querySelector('[data-ov]') };
  }
  function pointer(cv, e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function loop(cv, step) {
    var last = 0;
    (function frame(ts) {
      var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts;
      if (!document.body.contains(cv)) { stop(); return; }
      try { step(dt); } catch (e) { }
      raf = requestAnimationFrame(frame);
    })(0);
  }
  function hud(c, text, x, y, al, col) { c.font = '700 11px IBM Plex Mono, monospace'; c.textAlign = al || 'left'; c.lineWidth = 3; c.strokeStyle = INK; c.strokeText(text, x, y); c.fillStyle = col || '#fff'; c.fillText(text, x, y); }
  function drawPirate(c, x, y, hurt) {
    ell(c, x, y + 11, 6, 7, hurt ? '#fff' : '#2a2e45', 1.4);
    ell(c, x, y + 3, 5.4, 5.4, '#f0c9a0', 1.4);
    poly(c, [[x - 8, y], [x, y - 8], [x + 8, y], [x, y - 2]], INK, 1.2);
    c.fillStyle = CORAL; c.fillRect(x - 5, y - 1, 10, 2);
    c.fillStyle = INK; c.fillRect(x - 3.4, y + 2, 2.6, 2.6); c.fillRect(x + 1.2, y + 2.4, 1.6, 1.6);
  }

  /* ================= BROADSIDE (Angry Birds style) ================= */
  var PTOP = 215, PX0 = 282, PX1 = 472, PIV = { x: 82, y: 200 }, GRAV = 430;
  var LEVELS = [
    { balls: 5, b: [['w', 332, 34, 10, 34], ['w', 398, 34, 10, 34], ['w', 322, 44, 96, 10]], p: [[360, 62], [440, 18]] },
    { balls: 5, b: [['w', 308, 34, 10, 34], ['s', 372, 34, 12, 34], ['w', 436, 34, 10, 34], ['w', 298, 44, 156, 10], ['w', 332, 78, 10, 34], ['w', 404, 78, 10, 34], ['w', 324, 88, 100, 10]], p: [[345, 62], [410, 62], [372, 106], [450, 62]] },
    { balls: 6, b: [['s', 300, 40, 12, 40], ['s', 328, 40, 12, 40], ['w', 296, 50, 48, 10], ['w', 306, 84, 10, 34], ['w', 326, 84, 10, 34], ['w', 302, 94, 42, 10], ['w', 404, 34, 10, 34], ['w', 434, 34, 10, 34], ['s', 400, 44, 48, 10], ['w', 416, 70, 12, 26]], p: [[320, 112], [424, 62], [372, 18], [458, 18]] }
  ];
  function pirates(el) {
    var o = setupCanvas(el); if (!o) { return; }
    var cv = o.cv, c = o.c, ov = o.ov, S, lvl = 0, drag = null, total = 0;
    function build(n) {
      var L = LEVELS[n], bl = [], pi = [];
      L.b.forEach(function (b) { bl.push({ k: b[0], x: b[1], y: PTOP - b[2], w: b[3], h: b[4], hp: b[0] === 's' ? 5 : 2, vy: 0 }); });
      L.p.forEach(function (q) { pi.push({ x: q[0] - 7, y: PTOP - q[1], w: 14, h: 18, vy: 0, dead: false }); });
      return { phase: 'ready', n: n, balls: L.balls, left: L.balls, bl: bl, pi: pi, ball: null, bs: [], puffs: [], settle: 0, t: 0, score: total, fl: 0 };
    }
    function puff(x, y, n, big, wood) { for (var i = 0; i < n; i++) { var a = R(0, 6.28), v = R(20, big ? 120 : 70); S.puffs.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, r: R(2, big ? 8 : 5), life: R(.4, .9), t: 0, star: !wood && Math.random() < .4, wood: wood }); } }
    function overlay(title, text, btns) {
      ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><div class="row">' + btns + '</div>';
      var b = ov.querySelector('[data-go]'); if (b) { b.addEventListener('click', function (e) { e.stopPropagation(); go(b.dataset.go); }); }
    }
    function go(w) { if (w === 'next') { lvl++; } else if (w === 'again') { lvl = 0; total = 0; } S = build(lvl); S.phase = 'aim'; ov.hidden = true; }
    function ready() { lvl = 0; total = 0; S = build(0); overlay('BROADSIDE', M.pirates.ready, '<button class="btn" type="button" data-go="start">START</button><a class="btn alt" href="#games">All games</a>'); }
    function pull(pp) { var dx = PIV.x - pp.x, dy = PIV.y - pp.y, d = Math.hypot(dx, dy); if (d > 64) { dx *= 64 / d; dy *= 64 / d; d = 64; } return { dx: dx, dy: dy, d: d }; }
    function launch(pl) { S.ball = { x: PIV.x + pl.dx * -.0, y: PIV.y, vx: pl.dx * 8.4, vy: pl.dy * 8.4, r: 5, t: 0, still: 0, split: false }; S.bs = [S.ball]; S.left--; S.phase = 'fly'; S.settle = 0; puff(PIV.x + 14, PIV.y - 4, 8, false); }
    function hitBlock(b, bl) {
      /* circle vs rect: returns true if collided; mutates ball velocity */
      var cx = Math.max(bl.x, Math.min(b.x, bl.x + bl.w)), cy = Math.max(bl.y, Math.min(b.y, bl.y + bl.h)), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d >= b.r) { return false; }
      var nx, ny; if (d < .001) { nx = 0; ny = -1; } else { nx = dx / d; ny = dy / d; }
      var sp = Math.hypot(b.vx, b.vy);
      if (!bl.stat) {
        bl.hp -= sp / 150; puff(b.x, b.y, 3, false, true);
        if (bl.hp <= 0) { bl.dead = true; S.score += 50; puff(bl.x + bl.w / 2, bl.y + bl.h / 2, 10, true, true); b.vx *= .72; b.vy *= .72; return true; }
      }
      var dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.3 * dot * nx; b.vy -= 1.3 * dot * ny; b.vx *= .8; b.vy *= .8; }
      b.x = cx + nx * (b.r + .5); b.y = cy + ny * (b.r + .5); return true;
    }
    var GROUND = { stat: true, x: PX0, y: PTOP, w: PX1 - PX0, h: 80 };
    function physics(dt) {
      var items = S.bl.concat(S.pi.filter(function (p) { return !p.dead; })), fallers = 0;
      items.sort(function (a, b) { return (b.y + b.h) - (a.y + a.h); });
      items.forEach(function (b) {
        var isP = b.w === 14 && b.h === 18 && !b.k, rest = H + 200;
        if (b.x + b.w > PX0 + 2 && b.x < PX1 - 2) { rest = PTOP; }
        S.bl.forEach(function (c2) { if (c2 === b || c2.dead) { return; } if (c2.y >= b.y + b.h - 2 && b.x + b.w > c2.x + 2 && b.x < c2.x + c2.w - 2 && c2.y < rest) { rest = c2.y; } });
        if (b.y + b.h < rest - .6) {
          b.vy += 560 * dt; b.y += b.vy * dt; fallers++;
          if (!isP) { S.pi.forEach(function (p) { if (!p.dead && b.vy > 40 && b.x + b.w > p.x && b.x < p.x + p.w && b.y + b.h > p.y && b.y < p.y + p.h) { killP(p); } }); }
          if (b.y + b.h >= rest) { b.y = rest - b.h; if (isP) { if (b.vy > 210) { killP(b); } } else if (b.vy > 170) { b.hp -= b.vy / 220; if (b.hp <= 0) { b.dead = true; puff(b.x + b.w / 2, b.y, 8, true, true); } } b.vy = 0; }
          if (b.y > H + 20) { b.dead = true; if (isP) { killP(b); } }
        } else { b.vy = 0; }
      });
      S.bl = S.bl.filter(function (b) { return !b.dead; });
      return fallers;
    }
    function killP(p) { if (p.dead) { return; } p.dead = true; S.score += 500; puff(p.x + 7, p.y + 8, 14, true); }
    function update(dt) {
      S.t += dt; S.fl = Math.max(0, S.fl - dt);
      S.puffs.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .93; q.vy = q.vy * .93 + (q.wood ? 160 * dt : 0); }); S.puffs = S.puffs.filter(function (q) { return q.t < q.life; });
      var falling = (S.phase === 'ready' || S.phase === 'win' || S.phase === 'lose') ? 0 : physics(dt);
      if (S.phase === 'fly') {
        S.bs.forEach(function (b) {
          if (b.dead) { return; }
          b.t += dt; b.vy += GRAV * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          var sp = Math.hypot(b.vx, b.vy);
          S.bl.forEach(function (bl) { hitBlock(b, bl); }); hitBlock(b, GROUND);
          S.pi.forEach(function (p) { if (!p.dead && Math.abs(b.x - (p.x + 7)) < b.r + 7 && Math.abs(b.y - (p.y + 9)) < b.r + 9) { killP(p); b.vx *= .85; b.vy *= .85; } });
          if (b.y > 252) { b.dead = true; puff(b.x, 252, 6, false); }
          if (b.x > W + 30 || b.x < -30) { b.dead = true; }
          if (sp < 28) { b.still += dt; if (b.still > .5) { b.dead = true; } } else { b.still = 0; }
          if (b.t > 7) { b.dead = true; }
        });
        S.bs = S.bs.filter(function (b) { return !b.dead; });
        if (!S.bs.length) { S.phase = 'settle'; S.settle = 0; }
      } else if (S.phase === 'settle') {
        S.settle += falling ? 0 : dt;
        var alive = S.pi.filter(function (p) { return !p.dead; }).length;
        if (!alive) { total = S.score + S.left * 300; S.score = total; S.phase = 'win'; overlay(lvl >= LEVELS.length - 1 ? 'BATTLESHIP SUNK' : 'LEVEL CLEAR', (lvl >= LEVELS.length - 1 ? 'Every pirate is overboard and the fleet is yours.' : 'Every pirate is overboard.') + ' Cannonballs left: ' + S.left + '. Score: ' + total + '.', lvl >= LEVELS.length - 1 ? '<button class="btn" type="button" data-go="again">PLAY AGAIN</button><a class="btn alt" href="#games">All games</a>' : '<button class="btn" type="button" data-go="next">NEXT LEVEL</button>'); }
        else if (S.settle > 1.1) { if (S.left > 0) { S.phase = 'aim'; } else { S.phase = 'lose'; overlay('OUT OF CANNONBALLS', alive + ' pirate' + (alive === 1 ? '' : 's') + ' still afloat. Score: ' + S.score + '.', '<button class="btn" type="button" data-go="' + 'retry' + '">TRY AGAIN</button><a class="btn alt" href="#games">All games</a>'); } }
      }
    }
    function trajectory() {
      var pl = pull(drag), pts = [], x = PIV.x, y = PIV.y, vx = pl.dx * 8.4, vy = pl.dy * 8.4;
      for (var i = 0; i < 26; i++) { for (var j = 0; j < 3; j++) { vy += GRAV * .016; x += vx * .016; y += vy * .016; } pts.push([x, y]); }
      return pts;
    }
    function render() {
      var t = S.t, g;
      g = c.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, '#9ad6e6'); g.addColorStop(1, '#e9f6f0'); c.fillStyle = g; c.fillRect(0, 0, W, 200);
      ell(c, 400, 38, 17, 17, SUN, 0);
      c.fillStyle = 'rgba(255,255,255,.8)'; [[90, 40, 1], [230, 62, 1.3], [330, 28, .8]].forEach(function (q) { c.beginPath(); c.ellipse(q[0] + Math.sin(t * .3 + q[0]) * 6, q[1], 28 * q[2], 9 * q[2], 0, 0, 6.2832); c.ellipse(q[0] - 16 * q[2], q[1] + 3, 18 * q[2], 8 * q[2], 0, 0, 6.2832); c.fill(); });
      g = c.createLinearGradient(0, 196, 0, H); g.addColorStop(0, SEA); g.addColorStop(1, DEEP); c.fillStyle = g; c.fillRect(0, 196, W, H - 196);
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.4; for (var i = 0; i < 9; i++) { var wx = ((i * 61 + t * 14) % 520) - 20, wy = 204 + (i % 4) * 16; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 8, wy - 3, wx + 16, wy); c.stroke(); }
      /* enemy battleship hull */
      poly(c, [[PX0 - 14, PTOP + 2], [PX1 + 6, PTOP + 2], [PX1 - 8, PTOP + 40], [PX0 + 14, PTOP + 40]], '#7d8798');
      c.fillStyle = 'rgba(27,31,51,.25)'; c.fillRect(PX0 + 6, PTOP + 22, PX1 - PX0 - 8, 3);
      c.fillStyle = '#e8eaf0'; for (var h = 0; h < 7; h++) { ell(c, PX0 + 22 + h * 24, PTOP + 14, 3.2, 3.2, '#cfeee8', 1.2); }
      poly(c, [[PX0 - 14, PTOP + 2], [PX0 - 24, PTOP - 4], [PX0 - 6, PTOP + 2]], '#7d8798', 1.4);
      c.fillStyle = '#4a5160'; c.fillRect(PX0 - 4, PTOP - 4, PX1 - PX0 + 8, 6); c.lineWidth = 1.6; c.strokeStyle = INK; c.strokeRect(PX0 - 4, PTOP - 4, PX1 - PX0 + 8, 6);
      /* player ship */
      c.save(); c.translate(48, 218); c.scale(1.15, 1.15); drawShip(c, t, false, false, false); c.restore();
      /* blocks and pirates */
      S.bl.forEach(function (b) {
        var st = b.k === 's', fr = Math.max(0, b.hp) / (st ? 5 : 2);
        c.fillStyle = st ? (fr < .5 ? '#7e8798' : '#9aa3b2') : (fr < .5 ? '#b27a35' : '#c98a3c'); c.fillRect(b.x, b.y, b.w, b.h); c.lineWidth = 1.6; c.strokeStyle = INK; c.strokeRect(b.x, b.y, b.w, b.h);
        c.strokeStyle = 'rgba(27,31,51,.35)'; c.lineWidth = 1; c.beginPath();
        if (b.w >= b.h) { for (var gx = b.x + 12; gx < b.x + b.w - 4; gx += 12) { c.moveTo(gx, b.y); c.lineTo(gx, b.y + b.h); } } else { for (var gy = b.y + 12; gy < b.y + b.h - 4; gy += 12) { c.moveTo(b.x, gy); c.lineTo(b.x + b.w, gy); } }
        c.stroke();
        if (fr < .5) { c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(b.x + 2, b.y + 2); c.lineTo(b.x + b.w / 2, b.y + b.h / 2); c.lineTo(b.x + b.w - 2, b.y + b.h - 3); c.stroke(); }
      });
      S.pi.forEach(function (p) { if (!p.dead) { drawPirate(c, p.x + 7, p.y + 2, false); } });
      /* cannon */
      var pl = drag ? pull(drag) : { dx: 40, dy: -16, d: 0 }, ang = Math.atan2(pl.dy, pl.dx);
      c.save(); c.translate(PIV.x - 4, PIV.y + 4); c.rotate(ang); c.fillStyle = '#2a2e45'; c.fillRect(-4, -6, 30, 12); c.lineWidth = 1.8; c.strokeStyle = INK; c.strokeRect(-4, -6, 30, 12); c.fillRect(24, -8, 5, 16); c.restore();
      ell(c, PIV.x - 4, PIV.y + 6, 9, 9, '#5d3b1a'); ell(c, PIV.x - 4, PIV.y + 6, 3, 3, INK, 0);
      if (drag && S.phase === 'aim') { ell(c, PIV.x - pl.dx * .5, PIV.y - pl.dy * .5, 5, 5, '#2a2e45'); c.fillStyle = '#fff'; trajectory().forEach(function (q, i) { if (i % 2 === 0) { c.globalAlpha = 1 - i / 30; c.beginPath(); c.arc(q[0], q[1], 2, 0, 6.2832); c.fill(); } }); c.globalAlpha = 1; }
      else if (S.phase === 'aim') { ell(c, PIV.x + 12, PIV.y, 5, 5, '#2a2e45'); }
      S.bs.forEach(function (b) { ell(c, b.x, b.y, b.r, b.r, '#2a2e45'); ell(c, b.x - 1.5, b.y - 1.5, 1.6, 1.6, '#8a90b0', 0); });
      S.puffs.forEach(function (q) { var kk = q.t / q.life; c.globalAlpha = 1 - kk; if (q.wood) { c.fillStyle = '#c98a3c'; c.fillRect(q.x, q.y, q.r * .8, q.r * .8); } else if (q.star) { ell(c, q.x, q.y, q.r * .7, q.r * .7, SUN, 1); } else { ell(c, q.x, q.y, q.r * (1 + kk), q.r * (1 + kk), CREAM, 1); } c.globalAlpha = 1; });
      for (var k2 = 0; k2 < S.balls; k2++) { ell(c, 14 + k2 * 14, 14, 5, 5, k2 < S.left ? '#2a2e45' : 'rgba(255,255,255,.4)', 1.4); }
      hud(c, 'LEVEL ' + (S.n + 1) + '/' + LEVELS.length + '   PIRATES ' + S.pi.filter(function (p) { return !p.dead; }).length, W / 2, 16, 'center'); hud(c, 'SCORE ' + S.score, W - 8, 16, 'right');
      if (S.phase === 'aim' && !drag && S.t < 9999 && S.left === S.balls) { hud(c, 'PULL BACK TO AIM, LET GO TO FIRE', 110, 238, 'left', SUN); }
    }
    function onDown(e) {
      if (S.phase === 'fly') { var b = S.ball; if (b && !b.split && S.bs.length === 1 && !b.dead) { b.split = true; var sp = Math.hypot(b.vx, b.vy), a = Math.atan2(b.vy, b.vx); [-.28, .28].forEach(function (d) { S.bs.push({ x: b.x, y: b.y, vx: Math.cos(a + d) * sp, vy: Math.sin(a + d) * sp, r: 4.4, t: b.t, still: 0, split: true }); }); puff(b.x, b.y, 8, false); } return; }
      if (S.phase !== 'aim') { return; } var pp = pointer(cv, e); if (pp.x > 230) { return; } drag = pp;
    }
    function onMove(e) { if (drag) { drag = pointer(cv, e); } }
    function onUp() { if (!drag) { return; } var pl = pull(drag); drag = null; if (S.phase === 'aim' && pl.d > 10) { launch(pl); } }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    cleanup.push(function () { window.removeEventListener('pointerup', onUp); });
    ov.addEventListener('click', function (e) { var b = e.target.closest('[data-go="retry"]'); if (b) { S = build(lvl); S.phase = 'aim'; ov.hidden = true; } });
    ready();
    root.NavalStrike._d = { S: function () { return S; }, begin: function () { go('again'); }, drag: function (d) { drag = d; }, release: function () { onUp(); } };
    loop(cv, function (dt) { update(dt); render(); });
  }

  /* ================= PERISCOPE PATROL (first person) ================= */
  function sub(el) {
    var o = setupCanvas(el); if (!o) { return; }
    var cv = o.cv, c = o.c, ov = o.ov, S, keys = {}, aim = { x: W / 2, y: H / 2 };
    function fresh() { var bub = []; for (var i = 0; i < 30; i++) { bub.push({ x: R(0, W), y: R(0, H), r: R(.8, 2.4), v: R(10, 40) }); } return { phase: 'ready', t: 0, p: { hp: 5, inv: 0, cool: 0, pow: 0, fl: 0, hom: 0 }, en: [], cr: [], fx: [], hm: [], puffs: [], bub: bub, score: 0, nextEn: 1, nextCr: 10, boss: null, dying: 0, endT: 0, shake: 0, hit: 0 }; }
    function puff(x, y, n, big) { for (var i = 0; i < n; i++) { var a = R(0, 6.28), v = R(20, big ? 110 : 70); S.puffs.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(2.5, big ? 10 : 6), life: R(.4, .9), t: 0, star: Math.random() < .35 }); } }
    function overlay(title, text, btns) {
      ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><div class="row">' + btns + '</div>';
      var b = ov.querySelector('[data-go]'); if (b) { b.addEventListener('click', function (e) { e.stopPropagation(); begin(); }); }
    }
    function showReady() { S = fresh(); overlay('PERISCOPE PATROL', M.submarine.ready, '<button class="btn" type="button" data-go="start">START</button><a class="btn alt" href="#games">All games</a>'); }
    function begin() { S = fresh(); S.phase = 'play'; ov.hidden = true; }
    function endGame(win) { S.phase = win ? 'win' : 'lose'; overlay(win ? 'MISSION COMPLETE' : 'SUB DOWN', (win ? 'The leviathan sank and the deep is clear.' : 'The hull gave way. The crew floats up safely.') + ' Score: ' + S.score + '.', '<button class="btn" type="button" data-go="start">' + (win ? 'PLAY AGAIN' : 'TRY AGAIN') + '</button><a class="btn alt" href="#games">All games</a>'); }
    function proj(e) { var k = 1 - e.d; e.sc = .3 + 1.5 * Math.pow(k, 1.4); e.sx = W / 2 + e.wx * W * .5 * (.25 + .75 * k); e.sy = H / 2 + e.wy * H * .5 * (.25 + .75 * k); }
    function hurt(amount) {
      var p = S.p; if (p.inv > 0 || S.phase !== 'play') { return; }
      p.hp--; p.inv = 1; p.fl = .3; S.shake = .35; S.hit = .3;
      if (p.hp <= 0) { S.phase = 'down'; S.endT = 1.8; }
    }
    function spawn() {
      var r = Math.random(), e = { wx: R(-.8, .8), wy: R(-.55, .55), d: 1, ph: R(0, 6), fl: 0 };
      if (r < .4) { e.k = 'mine'; e.hp = 1; e.r = 13; e.v = .075; }
      else if (r < .72) { e.k = 'esub'; e.hp = 2; e.r = 30; e.v = .1; e.fire = R(1.5, 2.6); e.dir = e.wx > 0 ? -1 : 1; }
      else { e.k = 'shark'; e.hp = 3; e.r = 26; e.v = .13; e.dir = Math.random() < .5 ? -1 : 1; e.wx = -e.dir * R(.2, .7); }
      S.en.push(e);
    }
    function torp(from, wxoff) { S.en.push({ k: 'torp', hp: 1, r: 9, wx: from.wx + (wxoff || 0), wy: from.wy, d: Math.max(.2, from.d - .02), v: .3, ph: 0, fl: 0 }); }
    function kill(e) { e.dead = true; proj(e); puff(e.sx, e.sy, e.k === 'torp' ? 8 : 14, true); S.score += e.k === 'shark' ? 200 : e.k === 'torp' ? 30 : e.k === 'mine' ? 60 : 150; S.fx.push({ x: e.sx, y: e.sy, t: 0, ring: true }); }
    function damage(e, d) {
      e.hp -= d; e.fl = .1; proj(e); puff(e.sx, e.sy, 3, false);
      if (e.hp > 0) { return; }
      if (e.k === 'crate') { e.dead = true; if (e.ck === 'fix') { S.p.hp = Math.min(5, S.p.hp + 1); } else if (e.ck === 'hom') { S.p.hom += 3; sync(); } else { S.p.pow = 9; } S.score += 25; puff(e.sx, e.sy, 8, false); return; }
      if (e === S.boss) { if (!S.dying) { S.dying = 2.4; S.score += 2500; S.en.forEach(function (x) { if (x.k === 'torp') { x.dead = true; } }); } return; }
      kill(e);
    }
    var hbtn = el.querySelector('[data-hm]'), hn = el.querySelector('[data-hn]');
    function sync() { if (hn) { hn.textContent = S.p.hom; } if (hbtn) { hbtn.disabled = S.phase !== 'play' || S.p.hom < 1; } }
    function homing() {
      var p = S.p; if (S.phase !== 'play' || p.hom < 1) { return; }
      var tg = null; S.en.forEach(function (e) { if (!e.dead && e.k !== 'crate' && (!tg || e.d < tg.d)) { tg = e; } }); if (!tg) { return; }
      p.hom--; S.hm.push({ x: W / 2, y: H + 8, vx: 0, vy: -150, tg: tg, t: 0 }); sync();
    }
    function fire() {
      var p = S.p; if (S.phase !== 'play' || p.cool > 0) { return; } p.cool = .3;
      S.fx.push({ x0: W / 2, y0: H + 10, x: aim.x, y: aim.y, t: 0 });
      var rad = p.pow > 0 ? 44 : 0, hits = [];
      S.en.forEach(function (e) { if (e.dead) { return; } proj(e); var dx = aim.x - e.sx, dy = aim.y - e.sy, rr = e.r * e.sc + rad; if (dx * dx + dy * dy < rr * rr * (e === S.boss ? .55 : 1)) { hits.push(e); } });
      if (!hits.length) { puff(aim.x, aim.y, 3, false); return; }
      hits.sort(function (a, b) { return a.d - b.d; });
      if (rad) { hits.forEach(function (e) { damage(e, 1); }); } else { damage(hits[0], 1); }
    }
    function update(dt) {
      S.t += dt; var p = S.p; p.inv = Math.max(0, p.inv - dt); p.fl = Math.max(0, p.fl - dt); p.cool -= dt; p.pow = Math.max(0, p.pow - dt); S.shake = Math.max(0, S.shake - dt); S.hit = Math.max(0, S.hit - dt);
      S.puffs.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt - 12 * dt; q.vx *= .93; q.vy *= .93; }); S.puffs = S.puffs.filter(function (q) { return q.t < q.life; });
      S.fx.forEach(function (f) { f.t += dt; }); S.fx = S.fx.filter(function (f) { return f.t < .3; });
      S.bub.forEach(function (b) { b.y -= b.v * dt; if (b.y < -5) { b.y = H + 5; b.x = R(0, W); } });
      if (S.phase === 'down') { S.endT -= dt; if (S.endT <= 0) { endGame(false); } return; }
      if (S.phase !== 'play') { return; }
      var dx = 0, dy = 0; if (keys.ArrowLeft || keys.a) { dx -= 1; } if (keys.ArrowRight || keys.d) { dx += 1; } if (keys.ArrowUp || keys.w) { dy -= 1; } if (keys.ArrowDown || keys.s) { dy += 1; }
      aim.x = clamp(aim.x + dx * 230 * dt, 8, W - 8); aim.y = clamp(aim.y + dy * 230 * dt, 8, H - 8);
      if (!S.boss && S.t < 38) { S.nextEn -= dt; if (S.nextEn <= 0) { spawn(); S.nextEn = Math.max(.9, 2.2 - S.t * .03) * R(.8, 1.2); } }
      S.nextCr -= dt; if (S.nextCr <= 0 && !S.dying && !S.boss) { S.en.push({ k: 'crate', ck: ['fix', 'pow', 'hom'][Math.floor(Math.random() * 3)], hp: 1, r: 14, wx: R(-.7, .7), wy: R(-.5, .5), d: 1, v: .06, ph: 0, fl: 0 }); S.nextCr = R(11, 16); }
      S.hm.forEach(function (m) {
        m.t += dt; var tg = m.tg; if (!tg || tg.dead) { tg = null; S.en.forEach(function (e) { if (!e.dead && e.k !== 'crate' && (!tg || e.d < tg.d)) { tg = e; } }); m.tg = tg; }
        if (!tg) { m.dead = true; return; } proj(tg);
        var ang = Math.atan2(tg.sy - m.y, tg.sx - m.x), cur = Math.atan2(m.vy, m.vx), da = Math.atan2(Math.sin(ang - cur), Math.cos(ang - cur)), sp = Math.min(380, 150 + m.t * 520);
        cur += clamp(da, -7 * dt, 7 * dt); m.vx = Math.cos(cur) * sp; m.vy = Math.sin(cur) * sp; m.x += m.vx * dt; m.y += m.vy * dt; m.ang = cur;
        S.puffs.push({ x: m.x, y: m.y, vx: R(-8, 8), vy: R(-8, 8), r: R(2, 4), life: .35, t: 0, star: false });
        if (Math.hypot(tg.sx - m.x, tg.sy - m.y) < 12 + tg.r * tg.sc * .5 || m.t > 4) { m.dead = true; puff(m.x, m.y, 12, true); S.fx.push({ x: m.x, y: m.y, t: 0, ring: true }); if (m.t <= 4) { damage(tg, 5); } }
      }); S.hm = S.hm.filter(function (m) { return !m.dead; });
      if (!S.boss && S.t >= 40 && !S.en.length) { S.boss = { k: 'boss', hp: 45, max: 45, r: 62, wx: 0, wy: -.1, d: .5, ph: 0, fire: 2, fl: 0 }; S.en.push(S.boss); }
      S.en.forEach(function (e) {
        e.ph += dt; e.fl = Math.max(0, e.fl - dt);
        if (e === S.boss) {
          if (S.dying) { S.dying -= dt; e.wy += .12 * dt; proj(e); if (Math.random() < dt * 14) { puff(e.sx + R(-50, 50), e.sy + R(-30, 30), 5, true); } if (S.dying <= 0) { e.dead = true; endGame(true); } return; }
          e.wx = Math.sin(e.ph * .6) * .55; e.wy = -.1 + Math.sin(e.ph * .9) * .25; e.fire -= dt;
          if (e.fire <= 0) { var n = e.hp < e.max * .5 ? 3 : 1; for (var i = 0; i < n; i++) { torp(e, (i - (n - 1) / 2) * .3); } e.fire = e.hp < e.max * .5 ? 1.8 : 2.4; } return;
        }
        e.d -= e.v * dt;
        if (e.k === 'mine') { e.wy += Math.sin(e.ph * 1.5) * .06 * dt; }
        if (e.k === 'shark') { e.wx += e.dir * .12 * dt; e.wy += Math.sin(e.ph * 3) * .15 * dt; if (Math.abs(e.wx) > 1) { e.dir *= -1; } }
        if (e.k === 'esub') { if (e.d < .55) { e.d = .55; e.fire -= dt; if (e.fire <= 0) { torp(e); e.fire = R(2.2, 3.2); } e.wx += e.dir * .08 * dt; if (Math.abs(e.wx) > .9) { e.dir *= -1; } } }
        if (e.k === 'crate') { e.wy += Math.sin(e.ph * 2) * .05 * dt; }
        if (e.d <= .12) { e.dead = true; proj(e); if (e.k === 'crate') { return; } puff(e.sx, e.sy, 14, true); hurt(); }
      });
      S.en = S.en.filter(function (e) { return !e.dead; });
    }
    function drawEnemy(e) {
      proj(e); var s = e.sc, fl = e.fl > 0;
      c.save(); c.translate(e.sx, e.sy); c.scale(s, s);
      if (e.k === 'mine') { drawMine(c, S.t); }
      else if (e.k === 'esub') { c.scale(e.dir > 0 ? -1 : 1, 1); drawSub(c, S.t, fl, true, false); }
      else if (e.k === 'shark') { c.scale(e.dir > 0 ? -1 : 1, 1); drawShark(c, S.t, fl); }
      else if (e.k === 'boss') { c.scale(2, 2); drawSub(c, S.t, fl, true, true); }
      else if (e.k === 'crate') { drawCrate(c, e.ck, e.ph); }
      else if (e.k === 'torp') { poly(c, [[-9, -3], [5, -3], [11, 0], [5, 3], [-9, 3]], '#e5322d', 1.4); ell(c, -9, 0, 2.2, 2.2, SUN, 0); }
      c.restore();
      if (e.k !== 'crate' && e.k !== 'torp') { var m2 = Math.round(e.d * 100) + 'm'; c.font = '700 8px IBM Plex Mono, monospace'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = INK; c.strokeText(m2, e.sx, e.sy + e.r * s * .7 + 10); c.fillStyle = e.d < .35 ? '#ff6b4a' : e.d < .6 ? SUN : '#9dfcc0'; c.fillText(m2, e.sx, e.sy + e.r * s * .7 + 10); }
    }
    function render() {
      var t = S.t, g, sx = S.shake ? R(-4, 4) * S.shake * 3 : 0, sy = S.shake ? R(-3, 3) * S.shake * 3 : 0;
      c.save(); c.translate(sx, sy);
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4f9fd8'); g.addColorStop(.6, '#1d4a82'); g.addColorStop(1, '#0c2547'); c.fillStyle = g; c.fillRect(-8, -8, W + 16, H + 16);
      for (var i = 0; i < 5; i++) { var rx = 40 + i * 100 + Math.sin(t * .3 + i) * 20; poly(c, [[rx, 0], [rx + 36, 0], [rx + 90, H], [rx + 20, H]], 'rgba(255,255,255,.05)', .01); }
      c.fillStyle = 'rgba(255,255,255,.3)'; S.bub.forEach(function (b) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.2832); c.fill(); });
      c.fillStyle = 'rgba(10,30,60,.55)'; c.beginPath(); c.moveTo(0, H - 30); for (var x = 0; x <= W; x += 40) { c.lineTo(x, H - 30 - 12 * Math.abs(Math.sin(x * .05))); } c.lineTo(W, H); c.lineTo(0, H); c.fill();
      S.en.slice().sort(function (a, b) { return b.d - a.d; }).forEach(drawEnemy);
      S.fx.forEach(function (f) { if (f.ring) { c.globalAlpha = 1 - f.t / .3; c.beginPath(); c.arc(f.x, f.y, 6 + f.t * 120, 0, 6.2832); c.lineWidth = 3; c.strokeStyle = SUN; c.stroke(); c.globalAlpha = 1; } else { var k = Math.min(1, f.t / .14); var px = f.x0 + (f.x - f.x0) * k, py = f.y0 + (f.y - f.y0) * k; c.save(); c.translate(px, py); c.rotate(Math.atan2(f.y - f.y0, f.x - f.x0)); poly(c, [[-9, -2.6], [4, -2.6], [9, 0], [4, 2.6], [-9, 2.6]], CREAM, 1.2); poly(c, [[-9, -2.6], [-13, -5], [-6, -2.6]], CORAL, 1); c.restore(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(f.x0, f.y0); c.lineTo(px, py); c.stroke(); } });
      S.hm.forEach(function (m) { c.save(); c.translate(m.x, m.y); c.rotate(m.ang != null ? m.ang : -1.5708); c.scale(1.5, 1.5); var fl = 3 + Math.random() * 3; poly(c, [[-10, 0], [-10 - fl - 3, -2.2], [-10 - fl - 7, 0], [-10 - fl - 3, 2.2]], SUN, 1); poly(c, [[-8, -3], [-13, -7], [-5, -3]], '#3fd98a', 1.1); poly(c, [[-8, 3], [-13, 7], [-5, 3]], '#3fd98a', 1.1); c.beginPath(); c.moveTo(-10, -3); c.lineTo(4, -3); c.quadraticCurveTo(11, 0, 4, 3); c.lineTo(-10, 3); c.closePath(); c.fillStyle = CREAM; c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); poly(c, [[4, -3], [10, 0], [4, 3]], '#e5322d', 1.1); c.restore(); });
      S.puffs.forEach(function (q) { var kk = q.t / q.life; c.globalAlpha = 1 - kk; if (q.star) { ell(c, q.x, q.y, q.r * .7, q.r * .7, SUN, 1); } else { ell(c, q.x, q.y, q.r * (1 + kk), q.r * (1 + kk), CREAM, 1); } c.globalAlpha = 1; });
      c.restore();
      /* periscope view: dark corners, steel ring, torpedo tube */
      c.fillStyle = 'rgba(4,12,24,.94)'; c.beginPath(); c.rect(0, 0, W, H); c.arc(W / 2, H / 2, 196, 0, 6.2832, true); c.fill('evenodd');
      c.beginPath(); c.arc(W / 2, H / 2, 196, 0, 6.2832); c.lineWidth = 7; c.strokeStyle = '#6d7587'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
      c.save(); c.translate(W / 2, H + 6); c.rotate(Math.atan2(aim.y - H - 6, aim.x - W / 2) + 1.5708); c.fillStyle = '#4a5160'; c.fillRect(-9, -52, 18, 56); c.lineWidth = 2; c.strokeStyle = INK; c.strokeRect(-9, -52, 18, 56); c.fillStyle = '#2a2e45'; c.fillRect(-6, -52, 12, 6); c.restore();
      /* crosshair */
      var near = S.en.some(function (e) { if (e.dead) { return false; } proj(e); var dx = aim.x - e.sx, dy = aim.y - e.sy, rr = e.r * e.sc; return dx * dx + dy * dy < rr * rr; });
      c.strokeStyle = near ? '#ff6b4a' : '#ffd34a'; c.lineWidth = 2; c.beginPath(); c.arc(aim.x, aim.y, 11, 0, 6.2832); c.moveTo(aim.x - 18, aim.y); c.lineTo(aim.x - 5, aim.y); c.moveTo(aim.x + 5, aim.y); c.lineTo(aim.x + 18, aim.y); c.moveTo(aim.x, aim.y - 18); c.lineTo(aim.x, aim.y - 5); c.moveTo(aim.x, aim.y + 5); c.lineTo(aim.x, aim.y + 18); c.stroke();
      if (S.p.pow > 0) { c.beginPath(); c.arc(aim.x, aim.y, 44, 0, 6.2832); c.setLineDash([4, 5]); c.lineWidth = 1.4; c.stroke(); c.setLineDash([]); }
      if (S.hit > 0) { c.fillStyle = 'rgba(229,50,45,' + S.hit * 1.2 + ')'; c.fillRect(0, 0, W, H); }
      for (var h = 0; h < 5; h++) { heart(c, 14 + h * 16, 14, 1, h < S.p.hp ? '#e5322d' : 'rgba(255,255,255,.55)'); }
      /* proximity gauge: how close the nearest enemy is */
      var near2 = 1, cnt = 0; S.en.forEach(function (e) { if (!e.dead && e.k !== 'crate') { cnt++; if (e.d < near2) { near2 = e.d; } } });
      var danger = cnt ? clamp((1 - near2) / .88, 0, 1) : 0, gx = W - 22, gy = 40, gh = 150, col = danger > .7 ? '#e5322d' : danger > .4 ? SUN : '#3fd98a';
      c.fillStyle = 'rgba(4,12,24,.75)'; c.fillRect(gx - 7, gy - 6, 20, gh + 12); c.lineWidth = 1.5; c.strokeStyle = '#6d7587'; c.strokeRect(gx - 7, gy - 6, 20, gh + 12);
      for (var gi = 0; gi < 10; gi++) { var on = cnt && gi / 10 < danger + .05; c.fillStyle = on ? (gi > 6 ? '#e5322d' : gi > 3 ? SUN : '#3fd98a') : 'rgba(255,255,255,.12)'; if (on && danger > .7 && Math.floor(S.t * 6) % 2 && gi > 6) { c.fillStyle = '#ffb3ad'; } c.fillRect(gx - 4, gy + gh - (gi + 1) * (gh / 10) + 2, 14, gh / 10 - 3); }
      hud(c, 'SONAR', gx + 3, gy - 12, 'center', '#9dfcc0'); hud(c, cnt ? Math.round(near2 * 100) + 'm' : '--', gx + 3, gy + gh + 20, 'center', col);
      if (danger > .75 && S.phase === 'play') { hud(c, 'CONTACT CLOSE', W / 2, H - 26, 'center', '#ff6b4a'); }
      hud(c, 'SCORE ' + S.score, W - 8, 15, 'right'); if (S.p.hom > 0) { hud(c, 'HOMING x' + S.p.hom + '  (M / RIGHT-CLICK)', 10, 50, 'left', '#9be3a8'); } if (S.p.pow > 0) { hud(c, 'BLAST SHOT ' + Math.ceil(S.p.pow), 10, 36, 'left', SUN); }
      if (S.boss && !S.dying) { var bw = 150, bx = (W - bw) / 2; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(bx, 24, bw, 8); c.fillStyle = '#e5322d'; c.fillRect(bx, 24, bw * Math.max(0, S.boss.hp) / S.boss.max, 8); c.lineWidth = 1.5; c.strokeStyle = INK; c.strokeRect(bx, 24, bw, 8); hud(c, 'THE LEVIATHAN', W / 2, 20, 'center'); }
    }
    function onMove(e) { if (S.phase === 'play') { var p = pointer(cv, e); aim.x = clamp(p.x, 8, W - 8); aim.y = clamp(p.y, 8, H - 8); } }
    function onDown(e) { if (S.phase !== 'play') { return; } onMove(e); fire(); S.hold = true; }
    function onUp() { if (S) { S.hold = false; } }
    function onKey(e) {
      if (!document.body.contains(cv)) { return; }
      var kk = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'a', 'd', 'w', 's'].indexOf(kk) > -1 && S.phase === 'play') { e.preventDefault(); }
      keys[kk] = e.type === 'keydown'; if (kk === ' ' && e.type === 'keydown') { fire(); } if (kk === 'm' && e.type === 'keydown') { homing(); }
    }
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', function (e) { if (e.button === 2) { e.preventDefault(); onMove(e); homing(); return; } onDown(e); }); cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    if (hbtn) { hbtn.addEventListener('click', homing); }
    cleanup.push(function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('pointerup', onUp); });
    showReady();
    root.NavalStrike._d = { S: function () { return S; }, begin: begin, aim: function () { return aim; }, fire: fire, homing: homing };
    loop(cv, function (dt) { update(dt); if (S.hold) { fire(); } render(); if (hbtn) { sync(); } });
  }

  function mount(k, el) { stop(); if (k === 'pirates') { pirates(el); } else if (k === 'submarine') { sub(el); } }
  root.NavalStrike = { html: html, mount: mount, routes: ['pirates', 'submarine'] };
})(typeof window !== 'undefined' ? window : globalThis);
