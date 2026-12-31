/* AIRPORT DASH: print a ticket on the AIR-RES 2000 terminal (Flight info desk) and the game begins. Four stages against a boarding clock:
   1 run into the terminal (jump the carts and wet floors), 2 airport security (sort the tray, walk the scanner), 3 buy lunch within the wallet,
   4 run the concourse to the gate. Win and you can board the plane (the cockpit flight game). Original game. window.AirportDash = { open, print, html, mount }. */
(function (root) {
  'use strict';
  var W = 640, H = 400, GY = 322, TOTAL = 90;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Airport Dash', route: 'airportdash', blurb: 'Print your ticket on the AIR-RES 2000 terminal, then race through the airport: jump the carts, sort your tray at security, buy lunch within your budget and reach the gate before boarding closes.', icon: '' });
  var CSS = '.ad{position:fixed;inset:0;z-index:10060;display:flex;flex-direction:column;background:#07090b;color:#e8e6df;font:13px/1.35 "IBM Plex Mono","Courier New",monospace;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .35s}.ad.on{opacity:1}' +
    '.ad-top{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;background:#0e1114;border-bottom:1px solid #2a2e34;flex-wrap:wrap}.ad-top b{font:700 13px "IBM Plex Mono",monospace;letter-spacing:.06em;color:#9dff9d}.ad-clock.low{color:#ff8f86}' +
    '.ad-bars{display:flex;flex-direction:column;gap:6px;padding:8px 12px;background:#0b0d10;border-bottom:1px solid #2a2e34}.ad-bar{position:relative;height:18px;border-radius:9px;background:#23272d;overflow:hidden;border:1px solid #3a4048}.ad-bar i{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:9px}.ad-bar.t i{background:linear-gradient(#ff8f86,#c0392b)}.ad-bar.d i{background:linear-gradient(#9dff9d,#2e8b4a);width:0}.ad-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 10px "IBM Plex Mono",monospace;letter-spacing:.08em;color:#fff;text-shadow:0 1px 2px #000}.ad-bar em{position:absolute;top:-1px;width:14px;height:18px;margin-left:-7px;font-style:normal;font-size:12px;text-align:center;line-height:18px;z-index:2}.ad-exit{background:rgba(10,12,14,.78);color:#f3ebd3;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:8px 14px;min-height:40px;font:600 13px "IBM Plex Mono",monospace;cursor:pointer}.ad-exit:hover,.ad-exit:focus-visible{background:#a52a22;border-color:#fff;outline:none}' +
    '.ad-view{position:relative;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#000;overflow:hidden}.ad-box{position:relative;width:min(100%,calc((100vh - 310px) * 1.6));aspect-ratio:8/5;max-height:100%}.ad-box canvas{display:block;width:100%;height:100%}' +
    '.ad-box::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.09;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27><filter id=%27n%27><feTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27/></filter><rect width=%27160%27 height=%27160%27 filter=%27url(%23n)%27/></svg>")}' +
    '.ad-box::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at 78% 6%,rgba(255,244,210,.2),transparent 50%),radial-gradient(ellipse at 50% 55%,transparent 55%,rgba(5,8,20,.5))}' +
    '.ad-msg{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:3;width:min(94%,560px);text-align:center;background:rgba(8,10,12,.84);border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:8px 12px;font:600 14px/1.35 "IBM Plex Sans",sans-serif;color:#fff}.ad-msg.bad{border-color:#ff6b5e}.ad-msg small{display:block;font:500 11px "IBM Plex Mono",monospace;color:#9aa3ad;letter-spacing:.08em;text-transform:uppercase}' +
    '.ad-ctl{flex:0 0 auto;max-height:42vh;overflow:auto;background:linear-gradient(#262a30,#15181b);padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:10px;justify-content:center;align-items:stretch;flex-wrap:wrap}' +
    '.ad-b{background:#2a2e34;color:#f3ebd3;border:2px solid #555c66;border-radius:8px;padding:8px 14px;min-height:48px;min-width:96px;font:700 14px "IBM Plex Mono",monospace;cursor:pointer;touch-action:manipulation}.ad-b:hover,.ad-b:focus-visible{border-color:#fff;outline:none}.ad-b.go{background:#a52a22;border-color:#ff8f86;color:#fff}.ad-b.big{min-width:180px;min-height:56px;font-size:17px}.ad-b[aria-pressed="true"]{background:#2e8b4a;border-color:#7be39a}.ad-b[disabled]{opacity:.4;cursor:default}' +
    '.ad-food{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;width:100%;max-width:720px}.ad-food .ad-b{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;min-width:0}.ad-sw{width:44px;height:30px;border-radius:50% 50% 40% 40%;box-shadow:inset 0 -6px 8px rgba(0,0,0,.35),inset 0 4px 6px rgba(255,255,255,.35)}.ad-food small{font:500 11px "IBM Plex Mono",monospace;color:#aeb6bf}' +
    '.ad-info{width:100%;text-align:center;font:600 13px "IBM Plex Sans",sans-serif;color:#d9dde2}' +
    '.ad-end{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(6,9,14,.82);text-align:center;padding:16px;font:600 15px/1.4 "IBM Plex Sans",sans-serif;color:#fff}.ad-end h3{margin:0;font:700 24px "IBM Plex Mono",monospace;color:#9dff9d}.ad-end.bad h3{color:#ff8f86}.ad-end .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}' +
    '.ad-hit .ad-view{animation:adh .4s}@keyframes adh{30%{box-shadow:inset 0 0 90px rgba(255,60,40,.7)}}' +
    '.ad-ticket{position:fixed;z-index:10055;pointer-events:none;background:linear-gradient(#fbf5e3,#ece2c6);color:#1b1f33;font:600 11px/1.5 "Courier New",monospace;padding:10px 12px;border:1px solid #b9ab86;box-shadow:0 8px 18px rgba(0,0,0,.35);border-top:6px solid #c0392b;letter-spacing:.04em}.ad-ticket b{display:block;font-size:13px}.ad-ticket i{display:block;border-top:2px dashed #b9ab86;margin:6px 0}' +
    '.adp{max-width:760px}.adp .ad-b{display:inline-block}@media(prefers-reduced-motion:reduce){.ad-hit .ad-view{animation:none}}';
  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) { d.className = cls; } if (html != null) { d.innerHTML = html; } return d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lg(c, y0, y1, stops) { var g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  var FOOD = [
    { n: 'Coffee', p: 4, t: 'drink', c: '#6b4423' }, { n: 'Smoothie', p: 6, t: 'drink', c: '#e0457d' }, { n: 'Water', p: 3, t: 'drink', c: '#7ec8e3' }, { n: 'Cola', p: 4, t: 'drink', c: '#4a2a1f' },
    { n: 'Burger', p: 9, t: 'snack', c: '#c47a2c' }, { n: 'Pretzel', p: 5, t: 'snack', c: '#c88a3a' }, { n: 'Cookie', p: 3, t: 'snack', c: '#8a5a2b' }, { n: 'Sushi box', p: 11, t: 'snack', c: '#e06a5a' }];
  var TRAYI = [{ n: 'Laptop', to: 'tray' }, { n: 'Belt', to: 'tray' }, { n: 'Keys', to: 'tray' }, { n: 'Phone', to: 'tray' },
    { n: 'Water bottle', to: 'bin', why: 'Liquids over 3.4 oz (100 ml) are not allowed in a carry-on. Empty it and refill after security.' },
    { n: 'Steak knife', to: 'bin', why: 'Knives are not allowed in carry-on bags. In checked bags, wrap or sheathe them.' },
    { n: 'Long scissors', to: 'bin', why: 'Carry-on scissors must be under 4 inches from the pivot. Longer ones go in checked luggage.' },
    { n: 'Big shampoo', to: 'bin', why: 'Gels and liquids must be in 3.4 oz (100 ml) containers or smaller.' },
    { n: 'Soda can', to: 'bin', why: 'A full can is over 3.4 oz (100 ml). Buy a drink after the checkpoint.' },
    { n: 'Baseball bat', to: 'bin', why: 'Bats must go in checked baggage, not the cabin.' },
    { n: 'Fireworks', to: 'bin', why: 'TSA does not allow fireworks in carry-on or checked bags.' }];

  function open(opts) {
    opts = opts || {};
    if (document.querySelector('.ad')) { return; }
    if (!document.getElementById('ad-css')) { var st = el('style'); st.id = 'ad-css'; st.textContent = CSS; document.head.appendChild(st); }
    var prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    var ov = el('div', 'ad'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Airport Dash game');
    var top = el('div', 'ad-top'), stg = el('b', '', 'STAGE 1 OF 4'), clk = el('b', 'ad-clock', ''), wal = el('b', '', ''), exit = el('button', 'ad-exit', '&lsaquo; Return to the desk'); exit.type = 'button';
    top.appendChild(stg); top.appendChild(clk); top.appendChild(wal); top.appendChild(exit);
    var view = el('div', 'ad-view'), box = el('div', 'ad-box'), cv = el('canvas'), msg = el('div', 'ad-msg'); cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    box.appendChild(cv); box.appendChild(msg); view.appendChild(box);
    var ctl = el('div', 'ad-ctl');
    var bars = el('div', 'ad-bars'), tb = el('div', 'ad-bar t', '<i></i><span></span>'), db = el('div', 'ad-bar d', '<i></i><span></span><em>&#9654;</em>'); bars.appendChild(tb); bars.appendChild(db);
    ov.appendChild(top); ov.appendChild(bars); ov.appendChild(view); ov.appendChild(ctl); document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('on'); }); ov.tabIndex = -1; ov.style.outline = 'none'; ov.focus();
    var c = cv.getContext('2d'), raf = 0, last = 0, done = 0;
    var S = { st: 0, clock: TOTAL, pen: 0, t: 0, dist: 0, yo: 0, vy: 0, jump: 0, stumble: 0, obs: [], L: 0, fade: 1, sec: null, food: null, wallet: 15, spent: 0, bonus: 0 };

    if (opts.debug) { root.__adS = function () { return S; }; }
    function say(t, bad, title) { msg.className = 'ad-msg' + (bad ? ' bad' : ''); msg.innerHTML = '<small>' + (title || 'Stage ' + (S.st + 1)) + '</small>' + t; }
    function hit(n, m) { S.clock -= n; S.pen += n; ov.classList.remove('ad-hit'); void ov.offsetWidth; ov.classList.add('ad-hit'); say(m + ' (-' + n + ' seconds)', true, 'Oops'); }
    function btn(label, cls, fn) { var b = el('button', 'ad-b ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', fn); ctl.appendChild(b); return b; }
    function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

    /* ---------- stages ---------- */
    function mkObs(n, x0, gap) { var a = [], k, ty = ['cart', 'sign', 'bags']; for (k = 0; k < n; k++) { var t = ty[Math.floor(Math.random() * 3)], d = t === 'cart' ? [78, 38] : t === 'sign' ? [30, 44] : [40, 46]; a.push({ k: t, x: x0 + k * gap + Math.random() * 70, w: d[0], h: d[1], hit: 0 }); } return a; }
    function go(n) {
      if (n === 0 && window.Learn) { Learn.reset('airport'); }
      S.st = n; S.fade = 1; ctl.innerHTML = ''; stg.textContent = 'STAGE ' + (n + 1) + ' OF 4'; if (window.Learn) { setTimeout(function () { if (S.st === n) { Learn.note(ov, (n === 1 ? ['liquids', 'bat', 'fireworks', 'scissors', 'knife'][Math.floor(Math.random() * 5)] : '')); } }, 1800); }
      if (n === 0 || n === 3) {
        S.dist = 0; S.yo = 0; S.vy = 0; S.obs = n === 0 ? mkObs(5, 520, 430) : mkObs(7, 480, 380); S.L = n === 0 ? 2900 : 3500;
        say(n === 0 ? 'Get into the terminal! Jump the carts, bags and wet floor signs. Press SPACE, UP or tap JUMP.' : 'Last dash! Run the concourse to the gate and jump everything in your way.', false, n === 0 ? 'Stage 1: Enter the airport' : 'Stage 4: Reach the gate');
        var j = btn('JUMP', 'go big', function () { S.jump = 1; }); j.addEventListener('pointerdown', function (e) { e.preventDefault(); S.jump = 1; });
      } else if (n === 1) {
        var pool = TRAYI.slice(), items = []; var bad = pool.filter(function (i) { return i.to === 'bin'; }), ok = pool.filter(function (i) { return i.to === 'tray'; }); function pick(a) { return a.splice(Math.floor(Math.random() * a.length), 1)[0]; } items.push(pick(bad), pick(bad), pick(bad), pick(ok), pick(ok)); items.sort(function () { return Math.random() - .5; });
        S.sec = { items: items, i: 0, anim: 0, to: '', phase: 0, m: 0, dir: 1, hits: 0 };
        say('Security! Laptops, belts, keys and phones go in the TRAY. Banned items (liquids, knives, bats, fireworks) go in the BIN and stay behind.', false, 'Stage 2: Security');
        btn('TRAY: OK  (1)', 'go big', function () { sortItem('tray'); }); btn('BIN: BANNED  (2)', 'big', function () { sortItem('bin'); });
      } else if (n === 2) {
        var soldPool = FOOD.filter(function (x) { return x.n !== 'Sushi box'; }), sold = soldPool[Math.floor(Math.random() * soldPool.length)];
        S.food = { sel: {}, sold: sold.n }; S.spent = 0;
        say('Lunch time. Buy ONE drink and ONE snack and keep the total at or under $' + S.wallet + '. One item is sold out today.', false, 'Stage 3: Food court');
        var g = el('div', 'ad-food'), info = el('div', 'ad-info', ''); S.food.info = info; S.food.btns = [];
        FOOD.forEach(function (f) {
          var b = el('button', 'ad-b', '<span class="ad-sw" style="background:radial-gradient(circle at 35% 30%,#fff8,' + f.c + ' 55%,#000a)"></span>' + f.n + '<small>' + (f.n === sold.n ? 'SOLD OUT' : '$' + f.p + ' ' + f.t) + '</small>'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
          if (f.n === sold.n) { b.disabled = true; }
          b.addEventListener('click', function () { var sel = S.food.sel; if (sel[f.t] === f) { delete sel[f.t]; } else { sel[f.t] = f; } foodUI(); });
          g.appendChild(b); S.food.btns.push([b, f]);
        });
        ctl.appendChild(g); ctl.appendChild(info); S.food.pay = btn('PAY', 'go big', pay); foodUI();
      }
    }
    function foodUI() {
      var f = S.food, tot = 0; f.btns.forEach(function (p) { var on = f.sel[p[1].t] === p[1]; p[0].setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) { tot += p[1].p; } });
      f.info.textContent = 'Basket: ' + (f.sel.drink ? f.sel.drink.n : 'no drink') + ' + ' + (f.sel.snack ? f.sel.snack.n : 'no snack') + '   Total $' + tot + ' of $' + S.wallet; f.tot = tot;
    }
    function pay() {
      var f = S.food; if (!f.sel.drink || !f.sel.snack) { hit(2, 'You need one drink and one snack.'); return; }
      if (f.tot > S.wallet) { hit(2, 'Over budget by $' + (f.tot - S.wallet) + '. Pick something cheaper.'); return; }
      S.spent = f.tot; say('Paid $' + f.tot + '. Tasty. Now run for the gate!', false, 'Receipt'); S.bonus = Math.max(0, S.wallet - f.tot); setTimeout(function () { if (!done && S.st === 2) { go(3); } }, 700);
    }
    function sortItem(to) {
      var s = S.sec; if (!s || s.phase !== 0 || s.anim) { return; }
      var it = s.items[s.i]; if (it.to !== to) { hit(3, it.why ? it.n + ' is banned. ' + it.why : it.n + ' is allowed. It belongs in the TRAY.'); } else { say(it.why ? 'BANNED: ' + it.n + '. ' + it.why : it.n + ' is fine. It goes through the scanner.', false, 'Security'); }
      s.anim = .01; s.to = to;
    }
    function scanStop() {
      var s = S.sec; if (!s || s.phase !== 1) { return; }
      if (Math.abs(s.m - .5) < .12) { say('Scanner clear. Move along!', false, 'Security'); } else { hit(4, 'The scanner beeps. Quick pat-down.'); }
      s.phase = 2; s.wait = .8;
    }

    /* ---------- drawing ---------- */
    function person(x, y, t, air) {
      var sw = air ? .9 : Math.sin(t * 14) * .7;
      c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, GY + 3, 22 - S.yo * .06, 5, 0, 0, 7); c.fill(); c.restore();
      /* roller bag trailing on its handle */
      var bx = x - 52, by = y - 42; c.strokeStyle = '#9aa0aa'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 8, y - 50); c.lineTo(bx + 22, by - 6); c.stroke();
      var bg = c.createLinearGradient(bx, 0, bx + 26, 0); bg.addColorStop(0, '#6b7686'); bg.addColorStop(.5, '#9fabbb'); bg.addColorStop(1, '#5b6676'); c.fillStyle = bg; rr(c, bx, by, 26, 36, 4); c.fill(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#2a2e38'; c.beginPath(); c.arc(bx + 5, by + 38, 3, 0, 7); c.arc(bx + 21, by + 38, 3, 0, 7); c.fill();
      /* legs */
      c.lineCap = 'round'; c.strokeStyle = '#2b3248'; c.lineWidth = 7;
      [1, -1].forEach(function (d) { var a = sw * d; c.beginPath(); c.moveTo(x, y - 32); c.lineTo(x + a * 14, y - 16 + (air ? -6 : 0)); c.lineTo(x + a * 20, y - 2 - (air ? 10 : Math.max(0, -a) * 8)); c.stroke(); c.fillStyle = '#eceff4'; c.fillRect(x + a * 20 - 3, y - 4 - (air ? 10 : Math.max(0, -a) * 8), 11, 5); });
      /* torso, backpack, head */
      c.fillStyle = '#b8483f'; rr(c, x - 17, y - 66, 12, 28, 4); c.fill();
      var tg = c.createLinearGradient(x - 10, 0, x + 12, 0); tg.addColorStop(0, '#4a82bd'); tg.addColorStop(1, '#2a4d7a'); c.fillStyle = tg; rr(c, x - 11, y - 70, 24, 40, 7); c.fill();
      c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(x + 2, y - 79, 9, 0, 7); c.fill(); c.fillStyle = '#3a2a1e'; c.beginPath(); c.arc(x, y - 83, 9, Math.PI, 0); c.fill();
      c.strokeStyle = '#4a82bd'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 8, y - 62); c.lineTo(x + 8, y - 50); c.stroke();
    }
    function drawObs(o, sx) {
      c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; c.shadowOffsetY = 3;
      if (o.k === 'cart') { var g = lg(c, GY - 38, GY, [[0, '#9aa5b3'], [1, '#5f6a78']]); c.fillStyle = g; rr(c, sx, GY - 16, o.w, 10, 3); c.fill(); c.fillStyle = '#c0504d'; rr(c, sx + 6, GY - 38, 30, 22, 4); c.fill(); c.fillStyle = '#3f6a9c'; rr(c, sx + 38, GY - 32, 28, 16, 4); c.fill(); c.strokeStyle = '#7a8594'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx + o.w, GY - 16); c.lineTo(sx + o.w + 6, GY - 40); c.stroke(); c.fillStyle = '#222'; c.beginPath(); c.arc(sx + 12, GY - 4, 5, 0, 7); c.arc(sx + o.w - 12, GY - 4, 5, 0, 7); c.fill(); }
      else if (o.k === 'sign') { c.fillStyle = '#f2c230'; c.beginPath(); c.moveTo(sx + 15, GY - 44); c.lineTo(sx + 30, GY); c.lineTo(sx, GY); c.closePath(); c.fill(); c.fillStyle = '#1b1f33'; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('WET', sx + 15, GY - 18); c.fillText('FLOOR', sx + 15, GY - 9); }
      else { var g2 = lg(c, GY - 46, GY, [[0, '#d86a5a'], [1, '#8d3b30']]); c.fillStyle = g2; rr(c, sx, GY - 26, 40, 26, 4); c.fill(); c.fillStyle = lg(c, GY - 46, GY - 26, [[0, '#6aa3d8'], [1, '#33618f']]); rr(c, sx + 4, GY - 46, 30, 20, 4); c.fill(); }
      c.restore();
    }
    function drawRun(dt) {
      var out = S.st === 0, cam = S.dist - 150, i, x;
      if (out) {
        c.fillStyle = lg(c, 0, GY, [[0, '#f7d9a6'], [.45, '#b7d0e6'], [1, '#8fb3d4']]); c.fillRect(0, 0, W, H);
        var sg = c.createRadialGradient(520, 70, 4, 520, 70, 160); sg.addColorStop(0, 'rgba(255,248,214,.95)'); sg.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H);
        var fx = -(cam * .4) % 160; c.fillStyle = lg(c, 90, GY, [[0, '#cfd9e4'], [1, '#8c9db1']]); c.fillRect(0, 100, W, GY - 140);
        for (i = -1; i < 6; i++) { x = fx + i * 160; c.fillStyle = lg(c, 120, 260, [[0, 'rgba(150,200,240,.9)'], [.5, 'rgba(240,248,255,.9)'], [1, 'rgba(70,110,150,.9)']]); rr(c, x + 14, 124, 126, 110, 3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.stroke(); }
        c.fillStyle = '#39414f'; c.fillRect(0, 96, W, 14);
      } else {
        c.fillStyle = lg(c, 0, GY, [[0, '#262d3a'], [.3, '#4a5566'], [1, '#c9c3b4']]); c.fillRect(0, 0, W, H);
        var lx = -(cam * .6) % 140; for (i = -1; i < 6; i++) { x = lx + i * 140; var lgg = c.createLinearGradient(0, 0, 0, 40); lgg.addColorStop(0, '#fff'); lgg.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = lgg; c.fillRect(x + 20, 8, 90, 10); var gl = c.createRadialGradient(x + 65, 14, 2, x + 65, 14, 110); gl.addColorStop(0, 'rgba(255,244,214,.35)'); gl.addColorStop(1, 'rgba(255,244,214,0)'); c.fillStyle = gl; c.fillRect(x - 40, 0, 210, 190); }
        c.fillStyle = lg(c, 70, 250, [[0, '#7fb6e6'], [.7, '#dfeaf4'], [1, '#8b95a2']]); c.fillRect(0, 70, W, 170); var wx = -(cam * .25) % 200; for (i = -1; i < 5; i++) { x = wx + i * 200; c.fillStyle = '#eef2f6'; c.beginPath(); c.moveTo(x + 40, 200); c.lineTo(x + 150, 190); c.lineTo(x + 160, 196); c.lineTo(x + 50, 206); c.fill(); c.fillStyle = '#c9d3de'; c.fillRect(x + 90, 186, 30, 6); } c.fillStyle = '#2b3240'; for (i = -1; i < 6; i++) { c.fillRect(-(cam * .6) % 140 + i * 140 + 2, 70, 8, 170); }
      }
      /* floor */
      var fl = lg(c, GY - 4, H, out ? [[0, '#c9c4b8'], [1, '#8d8878']] : [[0, '#dcd6c6'], [.4, '#b8b2a2'], [1, '#8f8a7c']]); c.fillStyle = fl; c.fillRect(0, GY - 4, W, H - GY + 4);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, GY - 4, W, 3); var ft = -(cam) % 120; c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; for (i = -1; i < 7; i++) { c.beginPath(); c.moveTo(ft + i * 120, GY); c.lineTo(ft + i * 120 - 40, H); c.stroke(); }
      /* end: sliding doors or gate desk */
      var ex = S.L - cam;
      if (out) { var open = clamp(1 - (ex - S.dist + cam - 80) / 160, 0, 1); c.fillStyle = '#1c222c'; c.fillRect(ex - 10, 90, 150, GY - 90); c.fillStyle = lg(c, 100, GY, [[0, 'rgba(160,205,235,.85)'], [1, 'rgba(60,100,140,.85)']]); var dw = 55 * (1 - open); c.fillRect(ex, 104, dw + 6, GY - 108); c.fillRect(ex + 130 - dw, 104, dw + 6, GY - 108); c.fillStyle = '#ffe9a8'; c.fillRect(ex + 50, 112, 40, GY - 116 - 20 * 0); c.fillStyle = '#fff'; c.font = '700 14px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('DEPARTURES', ex + 65, 100); }
      else { c.fillStyle = lg(c, 150, GY, [[0, '#4b5667'], [1, '#2a303b']]); rr(c, ex, 190, 150, GY - 190, 6); c.fill(); c.fillStyle = '#0d1f33'; c.fillRect(ex + 20, 110, 110, 40); c.fillStyle = '#7dff9d'; c.font = '700 22px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('GATE B7', ex + 75, 140); c.fillStyle = '#3f9a58'; c.fillRect(ex + 50, 190, 50, 6); }
      S.obs.forEach(function (o) { drawObs(o, o.x - cam); });
      var air = S.yo > 2; person(150, GY - S.yo, S.t, air);
    }
    function drawSecurity(dt) {
      var s = S.sec, i; c.fillStyle = lg(c, 0, H, [[0, '#2b323d'], [.6, '#3a4350'], [1, '#161a20']]); c.fillRect(0, 0, W, H);
      var gl = c.createRadialGradient(320, 20, 4, 320, 20, 340); gl.addColorStop(0, 'rgba(210,230,255,.35)'); gl.addColorStop(1, 'rgba(210,230,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
      c.fillStyle = '#e9edf2'; c.font = '700 13px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.fillText('SECURITY CHECKPOINT', 18, 28);
      /* officer */
      c.fillStyle = '#222a38'; rr(c, 420, 110, 46, 80, 10); c.fill(); c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(443, 100, 14, 0, 7); c.fill(); c.fillStyle = '#16203a'; c.fillRect(428, 82, 30, 12); c.fillStyle = '#c8a24a'; c.fillRect(438, 86, 10, 4);
      /* scanner arch */
      var ag = c.createLinearGradient(480, 0, 620, 0); ag.addColorStop(0, '#9aa3b0'); ag.addColorStop(.5, '#cfd6e0'); ag.addColorStop(1, '#7d8794'); c.fillStyle = ag; rr(c, 484, 96, 132, 194, 14); c.fill(); c.fillStyle = '#10151c'; rr(c, 508, 122, 84, 168, 8); c.fill();
      var ok = s.phase === 2 && Math.abs(s.m - .5) < .12; c.fillStyle = s.phase === 2 ? (ok ? '#3ddc84' : '#ff5a4a') : '#f2c230'; c.beginPath(); c.arc(550, 110, 6, 0, 7); c.fill();
      /* belt */
      c.fillStyle = lg(c, 250, 330, [[0, '#454c58'], [1, '#1a1e25']]); c.beginPath(); c.moveTo(40, 258); c.lineTo(470, 258); c.lineTo(500, 330); c.lineTo(10, 330); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; for (i = 0; i < 12; i++) { var bx = ((i * 40 + S.t * 40) % 480); c.beginPath(); c.moveTo(bx, 260); c.lineTo(bx - 8, 328); c.stroke(); }
      /* trays */
      c.fillStyle = '#2f9bd0'; rr(c, 60, 336, 150, 44, 6); c.fill(); c.fillStyle = '#e9edf2'; c.font = '700 12px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('TRAY (OK)', 135, 363);
      c.fillStyle = '#d0463a'; rr(c, 260, 336, 150, 44, 6); c.fill(); c.fillStyle = '#fff'; c.fillText('BIN (BANNED)', 335, 363);
      if (s.phase === 0 && s.i < s.items.length) {
        var it = s.items[s.i], t = s.anim, ix = 235, iy = 244; if (t) { ix = 235 + (s.to === 'tray' ? -100 : 100) * Math.min(1, t * 3); iy = 244 + 120 * Math.min(1, t * 3); }
        c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; c.translate(ix, iy);
        if (it.n === 'Laptop') { c.fillStyle = lg(c, -20, 8, [[0, '#cfd6e0'], [1, '#7d8794']]); rr(c, -34, -22, 68, 28, 3); c.fill(); c.fillStyle = '#18324a'; c.fillRect(-29, -18, 58, 18); c.fillStyle = '#aeb6c2'; c.fillRect(-38, 6, 76, 5); }
        else if (it.n === 'Belt') { c.strokeStyle = '#6b4423'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, -6, 30, 14, 0, 0, 7); c.stroke(); c.fillStyle = '#c8a24a'; c.fillRect(24, -12, 12, 10); }
        else if (it.n === 'Keys') { c.strokeStyle = '#bfc7d2'; c.lineWidth = 4; c.beginPath(); c.arc(-12, -8, 10, 0, 7); c.stroke(); c.fillStyle = '#d9b84a'; [[2, -10], [14, -4], [24, -12]].forEach(function (k) { rr(c, k[0], k[1], 18, 7, 3); c.fill(); }); }
        else if (it.n === 'Phone') { c.fillStyle = '#10151c'; rr(c, -14, -34, 28, 52, 5); c.fill(); c.fillStyle = lg(c, -30, 12, [[0, '#4aa3e0'], [1, '#6b4ab8']]); rr(c, -11, -30, 22, 42, 3); c.fill(); }
        else if (it.n === 'Water bottle') { c.fillStyle = 'rgba(150,210,240,.85)'; rr(c, -12, -36, 24, 54, 8); c.fill(); c.fillStyle = '#2f6fb0'; c.fillRect(-6, -42, 12, 8); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-8, -28, 4, 36); }
        else if (it.n === 'Steak knife') { c.fillStyle = lg(c, -8, 8, [[0, '#eef2f6'], [1, '#8f99a6']]); c.beginPath(); c.moveTo(-38, -4); c.lineTo(10, -10); c.quadraticCurveTo(16, 0, 8, 6); c.lineTo(-38, 2); c.closePath(); c.fill(); c.fillStyle = '#4a2c17'; rr(c, 8, -9, 32, 14, 5); c.fill(); }
        else if (it.n === 'Long scissors') { c.strokeStyle = '#cfd6e0'; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, 8); c.lineTo(6, -28); c.moveTo(-6, 12); c.lineTo(24, -20); c.stroke(); c.fillStyle = '#d0463a'; rr(c, -30, 6, 14, 10, 4); c.fill(); rr(c, -12, 10, 14, 10, 4); c.fill(); }
        else if (it.n === 'Big shampoo') { c.fillStyle = lg(c, -16, 16, [[0, '#7fd6a8'], [1, '#2e8a62']]); rr(c, -16, -30, 32, 50, 9); c.fill(); c.fillStyle = '#fff'; rr(c, -11, -14, 22, 18, 3); c.fill(); c.fillStyle = '#2e8a62'; c.font = '700 8px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('16 OZ', 0, -2); c.fillStyle = '#e9edf2'; rr(c, -6, -40, 12, 11, 2); c.fill(); }
        else if (it.n === 'Soda can') { c.fillStyle = lg(c, -14, 14, [[0, '#ff6a5a'], [1, '#a31d14']]); rr(c, -14, -32, 28, 50, 5); c.fill(); c.fillStyle = '#d9dee4'; c.fillRect(-14, -34, 28, 4); c.fillRect(-14, 16, 28, 3); c.fillStyle = '#fff'; c.fillRect(-14, -14, 28, 10); }
        else if (it.n === 'Baseball bat') { c.fillStyle = lg(c, -6, 8, [[0, '#e2b26a'], [1, '#8a5a2b']]); c.beginPath(); c.moveTo(-42, 4); c.lineTo(30, -12); c.lineTo(30, -2); c.lineTo(-42, 8); c.closePath(); c.fill(); c.beginPath(); c.arc(-42, 6, 4, 0, 7); c.fill(); }
        else { c.fillStyle = '#d0463a'; rr(c, -8, -26, 16, 44, 3); c.fill(); c.fillStyle = '#f2c230'; c.fillRect(-8, -8, 16, 6); c.strokeStyle = '#6b4423'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -26); c.lineTo(5, -36); c.stroke(); c.fillStyle = '#ffb02e'; c.beginPath(); c.arc(6, -38, 4, 0, 7); c.fill(); }
        c.restore(); c.fillStyle = '#e9edf2'; c.font = '700 13px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(it.n.toUpperCase() + '  (' + (s.i + 1) + '/' + s.items.length + ')', 235, 292);
      }
      if (s.phase === 1) { c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(120, 150, 400, 96); c.fillStyle = '#fff'; c.font = '700 13px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('WALK THROUGH THE SCANNER: stop the marker in the green zone', 320, 172); c.fillStyle = '#2a2e34'; rr(c, 160, 190, 320, 24, 6); c.fill(); c.fillStyle = '#3ddc84'; c.fillRect(160 + 320 * .38, 190, 320 * .24, 24); c.fillStyle = '#fff'; c.fillRect(160 + 320 * s.m - 3, 184, 6, 36); }
      c.save(); person(110 + (s.phase === 2 ? 340 * Math.min(1, (S.sec.pw || 0)) : 0), 300, S.t, false); c.restore();
    }
    function drawFood() {
      c.fillStyle = lg(c, 0, H, [[0, '#3b2a1f'], [.5, '#6b4a31'], [1, '#1f1610']]); c.fillRect(0, 0, W, H);
      for (var i = 0; i < 6; i++) { var x = 60 + i * 105, gl = c.createRadialGradient(x, 30, 2, x, 30, 120); gl.addColorStop(0, 'rgba(255,214,140,.7)'); gl.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gl; c.fillRect(x - 120, 0, 240, 200); c.fillStyle = '#fff4d6'; c.beginPath(); c.arc(x, 26, 9, 0, 7); c.fill(); }
      c.fillStyle = lg(c, 150, 330, [[0, '#8a5a3a'], [1, '#3e2819']]); rr(c, 40, 190, 560, 130, 10); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(40, 190, 560, 6);
      c.fillStyle = '#ffd34a'; c.font = '700 20px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('FOOD COURT', 320, 120); c.fillStyle = '#fff'; c.font = '600 14px "IBM Plex Sans",sans-serif'; c.fillText('Wallet: $' + S.wallet + '   Pick one drink and one snack', 320, 150);
      var f = S.food; if (f) { [f.sel.drink, f.sel.snack].forEach(function (it, k) { if (!it) { return; } var g = c.createRadialGradient(250 + k * 140, 255, 4, 250 + k * 140, 255, 40); g.addColorStop(0, '#fff8'); g.addColorStop(.3, it.c); g.addColorStop(1, '#000a'); c.fillStyle = g; c.beginPath(); c.ellipse(250 + k * 140, 262, 40, 26, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 12px "IBM Plex Mono",monospace'; c.fillText(it.n + '  $' + it.p, 250 + k * 140, 304); }); }
      person(110, 330, S.t, false);
    }
    function draw(dt) {
      c.save(); c.clearRect(0, 0, W, H);
      if (S.st === 0 || S.st === 3) { drawRun(dt); } else if (S.st === 1) { drawSecurity(dt); } else { drawFood(); }
      if (S.stumble > 0) { c.fillStyle = 'rgba(255,60,40,' + (S.stumble * .3) + ')'; c.fillRect(0, 0, W, H); }
      if (S.fade > 0) { c.fillStyle = 'rgba(0,0,0,' + S.fade + ')'; c.fillRect(0, 0, W, H); }
      c.restore();
    }

    /* ---------- loop ---------- */
    function finish(ok) {
      if (done) { return; } done = 1;
      var d = el('div', 'ad-end' + (ok ? '' : ' bad'), '<h3>' + (ok ? 'You made the gate!' : 'Boarding closed') + '</h3><div>' + (ok ? 'Boarding pass scanned with ' + fmt(S.clock) + ' to spare. ' + (S.pen ? S.pen + ' seconds lost to mistakes. ' : 'Not a single mistake! ') + (S.bonus ? 'You even saved $' + S.bonus + ' on lunch.' : '') : 'The gate agent shut the door. Try again?') + '</div>');
      var r = el('div', 'row'), a = el('button', 'ad-b go big', ok ? 'Board the plane' : 'Try again'), b = el('button', 'ad-b', 'Play again'), x = el('button', 'ad-b', 'Return to the desk');
      [a, b, x].forEach(function (n) { n.type = 'button'; });
      if (ok) { r.appendChild(a); r.appendChild(b); } else { r.appendChild(a); }
      if (window.Learn) { var rc = Learn.recap('airport'); if (rc) { d.insertAdjacentHTML('beforeend', rc); } } r.appendChild(x); d.appendChild(r); box.appendChild(d); msg.style.display = 'none'; a.focus();
      var again = function () { close(); open({ onClose: opts.onClose }); };
      a.addEventListener('click', function () { if (ok && root.TakeoffGame) { close(); root.TakeoffGame.go({ back: '#airportdash' }); } else { again(); } });
      b.addEventListener('click', again); x.addEventListener('click', close);
    }
    function close() {
      done = 1; cancelAnimationFrame(raf); document.removeEventListener('keydown', key, true); if (ov.parentNode) { ov.parentNode.removeChild(ov); } document.body.style.overflow = prevOverflow;
      if (opts.onClose) { try { opts.onClose(); } catch (e) { } }
    }
    exit.addEventListener('click', close);
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === ' ' || e.key === 'ArrowUp') { if (S.st === 0 || S.st === 3) { e.preventDefault(); S.jump = 1; } else if (S.st === 1 && S.sec && S.sec.phase === 1) { e.preventDefault(); scanStop(); } }
      else if (S.st === 1 && e.key === '1') { sortItem('tray'); } else if (S.st === 1 && e.key === '2') { sortItem('bin'); }
    }
    document.addEventListener('keydown', key, true);
    function tick(ts) {
      raf = requestAnimationFrame(tick); var dt = Math.min(.05, last ? (ts - last) / 1000 : .016); last = ts; if (done && !S.fin) { draw(dt); return; }
      S.t += dt; if (S.fade > 0) { S.fade = Math.max(0, S.fade - dt * 2.2); } if (S.stumble > 0) { S.stumble = Math.max(0, S.stumble - dt * 2); }
      if (!done) { S.clock -= dt; }
      clk.textContent = 'BOARDING CLOSES ' + fmt(S.clock); clk.classList.toggle('low', S.clock < 20); wal.textContent = 'WALLET $' + S.wallet;
      var fr = S.st === 0 ? .25 * clamp(S.dist / S.L, 0, 1) : S.st === 1 ? .25 + .25 * clamp(((S.sec ? S.sec.i : 0) + (S.sec && S.sec.phase >= 1 ? 1 : 0) + (S.sec && S.sec.phase >= 3 ? 1 : 0)) / 7, 0, 1) : S.st === 2 ? (S.spent ? .7 : .5 + .2 * ((S.food && S.food.sel.drink ? .5 : 0) + (S.food && S.food.sel.snack ? .5 : 0)) * .6) : .7 + .3 * clamp(S.dist / S.L, 0, 1);
      S.frac = S.frac == null ? fr : S.frac + (fr - S.frac) * Math.min(1, dt * 6);
      tb.firstChild.style.width = clamp(S.clock / TOTAL * 100, 0, 100) + '%'; tb.lastChild.textContent = 'TIME LEFT ' + fmt(S.clock);
      db.firstChild.style.width = (S.frac * 100) + '%'; db.lastChild.style.left = (S.frac * 100) + '%'; db.children[1].textContent = 'DISTANCE TO GATE ' + Math.max(0, Math.round(800 * (1 - S.frac))) + ' m';
      if (!done && S.clock <= 0) { S.clock = 0; finish(false); }
      if (!done && (S.st === 0 || S.st === 3)) {
        var v = (S.st === 0 ? 250 : 285) * (S.stumble > 0 ? .55 : 1); S.dist += v * dt;
        if (S.jump && S.yo <= 0) { S.vy = 540; } S.jump = 0; if (S.yo > 0 || S.vy > 0) { S.vy -= 1500 * dt; S.yo = Math.max(0, S.yo + S.vy * dt); if (S.yo === 0) { S.vy = 0; } }
        S.obs.forEach(function (o) { if (!o.hit && S.dist + 8 > o.x && S.dist - 8 < o.x + o.w && S.yo < o.h - 8) { o.hit = 1; S.stumble = 1; (window.Learn && Learn.note(ov, o.k === 'sign' ? 'wet' : o.k === 'cart' ? 'cart' : 'bags')); hit(3, 'You crashed into a ' + (o.k === 'cart' ? 'luggage cart' : o.k === 'sign' ? 'wet floor sign' : 'pile of bags') + '!'); } });
        if (S.dist >= S.L) { if (S.st === 0) { say('Inside! Now through security.', false, 'Stage 1 done'); go(1); } else { finish(true); } }
      }
      if (!done && S.st === 1 && S.sec) {
        var s = S.sec;
        if (s.phase === 0 && s.anim) { s.anim += dt; if (s.anim > .4) { s.anim = 0; s.i++; if (s.i >= s.items.length) { s.phase = 1; s.m = 0; say('Walk through the scanner: press SPACE (or tap STOP) when the marker is in the green zone.', false, 'Stage 2: Security'); ctl.innerHTML = ''; var sb = btn('STOP', 'go big', scanStop); sb.addEventListener('pointerdown', function (e) { e.preventDefault(); }); } } }
        else if (s.phase === 1) { s.m += s.dir * dt * 1.05; if (s.m > 1) { s.m = 1; s.dir = -1; } if (s.m < 0) { s.m = 0; s.dir = 1; } }
        else if (s.phase === 2) { s.pw = (s.pw || 0) + dt * .9; s.wait -= dt; if (s.wait <= 0 && s.pw >= 1) { s.phase = 3; say('Through security. Time to eat!', false, 'Stage 2 done'); go(2); } }
      }
      draw(dt);
    }
    go(opts.startAt === 'security' ? 1 : 0); raf = requestAnimationFrame(tick);
    return { close: close };
  }

  /* the AIR-RES 2000 terminal prints the ticket: it slides out of the machine, then the game begins */
  function print(host, opts) {
    opts = opts || {};
    if (document.querySelector('.ad') || document.querySelector('.ad-ticket')) { return; }
    if (!document.getElementById('ad-css')) { var st = el('style'); st.id = 'ad-css'; st.textContent = CSS; document.head.appendChild(st); }
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var r = host && host.getBoundingClientRect ? host.getBoundingClientRect() : { left: window.innerWidth / 2 - 110, top: 120, width: 220, height: 80 };
    var w = Math.max(190, Math.min(230, r.width)), tk = el('div', 'ad-ticket', '<b>AIR-RES 2000 &middot; BOARDING PASS</b>HOME &rarr; PARADISE<br>GATE B7 &nbsp; SEAT 14A<br>BOARDING 10:45<i></i>Run! You have 90 seconds.');
    tk.style.cssText = 'left:' + clamp(r.left + r.width / 2 - w / 2, 8, window.innerWidth - w - 8) + 'px;top:' + (r.top + r.height + 4) + 'px;width:' + w + 'px';
    document.body.appendChild(tk);
    try { var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 90; g.gain.value = .03; o.connect(g); g.connect(ac.destination); o.start(); var q = 0, iv = setInterval(function () { o.frequency.value = 80 + (q++ % 4) * 22; }, 60); setTimeout(function () { clearInterval(iv); o.stop(); ac.close(); }, 1500); } catch (e) { }
    if (calm || !tk.animate) { setTimeout(go, 300); return; }
    tk.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-70px)', offset: 0 }, { clipPath: 'inset(0 0 0 0)', transform: 'translateY(0)', offset: 1 }], { duration: 1500, easing: 'steps(14,end)', fill: 'forwards' });
    setTimeout(go, 1900);
    function go() { open({ onClose: opts.onClose }); setTimeout(function () { if (tk.parentNode) { tk.parentNode.removeChild(tk); } }, 450); }
  }

  function html() {
    return '<section class="adp"><p><a href="#flights">&larr; Flight info desk</a></p><h1>Airport Dash</h1><p>On the Book a Flight terminal, price a flight from the past and press PRINT TICKET: the clock starts. Run into the terminal, clear security, buy lunch and race to the gate before boarding closes. Then board the plane and fly it.</p>' +
      '<p><a class="btn" href="#flight-book">Go to the AIR-RES 2000 terminal</a> <button type="button" class="btn alt" data-adprint>Print ticket now</button></p><ol><li>Stage 1: jump the carts, bags and wet floor signs (SPACE, UP or the JUMP button).</li><li>Stage 2: sort items into the TRAY or the BIN, then stop the scanner marker in the green.</li><li>Stage 3: buy one drink and one snack within your wallet.</li><li>Stage 4: run the concourse to the gate.</li></ol></section>';
  }
  function mount(k, host) {
    if (k !== 'airportdash' || !host) { return; }
    var b = host.querySelector('[data-adprint]'); if (b) { b.addEventListener('click', function () { print(b); }); }
  }
  root.AirportDash = { open: open, print: print, html: html, mount: mount };
})(window);
