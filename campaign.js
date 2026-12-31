/* SWING STATE SHOWDOWN (route #campaign, the game on the Politics news disc): a three round campaign on the made-up Republic of Veridia.
   Round 1 PRIMARY (like Guess Who): work out the rival's secret candidate with yes/no questions.
   Round 2 OPPOSITION RESEARCH (like Battleship): find the rival's hidden scandals on a grid before they find yours.
   Round 3 ELECTION NIGHT (like Risk): fight for the eight states with dice; each round you win sends extra staff to your campaign.
   All people, parties and states are invented. Original game. window.Campaign = { html, mount } */
(function (root) {
  'use strict';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Swing State Showdown', route: 'campaign', blurb: 'Win the primary, expose the rival’s scandals, then take the states on election night. Invented parties, invented states, real strategy.', icon: '' });
  var PN = ['Harbor', 'Summit', 'Civic'], PCOL = ['#2f6fb0', '#d9a21b', '#3a9e6b'], REG = ['North', 'South', 'East', 'West'], JOB = ['Governor', 'Mayor', 'Senator', 'Judge', 'Doctor', 'Teacher'];
  var HAIR = { dark: '#2a1d16', red: '#a8431f', gray: '#c9ccd3', blond: '#d9b45c' };
  var C = [
    ['Alder Voss', 0, 0, 0, 1, 1, 0, 0, '#e8bf9a', 'gray'], ['Briar Quill', 1, 1, 2, 0, 0, 0, 0, '#c68a5e', 'dark'], ['Cato Marsh', 2, 2, 3, 1, 0, 1, 1, '#8d5a3b', 'gray'], ['Dara Wynn', 0, 3, 1, 0, 1, 0, 0, '#f0cfae', 'red'],
    ['Eli Thorne', 1, 0, 4, 0, 0, 1, 0, '#d9a67a', 'blond'], ['Faye Okoro', 2, 1, 0, 1, 1, 0, 0, '#6b4129', 'gray'], ['Gus Penrose', 0, 2, 5, 0, 0, 0, 1, '#e8bf9a', 'dark'], ['Hana Lindqvist', 1, 3, 2, 1, 0, 1, 0, '#f0cfae', 'gray'],
    ['Ivo Raskin', 2, 0, 3, 0, 1, 0, 1, '#c68a5e', 'dark'], ['Juno Castell', 0, 1, 1, 1, 0, 0, 0, '#8d5a3b', 'red'], ['Kit Barlow', 1, 2, 5, 0, 1, 1, 0, '#e8bf9a', 'blond'], ['Lena Abara', 2, 3, 4, 1, 0, 0, 0, '#6b4129', 'dark']
  ].map(function (a) { return { n: a[0], p: a[1], r: a[2], j: a[3], old: !!a[4], gl: !!a[5], hat: !!a[6], bd: !!a[7], sk: a[8], hr: a[9] }; });
  var Q = [];
  PN.forEach(function (n, i) { Q.push({ t: 'Are they in the ' + n + ' Party?', f: function (c) { return c.p === i; } }); });
  REG.forEach(function (n, i) { Q.push({ t: 'Do they come from the ' + n + '?', f: function (c) { return c.r === i; } }); });
  Q.push({ t: 'Do they run an executive office (governor or mayor)?', f: function (c) { return c.j < 2; } });
  Q.push({ t: 'Are they a senator or a judge?', f: function (c) { return c.j === 2 || c.j === 3; } });
  Q.push({ t: 'Are they a doctor or a teacher?', f: function (c) { return c.j > 3; } });
  Q.push({ t: 'Are they over 50?', f: function (c) { return c.old; } });
  Q.push({ t: 'Do they wear glasses?', f: function (c) { return c.gl; } });
  Q.push({ t: 'Do they wear a hat?', f: function (c) { return c.hat; } });
  Q.push({ t: 'Do they have a beard?', f: function (c) { return c.bd; } });
  Q.push({ t: 'Do they have gray hair?', f: function (c) { return c.hr === 'gray'; } });
  Q.push({ t: 'Do they have red or blond hair?', f: function (c) { return c.hr === 'red' || c.hr === 'blond'; } });
  var ST = [['Northmark', 170, 90], ['Highland', 500, 70], ['Eastport', 830, 110], ['Westvale', 100, 300], ['Capital', 480, 290], ['Riverlands', 850, 330], ['Southfork', 240, 510], ['Gulfcoast', 680, 510]];
  var ED = [[0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5], [3, 4], [3, 6], [4, 5], [4, 6], [4, 7], [5, 7], [6, 7]];
  var NB = ST.map(function (s, i) { var n = []; ED.forEach(function (e) { if (e[0] === i) { n.push(e[1]); } else if (e[1] === i) { n.push(e[0]); } }); return n; });
  var SHIPS = [['Hot Mic', 3], ['Tax Return', 2], ['Old Photo', 2]], BN = 6, CAP = 4;
  var CSS = [
    'main[data-view="campaign"] h1,main[data-view="campaign"] .sub,main[data-view="campaign"] .crumb,.sw-help{display:none}',
    '.sw{position:absolute;inset:0;overflow:hidden;background:#101a2b}',
    '.sw-stage{position:absolute;left:0;top:0;transform-origin:0 0;font-family:"IBM Plex Sans",sans-serif}',
    '.sw-box{position:absolute!important;inset:0!important;box-sizing:border-box;border:0;border-radius:0;padding:.9em 1.1em;display:flex;flex-direction:column;overflow:hidden;font-size:18px;background:#101a2b;color:#eef3fb;line-height:1.35}',
    '.sw-sm .sw-box{font-size:13px;padding:.6em .7em}',
    '.sw-box h2{margin:.1em 0;font:400 1.5em "Special Elite","Courier New",monospace;color:#ffd34a}.sw-box p{margin:.2em 0;font-size:.9em}',
    '.sw-box button{font:700 .8em "IBM Plex Mono",monospace;min-height:2.3em;padding:0 1em;border:2px solid #1b1f33;border-radius:.4em;background:#ffd34a;color:#1b1f33;cursor:pointer;margin:0}.sw-box button:disabled{opacity:.45;cursor:default}.sw-box button.alt{background:#fff8e6}.sw-box button.bad{background:#ff8f86}',
    '.sw-hd{display:flex;flex-wrap:wrap;gap:.4em;align-items:center;font:700 .66em "IBM Plex Mono",monospace;color:#ffd34a;margin-bottom:.4em}.sw-hd span,.sw-hd a{padding:.2em .7em;border:2px solid #25496e;border-radius:1em;color:inherit;text-decoration:none}.sw-hd .on{background:#ffd34a;color:#1b1f33;border-color:#ffd34a}',
    '.sw-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:.45em;margin:.4em 0}.sw-sm .sw-grid{grid-template-columns:repeat(4,minmax(0,1fr))}',
    '.sw-box button.sw-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1em;padding:.25em;min-height:0;height:auto;background:#fff8e6;color:#1b1f33;border:3px solid #1b1f33;border-radius:.5em;position:relative;font-weight:400}.sw-box button.sw-card:hover{background:#fff}',
    '.sw-card svg{flex:1 1 0;min-height:0;width:100%}.sw-card b{font:700 .62em "IBM Plex Mono",monospace;text-align:center;line-height:1.2}.sw-card small{font:.52em "IBM Plex Mono",monospace;opacity:.75;line-height:1.2}.sw-sm .sw-card small{display:none}',
    '.sw-card.x{opacity:.28;filter:grayscale(1);transform:scale(.94)}.sw-card.me{outline:4px solid #3ddc84}.sw-card.sel{outline:4px solid #ff5a4e}.sw-card i{position:absolute;top:.2em;right:.2em;width:.7em;height:.7em;border-radius:50%;border:2px solid #1b1f33}',
    '.sw-row{display:flex;flex-wrap:wrap;gap:.5em;align-items:center;margin:.35em 0}.sw-row select{flex:1 1 12em;min-height:2.3em;font:.8em "IBM Plex Mono",monospace;border:2px solid #1b1f33;border-radius:.4em;padding:0 .5em;background:#fff;color:#1b1f33;min-width:0}',
    '.sw-log{flex:0 0 4.4em;background:rgba(0,0,0,.4);border:2px solid #25496e;border-radius:.4em;padding:.35em .6em;font:.7em/1.35 "IBM Plex Mono",monospace;overflow:auto;margin-top:.3em}.sw-log p{margin:0 0 .2em;font-size:1em}.sw-log p:last-child{color:#ffd34a}',
    '.sw-bw{position:relative;width:100%;max-width:19em;margin:0 auto}.sw-bw .sw-b{max-width:none}.sw-ex{position:absolute;box-sizing:border-box;padding:.12em;background:rgba(255,248,230,.96);border:2px solid #1b1f33;border-radius:.3em;box-shadow:.15em .2em 0 rgba(0,0,0,.35);pointer-events:none;animation:swpop .45s cubic-bezier(.2,1.6,.4,1)}.sw-ex svg{width:100%;height:100%;display:block}@keyframes swpop{from{transform:scale(.2) rotate(-12deg);opacity:0}to{transform:none;opacity:1}}',
    '.sw-evs{display:flex;gap:.4em;justify-content:center;min-height:3.4em;margin-top:.4em}.sw-ev{margin:0;width:3.6em;text-align:center}.sw-ev svg{width:2.4em;height:2.4em;background:#fff8e6;border:2px solid #1b1f33;border-radius:.25em;padding:.1em;box-sizing:content-box}.sw-ev figcaption{font:.5em/1.15 "IBM Plex Mono",monospace;color:#ffd34a}.sw-sm .sw-ev svg{width:1.8em;height:1.8em}.sw-sm .sw-evs{min-height:3em}@media(prefers-reduced-motion:reduce){.sw-ex{animation:none}}',
    '.sw-boards{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.2em;align-content:center}.sw-boards>div{min-width:0}.sw-b{display:grid;grid-template-columns:repeat(6,1fr);gap:.25em;width:100%;max-width:19em;margin:0 auto}.sw-b button{aspect-ratio:1;min-height:0;padding:0;font-size:1em;background:#1d3a57;color:#fff;border:2px solid #0b1320}.sw-b button.h{background:#ff5a4e}.sw-b button.m{background:#274c72;color:#9fb6d0}.sw-b button.s{background:#3ddc84;color:#0a2a1a}.sw-b button.mine{background:#2f6fb0}',
    '.sw-map{flex:1;min-height:0;width:100%;display:block;background:radial-gradient(circle at 50% 40%,#1d3a57,#0d1b2c);border-radius:.5em;border:2px solid #25496e}.sw-n{cursor:pointer}.sw-n text{font:700 14px "IBM Plex Mono",monospace;pointer-events:none}.sw-n:focus{outline:none}.sw-n:focus-visible circle.ring{stroke:#fff;stroke-width:4}',
    '.sw-ch{display:flex;gap:.6em;align-items:center;margin:.4em 0;padding:.4em .6em;background:rgba(255,255,255,.08);border-radius:.4em;font-size:.9em}.sw-ch svg{width:2.6em;height:2.6em;flex:none}',
    'main[data-view="campaign"] h1::after{content:"Politics Bonus"}'
  ].join('\n');
  function rnd(n) { return Math.floor(Math.random() * n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function face(c) {
    var hc = HAIR[c.hr], s = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M6 60Q8 44 30 42Q52 44 54 60Z" fill="' + PCOL[c.p] + '"/><rect x="26" y="36" width="8" height="8" fill="' + c.sk + '"/><circle cx="30" cy="28" r="13" fill="' + c.sk + '"/>';
    if (c.bd) { s += '<path d="M18 30Q20 45 30 45Q40 45 42 30Q38 39 30 39Q22 39 18 30Z" fill="' + hc + '"/>'; }
    s += '<path d="M16.5 27Q15 9 30 9Q45 9 43.5 27Q39 18 30 18Q21 18 16.5 27Z" fill="' + hc + '"/><circle cx="25" cy="28" r="1.5" fill="#1b1f33"/><circle cx="35" cy="28" r="1.5" fill="#1b1f33"/><path d="M26 35Q30 38 34 35" fill="none" stroke="#1b1f33" stroke-width="1.5" stroke-linecap="round"/>';
    if (c.gl) { s += '<circle cx="25" cy="28" r="4.6" fill="none" stroke="#1b1f33" stroke-width="1.4"/><circle cx="35" cy="28" r="4.6" fill="none" stroke="#1b1f33" stroke-width="1.4"/><path d="M29.6 28h.8" stroke="#1b1f33" stroke-width="1.4"/>'; }
    if (c.hat) { s += '<rect x="13" y="15" width="34" height="5" rx="2" fill="#2b2f45"/><path d="M19 16Q20 4 30 4Q40 4 41 16Z" fill="#2b2f45"/>'; }
    return s + '</svg>';
  }
  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Swing State Showdown</h1><p class="sub">Three rounds on the made-up Republic of Veridia: a primary, a hunt for scandals, then election night. Every person, party and state is invented.</p>' +
      '<section class="sw" data-pcw><div class="sw-stage" data-st><div class="sw-box" data-pc></div></div><details class="sw-help"><summary>How to play</summary><ul><li><b>Round 1, the Primary:</b> each side secretly picks one of 12 candidates. Ask yes/no questions to cross off the other side\'s candidate, then make your final guess. A wrong guess loses the round.</li><li><b>Round 2, Opposition Research:</b> each side hides three scandals on a 6 by 6 grid. Tap the grid to investigate. Find all seven hidden squares first.</li><li><b>Round 3, Election Night:</b> eight states, dice battles and reinforcements, like Risk. Each round you win sends you 2 extra staff. Hold all eight states, or the most after 12 turns, to win.</li></ul></details></section>' +
      '<noscript><p>Swing State Showdown needs JavaScript.</p></noscript>';
  }
  var S, box, T = [];
  function later(f, ms) { var t = setTimeout(function () { var i = T.indexOf(t); if (i >= 0) { T.splice(i, 1); } f(); }, FAST ? 1 : ms); T.push(t); }
  var FAST = false;
  function clearT() { T.forEach(clearTimeout); T = []; }
  function fresh() { S = { st: 'intro', win: { p: 0, c: 0 }, bonus: { p: 0, c: 0 }, log: [] }; }
  function log(t) { S.log.push(t); if (S.log.length > 40) { S.log.shift(); } }
  function head() {
    var lab = ['Primary', 'Opposition research', 'Election night'], cur = { r1: 0, r2: 1, r3: 2 }[S.st.slice(0, 2)];
    return '<div class="sw-hd"><a href="#games">&larr; Games</a>' + lab.map(function (l, i) { return '<span class="' + (i === cur ? 'on' : '') + '">' + (i + 1) + '. ' + l + '</span>'; }).join('') + '<span>Bonus staff: you ' + S.bonus.p + ' | rival ' + S.bonus.c + '</span></div>';
  }
  function logHTML() { return '<div class="sw-log" role="log" aria-live="polite">' + S.log.slice(-8).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>'; }
  function render() {
    var st = S.st, h = '';
    if (st === 'intro') {
      h = '<h2>SWING STATE SHOWDOWN</h2><p>You lead the <b style="color:#7fb4ff">Harbor Party</b>. The rival leads the <b style="color:#ffd34a">Summit Party</b>. Win rounds to earn extra staff, then fight for the states.</p><div class="sw-ch">' + face(C[0]) + '<span><b>Round 1: Primary.</b> Ask yes/no questions to work out the rival\'s secret candidate.</span></div><div class="sw-ch">' + face(C[6]) + '<span><b>Round 2: Opposition research.</b> Hunt for the rival\'s hidden scandals on a grid.</span></div><div class="sw-ch">' + face(C[9]) + '<span><b>Round 3: Election night.</b> Fight for the eight states with dice.</span></div><p><button type="button" data-a="start">Start the campaign</button></p>';
    } else if (st === 'r1pick') {
      h = head() + '<h2>Round 1: the Primary</h2><p>Pick <b>your</b> secret candidate. The rival will try to work out who you chose.</p><div class="sw-grid">' + C.map(function (c, i) { return '<button type="button" class="sw-card" data-pick="' + i + '"><i style="background:' + PCOL[c.p] + '"></i>' + face(c) + '<b>' + c.n + '</b><small>' + JOB[c.j] + ', ' + REG[c.r] + '</small></button>'; }).join('') + '</div>';
    } else if (st === 'r1') {
      var g = S.g, opts = Q.map(function (q, i) { return '<option value="' + i + '"' + (g.asked.indexOf(i) >= 0 ? ' disabled' : '') + '>' + q.t + '</option>'; }).join('');
      var left = g.elim.filter(function (x) { return !x; }).length;
      h = head() + '<h2>Round 1: the Primary</h2><p>Your secret candidate is ringed in green. Find the rival\'s. <b>' + left + '</b> left on your board.</p><div class="sw-grid">' + C.map(function (c, i) { return '<button type="button" class="sw-card' + (g.elim[i] ? ' x' : '') + (i === g.mine ? ' me' : '') + (i === g.sel ? ' sel' : '') + '" data-sel="' + i + '" aria-label="' + c.n + (g.elim[i] ? ', crossed off' : '') + '"><i style="background:' + PCOL[c.p] + '"></i>' + face(c) + '<b>' + c.n + '</b><small>' + JOB[c.j] + ', ' + REG[c.r] + '</small></button>'; }).join('') + '</div>' +
        '<div class="sw-row"><select data-q aria-label="Question to ask">' + opts + '</select><button type="button" data-a="ask"' + (g.busy ? ' disabled' : '') + '>Ask</button><button type="button" class="bad" data-a="guess"' + (g.sel < 0 || g.busy ? ' disabled' : '') + '>Final guess' + (g.sel >= 0 ? ': ' + C[g.sel].n : '') + '</button></div><p style="font-size:12px;opacity:.8">Tap a card to select it for your final guess. Cards the answers rule out are crossed off for you.</p>' + logHTML();
    } else if (st === 'r2') {
      var b = S.b;
      h = head() + '<h2>Round 2: Opposition research</h2><p>' + (b.over ? '' : 'Tap a square on the <b>rival\'s</b> grid to investigate it. ') + 'Scandals found: you <b>' + b.hitsP + '/7</b>, rival <b>' + b.hitsC + '/7</b>.</p>' + boardsHTML(b) + logHTML();
    } else if (st === 'r3') {
      h = head() + '<h2>Round 3: Election night</h2>' + r3HTML();
    } else if (st === 'end' || st.slice(-3) === 'end') { h = head() + endHTML(); }
    box.innerHTML = h; var lg = box.querySelector('.sw-log'); if (lg) { lg.scrollTop = lg.scrollHeight; } bind();
  }
  function bind() {
    box.querySelectorAll('[data-a]').forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-a')); }); });
    box.querySelectorAll('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { r1start(+b.getAttribute('data-pick')); }); });
    box.querySelectorAll('[data-sel]').forEach(function (b) { b.addEventListener('click', function () { var i = +b.getAttribute('data-sel'); S.g.sel = S.g.sel === i ? -1 : i; render(); }); });
    box.querySelectorAll('[data-cell]').forEach(function (b) { b.addEventListener('click', function () { r2fire(+b.getAttribute('data-cell')); }); });
    box.querySelectorAll('[data-n]').forEach(function (b) { b.addEventListener('click', function () { r3click(+b.getAttribute('data-n')); }); b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); r3click(+b.getAttribute('data-n')); } }); });
  }
  function act(a) {
    if (a === 'start') { S.st = 'r1pick'; render(); }
    else if (a === 'ask') { r1ask(+box.querySelector('[data-q]').value); }
    else if (a === 'guess') { r1guess(S.g.sel); }
    else if (a === 'next1') { r2start(); } else if (a === 'next2') { r3start(); }
    else if (a === 'again') { clearT(); fresh(); render(); }
    else if (a === 'roll') { r3attack(false); } else if (a === 'blitz') { r3attack(true); } else if (a === 'endturn') { r3end(); } else if (a === 'done') { S.r.ph = 'attack'; S.r.sel = -1; log('Reinforcements done. Choose a state to attack from.'); render(); }
  }
  /* ---------- round 1 ---------- */
  function r1start(i) {
    S.g = { mine: i, theirs: rnd(C.length), sel: -1, elim: C.map(function () { return false; }), asked: [], cpuRem: C.map(function (c, k) { return k; }), cpuAsked: [], busy: false };
    S.log = ['You chose ' + C[i].n + '. The rival chose in secret. Ask away.']; S.st = 'r1'; render();
  }
  function r1ask(qi) {
    var g = S.g; if (g.busy || g.asked.indexOf(qi) >= 0) { return; } var ans = Q[qi].f(C[g.theirs]); g.asked.push(qi);
    C.forEach(function (c, i) { if (Q[qi].f(c) !== ans) { g.elim[i] = true; } });
    log('You: ' + Q[qi].t + ' ' + (ans ? 'YES' : 'NO')); g.busy = true; render(); later(r1cpu, 900);
  }
  function r1cpu() {
    var g = S.g; if (S.st !== 'r1') { return; }
    if (g.cpuRem.length === 1) { log('The rival names ' + C[g.cpuRem[0]].n + ' and is right.'); return r1end(false); }
    var best = [], rem = g.cpuRem;
    Q.forEach(function (q, i) { if (g.cpuAsked.indexOf(i) >= 0) { return; } var y = rem.filter(function (k) { return q.f(C[k]); }).length; if (y > 0 && y < rem.length) { best.push([Math.abs(y - rem.length / 2), i]); } });
    best.sort(function (a, b) { return a[0] - b[0]; }); var pick = best.length ? (Math.random() < .3 && best.length > 2 ? best[rnd(Math.min(4, best.length))][1] : best[0][1]) : -1;
    if (pick < 0) { log('The rival is stuck and guesses ' + C[rem[rnd(rem.length)]].n + '.'); return r1end(false); }
    var ans = Q[pick].f(C[g.mine]); g.cpuAsked.push(pick); g.cpuRem = rem.filter(function (k) { return Q[pick].f(C[k]) === ans; });
    log('Rival: ' + Q[pick].t + ' ' + (ans ? 'YES' : 'NO') + ' (they have ' + g.cpuRem.length + ' left)'); g.busy = false; render();
  }
  function r1guess(i) { var g = S.g; if (i < 0 || g.busy) { return; } if (i === g.theirs) { log('You name ' + C[i].n + ' and you are right!'); r1end(true); } else { log('You name ' + C[i].n + '. Wrong! The rival\'s candidate was ' + C[g.theirs].n + '.'); r1end(false); } }
  function r1end(won) { S.win.p += won ? 1 : 0; S.win.c += won ? 0 : 1; if (won) { S.bonus.p += 2; } else { S.bonus.c += 2; } S.st = 'r1end'; S.res = won; render(); }
  /* ---------- round 2 ---------- */
  function place() {
    var cells = new Array(BN * BN).fill(-1), ok = false;
    SHIPS.forEach(function (sh, id) { var done = false; while (!done) { var h = Math.random() < .5, r = rnd(h ? BN : BN - sh[1] + 1), c = rnd(h ? BN - sh[1] + 1 : BN), idx = [], free = true; for (var k = 0; k < sh[1]; k++) { var p = (h ? r : r + k) * BN + (h ? c + k : c); if (cells[p] >= 0) { free = false; } idx.push(p); } if (free) { idx.forEach(function (p) { cells[p] = id; }); done = true; } } });
    return { s: cells, shot: new Array(BN * BN).fill(0) };
  }

  var EVN = ['Hot mic caught live', 'Tax return leaked', 'Old photo surfaces'];
  function ico(id) {
    var s = '<svg viewBox="0 0 48 48" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + EVN[id] + '" xmlns="http://www.w3.org/2000/svg">';
    if (id === 0) { s += '<rect x="17" y="4" width="14" height="22" rx="7" fill="#6b7280" stroke="#1b1f33" stroke-width="2"/><path d="M19 11h10M19 15h10M19 19h10" stroke="#cbd5e1" stroke-width="1.5"/><path d="M12 22a12 12 0 0 0 24 0" fill="none" stroke="#1b1f33" stroke-width="2.5"/><path d="M24 34v7M17 42h14" stroke="#1b1f33" stroke-width="2.5"/><circle cx="40" cy="8" r="5" fill="#ff3b30" stroke="#1b1f33" stroke-width="1.5"/><text x="40" y="11" text-anchor="middle" font-size="7" font-weight="700" fill="#fff" font-family="monospace">ON</text>'; }
    else if (id === 1) { s += '<rect x="9" y="3" width="30" height="42" fill="#fffdf0" stroke="#1b1f33" stroke-width="2"/><path d="M14 11h20M14 17h20M14 23h14" stroke="#9aa3b5" stroke-width="2"/><text x="31" y="38" text-anchor="middle" font-size="16" font-weight="700" fill="#2d8a4e" font-family="monospace">$</text><g transform="rotate(-18 28 30)"><rect x="12" y="25" width="26" height="11" fill="none" stroke="#d62d20" stroke-width="2"/><text x="25" y="34" text-anchor="middle" font-size="8" font-weight="700" fill="#d62d20" font-family="monospace">AUDIT</text></g>'; }
    else { s += '<g transform="rotate(-8 24 24)"><rect x="6" y="5" width="36" height="38" fill="#fff" stroke="#1b1f33" stroke-width="2"/><rect x="10" y="9" width="28" height="23" fill="#c9a86a"/><circle cx="19" cy="19" r="4" fill="#5b4326"/><path d="M12 32c0-7 4-9 7-9s7 2 7 9z" fill="#5b4326"/><circle cx="30" cy="20" r="3.6" fill="#7a5c36"/><path d="M23 32c0-6 3-8 7-8s7 2 7 8z" fill="#7a5c36"/><rect x="16" y="1" width="16" height="6" fill="#ffe96e" opacity=".85"/></g>'; }
    return s + '</svg>';
  }
  function exposed(bd) {
    var o = '';
    SHIPS.forEach(function (sh, id) {
      if (!sunk(bd, id)) { return; }
      var r0 = 9, r1 = -1, c0 = 9, c1 = -1;
      bd.s.forEach(function (v, i) { if (v === id) { var r = Math.floor(i / BN), c = i % BN; r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); } });
      var k = '(100% + .25em) / ' + BN;
      o += '<div class="sw-ex" style="left:calc(' + c0 + ' * ' + k + ');top:calc(' + r0 + ' * ' + k + ');width:calc(' + (c1 - c0 + 1) + ' * ' + k + ' - .25em);height:calc(' + (r1 - r0 + 1) + ' * ' + k + ' - .25em)" title="' + EVN[id] + '">' + ico(id) + '</div>';
    });
    return o;
  }
  function evid(bd) {
    var o = '';
    SHIPS.forEach(function (sh, id) { if (sunk(bd, id)) { o += '<figure class="sw-ev">' + ico(id) + '<figcaption>' + EVN[id] + '</figcaption></figure>'; } });
    return '<div class="sw-evs" aria-live="polite">' + o + '</div>';
  }
  function cells(bd, enemy) {
    return bd.s.map(function (id, i) {
      var sh = bd.shot[i], cls = '', tx = '';
      if (sh) { cls = id >= 0 ? 'h' : 'm'; tx = id >= 0 ? '✖' : '·'; if (id >= 0 && sunk(bd, id)) { cls = 's'; tx = '✖'; } } else if (!enemy && id >= 0) { cls = 'mine'; }
      return '<button type="button" class="' + cls + '"' + (enemy && !sh && !S.b.over && !S.b.busy ? ' data-cell="' + i + '"' : ' disabled') + ' aria-label="Square ' + 'ABCDEF'[i % BN] + (Math.floor(i / BN) + 1) + (sh ? (id >= 0 ? ', scandal found' : ', nothing') : '') + '">' + tx + '</button>';
    }).join('');
  }
  function sunk(bd, id) { return bd.s.every(function (v, i) { return v !== id || bd.shot[i]; }); }
  function count(bd) { return bd.s.filter(function (v, i) { return v >= 0 && bd.shot[i]; }).length; }
  function r2start() { S.b = { enemy: place(), mine: place(), hitsP: 0, hitsC: 0, busy: false, over: false, tgt: [] }; S.log = ['Find the rival\'s three hidden scandals: Hot Mic (3), Tax Return (2), Old Photo (2).']; S.st = 'r2'; render(); }
  function r2fire(i) {
    var b = S.b; if (b.over || b.busy || b.enemy.shot[i]) { return; } b.enemy.shot[i] = 1; var id = b.enemy.s[i];
    if (id >= 0) { b.hitsP = count(b.enemy); log('You investigate ' + 'ABCDEF'[i % BN] + (Math.floor(i / BN) + 1) + ': a scandal!' + (sunk(b.enemy, id) ? ' You expose their ' + SHIPS[id][0] + '!' : '')); } else { log('You investigate ' + 'ABCDEF'[i % BN] + (Math.floor(i / BN) + 1) + ': nothing there.'); }
    if (b.hitsP === 7) { return r2end(true); } b.busy = true; render(); later(r2cpu, 800);
  }
  function r2cpu() {
    var b = S.b; if (S.st !== 'r2') { return; } var i = -1;
    while (b.tgt.length && i < 0) { var t = b.tgt.shift(); if (!b.mine.shot[t]) { i = t; } }
    if (i < 0) { var opts = []; b.mine.shot.forEach(function (s, k) { if (!s && ((k % BN) + Math.floor(k / BN)) % 2 === 0) { opts.push(k); } }); if (!opts.length) { b.mine.shot.forEach(function (s, k) { if (!s) { opts.push(k); } }); } i = opts[rnd(opts.length)]; }
    b.mine.shot[i] = 1; var id = b.mine.s[i];
    if (id >= 0) { var r = Math.floor(i / BN), c = i % BN; [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) { if (p[0] >= 0 && p[0] < BN && p[1] >= 0 && p[1] < BN) { b.tgt.push(p[0] * BN + p[1]); } }); b.hitsC = count(b.mine); log('Rival investigates ' + 'ABCDEF'[c] + (r + 1) + ': they found your scandal!' + (sunk(b.mine, id) ? ' Your ' + SHIPS[id][0] + ' is exposed.' : '')); } else { log('Rival investigates ' + 'ABCDEF'[i % BN] + (Math.floor(i / BN) + 1) + ': nothing.'); }
    b.busy = false; if (b.hitsC === 7) { return r2end(false); } render();
  }
  function r2end(won) { S.b.over = true; S.win.p += won ? 1 : 0; S.win.c += won ? 0 : 1; if (won) { S.bonus.p += 2; } else { S.bonus.c += 2; } S.st = 'r2end'; S.res = won; render(); }
  /* ---------- round 3 ---------- */
  function r3start() {
    var own = [0, 3, 6, 7], R = { o: ST.map(function (s, i) { return own.indexOf(i) >= 0 ? 0 : 1; }), n: ST.map(function () { return 3; }), turn: 0, num: 1, ph: 'reinforce', pool: 0, sel: -1, tgt: -1, over: false, busy: false };
    var sp = S.bonus.p, sc = S.bonus.c; while (sp > 0) { var mine = R.o.map(function (o, i) { return o === 0 ? i : -1; }).filter(function (i) { return i >= 0; }); R.n[mine[sp % mine.length]]++; sp--; }
    while (sc > 0) { var th = R.o.map(function (o, i) { return o === 1 ? i : -1; }).filter(function (i) { return i >= 0; }); R.n[th[sc % th.length]]++; sc--; }
    S.r = R; S.log = ['Election night. You hold Northmark, Westvale, Southfork and Gulfcoast. Bonus staff from your rounds are already placed.']; S.st = 'r3'; startTurn0();
  }
  function income(o) { var n = S.r.o.filter(function (x) { return x === o; }).length; return Math.max(3, Math.floor(n / 2)) + (S.r.o[CAP] === o ? 2 : 0); }
  function startTurn0() { var R = S.r; R.turn = 0; R.ph = 'reinforce'; R.pool = income(0); R.sel = -1; log('Turn ' + R.num + ': place ' + R.pool + ' staff on your states (the Capital is worth +2).'); render(); }
  function r3HTML() {
    var R = S.r, svg = '<svg class="sw-map" viewBox="0 0 1000 600" role="group" aria-label="Map of the eight states of Veridia">' + ED.map(function (e) { return '<line x1="' + ST[e[0]][1] + '" y1="' + ST[e[0]][2] + '" x2="' + ST[e[1]][1] + '" y2="' + ST[e[1]][2] + '" stroke="#4a6f94" stroke-width="3" stroke-dasharray="8 6"/>'; }).join('');
    ST.forEach(function (s, i) {
      var col = R.o[i] === 0 ? PCOL[0] : PCOL[1], can = (R.ph === 'reinforce' && R.o[i] === 0 && R.turn === 0) || (R.ph === 'attack' && R.turn === 0 && ((R.o[i] === 0 && R.n[i] > 1) || (R.sel >= 0 && NB[R.sel].indexOf(i) >= 0 && R.o[i] === 1))), hl = i === R.sel;
      svg += '<g class="sw-n" data-n="' + i + '" tabindex="0" role="button" aria-label="' + s[0] + ', ' + (R.o[i] === 0 ? 'yours' : 'rival') + ', ' + R.n[i] + ' staff"><circle class="ring" cx="' + s[1] + '" cy="' + s[2] + '" r="' + (i === CAP ? 62 : 54) + '" fill="' + col + '" stroke="' + (hl ? '#fff' : can ? '#3ddc84' : '#0b1320') + '" stroke-width="' + (hl ? 6 : can ? 5 : 3) + '"/><text x="' + s[1] + '" y="' + (s[2] - 2) + '" text-anchor="middle" fill="' + (R.o[i] === 0 ? '#fff' : '#1b1f33') + '" font-size="26">' + R.n[i] + '</text><text x="' + s[1] + '" y="' + (s[2] + 20) + '" text-anchor="middle" fill="' + (R.o[i] === 0 ? '#e6f0ff' : '#1b1f33') + '" font-size="12">' + s[0] + '</text></g>';
    });
    svg += '</svg>';
    var mine = R.o.filter(function (x) { return x === 0; }).length, acts = '';
    if (R.over) { return svg; }
    if (R.turn === 0 && R.ph === 'reinforce') { acts = '<span>Place staff: <b>' + R.pool + '</b> left. Tap your states.</span>'; }
    else if (R.turn === 0) { var can = R.sel >= 0 && R.tgt >= 0; acts = '<button type="button" data-a="roll"' + (can ? '' : ' disabled') + '>Attack once</button><button type="button" data-a="blitz"' + (can ? '' : ' disabled') + '>Attack until done</button><button type="button" class="alt" data-a="endturn">End turn</button>'; }
    else { acts = '<span>The rival is campaigning...</span>'; }
    return '<p>Turn ' + Math.min(R.num, 12) + ' of 12. You hold <b>' + mine + '</b> of 8 states. ' + (R.ph === 'attack' && R.turn === 0 ? 'Tap one of your states with 2+ staff, then an adjacent rival state.' : '') + '</p>' + svg + '<div class="sw-row">' + acts + '</div>' + logHTML();
  }
  function r3click(i) {
    var R = S.r; if (R.over || R.turn !== 0 || R.busy) { return; }
    if (R.ph === 'reinforce') { if (R.o[i] !== 0) { return; } R.n[i]++; R.pool--; if (R.pool <= 0) { R.ph = 'attack'; log('Reinforcements placed. Choose a state to attack from.'); } render(); }
    else if (R.ph === 'attack') { if (R.o[i] === 0 && R.n[i] > 1) { R.sel = i; R.tgt = -1; } else if (R.sel >= 0 && R.o[i] === 1 && NB[R.sel].indexOf(i) >= 0) { R.tgt = i; } render(); }
  }
  function dice(n) { var d = []; for (var i = 0; i < n; i++) { d.push(1 + rnd(6)); } return d.sort(function (a, b) { return b - a; }); }
  function battle(a, d, who) {
    var R = S.r, ad = dice(Math.min(3, R.n[a] - 1)), dd = dice(Math.min(2, R.n[d])), la = 0, ld = 0;
    for (var k = 0; k < Math.min(ad.length, dd.length); k++) { if (ad[k] > dd[k]) { ld++; } else { la++; } }
    R.n[a] -= la; R.n[d] -= ld; var res = who + ' ' + ST[a][0] + ' attacks ' + ST[d][0] + ': [' + ad.join(',') + '] vs [' + dd.join(',') + '] ';
    if (R.n[d] <= 0) { R.o[d] = R.o[a]; var mv = Math.max(ad.length, 1); mv = Math.min(mv, R.n[a] - 1); R.n[d] = Math.max(1, mv); R.n[a] -= R.n[d]; log(res + '=> ' + ST[d][0] + ' falls!'); return 'won'; }
    log(res + '=> attacker -' + la + ', defender -' + ld); return R.n[a] < 2 ? 'spent' : 'go';
  }
  function checkEnd() {
    var R = S.r, mine = R.o.filter(function (x) { return x === 0; }).length;
    if (mine === 8) { return r3finish(true, 'You hold all eight states.'); } if (mine === 0) { return r3finish(false, 'The rival holds all eight states.'); } return false;
  }
  function r3attack(all) {
    var R = S.r; if (R.sel < 0 || R.tgt < 0) { return; } var r, n = 0;
    do { r = battle(R.sel, R.tgt, 'You:'); n++; } while (all && r === 'go' && n < 40);
    if (r === 'won') { R.tgt = -1; if (R.n[R.sel] < 2) { R.sel = -1; } } else if (r === 'spent') { R.sel = -1; R.tgt = -1; }
    if (checkEnd()) { return; } render();
  }
  function r3end() {
    var R = S.r; if (R.over) { return; } R.turn = 1; R.busy = true; R.sel = -1; R.tgt = -1; log('You end your turn.'); render(); later(cpuTurn, 700);
  }
  function cpuTurn() {
    var R = S.r; if (R.over) { return; } var pool = income(1);
    while (pool > 0) { var best = -1, bs = -1; R.o.forEach(function (o, i) { if (o !== 1) { return; } var sc = 0; NB[i].forEach(function (nb) { if (R.o[nb] === 0) { sc += 3 + Math.max(0, 5 - R.n[nb]); } }); if (i === CAP) { sc += 2; } sc -= R.n[i] * .2; if (sc > bs) { bs = sc; best = i; } }); if (best < 0) { break; } R.n[best]++; pool--; }
    log('Rival places ' + income(1) + ' staff.'); var moves = 0, any = true;
    while (any && moves < 12) {
      any = false; var cand = null, cs = -1e9;
      R.o.forEach(function (o, a) { if (o !== 1 || R.n[a] < 3) { return; } NB[a].forEach(function (d) { if (R.o[d] !== 0) { return; } var sc = R.n[a] - R.n[d] + (d === CAP ? 2 : 0); if (sc > cs) { cs = sc; cand = [a, d]; } }); });
      if (cand && cs >= 1) { var r, n = 0; do { r = battle(cand[0], cand[1], 'Rival:'); n++; } while (r === 'go' && R.n[cand[0]] - R.n[cand[1]] >= 1 && n < 30); any = true; moves++; if (checkEnd()) { return; } }
    }
    R.num++; if (R.num > 12) { var m = R.o.filter(function (x) { return x === 0; }).length; if (m !== 4) { return r3finish(m > 4, 'After 12 turns you hold ' + m + ' of 8 states.'); } var sp = 0, sc = 0; R.o.forEach(function (o, i) { if (o === 0) { sp += R.n[i]; } else { sc += R.n[i]; } }); return r3finish(sp >= sc, 'States are tied 4 to 4, so staff decide: you ' + sp + ', rival ' + sc + '.'); }
    R.busy = false; startTurn0();
  }
  function r3finish(won, why) { S.r.over = true; S.win.p += won ? 1 : 0; S.win.c += won ? 0 : 1; log(why); S.st = 'r3end'; S.res = won; S.why = why; render(); }
  function boardsHTML(b) { return '<div class="sw-boards"><div><p><b>Rival grid</b></p><div class="sw-bw"><div class="sw-b" data-eb>' + cells(b.enemy, true) + '</div>' + exposed(b.enemy) + '</div>' + evid(b.enemy) + '</div><div><p><b>Your grid</b> (your scandals shown)</p><div class="sw-bw"><div class="sw-b">' + cells(b.mine, false) + '</div>' + exposed(b.mine) + '</div>' + evid(b.mine) + '</div></div>'; }
  function endHTML() {
    var st = S.st, won = S.res;
    if (st === 'r1end') { return '<h2>' + (won ? 'You win the primary!' : 'The rival wins the primary') + '</h2><p>' + (won ? 'You name the rival\'s candidate and send <b>2 bonus staff</b> to your campaign.' : 'The rival sends <b>2 bonus staff</b> to their campaign.') + '</p>' + logHTML() + '<p><button type="button" data-a="next1">Round 2: Opposition research</button></p>'; }
    if (st === 'r2end') { return '<h2>' + (won ? 'Scandals exposed!' : 'Your scandals were exposed') + '</h2><p>' + (won ? 'You found all seven squares first and earn <b>2 bonus staff</b>.' : 'The rival found all seven of your squares first and earns <b>2 bonus staff</b>.') + '</p>' + boardsHTML(S.b) + logHTML() + '<p><button type="button" data-a="next2">Round 3: Election night</button></p>'; }
    return '<h2>' + (won ? 'YOU WIN THE ELECTION!' : 'THE RIVAL WINS THE ELECTION') + '</h2><p>' + esc(S.why) + '</p><p>Rounds won: you ' + S.win.p + ', rival ' + S.win.c + '.</p>' + logHTML() + '<p><button type="button" data-a="again">Play again</button></p>';
  }
  function mount(k, el) {
    if (k !== 'campaign') { clearT(); return; }
    box = el.querySelector('[data-pc]'); if (!box) { return; } clearT(); fresh(); render();
    var pcw = el.querySelector('[data-pcw]'), stg = el.querySelector('[data-st]');
    function fit() { var w = pcw.clientWidth, h = pcw.clientHeight; if (!w || !h) { return; } var W = w >= 600 ? 900 : 420, s = w / W; stg.style.width = W + 'px'; stg.style.height = (h / s) + 'px'; stg.style.transform = 'scale(' + s + ')'; stg.classList.toggle('sw-sm', W === 420); }
    fit(); if (root.ResizeObserver) { new ResizeObserver(fit).observe(pcw); } else { root.addEventListener('resize', fit); } setTimeout(fit, 120);
    root.Campaign._d = { S: function () { return S; }, fast: function (f) { FAST = !!f; }, C: C, Q: Q, r1start: r1start, r1ask: r1ask, r1guess: r1guess, r2start: r2start, r2fire: r2fire, r3start: r3start };
  }
  var st = document.createElement('style'); st.id = 'sw-css'; st.textContent = CSS; document.head.appendChild(st);
  root.Campaign = { html: html, mount: mount };
})(window);
