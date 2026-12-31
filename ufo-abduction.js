/* UFO Abduction: a cartridge game for the Rabbit Hole TV console. You fly the saucer over a moonlit farm and beam up livestock.
   Abduct 12 animals in 60 seconds. Dodge military jets and farm-gun flashes, and watch your beam energy. window.UfoGame = { mount(screenEl, ctlEl), stop() }. */
(function (root) {
  'use strict';
  var W = 480, H = 360, GY = 296, QUOTA = 12, TIME = 60, UY = 66, INK = '#1b1f33';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Outerworldly', route: 'ufoabduct', cabBlurb: 'Fly the saucer over the farm and beam up 12 animals in 60 seconds. Dodge the jets.', blurb: 'A Rabbit Hole TV cartridge: blow on it, slot it in, then beam up 12 farm animals in 60 seconds while dodging jets.', icon: '' });
  var timers = { raf: 0, keys: null, keysUp: null };
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } if (timers.keysUp) { window.removeEventListener('keyup', timers.keysUp); timers.keysUp = null; } }
  function mount(host, ctl) {
    stop();
    host.innerHTML = '<canvas class="ua-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none"></canvas><div class="ua-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:0 4% 3%;text-align:center;color:#fff;font:600 clamp(9px,2vw,13px)/1.35 \'IBM Plex Mono\',monospace"><p data-t style="position:absolute;left:4%;right:4%;bottom:15%;margin:0;text-shadow:0 1px 2px #000,0 0 6px #000"></p><button type="button" class="btn" data-go style="background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800;min-height:36px;font-size:clamp(11px,2.2vw,15px);padding:6px 16px">Start abducting</button></div>';
    ctl.innerHTML = '<span class="rh-note" style="margin:0">Use the controller: D-pad flies up, down, left and right. Tap A (or click the screen) to beam. Tap B to dash through danger. (Keyboard: arrows, Space, Shift.)</span>';
    var cv = host.querySelector('.ua-cv'), tx = host.querySelector('[data-t]'), go = host.querySelector('[data-go]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = null, K = { l: 0, r: 0, u: 0, d: 0, f: 0, b: 0, bp: 0, fp: 0 }, P = null, last = 0, stars = [], i;
    for (i = 0; i < 70; i++) { stars.push([Math.random() * W, Math.random() * 200, Math.random() * 1.3 + .3]); }
    function critter(kind, x) { return { k: kind, x: x, y: GY, vx: (Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 14), lift: 0, up: false, gone: 0, ph: Math.random() * 6 }; }
    function fresh() {
      var an = [], n; for (n = 0; n < 7; n++) { an.push(critter(n % 3 === 1 ? 'sheep' : 'cow', 30 + Math.random() * (W - 60))); }
      return { ph: 'brief', t: TIME, ux: W / 2, uy: UY, fdir: 1, dashT: 0, dashCd: 0, dvx: 0, dvy: 0, beamT: 0, en: 100, hp: 3, inv: 0, got: 0, score: 0, beam: false, an: an, jets: [], bul: [], jetT: 3, gunT: 4, spawnT: 2, fx: [], msg: '', msgT: 0 };
    }
    function begin() { S = fresh(); S.ph = 'play'; S.msg = 'Beam up the livestock!'; S.msgT = 2.5; tx.textContent = ''; go.style.display = 'none'; tx.style.display = 'none'; }
    function finish(win) { S.ph = win ? 'win' : 'lose'; S.beam = false; tx.style.display = ''; go.style.display = ''; go.textContent = 'Play again'; tx.textContent = win ? 'Mission complete! ' + S.got + ' animals beamed aboard. Earth will never know.' : (S.hp <= 0 ? 'Shot down! The mothership is not pleased.' : 'Time is up with ' + S.got + ' of ' + QUOTA + ' abducted.'); }
    function beamHalf(y) { return 10 + (y - (S ? S.uy : UY)) * .13; }
    function update(dt) {
      var s = S; if (s.ph !== 'play') { s.fx = s.fx.filter(function (f) { f.t -= dt; return f.t > 0; }); return; }
      s.t -= dt; s.inv = Math.max(0, s.inv - dt); s.msgT = Math.max(0, s.msgT - dt);
      var dir = (K.r ? 1 : 0) - (K.l ? 1 : 0), dv = (K.d ? 1 : 0) - (K.u ? 1 : 0);
      s.dashCd = Math.max(0, s.dashCd - dt); s.beamT = Math.max(0, s.beamT - dt);
      if (K.bp) { K.bp = 0; if (s.dashCd <= 0) { var dx = dir, dy = dv; if (P && P.x != null) { dx = Math.sign(P.x - s.ux); dy = Math.sign(P.y - s.uy); } if (!dx && !dy) { dx = s.fdir; } var m = Math.hypot(dx, dy) || 1; s.dvx = dx / m; s.dvy = dy / m; s.dashT = .28; s.dashCd = .9; s.inv = Math.max(s.inv, .32); s.fx.push({ x: s.ux, y: s.uy + 16, t: .5, txt: 'DASH' }); } }
      if (K.fp) { K.fp = 0; s.beamT = 1.1; }
      if (s.dashT > 0) { s.dashT -= dt; s.ux += s.dvx * 560 * dt; s.uy += s.dvy * 560 * dt; if (!(s.dashT > 0)) { s.dashT = 0; } }
      else if (P) { var ddx = P.x - s.ux, ddy = P.y - s.uy; s.ux += Math.max(-230 * dt, Math.min(230 * dt, ddx)); s.uy += Math.max(-200 * dt, Math.min(200 * dt, ddy)); }
      else { s.ux += dir * 230 * dt; s.uy += dv * 200 * dt; }
      if (dir) { s.fdir = dir; }
      s.ux = Math.max(26, Math.min(W - 26, s.ux)); s.uy = Math.max(36, Math.min(210, s.uy));
      var wantBeam = !!(K.f || P || s.beamT > 0); s.beam = wantBeam && s.en > 0;
      if (s.beam) { s.en = Math.max(0, s.en - 22 * dt); } else { s.en = Math.min(100, s.en + (wantBeam ? 6 : 20) * dt); }
      s.an.forEach(function (a) {
        a.ph += dt * 4; var inB = s.beam && Math.abs(a.x - s.ux) < beamHalf(GY) + 6 && !a.gone;
        if (inB) { a.up = true; a.lift += dt * (a.k === 'sheep' ? 1.15 : .9); } else if (a.up) { a.lift -= dt * 1.3; if (a.lift <= 0) { a.lift = 0; a.up = false; } }
        if (!a.up) { a.x += a.vx * dt; if (a.x < 16 || a.x > W - 16) { a.vx = -a.vx; a.x = Math.max(16, Math.min(W - 16, a.x)); } }
        a.y = GY - (GY - s.uy - 12) * Math.min(1, a.lift);
        if (a.lift >= 1 && !a.gone) { a.gone = 1; s.got++; s.score += 100; s.fx.push({ x: a.x, y: s.uy + 10, t: .6, txt: '+1' }); }
      });
      s.an = s.an.filter(function (a) { return !a.gone; });
      s.spawnT -= dt; if (s.spawnT <= 0 && s.an.length < 8) { s.an.push(critter(Math.random() < .35 ? 'sheep' : 'cow', Math.random() < .5 ? 12 : W - 12)); s.spawnT = 1.6 + Math.random(); } else if (s.spawnT <= 0) { s.spawnT = 1; }
      var el = TIME - s.t, rate = 1 + el / 40;
      s.jetT -= dt * rate; if (s.jetT <= 0) { var fromL = Math.random() < .5; s.jets.push({ x: fromL ? -30 : W + 30, y: 45 + Math.random() * 70, v: (fromL ? 1 : -1) * (120 + Math.random() * 60) }); s.jetT = 3.4 + Math.random() * 2; }
      s.jets.forEach(function (j) { j.x += j.v * dt; if (s.inv <= 0 && Math.abs(j.x - s.ux) < 26 && Math.abs(j.y - s.uy) < 20) { hit(); } });
      s.jets = s.jets.filter(function (j) { return j.x > -60 && j.x < W + 60; });
      s.gunT -= dt * rate; if (s.gunT <= 0) { var gx = 60 + Math.random() * (W - 120); s.bul.push({ x: gx, y: GY - 10, vx: (s.ux - gx) / 1.4, vy: -(GY - s.uy) / 1.4 }); s.gunT = 5 + Math.random() * 3; }
      s.bul.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; if (s.inv <= 0 && Math.hypot(b.x - s.ux, b.y - s.uy) < 16) { b.y = -99; hit(); } });
      s.bul = s.bul.filter(function (b) { return b.y > 0; });
      s.fx = s.fx.filter(function (f) { f.t -= dt; f.y -= 20 * dt; return f.t > 0; });
      if (s.got >= QUOTA) { finish(true); } else if (s.hp <= 0 || s.t <= 0) { s.t = Math.max(0, s.t); finish(false); }
    }
    function hit() { S.hp--; S.inv = 1.4; S.en = Math.max(0, S.en - 20); S.msg = 'Hit! Keep clear of jets and flashes.'; S.msgT = 1.6; }
    function critterDraw(a) {
      var x = a.x, y = a.y, w = Math.sin(a.ph) * 1, f = a.vx < 0 ? -1 : 1; c.save(); c.translate(x, y); c.scale(f, 1); if (a.up) { c.rotate(Math.sin(a.ph * 2) * .15); }
      if (a.k === 'cow') { c.fillStyle = '#fff'; c.fillRect(-11, -16, 22, 11); c.fillRect(8, -20, 9, 8); c.fillStyle = '#222'; c.fillRect(-6, -15, 6, 5); c.fillRect(2, -11, 5, 4); c.fillRect(14, -20, 3, 3); c.fillStyle = '#e8a0a0'; c.fillRect(14, -14, 3, 2); c.fillStyle = '#fff'; c.fillRect(-9, -5, 3, 7 + w); c.fillRect(5, -5, 3, 7 - w); }
      else { c.fillStyle = '#f1eee0'; [[-6, -11], [0, -14], [6, -11], [-3, -8], [3, -8]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); }); c.fillStyle = '#333'; c.fillRect(8, -14, 6, 6); c.fillRect(-6, -5, 2, 6 + w); c.fillRect(5, -5, 2, 6 - w); }
      c.restore();
    }
    function orb(x, y, r, a) {
      var g = c.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(.25, 'rgba(120,235,255,' + a * .9 + ')'); g.addColorStop(.6, 'rgba(60,140,255,' + a * .35 + ')'); g.addColorStop(1, 'rgba(60,140,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 2.6, 0, 7); c.fill();
    }
    function orbs(s) {
      var t = performance.now() / 1000, n = Math.max(0, s.hp);
      if (n > 0) { c.save(); c.globalAlpha = .12 + .06 * Math.sin(t * 5); c.strokeStyle = '#7fe3ff'; c.lineWidth = 2; c.beginPath(); c.ellipse(s.ux, s.uy + 1, 36, 21, 0, 0, 7); c.stroke(); c.restore(); }
      for (var k = 0; k < n; k++) { var a = t * 2.2 + k * 6.2832 / n; orb(s.ux + Math.cos(a) * 36, s.uy + 1 + Math.sin(a) * 18, 4 + Math.sin(t * 6 + k) * .8, .95); }
    }
    function draw() {
      var s = S, g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#050a24'); g.addColorStop(1, '#2a3b78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; stars.forEach(function (t) { c.globalAlpha = .4 + .5 * Math.abs(Math.sin(t[0] + (s.t || 0))); c.fillRect(t[0], t[1], t[2], t[2]); }); c.globalAlpha = 1;
      c.fillStyle = '#f3efd2'; c.beginPath(); c.arc(410, 56, 20, 0, 7); c.fill(); c.fillStyle = '#e2ddba'; c.beginPath(); c.arc(404, 52, 4, 0, 7); c.arc(416, 62, 3, 0, 7); c.fill();
      c.fillStyle = '#16264f'; c.beginPath(); c.moveTo(0, GY - 20); c.quadraticCurveTo(110, GY - 70, 230, GY - 22); c.quadraticCurveTo(340, GY - 60, W, GY - 18); c.lineTo(W, GY); c.lineTo(0, GY); c.fill();
      c.fillStyle = '#7a2a22'; c.fillRect(40, GY - 40, 46, 40); c.fillStyle = '#5a1c17'; c.beginPath(); c.moveTo(34, GY - 40); c.lineTo(63, GY - 62); c.lineTo(92, GY - 40); c.fill(); c.fillStyle = '#f4efe1'; c.fillRect(54, GY - 24, 18, 24);
      c.fillStyle = '#1f5a34'; c.fillRect(0, GY, W, H - GY); c.fillStyle = '#17482a'; c.fillRect(0, GY, W, 6); c.fillStyle = '#8a6a3c'; for (i = 0; i < 12; i++) { c.fillRect(20 + i * 40, GY + 8, 3, 12); } c.fillRect(0, GY + 12, W, 2);
      if (s.beam) { var bg = c.createLinearGradient(0, s.uy, 0, GY); bg.addColorStop(0, 'rgba(180,255,170,.7)'); bg.addColorStop(1, 'rgba(180,255,170,.18)'); c.fillStyle = bg; c.beginPath(); c.moveTo(s.ux - 10, s.uy + 10); c.lineTo(s.ux + 10, s.uy + 10); c.lineTo(s.ux + beamHalf(GY), GY); c.lineTo(s.ux - beamHalf(GY), GY); c.fill(); }
      s.an.forEach(critterDraw);
      s.jets.forEach(function (j) { c.save(); c.translate(j.x, j.y); c.scale(j.v > 0 ? 1 : -1, 1); c.fillStyle = '#9aa3b5'; c.beginPath(); c.moveTo(22, 0); c.lineTo(-14, -6); c.lineTo(-20, -14); c.lineTo(-22, -2); c.lineTo(-14, 6); c.closePath(); c.fill(); c.fillStyle = '#4a5370'; c.fillRect(-4, -9, 10, 4); c.fillStyle = '#ff8a3c'; c.fillRect(-28, -3, 8, 3); c.restore(); });
      s.bul.forEach(function (b) { c.fillStyle = '#ffe36a'; c.beginPath(); c.arc(b.x, b.y, 3, 0, 7); c.fill(); });
      if (!(s.inv > 0 && Math.floor(s.inv * 10) % 2)) { var ux = s.ux, uy = s.uy; c.fillStyle = '#9ad7ff'; c.beginPath(); c.ellipse(ux, uy - 4, 12, 11, 0, Math.PI, 0); c.fill(); c.fillStyle = '#b8c0d4'; c.beginPath(); c.ellipse(ux, uy + 4, 28, 9, 0, 0, 7); c.fill(); c.fillStyle = '#7d869e'; c.beginPath(); c.ellipse(ux, uy + 8, 22, 5, 0, 0, Math.PI); c.fill(); for (i = -2; i <= 2; i++) { c.fillStyle = (Math.floor((s.t || 0) * 6) + i) % 2 ? '#ffd34a' : '#ff6a5e'; c.beginPath(); c.arc(ux + i * 10, uy + 5, 2.2, 0, 7); c.fill(); } }
      if (s.dashT > 0) { c.globalAlpha = .35; c.fillStyle = '#9ad7ff'; for (i = 1; i < 5; i++) { c.beginPath(); c.ellipse(s.ux - s.dvx * i * 14, s.uy - s.dvy * i * 14 + 4, 26 - i * 3, 8, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
      orbs(s);
      s.fx.forEach(function (f) { c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = '#ffe36a'; c.font = '700 14px monospace'; c.textAlign = 'center'; c.fillText(f.txt, f.x, f.y); c.globalAlpha = 1; });
      c.fillStyle = 'rgba(5,8,24,.7)'; c.fillRect(0, 0, W, 22); c.textBaseline = 'middle'; c.font = '700 11px monospace'; c.textAlign = 'left'; c.fillStyle = '#ffd34a'; c.fillText('TIME ' + Math.ceil(Math.max(0, s.t)), 8, 11); c.fillStyle = '#fff'; c.fillText('ABDUCTED ' + s.got + '/' + QUOTA, 90, 11);
      c.fillStyle = '#8fe6ff'; c.fillText('SHIELD', 224, 11); for (i = 0; i < 3; i++) { if (i < s.hp) { orb(286 + i * 17, 11, 4 + Math.sin(performance.now() / 160 + i * 2) * .9, 1); } else { c.strokeStyle = 'rgba(143,230,255,.35)'; c.lineWidth = 1; c.beginPath(); c.arc(286 + i * 17, 11, 4, 0, 7); c.stroke(); } } c.fillStyle = '#26324f'; c.fillRect(340, 6, 80, 9); c.fillStyle = s.en < 25 ? '#ff7a6e' : '#7cd66b'; c.fillRect(340, 6, 80 * s.en / 100, 9); c.fillStyle = '#fff'; c.font = '600 8px monospace'; c.fillText('BEAM', 425, 11); c.fillStyle = s.dashCd > 0 ? '#556' : '#ffd34a'; c.beginPath(); c.arc(469, 11, 4, 0, 7); c.fill(); c.font = '700 7px monospace'; c.fillStyle = '#10142a'; c.fillText('B', 469, 11); 
      if (s.msgT > 0) { c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '700 11px monospace'; c.fillText(s.msg, W / 2, 36); }
      if (s.ph === 'brief') { c.fillStyle = 'rgba(5,8,24,.86)'; c.fillRect(0, 24, W, 294); c.textAlign = 'center'; c.fillStyle = '#7cd66b'; c.font = '700 22px "Special Elite","Courier New",monospace'; c.fillText('OUTERWORLDLY', W / 2, 58); c.font = '600 10px monospace'; c.fillStyle = '#cfe0ff';
        ['Fly the saucer over the farm. Hold the beam to lift cows and sheep.', 'Abduct 12 animals in 60 seconds.', '', 'Dodge the military jets and the farmer’s warning flashes.', 'Shield orbs absorb hits. The beam drains energy, then recharges.', '', 'Arrows fly in all four directions: dodge the jets up or down. Tap A, Space or click to beam. Tap B to dash.'].forEach(function (l, n) { c.fillText(l, W / 2, 100 + n * 20); }); }
      if (s.ph === 'win' || s.ph === 'lose') { c.fillStyle = 'rgba(5,8,24,.7)'; c.fillRect(0, 24, W, 294); c.textAlign = 'center'; c.fillStyle = s.ph === 'win' ? '#7cd66b' : '#ff7a6e'; c.font = '700 22px "Special Elite","Courier New",monospace'; c.fillText(s.ph === 'win' ? 'MISSION COMPLETE' : 'MISSION FAILED', W / 2, 150); c.fillStyle = '#fff'; c.font = '600 11px monospace'; c.fillText('Score ' + s.score + ' · ' + s.got + ' of ' + QUOTA, W / 2, 176); }
      c.textBaseline = 'alphabetic';
    }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); draw(); } catch (e) { } timers.raf = requestAnimationFrame(frame); }
    S = fresh(); tx.textContent = 'Cartridge loaded. Ready when you are.'; go.addEventListener('click', begin);
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    cv.addEventListener('pointerdown', function (e) { var q = pt(e); P = { x: q.x, y: q.y }; S.beamT = 1.1; });
    cv.addEventListener('pointermove', function (e) { if (P) { var q = pt(e); P.x = q.x; P.y = q.y; } }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { P = null; }); });
    timers.keys = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 1; e.preventDefault(); } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.u = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.d = 1; e.preventDefault(); } else if (k === ' ' || k === 'Enter' || k === 'GamepadA') { if (!K.f) { K.fp = 1; } K.f = 1; e.preventDefault(); } else if (k === 'GamepadB' || k === 'Shift' || k === 'b' || k === 'B') { if (!K.b) { K.bp = 1; } K.b = 1; e.preventDefault(); } };
    timers.keysUp = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 0; } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.u = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.d = 0; } else if (k === ' ' || k === 'Enter' || k === 'GamepadA') { K.f = 0; } else if (k === 'GamepadB' || k === 'Shift' || k === 'b' || k === 'B') { K.b = 0; } };
    window.addEventListener('keydown', timers.keys); window.addEventListener('keyup', timers.keysUp);
    draw(); timers.raf = requestAnimationFrame(frame);
    root.UfoGame._d = { S: function () { return S; }, begin: begin, update: update, K: K };
  }
  root.UfoGame = { mount: mount, stop: stop, pad: { dpad: 'Fly in any direction', a: 'Tap to beam up animals', b: 'Tap to dash (brief shield)' } };
})(window);
