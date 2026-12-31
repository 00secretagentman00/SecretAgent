/* AgentBattle: a retro turn-based battle between YOU (a shadow) and the Secret Agent (black suit, hat and trenchcoat).
   The fight rotates through four airport locations: security checkpoint, airplane cabin, tarmac and airport lounge.
   Your moves are travel complaints; his are the little horrors of flying. Opens from the title-card radar when the blip is shot.
   Always has an exit to the lobby. AgentBattle.start({onExit}) / AgentBattle.stop() */
(function (root) {
  'use strict';
  var cur = null;

  function css() {
    if (document.getElementById('ab-css')) { return; }
    var s = document.createElement('style'); s.id = 'ab-css';
    s.textContent = '.ab-ov{position:fixed;inset:0;z-index:100000;background:#07070c;display:flex;align-items:center;justify-content:center;font-family:"Courier New",monospace;opacity:0;transition:opacity .35s}.ab-ov.on{opacity:1}' +
      '.ab-box{width:min(96vw,128vh,900px);position:relative}.ab-cv{display:block;width:100%;image-rendering:pixelated;border:4px solid #1b1b22;border-radius:8px 8px 0 0;background:#000}' +
      '.ab-panel{display:flex;border:4px solid #1b1b22;border-top:0;background:#f4efd8;border-radius:0 0 8px 8px;min-height:clamp(96px,22vw,190px)}' +
      '.ab-txt{flex:1 1 52%;padding:12px 14px;font:700 clamp(13px,2.5vw,21px)/1.5 "Courier New",monospace;color:#16161b;border-right:4px solid #1b1b22;min-width:0}' +
      '.ab-menu{flex:0 0 48%;display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px;background:#2b3a67;align-content:center}.ab-menu:empty{display:none}' +
      '.ab-menu button{font:700 clamp(12px,2.2vw,17px) "Courier New",monospace;min-height:44px;border:3px solid #111;background:#f4efd8;color:#111;border-radius:6px;cursor:pointer;text-align:left;padding:6px 10px;line-height:1.15}' +
      '.ab-menu button small{display:block;font-weight:400;font-size:.72em;opacity:.7}.ab-menu button:hover,.ab-menu button:focus-visible{background:#ffd54a;outline:none}.ab-menu button:disabled{opacity:.4;cursor:default;background:#bbb}' +
      '.ab-menu button.wide{grid-column:1/-1;text-align:center}' +
      '.ab-bub{position:absolute;left:36%;top:8%;width:31%;box-sizing:border-box;padding:.55em .7em;background:#fff;color:#16161b;border:3px solid #16161b;border-radius:14px;font:700 clamp(11px,2.1vw,17px)/1.3 "Courier New",monospace;text-align:center;z-index:2;pointer-events:none;box-shadow:3px 3px 0 rgba(0,0,0,.35);animation:abpop .18s ease-out}.ab-bub[hidden]{display:none}' +
      '.ab-bub:after{content:"";position:absolute;top:100%;width:0;height:0;border:10px solid transparent;border-top-color:#16161b;margin-top:-1px}.ab-bub.me:after{left:6%}.ab-bub.en:after{right:8%}.ab-bub.me{top:30%}.ab-bub.en{top:6%}' +
      '@keyframes abpop{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}' +
      '.ab-x{position:absolute;top:10px;right:10px;z-index:3;font:700 14px "IBM Plex Mono","Courier New",monospace;padding:9px 12px;min-width:44px;border:2px solid #fff;background:rgba(0,0,0,.65);color:#fff;border-radius:6px;cursor:pointer}.ab-x:hover,.ab-x:focus-visible{background:#8e1b14}';
    document.head.appendChild(s);
  }

  var COMPLAINTS = [
    'Why is the "quick" security line forty minutes long?',
    'I paid for legroom and got a suggestion of legroom.',
    'Who decided a pretzel counts as a meal?',
    'My window seat has no window. Explain yourself.',
    'The "free" Wi-Fi costs $29.99!',
    'Why does boarding group 9 even exist?',
    'The seatbelt sign is on. The turbulence is on my face.',
    'The overhead bin is full of someone\u2019s entire apartment.',
    'My complimentary water is a thimble.',
    'Airport coffee costs more than my flight!',
    'Why is my gate always the very last gate?',
    'I took my shoes off for THIS?'
  ];
  var MV = [
    { n: 'COMPLAINT', sub: 'Loud and relatable', lo: 12, hi: 18, acc: 95, pp: 25, k: 'complain' },
    { n: 'BATTERY DRAIN', sub: 'Zaps his phone', lo: 6, hi: 10, acc: 90, pp: 12, k: 'drain' },
    { n: 'UPGRADE!', sub: 'Flight attendant assist', lo: 28, hi: 38, acc: 70, pp: 5, k: 'upgrade' },
    { n: 'RECLINE SEAT', sub: 'Halves his hits', lo: 6, hi: 9, acc: 100, pp: 10, k: 'recline' }
  ];
  var EM = [
    { n: 'FLIGHT DELAY', lo: 12, hi: 18, acc: 90, say: 'Your flight has been delayed. Again.', fx: 'delay' },
    { n: 'BAGGAGE FEES', lo: 14, hi: 22, acc: 85, say: 'That bag is $75. Your personal item is $40.', fx: 'fees' },
    { n: 'OVERPRICED GROSS FOOD', lo: 8, hi: 14, acc: 100, say: 'Enjoy this $19 sandwich. It was warm once.', fx: 'food' },
    { n: 'MIDDLE SEAT SQUEEZE', lo: 10, hi: 16, acc: 95, say: 'I\u2019m taking both armrests.', fx: 'squeeze' }
  ];
  var LOCS = ['SECURITY CHECKPOINT', 'AIRPLANE CABIN', 'TARMAC', 'AIRPORT LOUNGE'];

  /* ---------- drawing helpers ---------- */
  function rect(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ell(c, col, x, y, rx, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  function rrect(c, col, x, y, w, h, r) { c.fillStyle = col; c.beginPath(); if (c.roundRect) { c.roundRect(x, y, w, h, r); } else { c.rect(x, y, w, h); } c.fill(); }

  /* the Secret Agent: black suit, black fedora, black trenchcoat, white shirt, red tie, dark glasses, briefcase */
  function agent(c, x, y, sc, t, lunge) {
    var bob = Math.sin(t * 3) * 1.2 * sc; c.save(); c.translate(x, y + bob); c.scale(sc, sc);
    c.shadowColor = 'rgba(190,210,255,.55)'; c.shadowBlur = 2;
    rect(c, '#0e0e14', -7, -16, 6, 16); rect(c, '#0e0e14', 1, -16, 6, 16); rect(c, '#050507', -8, -3, 8, 3); rect(c, '#050507', 0, -3, 8, 3);
    c.fillStyle = '#17171d'; c.beginPath(); c.moveTo(-14, -46); c.lineTo(14, -46); c.lineTo(19, -12); c.lineTo(-19, -12); c.closePath(); c.fill();
    c.shadowBlur = 0; rect(c, '#2a2a33', -19, -26, 38, 3); rect(c, '#f2f2f2', -4, -46, 8, 14); rect(c, '#b02a2a', -1.4, -45, 2.8, 13); rect(c, '#101016', -14, -46, 7, 20); rect(c, '#101016', 7, -46, 7, 20);
    c.shadowBlur = 2; rect(c, '#1c1c23', -20, -44, 5, 24); rect(c, '#1c1c23', 15, -44, 5, 24); rect(c, '#3a2a1a', 16, -23, 14, 10); rect(c, '#241a10', 20, -26, 6, 3);
    c.shadowBlur = 0; rect(c, '#e0b48c', -3, -50, 6, 5); c.fillStyle = '#e0b48c'; c.beginPath(); c.arc(0, -54, 8, 0, 7); c.fill(); rect(c, '#050507', -7.5, -56, 15, 3.6); rect(c, '#6a6a78', -6, -56, 4, 1.2);
    c.shadowBlur = 2; c.fillStyle = '#0a0a0e'; c.beginPath(); c.ellipse(0, -59, 16, 3.4, 0, 0, 7); c.fill(); rect(c, '#0a0a0e', -9, -70, 18, 12); c.shadowBlur = 0; rect(c, '#4a4a55', -9, -63, 18, 3);
    c.restore();
  }
  /* you: a shadow, seen from behind, with a backpack and a cap. A pale rim glow keeps it readable on any background. */
  function player(c, x, y, sc, t) {
    var K = '#0a0d17', bob = Math.sin(t * 2.4 + 1) * 1 * sc; c.save(); c.translate(x, y + bob); c.scale(sc, sc); c.shadowColor = 'rgba(170,200,255,.75)'; c.shadowBlur = 3;
    rect(c, K, -8, -18, 7, 18); rect(c, K, 1, -18, 7, 18); rect(c, K, -9, -3, 8, 3); rect(c, K, 1, -3, 8, 3);
    rect(c, K, -12, -48, 24, 31); rect(c, K, -17, -46, 5, 22); rect(c, K, 12, -46, 5, 22); rrect(c, K, -14, -53, 28, 33, 5); rect(c, K, -3, -54, 6, 5);
    c.fillStyle = K; c.beginPath(); c.arc(0, -59, 8.5, 0, 7); c.fill(); rect(c, K, -9, -68, 18, 7); c.shadowBlur = 0;
    c.strokeStyle = 'rgba(170,200,255,.35)'; c.lineWidth = 1; c.strokeRect(-9, -34, 18, 12); c.restore();
  }
  function attendant(c, x, y, sc, t) {
    c.save(); c.translate(x, y); c.scale(sc, sc); var st = Math.sin(t * 16) * 2;
    rect(c, '#e8b99a', -5 + st, -16, 4, 16); rect(c, '#e8b99a', 1 - st, -16, 4, 16); rect(c, '#101018', -6 + st, -3, 6, 3); rect(c, '#101018', 0 - st, -3, 6, 3);
    c.fillStyle = '#1d3a6b'; c.beginPath(); c.moveTo(-9, -44); c.lineTo(9, -44); c.lineTo(11, -16); c.lineTo(-11, -16); c.closePath(); c.fill(); rect(c, '#e63946', -4, -44, 8, 5); rect(c, '#ffd34a', -1, -38, 2, 2);
    rect(c, '#1d3a6b', -14, -42, 5, 18); rect(c, '#1d3a6b', 9, -42, 5, 18); rect(c, '#c9cdd6', 10, -26, 18, 7); rect(c, '#8a8f9c', 12, -19, 14, 3);
    c.fillStyle = '#e8b99a'; c.beginPath(); c.arc(0, -50, 7, 0, 7); c.fill(); c.fillStyle = '#4a2a14'; c.beginPath(); c.arc(0, -52, 7.5, Math.PI, 0); c.fill(); c.beginPath(); c.arc(-7, -48, 3.2, 0, 7); c.fill(); rect(c, '#1d3a6b', -6, -60, 12, 4);
    c.restore();
  }

  /* ---------- the four locations ---------- */
  function locBg(c, i, t) {
    var k;
    if (i === 0) { /* security checkpoint */
      rect(c, '#cfd8e3', 0, 0, 320, 84); rect(c, '#b7c3d2', 0, 70, 320, 14); rect(c, '#8f98a6', 0, 84, 320, 60);
      for (k = 0; k < 16; k++) { rect(c, 'rgba(0,0,0,.12)', k * 20, 84, 1, 60); } for (k = 0; k < 4; k++) { rect(c, 'rgba(0,0,0,.1)', 0, 84 + k * 16, 320, 1); }
      rect(c, '#1b2a4a', 100, 8, 120, 18); c.font = 'bold 11px "Courier New",monospace'; c.textAlign = 'center'; c.fillStyle = '#ffd34a'; c.fillText('SECURITY', 160, 21);
      rect(c, '#46505e', 6, 40, 8, 46); rect(c, '#46505e', 52, 40, 8, 46); rect(c, '#46505e', 6, 36, 54, 8); rect(c, Math.floor(t * 2) % 2 ? '#3fe08a' : '#1f6a43', 29, 38, 8, 4);
      rect(c, '#3a4150', 232, 56, 84, 30); rect(c, '#222833', 232, 50, 84, 8); rect(c, '#2d3340', 252, 40, 40, 16); for (k = 0; k < 4; k++) { rect(c, '#bcc6d4', 238 + k * 20, 60, 16, 7); } rrect(c, '#c0392b', 262, 44, 20, 12, 2);
      for (k = 0; k < 5; k++) { rect(c, '#2a2f3b', 80 + k * 30, 66, 3, 20); } rect(c, '#2b6cb0', 80, 70, 120, 3);
    } else if (i === 1) { /* airplane cabin */
      rect(c, '#dfe3ea', 0, 0, 320, 90); rect(c, '#2e3f66', 0, 90, 320, 54); rect(c, '#3a4d7a', 90, 90, 140, 54);
      for (k = 0; k < 6; k++) { rrect(c, '#f4f6fa', 6 + k * 52, 2, 46, 20, 5); rect(c, '#c7ccd6', 6 + k * 52, 18, 46, 2); }
      for (k = 0; k < 5; k++) { rrect(c, '#ffffff', 22 + k * 64, 36, 22, 26, 9); rrect(c, '#6cc3ec', 25 + k * 64, 39, 16, 20, 7); rect(c, 'rgba(255,255,255,.6)', 28 + k * 64 + ((t * 8) % 8), 46, 6, 2); }
      rect(c, Math.floor(t * 1.5) % 2 ? '#ffd34a' : '#8a6a1a', 150, 24, 20, 5);
      [[0, 60], [34, 60], [248, 60], [282, 60]].forEach(function (q) { rrect(c, '#2a5db0', q[0], q[1], 34, 40, 6); rrect(c, '#3a73d0', q[0] + 3, q[1] + 3, 28, 18, 5); rect(c, '#e8eefc', q[0] + 9, q[1] + 3, 16, 5); });
      rect(c, 'rgba(255,255,255,.12)', 90, 90, 2, 54); rect(c, 'rgba(255,255,255,.12)', 228, 90, 2, 54);
    } else if (i === 2) { /* tarmac at dusk */
      var bands = ['#1a2347', '#2a2f66', '#4b3a78', '#8e4a7a', '#d96b5c', '#f2a65a', '#ffd28a']; for (k = 0; k < 7; k++) { rect(c, bands[k], 0, k * 12, 320, 12); }
      c.fillStyle = '#ffe3a3'; c.beginPath(); c.arc(262, 84, 17, Math.PI, 0); c.fill(); for (k = 0; k < 24; k++) { rect(c, 'rgba(255,255,255,' + (.25 + .2 * Math.sin(t * 2 + k)) + ')', (k * 53) % 320, (k * 29) % 40, 1, 1); }
      rect(c, '#14162b', 40, 50, 8, 34); rect(c, '#14162b', 35, 43, 18, 9); rect(c, '#ffd54a', 38, 46, 12, 2);
      c.fillStyle = '#e9eef5'; c.beginPath(); c.moveTo(96, 80); c.lineTo(190, 80); c.quadraticCurveTo(212, 78, 220, 72); c.lineTo(190, 66); c.lineTo(100, 66); c.closePath(); c.fill(); rect(c, '#3a77c8', 120, 70, 60, 2); rect(c, '#d8dde6', 150, 54, 6, 12); rect(c, '#6b7480', 134, 82, 4, 4);
      rect(c, '#5a6270', 0, 84, 320, 60); rect(c, '#4d5562', 0, 84, 320, 4); for (k = 0; k < 12; k++) { rect(c, '#e6c34a', k * 28 + 4, 112, 16, 2); } rect(c, '#ff7a1a', 20, 100, 6, 8); rect(c, '#ffffff', 21, 102, 4, 2); rect(c, '#ff7a1a', 290, 96, 6, 8); rect(c, '#ffffff', 291, 98, 4, 2);
    } else { /* airport lounge */
      rect(c, '#5a3a2a', 0, 0, 320, 90); rect(c, '#8a5a3a', 0, 90, 320, 54); for (k = 0; k < 14; k++) { rect(c, 'rgba(0,0,0,.14)', k * 24, 90, 1, 54); }
      rect(c, '#1b1f33', 76, 14, 168, 64); var wg = c.createLinearGradient(0, 16, 0, 76); wg.addColorStop(0, '#2a2f66'); wg.addColorStop(.6, '#d96b5c'); wg.addColorStop(1, '#ffd28a'); c.fillStyle = wg; c.fillRect(79, 17, 162, 58); rect(c, '#e9eef5', 150 + Math.sin(t * .4) * 10, 52, 40, 6); rect(c, '#1b1f33', 158, 17, 3, 58);
      rrect(c, '#1f8a8a', 8, 60, 58, 30, 8); rrect(c, '#2aa7a0', 8, 54, 58, 14, 6); rrect(c, '#1f8a8a', 254, 60, 58, 30, 8); rrect(c, '#2aa7a0', 254, 54, 58, 14, 6);
      rect(c, '#2a1a10', 100, 70, 120, 20); rect(c, '#3a2414', 100, 66, 120, 5); for (k = 0; k < 6; k++) { rect(c, ['#6fd6a0', '#f2a65a', '#e63946'][k % 3], 108 + k * 18, 56, 5, 10); }
      for (k = 0; k < 3; k++) { rect(c, '#2a1a10', 60 + k * 90, 0, 2, 8); c.fillStyle = '#ffd28a'; c.beginPath(); c.arc(61 + k * 90, 12, 6, Math.PI, 0); c.fill(); }
      rect(c, '#6b4423', 290, 96, 14, 16); c.fillStyle = '#2f8a3a'; c.beginPath(); c.arc(297, 92, 12, 0, 7); c.fill();
    }
  }
  function hpBox(c, x, y, w, h, name, lv, shown, max, num, bat) {
    rect(c, '#1b1b22', x - 2, y - 2, w + 4, h + 4); rect(c, '#f4efd8', x, y, w, h);
    c.font = 'bold 9px "Courier New",monospace'; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#16161b'; c.fillText(name, x + 5, y + 4); c.fillText(lv, x + w - 5 - c.measureText(lv).width, y + 4);
    var bx = x + 30, by = y + 17, bw = w - 38, f = Math.max(0, Math.min(1, shown / max));
    rect(c, '#16161b', bx - 1, by - 1, bw + 2, 8); rect(c, '#5a5a62', bx, by, bw, 6); rect(c, f > .5 ? '#3fbf5a' : f > .2 ? '#e8c53a' : '#d8453a', bx, by, bw * f, 6);
    c.font = 'bold 7px "Courier New",monospace'; c.fillStyle = '#d8453a'; c.fillText('HP', x + 6, y + 18);
    if (num) { c.font = 'bold 8px "Courier New",monospace'; c.fillStyle = '#16161b'; var tx = Math.ceil(shown) + ' / ' + max; c.fillText(tx, x + w - 5 - c.measureText(tx).width, y + 27); }
    if (bat != null) { var bf = Math.max(0, bat / 100); c.font = 'bold 7px "Courier New",monospace'; c.fillStyle = '#2b5fa8'; c.fillText('BAT', x + 5, y + 29); rect(c, '#16161b', bx - 1, y + 28, bw + 2, 8); rect(c, '#5a5a62', bx, y + 29, bw, 6); rect(c, bf > .5 ? '#3a86ff' : bf > .2 ? '#e8c53a' : '#d8453a', bx, y + 29, bw * bf, 6); if (bat <= 0) { c.fillStyle = '#d8453a'; c.fillText('DEAD', bx + bw / 2 - 9, y + 29); } }
  }

  /* ---------- sound ---------- */
  var AC = null;
  function beep(f, d, type, v, f2) {
    try { if (!AC) { var A = window.AudioContext || window.webkitAudioContext; if (!A) { return; } AC = new A(); } if (AC.state === 'suspended') { AC.resume(); }
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (f2) { o.frequency.exponentialRampToValueAtTime(f2, t + d); }
      g.gain.setValueAtTime(v || .05, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) { }
  }

  function stop() { if (cur) { cur.kill(); cur = null; } }

  function start(o) {
    o = o || {}; css(); stop();
    var ov = document.createElement('div'); ov.className = 'ab-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Battle with the Secret Agent');
    ov.innerHTML = '<button type="button" class="ab-x" aria-label="Exit the battle and go to the lobby">\u2715 Exit to lobby</button><div class="ab-box"><canvas class="ab-cv" width="320" height="144"></canvas><div class="ab-bub" hidden></div><div class="ab-panel"><div class="ab-txt" aria-live="polite"></div><div class="ab-menu"></div></div></div>';
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    var cv = ov.querySelector('canvas'), c = cv.getContext('2d'), txtEl = ov.querySelector('.ab-txt'), menuEl = ov.querySelector('.ab-menu'), xb = ov.querySelector('.ab-x'), bub = ov.querySelector('.ab-bub');
    var alive = true, raf = 0, t0 = performance.now(), skipFn = null, floats = [], B;
    function fresh() {
      B = { me: { hp: 100, max: 100, shown: 100, guard: 0, snacks: 2, slow: false, queasy: false, pp: MV.map(function (m) { return m.pp; }), off: -130, blink: 0, shake: 0, lunge: 0, vis: 1, drop: 0 },
        en: { hp: 110, max: 110, shown: 110, bat: 100, stun: 0, accMod: 0, off: 130, blink: 0, shake: 0, lunge: 0, vis: 1, drop: 0 }, flash: 0, loc: (typeof o.loc === 'number' ? o.loc : Math.floor(Math.random() * LOCS.length)) % LOCS.length, round: 0, wipe: 0, fa: null };
    }
    fresh();

    function exitNow() { if (!alive) { return; } var cb = o.onExit; stop(); if (cb) { cb(); } }
    cur = { _B: function () { return B; }, kill: function () { alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key, true); try { ov.remove(); } catch (e) { } } };
    xb.addEventListener('click', exitNow);
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); exitNow(); return; }
      if ((e.key === 'Enter' || e.key === ' ') && skipFn && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); e.stopPropagation(); skipFn(); }
      else { e.stopPropagation(); }
    }
    document.addEventListener('keydown', key, true);
    ov.addEventListener('pointerdown', function (e) { if (skipFn && !(e.target.closest && e.target.closest('button'))) { skipFn(); } });

    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function tween(ms, fn) { return new Promise(function (res) { var s = performance.now(); (function st() { if (!alive) { res(); return; } var p = Math.min(1, (performance.now() - s) / ms); fn(p); if (p < 1) { requestAnimationFrame(st); } else { res(); } })(); }); }
    function bubble(who, text) { bub.className = 'ab-bub ' + who; bub.textContent = text; bub.hidden = false; }
    function hideBub() { bub.hidden = true; }
    function say(text, hold) {
      return new Promise(function (res) {
        if (!alive) { res(); return; } menuEl.innerHTML = ''; txtEl.textContent = ''; var i = 0, full = text, typing = true, iv, ht;
        function adv() { clearTimeout(ht); skipFn = null; res(); }
        function fin() { typing = false; clearInterval(iv); txtEl.textContent = full; skipFn = adv; ht = setTimeout(adv, hold == null ? 900 : hold); }
        skipFn = function () { if (typing) { fin(); } else { adv(); } };
        iv = setInterval(function () { if (!alive) { clearInterval(iv); return; } i++; txtEl.textContent = full.slice(0, i); if (i % 3 === 0) { beep(520, .02, 'square', .015); } if (i >= full.length) { fin(); } }, 24);
      });
    }
    function choose(prompt, items) {
      return new Promise(function (res) {
        skipFn = null; txtEl.textContent = prompt; menuEl.innerHTML = '';
        items.forEach(function (it) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = it.label; if (it.off) { b.disabled = true; } if (it.cls) { b.className = it.cls; } b.addEventListener('click', function () { beep(660, .05, 'square', .04); menuEl.innerHTML = ''; res(it.v); }); menuEl.appendChild(b); });
        var f = menuEl.querySelector('button:not(:disabled)'); if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
      });
    }
    function float(who, txt, col) { floats.push({ x: who === 'en' ? 222 : 74, y: who === 'en' ? 14 : 58, txt: txt, col: col, t0: performance.now() }); }
    function hurt(who, amt) {
      var T = B[who]; T.hp = Math.max(0, T.hp - amt); float(who, '-' + amt, '#ffeaa0'); beep(180, .18, 'sawtooth', .07, 70);
      return tween(520, function (p) { T.blink = Math.floor(p * 7) % 2; T.shake = (1 - p) * 4 * Math.sin(p * 40); B.flash = p < .15 ? .5 : 0; }).then(function () { T.blink = 0; T.shake = 0; B.flash = 0; });
    }
    function lunge(who) { var T = B[who]; beep(300, .12, 'square', .05, 600); return tween(320, function (p) { T.lunge = Math.sin(p * Math.PI) * 16; }).then(function () { T.lunge = 0; }); }
    async function nextLocation() {
      await tween(450, function (p) { B.wipe = p; }); B.loc = (B.loc + 1) % LOCS.length; await tween(450, function (p) { B.wipe = 1 - p; });
      await say('The fight moves to the ' + LOCS[B.loc] + '!', 700);
    }

    async function playerTurn(a) {
      var M = B.me, E = B.en, mv, acc, d, crit;
      if (a.k === 'snack') { M.snacks--; var h = Math.min(30, M.max - M.hp); M.hp += h; beep(880, .2, 'triangle', .06, 1320); float('me', '+' + h, '#9bf59b'); await say('You ate a travel snack. Energy restored!'); return; }
      mv = MV[a.i]; M.pp[a.i]--;
      await say('YOU used ' + mv.n + '!', 400);
      if (mv.k === 'complain') { bubble('me', COMPLAINTS[Math.floor(Math.random() * COMPLAINTS.length)]); }
      else if (mv.k === 'drain') { bubble('me', 'Oh no. Is that a 4% battery warning?'); }
      else if (mv.k === 'upgrade') { bubble('me', 'I\u2019d like to speak to someone about an upgrade.'); }
      else { bubble('me', 'Reclining. Sorry, not sorry.'); }
      await wait(1500);
      acc = mv.acc + (M.slow ? -20 : 0); M.slow = false;
      if (mv.k === 'upgrade') { B.fa = { p: 0 }; await tween(650, function (p) { B.fa.p = p; }); }
      else if (mv.k !== 'recline') { await lunge('me'); }
      if (Math.random() * 100 > acc) { float('en', 'MISS', '#ffffff'); B.fa = null; hideBub(); await say(mv.k === 'upgrade' ? 'The flight attendant got distracted by a cart emergency.' : 'But it missed!'); return; }
      crit = Math.random() < .1; d = Math.round((mv.lo + Math.random() * (mv.hi - mv.lo)) * (crit ? 1.5 : 1)); if (M.queasy) { d = Math.round(d * .75); M.queasy = false; }
      if (mv.k === 'recline') { M.guard = 2; }
      await hurt('en', d); B.fa = null; hideBub();
      if (mv.k === 'drain') {
        var dr = 25 + Math.floor(Math.random() * 15); E.bat = Math.max(0, E.bat - dr); beep(400, .4, 'sawtooth', .05, 100);
        await say('His phone dropped to ' + E.bat + '% battery!', 600);
        if (E.bat <= 0 && !E.dead) { E.dead = true; E.stun = 1; E.accMod = -15; await say('His phone DIED! No boarding pass, no maps, no hope. He is stunned!'); }
      } else if (mv.k === 'upgrade') {
        bubble('en', 'Sir, please remain seated!'); if (Math.random() < .35) { E.stun = Math.max(E.stun, 1); await say('The flight attendant made him sit down. He loses his next turn!'); } else { await say('The flight attendant hit him with the beverage cart. Ouch.', 600); } hideBub();
      } else if (mv.k === 'recline') { await say('Your seat is back and his hits are halved for 2 turns.'); }
      else { await say(crit ? 'A direct hit! Everyone nodded.' : (d >= 20 ? 'The whole line applauded.' : 'He sighed. He has heard it before.'), 600); }
    }
    async function enemyTurn() {
      var M = B.me, E = B.en, mv = EM[Math.floor(Math.random() * EM.length)], d;
      if (E.stun > 0) { E.stun--; await say('The agent is stunned and loses his turn!'); return; }
      await say('SECRET AGENT used ' + mv.n + '!', 400); bubble('en', mv.say); await wait(1500); await lunge('en');
      if (Math.random() * 100 > mv.acc + E.accMod) { float('me', 'MISS', '#ffffff'); hideBub(); await say('You dodged it. Barely.'); return; }
      d = Math.round(mv.lo + Math.random() * (mv.hi - mv.lo)); if (M.guard > 0) { d = Math.ceil(d / 2); M.guard--; }
      await hurt('me', d); hideBub();
      if (mv.fx === 'delay') { M.slow = true; await say('It hit you for ' + d + '. You are delayed: your next move is less accurate.'); }
      else if (mv.fx === 'fees') { if (M.snacks > 0) { M.snacks--; await say('It hit you for ' + d + '. They also took a snack as a "carry-on violation".'); } else { await say('It hit you for ' + d + '. You have no snacks left to confiscate.'); } }
      else if (mv.fx === 'food') { M.queasy = true; await say('It hit you for ' + d + '. You feel queasy: your next hit is weaker.'); }
      else { await say('It hit you for ' + d + '. Your elbow is gone.'); }
    }
    async function win() {
      var E = B.en; await say('The agent has no complaints left to beat!');
      await tween(900, function (p) { E.drop = p * 20; E.vis = 1 - p; }); await wait(300); beep(600, .4, 'triangle', .06, 1200);
      await say('\u201CFine. My phone is dead and so is my patience. Enjoy the lobby.\u201D', 1200);
      var c1 = await choose('What now?', [{ label: 'ENTER THE LOBBY \u25B6', v: 'lobby', cls: 'wide' }, { label: 'BATTLE AGAIN', v: 'again', cls: 'wide' }]);
      if (c1 === 'lobby') { exitNow(); } else { return 'again'; }
    }
    async function lose() {
      await say('You ran out of energy...'); await tween(500, function (p) { B.me.drop = p * 24; B.me.vis = 1 - p; });
      await say('\u201CYour flight has been rebooked for next Tuesday.\u201D', 1000);
      var c1 = await choose('Try again?', [{ label: 'TRY AGAIN', v: 'again' }, { label: 'BACK TO LOBBY', v: 'lobby' }]);
      if (c1 === 'lobby') { exitNow(); } else { return 'again'; }
    }
    async function pick() {
      for (;;) {
        var a = await choose('What will YOU do?', [{ label: 'FIGHT', v: 'f' }, { label: 'BAG<small>Snack \u00D7' + B.me.snacks + '</small>', v: 'b' }, { label: 'SCAN', v: 's' }, { label: 'RUN', v: 'r' }]);
        if (!alive) { return null; }
        if (a === 'f') {
          var m = await choose('Choose a move.', MV.map(function (v, i) { return { label: v.n + '<small>' + v.sub + ' \u00B7 PP ' + B.me.pp[i] + '</small>', v: i, off: B.me.pp[i] <= 0 }; }).concat([{ label: 'BACK', v: -1, cls: 'wide' }]));
          if (m >= 0) { return { k: 'move', i: m }; }
        } else if (a === 'b') {
          var q = await choose('Your bag.', [{ label: 'TRAVEL SNACK<small>Heal 30 \u00D7' + B.me.snacks + '</small>', v: 1, off: B.me.snacks <= 0 || B.me.hp >= B.me.max, cls: 'wide' }, { label: 'BACK', v: 0, cls: 'wide' }]);
          if (q === 1) { return { k: 'snack' }; }
        } else if (a === 's') {
          var pct = Math.round(B.en.hp / B.en.max * 100); await say('The agent: ' + pct + '% energy, phone at ' + B.en.bat + '%. He loves baggage fees. He fears a flat battery.', 800);
        } else if (a === 'r') { await say('Got away safely!'); exitNow(); return null; }
      }
    }
    async function run() {
      var again = true;
      while (again && alive) {
        fresh(); floats = []; hideBub();
        await tween(900, function (p) { B.me.off = -130 * (1 - p); B.en.off = 130 * (1 - p); });
        await say('A shadow slips out of the radar glow. That shadow is YOU.'); await say('The SECRET AGENT blocks your way at the ' + LOCS[B.loc] + '!', 700);
        await say('Go, traveler!', 500);
        var res = null;
        while (alive && !res) {
          var a = await pick(); if (!a || !alive) { return; }
          await playerTurn(a); if (!alive) { return; }
          if (B.en.hp <= 0) { res = await win(); break; }
          await enemyTurn(); if (!alive) { return; }
          if (B.me.hp <= 0) { res = await lose(); break; }
          B.round++;
        }
        again = res === 'again';
      }
    }

    function draw(now) {
      if (!alive) { return; } var t = (now - t0) / 1000, E = B.en, M = B.me, k, f;
      c.imageSmoothingEnabled = false; locBg(c, B.loc, t);
      ell(c, 'rgba(0,0,0,.28)', 232 + E.off, 87, 50, 8); ell(c, 'rgba(255,255,255,.12)', 232 + E.off, 86, 46, 6);
      ell(c, 'rgba(0,0,0,.3)', 84 + M.off, 133, 66, 10); ell(c, 'rgba(255,255,255,.1)', 84 + M.off, 132, 60, 7);
      if (E.vis > 0 && !E.blink) { c.save(); c.globalAlpha = E.vis; agent(c, 232 + E.off + E.shake - E.lunge, 86 + E.drop, .9, t); c.restore(); }
      if (M.vis > 0 && !M.blink) { c.save(); c.globalAlpha = M.vis; player(c, 84 + M.off + M.shake + M.lunge, 132 + M.drop, 1.1, t); c.restore(); }
      if (B.fa) { var fx = -24 + B.fa.p * 200; attendant(c, fx, 128, 1.1, t); }
      E.shown += (E.hp - E.shown) * .1; M.shown += (M.hp - M.shown) * .1;
      hpBox(c, 8 + (E.off > 0 ? -E.off : 0), 6, 104, 40, 'AGENT', 'Lv??', E.shown, E.max, false, E.bat);
      hpBox(c, 176 + (M.off < 0 ? -M.off : 0), 94, 138, 40, 'YOU', 'Lv.7', M.shown, M.max, true);
      rect(c, 'rgba(0,0,0,.55)', 160 - 0, 0, 160, 11); c.font = 'bold 7px "Courier New",monospace'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillStyle = '#ffe9a8'; c.fillText(LOCS[B.loc], 314, 2);
      for (k = floats.length - 1; k >= 0; k--) { f = floats[k]; var p = (now - f.t0) / 1000; if (p > 1.1) { floats.splice(k, 1); continue; } c.font = 'bold 11px "Courier New",monospace'; c.textBaseline = 'top'; c.textAlign = 'left'; c.fillStyle = '#111'; c.fillText(f.txt, f.x + 1, f.y - p * 16 + 1); c.fillStyle = f.col; c.fillText(f.txt, f.x, f.y - p * 16); }
      if (B.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + B.flash + ')'; c.fillRect(0, 0, 320, 144); }
      if (B.wipe > 0) { c.fillStyle = 'rgba(0,0,0,' + B.wipe + ')'; c.fillRect(0, 0, 320, 144); }
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    try { xb.focus({ preventScroll: true }); } catch (e) { }
    run();
    return cur;
  }

  root.AgentBattle = { start: start, stop: stop, _cur: function () { return cur; } };
})(window);
