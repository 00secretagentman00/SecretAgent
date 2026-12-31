/* Island Conquest: a real-time, Risk-style strategy game on one island of cities, towns and resource lands.
   Farms (food) and rivers (water) feed cities and towns, which train soldiers. Mines (metal) arm your soldiers.
   Jungles (wood) build fortifications. Attack neighbours with Risk dice, or pull back and release for an Angry Birds style
   Armies of mini soldiers march between territories. Unlocked in the arcade by inserting the gold coin (#islandconquest). */
(function (root) {
  'use strict';
  var W = 480, H = 300, INK = '#1b1f33', CREAM = '#f3ebd3', SUN = '#ffd34a';
  var COLS = 6, TW = 66, TH = 48, GAP = 4, X0 = 32, Y0 = 40, PX = TW + GAP, PY = TH + GAP;
  var MAP = [' JMRJ ', 'TFCMFT', 'JRTCRJ', ' FMJT '];
  var OWN = { '1,0': 1, '2,0': 1, '2,1': 1, '3,1': 1, '0,4': 2, '1,5': 2, '1,4': 2, '0,3': 2, '2,5': 3, '3,4': 3, '2,4': 3, '3,3': 3 };
  var COL = { 0: '#8a8a8a', 1: '#2aa7a0', 2: '#e5322d', 3: '#8d5bc0' };
  var NAME = { R: 'River', M: 'Mine', F: 'Farm', J: 'Jungle', C: 'City', T: 'Town' };
  var CSS = '.cq-stage{position:relative;max-width:720px;border:3px solid ' + INK + ';line-height:0;background:#2f6fb0}.cq-cv{width:100%;height:auto;aspect-ratio:8/5;display:block;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair}' +
    '.cq-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.78);color:#fff;padding:12px;line-height:1.35}.cq-ov[hidden]{display:none}.cq-ov h2{margin:0;font:400 clamp(22px,5vw,34px) "Special Elite","Courier New",monospace;letter-spacing:.08em}.cq-ov p{margin:0;max-width:36em;font-size:14px}.cq-ov .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
    '.cq-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;max-width:720px;margin:12px 0 6px}.cq-bar .btn[disabled]{opacity:.45;cursor:not-allowed}.cq-help{max-width:720px;font-size:14px;margin:6px 0 0}.cq-help li{margin:3px 0}' +
    '.cq-leg{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;max-width:720px;font-size:13px;margin:8px 0}.cq-leg i{display:inline-block;width:12px;height:12px;border:2px solid #1b1f33;border-radius:50%;margin-right:5px;vertical-align:-2px}.cq-how{max-width:720px;border:2px solid #1b1f33;background:#fff8e6;padding:6px 14px 8px;margin-top:8px}.cq-how h3{margin:4px 0;font-size:16px}.cq-how ol{margin:0;padding-left:20px;font-size:14px}.cq-how li{margin:4px 0}' +
    'main[data-view="conquest"] h1::after{content:"Bonus Level"}';
  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Island Conquest</h1><p class="sub">One island, three armies. Grow your economy, send mini soldiers to take the land.</p>' +
      '<section class="cq"><div class="cq-stage"><canvas class="cq-cv" aria-label="Island Conquest strategy game. Tap one of your territories, then tap a neighbouring territory to attack or move. Drag from one of your territories to a neighbour to send an army."></canvas><div class="cq-ov" data-ov></div></div>' +
      '<div class="cq-bar"><button class="btn" type="button" data-help>&#9733; DO THE SUGGESTED MOVE</button><button class="btn alt" type="button" data-hint aria-pressed="true">Hints: ON</button><a class="btn alt" href="#games">All games</a></div>' +
      '<div class="cq-win"><h3>Two ways to win</h3><ul><li><b>Conquer:</b> take every red and purple territory. <em data-v="conquest"></em></li><li><b>Capital:</b> own both cities for 20 seconds. <em data-v="capital"></em></li></ul><p>The glowing green arrow on the map is your advisor. Follow it, or tap the big star button to do the suggested move for you.</p></div>' +
      '<div class="cq-leg"><b>Map key</b><span><i style="background:#2aa7a0"></i>You (star flag)</span><span><i style="background:#e5322d"></i>Red army</span><span><i style="background:#8d5bc0"></i>Purple army</span><span><i style="background:#8a8a8a"></i>Neutral</span></div>' +
      '<div class="cq-how"><h3>How to play</h3><ol>' +
      '<li><b>Your land is teal</b> with a star flag. The number is your soldiers.</li>' +
      '<li><b>Tap your land, then tap a neighbour.</b> Your soldiers march over. If you bring more soldiers than they have, you take the land.</li>' +
      '<li><b>Every territory you own makes new soldiers over time.</b> Cities make the most. Owning a Mine gives each army +1 soldier.</li>' +
      '<li><b>Stuck?</b> Tap the star button and your advisor makes a good move for you.</li></ol></div></section>';
  }
  var raf = 0, cleanup = [];
  function stop() { cancelAnimationFrame(raf); cleanup.forEach(function (f) { f(); }); cleanup = []; }
  function R(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, size, col, al) { c.font = '700 ' + size + 'px IBM Plex Mono, monospace'; c.textAlign = al || 'center'; c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col || '#fff'; c.fillText(s, x, y); }

  function mount(k, el) {
    stop(); if (k !== 'islandconquest') { return; }
    if (!document.getElementById('cq-css')) { var st = document.createElement('style'); st.id = 'cq-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.cq-cv'), ov = el.querySelector('[data-ov]'), fbtn = el.querySelector('[data-fort]'); if (!cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S, sel = null, aim = null, last = 0, hintsOn = true, hb = el.querySelector('[data-hint]'), sb = el.querySelector('[data-send]'), ab = el.querySelector('[data-arm]'), wp = el.querySelectorAll('[data-v]');

    function build() {
      var T = [], grid = {};
      MAP.forEach(function (row, r) { for (var q = 0; q < COLS; q++) { var ch = row.charAt(q); if (ch === ' ') { continue; } var o = OWN[r + ',' + q] || 0, base = ch === 'C' ? 5 : ch === 'T' ? 3 : 2 + Math.floor(Math.random() * 3);
        var t = { r: r, c: q, k: ch, o: o, n: o === 1 ? (ch === 'T' ? 8 : 6) : o ? (ch === 'T' ? 3 : 2) : Math.min(base, 2), x: X0 + q * (TW + GAP), y: Y0 + r * (TH + GAP), tm: R(0, 3), fl: 0, nd: 0 }; t.cx = t.x + TW / 2; t.cy = t.y + TH / 2; T.push(t); grid[r + ',' + q] = t; } });
      function hs(a, b) { var v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v) - .5; }
      var rows = MAP.length, edge = function (r, q) { return (r === 0 || r === rows || q === 0 || q === COLS); };
      function vx(r, q) { var j = edge(r, q) ? 10 : 6; return { x: X0 - GAP / 2 + q * PX + hs(r, q) * j * 2, y: Y0 - GAP / 2 + r * PY + hs(q + 7, r + 3) * j * 2 }; }
      function mid(a, b, k, j) { return { x: (a.x + b.x) / 2 + hs(a.x, k) * j, y: (a.y + b.y) / 2 + hs(k, a.y) * j }; }
      T.forEach(function (t) { var r = t.r, q = t.c, A = vx(r, q), B = vx(r, q + 1), C = vx(r + 1, q + 1), D = vx(r + 1, q);
        t.poly = [A, mid(A, B, r * 9 + q, 6), B, mid(B, C, r * 9 + q + 2, 6), C, mid(D, C, r * 9 + q + 4, 6), D, mid(A, D, r * 9 + q + 6, 6)]; });
      T.forEach(function (t) { t.nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(function (d) { return grid[(t.r + d[0]) + ',' + (t.c + d[1])]; }).filter(Boolean); });
      return { phase: 'ready', holdT: 0, adv: [], advT: 0, t: 0, T: T, food: 2, water: 2, wood: 0, metal: 2, pop: [], armies: [], puffs: [], msg: '', msgT: 0, ai: { 2: 20, 3: 26 }, check: 1 };
    }
    function say(m) { S.msg = m; S.msgT = 2.6; }
    function pop(t, s, col) { S.pop.push({ x: t.cx + R(-8, 8), y: t.cy - 8, s: s, col: col, t: 0 }); }
    function puff(x, y, n, col) { for (var i = 0; i < n; i++) { var a = R(0, 6.28), v = R(20, 90); S.puffs.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(2, 6), life: R(.3, .8), t: 0, col: col || CREAM }); } }
    function overlay(title, text, btns) { ov.hidden = false; ov.innerHTML = '<h2>' + title + '</h2><p>' + text + '</p><div class="row">' + btns + '</div>'; var b = ov.querySelector('[data-go]'); if (b) { b.addEventListener('click', function (e) { e.stopPropagation(); begin(); }); } }
    function ready() { S = build(); overlay('ISLAND CONQUEST', 'You are TEAL. 1) Tap your land. 2) Tap a neighbour: your soldiers march and take it if they outnumber the defenders. Stuck? Tap the star button for a suggested move.', '<button class="btn" type="button" data-go="start">START</button><a class="btn alt" href="#games">All games</a>'); }
    function begin() { S = build(); S.phase = 'play'; ov.hidden = true; sel = null; say('Select a teal territory to begin'); }
    function end(win, how) { S.phase = win ? 'win' : 'lose'; overlay(win ? (how === 'capital' ? 'CAPITAL SECURED' : how === 'industry' ? 'INDUSTRIAL POWER' : 'ISLAND CONQUERED') : 'OVERRUN', win ? (how === 'capital' ? 'You held both cities long enough that the island recognises your rule.' : how === 'industry' ? 'Your stockpiles of wood and metal outgun the island. The rival armies stand down.' : 'Both rival armies are gone and the island is yours.') : 'Your last territory has fallen.', '<button class="btn" type="button" data-go="start">' + (win ? 'PLAY AGAIN' : 'TRY AGAIN') + '</button><a class="btn alt" href="#games">All games</a>'); }

    function dice(n) { var a = []; for (var i = 0; i < n; i++) { a.push(1 + Math.floor(Math.random() * 6)); } return a.sort(function (x, y) { return y - x; }); }
    var sendHalf = false;
    function march(f, t) {
      if (f.n < 2) { say('Need at least 2 soldiers to march'); return; }
      var n = f.n - 1; f.n = 1; f.fl = .25;
      if (f.o === 1 && S.T.some(function (m) { return m.o === 1 && m.k === 'M'; })) { n++; pop(f, 'MINE +1', '#cfd6e6'); }
      var d = Math.hypot(t.cx - f.cx, t.cy - f.cy); S.armies.push({ f: f, t: t, n: n, o: f.o, k: 0, dur: Math.max(.9, d / 62), seed: Math.random() * 6 });
      if (f.o === 1) { say(n + ' soldiers marching'); }
    }
    function attack(f, t) { march(f, t); }
    function move(f, t) { march(f, t); }
    function arrive(a) {
      var t = a.t; puff(t.cx, t.cy, 10, COL[a.o]);
      if (t.o === a.o) { t.n = Math.min(99, t.n + a.n); t.fl = .25; pop(t, '+' + a.n, '#9dfcc0'); if (a.o === 1) { sel = t; } return; }
      var x = a.n, d = t.n, lostA = 0, lostD = 0;
      if (x >= d) { lostD = d; lostA = d; x = Math.max(1, x - d); d = 0; } else { lostA = x; lostD = x; d = d - x; x = 0; }
      t.fl = .3;
      if (d <= 0) { t.o = a.o; t.n = Math.max(1, x); t.tm = 0; say((a.o === 1 ? 'Captured ' : a.o === 2 ? 'Red took ' : 'Purple took ') + NAME[t.k]); if (a.o === 1) { pop(t, 'CAPTURED', '#9dfcc0'); sel = t; } }
      else { t.n = d; if (a.o === 1) { say('Your army was beaten: lost ' + lostA + ', killed ' + lostD); } else if (t.o === 1) { say((a.o === 2 ? 'Red' : 'Purple') + ' attacked and was driven off'); } }
    }
    function arm() { if (S.phase !== 'play' || !sel || sel.o !== 1) { say('Select one of your territories first'); return; } if (S.metal < 2) { say('Arming costs 2 metal: capture a mine'); return; } if (sel.armed) { say('Already armed'); return; } S.metal -= 2; sel.armed = true; sel.fl = .3; pop(sel, 'ARMED', '#cfd6e6'); say('Armed: its next march wins ties'); }
    function inPoly(p, x, y) { var ins = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) { ins = !ins; } } return ins; }
    function tileAt(x, y) { for (var i = 0; i < S.T.length; i++) { if (inPoly(S.T[i].poly, x, y)) { return S.T[i]; } } return null; }
    function ppath(t) { var p = t.poly; c.beginPath(); c.moveTo(p[0].x, p[0].y); for (var i = 1; i < p.length; i++) { c.lineTo(p[i].x, p[i].y); } c.closePath(); }
    function star(x, y, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fillStyle = '#fff'; c.fill(); }
    function fortify() { if (S.phase !== 'play' || !sel || sel.o !== 1 || S.wood < 3) { return; } S.wood -= 3; sel.n = Math.min(99, sel.n + 3); sel.fl = .3; pop(sel, '+3', '#c8a46a'); say('Fortified with wood'); }

    function produce(t, dt) {
      if (!t.o) { return; }
      var per = t.k === 'C' ? 2.6 : t.k === 'T' ? 4 : 5; t.tm += dt;
      if (t.tm >= per) { t.tm = 0; var g = t.k === 'C' ? 2 : 1; t.n = Math.min(40, t.n + g); if (t.o === 1) { pop(t, '+' + g, '#9dfcc0'); } }
    }
    function ai(who, dt) {
      S.ai[who] -= dt;
      if (S.ai[who] <= 0) {
        S.ai[who] = R(9, 14); var best = null, bd = 1e9;
        S.T.forEach(function (t) { if (t.o !== who || t.n < 3) { return; } t.nb.forEach(function (n) { if (n.o === who) { return; } var gap = n.n - (t.n - 1); if (gap < 0 && (n.n < bd)) { bd = n.n; best = [t, n]; } }); });
        if (best) { attack(best[0], best[1]); }
        else { var inner = S.T.filter(function (t) { return t.o === who && t.n >= 4 && t.nb.every(function (n) { return n.o === who; }); })[0]; if (inner) { var fr = inner.nb.filter(function (n) { return n.nb.some(function (m) { return m.o !== who; }); })[0]; if (fr) { var mv = inner.n - 1; inner.n = 1; fr.n = Math.min(99, fr.n + mv); } } }
      }
    }
    function progress(cities) {
      if (!wp || !wp.length) { return; } var foe = S.T.filter(function (t) { return t.o > 1; }).length, mc = cities.filter(function (t) { return t.o === 1; }).length;
      var v = { conquest: 'Rival territories left: ' + foe, capital: 'Cities held: ' + mc + '/' + cities.length + (mc === cities.length ? ' (hold ' + Math.max(0, Math.ceil(20 - S.holdT)) + 's)' : '') };
      wp.forEach(function (n) { n.textContent = v[n.getAttribute('data-v')]; });
    }
    function update(dt) {
      S.t += dt; S.msgT = Math.max(0, S.msgT - dt);
      S.puffs.forEach(function (q) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .92; q.vy *= .92; }); S.puffs = S.puffs.filter(function (q) { return q.t < q.life; });
      S.pop.forEach(function (p) { p.t += dt; p.y -= 14 * dt; }); S.pop = S.pop.filter(function (p) { return p.t < 1.2; });
      S.T.forEach(function (t) { t.fl = Math.max(0, t.fl - dt); });
      S.armies.forEach(function (a) { a.k += dt; if (a.k >= a.dur && !a.done) { a.done = true; arrive(a); } }); S.armies = S.armies.filter(function (a) { return !a.done; });
      if (S.phase !== 'play') { return; }
      S.T.forEach(function (t) { produce(t, dt); });
      ai(2, dt); ai(3, dt);
      var cities = S.T.filter(function (t) { return t.k === 'C'; }), both = cities.length && cities.every(function (t) { return t.o === 1; }); S.holdT = both ? S.holdT + dt : Math.max(0, S.holdT - dt * 2);
      S.advT -= dt; if (S.advT <= 0) { S.advT = .4; S.adv = advise(); progress(cities); }
      if (S.holdT >= 20) { end(true, 'capital'); return; }
      S.check -= dt; if (S.check <= 0) { S.check = .5; var mine = 0, foes = 0; S.T.forEach(function (t) { if (t.o === 1) { mine++; } else if (t.o) { foes++; } }); if (!mine) { end(false); } else if (!foes) { end(true, 'conquest'); } }
      if (sel && sel.o !== 1) { sel = null; }
      if (fbtn) { fbtn.disabled = !(sel && sel.o === 1 && S.wood >= 3); } if (ab) { ab.disabled = !(sel && sel.o === 1 && S.metal >= 2 && !sel.armed); }
    }

    /* ---------- advisor: suggested targets ---------- */
    var VAL = { C: 5, M: 3, T: 3, J: 2, F: 2, R: 2 };
    function advise() {
      var out = [], used = [], mineT = S.T.filter(function (t) { return t.o === 1; }), cand = [];
      mineT.forEach(function (t) { if (t.n < 3) { return; } t.nb.forEach(function (n) { if (n.o === 1) { return; } var edge = (t.n - 1) - n.n; if (edge >= 1) { cand.push({ kind: 'atk', from: t, to: n, score: edge + VAL[n.k] + (n.o ? 1 : 0), txt: 'Attack the ' + NAME[n.k] + ' (' + n.n + ') from ' + (t.n - 1) + ' soldiers' }); } }); });
      cand.sort(function (a, b) { return b.score - a.score; });
      if (!cand.length) { var bt = null; mineT.forEach(function (t) { if (t.n >= 3) { t.nb.forEach(function (n) { if (n.o !== 1 && (!bt || n.n < bt.to.n)) { bt = { kind: 'atk', from: t, to: n, score: 0, txt: 'Grow first: soldiers appear every few seconds' }; } }); } }); if (bt) { cand.push(bt); } }
      if (cand[0]) { out.push(cand[0]); used.push(cand[0].to); }
      return out.slice(0, 1);
    }
    function arrow(x0, y0, x1, y1, col, label) {
      var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, sx = x0 + ux * 18, sy = y0 + uy * 18, ex = x1 - ux * 20, ey = y1 - uy * 20, mx = (sx + ex) / 2 - uy * 12, my = (sy + ey) / 2 + ux * 12;
      c.save(); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = INK; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.lineWidth = 4; c.strokeStyle = col; c.setLineDash([7, 5]); c.lineDashOffset = -S.t * 22; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); c.setLineDash([]);
      var ang = Math.atan2(ey - my, ex - mx), pu = 1 + Math.sin(S.t * 8) * .12; c.translate(ex, ey); c.rotate(ang); c.scale(pu, pu); c.beginPath(); c.moveTo(11, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore();
      txt(c, label, mx, my - 4, 8, col);
    }
    function drawAdvice() {
      if (!hintsOn || S.phase !== 'play') { return; }
      S.adv.forEach(function (a) {
        if (false) { var bob = Math.sin(S.t * 6) * 4, x = a.to.cx, y = a.to.cy - 30 + bob; c.save(); c.lineWidth = 2; c.strokeStyle = INK; c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(x, y + 16); c.lineTo(x - 11, y - 4); c.lineTo(x - 4, y - 4); c.lineTo(x - 4, y - 14); c.lineTo(x + 4, y - 14); c.lineTo(x + 4, y - 4); c.lineTo(x + 11, y - 4); c.closePath(); c.fill(); c.stroke(); c.restore(); txt(c, 'FIRE HERE', x, y - 18, 8, '#ffcf8a'); }
        else { arrow(a.from.cx, a.from.cy, a.to.cx, a.to.cy, a.kind === 'atk' ? '#7dff9a' : '#7cc8ea', a.kind === 'atk' ? 'ATTACK' : 'TAKE'); }
      });
    }
    function drawArmies() {
      S.armies.forEach(function (a) {
        var k = Math.min(1, a.k / a.dur), e = k * k * (3 - 2 * k), x = a.f.cx + (a.t.cx - a.f.cx) * e, y = a.f.cy + (a.t.cy - a.f.cy) * e, ang = Math.atan2(a.t.cy - a.f.cy, a.t.cx - a.f.cx), px = -Math.sin(ang), py = Math.cos(ang), cnt = Math.min(8, Math.max(2, Math.ceil(a.n / 2)));
        c.save(); c.globalAlpha = .35; c.setLineDash([3, 4]); c.lineWidth = 2; c.strokeStyle = COL[a.o]; c.beginPath(); c.moveTo(a.f.cx, a.f.cy); c.lineTo(a.t.cx, a.t.cy); c.stroke(); c.setLineDash([]); c.restore();
        for (var i = 0; i < cnt; i++) { var row = Math.floor(i / 2), side = i % 2 ? 1 : -1, ox = px * side * 5 - Math.cos(ang) * row * 7, oy = py * side * 5 - Math.sin(ang) * row * 7, bob = Math.abs(Math.sin(S.t * 10 + i + a.seed)) * 2.2, sx = x + ox, sy = y + oy - bob;
          c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(sx, sy + bob + 6, 3.2, 1.4, 0, 0, 6.2832); c.fill();
          c.fillStyle = COL[a.o]; c.fillRect(sx - 2.4, sy - 1, 4.8, 6); c.lineWidth = 1; c.strokeStyle = INK; c.strokeRect(sx - 2.4, sy - 1, 4.8, 6);
          c.beginPath(); c.arc(sx, sy - 3.2, 2.5, 0, 6.2832); c.fillStyle = '#f2c9a0'; c.fill(); c.stroke();
          c.beginPath(); c.moveTo(sx + 3.4, sy + 4); c.lineTo(sx + 3.4, sy - 8); c.strokeStyle = a.armed ? '#fff' : '#6b4a2a'; c.lineWidth = 1.2; c.stroke(); }
        c.beginPath(); c.arc(x, y - 17, 8, 0, 6.2832); c.fillStyle = COL[a.o]; c.fill(); c.lineWidth = 1.6; c.strokeStyle = a.armed ? '#fff' : INK; c.stroke(); txt(c, String(a.n), x, y - 13.5, 9, '#fff');
      });
    }
    /* ---------- drawing ---------- */
    function terrain(t) {
      var x = 0, y = 0, w = 72, h = 54, ph = S.t;
      c.save(); ppath(t); c.clip(); c.translate(t.x, t.y); c.scale(TW / 72, TH / 54);
      var base = { R: '#7cc8ea', M: '#a8a090', F: '#e3cf6a', J: '#4aa862', C: '#cfc4b0', T: '#e0d2b0' }[t.k]; c.fillStyle = base; c.fillRect(-16, -16, w + 32, h + 32);
      c.strokeStyle = INK; c.lineWidth = 1.4;
      if (t.k === 'R') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; for (var i = 0; i < 3; i++) { c.beginPath(); for (var q = 0; q <= w; q += 6) { var yy = y + 14 + i * 13 + Math.sin(q * .18 + ph * 2 + i) * 2.5; if (q) { c.lineTo(x + q, yy); } else { c.moveTo(x + q, yy); } } c.stroke(); } }
      else if (t.k === 'M') { c.fillStyle = '#6c7283'; c.beginPath(); c.moveTo(x + 4, y + 36); c.lineTo(x + 26, y + 10); c.lineTo(x + 46, y + 36); c.fill(); c.fillStyle = '#8b92a5'; c.beginPath(); c.moveTo(x + 30, y + 38); c.lineTo(x + 50, y + 14); c.lineTo(x + 70, y + 38); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 22, y + 15); c.lineTo(x + 26, y + 10); c.lineTo(x + 30, y + 15); c.fill(); c.fillStyle = '#1b1f33'; c.fillRect(x + 36, y + 30, 8, 8); c.strokeStyle = '#4a3a22'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 14, y + 44); c.lineTo(x + 24, y + 36); c.stroke(); }
      else if (t.k === 'F') { c.strokeStyle = '#6aa04a'; c.lineWidth = 3; for (var j = 0; j < 4; j++) { c.beginPath(); c.moveTo(x + 4, y + 12 + j * 10); c.lineTo(x + 46, y + 12 + j * 10); c.stroke(); } c.fillStyle = '#b3402a'; c.fillRect(x + 50, y + 14, 16, 14); c.fillStyle = '#7a2a1a'; c.beginPath(); c.moveTo(x + 48, y + 14); c.lineTo(x + 58, y + 6); c.lineTo(x + 68, y + 14); c.fill(); }
      else if (t.k === 'J') { [[14, 20, 9], [34, 14, 10], [54, 22, 9], [24, 36, 9], [46, 38, 10]].forEach(function (p) { c.fillStyle = '#2c7544'; c.beginPath(); c.arc(x + p[0], y + p[1] + Math.sin(ph * 2 + p[0]) * .8, p[2], 0, 6.2832); c.fill(); c.fillStyle = '#3f9a58'; c.beginPath(); c.arc(x + p[0] - 2, y + p[1] - 2, p[2] * .55, 0, 6.2832); c.fill(); }); }
      else if (t.k === 'C') { [[8, 18, 14, 26], [26, 8, 16, 36], [46, 14, 14, 30]].forEach(function (b) { c.fillStyle = '#8a7f6c'; c.fillRect(x + b[0], y + b[1] + 6, b[2], b[3]); c.fillStyle = SUN; for (var wy = 0; wy < 3; wy++) { c.fillRect(x + b[0] + 3, y + b[1] + 10 + wy * 9, 3, 3); c.fillRect(x + b[0] + b[2] - 6, y + b[1] + 10 + wy * 9, 3, 3); } }); }
      else { [[10, 20], [36, 16]].forEach(function (p) { c.fillStyle = '#c08a5a'; c.fillRect(x + p[0], y + p[1] + 8, 22, 14); c.fillStyle = '#a5402e'; c.beginPath(); c.moveTo(x + p[0] - 3, y + p[1] + 8); c.lineTo(x + p[0] + 11, y + p[1]); c.lineTo(x + p[0] + 25, y + p[1] + 8); c.fill(); c.fillStyle = INK; c.fillRect(x + p[0] + 9, y + p[1] + 14, 5, 8); }); }
      c.restore();
    }
    function render() {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3f86c8'); g.addColorStop(1, '#245a96'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.4; for (var i = 0; i < 10; i++) { var wx = ((i * 53 + S.t * 8) % 520) - 20, wy = 30 + (i * 37) % 230; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 8, wy - 3, wx + 16, wy); c.stroke(); }
      /* island: shallow water, foam and beach drawn from the territory outlines, so the land reads as one island */
      c.lineJoin = 'round';
      [[44, 'rgba(120,214,230,.30)'], [30, 'rgba(255,255,255,' + (.35 + Math.sin(S.t * 2) * .12) + ')'], [18, '#f0d9a0']].forEach(function (L) { c.lineWidth = L[0]; c.strokeStyle = L[1]; S.T.forEach(function (t) { ppath(t); c.stroke(); }); });
      c.lineWidth = 2; c.strokeStyle = '#c9ad6a'; S.T.forEach(function (t) { if (t.nb.length < 4) { ppath(t); c.stroke(); } });
      /* sea life */
      [[0, 14, 270], [1, 276, 34]].forEach(function (b2, i) { var bx = ((S.t * (10 + i * 5) + b2[1]) % (W + 60)) - 30, by = b2[2] + Math.sin(S.t * 2 + i) * 2; c.fillStyle = CREAM; c.beginPath(); c.moveTo(bx - 8, by); c.lineTo(bx + 8, by); c.lineTo(bx + 5, by + 5); c.lineTo(bx - 5, by + 5); c.closePath(); c.fill(); c.lineWidth = 1.4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by - 11); c.lineTo(bx + 7, by - 2); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke(); });
      S.T.forEach(function (t) { terrain(t); });
      S.T.forEach(function (t) {
        var live = sel && sel.o === 1 && t.o !== 1 && sel.nb.indexOf(t) > -1, mv = sel && sel.o === 1 && t.o === 1 && sel !== t && sel.nb.indexOf(t) > -1;
        if (t.o) { c.fillStyle = COL[t.o]; c.globalAlpha = t.o === 1 ? .34 : .28; ppath(t); c.fill(); c.globalAlpha = 1; }
        c.save(); ppath(t); c.clip(); c.lineWidth = t.o === 1 ? 9 : 6; c.strokeStyle = COL[t.o]; ppath(t); c.stroke();
        if (live || mv) { c.setLineDash([6, 4]); c.lineDashOffset = -S.t * 14; c.lineWidth = 3; c.strokeStyle = '#fff'; ppath(t); c.stroke(); c.setLineDash([]); }
        c.restore();
        c.lineWidth = 1.8; c.strokeStyle = 'rgba(27,31,51,.8)'; ppath(t); c.stroke();
        if (t === sel) { c.save(); c.shadowColor = SUN; c.shadowBlur = 8 + Math.sin(S.t * 6) * 4; c.lineWidth = 4; c.strokeStyle = SUN; ppath(t); c.stroke(); c.restore(); }
        if (t.fl > 0) { c.fillStyle = 'rgba(255,255,255,' + t.fl * 1.6 + ')'; ppath(t); c.fill(); }
        /* flag, name, soldier badge */
        var fx = t.x + 9, fy = t.y + 6; c.lineWidth = 1.6; c.strokeStyle = INK; c.beginPath(); c.moveTo(fx, fy + 15); c.lineTo(fx, fy); c.stroke(); c.beginPath(); c.moveTo(fx, fy); c.lineTo(fx + 13, fy + 3.5 + Math.sin(S.t * 5 + t.r + t.c) * 1); c.lineTo(fx, fy + 8); c.closePath(); c.fillStyle = COL[t.o]; c.fill(); c.stroke(); if (t.o === 1) { star(fx + 5, fy + 4, 2.6); }
        txt(c, NAME[t.k], t.x + TW - 4, t.y + 11, 7, '#fff', 'right'); if (t.armed) { c.save(); c.translate(t.x + 24, t.y + 10); c.rotate(.6); c.fillStyle = '#e8ecf5'; c.fillRect(-1, -8, 2.4, 14); c.fillStyle = '#c8a46a'; c.fillRect(-4, 4, 8, 2.4); c.lineWidth = 1; c.strokeStyle = INK; c.strokeRect(-1, -8, 2.4, 14); c.restore(); }
        if (t.o === 1) { c.beginPath(); c.arc(t.x + TW - 14, t.y + TH - 13, 14, 0, 6.2832); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); }
        c.beginPath(); c.arc(t.x + TW - 14, t.y + TH - 13, 11, 0, 6.2832); c.fillStyle = COL[t.o]; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); txt(c, String(t.n), t.x + TW - 14, t.y + TH - 9, 12, '#fff');
        if (live) { txt(c, 'ATTACK', t.cx - 6, t.cy + 4, 9, '#ff9a86'); } else if (mv) { txt(c, 'MOVE', t.cx - 6, t.cy + 4, 9, '#9dfcc0'); }
        if (t.o === 1) { var per = (t.k === 'C' ? 8 : t.k === 'T' ? 6 : 4), pr = clamp(t.tm / per, 0, 1), bw = TW - 36; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(t.x + 6, t.y + TH - 9, bw, 4); c.fillStyle = t.nd ? '#ff6b4a' : '#9dfcc0'; c.fillRect(t.x + 6, t.y + TH - 9, bw * pr, 4); if (t.nd) { txt(c, 'needs food + water', t.cx - 4, t.y + 26, 7, '#ff9a86'); } }
      });
      /* palms on the coast and a compass */
      [[0, 0], [0, 3], [1, 5], [3, 1], [3, 4], [2, 0]].forEach(function (pq) { var t = S.T.filter(function (u) { return u.r === pq[0] && u.c === pq[1]; })[0]; if (!t) { return; } var P0 = t.poly[0], px = P0.x - 3, py = P0.y - 2; c.strokeStyle = '#6b4a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py + 8); c.quadraticCurveTo(px + 2, py + 2, px + 1, py - 4); c.stroke(); c.strokeStyle = '#2e9a4a'; c.lineWidth = 2; for (var a2 = -2; a2 <= 2; a2++) { c.beginPath(); c.moveTo(px + 1, py - 4); c.quadraticCurveTo(px + 1 + a2 * 4, py - 9 + Math.abs(a2), px + 1 + a2 * 6, py - 3 + Math.abs(a2) * 2 + Math.sin(S.t * 3) * 1); c.stroke(); } });
      c.save(); c.translate(W - 30, H - 56); c.globalAlpha = .9; c.strokeStyle = CREAM; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 13, 0, 6.2832); c.stroke(); c.fillStyle = '#ff6b4a'; c.beginPath(); c.moveTo(0, -12); c.lineTo(4, 0); c.lineTo(-4, 0); c.closePath(); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.moveTo(0, 12); c.lineTo(4, 0); c.lineTo(-4, 0); c.closePath(); c.fill(); txt(c, 'N', 0, -16, 8, CREAM); c.restore();
      drawAdvice();
      /* aim */
      if (aim) { var f = aim.t, hv = aim.h; c.save(); c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(f.cx, f.cy); c.lineTo(aim.tx, aim.ty); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = hv && hv !== f ? (hv.o === 1 ? '#9dfcc0' : '#ff9a86') : '#fff'; c.setLineDash([6, 5]); c.lineDashOffset = -S.t * 20; c.beginPath(); c.moveTo(f.cx, f.cy); c.lineTo(aim.tx, aim.ty); c.stroke(); c.setLineDash([]); c.restore(); if (hv && hv !== f) { txt(c, hv.o === 1 ? 'MOVE HERE' : 'ATTACK', hv.cx, hv.cy - 14, 9, hv.o === 1 ? '#9dfcc0' : '#ff9a86'); } }
      drawArmies();
      S.puffs.forEach(function (q) { var kk = q.t / q.life; c.globalAlpha = 1 - kk; c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (1 + kk), 0, 6.2832); c.fill(); c.globalAlpha = 1; });
      S.pop.forEach(function (p) { c.globalAlpha = Math.min(1, 1.6 - p.t * 1.3); txt(c, p.s, p.x, p.y, 9, p.col); c.globalAlpha = 1; });
      /* hud */
      c.fillStyle = 'rgba(10,20,40,.78)'; c.fillRect(0, 0, W, 24);
      var mine = 0, r2 = 0, r3 = 0, sol = 0; S.T.forEach(function (t) { if (t.o === 1) { mine++; sol += t.n; } else if (t.o === 2) { r2++; } else if (t.o === 3) { r3++; } });
      var mines = S.T.filter(function (t) { return t.o === 1 && t.k === 'M'; }).length; [['SOLDIERS ' + sol, '#9dfcc0'], ['LAND ' + mine + '/' + S.T.length, '#e3cf6a'], [mines ? 'MINE BONUS +1' : 'NO MINE', '#cfd6e6']].forEach(function (r, i) { txt(c, r[0], 8 + i * 92, 16, 9, r[1], 'left'); });
      [[mine, 'YOU', 1, W - 112], [r2, 'RED', 2, W - 66], [r3, 'PUR', 3, W - 24]].forEach(function (q) { c.beginPath(); c.arc(q[3] - 20, 12, 5, 0, 6.2832); c.fillStyle = COL[q[2]]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); txt(c, q[1] + ' ' + q[0], q[3] + 14, 16, 9, '#fff', 'right'); });
      if (S.phase === 'play') { var hint = !sel ? '1. TAP your land (teal star flag), then a neighbour' : '2. TAP a glowing neighbour to send your soldiers'; if (hintsOn && S.adv[0] && !sel ) { hint = 'ADVISOR: ' + S.adv[0].txt + '  (tap the enemy to go)'; } c.fillStyle = 'rgba(10,20,40,.88)'; c.fillRect(0, H - 22, W, 22); txt(c, hint, W / 2, H - 7, 10, '#fff'); }
      if (S.msgT > 0) { c.globalAlpha = Math.min(1, S.msgT * 2); c.fillStyle = 'rgba(10,20,40,.88)'; var mw = Math.min(W - 20, S.msg.length * 6.4 + 24); rr(c, (W - mw) / 2, H - 46, mw, 18, 8); c.fill(); txt(c, S.msg, W / 2, H - 33, 10, '#ffd34a'); c.globalAlpha = 1; }
    }

    /* ---------- input ---------- */
    var down = null;
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function onDown(e) { if (S.phase !== 'play') { return; } var p = pos(e), t = tileAt(p.x, p.y); down = { x: p.x, y: p.y, t: t, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } }
    function onMove(e) {
      if (!down) { return; } var p = pos(e), d = Math.hypot(p.x - down.x, p.y - down.y);
      if (down.t && down.t.o === 1 && d > 14) { down.moved = true; var f = down.t, dx = p.x - f.cx, dy = p.y - f.cy, L = Math.min(110, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), rng = clamp(L * 2.0, 30, 210); aim = { t: f, tx: p.x, ty: p.y, h: tileAt(p.x, p.y), lx: f.cx - Math.cos(a) * rng, ly: f.cy - Math.sin(a) * rng }; }
    }
    function onUp(e) {
      if (!down) { return; } var d = down; down = null;
      if (aim) { var a = aim; aim = null; if (S.phase === 'play') { var tg = tileAt(down ? down.x : 0, 0) && null; var pe = pos(e), tt = tileAt(pe.x, pe.y); if (tt && tt !== a.t) { if (a.t.nb.indexOf(tt) < 0) { say('Not adjacent: pick a neighbouring territory'); } else { march(a.t, tt); sel = a.t; } } } return; }
      if (S.phase !== 'play') { return; } var p = pos(e), t = tileAt(p.x, p.y); if (!t) { sel = null; return; }
      if (!sel && t.o !== 1) { var from = null; t.nb.forEach(function (m) { if (m.o === 1 && m.n >= 2 && (!from || m.n > from.n)) { from = m; } }); if (from) { sel = from; march(from, t); return; } }
      if (!sel) { if (t.o === 1) { sel = t; } else { say('That is ' + (t.o ? (t.o === 2 ? 'Red' : 'Purple') : 'neutral') + ' territory (' + t.n + ' soldiers). Select one of yours first.'); } return; }
      if (t === sel) { sel = null; return; }
      if (sel.nb.indexOf(t) < 0) { if (t.o === 1) { sel = t; } else { say('Not adjacent: attack a neighbouring territory'); } return; }
      if (t.o === 1) { move(sel, t); } else { attack(sel, t); }
    }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', function () { down = null; aim = null; });
    if (fbtn) { fbtn.addEventListener('click', fortify); }
    if (hb) { hb.addEventListener('click', function () { hintsOn = !hintsOn; hb.textContent = 'Hints: ' + (hintsOn ? 'ON' : 'OFF'); hb.setAttribute('aria-pressed', hintsOn); }); }
    var hp = el.querySelector('[data-help]'); if (hp) { hp.addEventListener('click', function () { if (S.phase !== 'play') { return; } S.adv = advise(); var a0 = S.adv[0]; if (a0 && a0.from.n >= 2 && (a0.score > 0)) { sel = a0.from; march(a0.from, a0.to); } else { say('Wait a few seconds: your soldiers are still growing'); } }); }
    if (sb) { sb.addEventListener('click', function () { sendHalf = !sendHalf; sb.textContent = 'Send: ' + (sendHalf ? 'HALF' : 'ALL'); sb.setAttribute('aria-pressed', sendHalf); }); }
    if (ab) { ab.addEventListener('click', arm); }
    ready();
    root.IslandConquest._d = { S: function () { return S; }, begin: begin, attack: attack, armies: function () { return S.armies; }, march: march, sel: function (t) { sel = t; } };
    (function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); render(); } catch (e) { } raf = requestAnimationFrame(frame); })(0);
  }
  root.IslandConquest = { html: html, mount: mount };
})(typeof window !== 'undefined' ? window : globalThis);
