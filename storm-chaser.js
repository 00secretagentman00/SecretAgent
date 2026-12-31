/* Storm Chaser: three levels. 1 TORNADO: chase a changing twister, stay in the data zone and drop probes in its path.
   2 HURRICANE: direct relief supplies from the port to the towns the storm hits. 3 BLIZZARD: drive a snowplow and keep the road clear for the cars.
   Controls: arrow keys or drag to move, A (Z / Space / 1) and B (X / Shift / 2). Listed on the Games page via EXTRA_GAMES (#stormchaser). */
(function (root) {
  'use strict';
  var W = 480, H = 270, TAU = 6.2832;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Storm Chaser', route: 'stormchaser', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 5h18M5 9h14M7 13h10M9 17h6M11 21h2"/></svg>', blurb: 'Three storm missions. Chase a tornado and drop probes in its path, send relief to towns hit by a hurricane, and drive a snowplow to clear the road for cars in a blizzard.' });
  var CSS = '.sc-stage{position:relative;max-width:720px;border:3px solid #1b1f33;background:#6a7a5a;line-height:0}.sc-cv{width:100%;height:auto;aspect-ratio:16/9;display:block;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.sc-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(20,24,34,.82);color:#fff;padding:12px;line-height:1.35}.sc-ov[hidden]{display:none}.sc-ov h2{margin:0;font-size:clamp(18px,5vw,30px);letter-spacing:.04em}.sc-ov p{margin:0;max-width:36em;font-size:clamp(11px,3vw,15px)}' +
    '.sc-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.sc-row button{padding:10px 14px;font:700 clamp(11px,3vw,14px) system-ui;border:2px solid #fff;background:#e5322d;color:#fff;border-radius:8px;cursor:pointer}.sc-row button.alt{background:#f3ebd3;color:#1b1f33;border-color:#1b1f33}' +
    '.sc-btns{display:flex;gap:10px;margin-top:10px;max-width:720px}.sc-btns button{flex:1;padding:12px;font:700 14px system-ui;border:2px solid #1b1f33;background:#f3ebd3;border-radius:8px;cursor:pointer;touch-action:manipulation}' +
    '.sc-coach{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);max-width:88%;width:max-content;background:rgba(255,236,150,.97);color:#1b1f33;border:3px solid #1b1f33;border-radius:10px;padding:7px 12px;font:700 clamp(11px,2.3vw,15px)/1.3 system-ui;pointer-events:none;z-index:3;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.45)}.sc-coach b{display:block;font:800 clamp(9px,1.7vw,11px) monospace;letter-spacing:.1em;color:#a83a2e;margin-bottom:2px}.sc-coach.ok{background:#b8f2b8}' +
    '.sc-fact{position:absolute;top:28px;right:6px;max-width:42%;background:rgba(14,22,40,.93);color:#fff;border:2px solid #7fd4ff;border-radius:8px;padding:6px 9px;font:500 clamp(10px,2vw,13px)/1.32 system-ui;pointer-events:none;z-index:3;opacity:0;transform:translateY(-6px);transition:opacity .35s,transform .35s;text-align:left}.sc-fact.on{opacity:1;transform:none}.sc-fact b{display:block;font:800 clamp(8px,1.5vw,10px) monospace;letter-spacing:.1em;color:#7fd4ff;margin-bottom:2px}' +
    'main[data-view="stormchaser"] h1::after{content:"Storm Alert"}';
  var INTRO = [
    ['LEVEL 1: TORNADO', 'Chase a twister that grows, turns and speeds up. Stay inside the data zone to log data, and drop probes (A) where the dashed forecast line says it is heading. Nitro is B. Stay out of the red zone, hail cells and lightning.'],
    ['LEVEL 2: HURRICANE', 'A hurricane is coming ashore. Towns call for water, medicine or rescue boats. Move the target with the arrow keys, press B to pick the supply, and A to send a convoy from the port to the town under the target. Match the call before the timer runs out.'],
    ['LEVEL 3: BLIZZARD', 'Drive the snowplow. Snow keeps burying the road and cars slow down and stall in it. Steer with the arrow keys to scrape the lanes clear, press A to drop salt that melts snow for a while, and hold B for a turbo burst. Get 15 cars through.']
  ];
  function html() {
    return '<style>' + CSS + '</style><div class="sc-stage"><canvas class="sc-cv" aria-label="Storm chaser game"></canvas><div class="sc-ov" data-ov></div></div><div class="sc-btns"><button type="button" data-a>A</button><button type="button" data-b>B</button></div>';
  }
  var raf = 0, cleanup = [];
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } cleanup.forEach(function (f) { try { f(); } catch (e) { } }); cleanup = []; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function mount(k, el) {
    stop(); if (k !== 'stormchaser') { return; }
    var cv = el.querySelector('.sc-cv'), ov = el.querySelector('[data-ov]'), aBtn = el.querySelector('[data-a]'), bBtn = el.querySelector('[data-b]'); if (!cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var keys = {}, ptr = null, last = 0, LV = -1, S = null, ph = 'menu', L = null;

    /* ---------- overlay helpers ---------- */
    function show(title, msg, btns) {
      ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + msg + '</p><div class="sc-row">' + btns.map(function (b, i) { return '<button type="button" data-i="' + i + '" class="' + (b[2] || '') + '">' + b[0] + '</button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(ov.querySelectorAll('button'), function (bt) { bt.addEventListener('click', function () { btns[+bt.getAttribute('data-i')][1](); }); });
    }
    function menu() {
      ph = 'menu'; LV = -1; if (typeof hideHud === 'function') { hideHud(); } aBtn.textContent = 'A'; bBtn.textContent = 'B';
      show('STORM CHASER', 'Three storm missions. Each one has a short guided tutorial you can skip. Arrow keys or drag to move, A and B (or Z / X, or 1 / 2) for the two actions.', [['Level 1: Tornado', function () { start(0); }], ['Level 2: Hurricane', function () { start(1); }], ['Level 3: Blizzard', function () { start(2); }]]);
    }
    var stage = ov.parentNode, coachEl = document.createElement('div'), factEl = document.createElement('div'), fc = { t: 6, i: 0, seen: {}, show: 0 };
    coachEl.className = 'sc-coach'; coachEl.hidden = true; factEl.className = 'sc-fact'; stage.appendChild(coachEl); stage.appendChild(factEl);
    function tutDone(n) { try { return localStorage.getItem('sam-sc-tut' + n) === '1'; } catch (e) { return false; } }
    function tutMark(n) { try { localStorage.setItem('sam-sc-tut' + n, '1'); } catch (e) { /* storage may be blocked */ } }
    function newS() { S = L.init(); S.fl = { mv: 0, clr: 0, a: 0, px: null, py: null }; S.tut = null; }
    function hideHud() { coachEl.hidden = true; factEl.classList.remove('on'); fc.show = 0; }
    function popFact(tag, txt) { factEl.innerHTML = '<b>' + tag + '</b>' + txt; factEl.classList.add('on'); fc.show = 8; }
    function setCoach(st, i, n) { coachEl.hidden = false; coachEl.className = 'sc-coach'; coachEl.innerHTML = '<b>TUTORIAL ' + (i + 1) + ' / ' + n + '</b>' + st.msg; }
    function begin() { S.tut = null; ph = 'play'; ov.hidden = true; hideHud(); fc = { t: 6, i: Math.floor(Math.random() * 6), seen: {}, show: 0 }; }
    function beginTut() {
      newS(); S.tut = { i: 0, t: 0, flash: 0, ini: 0 }; ph = 'play'; ov.hidden = true; hideHud(); if (L.tutInit) { L.tutInit(S); } setCoach(TUT[LV][0], 0, TUT[LV].length);
    }
    function endTut() {
      tutMark(LV); hideHud(); newS(); ph = 'intro';
      show('TUTORIAL COMPLETE', 'Nice work. The real mission starts now, with the clock running and real damage. Facts about the storm will pop up as it changes.', [['Start mission', begin], ['Level select', menu, 'alt']]);
    }
    function start(n) {
      LV = n; L = LEVELS[n]; newS(); ph = 'intro'; hideHud(); aBtn.textContent = 'A: ' + L.a; bBtn.textContent = 'B: ' + L.b;
      var d = tutDone(n), t1 = [d ? 'Replay tutorial' : 'Start with tutorial', beginTut], t2 = ['Skip to mission', begin];
      show(INTRO[n][0], INTRO[n][1], d ? [t2, t1] : [t1, t2]);
    }
    function runTut(dt) {
      var tu = S.tut, steps = TUT[LV], st = steps[tu.i], f = S.fl, o = S.me || S.cur;
      if (f.px !== null) { f.mv += Math.hypot(o.x - f.px, o.y - f.py); } f.px = o.x; f.py = o.y;
      if (L.hold) { L.hold(S); }
      if (tu.flash > 0) { tu.flash -= dt; if (tu.flash <= 0) { tu.i++; tu.t = 0; tu.ini = 0; if (tu.i >= steps.length) { endTut(); return; } setCoach(steps[tu.i], tu.i, steps.length); } return; }
      if (!tu.ini) { tu.ini = 1; if (st.init) { st.init(S); } } tu.t += dt;
      var fin = st.done ? st.done(S) : false, last = tu.i === steps.length - 1;
      if (fin || (st.to && tu.t > st.to)) { if (last) { tu.i++; endTut(); return; } tu.flash = fin ? .9 : .05; if (fin) { coachEl.className = 'sc-coach ok'; coachEl.innerHTML = '<b>GOOD</b>Nice work!'; } }
    }
    function runFacts(dt) {
      if (fc.show > 0) { fc.show -= dt; if (fc.show <= 0) { factEl.classList.remove('on'); } }
      var cf = L.cond ? L.cond(S) : null; if (cf && !fc.seen[cf.k] && fc.show <= 0) { fc.seen[cf.k] = 1; popFact(FACTS[LV].tag + ' NOW', cf.txt); fc.t = 12; return; }
      fc.t -= dt; if (fc.t <= 0 && fc.show <= 0) { var a = FACTS[LV].list; popFact(FACTS[LV].tag, a[fc.i++ % a.length]); fc.t = 17; }
    }
    function finish(win, msg) {
      if (ph !== 'play') { return; } ph = win ? 'won' : 'lost'; hideHud();
      var b = [['Play again', function () { start(LV); }]]; if (win && LV < 2) { b.unshift(['Next level', function () { start(LV + 1); }]); } b.push(['Level select', menu, 'alt']);
      show(win ? 'LEVEL CLEAR' : 'MISSION FAILED', msg, b);
    }
    function axis() {
      var ax = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), ay = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
      return { x: ax, y: ay };
    }
    function ptrAxis(o) { if (ptr) { var dx = ptr.x - o.x, dy = ptr.y - o.y, dd = Math.hypot(dx, dy); if (dd > 6) { return { x: dx / dd, y: dy / dd }; } } return null; }
    function text(t, x, y, col, al, sz) { c.font = '700 ' + (sz || 11) + 'px monospace'; c.fillStyle = col || '#fff'; c.textAlign = al || 'left'; c.fillText(t, x, y); }
    function bar(x, y, w, h, v, col) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x + 1, y + 1, (w - 2) * clamp(v, 0, 1), h - 2); }

    /* ---------- LEVEL 1: TORNADO ---------- */
    var WW = 960, WH = 540;
    var T1 = {
      a: 'Probe', b: 'Nitro',
      init: function () {
        var bl = []; for (var i = 0; i < 26; i++) { bl.push({ x: rnd(60, WW - 60), y: rnd(70, WH - 40), k: i % 3 === 0 ? 'tree' : i % 3 === 1 ? 'barn' : 'house', alive: true }); }
        return { t: 0, data: 0, hp: 100, nit: 100, pc: 3, pcd: 0, pr: [], hail: [], bolts: [], deb: [], pops: [], bl: bl, shake: 0, cam: { x: 0, y: 0 }, me: { x: 120, y: 420, vx: 0, vy: 0, a: 0 },
          tor: { x: 700, y: 170, hd: 2.6, sp: 36, turn: 0, turnT: rnd(7, 11), r: .5, ef: 0, a: 0, gust: 0 }, cells: [{ x: 300, y: 150, r: 46, vx: 14, vy: 6 }, { x: 640, y: 400, r: 38, vx: -10, vy: -5 }], boltT: 4 };
      },
      a_: function (s) { if (s.pc < 1 || s.pcd > 0) { return; } s.pc--; s.pcd = .5; s.pr.push({ x: s.me.x, y: s.me.y, t: 0, hit: false }); },
      zone: function (T) { var inner = 14 + 40 * T.r; return [inner, inner + 70 + 30 * T.r]; },
      step: function (dt) {
        var s = S, m = s.me, T = s.tor; s.t += dt; s.pcd = Math.max(0, s.pcd - dt); s.shake = Math.max(0, s.shake - dt);
        var ax = axis(), pa = ptrAxis({ x: m.x - s.cam.x, y: m.y - s.cam.y }); if (pa) { ax = pa; }
        var boost = keys.__b && s.nit > 0; if (boost) { s.nit = Math.max(0, s.nit - 34 * dt); } else { s.nit = Math.min(100, s.nit + 12 * dt); }
        var sp = boost ? 160 : 98; m.vx += (ax.x * sp - m.vx) * Math.min(1, dt * 5); m.vy += (ax.y * sp - m.vy) * Math.min(1, dt * 5);
        m.x = clamp(m.x + m.vx * dt, 14, WW - 14); m.y = clamp(m.y + m.vy * dt, 40, WH - 14); if (Math.abs(m.vx) + Math.abs(m.vy) > 8) { m.a = Math.atan2(m.vy, m.vx); }
        /* the tornado is alive: rope, mature, then it thins out; it turns, surges and stalls */
        T.a += dt; var life = s.t; T.r = life < 22 ? .5 + life / 22 * .9 : life < 78 ? 1.4 + Math.sin(life * .35) * .25 : Math.max(.45, 1.4 - (life - 78) / 22 * 1); T.ef = Math.max(0, Math.min(4, Math.round((T.r - .4) * 3)));
        T.turnT -= dt; if (T.turnT <= 0) { T.turn = rnd(-1.5, 1.5); T.turnT = rnd(7, 12); } var tr = clamp(T.turn, -1.5, 1.5) * dt * .9; T.hd += tr; T.turn -= tr; T.hd += Math.sin(life * .7) * .25 * dt;
        T.gust = Math.max(0, Math.sin(life * .45) + Math.sin(life * 1.3) * .5); var tsp = T.sp * (.55 + T.gust * .75); T.x += Math.cos(T.hd) * tsp * dt; T.y += Math.sin(T.hd) * tsp * dt;
        if (T.x < 90) { T.hd = Math.atan2(Math.sin(T.hd), Math.abs(Math.cos(T.hd))); } if (T.x > WW - 90) { T.hd = Math.atan2(Math.sin(T.hd), -Math.abs(Math.cos(T.hd))); } if (T.y < 80) { T.hd = Math.atan2(Math.abs(Math.sin(T.hd)), Math.cos(T.hd)); } if (T.y > WH - 60) { T.hd = Math.atan2(-Math.abs(Math.sin(T.hd)), Math.cos(T.hd)); }
        var z = T1.zone(T), d = dist(m, T);
        if (d < z[1] && d > z[0]) { s.data = Math.min(100, s.data + (1 + (z[1] - d) / 70) * (1 + T.ef * .55) * 1.6 * dt); }
        if (d < z[0]) { var pull = (z[0] - d) / z[0]; m.x += (T.x - m.x) * pull * dt * 1.8; m.y += (T.y - m.y) * pull * dt * 1.8; s.hp -= (10 + pull * 24) * dt; s.shake = .2; }
        s.pr.forEach(function (p) { p.t += dt; if (!p.hit && dist(p, T) < z[0] * .95) { p.hit = true; p.t = 0; var gain = 15 + T.ef * 5; s.data = Math.min(100, s.data + gain); s.pc = Math.min(3, s.pc + 1); s.pops.push({ x: p.x, y: p.y, t: 0, s: '+' + gain }); } });
        s.pr = s.pr.filter(function (p) { return p.t < 22 && !(p.hit && p.t > 1.2); });
        s.bl.forEach(function (b) { if (b.alive && dist(b, T) < z[0] * .8) { b.alive = false; for (var q = 0; q < 6; q++) { var an = rnd(0, TAU); s.deb.push({ x: b.x, y: b.y, vx: Math.cos(an) * 80 + (T.x - b.x) * .4, vy: Math.sin(an) * 60, life: rnd(2, 4), z: 0 }); } } });
        s.cells.forEach(function (h) { h.x += h.vx * dt; h.y += h.vy * dt; if (h.x < 40 || h.x > WW - 40) { h.vx *= -1; } if (h.y < 60 || h.y > WH - 40) { h.vy *= -1; } if (dist(h, m) < h.r) { s.hp -= 7 * dt; s.shake = .1; } });
        s.boltT -= dt; if (s.boltT <= 0) { s.boltT = rnd(2.5, 4.5); s.bolts.push({ x: clamp(m.x + rnd(-110, 110), 20, WW - 20), y: clamp(m.y + rnd(-80, 80), 40, WH - 20), t: 0 }); }
        s.bolts.forEach(function (b) { b.t += dt; if (!b.done && b.t > 1.1) { b.done = true; if (dist(b, m) < 22) { s.hp -= 22; s.shake = .4; } } }); s.bolts = s.bolts.filter(function (b) { return b.t < 1.5; });
        if (d < z[1] + 40 && Math.random() < dt * 4) { var an2 = rnd(0, TAU); s.deb.push({ x: T.x + Math.cos(an2) * 26 * T.r, y: T.y + Math.sin(an2) * 12 * T.r, vx: Math.cos(an2) * 95 + (m.x - T.x) * .3, vy: Math.sin(an2) * 70 + (m.y - T.y) * .3, life: 1.8, z: 1 }); }
        s.deb.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.z && dist(b, m) < 10) { b.life = 0; s.hp -= 6; s.shake = .2; } }); s.deb = s.deb.filter(function (b) { return b.life > 0; });
        s.pops.forEach(function (p) { p.t += dt; p.y -= 14 * dt; }); s.pops = s.pops.filter(function (p) { return p.t < 1.2; });
        s.cam.x = clamp(m.x - W / 2, 0, WW - W); s.cam.y = clamp(m.y - H / 2, 0, WH - H);
        if (s.data >= 100) { finish(true, 'You logged the whole life of an EF' + T.ef + ' tornado: data 100/100, truck at ' + Math.round(s.hp) + '%.'); } else if (s.hp <= 0) { finish(false, 'The truck was wrecked. Data logged: ' + Math.round(s.data) + '/100. Stay out of the red zone.'); } else if (s.t > 100) { finish(s.data >= 70, s.data >= 70 ? 'The storm weakened and you got the data: ' + Math.round(s.data) + '/100.' : 'The twister roped out with only ' + Math.round(s.data) + '/100 logged.'); }
      },
      draw: function () {
        var s = S, T = s.tor, m = s.me, cx = s.cam.x, cy = s.cam.y; c.save(); if (s.shake > 0) { c.translate(rnd(-2, 2), rnd(-2, 2)); } c.translate(-cx, -cy);
        c.fillStyle = '#7d8c5a'; c.fillRect(0, 0, WW, WH); for (var r = 0; r < 30; r++) { c.fillStyle = r % 2 ? '#6f7d4e' : '#86955f'; c.fillRect(0, 60 + r * 16, WW, 8); }
        c.fillStyle = '#4b4b50'; c.fillRect(0, 470, WW, 16); c.fillRect(420, 0, 14, WH); c.fillStyle = '#e9d06a'; for (var q = 0; q < 30; q++) { c.fillRect(q * 44, 477, 22, 2); } for (var q2 = 0; q2 < 14; q2++) { c.fillRect(426, q2 * 40, 2, 20); }
        var g = c.createLinearGradient(0, 0, 0, 50); g.addColorStop(0, '#2f3542'); g.addColorStop(1, '#6d737c'); c.fillStyle = g; c.fillRect(0, 0, WW, 50);
        s.bl.forEach(function (b) { if (b.alive) { if (b.k === 'tree') { c.fillStyle = '#2d5a2d'; c.beginPath(); c.arc(b.x, b.y, 8, 0, TAU); c.fill(); c.fillStyle = '#5a3a1c'; c.fillRect(b.x - 1, b.y + 6, 2, 5); } else if (b.k === 'barn') { c.fillStyle = '#a83a2e'; c.fillRect(b.x - 12, b.y - 8, 24, 16); c.fillStyle = '#ece7d8'; c.fillRect(b.x - 12, b.y - 8, 24, 2); c.fillStyle = '#5a1a14'; c.fillRect(b.x - 12, b.y - 10, 24, 3); } else { c.fillStyle = '#d9c9a0'; c.fillRect(b.x - 9, b.y - 6, 18, 12); c.fillStyle = '#6a3a2a'; c.beginPath(); c.moveTo(b.x - 11, b.y - 6); c.lineTo(b.x, b.y - 14); c.lineTo(b.x + 11, b.y - 6); c.fill(); } } else { c.fillStyle = 'rgba(60,40,30,.5)'; c.fillRect(b.x - 8, b.y - 3, 16, 6); } });
        s.cells.forEach(function (h) { c.fillStyle = 'rgba(230,40,60,.18)'; c.beginPath(); c.arc(h.x, h.y, h.r, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]); for (var i = 0; i < 8; i++) { c.fillStyle = '#f2fbff'; c.fillRect(h.x + Math.sin(s.t * 3 + i * 2.1) * h.r * .8, h.y + ((s.t * 60 + i * 37) % (h.r * 1.6)) - h.r * .8, 2, 2); } });
        var z = T1.zone(T); c.strokeStyle = 'rgba(255,230,120,.5)'; c.setLineDash([4, 4]); c.beginPath(); c.arc(T.x, T.y, z[1], 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,80,60,.6)'; c.beginPath(); c.arc(T.x, T.y, z[0], 0, TAU); c.stroke();
        /* forecast: heading line and cone */
        c.strokeStyle = 'rgba(120,230,255,.8)'; c.beginPath(); c.moveTo(T.x, T.y); c.lineTo(T.x + Math.cos(T.hd) * 170, T.y + Math.sin(T.hd) * 170); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(120,230,255,.12)'; c.beginPath(); c.moveTo(T.x, T.y); c.lineTo(T.x + Math.cos(T.hd - .35) * 170, T.y + Math.sin(T.hd - .35) * 170); c.lineTo(T.x + Math.cos(T.hd + .35) * 170, T.y + Math.sin(T.hd + .35) * 170); c.fill();
        s.pr.forEach(function (p) { c.fillStyle = p.hit ? '#7fe08a' : '#ffd34a'; c.fillRect(p.x - 4, p.y - 4, 8, 8); c.strokeStyle = '#1b1f33'; c.strokeRect(p.x - 4, p.y - 4, 8, 8); if (!p.hit) { c.fillStyle = '#1b1f33'; c.fillRect(p.x - 1, p.y - 9, 2, 5); } });
        for (var j = 0; j < 14; j++) { var fr = j / 13, wd = (5 + fr * 36) * T.r * (1 + Math.sin(T.a * 3 + j) * .1), yy = T.y - 56 * T.r + fr * 62 * T.r, sway = Math.sin(T.a * 2 + j * .5) * 4 * T.r + (T.ef ? 0 : (13 - j) * .6); c.fillStyle = 'rgba(' + (62 + j * 8) + ',' + (64 + j * 8) + ',' + (72 + j * 8) + ',.92)'; c.beginPath(); c.ellipse(T.x + sway, yy, wd, 4.5 * T.r + 1, 0, 0, TAU); c.fill(); }
        s.deb.forEach(function (b) { c.fillStyle = '#4a3b2c'; c.fillRect(b.x - 2, b.y - 2, 4, 3); });
        s.bolts.forEach(function (b) { if (b.t < 1.1) { c.strokeStyle = 'rgba(255,240,120,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 22 * (1 - b.t / 1.1) + 4, 0, TAU); c.stroke(); c.lineWidth = 1; } else { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x, b.y - 120); c.lineTo(b.x + 8, b.y - 60); c.lineTo(b.x - 6, b.y - 40); c.lineTo(b.x, b.y); c.stroke(); c.lineWidth = 1; } });
        c.save(); c.translate(m.x, m.y); c.rotate(m.a); c.fillStyle = '#c93a2e'; c.fillRect(-11, -6, 22, 12); c.fillStyle = '#1b1f33'; c.fillRect(2, -5, 6, 10); c.fillStyle = '#f2d56a'; c.fillRect(-9, -2, 4, 4); c.fillStyle = '#1b1f33'; c.fillRect(-7, -9, 4, 3); c.fillRect(-7, 6, 4, 3); c.fillRect(5, -9, 4, 3); c.fillRect(5, 6, 4, 3); if (keys.__b && s.nit > 0) { c.fillStyle = '#ffb030'; c.fillRect(-18, -3, 7, 6); } c.restore();
        s.pops.forEach(function (p) { text(p.s, p.x, p.y, '#7fe08a', 'center', 12); });
        c.restore();
        c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 0, W, 22); text('DATA ' + Math.round(s.data) + '/100', 8, 15); text('TRUCK ' + Math.max(0, Math.round(s.hp)) + '%', 104, 15); text('NITRO ' + Math.round(s.nit), 190, 15); text('PROBES ' + s.pc, 268, 15); text('EF' + T.ef, 340, 15, '#ffd34a'); text(Math.max(0, Math.ceil(100 - s.t)) + 's', 470, 15, '#fff', 'right');
        var dd = dist(m, T), z2 = T1.zone(T); text(dd < z2[0] ? 'TOO CLOSE' : dd < z2[1] ? 'IN THE DATA ZONE' : 'GET CLOSER', W / 2, H - 6, dd < z2[0] ? '#ff7060' : dd < z2[1] ? '#ffe070' : '#cfd6e0', 'center');
        if (T.gust > 1) { text('SURGE', W / 2, 38, '#ff9a60', 'center'); }
        var tx = T.x - cx, ty = T.y - cy; if (tx < 4 || tx > W - 4 || ty < 26 || ty > H - 4) { var an = Math.atan2(T.y - m.y, T.x - m.x), ex = clamp(W / 2 + Math.cos(an) * 400, 14, W - 14), ey = clamp(H / 2 + Math.sin(an) * 400, 34, H - 14); c.save(); c.translate(ex, ey); c.rotate(an); c.fillStyle = '#ff7060'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-8, -8); c.lineTo(-8, 8); c.fill(); c.restore(); text('TWISTER', ex, ey + (ey > H / 2 ? -12 : 20), '#ff7060', 'center', 9); }
      }
    };

    /* ---------- LEVEL 2: HURRICANE ---------- */
    var TYPES = [{ n: 'WATER', col: '#38b6ff' }, { n: 'MEDICAL', col: '#ff4a5a' }, { n: 'BOATS', col: '#ffb030' }];
    var T2 = {
      a: 'Send', b: 'Supply',
      init: function () {
        var towns = [{ x: 330, y: 70, n: 'Harbor' }, { x: 395, y: 135, n: 'Palmetto' }, { x: 335, y: 200, n: 'Key Town' }, { x: 440, y: 235, n: 'Marlin' }, { x: 225, y: 232, n: 'Bayside' }].map(function (t) { t.hp = 100; t.need = null; t.nt = 0; t.nextT = rnd(2, 6); return t; });
        return { t: 0, towns: towns, port: { x: 40, y: 230 }, cur: { x: 300, y: 140 }, sel: 0, stock: [3, 3, 3], rec: [0, 0, 0], cons: [], delivered: 0, missed: 0, hur: { x: -40, y: 40, r: 58, a: 0 }, pops: [], lost: 0 };
      },
      a_: function (s) {
        var tw = null, bd = 44; s.towns.forEach(function (t) { var d = dist(t, s.cur); if (d < bd) { bd = d; tw = t; } }); if (!tw) { s.pops.push({ x: s.cur.x, y: s.cur.y, t: 0, s: 'AIM AT A TOWN', col: '#fff' }); return; }
        if (s.stock[s.sel] < 1) { s.pops.push({ x: tw.x, y: tw.y - 14, t: 0, s: 'OUT OF ' + TYPES[s.sel].n, col: '#ff7060' }); return; } s.stock[s.sel]--; s.cons.push({ x: s.port.x, y: s.port.y, to: tw, ty: s.sel });
      },
      step: function (dt) {
        var s = S, h = s.hur; s.t += dt; h.a += dt * 3; var ax = axis(), pa = ptrAxis(s.cur); if (pa) { ax = pa; } s.cur.x = clamp(s.cur.x + ax.x * 170 * dt, 6, W - 6); s.cur.y = clamp(s.cur.y + ax.y * 170 * dt, 30, H - 6);
        /* the storm: moves in, curves along the coast and weakens at the end */
        var f = s.t / 80; h.x = -40 + f * 540 + Math.sin(f * 5) * 30; h.y = 40 + f * 190 + Math.sin(f * 7) * 40; h.r = 58 + Math.sin(s.t * .4) * 8;
        for (var i = 0; i < 3; i++) { if (s.stock[i] < 5) { s.rec[i] += dt; if (s.rec[i] > 4.5) { s.rec[i] = 0; s.stock[i]++; } } }
        s.towns.forEach(function (t) {
          var inStorm = dist(t, h) < h.r + 22;
          if (inStorm && t.hp > 0) { t.hp -= 3 * dt; }
          if (!t.need) { t.nextT -= dt; if (t.nextT <= 0 && (inStorm || dist(t, h) < h.r + 70) && t.hp > 0) { t.need = Math.floor(Math.random() * 3); t.nt = 14; } else if (t.nextT <= 0) { t.nextT = 2; } }
          else { t.nt -= dt; if (t.nt <= 0) { t.hp -= 18; s.missed++; s.pops.push({ x: t.x, y: t.y - 16, t: 0, s: 'TOO LATE', col: '#ff7060' }); t.need = null; t.nextT = rnd(3, 6); } }
          if (t.hp <= 0 && !t.lost) { t.lost = true; t.need = null; s.lost++; s.pops.push({ x: t.x, y: t.y - 16, t: 0, s: t.n.toUpperCase() + ' OVERRUN', col: '#ff3040' }); }
        });
        s.cons.forEach(function (v) {
          var dx = v.to.x - v.x, dy = v.to.y - v.y, d = Math.hypot(dx, dy), sp = (dist(v, h) < h.r ? 55 : 115) * dt; if (d <= sp) { v.done = true; var t = v.to; if (t.need === v.ty && !t.lost) { t.need = null; t.nextT = rnd(3, 6); t.hp = Math.min(100, t.hp + 12); s.delivered++; s.pops.push({ x: t.x, y: t.y - 16, t: 0, s: 'DELIVERED', col: '#7fe08a' }); } else { t.hp = Math.min(100, t.hp + 2); s.pops.push({ x: t.x, y: t.y - 16, t: 0, s: t.lost ? 'TOO LATE' : t.need === null ? 'ALREADY SUPPLIED' : 'THEY NEED ' + TYPES[t.need].n, col: '#ffd34a' }); } } else { v.x += dx / d * sp; v.y += dy / d * sp; }
        }); s.cons = s.cons.filter(function (v) { return !v.done; });
        s.pops.forEach(function (p) { p.t += dt; p.y -= 12 * dt; }); s.pops = s.pops.filter(function (p) { return p.t < 1.4; });
        if (s.lost >= 3) { finish(false, 'Three towns were overrun. Match the supply to each call, and send convoys early.'); } else if (s.t > 82) { finish(true, 'The hurricane has passed. ' + (5 - s.lost) + ' of 5 towns held, ' + s.delivered + ' deliveries made.'); }
      },
      draw: function () {
        var s = S, h = s.hur, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d4f7a'); g.addColorStop(1, '#2b7aa6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.fillStyle = '#c9b77a'; c.beginPath(); c.moveTo(W, 0); c.lineTo(300, 0); c.quadraticCurveTo(290, 60, 360, 100); c.quadraticCurveTo(300, 170, 270, 215); c.quadraticCurveTo(200, 270, 190, H); c.lineTo(W, H); c.fill(); c.fillStyle = '#5f8f4a'; c.beginPath(); c.moveTo(W, 0); c.lineTo(340, 0); c.quadraticCurveTo(335, 55, 400, 95); c.quadraticCurveTo(360, 170, 330, 220); c.quadraticCurveTo(270, 262, 262, H); c.lineTo(W, H); c.fill();
        c.fillStyle = '#7a6a48'; c.fillRect(s.port.x - 24, s.port.y - 10, 48, 20); c.fillStyle = '#e9e4d6'; c.fillRect(s.port.x - 14, s.port.y - 16, 12, 10); text('PORT', s.port.x, s.port.y + 24, '#fff', 'center', 10);
        /* forecast path */
        c.strokeStyle = 'rgba(255,255,255,.45)'; c.setLineDash([4, 5]); c.beginPath(); for (var q = 0; q <= 1; q += .05) { var px = -40 + q * 540 + Math.sin(q * 5) * 30, py = 40 + q * 190 + Math.sin(q * 7) * 40; if (q === 0) { c.moveTo(px, py); } else { c.lineTo(px, py); } } c.stroke(); c.setLineDash([]);
        s.towns.forEach(function (t) { c.fillStyle = t.lost ? '#3a2a2a' : '#e9e4d6'; c.fillRect(t.x - 9, t.y - 6, 18, 12); c.fillStyle = t.lost ? '#222' : '#a83a2e'; c.beginPath(); c.moveTo(t.x - 11, t.y - 6); c.lineTo(t.x, t.y - 13); c.lineTo(t.x + 11, t.y - 6); c.fill(); text(t.n, t.x, t.y + 22, '#fff', 'center', 9); bar(t.x - 14, t.y + 8, 28, 5, t.hp / 100, t.hp > 50 ? '#7fe08a' : t.hp > 25 ? '#ffd34a' : '#ff5a4a');
          if (t.need !== null) { var ty = TYPES[t.need]; c.fillStyle = ty.col; c.beginPath(); c.arc(t.x + 14, t.y - 18, 8, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.beginPath(); c.arc(t.x + 14, t.y - 18, 10, -1.57, -1.57 + TAU * (t.nt / 14)); c.stroke(); text(ty.n[0], t.x + 14, t.y - 15, '#fff', 'center', 9); } });
        for (var k = 0; k < 7; k++) { c.strokeStyle = 'rgba(235,240,250,' + (.5 - k * .05) + ')'; c.lineWidth = 6; c.beginPath(); c.arc(h.x, h.y, h.r - k * 8, h.a + k, h.a + k + 4); c.stroke(); } c.lineWidth = 1; c.fillStyle = 'rgba(20,30,50,.55)'; c.beginPath(); c.arc(h.x, h.y, 9, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(h.x, h.y, h.r + 22, 0, TAU); c.stroke();
        s.cons.forEach(function (v) { c.fillStyle = TYPES[v.ty].col; c.fillRect(v.x - 5, v.y - 4, 10, 8); c.strokeStyle = '#1b1f33'; c.strokeRect(v.x - 5, v.y - 4, 10, 8); });
        var cu = s.cur; c.strokeStyle = TYPES[s.sel].col; c.lineWidth = 2; c.beginPath(); c.arc(cu.x, cu.y, 12, 0, TAU); c.moveTo(cu.x - 18, cu.y); c.lineTo(cu.x - 6, cu.y); c.moveTo(cu.x + 6, cu.y); c.lineTo(cu.x + 18, cu.y); c.moveTo(cu.x, cu.y - 18); c.lineTo(cu.x, cu.y - 6); c.moveTo(cu.x, cu.y + 6); c.lineTo(cu.x, cu.y + 18); c.stroke(); c.lineWidth = 1;
        s.pops.forEach(function (p) { text(p.s, p.x, p.y, p.col, 'center', 10); });
        c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 0, W, 22); for (var i = 0; i < 3; i++) { c.fillStyle = TYPES[i].col; c.globalAlpha = i === s.sel ? 1 : .55; c.fillRect(8 + i * 96, 4, 92, 15); c.globalAlpha = 1; text((i === s.sel ? '> ' : '') + TYPES[i].n + ' x' + s.stock[i], 12 + i * 96, 15, '#10141f', 'left', 10); }
        text('DELIVERED ' + s.delivered, 310, 15); text('LOST ' + s.lost + '/3', 392, 15, s.lost ? '#ff7060' : '#fff'); text(Math.max(0, Math.ceil(82 - s.t)) + 's', 474, 15, '#fff', 'right');
      }
    };

    /* ---------- LEVEL 3: BLIZZARD ---------- */
    var RX = 165, RW = 150, LN = 3, LW = 50, ROWS = 17, RH = 14, RY = 26;
    var T3 = {
      a: 'Salt', b: 'Turbo',
      init: function () {
        var d = []; for (var l = 0; l < LN; l++) { d.push([]); for (var r = 0; r < ROWS; r++) { d[l].push(.25 + Math.random() * .2); } }
        return { t: 0, d: d, salt: [0, 1, 2].map(function () { return new Array(ROWS).fill(0); }), me: { x: RX + RW / 2, y: 200 }, sc: 3, sct: 0, fuel: 100, cars: [], carT: 1.5, done: 0, strand: 0, flakes: [], pops: [], int: 1 };
      },
      a_: function (s) { if (s.sc < 1) { return; } s.sc--; var m = s.me; for (var l = 0; l < LN; l++) { for (var r = 0; r < ROWS; r++) { var cx = RX + l * LW + LW / 2, cy = RY + r * RH + RH / 2; if (Math.hypot(cx - m.x, cy - m.y) < 70) { s.salt[l][r] = 9; s.d[l][r] = 0; } } } s.pops.push({ x: m.x, y: m.y - 20, t: 0, s: 'SALT', col: '#9fe8ff' }); },
      cell: function (x, y) { var l = Math.floor((x - RX) / LW), r = Math.floor((y - RY) / RH); if (l < 0 || l >= LN || r < 0 || r >= ROWS) { return null; } return [l, r]; },
      step: function (dt) {
        var s = S, m = s.me; s.t += dt; s.int = 1 + Math.sin(s.t * .35) * .6 + s.t / 90;
        var ax = axis(), pa = ptrAxis(m); if (pa) { ax = pa; } var turbo = keys.__b && s.fuel > 0; if (turbo) { s.fuel = Math.max(0, s.fuel - 30 * dt); } else { s.fuel = Math.min(100, s.fuel + 10 * dt); } var sp = turbo ? 150 : 90;
        var nx = clamp(m.x + ax.x * sp * dt, RX + 24, RX + RW - 24), ny = clamp(m.y + ax.y * sp * dt, RY + 14, RY + ROWS * RH - 8), blocked = false;
        s.cars.forEach(function (cr) { if (Math.abs(cr.x - nx) < 22 && Math.abs(cr.y - ny) < 20) { blocked = true; } }); if (!blocked) { m.x = nx; m.y = ny; }
        s.sct += dt; if (s.sct > 8 && s.sc < 3) { s.sc++; s.sct = 0; }
        for (var l = 0; l < LN; l++) { for (var r = 0; r < ROWS; r++) { var cx = RX + l * LW + LW / 2, cy = RY + r * RH + RH / 2; if (s.salt[l][r] > 0) { s.salt[l][r] -= dt; s.d[l][r] = Math.max(0, s.d[l][r] - .3 * dt); } else { s.d[l][r] = Math.min(1, s.d[l][r] + .02 * s.int * dt * (.6 + Math.random() * .8)); } if (Math.abs(cx - m.x) < 32 && Math.abs(cy - m.y) < 13 + (ax.y ? 4 : 0)) { s.d[l][r] = 0; } } }
        s.carT -= dt; if (s.carT <= 0 && s.cars.length < 9) { s.carT = rnd(2.6, 4.2); var ln = Math.floor(Math.random() * LN), ok = s.cars.every(function (cr) { return !(cr.ln === ln && cr.y > RY + ROWS * RH - 44); }); if (ok) { s.cars.push({ ln: ln, x: RX + ln * LW + LW / 2, y: RY + ROWS * RH + 14, col: ['#2f6fb5', '#e0b643', '#3aa84a', '#9a3ab5', '#e9e6d4'][Math.floor(Math.random() * 5)], stuck: 0, flagged: false }); } }
        s.cars.forEach(function (cr) {
          var cc = T3.cell(cr.x, cr.y - 10), dep = cc ? s.d[cc[0]][cc[1]] : 0, v = Math.max(0, 52 * (1 - dep * 1.25));
          var ahead = s.cars.some(function (o) { return o !== cr && o.ln === cr.ln && o.y < cr.y && cr.y - o.y < 22; }); if (ahead || (Math.abs(m.x - cr.x) < 22 && m.y < cr.y && cr.y - m.y < 24)) { v = 0; }
          cr.y -= v * dt; cr.vs = v; if (v < 4 && !ahead) { cr.stuck += dt; } else if (v >= 4) { cr.stuck = Math.max(0, cr.stuck - dt); }
          if (cr.stuck > 7 && !cr.flagged) { cr.flagged = true; s.strand++; s.pops.push({ x: cr.x, y: cr.y - 14, t: 0, s: 'STRANDED', col: '#ff7060' }); }
          if (cr.y < RY - 18) { cr.gone = true; if (!cr.flagged) { s.done++; s.pops.push({ x: cr.x, y: RY + 6, t: 0, s: '+1', col: '#7fe08a' }); } }
        });
        s.cars = s.cars.filter(function (cr) { return !cr.gone && !(cr.flagged && cr.stuck > 12); });
        while (s.flakes.length < 70) { s.flakes.push({ x: rnd(0, W), y: rnd(0, H), v: rnd(40, 110) }); } s.flakes.forEach(function (f) { f.y += f.v * dt * (.8 + s.int * .3); f.x += 18 * dt * s.int; if (f.y > H) { f.y = -4; f.x = rnd(0, W); } if (f.x > W) { f.x = 0; } });
        s.pops.forEach(function (p) { p.t += dt; p.y -= 14 * dt; }); s.pops = s.pops.filter(function (p) { return p.t < 1.3; });
        if (s.done >= 15) { finish(true, 'The road is open: 15 cars made it through the blizzard with ' + s.strand + ' stranded.'); } else if (s.strand >= 3) { finish(false, 'Three cars were stranded in the drifts. Keep scraping the lanes with cars in them and salt the worst stretches.'); }
      },
      draw: function () {
        var s = S, m = s.me; c.fillStyle = '#dfe6ee'; c.fillRect(0, 0, W, H); c.fillStyle = '#9aa6b4'; c.fillRect(RX - 8, 0, RW + 16, H); c.fillStyle = '#4a4e57'; c.fillRect(RX, 0, RW, H);
        c.fillStyle = '#e9d06a'; for (var q = 0; q < 14; q++) { c.fillRect(RX + LW - 1, q * 20 + 6, 2, 10); c.fillRect(RX + 2 * LW - 1, q * 20 + 6, 2, 10); } c.fillStyle = '#e9e6d4'; c.fillRect(RX - 2, 0, 2, H); c.fillRect(RX + RW, 0, 2, H);
        for (var l = 0; l < LN; l++) { for (var r = 0; r < ROWS; r++) { var d = s.d[l][r], x = RX + l * LW, y = RY + r * RH; if (d > .02) { c.fillStyle = 'rgba(245,250,255,' + Math.min(.96, d * 1.05) + ')'; c.fillRect(x, y, LW, RH); } if (s.salt[l][r] > 0) { c.fillStyle = 'rgba(120,220,255,.28)'; c.fillRect(x, y, LW, RH); } } }
        for (var tr = 0; tr < 8; tr++) { c.fillStyle = '#2d5a2d'; c.beginPath(); c.arc(40 + (tr % 2) * 60, 40 + tr * 30, 12, 0, TAU); c.fill(); c.beginPath(); c.arc(W - 40 - (tr % 2) * 55, 55 + tr * 30, 12, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(40 + (tr % 2) * 60, 36 + tr * 30, 9, 0, TAU); c.fill(); c.beginPath(); c.arc(W - 40 - (tr % 2) * 55, 51 + tr * 30, 9, 0, TAU); c.fill(); }
        s.cars.forEach(function (cr) { c.fillStyle = cr.col; c.fillRect(cr.x - 10, cr.y - 14, 20, 28); c.fillStyle = '#1b1f33'; c.fillRect(cr.x - 8, cr.y - 9, 16, 7); c.fillStyle = '#ffe9a0'; c.fillRect(cr.x - 9, cr.y - 14, 4, 2); c.fillRect(cr.x + 5, cr.y - 14, 4, 2); if (cr.stuck > 2) { c.strokeStyle = cr.stuck > 5 ? '#ff4a3a' : '#ffd34a'; c.lineWidth = 2; c.strokeRect(cr.x - 13, cr.y - 17, 26, 34); c.lineWidth = 1; } });
        c.fillStyle = '#f2a02a'; c.fillRect(m.x - 12, m.y - 12, 24, 22); c.fillStyle = '#1b1f33'; c.fillRect(m.x - 7, m.y - 8, 14, 7); c.fillStyle = '#c9c9d0'; c.fillRect(m.x - 30, m.y - 17, 60, 6); c.fillStyle = '#8a8a92'; c.fillRect(m.x - 30, m.y - 12, 60, 2); c.fillStyle = '#ffd34a'; c.fillRect(m.x - 6, m.y - 20, 12, 3); if (Math.floor(s.t * 6) % 2) { c.fillStyle = '#ff9a30'; c.fillRect(m.x - 2, m.y - 3, 4, 3); }
        c.fillStyle = 'rgba(255,255,255,.9)'; s.flakes.forEach(function (f) { c.fillRect(f.x, f.y, 2, 2); });
        c.fillStyle = 'rgba(235,242,250,' + Math.min(.45, .08 * s.int) + ')'; c.fillRect(0, 0, W, H); s.pops.forEach(function (p) { text(p.s, p.x, p.y, p.col, 'center', 11); });
        c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 0, W, 22); text('CARS THROUGH ' + s.done + '/15', 8, 15); text('STRANDED ' + s.strand + '/3', 130, 15, s.strand ? '#ff7060' : '#fff'); text('SALT ' + s.sc, 232, 15); text('FUEL ' + Math.round(s.fuel), 290, 15); text('SNOW x' + s.int.toFixed(1), 380, 15, '#9fe8ff');
      }
    };

    /* ---------- tutorials and condition facts ---------- */
    var TUT = [[
      { msg: 'Drive the storm truck with the arrow keys (or drag on the screen).', done: function (s) { return s.fl.mv > 70; }, to: 30 },
      { msg: 'Find the tornado (a red arrow points to it if it is off screen). Drive until the bottom says IN THE DATA ZONE and DATA starts to rise.', done: function (s) { return s.data >= 10; }, to: 45 },
      { msg: 'Stay out of the red dashed circle: the winds pull the truck in and damage it. Keep to the yellow ring until DATA reaches 30.', done: function (s) { return s.data >= 30; }, to: 35 },
      { msg: 'Press A (or 1) to drop a probe. Put one ahead of the tornado, along the cyan forecast line.', done: function (s) { return s.fl.a; }, to: 40 },
      { msg: 'Hold B (or 2) for nitro to dash away fast. It refills when you let go.', done: function (s) { return s.nit < 80; }, to: 25 },
      { msg: 'Probes pay big when the tornado rolls over them. Wait for a probe hit (+points).', done: function (s) { return s.pr.some(function (p) { return p.hit; }); }, to: 25 },
      { msg: 'In the mission you have 100 seconds to fill DATA to 100. Watch the truck health, hail and lightning rings.', to: 7 }
    ], [
      { msg: 'Move the target ring with the arrow keys (or drag). Put it over a town.', done: function (s) { return s.towns.some(function (t) { return dist(t, s.cur) < 44; }); }, to: 30 },
      { msg: 'Harbor is calling for MEDICAL supplies (the circle shows W water, M medical, B boats). Press B (or 2) to switch your supply to MEDICAL.', done: function (s) { return s.sel === 1; }, to: 30, init: function (s) { s.towns[0].need = 1; s.towns[0].nt = 30; } },
      { msg: 'Aim the ring at Harbor and press A (or 1) to send a convoy from the port. It takes a few seconds to arrive.', done: function (s) { return s.delivered >= 1; }, to: 40 },
      { msg: 'Another call: Key Town needs BOATS. Switch supply with B, aim, and press A.', done: function (s) { return s.delivered >= 2; }, to: 45, init: function (s) { s.towns[2].need = 2; s.towns[2].nt = 30; } },
      { msg: 'Convoys move at half speed inside the storm ring, so send help early. Each supply refills slowly: watch the numbers at the top.', to: 9 }
    ], [
      { msg: 'Drive the snowplow with the arrow keys (or drag on the screen).', done: function (s) { return s.fl.mv > 70; }, to: 30 },
      { msg: 'Snow piles up on the road (white). Drive through it: the blade pushes it away. Clear a few rows.', done: function (s) { return s.fl.clr > 1.2; }, to: 40 },
      { msg: 'Press A (or 1) to drop salt. It melts snow nearby (blue tint) and keeps it clear for a while. Salt refills slowly.', done: function (s) { return s.fl.a; }, to: 35 },
      { msg: 'Hold B (or 2) for turbo. It is faster, but it uses fuel.', done: function (s) { return s.fuel < 80; }, to: 25 },
      { msg: 'Cars slow down as snow builds under them. Keep the lane ahead of each car clear. Let one car through.', done: function (s) { return s.done >= 1; }, to: 45 },
      { msg: 'Mission: get 15 cars through. Three stranded cars and you fail.', to: 7 }
    ]];
    T1.hold = function (s) { s.hp = 100; s.t = 0; s.data = Math.min(s.data, 60); };
    T2.hold = function (s) { s.t = 0; s.lost = 0; s.towns.forEach(function (t) { t.hp = 100; t.lost = false; if (t.need !== null) { t.nt = Math.max(t.nt, 20); } t.nextT = 99; }); };
    T3.hold = function (s) {
      s.t = 0; s.strand = 0; var sum = 0; for (var l = 0; l < LN; l++) { for (var r = 0; r < ROWS; r++) { sum += s.d[l][r]; } }
      if (s.fl.ps !== undefined && sum < s.fl.ps && !s.fl.a) { s.fl.clr += s.fl.ps - sum; } s.fl.ps = sum; s.cars.forEach(function (cr) { cr.stuck = Math.min(cr.stuck, 3); });
    };
    var FACTS = [
      { tag: 'TORNADO FACT', list: [
        'Tornadoes grow in supercell thunderstorms, where warm, moist air meets cold, dry air and the wind changes speed and direction with height (wind shear).',
        'Most tornadoes last only a few minutes. A rare few stay on the ground for over an hour.',
        'The Enhanced Fujita (EF) scale rates a tornado from EF0 to EF5 by the damage it causes, not by how wide it is.',
        'Hail grows in strong updrafts that carry ice up and down through the cloud, adding a layer on each trip.',
        'The funnel is water vapor condensing in low pressure. Dust and debris make the bottom look dark.',
        'A tornado watch means conditions could make one. A warning means one has been seen or is on radar: take shelter.'] },
      { tag: 'HURRICANE FACT', list: [
        'A hurricane needs warm ocean water, about 80\u00b0F (26.5\u00b0C) or more, to form and stay strong.',
        'Hurricanes have winds of at least 74 mph. Category 5 begins at 157 mph.',
        'Storm surge, seawater pushed ashore by the wind, is often the most dangerous part of a hurricane.',
        'The eye in the center is calm, but the eyewall around it has the strongest winds.',
        'Over land a hurricane loses its warm-water fuel and weakens, but it can still flood towns far inland.',
        'The Atlantic hurricane season runs from June 1 to November 30.'] },
      { tag: 'BLIZZARD FACT', list: [
        'A blizzard means winds of 35 mph or more and snow blowing so hard you can see less than a quarter mile, for at least three hours.',
        'Salt lowers the freezing point of water, so ice melts at colder temperatures. It works poorly below about 15\u00b0F (-9\u00b0C).',
        'Wind chill is how cold the air feels on bare skin. Wind pulls heat off your body faster than still air.',
        'On snow and ice it can take many times longer to stop than on dry road, so leave lots of space.',
        'Black ice is a thin clear glaze that is hard to see. Bridges and overpasses freeze first.',
        'Blowing snow can cause a whiteout, where ground and sky blend together and you lose your sense of direction.'] }
    ];
    var EFT = ['EF0: winds of 65 to 85 mph. Light damage, like broken branches and loose shingles.', 'EF1: winds of 86 to 110 mph. Roofs peel and mobile homes are pushed over.', 'EF2: winds of 111 to 135 mph. Roofs torn off houses and large trees snapped.', 'EF3: winds of 136 to 165 mph. Severe damage, even to well-built homes.', 'EF4: winds of 166 to 200 mph. Devastating damage: houses can be leveled.'];
    T1.cond = function (s) { var e = s.tor.ef; if (s.t > 3) { return { k: 'ef' + e, txt: 'The tornado now rates ' + EFT[e] }; } if (s.cells.some(function (h) { return dist(h, s.me) < h.r; })) { return { k: 'hail', txt: 'You are inside a hail core. Hail forms where the updraft is strongest, and big stones can dent a truck.' }; } return null; };
    T2.cond = function (s) { if (s.towns.some(function (t) { return !t.lost && dist(t, s.hur) < s.hur.r + 22; })) { return { k: 'surge', txt: 'The storm is on the coast. Surge and rain flood low towns first, so send help early.' }; } if (s.t > 55) { return { k: 'late', txt: 'The storm curves along the coast and weakens as it ages and moves over land.' }; } return null; };
    T3.cond = function (s) { if (s.int > 1.8) { return { k: 'peak', txt: 'Snowfall is at its peak. Heavy snow can pile up one to two inches an hour.' }; } if (s.strand > 0) { return { k: 'strand', txt: 'A car is stranded. In a real storm, drivers should stay in the car, keep the exhaust pipe clear and wait for help.' }; } return null; };
    var LEVELS = [T1, T2, T3];
    LEVELS.forEach(function (lv, i) { lv.init = lv.init; });
    /* give each level a uniform A handler that works on the live state */
    T1.A = function () { if (ph === 'play') { S.fl.a = 1; T1.a_(S); } }; T2.A = function () { if (ph === 'play') { S.fl.a = 1; T2.a_(S); } }; T3.A = function () { if (ph === 'play') { S.fl.a = 1; T3.a_(S); } };
    function doB(down) { if (LV === 1) { if (down && ph === 'play') { S.sel = (S.sel + 1) % 3; } } else { keys.__b = down; } }
    aBtn.addEventListener('click', function () { if (L) { L.A(); } });
    bBtn.addEventListener('pointerdown', function () { doB(true); }); bBtn.addEventListener('pointerup', function () { doB(false); }); bBtn.addEventListener('pointerleave', function () { if (LV !== 1) { doB(false); } });
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function onDown(e) { ptr = pos(e); } function onMove(e) { if (e.buttons || e.pointerType === 'touch') { ptr = pos(e); } } function onUp() { ptr = null; }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    function onKey(e) {
      if (!document.body.contains(cv)) { return; } var kk = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = e.type === 'keydown';
      if (d && (kk === 'z' || kk === ' ' || kk === '1') && !e.repeat) { e.preventDefault(); if (L) { L.A(); } }
      if (kk === 'x' || kk === '2' || kk === 'Shift') { if (!(d && e.repeat)) { doB(d); } }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(kk) > -1) { e.preventDefault(); } keys[kk] = d;
    }
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    cleanup.push(function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.removeEventListener('pointerup', onUp); });
    function frame(ts) {
      var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      if (L && S) { if (ph === 'play') { L.step(dt); if (ph === 'play') { if (S.tut) { runTut(dt); } else { runFacts(dt); } } } if (S) { L.draw(); } } else { c.fillStyle = '#1b2230'; c.fillRect(0, 0, W, H); }
      raf = requestAnimationFrame(frame);
    }
    root.StormChaser._d = { S: function () { return S; }, start: start, level: function () { return LV; }, phase: function () { return ph; }, go: function () { ph = 'play'; ov.hidden = true; }, A: function () { if (L) { L.A(); } }, keys: keys, begin: begin, beginTut: beginTut };
    menu(); raf = requestAnimationFrame(frame);
  }
  root.StormChaser = { html: html, mount: mount };
  /* if the page was opened straight on the Games list, redraw it now that this game is registered */
  function redraw() { if (location.hash === '#games' || location.hash === '#stormchaser') { try { root.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) { } } }
  if (document.readyState === 'complete') { setTimeout(redraw, 0); } else { root.addEventListener('load', function () { setTimeout(redraw, 0); }); }
})(window);
