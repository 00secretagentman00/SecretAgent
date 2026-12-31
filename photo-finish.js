/* Photo Finish: a top-down driving game on the Celebrity Gossip compact disc (#photofinish).
   The agent leaves a building, gets into the car and drives to the finish line. Yellow paparazzi vans chase and try to
   photograph the car whenever it is inside their camera range. Four gadgets, each with limited charges:
   blackout curtains (shield), oil slick, smoke, and high-powered speakers (shield + blast). One photo's worth of exposure ends the run. */
(function (root) {
  'use strict';
  var W = 360, H = 540, INK = '#1b1f33', CREAM = '#f3ebd3', SUN = '#ffd34a';
  var RX0 = 100, RX1 = 260, PY = 400, LEN = 3600, VMAX = 82, RANGE = 140;
  var SPAWNS = [[80, 'b'], [400, 'a'], [700, 'b'], [1050, 's'], [1350, 'b'], [1650, 'a'], [2000, 'b'], [2350, 's'], [2700, 'b'], [3000, 'a']];
  var TOOLS = { curtain: 2, oil: 3, smoke: 2, speaker: 2 };
  var NAMES = { curtain: 'Blackout curtains', oil: 'Oil slick', smoke: 'Smoke', speaker: 'High-powered speakers' };
  var CSS = '.pf-stage{position:relative;max-width:400px;border:3px solid ' + INK + ';line-height:0;background:#5fa65a}.pf-cv{width:100%;height:auto;aspect-ratio:2/3;display:block;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.pf-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.8);color:#fff;padding:14px;line-height:1.4}.pf-ov[hidden]{display:none}.pf-ov h2{margin:0;font:700 26px "Special Elite","Courier New",monospace}.pf-ov p{margin:0;max-width:300px;font-size:14px}' +
    '.pf-row{display:flex;gap:8px;flex-wrap:wrap;max-width:400px;margin:10px 0}.pf-steer{display:flex;gap:8px;max-width:400px;margin:10px 0 0}  .pf-steer .btn{flex:1;font-size:16px;padding:12px 0;touch-action:none;user-select:none}' +
    '.pf-tool{flex:1 1 calc(50% - 8px);display:flex;align-items:center;gap:8px;text-align:left;padding:10px;min-width:0}.pf-tool b{display:inline-flex;width:22px;height:22px;align-items:center;justify-content:center;border:2px solid ' + INK + ';background:' + SUN + ';color:' + INK + ';border-radius:4px;font-size:13px}.pf-tool em{margin-left:auto;font-style:normal;font-weight:700}.pf-tool[disabled]{opacity:.4;cursor:not-allowed}' +
    '.pf-ov .btn{align-self:center}.pf-say{max-width:400px;min-height:22px;font:600 13px "IBM Plex Mono",monospace;margin:4px 0}.pf-how{max-width:400px;font-size:14px}.pf-how h3{margin:14px 0 4px}.pf-how li{margin:3px 0}main[data-view="photofinish"] h1::after{content:"Bonus Level"}';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Photo Finish', route: 'photofinish', blurb: 'Drive from the safe house to the finish line without being photographed. Use curtains, oil, smoke and speakers.', icon: '' });
  var raf = 0, onKey = null, onKeyUp = null;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (onKey) { window.removeEventListener('keydown', onKey); onKey = null; } if (onKeyUp) { window.removeEventListener('keyup', onKeyUp); onKeyUp = null; } }
  function html() {
    return '<a class="crumb" href="#news">&larr; News</a><h1>Photo Finish</h1><p class="sub">Slip out of the building, jump in the car and reach the finish line without being photographed.</p>' +
      '<section class="pfgame"><div class="pf-stage"><canvas class="pf-cv" aria-label="Photo Finish driving game. Steer with the arrow keys, A and D, the left and right buttons, or by dragging on the road. Keys 1 to 4 use your gadgets."></canvas>' +
      '<div class="pf-ov" data-ov><h2>Photo Finish</h2><p>Reach the finish line without a single photo. Yellow vans carry cameras: stay out of their range, or use your gadgets.</p><button class="btn" type="button" data-go>Start the mission</button></div></div>' +
      '<div class="pf-steer"><button class="btn alt" type="button" data-l aria-label="Steer left">&#9664;</button><button class="btn alt" type="button" data-r aria-label="Steer right">&#9654;</button><button class="btn alt" type="button" data-g aria-label="Accelerate">&#9650; Gas</button><button class="btn alt" type="button" data-b aria-label="Brake">&#9660; Brake</button></div>' +
      '<div class="pf-row">' + ['curtain', 'oil', 'smoke', 'speaker'].map(function (k, i) { return '<button class="btn pf-tool" type="button" data-tool="' + k + '"><b>' + (i + 1) + '</b> ' + NAMES[k] + '<em data-n="' + k + '">x' + TOOLS[k] + '</em></button>'; }).join('') + '</div>' +
      '<p class="pf-say" aria-live="polite" data-say></p>' +
      '<div class="pf-how"><h3>How to play</h3><ol><li><b>Steer</b> with the arrow keys or A and D, the buttons, or by dragging the mouse or your finger: left and right to steer, up and down to move the car forward and back on the road. Drive anywhere: on the road or across the grass. <b>Gas</b> (Up or W) and <b>Brake</b> (Down or S) change your speed.</li><li><b>Make them crash:</b> trees line the grass and slower cars share the road. Weave through them so the vans chasing you slam into a tree or a car. Crashed vans are out for good, but hitting something yourself costs you speed.</li>' +
      '<li><b>Yellow vans</b> hold a camera. While one is within range of your car, your <b>Exposure</b> bar fills. A full bar means you were photographed.</li>' +
      '<li><b>Blackout curtains</b> (1): a shield that blocks every camera for 6 seconds.</li><li><b>Oil slick</b> (2): vans behind you that drive through it spin out.</li>' +
      '<li><b>Smoke</b> (3): a cloud that hides you from cameras behind it.</li><li><b>High-powered speakers</b> (4): a short shield plus a blast that knocks nearby vans back.</li>' +
      '<li>You carry only a few of each, so save them for when the vans close in.</li></ol></div></section>';
  }
  function mount(k, el) {
    stop(); if (k !== 'photofinish') { return; }
    if (!document.getElementById('pf-css')) { var st = document.createElement('style'); st.id = 'pf-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.pf-cv'); if (!cv) { return; }
    var ov = el.querySelector('[data-ov]'), sayEl = el.querySelector('[data-say]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = null, last = 0, keys = { l: 0, r: 0, g: 0, b: 0 }, btn = { l: 0, r: 0, g: 0, b: 0 }, ptr = null, ptrY = null;
    function say(m) { if (sayEl) { sayEl.textContent = m; } }
    function fresh() {
      return { phase: 'ready', t: 0, time: 0, d: 0, v: 0, px: 180, vans: [], slicks: [], smokes: [], pulses: [], tools: { curtain: TOOLS.curtain, oil: TOOLS.oil, smoke: TOOLS.smoke, speaker: TOOLS.speaker },
        shield: { t: 0, max: 1, kind: '' }, expo: 0, spawned: 0, flash: 0, shots: 0, cars: [], trees: [], wrecks: 0, bump: 0, steer: 0 };
    }
    function world(s) {
      var sd = (Math.random() * 1e9) | 0; function rnd() { sd = (sd + 0x6D2B79F5) | 0; var t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
      var o, cols = ['#3b6fb5', '#e8e8ee', '#2f8f5a', '#8a4fb5', '#d9772b'];
      for (o = 260; o < LEN - 220; o += 42 + rnd() * 46) { var left = rnd() < .5, n = rnd() < .35 ? 2 : 1; for (var k = 0; k < n; k++) { var xl = left !== (k === 1); s.trees.push({ o: o + k * 20, x: xl ? 14 + rnd() * (RX0 - 34) : RX1 + 20 + rnd() * (W - RX1 - 34), r: 11 }); } }
      for (o = 260; o < LEN - 260; o += 95 + rnd() * 70) { s.cars.push({ o: o, x: [140, 220][rnd() < .5 ? 0 : 1], v: 38 + rnd() * 20, col: cols[Math.floor(rnd() * cols.length)], wreck: false, sp: 0 }); }
      return s;
    }
    function counts() { Object.keys(TOOLS).forEach(function (k) { var b = el.querySelector('[data-tool="' + k + '"]'), n = el.querySelector('[data-n="' + k + '"]'); if (n) { n.textContent = 'x' + S.tools[k]; } if (b) { b.disabled = S.tools[k] <= 0 || S.phase !== 'play'; } }); }
    function begin() { S = world(fresh()); S.phase = 'intro'; ov.hidden = true; say('Agent heading for the car...'); counts(); }
    function showEnd(won) {
      var left = S.tools.curtain + S.tools.oil + S.tools.smoke + S.tools.speaker, secs = S.time.toFixed(1);
      ov.hidden = false;
      ov.innerHTML = won ? '<h2>CLEAN GETAWAY</h2><p>You crossed the finish line without a single photo. Time: ' + secs + ' s. Gadget charges left: ' + left + '.</p><button class="btn" type="button" data-go>Play again</button>'
        : '<h2>PHOTOGRAPHED!</h2><p>Tomorrow\'s tabloid cover is you. You got ' + Math.round(S.d / LEN * 100) + '% of the way to the finish.</p><button class="btn" type="button" data-go>Try again</button>';
      var g = ov.querySelector('[data-go]'); if (g) { g.addEventListener('click', begin); }
      counts();
    }
    function use(name) {
      if (!S || S.phase !== 'play' || S.tools[name] <= 0) { return; }
      var isShield = name === 'curtain' || name === 'speaker';
      if (isShield && S.shield.t > 0) { say('A shield is already up.'); return; }
      S.tools[name]--;
      if (name === 'curtain') { S.shield = { t: 6, max: 6, kind: 'curtain' }; say('Blackout curtains down: no camera can see in.'); }
      else if (name === 'speaker') {
        S.shield = { t: 4, max: 4, kind: 'speaker' }; S.pulses.push({ age: 0 }); say('Speakers blasting: nearby vans knocked back.');
        S.vans.forEach(function (v) { var dx = v.x - S.px, dy = v.o - S.d, dist = Math.hypot(dx, dy); if (dist < 230) { v.stun = Math.max(v.stun, 1.8); v.o -= 55; v.x += (dx >= 0 ? 1 : -1) * 28; v.spin = 0; } });
      }
      else if (name === 'oil') { S.slicks.push({ x: S.px, o: S.d - 34, life: 14 }); say('Oil slick laid behind you.'); }
      else if (name === 'smoke') { S.smokes.push({ x: S.px, o: S.d - 20, age: 0, life: 6.5 }); say('Smoke screen released.'); }
      counts();
    }
    function blockedBySmoke(v) {
      for (var i = 0; i < S.smokes.length; i++) {
        var m = S.smokes[i]; if (m.age < .25) { continue; } var r = smokeR(m);
        // distance from smoke centre to the segment van -> car
        var ax = v.x, ay = v.o, bx = S.px, by = S.d, dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((m.x - ax) * dx + (m.o - ay) * dy) / L2));
        if (Math.hypot(ax + dx * t - m.x, ay + dy * t - m.o) < r * .9) { return true; }
      }
      return false;
    }
    function smokeR(m) { return Math.min(95, 28 + m.age * 55); }
    function spawn(kind) {
      var lanes = [140, 220], side = Math.random() < .5 ? -1 : 1, v;
      if (kind === 'b') { v = { kind: kind, x: lanes[Math.floor(Math.random() * 2)], o: S.d - 330, dyT: -85, ox: 0 }; }
      else if (kind === 's') { v = { kind: kind, x: side < 0 ? 40 : 320, o: S.d - 300, dyT: 5, ox: side * 62 }; }
      else { v = { kind: kind, x: lanes[Math.floor(Math.random() * 2)], o: S.d + 560, dyT: 5, ox: side * 62 }; }
      v.stun = 0; v.spin = 0; v.aim = false; v.fl = Math.random(); S.vans.push(v);
    }
    function hit() { if (S.bump <= 0) { S.bump = .5; say('Crash! You hit something and lost speed.'); } S.v = Math.min(S.v, 20); }
    function crashVan(v, why) { if (v.wreck) { return; } v.wreck = true; v.stun = Infinity; v.spin = (Math.random() * 6) | 0; v.aim = false; S.wrecks++; say('A paparazzi van ' + why + ' and crashed! Wrecked: ' + S.wrecks); }
    function update(dt) {
      if (!S) { return; }
      S.t += dt;
      if (S.flash > 0) { S.flash = Math.max(0, S.flash - dt * 1.6); }
      if (S.phase === 'intro') { if (S.t > 1.8) { S.phase = 'play'; S.t = 0; say('Go! Keys 1 to 4 use your gadgets.'); counts(); } return; }
      if (S.phase !== 'play') { return; }
      S.time += dt;
      var dir = (keys.r || btn.r ? 1 : 0) - (keys.l || btn.l ? 1 : 0), px0 = S.px;
      if (dir) { S.px += dir * 185 * dt; }
      else if (ptr !== null) { var dd = ptr - S.px; S.px += Math.max(-245 * dt, Math.min(245 * dt, dd)); }
      S.px = Math.max(14, Math.min(W - 14, S.px)); S.steer += ((S.px - px0) / Math.max(dt, .001) / 200 - S.steer) * Math.min(1, dt * 10);
      var gas = keys.g || btn.g, brake = keys.b || btn.b; if (ptrY !== null) { var tg = Math.max(-80, Math.min(230, PY - ptrY)), od = tg - (S.off || 0); S.off = (S.off || 0) + Math.max(-300 * dt, Math.min(300 * dt, od)); } var grass = S.px < RX0 - 8 || S.px > RX1 + 8, vt = (brake ? 30 : gas ? 125 : VMAX) * (grass ? .85 : 1);
      S.v += Math.max(-150 * dt, Math.min(70 * dt, vt - S.v)); S.d += S.v * dt; if (S.bump > 0) { S.bump = Math.max(0, S.bump - dt); }
      S.cars.forEach(function (cr) { if (!cr.wreck) { cr.o += cr.v * dt; } else { cr.sp += dt; } });
      // the agent's car against trees, traffic and wrecks
      S.trees.forEach(function (t) { var dy = t.o - S.d; if (Math.abs(dy) > 50) { return; } var cx = Math.max(S.px - 12, Math.min(S.px + 12, t.x)), cy = Math.max(S.d - 23, Math.min(S.d + 23, t.o)), ddx = t.x - cx, ddy = t.o - cy; if (ddx * ddx + ddy * ddy < t.r * t.r) { hit(); if (Math.abs(S.px - t.x) > 12 + t.r - 4 || Math.abs(dy) < 23) { S.px += (S.px >= t.x ? 1 : -1) * 6; } else { S.d = t.o - 23 - t.r; } } });
      S.cars.concat(S.vans.filter(function (v) { return v.wreck; })).forEach(function (o2) { var dx = o2.x === undefined ? 0 : o2.x - S.px; if (o2.x === undefined) { return; } var dy = o2.o - S.d; if (Math.abs(dx) < 25 && Math.abs(dy) < 47) { hit(); var px2 = 25 - Math.abs(dx), py2 = 47 - Math.abs(dy); if (px2 < py2) { S.px += (dx > 0 ? -1 : 1) * px2; } else if (dy > 0) { S.d = o2.o - 47; } else { S.d = o2.o + 47; } } });
      S.px = Math.max(14, Math.min(W - 14, S.px));
      while (S.spawned < SPAWNS.length && S.d >= SPAWNS[S.spawned][0]) { spawn(SPAWNS[S.spawned][1]); S.spawned++; }
      if (S.shield.t > 0) { S.shield.t = Math.max(0, S.shield.t - dt); }
      var rate = 0, nShoot = 0;
      S.vans.forEach(function (v) {
        if (v.wreck) { v.aim = false; return; }
        if (v.stun > 0) { v.stun -= dt; v.spin += dt * 9; v.o += (S.v * .15 - S.v) * dt; v.aim = false; return; }
        v.spin = 0; var dy = v.o - S.d, tx = S.px + v.ox;
        v.o += (S.v + Math.max(-48, Math.min(48, (v.dyT - dy) * 1.4))) * dt;
        v.x += Math.max(-80 * dt, Math.min(80 * dt, tx - v.x)); v.x = Math.max(16, Math.min(W - 16, v.x));
        var dist = Math.hypot(v.x - S.px, v.o - S.d);
        v.aim = dist < RANGE && S.shield.t <= 0 && !blockedBySmoke(v);
        if (v.aim) { rate += .3 * (1.15 - dist / RANGE * .6); nShoot++; v.fl += dt; }
        S.trees.forEach(function (t) { if (!v.wreck && Math.abs(t.o - v.o) < 40) { var cx = Math.max(v.x - 13, Math.min(v.x + 13, t.x)), cy = Math.max(v.o - 25, Math.min(v.o + 25, t.o)); if ((t.x - cx) * (t.x - cx) + (t.o - cy) * (t.o - cy) < t.r * t.r) { crashVan(v, 'hit a tree'); } } });
        S.cars.forEach(function (cr) { if (!v.wreck && Math.abs(cr.x - v.x) < 25 && Math.abs(cr.o - v.o) < 48) { crashVan(v, 'rammed a car'); cr.wreck = true; } });
        S.vans.forEach(function (w) { if (w.wreck && w !== v && !v.wreck && Math.abs(w.x - v.x) < 26 && Math.abs(w.o - v.o) < 50) { crashVan(v, 'hit a wreck'); } });
        S.slicks.forEach(function (s) { if (Math.abs(v.x - s.x) < 40 && Math.abs(v.o - s.o) < 24) { v.stun = 3.4; v.spin = 0; say('A van hit the oil and spun out!'); } });
      });
      S.vans = S.vans.filter(function (v) { return v.o > S.d - 900; }); S.cars = S.cars.filter(function (cr) { return cr.o > S.d - 900; });
      S.slicks.forEach(function (s) { s.life -= dt; }); S.slicks = S.slicks.filter(function (s) { return s.life > 0; });
      S.smokes.forEach(function (m) { m.age += dt; m.o += S.v * .5 * dt; }); S.smokes = S.smokes.filter(function (m) { return m.age < m.life; });
      S.pulses.forEach(function (p) { p.age += dt; }); S.pulses = S.pulses.filter(function (p) { return p.age < .7; });
      S.nShoot = nShoot;
      if (rate > 0) { S.expo = Math.min(1, S.expo + rate * dt); } else { S.expo = Math.max(0, S.expo - .5 * dt); }
      if (S.expo >= 1) { S.phase = 'lost'; S.flash = 1; S.shots++; counts(); setTimeout(function () { if (S && S.phase === 'lost') { showEnd(false); } }, 900); return; }
      if (S.d >= LEN) { S.phase = 'won'; counts(); setTimeout(function () { if (S && S.phase === 'won') { showEnd(true); } }, 500); }
    }
    /* ---------- drawing ---------- */
    function sy(o) { return PY - (o - (S.d - (S.off || 0))); }
    function rr(x, y, w, h, r) { c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r); } else { c.rect(x, y, w, h); } }
    function drawCar(x, y, body, stripe) {
      c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.22)'; rr(-11, -20, 26, 46, 8); c.fill();
      c.fillStyle = body; c.strokeStyle = INK; c.lineWidth = 2; rr(-12, -23, 24, 46, 8); c.fill(); c.stroke();
      c.fillStyle = stripe; c.fillRect(-2, -22, 4, 44);
      c.fillStyle = '#9fd4e6'; rr(-9, -13, 18, 8, 3); c.fill(); c.fillStyle = '#2d3a55'; rr(-9, 6, 18, 6, 3); c.fill();
      c.fillStyle = SUN; c.fillRect(-10, -23, 4, 3); c.fillRect(6, -23, 4, 3); c.restore();
    }
    function drawVan(v) {
      var x = v.x, y = sy(v.o); if (y < -60 || y > H + 60) { return; }
      c.save(); c.translate(x, y); if (v.stun > 0) { c.rotate(v.spin); }
      c.fillStyle = 'rgba(0,0,0,.22)'; rr(-12, -22, 28, 50, 6); c.fill();
      c.fillStyle = v.wreck ? '#6b5a22' : '#ffd21f'; c.strokeStyle = INK; c.lineWidth = 2; rr(-13, -25, 26, 50, 6); c.fill(); c.stroke();
      c.fillStyle = INK; for (var i = 0; i < 4; i++) { c.fillRect(-13 + i * 6.5 + (i % 2 ? 0 : 0), -4, 3.2, 3.2); c.fillRect(-9.8 + i * 6.5, -.8, 3.2, 3.2); }
      c.fillStyle = '#2d3a55'; rr(-10, -20, 20, 8, 3); c.fill(); c.fillStyle = '#9fd4e6'; rr(-8, 16, 16, 5, 2); c.fill();
      var dirx = S.px >= v.x ? 1 : -1; c.fillStyle = INK; c.beginPath(); c.arc(dirx * 8, 6, 5, 0, 7); c.fill(); c.fillStyle = '#6fe0ff'; c.beginPath(); c.arc(dirx * 11, 6, 2.2, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.font = '700 6px monospace'; c.textAlign = 'center'; c.fillText('PRESS', 0, 25 - 3);
      c.restore();
      if (v.wreck) { for (var q = 0; q < 3; q++) { c.fillStyle = 'rgba(60,60,68,' + (.55 - q * .12) + ')'; c.beginPath(); c.arc(x + Math.sin(S.t * 3 + q) * 4, y - 16 - ((S.t * 24 + q * 14) % 42), 7 + q * 2, 0, 7); c.fill(); } c.fillStyle = '#ff7a2e'; c.beginPath(); c.arc(x - 4, y - 4, 3, 0, 7); c.fill(); }
      else if (v.stun > 0) { c.fillStyle = SUN; c.font = '700 14px sans-serif'; c.textAlign = 'center'; c.fillText('* * *', x, y - 30); }
      if (v.aim) {
        var near = Math.hypot(x - S.px, v.o - S.d) < RANGE;
        c.strokeStyle = 'rgba(255,210,31,' + (.35 + .3 * Math.sin(v.fl * 22)) + ')'; c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(x, y); c.lineTo(S.px, sy(S.d)); c.stroke(); c.setLineDash([]);
        if (Math.sin(v.fl * 14) > .75) { c.fillStyle = '#fff'; c.beginPath(); for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4, r = k % 2 ? 4 : 10; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
        if (near) { c.strokeStyle = 'rgba(229,50,45,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 34, 0, 7); c.stroke(); }
      }
    }
    function draw() {
      if (!S) { S = world(fresh()); }
      var d = S.d - (S.off || 0), y0 = sy(0);
      c.fillStyle = '#5fa65a'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#58a053'; for (var gy = -((d * 1) % 60); gy < H; gy += 60) { c.fillRect(0, gy, W, 30); }
      c.fillStyle = '#3a3f4a'; c.fillRect(RX0, 0, RX1 - RX0, H);
      c.fillStyle = '#e9e2cc'; c.fillRect(RX0 - 4, 0, 4, H); c.fillRect(RX1, 0, 4, H);
      c.fillStyle = '#cfc9b0'; for (var ly = -((d) % 44); ly < H; ly += 44) { c.fillRect(RX0 + 80 - 2, ly, 4, 22); }
      S.trees.forEach(function (t) { var y = sy(t.o); if (y < -30 || y > H + 30) { return; } c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(t.x + 3, y + 4, t.r + 2, 0, 7); c.fill(); c.fillStyle = '#6b4a2b'; c.fillRect(t.x - 2, y - 2, 4, 6); c.fillStyle = '#2f7d3f'; c.beginPath(); c.arc(t.x, y, t.r + 1, 0, 7); c.fill(); c.fillStyle = '#3d9a4c'; c.beginPath(); c.arc(t.x - 3, y - 3, t.r - 4, 0, 7); c.fill(); });
      if (y0 < H + 160) {
        c.fillStyle = '#dcd2b0'; c.fillRect(0, y0, W, H - y0 + 200);
        c.fillStyle = '#c9bf9c'; c.fillRect(0, y0, W, 3);
        c.fillStyle = '#8a4a3a'; c.fillRect(0, y0 + 60, W, 200); c.fillStyle = '#6f382c'; c.fillRect(0, y0 + 60, W, 6);
        c.fillStyle = '#f3ebd3'; for (var wx = 14; wx < W; wx += 52) { if (Math.abs(wx + 12 - 180) > 30) { c.fillRect(wx, y0 + 80, 24, 20); } }
        c.fillStyle = INK; c.fillRect(158, y0 + 60, 44, 40); c.fillStyle = '#e5322d'; c.fillRect(154, y0 + 54, 52, 8);
        c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.textAlign = 'center'; c.fillText('SAFE HOUSE', 180, y0 + 134);
      }
      // finish
      var fy = sy(LEN);
      if (fy > -170 && fy < H + 40) {
        c.fillStyle = '#d9c9a0'; c.fillRect(0, fy - 150, W, 150); c.fillStyle = '#b0252a'; c.fillRect(RX0, fy - 150, RX1 - RX0, 150);
        c.fillStyle = '#f3ebd3'; c.fillRect(RX0 + 4, fy - 150, 2, 150); c.fillRect(RX1 - 6, fy - 150, 2, 150);
        for (var q = 0; q < 12; q++) { for (var r2 = 0; r2 < 2; r2++) { c.fillStyle = (q + r2) % 2 ? INK : '#fff'; c.fillRect(RX0 + q * (RX1 - RX0) / 12, fy - 12 + r2 * 12, (RX1 - RX0) / 12, 12); } }
        c.fillStyle = INK; c.fillRect(RX0 - 8, fy - 70, 8, 70); c.fillRect(RX1, fy - 70, 8, 70); c.fillStyle = SUN; c.fillRect(RX0 - 8, fy - 84, RX1 - RX0 + 16, 18); c.fillStyle = INK; c.font = '700 13px monospace'; c.textAlign = 'center'; c.fillText('FINISH', 180, fy - 71);
        c.fillStyle = '#2d3a55'; c.fillRect(60, fy - 190, 240, 40); c.fillStyle = SUN; c.fillRect(70, fy - 182, 220, 6);
      }
      S.slicks.forEach(function (s) { var y = sy(s.o); if (y < -50 || y > H + 50) { return; } var a = Math.min(1, s.life / 3); c.globalAlpha = a; c.fillStyle = '#14161f'; c.beginPath(); c.ellipse(s.x, y, 36, 22, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(111,224,255,.45)'; c.beginPath(); c.ellipse(s.x - 8, y - 4, 12, 6, .3, 0, 7); c.fill(); c.fillStyle = 'rgba(255,120,200,.4)'; c.beginPath(); c.ellipse(s.x + 10, y + 5, 10, 5, -.2, 0, 7); c.fill(); c.globalAlpha = 1; });
      S.cars.forEach(function (cr) { var y = sy(cr.o); if (y < -60 || y > H + 60) { return; } c.save(); if (cr.wreck) { c.translate(cr.x, y); c.rotate(.3); c.translate(-cr.x, -y); } drawCar(cr.x, y, cr.wreck ? '#3a3a44' : cr.col, cr.wreck ? '#222' : '#fff'); c.restore(); if (cr.wreck) { for (var q = 0; q < 3; q++) { c.fillStyle = 'rgba(70,70,78,' + (.55 - q * .12) + ')'; c.beginPath(); c.arc(cr.x + Math.sin(S.t * 3 + q) * 4, y - 14 - ((S.t * 22 + q * 14) % 40), 7 + q * 2, 0, 7); c.fill(); } } });
      S.vans.forEach(drawVan);
      // player car and the agent
      var carY = S.phase === 'intro' ? PY : sy(S.d), carX = S.px;
      if (S.phase === 'intro') {
        var p = Math.min(1, S.t / 1.4);
        if (p < 1) { var ax = 180 + (carX - 180) * 0 - 20 * p, ay = y0 + 60 - (y0 + 60 - (PY + 10)) * p; drawCar(carX, carY, '#2b3350', '#2aa7a0'); c.fillStyle = INK; c.beginPath(); c.arc(ax, ay, 5, 0, 7); c.fill(); c.fillRect(ax - 4, ay + 3, 8, 10); c.fillStyle = '#f3c9a0'; c.beginPath(); c.arc(ax, ay - 1, 3.4, 0, 7); c.fill(); }
        else { drawCar(carX, carY, '#2b3350', '#2aa7a0'); c.fillStyle = SUN; c.font = '700 12px monospace'; c.textAlign = 'center'; c.fillText('GET READY', 180, 300); }
      } else { drawCar(carX, carY, '#2b3350', '#2aa7a0'); }
      S.smokes.forEach(function (m) { var y = sy(m.o); var r = smokeR(m), a = Math.min(.8, (m.life - m.age) / 2.5, m.age * 3 + .2); for (var i = 0; i < 7; i++) { var ang = i * 0.9 + m.age * .3, rd = r * (i % 3 ? .55 : .2); c.fillStyle = 'rgba(205,210,220,' + (a * .55) + ')'; c.beginPath(); c.arc(m.x + Math.cos(ang) * rd, y + Math.sin(ang) * rd, r * .5, 0, 7); c.fill(); } });
      S.pulses.forEach(function (p) { c.strokeStyle = 'rgba(111,224,255,' + (1 - p.age / .7) + ')'; c.lineWidth = 4; c.beginPath(); c.arc(carX, carY, 20 + p.age * 290, 0, 7); c.stroke(); });
      if (S.shield.t > 0 && S.phase !== 'ready') {
        var f = Math.min(1, S.shield.t / S.shield.max), cur = S.shield.kind === 'curtain';
        c.fillStyle = cur ? 'rgba(20,24,50,.55)' : 'rgba(80,180,230,.28)'; c.strokeStyle = cur ? '#ffd34a' : '#6fe0ff'; c.lineWidth = 3; c.beginPath(); c.arc(carX, carY, 42, 0, 7); c.fill(); c.stroke();
        if (cur) { c.strokeStyle = 'rgba(255,211,74,.6)'; c.lineWidth = 2; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(carX + i * 11, carY - 38 + Math.abs(i) * 2); c.lineTo(carX + i * 11, carY + 34 - Math.abs(i) * 2); c.stroke(); } }
        c.strokeStyle = cur ? '#ffd34a' : '#6fe0ff'; c.lineWidth = 4; c.beginPath(); c.arc(carX, carY, 50, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); c.stroke();
      }
      // HUD
      c.fillStyle = 'rgba(27,31,51,.78)'; c.fillRect(0, 0, W, 34);
      c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.textAlign = 'left'; c.fillText('EXPOSURE', 8, 13);
      c.fillStyle = '#3a3f55'; c.fillRect(8, 18, 130, 9); c.fillStyle = S.expo > .66 ? '#e5322d' : S.expo > .33 ? '#ffb02e' : '#2aa7a0'; c.fillRect(8, 18, 130 * S.expo, 9);
      c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(8.5, 18.5, 130, 9);
      c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText('FINISH LINE', 196, 13); c.fillStyle = '#3a3f55'; c.fillRect(196, 18, 150, 9); c.fillStyle = SUN; c.fillRect(196, 18, 150 * Math.min(1, S.d / LEN), 9); c.strokeStyle = '#fff'; c.strokeRect(196.5, 18.5, 150, 9);
      var bY = H - 46; c.fillStyle = 'rgba(27,31,51,.86)'; c.fillRect(0, bY, W, 46);
      var bob = S.phase === 'play' ? Math.sin(S.t * 18) * Math.min(1, S.v / 80) * .8 : 0, mx = 10, my = bY + 22 + bob;
      c.fillStyle = '#2b3350'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; rr(mx, my - 4, 58, 16, 5); c.fill(); c.stroke(); rr(mx + 12, my - 14, 32, 12, 4); c.fill(); c.stroke();
      c.fillStyle = '#9fd4e6'; c.fillRect(mx + 15, my - 12, 12, 8); c.fillStyle = '#f3c9a0'; c.beginPath(); c.arc(mx + 21, my - 8, 3.6, 0, 7); c.fill(); c.fillStyle = '#000'; c.fillRect(mx + 17.5, my - 9.5, 7, 2.2); c.fillStyle = '#1b1f33'; c.fillRect(mx + 17, my - 13, 8, 2.4);
      c.fillStyle = '#2aa7a0'; c.fillRect(mx + 4, my + 2, 50, 2);
      [14, 46].forEach(function (wx) { c.save(); c.translate(mx + wx, my + 12); c.rotate(S.d * .12); c.fillStyle = '#111'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.strokeStyle = '#999'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.moveTo(0, -5); c.lineTo(0, 5); c.stroke(); c.restore(); });
      c.save(); c.translate(mx + 33, my - 7); c.rotate(S.steer * .7); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 3.4, 1.6, 0, 0, 7); c.stroke(); c.restore();
      var kmh = Math.round(S.v * 1.4), rem = Math.max(0, (LEN - S.d) * .5), dtxt = rem >= 1000 ? (rem / 1000).toFixed(1) + ' km' : Math.round(rem) + ' m';
      c.fillStyle = '#9fb0c4'; c.font = '700 8px monospace'; c.textAlign = 'left'; c.fillText('SPEED', 82, bY + 14); c.fillText('TO DESTINATION', 188, bY + 14); c.fillText('WRECKED', 292, bY + 14);
      c.fillStyle = kmh > 150 ? '#ffb02e' : '#7bd88f'; c.font = '700 17px monospace'; c.fillText(kmh + ' km/h', 82, bY + 34); c.fillStyle = SUN; c.fillText(dtxt, 188, bY + 34); c.fillStyle = '#fff'; c.fillText(String(S.wrecks), 292, bY + 34);
      if (S.bump > 0) { c.fillStyle = 'rgba(229,50,45,' + S.bump * .5 + ')'; c.fillRect(0, 34, W, bY - 34); }
      if (S.expo > .55 && S.phase === 'play') { c.strokeStyle = 'rgba(229,50,45,' + (.3 + .3 * Math.sin(S.t * 14)) + ')'; c.lineWidth = 8; c.strokeRect(4, 38, W - 8, H - 90); }
      if (S.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, S.flash) + ')'; c.fillRect(0, 0, W, H); }
      if (S.phase === 'won') { c.fillStyle = 'rgba(255,211,74,.9)'; c.font = '700 22px monospace'; c.textAlign = 'center'; c.fillText('FINISH!', 180, 250); }
    }
    function frame(ts) {
      var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts;
      if (!document.body.contains(cv)) { stop(); return; }
      try { update(dt); draw(); } catch (e) { }
      raf = requestAnimationFrame(frame);
    }
    // input
    function pointerX(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
    function pointerY(e) { var r = cv.getBoundingClientRect(); return (e.clientY - r.top) / r.height * H; }
    cv.addEventListener('pointerdown', function (e) { ptr = pointerX(e); ptrY = pointerY(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
    cv.addEventListener('pointermove', function (e) { if (ptr !== null) { ptr = pointerX(e); ptrY = pointerY(e); } });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { ptr = null; ptrY = null; }); });
    function hold(sel, key) { var b = el.querySelector(sel); if (!b) { return; } b.addEventListener('pointerdown', function (e) { btn[key] = 1; e.preventDefault(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { btn[key] = 0; }); }); }
    hold('[data-l]', 'l'); hold('[data-r]', 'r'); hold('[data-g]', 'g'); hold('[data-b]', 'b');
    onKey = function (e) {
      var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.r = 1; e.preventDefault(); } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { keys.g = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.b = 1; e.preventDefault(); }
      else if (k === '1') { use('curtain'); } else if (k === '2') { use('oil'); } else if (k === '3') { use('smoke'); } else if (k === '4') { use('speaker'); }
    };
    onKeyUp = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.r = 0; } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { keys.g = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.b = 0; } };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    el.querySelectorAll('[data-tool]').forEach(function (b) { b.addEventListener('click', function () { use(b.getAttribute('data-tool')); }); });
    var go = el.querySelector('[data-go]'); if (go) { go.addEventListener('click', begin); }
    S = world(fresh()); counts(); draw();
    root.PhotoFinish._d = { S: function () { return S; }, begin: begin, use: use, update: update, setPx: function (x) { if (S) { S.px = x; } } };
    raf = requestAnimationFrame(frame);
  }
  root.PhotoFinish = { html: html, mount: mount };
})(window);
