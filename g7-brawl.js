/* Alien Invasion (cartridge "brawl", route #g7brawl): the Earth is a flat disc floating in space. A mother ship drifts in over the stars and drops alien pods onto it.
   Three superpowers defend it: the USA (orbital laser), China (drone swarm) and Russia (missile barrage). Pick a country (tap it, or left/right). Button A does one thing
   (zap the nearest alien), button B does one thing (shock wave that stuns aliens near the country). Press A and B together to unleash the country's superpower.
   window.G7Brawl = { mount(screenEl, ctlEl), stop(), pad, manual }. */
(function (root) {
  'use strict';
  var W = 480, H = 360, CX = 240, CY = 232, RX = 214, RY = 86, WAVES = 4;
  var NAT = [
    { k: 'USA', n: 'United States', pw: 'Orbital Laser', x: 108, y: 238, col: '#3c3b6e', cd: 14 },
    { k: 'RUS', n: 'Russia', pw: 'Missile Barrage', x: 240, y: 198, col: '#b22234', cd: 14 },
    { k: 'CHN', n: 'China', pw: 'Drone Swarm', x: 372, y: 238, col: '#de2910', cd: 14 }
  ];
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Alien Invasion', route: 'g7brawl', cabBlurb: 'Aliens are invading the Earth disc. Pick the USA, Russia or China: A zaps, B shocks, A plus B is the superpower.', blurb: 'The Earth is a disc in space and a mother ship is dropping aliens on it. Pick the USA, Russia or China: A zaps, B shocks, and A plus B together unleashes the country’s superpower.', icon: '' });
  var timers = { raf: 0, keys: null, tm: 0 };
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } clearTimeout(timers.tm); }
  function inDisc(x, y) { return Math.pow((x - CX) / (RX - 8), 2) + Math.pow((y - CY) / (RY - 6), 2) <= 1; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function flagC(c, k, x, y, w, h) {
    if (k === 'USA') { c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.fillStyle = '#b22234'; for (var i = 0; i < 7; i++) { c.fillRect(x, y + i * h / 7 * 1, w, h / 14 * 1); } c.fillStyle = '#3c3b6e'; c.fillRect(x, y, w * .45, h * .55); }
    else if (k === 'RUS') { c.fillStyle = '#fff'; c.fillRect(x, y, w, h / 3); c.fillStyle = '#0039a6'; c.fillRect(x, y + h / 3, w, h / 3); c.fillStyle = '#d52b1e'; c.fillRect(x, y + 2 * h / 3, w, h / 3); }
    else { c.fillStyle = '#de2910'; c.fillRect(x, y, w, h); c.fillStyle = '#ffde00'; c.fillRect(x + w * .12, y + h * .12, w * .16, h * .22); }
  }
  var STARS = []; (function () { var s = 5; function R() { s = (s * 9301 + 49297) % 233280; return s / 233280; } for (var i = 0; i < 150; i++) { STARS.push([R() * W, R() * H, R() * 1.3 + .3, R() * 6]); } })();
  var DISC = null;
  function buildDisc() {
    var cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; var c = cv.getContext('2d'); c.scale(2, 2);
    /* side thickness + ice wall rim */
    var side = c.createLinearGradient(0, CY, 0, CY + RY + 18); side.addColorStop(0, '#dff3fb'); side.addColorStop(.4, '#8ec8e0'); side.addColorStop(1, '#2a5a78');
    c.fillStyle = side; c.beginPath(); c.ellipse(CX, CY + 16, RX, RY, 0, 0, Math.PI); c.lineTo(CX - RX, CY); c.ellipse(CX, CY, RX, RY, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(CX, CY + 16, RX, RY, 0, 0, Math.PI); c.lineTo(CX - RX, CY + 16); c.fill();
    var og = c.createRadialGradient(CX, CY - 10, 20, CX, CY, RX); og.addColorStop(0, '#2f9ad0'); og.addColorStop(.7, '#1f6fae'); og.addColorStop(1, '#16507e'); c.fillStyle = og; c.beginPath(); c.ellipse(CX, CY, RX, RY, 0, 0, 7); c.fill();
    c.strokeStyle = '#f2fbff'; c.lineWidth = 5; c.beginPath(); c.ellipse(CX, CY, RX - 2, RY - 1, 0, 0, 7); c.stroke(); c.strokeStyle = 'rgba(120,190,230,.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(CX, CY, RX - 7, RY - 5, 0, 0, 7); c.stroke();
    function land(x, y, rx, ry, col) { var g = c.createRadialGradient(x - rx * .3, y - ry * .4, 2, x, y, rx); g.addColorStop(0, '#9ac86a'); g.addColorStop(.7, col); g.addColorStop(1, '#4a6a30'); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 3, y + 5, rx, ry, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
    land(108, 238, 70, 30, '#6f9a48'); land(100, 252, 44, 16, '#7fa855'); land(240, 196, 82, 24, '#d9e6ee'); land(240, 190, 56, 14, '#6f9a48'); land(372, 238, 70, 30, '#a8a04a'); land(380, 252, 40, 14, '#6f9a48');
    for (var i = 0; i < 24; i++) { c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(60 + (i * 79) % 360, 190 + (i * 37) % 80, 26, 5, 0, 0, 7); c.fill(); }
    return cv;
  }
  function mount(host, ctl) {
    stop(); if (!DISC) { DISC = buildDisc(); }
    if (!document.getElementById('ai-style')) { var st = document.createElement('style'); st.id = 'ai-style'; st.textContent = '.ai-row{display:flex;gap:6px;flex-wrap:wrap;width:100%}.ai-b{border:2px solid #1b1f33;background:var(--bg,#fff);color:var(--fg,#1b1b1b);font:700 11px/1.25 "IBM Plex Mono",monospace;padding:5px 9px;display:flex;gap:6px;align-items:center;cursor:pointer;min-height:36px;flex:1 1 120px;text-align:left}.ai-b canvas{border:1px solid #1b1f33;flex:none}.ai-b.on{background:#ffd34a;color:#1b1b1b}.ai-b:disabled{opacity:.5;cursor:default}.ai-b em{font-style:normal;margin-left:auto;color:#8a3b3b}'; document.head.appendChild(st); }
    var h = '<div class="ai-row">'; NAT.forEach(function (n, i) { h += '<button type="button" class="ai-b" data-c="' + i + '"><canvas width="24" height="16" data-fl="' + n.k + '"></canvas><span>' + esc(n.n) + '</span><em data-st>ready</em></button>'; }); h += '<button type="button" class="ai-b" data-pw style="flex:1 1 170px;justify-content:center;background:#1b1f33;color:#ffd34a">SUPERPOWER (A + B)</button></div>';
    ctl.innerHTML = h; ctl.querySelectorAll('canvas[data-fl]').forEach(function (cc) { flagC(cc.getContext('2d'), cc.getAttribute('data-fl'), 0, 0, 24, 16); });
    host.innerHTML = '<canvas class="ai-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none"></canvas><div class="ai-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4%;pointer-events:none;text-align:center"><div data-msg style="font:700 13px/1.5 \'IBM Plex Mono\',monospace;color:#e8ecf4;text-shadow:0 2px 6px #000;position:absolute;top:25%;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;box-sizing:border-box;background:rgba(5,8,18,.82);border:1px solid rgba(255,211,74,.45);border-radius:8px;padding:8px 12px"></div><button type="button" class="btn" data-go style="pointer-events:auto;background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800">Defend the Earth</button></div>';
    var cv = host.querySelector('.ai-cv'), go = host.querySelector('[data-go]'), msg = host.querySelector('[data-msg]'), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cB = ctl.querySelectorAll('[data-c]'), pwB = ctl.querySelector('[data-pw]'), S = null, last = 0;
    function fresh() { return { ph: 'ready', t: 0, wave: 0, sel: 0, hp: [8, 8, 8], pcd: [0, 0, 0], acd: 0, bcd: 0, al: [], pods: [], fx: [], shots: [], dr: [], ms: [], q: 0, drop: 0, mx: 120, mhp: 100, boss: false, said: '', msgT: 0, stun: 0, kills: 0, beam: null, pend: null }; }
    function say(t) { S.said = t; S.msgT = 2.4; }
    function alive(i) { return S.hp[i] > 0; }
    function startWave() { var s = S; if (s.wave >= WAVES) { return; } s.wave++; s.q = 5 + s.wave * 4; s.drop = 1.2; s.boss = s.wave === WAVES; say(s.boss ? 'THE MOTHER SHIP IS OVERHEAD. HIT IT WITH SUPERPOWERS!' : 'WAVE ' + s.wave + ': ALIENS INCOMING'); refresh(); }
    function nearestBase(x, y) { var b = -1, bd = 1e9; NAT.forEach(function (n, i) { if (!alive(i)) { return; } var d = Math.hypot(n.x - x, (n.y - y) * 2); if (d < bd) { bd = d; b = i; } }); return b; }
    function dropPod() { var s = S, x, y, tries = 0; do { x = CX + (Math.random() * 2 - 1) * (RX - 30); y = CY + (Math.random() * 2 - 1) * (RY - 20); tries++; } while ((!inDisc(x, y) || NAT.some(function (n) { return Math.hypot(n.x - x, (n.y - y) * 2) < 50; })) && tries < 40); s.pods.push({ x: x, y: y, sx: s.mx, sy: 56, t: 0, brute: Math.random() < .15 + s.wave * .07 }); }
    function hurt(a, d) { a.hp -= d; a.hit = .15; if (a.hp <= 0 && !a.dead) { a.dead = 1; S.kills++; S.fx.push({ x: a.x, y: a.y, t: .5, boom: 1 }); } }
    function zap() { var s = S, n = NAT[s.sel]; if (!alive(s.sel) || s.acd > 0) { return; } s.acd = .28; var tg = null, bd = 1e9; s.al.forEach(function (a) { if (a.dead) { return; } var d = Math.hypot(a.x - n.x, (a.y - n.y) * 2); if (d < bd) { bd = d; tg = a; } });
      if (tg) { hurt(tg, 1); s.shots.push({ x1: n.x, y1: n.y - 12, x2: tg.x, y2: tg.y - 6, t: .12, col: '#ffe27a' }); } else if (s.boss) { s.mhp = Math.max(0, s.mhp - 2); s.shots.push({ x1: n.x, y1: n.y - 12, x2: s.mx, y2: 60, t: .12, col: '#ffe27a' }); } }
    function shock() { var s = S, n = NAT[s.sel]; if (!alive(s.sel) || s.bcd > 0) { return; } s.bcd = 2.2; s.fx.push({ x: n.x, y: n.y, t: .6, ring: 80 }); s.al.forEach(function (a) { if (!a.dead && Math.hypot(a.x - n.x, (a.y - n.y) * 2) < 80) { a.stun = 1.6; hurt(a, .5); var dx = a.x - n.x, dy = a.y - n.y, d = Math.hypot(dx, dy) || 1; a.x += dx / d * 14; a.y += dy / d * 5; } }); }
    function power() {
      var s = S, i = s.sel, n = NAT[i]; if (!alive(i) || s.pcd[i] > 0 || s.ph !== 'play') { return; } s.pcd[i] = n.cd;
      if (n.k === 'USA') { s.beam = { x: n.x + 30, t: 1.1, from: n.x - 70 }; say('ORBITAL LASER!'); }
      else if (n.k === 'CHN') { for (var d = 0; d < 9; d++) { s.dr.push({ x: n.x + (d - 4) * 6, y: n.y - 10 - (d % 3) * 8, life: 6, hit: 0 }); } say('DRONE SWARM!'); }
      else { for (var m = 0; m < 7; m++) { s.ms.push({ x: n.x + (m - 3) * 8, y: n.y - 8, wait: m * .12, a: 0, tg: null }); } say('MISSILE BARRAGE!'); }
      refresh();
    }
    function press(which) { var s = S; if (!s || s.ph !== 'play') { return; } if (s.pend) { if (s.pend.w !== which) { clearTimeout(timers.tm); s.pend = null; power(); } return; } s.pend = { w: which }; timers.tm = setTimeout(function () { var p = s.pend; s.pend = null; if (!p || S !== s) { return; } if (p.w === 'A') { zap(); } else { shock(); } }, 90); }
    function update(dt0) {
      var s = S; s.t += dt0; if (s.ph !== 'play') { s.fx = s.fx.filter(function (f) { f.t -= dt0; return f.t > 0; }); return; } var dt = dt0; s.msgT = Math.max(0, s.msgT - dt); s.acd = Math.max(0, s.acd - dt); s.bcd = Math.max(0, s.bcd - dt);
      for (var i = 0; i < 3; i++) { s.pcd[i] = Math.max(0, s.pcd[i] - dt); }
      s.mx = CX + Math.sin(s.t * .35) * 170;
      if (s.q > 0) { s.drop -= dt; if (s.drop <= 0) { dropPod(); s.q--; s.drop = Math.max(.5, 1.5 - s.wave * .2); } } else if (!s.pods.length && !s.al.length && !s.boss && s.wave < WAVES) { s.nx = (s.nx || 3) - dt; if (s.nx <= 0) { s.nx = 3; startWave(); } }
      s.pods.forEach(function (p) { p.t += dt / 1.1; if (p.t >= 1 && !p.done) { p.done = 1; s.al.push({ x: p.x, y: p.y, hp: p.brute ? 4 : 1.5, mhp: p.brute ? 4 : 1.5, brute: p.brute, stun: 0, atk: 0, ph: Math.random() * 6 }); s.fx.push({ x: p.x, y: p.y, t: .4, boom: 1 }); } }); s.pods = s.pods.filter(function (p) { return !p.done; });
      s.al.forEach(function (a) { if (a.dead) { return; } a.hit = Math.max(0, (a.hit || 0) - dt); a.stun = Math.max(0, a.stun - dt); var b = nearestBase(a.x, a.y); if (b < 0) { return; } var n = NAT[b], dx = n.x - a.x, dy = n.y - a.y, d = Math.hypot(dx, dy * 2); if (d > 16) { var v = (a.brute ? 14 : 22) * (a.stun > 0 ? 0 : 1); a.x += dx / d * v * dt; a.y += dy / (d * 2) * v * dt * 1; } else { a.atk -= dt; if (a.atk <= 0 && a.stun <= 0) { a.atk = a.brute ? 1.1 : 1.5; s.hp[b] = Math.max(0, s.hp[b] - (a.brute ? 2 : 1)); s.fx.push({ x: n.x, y: n.y - 10, t: .5, boom: 1 }); if (s.hp[b] <= 0) { say(n.n + ' HAS FALLEN'); if (s.sel === b) { var nx = NAT.findIndex(function (q, qi) { return alive(qi); }); if (nx >= 0) { s.sel = nx; } } } } } });
      if (s.beam) { var bm = s.beam; bm.t -= dt; var bx = bm.from + (1 - bm.t / 1.1) * 220; s.al.forEach(function (a) { if (!a.dead && Math.abs(a.x - bx) < 26) { hurt(a, 99); } }); if (s.boss && bm.t > .5 && !bm.hitMs) { bm.hitMs = 1; s.mhp = Math.max(0, s.mhp - 28); } if (bm.t <= 0) { s.beam = null; } }
      s.dr.forEach(function (d) { d.life -= dt; var tg = null, bd = 1e9; s.al.forEach(function (a) { if (!a.dead) { var q = Math.hypot(a.x - d.x, a.y - d.y); if (q < bd) { bd = q; tg = a; } } }); if (tg) { var dx = tg.x - d.x, dy = tg.y - 10 - d.y, q = Math.hypot(dx, dy) || 1; d.x += dx / q * 130 * dt; d.y += dy / q * 130 * dt; if (q < 8) { hurt(tg, 3); d.life = 0; s.fx.push({ x: tg.x, y: tg.y, t: .4, boom: 1 }); } } else if (s.boss) { var dx2 = s.mx - d.x, dy2 = 60 - d.y, q2 = Math.hypot(dx2, dy2) || 1; d.x += dx2 / q2 * 140 * dt; d.y += dy2 / q2 * 140 * dt; if (q2 < 14) { s.mhp = Math.max(0, s.mhp - 4); d.life = 0; s.fx.push({ x: d.x, y: d.y, t: .4, boom: 1 }); } } });
      s.dr = s.dr.filter(function (d) { return d.life > 0; });
      s.ms.forEach(function (m) { if (m.wait > 0) { m.wait -= dt; return; } var tg = m.tg; if (!tg || tg.dead) { tg = null; var cand = s.al.filter(function (a) { return !a.dead; }); if (cand.length) { tg = cand[(Math.random() * cand.length) | 0]; } m.tg = tg; } var tx, ty; if (tg) { tx = tg.x; ty = tg.y - 6; } else if (s.boss) { tx = s.mx; ty = 60; } else { m.dead = 1; return; } var dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1; m.a = Math.atan2(dy, dx); m.x += dx / d * 200 * dt; m.y += dy / d * 200 * dt; if (d < 8) { m.dead = 1; s.al.forEach(function (a) { if (!a.dead && Math.hypot(a.x - tx, (a.y - ty) * 2) < 36) { hurt(a, 4); } }); if (!tg) { s.mhp = Math.max(0, s.mhp - 9); } s.fx.push({ x: tx, y: ty, t: .5, boom: 1, big: 1 }); } });
      s.ms = s.ms.filter(function (m) { return !m.dead; });
      s.al = s.al.filter(function (a) { return !a.dead; }); s.shots.forEach(function (m) { m.t -= dt; }); s.shots = s.shots.filter(function (m) { return m.t > 0; }); s.fx = s.fx.filter(function (f) { f.t -= dt; return f.t > 0; });
      if (s.boss && s.mhp <= 0) { s.ph = 'win'; endMsg(); }
      if (!s.hp.some(function (v) { return v > 0; })) { s.ph = 'lose'; endMsg(); }
    }
    function endMsg() { msg.style.display = ''; msg.textContent = S.ph === 'win' ? 'THE MOTHER SHIP IS DOWN. Earth is saved.' : 'ALL THREE SUPERPOWERS HAVE FALLEN. Earth belongs to the aliens.'; go.textContent = 'Play again'; go.parentNode.style.display = 'flex'; }
    function begin() { S = fresh(); go.parentNode.style.display = 'none'; S.ph = 'play'; msg.textContent = ''; msg.style.display = 'none'; startWave(); }
    function refresh() { if (!S) { return; } cB.forEach(function (b, i) { b.classList.toggle('on', S.sel === i); b.disabled = !alive(i); var e = b.querySelector('[data-st]'); e.textContent = !alive(i) ? 'fallen' : S.pcd[i] > 0 ? Math.ceil(S.pcd[i]) + 's' : 'ready'; }); pwB.disabled = S.ph !== 'play' || S.pcd[S.sel] > 0 || !alive(S.sel); pwB.textContent = NAT[S.sel].pw.toUpperCase() + ' (A + B)'; }
    cB.forEach(function (b) { b.addEventListener('click', function () { if (S && alive(+b.getAttribute('data-c'))) { S.sel = +b.getAttribute('data-c'); refresh(); } }); }); pwB.addEventListener('click', function () { if (S) { power(); } });

    function pos(a) { var k = .78 + (a.y - 150) / 300; return k; }
    function drawBase(n, i) {
      var s = S, hp = s.hp[i], x = n.x, y = n.y, sel = s.sel === i; c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(2, 3, 16, 5, 0, 0, 7); c.fill();
      if (hp <= 0) { c.fillStyle = '#4a4036'; c.beginPath(); c.ellipse(0, 0, 14, 5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,120,40,.5)'; c.beginPath(); c.arc(Math.sin(s.t * 6) * 2, -4, 4, 0, 7); c.fill(); c.restore(); return; }
      var g = c.createLinearGradient(-12, 0, 12, 0); g.addColorStop(0, '#d8dde6'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#8a909e');
      if (n.k === 'USA') { c.fillStyle = g; c.fillRect(-9, -14, 18, 16); c.beginPath(); c.arc(0, -14, 9, Math.PI, 0); c.fill(); c.fillStyle = '#e8e2cc'; c.fillRect(-2, -30, 4, 8); }
      else if (n.k === 'RUS') { c.fillStyle = '#b22234'; c.fillRect(-9, -12, 18, 14); c.fillStyle = '#e8c070'; [[-6, 'a'], [0, 'b'], [6, 'c']].forEach(function (o, q) { c.beginPath(); c.moveTo(o[0] - 4, -12); c.quadraticCurveTo(o[0], -26 - q % 2 * 4, o[0] + 4, -12); c.fill(); }); }
      else { c.fillStyle = '#c0392b'; c.fillRect(-11, -8, 22, 10); c.fillStyle = '#e8c070'; c.beginPath(); c.moveTo(-14, -8); c.lineTo(0, -18); c.lineTo(14, -8); c.closePath(); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(-10, -18); c.lineTo(0, -26); c.lineTo(10, -18); c.closePath(); c.fill(); }
      flagC(c, n.k, 10, -34, 14, 9); c.fillStyle = '#ddd'; c.fillRect(9, -35, 1.4, 22);
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(-12, 6, 24, 4); c.fillStyle = hp > 4 ? '#3f9a58' : hp > 2 ? '#e0a63a' : '#e5322d'; c.fillRect(-12, 6, 24 * hp / 8, 4);
      if (sel) { c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.setLineDash([5, 3]); c.beginPath(); c.ellipse(0, 2, 24 + Math.sin(s.t * 5) * 2, 9, 0, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(0, -44 + Math.sin(s.t * 5) * 2); c.lineTo(-5, -50 + Math.sin(s.t * 5) * 2); c.lineTo(5, -50 + Math.sin(s.t * 5) * 2); c.fill(); }
      c.restore();
    }
    function drawAlien(a) {
      var k = pos(a), r = (a.brute ? 8 : 5) * k; c.save(); c.translate(a.x, a.y); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1, 1, r * 1.1, r * .45, 0, 0, 7); c.fill();
      var step = Math.sin(s_t() * 10 + a.ph) * 1.4; c.strokeStyle = '#2f8f3a'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(-r * .4, -r * .4); c.lineTo(-r * .5 + step, 0); c.moveTo(r * .4, -r * .4); c.lineTo(r * .5 - step, 0); c.stroke();
      var g = c.createRadialGradient(-r * .3, -r * 1.6, 1, 0, -r * 1.2, r * 1.2); g.addColorStop(0, a.hit > 0 ? '#fff' : '#b8f08a'); g.addColorStop(1, a.hit > 0 ? '#ddd' : '#2f8f3a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -r * 1.1, r * .7, r * 1, 0, 0, 7); c.fill();
      c.fillStyle = '#05140a'; c.beginPath(); c.ellipse(-r * .3, -r * 1.2, r * .22, r * .34, -.3, 0, 7); c.ellipse(r * .3, -r * 1.2, r * .22, r * .34, .3, 0, 7); c.fill(); if (a.stun > 0) { c.strokeStyle = '#58d6ff'; c.lineWidth = 1; c.beginPath(); c.arc(0, -r * 1.2, r * 1.2, 0, 7); c.stroke(); } c.restore();
    }
    function s_t() { return S ? S.t : 0; }
    function drawMother() {
      var s = S, x = s.mx, y = 56 + Math.sin(s.t * 1.2) * 3; c.save(); c.translate(x, y);
      var gl = c.createRadialGradient(0, 14, 4, 0, 14, 90); gl.addColorStop(0, 'rgba(120,255,160,.35)'); gl.addColorStop(1, 'rgba(120,255,160,0)'); c.fillStyle = gl; c.fillRect(-90, -40, 180, 160);
      var hg = c.createLinearGradient(0, -14, 0, 18); hg.addColorStop(0, '#d6dae6'); hg.addColorStop(.5, '#7e8696'); hg.addColorStop(1, '#2e3442'); c.fillStyle = hg; c.beginPath(); c.ellipse(0, 4, 62, 16, 0, 0, 7); c.fill(); var dm = c.createRadialGradient(-6, -14, 2, 0, -10, 24); dm.addColorStop(0, 'rgba(210,255,230,.95)'); dm.addColorStop(1, 'rgba(60,170,120,.7)'); c.fillStyle = dm; c.beginPath(); c.ellipse(0, -6, 22, 16, 0, Math.PI, 0); c.fill();
      for (var i = -4; i <= 4; i++) { c.fillStyle = (Math.floor(s.t * 5) + i) % 3 === 0 ? '#ffd34a' : '#58d6ff'; c.beginPath(); c.arc(i * 12, 6 + Math.abs(i) * -.6, 2.2, 0, 7); c.fill(); }
      if (s.boss) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(-40, -34, 80, 5); c.fillStyle = '#e5322d'; c.fillRect(-40, -34, 80 * s.mhp / 100, 5); }
      c.restore();
    }
    function draw() {
      var s = S; c.fillStyle = '#05061a'; c.fillRect(0, 0, W, H); var ng = c.createRadialGradient(CX, CY, 20, CX, CY, 330); ng.addColorStop(0, 'rgba(40,60,140,.45)'); ng.addColorStop(1, 'rgba(5,6,26,0)'); c.fillStyle = ng; c.fillRect(0, 0, W, H);
      STARS.forEach(function (t) { c.globalAlpha = .45 + .45 * Math.sin(s.t * 2 + t[3]); c.fillStyle = '#fff'; c.fillRect(t[0], t[1], t[2], t[2]); }); c.globalAlpha = 1;
      c.fillStyle = 'rgba(100,160,255,.08)'; c.beginPath(); c.ellipse(CX, CY + 10, RX + 22, RY + 22, 0, 0, 7); c.fill(); c.drawImage(DISC, 0, 0, W, H);
      for (var i = 0; i < 3; i++) { NAT.forEach(function (n, q) { }); }
      s.pods.forEach(function (p) { var k = Math.min(1, p.t), x = p.sx + (p.x - p.sx) * k, y = p.sy + (p.y - p.sy) * k - Math.sin(k * 3.14) * 20; c.fillStyle = 'rgba(120,255,160,.25)'; c.fillRect(x - 1, p.sy, 2, y - p.sy); c.fillStyle = '#7cff9a'; c.shadowColor = '#7cff9a'; c.shadowBlur = 8; c.beginPath(); c.ellipse(x, y, 4, 6, 0, 0, 7); c.fill(); c.shadowBlur = 0; });
      var all = NAT.map(function (n, i) { return { y: n.y, b: i }; }).concat(s.al.map(function (a) { return { y: a.y, a: a }; })).sort(function (a, b) { return a.y - b.y; }); all.forEach(function (o) { if (o.a) { drawAlien(o.a); } else { drawBase(NAT[o.b], o.b); } });
      if (s.beam) { var bm = s.beam, bx = bm.from + (1 - bm.t / 1.1) * 220, a2 = Math.min(1, bm.t * 3); var bg = c.createLinearGradient(bx - 14, 0, bx + 14, 0); bg.addColorStop(0, 'rgba(255,60,110,0)'); bg.addColorStop(.5, 'rgba(255,230,240,' + a2 + ')'); bg.addColorStop(1, 'rgba(255,60,110,0)'); c.fillStyle = bg; c.fillRect(bx - 14, 0, 28, 300); c.fillStyle = 'rgba(255,60,110,' + a2 * .5 + ')'; c.beginPath(); c.ellipse(bx, 236, 30, 12, 0, 0, 7); c.fill(); }
      s.dr.forEach(function (d) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(d.x + 2, d.y + 10, 4, 1.6, 0, 0, 7); c.fill(); c.fillStyle = '#e8ecf4'; c.beginPath(); c.ellipse(d.x, d.y, 4, 2.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,230,255,.6)'; var f = Math.sin(s.t * 40) * 2; c.fillRect(d.x - 8, d.y - 2 + f * .2, 6, 1.2); c.fillRect(d.x + 2, d.y - 2 - f * .2, 6, 1.2); c.fillStyle = '#de2910'; c.fillRect(d.x - 1, d.y - 1, 2, 2); });
      s.ms.forEach(function (m) { if (m.wait > 0) { return; } c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.fillStyle = '#e8ecf4'; c.fillRect(-5, -1.5, 9, 3); c.fillStyle = '#e5322d'; c.fillRect(3, -1.5, 3, 3); c.fillStyle = 'rgba(255,160,60,.85)'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-12 - Math.random() * 3, 0); c.lineTo(-5, 2); c.fill(); c.restore(); });
      s.shots.forEach(function (m) { c.strokeStyle = m.col; c.lineWidth = 2; c.shadowColor = m.col; c.shadowBlur = 6; c.beginPath(); c.moveTo(m.x1, m.y1); c.lineTo(m.x2, m.y2); c.stroke(); c.shadowBlur = 0; });
      drawMother();
      s.fx.forEach(function (f) { if (f.boom) { var k = 1 - f.t / .5, r = (f.big ? 22 : 11) * k + 3, g = c.createRadialGradient(f.x, f.y, 1, f.x, f.y, r); g.addColorStop(0, 'rgba(255,255,220,' + (1 - k) + ')'); g.addColorStop(.5, 'rgba(255,150,40,' + (.8 - k * .8) + ')'); g.addColorStop(1, 'rgba(120,40,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, r, 0, 7); c.fill(); } else if (f.ring) { var k2 = 1 - f.t / .6; c.strokeStyle = 'rgba(88,214,255,' + (1 - k2) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y, f.ring * k2, f.ring * k2 * .45, 0, 0, 7); c.stroke(); } });
      c.fillStyle = 'rgba(10,12,24,.82)'; c.fillRect(0, 0, W, 20); c.font = '700 10px "IBM Plex Mono",monospace'; c.fillStyle = '#7cff9a'; c.fillText('ALIEN INVASION', 6, 14); c.fillStyle = '#e8ecf4'; c.fillText('WAVE ' + Math.min(s.wave, WAVES) + '/' + WAVES, 120, 14); c.textAlign = 'right'; c.fillStyle = '#ffd34a'; c.fillText(NAT[s.sel].n.toUpperCase() + ': ' + NAT[s.sel].pw.toUpperCase() + (s.pcd[s.sel] > 0 ? ' ' + Math.ceil(s.pcd[s.sel]) + 's' : ' READY'), W - 6, 14); c.textAlign = 'left';
      if (s.msgT > 0 && s.ph === 'play') { c.fillStyle = 'rgba(10,12,24,.8)'; c.font = '700 11px "IBM Plex Mono",monospace'; var w = c.measureText(s.said).width + 20; c.fillRect(W / 2 - w / 2, 28, w, 20); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s.said, W / 2, 42); c.textAlign = 'left'; }
      if (s.ph !== 'play') { c.fillStyle = 'rgba(5,6,26,.7)'; c.fillRect(0, 20, W, H - 20); }
    }
    function frame(now) { var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; update(dt); draw(); if (Math.floor(S.t * 4) !== S._r) { S._r = Math.floor(S.t * 4); refresh(); } timers.raf = requestAnimationFrame(frame); }
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    cv.addEventListener('pointerdown', function (e) { if (!S || S.ph !== 'play') { return; } var p = pt(e), b = -1, bd = 60; NAT.forEach(function (n, i) { var d = Math.hypot(n.x - p.x, (n.y - 10 - p.y) * 1.2); if (d < bd && alive(i)) { bd = d; b = i; } }); if (b >= 0) { S.sel = b; refresh(); } });
    S = fresh(); msg.textContent = 'The Earth is a disc. A mother ship is dropping aliens on it. Pick the USA, Russia or China to defend it.'; go.addEventListener('click', begin);
    timers.keys = function (e) { if (!S || S.ph !== 'play') { return; } var k = e.key, hh = true; if (k === 'ArrowLeft' || k === 'ArrowUp') { var n = S.sel; do { n = (n + 2) % 3; } while (!alive(n) && n !== S.sel); S.sel = n; refresh(); } else if (k === 'ArrowRight' || k === 'ArrowDown') { var m = S.sel; do { m = (m + 1) % 3; } while (!alive(m) && m !== S.sel); S.sel = m; refresh(); } else if (k === 'GamepadA' || k === ' ' || k === 'Enter') { press('A'); } else if (k === 'GamepadB' || k === 'b' || k === 'B') { press('B'); } else { hh = false; } if (hh) { e.preventDefault(); } };
    window.addEventListener('keydown', timers.keys);
    refresh(); draw(); timers.raf = requestAnimationFrame(frame);
    root.G7Brawl._d = { S: function () { return S; }, begin: begin, update: update, power: power, zap: zap, shock: shock, press: press, startWave: startWave };
  }
  var MANUAL = [
    ['Alien Invasion', '<p>The Earth is a flat disc floating in space. A mother ship has arrived and is dropping alien pods on it. Three superpowers are left to defend it: the <b>United States</b>, <b>Russia</b> and <b>China</b>.</p><p>Win by bringing down the mother ship. Lose if all three countries fall.</p>'],
    ['Pick a country', '<p>Tap a country on the disc, tap its button under the screen, or press left and right on the controller. The glowing ring shows who is selected.</p><p>Each country has 8 hit points. Aliens walk to the nearest country and attack it.</p>'],
    ['Two buttons, one job each', '<p><b>A</b> zaps the alien nearest to your country. One shot, one job.</p><p><b>B</b> sends out a shock wave that stuns and pushes back every alien near your country.</p>'],
    ['Superpowers: A + B', '<p>Press <b>A and B together</b> and the selected country unleashes its superpower, then recharges for 14 seconds.</p><ul><li><b>USA: Orbital Laser.</b> A beam from space sweeps across the disc and burns everything it touches.</li><li><b>China: Drone Swarm.</b> Nine drones hunt down aliens anywhere on the disc.</li><li><b>Russia: Missile Barrage.</b> Seven missiles strike random aliens with splash damage.</li></ul>'],
    ['The mother ship', '<p>In wave 4 the mother ship parks overhead. Use A to chip at it and the superpowers to hurt it badly. Lasers, drones and missiles all hit it once the aliens on the ground are gone.</p>']
  ];
  root.G7Brawl = { mount: mount, stop: stop, manual: MANUAL, pad: { dpad: 'Left and right: pick a country', a: 'Zap the nearest alien', b: 'Shock wave around your country', both: 'A + B together: the country’s superpower' } };
})(window);
