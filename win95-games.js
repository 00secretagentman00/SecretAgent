/* Windows 95 style Minesweeper and Solitaire for the Special Access Program desktop.
   W95Games.mine(el) and W95Games.sol(el) draw a game into el. Original code, classic rules. */
(function (root) {
  'use strict';
  var CSS = '.wg-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px}.wg-lcd{background:#000;color:#f00;font:700 16px "IBM Plex Mono",monospace;padding:1px 6px;min-width:44px;text-align:center;border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff}' +
    '.wg-b{background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 12px Tahoma,"IBM Plex Sans",sans-serif;padding:3px 8px;min-height:26px;cursor:pointer}.wg-b.on{border-color:#404040 #fff #fff #404040;background:#e0e0e0}' +
    '.ms{display:grid;grid-template-columns:repeat(9,24px);gap:0;width:max-content;margin:0 auto;border:3px solid #808080;border-right-color:#fff;border-bottom-color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation}.ms button{width:24px;height:24px;padding:0;margin:0;background:#c0c0c0;border:2px solid #fff;border-right-color:#808080;border-bottom-color:#808080;font:900 13px/1 "IBM Plex Mono",monospace;color:#000;cursor:pointer}.ms button.o{border:1px solid #808080;background:#c0c0c0;cursor:default}.ms button.x{background:#f44}.ms .n1{color:#00f}.ms .n2{color:#080}.ms .n3{color:#f00}.ms .n4{color:#008}.ms .n5{color:#800}.ms .n6{color:#088}.ms .n7{color:#000}.ms .n8{color:#808080}' +
    '.sol{width:max-content;margin:0 auto;background:#0a7a3a;padding:6px;border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff;user-select:none;-webkit-user-select:none;touch-action:manipulation}.sol-top,.sol-tab{display:grid;grid-template-columns:repeat(7,36px);gap:3px}.sol-top{margin-bottom:8px}.sol-tab{align-items:start}.sol-col{position:relative;width:36px;min-height:50px}.sol-slot{width:36px;height:50px;border:1px dashed rgba(255,255,255,.5);border-radius:3px;background:none;padding:0;color:#fff;font:700 10px sans-serif;cursor:pointer}' +
    '.sol-c{position:absolute;left:0;width:36px;height:50px;border:1px solid #000;border-radius:3px;background:#fff;color:#000;font:700 12px/1.1 "IBM Plex Sans",sans-serif;padding:2px 0 0 3px;text-align:left;cursor:pointer;box-sizing:border-box}.sol-c.red{color:#c00}.sol-c.dn{background:repeating-linear-gradient(45deg,#1a1aa8 0 3px,#4a4acc 3px 6px);color:transparent;cursor:default}.sol-c.sel{outline:3px solid #ffd34a;z-index:5}.sol-c.pos{position:relative;display:block}.wg-msg{font:700 12px Tahoma,sans-serif;margin:6px 0 0;text-align:center;min-height:16px}';
  function css() { if (document.getElementById('wg-css')) { return; } var s = document.createElement('style'); s.id = 'wg-css'; s.textContent = CSS; document.head.appendChild(s); }
  /* ---------------- Minesweeper: 9x9, 10 mines, first click is always safe ---------------- */
  function mine(el) {
    css(); var N = 9, M = 10, g, over, started, left, t0, timer, flagMode = 0;
    el.innerHTML = '<div class="wg-bar"><span class="wg-lcd" data-m>010</span><button type="button" class="wg-b" data-r aria-label="New game">:)</button><span class="wg-lcd" data-t>000</span></div><div class="ms" role="grid" aria-label="Minesweeper board"></div><div class="wg-bar" style="margin:6px 0 0"><button type="button" class="wg-b" data-f>Flag mode: off</button><span style="font:12px Tahoma,sans-serif">Right-click also flags</span></div><p class="wg-msg" role="status"></p>';
    var bd = el.querySelector('.ms'), lm = el.querySelector('[data-m]'), lt = el.querySelector('[data-t]'), face = el.querySelector('[data-r]'), msg = el.querySelector('.wg-msg'), fb = el.querySelector('[data-f]');
    function nb(i, fn) { var r = Math.floor(i / N), c = i % N; for (var a = -1; a <= 1; a++) { for (var b = -1; b <= 1; b++) { if (!a && !b) { continue; } var rr = r + a, cc = c + b; if (rr >= 0 && rr < N && cc >= 0 && cc < N) { fn(rr * N + cc); } } } }
    function pad(n) { return ('00' + Math.max(0, n)).slice(-3); }
    function reset() { clearInterval(timer); g = []; for (var i = 0; i < N * N; i++) { g.push({ m: 0, o: 0, f: 0, n: 0 }); } over = 0; started = 0; left = M; face.textContent = ':)'; msg.textContent = ''; lt.textContent = '000'; draw(); }
    function seed(safe) { var k = 0; while (k < M) { var i = Math.floor(Math.random() * N * N); if (g[i].m || i === safe) { continue; } g[i].m = 1; k++; } g.forEach(function (c, i) { nb(i, function (j) { if (g[j].m) { c.n++; } }); }); started = 1; t0 = Date.now(); timer = setInterval(function () { lt.textContent = pad(Math.floor((Date.now() - t0) / 1000)); }, 500); }
    function flood(i) { var st = [i]; while (st.length) { var k = st.pop(), c = g[k]; if (c.o || c.f) { continue; } c.o = 1; if (!c.n && !c.m) { nb(k, function (j) { if (!g[j].o) { st.push(j); } }); } } }
    function end(win) { over = 1; clearInterval(timer); face.textContent = win ? 'B)' : 'X('; msg.textContent = win ? 'You cleared the field!' : 'Boom! Press the face to try again.'; if (!win) { g.forEach(function (c) { if (c.m) { c.o = 1; } }); } draw(); }
    function act(i, flag) {
      if (over) { return; } var c = g[i];
      if (flag || flagMode) { if (!c.o) { c.f = c.f ? 0 : 1; left += c.f ? -1 : 1; } draw(); return; }
      if (c.f || c.o) { return; } if (!started) { seed(i); }
      if (c.m) { c.x = 1; end(0); return; } flood(i); draw();
      if (g.every(function (q) { return q.o || q.m; })) { end(1); }
    }
    function draw() {
      lm.textContent = pad(left);
      bd.innerHTML = g.map(function (c, i) { var cls = c.o ? 'o' + (c.m ? ' x' : c.n ? ' n' + c.n : '') : '', tx = c.o ? (c.m ? '*' : (c.n || '')) : (c.f ? '⚑' : ''); return '<button type="button" role="gridcell" class="' + cls + '" data-i="' + i + '" aria-label="' + (c.o ? (c.m ? 'mine' : c.n + ' nearby') : c.f ? 'flag' : 'hidden') + '">' + tx + '</button>'; }).join('');
    }
    bd.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) { act(+b.dataset.i, 0); } });
    bd.addEventListener('contextmenu', function (e) { var b = e.target.closest('button[data-i]'); if (b) { e.preventDefault(); act(+b.dataset.i, 1); } });
    face.addEventListener('click', reset); fb.addEventListener('click', function () { flagMode = !flagMode; fb.classList.toggle('on', !!flagMode); fb.textContent = 'Flag mode: ' + (flagMode ? 'on' : 'off'); });
    reset();
  }
  /* ---------------- Solitaire (Klondike, draw one): tap a card, then tap where it goes ---------------- */
  function sol(el) {
    css(); var SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], st, wa, fd, tb, sel, won;
    el.innerHTML = '<div class="wg-bar"><button type="button" class="wg-b" data-n>New game</button><span style="font:12px Tahoma,sans-serif">Tap a card, then tap where it goes. Tap it again to send it up.</span></div><div class="sol"></div><p class="wg-msg" role="status"></p>';
    var box = el.querySelector('.sol'), msg = el.querySelector('.wg-msg');
    function red(c) { return c.s === 1 || c.s === 2; }
    function deal() {
      var d = []; for (var s = 0; s < 4; s++) { for (var r = 1; r <= 13; r++) { d.push({ r: r, s: s, up: 0 }); } }
      for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; }
      tb = []; for (var c = 0; c < 7; c++) { tb.push([]); for (var k = 0; k <= c; k++) { var x = d.pop(); x.up = k === c ? 1 : 0; tb[c].push(x); } }
      st = d; wa = []; fd = [[], [], [], []]; sel = null; won = 0; msg.textContent = ''; draw();
    }
    function card(c, top, extra) { return '<button type="button" class="sol-c ' + (c.up ? (red(c) ? 'red' : '') : 'dn') + (extra || '') + '" style="top:' + top + 'px" ' + (c.up ? 'data-c="1"' : '') + ' aria-label="' + (c.up ? RK[c.r] + ' of ' + ['spades', 'hearts', 'diamonds', 'clubs'][c.s] : 'face-down card') + '">' + (c.up ? RK[c.r] + SU[c.s] : '') + '</button>'; }
    function isSel(a, i, k) { return sel && sel.a === a && sel.i === i && k >= sel.k; }
    function draw() {
      var top = '<div class="sol-top"><div class="sol-col" data-z="s">' + (st.length ? '<button type="button" class="sol-c dn pos" data-z="s" aria-label="Draw a card"></button>' : '<button type="button" class="sol-slot" data-z="s" aria-label="Turn the waste pile over">↻</button>') + '</div><div class="sol-col" data-z="w">' + (wa.length ? card(wa[wa.length - 1], 0, (isSel('w', 0, 0) ? ' sel' : '')).replace('class="sol-c', 'data-a="w" class="sol-c') : '') + '</div><div class="sol-col"></div>' +
        [0, 1, 2, 3].map(function (f) { var t = fd[f][fd[f].length - 1]; return '<div class="sol-col" data-z="f' + f + '">' + (t ? card(t, 0) : '<button type="button" class="sol-slot" data-z="f' + f + '" aria-label="Foundation">' + SU[f] + '</button>') + '</div>'; }).join('') + '</div>';
      var tab = '<div class="sol-tab">' + tb.map(function (col, i) { var y = 0, h = ''; col.forEach(function (c, k) { h += card(c, y, isSel('t', i, k) ? ' sel' : '').replace('class="sol-c', 'data-a="t" data-i="' + i + '" data-k="' + k + '" class="sol-c'); y += c.up ? 17 : 6; }); return '<div class="sol-col" data-z="t' + i + '" style="height:' + (y + 50) + 'px">' + h + '</div>'; }).join('') + '</div>';
      box.innerHTML = top + tab; if (won) { msg.textContent = 'You win! All 52 cards are up.'; }
    }
    function canTab(c, col) { if (!col.length) { return c.r === 13; } var t = col[col.length - 1]; return t.up && red(t) !== red(c) && t.r === c.r + 1; }
    function canFound(c, f) { var p = fd[f]; return p.length ? (p[p.length - 1].s === c.s && p[p.length - 1].r === c.r - 1) : c.r === 1; }
    function pick() { if (!sel) { return null; } if (sel.a === 'w') { return wa.slice(-1); } return tb[sel.i].slice(sel.k); }
    function take() { if (sel.a === 'w') { wa.pop(); } else { tb[sel.i].length = sel.k; var col = tb[sel.i]; if (col.length) { col[col.length - 1].up = 1; } } }
    function toFound(cs) { if (cs.length !== 1) { return false; } for (var f = 0; f < 4; f++) { if (canFound(cs[0], f)) { take(); fd[f].push(cs[0]); return true; } } return false; }
    function check() { if (fd.every(function (p) { return p.length === 13; })) { won = 1; } }
    box.addEventListener('click', function (e) {
      var z = e.target.closest('[data-z]'), a = e.target.closest('[data-a]'), zi = z && z.dataset.z;
      if (zi === 's') { if (st.length) { var c = st.pop(); c.up = 1; wa.push(c); } else { st = wa.reverse(); st.forEach(function (c) { c.up = 0; }); wa = []; } sel = null; draw(); return; }
      if (a && (!sel || (a.dataset.a === sel.a && +a.dataset.i === sel.i && +a.dataset.k === sel.k))) {
        var ns = { a: a.dataset.a, i: +(a.dataset.i || 0), k: +(a.dataset.k || 0) };
        if (sel) { var cs = pick(); if (toFound(cs)) { sel = null; check(); draw(); return; } sel = null; draw(); return; }
        if (ns.a === 't' && !tb[ns.i][ns.k].up) { return; } sel = ns; draw(); return;
      }
      if (!sel) { return; }
      var cs2 = pick(), ok = false;
      if (zi && zi[0] === 'f') { ok = toFound(cs2); }
      else if (zi && zi[0] === 't') { var j = +zi.slice(1); if (!(sel.a === 't' && sel.i === j) && canTab(cs2[0], tb[j])) { take(); cs2.forEach(function (c) { tb[j].push(c); }); ok = true; } }
      if (ok) { sel = null; check(); } else if (a) { sel = { a: a.dataset.a, i: +(a.dataset.i || 0), k: +(a.dataset.k || 0) }; if (sel.a === 't' && !tb[sel.i][sel.k].up) { sel = null; } } else { sel = null; }
      draw();
    });
    el.querySelector('[data-n]').addEventListener('click', deal); deal();
  }
  root.W95Games = { mine: mine, sol: sol };
})(window);
