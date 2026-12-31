/* RESCUE GRID: a night-time city grid seen from above, with cars you can drive.
   Fire truck: drive to fires and hold Space to put them out. Ambulance: drive to accident scenes, load the injured, take them to the hospital.
   Sports car: cruise the streets and collect the rings. Opened by the car key in the lobby: Rescue.open(). */
(function (root) {
  var CX = 10, CY = 8, BS = 220, RD = 76, CELL = BS + RD, WW = CX * CELL + RD, WH = CY * CELL + RD;
  var TAU = Math.PI * 2, over = null, HS = 'sam-rescue-hs';
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hsGet(k) { try { return +(JSON.parse(sessionStorage.getItem(HS) || '{}')[k] || 0); } catch (e) { return 0; } }
  function hsSet(k, v) { try { var o = JSON.parse(sessionStorage.getItem(HS) || '{}'); if (v > (o[k] || 0)) { o[k] = v; sessionStorage.setItem(HS, JSON.stringify(o)); return true; } } catch (e) { } return false; }

  /* ---------- the map ---------- */
  var blocks = [], HOSP = { cx: 6, cy: 3 }, FIRE_ST = { cx: 2, cy: 5 }, EMS_ST = { cx: 3, cy: 5 }, PARKS = { '1,1': 1, '8,2': 1, '4,6': 1, '7,6': 1, '0,3': 1 };
  (function () {
    for (var j = 0; j < CY; j++) { for (var i = 0; i < CX; i++) { var k = i + ',' + j, t = 'bld'; if (i === HOSP.cx && j === HOSP.cy) { t = 'hosp'; } else if (i === FIRE_ST.cx && j === FIRE_ST.cy) { t = 'fire'; } else if (i === EMS_ST.cx && j === EMS_ST.cy) { t = 'ems'; } else if (PARKS[k]) { t = 'park'; }
      blocks.push({ i: i, j: j, x: RD + i * CELL, y: RD + j * CELL, w: BS, h: BS, t: t, s: i * 17 + j * 5 }); } }
  })();
  function blockAt(i, j) { return blocks[j * CX + i]; }

  /* the static city is drawn once to an offscreen canvas */
  function buildCity() {
    var cv = document.createElement('canvas'); cv.width = WW; cv.height = WH; var g = cv.getContext('2d');
    g.fillStyle = '#16181f'; g.fillRect(0, 0, WW, WH);
    /* road paint */
    var i, j, x, y;
    g.strokeStyle = 'rgba(255,211,74,.55)'; g.lineWidth = 2; g.setLineDash([18, 16]);
    for (i = 0; i <= CX; i++) { x = i * CELL + RD / 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, WH); g.stroke(); }
    for (j = 0; j <= CY; j++) { y = j * CELL + RD / 2; g.beginPath(); g.moveTo(0, y); g.lineTo(WW, y); g.stroke(); }
    g.setLineDash([]);
    /* kerbs and crosswalks */
    g.fillStyle = 'rgba(235,235,235,.55)';
    for (i = 0; i <= CX; i++) { for (j = 0; j <= CY; j++) { var ix = i * CELL, iy = j * CELL; for (var k = 0; k < 6; k++) { g.fillRect(ix + 6 + k * 11, iy - 10 + (j === 0 ? 10 : 0), 6, 9); g.fillRect(ix + 6 + k * 11, iy + RD + 1, 6, 9); g.fillRect(ix - 10 + (i === 0 ? 10 : 0), iy + 6 + k * 11, 9, 6); g.fillRect(ix + RD + 1, iy + 6 + k * 11, 9, 6); } } }
    /* blocks */
    blocks.forEach(function (b) {
      var x0 = b.x, y0 = b.y, w = b.w, h = b.h, r = rnd(b.s);
      g.fillStyle = '#2b2d36'; g.fillRect(x0 - 6, y0 - 6, w + 12, h + 12); /* pavement */
      if (b.t === 'park') {
        g.fillStyle = '#1f3a28'; g.fillRect(x0, y0, w, h); g.fillStyle = '#26462f'; for (var p = 0; p < 18; p++) { g.beginPath(); g.arc(x0 + 20 + rnd(b.s + p) * (w - 40), y0 + 20 + rnd(b.s + p * 3) * (h - 40), 14 + rnd(p + b.s) * 14, 0, TAU); g.fill(); }
        g.strokeStyle = '#4a4333'; g.lineWidth = 8; g.beginPath(); g.moveTo(x0, y0 + h / 2); g.lineTo(x0 + w, y0 + h / 2); g.moveTo(x0 + w / 2, y0); g.lineTo(x0 + w / 2, y0 + h); g.stroke();
        g.fillStyle = '#2d6b8c'; g.beginPath(); g.ellipse(x0 + w / 2, y0 + h / 2, 32, 24, 0, 0, TAU); g.fill(); return;
      }
      /* facade strip (the lit side of the building seen from above) */
      var base = b.t === 'hosp' ? '#d9dde4' : b.t === 'fire' ? '#7d1f1c' : b.t === 'ems' ? '#c9ccd2' : ['#3a3d4a', '#3b3631', '#2f3a44', '#403846', '#33383a'][(r * 5) | 0];
      g.fillStyle = base; g.fillRect(x0, y0, w, h);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y0 + h - 18, w, 18); g.fillRect(x0 + w - 14, y0, 14, h);
      /* lit windows along the bottom and right edges */
      for (var q = 0; q < 12; q++) { g.fillStyle = rnd(b.s + q * 9) > .35 ? 'rgba(255,214,120,.85)' : 'rgba(40,44,60,.9)'; g.fillRect(x0 + 8 + q * 17, y0 + h - 13, 11, 7); }
      for (q = 0; q < 12; q++) { g.fillStyle = rnd(b.s + q * 5 + 77) > .4 ? 'rgba(255,214,120,.8)' : 'rgba(40,44,60,.9)'; g.fillRect(x0 + w - 11, y0 + 8 + q * 17, 6, 11); }
      /* rooftop */
      var rx = x0 + 12, ry = y0 + 12, rw = w - 32, rh = h - 36;
      g.fillStyle = b.t === 'hosp' ? '#eef1f6' : b.t === 'fire' ? '#9a2a26' : b.t === 'ems' ? '#e3e6ec' : 'rgba(255,255,255,.05)'; g.fillRect(rx, ry, rw, rh);
      g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2; g.strokeRect(rx + .5, ry + .5, rw - 1, rh - 1);
      if (b.t === 'hosp') {
        g.fillStyle = '#d4202a'; g.fillRect(rx + rw / 2 - 12, ry + 24, 24, 78); g.fillRect(rx + rw / 2 - 39, ry + 51, 78, 24);
        g.strokeStyle = '#d4202a'; g.lineWidth = 5; g.beginPath(); g.arc(rx + rw / 2, ry + rh - 44, 30, 0, TAU); g.stroke(); g.fillStyle = '#d4202a'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.fillText('H', rx + rw / 2, ry + rh - 32);
        g.font = '800 12px "IBM Plex Mono",monospace'; g.fillStyle = '#a21a22'; g.fillText('HOSPITAL', rx + rw / 2, ry + rh - 90);
        g.fillStyle = 'rgba(212,32,42,.18)'; g.fillRect(x0 + w / 2 - 50, y0 + h, 100, RD / 2 - 2);
      } else if (b.t === 'fire' || b.t === 'ems') {
        g.fillStyle = b.t === 'fire' ? '#ffd34a' : '#d4202a'; g.font = '900 30px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText(b.t === 'fire' ? 'FIRE' : 'EMS', rx + rw / 2, ry + 52);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(rx + 14, ry + 80, rw - 28, 74); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; for (q = 1; q < 4; q++) { g.beginPath(); g.moveTo(rx + 14 + q * (rw - 28) / 4, ry + 80); g.lineTo(rx + 14 + q * (rw - 28) / 4, ry + 154); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '700 11px "IBM Plex Mono",monospace'; g.fillText(b.t === 'fire' ? 'STATION 7' : 'AMBULANCE BAY', rx + rw / 2, ry + 176);
      } else {
        /* ordinary rooftop: air conditioners, water tanks, a helipad now and then */
        var kind = (r * 4) | 0;
        for (q = 0; q < 6; q++) { var ax = rx + 14 + rnd(b.s + q * 11) * (rw - 60), ay = ry + 14 + rnd(b.s + q * 7) * (rh - 50); g.fillStyle = '#4b4f5c'; g.fillRect(ax, ay, 30, 20); g.fillStyle = '#2a2d36'; g.beginPath(); g.arc(ax + 15, ay + 10, 7, 0, TAU); g.fill(); }
        if (kind === 0) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(rx + rw / 2, ry + rh / 2, 40, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '800 40px Arial'; g.textAlign = 'center'; g.fillText('H', rx + rw / 2, ry + rh / 2 + 14); }
        if (kind === 1) { g.fillStyle = '#7b5a36'; g.beginPath(); g.arc(rx + rw - 40, ry + 40, 22, 0, TAU); g.fill(); g.fillStyle = '#5a4026'; g.beginPath(); g.arc(rx + rw - 40, ry + 40, 15, 0, TAU); g.fill(); }
        if (kind === 2) { g.fillStyle = '#245b3a'; for (q = 0; q < 5; q++) { g.beginPath(); g.arc(rx + 30 + rnd(b.s + q) * (rw - 60), ry + rh - 30 - rnd(b.s + q * 2) * 40, 12, 0, TAU); g.fill(); } }
      }
    });
    /* street lamps, glowing pools */
    for (i = 0; i <= CX; i++) { for (j = 0; j <= CY; j++) { var lx = i * CELL + RD / 2 + 40, ly = j * CELL + RD / 2 + 40, gr = g.createRadialGradient(lx, ly, 2, lx, ly, 70); gr.addColorStop(0, 'rgba(255,214,140,.22)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(lx - 70, ly - 70, 140, 140); } }
    return cv;
  }

  /* ---------- vehicles ---------- */
  var VEH = {
    fire: { name: 'Fire truck', len: 62, wid: 26, acc: 300, max: 330, turn: 2.0, grip: 7, body: '#d4202a', trim: '#ffd34a', r: 19 },
    amb: { name: 'Ambulance', len: 52, wid: 24, acc: 380, max: 400, turn: 2.3, grip: 7, body: '#f2f4f8', trim: '#d4202a', r: 17 },
    sport: { name: 'Sports car', len: 46, wid: 21, acc: 560, max: 640, turn: 2.6, grip: 3.2, body: '#f2c200', trim: '#d4202a', r: 15 }
  };
  function carBody(g, len, wid, col) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(2, 3, len / 2 + 2, wid / 2 + 3, 0, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); if (g.roundRect) { g.roundRect(-len / 2, -wid / 2, len, wid, 6); } else { g.rect(-len / 2, -wid / 2, len, wid); } g.fill(); }
  function drawVehicle(g, kind, T, braking, nitro, siren) {
    var V = VEH[kind], L = V.len, Wd = V.wid;
    if (kind === 'fire') {
      carBody(g, L, Wd, V.body); g.fillStyle = '#b3171f'; g.fillRect(-L / 2 + 3, -Wd / 2 + 3, L - 22, Wd - 6);
      g.fillStyle = '#c8ccd4'; g.fillRect(-L / 2 + 6, -3, L - 28, 6); for (var q = 0; q < 6; q++) { g.fillRect(-L / 2 + 8 + q * 7, -7, 2, 14); } /* ladder */
      g.fillStyle = '#ffd34a'; g.fillRect(-L / 2, -Wd / 2 + 2, 3, Wd - 4);
      g.fillStyle = '#1e3a52'; g.fillRect(L / 2 - 16, -Wd / 2 + 3, 10, Wd - 6); /* windshield */
      g.fillStyle = '#d9dde4'; g.fillRect(L / 2 - 4, -Wd / 2 + 2, 3, 5); g.fillRect(L / 2 - 4, Wd / 2 - 7, 3, 5);
      g.fillStyle = '#ffd34a'; g.fillRect(L / 2 - 20, -2, 3, 4); /* monitor */
    } else if (kind === 'amb') {
      carBody(g, L, Wd, V.body); g.fillStyle = '#d4202a'; g.fillRect(-L / 2 + 4, -2, L - 22, 4);
      g.fillStyle = '#d4202a'; g.fillRect(-L / 2 + 8, -6, 4, 12); g.fillRect(-L / 2 + 4, -2, 12, 4);
      g.fillStyle = '#1e3a52'; g.fillRect(L / 2 - 14, -Wd / 2 + 3, 9, Wd - 6);
    } else {
      carBody(g, L, Wd, V.body); g.fillStyle = '#d4202a'; g.fillRect(-L / 2 + 2, -2.5, L - 4, 2); g.fillRect(-L / 2 + 2, .5, L - 4, 2);
      g.fillStyle = '#16222c'; g.beginPath(); g.moveTo(L / 2 - 20, -Wd / 2 + 3); g.lineTo(L / 2 - 8, -Wd / 2 + 5); g.lineTo(L / 2 - 8, Wd / 2 - 5); g.lineTo(L / 2 - 20, Wd / 2 - 3); g.closePath(); g.fill();
      g.fillStyle = '#7a1018'; g.fillRect(-L / 2 - 1, -Wd / 2 - 1, 5, Wd + 2); /* spoiler */
    }
    /* head and tail lights */
    g.fillStyle = '#fff7c8'; g.fillRect(L / 2 - 2, -Wd / 2 + 2, 3, 4); g.fillRect(L / 2 - 2, Wd / 2 - 6, 3, 4);
    g.fillStyle = braking ? '#ff3030' : '#a01820'; g.fillRect(-L / 2 - 1, -Wd / 2 + 2, 3, 4); g.fillRect(-L / 2 - 1, Wd / 2 - 6, 3, 4);
    if (nitro) { var fl = 8 + Math.random() * 10; g.fillStyle = 'rgba(80,170,255,.9)'; g.beginPath(); g.moveTo(-L / 2 - 1, -4); g.lineTo(-L / 2 - fl, 0); g.lineTo(-L / 2 - 1, 4); g.fill(); }
    if (siren && kind !== 'sport') { var on = Math.floor(T * 6) % 2; g.fillStyle = on ? '#ff2a2a' : '#ffffff'; g.fillRect(L / 2 - 24, -Wd / 2 + 1, 5, 7); g.fillStyle = on ? '#2a6bff' : '#ff2a2a'; g.fillRect(L / 2 - 24, Wd / 2 - 8, 5, 7); }
  }
  function sirenGlow(g, x, y, T) { var on = Math.floor(T * 6) % 2; [['255,40,40', -1], ['60,120,255', 1]].forEach(function (c, ci) { var gr = g.createRadialGradient(x, y, 2, x, y, 120); var a = (ci === on ? .35 : .08); gr.addColorStop(0, 'rgba(' + c[0] + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + c[0] + ',0)'); g.fillStyle = gr; g.fillRect(x - 120, y - 120, 240, 240); }); }
  var CARC = ['#c24141', '#3f6fc2', '#d9d9d9', '#2f8f5f', '#8a5ac2', '#e08a2a', '#3a3a42'];
  function drawCivil(g, c) { g.save(); g.translate(c.x, c.y); g.rotate(c.a); carBody(g, 40, 19, c.col); g.fillStyle = 'rgba(20,30,44,.9)'; g.fillRect(2, -7, 11, 14); g.fillRect(-14, -7, 8, 14); g.fillStyle = '#fff7c8'; g.fillRect(19, -8, 2, 4); g.fillRect(19, 4, 2, 4); g.fillStyle = '#a01820'; g.fillRect(-21, -8, 2, 4); g.fillRect(-21, 4, 2, 4); g.restore(); }
  function drawFlame(g, x, y, s, T, seed) {
    var gl = g.createRadialGradient(x, y, 4, x, y, 90 * s); gl.addColorStop(0, 'rgba(255,140,40,.45)'); gl.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gl; g.fillRect(x - 90 * s, y - 90 * s, 180 * s, 180 * s);
    for (var i = 0; i < 9; i++) { var a = i / 9 * TAU + seed, rr = (18 + 14 * Math.sin(T * 7 + i * 2 + seed)) * s, fx = x + Math.cos(a) * rr * 1.2, fy = y + Math.sin(a) * rr * .9 - 6 * s;
      var h = (24 + 16 * Math.sin(T * 9 + i * 3)) * s; g.fillStyle = 'rgba(255,' + (80 + ((i * 29) % 90)) + ',20,.9)'; g.beginPath(); g.ellipse(fx, fy, 9 * s, h * .5, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,230,120,.9)'; g.beginPath(); g.ellipse(x, y - 4 * s, 11 * s, (14 + 6 * Math.sin(T * 12)) * s, 0, 0, TAU); g.fill();
    for (i = 0; i < 4; i++) { var py = ((T * 36 + i * 22 + seed * 9) % 90); g.fillStyle = 'rgba(80,80,86,' + (.45 - py / 220) + ')'; g.beginPath(); g.arc(x + Math.sin(py * .08 + i) * 10 * s, y - 20 * s - py * s, 8 + py / 8, 0, TAU); g.fill(); }
  }

  /* ---------- sound ---------- */
  var AC = null, sirenOsc = null, sirenGain = null, muted = false;
  function actx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
  function beep(f, d, ty, v) { if (muted) { return; } var a = actx(); if (!a) { return; } try { var o = a.createOscillator(), gn = a.createGain(); o.type = ty || 'sine'; o.frequency.value = f; gn.gain.value = v || .05; gn.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.connect(gn); gn.connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { } }
  function sirenOn(on) { var a = actx(); if (!a) { return; } try { if (on && !muted) { if (!sirenOsc) { sirenOsc = a.createOscillator(); sirenGain = a.createGain(); sirenOsc.type = 'triangle'; sirenGain.gain.value = .018; sirenOsc.connect(sirenGain); sirenGain.connect(a.destination); sirenOsc.start(); } sirenOsc.frequency.value = 640 + 260 * (Math.floor(performance.now() / 420) % 2); } else if (sirenOsc) { sirenOsc.stop(); sirenOsc.disconnect(); sirenOsc = null; } } catch (e) { sirenOsc = null; } }

  /* ---------- the game ---------- */
  function open(startMode) {
    if (over) { return; }
    var ov = document.createElement('div'); over = ov; ov.className = 'rs-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Rescue grid driving game');
    css();
    ov.innerHTML = '<canvas class="rs-cv" tabindex="0" aria-label="A night-time city grid seen from above. Drive the vehicle with the arrow keys or WASD."></canvas><div class="rs-hud" hidden></div><div class="rs-menu"></div><button type="button" class="rs-x" aria-label="Leave the game">Leave</button><button type="button" class="rs-mt" aria-label="Sound on or off">Sound: on</button><div class="rs-tc" hidden><div class="rs-pad"><button type="button" data-k="left" aria-label="Steer left">&#9664;</button><button type="button" data-k="right" aria-label="Steer right">&#9654;</button></div><div class="rs-pad rs-pr"><button type="button" data-k="act" class="rs-act" aria-label="Action">Spray</button><button type="button" data-k="brake" aria-label="Brake or reverse">Brake</button><button type="button" data-k="gas" class="rs-gas" aria-label="Accelerate">Gas</button></div></div>';
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    var cv = ov.querySelector('.rs-cv'), g = cv.getContext('2d'), hud = ov.querySelector('.rs-hud'), menu = ov.querySelector('.rs-menu'), tc = ov.querySelector('.rs-tc'), actBtn = ov.querySelector('.rs-act');
    var CITY = buildCity(), dpr = Math.min(2, window.devicePixelRatio || 1), VW = 0, VH = 0, raf = 0, last = 0, T = 0, dead = false;
    var keys = {}, touch = {}, mode = null, P = null, cam = { x: 0, y: 0 }, fires = [], accs = [], rings = [], civ = [], parts = [], scars = [], score = 0, lives = 3, msg = '', msgT = 0, spawnT = 0, carrying = null, load = null, ringN = 0, nitro = 0, over2 = false, flash = 0, started = false;
    function resize() { VW = innerWidth; VH = innerHeight; cv.width = VW * dpr; cv.height = VH * dpr; cv.style.width = VW + 'px'; cv.style.height = VH + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); tc.hidden = !(('ontouchstart' in window) || navigator.maxTouchPoints > 0); }
    resize(); window.addEventListener('resize', resize);
    function note(t, s) { msg = t; msgT = s || 3; }
    function roadPt() { var horiz = Math.random() < .5, i = (Math.random() * CX) | 0, j = (Math.random() * CY) | 0; return horiz ? { x: RD + i * CELL + BS * (.2 + Math.random() * .6), y: j * CELL + RD / 2 + (Math.random() < .5 ? -14 : 14), a: 0 } : { x: i * CELL + RD / 2 + (Math.random() < .5 ? -14 : 14), y: RD + j * CELL + BS * (.2 + Math.random() * .6), a: Math.PI / 2 }; }
    /* ambient traffic */
    function makeCiv() { civ = []; for (var n = 0; n < 26; n++) { var p = roadPt(); var dir = Math.random() < .5 ? 1 : -1; civ.push({ x: p.x, y: p.y, a: p.a + (dir < 0 ? Math.PI : 0), v: 55 + Math.random() * 60, col: CARC[(Math.random() * CARC.length) | 0], h: p.a === 0, lane: p.a === 0 ? p.y : p.x, dir: dir, hold: 0 }); } }
    function stepCiv(dt) {
      civ.forEach(function (c) {
        if (c.hold > 0) { c.hold -= dt; return; }
        var sp = c.v, nx, ny, hx = Math.cos(c.a), hy = Math.sin(c.a);
        /* slow for the player ahead */
        if (P) { var dx = P.x - c.x, dy = P.y - c.y, ah = dx * hx + dy * hy, sd = -dx * hy + dy * hx; if (ah > 0 && ah < 90 && Math.abs(sd) < 24) { sp = 0; } }
        nx = c.x + hx * sp * dt; ny = c.y + hy * sp * dt;
        if (c.h) { c.y += (c.lane - c.y) * .1; c.x = nx; if (c.x < 20) { c.x = WW - 20; } if (c.x > WW - 20) { c.x = 20; } } else { c.x += (c.lane - c.x) * .1; c.y = ny; if (c.y < 20) { c.y = WH - 20; } if (c.y > WH - 20) { c.y = 20; } }
      });
    }
    /* mode setup */
    function start(m) {
      mode = m; menu.hidden = true; hud.hidden = false; started = true; over2 = false; score = 0; lives = 3; fires = []; accs = []; rings = []; parts = []; scars = []; carrying = null; load = null; ringN = 0; spawnT = 0; flash = 0; nitro = 0;
      var st = m === 'fire' ? blockAt(FIRE_ST.cx, FIRE_ST.cy) : m === 'amb' ? blockAt(EMS_ST.cx, EMS_ST.cy) : blockAt(FIRE_ST.cx, FIRE_ST.cy);
      P = { kind: m, x: st.x + st.w / 2, y: st.y + st.h + RD / 2 - 14, a: 0, vx: 0, vy: 0, sp: 0, steer: 0, brake: false, water: 100 };
      cam.x = P.x - VW / 2; cam.y = P.y - VH / 2; makeCiv();
      if (m === 'fire') { addFire(); note('Fires are breaking out. Drive the fire truck to the flames and hold Space to spray.', 5); actBtn.textContent = 'Spray'; }
      else if (m === 'amb') { addAcc(); note('An accident has been reported. Follow the arrow, stop beside the injured person to load them.', 5); actBtn.textContent = 'Siren'; }
      else { for (var q = 0; q < 8; q++) { addRing(); } note('Free drive. Collect the glowing rings. Hold Shift (or Space) for nitro.', 5); actBtn.textContent = 'Nitro'; }
      ov.querySelector('.rs-cv').focus(); beep(520, .15, 'triangle');
    }
    function addFire() {
      var cand = blocks.filter(function (b) { return b.t === 'bld' && !b.burnt && !fires.some(function (f) { return f.b === b; }) && Math.hypot(b.x + b.w / 2 - P.x, b.y + b.h / 2 - P.y) > 500; });
      if (!cand.length) { return; } var b = cand[(Math.random() * cand.length) | 0]; fires.push({ b: b, x: b.x + b.w / 2 + (Math.random() - .5) * 60, y: b.y + b.h / 2 + (Math.random() - .5) * 60, hp: 100, t: 0, life: 70, seed: Math.random() * 9 });
    }
    function addAcc() {
      var tries = 0, p; do { p = roadPt(); tries++; } while (tries < 30 && Math.hypot(p.x - P.x, p.y - P.y) < 600);
      var ox = Math.cos(p.a + Math.PI / 2), oy = Math.sin(p.a + Math.PI / 2);
      accs.push({ x: p.x, y: p.y, a: p.a, life: 80, t: 0, picked: false, cars: [{ dx: -22 * Math.cos(p.a), dy: -22 * Math.sin(p.a), ra: .5, col: CARC[(Math.random() * 7) | 0] }, { dx: 24 * Math.cos(p.a) + ox * 10, dy: 24 * Math.sin(p.a) + oy * 10, ra: -.7, col: CARC[(Math.random() * 7) | 0] }] });
    }
    function addRing() { var p = roadPt(); rings.push({ x: p.x, y: p.y }); }
    /* ---------- menu ---------- */
    function menuHTML() {
      function card(m, t, d, svg) { return '<button type="button" class="rs-card" data-m="' + m + '"><svg viewBox="0 0 120 70" aria-hidden="true">' + svg + '</svg><b>' + t + '</b><span>' + d + '</span><i>Best: ' + hsGet(m) + (m === 'sport' ? ' rings' : ' points') + '</i></button>'; }
      return '<div class="rs-box"><h2>Rescue Grid</h2><p>You found the car keys. Pick a vehicle and hit the streets.</p><div class="rs-cards">' +
        card('fire', 'Fire truck', 'Drive to the fires and hold Space to put them out before the buildings burn.', '<rect x="14" y="24" width="92" height="26" rx="6" fill="#d4202a"/><rect x="22" y="34" width="52" height="5" fill="#c8ccd4"/><rect x="82" y="27" width="16" height="20" fill="#1e3a52"/><circle cx="34" cy="54" r="7" fill="#222"/><circle cx="84" cy="54" r="7" fill="#222"/><path d="M104 36q10-4 10-16" stroke="#6ec6ff" stroke-width="3" fill="none"/>') +
        card('amb', 'Ambulance', 'Race to the accidents, pick up the injured and rush them to the hospital.', '<rect x="14" y="24" width="86" height="26" rx="6" fill="#f2f4f8"/><rect x="40" y="31" width="20" height="5" fill="#d4202a"/><rect x="47" y="24" width="6" height="19" fill="#d4202a" transform="translate(0 0)"/><rect x="78" y="27" width="16" height="20" fill="#1e3a52"/><circle cx="32" cy="54" r="7" fill="#222"/><circle cx="82" cy="54" r="7" fill="#222"/><rect x="50" y="18" width="12" height="5" fill="#2a6bff"/>') +
        card('sport', 'Sports car', 'No emergency. Fast, low and loud. Cruise the grid and collect the rings.', '<path d="M12 44q4-14 24-16l22-6q22 0 34 8q16 2 16 14z" fill="#f2c200"/><path d="M44 28l12-6q16 0 22 8z" fill="#16222c"/><rect x="14" y="40" width="92" height="4" fill="#d4202a"/><circle cx="34" cy="50" r="8" fill="#222"/><circle cx="88" cy="50" r="8" fill="#222"/>') +
        '</div><p class="rs-keys">Arrows or WASD to drive. Space: spray or siren or nitro. H: horn. Esc: leave. M: sound.</p></div>';
    }
    function showMenu() { started = false; menu.hidden = false; hud.hidden = true; menu.innerHTML = menuHTML(); sirenOn(false); }
    menu.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { start(b.getAttribute('data-m')); } });
    /* ---------- input ---------- */
    function kd(e) {
      var k = e.key; if (k === 'Escape') { close(); return; } if (k === 'm' || k === 'M') { toggleMute(); return; } if (k === 'h' || k === 'H') { hornT = .35; beep(P && P.kind === 'sport' ? 420 : 330, .3, 'square', .06); e.preventDefault(); return; }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Shift'].indexOf(k) >= 0 || /^[wasdWASD]$/.test(k)) { e.preventDefault(); } keys[k.length === 1 ? k.toLowerCase() : k] = true;
    }
    function ku(e) { var k = e.key; keys[k.length === 1 ? k.toLowerCase() : k] = false; }
    document.addEventListener('keydown', kd, true); document.addEventListener('keyup', ku, true);
    tc.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-k]'); if (b) { touch[b.getAttribute('data-k')] = true; e.preventDefault(); } });
    var tu = function () { touch = {}; }; document.addEventListener('pointerup', tu); document.addEventListener('pointercancel', tu);
    function toggleMute() { muted = !muted; ov.querySelector('.rs-mt').textContent = 'Sound: ' + (muted ? 'off' : 'on'); if (muted) { sirenOn(false); } }
    ov.querySelector('.rs-mt').onclick = toggleMute; ov.querySelector('.rs-x').onclick = function () { if (started) { endGame(true); } else { close(); } };
    function inp() { return { up: keys.ArrowUp || keys.w || touch.gas, dn: keys.ArrowDown || keys.s || touch.brake, l: keys.ArrowLeft || keys.a || touch.left, r: keys.ArrowRight || keys.d || touch.right, act: keys[' '] || touch.act, sh: keys.Shift } ; }
    /* ---------- physics ---------- */
    function step(dt) {
      var V = VEH[P.kind], I = inp(), fx = Math.cos(P.a), fy = Math.sin(P.a), fwd = P.vx * fx + P.vy * fy, lat = -P.vx * fy + P.vy * fx;
      var boost = P.kind === 'sport' && (I.sh || I.act) && fwd > 40; nitro = boost ? 1 : 0;
      var maxS = V.max * (boost ? 1.4 : 1), acc = V.acc * (boost ? 1.8 : 1);
      P.brake = false;
      if (I.up) { fwd += acc * dt; } else if (I.dn) { if (fwd > 20) { fwd -= acc * 1.6 * dt; P.brake = true; } else { fwd -= acc * .55 * dt; } } else { fwd -= fwd * Math.min(1, 1.1 * dt); if (Math.abs(fwd) < 6) { fwd = 0; } }
      fwd = clamp(fwd, -maxS * .4, maxS);
      var st = (I.r ? 1 : 0) - (I.l ? 1 : 0); P.steer += (st - P.steer) * Math.min(1, 9 * dt);
      var tr = V.turn * clamp(Math.abs(fwd) / 130, 0, 1) * (fwd < 0 ? -1 : 1) * (1 - Math.min(.4, Math.abs(fwd) / (maxS * 3)));
      P.a += P.steer * tr * dt; fx = Math.cos(P.a); fy = Math.sin(P.a);
      lat -= lat * Math.min(1, V.grip * dt); if (P.kind === 'sport' && Math.abs(st) && Math.abs(fwd) > 300) { lat += P.steer * 22 * dt * 10; }
      P.vx = fx * fwd - fy * lat; P.vy = fy * fwd + fx * lat;
      P.x += P.vx * dt; P.y += P.vy * dt; P.sp = Math.hypot(P.vx, P.vy);
      /* world edge */
      if (P.x < V.r) { P.x = V.r; P.vx = Math.abs(P.vx) * .3; } if (P.y < V.r) { P.y = V.r; P.vy = Math.abs(P.vy) * .3; } if (P.x > WW - V.r) { P.x = WW - V.r; P.vx = -Math.abs(P.vx) * .3; } if (P.y > WH - V.r) { P.y = WH - V.r; P.vy = -Math.abs(P.vy) * .3; }
      /* buildings and parks are solid, except the station aprons */
      for (var n = 0; n < blocks.length; n++) {
        var b = blocks[n], bx0 = b.x - 4, by0 = b.y - 4, bx1 = b.x + b.w + 4, by1 = b.y + b.h + 4;
        if (P.x < bx0 - V.r || P.x > bx1 + V.r || P.y < by0 - V.r || P.y > by1 + V.r) { continue; }
        var qx = clamp(P.x, bx0, bx1), qy = clamp(P.y, by0, by1), dx = P.x - qx, dy = P.y - qy, d = Math.hypot(dx, dy);
        if (d < V.r) { var nx, ny; if (d < .001) { nx = 0; ny = -1; d = 0; } else { nx = dx / d; ny = dy / d; } P.x = qx + nx * V.r; P.y = qy + ny * V.r; var vn = P.vx * nx + P.vy * ny; if (vn < 0) { if (vn < -140) { thud(-vn); } P.vx -= 1.6 * vn * nx; P.vy -= 1.6 * vn * ny; P.vx *= .6; P.vy *= .6; } }
      }
      /* knock into traffic */
      civ.forEach(function (c) { var dx = c.x - P.x, dy = c.y - P.y, d = Math.hypot(dx, dy); if (d < V.r + 18 && d > .01) { var nn = (V.r + 18 - d); c.x += dx / d * nn * .6; c.y += dy / d * nn * .6; P.x -= dx / d * nn * .4; P.y -= dy / d * nn * .4; if (P.sp > 120) { thud(P.sp * .6); c.hold = 1.2; P.vx *= .55; P.vy *= .55; } } });
    }
    var lastThud = 0; function thud(v) { if (T - lastThud < .25) { return; } lastThud = T; flash = Math.min(.35, v / 800); beep(90, .12, 'square', Math.min(.12, v / 3000)); for (var q = 0; q < 6; q++) { parts.push({ k: 'spark', x: P.x, y: P.y, vx: (Math.random() - .5) * 200, vy: (Math.random() - .5) * 200, t: 0, l: .4 }); } if (P.kind === 'amb' && carrying) { carrying.hp = Math.max(0, carrying.hp - 4); } }
    /* ---------- game rules ---------- */
    function rules(dt) {
      var I = inp();
      if (mode === 'fire') {
        spawnT += dt; var maxF = Math.min(4, 1 + Math.floor(score / 300)); if (spawnT > Math.max(7, 16 - score / 80) && fires.length < maxF) { spawnT = 0; addFire(); note('New fire reported!', 2.5); beep(380, .2, 'sawtooth', .04); }
        var spray = !!I.act, nose = { x: P.x + Math.cos(P.a) * 34, y: P.y + Math.sin(P.a) * 34 }, tgt = null, bd = 1e9;
        fires.forEach(function (f) { var d = Math.hypot(f.x - nose.x, f.y - nose.y); var ang = Math.atan2(f.y - P.y, f.x - P.x), da = Math.abs(((ang - P.a + Math.PI * 3) % TAU) - Math.PI); if (d < 230 && da < 1.1 && d < bd) { bd = d; tgt = f; } });
        if (spray && P.water > 0) {
          P.water = Math.max(0, P.water - 7 * dt); var ax = tgt ? Math.atan2(tgt.y - nose.y, tgt.x - nose.x) : P.a;
          for (var q = 0; q < 4; q++) { var sp = 340 + Math.random() * 120, aa = ax + (Math.random() - .5) * .12; parts.push({ k: 'water', x: nose.x, y: nose.y, vx: Math.cos(aa) * sp + P.vx * .5, vy: Math.sin(aa) * sp + P.vy * .5, t: 0, l: tgt ? Math.min(.65, bd / sp + .1) : .45 }); }
          if (tgt) { tgt.hp -= 36 * dt; if (tgt.hp <= 0) { fires.splice(fires.indexOf(tgt), 1); score += 100 + Math.round(tgt.life); P.water = Math.min(100, P.water + 25); note('Fire out! +' + (100 + Math.round(tgt.life)), 2.5); beep(660, .25, 'triangle', .06); for (var z = 0; z < 24; z++) { parts.push({ k: 'steam', x: tgt.x + (Math.random() - .5) * 60, y: tgt.y + (Math.random() - .5) * 60, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, t: 0, l: 1.4 }); } } }
        }
        /* refill at the fire station */
        var fs = blockAt(FIRE_ST.cx, FIRE_ST.cy); if (P.x > fs.x && P.x < fs.x + fs.w && P.y > fs.y + fs.h && P.y < fs.y + fs.h + RD && P.sp < 120 && P.water < 100) { P.water = Math.min(100, P.water + 40 * dt); }
        fires.slice().forEach(function (f) { f.t += dt; f.life -= dt; if (f.life <= 0) { fires.splice(fires.indexOf(f), 1); f.b.burnt = true; lives--; note('A building burned down.', 3); beep(120, .5, 'sawtooth', .06); flash = .4; } });
        sirenOn(true);
      } else if (mode === 'amb') {
        spawnT += dt; if (spawnT > Math.max(9, 20 - score / 60) && accs.length + (carrying ? 1 : 0) < 2) { spawnT = 0; addAcc(); note('Another accident reported!', 2.5); beep(380, .2, 'sawtooth', .04); }
        accs.slice().forEach(function (a) { a.t += dt; a.life -= dt; if (a.life <= 0) { accs.splice(accs.indexOf(a), 1); lives--; note('Too late. The patient could not wait.', 3); flash = .4; beep(120, .5, 'sawtooth', .06); load = null; } });
        if (!carrying) {
          var near = null; accs.forEach(function (a) { if (Math.hypot(a.x - P.x, a.y - P.y) < 70) { near = a; } });
          if (near && P.sp < 90) { load = load && load.a === near ? load : { a: near, p: 0 }; load.p += dt; if (load.p >= 1.4) { accs.splice(accs.indexOf(near), 1); carrying = { hp: Math.max(40, near.life + 20), max: 100 }; load = null; note('Patient on board. Rush them to the hospital!', 4); beep(560, .2, 'triangle'); } } else { load = null; }
        } else {
          carrying.hp -= dt * 1.2; var hb = blockAt(HOSP.cx, HOSP.cy), hz = { x0: hb.x, x1: hb.x + hb.w, y0: hb.y + hb.h, y1: hb.y + hb.h + RD };
          if (P.x > hz.x0 + 40 && P.x < hz.x1 - 40 && P.y > hz.y0 && P.y < hz.y1 && P.sp < 110) { var bonus = 100 + Math.round(carrying.hp * 2); score += bonus; carrying = null; note('Delivered! +' + bonus, 3); beep(740, .3, 'triangle', .06); } else if (carrying.hp <= 0) { carrying = null; lives--; note('The patient did not make it.', 3); flash = .4; }
        }
        sirenOn(!!I.act || true);
      } else {
        for (var q2 = rings.length - 1; q2 >= 0; q2--) { var r = rings[q2]; if (Math.hypot(r.x - P.x, r.y - P.y) < 40) { rings.splice(q2, 1); ringN++; score = ringN; beep(700 + Math.min(500, ringN * 25), .12, 'triangle', .05); for (var z2 = 0; z2 < 12; z2++) { parts.push({ k: 'spark', x: r.x, y: r.y, vx: (Math.random() - .5) * 260, vy: (Math.random() - .5) * 260, t: 0, l: .5 }); } addRing(); } }
        sirenOn(false);
      }
      parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'steam') { p.vx *= .98; } }); parts = parts.filter(function (p) { return p.t < p.l; });
      if (hornT > 0) { hornT -= dt; } if (msgT > 0) { msgT -= dt; } if (flash > 0) { flash -= dt; }
      if (lives <= 0 && mode !== 'sport') { endGame(false); }
    }
    function endGame(leave) {
      if (over2) { return; } over2 = true; sirenOn(false); var rec = hsSet(mode, score), m = mode; started = false;
      menu.hidden = false; hud.hidden = true; menu.innerHTML = '<div class="rs-box"><h2>' + (leave && m === 'sport' ? 'Nice driving' : lives <= 0 ? 'Shift over' : 'Shift ended') + '</h2><p>' + (m === 'sport' ? 'You collected ' + score + ' rings.' : 'You scored ' + score + ' points.') + (rec ? ' That is a new best.' : '') + '</p><div class="rs-cards"><button type="button" class="rs-card rs-one" data-m="' + m + '"><b>Go again</b></button><button type="button" class="rs-card rs-one" data-menu><b>Pick a different vehicle</b></button><button type="button" class="rs-card rs-one" data-close><b>Back to the lobby</b></button></div></div>';
    }
    menu.addEventListener('click', function (e) { if (e.target.closest('[data-menu]')) { showMenu(); } if (e.target.closest('[data-close]')) { close(); } });
    /* ---------- drawing ---------- */
    function draw() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0c0d12'; g.fillRect(0, 0, VW, VH);
      if (P) { cam.x += (P.x - VW / 2 + P.vx * .25 - cam.x) * .12; cam.y += (P.y - VH / 2 + P.vy * .25 - cam.y) * .12; }
      cam.x = clamp(cam.x, -60, WW - VW + 60); cam.y = clamp(cam.y, -60, WH - VH + 60); if (WW < VW) { cam.x = (WW - VW) / 2; } if (WH < VH) { cam.y = (WH - VH) / 2; }
      g.save(); g.translate(-Math.round(cam.x), -Math.round(cam.y)); g.drawImage(CITY, 0, 0);
      /* burnt buildings */
      blocks.forEach(function (b) { if (b.burnt) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = 'rgba(120,60,20,.5)'; for (var q = 0; q < 7; q++) { g.beginPath(); g.arc(b.x + 20 + rnd(b.s + q) * (b.w - 40), b.y + 20 + rnd(b.s + q * 3) * (b.h - 40), 10 + rnd(q) * 16, 0, TAU); g.fill(); } } });
      civ.forEach(function (c) { if (c.x > cam.x - 60 && c.x < cam.x + VW + 60 && c.y > cam.y - 60 && c.y < cam.y + VH + 60) { drawCivil(g, c); } });
      /* objectives under the vehicle */
      accs.forEach(function (a) {
        a.cars.forEach(function (c) { drawCivil(g, { x: a.x + c.dx, y: a.y + c.dy, a: a.a + c.ra, col: c.col }); });
        for (var q = 0; q < 3; q++) { var sy = ((T * 24 + q * 20) % 60); g.fillStyle = 'rgba(90,90,96,' + (.5 - sy / 140) + ')'; g.beginPath(); g.arc(a.x + Math.sin(sy * .1 + q) * 8, a.y - sy, 7 + sy / 9, 0, TAU); g.fill(); }
        g.fillStyle = '#e8b49a'; g.beginPath(); g.arc(a.x + 2, a.y + 22, 5, 0, TAU); g.fill(); g.fillStyle = '#3a6ea5'; g.fillRect(a.x - 10, a.y + 18, 12, 8);
        var pu = 1 + .25 * Math.sin(T * 6); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(a.x, a.y, 52 * pu, 0, TAU); g.stroke(); g.fillStyle = '#d4202a'; g.fillRect(a.x - 3, a.y + 6, 6, 18); g.fillRect(a.x - 9, a.y + 12, 18, 6);
        g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(a.x - 28, a.y - 50, 56, 6); g.fillStyle = a.life > 25 ? '#6fe08a' : '#ff5a4a'; g.fillRect(a.x - 28, a.y - 50, 56 * a.life / 80, 6);
      });
      rings.forEach(function (r) { var pu = 1 + .12 * Math.sin(T * 5 + r.x); g.strokeStyle = '#ffd34a'; g.lineWidth = 6; g.shadowColor = '#ffd34a'; g.shadowBlur = 16; g.beginPath(); g.arc(r.x, r.y, 30 * pu, 0, TAU); g.stroke(); g.shadowBlur = 0; });
      if (mode === 'amb') { var hb = blockAt(HOSP.cx, HOSP.cy); if (carrying) { var pu2 = .5 + .5 * Math.sin(T * 6); g.fillStyle = 'rgba(80,255,140,' + (.18 + pu2 * .2) + ')'; g.fillRect(hb.x + 40, hb.y + hb.h, hb.w - 80, RD); g.strokeStyle = '#6fe08a'; g.lineWidth = 3; g.strokeRect(hb.x + 40, hb.y + hb.h, hb.w - 80, RD); } }
      if (mode === 'fire') { var fs = blockAt(FIRE_ST.cx, FIRE_ST.cy); g.fillStyle = 'rgba(110,198,255,.16)'; g.fillRect(fs.x, fs.y + fs.h, fs.w, RD); g.fillStyle = 'rgba(110,198,255,.8)'; g.font = '700 12px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText('WATER REFILL', fs.x + fs.w / 2, fs.y + fs.h + RD / 2 + 4); }
      /* the player's vehicle */
      if (P) {
        if (P.kind !== 'sport') { sirenGlow(g, P.x, P.y, T); }
        if (P.kind === 'sport') { var hg = g.createRadialGradient(P.x + Math.cos(P.a) * 90, P.y + Math.sin(P.a) * 90, 4, P.x + Math.cos(P.a) * 90, P.y + Math.sin(P.a) * 90, 120); hg.addColorStop(0, 'rgba(255,240,190,.22)'); hg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = hg; g.fillRect(P.x - 220, P.y - 220, 440, 440); }
        g.save(); g.translate(P.x, P.y); g.rotate(P.a); drawVehicle(g, P.kind, T, P.brake, nitro, true); g.restore();
      }
      /* fires on top of rooftops */
      fires.forEach(function (f) { var s = .9 + .5 * (f.hp / 100); drawFlame(g, f.x, f.y, s, T, f.seed); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(f.x - 30, f.y + 50, 60, 6); g.fillStyle = '#6ec6ff'; g.fillRect(f.x - 30, f.y + 50, 60 * (1 - f.hp / 100), 6); g.fillStyle = f.life > 25 ? '#ffd34a' : '#ff4a3a'; g.fillRect(f.x - 30, f.y + 58, 60 * f.life / 70, 4); });
      parts.forEach(function (p) { var k = p.t / p.l; if (p.k === 'water') { g.fillStyle = 'rgba(150,210,255,' + (.8 - k * .5) + ')'; g.beginPath(); g.arc(p.x, p.y, 3 + k * 4, 0, TAU); g.fill(); } else if (p.k === 'steam') { g.fillStyle = 'rgba(230,236,244,' + (.5 - k * .5) + ')'; g.beginPath(); g.arc(p.x, p.y, 8 + k * 18, 0, TAU); g.fill(); } else { g.fillStyle = 'rgba(255,220,120,' + (1 - k) + ')'; g.fillRect(p.x, p.y, 3, 3); } });
      g.restore();
      /* vignette and objective arrows */
      var vg = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .35, VW / 2, VH / 2, Math.max(VW, VH) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH);
      if (flash > 0) { g.fillStyle = 'rgba(255,60,40,' + flash + ')'; g.fillRect(0, 0, VW, VH); }
      if (started) { arrows(); mini(); dash(); }
    }
    function arrowTo(x, y, col, label) {
      var sx = x - cam.x, sy = y - cam.y; if (sx > 30 && sx < VW - 30 && sy > 60 && sy < VH - 30) { return; }
      var cx = VW / 2, cy = VH / 2, dx = sx - cx, dy = sy - cy, a = Math.atan2(dy, dx), m = 46, k = Math.min((VW / 2 - m) / Math.abs(Math.cos(a) || .001), (VH / 2 - m - 20) / Math.abs(Math.sin(a) || .001)), ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k + 10, mw0 = Math.min(190, VW * .3); if (ax > VW - mw0 - 30 && ay < 52 + mw0 * WH / WW + 40) { ay = 52 + mw0 * WH / WW + 44; }
      g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(16, 0); g.lineTo(-10, -12); g.lineTo(-4, 0); g.lineTo(-10, 12); g.closePath(); g.stroke(); g.fill(); g.restore();
      g.fillStyle = '#fff'; g.font = '700 11px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText(label + ' ' + Math.round(Math.hypot(x - P.x, y - P.y) / 10) + 'm', ax, ay + (ay > VH / 2 ? -20 : 28));
    }
    function arrows() {
      if (mode === 'fire') { fires.forEach(function (f) { arrowTo(f.x, f.y, '#ff7a2a', 'FIRE'); }); if (P.water < 25) { var fs = blockAt(FIRE_ST.cx, FIRE_ST.cy); arrowTo(fs.x + fs.w / 2, fs.y + fs.h + RD / 2, '#6ec6ff', 'WATER'); } }
      else if (mode === 'amb') { if (carrying) { var hb = blockAt(HOSP.cx, HOSP.cy); arrowTo(hb.x + hb.w / 2, hb.y + hb.h + RD / 2, '#6fe08a', 'HOSPITAL'); } else { accs.forEach(function (a) { arrowTo(a.x, a.y, '#ffffff', 'PATIENT'); }); } }
      else { var best = null, bd = 1e9; rings.forEach(function (r) { var d = Math.hypot(r.x - P.x, r.y - P.y); if (d < bd) { bd = d; best = r; } }); if (best) { arrowTo(best.x, best.y, '#ffd34a', 'RING'); } }
    }
    function mini() {
      var mw = Math.min(190, VW * .3), mh = mw * WH / WW, mx = VW - mw - 12, my = 52, s = mw / WW;
      g.save(); g.globalAlpha = .88; g.fillStyle = '#0e1016'; g.fillRect(mx - 3, my - 3, mw + 6, mh + 6); g.strokeStyle = '#d8b25a'; g.lineWidth = 2; g.strokeRect(mx - 3, my - 3, mw + 6, mh + 6);
      blocks.forEach(function (b) { g.fillStyle = b.burnt ? '#000' : b.t === 'park' ? '#1f3a28' : b.t === 'hosp' ? '#eef1f6' : b.t === 'fire' ? '#9a2a26' : b.t === 'ems' ? '#c9ccd2' : '#3a3d4a'; g.fillRect(mx + b.x * s, my + b.y * s, b.w * s, b.h * s); });
      function dot(x, y, c, r) { g.fillStyle = c; g.beginPath(); g.arc(mx + x * s, my + y * s, r, 0, TAU); g.fill(); }
      var hb = blockAt(HOSP.cx, HOSP.cy); g.fillStyle = '#d4202a'; g.font = '900 10px Arial'; g.textAlign = 'center'; g.fillText('H', mx + (hb.x + hb.w / 2) * s, my + (hb.y + hb.h / 2) * s + 4);
      fires.forEach(function (f) { dot(f.x, f.y, '#ff7a2a', 3.5); }); accs.forEach(function (a) { dot(a.x, a.y, '#ffffff', 3.5); }); rings.forEach(function (r) { dot(r.x, r.y, '#ffd34a', 3); });
      dot(P.x, P.y, '#6ec6ff', 4); g.restore();
    }
    function gauge(cx, cy, r, v, max, label, col, ticks) {
      g.fillStyle = '#0d0f16'; g.beginPath(); g.arc(cx, cy, r + 4, 0, TAU); g.fill(); g.strokeStyle = '#d8b25a'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + 3, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; var a0 = Math.PI * .75, sw = Math.PI * 1.5;
      for (var i = 0; i <= ticks; i++) { var a = a0 + sw * i / ticks; g.beginPath(); g.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6)); g.lineTo(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1)); g.stroke(); }
      var aa = a0 + sw * clamp(v / max, 0, 1); g.strokeStyle = col; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(aa) * (r - 8), cy + Math.sin(aa) * (r - 8)); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = '#d8b25a'; g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill(); g.fillStyle = '#f3e9cf'; g.font = '700 9px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText(label, cx, cy + r * .6);
    }
    function lamp(x, y, on, col, txt) { g.fillStyle = on ? col : '#2a2c36'; if (on) { g.shadowColor = col; g.shadowBlur = 10; } g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.shadowBlur = 0; g.fillStyle = on ? '#fff' : '#7c7f8e'; g.font = '700 8px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText(txt, x, y + 16); }
    function dash() {
      var w = Math.min(560, VW - 24), h = 92, x = (VW - w) / 2, y = VH - h - (tc.hidden ? 12 : 100), V = VEH[P.kind];
      g.save(); var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(30,24,40,.94)'); gr.addColorStop(1, 'rgba(10,8,16,.96)'); g.fillStyle = gr; g.strokeStyle = '#d8b25a'; g.lineWidth = 2; g.beginPath(); if (g.roundRect) { g.roundRect(x, y, w, h, 14); } else { g.rect(x, y, w, h); } g.fill(); g.stroke();
      var cx = x + w / 2, cy = y + h / 2 + 2, mx = P.kind === 'sport' ? 240 : 160;
      gauge(cx, cy, 36, P.sp * .22, mx, Math.round(P.sp * .22) + ' km/h', P.kind === 'sport' && nitro ? '#6ec6ff' : '#ff5a4a', 8);
      if (mode === 'fire') { gauge(cx - 92, cy, 28, P.water, 100, 'WATER', '#6ec6ff', 4); } else if (mode === 'amb') { gauge(cx - 92, cy, 28, carrying ? carrying.hp : 0, 100, carrying ? 'PATIENT' : 'EMPTY', '#6fe08a', 4); } else { gauge(cx - 92, cy, 28, nitro ? 100 : 20, 100, 'NITRO', '#6ec6ff', 4); }
      g.fillStyle = '#f3e9cf'; g.font = '700 11px "IBM Plex Mono",monospace'; g.textAlign = 'center';
      if (mode === 'sport') { g.fillText('RINGS ' + ringN, cx + 92, cy - 6); g.fillText('BEST ' + Math.max(hsGet('sport'), ringN), cx + 92, cy + 10); } else { g.fillText('SCORE ' + score, cx + 92, cy - 8); g.fillStyle = '#ff6a6a'; g.fillText(new Array(Math.max(0, lives) + 1).join('\u2665 ').trim() || '-', cx + 92, cy + 8); g.fillStyle = '#d8b25a'; g.font = '700 9px "IBM Plex Mono",monospace'; g.fillText('BEST ' + Math.max(hsGet(mode), score), cx + 92, cy + 24); }
      lamp(x + 28, y + 24, P.kind !== 'sport', Math.floor(T * 6) % 2 ? '#ff3030' : '#3070ff', 'SIREN'); lamp(x + 72, y + 24, true, '#fff7c8', 'LIGHTS'); lamp(x + 28, y + 62, P.brake, '#ff4040', 'BRAKE'); lamp(x + 72, y + 62, hornT > 0, '#ffd34a', 'HORN');
      lamp(x + w - 28, y + 24, mode === 'fire' && !!inp().act && P.water > 0, '#6ec6ff', 'SPRAY'); lamp(x + w - 72, y + 24, !!carrying || !!load, '#6fe08a', 'PATIENT'); lamp(x + w - 28, y + 62, nitro, '#6ec6ff', 'NITRO'); lamp(x + w - 72, y + 62, flash > 0, '#ff4040', 'CRASH');
      g.restore();
    }
    var hornT = 0;
    function hudUpd() {
      var V = VEH[P.kind], spd = Math.round(P.sp * .22), h = '';
      h = '';
      h += (msgT > 0 ? '<em>' + msg + '</em>' : '<span>' + V.name + '</span>');
      if (hud.getAttribute('data-h') !== h) { hud.setAttribute('data-h', h); hud.innerHTML = h; }
    }
    function frame(t) {
      if (dead) { return; } raf = requestAnimationFrame(frame); var dt = Math.min(.05, (t - last) / 1000 || 0); last = t; T += dt;
      if (started && P) { step(dt); rules(dt); stepCiv(dt); hudUpd(); } else { stepCiv(dt); }
      draw();
    }
    function close() { if (dead) { return; } dead = true; cancelAnimationFrame(raf); sirenOn(false); document.removeEventListener('keydown', kd, true); document.removeEventListener('keyup', ku, true); document.removeEventListener('pointerup', tu); document.removeEventListener('pointercancel', tu); window.removeEventListener('resize', resize); ov.remove(); document.documentElement.style.overflow = ''; over = null; }
    window.addEventListener('hashchange', function hc() { window.removeEventListener('hashchange', hc); close(); });
    showMenu(); makeCiv(); P = null; cam.x = WW / 2 - VW / 2; cam.y = FIRE_ST.cy * CELL - VH / 2 + 300;
    if (startMode) { start(startMode); }
    raf = requestAnimationFrame(frame);
  }
  function css() {
    if (document.getElementById('rs-css')) { return; }
    var s = document.createElement('style'); s.id = 'rs-css';
    s.textContent = '.rs-ov{position:fixed;inset:0;z-index:20000;background:#0c0d12;color:#f3e9cf;font:14px system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}.rs-cv{position:absolute;inset:0;display:block;outline:none}' +
      '.rs-hud{position:absolute;left:0;right:0;top:0;display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center;padding:calc(8px + env(safe-area-inset-top,0px)) 120px 8px max(12px,env(safe-area-inset-left,0px));background:linear-gradient(#000c,#0000);font:600 13px "IBM Plex Mono",monospace;pointer-events:none}.rs-hud b{color:#ffd34a}.rs-hud em{flex-basis:100%;font:600 14px system-ui;font-style:normal;color:#fff;text-shadow:0 1px 3px #000}' +
      '.rs-bar{display:inline-block;width:90px;height:10px;background:#222;border:1px solid #888;vertical-align:middle;border-radius:3px;overflow:hidden}.rs-bar i{display:block;height:100%;background:#6ec6ff}.rs-bar2 i{background:#6fe08a}' +
      '.rs-x,.rs-mt{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));z-index:3;background:#26262e;color:#f3e9cf;border:1px solid #e2be60;border-radius:99px;padding:5px 12px;font:700 12px "IBM Plex Mono",monospace;cursor:pointer}.rs-mt{top:calc(40px + env(safe-area-inset-top,0px));opacity:.85}' +
      '.rs-menu{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(6,7,12,.78);padding:16px;overflow:auto}.rs-menu[hidden]{display:none}.rs-box{max-width:820px;width:100%;text-align:center}.rs-box h2{margin:0 0 6px;font:700 30px "Special Elite","IBM Plex Mono",monospace;color:#ffd34a}.rs-box p{margin:4px 0 14px;color:#d9ceb2}' +
      '.rs-cards{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}.rs-card{flex:1 1 200px;max-width:250px;background:#171923;color:#f3e9cf;border:2px solid #b49a62;border-radius:10px;padding:12px;cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:center;font:inherit}.rs-card:hover,.rs-card:focus-visible{border-color:#ffd34a;background:#20232f;outline:none}.rs-card svg{width:100%;max-width:150px}.rs-card b{font-size:16px}.rs-card span{font-size:12.5px;color:#c9bf9f}.rs-card i{font:600 11px "IBM Plex Mono",monospace;color:#ffd34a;font-style:normal}.rs-one{flex:0 1 200px;padding:10px}' +
      '.rs-keys{font:12px "IBM Plex Mono",monospace;margin-top:14px;color:#b9ae90}.rs-tc{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:12px max(14px,env(safe-area-inset-right,0px)) calc(14px + env(safe-area-inset-bottom,0px)) max(14px,env(safe-area-inset-left,0px));pointer-events:none}.rs-tc[hidden]{display:none}.rs-pad{display:flex;gap:10px;pointer-events:auto}.rs-pr{flex-direction:column-reverse;align-items:flex-end}.rs-pad button{width:72px;height:72px;border-radius:50%;border:2px solid #e2be60;background:rgba(30,32,44,.78);color:#f3e9cf;font:700 14px system-ui;touch-action:none}.rs-pad .rs-gas{background:rgba(46,120,70,.8)}.rs-pad .rs-act{background:rgba(160,40,40,.8)}' +
      '.lb-ckey{position:absolute;z-index:3;width:58px;height:58px;padding:0;border:0;background:none;cursor:pointer;line-height:0;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6));animation:ckSw 3.2s ease-in-out infinite;transform-origin:50% 8%}.lb-ckey:hover,.lb-ckey:focus-visible{filter:drop-shadow(0 0 8px #ffd34a);outline:none}.lb-ckey span{position:absolute;left:50%;top:100%;transform:translateX(-50%);white-space:nowrap;font:700 10px "IBM Plex Mono",monospace;line-height:1.2;color:#ffe9b8;background:rgba(20,12,6,.85);border:1px solid #b49a62;border-radius:4px;padding:2px 6px;margin-top:2px;opacity:0;transition:opacity .2s;pointer-events:none}.lb-ckey:hover span,.lb-ckey:focus-visible span{opacity:1}@keyframes ckSw{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@media (prefers-reduced-motion:reduce){.lb-ckey{animation:none}}';
    document.head.appendChild(s);
  }
  function keyHTML() { return '<svg viewBox="0 0 58 58" width="58" height="58" aria-hidden="true"><path d="M29 2v10" stroke="#8a6a22" stroke-width="2.5"/><circle cx="29" cy="4" r="3" fill="none" stroke="#d8b25a" stroke-width="2"/><rect x="14" y="12" width="30" height="36" rx="8" fill="#1b1f33" stroke="#d8b25a" stroke-width="2.5"/><rect x="19" y="17" width="20" height="9" rx="3" fill="#d4202a"/><circle cx="29" cy="34" r="4" fill="#d8b25a"/><circle cx="23" cy="41" r="2.4" fill="#6fe08a"/><circle cx="35" cy="41" r="2.4" fill="#ffd34a"/><path d="M29 48v8" stroke="#d8b25a" stroke-width="5" stroke-linecap="round"/></svg><span>Car keys: drive</span>'; }
  /* the key hangs on the lobby scene; call with the .lb-scene element */
  function addKey(scene) {
    if (!scene || scene.querySelector('.lb-ckey')) { return; } css();
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-ckey'; b.setAttribute('aria-label', 'Car keys: drive a fire truck, an ambulance or a sports car'); b.style.cssText = 'left:71%;top:30%'; b.innerHTML = keyHTML();
    b.addEventListener('click', function (e) { e.stopPropagation(); open(); }); scene.appendChild(b);
  }
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Rescue Grid', route: 'rescue', blurb: 'Drive a fire truck, an ambulance or a sports car through the night-time city grid. Put out fires, rush the injured to the hospital, or just cruise.', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="9" width="15" height="7" rx="1.5"/><path d="M17 11h3l2 3v2h-5"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/><path d="M6 6l1.5 1.5M10 5v2M14 6l-1.5 1.5"/></svg>' });
  function html() {
    return '<section class="rsp"><a class="crumb" href="#games">&larr; Back to the arcade</a><h1>Rescue Grid</h1><p class="sub">A night-time city grid, seen from above. Pick a vehicle: the fire truck puts out fires, the ambulance picks up the injured and drives them to the hospital, and the sports car just cruises the streets collecting rings. Arrow keys or WASD to drive, Space to spray, H for the horn.</p><p><button type="button" class="btn" data-rs-go>Start the shift</button></p></section>';
  }
  function mount(k, el) { if (k !== 'rescue') { return; } var b = el.querySelector('[data-rs-go]'); if (b) { b.addEventListener('click', function () { open(); }); } }
  root.Rescue = { open: open, addKey: addKey, html: html, mount: mount };
})(window);
