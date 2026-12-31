/* Rogue AI Defense: a tower defense cartridge for the Rabbit Hole TV console (route #flatearth, cart key "flat"). A rogue AI has taken over a robot army and is marching
   on Washington. Only the United States is in play. Build five kinds of defenses ANYWHERE on the map (anywhere that is not the road or another tower): Lasers, EMP,
   Missiles, Machine Guns and Marines. Tap a tower type, then tap the map. Tap a built tower to upgrade it. window.FlatDefense = { mount(screenEl, ctlEl), stop(), pad }. */
(function (root) {
  'use strict';
  var W = 480, H = 360, WAVES = 8, BASE_HP = 10;
  var PATH = [[-10, 64], [118, 64], [118, 226], [250, 226], [250, 112], [372, 112], [372, 288], [440, 288]], BASE = [452, 288];
  var TT = [
    { k: 'laser', n: 'Laser', cost: 100, rng: 82, cd: .55, dmg: 9, col: '#ff3b6b', info: 'Instant beam. Hits ground robots and drones.' },
    { k: 'emp', n: 'EMP', cost: 110, rng: 62, cd: 2.4, dmg: 5, col: '#58d6ff', info: 'Pulse stuns every robot in range. Drones fall out of the sky.' },
    { k: 'missile', n: 'Missiles', cost: 150, rng: 124, cd: 2.0, dmg: 32, col: '#ff9a3a', info: 'Long range, big splash damage.' },
    { k: 'mg', n: 'Machine Gun', cost: 70, rng: 66, cd: .13, dmg: 2.4, col: '#ffe27a', info: 'Very fast, light damage. Hits drones.' },
    { k: 'marine', n: 'Marines', cost: 90, rng: 46, cd: .6, dmg: 5, col: '#6aa84f', info: 'A squad that slows and fights ground robots. Cannot hit drones.' }
  ];
  var RB = { scout: { hp: 16, v: 46, r: 6, rw: 8, col: '#c9ced8' }, walker: { hp: 46, v: 28, r: 8, rw: 12, col: '#aab2c0' }, tank: { hp: 150, v: 17, r: 10, rw: 22, col: '#7e8794' }, drone: { hp: 12, v: 44, r: 6, rw: 9, col: '#e8ecf4', fly: 1 }, core: { hp: 900, v: 12, r: 15, rw: 120, col: '#ff3b6b' } };
  var WAVE = [
    ['scout', 8], ['scout', 6, 'walker', 3], ['drone', 8, 'scout', 5], ['walker', 8, 'drone', 6], ['tank', 3, 'scout', 10], ['drone', 14, 'walker', 8], ['tank', 6, 'drone', 10, 'walker', 6], ['core', 1, 'tank', 5, 'drone', 12, 'walker', 8]
  ];
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Rogue AI Defense', route: 'flatearth', cabBlurb: 'Robots are marching on Washington. Build lasers, EMPs, missiles, machine guns and marines anywhere on the map.', blurb: 'A rogue AI has built a robot army and is marching on Washington. Build lasers, EMPs, missile batteries, machine guns and marines anywhere on the map to stop it.', icon: '' });
  var timers = { raf: 0, keys: null };
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } }
  /* path geometry */
  var SEG = [], TOTAL = 0; (function () { for (var i = 0; i < PATH.length - 1; i++) { var a = PATH[i], b = PATH[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); SEG.push({ a: a, b: b, l: l, s: TOTAL }); TOTAL += l; } })();
  function at(d) { for (var i = 0; i < SEG.length; i++) { var s = SEG[i]; if (d <= s.s + s.l) { var k = (d - s.s) / s.l; return [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k]; } } return [PATH[PATH.length - 1][0], PATH[PATH.length - 1][1]]; }
  function dseg(px, py, s) { var vx = s.b[0] - s.a[0], vy = s.b[1] - s.a[1], t = Math.max(0, Math.min(1, ((px - s.a[0]) * vx + (py - s.a[1]) * vy) / (s.l * s.l))); return Math.hypot(px - (s.a[0] + vx * t), py - (s.a[1] + vy * t)); }
  function nearPath(x, y) { var m = 1e9; SEG.forEach(function (s) { m = Math.min(m, dseg(x, y, s)); }); return m; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function terrain() {
    var cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; var c = cv.getContext('2d'); c.scale(2, 2);
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6a8f4e'); g.addColorStop(.5, '#7d9a55'); g.addColorStop(1, '#8a9a58'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var seed = 7; function R() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 260; i++) { var x = R() * W, y = R() * H, r = 6 + R() * 22; c.fillStyle = R() > .5 ? 'rgba(60,90,40,' + (.05 + R() * .08) + ')' : 'rgba(190,170,90,' + (.04 + R() * .06) + ')'; c.beginPath(); c.ellipse(x, y, r, r * .6, R() * 3, 0, 7); c.fill(); }
    for (i = 0; i < 70; i++) { var tx = R() * W, ty = R() * H; if (nearPath(tx, ty) < 24) { continue; } c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(tx + 3, ty + 5, 7, 3, 0, 0, 7); c.fill(); c.fillStyle = '#2f5a2c'; c.beginPath(); c.arc(tx, ty, 5, 0, 7); c.fill(); c.fillStyle = '#3f7a38'; c.beginPath(); c.arc(tx - 1.5, ty - 1.5, 3, 0, 7); c.fill(); }
    /* road */
    c.lineJoin = 'round'; c.lineCap = 'round'; function road(w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(PATH[0][0], PATH[0][1]); PATH.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(BASE[0], BASE[1]); c.stroke(); }
    road(30, 'rgba(0,0,0,.28)'); road(27, '#4a4a52'); road(23, '#5c5c66'); c.setLineDash([8, 9]); road(1.6, '#e8d98a'); c.setLineDash([]);
    return cv;
  }
  var TER = null;

  function mount(host, ctl) {
    stop(); if (!TER) { TER = terrain(); }
    if (!document.getElementById('fd-style')) { var st = document.createElement('style'); st.id = 'fd-style'; st.textContent = '.fd-row{display:flex;gap:5px;flex-wrap:wrap;width:100%;align-items:stretch}.fd-b{border:2px solid #1b1f33;background:var(--bg,#fff);color:var(--fg,#1b1b1b);font:700 10.5px/1.25 "IBM Plex Mono",monospace;padding:4px 6px;display:flex;gap:6px;align-items:center;cursor:pointer;min-height:34px;flex:1 1 150px;min-width:0;text-align:left}.fd-b i{flex:none;width:12px;height:12px;border-radius:50%;border:1.5px solid #1b1f33}.fd-b small{display:block;font-weight:400;opacity:.85}.fd-b.on{background:#ffd34a;color:#1b1b1b}.fd-b:disabled{opacity:.5;cursor:default}.fd-h{font:700 10px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;margin:4px 0}.fd-sel{font:12px/1.4 "IBM Plex Mono",monospace;margin:6px 0}.fd-b .pr{font-style:normal;color:#8a3b3b}'; document.head.appendChild(st); }
    var h = '<div class="fd-row">';
    TT.forEach(function (t, k) { h += '<button type="button" class="fd-b" data-t="' + k + '">' + towerSVG(k, 30) + '<span><b>' + esc(t.n) + '</b> <em class="pr">$' + t.cost + '</em></span></button>'; });
    h += '</div><div class="fd-row" style="margin-top:6px"><button type="button" class="fd-b" data-next style="flex:1 1 150px">Send next wave early</button><button type="button" class="fd-b" data-fast style="flex:1 1 110px">Speed: x1</button></div>';
    ctl.innerHTML = h;
    host.innerHTML = '<canvas class="fd-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none"></canvas><div class="fd-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4%;pointer-events:none;text-align:center"><div data-msg style="font:700 13px/1.5 \'IBM Plex Mono\',monospace;color:#e8ecf4;text-shadow:0 2px 6px #000;max-width:92%;margin-bottom:12px;pointer-events:none"></div><button type="button" class="btn" data-go style="margin-top:0;align-self:center;pointer-events:auto;background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;box-shadow:0 0 0 3px #ffd34a,0 0 18px #ffd34a;font-weight:800">Start the defense</button></div>';
    var cv = host.querySelector('.fd-cv'), go = host.querySelector('[data-go]'), msg = host.querySelector('[data-msg]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var tB = ctl.querySelectorAll('[data-t]'), nxB = ctl.querySelector('[data-next]'), fsB = ctl.querySelector('[data-fast]');
    var S = null, last = 0;
    function fresh() { return { ph: 'ready', money: 260, hp: BASE_HP, wave: 0, towers: [], en: [], fx: [], shots: [], q: [], gap: 2, cur: 0, cx: 240, cy: 180, speed: 1, t: 0, hover: null, msgT: 0, said: '' }; }
    function say(t) { S.said = t; S.msgT = 2.4; }
    function selMsg() { var T = TT[S.cur]; S.said = 'Selected: ' + T.n + ' ($' + T.cost + '). ' + T.info; S.msgT = 3.2; }
    function lvlCost(tw) { var T = TT[tw.i]; return Math.round(T.cost * (tw.lv === 1 ? .6 : .9)); }
    function canPlace(x, y) { if (x < 12 || x > W - 12 || y < 12 || y > H - 12) { return false; } if (nearPath(x, y) < 19) { return false; } if (Math.hypot(x - BASE[0], y - BASE[1]) < 32) { return false; } for (var i = 0; i < S.towers.length; i++) { if (Math.hypot(S.towers[i].x - x, S.towers[i].y - y) < 20) { return false; } } return true; }
    function towerAt(x, y) { for (var i = 0; i < S.towers.length; i++) { if (Math.hypot(S.towers[i].x - x, S.towers[i].y - y) < 13) { return S.towers[i]; } } return null; }
    function place(i, x, y) {
      var s = S; if (s.ph !== 'play' && s.ph !== 'ready') { return false; } var tw = towerAt(x, y), T = TT[i];
      if (tw) { if (tw.lv >= 3) { say('Already max level.'); return false; } var uc = lvlCost(tw); if (s.money < uc) { say('Upgrade costs $' + uc + '.'); return false; } s.money -= uc; tw.lv++; s.fx.push({ x: tw.x, y: tw.y - 14, t: .8, txt: 'LV ' + tw.lv }); refresh(); return true; }
      if (!canPlace(x, y)) { say(nearPath(x, y) < 19 ? 'Not on the road.' : 'Too close to something.'); return false; }
      if (s.money < T.cost) { say('Need $' + T.cost + '.'); return false; }
      s.money -= T.cost; var o = { i: i, x: x, y: y, lv: 1, cd: .3, ang: -1.57, flash: 0, men: i === 4 ? [[-9, 6], [9, 6], [0, -8]] : null }; s.towers.push(o); s.fx.push({ x: x, y: y - 14, t: .8, txt: 'BUILT' }); refresh(); return true;
    }
    function startWave() { var s = S; if (s.wave >= WAVES) { return; } var def = WAVE[s.wave], q = []; for (var i = 0; i < def.length; i += 2) { for (var n = 0; n < def[i + 1]; n++) { q.push(def[i]); } } for (i = q.length - 1; i > 0; i--) { var j = (Math.random() * (i + 1)) | 0, t = q[i]; q[i] = q[j]; q[j] = t; } if (def[0] === 'core') { q.sort(function (a) { return a === 'core' ? 1 : 0; }); } s.q = q; s.sp = 0; s.wave++; s.gap = 0; say('ROGUE AI WAVE ' + s.wave + (def.indexOf('drone') >= 0 ? ': DRONES INBOUND' : def[0] === 'core' ? ': THE MAINFRAME' : '')); refresh(); }
    function spawn(type) { var B = RB[type], mul = 1 + (S.wave - 1) * .16, e = { type: type, B: B, hp: B.hp * mul, mhp: B.hp * mul, d: 0, slow: 0, stun: 0, fly: !!B.fly, x: 0, y: 0 }; if (e.fly) { e.x = -8; e.y = 20 + Math.random() * 300; e.sx = e.x; e.sy = e.y; e.dd = 0; } else { var p = at(0); e.x = p[0]; e.y = p[1]; } S.en.push(e); }
    function dmg(e, d) { e.hp -= d; e.hit = .12; if (e.hp <= 0 && !e.dead) { e.dead = 1; S.money += e.type === 'core' ? 300 : Math.round(4 + e.B.hp / 8); S.fx.push({ x: e.x, y: e.y, t: .6, boom: 1 }); } }
    function prog(e) { return e.fly ? e.dd : e.d; }
    function update(dt0) {
      var s = S; s.t += dt0; if (s.ph !== 'play') { s.fx = s.fx.filter(function (f) { f.t -= dt0; return f.t > 0; }); return; } var dt = dt0 * s.speed;
      s.msgT = Math.max(0, s.msgT - dt0);
      if (s.q.length) { s.sp -= dt; if (s.sp <= 0) { spawn(s.q.shift()); s.sp = Math.max(.35, 1.1 - s.wave * .06); } } else if (!s.en.length && s.wave < WAVES) { s.gap -= dt; if (s.gap <= -4) { startWave(); } } else if (!s.en.length && s.wave >= WAVES) { s.ph = 'win'; endMsg(); }
      s.en.forEach(function (e) {
        e.hit = Math.max(0, (e.hit || 0) - dt); e.stun = Math.max(0, e.stun - dt); var v = e.B.v * (e.stun > 0 ? .1 : 1) * (e.slow > 0 ? .62 : 1); e.slow = Math.max(0, e.slow - dt);
        if (e.fly) { var dx = BASE[0] - e.x, dy = BASE[1] - e.y, dd = Math.hypot(dx, dy); if (e.stun > 0) { e.fall = (e.fall || 0) + dt; if (e.fall > 1) { dmg(e, 999); } } var sv = e.stun > 0 ? 0 : v; e.x += dx / dd * sv * dt; e.y += dy / dd * sv * dt; e.dd += sv * dt; if (dd < 14) { e.dead = 1; e.reached = 1; } }
        else { e.d += v * dt; var p = at(e.d); e.x = p[0]; e.y = p[1]; if (e.d >= TOTAL) { e.dead = 1; e.reached = 1; } }
        if (e.reached) { s.hp -= e.type === 'core' ? 6 : e.type === 'tank' ? 2 : 1; s.fx.push({ x: BASE[0], y: BASE[1], t: .7, boom: 1 }); }
      });
      s.towers.forEach(function (tw) {
        var T = TT[tw.i], rng = T.rng * (1 + (tw.lv - 1) * .12), rate = T.cd / (1 + (tw.lv - 1) * .35), dm = T.dmg * (1 + (tw.lv - 1) * .6); tw.cd -= dt; tw.flash = Math.max(0, tw.flash - dt);
        var tg = null; s.en.forEach(function (e) { if (e.dead) { return; } if (tw.i === 4 && e.fly) { return; } if (Math.hypot(e.x - tw.x, e.y - tw.y) <= rng && (!tg || prog(e) > prog(tg))) { tg = e; } });
        if (tw.i === 4) { s.en.forEach(function (e) { if (!e.fly && !e.dead && Math.hypot(e.x - tw.x, e.y - tw.y) <= rng) { e.slow = .3; } }); }
        if (tg) { tw.ang = Math.atan2(tg.y - tw.y, tg.x - tw.x); }
        if (tw.cd > 0) { return; }
        if (tw.i === 1) { var any = false; s.en.forEach(function (e) { if (!e.dead && Math.hypot(e.x - tw.x, e.y - tw.y) <= rng) { any = true; e.stun = 1.4 + tw.lv * .3; dmg(e, dm); } }); if (any) { tw.cd = rate; tw.flash = .35; s.fx.push({ x: tw.x, y: tw.y, t: .5, ring: rng }); } return; }
        if (!tg) { return; } tw.cd = rate; tw.flash = .1;
        if (tw.i === 0) { dmg(tg, dm); s.shots.push({ k: 'beam', x1: tw.x, y1: tw.y - 6, x2: tg.x, y2: tg.y, t: .1 }); }
        else if (tw.i === 3) { dmg(tg, dm); s.shots.push({ k: 'tr', x1: tw.x, y1: tw.y - 4, x2: tg.x, y2: tg.y, t: .06 }); }
        else if (tw.i === 4) { dmg(tg, dm); s.shots.push({ k: 'tr', x1: tw.x + (Math.random() * 12 - 6), y1: tw.y, x2: tg.x, y2: tg.y, t: .05 }); }
        else if (tw.i === 2) { s.shots.push({ k: 'mis', x: tw.x, y: tw.y - 8, tg: tg, v: 150, dm: dm, t: 3 }); }
      });
      s.shots.forEach(function (m) { m.t -= dt; if (m.k === 'mis') { var tg = m.tg; if (!tg || tg.dead) { var nb = null; S.en.forEach(function (e) { if (!e.dead && (!nb || Math.hypot(e.x - m.x, e.y - m.y) < Math.hypot(nb.x - m.x, nb.y - m.y))) { nb = e; } }); m.tg = tg = nb; } if (!tg) { m.t = 0; return; } var dx = tg.x - m.x, dy = tg.y - m.y, d = Math.hypot(dx, dy); m.a = Math.atan2(dy, dx); if (d < 8) { S.en.forEach(function (e) { if (!e.dead && Math.hypot(e.x - tg.x, e.y - tg.y) < 30) { dmg(e, m.dm * (e === tg ? 1 : .55)); } }); S.fx.push({ x: tg.x, y: tg.y, t: .5, boom: 1, big: 1 }); m.t = 0; } else { m.x += dx / d * m.v * dt; m.y += dy / d * m.v * dt; } } });
      s.shots = s.shots.filter(function (m) { return m.t > 0; }); s.en = s.en.filter(function (e) { return !e.dead; }); s.fx = s.fx.filter(function (f) { f.t -= dt0; return f.t > 0; });
      if (s.hp <= 0) { s.hp = 0; s.ph = 'lose'; endMsg(); }
    }
    function endMsg() { var s = S; msg.textContent = s.ph === 'win' ? 'SYSTEM SHUTDOWN. The rogue AI is offline. Washington is safe.' : 'THE MAINFRAME WINS. Washington has fallen to the robots. Rebuild and try again.'; go.textContent = 'Play again'; go.parentNode.style.display = 'flex'; }
    function begin() { S = fresh(); go.parentNode.style.display = 'none'; S.ph = 'play'; S.gap = 6; msg.textContent = ''; say('Build your defenses. Wave 1 in a few seconds.'); refresh(); }
    function refresh() {
      if (!S) { return; } tB.forEach(function (b, k) { b.classList.toggle('on', S.cur === k); var tw = TT[k]; b.disabled = false; }); var T = TT[S.cur];
      nxB.disabled = S.ph !== 'play' || S.q.length > 0 || S.wave >= WAVES; fsB.textContent = 'Speed: x' + S.speed;
    }
    tB.forEach(function (b) { b.addEventListener('click', function () { if (S) { S.cur = +b.getAttribute('data-t'); selMsg(); refresh(); } }); });
    nxB.addEventListener('click', function () { if (S && S.ph === 'play' && !S.q.length && S.wave < WAVES) { startWave(); } });
    fsB.addEventListener('click', function () { if (S) { S.speed = S.speed === 1 ? 2 : 1; refresh(); } });

    /* ---- drawing ---- */
    function drawTower(tw, ghost) {
      var T = TT[tw.i], x = tw.x, y = tw.y, a = tw.ang || 0, k = tw.i; c.save(); c.translate(x, y); if (ghost) { c.globalAlpha = .7; }
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(2, 7, 11, 4, 0, 0, 7); c.fill();
      var bg = c.createLinearGradient(-10, 0, 10, 0); bg.addColorStop(0, '#7e8794'); bg.addColorStop(.5, '#d8dde6'); bg.addColorStop(1, '#5a6270'); c.fillStyle = bg; c.beginPath(); c.ellipse(0, 4, 11, 6, 0, 0, 7); c.fill(); c.fillStyle = '#3a404c'; c.beginPath(); c.ellipse(0, 2, 9, 4.6, 0, 0, 7); c.fill();
      if (k === 0) { c.fillStyle = '#4a4e5c'; c.fillRect(-4, -8, 8, 10); var lg = c.createRadialGradient(0, -10, 1, 0, -10, 6); lg.addColorStop(0, '#fff'); lg.addColorStop(.4, T.col); lg.addColorStop(1, '#7a0a2a'); c.fillStyle = lg; c.beginPath(); c.arc(0, -10, 5, 0, 7); c.fill(); c.save(); c.translate(0, -10); c.rotate(a); c.fillStyle = '#2a2e3a'; c.fillRect(2, -1.6, 10, 3.2); c.fillStyle = T.col; c.fillRect(11, -1, 2, 2); c.restore(); }
      else if (k === 1) { c.fillStyle = '#4a5260'; c.fillRect(-3, -14, 6, 16); c.strokeStyle = T.col; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -14, 5, 0, 7); c.stroke(); c.beginPath(); c.arc(0, -14, 2, 0, 7); c.fillStyle = tw.flash > 0 ? '#fff' : T.col; c.fill(); }
      else if (k === 2) { c.fillStyle = '#4a5a3a'; c.fillRect(-9, -4, 18, 8); c.save(); c.translate(0, -5); c.rotate(a * .5 - .4); c.fillStyle = '#2a3020'; c.fillRect(-8, -5, 16, 7); [-4, 3].forEach(function (o) { c.fillStyle = '#d8dde6'; c.fillRect(o, -4, 3, 5); c.fillStyle = '#e5322d'; c.fillRect(o, -5, 3, 2); }); c.restore(); }
      else if (k === 3) { c.fillStyle = '#5a5a4a'; c.fillRect(-5, -6, 10, 8); c.save(); c.translate(0, -8); c.rotate(a); c.fillStyle = '#2a2a24'; c.fillRect(0, -2, 13, 4); c.fillStyle = tw.flash > 0 ? '#fff6a8' : '#8a8a6a'; c.fillRect(12, -1.4, 3, 2.8); c.restore(); }
      else { c.fillStyle = '#6a5a3a'; c.fillRect(-9, -4, 18, 8); c.fillStyle = '#4a6a2a'; c.fillRect(-9, -4, 18, 3); (tw.men || []).forEach(function (m) { c.fillStyle = '#3a5a22'; c.beginPath(); c.arc(m[0], m[1] - 9, 3.2, 0, 7); c.fill(); c.fillStyle = '#d8a77a'; c.beginPath(); c.arc(m[0], m[1] - 11, 2, 0, 7); c.fill(); c.fillStyle = '#2a3a14'; c.fillRect(m[0] - 2, m[1] - 7, 4, 7); }); }
      for (var i = 0; i < (tw.lv || 1); i++) { c.fillStyle = '#ffd34a'; c.fillRect(-7 + i * 5, 9, 3, 3); }
      c.restore();
    }
    function drawEnemy(e) {
      var B = e.B, x = e.x, y = e.y, r = B.r; c.save(); c.translate(x, y);
      if (!e.fly) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1, r * .7, r * 1.1, r * .45, 0, 0, 7); c.fill(); }
      var g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, e.hit > 0 ? '#fff' : B.col); g.addColorStop(1, e.hit > 0 ? '#ddd' : '#4a5262'); c.fillStyle = g;
      if (e.type === 'drone') { var sp = Math.sin(S.t * 40) * 4; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(3, 14, 6, 2.4, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 6, 4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,220,255,.5)'; c.fillRect(-11, -3 + sp * .2, 8, 1.6); c.fillRect(3, -3 - sp * .2, 8, 1.6); }
      else if (e.type === 'tank') { c.fillStyle = '#3a404c'; rrect(-r - 2, -r * .6, r * 2 + 4, r * 1.5, 3); c.fill(); c.fillStyle = g; rrect(-r, -r, r * 2, r * 1.4, 3); c.fill(); c.fillStyle = '#2a2e38'; c.fillRect(0, -3, r + 4, 3.4); }
      else if (e.type === 'core') { c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = '#ff3b6b'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r + 3 + Math.sin(S.t * 6) * 2, 0, 7); c.stroke(); }
      else { c.fillStyle = g; c.beginPath(); c.moveTo(-r, r * .8); c.lineTo(-r * .8, -r * .6); c.lineTo(r * .8, -r * .6); c.lineTo(r, r * .8); c.closePath(); c.fill(); var leg = Math.sin(S.t * 14 + x) * 2.4; c.strokeStyle = '#2a2e38'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * .5, r * .6); c.lineTo(-r * .5 + leg, r * 1.4); c.moveTo(r * .5, r * .6); c.lineTo(r * .5 - leg, r * 1.4); c.stroke(); c.fillStyle = '#2a2e38'; c.fillRect(-r * .5, -r - 2, r, r * .8); }
      c.fillStyle = e.stun > 0 ? '#58d6ff' : '#ff2a4a'; c.shadowColor = c.fillStyle; c.shadowBlur = 5; c.beginPath(); c.arc(0, e.type === 'drone' ? 0 : -r * .5, 1.8, 0, 7); c.fill(); c.shadowBlur = 0;
      if (e.hp < e.mhp) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(-r, -r - 8, r * 2, 3); c.fillStyle = '#e5322d'; c.fillRect(-r, -r - 8, r * 2 * Math.max(0, e.hp / e.mhp), 3); }
      c.restore();
    }
    function rrect(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function drawBase() {
      var x = BASE[0], y = BASE[1]; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 3, y + 18, 24, 6, 0, 0, 7); c.fill();
      c.fillStyle = '#f0ead8'; c.fillRect(x - 20, y - 4, 40, 18); c.fillStyle = '#d8d0b8'; for (var i = 0; i < 6; i++) { c.fillRect(x - 18 + i * 7, y - 4, 3, 18); } c.fillStyle = '#f6f0de'; c.beginPath(); c.arc(x, y - 4, 12, Math.PI, 0); c.fill(); c.fillStyle = '#e8e2cc'; c.fillRect(x - 3, y - 20, 6, 8); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 22, 2.4, 0, 7); c.fill();
      c.fillStyle = '#c0a050'; c.fillRect(x - 22, y + 14, 44, 3);
      var fx = x - 26, fy = y - 28; c.fillStyle = '#ddd'; c.fillRect(fx, fy, 1.5, 28); var wv = Math.sin(S.t * 4) * 1.5; c.fillStyle = '#b22234'; c.fillRect(fx + 1.5, fy, 14, 9); c.fillStyle = '#fff'; for (i = 1; i < 9; i += 2) { c.fillRect(fx + 1.5, fy + i * 1 + wv * .1, 14, 1); } c.fillStyle = '#3c3b6e'; c.fillRect(fx + 1.5, fy, 6, 5);
    }
    function draw() {
      var s = S; c.clearRect(0, 0, W, H); c.drawImage(TER, 0, 0, W, H); drawBase();
      /* hover ghost with range */
      if (s.ph === 'play' || s.ph === 'ready') { var hv = s.hover; if (hv) { var ok = canPlace(hv.x, hv.y) || towerAt(hv.x, hv.y), T = TT[s.cur]; c.strokeStyle = ok ? 'rgba(255,255,255,.7)' : 'rgba(255,60,60,.8)'; c.fillStyle = ok ? 'rgba(255,255,255,.1)' : 'rgba(255,60,60,.12)'; c.lineWidth = 1.4; c.setLineDash([5, 4]); c.beginPath(); c.arc(hv.x, hv.y, T.rng, 0, 7); c.fill(); c.stroke(); c.setLineDash([]); if (!towerAt(hv.x, hv.y)) { drawTower({ i: s.cur, x: hv.x, y: hv.y, lv: 1, men: s.cur === 4 ? [[-9, 6], [9, 6], [0, -8]] : null, ang: -1.2 }, true); } } }
      var all = [].concat(s.towers.map(function (t) { return { y: t.y, t: t }; }), s.en.map(function (e) { return { y: e.y + (e.fly ? 400 : 0), e: e }; })).sort(function (a, b) { return a.y - b.y; });
      all.forEach(function (o) { if (o.t) { drawTower(o.t); } else { drawEnemy(o.e); } });
      s.shots.forEach(function (m) { if (m.k === 'beam') { c.strokeStyle = 'rgba(255,60,110,.9)'; c.lineWidth = 2.4; c.shadowColor = '#ff3b6b'; c.shadowBlur = 8; c.beginPath(); c.moveTo(m.x1, m.y1); c.lineTo(m.x2, m.y2); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = .8; c.stroke(); c.shadowBlur = 0; } else if (m.k === 'tr') { c.strokeStyle = 'rgba(255,230,120,.95)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(m.x1, m.y1); c.lineTo(m.x2, m.y2); c.stroke(); } else if (m.k === 'mis') { c.save(); c.translate(m.x, m.y); c.rotate(m.a || 0); c.fillStyle = '#e8ecf4'; c.fillRect(-5, -1.5, 9, 3); c.fillStyle = '#e5322d'; c.fillRect(3, -1.5, 3, 3); c.fillStyle = 'rgba(255,160,60,.8)'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-11 - Math.random() * 3, 0); c.lineTo(-5, 2); c.fill(); c.restore(); } });
      s.fx.forEach(function (f) { if (f.boom) { var k = 1 - f.t / .6, r = (f.big ? 26 : 14) * k + 3, g = c.createRadialGradient(f.x, f.y, 1, f.x, f.y, r); g.addColorStop(0, 'rgba(255,255,220,' + (1 - k) + ')'); g.addColorStop(.5, 'rgba(255,150,40,' + (.8 - k * .8) + ')'); g.addColorStop(1, 'rgba(120,40,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, r, 0, 7); c.fill(); } else if (f.ring) { var k2 = 1 - f.t / .5; c.strokeStyle = 'rgba(88,214,255,' + (1 - k2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.ring * k2, 0, 7); c.stroke(); } else if (f.txt) { c.fillStyle = '#ffe27a'; c.font = '700 9px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(f.txt, f.x, f.y - (1 - f.t) * 10); c.textAlign = 'left'; } });
      /* hud */
      c.fillStyle = 'rgba(10,12,24,.82)'; c.fillRect(0, 0, W, 20); c.font = '700 10px "IBM Plex Mono",monospace'; c.fillStyle = '#ffd34a'; c.fillText('$' + Math.floor(s.money), 6, 14); c.fillStyle = '#e8ecf4'; c.fillText('WAVE ' + Math.min(s.wave, WAVES) + '/' + WAVES, 70, 14); c.fillStyle = '#58d6ff'; c.fillText('ROGUE AI DEFENSE', 150, 14);
      c.fillStyle = '#e8ecf4'; c.textAlign = 'right'; c.fillText('WASHINGTON', W - 100, 14); for (var i = 0; i < BASE_HP; i++) { c.fillStyle = i < s.hp ? '#e5322d' : 'rgba(255,255,255,.18)'; c.fillRect(W - 94 + i * 9, 6, 7, 9); } c.textAlign = 'left';
      if (s.msgT > 0 && s.ph === 'play') { c.fillStyle = 'rgba(10,12,24,.8)'; c.font = '700 11px "IBM Plex Mono",monospace'; var w = c.measureText(s.said).width + 20; c.fillRect(W / 2 - w / 2, 26, w, 20); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(s.said, W / 2, 40); c.textAlign = 'left'; }
      if (s.ph === 'ready' || s.ph === 'win' || s.ph === 'lose') { c.fillStyle = 'rgba(8,10,22,.7)'; c.fillRect(0, 20, W, H - 20); }
    }
    function frame(now) { var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; update(dt); draw(); if (S.ph === 'play' && Math.floor(S.t * 4) % 2 === 0) { refresh(); } timers.raf = requestAnimationFrame(frame); }
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    cv.addEventListener('pointermove', function (e) { if (S) { S.hover = pt(e); } }); cv.addEventListener('pointerleave', function () { if (S) { S.hover = null; } });
    cv.addEventListener('pointerdown', function (e) { if (!S || S.ph !== 'play') { return; } var p = pt(e); S.hover = p; place(S.cur, p.x, p.y); refresh(); });
    S = fresh(); msg.textContent = 'A rogue AI has built a robot army and is marching on Washington. Build five kinds of defense anywhere off the road.'; go.addEventListener('click', begin);
    timers.keys = function (e) {
      if (!S || S.ph !== 'play') { return; } var k = e.key, hh = true;
      if (!S.hover) { S.hover = { x: S.cx, y: S.cy }; }
      var h2 = S.hover;
      if (k === 'ArrowLeft') { h2.x = Math.max(8, h2.x - 10); } else if (k === 'ArrowRight') { h2.x = Math.min(W - 8, h2.x + 10); } else if (k === 'ArrowUp') { h2.y = Math.max(24, h2.y - 10); } else if (k === 'ArrowDown') { h2.y = Math.min(H - 8, h2.y + 10); }
      else if (k === 'GamepadA' || k === ' ' || k === 'Enter') { place(S.cur, h2.x, h2.y); refresh(); } else if (k === 'GamepadB' || k === 'b' || k === 'B') { S.cur = (S.cur + 1) % TT.length; selMsg(); refresh(); } else { hh = false; }
      if (hh) { e.preventDefault(); }
    };
    window.addEventListener('keydown', timers.keys);
    refresh(); draw(); timers.raf = requestAnimationFrame(frame);
    root.FlatDefense._d = { S: function () { return S; }, begin: begin, update: update, place: place, canPlace: canPlace, startWave: startWave, TT: TT };
  }
  function towerSVG(k, w) {
    var base = '<ellipse cx="30" cy="48" rx="20" ry="8" fill="#3a404c" stroke="#d8dde6" stroke-width="2"/>', b;
    if (k === 0) { b = '<rect x="26" y="22" width="8" height="24" fill="#4a4e5c"/><circle cx="30" cy="18" r="9" fill="#ff3b6b" stroke="#fff" stroke-width="2"/><rect x="34" y="16" width="22" height="4" fill="#ff3b6b"/><circle cx="30" cy="18" r="3" fill="#fff"/>'; }
    else if (k === 1) { b = '<rect x="27" y="14" width="6" height="32" fill="#4a5260"/><circle cx="30" cy="12" r="10" fill="none" stroke="#58d6ff" stroke-width="3"/><circle cx="30" cy="12" r="4" fill="#58d6ff"/><circle cx="30" cy="12" r="16" fill="none" stroke="#58d6ff" stroke-width="1.5" opacity=".5"/>'; }
    else if (k === 2) { b = '<rect x="10" y="30" width="40" height="16" fill="#4a5a3a"/><g transform="rotate(-25 30 28)"><rect x="12" y="16" width="38" height="14" fill="#2a3020"/><rect x="16" y="12" width="7" height="12" fill="#d8dde6"/><rect x="16" y="10" width="7" height="4" fill="#e5322d"/><rect x="28" y="12" width="7" height="12" fill="#d8dde6"/><rect x="28" y="10" width="7" height="4" fill="#e5322d"/></g>'; }
    else if (k === 3) { b = '<rect x="22" y="28" width="16" height="18" fill="#5a5a4a"/><rect x="30" y="22" width="26" height="7" fill="#2a2a24"/><rect x="54" y="23" width="5" height="5" fill="#ffe27a"/><circle cx="30" cy="28" r="6" fill="#8a8a6a"/>'; }
    else { b = '<rect x="10" y="32" width="40" height="14" fill="#6a5a3a"/><rect x="10" y="32" width="40" height="5" fill="#4a6a2a"/>' + [16, 28, 40].map(function (x) { return '<circle cx="' + x + '" cy="26" r="6" fill="#3a5a22"/><circle cx="' + x + '" cy="22" r="3.6" fill="#d8a77a"/>'; }).join(''); }
    return '<svg class="fd-ic" viewBox="0 0 64 56" width="' + (w || 64) + '" height="' + Math.round((w || 64) * 56 / 64) + '" aria-hidden="true" style="flex:none;background:#2c3a2a;border-radius:6px">' + base + b + '</svg>';
  }
  var MANUAL = [
    ['Rogue AI Defense', '<p>A rogue AI has built a robot army and it is marching on Washington along the road. Stop every robot before it reaches the Capitol. Only the United States is in play.</p><p>You have 8 waves, 10 Capitol hit points, and the money you earn from every robot you scrap.</p>'],
    ['Build anywhere', '<p>Pick a tower type under the screen, then <b>tap anywhere on the map</b> to build it: on the grass, beside the road, in a corner. The only places you cannot build are the road itself, too close to another tower, and the Capitol grounds.</p><p>A white circle shows the range. Red means the spot is not allowed.</p>']
  ].concat(TT.map(function (t) { return [t.n + ' ($' + t.cost + ')', '<div style="display:flex;gap:12px;align-items:center;margin-bottom:6px">' + towerSVG(TT.indexOf(t), 84) + '<div style="font-size:1.1em"><b>' + esc(t.n) + '</b><br><b style="color:#b8860b">$' + t.cost + '</b> to build</div></div><p>' + esc(t.info) + '</p><p>Range ' + t.rng + '. Upgrade: $' + Math.round(t.cost * .6) + ' (level 2) and $' + Math.round(t.cost * .9) + ' (level 3). Tap a built tower to upgrade it.</p>']; })).concat([
    ['The robots', '<ul><li><b>Scouts</b> are fast and weak.</li><li><b>Walkers</b> are sturdy.</li><li><b>Tanks</b> are slow with heavy armor.</li><li><b>Drones</b> fly straight at the Capitol. Marines cannot hit them.</li><li><b>The Mainframe</b> is the final boss.</li></ul>']
  ]);
  root.FlatDefense = { mount: mount, stop: stop, manual: MANUAL, pad: { dpad: 'Move the build cursor anywhere on the map', a: 'Build (or upgrade) a tower at the cursor', b: 'Switch tower type: Laser, EMP, Missiles, Machine Gun, Marines' } };
})(window);
