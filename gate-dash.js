/* Gate Dash: an airport sprint on the News Travel compact disc (#gatedash).
   The agent runs down the terminal, switching between three lanes to dodge luggage carts, crowds and wet floors,
   collecting a passport and a boarding pass for the check-in desk, security and the gate before boarding closes. */
(function (root) {
  'use strict';
  var W = 480, H = 300, INK = '#1b1f33', SUN = '#ffd34a', LANES = [168, 212, 256], LEN = 3800, TIME = 62;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Gate Dash', route: 'gatedash', blurb: 'Sprint through the airport: dodge luggage carts and crowds, grab your passport and boarding pass and reach the gate before it closes.', icon: '' });
  var CP = [{ x: 1000, k: 'Check-in desk', need: ['board'] }, { x: 2000, k: 'Security', need: ['pass', 'board'] }, { x: 3050, k: 'Gate agent', need: ['pass', 'board'] }];
  var NAMEOF = { pass: 'passport', board: 'boarding pass' };
  var CSS = '.gd-stage{position:relative;max-width:760px;border:3px solid ' + INK + ';line-height:0;background:#cfd8e3}.gd-cv{width:100%;height:auto;aspect-ratio:8/5;display:block;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.gd-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.82);color:#fff;padding:14px;line-height:1.4}.gd-ov[hidden]{display:none}.gd-ov h2{margin:0;font:700 26px "Special Elite","Courier New",monospace}.gd-ov p{margin:0;max-width:430px;font-size:14px}.gd-ov .btn{align-self:center}' +
    '.gd-bar{display:flex;gap:8px;max-width:760px;margin:10px 0}.gd-bar .btn{flex:1;font-size:20px;padding:14px 0;touch-action:none;user-select:none;-webkit-user-select:none}.gd-say{max-width:760px;min-height:22px;font:600 13px "IBM Plex Mono",monospace;margin:4px 0}.gd-how{max-width:760px;font-size:14px}.gd-how h3{margin:14px 0 4px}.gd-how li{margin:3px 0}main[data-view="gatedash"] h1::after{content:"Bonus Level"}';
  var raf = 0, onKey = null, onKeyUp = null;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (onKey) { window.removeEventListener('keydown', onKey); onKey = null; } if (onKeyUp) { window.removeEventListener('keyup', onKeyUp); onKeyUp = null; } }
  function html() {
    return '<a class="crumb" href="#news">&larr; News</a><h1>Gate Dash</h1><p class="sub">Your flight boards in ' + TIME + ' seconds. Run the terminal, grab your documents and make the gate.</p>' +
      '<section class="gdgame"><div class="gd-stage"><canvas class="gd-cv" aria-label="Gate Dash airport running game. Use the arrow keys or WASD, the buttons, or drag on the screen to move your agent anywhere."></canvas>' +
      '<div class="gd-ov" data-ov><h2>Gate Dash</h2><p>Move anywhere in the terminal to dodge carts and crowds. Collect your passport and boarding pass so the check-in desk, security and the gate let you straight through. Reach Gate 12 before it closes.</p><button class="btn" type="button" data-go>Start running</button></div></div>' +
      '<div class="gd-bar"><button class="btn alt" type="button" data-k="l" aria-label="Slow down">&#9664;</button><button class="btn alt" type="button" data-k="u" aria-label="Move up">&#9650;</button><button class="btn alt" type="button" data-k="d" aria-label="Move down">&#9660;</button><button class="btn alt" type="button" data-k="r" aria-label="Speed up">&#9654;</button></div><p class="gd-say" aria-live="polite" data-say></p>' +
      '<div class="gd-how"><h3>How to play</h3><ol><li><b>Move anywhere</b>: arrow keys or WASD (left slows you down, right speeds you up), the four buttons, or press and drag on the screen and your agent follows your finger.</li>' +
      '<li><b>Dodge</b> luggage carts, crowds and wet-floor signs. A hit slows you for a moment.</li><li><b>Grab</b> your <b>boarding pass</b> before the check-in desk, and your <b>passport</b> before security. Miss one and the queue costs you 4 seconds.</li>' +
      '<li><b>Coffee</b> and the <b>moving walkway</b> arrows give you a speed boost.</li><li>Reach the gate before the clock hits zero.</li></ol></div></section>';
  }
  function mount(k, el) {
    stop(); if (k !== 'gatedash') { return; }
    if (!document.getElementById('gd-css')) { var st = document.createElement('style'); st.id = 'gd-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.gd-cv'); if (!cv) { return; }
    var ov = el.querySelector('[data-ov]'), sayEl = el.querySelector('[data-say]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = null, last = 0, K = { u: 0, d: 0, l: 0, r: 0 }, P = null;
    function say(m) { if (sayEl) { sayEl.textContent = m; } }
    function fresh() {
      var sd = (Math.random() * 1e9) | 0; function rnd() { sd = (sd + 0x6D2B79F5) | 0; var t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
      var s = { phase: 'ready', t: 0, x: 40, lane: 1, ly: LANES[1], v: 0, boost: 0, slow: 0, inv: 0, queue: 0, queueMsg: '', cpDone: 0, has: { pass: false, board: false }, time: TIME, obs: [], items: [], walks: [], flash: 0, hits: 0, delays: 0, rnd: rnd };
      var x, types = ['cart', 'crowd', 'wet', 'cart', 'crowd'];
      for (x = 260; x < LEN - 200; x += 120 + rnd() * 90) { if (Math.abs(x - 1000) < 90 || Math.abs(x - 2000) < 90 || Math.abs(x - 3050) < 90) { continue; } var n = rnd() < .3 ? 2 : 1, used = {}; for (var j = 0; j < n; j++) { var ln = Math.floor(rnd() * 3); if (used[ln]) { continue; } used[ln] = 1; s.obs.push({ x: x + j * 12, lane: ln, k: types[Math.floor(rnd() * types.length)], inv: 0 }); } }
      s.items.push({ x: 520 + rnd() * 120, lane: Math.floor(rnd() * 3), k: 'board', got: false }); s.items.push({ x: 1380 + rnd() * 160, lane: Math.floor(rnd() * 3), k: 'pass', got: false });
      for (x = 620; x < LEN - 400; x += 330 + rnd() * 160) { s.items.push({ x: x, lane: Math.floor(rnd() * 3), k: 'coffee', got: false }); }
      for (x = 400; x < LEN - 500; x += 700 + rnd() * 300) { s.walks.push({ x: x, lane: Math.floor(rnd() * 3), w: 220 }); }
      // keep items off obstacles
      s.items.forEach(function (it) { s.obs = s.obs.filter(function (o) { return !(o.lane === it.lane && Math.abs(o.x - it.x) < 40); }); });
      return s;
    }
    function begin() { S = fresh(); S.phase = 'intro'; ov.hidden = true; say('Boarding closes in ' + TIME + ' seconds.'); }
    function lane(d) { if (!S || (S.phase !== 'play' && S.phase !== 'intro')) { return; } S.ly = Math.max(150, Math.min(270, S.ly + d * 44)); }
    function finish(won) {
      ov.hidden = false; var left = Math.max(0, S.time);
      var stars = !won ? 0 : left > 20 ? 3 : left > 8 ? 2 : 1;
      ov.innerHTML = won ? '<h2>BOARDED!</h2><p>You made Gate 12 with ' + left.toFixed(0) + ' seconds to spare. ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + ' (' + S.hits + ' hit' + (S.hits === 1 ? '' : 's') + ', ' + S.delays + ' queue delay' + (S.delays === 1 ? '' : 's') + ')</p><button class="btn" type="button" data-go>Run again</button>'
        : '<h2>GATE CLOSED</h2><p>The plane left without you. You reached ' + Math.round(S.x / LEN * 100) + '% of the terminal. Grab your documents early and dodge the carts.</p><button class="btn" type="button" data-go>Try again</button>';
      var g = ov.querySelector('[data-go]'); if (g) { g.addEventListener('click', begin); }
    }
    function update(dt) {
      if (!S) { return; } S.t += dt; if (S.flash > 0) { S.flash = Math.max(0, S.flash - dt * 3); }
      var my = (K.d - K.u) * 130, ax = K.r - K.l; if (P) { my = Math.max(-130, Math.min(130, (P.y - S.ly) * 8)); ax = P.x > 160 ? 1 : P.x < 90 ? -1 : 0; } S.ax = ax; S.ly = Math.max(150, Math.min(270, S.ly + my * dt));
      if (S.phase === 'intro') { if (S.t > 1.2) { S.phase = 'play'; S.t = 0; say('Go go go!'); } return; }
      if (S.phase !== 'play') { return; }
      S.time -= dt; if (S.time <= 0) { S.time = 0; S.phase = 'lost'; setTimeout(function () { if (S && S.phase === 'lost') { finish(false); } }, 500); return; }
      if (S.boost > 0) { S.boost -= dt; } if (S.slow > 0) { S.slow -= dt; } if (S.inv > 0) { S.inv -= dt; }
      if (S.queue > 0) { S.queue -= dt; S.v = 0; if (S.queue <= 0) { say('Cleared. Run!'); } return; }
      var vt = 98 + (S.ax || 0) * 38; if (S.boost > 0) { vt += 52; } S.walks.forEach(function (w) { if (Math.abs(LANES[w.lane] - S.ly) < 16 && S.x > w.x && S.x < w.x + w.w) { vt += 45; } }); if (S.slow > 0) { vt = 34; }
      S.v += (vt - S.v) * Math.min(1, dt * 6); S.x += S.v * dt;
      S.obs.forEach(function (o) { if (Math.abs(LANES[o.lane] - S.ly) < 18 && Math.abs(o.x - S.x) < 22 && S.inv <= 0) { S.slow = 1.1; S.inv = 1.3; S.hits++; S.flash = .5; say(o.k === 'cart' ? 'Bam! A luggage cart.' : o.k === 'crowd' ? 'Excuse me! A crowd.' : 'Whoa, a wet floor!'); } });
      S.items.forEach(function (it) { if (!it.got && Math.abs(LANES[it.lane] - S.ly) < 24 && Math.abs(it.x - S.x) < 22) { it.got = true; if (it.k === 'coffee') { S.boost = 3; say('Coffee boost!'); } else { S.has[it.k] = true; say('Got your ' + NAMEOF[it.k] + '!'); } } });
      var cp = CP[S.cpDone]; if (cp && S.x >= cp.x) {
        var miss = cp.need.filter(function (n) { return !S.has[n]; }); S.cpDone++;
        if (miss.length) { S.queue = 4; S.delays++; miss.forEach(function (n) { S.has[n] = true; }); S.queueMsg = cp.k + ': no ' + miss.map(function (n) { return NAMEOF[n]; }).join(' or ') + '! Reprinting...'; say(S.queueMsg); }
        else { S.queue = .8; S.queueMsg = cp.k + ': all good!'; say(S.queueMsg); }
      }
      if (S.x >= LEN) { S.phase = 'won'; setTimeout(function () { if (S && S.phase === 'won') { finish(true); } }, 600); }
    }
    /* ---- drawing ---- */
    function person(x, y, col, hair, s) { c.fillStyle = col; c.fillRect(x - 6 * s, y - 28 * s, 12 * s, 18 * s); c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(x, y - 33 * s, 5.5 * s, 0, 7); c.fill(); c.fillStyle = hair; c.fillRect(x - 5.5 * s, y - 39 * s, 11 * s, 4 * s); c.fillStyle = '#2a2e45'; c.fillRect(x - 5 * s, y - 10 * s, 4 * s, 10 * s); c.fillRect(x + 1 * s, y - 10 * s, 4 * s, 10 * s); }
    function agent(x, y, run, blink) {
      var sw = Math.sin(run * 14) * 5;
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + 2, 14, 4, 0, 0, 7); c.fill();
      c.fillStyle = '#2a2e45'; c.fillRect(x - 5 + sw * .5, y - 12, 4, 12); c.fillRect(x + 1 - sw * .5, y - 12, 4, 12);
      c.fillStyle = '#1b1f33'; c.fillRect(x - 7, y - 30, 14, 20); c.fillStyle = '#fff'; c.fillRect(x - 2, y - 30, 4, 10); c.fillStyle = '#e5322d'; c.fillRect(x - 1, y - 28, 2, 8);
      c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(x, y - 36, 6, 0, 7); c.fill(); c.fillStyle = '#3a2a1a'; c.fillRect(x - 6, y - 43, 12, 4); c.fillStyle = '#000'; c.fillRect(x - 1, y - 38, 8, 3);
      c.fillStyle = '#9a6a3a'; c.fillRect(x - 22, y - 16, 12, 16); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(x - 22, y - 16, 12, 16); c.fillStyle = '#111'; c.beginPath(); c.arc(x - 19, y + 1, 2.4, 0, 7); c.arc(x - 13, y + 1, 2.4, 0, 7); c.fill();
      c.strokeStyle = '#1b1f33'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, y - 24); c.lineTo(x - 12 + sw * .3, y - 17); c.stroke();
    }
    function draw() {
      if (!S) { S = fresh(); } var cx = S.x - 120;
      var g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, '#dfe6ee'); g.addColorStop(1, '#c7d2df'); c.fillStyle = g; c.fillRect(0, 0, W, 150);
      // windows with planes
      for (var wx = -((cx * .5) % 150); wx < W; wx += 150) { c.fillStyle = '#9fd4e6'; c.fillRect(wx + 12, 22, 110, 70); c.fillStyle = '#fff'; c.fillRect(wx + 66, 22, 3, 70); c.fillStyle = '#eef3f7'; c.beginPath(); c.moveTo(wx + 28, 66); c.lineTo(wx + 74, 60); c.lineTo(wx + 100, 50); c.lineTo(wx + 78, 68); c.fill(); c.fillStyle = '#c33'; c.fillRect(wx + 90, 50, 6, 6); }
      c.fillStyle = '#b5c0cf'; c.fillRect(0, 132, W, 18);
      c.fillStyle = '#e8e3d6'; c.fillRect(0, 150, W, H - 150); for (var fx = -(cx % 60); fx < W; fx += 60) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(fx, 150, 30, H - 150); }
      c.fillStyle = 'rgba(0,0,0,.08)'; [190, 234].forEach(function (ly) { c.fillRect(0, ly, W, 1.5); });
      S.walks.forEach(function (w) { var sx = w.x - cx; if (sx > -w.w && sx < W) { var y = LANES[w.lane]; c.fillStyle = '#6e7a8a'; c.fillRect(sx, y - 18, w.w, 24); c.fillStyle = '#ffd34a'; for (var a = 0; a < w.w; a += 26) { c.beginPath(); c.moveTo(sx + a + (S.t * 40) % 26, y - 12); c.lineTo(sx + a + 12 + (S.t * 40) % 26, y - 6); c.lineTo(sx + a + (S.t * 40) % 26, y); c.fill(); } } });
      // checkpoints
      CP.forEach(function (p, i) { var sx = p.x - cx; if (sx < -80 || sx > W + 80) { return; }
        c.fillStyle = '#4a5878'; c.fillRect(sx - 6, 110, 12, 150); c.fillStyle = INK; c.fillRect(sx - 40, 88, 80, 22); c.fillStyle = SUN; c.font = '700 10px monospace'; c.textAlign = 'center'; c.fillText(i === 2 ? 'GATE 12' : p.k.toUpperCase(), sx, 103);
        if (i === 1) { c.strokeStyle = '#8fa0b8'; c.lineWidth = 4; c.strokeRect(sx - 20, 120, 40, 130); }
        c.fillStyle = S.cpDone > i ? '#3ddc84' : '#e5322d'; c.beginPath(); c.arc(sx, 118, 4, 0, 7); c.fill(); });
      var items = S.items.slice();
      S.obs.forEach(function (o) { var sx = o.x - cx; if (sx < -60 || sx > W + 60) { return; } var y = LANES[o.lane];
        if (o.k === 'cart') { c.fillStyle = '#9aa4b4'; c.fillRect(sx - 20, y - 26, 40, 22); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(sx - 20, y - 26, 40, 22); c.fillStyle = '#e5322d'; c.fillRect(sx - 14, y - 40, 14, 14); c.fillStyle = '#2aa7a0'; c.fillRect(sx + 2, y - 36, 14, 10); c.fillStyle = INK; c.beginPath(); c.arc(sx - 12, y - 2, 4, 0, 7); c.arc(sx + 12, y - 2, 4, 0, 7); c.fill(); }
        else if (o.k === 'crowd') { person(sx - 12, y, '#c0504d', '#222', 1); person(sx, y + 2, '#4f81bd', '#842', 1.05); person(sx + 13, y, '#9bbb59', '#aaa', .95); }
        else { c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(sx, y - 28); c.lineTo(sx + 14, y); c.lineTo(sx - 14, y); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.fillStyle = INK; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('!', sx, y - 6); }
      });
      items.forEach(function (it) { if (it.got) { return; } var sx = it.x - cx; if (sx < -30 || sx > W + 30) { return; } var y = LANES[it.lane] - 22 + Math.sin(S.t * 5 + it.x) * 3; c.save(); c.translate(sx, y);
        if (it.k === 'pass') { c.fillStyle = '#1f4f8f'; c.fillRect(-8, -11, 16, 22); c.strokeStyle = SUN; c.lineWidth = 1.5; c.strokeRect(-8, -11, 16, 22); c.fillStyle = SUN; c.beginPath(); c.arc(0, -2, 4, 0, 7); c.fill(); }
        else if (it.k === 'board') { c.fillStyle = '#fff'; c.fillRect(-12, -8, 24, 16); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-12, -8, 24, 16); c.fillStyle = '#e5322d'; c.fillRect(-12, -8, 7, 16); c.fillStyle = INK; c.fillRect(-2, -4, 12, 2); c.fillRect(-2, 1, 8, 2); }
        else { c.fillStyle = '#fff'; c.fillRect(-6, -6, 12, 14); c.strokeStyle = INK; c.lineWidth = 1.5; c.strokeRect(-6, -6, 12, 14); c.fillStyle = '#8a5a2b'; c.fillRect(-6, -2, 12, 5); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-3, -14 - (S.t * 8 % 4), 2, 5); }
        c.restore(); });
      var blink = S.inv > 0 && Math.floor(S.t * 14) % 2; if (!blink) { agent(120, S.ly, S.phase === 'play' && S.queue <= 0 ? S.t : 0); }
      if (S.boost > 0 || S.v > 120) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (var q = 0; q < 4; q++) { c.beginPath(); c.moveTo(80 - q * 14, S.ly - 8 - q * 7); c.lineTo(52 - q * 14, S.ly - 8 - q * 7); c.stroke(); } }
      if (S.queue > 0) { c.fillStyle = 'rgba(27,31,51,.85)'; c.fillRect(40, 20, W - 80, 30); c.fillStyle = '#fff'; c.font = '700 12px monospace'; c.textAlign = 'center'; c.fillText(S.queueMsg, W / 2, 40); }
      // HUD
      c.fillStyle = 'rgba(27,31,51,.82)'; c.fillRect(0, 0, W, 16); c.fillStyle = S.time < 12 ? '#ff7a6e' : '#fff'; c.font = '700 11px monospace'; c.textAlign = 'left'; c.fillText('BOARDING CLOSES ' + Math.ceil(S.time) + 's', 8, 12);
      c.fillStyle = S.has.board ? '#fff' : '#555a70'; c.fillRect(176, 3, 14, 10); c.fillStyle = S.has.pass ? '#4f8fe0' : '#555a70'; c.fillRect(196, 2, 9, 12);
      c.fillStyle = '#fff'; c.font = '700 8px monospace'; c.fillText('PASS', 210, 12);
      c.fillStyle = '#3a3f55'; c.fillRect(260, 5, 210, 6); c.fillStyle = SUN; c.fillRect(260, 5, 210 * Math.min(1, S.x / LEN), 6); CP.forEach(function (p) { c.fillStyle = '#fff'; c.fillRect(260 + 210 * p.x / LEN - 1, 3, 2, 10); }); c.fillStyle = '#fff'; c.fillRect(260 + 210 * Math.min(1, S.x / LEN) - 3, 2, 6, 12);
      if (S.flash > 0) { c.fillStyle = 'rgba(229,50,45,' + S.flash * .35 + ')'; c.fillRect(0, 16, W, H); }
    }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); draw(); } catch (e) { } raf = requestAnimationFrame(frame); }
    el.querySelectorAll('[data-k]').forEach(function (b) { var k = b.getAttribute('data-k'); b.addEventListener('pointerdown', function (e) { e.preventDefault(); K[k] = 1; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { K[k] = 0; }); }); });
    function pp(e) { var r = cv.getBoundingClientRect(); P = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    cv.addEventListener('pointerdown', function (e) { pp(e); }); cv.addEventListener('pointermove', function (e) { if (P) { pp(e); } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { P = null; }); });
    var KM = { ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd', ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r' };
    onKey = function (e) { if (KM[e.key]) { K[KM[e.key]] = 1; e.preventDefault(); } };
    onKeyUp = function (e) { if (KM[e.key]) { K[KM[e.key]] = 0; } };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    var go = el.querySelector('[data-go]'); if (go) { go.addEventListener('click', begin); }
    S = fresh(); draw(); root.GateDash._d = { S: function () { return S; }, begin: begin, update: update, lane: lane };
    raf = requestAnimationFrame(frame);
  }
  root.GateDash = { html: html, mount: mount };
})(window);
