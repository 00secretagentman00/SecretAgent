/* AIRPORT RUSH: first-person ride-share / taxi driver race to the airport, drawn on one canvas in an OutRun-style pseudo-3D view.
   The whole cabin is playable: drag the wheel, hold the gas and brake pedals, press the horn in the wheel hub, toggle headlights, wipers, turn signals
   and hazards. The speedometer, tachometer, gear, fuel gauge, taxi meter and the phone-mount map (route + distance to the airport) all read live values.
   window.AirportRace = { mount(hostEl, ctlEl), stop(), pad }. Prices and names in the fare are made up for play. */
(function (root) {
  'use strict';
  var W = 480, H = 360, HZ = 132, SEG = 200, ROADW = 2000, CAMH = 1150, DEPTH = 1 / Math.tan(52 * Math.PI / 360 * 2 / 2 * 1) , DRAW = 150;
  DEPTH = .86;
  var MAXV = SEG * 60, MI = 432000, TOTAL_MI = 4, N = Math.round(TOTAL_MI * MI / SEG) + 360, FINISH = TOTAL_MI * MI, LIMIT = 200;
  var DASHY = 246, WHX = 158, WHY = 352, WHR = 70;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Airport Rush', route: 'airportrace', cabBlurb: 'You are the driver. Your rider’s flight boards soon: race 4 miles to the airport, watch the map and work every control on the dash.', blurb: 'First-person ride-share driver race to the airport. Steer, gas, brake, horn, headlights, wipers and signals all work, and the phone map counts down the miles.', icon: '' });
  var timers = { raf: 0, keys: null, keysUp: null, blur: null }, actx = null, eng = null;
  function stop() {
    if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; }
    if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; }
    if (timers.keysUp) { window.removeEventListener('keyup', timers.keysUp); timers.keysUp = null; }
    engStop();
  }
  function ac() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') { actx.resume(); } return actx; } catch (e) { return null; } }
  function engStart() { var c = ac(); if (!c || eng) { return; } try { var o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .0001; o.connect(f); o2.connect(f); f.connect(g); g.connect(c.destination); o.start(); o2.start(); eng = { o: o, o2: o2, f: f, g: g }; } catch (e) { eng = null; } }
  function engSet(rpm, thr) { if (!eng) { return; } try { var t = actx.currentTime; eng.o.frequency.setTargetAtTime(rpm / 60 / 2 + 8, t, .05); eng.o2.frequency.setTargetAtTime(rpm / 60 / 4 + 4, t, .05); eng.f.frequency.setTargetAtTime(260 + rpm / 6 + thr * 300, t, .08); eng.g.gain.setTargetAtTime(.025 + thr * .035, t, .08); } catch (e) { } }
  function engStop() { if (eng) { try { eng.g.gain.setTargetAtTime(.0001, actx.currentTime, .05); eng.o.stop(actx.currentTime + .3); eng.o2.stop(actx.currentTime + .3); } catch (e) { } eng = null; } }
  var hornNode = null;
  function hornOn() { var c = ac(); if (!c || hornNode) { return; } try { var a = c.createOscillator(), b = c.createOscillator(), g = c.createGain(); a.type = b.type = 'square'; a.frequency.value = 420; b.frequency.value = 530; g.gain.value = .05; a.connect(g); b.connect(g); g.connect(c.destination); a.start(); b.start(); hornNode = { a: a, b: b }; } catch (e) { } }
  function hornOff() { if (hornNode) { try { hornNode.a.stop(); hornNode.b.stop(); } catch (e) { } hornNode = null; } }
  function blip(f, d, type, vol) { var c = ac(); if (!c) { return; } try { var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || .06; o.connect(g); g.connect(c.destination); var t = c.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); } catch (e) { } }
  function crashSnd() { var c = ac(); if (!c) { return; } try { var n = Math.floor(c.sampleRate * .3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) { d[i] = (Math.random() * 2 - 1) * (1 - i / n); } var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = .22; s.connect(g); g.connect(c.destination); s.start(); } catch (e) { } }

  /* the same round A (red) and B (yellow) buttons as the arcade cabinet deck, used by every game that draws its own buttons */
  function abBtn(c, x, y, r, letter, down) { var red = letter === 'A', dy = down ? 2 : 0; c.save(); c.fillStyle = '#0a0b12'; c.beginPath(); c.arc(x, y + 2, r + 2, 0, 7); c.fill(); var g = c.createRadialGradient(x - r * .3, y - r * .4 + dy, 1, x, y + dy, r); if (red) { g.addColorStop(0, '#ffb0a4'); g.addColorStop(.5, '#e5322d'); g.addColorStop(1, '#8e1010'); } else { g.addColorStop(0, '#fff2a6'); g.addColorStop(.5, '#ffd34a'); g.addColorStop(1, '#b07a00'); } c.fillStyle = down ? g : g; c.beginPath(); c.arc(x, y + dy, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke(); c.fillStyle = red ? '#fff' : '#3a2a00'; c.font = '800 ' + Math.round(r * 1.05) + 'px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(letter, x, y + dy + 1); c.restore(); }
  /* ---------- road ---------- */
  var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function ease(a, b, p) { return a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + .5); }
  function buildRoad() {
    seed = 11; var segs = [], y0 = 0, heading = 0, hx = 0, hy = 0, pts = [];
    function add(curve, y) { var n = segs.length; segs.push({ i: n, y1: y0, y: y, curve: curve, cars: [], spr: [], p1: { w: {}, c: {}, s: {} }, p2: { w: {}, c: {}, s: {} } }); }
    function section(en, hold, lv, curve, dy) { var st = y0, ey = y0 + dy * SEG, tot = en + hold + lv, k; for (k = 0; k < en; k++) { seg(ease(0, curve, k / en), ease(st, ey, k / tot)); } for (k = 0; k < hold; k++) { seg(curve, ease(st, ey, (en + k) / tot)); } for (k = 0; k < lv; k++) { seg(ease(curve, 0, k / lv), ease(st, ey, (en + hold + k) / tot)); } y0 = ey; }
    function seg(curve, y) { var n = segs.length; segs.push({ i: n, y1: n ? segs[n - 1].y : 0, y: y, curve: curve, cars: [], spr: [], p1: { w: {}, c: {}, s: {} }, p2: { w: {}, c: {}, s: {} } }); }
    section(0, 70, 0, 0, 0); var dirn = 1;
    while (segs.length < N - 80) {
      var r = rnd(), cv = (2 + Math.floor(rnd() * 5)) * dirn; dirn = -dirn;
      if (r < .3) { section(10, 40 + Math.floor(rnd() * 70), 10, 0, 0); }
      else if (r < .75) { section(25, 25 + Math.floor(rnd() * 60), 25, cv, 0); }
      else { var h = 12 + Math.floor(rnd() * 24); section(30, 20, 30, cv * .5, h); section(30, 12, 30, -cv * .5, -h); }
    }
    while (segs.length < N) { seg(0, 0); }
    for (var i = 0; i < segs.length; i++) { var s = segs[i]; s.p1.w = { y: s.y1, z: i * SEG }; s.p2.w = { y: s.y, z: (i + 1) * SEG }; heading += s.curve * .0042; hx += Math.sin(heading); hy -= Math.cos(heading); if (i % 12 === 0) { pts.push({ x: hx, y: hy, h: heading, z: i * SEG }); } }
    segs.pts = pts; return segs;
  }
  function addScenery(segs) {
    var i, pe = function (s, t, o, sc, c) { s.spr.push({ t: t, o: o, sc: sc || 1, c: c || 0 }); };
    for (i = 8; i < FINISH / SEG - 40; i += 3 + Math.floor(rnd() * 6)) {
      var prog = i * SEG / FINISH, s = segs[i], side = rnd() < .5 ? -1 : 1;
      if (prog < .35) { pe(s, 'tree', side * (1.5 + rnd() * 2.6), .8 + rnd() * .7); }
      else if (prog < .7) { if (rnd() < .5) { pe(s, 'tree', side * (1.4 + rnd() * 2), .8 + rnd() * .5); } else { pe(s, 'bld', side * (2.2 + rnd() * 1.4), .8 + rnd() * .9, Math.floor(rnd() * 4)); } }
      else { pe(s, 'bld', side * (2 + rnd() * 1.2), .9 + rnd() * 1.2, Math.floor(rnd() * 4)); }
      if (i % 12 === 0) { pe(s, 'lamp', -1.25, 1); pe(s, 'lamp', 1.25, 1); }
    }
    for (var m = 1; m < TOTAL_MI; m++) { var si = Math.round(m * MI / SEG); pe(segs[si], 'sign', 1.7, 1, TOTAL_MI - m); pe(segs[si + 40], 'sign', -1.7, 1, TOTAL_MI - m); }
    pe(segs[Math.round(FINISH / SEG) + 6], 'term', 0, 1);
  }
  function addTraffic(segs) {
    var cars = [], i, lanes = [-.55, 0, .55], cols = ['#c9302c', '#2f6db5', '#e8e8ea', '#2a2c33', '#d6a21a', '#3b8f4d', '#7a3fa0', '#9aa1ab'];
    for (i = 150; i < FINISH / SEG - 20; i += 34 + Math.floor(rnd() * 46)) { var c = { off: lanes[Math.floor(rnd() * 3)], z: i * SEG + rnd() * SEG, v: MAXV * (.34 + rnd() * .3), col: cols[Math.floor(rnd() * cols.length)], t: Math.floor(rnd() * 3), seg: segs[i] }; c.seg.cars.push(c); cars.push(c); }
    return cars;
  }
  var ROAD = null, CARS0 = null;

  /* ---------- sprites ---------- */
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = Math.max(0, Math.min(255, (n >> 16) * f)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) * f)), b = Math.max(0, Math.min(255, (n & 255) * f)); return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }
  function drawCar(c, x, y, w, col, t, lit) {
    var h = w * (t === 2 ? .85 : .66), l = x - w / 2, tp = y - h;
    c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y, w * .55, w * .07, 0, 0, 7); c.fill();
    c.fillStyle = '#0c0c10'; c.fillRect(l + w * .06, y - h * .2, w * .16, h * .2); c.fillRect(l + w * .78, y - h * .2, w * .16, h * .2);
    var g = c.createLinearGradient(0, tp, 0, y); g.addColorStop(0, shade(col, 1.25)); g.addColorStop(1, shade(col, .62)); c.fillStyle = g;
    c.beginPath(); c.moveTo(l + w * .02, y - h * .18); c.lineTo(l + w * .06, y - h * .55); c.lineTo(l + w * .2, y - h * (t === 2 ? .98 : .82)); c.lineTo(l + w * .8, y - h * (t === 2 ? .98 : .82)); c.lineTo(l + w * .94, y - h * .55); c.lineTo(l + w * .98, y - h * .18); c.closePath(); c.fill();
    c.fillStyle = '#10151e'; c.beginPath(); c.moveTo(l + w * .24, y - h * .56); c.lineTo(l + w * .27, y - h * (t === 2 ? .9 : .76)); c.lineTo(l + w * .73, y - h * (t === 2 ? .9 : .76)); c.lineTo(l + w * .76, y - h * .56); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(l + w * .3, y - h * (t === 2 ? .88 : .74), w * .1, h * .16);
    c.fillStyle = lit ? '#ff2a1a' : '#b01810'; c.fillRect(l + w * .06, y - h * .46, w * .2, h * .12); c.fillRect(l + w * .74, y - h * .46, w * .2, h * .12);
    if (lit) { c.globalAlpha = .35; c.fillStyle = '#ff3a20'; c.fillRect(l + w * .02, y - h * .52, w * .28, h * .24); c.fillRect(l + w * .7, y - h * .52, w * .28, h * .24); c.globalAlpha = 1; }
    c.fillStyle = '#d9d9dc'; c.fillRect(l + w * .38, y - h * .32, w * .24, h * .07);
    c.fillStyle = shade(col, .5); c.fillRect(l + w * .04, y - h * .16, w * .92, h * .1);
    c.restore();
  }
  var BCOL = ['#6b5d7a', '#8a6a55', '#4f6d86', '#7d7d86'];
  function drawSpr(c, s, x, y, scale, clipY, night) {
    var ww = scale * ROADW * W / 2;
    if (s.t === 'tree') { var tw = ww * .55 * s.sc, th = tw * 2.1; c.fillStyle = '#3a2a1c'; c.fillRect(x - tw * .06, y - th * .38, tw * .12, th * .38); var gg = c.createRadialGradient(x - tw * .1, y - th * .8, 1, x, y - th * .68, tw * .6); gg.addColorStop(0, '#3f7a3a'); gg.addColorStop(1, '#173a1c'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y - th * .66, tw * .4, th * .34, 0, 0, 7); c.fill(); }
    else if (s.t === 'lamp') { var lh = ww * .9; c.fillStyle = '#20232b'; c.fillRect(x - ww * .012, y - lh, ww * .024, lh); c.fillRect(x - ww * (s.o < 0 ? -.0 : .12), y - lh, ww * .12, ww * .02); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x + ww * (s.o < 0 ? .1 : -.1), y - lh + ww * .03, Math.max(1.5, ww * .035), 0, 7); c.fill(); c.globalAlpha = .22; c.beginPath(); c.arc(x + ww * (s.o < 0 ? .1 : -.1), y - lh + ww * .03, Math.max(3, ww * .14), 0, 7); c.fill(); c.globalAlpha = 1; }
    else if (s.t === 'bld') { var bw = ww * 1.25 * s.sc, bh = bw * (1.1 + (s.c % 3) * .5); c.fillStyle = BCOL[s.c % 4]; c.fillRect(x - bw / 2, y - bh, bw, bh); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - bw / 2, y - bh, bw * .14, bh); var cols = 4, rows = 6, i, j; for (j = 0; j < rows; j++) { for (i = 0; i < cols; i++) { c.fillStyle = ((i * 7 + j * 3 + s.c) % 5 < 3) ? '#ffd98a' : '#26303f'; c.fillRect(x - bw / 2 + bw * (.14 + i * .2), y - bh + bh * (.06 + j * .15), bw * .12, bh * .08); } } }
    else if (s.t === 'sign') { var sw = ww * .9, sh = sw * .5, pole = sh * 1.2; c.fillStyle = '#4a4e57'; c.fillRect(x - sw * .42, y - pole, sw * .03, pole); c.fillRect(x + sw * .39, y - pole, sw * .03, pole); c.fillStyle = '#1d6b3a'; c.fillRect(x - sw / 2, y - pole - sh * .2, sw, sh); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, sw * .015); c.strokeRect(x - sw / 2 + 2, y - pole - sh * .2 + 2, sw - 4, sh - 4); c.fillStyle = '#fff'; c.font = '700 ' + Math.max(5, sw * .16) + 'px Arial'; c.textAlign = 'center'; c.fillText('AIRPORT', x, y - pole + sh * .12); c.fillText(s.c + ' MI', x, y - pole + sh * .52); }
    else if (s.t === 'term') { var tw2 = ww * 6, th2 = tw2 * .22; c.fillStyle = '#c7ccd6'; c.fillRect(x - tw2 / 2, y - th2, tw2, th2); c.fillStyle = '#2a3a58'; c.fillRect(x - tw2 / 2, y - th2 * .8, tw2, th2 * .45); c.fillStyle = '#ffd98a'; for (var q = 0; q < 14; q++) { c.fillRect(x - tw2 / 2 + tw2 * (.03 + q * .068), y - th2 * .72, tw2 * .04, th2 * .28); } c.fillStyle = '#e8f1ff'; c.font = '700 ' + Math.max(7, tw2 * .06) + 'px Arial'; c.textAlign = 'center'; c.fillText('DEPARTURES', x, y - th2 * .9); }
  }

  /* ---------- game ---------- */
  var RIDERS = [['Dana', 'SK 482', 'Seattle'], ['Marcus', 'DL 1127', 'Atlanta'], ['Priya', 'UA 906', 'Denver'], ['Tomas', 'AS 331', 'Anchorage'], ['Wen', 'AA 2210', 'Dallas'], ['Ingrid', 'B6 715', 'Boston']];
  function mmss(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }

  function mount(host, ctl) {
    stop();
    host.innerHTML = '<canvas class="ar-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:default"></canvas><div class="ar-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:4%;text-align:center;color:#fff;font:600 clamp(10px,2.1vw,14px)/1.4 \'IBM Plex Mono\',monospace;background:rgba(5,8,16,.72)"><div data-t style="max-width:92%"></div><button type="button" class="btn" data-go style="background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800;min-height:38px;font-size:clamp(11px,2.2vw,15px);padding:6px 16px">Start the engine</button></div>';
    ctl.innerHTML = '<span class="rh-note" style="margin:0">Joystick left/right steers, up or A is gas, down or B is brake. On the dash you can drag the steering wheel, hold the pedals, press the horn in the wheel hub and click the headlight, wiper, signal and hazard buttons. (Keyboard: arrows or A/D steer, W or Z gas, S or X brake, H horn, L lights, R wipers, Q/E signals, G hazards.)</span>';
    if (!ROAD) { ROAD = buildRoad(); addScenery(ROAD); CARS0 = addTraffic(ROAD); }
    var cv = host.querySelector('.ar-cv'), ov = host.querySelector('.ar-ov'), tx = host.querySelector('[data-t]'), go = host.querySelector('[data-go]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cars = [], S = null, rider = RIDERS[0], rideN = 0, last = 0, shake = 0, tickAcc = 0, sigPhase = 0, drops = [], wipeA = 185, wipeDir = 0, hornT = 0;
    var C = { gas: 0, brake: 0, kl: 0, kr: 0, wheel: 0, horn: 0, lights: 0, wipers: 0, sl: 0, sr: 0, haz: 0 }, dragId = null, held = {}, K = { l: 0, r: 0, up: 0, dn: 0 };

    function reset() {
      var i; cars.length = 0; ROAD.forEach(function (s) { s.cars.length = 0; });
      CARS0.forEach(function (o) { var n = { off: o.off, z: o.z, v: o.v, col: o.col, t: o.t, seg: null, tg: o.off }; n.seg = ROAD[Math.floor(n.z / SEG)]; n.seg.cars.push(n); cars.push(n); });
      rider = RIDERS[rideN % RIDERS.length]; rideN++;
      S = { ph: 'ready', pos: 0, x: 0, v: 0, t: LIMIT, crashes: 0, top: 0, fuel: .62, dist: 0, hits: 0, off: 0, rain: 0 };
      C.lights = 0; C.wipers = 0; C.sl = C.sr = C.haz = 0; drops.length = 0;
    }
    reset();
    tx.innerHTML = '<b style="font-size:1.25em;color:#ffd34a">AIRPORT RUSH</b><br>Rider ' + rider[0] + ' just hopped in. Flight ' + rider[1] + ' to ' + rider[2] + ' starts boarding in <b>' + mmss(LIMIT) + '</b>. The airport is <b>' + TOTAL_MI + ' miles</b> away. Watch the map on your phone mount. It gets dark and it will rain, so use the headlights and wipers.';
    go.textContent = 'Start the engine';
    function begin() { ov.style.display = 'none'; if (S.ph === 'done') { reset(); } S.ph = 'run'; engStart(); blip(180, .25, 'sawtooth', .05); }
    go.addEventListener('click', begin);

    function seg(z) { return ROAD[Math.max(0, Math.min(N - 1, Math.floor(z / SEG)))]; }
    function playerZ() { return CAMH * DEPTH; }
    function finish(ok) {
      S.ph = 'done'; engStop(); hornOff();
      var left = Math.max(0, S.t), fare = 4 + TOTAL_MI * 2.4, tip = ok ? Math.round(left / LIMIT * 22 * 100) / 100 : 0, pen = S.crashes * 3;
      var stars = !ok ? 1 : Math.max(1, Math.min(5, 5 - S.crashes - (left < 20 ? 1 : 0))), st = ''; for (var i = 0; i < 5; i++) { st += i < stars ? '★' : '☆'; }
      if (ok) { blip(660, .15, 'triangle', .07); setTimeout(function () { blip(880, .25, 'triangle', .07); }, 150); }
      tx.innerHTML = ok ? '<b style="font-size:1.3em;color:#7ee08a">DROP-OFF COMPLETE</b><br>' + rider[0] + ' made flight ' + rider[1] + ' with ' + mmss(left) + ' to spare.<br>Fare $' + fare.toFixed(2) + ' + tip $' + tip.toFixed(2) + (pen ? ' &minus; $' + pen.toFixed(2) + ' for ' + S.crashes + ' fender bender' + (S.crashes > 1 ? 's' : '') : '') + '<br><span style="font-size:1.6em;color:#ffd34a;letter-spacing:.1em">' + st + '</span><br>Top speed ' + Math.round(S.top / 120) + ' mph' :
        '<b style="font-size:1.3em;color:#ff6a5a">FLIGHT DEPARTED</b><br>The boarding gate closed with ' + (Math.max(0, (FINISH - S.pos) / MI)).toFixed(2) + ' miles to go.<br><span style="font-size:1.6em;color:#ffd34a">' + st + '</span><br>Rider gave 1 star. Try a faster line next time.';
      go.textContent = 'Pick up another rider'; ov.style.display = 'flex';
    }

    /* ---------- update ---------- */
    function update(dt) {
      var st = S; if (st.ph !== 'run') { C.wheel += (0 - C.wheel) * Math.min(1, dt * 4); engSet(900, 0); return; }
      var gas = Math.max(C.gas, K.up ? 1 : 0), brk = Math.max(C.brake, K.dn ? 1 : 0), kst = (K.r ? 1 : 0) - (K.l ? 1 : 0);
      st.t -= dt; if (st.t <= 0) { st.t = 0; finish(false); return; }
      var pct = st.v / MAXV, ps = seg(st.pos + playerZ()), dx = dt * 2 * pct;
      /* wheel */
      if (dragId == null) { var tg = kst * 95; C.wheel += (tg - C.wheel) * Math.min(1, dt * 7); }
      var steer = Math.max(-1, Math.min(1, C.wheel / 90));
      st.pos += st.v * dt;
      st.x += dx * steer * 1.25 - dx * pct * ps.curve * .3 * 1;
      var off = Math.abs(st.x) > 1;
      if (gas > .05) { st.v += MAXV / 5.2 * gas * dt; } else { st.v -= MAXV / 6 * dt; }
      if (brk > .05) { st.v -= MAXV / 2.1 * brk * dt; }
      if (off && st.v > MAXV / 4) { st.v -= MAXV / 1.6 * dt; shake = Math.max(shake, .35); }
      st.v = Math.max(0, Math.min(MAXV, st.v)); if (st.x < -2.2) { st.x = -2.2; st.v *= .985; } if (st.x > 2.2) { st.x = 2.2; st.v *= .985; }
      st.top = Math.max(st.top, st.v); st.fuel = Math.max(.12, .62 - st.pos / FINISH * .18 - (gas > .05 ? .0002 : 0));
      /* traffic */
      var pz = st.pos + playerZ(), i;
      for (i = 0; i < cars.length; i++) {
        var o = cars[i]; if (o.z > pz + DRAW * SEG * 1.1 || o.z < pz - 40 * SEG) { continue; }
        var os = o.seg, ahead = o.z - pz;
        if (ahead < 0 && ahead > -30 * SEG && st.v > o.v && Math.abs(o.off - st.x * .75) < .42) { o.tg = o.off + (o.off > st.x * .75 ? .55 : -.55); o.tg = Math.max(-.7, Math.min(.7, o.tg)); }
        if (ahead > 0 && ahead < 22 * SEG && st.v > o.v) { var ov = Math.abs(o.off - st.x) < .45; if (hornT > .05 && ov) { o.tg = o.off > 0 ? -.55 : .55; if (Math.abs(st.x - o.tg) < .3) { o.tg = -o.tg; } } }
        o.off += Math.max(-1, Math.min(1, (o.tg - o.off))) * Math.min(1, dt * 1.8);
        o.z += o.v * dt; var ns = seg(o.z); if (ns !== os) { var ix = os.cars.indexOf(o); if (ix >= 0) { os.cars.splice(ix, 1); } ns.cars.push(o); o.seg = ns; }
        if (ahead > -SEG * .6 && ahead < SEG * 1.4 && st.v > o.v * .8 && Math.abs(st.x - o.off) < .3) { st.crashes++; shake = 1; crashSnd(); st.v = o.v * .45; st.pos = o.z - playerZ() - SEG * 1.6; o.v *= 1.05; if (!off) { st.x += (st.x < o.off ? -.18 : .18); } }
      }
      /* finish */
      if (st.pos + playerZ() >= FINISH) { finish(true); return; }
      /* weather */
      var prog = st.pos / FINISH; st.rain = prog > .32 && prog < .9 ? 1 : 0;
      if (st.rain && Math.random() < dt * 34 && drops.length < 140) { drops.push({ x: 20 + Math.random() * (W - 40), y: 14 + Math.random() * (DASHY - 20), r: 1.2 + Math.random() * 2.6, a: .45 + Math.random() * .3 }); }
      /* wipers */
      if (C.wipers) { if (!wipeDir) { wipeDir = 1; } } var prev = wipeA;
      if (wipeDir) { wipeA += wipeDir * 230 * dt; if (wipeA >= 355) { wipeA = 355; wipeDir = -1; } if (wipeA <= 185) { wipeA = 185; wipeDir = C.wipers ? 1 : 0; } var lo = Math.min(prev, wipeA) - 3, hi = Math.max(prev, wipeA) + 3; drops = drops.filter(function (d) { var ddx = d.x - 200, ddy = d.y - 246, ang = (Math.atan2(ddy, ddx) * 180 / Math.PI + 360) % 360; return !(ang >= lo && ang <= hi && Math.hypot(ddx, ddy) < 175); }); }
      /* sound + signals */
      var gear = gearOf(st.v), rpm = rpmOf(st.v, gas); engSet(rpm, gas);
      if (C.sl || C.sr || C.haz) { sigPhase += dt; if (sigPhase > .5) { sigPhase = 0; blip(1000, .03, 'square', .02); } }
      if (C.horn || K.horn) { hornT = .3; } else { hornT = Math.max(0, hornT - dt); }
      shake = Math.max(0, shake - dt * 2.4);
    }
    function mph(v) { return v / 120; }
    function gearOf(v) { var m = mph(v); return m < 18 ? 1 : m < 38 ? 2 : m < 58 ? 3 : m < 80 ? 4 : 5; }
    function rpmOf(v, gas) { var m = mph(v), b = [0, 18, 38, 58, 80, 105], g = gearOf(v), f = (m - b[g - 1]) / (b[g] - b[g - 1]); return 900 + f * 3600 + (gas > .05 ? 700 : 0) * Math.min(1, f + .2); }

    /* ---------- render ---------- */
    function poly(col, x1, y1, w1, x2, y2, w2) { c.fillStyle = col; c.beginPath(); c.moveTo(x1 - w1, y1); c.lineTo(x2 - w2, y2); c.lineTo(x2 + w2, y2); c.lineTo(x1 + w1, y1); c.closePath(); c.fill(); }
    function proj(p, cx, cy, cz) { p.c.x = (p.w.x || 0) - cx; p.c.y = (p.w.y || 0) - cy; p.c.z = p.w.z - cz; var sc = DEPTH / p.c.z; p.s.sc = sc; p.s.x = Math.round(W / 2 + sc * p.c.x * W / 2); p.s.y = Math.round(HZ - sc * p.c.y * H / 2); p.s.w = Math.round(sc * ROADW * W / 2); }
    function render() {
      var st = S, prog = st.pos / FINISH, bs = seg(st.pos), bp = (st.pos % SEG) / SEG, py = ease(bs.y1, bs.y, bp), camX = st.x * ROADW, camY = py + CAMH;
      c.save(); if (shake > 0) { c.translate((Math.random() - .5) * 8 * shake, (Math.random() - .5) * 8 * shake); }
      /* sky: dusk to night as the ride goes on */
      var dark = .35 + prog * .45, sg = c.createLinearGradient(0, 0, 0, HZ + 4); sg.addColorStop(0, mix('#14214f', '#050914', dark)); sg.addColorStop(.7, mix('#e9795a', '#2a2a55', dark)); sg.addColorStop(1, mix('#ffc27a', '#3b3558', dark)); c.fillStyle = sg; c.fillRect(0, 0, W, HZ + 4);
      c.fillStyle = mix('#142a18', '#08140b', dark); c.fillRect(0, HZ, W, H - HZ);
      /* distant skyline */
      c.fillStyle = mix('#2c2f4a', '#0e1022', dark); for (var k = 0; k < 24; k++) { var bx = (k * 43 + (bs.curve * 0) - st.pos * .0004 * 0) % 520 - 20, bh = 12 + ((k * 37) % 26); c.fillRect(bx, HZ - bh, 28, bh); }
      var maxy = H, x = 0, dxx = -bs.curve * bp, n, s, i;
      var DRAWN = Math.min(DRAW, N - bs.i - 1);
      for (n = 0; n < DRAWN; n++) {
        s = ROAD[bs.i + n]; s.clip = maxy; var pz2 = st.pos;
        proj(s.p1, camX - x, camY, pz2); proj(s.p2, camX - x - dxx, camY, pz2); x += dxx; dxx += s.curve;
        if (s.p1.c.z <= DEPTH || s.p2.s.y >= s.p1.s.y || s.p2.s.y >= maxy) { continue; }
        var alt = Math.floor(s.i / 4) % 2, rum = Math.floor(s.i / 3) % 2, a = s.p1.s, b = s.p2.s, fin = s.i >= Math.round(FINISH / SEG) && s.i < Math.round(FINISH / SEG) + 2;
        c.fillStyle = alt ? mix('#1c3a1f', '#0b1a0e', dark) : mix('#1f4023', '#0d1d10', dark); c.fillRect(0, b.y, W, a.y - b.y);
        var rw1 = a.w * 1.14, rw2 = b.w * 1.14; poly(rum ? '#cfcfd4' : '#c0302a', a.x, a.y, rw1, b.x, b.y, rw2);
        poly(alt ? '#4a4c55' : '#44464e', a.x, a.y, a.w, b.x, b.y, b.w);
        if (fin) { var q; for (q = 0; q < 10; q++) { if ((q + s.i) % 2) { var qa = a.x - a.w + a.w * 2 * q / 10, qb = b.x - b.w + b.w * 2 * q / 10; c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(qa, a.y); c.lineTo(qb, b.y); c.lineTo(qb + b.w * .2, b.y); c.lineTo(qa + a.w * .2, a.y); c.fill(); } } }
        if (alt) { var l1 = a.w * 2 / 3, l2 = b.w * 2 / 3, ln; for (ln = 1; ln < 3; ln++) { var xa = a.x - a.w + l1 * ln, xb = b.x - b.w + l2 * ln; c.fillStyle = '#e8e8d0'; c.beginPath(); c.moveTo(xa - a.w * .012, a.y); c.lineTo(xb - b.w * .012, b.y); c.lineTo(xb + b.w * .012, b.y); c.lineTo(xa + a.w * .012, a.y); c.fill(); } }
        maxy = a.y;
      }
      /* sprites far to near */
      var lit = prog > .1 || true;
      for (n = DRAWN - 1; n >= 0; n--) {
        s = ROAD[bs.i + n]; var sc = s.p1.s.sc, sx0 = s.p1.s.x, sy0 = s.p1.s.y; if (s.p1.c.z <= DEPTH) { continue; }
        for (i = 0; i < s.spr.length; i++) { var sp = s.spr[i]; c.save(); c.beginPath(); c.rect(0, 0, W, s.clip); c.clip(); drawSpr(c, sp, sx0 + sc * sp.o * ROADW * W / 2, sy0, sc, s.clip, dark); c.restore(); }
        for (i = 0; i < s.cars.length; i++) { var o = s.cars[i], pc = (o.z % SEG) / SEG, cscale = ease(s.p1.s.sc, s.p2.s.sc || s.p1.s.sc, pc), cx2 = ease(s.p1.s.x, s.p2.s.x, pc) + cscale * o.off * ROADW * W / 2, cy2 = ease(s.p1.s.y, s.p2.s.y, pc), cw = cscale * ROADW * .33 * W / 2; c.save(); c.beginPath(); c.rect(0, 0, W, s.clip); c.clip(); drawCar(c, cx2, cy2, cw, o.col, o.t, true); c.restore(); }
      }
      /* darkness, headlight cone */
      var dk = C.lights ? .52 : .84, dg = c.createLinearGradient(0, HZ, 0, DASHY + 20); dg.addColorStop(0, 'rgba(6,8,22,' + (dk * (.25 + dark * .85)).toFixed(3) + ')'); dg.addColorStop(1, 'rgba(6,8,22,' + (dk * (.02 + dark * .3)).toFixed(3) + ')'); c.fillStyle = dg; c.fillRect(0, HZ, W, H - HZ);
      c.globalCompositeOperation = 'lighter'; if (C.lights) { var lg = c.createRadialGradient(W / 2, DASHY + 10, 8, W / 2, HZ + 40, 250); lg.addColorStop(0, 'rgba(255,240,190,.38)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.fillRect(0, HZ - 10, W, DASHY - HZ + 30); } c.globalCompositeOperation = 'source-over';
      /* rain on the glass */
      if (st.rain || drops.length) { drops.forEach(function (d) { c.fillStyle = 'rgba(200,220,255,' + (d.a * .55).toFixed(2) + ')'; c.beginPath(); c.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,' + (d.a * .6).toFixed(2) + ')'; c.beginPath(); c.arc(d.x - d.r * .3, d.y - d.r * .4, d.r * .35, 0, 7); c.fill(); }); if (drops.length > 50) { c.fillStyle = 'rgba(120,140,170,' + Math.min(.35, (drops.length - 50) / 260).toFixed(2) + ')'; c.fillRect(0, 0, W, DASHY); } }
      /* wiper arm */
      if (wipeDir || C.wipers) { var ar = wipeA * Math.PI / 180, tipx = 200 + 175 * Math.cos(ar), tipy = 246 + 175 * Math.sin(ar); c.strokeStyle = '#0b0c10'; c.lineWidth = 3; c.beginPath(); c.moveTo(200, 246); c.lineTo(tipx, tipy); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#2b2f3a'; c.beginPath(); c.moveTo(200 + 55 * Math.cos(ar), 246 + 55 * Math.sin(ar)); c.lineTo(tipx, tipy); c.stroke(); }
      cabin(st); c.restore();
    }
    function mix(a, b, t) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), r = ((x >> 16) * (1 - t) + (y >> 16) * t) | 0, g = (((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t) | 0, bl = ((x & 255) * (1 - t) + (y & 255) * t) | 0; return 'rgb(' + r + ',' + g + ',' + bl + ')'; }

    /* ---------- cabin: pillars, mirror, dash, gauges, wheel, phone map ---------- */
    var BTN = [
      { id: 'sl', x: 290, y: 337, w: 22, h: 18, t: 'tg' }, { id: 'haz', x: 316, y: 337, w: 22, h: 18, t: 'tg' }, { id: 'sr', x: 342, y: 337, w: 22, h: 18, t: 'tg' },
      { id: 'lights', x: 368, y: 337, w: 26, h: 18, t: 'tg' }, { id: 'wipers', x: 398, y: 337, w: 26, h: 18, t: 'tg' },
      { id: 'gas', x: 445, y: 302, w: 24, h: 24, t: 'hold' }, { id: 'brake', x: 445, y: 334, w: 24, h: 24, t: 'hold' }
    ];
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function gauge(cx, cy, r, val, max, step, lab, red) {
      var g = c.createRadialGradient(cx, cy - r * .3, 2, cx, cy, r); g.addColorStop(0, '#1c2030'); g.addColorStop(1, '#05060a'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r + 3, 0, 7); c.fillStyle = '#2b2e3a'; c.fill(); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
      var i, a0 = 135, sweep = 270; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (i = 0; i <= max; i += step / 2) { var f = i / max, a = (a0 + sweep * f) * Math.PI / 180, major = i % step === 0, r1 = r - (major ? 6 : 3.5), r2 = r - 1.5; c.strokeStyle = red && i >= red ? '#ff4a3a' : '#dfe6f5'; c.lineWidth = major ? 1.3 : .7; c.beginPath(); c.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)); c.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a)); c.stroke(); if (major) { c.fillStyle = '#eef3ff'; c.font = '600 5.5px Arial'; c.fillText(lab === 'mph' ? i : i, cx + (r - 11) * Math.cos(a), cy + (r - 11) * Math.sin(a)); } }
      var va = (a0 + sweep * Math.max(0, Math.min(1, val / max))) * Math.PI / 180; c.strokeStyle = '#ff5a2a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(cx - 4 * Math.cos(va), cy - 4 * Math.sin(va)); c.lineTo(cx + (r - 4) * Math.cos(va), cy + (r - 4) * Math.sin(va)); c.stroke(); c.fillStyle = '#16181f'; c.beginPath(); c.arc(cx, cy, 3, 0, 7); c.fill();
      c.fillStyle = '#9fb0d8'; c.font = '600 5px Arial'; c.fillText(lab === 'mph' ? 'MPH' : 'RPM x1000', cx, cy + r * .5);
    }
    function lamp(x, y, on, col, glyph) { c.fillStyle = on ? col : '#1d2029'; c.beginPath(); c.arc(x, y, 4.2, 0, 7); c.fill(); if (on) { c.globalAlpha = .4; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = on ? '#10131a' : '#59607a'; c.font = '700 5px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(glyph, x, y + .5); }
    function cabin(st) {
      var blink = sigPhase < .25, gear = gearOf(st.v), rpm = st.ph === 'run' || st.v > 0 ? rpmOf(st.v, Math.max(C.gas, K.up ? 1 : 0)) : 0;
      /* A-pillars, roof, mirror */
      c.fillStyle = '#07080c'; c.beginPath(); c.moveTo(0, 0); c.lineTo(58, 0); c.lineTo(10, DASHY + 4); c.lineTo(0, DASHY + 4); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 58, 0); c.lineTo(W - 10, DASHY + 4); c.lineTo(W, DASHY + 4); c.fill(); c.fillRect(0, 0, W, 9);
      var mg = c.createLinearGradient(0, 8, 0, 28); mg.addColorStop(0, '#5a6a88'); mg.addColorStop(1, '#232a3a'); c.fillStyle = '#05060a'; rr(196, 7, 88, 24, 5); c.fill(); c.fillStyle = mg; rr(199, 10, 82, 18, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(199, 10, 82, 4); c.fillStyle = 'rgba(255,60,40,.55)'; c.fillRect(236 + Math.sin(st.pos / 9000) * 4, 18, 8, 3);
      /* dash body */
      var dg = c.createLinearGradient(0, DASHY - 6, 0, H); dg.addColorStop(0, '#2b2e38'); dg.addColorStop(.12, '#14161d'); dg.addColorStop(1, '#07080c'); c.fillStyle = dg; c.beginPath(); c.moveTo(0, DASHY + 14); c.quadraticCurveTo(W / 2, DASHY - 12, W, DASHY + 14); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, DASHY + 14); c.quadraticCurveTo(W / 2, DASHY - 12, W, DASHY + 14); c.stroke();
      /* gauge cluster pod */
      c.fillStyle = '#0a0b10'; rr(78, 250, 160, 38, 14); c.fill(); c.strokeStyle = '#2c303d'; c.lineWidth = 1; c.stroke();
      gauge(112, 269, 17, mph(st.v), 140, 20, 'mph', 120); gauge(204, 269, 17, rpm / 1000, 8, 1, 'rpm', 6.5);
      c.fillStyle = '#05140d'; rr(132, 255, 52, 26, 3); c.fill(); c.fillStyle = '#7dffb0'; c.font = '700 12px "Courier New",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(Math.round(mph(st.v)), 148, 266); c.font = '600 5px Arial'; c.fillStyle = '#4fbf80'; c.fillText('MPH', 165, 267); c.font = '700 6px "Courier New",monospace'; c.fillText('D' + gear + '  ' + (st.pos / MI).toFixed(1) + ' MI', 158, 276);
      lamp(128, 247, C.sl && (blink || C.haz), '#5dff7a', '◀'); lamp(188, 247, C.sr && (blink || C.haz), '#5dff7a', '▶'); if (C.haz && blink) { lamp(128, 247, 1, '#5dff7a', '◀'); lamp(188, 247, 1, '#5dff7a', '▶'); } lamp(158, 247, C.lights, '#4ab0ff', 'HI');
      /* fuel */
      c.fillStyle = '#9fb0d8'; c.font = '600 5px Arial'; c.textAlign = 'left'; c.fillText('E', 88, 281); c.textAlign = 'right'; c.fillText('F', 126, 281); c.fillStyle = '#242836'; c.fillRect(92, 279, 31, 4); c.fillStyle = st.fuel < .2 ? '#ff4a3a' : '#7ec8ff'; c.fillRect(92, 279, 31 * st.fuel, 4);
      /* taxi meter */
      c.fillStyle = '#0a0b10'; rr(246, 252, 46, 40, 5); c.fill(); c.strokeStyle = '#3a3e4d'; c.stroke(); c.fillStyle = '#ffcf5a'; c.font = '700 5px Arial'; c.textAlign = 'center'; c.fillText('FARE', 269, 258); c.fillStyle = '#2b1500'; c.fillRect(250, 261, 38, 12); c.fillStyle = '#ffa63a'; c.font = '700 9px "Courier New",monospace'; c.fillText('$' + (4 + st.pos / MI * 2.4).toFixed(2), 269, 267.5); c.fillStyle = '#9fb0d8'; c.font = '600 5px Arial'; c.fillText('BOARDING IN', 269, 279); c.fillStyle = st.t < 30 ? '#ff5a4a' : '#e8f1ff'; c.font = '700 10px "Courier New",monospace'; c.fillText(mmss(st.t), 269, 287);
      /* phone mount + map */
      phone(st);
      /* steering wheel */
      wheel();
      /* buttons */
      btns(blink);
      /* vignette */
      var vg = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    }
    function phone(st) {
      var X = 292, Y = 232, PW = 136, PH = 100; c.fillStyle = '#1a1c24'; rr(X - 4, Y - 4, PW + 8, PH + 8, 10); c.fill(); c.fillStyle = '#05060a'; rr(X, Y, PW, PH, 7); c.fill();
      c.save(); rr(X + 2, Y + 2, PW - 4, PH - 4, 6); c.clip();
      c.fillStyle = '#e8e4d8'; c.fillRect(X, Y, PW, PH);
      /* map: blocks, park and river, then the route */
      c.fillStyle = '#bfe0f2'; c.beginPath(); c.moveTo(X, Y + 62); c.quadraticCurveTo(X + 60, Y + 30, X + PW, Y + 70); c.lineTo(X + PW, Y + 84); c.quadraticCurveTo(X + 60, Y + 50, X, Y + 80); c.fill(); c.fillStyle = '#c9e0b4'; c.fillRect(X + 10, Y + 10, 26, 16); c.fillRect(X + 110, Y + 18, 30, 20);
      c.strokeStyle = '#fafafa'; c.lineWidth = 2; for (var g = 0; g < 8; g++) { c.beginPath(); c.moveTo(X + g * 22, Y); c.lineTo(X + g * 22 + 8, Y + PH); c.stroke(); } for (g = 0; g < 5; g++) { c.beginPath(); c.moveTo(X, Y + g * 22 + 6); c.lineTo(X + PW, Y + g * 22); c.stroke(); }
      var pts = ROAD.pts, minx = 1e9, maxx = -1e9, miny = 1e9, maxy2 = -1e9, i; for (i = 0; i < pts.length; i++) { minx = Math.min(minx, pts[i].x); maxx = Math.max(maxx, pts[i].x); miny = Math.min(miny, pts[i].y); maxy2 = Math.max(maxy2, pts[i].y); }
      var mw = PW - 26, mh = PH - 44, sc = Math.min(mw / Math.max(1, maxx - minx), mh / Math.max(1, maxy2 - miny)), ox = X + 13 + (mw - (maxx - minx) * sc) / 2 - minx * sc, oy = Y + 24 + (mh - (maxy2 - miny) * sc) / 2 - miny * sc;
      var cur = Math.min(pts.length - 1, Math.floor((st.pos + playerZ()) / SEG / 12)); c.lineCap = 'round'; c.lineJoin = 'round';
      c.strokeStyle = '#9aa3b5'; c.lineWidth = 3.4; c.beginPath(); for (i = 0; i <= cur; i++) { var q = pts[i]; if (i) { c.lineTo(ox + q.x * sc, oy + q.y * sc); } else { c.moveTo(ox + q.x * sc, oy + q.y * sc); } } c.stroke();
      c.strokeStyle = '#1f6fe0'; c.lineWidth = 3.4; c.beginPath(); for (i = cur; i < pts.length; i++) { q = pts[i]; if (i > cur) { c.lineTo(ox + q.x * sc, oy + q.y * sc); } else { c.moveTo(ox + q.x * sc, oy + q.y * sc); } } c.stroke();
      var e = pts[pts.length - 1], me = pts[cur];
      c.fillStyle = '#e8362a'; c.beginPath(); c.arc(ox + e.x * sc, oy + e.y * sc, 4.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 6px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('✈', ox + e.x * sc, oy + e.y * sc + .3);
      c.save(); c.translate(ox + me.x * sc, oy + me.y * sc); c.rotate(me.h); c.fillStyle = '#0d47c9'; c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 4); c.lineTo(0, 2); c.lineTo(-4, 4); c.closePath(); c.fill(); c.stroke(); c.restore();
      c.restore();
      /* header + footer */
      var rem = Math.max(0, (FINISH - (st.pos + playerZ())) / MI), eta = st.v > 1500 ? rem / (st.v * 60 * 60 / MI) * 3600 / 60 : 0;
      c.fillStyle = '#14171f'; c.fillRect(X + 2, Y + 2, PW - 4, 15); c.fillStyle = '#ffd34a'; c.font = '700 6.5px Arial'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('RIDER: ' + rider[0].toUpperCase() + '  •  ' + rider[1], X + 7, Y + 9.5); c.textAlign = 'right'; c.fillStyle = '#aeb6c8'; c.fillText('✈ ' + rider[2], X + PW - 7, Y + 9.5);
      c.fillStyle = '#0d47c9'; c.fillRect(X + 2, Y + PH - 24, PW - 4, 22); c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '800 13px Arial'; c.fillText(rem.toFixed(2) + ' mi', X + 8, Y + PH - 13); c.font = '600 6px Arial'; c.fillStyle = '#cfe0ff'; c.fillText('TO AIRPORT', X + 8, Y + PH - 4.5); c.textAlign = 'right'; c.font = '700 8px Arial'; c.fillStyle = '#fff'; c.fillText(st.v > 1500 ? 'ETA ' + mmss(eta * 60) : 'ETA --:--', X + PW - 7, Y + PH - 13); c.font = '600 6px Arial'; c.fillStyle = '#cfe0ff'; c.fillText(st.t < eta * 60 ? 'YOU WILL BE LATE' : 'ON TIME', X + PW - 7, Y + PH - 4.5);
    }
    function wheel() {
      var a = C.wheel * Math.PI / 180; c.save(); c.translate(WHX, WHY); c.rotate(a);
      c.fillStyle = '#0a0b10'; c.beginPath(); c.arc(0, 0, WHR + 3, 0, 7); c.arc(0, 0, WHR - 13, 0, 7, true); c.fill('evenodd');
      var rg = c.createLinearGradient(-WHR, -WHR, WHR, WHR); rg.addColorStop(0, '#3a3d4a'); rg.addColorStop(.5, '#14161d'); rg.addColorStop(1, '#2a2d38'); c.strokeStyle = rg; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, WHR - 6, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, WHR - 3, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
      c.fillStyle = '#0d0e14'; c.fillRect(-WHR + 8, -6, 2 * WHR - 16, 12); c.fillRect(-5, 0, 10, WHR - 10);
      c.fillStyle = '#e7d9a8'; c.fillRect(-3, -WHR + 2, 6, 11);
      var hg = c.createRadialGradient(-5, -6, 2, 0, 0, 22); hg.addColorStop(0, C.horn || K.horn ? '#ffe9a0' : '#4a4e5e'); hg.addColorStop(1, '#14161d'); c.fillStyle = hg; c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fill(); c.strokeStyle = '#555a6e'; c.lineWidth = 1; c.stroke();
      c.fillStyle = C.horn || K.horn ? '#2b2000' : '#b5bacb'; c.font = '700 7px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HORN', 0, 0); c.restore();
    }
    function btns(blink) {
      BTN.forEach(function (b) {
        var on = b.id === 'gas' ? Math.max(C.gas, K.up ? 1 : 0) : b.id === 'brake' ? Math.max(C.brake, K.dn ? 1 : 0) : C[b.id];
        if (b.t === 'hold') { abBtn(c, b.x + 12, b.y + 12, 12, b.id === 'gas' ? 'A' : 'B', !!on); c.fillStyle = '#ffd34a'; c.font = '700 5.5px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.id === 'gas' ? 'GAS' : 'BRAKE', b.x + 12, b.id === 'gas' ? b.y - 5 : b.y - 5); return; }
        var lit = on && (b.id === 'sl' || b.id === 'sr' ? true : true); c.fillStyle = lit ? (b.id === 'lights' ? '#2d6cc0' : b.id === 'wipers' ? '#2d8aa0' : b.id === 'haz' ? '#c0392b' : '#2d9a4a') : '#1b1e27'; rr(b.x, b.y, b.w, b.h, 4); c.fill(); c.strokeStyle = lit ? '#cfe6ff' : '#4a4f62'; c.lineWidth = 1; c.stroke();
        c.fillStyle = lit ? '#fff' : '#9aa2bb'; c.font = '700 8px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; var gl = { sl: '◀', sr: '▶', haz: '▲', lights: 'LIGHTS', wipers: 'WIPE' }[b.id]; if (b.id === 'lights' || b.id === 'wipers') { c.font = '700 5.5px Arial'; } c.fillText(gl, b.x + b.w / 2, b.y + b.h / 2 + .5);
      });
    }
    function draw() { try { render(); } catch (e) { console.warn(e); } }

    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); } catch (e) { console.warn(e); } draw(); timers.raf = requestAnimationFrame(frame); }

    /* ---------- input ---------- */
    function cpos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function hit(p) { var i, b; for (i = 0; i < BTN.length; i++) { b = BTN[i]; if (p.x >= b.x - 2 && p.x <= b.x + b.w + 2 && p.y >= b.y - 2 && p.y <= b.y + b.h + 2) { return { k: 'btn', b: b }; } } var d = Math.hypot(p.x - WHX, p.y - WHY); if (d < 24) { return { k: 'horn' }; } if (d < WHR + 8) { return { k: 'wheel' }; } return null; }
    cv.addEventListener('pointerdown', function (e) {
      if (S.ph !== 'run') { return; } var p = cpos(e), h = hit(p); if (!h) { return; } e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
      held[e.pointerId] = h;
      if (h.k === 'horn') { C.horn = 1; hornOn(); } else if (h.k === 'wheel') { dragId = e.pointerId; wheelTo(p); } else if (h.b.t === 'tg') { toggle(h.b.id); } else { C[h.b.id] = 1; }
    });
    function wheelTo(p) { var a = Math.atan2(p.x - WHX, -(p.y - WHY)) * 180 / Math.PI; C.wheel = Math.max(-120, Math.min(120, a)); }
    cv.addEventListener('pointermove', function (e) { if (dragId === e.pointerId) { wheelTo(cpos(e)); } var h = hit(cpos(e)); cv.style.cursor = h ? (h.k === 'wheel' ? 'grab' : 'pointer') : 'default'; });
    function up(e) { var h = held[e.pointerId]; if (!h) { return; } delete held[e.pointerId]; if (h.k === 'horn') { C.horn = 0; hornOff(); } else if (h.k === 'wheel') { dragId = null; } else if (h.b.t === 'hold') { C[h.b.id] = 0; } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function toggle(id) {
      if (id === 'sl') { C.sl = C.sl ? 0 : 1; C.sr = 0; } else if (id === 'sr') { C.sr = C.sr ? 0 : 1; C.sl = 0; } else if (id === 'haz') { C.haz = C.haz ? 0 : 1; } else { C[id] = C[id] ? 0 : 1; }
      blip(520, .05, 'square', .03); sigPhase = 0;
    }
    timers.keys = function (e) {
      var k = e.key; if (S.ph !== 'run') { return; }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 1; e.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'z' || k === 'Z' || k === 'GamepadA') { K.up = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === 'x' || k === 'X' || k === 'GamepadB') { K.dn = 1; e.preventDefault(); }
      else if ((k === 'h' || k === 'H') && !K.horn) { K.horn = 1; hornOn(); } else if (!e.repeat) { if (k === 'l' || k === 'L') { toggle('lights'); } else if (k === 'r' || k === 'R') { toggle('wipers'); } else if (k === 'q' || k === 'Q') { toggle('sl'); } else if (k === 'e' || k === 'E') { toggle('sr'); } else if (k === 'g' || k === 'G') { toggle('haz'); } }
    };
    timers.keysUp = function (e) {
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 0; } else if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'z' || k === 'Z' || k === 'GamepadA') { K.up = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S' || k === 'x' || k === 'X' || k === 'GamepadB') { K.dn = 0; } else if (k === 'h' || k === 'H') { K.horn = 0; hornOff(); }
    };
    window.addEventListener('keydown', timers.keys); window.addEventListener('keyup', timers.keysUp);
    draw(); timers.raf = requestAnimationFrame(frame);
    root.AirportRace._d = { S: function () { return S; }, K: K, C: C, begin: begin, update: update, cars: function () { return cars; }, seg: seg };
  }
  root.AirportRace = { mount: mount, stop: stop, pad: { dpad: 'Left and right steer, up is gas, down is brake', a: 'Hold: gas pedal', b: 'Hold: brake pedal' } };
})(window);
