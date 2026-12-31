/* Global Oligarchy (route #tycoon, launched by the gold coin in the arcade): a Monopoly-style property game played on a map of the world.
   Thirty squares make a world tour: buy cities, collect rent, build towers once you own a whole region, draw Intel cards, dodge Customs.
   You against two rival agents. Twenty rounds, or last agent standing. Net worth decides. */
(function (root) {
  'use strict';
  var INK = '#1b1f33', START_CASH = 1500, SALARY = 200, MAXR = 20, JAIL_FEE = 50, JAIL_AT = 8, GOTO_AT = 24, CX = 500, CY = 500, R = 470, LATMIN = -75, MAXLV = 3;
  var GROUPS = { na: ['North America', '#8b5a2b'], sa: ['South America', '#5bb8e8'], af: ['Africa', '#e8892a'], me: ['Middle East and India', '#e0457d'], eu: ['Europe', '#d9382c'], nr: ['The North', '#8a63d2'], as: ['Asia', '#3fae5a'], oc: ['The Pacific', '#2552c4'] };
  var SQ = [
    { k: 'start', n: 'Secret Agent HQ', c: 'HQ', lon: -77, lat: 38.9 },
    { k: 'prop', n: 'Chicago', c: 'CHI', g: 'na', p: 60, lon: -87.6, lat: 41.9 },
    { k: 'prop', n: 'Los Angeles', c: 'LAX', g: 'na', p: 60, lon: -118.2, lat: 34 },
    { k: 'prop', n: 'Mexico City', c: 'MEX', g: 'na', p: 80, lon: -99.1, lat: 19.4 },
    { k: 'intel', n: 'Intel: Panama', c: '?', lon: -79.5, lat: 9 },
    { k: 'prop', n: 'Lima', c: 'LIM', g: 'sa', p: 100, lon: -77, lat: -12 },
    { k: 'prop', n: 'Rio de Janeiro', c: 'RIO', g: 'sa', p: 110, lon: -43.2, lat: -22.9 },
    { k: 'prop', n: 'Buenos Aires', c: 'BUE', g: 'sa', p: 120, lon: -58.4, lat: -34.6 },
    { k: 'jail', n: 'Customs Hold', c: 'JAIL', lon: -5.7, lat: -15.9 },
    { k: 'prop', n: 'Lagos', c: 'LOS', g: 'af', p: 140, lon: 3.4, lat: 6.5 },
    { k: 'prop', n: 'Cape Town', c: 'CPT', g: 'af', p: 150, lon: 18.4, lat: -33.9 },
    { k: 'prop', n: 'Nairobi', c: 'NBO', g: 'af', p: 160, lon: 36.8, lat: -1.3 },
    { k: 'prop', n: 'Cairo', c: 'CAI', g: 'me', p: 170, lon: 31.2, lat: 30 },
    { k: 'intel', n: 'Intel: Gibraltar', c: '?', lon: -5.4, lat: 36.1 },
    { k: 'prop', n: 'Rome', c: 'ROM', g: 'eu', p: 200, lon: 12.5, lat: 41.9 },
    { k: 'prop', n: 'Paris', c: 'PAR', g: 'eu', p: 220, lon: 2.3, lat: 48.9 },
    { k: 'prop', n: 'London', c: 'LON', g: 'eu', p: 240, lon: -0.1, lat: 51.5 },
    { k: 'tax', n: 'Arctic Tax: Reykjavik', c: 'TAX', lon: -21.9, lat: 64.1 },
    { k: 'prop', n: 'Moscow', c: 'MOW', g: 'nr', p: 260, lon: 37.6, lat: 55.8 },
    { k: 'prop', n: 'Dubai', c: 'DXB', g: 'me', p: 190, lon: 55.3, lat: 25.2 },
    { k: 'prop', n: 'Mumbai', c: 'BOM', g: 'me', p: 180, lon: 72.9, lat: 19.1 },
    { k: 'free', n: 'Rest Stop: Maldives', c: 'REST', lon: 73.5, lat: 4.2 },
    { k: 'prop', n: 'Beijing', c: 'PEK', g: 'as', p: 280, lon: 116.4, lat: 39.9 },
    { k: 'prop', n: 'Tokyo', c: 'TYO', g: 'as', p: 300, lon: 139.7, lat: 35.7 },
    { k: 'goto', n: 'Audit: Go to Customs', c: 'AUD', lon: 121, lat: 14.6 },
    { k: 'prop', n: 'Singapore', c: 'SIN', g: 'as', p: 290, lon: 103.8, lat: 1.35 },
    { k: 'prop', n: 'Sydney', c: 'SYD', g: 'oc', p: 340, lon: 151.2, lat: -33.9 },
    { k: 'prop', n: 'Auckland', c: 'AKL', g: 'oc', p: 330, lon: 174.8, lat: -36.8 },
    { k: 'prop', n: 'Honolulu', c: 'HNL', g: 'oc', p: 360, lon: -157.9, lat: 21.3 },
    { k: 'prop', n: 'Anchorage', c: 'ANC', g: 'nr', p: 250, lon: -149.9, lat: 61.2 }
  ];
  var N = SQ.length;
  /* coarse outlines, longitude and latitude; drawn on a round map with the North Pole at the centre */
  var LAND = [
    ['na', [[-168, 65], [-156, 71], [-130, 70], [-110, 68], [-95, 70], [-85, 69], [-82, 63], [-93, 58], [-80, 52], [-78, 58], [-66, 60], [-60, 55], [-56, 50], [-66, 45], [-70, 42], [-75, 38], [-76, 35], [-81, 31], [-80, 26], [-83, 29], [-90, 30], [-97, 27], [-97, 22], [-92, 19], [-87, 21], [-88, 16], [-83, 10], [-78, 8], [-83, 8], [-92, 14], [-105, 20], [-110, 24], [-112, 29], [-117, 32], [-121, 35], [-124, 40], [-124, 47], [-130, 54], [-135, 58], [-146, 61], [-152, 59], [-158, 57], [-164, 55], [-160, 59], [-165, 62]]],
    ['sa', [[-77, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -6], [-39, -15], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-62, -40], [-65, -45], [-68, -52], [-72, -54], [-75, -48], [-73, -40], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 3]]],
    ['ice', [[-73, 78], [-60, 82], [-30, 83], [-20, 78], [-20, 70], [-43, 60], [-50, 64], [-55, 70], [-68, 76]]],
    ['eu', [[-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [10, 57], [5, 60], [5, 62], [14, 68], [25, 71], [40, 68], [45, 67], [60, 69], [70, 73], [80, 73], [100, 77], [112, 74], [130, 71], [150, 71], [170, 70], [180, 66], [165, 60], [155, 57], [143, 59], [135, 55], [140, 48], [130, 42], [127, 39], [129, 35], [125, 38], [122, 40], [121, 37], [122, 31], [120, 26], [110, 21], [106, 20], [108, 11], [104, 9], [100, 13], [100, 5], [103, 1], [98, 8], [97, 17], [92, 22], [88, 22], [80, 15], [77, 8], [73, 17], [72, 21], [67, 25], [57, 25], [56, 27], [50, 30], [48, 29], [52, 24], [56, 24], [59, 22], [52, 16], [43, 13], [39, 20], [35, 28], [34, 31], [36, 36], [30, 36], [27, 37], [26, 41], [20, 40], [19, 42], [13, 45], [12, 44], [16, 38], [10, 44], [3, 43], [-1, 37], [-5, 36]]],
    ['af', [[-17, 21], [-13, 28], [-6, 36], [10, 37], [11, 33], [20, 32], [32, 31], [35, 28], [38, 20], [43, 12], [51, 12], [46, 3], [40, -5], [40, -15], [35, -24], [32, -29], [26, -34], [19, -35], [15, -27], [12, -17], [13, -9], [9, -1], [9, 4], [-2, 5], [-8, 4], [-13, 8], [-17, 14]]],
    ['oc', [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [135, -34], [130, -31], [118, -35], [115, -34], [113, -26]]],
    ['eu', [[-5, 50], [1.5, 51], [1.7, 53], [-2, 56], [-3, 58.6], [-6, 57], [-5, 55], [-3, 53.5], [-4.5, 51.5]]],
    ['eu', [[-10, 52], [-6, 52], [-6, 55], [-9, 54]]],
    ['eu', [[-24, 64], [-18, 63.4], [-14, 64.5], [-16, 66], [-22, 66]]],
    ['as', [[130, 32], [131, 34], [135, 34.5], [140, 35], [141, 38], [142, 41], [141, 45], [144, 43], [140, 41], [139.5, 38], [136, 37], [133, 35.5], [130, 33.5]]],
    ['as', [[120, 18], [122, 18], [124, 13], [126, 8], [125, 6], [122, 8], [120, 14]]],
    ['as', [[95, 5], [98, 4], [104, -2], [106, -6], [102, -4], [98, 0]]],
    ['as', [[105, -6], [114, -7.5], [114, -8.5], [106, -7]]],
    ['as', [[109, 2], [114, 4], [118, 6], [119, 1], [116, -4], [110, -3]]],
    ['as', [[131, -1], [138, -2], [147, -6], [150, -10], [142, -9], [138, -8], [132, -4]]],
    ['oc', [[173, -35], [178, -38], [176, -41], [174, -39]]],
    ['oc', [[172, -41], [174, -42], [171, -46], [167, -46], [168, -44]]],
    ['af', [[49, -12], [50, -16], [47, -25], [44, -24], [44, -17]]],
    ['na', [[-85, 22], [-80, 23], [-74, 20], [-78, 20]]],
    ['na', [[-90, 72], [-75, 73], [-62, 67], [-67, 62], [-78, 64], [-88, 66]]]
  ];
  var COL = { na: ['#7fae5e', '#5f8f48'], sa: ['#5aa650', '#3d8a3c'], eu: ['#93b25e', '#6f9a48'], af: ['#c9b567', '#8fa24e'], oc: ['#c79a58', '#a9783c'], as: ['#8fb15a', '#6c9a45'], ice: ['#f4f9fc', '#cfe3ee'] };
  function proj(lon, lat) { var r = (90 - lat) / (90 - LATMIN) * R, a = lon * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }
  var POS = SQ.map(function (s) { return proj(s.lon, s.lat); });
  (function relax() {
    for (var it = 0; it < 120; it++) {
      for (var i = 0; i < N; i++) {
        for (var j = i + 1; j < N; j++) {
          var dx = POS[j][0] - POS[i][0], dy = POS[j][1] - POS[i][1], d = Math.hypot(dx, dy) || .01, m = 56;
          if (d < m) { var f = (m - d) / 2 / d; POS[i][0] -= dx * f; POS[i][1] -= dy * f; POS[j][0] += dx * f; POS[j][1] += dy * f; }
        }
      }
      POS.forEach(function (p) { var dx = p[0] - CX, dy = p[1] - CY, d = Math.hypot(dx, dy), mx = R - 58; if (d > mx) { p[0] = CX + dx * mx / d; p[1] = CY + dy * mx / d; } });
    }
  })();
  var PROJ = LAND.map(function (l) { return { k: l[0], pts: l[1].map(function (q) { return proj(q[0], q[1]); }) }; });
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function money(n) { return '$' + Math.round(n); }
  var CARDS = [
    ['An informant pays you $100.', function (p) { gain(p, 100); }],
    ['A surveillance bill arrives. Pay $50.', function (p) { charge(p, 50, null); }],
    ['Fast track: advance to Secret Agent HQ and collect $200.', function (p) { jumpTo(p, 0, true); }],
    ['Boat ride: move forward 3 squares.', function (p) { S.pendMove = 3; }],
    ['Customs raid! Go straight to Customs Hold.', function (p) { sendJail(p); }],
    ['Mission bonus: collect $50 from each rival.', function (p) { S.pl.forEach(function (o) { if (o !== p && !o.out) { charge(o, 50, p); } }); }],
    ['Tip-off: move back 2 squares.', function (p) { S.pendMove = -2; }],
    ['Tower inspection: pay $15 for every level you have built.', function (p) { var lv = 0; mine(p).forEach(function (i) { lv += S.own[i].lv; }); charge(p, 15 * lv, null); }],
    ['A fake passport pays off. Collect $75.', function (p) { gain(p, 75); }]
  ];
  var S = null;
  function mine(p) { var a = []; for (var i = 0; i < N; i++) { if (S.own[i] && S.own[i].o === S.pl.indexOf(p)) { a.push(i); } } return a; }
  function inGroup(g) { var a = []; for (var i = 0; i < N; i++) { if (SQ[i].g === g) { a.push(i); } } return a; }
  function hasSet(pid, g) { return inGroup(g).every(function (i) { return S.own[i] && S.own[i].o === pid; }); }
  function bcost(i) { return Math.round(SQ[i].p * .5 / 10) * 10; }
  function rentOf(i) { var s = SQ[i], o = S.own[i]; if (!o) { return 0; } var b = Math.max(2, Math.round(s.p * .1 / 2) * 2); if (o.lv > 0) { return b * [1, 3, 6, 10][o.lv]; } return hasSet(o.o, s.g) ? b * 2 : b; }
  function netWorth(p) { var t = p.cash; mine(p).forEach(function (i) { t += SQ[i].p + S.own[i].lv * bcost(i); }); return t; }
  function gain(p, a) { p.cash += a; }
  function bankrupt(p, cr) {
    p.out = 1; log(p.n + ' is bankrupt and out of the game.');
    mine(p).forEach(function (i) { if (cr) { S.own[i] = { o: S.pl.indexOf(cr), lv: 0 }; } else { delete S.own[i]; } });
    if (cr) { cr.cash += Math.max(0, p.cash); } p.cash = 0;
  }
  function raise(p, amt, cr) {
    while (p.cash < amt) {
      var ms = mine(p), built = ms.filter(function (i) { return S.own[i].lv > 0; });
      if (built.length) { var b = built[0]; S.own[b].lv--; p.cash += Math.round(bcost(b) / 2); log(p.n + ' sells a tower in ' + SQ[b].n + '.'); }
      else if (ms.length) { var c = ms.sort(function (a, b2) { return SQ[a].p - SQ[b2].p; })[0]; delete S.own[c]; p.cash += Math.round(SQ[c].p / 2); log(p.n + ' sells ' + SQ[c].n + ' back to the bank.'); }
      else { bankrupt(p, cr); return false; }
    }
    return true;
  }
  function charge(p, amt, to) { if (amt <= 0) { return; } if (raise(p, amt, to)) { p.cash -= amt; if (to) { to.cash += amt; } } else if (to) { /* bankrupt() already paid the creditor */ } }
  function log(t) { if (!S) { return; } S.log.push(t); if (S.log.length > 40) { S.log.shift(); } if (UI.log) { UI.log(); } }
  var COMS = [
    { id: 'oil', n: 'Oil', col: '#2b2f3a', ic: '#f2c744', d: 'M12 1.5C12 1.5 4.5 10 4.5 15a7.5 7.5 0 0 0 15 0C19.5 10 12 1.5 12 1.5ZM8.2 15.4a.9.9 0 0 1 1.7-.4 2.4 2.4 0 0 0 1.9 1.7.9.9 0 0 1-.3 1.8A4.3 4.3 0 0 1 8.2 15.4Z' },
    { id: 'gold', n: 'Gold', col: '#c9962b', ic: '#fff4c4', d: 'M1.5 19L5 11.5H19L22.5 19ZM7.5 10L9.5 5H14.5L16.5 10Z' },
    { id: 'wheat', n: 'Wheat', col: '#b9812e', ic: '#fff1c2', d: 'M11.3 10H12.7V23H11.3ZM12 .8C13.6 2.8 13.6 5.5 12 7.6C10.4 5.5 10.4 2.8 12 .8ZM12 9C8 9 6.4 6.2 6.4 3.6C10 4 12 6 12 9ZM12 9C16 9 17.6 6.2 17.6 3.6C14 4 12 6 12 9ZM12 15C8 15 6.4 12.2 6.4 9.6C10 10 12 12 12 15ZM12 15C16 15 17.6 12.2 17.6 9.6C14 10 12 12 12 15Z' },
    { id: 'coffee', n: 'Coffee', col: '#5a3a24', ic: '#e7c9a0', d: 'M12 1.5C18.5 1.5 20.5 9 17.5 16C14.5 22.5 7 22.5 6 15C5 8 8 1.5 12 1.5ZM12.4 4C10.2 9.5 14.4 14 11.6 20C14.2 15 10.4 9.6 12.4 4Z' },
    { id: 'copper', n: 'Copper', col: '#b4562a', ic: '#ffd2b0', d: 'M12 1.5A10.5 10.5 0 1 0 12.01 1.5ZM12 7.5A4.5 4.5 0 1 1 11.99 7.5Z' },
    { id: 'gas', n: 'Natural Gas', col: '#1f78c8', ic: '#e5f5ff', d: 'M12.5 1.5C13 6 19 9 19 15.2A7 7 0 0 1 5 15.2C5 11 8.5 10 8.8 5.8C10.6 7 11.8 5.2 12.5 1.5ZM12 21A3.3 3.3 0 0 1 8.7 17.7C8.7 15.4 10.8 14.6 11.4 12.2C13.4 13.8 15.3 15.4 15.3 17.7A3.3 3.3 0 0 1 12 21Z' }
  ];
  var P2D = {}; COMS.forEach(function (m) { try { P2D[m.id] = new Path2D(m.d); } catch (e) { } });
  function comIcon(m, sz) { return '<svg class="tk-ci" viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="' + m.col + '" stroke="#fff" stroke-width="1"/><g transform="translate(5 5) scale(.58)"><path d="' + m.d + '" fill="' + m.ic + '" fill-rule="evenodd"/></g></svg>'; }
  var UI = {}, TM = [], FAST = false;
  function later(fn, ms) { var t = setTimeout(function () { var i = TM.indexOf(t); if (i >= 0) { TM.splice(i, 1); } fn(); }, FAST ? 1 : ms); TM.push(t); return t; }
  function clearT() { TM.forEach(clearTimeout); TM = []; }
  function jumpTo(p, to, pay) { if (pay && to <= p.pos && p !== null) { gain(p, SALARY); log(p.n + ' passes HQ and collects ' + money(SALARY) + '.'); } p.pos = to; p.vx = POS[to][0]; p.vy = POS[to][1]; }
  function sendJail(p) { p.pos = JAIL_AT; p.vx = POS[JAIL_AT][0]; p.vy = POS[JAIL_AT][1]; p.jail = 3; S.again = false; S.dbl = 0; log(p.n + ' is held at Customs.'); }
  var PICK = 0;
  function newGame() {
    var rest = COMS.map(function (m, i) { return i; }).filter(function (i) { return i !== PICK; }), r1 = rest.splice(rnd(rest.length), 1)[0], r2 = rest[rnd(rest.length)];
    var names = [['You', COMS[PICK].col, 1, PICK], ['Agent Volkov', COMS[r1].col, 0, r1], ['Agent Chen', COMS[r2].col, 0, r2]];
    S = { pl: names.map(function (a) { return { n: a[0], col: a[1], h: a[2], com: a[3], cash: START_CASH, pos: 0, jail: 0, out: 0, vx: POS[0][0], vy: POS[0][1], hop: 0 }; }), own: {}, turn: 0, round: 1, phase: 'ready', dbl: 0, again: false, d: [1, 1], rolling: false, log: [], sel: 0, pendMove: 0, over: null };
  }
  function cur() { return S.pl[S.turn]; }
  function finish(why) {
    S.phase = 'over'; var ranked = S.pl.slice().sort(function (a, b) { return (b.out ? -1e9 : netWorth(b)) - (a.out ? -1e9 : netWorth(a)); });
    S.over = { why: why, ranked: ranked }; UI.all();
  }
  function startTurn() {
    if (S.phase === 'over') { return; }
    var alive = S.pl.filter(function (p) { return !p.out; });
    if (S.pl[0].out) { return finish('You went bankrupt.'); }
    if (alive.length === 1) { return finish('Last agent standing.'); }
    var p = cur(); if (p.out) { return endTurn(true); }
    if (p.jail > 0) { S.phase = 'jail'; UI.all(); if (!p.h) { later(function () { if (p.cash > 300) { S.pay = true; charge(p, JAIL_FEE, null); log(p.n + ' pays ' + money(JAIL_FEE) + ' to leave Customs.'); p.jail = 0; } roll(); }, 700); } return; }
    S.phase = 'roll'; UI.all(); if (!p.h) { later(function () { aiBuild(p); roll(); }, 600); }
  }
  function roll() {
    var p = cur(); if (S.rolling || S.phase === 'over') { return; } S.rolling = true; S.phase = 'moving'; UI.all();
    var d1 = 1 + rnd(6), d2 = 1 + rnd(6), n = 0;
    (function spin() { n++; S.d = [1 + rnd(6), 1 + rnd(6)]; UI.dice(true); if (n < 7) { later(spin, 70); } else { S.d = [d1, d2]; UI.dice(false); S.rolling = false; later(function () { afterRoll(p, d1, d2); }, 250); } })();
  }
  function afterRoll(p, d1, d2) {
    var dbl = d1 === d2; log(p.n + ' rolls ' + d1 + ' and ' + d2 + '.');
    if (p.jail > 0) {
      if (dbl) { p.jail = 0; log(p.n + ' rolled doubles and walks out of Customs.'); S.again = false; }
      else { p.jail--; if (p.jail > 0) { log(p.n + ' stays at Customs.'); return endTurn(); } charge(p, JAIL_FEE, null); log(p.n + ' pays ' + money(JAIL_FEE) + ' and leaves Customs.'); S.again = false; }
    } else if (dbl) { S.dbl++; if (S.dbl >= 3) { log(p.n + ' rolled three doubles. Customs!'); sendJail(p); return endTurn(); } S.again = true; } else { S.again = false; S.dbl = 0; }
    if (p.out) { return endTurn(); }
    move(p, d1 + d2, function () { land(p); });
  }
  function move(p, steps, done) {
    var dir = steps < 0 ? -1 : 1, left = Math.abs(steps);
    (function step() {
      if (left <= 0) { p.vx = POS[p.pos][0]; p.vy = POS[p.pos][1]; return done(); }
      var from = p.pos, to = (p.pos + dir + N) % N; left--; var t0 = null, dur = FAST ? 1 : 190, fx = POS[from][0], fy = POS[from][1], tx = POS[to][0], ty = POS[to][1];
      (function anim() { t0 = t0 || performance.now(); var k = Math.min(1, (performance.now() - t0) / dur); p.vx = fx + (tx - fx) * k; p.vy = fy + (ty - fy) * k; p.hop = Math.sin(k * Math.PI) * 14; if (k < 1 && !FAST) { requestAnimationFrame(anim); } else { p.pos = to; p.hop = 0; p.vx = tx; p.vy = ty; if (dir > 0 && to === 0) { gain(p, SALARY); log(p.n + ' passes HQ and collects ' + money(SALARY) + '.'); } S.sel = p.pos; UI.all(); later(step, 40); } })();
    })();
  }
  function land(p) {
    var i = p.pos, s = SQ[i], pid = S.pl.indexOf(p); S.sel = i;
    if (s.k === 'prop') {
      var o = S.own[i];
      if (!o) {
        if (p.h) { S.phase = 'buy'; UI.all(); return; }
        if (p.cash - s.p >= 150) { buy(p, i); } else { log(p.n + ' passes on ' + s.n + '.'); }
      } else if (o.o !== pid) {
        var ow = S.pl[o.o], r = rentOf(i); log(p.n + ' pays ' + money(r) + ' rent to ' + ow.n + ' for ' + s.n + '.'); charge(p, r, ow);
      }
    } else if (s.k === 'tax') { log(p.n + ' pays ' + money(100) + ' in Arctic tax.'); charge(p, 100, null); }
    else if (s.k === 'intel') { var c = CARDS[rnd(CARDS.length)]; log(p.n + ' draws an Intel card: ' + c[0]); S.card = c[0]; S.pendMove = 0; c[1](p); }
    else if (s.k === 'goto') { log(p.n + ' is audited. Go to Customs.'); sendJail(p); }
    else if (s.k === 'free') { log(p.n + ' takes a rest by the beach.'); }
    if (S.pendMove && !p.out && p.jail === 0) { var m = S.pendMove; S.pendMove = 0; S.card = null; return later(function () { move(p, m, function () { land(p); }); }, 500); }
    post(p);
  }
  function buy(p, i) { p.cash -= SQ[i].p; S.own[i] = { o: S.pl.indexOf(p), lv: 0 }; log(p.n + ' buys ' + SQ[i].n + ' for ' + money(SQ[i].p) + '.'); if (hasSet(S.pl.indexOf(p), SQ[i].g)) { log(p.n + ' now owns all of ' + GROUPS[SQ[i].g][0] + '. Rent doubles and towers can be built.'); } }
  function post(p) {
    if (p.out) { return endTurn(); }
    if (p.h) { S.phase = 'post'; UI.all(); return; }
    aiBuild(p); later(function () { endTurn(); }, 500);
  }
  function buildable(p) { var pid = S.pl.indexOf(p), a = []; mine(p).forEach(function (i) { var o = S.own[i]; if (o.lv < MAXLV && hasSet(pid, SQ[i].g) && p.cash >= bcost(i)) { a.push(i); } }); return a; }
  function build(p, i) { if (p.cash < bcost(i)) { return false; } p.cash -= bcost(i); S.own[i].lv++; log(p.n + ' builds a tower in ' + SQ[i].n + ' (level ' + S.own[i].lv + ').'); return true; }
  function aiBuild(p) { var n = 0; while (n < 2) { var b = buildable(p).filter(function (i) { return p.cash - bcost(i) >= 250; }).sort(function (a, c) { return S.own[a].lv - S.own[c].lv; }); if (!b.length) { break; } build(p, b[0]); n++; } }
  function endTurn(skipAgain) {
    if (S.phase === 'over') { return; }
    var p = cur();
    if (!skipAgain && S.again && !p.out && p.jail === 0) { S.again = false; log(p.n + ' rolled doubles and goes again.'); S.card = null; return startTurn(); }
    S.again = false; S.dbl = 0; S.card = null;
    S.turn = (S.turn + 1) % S.pl.length; if (S.turn === 0) { S.round++; if (S.round > MAXR) { return finish('Twenty rounds are up. Richest agent wins.'); } }
    startTurn();
  }
  /* ---------- drawing ---------- */
  function seeded(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function smooth(c, pts) { var n = pts.length, m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2]; c.beginPath(); c.moveTo(m0[0], m0[1]); for (var i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n]; c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } c.closePath(); }
  function base(W) {
    var cv = document.createElement('canvas'); cv.width = cv.height = W; var c = cv.getContext('2d'), k = W / 1000; c.scale(k, k);
    c.fillStyle = '#0b2238'; c.fillRect(0, 0, 1000, 1000);
    c.save(); c.beginPath(); c.arc(CX, CY, R, 0, 7); c.clip();
    var g = c.createRadialGradient(400, 360, 40, CX, CY, R); g.addColorStop(0, '#3a95c9'); g.addColorStop(.5, '#2478ad'); g.addColorStop(1, '#0f4472'); c.fillStyle = g; c.fillRect(0, 0, 1000, 1000);
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1.4;
    for (var la = -60; la <= 75; la += 15) { c.beginPath(); c.arc(CX, CY, (90 - la) / (90 - LATMIN) * R, 0, 7); c.stroke(); }
    for (var lo = 0; lo < 360; lo += 30) { var a = proj(lo, 90), b = proj(lo, LATMIN); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    var rn = seeded(7);
    PROJ.forEach(function (l) {
      c.save(); c.shadowColor = 'rgba(0,20,40,.55)'; c.shadowBlur = 16; c.shadowOffsetX = 5; c.shadowOffsetY = 8; smooth(c, l.pts); c.fillStyle = '#6b8f4a'; c.fill(); c.restore();
      c.save(); smooth(c, l.pts); c.strokeStyle = 'rgba(150,235,240,.30)'; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke(); c.restore();
    });
    PROJ.forEach(function (l) {
      var cc = COL[l.k], xs = l.pts.map(function (q) { return q[0]; }), ys = l.pts.map(function (q) { return q[1]; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
      var lg = c.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, cc[0]); lg.addColorStop(1, cc[1]);
      c.save(); smooth(c, l.pts); c.fillStyle = lg; c.fill(); c.clip();
      for (var i = 0; i < 260; i++) { c.fillStyle = rn() < .5 ? 'rgba(0,40,10,.09)' : 'rgba(255,255,220,.08)'; var x = x0 + rn() * (x1 - x0), y = y0 + rn() * (y1 - y0), r = 1 + rn() * 3.4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      if (l.k === 'af' || l.k === 'eu' || l.k === 'oc') { [[10, 24, 26, 9, '#d9c07a'], [45, 24, 8, 6, '#dcc27c'], [134, -25, 14, 8, '#cf9b5c'], [105, 41, 14, 4, '#d8c58a']].forEach(function (d) { var q = proj(d[0], d[1]); var gr = c.createRadialGradient(q[0], q[1], 2, q[0], q[1], d[2] * 3.2); gr.addColorStop(0, d[4] || d[4]); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.globalAlpha = .5; c.beginPath(); c.arc(q[0], q[1], d[2] * 3.2, 0, 7); c.fill(); c.globalAlpha = 1; }); }
      c.restore();
      c.save(); smooth(c, l.pts); c.strokeStyle = 'rgba(255,255,235,.55)'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.restore();
    });
    c.restore();
    /* outer bezel */
    var ig = c.createRadialGradient(CX, CY, R - 44, CX, CY, R); ig.addColorStop(0, '#1d3a57'); ig.addColorStop(.5, '#33577a'); ig.addColorStop(1, '#0f2237');
    c.save(); c.beginPath(); c.arc(CX, CY, R + 6, 0, Math.PI * 2); c.moveTo(CX + R - 36, CY); c.arc(CX, CY, R - 36, 0, Math.PI * 2, true); c.fillStyle = ig; c.shadowColor = 'rgba(0,10,30,.6)'; c.shadowBlur = 18; c.fill('evenodd'); c.restore();
    c.save(); c.beginPath(); for (var t = 0; t <= 140; t++) { var an = t / 140 * Math.PI * 2, rr = R - 36 + (rn() - .5) * 10; var px = CX + rr * Math.cos(an), py = CY + rr * Math.sin(an); if (t) { c.lineTo(px, py); } else { c.moveTo(px, py); } } c.closePath(); c.strokeStyle = 'rgba(214,176,92,.85)'; c.lineWidth = 3; c.stroke(); c.restore();
    c.beginPath(); c.arc(CX, CY, R + 6, 0, 7); c.strokeStyle = '#06121f'; c.lineWidth = 6; c.stroke();
    /* compass at the pole */
    c.save(); c.translate(CX, CY); c.strokeStyle = 'rgba(255,255,255,.7)'; c.fillStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -20); c.lineTo(6, 0); c.lineTo(0, 20); c.lineTo(-6, 0); c.closePath(); c.stroke(); c.moveTo(-20, 0); c.lineTo(20, 0); c.stroke(); c.font = '700 15px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('N', 0, -26); c.restore();
    /* route */
    c.save(); c.setLineDash([11, 9]); c.lineWidth = 3.4; c.strokeStyle = 'rgba(255,238,170,.85)'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 4; c.beginPath(); POS.forEach(function (p, i) { if (i) { c.lineTo(p[0], p[1]); } else { c.moveTo(p[0], p[1]); } }); c.closePath(); c.stroke(); c.restore();
    /* light and vignette */
    c.save(); c.beginPath(); c.arc(CX, CY, R + 6, 0, 7); c.clip(); var v = c.createRadialGradient(CX - 120, CY - 160, 40, CX, CY, R + 6); v.addColorStop(0, 'rgba(255,248,215,.18)'); v.addColorStop(.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,10,25,.4)'); c.fillStyle = v; c.fillRect(0, 0, 1000, 1000); c.restore();
    return cv;
  }
  var SPEC = { start: '★', intel: '?', tax: '$', jail: '#', free: '~', goto: '!' };
  function draw(c, bg, W, tick) {
    var k = W / 1000; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W); c.drawImage(bg, 0, 0, W, W); c.scale(k, k);
    for (var i = 0; i < N; i++) {
      var s = SQ[i], p = POS[i], o = S.own[i], pr = s.k === 'prop', gcol = pr ? GROUPS[s.g][1] : '#2b2f45';
      c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 7; c.shadowOffsetY = 4;
      c.beginPath(); c.arc(p[0], p[1], 19, 0, 7); c.fillStyle = o ? S.pl[o.o].col : (pr ? '#f6efdb' : '#252a40'); c.fill(); c.restore();
      var rg = c.createRadialGradient(p[0] - 6, p[1] - 8, 2, p[0], p[1], 20); rg.addColorStop(0, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(0,0,0,.18)'); c.beginPath(); c.arc(p[0], p[1], 19, 0, 7); c.fillStyle = rg; c.fill();
      c.beginPath(); c.arc(p[0], p[1], 19, 0, 7); c.lineWidth = 6; c.strokeStyle = gcol; c.stroke();
      c.beginPath(); c.arc(p[0], p[1], 22.5, 0, 7); c.lineWidth = 1.5; c.strokeStyle = 'rgba(10,12,25,.85)'; c.stroke();
      if (!pr) { c.fillStyle = '#ffd34a'; c.font = '700 20px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SPEC[s.k], p[0], p[1] + 1); }
      if (o) { for (var l = 0; l < o.lv; l++) { c.fillStyle = '#fff8d0'; c.strokeStyle = '#1b1f33'; c.lineWidth = 1.5; c.fillRect(p[0] - 14 + l * 10, p[1] + 25, 8, 10 + l * 2); c.strokeRect(p[0] - 14 + l * 10, p[1] + 25, 8, 10 + l * 2); } }
      c.font = '700 15px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 4; c.strokeStyle = 'rgba(5,15,30,.9)'; c.lineJoin = 'round'; var ly = p[1] - 28; c.strokeText(s.c, p[0], ly); c.fillStyle = '#fff'; c.fillText(s.c, p[0], ly);
    }
    var sp = POS[S.sel]; c.beginPath(); c.arc(sp[0], sp[1], 29 + Math.sin(tick / 220) * 2, 0, 7); c.lineWidth = 3; c.strokeStyle = '#fff'; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]);
    var byPos = {};
    S.pl.forEach(function (p, idx) { if (p.out) { return; } var key = Math.round(p.vx) + ',' + Math.round(p.vy); (byPos[key] = byPos[key] || []).push(idx); });
    S.pl.forEach(function (p, idx) {
      if (p.out) { return; } var key = Math.round(p.vx) + ',' + Math.round(p.vy), g = byPos[key], j = g ? g.indexOf(idx) : 0, off = [[-10, 0], [10, 0], [0, -9]][j % 3], x = p.vx + off[0], y = p.vy - 4 + off[1] - (p.hop || 0), a = S.turn === idx && S.phase !== 'over';
      c.save(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(p.vx + off[0] + 3, p.vy + 12 + off[1], 11, 4, 0, 0, 7); c.fill(); c.restore();
      c.save(); c.shadowColor = a ? '#fff' : 'transparent'; c.shadowBlur = a ? 12 : 0;
      var m = COMS[p.com], pg = c.createRadialGradient(x - 5, y - 9, 1, x, y - 4, 16); pg.addColorStop(0, '#fff'); pg.addColorStop(.3, m.col); pg.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = pg;
      c.beginPath(); c.arc(x, y - 4, 14, 0, 7); c.fill(); c.restore();
      c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 4, 14, 0, 7); c.stroke();
      if (P2D[m.id]) { c.save(); c.translate(x - 8, y - 12); c.scale(.67, .67); c.fillStyle = m.ic; c.fill(P2D[m.id], 'evenodd'); c.restore(); }
    });
  }
  /* ---------- page ---------- */
  var CSS = '.tk{max-width:1180px}.tk-stage{position:relative;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(250px,1fr);gap:12px;border:3px solid ' + INK + ';background:#0d2740;color:#fff;padding:10px;font-family:"IBM Plex Sans",sans-serif;line-height:1.35}' +
    '@media(max-width:700px){.tk-stage{grid-template-columns:minmax(0,1fr)}}.tk-map{position:relative;line-height:0;align-self:start}.tk-cv{width:100%;height:auto;aspect-ratio:1;display:block;touch-action:manipulation;cursor:pointer}' +
    '.tk-side{display:flex;flex-direction:column;gap:8px;min-width:0}.tk-pl{display:grid;gap:4px}.tk-p{display:flex;align-items:center;gap:8px;padding:5px 8px;background:rgba(0,0,0,.35);border:2px solid transparent;border-radius:6px;font:700 13px "IBM Plex Mono",monospace}.tk-p.on{border-color:#ffd34a;background:rgba(255,211,74,.12)}.tk-p.out{opacity:.4;text-decoration:line-through}.tk-p i{width:14px;height:14px;border-radius:50%;border:2px solid #fff;flex:none}.tk-p span{margin-left:auto;color:#ffd34a}.tk-p small{font:400 11px "IBM Plex Mono",monospace;opacity:.8}' +
    '.tk-top{display:flex;justify-content:space-between;font:700 12px "IBM Plex Mono",monospace;color:#ffd34a}.tk-card{background:#fff8e6;color:' + INK + ';border:3px solid ' + INK + ';border-radius:8px;overflow:hidden;min-height:128px}.tk-ch{padding:6px 10px;color:#fff;font:700 14px "IBM Plex Mono",monospace;display:flex;justify-content:space-between;gap:6px;text-shadow:0 1px 0 rgba(0,0,0,.5)}.tk-cb{padding:6px 10px 8px;font-size:13px}.tk-cb table{width:100%;border-collapse:collapse;font-size:12px}.tk-cb td{padding:1px 0}.tk-cb td+td{text-align:right;font-weight:700}.tk-nav{display:flex;gap:6px;padding:0 10px 8px}.tk-nav button{flex:1;min-height:30px;border:2px solid ' + INK + ';background:#fff;border-radius:5px;font:700 12px "IBM Plex Mono",monospace;cursor:pointer}' +
    '.tk-dice{display:flex;gap:10px;justify-content:center;align-items:center;min-height:54px}.tk-die{width:46px;height:46px;border-radius:10px;background:radial-gradient(circle at 30% 25%,#fff,#e7e1d2 70%,#bdb6a3);box-shadow:0 5px 0 #8f8878,0 9px 12px rgba(0,0,0,.5),inset 0 -3px 5px rgba(0,0,0,.18);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:7px;gap:2px}.tk-die.roll{animation:tkroll .14s linear infinite}@keyframes tkroll{50%{transform:rotate(14deg) translateY(-4px)}}.tk-die b{border-radius:50%;background:transparent}.tk-die b.on{background:radial-gradient(circle at 35% 30%,#555,#111);box-shadow:inset 0 1px 2px rgba(0,0,0,.8)}' +
    '.tk-log{background:rgba(0,0,0,.4);border:2px solid #25496e;border-radius:6px;padding:6px 8px;font:12px/1.4 "IBM Plex Mono",monospace;height:112px;overflow:auto}.tk-log p{margin:0 0 3px}.tk-log p:last-child{color:#ffd34a}' +
    '.tk-act{display:flex;flex-wrap:wrap;gap:6px}.tk-act button,.tk-bl button{flex:1 1 120px;min-height:44px;font:700 14px "IBM Plex Mono",monospace;border:2px solid ' + INK + ';border-radius:6px;cursor:pointer;background:#ffd34a;color:' + INK + ';padding:4px 8px}.tk-act button.alt{background:#f6efdb}.tk-act button.no{background:#ff8a7a}.tk-act button:disabled{opacity:.45;cursor:not-allowed}' +
    '.tk-bl{display:grid;gap:4px}.tk-bl button{background:#3ddc84;min-height:34px;font-size:12px;text-align:left}.tk-bl small{font:700 11px "IBM Plex Mono",monospace;color:#9be0ff}' +
    '.tk-ov{position:absolute;inset:0;z-index:5;background:rgba(10,30,52,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:16px}.tk-ov[hidden]{display:none}.tk-ov h2{margin:0;font:400 clamp(22px,5vw,34px) "Special Elite","Courier New",monospace;color:#ffd34a}.tk-ov p{margin:0;max-width:520px;font-size:14px}.tk-ov .btn{margin:0;align-self:center;min-height:46px;padding:0 24px;background:#ffd34a;color:#1b1f33;border-color:#1b1f33;cursor:pointer}.tk-ov ol{margin:0;padding:0;list-style:none;font:700 14px "IBM Plex Mono",monospace}' +
    '.tk-stage{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"top top" "pl pl" "dice act" "map map" "card log" "bl bl";align-items:start}.tk-side{display:contents}.tk-top{grid-area:top}.tk-pl{grid-area:pl;grid-template-columns:repeat(3,minmax(0,1fr))}.tk-dice{grid-area:dice}.tk-act{grid-area:act;align-self:center}.tk-map{grid-area:map}.tk-card{grid-area:card}.tk-log{grid-area:log;height:auto;min-height:150px;max-height:230px}.tk-bl{grid-area:bl}.tk-map .tk-cv{width:100%}' +
    '@media(max-width:700px){.tk-bub{position:fixed;left:8px;right:8px;bottom:8px;top:auto;width:auto;z-index:50}.tk-bub::before{display:none}.tk-stage{padding:6px;grid-template-columns:minmax(0,1fr);grid-template-areas:"top" "pl" "dice" "act" "map" "card" "log" "bl"}.tk-pl{grid-template-columns:minmax(0,1fr)}}' +
    '.tk-ufo{position:absolute;right:2%;top:2%;z-index:4;width:min(150px,22%);pointer-events:none;filter:drop-shadow(0 8px 10px rgba(0,0,0,.55));animation:tkufo 3.2s ease-in-out infinite}.tk-ufo svg{width:100%;height:auto;display:block}@keyframes tkufo{0%,100%{transform:translate(0,0) rotate(-2deg)}50%{transform:translate(-8px,10px) rotate(2deg)}}' +
    '.tk-bub{position:absolute;right:2%;top:calc(2% + min(110px,17%));z-index:4;width:min(340px,92%);background:#fffbe8;color:' + INK + ';border:3px solid ' + INK + ';border-radius:14px;padding:10px 12px;font:14px/1.4 "IBM Plex Sans",sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.5);line-height:1.4}.tk-bub::before{content:"";position:absolute;right:48px;top:-14px;border:8px solid transparent;border-bottom:12px solid ' + INK + ';border-top:0}.tk-bub b{color:#0a6b3d}.tk-bub .r{display:flex;gap:6px;margin-top:8px;justify-content:space-between;align-items:center}.tk-bub small{font:700 11px "IBM Plex Mono",monospace;color:#6b6f85}.tk-bub button{min-height:36px;padding:0 14px;font:700 13px "IBM Plex Mono",monospace;border:2px solid ' + INK + ';border-radius:6px;background:#3ddc84;cursor:pointer;margin:0}.tk-bub button.s{background:#fff;font-weight:400}' +
    '.tk-hl{outline:4px solid #3ddc84!important;outline-offset:3px;animation:tkhl 1s ease-in-out infinite;position:relative;z-index:3}@keyframes tkhl{50%{outline-color:#ffd34a}}@media(prefers-reduced-motion:reduce){.tk-ufo,.tk-hl{animation:none}}' +
    '.tk-pk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(420px,100%)}.tk-pk button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;background:rgba(255,255,255,.08);border:3px solid #25496e;border-radius:10px;color:#fff;font:700 12px "IBM Plex Mono",monospace;cursor:pointer;margin:0;min-height:44px}.tk-pk button.on{border-color:#ffd34a;background:rgba(255,211,74,.18)}.tk-pk button:focus-visible{outline:3px solid #3ddc84}.tk-ci{flex:none;vertical-align:middle}.tk-p .tk-ci{margin-right:2px}.tk-p small{font-weight:400;opacity:.7;white-space:nowrap;flex:1 1 auto}.tk-p{flex-wrap:wrap}' +
    '.tk-help{max-width:1180px;font-size:14px;margin:8px 0 0}.tk-help summary{cursor:pointer;font:700 13px "IBM Plex Mono",monospace}.tk-help ul{margin:6px 0 0;padding-left:20px}.tk-help li{margin:3px 0}main[data-view="tycoon"] h1::after{content:"Bonus Level"}';
  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Global Oligarchy</h1><p class="sub">A property game around the world. Buy cities, collect rent, build towers and outlast two rival agents.</p>' +
      '<section class="tk"><div class="tk-stage"><div class="tk-map"><canvas class="tk-cv" data-cv role="img" aria-label="Map of the world with thirty squares marked along a world tour. Tap a square to read its card."></canvas><div class="tk-ufo" data-ufo hidden aria-hidden="true"><svg viewBox="0 0 160 100"><defs><radialGradient id="tkd" cx="40%" cy="30%"><stop offset="0" stop-color="#e9f3ff"/><stop offset="1" stop-color="#8aa3c0"/></radialGradient><linearGradient id="tkb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ecf4"/><stop offset=".5" stop-color="#8f98ad"/><stop offset="1" stop-color="#3b4157"/></linearGradient><radialGradient id="tkg" cx="40%" cy="30%"><stop offset="0" stop-color="#d7ffd9"/><stop offset="1" stop-color="#2fae5a"/></radialGradient></defs><ellipse cx="80" cy="92" rx="46" ry="5" fill="rgba(0,0,0,.35)"/><path d="M58 40 Q80 -4 102 40Z" fill="url(#tkd)" opacity=".92"/><ellipse cx="80" cy="34" rx="9" ry="10" fill="url(#tkg)"/><circle cx="76" cy="31" r="1.8" fill="#10261a"/><circle cx="84" cy="31" r="1.8" fill="#10261a"/><ellipse cx="80" cy="52" rx="70" ry="20" fill="url(#tkb)" stroke="#1b1f33" stroke-width="2.5"/><ellipse cx="80" cy="46" rx="58" ry="10" fill="rgba(255,255,255,.28)"/><g fill="#ffd34a"><circle cx="30" cy="57" r="4"/><circle cx="55" cy="63" r="4"/><circle cx="80" cy="66" r="4"/><circle cx="105" cy="63" r="4"/><circle cx="130" cy="57" r="4"/></g></svg></div><div class="tk-bub" data-bub role="status" aria-live="polite" hidden></div></div>' +
      '<div class="tk-side"><div class="tk-top"><span data-round></span><span>START ' + money(START_CASH) + '</span></div><div class="tk-pl" data-pl></div><div class="tk-card" data-card></div><div class="tk-dice" data-dice aria-hidden="true"></div><div class="tk-log" data-log role="log" aria-live="polite"></div><div class="tk-act" data-act></div><div class="tk-bl" data-bl></div></div>' +
      '<div class="tk-ov" data-ov><h2>GLOBAL OLIGARCHY</h2><p>Fly the world tour and buy up the map. Own every city in a region and the rent doubles, then build towers to make it hurt. Two rival agents want the same cities.</p><p><b>Choose your commodity</b></p><div class="tk-pk" data-pk role="radiogroup" aria-label="Choose your commodity"></div><button type="button" class="btn" data-go>Start the game</button><button type="button" class="btn" data-tut style="background:#3ddc84">Tutorial with Zorp the UFO</button></div></div>' +
      '<details class="tk-help"><summary>How to play</summary><ul><li><b>Roll</b> the dice and your pawn walks the dotted route. Land on a free city to <b>buy</b> it.</li><li>Land on a rival\'s city and you pay <b>rent</b>. Own a whole colour region for <b>double rent</b>, then build up to three <b>towers</b> in each city.</li><li><b>Intel</b> squares draw a card. <b>Customs</b> holds you for up to three turns, or pay ' + money(JAIL_FEE) + ' to leave. Pass <b>Secret Agent HQ</b> for ' + money(SALARY) + '.</li><li>After ' + MAXR + ' rounds the agent with the most money, cities and towers wins. Tap any square on the map to read its card.</li></ul></details></section>' +
      '<noscript><p>Global Oligarchy needs JavaScript.</p></noscript>';
  }
  function mount(k, el) {
    if (k !== 'tycoon') { clearT(); return; }
    var cv = el.querySelector('[data-cv]'); if (!cv) { return; } clearT();
    var q = function (s) { return el.querySelector(s); }, plEl = q('[data-pl]'), cardEl = q('[data-card]'), diceEl = q('[data-dice]'), logEl = q('[data-log]'), actEl = q('[data-act]'), blEl = q('[data-bl]'), ov = q('[data-ov]'), roundEl = q('[data-round]');
    var DPR = Math.min(2, window.devicePixelRatio || 1), W = 1000 * DPR; cv.width = W; cv.height = W; var c = cv.getContext('2d'), bg = base(W);
    newGame();
    function dieHTML(v, rolling) { var on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[v] || [], h = ''; for (var i = 0; i < 9; i++) { h += '<b' + (on.indexOf(i) >= 0 ? ' class="on"' : '') + '></b>'; } return '<span class="tk-die' + (rolling ? ' roll' : '') + '">' + h + '</span>'; }
    UI.dice = function (r) { diceEl.innerHTML = dieHTML(S.d[0], r) + dieHTML(S.d[1], r); };
    UI.log = function () { logEl.innerHTML = S.log.slice(-8).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); logEl.scrollTop = logEl.scrollHeight; };
    function cardHTML() {
      var i = S.sel, s = SQ[i], o = S.own[i], head = s.k === 'prop' ? GROUPS[s.g][1] : '#2b2f45', body = '';
      if (s.k === 'prop') {
        var b = Math.max(2, Math.round(s.p * .1 / 2) * 2), set = inGroup(s.g), mineN = set.filter(function (j) { return S.own[j] && S.own[j].o === 0; }).length;
        body = '<table><tr><td>Price</td><td>' + money(s.p) + '</td></tr><tr><td>Rent</td><td>' + money(b) + '</td></tr><tr><td>Whole region</td><td>' + money(b * 2) + '</td></tr><tr><td>Tower 1 / 2 / 3</td><td>' + money(b * 3) + ' / ' + money(b * 6) + ' / ' + money(b * 10) + '</td></tr><tr><td>Tower cost</td><td>' + money(bcost(i)) + ' each</td></tr></table><p style="margin:4px 0 0"><b>' + esc(GROUPS[s.g][0]) + '</b>: you own ' + mineN + ' of ' + set.length + '. ' + (o ? 'Owner: <b>' + esc(S.pl[o.o].n) + '</b>' + (o.lv ? ', ' + o.lv + ' tower' + (o.lv > 1 ? 's' : '') : '') + '.' : 'Not owned.') + '</p>';
      } else { body = '<p style="margin:2px 0">' + esc({ start: 'Pass here to collect ' + money(SALARY) + '.', intel: 'Draw an Intel card. It might help, it might not.', tax: 'Land here and pay ' + money(100) + ' to the Arctic tax office.', jail: 'Just visiting is free. If you are sent here, wait three turns, roll doubles, or pay ' + money(JAIL_FEE) + '.', free: 'A free rest. Nothing to pay.', goto: 'A surprise audit. Go straight to Customs Hold.' }[s.k]) + '</p>' + (S.card && S.pl[S.turn] && s.k === 'intel' ? '<p style="margin:4px 0 0"><b>' + esc(S.card) + '</b></p>' : ''); }
      return '<div class="tk-ch" style="background:' + head + '"><span>' + esc(s.n) + '</span><span>' + (i + 1) + '/' + N + '</span></div><div class="tk-cb">' + body + '</div><div class="tk-nav"><button type="button" data-nav="-1" aria-label="Previous square">&larr; Prev</button><button type="button" data-nav="1" aria-label="Next square">Next &rarr;</button></div>';
    }
    function btn(t, cls, fn, dis) { var b = document.createElement('button'); b.type = 'button'; b.className = cls || ''; b.textContent = t; if (dis) { b.disabled = true; } b.addEventListener('click', fn); actEl.appendChild(b); return b; }
    UI.all = function () {
      roundEl.textContent = 'ROUND ' + Math.min(S.round, MAXR) + '/' + MAXR;
      plEl.innerHTML = S.pl.map(function (p, i) { return '<div class="tk-p' + (S.turn === i && S.phase !== 'over' ? ' on' : '') + (p.out ? ' out' : '') + '">' + comIcon(COMS[p.com], 22) + esc(p.n) + ' <small>(' + COMS[p.com].n + ')</small>' + (p.jail ? ' <small>(Customs)</small>' : '') + '<span>' + money(p.cash) + '</span></div>'; }).join('');
      cardEl.innerHTML = cardHTML();
      cardEl.querySelectorAll('[data-nav]').forEach(function (b) { b.addEventListener('click', function () { S.sel = (S.sel + (+b.getAttribute('data-nav')) + N) % N; UI.all(); }); });
      actEl.innerHTML = ''; blEl.innerHTML = '';
      var p = cur(), me = S.pl[0], my = p === me && !S.rolling;
      if (S.phase === 'roll' && my) { btn('Roll the dice', '', function () { roll(); }); }
      else if (S.phase === 'jail' && my) { btn('Pay ' + money(JAIL_FEE) + ' and roll', '', function () { charge(me, JAIL_FEE, null); me.jail = 0; log('You pay ' + money(JAIL_FEE) + ' to leave Customs.'); S.phase = 'roll'; roll(); }, me.cash < JAIL_FEE); btn('Roll for doubles', 'alt', function () { roll(); }); }
      else if (S.phase === 'buy' && my) { var sq = SQ[me.pos]; btn('Buy ' + sq.n + ' ' + money(sq.p), '', function () { buy(me, me.pos); S.phase = 'post'; post(me); }, me.cash < sq.p); btn('Pass', 'alt', function () { log('You pass on ' + sq.n + '.'); post(me); }); }
      else if (S.phase === 'post' && my) { btn(S.again ? 'Roll again (doubles)' : 'End turn', '', function () { endTurn(); }); }
      else if (S.phase === 'over') { btn('Play again', '', function () { startGame(); }); }
      else if (!my && S.phase !== 'over') { var w = document.createElement('p'); w.style.cssText = 'margin:0;font:700 13px "IBM Plex Mono",monospace;color:#ffd34a'; w.textContent = cur().n + ' is taking a turn...'; actEl.appendChild(w); }
      if (my && (S.phase === 'roll' || S.phase === 'post' || S.phase === 'jail')) {
        var bb = buildable(me); if (bb.length) { blEl.innerHTML = '<small>BUILD A TOWER</small>'; bb.slice(0, 5).forEach(function (i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = SQ[i].n + ': ' + money(bcost(i)) + ' (level ' + (S.own[i].lv + 1) + ')'; b.addEventListener('click', function () { build(me, i); S.sel = i; UI.all(); }); blEl.appendChild(b); }); }
      }
      if (S.over) { ov.hidden = false; ov.innerHTML = '<h2>' + (S.over.ranked[0] === me && !me.out ? 'YOU WIN!' : 'GAME OVER') + '</h2><p>' + esc(S.over.why) + '</p><ol>' + S.over.ranked.map(function (p, i) { return '<li>' + (i + 1) + '. ' + esc(p.n) + ': ' + (p.out ? 'bankrupt' : money(netWorth(p)) + ' net worth') + '</li>'; }).join('') + '</ol><button type="button" class="btn" data-again>Play again</button>'; ov.querySelector('[data-again]').addEventListener('click', function () { startGame(); }); }
    };
    function startGame() { clearT(); newGame(); ov.hidden = true; UI.dice(false); log('Welcome, agent. You play as ' + COMS[PICK].n + ' and start at Secret Agent HQ with ' + money(START_CASH) + '.'); UI.all(); startTurn(); }

    var pk = q('[data-pk]');
    function drawPick() { pk.innerHTML = COMS.map(function (m, i) { return '<button type="button" role="radio" aria-checked="' + (i === PICK) + '" class="' + (i === PICK ? 'on' : '') + '" data-pi="' + i + '">' + comIcon(m, 44) + '<span>' + m.n + '</span></button>'; }).join(''); pk.querySelectorAll('[data-pi]').forEach(function (b) { b.addEventListener('click', function () { PICK = +b.getAttribute('data-pi'); drawPick(); }); }); }
    drawPick();
    var tut = { on: false, i: 0 }, ufoEl = q('[data-ufo]'), bubEl = q('[data-bub]'), hlEl = null;
    var TS = [
      { t: 'Greetings, Earthling! I am <b>Zorp</b>, and I have watched your planet from above for centuries. Let me teach you to rule it. You are a secret agent building a <b>global empire</b>.', hl: null },
      { t: 'This is the <b>map</b>. The dotted route has 30 squares, and the world tour runs clockwise. <b>Tap any square</b> to read its card: price, rent and region.', hl: '.tk-map .tk-cv' },
      { t: 'These are the <b>players</b> and their cash. You start with $1,500. Agent Volkov and Agent Chen are your rivals, and they take their turns on their own.', hl: '[data-pl]' },
      { t: 'Your turn! Press <b>Roll the dice</b>. Your pawn walks that many squares along the route.', hl: '[data-act]', wait: function () { return S.phase !== 'roll' || S.turn !== 0; }, until: 'roll' },
      { t: function () { return S.phase === 'buy' ? 'A free city! Press <b>Buy</b> to own it. Anyone who lands here later pays <b>you rent</b>. Cities cost money, so keep some cash back.' : 'Nice roll. If you land on a free city you can <b>buy</b> it. Landing on a rival\'s city costs you <b>rent</b>. When your turn is done, press <b>End turn</b>.'; }, hl: '[data-act]', wait: function () { return S.turn !== 0 || (S.phase === 'roll' && S.round > 1); }, until: 'turn' },
      { t: 'Own <b>every city in a colour region</b> and the rent doubles. Then you can build up to three <b>towers</b> in each city from the build list under the map. Towers make rent explode.', hl: null },
      { t: '<b>Intel</b> squares draw a card, good or bad. <b>Customs</b> holds you up to three turns (or pay $' + JAIL_FEE + '). Pass <b>Secret Agent HQ</b> to collect $' + SALARY + '.', hl: null },
      { t: 'After ' + MAXR + ' rounds, whoever has the most cash, cities and towers wins. Go build your empire. I will be watching from up here.', hl: null, last: true }
    ];
    function hl(sel) { if (hlEl) { hlEl.classList.remove('tk-hl'); hlEl = null; } if (sel) { hlEl = q(sel); if (hlEl) { hlEl.classList.add('tk-hl'); } } }
    function tutShow() {
      var s = TS[tut.i]; if (!s) { tutEnd(); return; }
      var txt = typeof s.t === 'function' ? s.t() : s.t; ufoEl.hidden = false; bubEl.hidden = false; hl(s.hl);
      bubEl.innerHTML = '<div>' + txt + '</div><div class="r"><small>' + (tut.i + 1) + ' / ' + TS.length + '</small><span>' + (s.wait ? '' : '<button type="button" class="n" data-tn>' + (s.last ? 'Let\'s go!' : 'Next') + '</button> ') + '<button type="button" class="s" data-ts>' + (s.last ? 'Close' : 'Skip') + '</button></span></div>';
      var n = bubEl.querySelector('[data-tn]'); if (n) { n.addEventListener('click', function () { tutNext(); }); }
      bubEl.querySelector('[data-ts]').addEventListener('click', tutEnd);
    }
    function tutNext() { tut.i++; tutShow(); }
    function tutEnd() { tut.on = false; hl(null); ufoEl.hidden = true; bubEl.hidden = true; }
    function tutCheck() { if (!tut.on) { return; } var s = TS[tut.i]; if (!s) { return; } if (s.wait && s.wait()) { tut.i++; tutShow(); } else if (typeof s.t === 'function') { var b = bubEl.firstChild; var tx = s.t(); if (b && b.innerHTML !== tx) { b.innerHTML = tx; } } }
    function startTut() { startGame(); tut.on = true; tut.i = 0; tutShow(); }
    q('[data-tut]').addEventListener('click', startTut);
    q('[data-go]').addEventListener('click', startGame);
    cv.addEventListener('pointerdown', function (e) { var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * 1000, bi = -1, bd = 1e9; POS.forEach(function (p, i) { var d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; bi = i; } }); if (bd < 36) { S.sel = bi; UI.all(); } });
    var _all = UI.all; UI.all = function () { _all(); tutCheck(); };
    UI.dice(false); UI.log(); UI.all();
    var raf = 0; (function frame(ts) { if (!document.body.contains(cv)) { clearT(); return; } try { draw(c, bg, W, ts); } catch (e) { } raf = requestAnimationFrame(frame); })(0);
    root.Tycoon._d = { S: function () { return S; }, start: startGame, fast: function (f) { FAST = !!f; }, roll: roll, buy: buy, SQ: SQ, POS: POS };
  }
  var st = document.createElement('style'); st.id = 'tk-css'; st.textContent = CSS; document.head.appendChild(st);
  root.Tycoon = { html: html, mount: mount };
})(window);
