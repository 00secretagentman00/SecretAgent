/* Island Exchange (route #conquest, unlocked by the gold coin): a quick stock-market game.
   Four island stocks, coins are the currency, you start with 10. Buy low, sell high. A headline hints at each
   price move a few seconds before it lands. Reach 20 coins of net worth before the clock runs out. */
(function (root) {
  'use strict';
  var INK = '#1b1f33', START = 10, GOAL = 20, TIME = 180, TICK = 1.5, HIST = 40;
  var STOCKS = [
    { id: 'FARM', name: 'Farm Co.', base: 6, col: '#e3cf6a', ico: '<path d="M6 30h36M10 22h28M14 14h20" stroke="#6aa04a" stroke-width="3" stroke-linecap="round"/><rect x="30" y="8" width="12" height="10" fill="#b3402a"/><path d="M28 8l8-6 8 6z" fill="#7a2a1a"/>' },
    { id: 'WATR', name: 'River Water', base: 5, col: '#7cc8ea', ico: '<path d="M4 14q6-6 12 0t12 0 12 0M4 24q6-6 12 0t12 0 12 0M4 34q6-6 12 0t12 0 12 0" fill="none" stroke="#2f6fb0" stroke-width="3" stroke-linecap="round"/>' },
    { id: 'WOOD', name: 'Jungle Timber', base: 8, col: '#7fd18f', ico: '<circle cx="14" cy="18" r="9" fill="#2c7544"/><circle cx="30" cy="14" r="10" fill="#3f9a58"/><circle cx="24" cy="28" r="9" fill="#2c7544"/><rect x="22" y="30" width="4" height="10" fill="#6b4a2a"/>' },
    { id: 'ORE', name: 'Mine Metals', base: 10, col: '#cfd6e6', ico: '<path d="M4 38l14-26 12 26z" fill="#6c7283"/><path d="M22 38l12-20 12 20z" fill="#8b92a5"/><path d="M15 17l3-5 3 5z" fill="#fff"/>' }
  ];
  var NEWS = [
    ['FARM', 1, 'Record harvest! Farm Co. expects big profits.'], ['FARM', -1, 'Drought hits the farms. Crops are failing.'],
    ['WATR', 1, 'New aqueduct deal puts River Water in demand.'], ['WATR', -1, 'River floods wash out the pumps.'],
    ['WOOD', 1, 'Shipyard orders tons of jungle timber.'], ['WOOD', -1, 'Storm flattens the timber camp.'],
    ['ORE', 1, 'Shiny new vein found at the mine!'], ['ORE', -1, 'Mine tunnel closes for repairs.']
  ];
  var CSS = '.ix-stage{position:relative;max-width:760px;border:3px solid ' + INK + ';background:#0f2a4a;color:#fff;padding:10px 10px 12px;font-family:"IBM Plex Sans",sans-serif}' +
    '.ix-hud{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;font:700 15px "IBM Plex Mono",monospace;margin-bottom:6px}.ix-hud b{color:#ffd34a}.ix-coin{display:inline-block;width:16px;height:16px;border-radius:50%;background:#ffd34a;border:2px solid #b8860b;vertical-align:-3px;margin-right:4px}' +
    '.ix-bar{height:10px;background:#183e66;border:2px solid #fff;border-radius:6px;overflow:hidden;margin:2px 0 8px}.ix-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3ddc84,#ffd34a);transition:width .3s}' +
    '.ix-news{min-height:44px;background:#1b1f33;border:2px solid #ffd34a;border-radius:6px;padding:6px 10px;font-size:14px;margin-bottom:8px;display:flex;align-items:center;gap:8px}.ix-news em{font:700 11px "IBM Plex Mono",monospace;background:#e5322d;color:#fff;padding:2px 6px;border-radius:3px;font-style:normal;flex:0 0 auto}' +
    '.ix-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}@media(min-width:620px){.ix-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
    '.ix-card{background:#fff8e6;color:' + INK + ';border:3px solid ' + INK + ';border-radius:8px;padding:8px;position:relative;min-width:0}.ix-card.hot{animation:ixh .5s ease 3}@keyframes ixh{50%{box-shadow:0 0 0 4px #ffd34a}}' +
    '.ix-top{display:flex;align-items:center;gap:6px}.ix-top svg{width:34px;height:34px;flex:0 0 auto;background:var(--c);border:2px solid ' + INK + ';border-radius:6px}.ix-top b{font:700 15px "IBM Plex Mono",monospace;display:block}.ix-top small{font-size:11px;opacity:.75;display:block;line-height:1.1}' +
    '.ix-px{font:700 28px "IBM Plex Mono",monospace;margin:4px 0 0;display:flex;align-items:baseline;gap:6px}.ix-px span{font-size:13px}.ix-up{color:#1c8a4a}.ix-dn{color:#c9372c}' +
    '.ix-card canvas{width:100%;height:46px;display:block;background:#fff;border:1px solid #cfc4b0;border-radius:4px;margin:4px 0}' +
    '.ix-own{font-size:13px;margin:2px 0 6px}.ix-tag{position:absolute;top:6px;right:6px;font:700 10px "IBM Plex Mono",monospace;padding:2px 5px;border-radius:3px;color:#fff}.ix-tag.b{background:#1c8a4a}.ix-tag.s{background:#c9372c}' +
    '.ix-btns{display:flex;gap:6px}.ix-btns button{flex:1;min-height:42px;font:700 14px "IBM Plex Mono",monospace;border:2px solid ' + INK + ';border-radius:6px;cursor:pointer;background:#3ddc84;color:' + INK + '}.ix-btns button.sell{background:#ff8a7a}.ix-btns button[disabled]{opacity:.4;cursor:not-allowed}' +
    '.ix-ov{position:absolute;inset:0;background:rgba(15,42,74,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:16px}.ix-ov[hidden]{display:none}.ix-ov h2{margin:0;font:700 26px "IBM Plex Mono",monospace;color:#ffd34a}.ix-ov p{margin:0;max-width:440px;font-size:15px;line-height:1.45}' +
    '.ix-how{max-width:760px;border:2px solid ' + INK + ';background:#fff8e6;padding:6px 14px 10px;margin-top:10px}.ix-how h3{margin:4px 0;font-size:16px}.ix-how ol{margin:0;padding-left:20px;font-size:14px}.ix-how li{margin:4px 0}' +
    'main[data-view="conquest"] h1::after{content:"Bonus Level"}';
  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Island Exchange</h1><p class="sub">Four island stocks. Start with 10 coins and turn them into ' + GOAL + '. Buy low, sell high.</p>' +
      '<section class="ix"><div class="ix-stage"><div class="ix-hud"><span><i class="ix-coin"></i>Coins <b data-coins>10</b></span><span>Net worth <b data-net>10</b> / ' + GOAL + '</span><span>Time <b data-time>' + TIME + '</b></span></div>' +
      '<div class="ix-bar" aria-hidden="true"><i data-prog></i></div><div class="ix-news" role="status"><em>NEWS</em><span data-news>Markets open. Watch for headlines.</span></div><div class="ix-grid" data-grid></div>' +
      '<div class="ix-ov" data-ov></div></div>' +
      '<div class="ix-how"><h3>How to play</h3><ol><li><b>You start with 10 coins.</b> Coins are the money. Each stock has a price in coins.</li><li><b>Tap BUY</b> to buy one share, <b>tap SELL</b> to sell one. Shares you own add to your net worth.</li><li><b>Read the NEWS.</b> A headline shows which stock will rise or fall a few seconds later. Buy before good news and sell before bad news.</li><li><b>Green BUY? / red SELL?</b> tags show a stock that is cheap or expensive compared with its recent price.</li><li><b>Win</b> by reaching ' + GOAL + ' coins of net worth before the clock runs out.</li></ol></div></section>';
  }
  var raf = 0;
  function stop() { cancelAnimationFrame(raf); }
  function R(a, b) { return a + Math.random() * (b - a); }
  function mount(k, el) {
    stop(); if (k !== 'conquest') { return; }
    if (!document.getElementById('ix-css')) { var st = document.createElement('style'); st.id = 'ix-css'; st.textContent = CSS; document.head.appendChild(st); }
    var grid = el.querySelector('[data-grid]'), ov = el.querySelector('[data-ov]'); if (!grid) { return; }
    var coinsEl = el.querySelector('[data-coins]'), netEl = el.querySelector('[data-net]'), timeEl = el.querySelector('[data-time]'), progEl = el.querySelector('[data-prog]'), newsEl = el.querySelector('[data-news]');
    var S, cards = [];
    function fresh() { return { phase: 'ready', coins: START, t: 0, tk: 0, left: TIME, st: STOCKS.map(function (s) { return { pf: s.base, hist: [s.base], last: s.base, own: 0, push: 0, pushN: 0 }; }), ev: null, evT: R(4, 6) }; }
    function px(i) { return Math.max(1, Math.min(30, Math.round(S.st[i].pf))); }
    function net() { var n = S.coins; S.st.forEach(function (s, i) { n += s.own * px(i); }); return n; }
    function build() {
      grid.innerHTML = ''; cards = STOCKS.map(function (s, i) {
        var d = document.createElement('div'); d.className = 'ix-card'; d.style.setProperty('--c', s.col);
        d.innerHTML = '<span class="ix-tag" hidden></span><div class="ix-top"><svg viewBox="0 0 48 44" aria-hidden="true">' + s.ico + '</svg><div><b>' + s.id + '</b><small>' + s.name + '</small></div></div><div class="ix-px"><i class="ix-coin"></i><strong data-p>' + px(i) + '</strong><span data-d></span></div><canvas width="200" height="46" aria-hidden="true"></canvas><div class="ix-own">You own <b data-o>0</b></div><div class="ix-btns"><button type="button" class="buy">BUY</button><button type="button" class="sell">SELL</button></div>';
        grid.appendChild(d);
        d.querySelector('.buy').addEventListener('click', function () { trade(i, 1); }); d.querySelector('.sell').addEventListener('click', function () { trade(i, -1); });
        return { d: d, p: d.querySelector('[data-p]'), dl: d.querySelector('[data-d]'), o: d.querySelector('[data-o]'), cv: d.querySelector('canvas'), tag: d.querySelector('.ix-tag'), b: d.querySelector('.buy'), s: d.querySelector('.sell') };
      });
    }
    function trade(i, dir) {
      if (S.phase !== 'play') { return; } var p = px(i), s = S.st[i];
      if (dir > 0) { if (S.coins < p) { return; } S.coins -= p; s.own++; } else { if (s.own < 1) { return; } s.own--; S.coins += p; }
      paint(); check();
    }
    function spark(i) {
      var c = cards[i].cv, g = c.getContext('2d'), h = S.st[i].hist, w = c.width, ht = c.height; g.clearRect(0, 0, w, ht);
      var lo = Math.min.apply(null, h) - 1, hi = Math.max.apply(null, h) + 1; g.beginPath();
      h.forEach(function (v, n) { var x = n / (HIST - 1) * w, y = ht - (v - lo) / (hi - lo) * (ht - 6) - 3; if (n) { g.lineTo(x, y); } else { g.moveTo(x, y); } });
      var up = h[h.length - 1] >= h[0]; g.strokeStyle = up ? '#1c8a4a' : '#c9372c'; g.lineWidth = 2.5; g.stroke();
    }
    function paint() {
      coinsEl.textContent = S.coins; var n = net(); netEl.textContent = n; timeEl.textContent = Math.max(0, Math.ceil(S.left)); progEl.style.width = Math.min(100, Math.max(0, (n - 0) / GOAL * 100)) + '%';
      STOCKS.forEach(function (s, i) {
        var c = cards[i], p = px(i), st = S.st[i], diff = p - st.last, avg = st.hist.reduce(function (a, b) { return a + b; }, 0) / st.hist.length;
        c.p.textContent = p; c.dl.textContent = diff ? (diff > 0 ? '▲ +' : '▼ ') + diff : ''; c.dl.className = diff > 0 ? 'ix-up' : diff < 0 ? 'ix-dn' : ''; c.o.textContent = st.own;
        c.b.disabled = S.phase !== 'play' || S.coins < p; c.s.disabled = S.phase !== 'play' || st.own < 1;
        var cheap = p <= avg - 1.2 && st.hist.length > 5, dear = p >= avg + 1.2 && st.hist.length > 5; c.tag.hidden = !(cheap || dear); c.tag.className = 'ix-tag ' + (cheap ? 'b' : 's'); c.tag.textContent = cheap ? 'BUY?' : 'SELL?'; spark(i);
      });
    }
    function overlay(t, p, btn) { ov.hidden = false; ov.innerHTML = '<h2>' + t + '</h2><p>' + p + '</p>' + btn; var b = ov.querySelector('[data-go]'); if (b) { b.addEventListener('click', begin); } }
    function ready() { S = fresh(); build(); paint(); overlay('ISLAND EXCHANGE', 'Four island stocks. You have 10 coins. Buy a stock when it is cheap, sell it when it is dear, and watch the NEWS: it tells you what is about to move. Reach ' + GOAL + ' coins in ' + TIME + ' seconds.', '<button class="btn" type="button" data-go>START TRADING</button><a class="btn alt" href="#games">All games</a>'); }
    function begin() { S = fresh(); S.phase = 'play'; build(); ov.hidden = true; newsEl.textContent = 'Markets open. Watch for headlines.'; paint(); }
    function finish(win) { S.phase = win ? 'win' : 'lose'; paint(); overlay(win ? 'YOU MADE IT!' : 'TIME UP', win ? 'You turned 10 coins into ' + net() + '. Smart trading!' : 'You finished with ' + net() + ' coins. Buy right after good news and sell before bad news, then try again.', '<button class="btn" type="button" data-go>' + (win ? 'PLAY AGAIN' : 'TRY AGAIN') + '</button><a class="btn alt" href="#games">All games</a>'); }
    function check() { if (S.phase === 'play' && net() >= GOAL) { finish(true); } }
    function tick() {
      S.st.forEach(function (s, i) {
        var base = STOCKS[i].base, move = (base - s.pf) * .12 + R(-.8, .8); if (s.pushN > 0) { move += s.push; s.pushN--; }
        s.last = px(i); s.pf = Math.max(1, Math.min(30, s.pf + move)); s.hist.push(px(i)); if (s.hist.length > HIST) { s.hist.shift(); }
      });
      paint(); check();
    }
    function update(dt) {
      if (S.phase !== 'play') { return; }
      S.left -= dt; S.t += dt; S.tk += dt; S.evT -= dt;
      if (S.tk >= TICK) { S.tk = 0; tick(); }
      if (S.ev && (S.ev.delay -= dt) <= 0) { var e = S.ev; S.ev = null; var si = STOCKS.findIndex(function (s) { return s.id === e.id; }); S.st[si].push = e.dir * 1.7; S.st[si].pushN = 4; }
      if (S.evT <= 0) { S.evT = R(10, 14); var n = NEWS[Math.floor(Math.random() * NEWS.length)]; S.ev = { id: n[0], dir: n[1], delay: 3.5 }; newsEl.innerHTML = n[2] + ' <b>' + n[0] + (n[1] > 0 ? ' ▲' : ' ▼') + '</b>'; var ci = STOCKS.findIndex(function (s) { return s.id === n[0]; }); cards[ci].d.classList.remove('hot'); void cards[ci].d.offsetWidth; cards[ci].d.classList.add('hot'); }
      timeEl.textContent = Math.max(0, Math.ceil(S.left));
      if (S.left <= 0) { finish(net() >= GOAL); }
    }
    var last = 0;
    ready();
    root.Conquest._d = { S: function () { return S; }, begin: begin, trade: trade, net: net };
    (function frame(ts) { var dt = Math.min(.1, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(grid)) { stop(); return; } try { update(dt); } catch (e) { } raf = requestAnimationFrame(frame); })(0);
  }
  root.Conquest = { html: html, mount: mount };
})(window);
