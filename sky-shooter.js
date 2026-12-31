/* Sky Strike: side-scrolling shooter. The agent's jet auto-fires lasers; supply boxes drift down from clouds
   with parachutes (missiles or repairs). Beat the blimp to win. Launched by dropping the agent in the jet
   on the Flight Info desk (#skystrike), and listed on the Games page via EXTRA_GAMES. */
(function (root) {
  'use strict';
  var W = 480, H = 270, INK = '#1b1f33', CREAM = '#f3ebd3', CORAL = '#ff6b4a', SUN = '#ffd34a', TEAL = '#2aa7a0', SEA = '#2f6fb0', DEEP = '#1d4a82', PLUM = '#5a3a6e', GREEN = '#3f9a58';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Sky Strike', route: 'skystrike', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 2l2 7 8 4v2l-8-1.5-.5 5.5 2.5 2v1L12 21l-4 1v-1l2.5-2-.5-5.5L2 15v-2l8-4z"/></svg>', blurb: 'Fly the agent’s jet past prop planes and jets, grab missile crates that parachute out of the clouds, and bring down the airship.' });

  var CSS = '.ss-stage{position:relative;max-width:720px;border:3px solid ' + INK + ';background:#9ad6e6;line-height:0}.ss-cv{width:100%;height:auto;aspect-ratio:16/9;display:block;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}' +
    '.ss-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.72);color:#fff;padding:12px;line-height:1.35}.ss-ov[hidden]{display:none}.ss-ov h2{margin:0;font-size:clamp(18px,5vw,30px);letter-spacing:.04em}.ss-ov p{margin:0;max-width:34em;font-size:clamp(11px,3vw,15px)}.ss-ov .btn{padding:7px 12px;font-size:14px;min-height:0}.ss-ov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.ss-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;max-width:720px;margin:12px 0 6px}.ss-mis{font-variant-numeric:tabular-nums}.ss-mis[disabled]{opacity:.45;cursor:not-allowed}.ss-help{max-width:720px;font-size:14px;margin:6px 0 0}' +
    'main[data-view="skystrike"] h1::after{content:"Air Combat"}';

  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Sky Strike</h1><p class="sub">The agent is in the cockpit. Clear the sky and bring down the airship.</p>' +
      '<section class="ss"><div class="ss-stage"><canvas class="ss-cv" aria-label="Sky Strike game. Move the jet with your finger, mouse or arrow keys. Click or tap to fire a laser, double-click for a missile."></canvas><div class="ss-ov" data-ov></div></div>' +
      '<div class="ss-bar"><button class="btn ss-mis" type="button" data-mis disabled>FIRE MISSILE &nbsp;<b data-mn>0</b></button><a class="btn alt" href="#flights">Back to the desk</a></div>' +
      '<p class="ss-help"><b>Controls:</b> drag on the screen (or use the arrow keys / WASD) to fly. Click or tap once to fire a laser. Double-click or double-tap, press M, or use the missile button to fire a missile. Space also fires a laser. Catch parachute crates for missiles and repairs.</p></section>';
  }

  var raf = 0, cleanup = [];
  function stop() { cancelAnimationFrame(raf); cleanup.forEach(function (f) { f(); }); cleanup = []; }
  function R(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- drawing ---------- */
  function poly(c, pts, fill, lw) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) { c.lineTo(pts[i][0], pts[i][1]); } c.closePath(); c.fillStyle = fill; c.fill(); c.lineWidth = lw || 1.8; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); }
  function ell(c, x, y, rx, ry, fill, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fillStyle = fill; c.fill(); if (lw !== 0) { c.lineWidth = lw || 1.8; c.strokeStyle = INK; c.stroke(); } }
  function heart(c, x, y, s, f) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-9, -1, -5, -8, 0, -3); c.bezierCurveTo(5, -8, 9, -1, 0, 5); c.fillStyle = f; c.fill(); c.lineWidth = 1.4 / s; c.strokeStyle = INK; c.stroke(); c.restore(); }

  function drawJet(c, t, flash) {
    var f = 3 + Math.sin(t * 40) * 2;
    poly(c, [[-26, 0], [-26 - f * 2, -3], [-26 - f * 3.2, 0], [-26 - f * 2, 3]], SUN, 1.2);
    poly(c, [[-24, -2], [-31, -15], [-18, -15], [-8, -2]], CORAL);
    c.beginPath(); c.moveTo(-26, -4); c.lineTo(8, -7); c.quadraticCurveTo(30, -4, 32, 1); c.quadraticCurveTo(30, 5, 8, 7); c.lineTo(-26, 4); c.closePath(); c.fillStyle = flash ? '#fff' : CREAM; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    c.fillStyle = SEA; c.fillRect(-20, -0.5, 30, 2);
    poly(c, [[-6, 3], [-20, 14], [-7, 14], [13, 4]], CORAL);
    ell(c, 6, -6, 9, 5.5, '#cfeee8'); ell(c, 5, -7, 3.2, 3.2, INK, 0); ell(c, 5, -8.6, 6, 1.4, INK, 0); ell(c, 5, -10.2, 3, 1.6, INK, 0);
    c.fillStyle = CORAL; c.fillRect(8, -5, 3, 1.6);
  }
  function drawProp(c, t, flash) {
    ell(c, -2, 0, 16, 6.5, flash ? '#fff' : SUN);
    poly(c, [[-14, -2], [-22, -12], [-13, -12], [-6, -2]], CORAL);
    poly(c, [[-14, 1], [-24, 2], [-14, 5]], CORAL, 1.4);
    c.fillStyle = INK; c.fillRect(-4, -9, 16, 2.5); c.fillRect(-1, -9, 2, 4); c.fillRect(8, -9, 2, 4);
    poly(c, [[-4, 3], [-8, 11], [4, 11], [8, 3]], flash ? '#fff' : '#e8c88a', 1.5);
    ell(c, 2, -3, 5, 3.4, '#cfeee8', 1.4);
    c.fillStyle = INK; c.fillRect(14, -1.6, 4, 3.2);
    var a = Math.sin(t * 60) * 7; ell(c, 17, 0, 1.6, 6 + Math.abs(a) * .3, 'rgba(27,31,51,.45)', 0);
  }
  function drawEJet(c, t, flash) {
    c.beginPath(); c.moveTo(-22, -3); c.lineTo(6, -6); c.quadraticCurveTo(26, -3, 28, 0); c.quadraticCurveTo(26, 3, 6, 6); c.lineTo(-22, 3); c.closePath(); c.fillStyle = flash ? '#fff' : PLUM; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    poly(c, [[-18, -3], [-26, -14], [-14, -14], [-6, -3]], TEAL);
    poly(c, [[-2, 3], [-16, 13], [-4, 13], [12, 4]], TEAL);
    poly(c, [[-2, -3], [-16, -13], [-4, -13], [12, -4]], TEAL, 1.4);
    ell(c, 10, -1.5, 6, 3, '#ffd34a', 1.4);
    c.fillStyle = CORAL; c.fillRect(-22, -1, 8, 2);
  }
  function drawBlimp(c, t, flash, hpFrac) {
    c.save();
    poly(c, [[52, -6], [86, -26], [80, -2]], CORAL); poly(c, [[52, 6], [86, 26], [80, 2]], CORAL); poly(c, [[50, -2], [88, -2], [88, 2], [50, 2]], PLUM, 1.4);
    c.beginPath(); c.ellipse(0, 0, 74, 30, 0, 0, 6.2832); c.fillStyle = flash ? '#fff' : CREAM; c.fill(); c.save(); c.clip();
    c.fillStyle = PLUM; for (var i = -3; i <= 3; i++) { c.fillRect(i * 22 - 5, -32, 9, 64); } c.fillStyle = 'rgba(27,31,51,.12)'; c.fillRect(-80, 8, 160, 30); c.restore();
    c.beginPath(); c.ellipse(0, 0, 74, 30, 0, 0, 6.2832); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    poly(c, [[-18, 29], [-22, 40], [26, 40], [22, 29]], DEEP);
    c.fillStyle = SUN; c.fillRect(-12, 32, 7, 5); c.fillRect(-2, 32, 7, 5); c.fillRect(8, 32, 7, 5);
    c.fillStyle = INK; c.fillRect(-66, 18, 14, 6); c.fillRect(-72, 19, 8, 4);
    ell(c, -50, -6, 6, 4.5, '#fff', 1.4); ell(c, -50, -6, 2, 2, INK, 0); poly(c, [[-58, -14], [-44, -9]], 'rgba(0,0,0,0)', 2.4);
    ell(c, 90, 0, 3, 10 + Math.sin(t * 50) * 3, 'rgba(27,31,51,.4)', 0);
    c.restore();
  }
  function drawMissile(c, t, enemy) {
    poly(c, [[-9, -3.5], [-14, -7], [-6, -3]], enemy ? CORAL : SEA, 1.2); poly(c, [[-9, 3.5], [-14, 7], [-6, 3]], enemy ? CORAL : SEA, 1.2);
    c.beginPath(); c.moveTo(-10, -3); c.lineTo(5, -3); c.quadraticCurveTo(11, 0, 5, 3); c.lineTo(-10, 3); c.closePath(); c.fillStyle = enemy ? '#e5322d' : CREAM; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    var f = 3 + Math.random() * 3; poly(c, [[-10, 0], [-10 - f - 4, -2], [-10 - f - 8, 0], [-10 - f - 4, 2]], SUN, 1);
  }
  function drawBox(c, b) {
    var sw = Math.sin(b.ph) * .12; c.save(); c.translate(b.x, b.y); c.rotate(sw);
    c.beginPath(); c.moveTo(-17, -22); c.quadraticCurveTo(0, -42, 17, -22); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
    c.fillStyle = CORAL; c.beginPath(); c.moveTo(-5, -22); c.quadraticCurveTo(-4, -36, 0, -37); c.quadraticCurveTo(4, -36, 5, -22); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-17, -22); c.lineTo(-7, 0); c.moveTo(17, -22); c.lineTo(7, 0); c.moveTo(0, -22); c.lineTo(0, 0); c.lineWidth = 1; c.stroke();
    c.fillStyle = b.k === 'mis' ? SEA : GREEN; c.fillRect(-9, 0, 18, 14); c.lineWidth = 1.8; c.strokeRect(-9, 0, 18, 14);
    if (b.k === 'mis') { c.save(); c.translate(0, 7); c.scale(.75, .75); drawMissile(c, 0, false); c.restore(); } else { heart(c, 0, 6.5, .8, '#fff'); }
    c.restore();
  }
  function drawChute(c, q) {
    c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(q.ph) * .14);
    c.beginPath(); c.moveTo(-15, -20); c.quadraticCurveTo(0, -40, 15, -20); c.closePath(); c.fillStyle = q.agent ? '#fff' : q.col; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    c.fillStyle = q.agent ? q.col : '#fff'; c.beginPath(); c.moveTo(-5, -20); c.quadraticCurveTo(-4, -34, 0, -35); c.quadraticCurveTo(4, -34, 5, -20); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-15, -20); c.lineTo(-2, -4); c.moveTo(15, -20); c.lineTo(2, -4); c.moveTo(0, -20); c.lineTo(0, -4); c.lineWidth = .9; c.stroke();
    c.fillStyle = q.suit; c.fillRect(-3, -4, 6, 8); c.lineWidth = 1.2; c.strokeRect(-3, -4, 6, 8);
    c.fillRect(-4.5, 0, 2, 5); c.fillRect(2.5, 0, 2, 5);
    ell(c, 0, -7, 3.2, 3.2, q.agent ? '#f0c9a0' : q.helm, 1.2);
    if (q.agent) { ell(c, 0, -9, 6, 1.4, INK, 0); c.fillStyle = INK; c.fillRect(-3, -13, 6, 4); }
    else {
      c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -9.2); c.lineTo(-.4, -7.6); c.moveTo(3, -9.2); c.lineTo(.4, -7.6); c.stroke();
      var sh = Math.sin(q.ph * 9) * .9; c.save(); c.translate(sh, 0); c.textAlign = 'center'; c.font = '700 17px IBM Plex Mono, monospace'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#fff'; c.strokeText('!', 0, -10.5); c.lineWidth = 1; c.strokeStyle = INK; c.fillStyle = '#e5322d'; c.fillText('!', 0, -10.5); c.restore();
    }
    c.restore();
  }
  function cloud(c, x, y, s, a) { c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.ellipse(x, y, 30 * s, 11 * s, 0, 0, 6.2832); c.ellipse(x - 20 * s, y + 3 * s, 20 * s, 9 * s, 0, 0, 6.2832); c.ellipse(x + 22 * s, y + 3 * s, 20 * s, 9 * s, 0, 0, 6.2832); c.ellipse(x - 4 * s, y - 8 * s, 18 * s, 11 * s, 0, 0, 6.2832); c.fill(); }

  function mount(k, el) {
    stop();
    if (k !== 'skystrike') { return; }
    if (!document.getElementById('ss-css')) { var st = document.createElement('style'); st.id = 'ss-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.ss-cv'), ov = el.querySelector('[data-ov]'), mbtn = el.querySelector('[data-mis]'), mn = el.querySelector('[data-mn]');
    if (!cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S, keys = {}, ptr = null, last = 0, hold = 0, INTRO = 2.9, reduce = false;
    try { reduce = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (x) { }
    var off = document.createElement('canvas'); off.width = W; off.height = H; var oc = off.getContext('2d'), tiny = document.createElement('canvas'), tc = tiny.getContext('2d');

    function fresh() {
      var cl = []; for (var i = 0; i < 7; i++) { cl.push({ x: R(0, W), y: R(10, H - 70), s: R(.6, 1.3), v: R(8, 24) }); }
      return { phase: 'ready', t: 0, off: 0, p: { x: 70, y: H / 2, hp: 5, inv: 0, cool: 0, mis: 0, flash: 0 }, shots: [], eshots: [], miss: [], emis: [], en: [], boxes: [], chutes: [], puffs: [], cl: cl, sc: [], score: 0, kills: 0, nextProp: .8, nextJet: 11, nextBox: 4, boss: null, dying: 0 };
    }
    function puff(x, y, n, big) { for (var i = 0; i < n; i++) { var a = R(0, 6.28), v = R(20, big ? 110 : 70); S.puffs.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(3, big ? 11 : 7), life: R(.4, .9), t: 0, star: Math.random() < .35 }); } }
    function setMis() { mn.textContent = S.p.mis; mbtn.disabled = S.phase !== 'play' || S.p.mis < 1; }
    function overlay(title, text, btns) {
      ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><div class="row">' + btns + '</div>';
      ov.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.go === 'start') { begin(); } }); });
    }
    function intro() { S = fresh(); S.phase = 'intro'; S.it = 0; ov.hidden = true; setMis(); if (reduce) { showReady(); } }
    function showReady() { S = fresh(); setMis(); overlay('SKY STRIKE', 'Agent aboard. Prop planes, jets and a laser-armed airship stand between you and home. Fly with your finger, mouse or arrow keys. Click or tap to fire a laser, double-click for a missile.', '<button class="btn" type="button" data-go="start">TAKE OFF</button>'); }
    function begin() { var keep = S; S = fresh(); S.phase = 'play'; ov.hidden = true; setMis(); }
    function endGame(win) {
      S.phase = win ? 'win' : 'lose'; setMis();
      overlay(win ? 'MISSION COMPLETE' : 'SHOT DOWN', win ? 'The airship is down and the skies are clear. Score: ' + S.score + '.' : 'The agent bailed out. Score: ' + S.score + '. Try again.',
        '<button class="btn" type="button" data-go="start">' + (win ? 'PLAY AGAIN' : 'TRY AGAIN') + '</button><a class="btn alt" href="#games">All games</a>');
    }
    function fireLaser() { var p = S.p; if (S.phase !== 'play' || p.cool > 0) { return; } S.shots.push({ x: p.x + 30, y: p.y - 1, vx: 460 }); p.cool = .07; }
    function fireMissile() { var p = S.p; if (S.phase !== 'play' || p.mis < 1) { return; } p.mis--; S.miss.push({ x: p.x + 16, y: p.y + 5, vx: 140, vy: 0, life: 3.2 }); setMis(); }
    function hurt() {
      var p = S.p; if (p.inv > 0 || S.phase !== 'play') { return; }
      p.hp--; p.inv = 1.4; p.flash = .25; puff(p.x, p.y, 8, false);
      if (p.hp <= 0) { puff(p.x, p.y, 26, true); chute(p.x, p.y, 'agent'); S.phase = 'down'; S.endT = 2.6; S.shots = []; setMis(); }
    }
    function chute(x, y, k) {
      var look = { prop: ['#ffd34a', '#d2ad6e', '#e8c88a'], jet: [TEAL, PLUM, '#cfeee8'], boss: [PLUM, DEEP, '#f3ebd3'], agent: [CORAL, INK, '#f3ebd3'] }[k] || [CORAL, INK, CREAM];
      S.chutes.push({ x: x, y: y, vx: -R(8, 22), vy: R(26, 38), ph: R(0, 6), col: look[0], suit: look[1], helm: look[2], agent: k === 'agent' });
    }
    function dmgEnemy(e, d, x, y) {
      e.hp -= d; e.fl = .08; puff(x, y, 2, false);
      if (e.k === 'boss') { e.crew = e.crew || 0; var lost = Math.min(5, Math.floor((e.max - Math.max(0, e.hp)) / 10)); while (e.crew < lost) { e.crew++; chute(e.x + R(-30, 30), e.y + 30, 'boss'); } }
      if (e.hp > 0) { return; }
      if (e.k === 'boss') { if (!S.dying) { S.dying = 2.2; S.eshots = []; S.emis = []; S.score += 2000; } return; }
      puff(e.x, e.y, 14, true); chute(e.x, e.y + 4, e.k); S.score += e.k === 'jet' ? 250 : 100; S.kills++; e.dead = true;
    }
    function spawnProp() { var y = R(26, H - 52); S.en.push({ k: 'prop', x: W + 24, y: y, y0: y, vx: -R(70, 100), hp: 1, hw: 18, hh: 9, t: R(0, 6), amp: R(8, 26), fire: R(1, 2.6) }); }
    function spawnJet() { S.en.push({ k: 'jet', x: W + 30, y: R(30, H - 60), vx: -R(120, 150), hp: 3, hw: 24, hh: 8, t: 0, fire: R(.8, 1.6), burst: 0 }); }
    function spawnBoss() { S.boss = { k: 'boss', x: W + 120, y: H / 2 - 20, hp: 60, max: 60, hw: 70, hh: 28, t: 0, fire: 2, mfire: 3.5, fl: 0 }; S.en.push(S.boss); }
    function laser(x, y, vx, vy) { S.eshots.push({ x: x, y: y, vx: vx, vy: vy }); }
    function aim(x, y, sp, spread) { var a = Math.atan2(S.p.y - y, S.p.x - x) + (spread || 0); return [Math.cos(a) * sp, Math.sin(a) * sp]; }

    function update(dt) {
      var p = S.p; S.t += dt; S.off += dt * 80;
      S.cl.forEach(function (q) { q.x -= q.v * dt; if (q.x < -60) { q.x = W + 60; q.y = R(10, H - 70); } });
      S.puffs.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .94; q.vy *= .94; });
      S.puffs = S.puffs.filter(function (q) { return q.t < q.life; });
      if (S.phase === 'intro') { S.it += dt; if (S.it >= INTRO) { showReady(); } return; }
      if (S.phase === 'ready') { return; }
      /* player */
      var dx = 0, dy = 0; if (keys.ArrowLeft || keys.a) { dx -= 1; } if (keys.ArrowRight || keys.d) { dx += 1; } if (keys.ArrowUp || keys.w) { dy -= 1; } if (keys.ArrowDown || keys.s) { dy += 1; }
      if (S.phase === 'play') {
        if (dx || dy) { p.x += dx * 190 * dt; p.y += dy * 190 * dt; ptr = null; }
        else if (ptr) { p.x += (ptr.x - p.x) * Math.min(1, dt * 9); p.y += (ptr.y - 4 - p.y) * Math.min(1, dt * 9); }
        p.x = clamp(p.x, 36, W * .6); p.y = clamp(p.y, 18, H - 36);
        p.cool -= dt;
      }
      p.inv = Math.max(0, p.inv - dt); p.flash = Math.max(0, p.flash - dt);
      /* spawns */
      if (S.phase === 'play' && !S.boss) {
        S.nextProp -= dt; if (S.nextProp <= 0) { spawnProp(); S.nextProp = R(1.1, 1.9); }
        if (S.t > 10) { S.nextJet -= dt; if (S.nextJet <= 0) { spawnJet(); S.nextJet = R(3, 4.6); } }
        if (S.kills >= 14 || S.t > 42) { spawnBoss(); }
      } else if (S.boss && !S.dying && S.phase === 'play') { S.nextProp -= dt; if (S.nextProp <= 0) { spawnProp(); S.nextProp = R(3.2, 4.8); } }
      /* supply cloud + crates */
      S.nextBox -= dt; if (S.phase === 'play' && S.nextBox <= 0) { S.sc.push({ x: W + 50, y: R(20, 36), vx: -34, tx: R(W * .35, W * .8), done: false }); S.nextBox = R(8, 11); }
      S.sc.forEach(function (q) { q.x += q.vx * dt; if (!q.done && q.x <= q.tx) { q.done = true; S.boxes.push({ x: q.x, y: q.y + 8, vy: 30, k: (S.boxes.length + S.score) % 3 === 2 && p.hp < 5 ? 'fix' : (p.hp < 3 && Math.random() < .5 ? 'fix' : 'mis'), ph: R(0, 6) }); } });
      S.sc = S.sc.filter(function (q) { return q.x > -70; });
      S.boxes.forEach(function (b) { b.y += b.vy * dt; b.x -= 14 * dt; b.ph += dt * 3; });
      S.boxes = S.boxes.filter(function (b) {
        if (Math.abs(b.x - p.x) < 30 && b.y + 7 > p.y - 12 && b.y + 7 < p.y + 22 || (Math.abs(b.x - p.x) < 22 && Math.abs(b.y + 4 - p.y) < 28)) {
          if (b.k === 'mis') { p.mis += 4; } else { p.hp = Math.min(5, p.hp + 1); } puff(b.x, b.y, 8, false); S.score += 50; setMis(); return false;
        }
        return b.y < H - 22;
      });
      S.chutes.forEach(function (q) { q.y += q.vy * dt; q.x += q.vx * dt; q.ph += dt * 3; });
      S.chutes = S.chutes.filter(function (q) { if (q.y > H - 18) { puff(q.x, H - 20, 4, false); return false; } return q.x > -40; });
      if (S.phase === 'down') { S.endT -= dt; if (S.endT <= 0) { endGame(false); } }
      /* enemies */
      S.en.forEach(function (e) {
        e.t += dt; e.fl = Math.max(0, (e.fl || 0) - dt);
        if (e.k === 'prop') { e.x += e.vx * dt; e.y = e.y0 + Math.sin(e.t * 2.4) * e.amp; e.fire -= dt; if (e.fire <= 0 && e.x < W - 20 && e.x > 80) { laser(e.x - 20, e.y, -210, 0); e.fire = R(2.2, 3.6); } if (e.x < -40) { e.dead = true; } }
        else if (e.k === 'jet') { e.x += e.vx * dt; e.y += clamp(p.y - e.y, -50, 50) * dt; e.fire -= dt; if (e.fire <= 0 && e.x < W - 30 && e.x > 100) { var v = aim(e.x - 24, e.y, 230, 0); laser(e.x - 24, e.y, v[0], v[1]); e.burst = (e.burst || 0) + 1; e.fire = e.burst % 2 ? .22 : R(2, 3); } if (e.x < -50) { e.dead = true; } }
        else if (e.k === 'boss') {
          if (S.dying) { e.y += 26 * dt; e.x += 8 * dt; if (Math.random() < dt * 22) { puff(e.x + R(-60, 60), e.y + R(-24, 24), 6, true); } return; }
          if (e.x > W - 100) { e.x -= 60 * dt; } else { e.y = H / 2 - 18 + Math.sin(e.t * .9) * 62; }
          if (e.x <= W - 100) {
            var rage = e.hp < e.max * .5 ? .65 : 1;
            e.fire -= dt; if (e.fire <= 0) { [-.22, 0, .22].forEach(function (sp) { var v = aim(e.x - 64, e.y + 22, 200, sp); laser(e.x - 64, e.y + 22, v[0], v[1]); }); e.fire = 2 * rage; }
            e.mfire -= dt; if (e.mfire <= 0) { var a = Math.atan2(p.y - (e.y + 34), p.x - (e.x - 26)); S.emis.push({ x: e.x - 26, y: e.y + 34, a: a, sp: 95, life: 5, hp: 1 }); e.mfire = 4.6 * rage; }
          }
        }
      });
      /* player lasers vs enemies */
      S.shots.forEach(function (s) { s.x += s.vx * dt; });
      S.shots = S.shots.filter(function (s) {
        if (s.x > W + 20) { return false; }
        for (var i = 0; i < S.en.length; i++) { var e = S.en[i]; if (!e.dead && Math.abs(s.x - e.x) < e.hw + 4 && Math.abs(s.y - e.y) < e.hh + 2) { dmgEnemy(e, 1, s.x, s.y); return false; } }
        for (var j = 0; j < S.emis.length; j++) { var m = S.emis[j]; if (Math.abs(s.x - m.x) < 10 && Math.abs(s.y - m.y) < 7) { m.hp = 0; puff(m.x, m.y, 8, false); S.score += 20; return false; } }
        return true;
      });
      /* player missiles */
      S.miss.forEach(function (m) {
        m.life -= dt; var tg = null, bd = 1e9; S.en.forEach(function (e) { if (!e.dead && e.x > m.x - 10 && e.x < W + 10) { var d = Math.abs(e.y - m.y) + (e.x - m.x) * .3; if (d < bd) { bd = d; tg = e; } } });
        m.vx = Math.min(360, m.vx + 260 * dt); if (tg) { m.vy += (tg.y - m.y) * dt * 7; m.vy = clamp(m.vy * .97, -160, 160); } else { m.vy *= .9; }
        m.x += m.vx * dt; m.y += m.vy * dt; m.ang = Math.atan2(m.vy, m.vx);
        for (var i = 0; i < S.en.length; i++) { var e = S.en[i]; if (!e.dead && !m.hit && Math.abs(m.x - e.x) < e.hw + 6 && Math.abs(m.y - e.y) < e.hh + 5) { m.hit = true; dmgEnemy(e, 6, m.x, m.y); puff(m.x, m.y, 10, true); } }
      });
      S.miss = S.miss.filter(function (m) { return !m.hit && m.life > 0 && m.x < W + 30; });
      /* enemy fire vs player */
      S.eshots.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; });
      S.eshots = S.eshots.filter(function (s) { if (s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) { return false; } if (Math.abs(s.x - p.x) < 20 && Math.abs(s.y - p.y) < 9) { hurt(); return false; } return true; });
      S.emis.forEach(function (m) {
        m.life -= dt; var want = Math.atan2(p.y - m.y, p.x - m.x), d = Math.atan2(Math.sin(want - m.a), Math.cos(want - m.a)); m.a += clamp(d, -1.3 * dt, 1.3 * dt); m.x += Math.cos(m.a) * m.sp * dt; m.y += Math.sin(m.a) * m.sp * dt;
        if (Math.abs(m.x - p.x) < 15 && Math.abs(m.y - p.y) < 9) { m.hp = 0; puff(m.x, m.y, 10, true); hurt(); }
      });
      S.emis = S.emis.filter(function (m) { return m.hp > 0 && m.life > 0; });
      /* ramming */
      S.en.forEach(function (e) { if (!e.dead && Math.abs(e.x - p.x) < e.hw + 14 && Math.abs(e.y - p.y) < e.hh + 7) { if (e.k !== 'boss') { dmgEnemy(e, 99, e.x, e.y); } hurt(); } });
      S.en = S.en.filter(function (e) { return !e.dead; });
      if (S.dying > 0) { S.dying -= dt; if (S.dying <= 0) { S.dying = 0; S.boss = null; S.en = []; endGame(true); } }
    }

    function render() {
      var t = S.t, p = S.p, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#7ec3e6'); g.addColorStop(1, '#cfeee8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      S.cl.forEach(function (q) { cloud(c, q.x, q.y, q.s, .8); });
      /* sea */
      c.fillStyle = SEA; c.fillRect(0, H - 22, W, 22); c.strokeStyle = '#bfe3ff'; c.lineWidth = 1.6; c.beginPath(); for (var x = -40; x < W + 40; x += 20) { var xx = x - (S.off % 40); c.moveTo(xx, H - 14); c.quadraticCurveTo(xx + 5, H - 18, xx + 10, H - 14); c.quadraticCurveTo(xx + 15, H - 10, xx + 20, H - 14); } c.stroke();
      c.fillStyle = INK; c.fillRect(0, H - 22, W, 2);
      S.sc.forEach(function (q) { cloud(c, q.x, q.y, 1.3, 1); });
      S.boxes.forEach(function (b) { drawBox(c, b); });
      S.chutes.forEach(function (q) { drawChute(c, q); });
      S.en.forEach(function (e) {
        c.save(); c.translate(e.x, e.y); var f = e.fl > 0;
        if (e.k === 'boss') { drawBlimp(c, t, f); }
        else { c.scale(-1, 1); if (e.k === 'prop') { drawProp(c, t, f); } else { drawEJet(c, t, f); } }
        c.restore();
      });
      S.shots.forEach(function (s) { c.fillStyle = SUN; c.fillRect(s.x - 8, s.y - 1.8, 16, 3.6); c.fillStyle = '#fff'; c.fillRect(s.x - 6, s.y - .8, 12, 1.6); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(s.x - 8, s.y - 1.8, 16, 3.6); });
      S.eshots.forEach(function (s) { c.save(); c.translate(s.x, s.y); c.rotate(Math.atan2(s.vy, s.vx)); c.fillStyle = '#e5322d'; c.fillRect(-8, -2, 16, 4); c.fillStyle = '#ffd0c8'; c.fillRect(-6, -.8, 12, 1.6); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(-8, -2, 16, 4); c.restore(); });
      S.miss.forEach(function (m) { c.save(); c.translate(m.x, m.y); c.rotate(m.ang || 0); drawMissile(c, t, false); c.restore(); });
      S.emis.forEach(function (m) { c.save(); c.translate(m.x, m.y); c.rotate(m.a); drawMissile(c, t, true); c.restore(); });
      if (S.phase !== 'lose' && S.phase !== 'down' && (p.inv <= 0 || Math.floor(t * 14) % 2)) { c.save(); c.translate(p.x, p.y); c.rotate(clamp((ptr ? ptr.y - p.y : 0) / 120, -.15, .15)); drawJet(c, t, p.flash > 0); c.restore(); }
      S.puffs.forEach(function (q) {
        var k = q.t / q.life, a = 1 - k; c.globalAlpha = a;
        if (q.star) { poly(c, [[q.x, q.y - q.r], [q.x + q.r * .35, q.y - q.r * .35], [q.x + q.r, q.y], [q.x + q.r * .35, q.y + q.r * .35], [q.x, q.y + q.r], [q.x - q.r * .35, q.y + q.r * .35], [q.x - q.r, q.y], [q.x - q.r * .35, q.y - q.r * .35]], SUN, 1.2); }
        else { ell(c, q.x, q.y, q.r * (1 + k), q.r * (1 + k), '#f3ebd3', 1.4); }
        c.globalAlpha = 1;
      });
      /* HUD */
      for (var i = 0; i < 5; i++) { heart(c, 14 + i * 17, 14, 1.15, i < p.hp ? '#e5322d' : 'rgba(255,255,255,.55)'); }
      c.font = '700 11px IBM Plex Mono, monospace'; c.fillStyle = INK; c.textAlign = 'left'; c.fillText('MISSILES ' + p.mis, 8, 36); c.textAlign = 'right'; c.fillText('SCORE ' + S.score, W - 8, 16);
      if (S.boss && S.boss.x < W + 30) { var bw = 200, bx = (W - bw) / 2; c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(bx, 8, bw, 9); c.fillStyle = '#e5322d'; c.fillRect(bx, 8, bw * Math.max(0, S.boss.hp) / S.boss.max, 9); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(bx, 8, bw, 9); c.textAlign = 'center'; c.fillStyle = INK; c.font = '700 9px IBM Plex Mono, monospace'; c.fillText('AIRSHIP', W / 2, 28); }
    }

    function renderIntro() {
      var t = S.it, TX = 1.5;
      if (t < TX) {
        c.fillStyle = '#04120a'; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(93,255,143,.08)'; c.lineWidth = 1; c.beginPath(); for (var gx = 0; gx <= W; gx += 24) { c.moveTo(gx, 0); c.lineTo(gx, H); } for (var gy = 0; gy <= H; gy += 24) { c.moveTo(0, gy); c.lineTo(W, gy); } c.stroke();
        var word = 'MISSION ACTIVATED', n = Math.min(word.length, Math.floor(t * 20)), fl = Math.random() < .08 ? .55 : 1;
        c.globalAlpha = fl; c.textAlign = 'center'; c.font = '700 30px IBM Plex Mono, monospace'; c.shadowColor = '#5dff8f'; c.shadowBlur = 14; c.fillStyle = '#5dff8f';
        c.fillText(word.slice(0, n) + (Math.floor(t * 6) % 2 ? '\u2588' : ''), W / 2, H / 2 + 2);
        c.shadowBlur = 0; c.font = '600 11px IBM Plex Mono, monospace'; c.fillStyle = '#bfffd2';
        if (t > .8) { c.fillText('SKY STRIKE // AGENT IN COCKPIT // LOADING', W / 2, H / 2 + 30); }
        if (t > .8) { var bw = 160, k = clamp((t - .8) / (TX - .8), 0, 1); c.strokeStyle = '#5dff8f'; c.lineWidth = 1.2; c.strokeRect(W / 2 - bw / 2, H / 2 + 42, bw, 8); c.fillStyle = '#5dff8f'; c.fillRect(W / 2 - bw / 2 + 1.5, H / 2 + 43.5, (bw - 3) * k, 5); }
        c.globalAlpha = 1;
      } else {
        var k2 = clamp((t - TX) / (INTRO - TX), 0, 1), b = Math.max(1, Math.round(44 * Math.pow(1 - k2, 2)));
        var keep = c; c = oc; oc.setTransform(1, 0, 0, 1, 0, 0); render(); c = keep;
        tiny.width = Math.ceil(W / b); tiny.height = Math.ceil(H / b); tc.imageSmoothingEnabled = true; tc.drawImage(off, 0, 0, tiny.width, tiny.height);
        c.fillStyle = '#04120a'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.drawImage(tiny, 0, 0, tiny.width, tiny.height, 0, 0, tiny.width * b, tiny.height * b); c.imageSmoothingEnabled = true;
        c.fillStyle = 'rgba(30,255,130,' + (.28 * (1 - k2)).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
        for (var i = 0; i < 4 * (1 - k2); i++) { var sy = R(0, H - 14), sh = R(4, 14), sx = R(-14, 14); c.drawImage(off, 0, sy, W, sh, sx, sy, W, sh); }
      }
      c.fillStyle = 'rgba(0,0,0,.18)'; for (var ly = 0; ly < H; ly += 3) { c.fillRect(0, ly, W, 1); }
    }
    function frame(ts) {
      if (!document.body.contains(cv)) { stop(); return; }
      var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!document.hidden) { update(dt); } if (S.phase === 'intro') { renderIntro(); } else { render(); } raf = requestAnimationFrame(frame);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    var lastTap = 0, lastTx = 0, lastTy = 0;
    function onDown(e) { if (S.phase !== 'play') { return; } ptr = pos(e); fireLaser(); var now = performance.now(); if (lastTap && now - lastTap < 340 && Math.hypot(e.clientX - lastTx, e.clientY - lastTy) < 40) { fireMissile(); lastTap = 0; } else { lastTap = now; lastTx = e.clientX; lastTy = e.clientY; } try { cv.setPointerCapture(e.pointerId); } catch (x) { } }
    function onMove(e) { if (S.phase !== 'play') { return; } if (e.pointerType === 'mouse' || e.buttons || ptr) { ptr = pos(e); } }
    function onKey(e) {
      if (!document.body.contains(cv)) { return; }
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.type === 'keydown') {
        if (k === ' ') { e.preventDefault(); if (S.phase === 'play' && !e.repeat) { fireLaser(); } }
        else if (k === 'm') { e.preventDefault(); if (S.phase === 'play') { fireMissile(); } }
        else if (k === 'Enter' && S.phase === 'ready') { begin(); }
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(k) > -1) { e.preventDefault(); }
        keys[k] = true;
      } else { keys[k] = false; }
    }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove);
    mbtn.addEventListener('click', fireMissile);
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    cleanup.push(function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); });
    intro();
    root.SkyStrike._d = { S: function () { return S; }, begin: begin, boss: function () { S.t = 99; }, spawnBoss: spawnBoss, end: endGame };
    raf = requestAnimationFrame(frame);
  }
  root.SkyStrike = { html: html, mount: mount };
})(window);
