/* PAPER ACE: first-person fighter-jet shooter. You are in the cockpit over an endless sheet of graph paper and the Red Tape Squadron (real folded
   paper planes, modelled in 3D) is coming at you. Hold A for the staple cannon (it can PAPER JAM if you overheat), press B for a homing RUBBER STAMP
   missile (hold your gunsight on a plane to lock it, then stamp it APPROVED or DENIED). Crumplers dive straight at you, gliders circle, darts snipe
   with paper balls and every third wave brings the MEGA MEMO. window.PaperAce = { mount(host, ctl), stop(), pad }. */
(function (root) {
  'use strict';
  var W = 480, H = 360, CX = 240, CY = 150, F = 270;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Paper Ace', route: 'paperace', cabBlurb: 'You are in a fighter jet. Shoot down the Red Tape Squadron of folded paper planes with staples and rubber-stamp missiles.', blurb: 'First-person jet dogfight against paper airplanes: staple cannon, homing rubber-stamp missiles, kamikaze crumplers and a Mega Memo boss.', icon: '' });
  var timers = { raf: 0, keys: null, keysUp: null }, actx = null;
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } if (timers.keysUp) { window.removeEventListener('keyup', timers.keysUp); timers.keysUp = null; } }
  function ac() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') { actx.resume(); } return actx; } catch (e) { return null; } }
  function blip(f, d, type, vol, f2) { var c = ac(); if (!c) { return; } try { var o = c.createOscillator(), g = c.createGain(); o.type = type || 'square'; o.frequency.value = f; if (f2) { o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + d); } g.gain.value = vol || .05; o.connect(g); g.connect(c.destination); var t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); } catch (e) { } }
  function noise(d, vol) { var c = ac(); if (!c) { return; } try { var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0), i; for (i = 0; i < n; i++) { a[i] = (Math.random() * 2 - 1) * (1 - i / n); } var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol || .15; s.connect(g); g.connect(c.destination); s.start(); } catch (e) { } }

  /* the same round A (red) and B (yellow) buttons as the arcade cabinet deck, used by every game that draws its own buttons */
  function abBtn(c, x, y, r, letter, down) { var red = letter === 'A', dy = down ? 2 : 0; c.save(); c.fillStyle = '#0a0b12'; c.beginPath(); c.arc(x, y + 2, r + 2, 0, 7); c.fill(); var g = c.createRadialGradient(x - r * .3, y - r * .4 + dy, 1, x, y + dy, r); if (red) { g.addColorStop(0, '#ffb0a4'); g.addColorStop(.5, '#e5322d'); g.addColorStop(1, '#8e1010'); } else { g.addColorStop(0, '#fff2a6'); g.addColorStop(.5, '#ffd34a'); g.addColorStop(1, '#b07a00'); } c.fillStyle = down ? g : g; c.beginPath(); c.arc(x, y + dy, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = red ? '#fff' : '#3a2a00'; c.font = '800 ' + Math.round(r * 1.05) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, x, y + dy + 1); c.restore(); }
  /* ---- paper plane mesh: nose, left tip, right tip, keel (bottom fold), ridge ---- */
  var MESH = { N: [0, 0, 4.2], L: [-2.7, .5, -3], R: [2.7, .5, -3], K: [0, -1.1, -3], T: [0, .35, -3] };
  var FACES = [['N', 'L', 'T', 0], ['N', 'T', 'R', 1], ['N', 'K', 'L', 2], ['N', 'R', 'K', 3]];
  var TYPES = {
    dart: { s: 2.4, hp: 1, col: ['#ffffff', '#e4ecf6'], sc: 100, nm: 'DART' },
    glider: { s: 3.4, hp: 3, col: ['#bfe3ff', '#8cc2ee'], sc: 220, nm: 'GLIDER' },
    crumpler: { s: 2.6, hp: 1, col: ['#f2e2b8', '#d7bd86'], sc: 160, nm: 'CRUMPLER' },
    boss: { s: 11, hp: 36, col: ['#fff6d8', '#e6d7a4'], sc: 3000, nm: 'MEGA MEMO' }
  };
  var STAMPS = ['APPROVED', 'DENIED', 'FILED', 'VOID', 'URGENT', 'CC: ALL'];

  function mount(host, ctl) {
    stop();
    host.innerHTML = '<canvas class="pa-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair"></canvas><div class="pa-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:4%;text-align:center;color:#fff;font:600 clamp(10px,2.1vw,14px)/1.4 \'IBM Plex Mono\',monospace;background:rgba(5,10,24,.78)"><div data-t style="max-width:92%"></div><button type="button" class="btn" data-go style="background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800;min-height:38px;font-size:clamp(11px,2.2vw,15px);padding:6px 16px">Scramble!</button></div>';
    ctl.innerHTML = '<span class="rh-note" style="margin:0">Keyboard: arrow keys (or W A S D) aim the jet, hold SPACE for the staple cannon, press X for a rubber-stamp missile (keep a plane in your gunsight to lock it first). On the cabinet, the joystick aims, A is the cannon and B is the stamp. The keys on the dash are clickable too, and you can steer with the mouse.</span>';
    var cv = host.querySelector('.pa-cv'), ov = host.querySelector('.pa-ov'), tx = host.querySelector('[data-t]'), go = host.querySelector('[data-go]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S, E = [], B = [], M = [], P = [], FX = [], last = 0, t0 = 0, K = { l: 0, r: 0, u: 0, d: 0, gun: 0, stamp: 0 }, aim = { x: 0, y: 0, on: 0 }, ptrDown = false, held = {}, best = 0, clouds = [], shake = 0, flash = 0;
    var seed = 5; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var q = 0; q < 16; q++) { clouds.push({ a: rnd() * 6.283, e: .05 + rnd() * .5, s: 40 + rnd() * 70 }); }

    function reset() { S = { ph: 'ready', yaw: 0, pit: 0, hull: 100, score: 0, wave: 0, heat: 0, jam: 0, stamps: 4, sreg: 0, lock: null, lockT: 0, combo: 1, comboT: 0, kills: 0, waveT: 0, banner: '', bannerT: 0, spawnQ: [], hit: 0, scroll: 0, shots: 0, hitsOK: 0 }; E.length = B.length = M.length = P.length = FX.length = 0; }
    reset();
    function intro(over, msg) { tx.innerHTML = msg; go.textContent = over ? 'Scramble again' : 'Scramble!'; ov.style.display = 'flex'; }
    intro(false, '<b style="font-size:1.25em;color:#ffd34a">PAPER ACE</b><br>The Red Tape Squadron has launched. Aim with the <b>arrow keys</b>. Hold <b>SPACE</b> for the staple cannon (let it cool or it will PAPER JAM). Press <b>X</b> for a homing rubber-stamp missile once a plane is locked. Watch the radar: <b>Crumplers</b> dive straight at you and <b>Darts</b> throw paper balls.');
    go.addEventListener('click', function () { reset(); ov.style.display = 'none'; S.ph = 'run'; S.t = 0; nextWave(); blip(300, .3, 'sawtooth', .05, 700); });

    function nextWave() {
      S.wave++; var w = S.wave, q = [], i; S.waveT = 0;
      if (w % 3 === 0) { q.push('boss'); for (i = 0; i < 2 + (w / 3 | 0); i++) { q.push('dart'); } }
      else { for (i = 0; i < 3 + w; i++) { q.push('dart'); } for (i = 0; i < w - 1; i++) { q.push('glider'); } for (i = 0; i < ((w + 1) >> 1); i++) { q.push('crumpler'); } }
      for (i = q.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = q[i]; q[i] = q[j]; q[j] = x; }
      S.spawnQ = q; S.banner = w % 3 === 0 ? 'WAVE ' + w + ': MEGA MEMO INBOUND' : 'WAVE ' + w; S.bannerT = 2.6; S.hull = Math.min(100, S.hull + 15); S.stamps = Math.min(5, S.stamps + 1);
    }
    function spawn(type) {
      var T = TYPES[type], a = Math.random() * 6.283, R = type === 'boss' ? 230 : 150 + Math.random() * 90;
      E.push({ type: type, T: T, a: a, R: R, h: (Math.random() - .5) * R * .55, w: (type === 'glider' ? .22 : type === 'boss' ? .1 : .38) * (Math.random() < .5 ? -1 : 1), hp: T.hp, mhp: T.hp, tp: Math.random() * 9, fire: 1.5 + Math.random() * 3, dive: type === 'crumpler' ? 3 + Math.random() * 2 : 0, vx: 0, vy: 0, vz: 1, x: 0, y: 0, z: 0, flash: 0, dead: 0 });
    }
    function pos(e) { e.x = Math.cos(e.a) * e.R; e.z = Math.sin(e.a) * e.R; var y = e.h + Math.sin(e.tp) * 12; e.y = y; }
    /* camera transform: world -> camera (yaw about y, pitch about x). world +z at yaw 0 looks along +z */
    function cam(x, y, z) { var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), x1 = x * cy - z * sy, z1 = x * sy + z * cy, cp = Math.cos(S.pit), sp = Math.sin(S.pit), y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp; return { x: x1, y: y2, z: z2 }; }
    function scr(p) { return { x: CX + F * p.x / p.z, y: CY - F * p.y / p.z, z: p.z }; }

    /* ---------- update ---------- */
    function update(dt) {
      var st = S; st.scroll += dt * 60; shake = Math.max(0, shake - dt * 3); flash = Math.max(0, flash - dt * 2.5);
      if (st.ph !== 'run') { return; }
      st.t += dt;
      var yawIn = (K.r - K.l) * 1.35, pitIn = (K.u - K.d) * 1;
      if (aim.on) { var dz = function (v) { return Math.abs(v) < .14 ? 0 : (v - Math.sign(v) * .14) / .86; }; yawIn += dz(aim.x) * 1.5; pitIn += -dz(aim.y) * 1.1; }
      st.yaw += yawIn * dt; st.pit = Math.max(-.7, Math.min(.8, st.pit + pitIn * dt)); st.rollv = yawIn;
      /* spawn */
      st.waveT += dt; if (st.spawnQ.length && st.waveT > .8) { st.waveT = 0; spawn(st.spawnQ.pop()); }
      /* cannon */
      var gun = K.gun || ptrDown; st.sreg += dt; if (st.sreg > 6 && st.stamps < 5) { st.stamps++; st.sreg = 0; }
      if (st.jam > 0) { st.jam -= dt; st.heat = Math.max(0, st.heat - dt * 30); if (st.jam <= 0) { st.heat = 0; } }
      else { st.heat = Math.max(0, st.heat - dt * (gun ? 11 : 40)); st.cd = (st.cd || 0) - dt; if (gun && st.cd <= 0) { st.cd = .085; st.heat += 2.6; st.shots++; fireGun(); if (st.heat >= 100) { st.jam = 1.0; blip(150, .4, 'sawtooth', .07); S.banner = 'PAPER JAM!'; S.bannerT = 1.2; } } }
      /* enemies */
      E.forEach(function (e) {
        e.tp += dt * 1.6; e.flash = Math.max(0, e.flash - dt * 4);
        if (e.dive > 0) { e.dive -= dt; } else if (e.type === 'crumpler') { e.R -= 52 * dt; e.a += e.w * dt * .4; e.h *= (1 - dt * .6); if (e.R < 12) { e.dead = 2; hurt(16); fxBurst(e, '#f2e2b8', 14); blip(120, .3, 'sawtooth', .08, 50); } }
        if (e.type !== 'crumpler') { e.a += e.w * dt; if (e.type === 'dart') { e.R += Math.sin(e.tp * .7) * 26 * dt; } e.fire -= dt; if (e.fire <= 0 && e.R < 260) { e.fire = e.type === 'boss' ? 1.1 : 2.6 + Math.random() * 2.5; ball(e); if (e.type === 'boss') { ball(e, .06); ball(e, -.06); } } }
        var ox = e.x, oy = e.y, oz = e.z; pos(e); e.vx = (e.x - ox) / Math.max(dt, .001); e.vy = (e.y - oy) / Math.max(dt, .001); e.vz = (e.z - oz) / Math.max(dt, .001);
      });
      E = E.filter(function (e) { return !e.dead || e.dead === 1 && false; });
      /* lock */
      var best2 = null, bd = .3; E.forEach(function (e) { var p = cam(e.x, e.y, e.z); if (p.z < 5) { return; } var d = Math.hypot(p.x / p.z, p.y / p.z); if (d < bd) { bd = d; best2 = e; } });
      if (best2 && best2 === st.lock) { st.lockT = Math.min(1, st.lockT + dt / .55); } else { st.lock = best2; st.lockT = 0; }
      if (K.stamp && !K.stampH) { K.stampH = 1; fireStamp(); } if (!K.stamp) { K.stampH = 0; }
      /* enemy paper balls */
      B.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.life -= dt; var d = Math.hypot(b.x, b.y, b.z); if (d < 9) { b.life = -1; hurt(6); fxBurst(b, '#fff', 6); } });
      B = B.filter(function (b) { return b.life > 0; });
      /* missiles */
      M.forEach(function (m) {
        var tgt = m.tg && E.indexOf(m.tg) >= 0 ? m.tg : null, sp = 190;
        if (tgt) { var dx = tgt.x - m.x, dy = tgt.y - m.y, dz = tgt.z - m.z, d = Math.hypot(dx, dy, dz) || 1; m.vx += (dx / d * sp - m.vx) * Math.min(1, dt * 5); m.vy += (dy / d * sp - m.vy) * Math.min(1, dt * 5); m.vz += (dz / d * sp - m.vz) * Math.min(1, dt * 5); if (d < tgt.T.s * 2.6) { m.life = -1; damage(tgt, 3, true); } }
        m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.life -= dt; m.trail.push([m.x, m.y, m.z]); if (m.trail.length > 8) { m.trail.shift(); }
      });
      M = M.filter(function (m) { return m.life > 0; });
      P.forEach(function (p) { p.life -= dt; }); P = P.filter(function (p) { return p.life > 0; });
      FX.forEach(function (f) { f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vy -= 22 * dt; f.life -= dt; }); FX = FX.filter(function (f) { return f.life > 0; });
      st.comboT -= dt; if (st.comboT <= 0) { st.combo = 1; }
      st.bannerT -= dt; st.hit = Math.max(0, st.hit - dt);
      if (!E.length && !st.spawnQ.length) { st.clearT = (st.clearT || 0) + dt; if (st.clearT > 2) { st.clearT = 0; nextWave(); blip(520, .12, 'triangle', .06); setTimeout(function () { blip(780, .2, 'triangle', .06); }, 120); } } else { st.clearT = 0; }
      if (st.hull <= 0) { st.ph = 'over'; best = Math.max(best, st.score); for (var i = 0; i < 20; i++) { fxBurst({ x: 0, y: -3, z: 18 }, '#ff8a3a', 1); } intro(true, '<b style="font-size:1.3em;color:#ff6a5a">SHOT DOWN BY RED TAPE</b><br>You made it to wave ' + st.wave + ' with ' + st.kills + ' paper planes downed.<br>Score <b>' + st.score + '</b> &bull; Best <b>' + best + '</b><br>Accuracy ' + (st.shots ? Math.round(st.hitsOK / st.shots * 100) : 0) + '%'); }
    }
    function hurt(n) { S.hull -= n; shake = 1; flash = 1; S.hit = .5; noise(.3, .18); }
    function ball(e, spread) { var d = Math.hypot(e.x, e.y, e.z) || 1, sp = e.type === 'boss' ? 62 : 52, tx2 = -e.x + (spread || 0) * d, ty = -e.y, tz = -e.z; var dd = Math.hypot(tx2, ty, tz) || 1; B.push({ x: e.x, y: e.y, z: e.z, vx: tx2 / dd * sp, vy: ty / dd * sp, vz: tz / dd * sp, life: d / sp + .5 }); }
    function fxBurst(o, col, n) { for (var i = 0; i < n; i++) { FX.push({ x: o.x, y: o.y, z: o.z, vx: (Math.random() - .5) * 40, vy: Math.random() * 20, vz: (Math.random() - .5) * 40, life: .6 + Math.random() * .6, col: col, r: 1 + Math.random() * 1.4 }); } }
    function damage(e, n, stamp) {
      if (e.dead) { return; } e.hp -= n; e.flash = 1;
      if (e.hp <= 0) {
        e.dead = 1; S.kills++; var d = Math.hypot(e.x, e.y, e.z), bonus = e.type === 'crumpler' && d > 70 ? 150 : 0, pts = (e.T.sc + bonus) * S.combo; S.score += pts; S.combo = Math.min(8, S.combo + 1); S.comboT = 3.2;
        fxBurst(e, e.T.col[0], 22); fxBurst(e, '#d94a3a', 6); noise(.35, .2); blip(200, .2, 'sawtooth', .05, 60);
        P.push({ e: { x: e.x, y: e.y, z: e.z }, txt: stamp ? STAMPS[Math.floor(Math.random() * 2)] : 'CRUMPLED', pts: pts, life: 1.1 }); if (e.type === 'boss') { S.hull = Math.min(100, S.hull + 25); S.stamps = 5; }
      } else { fxBurst(e, '#fff', 3); blip(520, .05, 'square', .04); }
    }
    function fireGun() {
      blip(900 + Math.random() * 200, .05, 'square', .03, 300); var hit = null, bd = 1e9;
      E.forEach(function (e) { if (e.dead) { return; } var p = cam(e.x, e.y, e.z); if (p.z < 3) { return; } var ang = Math.hypot(p.x, p.y) / p.z, rad = Math.max(e.T.s * 3.6 / p.z, .05); if (ang < rad && p.z < bd) { bd = p.z; hit = e; } });
      FX.push({ x: 0, y: -2, z: 10, vx: 0, vy: 0, vz: 0, life: .06, col: '#ffe07a', r: 1, tr: 1 });
      if (hit) { S.hitsOK++; damage(hit, 1, false); }
      else { B.forEach(function (b) { var p = cam(b.x, b.y, b.z); if (p.z > 3 && Math.hypot(p.x, p.y) / p.z < Math.max(16 / p.z, .045)) { b.life = -1; S.score += 25; fxBurst(b, '#fff', 4); } }); }
    }
    function fireStamp() {
      if (S.ph !== 'run' || S.stamps <= 0) { blip(110, .15, 'square', .05); return; }
      S.stamps--; var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw), cp = Math.cos(S.pit), sp = Math.sin(S.pit), dx = sy * cp, dy = sp, dz = cy * cp;
      var tg = S.lock && S.lockT >= 1 ? S.lock : null; M.push({ x: -3, y: -3, z: 6, vx: dx * 120, vy: dy * 120, vz: dz * 120, tg: tg, life: 4, trail: [] }); blip(180, .25, 'triangle', .08, 600); noise(.12, .08);
    }
    function dispW(n) { return n; }

    /* ---------- render ---------- */
    function poly(pts, fill, stroke) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) { c.lineTo(pts[i].x, pts[i].y); } c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = .8; c.stroke(); } }
    function drawPlane(e) {
      var T = e.T, s = T.s, d = Math.hypot(e.x, e.y, e.z); var hz = Math.atan2(e.vz, e.vx);
      /* heading from velocity: nose points along velocity in the xz plane, plus pitch from vy */
      var vh = Math.hypot(e.vx, e.vz) || 1, yaw = Math.atan2(e.vx, e.vz), pitch = Math.atan2(e.vy, vh) * .6; if (e.type === 'crumpler' && !e.dive) { yaw = Math.atan2(-e.x, -e.z); pitch = Math.atan2(-e.y, Math.hypot(e.x, e.z)) * .8; }
      var bank = Math.sin(e.tp * .9) * .5 + (e.w > 0 ? .3 : -.3), cb = Math.cos(bank), sb = Math.sin(bank), cyw = Math.cos(yaw), syw = Math.sin(yaw), cpt = Math.cos(pitch), spt = Math.sin(pitch);
      var V = {}, ok = true, k;
      for (k in MESH) { var v = MESH[k], x = v[0] * s, y = v[1] * s, z = v[2] * s; var x1 = x * cb - y * sb, y1 = x * sb + y * cb; var y2 = y1 * cpt - z * spt, z2 = y1 * spt + z * cpt; var x3 = x1 * cyw + z2 * syw, z3 = -x1 * syw + z2 * cyw; var p = cam(e.x + x3, e.y + y2, e.z + z3); if (p.z < 2) { ok = false; break; } V[k] = scr(p); }
      if (!ok) { return; }
      var fl = e.flash;
      FACES.forEach(function (f) { var a = V[f[0]], b = V[f[1]], cc = V[f[2]], area = (b.x - a.x) * (cc.y - a.y) - (b.y - a.y) * (cc.x - a.x); var col = f[3] % 2 ? T.col[1] : T.col[0]; if (f[3] > 1) { col = '#b8c2d4'; } if (fl > 0) { col = '#ffb0a0'; } poly([a, b, cc], col, '#2a3144'); });
      if (e.type === 'glider') { c.strokeStyle = 'rgba(70,120,190,.45)'; c.lineWidth = .6; c.beginPath(); c.moveTo(V.L.x, V.L.y); c.lineTo(V.T.x, V.T.y); c.lineTo(V.R.x, V.R.y); c.stroke(); }
      if (e.type === 'crumpler') { c.fillStyle = 'rgba(80,60,30,.5)'; c.beginPath(); c.arc(V.T.x, V.T.y, 1.6 + 8 / Math.max(1, d / 18), 0, 7); c.fill(); }
      if (e.type === 'boss') { c.fillStyle = '#c0372a'; c.font = '700 ' + Math.max(6, 70 / (d / 40)) + 'px Courier New'; c.textAlign = 'center'; c.fillText('MEMO', (V.N.x + V.T.x) / 2, (V.N.y + V.T.y) / 2); }
    }
    function render() {
      var st = S; c.save(); if (shake > 0) { c.translate((Math.random() - .5) * 10 * shake, (Math.random() - .5) * 10 * shake); }
      var hy = CY + F * Math.tan(st.pit), sg = c.createLinearGradient(0, 0, 0, Math.max(40, hy)); sg.addColorStop(0, '#3a7bd5'); sg.addColorStop(.7, '#9ccdf2'); sg.addColorStop(1, '#f4e3c6'); c.fillStyle = sg; c.fillRect(-20, -20, W + 40, Math.max(0, hy) + 22);
      /* sun + clouds */
      var sp = cam(300, 140, 420); if (sp.z > 1) { var ss = scr(sp); c.fillStyle = 'rgba(255,244,190,.9)'; c.beginPath(); c.arc(ss.x, ss.y, 22, 0, 7); c.fill(); c.fillStyle = 'rgba(255,244,190,.25)'; c.beginPath(); c.arc(ss.x, ss.y, 44, 0, 7); c.fill(); }
      clouds.forEach(function (cl) { var p = cam(Math.sin(cl.a) * 500, Math.tan(cl.e) * 500, Math.cos(cl.a) * 500); if (p.z < 5) { return; } var q = scr(p); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(q.x, q.y, cl.s, cl.s * .26, 0, 0, 7); c.ellipse(q.x - cl.s * .4, q.y + 4, cl.s * .6, cl.s * .2, 0, 0, 7); c.ellipse(q.x + cl.s * .45, q.y + 5, cl.s * .55, cl.s * .18, 0, 0, 7); c.fill(); });
      /* graph-paper ground */
      c.fillStyle = '#f7f3e6'; c.fillRect(-20, hy, W + 40, H); var i;
      c.strokeStyle = 'rgba(70,130,200,.55)'; c.lineWidth = .8; for (i = 0; i < 26; i++) { var z = 30 + ((i * 16 - st.scroll * .9) % 416 + 416) % 416, y = hy + F * 40 / z * 1; if (y < H + 5) { c.beginPath(); c.moveTo(-20, y); c.lineTo(W + 20, y); c.stroke(); } }
      var vx = CX - F * Math.tan(st.yaw) * 1.0; for (i = -12; i <= 12; i++) { var xb = vx + i * 150; c.beginPath(); c.moveTo(vx + i * 6, hy); c.lineTo(xb, H + 30); c.stroke(); }
      c.strokeStyle = 'rgba(210,60,60,.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(vx - 40, hy); c.lineTo(vx - 520, H + 30); c.stroke();
      var hg = c.createLinearGradient(0, hy - 3, 0, hy + 36); hg.addColorStop(0, 'rgba(255,255,255,.9)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(-20, hy - 3, W + 40, 40);
      /* enemies far to near, balls, missiles, fx */
      var list = E.slice().sort(function (a, b) { return cam(b.x, b.y, b.z).z - cam(a.x, a.y, a.z).z; });
      list.forEach(function (e) { drawPlane(e); });
      B.forEach(function (b) { var p = cam(b.x, b.y, b.z); if (p.z < 2) { return; } var q = scr(p), r = Math.max(1.5, 140 / p.z); c.fillStyle = '#fafafa'; c.strokeStyle = '#8a93a8'; c.lineWidth = .8; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,60,40,.75)'; c.beginPath(); c.arc(q.x, q.y, r + 3, 0, 7); c.stroke(); });
      M.forEach(function (m) { m.trail.forEach(function (t, i) { var p = cam(t[0], t[1], t[2]); if (p.z < 2) { return; } var q = scr(p); c.fillStyle = 'rgba(255,200,120,' + (i / 10).toFixed(2) + ')'; c.beginPath(); c.arc(q.x, q.y, 1 + i * .25, 0, 7); c.fill(); }); var p = cam(m.x, m.y, m.z); if (p.z > 1) { var q = scr(p); c.fillStyle = '#d6262a'; c.fillRect(q.x - 3, q.y - 3, 6, 6); c.fillStyle = '#fff'; c.fillRect(q.x - 1.5, q.y - 1.5, 3, 3); } });
      FX.forEach(function (f) { var p = cam(f.x, f.y, f.z); if (p.z < 8) { return; } var q = scr(p); if (f.tr) { c.strokeStyle = 'rgba(255,224,122,.9)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(CX - 90, H - 82); c.lineTo(CX - 2, CY + 2); c.moveTo(CX + 90, H - 82); c.lineTo(CX + 2, CY + 2); c.stroke(); return; } c.fillStyle = f.col; c.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4)); c.fillRect(q.x, q.y, Math.min(7, Math.max(1.5, f.r * 90 / p.z)), Math.min(7, Math.max(1.5, f.r * 90 / p.z))); c.globalAlpha = 1; });
      P.forEach(function (p) { var q = cam(p.e.x, p.e.y, p.e.z); if (q.z < 2) { return; } var s2 = scr(q); c.save(); c.translate(s2.x, s2.y - (1.1 - p.life) * 18); c.rotate(-.2); var sc = Math.min(1, (1.1 - p.life) * 8 + .6); c.scale(sc, sc); c.font = '900 14px "Courier New",monospace'; c.textAlign = 'center'; c.strokeStyle = '#c0372a'; c.lineWidth = 2; var w = c.measureText(p.txt).width + 10; c.strokeRect(-w / 2, -12, w, 18); c.fillStyle = '#c0372a'; c.fillText(p.txt, 0, 2); c.font = '700 9px Arial'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2.4; c.strokeText('+' + p.pts, 0, 20); c.fillText('+' + p.pts, 0, 20); c.restore(); });
      hud(st); cockpit(st);
      if (flash > 0) { c.fillStyle = 'rgba(255,40,30,' + (flash * .35).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
      c.restore();
    }
    function hud(st) {
      c.strokeStyle = '#6dffa4'; c.fillStyle = '#6dffa4'; c.lineWidth = 1.2; c.shadowColor = '#34ff7a'; c.shadowBlur = 4;
      c.beginPath(); c.arc(CX, CY, 16, 0, 7); c.moveTo(CX - 26, CY); c.lineTo(CX - 8, CY); c.moveTo(CX + 8, CY); c.lineTo(CX + 26, CY); c.moveTo(CX, CY - 26); c.lineTo(CX, CY - 8); c.moveTo(CX, CY + 8); c.lineTo(CX, CY + 26); c.stroke();
      c.lineWidth = .8; for (var i = -2; i <= 2; i++) { if (!i) { continue; } var y = CY - F * Math.tan(i * .17 - st.pit) * .55; if (y > 70 && y < DASH() - 8) { c.beginPath(); c.moveTo(CX - 50, y); c.lineTo(CX - 28, y); c.moveTo(CX + 28, y); c.lineTo(CX + 50, y); c.stroke(); c.font = '600 6px Arial'; c.textAlign = 'left'; c.fillText(String(Math.abs(i * 10)), CX + 52, y + 2); } }
      /* compass */
      c.font = '600 7px Arial'; c.textAlign = 'center'; var hd = ((st.yaw * 180 / Math.PI) % 360 + 360) % 360; c.fillText('HDG ' + String(Math.round(hd)).padStart(3, '0'), CX, 52);
      E.forEach(function (e) { var p = cam(e.x, e.y, e.z); if (p.z < 2) { return; } var q = scr(p); if (q.x < 6 || q.x > W - 6 || q.y < 28 || q.y > DASH() - 4) { return; } var r = Math.max(7, e.T.s * 11 / p.z * 12); var lk = st.lock === e; c.strokeStyle = lk ? (st.lockT >= 1 ? '#ff4a3a' : '#ffd34a') : '#6dffa4'; c.lineWidth = lk ? 1.6 : .9; c.beginPath(); c.moveTo(q.x - r, q.y - r + 4); c.lineTo(q.x - r, q.y - r); c.lineTo(q.x - r + 4, q.y - r); c.moveTo(q.x + r - 4, q.y - r); c.lineTo(q.x + r, q.y - r); c.lineTo(q.x + r, q.y - r + 4); c.moveTo(q.x - r, q.y + r - 4); c.lineTo(q.x - r, q.y + r); c.lineTo(q.x - r + 4, q.y + r); c.moveTo(q.x + r - 4, q.y + r); c.lineTo(q.x + r, q.y + r); c.lineTo(q.x + r, q.y + r - 4); c.stroke(); if (lk) { c.beginPath(); c.arc(q.x, q.y, r + 5, -1.57, -1.57 + 6.283 * st.lockT); c.stroke(); c.font = '700 7px Arial'; c.fillStyle = st.lockT >= 1 ? '#ff4a3a' : '#ffd34a'; c.textAlign = 'center'; c.fillText(st.lockT >= 1 ? 'LOCKED ' + e.T.nm : 'LOCKING', q.x, q.y + r + 12); } if (e.type === 'boss') { c.fillStyle = '#400'; c.fillRect(CX - 60, 60, 120, 5); c.fillStyle = '#ff4a3a'; c.fillRect(CX - 60, 60, 120 * e.hp / e.mhp, 5); c.font = '700 7px Arial'; c.fillStyle = '#ff9a8a'; c.textAlign = 'center'; c.fillText('MEGA MEMO', CX, 73); } c.fillStyle = '#6dffa4'; });
      /* off-screen pointer to nearest */
      var near = null, nd = 1e9; E.forEach(function (e) { var d = Math.hypot(e.x, e.y, e.z); if (d < nd) { nd = d; near = e; } }); if (near) { var p = cam(near.x, near.y, near.z), off = p.z < 2 || Math.abs(F * p.x / p.z) > CX - 8; if (off) { var ang = Math.atan2(p.z < 0 ? -p.x : p.x, 40), dir = (p.x >= 0 ? 1 : -1); c.fillStyle = 'rgba(255,200,80,.9)'; c.beginPath(); c.moveTo(CX + dir * 200, 80); c.lineTo(CX + dir * 186, 70); c.lineTo(CX + dir * 186, 90); c.closePath(); c.fill(); } }
      c.shadowBlur = 0; c.fillStyle = '#6dffa4'; c.font = '700 9px "Courier New",monospace'; c.textAlign = 'left'; c.fillText('SCORE ' + st.score, 62, 50); c.fillText('x' + st.combo + ' COMBO', 62, 62); c.textAlign = 'right'; c.fillText('WAVE ' + st.wave, W - 62, 50); c.fillText('KILLS ' + st.kills, W - 62, 62);
      if (st.bannerT > 0) { c.textAlign = 'center'; c.font = '900 ' + (st.banner.length > 14 ? 15 : 22) + 'px "Courier New",monospace'; c.fillStyle = 'rgba(255,255,255,' + Math.min(1, st.bannerT).toFixed(2) + ')'; c.strokeStyle = '#1b2a4a'; c.lineWidth = 3; c.strokeText(st.banner, CX, 100); c.fillText(st.banner, CX, 100); }
    }
    function DASH() { return 262; }
    function rrect(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    var BTNS = [{ id: 'gun', x: 342, y: 288, w: 42, h: 42, t: 'hold', lab: 'STAPLE GUN', key: 'SPACE', L: 'A' }, { id: 'stamp', x: 416, y: 288, w: 42, h: 42, t: 'hold', lab: 'STAMP MISSILE', key: 'X', L: 'B' }];
    function cockpit(st) {
      /* canopy frame */
      c.fillStyle = '#0a0c12'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 16); c.quadraticCurveTo(W / 2, 52, 0, 16); c.fill(); c.fillStyle = '#0a0c12'; c.beginPath(); c.moveTo(0, 0); c.lineTo(46, 0); c.lineTo(8, DASH() + 6); c.lineTo(0, DASH() + 6); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 46, 0); c.lineTo(W - 8, DASH() + 6); c.lineTo(W, DASH() + 6); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 16); c.quadraticCurveTo(W / 2, 52, W, 16); c.stroke();
      /* dash */
      var dg = c.createLinearGradient(0, DASH(), 0, H); dg.addColorStop(0, '#2a2e3a'); dg.addColorStop(.1, '#121521'); dg.addColorStop(1, '#06070b'); c.fillStyle = dg; c.beginPath(); c.moveTo(0, DASH() + 12); c.quadraticCurveTo(W / 2, DASH() - 14, W, DASH() + 12); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(0, DASH() + 12); c.quadraticCurveTo(W / 2, DASH() - 14, W, DASH() + 12); c.stroke();
      /* radar */
      var rx = 70, ry = 314, rr = 40; c.fillStyle = '#04120a'; c.beginPath(); c.arc(rx, ry, rr + 3, 0, 7); c.fillStyle = '#2a2e3a'; c.fill(); c.fillStyle = '#04140b'; c.beginPath(); c.arc(rx, ry, rr, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,255,140,.35)'; c.lineWidth = .8; c.beginPath(); c.arc(rx, ry, rr * .5, 0, 7); c.moveTo(rx - rr, ry); c.lineTo(rx + rr, ry); c.moveTo(rx, ry - rr); c.lineTo(rx, ry + rr); c.stroke();
      var sw = (performance.now() / 1400) % 1 * 6.283; c.strokeStyle = 'rgba(120,255,170,.6)'; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(sw) * rr, ry + Math.sin(sw) * rr); c.stroke();
      c.fillStyle = '#9bffc0'; c.beginPath(); c.moveTo(rx, ry - 4); c.lineTo(rx + 3, ry + 3); c.lineTo(rx - 3, ry + 3); c.fill();
      E.forEach(function (e) { var rel = Math.atan2(e.x, e.z) - st.yaw, d = Math.min(1, Math.hypot(e.x, e.z) / 260); c.fillStyle = e.type === 'crumpler' ? '#ffb84a' : e.type === 'boss' ? '#ff4a3a' : '#ffffff'; c.beginPath(); c.arc(rx + Math.sin(rel) * d * rr, ry - Math.cos(rel) * d * rr, e.type === 'boss' ? 3.4 : 2, 0, 7); c.fill(); });
      B.forEach(function (b) { var rel = Math.atan2(b.x, b.z) - st.yaw, d = Math.min(1, Math.hypot(b.x, b.z) / 260); c.fillStyle = '#ff6a5a'; c.fillRect(rx + Math.sin(rel) * d * rr - 1, ry - Math.cos(rel) * d * rr - 1, 2, 2); });
      c.fillStyle = '#6dffa4'; c.font = '600 6px Arial'; c.textAlign = 'center'; c.fillText('RADAR', rx, ry + rr + 9);
      /* hull, heat, stamps */
      var gx = 128; c.font = '700 7px Arial'; c.textAlign = 'left'; c.fillStyle = '#9fb0d8'; c.fillText('HULL', gx, 290); c.fillStyle = '#1a1d28'; c.fillRect(gx + 26, 284, 130, 8); c.fillStyle = st.hull < 30 ? '#ff4a3a' : st.hull < 60 ? '#ffd34a' : '#6dffa4'; c.fillRect(gx + 26, 284, 130 * Math.max(0, st.hull) / 100, 8);
      c.fillStyle = '#9fb0d8'; c.fillText('HEAT', gx, 306); c.fillStyle = '#1a1d28'; c.fillRect(gx + 26, 300, 130, 8); c.fillStyle = st.jam > 0 ? '#ff4a3a' : st.heat > 70 ? '#ff9a3a' : '#7ec8ff'; c.fillRect(gx + 26, 300, 130 * Math.min(1, st.heat / 100), 8); if (st.jam > 0) { c.fillStyle = '#ff4a3a'; c.font = '800 8px Arial'; c.fillText('PAPER JAM', gx + 62, 322); }
      c.fillStyle = '#9fb0d8'; c.font = '700 7px Arial'; c.fillText('STAMPS', gx, 338); for (var i = 0; i < 5; i++) { c.fillStyle = i < st.stamps ? '#d6262a' : '#2a1416'; c.fillRect(gx + 36 + i * 24, 331, 19, 10); if (i < st.stamps) { c.fillStyle = '#fff'; c.font = '700 6px Arial'; c.fillText('OK', gx + 40 + i * 24, 339); } }
      /* buttons */
      BTNS.forEach(function (b) {
        var on = b.id === 'gun' ? (K.gun || ptrDown || held.gun) : (K.stamp || held.stamp);
        abBtn(c, b.x + 21, b.y + 21, 20, b.L, !!on);
        c.fillStyle = '#ffd34a'; c.font = '700 7px Arial'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(b.lab, b.x + 21, b.y + 56); c.fillStyle = '#9fb0d8'; c.font = '600 6px Arial'; c.fillText(b.key + (b.id === 'gun' ? ' (HOLD)' : ' (PRESS)'), b.x + 21, b.y + 65);
      });
    }
    function draw() { try { render(); } catch (e) { console.warn(e); } }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); } catch (e) { console.warn(e); } draw(); timers.raf = requestAnimationFrame(frame); }

    /* ---------- input ---------- */
    function cpos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function hitBtn(p) { for (var i = 0; i < BTNS.length; i++) { var b = BTNS[i]; if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { return b; } } return null; }
    cv.addEventListener('pointerdown', function (e) { if (S.ph !== 'run') { return; } var p = cpos(e), b = hitBtn(p); try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); if (b) { held[e.pointerId] = b.id; if (b.id === 'gun') { K.gun = 1; } else { K.stamp = 1; } } else { held[e.pointerId] = 'ptr'; ptrDown = true; aim.on = 1; aimTo(p); } });
    function aimTo(p) { aim.x = Math.max(-1, Math.min(1, (p.x - CX) / (W / 2))); aim.y = Math.max(-1, Math.min(1, (p.y - CY) / (DASH() - CY))); }
    cv.addEventListener('pointermove', function (e) { var p = cpos(e); if (held[e.pointerId] && held[e.pointerId] !== 'ptr') { return; } if (p.y < DASH()) { aim.on = 1; aimTo(p); } else if (!held[e.pointerId]) { aim.on = 0; } });
    cv.addEventListener('pointerleave', function () { if (!ptrDown) { aim.on = 0; aim.x = aim.y = 0; } });
    function up(e) { var h = held[e.pointerId]; if (!h) { return; } delete held[e.pointerId]; if (h === 'gun') { K.gun = 0; } else if (h === 'stamp') { K.stamp = 0; } else { ptrDown = false; } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    timers.keys = function (e) {
      var k = e.key; if (S.ph !== 'run') { return; }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 1; e.preventDefault(); } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.u = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.d = 1; e.preventDefault(); }
      else if (k === ' ' || k === 'z' || k === 'Z' || k === 'GamepadA') { K.gun = 1; e.preventDefault(); } else if (k === 'x' || k === 'X' || k === 'GamepadB' || k === 'Shift') { K.stamp = 1; e.preventDefault(); }
    };
    timers.keysUp = function (e) {
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 0; } else if (k === 'ArrowUp' || k === 'w' || k === 'W') { K.u = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S') { K.d = 0; } else if (k === ' ' || k === 'z' || k === 'Z' || k === 'GamepadA') { K.gun = 0; } else if (k === 'x' || k === 'X' || k === 'GamepadB' || k === 'Shift') { K.stamp = 0; }
    };
    window.addEventListener('keydown', timers.keys); window.addEventListener('keyup', timers.keysUp);
    draw(); timers.raf = requestAnimationFrame(frame);
    root.PaperAce._d = { S: function () { return S; }, K: K, E: function () { return E; }, cam: cam };
  }
  root.PaperAce = { mount: mount, stop: stop, pad: { dpad: 'Aim the jet: left/right turn, up/down climb and dive (keyboard: arrows or WASD)', a: 'Hold: staple cannon (keyboard: SPACE)', b: 'Press: homing rubber-stamp missile (keyboard: X). Hold a plane in your gunsight to lock first.' } };
})(window);
