/* TOWER CONTROL: an air traffic controller game. Place the toy plane on the globe on the Flight info desk to take the radar.
   Clear departures for take-off, bring arrivals down to the two runways, and keep every plane apart in the air (heading, altitude, hold).
   Three strikes (a collision, an empty tank or a stranded departure) and the shift is over. Clear 12 planes to win. Original game.
   window.TowerControl = { open, html, mount }. */
(function (root) {
  'use strict';
  var W = 640, H = 400, GOAL = 12, RY = [168, 232], RX0 = 232, RX1 = 420, GATES = [[70, 322], [120, 322], [170, 322]];
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Tower Control', route: 'towercontrol', blurb: 'Place the plane on the globe and take the radar. Clear departures for take-off, guide arrivals onto two runways and keep every plane apart with heading, altitude and holding patterns.', icon: '' });
  var CSS = '.tc{position:fixed;inset:0;z-index:10060;display:flex;flex-direction:column;background:#04080a;color:#d7f5df;font:13px/1.35 "IBM Plex Mono","Courier New",monospace;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .35s}.tc.on{opacity:1}' +
    '.tc-top{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;background:#0a1210;border-bottom:1px solid #1d3a2c;flex-wrap:wrap}.tc-top b{font:700 13px "IBM Plex Mono",monospace;letter-spacing:.06em;color:#7dff9d}.tc-top .x{color:#ff8f86}' +
    '.tc-exit{background:rgba(10,12,14,.78);color:#f3ebd3;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:8px 14px;min-height:40px;font:600 13px "IBM Plex Mono",monospace;cursor:pointer}.tc-exit:hover,.tc-exit:focus-visible{background:#a52a22;border-color:#fff;outline:none}' +
    '.tc-view{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden}.tc-box{position:relative;width:min(100%,calc((100vh - 270px) * 1.6));aspect-ratio:8/5;max-height:100%}.tc-box canvas{display:block;width:100%;height:100%;touch-action:manipulation}' +
    '.tc-box::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.1;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27><filter id=%27n%27><feTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27/></filter><rect width=%27160%27 height=%27160%27 filter=%27url(%23n)%27/></svg>")}' +
    '.tc-box::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(0,8,6,.6)),linear-gradient(rgba(255,255,255,.03) 50%,transparent 50%) 0 0/100% 3px}' +
    '.tc-msg{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:3;width:min(94%,560px);text-align:center;background:rgba(4,12,10,.86);border:1px solid #1d5a3a;border-radius:8px;padding:7px 12px;font:600 13px/1.35 "IBM Plex Sans",sans-serif;color:#eafff0}.tc-msg.bad{border-color:#ff6b5e}.tc-msg small{display:block;font:500 10px "IBM Plex Mono",monospace;color:#6fb58a;letter-spacing:.08em;text-transform:uppercase}' +
    '.tc-ctl{flex:0 0 auto;max-height:40vh;overflow:auto;background:linear-gradient(#10201a,#09110e);padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;align-items:center}.tc-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%}' +
    '.tc-b{background:#14261d;color:#d7f5df;border:2px solid #2f5a44;border-radius:8px;padding:6px 12px;min-height:44px;min-width:56px;font:700 13px "IBM Plex Mono",monospace;cursor:pointer;touch-action:manipulation}.tc-b:hover,.tc-b:focus-visible{border-color:#fff;outline:none}.tc-b.go{background:#1f7a44;border-color:#7be39a;color:#fff}.tc-b.sel{background:#8a6a14;border-color:#ffd34a;color:#fff}.tc-b.warn{border-color:#ff6b5e;color:#ffb0a8}.tc-b[disabled]{opacity:.35;cursor:default}' +
    '.tc-end{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(2,8,6,.84);text-align:center;padding:16px;font:600 15px/1.4 "IBM Plex Sans",sans-serif;color:#fff}.tc-end h3{margin:0;font:700 24px "IBM Plex Mono",monospace;color:#7dff9d}.tc-end.bad h3{color:#ff8f86}.tc-end .tc-row{width:auto}.tcp{max-width:760px}.tcp .btn{display:inline-block}';
  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) { d.className = cls; } if (html != null) { d.innerHTML = html; } return d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ang(a) { while (a > Math.PI) { a -= 2 * Math.PI; } while (a < -Math.PI) { a += 2 * Math.PI; } return a; }
  var AIRL = ['SKY', 'AIR', 'JET', 'BLU', 'SUN', 'ARC'];

  function open(opts) {
    opts = opts || {};
    if (document.querySelector('.tc')) { return; }
    if (window.Learn) { Learn.reset('tower'); }
    if (!document.getElementById('tc-css')) { var st = el('style'); st.id = 'tc-css'; st.textContent = CSS; document.head.appendChild(st); }
    var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var ov = el('div', 'tc'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Tower Control air traffic game');
    var top = el('div', 'tc-top'), sc = el('b', '', ''), stk = el('b', 'x', ''), tm = el('b', '', ''), exit = el('button', 'tc-exit', '&lsaquo; Return to the desk'), skip = el('button', 'tc-exit', 'Skip training'); exit.type = 'button'; skip.type = 'button';
    [sc, stk, tm, skip, exit].forEach(function (n) { top.appendChild(n); });
    var view = el('div', 'tc-view'), box = el('div', 'tc-box'), cv = el('canvas'), msg = el('div', 'tc-msg'); cv.width = W; cv.height = H; cv.setAttribute('aria-label', 'Radar screen. Pick a plane from the buttons below or tap it.');
    box.appendChild(cv); box.appendChild(msg); view.appendChild(box);
    var ctl = el('div', 'tc-ctl'), chips = el('div', 'tc-row'), cmds = el('div', 'tc-row'); ctl.appendChild(chips); ctl.appendChild(cmds);
    ov.appendChild(top); ov.appendChild(view); ov.appendChild(ctl); document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('on'); }); ov.tabIndex = -1; ov.style.outline = 'none'; ov.focus();
    var c = cv.getContext('2d'), raf = 0, last = 0, done = 0;
    var S = { t: 0, planes: [], fx: [], sel: null, score: 0, strikes: 0, spawn: 2, n: 0, rw: [{ busy: null, free: 0 }, { busy: null, free: 0 }], sweep: 0, chipKey: '', tut: 0, t0: 0, cap: 2 };

    function say(t, bad, title, tut) { if (S.tut >= 0 && !tut) { return; } msg.className = 'tc-msg' + (bad ? ' bad' : ''); msg.innerHTML = '<small>' + (title || 'Tower') + '</small>' + t; learnFor(t); }
    function learnFor(t) { if (!window.Learn) { return; } var id = /Welcome to the tower/.test(t) ? 'rwnum' : /cleared for take-off/.test(t) ? 'cleared' : /Hold|holding|hold the arrival/i.test(t) ? 'hold' : /fuel/i.test(t) ? 'fuel' : /collid|collision|too close/i.test(t) ? 'sep' : /cleared to land|landing/i.test(t) ? 'wind' : ''; if (id) { Learn.note(ov, id); } }
    function cs() { return AIRL[Math.floor(Math.random() * AIRL.length)] + (100 + Math.floor(Math.random() * 899)); }
    function air(p) { return p.s === 'cruise' || p.s === 'hold' || p.s === 'final' || p.s === 'climb'; }
    function spawnPlane() {
      var gateFree = GATES.map(function (g, i) { return S.planes.some(function (p) { return p.s === 'gate' && p.g === i; }) ? -1 : i; }).filter(function (i) { return i >= 0; });
      var arrCount = S.planes.filter(function (p) { return p.k === 'arr'; }).length;
      if (S.planes.filter(air).length >= S.cap) { return; }
      var dep = gateFree.length && (Math.random() < .42 || arrCount >= 5);
      if (dep) { var gi = gateFree[0]; S.planes.push({ id: cs(), k: 'dep', s: 'gate', g: gi, x: GATES[gi][0], y: GATES[gi][1], h: -Math.PI / 2, ay: 0, wait: 0, spd: 0 }); say('A departure is ready at the gate. Select it and clear it for take-off.', false, 'Tower'); }
      else {
        var side = Math.floor(Math.random() * 3), x, y;
        if (side === 0) { x = -10; y = 40 + Math.random() * 300; } else if (side === 1) { x = 40 + Math.random() * 300; y = -10; } else { x = 60 + Math.random() * 320; y = H + 10; }
        var tx = 300 + Math.random() * 60, ty = 160 + Math.random() * 80;
        S.planes.push({ id: cs(), k: 'arr', s: 'cruise', x: x, y: y, h: Math.atan2(ty - y, tx - x), th: null, ay: 1 + Math.floor(Math.random() * 2), ty: null, spd: 34, fuel: 100 });
        say('Arrival entering the airspace. Bring it to a runway.', false, 'Tower');
      }
      S.n++;
    }
    function crash(a, b, why) {
      S.fx.push({ x: a.x, y: a.y, t: 0 }); S.planes = S.planes.filter(function (p) { return p !== a && p !== b; }); [a, b].forEach(function (p) { if (p) { freeRw(p); } });
      S.strikes++; say(why + ' Strike ' + S.strikes + ' of 3.', true, 'Emergency'); if (S.sel && S.planes.indexOf(S.sel) < 0) { S.sel = null; } if (S.strikes >= 3) { finish(false); }
    }
    function freeRw(p) { S.rw.forEach(function (r) { if (r.busy === p) { r.busy = null; r.free = S.t + 1.2; } }); }
    function handled(p, m) { freeRw(p); S.planes = S.planes.filter(function (q) { return q !== p; }); if (S.sel === p) { S.sel = null; } S.score++; say(m + ' (' + S.score + ' of ' + GOAL + ')', false, 'Tower'); if (S.score >= GOAL && S.tut < 0) { finish(true); } }
    function cmd(p, what, arg) {
      if (!p || done) { return; }
      if (p.s === 'gate') {
        if (what !== 'to') { return; } var r = S.rw[arg];
        if (r.busy || S.t < r.free) { say('Runway ' + (arg + 1) + ' is busy. Wait for it to clear.', true, 'Tower'); return; }
        r.busy = p; p.s = 'taxi'; p.rw = arg; say(p.id + ' cleared for take-off, runway ' + (arg + 1) + '.', false, 'Tower'); return;
      }
      if (p.s === 'cruise' || p.s === 'hold' || p.s === 'climb') {
        if (what === 'L') { p.th = p.h - .6; if (p.s === 'hold') { p.s = 'cruise'; } } else if (what === 'R') { p.th = p.h + .6; if (p.s === 'hold') { p.s = 'cruise'; } }
        else if (what === 'up') { T.alt = 1; p.ay = clamp(Math.round(p.ay) + 1, 0, 2); if (p.ay < 1 && p.k === 'dep') { p.ay = 1; } } else if (what === 'dn') { T.alt = 1; p.ay = clamp(Math.round(p.ay) - 1, p.k === 'dep' ? 1 : 1, 2); if (p.k === 'arr' && p.ay < 1) { p.ay = 1; } }
        else if (what === 'hold' && p.k === 'arr') { p.s = p.s === 'hold' ? 'cruise' : 'hold'; }
        else if (what === 'land' && p.k === 'arr') { var rr = S.rw[arg]; if (rr.busy || S.t < rr.free) { say('Runway ' + (arg + 1) + ' is busy. Hold the arrival.', true, 'Tower'); return; } rr.busy = p; p.s = 'final'; p.rw = arg; p.leg = 0; say(p.id + ' cleared to land, runway ' + (arg + 1) + '.', false, 'Tower'); }
      }
    }
    function select(p) { S.sel = p; S.chipKey = ''; }
    function chipsUI() {
      var key = S.planes.map(function (p) { return p.id + p.s + (S.sel === p ? '*' : '') + (p.k === 'arr' && p.fuel < 30 ? '!' : '') + Math.round(p.ay); }).join(',') + '|' + (S.sel ? S.sel.s : '');
      if (key === S.chipKey) { return; } S.chipKey = key; chips.innerHTML = ''; cmds.innerHTML = '';
      S.planes.forEach(function (p) { var b = el('button', 'tc-b' + (S.sel === p ? ' sel' : '') + (p.k === 'arr' && p.fuel < 30 ? ' warn' : ''), p.id + ' ' + (p.k === 'arr' ? '&#9660;' : '&#9650;') + (p.s === 'gate' ? ' gate' : '')); b.type = 'button'; b.addEventListener('click', function () { select(p); }); chips.appendChild(b); });
      if (!S.planes.length) { chips.appendChild(el('span', '', 'Radar clear. Next traffic soon.')); }
      var p = S.sel; if (!p) { return; }
      function cb(label, fn, cls) { var b = el('button', 'tc-b ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); cmds.appendChild(b); return b; }
      if (p.s === 'gate') { cb('TAKE-OFF RWY 1 (1)', function () { cmd(p, 'to', 0); }, 'go'); cb('TAKE-OFF RWY 2 (2)', function () { cmd(p, 'to', 1); }, 'go'); }
      else if (p.s === 'cruise' || p.s === 'hold' || p.s === 'climb') {
        cb('&#9664; TURN', function () { cmd(p, 'L'); }); cb('TURN &#9654;', function () { cmd(p, 'R'); }); cb('ALT &#9650;', function () { cmd(p, 'up'); }); cb('ALT &#9660;', function () { cmd(p, 'dn'); });
        if (p.k === 'arr') { cb(p.s === 'hold' ? 'RESUME' : 'HOLD (H)', function () { cmd(p, 'hold'); }); cb('LAND RWY 1 (1)', function () { cmd(p, 'land', 0); }, 'go'); cb('LAND RWY 2 (2)', function () { cmd(p, 'land', 1); }, 'go'); }
      }
    }
    function finish(ok) {
      if (done) { return; } done = 1;
      var d = el('div', 'tc-end' + (ok ? '' : ' bad'), '<h3>' + (ok ? 'Tower cleared!' : 'Shift over') + '</h3><div>' + (ok ? 'You safely handled ' + S.score + ' planes with ' + S.strikes + ' strike' + (S.strikes === 1 ? '' : 's') + '.' : 'Three strikes. You handled ' + S.score + ' of ' + GOAL + ' planes.') + '</div>');
      var r = el('div', 'tc-row'), a = el('button', 'tc-b go', 'Play again'), b = el('button', 'tc-b', 'Return to the desk'); a.type = 'button'; b.type = 'button'; if (window.Learn) { var rc = Learn.recap('tower'); if (rc) { d.insertAdjacentHTML('beforeend', rc); } } r.appendChild(a); r.appendChild(b); d.appendChild(r); box.appendChild(d); msg.style.display = 'none'; a.focus();
      a.addEventListener('click', function () { close(); open({ onClose: opts.onClose }); }); b.addEventListener('click', close);
    }
    function close() { done = 1; cancelAnimationFrame(raf); document.removeEventListener('keydown', key, true); if (ov.parentNode) { ov.parentNode.removeChild(ov); } document.body.style.overflow = prevOverflow; if (opts.onClose) { try { opts.onClose(); } catch (e) { } } }
    exit.addEventListener('click', close);
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      var p = S.sel; if (!p) { return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); cmd(p, 'L'); } else if (e.key === 'ArrowRight') { e.preventDefault(); cmd(p, 'R'); } else if (e.key === 'ArrowUp') { e.preventDefault(); cmd(p, 'up'); } else if (e.key === 'ArrowDown') { e.preventDefault(); cmd(p, 'dn'); }
      else if (e.key === 'h' || e.key === 'H') { cmd(p, 'hold'); } else if (e.key === '1' || e.key === '2') { var n = +e.key - 1; cmd(p, p.s === 'gate' ? 'to' : 'land', n); }
    }
    document.addEventListener('keydown', key, true);
    cv.addEventListener('pointerdown', function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, best = null, bd = 34;
      S.planes.forEach(function (p) { var d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }); if (best) { select(best); }
    });


    /* ---------- the tower reads a slow, simple training shift, then the real shift ramps up ---------- */
    ov.setAttribute('data-train', '1');
    var T = { i: -1, p: null, q: null, alt: 0, at: 0, typed: 0, timer: 0 };
    function tsay(text) {
      clearInterval(T.timer); msg.className = 'tc-msg'; var n = 0; msg.innerHTML = '<small>Tower</small><span></span>'; var sp = msg.querySelector('span'); T.typed = 0;
      T.timer = setInterval(function () { n += 1; sp.textContent = text.slice(0, n); if (n >= text.length) { clearInterval(T.timer); T.typed = S.t; } }, 38);
    }
    function newDep() { var gi = 0; var p = { id: cs(), k: 'dep', s: 'gate', g: gi, x: GATES[gi][0], y: GATES[gi][1], h: -Math.PI / 2, ay: 0, wait: 0, spd: 0 }; S.planes.push(p); return p; }
    function newArr(y) { var p = { id: cs(), k: 'arr', s: 'cruise', x: -10, y: y, h: Math.atan2(200 - y, 300 + 10), th: null, ay: 1, ty: null, spd: 34, fuel: 100 }; S.planes.push(p); return p; }
    function gone(p) { return S.planes.indexOf(p) < 0; }
    var STEPS = [
      { t: 'Welcome to the tower. I will talk you through your first shift. There is no hurry.', w: 3, enter: function () { T.p = newDep(); } },
      { t: 'Lesson 1, take-off. A plane is waiting at the gate. Tap it to select it.', ok: function () { return S.sel === T.p; } },
      { t: 'Good. Now press TAKE-OFF RWY 1. That clears the plane to roll down the runway.', ok: function () { return T.p.s !== 'gate'; } },
      { t: 'Watch it climb. When it leaves the screen, it is handled. You do not need to do anything else.', ok: function () { return gone(T.p); } },
      { t: 'Lesson 2, landing. A plane is arriving. Tap it to select it.', enter: function () { T.p = newArr(150); S.sel = null; }, ok: function () { return S.sel === T.p; } },
      { t: 'Press LAND RWY 1 to clear it to land. The runway must be free first.', ok: function () { return T.p.s === 'final'; } },
      { t: 'Cleared to land. It lines up by itself. Watch it come in.', ok: function () { return gone(T.p); } },
      { t: 'Lesson 3, keeping planes apart. Two planes are at the same height. If they touch, that is a collision. Select one and press ALT up. Nothing counts in training.', enter: function () { T.p = newArr(60); T.q = newArr(320); T.alt = 0; S.sel = null; }, ok: function () { return T.alt === 1; } },
      { t: 'Good. Planes at different heights never collide. Now land both, one at a time, using LAND RWY 1 or 2.', ok: function () { return gone(T.p) && gone(T.q); } },
      { t: 'Training complete. Your real shift starts now. Planes come slowly at first, then faster. Three strikes ends the shift.', w: 4, enter: function () { ov.removeAttribute('data-train'); S.tut = -1; S.score = 0; S.strikes = 0; S.t0 = S.t; S.spawn = 7; S.planes = S.planes.filter(function (q) { return false; }); skip.style.display = 'none'; if (window.Learn) { setTimeout(function () { Learn.note(ov, 'rwnum'); }, 6000); } } }
    ];
    function tutor() {
      if (S.tut < 0 || done) { return; }
      var st = STEPS[T.i];
      if (!st || T.skip || (T.i >= 0 && (T.typed && S.t - T.typed >= (st.w || 1.2)) && (st.ok ? st.ok() : true))) {
        T.skip = 0; T.i++; if (T.i >= STEPS.length) { return; } st = STEPS[T.i]; if (st.enter) { st.enter(); } tsay(st.t); T.typed = 0;
      }
    }
    skip.addEventListener('click', function () { T.skip = 1; T.i = STEPS.length - 2; S.planes = []; S.sel = null; clearInterval(T.timer); });
    /* ---------- simulation ---------- */
    function steer(p, tx, ty, dt, rate) { var d = ang(Math.atan2(ty - p.y, tx - p.x) - p.h); p.h += clamp(d, -rate * dt, rate * dt); }
    function update(dt) {
      S.t += dt; S.sweep += dt * 1.4; var tr = S.tut < 0; if (tr) { S.spawn -= dt; } var lvl = clamp((S.t - S.t0) / 240, 0, 1); S.cap = 2 + Math.round(lvl * 6);
      if (tr && S.spawn <= 0) { spawnPlane(); S.spawn = 9 - 5 * lvl + Math.random() * 1.5; }
      S.planes.slice().forEach(function (p) {
        if (p.s === 'gate') { if (S.tut < 0) { p.wait += dt; } if (p.wait > 55) { S.planes = S.planes.filter(function (q) { return q !== p; }); if (S.sel === p) { S.sel = null; } S.strikes++; say(p.id + ' gave up waiting at the gate. Strike ' + S.strikes + ' of 3.', true, 'Delay'); if (S.strikes >= 3) { finish(false); } } return; }
        if (p.s === 'taxi') { var tx = RX0 + 4, ty = RY[p.rw]; steer(p, tx, ty, dt, 3); p.x += Math.cos(p.h) * 70 * dt; p.y += Math.sin(p.h) * 70 * dt; if (Math.hypot(tx - p.x, ty - p.y) < 8) { p.s = 'roll'; p.h = 0; p.y = ty; p.spd = 10; } return; }
        if (p.s === 'roll') { p.spd += 38 * dt; p.x += p.spd * dt * 2.2; if (p.x > RX1) { p.s = 'climb'; p.ay = 0; p.ty = 1; freeRw(p); say(p.id + ' is airborne. Send it on its way.', false, 'Tower'); } return; }
        if (p.s === 'final') {
          var ry = RY[p.rw]; if (p.leg === 0) { steer(p, 150, ry, dt, 1.6); if (Math.hypot(150 - p.x, ry - p.y) < 16) { p.leg = 1; } } else { steer(p, RX1 + 60, ry, dt, 2.4); }
          p.ay = Math.max(0, p.ay - dt * .45); p.x += Math.cos(p.h) * p.spd * dt; p.y += Math.sin(p.h) * p.spd * dt;
          if (p.x > RX1 && p.leg === 1) { handled(p, p.id + ' landed and is taxiing in.'); } return;
        }
        /* cruise / hold / climb */
        if (p.s === 'hold') { p.h += p.spd / 38 * dt; } else if (p.th != null) { var d = ang(p.th - p.h); p.h += clamp(d, -1.3 * dt, 1.3 * dt); if (Math.abs(d) < .02) { p.th = null; } }
        if (p.s === 'climb') { p.ay = Math.min(p.ay + dt * .5, 1.01); if (p.x > 650) { handled(p, p.id + ' left the sector.'); return; } if (p.h === 0) { p.h = .04; } }
        else if (p.k === 'dep' && p.s === 'cruise' && (p.x > 700 || p.x < -60 || p.y < -60 || p.y > 460)) { handled(p, p.id + ' left the sector.'); return; }
        p.x += Math.cos(p.h) * p.spd * dt; p.y += Math.sin(p.h) * p.spd * dt;
        if (typeof p.ay === 'number' && p.s !== 'climb') { var tg = Math.round(p.ay); p.ay += clamp(tg - p.ay, -dt * .5, dt * .5); }
        if (p.k === 'arr') {
          if (S.tut < 0) { p.fuel -= dt * 1.55; } if (p.fuel <= 0) { crash(p, null, p.id + ' ran out of fuel.'); return; }
          if (p.s === 'cruise' && (p.x < -80 || p.x > 720 || p.y < -80 || p.y > 480)) { p.h = Math.atan2(200 - p.y, 320 - p.x); }
        } else if (p.k === 'dep' && p.s === 'cruise' && !p.cc) { p.cc = 1; }
      });
      /* collisions between aircraft near each other at the same altitude */
      var A = S.planes.filter(function (p) { return air(p) || p.s === 'roll'; }), i, j; S.warn = [];
      for (i = 0; i < A.length; i++) { for (j = i + 1; j < A.length; j++) { var a = A[i], b = A[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (Math.abs(a.ay - b.ay) < .55) { if (d < 17 && S.tut < 0) { crash(a, b, a.id + ' and ' + b.id + ' collided!'); return; } if (d < 46) { S.warn.push(a, b); } } } }
      S.fx.forEach(function (f) { f.t += dt; }); S.fx = S.fx.filter(function (f) { return f.t < 1.4; });
    }

    /* ---------- drawing ---------- */
    function jet(p) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.h); var sc = 1 + (p.s === 'gate' || p.s === 'taxi' || p.s === 'roll' ? 0 : p.ay * .0);
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6; c.shadowOffsetY = 4 + (p.ay || 0) * 4;
      var g = c.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#aab6c4'); c.fillStyle = g;
      c.beginPath(); c.moveTo(11, 0); c.lineTo(3, -2.4); c.lineTo(-1, -11); c.lineTo(-4, -11); c.lineTo(-3, -2); c.lineTo(-9, -1.6); c.lineTo(-11, -5); c.lineTo(-12.5, -5); c.lineTo(-12, 0); c.lineTo(-12.5, 5); c.lineTo(-11, 5); c.lineTo(-9, 1.6); c.lineTo(-3, 2); c.lineTo(-4, 11); c.lineTo(-1, 11); c.lineTo(3, 2.4); c.closePath(); c.fill();
      c.shadowBlur = 0; c.fillStyle = p.k === 'arr' ? '#38c7ff' : '#ffb347'; c.fillRect(-11, -1, 4, 2); c.restore();
    }
    function draw() {
      c.clearRect(0, 0, W, H);
      var bg = c.createRadialGradient(320, 200, 20, 320, 200, 420); bg.addColorStop(0, '#0e2a22'); bg.addColorStop(1, '#03100c'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      /* island */
      var ig = c.createRadialGradient(310, 205, 20, 310, 210, 230); ig.addColorStop(0, '#2f5a3a'); ig.addColorStop(.6, '#234a31'); ig.addColorStop(1, 'rgba(18,60,50,0)'); c.fillStyle = ig; c.beginPath(); c.ellipse(310, 210, 260, 130, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(80,220,150,.13)'; c.lineWidth = 1; [70, 130, 190, 250, 320].forEach(function (r) { c.beginPath(); c.arc(320, 200, r, 0, 7); c.stroke(); }); c.beginPath(); c.moveTo(320, 0); c.lineTo(320, H); c.moveTo(0, 200); c.lineTo(W, 200); c.stroke();
      /* sweep */
      var sa = S.sweep % (Math.PI * 2); for (var k = 0; k < 14; k++) { c.strokeStyle = 'rgba(90,255,160,' + (.22 - k * .016) + ')'; c.lineWidth = 3; c.beginPath(); c.moveTo(320, 200); c.lineTo(320 + Math.cos(sa - k * .045) * 420, 200 + Math.sin(sa - k * .045) * 420); c.stroke(); }
      /* runways and terminal */
      RY.forEach(function (y, i) { var rg = c.createLinearGradient(0, y - 7, 0, y + 7); rg.addColorStop(0, '#6f7a85'); rg.addColorStop(1, '#3b434d'); c.fillStyle = rg; c.fillRect(RX0, y - 7, RX1 - RX0, 14); c.strokeStyle = 'rgba(255,255,255,.75)'; c.setLineDash([8, 7]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(RX0 + 6, y); c.lineTo(RX1 - 6, y); c.stroke(); c.setLineDash([]); c.fillStyle = S.rw[i].busy ? '#ff6b5e' : '#7dff9d'; c.beginPath(); c.arc(RX0 - 8, y, 4, 0, 7); c.fill(); c.fillStyle = '#d7f5df'; c.font = '700 10px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.fillText('RWY ' + (i + 1), RX1 + 8, y + 4); });
      var tg = c.createLinearGradient(0, 290, 0, 345); tg.addColorStop(0, '#59636f'); tg.addColorStop(1, '#262d36'); c.fillStyle = tg; c.fillRect(40, 296, 170, 22); c.fillStyle = '#ffe9a8'; for (var w = 0; w < 14; w++) { c.fillRect(46 + w * 12, 302, 7, 5); }
      GATES.forEach(function (g) { c.strokeStyle = 'rgba(255,211,74,.5)'; c.strokeRect(g[0] - 14, g[1] - 14, 28, 28); });
      c.strokeStyle = 'rgba(160,170,180,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 340); c.lineTo(240, 340); c.lineTo(RX0, RY[1] + 10); c.stroke();
      /* planes */
      S.warn.forEach(function (p) { c.strokeStyle = 'rgba(255,90,74,' + (.5 + .4 * Math.sin(S.t * 10)) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 22, 0, 7); c.stroke(); });
      S.planes.forEach(function (p) {
        if (p === S.sel) { c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 20, 0, 7); c.stroke(); if (air(p)) { c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,211,74,.6)'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(p.h) * 70, p.y + Math.sin(p.h) * 70); c.stroke(); c.setLineDash([]); } }
        jet(p); c.font = '600 9px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.fillStyle = p.k === 'arr' ? '#7fe3ff' : '#ffd08a'; c.fillText(p.id, p.x + 14, p.y - 8);
        if (air(p)) { c.fillStyle = '#d7f5df'; c.fillText((3 + Math.round(p.ay * 3)) + '000 ft' + (p.s === 'hold' ? ' HLD' : ''), p.x + 14, p.y + 2); if (p.k === 'arr') { c.fillStyle = p.fuel < 30 ? '#ff6b5e' : '#7dff9d'; c.fillRect(p.x + 14, p.y + 6, 30 * clamp(p.fuel / 100, 0, 1), 3); } }
        if (p.s === 'gate') { c.fillStyle = p.wait > 38 ? '#ff6b5e' : '#ffd08a'; c.fillRect(p.x - 12, p.y + 18, 24 * clamp(1 - p.wait / 55, 0, 1), 3); }
      });
      S.fx.forEach(function (f) { var r = f.t * 50, g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, r + 4); g.addColorStop(0, 'rgba(255,240,180,' + (1 - f.t / 1.4) + ')'); g.addColorStop(.5, 'rgba(255,110,40,' + (.8 * (1 - f.t / 1.4)) + ')'); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, r + 4, 0, 7); c.fill(); });
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick); var dt = Math.min(.05, last ? (ts - last) / 1000 : .016); last = ts;
      if (!done) { update(dt); tutor(); }
      sc.textContent = 'CLEARED ' + S.score + ' / ' + GOAL; stk.textContent = 'STRIKES ' + new Array(S.strikes + 1).join('X') + new Array(4 - S.strikes).join('-'); tm.textContent = 'SHIFT ' + Math.floor(S.t / 60) + ':' + ('0' + Math.floor(S.t % 60)).slice(-2);
      chipsUI(); draw();
    }
    raf = requestAnimationFrame(tick);
    return { close: close };
  }
  function html() {
    return '<section class="tcp"><p><a href="#flights">&larr; Flight info desk</a></p><h1>Tower Control</h1><p>You are the air traffic controller. Clear departures for take-off, bring arrivals down to the two runways and keep every plane apart in the air using heading, altitude and holding patterns. Three strikes ends the shift; clear 12 planes to win. On the Flight info desk, place the plane on the globe to take the radar.</p><p><button type="button" class="btn" data-tcstart>Take the radar</button></p><ul><li>Tap a plane (or its button) and choose an order.</li><li>Planes at the same altitude that get too close will collide. Change altitude or heading.</li><li>Arrivals burn fuel: land them before the bar runs out.</li><li>Do not leave departures waiting too long at the gate.</li></ul></section>';
  }
  function mount(k, host) { if (k !== 'towercontrol' || !host) { return; } var b = host.querySelector('[data-tcstart]'); if (b) { b.addEventListener('click', function () { open(); }); } }
  root.TowerControl = { open: open, html: html, mount: mount };
})(window);
