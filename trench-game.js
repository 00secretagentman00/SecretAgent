/* Trench Toys: vertical-scrolling toy soldier shooter for one or two players.
   Launched from the Flight Info desk (drop the toy soldier in the jet) and listed on the Games page.
   Player 1: mouse (move + click) or A/D + W. Player 2: arrow keys (left/right, up to fire). On phones: one slider per player.
   Shoot the distance signs 3 times to call a helicopter that drops another agent. Hit the missile sign to arm missiles. Beat the tank to win. */
(function (root) {
  'use strict';
  var W = 320, H = 480, TL = 56, TR = 264, INK = '#1b1f33', SC = 34, PY = H - 52;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Trench Toys', route: 'trench', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 14a8 8 0 0 1 16 0z"/><path d="M2 14h20v3H2z"/><path d="M12 6v-2"/></svg>', blurb: 'One or two toy soldier agents hold a trench against waves of enemies, call in helicopter reinforcements, and take down the tank.' });

  var CSS = '.tr-wrap{max-width:560px;margin:0 auto}.tr-stage{position:relative;line-height:0;border:3px solid ' + INK + ';background:#5d7f3d;max-width:420px;margin:0 auto}.tr-cv{width:100%;height:auto;aspect-ratio:2/3;display:block;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}' +
    '.tr-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.78);color:#fff;padding:14px;line-height:1.35}.tr-ov[hidden]{display:none}.tr-ov h2{margin:0;font-size:clamp(20px,6vw,30px);letter-spacing:.04em}.tr-ov p{margin:0;font-size:clamp(12px,3.4vw,15px);max-width:30em}.tr-ov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.tr-ov .btn{padding:8px 14px;font-size:15px;min-height:0}' +
    '.tr-side{display:none;align-items:center;gap:10px;margin:10px auto 0;max-width:420px;line-height:1.2}.tr-wrap.touch .tr-side{display:flex}.tr-wrap.one .tr-side.p2{display:none}.tr-side b{flex:none;min-width:34px;font-family:IBM Plex Mono,monospace}.tr-side input{flex:1;min-width:0;height:44px;accent-color:#1b1f33}' +
    '.tr-rot{display:none;margin:8px 0;padding:8px 12px;border:2px dashed ' + INK + ';background:#fff;font-size:14px}.tr-help{max-width:560px;font-size:14px;margin:10px auto 0}.tr-exit{display:none}' +
    '@media (orientation:portrait) and (max-width:700px){.tr-wrap.touch .tr-rot{display:block}}' +
    '@media (orientation:landscape) and (max-height:540px){.tr-wrap.touch{position:fixed;inset:0;z-index:9999;max-width:none;margin:0;background:#26331b;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:0 10px;padding:6px max(10px,env(safe-area-inset-left)) 6px max(10px,env(safe-area-inset-right))}' +
    '.tr-wrap.touch .tr-stage{grid-column:2;grid-row:1;max-width:none;height:calc(100vh - 12px);margin:0}.tr-wrap.touch .tr-cv{height:100%;width:auto;aspect-ratio:2/3}.tr-wrap.touch .tr-side{margin:0;flex-direction:column;align-items:stretch;color:#fff;max-width:none}.tr-wrap.touch .tr-side.p1{grid-column:1;grid-row:1}.tr-wrap.touch .tr-side.p2{grid-column:3;grid-row:1}.tr-wrap.touch.one .tr-side.p2{display:none}' +
    '.tr-wrap.touch .tr-help,.tr-wrap.touch .tr-rot,.tr-wrap.touch .tr-bar{display:none}.tr-wrap.touch .tr-exit{display:block;position:absolute;left:10px;top:8px;z-index:5;color:#fff;font-weight:700;text-decoration:underline;font-size:14px}}' +
    'main[data-view="trench"] h1::after{content:"Toy Front"}';

  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Trench Toys</h1><p class="sub">Hold the trench. One or two agents, waves of toy soldiers, and a tank at the end.</p>' +
      '<div class="tr-wrap one"><a class="tr-exit" href="#games">&larr; Games</a><p class="tr-rot">Turn your phone sideways (landscape) for the best view. Each player gets a slider.</p>' +
      '<div class="tr-side p1"><b>P1</b><input type="range" min="0" max="100" value="50" aria-label="Player 1 left and right" data-sl="0"></div>' +
      '<div class="tr-stage"><canvas class="tr-cv" aria-label="Trench Toys game. Player 1 uses the mouse, player 2 uses the arrow keys. On a phone use the sliders."></canvas><div class="tr-ov" data-ov></div></div>' +
      '<div class="tr-side p2"><b>P2</b><input type="range" min="0" max="100" value="50" aria-label="Player 2 left and right" data-sl="1"></div>' +
      '<p class="tr-help"><b>Controls:</b> Player 1: move the mouse and click (hold to keep firing), or A / D and W. Player 2: left and right arrow keys, up arrow to fire. On a phone each player has a slider; tap the field to fire (two players on one phone fire automatically). You start with three agents each: a hit takes out one agent, and the game is over when every agent is hit. Shoot the distance signs three times to call a helicopter with another agent. Hit the missile launcher sign to arm missiles.</p>' +
      '<div class="tr-bar" style="margin:10px auto;max-width:560px"><a class="btn alt" href="#flights">Back to the desk</a></div></div>';
  }

  var raf = 0, cleanup = [];
  function stop() { cancelAnimationFrame(raf); cleanup.forEach(function (f) { f(); }); cleanup = []; }
  function R(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- drawing ---------- */
  function ell(c, x, y, rx, ry, f, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fillStyle = f; c.fill(); if (lw !== 0) { c.lineWidth = lw || 1.4; c.strokeStyle = INK; c.stroke(); } }
  function box(c, x, y, w, h, f, r) { c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r || 2); } else { c.rect(x, y, w, h); } c.fillStyle = f; c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); }
  function heart(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -1, -5, -8, 0, -3); c.bezierCurveTo(5, -8, 9, -1, 0, 5); c.fillStyle = f; c.fill(); c.lineWidth = 1.4 / s; c.strokeStyle = INK; c.stroke(); c.restore(); }
  /* a toy figure on a little base. o.front: faces the viewer (enemy); otherwise seen from behind (agent) */
  function fig(c, x, y, o) {
    var s = o.s || 1, bob = o.walk ? Math.sin(o.t * 9) * 1.2 : 0; c.save(); c.translate(x, y); c.scale(s, s);
    box(c, -11, -3, 22, 5, o.base || '#4b6b2a', 2);
    box(c, -6, -15 + bob, 5, 12, o.legs, 2); box(c, 1, -15 - bob, 5, 12, o.legs, 2);
    box(c, -8, -31, 16, 18, o.flash ? '#fff' : o.body, 3);
    if (o.tie && !o.front) { c.fillStyle = o.tie; c.fillRect(-1.5, -30, 3, 6); }
    box(c, -11, -29, 4, 11, o.flash ? '#fff' : o.body, 2); box(c, 7, -29, 4, 11, o.flash ? '#fff' : o.body, 2);
    if (o.front) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(6, -22); c.lineTo(6, -2 + (o.heavy ? -4 : 0)); c.stroke(); c.lineWidth = 1; c.strokeStyle = '#8a8f9a'; c.beginPath(); c.moveTo(6, -22); c.lineTo(6, -2); c.stroke(); }
    else { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(7, -24); c.lineTo(7, -44); c.stroke(); c.strokeStyle = '#8a8f9a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(7, -24); c.lineTo(7, -44); c.stroke(); ell(c, 7, -45, 1.8, 1.8, '#d9a066', 1); }
    ell(c, 0, -37, 6, 6, o.front ? '#e0b48a' : o.skin || '#e0b48a');
    if (o.front) { c.fillStyle = INK; c.fillRect(-3, -38, 1.8, 1.8); c.fillRect(1.4, -38, 1.8, 1.8); }
    if (o.hat === 'fedora') { ell(c, 0, -41, 10, 2.8, INK, 0); box(c, -5.5, -49, 11, 9, INK, 2); c.fillStyle = o.band || '#ff6b4a'; c.fillRect(-5.5, -43.5, 11, 2.2); }
    else { c.beginPath(); c.moveTo(-7, -38); c.quadraticCurveTo(0, -50, 7, -38); c.closePath(); c.fillStyle = o.helm; c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); c.fillStyle = o.helm; c.fillRect(-8, -39, 16, 2.4); c.strokeRect(-8, -39, 16, 2.4); }
    c.restore();
  }
  function drawTank(c, T, t) {
    c.save(); c.translate(T.x, T.y);
    box(c, -44, -26, 14, 52, '#2f3a26', 4); box(c, 30, -26, 14, 52, '#2f3a26', 4);
    c.strokeStyle = '#6b7a52'; c.lineWidth = 1.6; for (var i = -22; i <= 22; i += 8) { var yy = ((i + T.tread) % 48); c.beginPath(); c.moveTo(-44, yy - 24); c.lineTo(-30, yy - 24); c.moveTo(30, yy - 24); c.lineTo(44, yy - 24); c.stroke(); }
    box(c, -32, -24, 64, 48, T.fl ? '#fff' : '#6d7f3f', 6);
    box(c, -24, -16, 48, 32, T.fl ? '#fff' : '#5b6c33', 5);
    c.save(); c.rotate(T.ang); box(c, -3.5, 0, 7, 40, '#3c4a24', 2); ell(c, 0, 40, 5, 3.5, '#222a16', 1.2); c.restore();
    ell(c, 0, 0, 14, 14, T.fl ? '#fff' : '#7d9148'); c.fillStyle = '#ffd34a'; c.font = '700 14px sans-serif'; c.textAlign = 'center'; c.fillText('★', 0, 5);
    c.restore();
  }
  function drawHeli(c, h, t) {
    c.save(); c.translate(h.x, h.y);
    c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, h.rope); c.stroke();
    ell(c, 0, 0, 20, 11, '#ff6b4a'); ell(c, -7, -2, 7, 5, '#cfeee8', 1.2); box(c, 14, -3, 26, 5, '#ff6b4a', 2); box(c, 36, -13, 4, 14, '#ff6b4a', 1);
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-36 * Math.cos(t * 30), -14); c.lineTo(36 * Math.cos(t * 30), -14); c.stroke(); c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -9); c.stroke();
    c.restore();
  }
  function drawSign(c, g, t) {
    c.save(); c.translate(g.x, g.y); if (g.fall > 0) { c.rotate(g.fall * 1.5); c.globalAlpha = 1 - g.fall * .9; }
    c.fillStyle = '#6b4a2a'; c.fillRect(-2.5, -8, 5, 18); c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(-2.5, -8, 5, 18);
    var col = g.kind === 'missile' ? '#2f6fb0' : g.kind === 'tank' ? '#ffd34a' : '#f3ebd3';
    box(c, -27, -40, 54, 32, g.fl > 0 ? '#fff' : col, 3);
    c.textAlign = 'center'; c.fillStyle = g.kind === 'missile' ? '#fff' : INK; c.font = '700 9px IBM Plex Mono, monospace'; c.fillText(g.l1, 0, -29); c.font = '700 12px IBM Plex Mono, monospace'; c.fillText(g.l2, 0, -16);
    if (g.kind === 'tank') { c.fillStyle = INK; for (var i = -24; i < 24; i += 12) { c.beginPath(); c.moveTo(i, -8); c.lineTo(i + 6, -8); c.lineTo(i + 12, -13); c.lineTo(i + 6, -13); c.closePath(); c.fill(); } }
    if (g.need > 0) { for (var k = 0; k < g.need; k++) { ell(c, (k - 1) * 9, -4.5, 2.6, 2.6, k < g.hits ? '#e5322d' : 'rgba(27,31,51,.25)', .9); } }
    c.restore();
  }

  function mount(k, el) {
    stop();
    if (k !== 'trench') { return; }
    if (!document.getElementById('tr-css')) { var st = document.createElement('style'); st.id = 'tr-css'; st.textContent = CSS; document.head.appendChild(st); }
    var wrap = el.querySelector('.tr-wrap'), cv = el.querySelector('.tr-cv'), ov = el.querySelector('[data-ov]'), sl = el.querySelectorAll('[data-sl]');
    if (!cv) { return; }
    var touch = false; try { touch = matchMedia('(pointer:coarse)').matches || innerWidth < 700; } catch (x) { }
    if (touch) { wrap.classList.add('touch'); }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S, keys = {}, last = 0;
    var AG = [{ body: '#1b1f33', legs: '#1b1f33', hat: 'fedora', band: '#ff6b4a', tie: '#ff6b4a', skin: '#2a2e45' }, { body: '#25347a', legs: '#25347a', hat: 'fedora', band: '#ffd34a', tie: '#ffd34a', skin: '#2a2e45' }];

    function dxsFor(np, id) { return np === 2 ? (id ? [34, 68, 102, 136] : [-34, -68, -102, -136]) : [-34, 34, -68, 68]; }
    function fresh(np) {
      var p = []; for (var i = 0; i < np; i++) { p.push({ id: i, x: np === 2 ? (i ? 190 : 130) : 160, tx: np === 2 ? (i ? 190 : 130) : 160, y: PY, cool: 0, mcool: .6, hold: false, tap: false, dead: false, ally: [] }); }
      p.forEach(function (q) { var ds = dxsFor(np, q.id); q.ally = [{ dx: ds[0], x: q.x + ds[0], y: PY, ready: true, drop: 0 }, { dx: ds[1], x: q.x + ds[1], y: PY, ready: true, drop: 0 }]; });
      return { phase: 'ready', np: np, t: 0, off: 0, p: p, cork: [], mis: [], pel: [], en: [], q: [], signs: [], helis: [], puffs: [], inv: 0, score: 0, armed: false, tank: null, dying: 0, toast: '', toastT: 0,
        ev: [
          { t: 1.5, s: ['ENEMY', '10 FT', 'dist', 98] }, { t: 5.5, w: ['rifle', 'rifle', 'rifle'] },
          { t: 11, s: ['ENEMY', '8 FT', 'dist', 214] }, { t: 15, w: ['rifle', 'rifle', 'rifle', 'rifle'] },
          { t: 21, s: ['ENEMY', '5 FT', 'dist', 140] }, { t: 25, w: ['rifle', 'runner', 'rifle', 'runner', 'rifle', 'runner'] },
          { t: 32, s: ['ENEMY', '3 FT', 'dist', 190] }, { t: 36, w: ['heavy', 'rifle', 'runner', 'rifle', 'runner', 'rifle'] },
          { t: 46, s: ['MISSILE', 'LAUNCHER', 'missile', 88] }, { t: 47.5, s: ['MAIN ENEMY', 'TANK', 'tank', 226] },
          { t: 58, tank: true }
        ] };
    }
    function say(m) { S.toast = m; S.toastT = 2.6; }
    function puff(x, y, n, big) { for (var i = 0; i < n; i++) { var a = R(0, 6.28), v = R(18, big ? 90 : 55); S.puffs.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(2.5, big ? 9 : 6), life: R(.35, .8), t: 0, star: Math.random() < .3 }); } }
    function overlay(title, text, btns) {
      ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><div class="row">' + btns + '</div>';
      ov.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { begin(+b.dataset.go); }); });
    }
    function showReady() {
      S = fresh(1); wrap.classList.add('one'); ov.hidden = false;
      overlay('TRENCH TOYS', 'Toy soldiers are coming down the trench. Shoot the distance signs to call in more agents. Choose how many players.', '<button class="btn" type="button" data-go="1">1 PLAYER</button><button class="btn" type="button" data-go="2">2 PLAYERS</button>');
    }
    function begin(np) {
      S = fresh(np); S.phase = 'play'; ov.hidden = true; wrap.classList.toggle('one', np === 1);
      sl.forEach(function (s) { s.value = 50; });
    }
    function endGame(win, why) {
      S.phase = win ? 'win' : 'lose';
      overlay(win ? 'TRENCH CLEARED' : 'OVERRUN', win ? 'The tank is down and the trench is yours. Score: ' + S.score + '.' : (why || 'The enemy broke through.') + ' Score: ' + S.score + '.',
        '<button class="btn" type="button" data-go="1">1 PLAYER</button><button class="btn" type="button" data-go="2">2 PLAYERS</button><a class="btn alt" href="#games">All games</a>');
    }
    function alive() { var n = 0; S.p.forEach(function (p) { n += figs(p).length; }); return n; }
    function lose1(why, f) {
      if (S.phase !== 'play' || !f) { return; }
      var p = f.p; S.inv = .5; puff(f.x, f.y - 20, 10, true);
      if (f.al) { p.ally.splice(p.ally.indexOf(f.al), 1); say('An agent is down'); }
      else { var nx = null; for (var i = 0; i < p.ally.length; i++) { if (p.ally[i].ready) { nx = p.ally[i]; break; } }
        if (nx) { p.ally.splice(p.ally.indexOf(nx), 1); p.x = nx.x; p.tx = nx.x; say('An agent is down'); } else { p.dead = true; p.ally = []; say('P' + (p.id + 1) + ' is out'); } }
      if (S.p.every(function (q) { return q.dead; })) { endGame(false, why || 'All agents were hit.'); }
    }
    /* firing */
    function shootFrom(x, y, p) {
      S.cork.push({ x: x - 7 + 7, y: y - 46, vy: -300, dmg: 1, own: p.id });
    }
    function launch(x, y, p) { S.mis.push({ x: x + 7, y: y - 46, vy: -60, own: p.id, t: 0 }); }
    function figs(p) { if (p.dead) { return []; } var a = [{ x: p.x, y: p.y, p: p, al: null }]; p.ally.forEach(function (al) { if (al.ready) { a.push({ x: al.x, y: al.y, p: p, al: al }); } }); return a; }
    function addAlly(p) {
      if (p.dead) { p = S.p.filter(function (q) { return !q.dead; })[0]; if (!p) { return; } }
      if (p.ally.length >= 3) { say('Squad full'); return; }
      var dxs = dxsFor(S.np, p.id), dx = dxs.filter(function (d) { return !p.ally.some(function (a) { return a.dx === d; }); })[0], al = { dx: dx, x: -30, y: PY, ready: false, drop: 0 };
      p.ally.push(al);
      S.helis.push({ x: -40, y: PY - 120, rope: 24, al: al, p: p, st: 0, t: 0 });
      say('Helicopter inbound: new agent for P' + (p.id + 1));
    }
    function spawn(kind) {
      var x = R(TL + 16, TR - 16), e = { k: kind, x: x, y: -22, ph: R(0, 6), t: 0, fire: R(1.5, 3.5), hp: 1, v: 20, hw: 8, hh: 15, fl: 0 };
      if (kind === 'runner') { e.v = 62; e.hw = 7; e.hh = 12; }
      if (kind === 'heavy') { e.hp = 5; e.v = 12; e.hw = 11; e.hh = 18; }
      S.en.push(e);
    }
    function runEv(ev) {
      if (ev.s) { S.signs.push({ x: ev.s[3], y: -20, l1: ev.s[0], l2: ev.s[1], kind: ev.s[2], hits: 0, need: ev.s[2] === 'tank' ? 0 : 3, fall: 0, fl: 0, last: 0, dead: false }); }
      else if (ev.w) { ev.w.forEach(function (kd, i) { S.q.push({ t: S.t + i * .75, k: kd }); }); }
      else if (ev.tank) { S.tank = { x: (TL + TR) / 2, y: -50, hp: 70, max: 70, fire: 3, ang: 0, tread: 0, fl: 0, ph: 0 }; say('MAIN ENEMY: TANK'); }
    }
    function pellet(x, y, tx, ty, sp, big) { var a = Math.atan2(ty - y, tx - x); S.pel.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, big: big }); }
    function nearestFig(x, y) { var best = null, bd = 1e9; S.p.forEach(function (p) { figs(p).forEach(function (f) { var d = Math.hypot(f.x - x, f.y - 20 - y); if (d < bd) { bd = d; best = f; } }); }); return best; }
    function splash(x, y, r, d, except) { S.en.forEach(function (e) { if (e !== except && Math.hypot(e.x - x, e.y - 12 - y) < r) { hurtEn(e, d); } }); puff(x, y, 12, true); }
    function hurtEn(e, d) { e.hp -= d; e.fl = .08; if (e.hp <= 0 && !e.dead) { e.dead = true; puff(e.x, e.y - 12, 8, true); S.score += e.k === 'heavy' ? 300 : e.k === 'runner' ? 120 : 100; } }
    function hurtTank(d, x, y) { var T = S.tank; if (!T || S.dying) { return; } T.hp -= d; T.fl = .08; puff(x, y, 3, false); if (T.hp <= 0) { S.dying = 2.4; S.pel = []; S.score += 3000; } }

    function update(dt) {
      S.t += dt; S.off += SC * dt;
      S.puffs.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .93; q.vy *= .93; }); S.puffs = S.puffs.filter(function (q) { return q.t < q.life; });
      S.toastT = Math.max(0, S.toastT - dt);
      if (S.phase !== 'play') { return; }
      S.inv = Math.max(0, S.inv - dt);
      while (S.ev.length && S.ev[0].t <= S.t) { runEv(S.ev.shift()); }
      S.q = S.q.filter(function (q) { if (q.t <= S.t) { spawn(q.k); return false; } return true; });
      /* players */
      S.p.forEach(function (p) {
        var dir = 0;
        if (p.id === 0) { if (keys.a) { dir -= 1; } if (keys.d) { dir += 1; } if (S.np === 1) { if (keys.ArrowLeft) { dir -= 1; } if (keys.ArrowRight) { dir += 1; } } }
        else { if (keys.ArrowLeft) { dir -= 1; } if (keys.ArrowRight) { dir += 1; } }
        if (dir) { p.tx = clamp(p.tx + dir * 230 * dt, TL + 12, TR - 12); }
        p.x += clamp(p.tx - p.x, -260 * dt, 260 * dt);
        var up = p.id === 0 ? (keys.w || (S.np === 1 && keys.ArrowUp)) : keys.ArrowUp, active = !p.dead && (S.auto || p.hold || p.tap || up); p.tap = false;
        p.cool -= dt; p.mcool -= dt;
        if (active && p.cool <= 0) { figs(p).forEach(function (f) { shootFrom(f.x, f.y, p); }); p.cool = .27; }
        if (active && S.armed && p.mcool <= 0) { figs(p).forEach(function (f) { launch(f.x, f.y, p); }); p.mcool = 1.4; }
        p.ally.forEach(function (al) { if (al.ready) { al.x += (clamp(p.x + al.dx, TL + 12, TR - 12) - al.x) * Math.min(1, dt * 12); } });
      });
      /* helis */
      S.helis.forEach(function (h) {
        h.t += dt; var al = h.al, tx = clamp(h.p.x + al.dx, TL + 12, TR - 12);
        if (h.st === 0) { var k = Math.min(1, h.t / 1.3); h.x = -40 + (tx + 40) * (1 - Math.pow(1 - k, 2)); if (k >= 1) { h.st = 1; h.t = 0; } al.x = h.x; al.y = h.y + 30; }
        else if (h.st === 1) { var k2 = Math.min(1, h.t / .9); h.x += (tx - h.x) * Math.min(1, dt * 10); h.rope = 24 + (PY - h.y - 24) * k2 - 6; al.x = h.x; al.y = h.y + 30 + (PY - h.y - 30) * k2; if (k2 >= 1) { al.ready = true; al.y = PY; h.st = 2; h.t = 0; } }
        else { h.y -= 90 * dt; h.x += 60 * dt; h.rope = Math.max(0, h.rope - 60 * dt); h.dead = h.y < -30; }
      }); S.helis = S.helis.filter(function (h) { return !h.dead; });
      /* signs */
      S.signs.forEach(function (g) { g.y += SC * dt; g.fl = Math.max(0, g.fl - dt); if (g.dead) { g.fall = Math.min(1, g.fall + dt * 1.8); } }); S.signs = S.signs.filter(function (g) { return g.y < H + 40 && g.fall < 1; });
      /* enemies */
      S.en.forEach(function (e) {
        e.t += dt; e.fl = Math.max(0, e.fl - dt); e.y += (SC + e.v) * dt; e.x = clamp(e.x + Math.sin(e.t * 2 + e.ph) * 12 * dt, TL + 12, TR - 12);
        if (e.k !== 'runner') { e.fire -= dt; if (e.fire <= 0 && e.y > 10 && e.y < PY - 150) { var f = nearestFig(e.x, e.y); if (f) { pellet(e.x, e.y - 14, f.x, f.y - 20, 105, false); if (e.k === 'heavy') { pellet(e.x - 6, e.y - 14, f.x + 14, f.y - 20, 105, false); } } e.fire = R(2.6, 4.2); } }
        if (e.y > PY - 12 && !e.dead) { e.dead = true; puff(e.x, e.y - 10, 6, false); lose1('An enemy soldier reached the agents.', nearestFig(e.x, PY)); }
      }); S.en = S.en.filter(function (e) { return !e.dead; });
      /* tank */
      var T = S.tank;
      if (T) {
        T.fl = Math.max(0, T.fl - dt); T.tread += (SC + 14) * dt * .6; T.ph += dt;
        if (!S.dying) {
          T.y += 12 * dt; T.x = (TL + TR) / 2 + Math.sin(T.ph * .5) * 40;
          var f2 = nearestFig(T.x, T.y); if (f2) { var want = Math.atan2(f2.x - T.x, f2.y - 20 - T.y); T.ang += clamp(-want - T.ang, -1.6 * dt, 1.6 * dt) * 1; }
          T.fire -= dt; if (T.fire <= 0 && T.y > 20) { var f3 = nearestFig(T.x, T.y); if (f3) { pellet(T.x, T.y + 30, f3.x, f3.y - 20, 110, true); } T.fire = T.hp < T.max * .5 ? 1.7 : 2.6; }
          if (T.y > PY - 40) { endGame(false, 'The tank broke through the trench.'); }
        } else { S.dying -= dt; if (Math.random() < dt * 20) { puff(T.x + R(-30, 30), T.y + R(-20, 20), 5, true); } T.y += 4 * dt; if (S.dying <= 0) { S.tank = null; endGame(true); } }
      }
      /* corks vs targets */
      S.cork.forEach(function (b) { b.y += b.vy * dt; });
      S.cork = S.cork.filter(function (b) {
        if (b.y < -10) { return false; }
        for (var i = 0; i < S.signs.length; i++) { var g = S.signs[i]; if (!g.dead && g.need > 0 && Math.abs(b.x - g.x) < 28 && b.y > g.y - 40 && b.y < g.y - 4) { g.hits++; g.fl = .1; g.last = b.own; puff(b.x, b.y, 3, false); if (g.hits >= g.need) { g.dead = true; S.score += 150; signDone(g); } return false; } }
        for (var j = 0; j < S.en.length; j++) { var e = S.en[j]; if (!e.dead && Math.abs(b.x - e.x) < e.hw + 3 && b.y > e.y - e.hh * 2 - 4 && b.y < e.y) { hurtEn(e, b.dmg); return false; } }
        if (S.tank && !S.dying && Math.abs(b.x - S.tank.x) < 40 && Math.abs(b.y - S.tank.y) < 30) { hurtTank(b.dmg, b.x, b.y); return false; }
        return true;
      });
      /* missiles */
      S.mis.forEach(function (m) {
        m.t += dt; m.vy = Math.max(-260, m.vy - 300 * dt); var tg = null, bd = 1e9; S.en.forEach(function (e) { if (!e.dead && e.y < m.y) { var d = Math.abs(e.x - m.x) + (m.y - e.y) * .3; if (d < bd) { bd = d; tg = e; } } });
        if (S.tank && !S.dying && S.tank.y < m.y) { var dd = Math.abs(S.tank.x - m.x) * .5; if (dd < bd) { bd = dd; tg = S.tank; } }
        if (tg) { m.x += clamp(tg.x - m.x, -140 * dt, 140 * dt); } m.y += m.vy * dt;
      });
      S.mis = S.mis.filter(function (m) {
        if (m.y < -10) { return false; }
        if (S.tank && !S.dying && Math.abs(m.x - S.tank.x) < 40 && Math.abs(m.y - S.tank.y) < 32) { hurtTank(10, m.x, m.y); puff(m.x, m.y, 12, true); return false; }
        for (var j = 0; j < S.en.length; j++) { var e = S.en[j]; if (!e.dead && Math.abs(m.x - e.x) < e.hw + 5 && m.y > e.y - e.hh * 2 - 6 && m.y < e.y + 2) { hurtEn(e, 8); splash(m.x, m.y, 30, 4, e); return false; } }
        return true;
      });
      /* enemy fire vs agents */
      S.pel.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; });
      S.pel = S.pel.filter(function (b) {
        if (b.y > H + 10 || b.x < 0 || b.x > W || b.y < -30) { return false; }
        if (S.inv <= 0) { for (var i = 0; i < S.p.length; i++) { var fs = figs(S.p[i]); for (var j = 0; j < fs.length; j++) { if (Math.abs(b.x - fs[j].x) < 10 && b.y > fs[j].y - 40 && b.y < fs[j].y) { puff(b.x, b.y, 5, false); lose1('Every agent was hit.', fs[j]); return false; } } } }
        return true;
      });
    }
    function signDone(g) {
      if (g.kind === 'missile') { S.armed = true; say('MISSILES ARMED'); puff(g.x, g.y - 20, 14, true); }
      else if (g.kind === 'dist') { var p = S.p[g.last] || S.p[0]; addAlly(p); }
    }

    /* ---------- render ---------- */
    function render() {
      var off = S.off, t = S.t;
      c.fillStyle = '#6c9448'; c.fillRect(0, 0, W, H);
      for (var gy = -40; gy < H + 40; gy += 40) { var yy = gy + (off % 40); c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(0, yy, TL - 12, 20); c.fillRect(TR + 12, yy, W - TR - 12, 20); }
      /* wire + stakes on the grass */
      c.strokeStyle = '#4a3a22'; c.lineWidth = 2.4; for (var sy = -30; sy < H + 30; sy += 60) { var s2 = sy + (off % 60); [14, W - 14].forEach(function (sx) { c.beginPath(); c.moveTo(sx, s2); c.lineTo(sx, s2 - 14); c.stroke(); }); }
      c.strokeStyle = '#888'; c.lineWidth = 1; [14, W - 14].forEach(function (sx) { c.beginPath(); for (var wy = -30; wy < H + 30; wy += 6) { var w2 = wy + (off % 60) - 4; c.lineTo(sx + (((wy / 6) | 0) % 2 ? 4 : -4), w2); } c.stroke(); });
      /* trench */
      c.fillStyle = '#5a3f26'; c.fillRect(TL - 14, 0, TR - TL + 28, H); c.fillStyle = '#9a7448'; c.fillRect(TL, 0, TR - TL, H);
      c.fillStyle = '#82603a'; for (var py = -20; py < H + 20; py += 22) { c.fillRect(TL, py + (off % 22), TR - TL, 10); }
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (var px = TL + 40; px < TR; px += 42) { c.beginPath(); c.moveTo(px, 0); c.lineTo(px, H); c.stroke(); }
      for (var by = -20; by < H + 20; by += 14) { var b2 = by + (off % 14); box(c, TL - 14, b2, 14, 11, '#cdb57f', 4); box(c, TR, b2, 14, 11, '#cdb57f', 4); }
      /* signs */
      S.signs.forEach(function (g) { drawSign(c, g, t); });
      /* enemies, tank */
      S.en.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (e) {
        var o = { t: e.t, front: true, walk: true, flash: e.fl > 0, s: e.k === 'heavy' ? 1.25 : e.k === 'runner' ? .85 : 1, body: e.k === 'heavy' ? '#8b97a3' : '#c9a96a', legs: e.k === 'heavy' ? '#5f6b78' : '#a8894d', helm: e.k === 'heavy' ? '#5f6b78' : '#8a6a3a', base: '#6e5a34', heavy: e.k === 'heavy' };
        fig(c, e.x, e.y, o);
      });
      if (S.tank) { drawTank(c, S.tank, t); }
      /* player figures */
      S.p.forEach(function (p) {
        if (p.dead) { return; } var A = AG[p.id]; p.ally.forEach(function (al) { if (al.ready) { fig(c, al.x, al.y, { t: t, s: .92, body: A.body, legs: A.legs, hat: 'fedora', band: A.band, tie: A.tie, skin: A.skin }); } });
        fig(c, p.x, p.y, { t: t, body: A.body, legs: A.legs, hat: 'fedora', band: A.band, tie: A.tie, skin: A.skin });
        c.font = '700 9px IBM Plex Mono, monospace'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.strokeText('P' + (p.id + 1), p.x, p.y + 12); c.fillText('P' + (p.id + 1), p.x, p.y + 12);
      });
      S.helis.forEach(function (h) { var al = h.al; if (!al.ready) { var A = AG[h.p.id]; fig(c, al.x, al.y, { t: t, s: .92, body: A.body, legs: A.legs, hat: 'fedora', band: A.band, tie: A.tie, skin: A.skin }); } drawHeli(c, h, t); });
      /* shots */
      S.cork.forEach(function (b) { ell(c, b.x, b.y, 2.8, 3.4, '#d9a066', 1.1); });
      S.mis.forEach(function (m) { c.save(); c.translate(m.x, m.y); box(c, -2.6, -9, 5.2, 14, '#f3ebd3', 2); c.beginPath(); c.moveTo(-2.6, -9); c.lineTo(0, -14); c.lineTo(2.6, -9); c.closePath(); c.fillStyle = '#e5322d'; c.fill(); c.stroke(); c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(-2, 5); c.lineTo(0, 10 + Math.random() * 5); c.lineTo(2, 5); c.fill(); c.restore(); });
      S.pel.forEach(function (b) { ell(c, b.x, b.y, b.big ? 4.5 : 3, b.big ? 4.5 : 3, '#e5322d', 1); });
      S.puffs.forEach(function (q) { var k = q.t / q.life; c.globalAlpha = 1 - k; if (q.star) { ell(c, q.x, q.y, q.r * .7, q.r * .7, '#ffd34a', 1); } else { ell(c, q.x, q.y, q.r * (1 + k), q.r * (1 + k), '#f3ebd3', 1.2); } c.globalAlpha = 1; });
      /* hud */
      var na = alive(); for (var i = 0; i < Math.min(8, na); i++) { var hx = 12 + i * 16; ell(c, hx, 11, 4, 4, '#f0c9a0', 1); c.fillStyle = '#1b1f33'; c.fillRect(hx - 6, 8, 12, 2); c.fillRect(hx - 4, 4, 8, 4); c.fillRect(hx - 4, 16, 8, 7); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(hx - 4, 16, 8, 7); }
      c.font = '700 11px IBM Plex Mono, monospace'; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.textAlign = 'right'; c.strokeText('SCORE ' + S.score, W - 8, 16); c.fillText('SCORE ' + S.score, W - 8, 16);
      if (S.armed) { c.textAlign = 'left'; c.strokeText('MISSILES ARMED', 8, 34); c.fillStyle = '#ffd34a'; c.fillText('MISSILES ARMED', 8, 34); }
      if (S.tank && !S.dying) { var bw = 150, bx = (W - bw) / 2; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(bx, 24, bw, 8); c.fillStyle = '#e5322d'; c.fillRect(bx, 24, bw * Math.max(0, S.tank.hp) / S.tank.max, 8); c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(bx, 24, bw, 8); }
      if (S.toastT > 0) { c.globalAlpha = Math.min(1, S.toastT); c.textAlign = 'center'; c.font = '700 13px IBM Plex Mono, monospace'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(S.toast, W / 2, H / 2 - 40); c.fillStyle = '#ffd34a'; c.fillText(S.toast, W / 2, H / 2 - 40); c.globalAlpha = 1; }
    }
    function frame(ts) {
      if (!document.body.contains(cv)) { stop(); return; }
      var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!document.hidden) { update(dt); } render(); raf = requestAnimationFrame(frame);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function onMove(e) { if (S.phase !== 'play' || (e.pointerType && e.pointerType !== 'mouse')) { return; } S.p[0].tx = clamp(pos(e).x, TL + 12, TR - 12); }
    function onDown(e) { if (S.phase !== 'play') { return; } var m = !e.pointerType || e.pointerType === 'mouse'; if (m) { S.p[0].tx = clamp(pos(e).x, TL + 12, TR - 12); } S.p[0].hold = true; S.p[0].tap = true; }
    function onUp() { if (S) { S.p.forEach(function (p) { p.hold = false; }); } }
    function onKey(e) {
      if (!document.body.contains(cv)) { return; }
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, game = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w'].indexOf(k) > -1;
      if (game && S.phase === 'play') { e.preventDefault(); }
      keys[k] = e.type === 'keydown';
    }
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerdown', onDown); window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    sl.forEach(function (s) { s.addEventListener('input', function () { if (!S || S.phase !== 'play') { return; } var p = S.p[+s.dataset.sl]; if (p) { p.tx = TL + 12 + (s.value / 100) * (TR - TL - 24); } }); });
    cleanup.push(function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('pointerup', onUp); });
    showReady(); S.auto = false;
    var origBegin = begin; begin = function (np) { origBegin(np); S.auto = touch && np === 2; };
    root.TrenchGame._d = { S: function () { return S; }, begin: begin, skip: function (t) { S.t = t; while (S.ev.length && S.ev[0].t <= S.t) { runEv(S.ev.shift()); } } };
    raf = requestAnimationFrame(frame);
  }
  root.TrenchGame = { html: html, mount: mount };
})(window);
