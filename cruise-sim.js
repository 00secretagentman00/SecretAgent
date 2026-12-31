/* CRUISE LIFE: a small life-sim set on a cruise ship. Look after one guest for a five-night cruise:
   click objects on the ship to queue activities, keep the five needs up, enjoy the port days.
   CruiseSim.mount(host, {onExit, noEject}) -> {destroy, setPaused(bool)}.  All art is drawn in code; all sound is synthesised. */
(function (root) {
  'use strict';
  var W = 800, H = 500, CW = 800, CH = 380, TOP = 28;
  var FA = 172, FB = 292, STAIR = 262;           // deck A (open sun deck) and deck B floors, stair column x
  var DAYS = 5, MIN_PER_SEC = 12;
  var NEEDS = ['hunger', 'energy', 'fun', 'social', 'hygiene'];
  var NLAB = { hunger: 'Hunger', energy: 'Energy', fun: 'Fun', social: 'Social', hygiene: 'Hygiene' };
  var NCOL = { hunger: '#e2a03a', energy: '#4aa8ff', fun: '#e0509a', social: '#8a63d2', hygiene: '#2bb5a5' };
  var DECAY = { hunger: 5, energy: 3.2, fun: 4, social: 3, hygiene: 3 };   // per game hour awake
  var SHIRTS = ['#d6453d', '#2f7bd6', '#2e9e5b', '#e0a31f'];
  var FACTS = [
    'Captain’s tip: port is the left side of the ship and starboard is the right, when you face the bow.',
    'Captain’s tip: one knot is one nautical mile per hour, which is about 1.85 km/h.',
    'Captain’s tip: international rules require a passenger safety (muster) drill at the start of every cruise.'
  ];
  var OBJ = [
    { id: 'bed', name: 'Bed', deck: 'B', x: 80, y: 252, w: 76, h: 40, ax: 118, acts: [
      { id: 'sleep', label: 'Sleep in', h: 8, d: { energy: 100, hunger: -10 }, pose: 'sleep', tag: 'ZZZ', night: 1 },
      { id: 'nap', label: 'Take a nap', h: 1.5, d: { energy: 30 }, pose: 'sleep', tag: 'ZZZ' }] },
    { id: 'tv', name: 'Cruise Channel TV', deck: 'B', x: 164, y: 226, w: 44, h: 66, ax: 188, acts: [
      { id: 'tv', label: 'Watch the Cruise Channel', h: 1, d: { fun: 26, energy: -3 }, pose: 'stand', tag: 'TV' }] },
    { id: 'shower', name: 'Shower', deck: 'B', x: 214, y: 222, w: 36, h: 70, ax: 232, acts: [
      { id: 'shower', label: 'Take a shower', h: .5, d: { hygiene: 100 }, pose: 'shower', tag: 'WASH' }] },
    { id: 'buffet', name: 'Buffet', deck: 'B', x: 318, y: 256, w: 150, h: 36, ax: 392, acts: [
      { id: 'eat', label: 'Eat at the buffet', h: 1, d: { hunger: 75, fun: 6, hygiene: -5 }, pose: 'stand', tag: 'EAT' },
      { id: 'snack', label: 'Grab a snack', h: .3, d: { hunger: 26 }, pose: 'stand', tag: 'EAT' }] },
    { id: 'floor', name: 'Dance floor', deck: 'B', x: 520, y: 268, w: 150, h: 24, ax: 595, acts: [
      { id: 'dance', label: 'Dance', h: 1.5, d: { fun: 42, social: 24, energy: -20, hygiene: -10 }, pose: 'dance', tag: 'DANCE' }] },
    { id: 'arcade', name: 'Arcade cabinet', deck: 'B', x: 686, y: 238, w: 36, h: 54, ax: 668, acts: [
      { id: 'arcade', label: 'Play the arcade game', h: 1, d: { fun: 32, energy: -4 }, pose: 'stand', tag: 'GAME' }] },
    { id: 'gang', name: 'Gangway', deck: 'B', x: 730, y: 220, w: 24, h: 72, ax: 724, port: 1, acts: [
      { id: 'ashore', label: 'Go ashore', h: 6, d: { fun: 62, social: 20, hunger: -30, energy: -25, hygiene: -20 }, pose: 'away', tag: 'SHORE' }] },
    { id: 'pool', name: 'Pool', deck: 'A', x: 78, y: 134, w: 168, h: 40, ax: 160, acts: [
      { id: 'swim', label: 'Go for a swim', h: 1.5, d: { fun: 36, energy: -14, hygiene: 12 }, pose: 'swim', tag: 'SWIM' }] },
    { id: 'lounge', name: 'Lounge chair', deck: 'A', x: 306, y: 150, w: 92, h: 24, ax: 342, acts: [
      { id: 'sun', label: 'Sunbathe', h: 2, d: { energy: 16, fun: 16, hygiene: -5 }, pose: 'lie', tag: 'SUN', day: 1 },
      { id: 'stars', label: 'Stargaze', h: 1.5, d: { fun: 22, energy: 6 }, pose: 'lie', tag: 'STARS', night: 1 }] },
    { id: 'bar', name: 'Sky Bar', deck: 'A', x: 540, y: 128, w: 190, h: 46, ax: 600, acts: [
      { id: 'drink', label: 'Order a mocktail', h: .5, d: { fun: 10, social: 15, hunger: 8 }, pose: 'sit', tag: 'DRINK' },
      { id: 'chat', label: 'Chat with the bartender', h: .7, d: { social: 36 }, pose: 'sit', tag: 'CHAT' }] }
  ];
  var CSS = '.cl{position:relative;width:100%;aspect-ratio:8/5;overflow:hidden;background:#000;container-type:size;font:12px/1.2 Tahoma,"MS Sans Serif",sans-serif;color:#000;-webkit-user-select:none;user-select:none}' +
    '.cl-st{position:absolute;left:0;top:0;width:800px;height:500px;transform-origin:0 0;background:#c0c0c0}' +
    '.cl *{box-sizing:border-box}.cl button{font:inherit;color:inherit}' +
    '.cl-cv{position:absolute;left:0;top:28px;width:800px;height:380px;image-rendering:pixelated}' +
    '.cl-top{position:absolute;left:0;top:0;width:800px;height:28px;display:flex;align-items:center;gap:6px;padding:0 6px;background:linear-gradient(90deg,#000080,#1084d0);color:#fff;font-weight:700}' +
    '.cl-top .cl-t{flex:1;white-space:nowrap}.cl-top b{font-family:"IBM Plex Mono",monospace}' +
    '.cl-btn{background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;padding:2px 8px;cursor:pointer;color:#000;min-height:20px}.cl-btn:active,.cl-btn[aria-pressed=true]{border-color:#404040 #fff #fff #404040;background:#b4b4b4}' +
    '.cl-top .cl-btn{padding:0 7px;min-height:20px;font-size:11px}' +
    '.cl-hit{position:absolute;margin:0;padding:0;background:transparent;border:0;cursor:pointer;border-radius:4px}.cl-hit:hover,.cl-hit:focus-visible{outline:2px dashed #fff;outline-offset:1px;background:rgba(255,255,255,.12)}' +
    '.cl-hit:hover::after,.cl-hit:focus-visible::after{content:attr(aria-label);position:absolute;left:50%;top:-20px;transform:translateX(-50%);white-space:nowrap;background:#ffffe1;border:1px solid #000;padding:1px 5px;font-size:11px;color:#000;pointer-events:none;z-index:6}' +
    '.cl-pnl{position:absolute;left:0;top:408px;width:800px;height:92px;background:#c0c0c0;border-top:2px solid #fff;display:flex;gap:8px;padding:5px 8px}' +
    '.cl-box{border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff;padding:4px 6px;background:#d4d0c8}' +
    '.cl-por{width:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center}.cl-por i{display:block;width:40px;height:40px;border:2px solid #404040;background:#8ec9ff;position:relative}.cl-por i::before{content:"";position:absolute;left:11px;top:7px;width:14px;height:14px;background:#f1c8a0}.cl-por i::after{content:"";position:absolute;left:5px;top:22px;width:26px;height:14px;background:var(--sh,#d6453d)}' +
    '.cl-por b{font-size:12px}.cl-por small{font-size:11px;color:#333}' +
    '.cl-nd{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:1px 12px;align-content:center}.cl-nd div{display:flex;align-items:center;gap:5px;font-size:11px}.cl-nd span{width:50px}.cl-nd u{flex:1;height:10px;background:#fff;border:1px solid #404040;position:relative;text-decoration:none}.cl-nd u i{position:absolute;left:0;top:0;bottom:0;width:50%;transition:width .2s}' +
    '.cl-qp{width:236px;display:flex;flex-direction:column;gap:4px}.cl-q{display:flex;gap:4px}.cl-q button{flex:1;height:34px;font-size:10px;padding:0;font-weight:700}.cl-q button:disabled{color:#888;cursor:default}' +
    '.cl-tg{display:flex;gap:4px;flex-wrap:wrap}.cl-tg .cl-btn{font-size:10px;padding:1px 5px;min-height:18px}' +
    '.cl-pie{position:absolute;z-index:9;min-width:170px;background:#d4d0c8;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;box-shadow:3px 3px 0 rgba(0,0,0,.4);padding:3px}.cl-pie b{display:block;background:#000080;color:#fff;padding:2px 6px;margin-bottom:3px;font-size:11px}.cl-pie button{display:block;width:100%;text-align:left;background:transparent;border:0;padding:4px 6px;cursor:pointer;font-size:12px}.cl-pie button:hover,.cl-pie button:focus-visible{background:#000080;color:#fff;outline:0}.cl-pie button:disabled{color:#888;cursor:default}.cl-pie button:disabled:hover{background:transparent;color:#888}.cl-pie small{opacity:.7}' +
    '.cl-ov{position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;background:rgba(0,10,40,.78)}.cl-win{width:520px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;box-shadow:5px 5px 0 rgba(0,0,0,.5)}.cl-win>b{display:block;background:linear-gradient(90deg,#000080,#1084d0);color:#fff;padding:3px 8px}.cl-win div{padding:12px 16px}.cl-win h2{margin:0 0 6px;font:700 22px "IBM Plex Mono",monospace;color:#000080}.cl-win p{margin:4px 0}.cl-sw{display:flex;gap:8px;align-items:center;margin:8px 0}.cl-sw button{width:30px;height:30px;border:2px solid #404040;cursor:pointer;padding:0}.cl-sw button[aria-pressed=true]{outline:3px solid #000;outline-offset:1px}' +
    '.cl-ban{position:absolute;left:50%;top:70px;transform:translateX(-50%);z-index:7;background:#ffffe1;border:2px solid #000;padding:6px 14px;font-weight:700;box-shadow:3px 3px 0 rgba(0,0,0,.35);pointer-events:none;opacity:0;transition:opacity .4s}.cl-ban.on{opacity:1}' +
    '.cl-pa{position:absolute;left:8px;right:8px;top:36px;z-index:6;background:rgba(255,255,225,.95);border:2px solid #000;padding:5px 10px;font-size:12px;display:none}.cl-pa.on{display:block}' +
    '.cl-pw{position:absolute;inset:0;z-index:20;background:#000;display:none}';
  var styled = false;
  function css() { if (styled) { return; } styled = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')'; }
  var SKY = [[0, '#0b1030', '#1b2a5a'], [5, '#0b1030', '#1b2a5a'], [6.5, '#ff9a6b', '#ffd8a0'], [8.5, '#4aa8ff', '#bfe7ff'], [17, '#4aa8ff', '#bfe7ff'], [19, '#ff7a4a', '#ffb36b'], [21, '#0b1030', '#1b2a5a'], [24, '#0b1030', '#1b2a5a']];
  function sky(h) {
    for (var i = 0; i < SKY.length - 1; i++) {
      if (h >= SKY[i][0] && h <= SKY[i + 1][0]) {
        var t = (h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0] || 1);
        var a = SKY[i], b = SKY[i + 1];
        return [mix(a[1], b[1], t), mix(a[2], b[2], t)];
      }
    }
    return [SKY[0][1], SKY[0][2]];
  }
  function beepFn() {
    var ac = null;
    return function (f, d, type, v) {
      try { var A = root.AudioContext || root.webkitAudioContext; ac = ac || new A(); var o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(v || .04, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + (d || .08)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (d || .08) + .02); } catch (e) { /* sound is optional */ }
    };
  }

  function mount(host, opts) {
    css(); opts = opts || {};
    var beep = beepFn(), sound = true;
    var el = document.createElement('div'); el.className = 'cl';
    el.innerHTML = '<div class="cl-st"><div class="cl-top"><span class="cl-t">S.S. PARADISE DREAM &middot; <b class="cl-day">Day 1 of ' + DAYS + '</b> &middot; <b class="cl-clock">07:00 AM</b></span>' +
      '<button type="button" class="cl-btn cl-sp" data-s="0" aria-label="Pause">&#10074;&#10074;</button><button type="button" class="cl-btn cl-sp" data-s="1" aria-pressed="true" aria-label="Normal speed">&#9658;</button><button type="button" class="cl-btn cl-sp" data-s="2" aria-label="Fast">&#9658;&#9658;</button><button type="button" class="cl-btn cl-sp" data-s="4" aria-label="Fastest">&#9658;&#9658;&#9658;</button>' +
      (opts.noEject ? '' : '<button type="button" class="cl-btn cl-eject">Eject disc</button>') + '</div>' +
      '<canvas class="cl-cv" width="' + CW + '" height="' + CH + '" aria-hidden="true"></canvas><div class="cl-hits"></div><div class="cl-pa" role="status"></div><div class="cl-ban" role="status"></div>' +
      '<div class="cl-pnl"><div class="cl-box cl-por"><i></i><b class="cl-mood">Content</b><small class="cl-mem">Memories: 0</small></div>' +
      '<div class="cl-box cl-nd">' + NEEDS.map(function (n) { return '<div><span>' + NLAB[n] + '</span><u><i data-n="' + n + '" style="background:' + NCOL[n] + '"></i></u></div>'; }).join('') + '<div class="cl-goal" style="grid-column:1/3;font-size:10px;color:#333">Click things on the ship. Keep every bar up and collect memories.</div></div>' +
      '<div class="cl-qp"><div class="cl-q"><button type="button" class="cl-btn" disabled>&nbsp;</button><button type="button" class="cl-btn" disabled>&nbsp;</button><button type="button" class="cl-btn" disabled>&nbsp;</button></div>' +
      '<div class="cl-tg"><button type="button" class="cl-btn cl-fw" aria-pressed="true">Free will: ON</button><button type="button" class="cl-btn cl-fa" aria-pressed="true">Facts: ON</button><button type="button" class="cl-btn cl-so" aria-pressed="true">Sound: ON</button></div></div></div>' +
      '<div class="cl-ov cl-start"><div class="cl-win"><b>CRUISELIFE.EXE</b><div><h2>CRUISE LIFE</h2><p>Five nights aboard the S.S. Paradise Dream. Look after your guest: eat, sleep, swim, dance and make friends.</p><p>Click an object on the ship to give your guest something to do. Port days (2 and 4) open the gangway.</p><div class="cl-sw" role="group" aria-label="Shirt colour"><span>Shirt:</span>' + SHIRTS.map(function (c, i) { return '<button type="button" data-c="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="Shirt colour ' + (i + 1) + '" style="background:' + c + '"></button>'; }).join('') + '</div><button type="button" class="cl-btn cl-go" style="font-size:14px;padding:4px 18px">Set sail</button></div></div></div>' +
      '<div class="cl-pw"></div></div>';
    host.appendChild(el);
    var st = el.querySelector('.cl-st'), cv = el.querySelector('.cl-cv'), g = cv.getContext('2d'), hits = el.querySelector('.cl-hits');
    var pa = el.querySelector('.cl-pa'), ban = el.querySelector('.cl-ban'), pie = null;
    function fitScale() { var s = el.clientWidth / W; st.style.transform = 'scale(' + s + ')'; }
    fitScale(); var ro = root.ResizeObserver ? new ResizeObserver(fitScale) : null; if (ro) { ro.observe(el); }

    var S = { day: 1, min: 7 * 60, speed: 1, run: false, ended: false, color: 0, needs: { hunger: 82, energy: 92, fun: 72, social: 62, hygiene: 88 }, mem: 0, queue: [], cur: null, x: 130, y: FB, deck: 'B', path: [], face: 1, idle: 0, free: true, facts: true, paused: false, samples: [], sum: 0, nS: 0, t: 0, dol: null, dolT: 25, factT: 50, bubble: '', phase: 0 };
    var npcs = [{ deck: 'B', x: 340, tx: 340, c: '#7a4ea3', w: 0, id: 'n1', name: 'Passenger' }, { deck: 'B', x: 640, tx: 640, c: '#2e9e5b', w: 2, id: 'n2', name: 'Passenger' }, { deck: 'A', x: 450, tx: 450, c: '#d9822b', w: 1, id: 'n3', name: 'Passenger' }, { deck: 'A', x: 200, tx: 200, c: '#3f9fbf', w: 3, id: 'n4', name: 'Passenger' }];
    var raf = 0, last = 0, dead = false, lastPara = '';

    /* ---- hit buttons ---- */
    function mkHit(o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'cl-hit'; b.style.cssText = 'left:' + o.x + 'px;top:' + (o.y + TOP) + 'px;width:' + o.w + 'px;height:' + o.h + 'px'; b.setAttribute('aria-label', o.name); hits.appendChild(b); return b; }
    OBJ.forEach(function (o) { o.el = mkHit(o); o.el.addEventListener('click', function (e) { e.stopPropagation(); openPie(o); }); });
    npcs.forEach(function (n) { n.el = mkHit({ x: 0, y: 0, w: 22, h: 40, name: 'Chat with a passenger' }); n.el.addEventListener('click', function (e) { e.stopPropagation(); openPie({ id: 'npc', name: 'Passenger', npc: n, deck: n.deck, ax: n.x, x: n.x - 14, y: (n.deck === 'A' ? FA : FB) - 44, w: 28, h: 44, acts: [{ id: 'talk', label: 'Have a chat', h: 1, d: { social: 40, fun: 10 }, pose: 'stand', tag: 'CHAT' }] }); }); });
    var dolBtn = mkHit({ x: 0, y: 0, w: 40, h: 30, name: 'Dolphin' }); dolBtn.style.display = 'none';
    dolBtn.addEventListener('click', function (e) { e.stopPropagation(); if (S.dol && !S.dol.seen) { S.dol.seen = 1; bump({ fun: 18 }); S.mem += 15; say('A dolphin!'); beep(900, .12, 'sine', .06); beep(1300, .16, 'sine', .05); } });

    function hr() { return (S.min / 60) % 24; }
    function docked() { return (S.day === 2 || S.day === 4) && hr() >= 9 && hr() < 17; }
    function avail(a, o) { var h = hr(), day = h >= 6 && h < 19; if (a.day && !day) { return false; } if (a.night && day && a.id === 'stars') { return false; } if (o.port && !docked()) { return false; } return true; }
    function bump(d) { for (var k in d) { S.needs[k] = clamp(S.needs[k] + d[k], 0, 100); } }
    function say(t) { S.bubble = t; S.bt = 2.2; }
    function mood() { var s = 0; NEEDS.forEach(function (n) { s += S.needs[n]; }); return s / NEEDS.length; }
    function moodName(m) { return m >= 75 ? 'Delighted' : m >= 55 ? 'Content' : m >= 35 ? 'Meh' : m >= 20 ? 'Grumpy' : 'Miserable'; }
    function fmt(m) { var h = Math.floor(m / 60) % 24, mi = Math.floor(m % 60); return ((h % 12) || 12) + ':' + (mi < 10 ? '0' : '') + mi + (h < 12 ? ' AM' : ' PM'); }

    /* ---- menu ---- */
    function closePie() { if (pie) { pie.remove(); pie = null; } }
    function openPie(o) {
      if (!S.run || S.ended) { return; }
      closePie(); beep(520, .05);
      var full = S.queue.length + (S.cur ? 1 : 0) >= 3;
      pie = document.createElement('div'); pie.className = 'cl-pie'; pie.setAttribute('role', 'menu');
      pie.innerHTML = '<b>' + esc(o.name) + '</b>' + o.acts.map(function (a, i) { var ok = avail(a, o) && !full; return '<button type="button" role="menuitem" data-i="' + i + '"' + (ok ? '' : ' disabled') + '>' + esc(a.label) + ' <small>' + (a.h >= 1 ? (a.h + 'h') : Math.round(a.h * 60) + 'm') + (avail(a, o) ? (full ? ' (queue full)' : '') : ' (not now)') + '</small></button>'; }).join('');
      var x = clamp(o.x + o.w / 2 - 85, 4, W - 180), y = clamp(o.y + TOP + o.h + 4, TOP + 4, 330);
      if (y > 340) { y = o.y + TOP - 90; }
      pie.style.left = x + 'px'; pie.style.top = y + 'px'; st.appendChild(pie);
      pie.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('button[data-i]'); if (!b || b.disabled) { return; } enqueue(o, o.acts[+b.dataset.i]); closePie(); });
      var f = pie.querySelector('button:not(:disabled)'); if (f) { f.focus(); }
    }
    function enqueue(o, a) { if (S.queue.length + (S.cur ? 1 : 0) >= 3) { return; } S.queue.push({ o: o, a: a, npc: o.npc || null }); S.idle = 0; beep(700, .06); drawQ(); }

    /* ---- movement and actions ---- */
    function fl(d) { return d === 'A' ? FA : FB; }
    function pathTo(x, deck) {
      var p = [];
      if (S.deck !== deck) { p.push({ x: STAIR, y: fl(S.deck) }); p.push({ x: STAIR, y: fl(deck), set: deck, climb: 1 }); }
      p.push({ x: x, y: fl(deck) }); return p;
    }
    function startNext() {
      while (S.queue.length) {
        var it = S.queue.shift();
        if (!avail(it.a, it.o)) { continue; }
        var ax = it.npc ? it.npc.x + 22 : it.o.ax;
        if (it.npc) { it.o = { deck: it.npc.deck, ax: ax }; it.npc.hold = 1; }
        S.cur = { it: it, ph: 'walk', left: it.a.h * 60, tot: it.a.h * 60 };
        S.path = pathTo(ax, it.o.deck); drawQ(); return;
      }
    }
    function cancelCur() {
      if (!S.cur) { return; }
      if (S.cur.it.npc) { S.cur.it.npc.hold = 0; }
      var mid = S.y > (FA + FB) / 2 ? 'B' : 'A';
      S.cur = null;
      if (S.y !== fl(S.deck) && S.path.length) { S.path = [{ x: STAIR, y: fl(mid), set: mid }]; } else { S.path = []; }
      drawQ();
    }
    function finish() {
      var c = S.cur; if (!c) { return; }
      if (c.it.npc) { c.it.npc.hold = 0; }
      S.mem += 10 + (mood() > 70 ? 5 : 0); S.cur = null; S.idle = 0;
      say(['Lovely!', 'That was fun.', 'Ahh, nice.', 'Wonderful.'][Math.floor(Math.random() * 4)]); beep(880, .07, 'triangle', .05); beep(1175, .1, 'triangle', .05);
      drawQ(); startNext();
    }
    function autoPick() {
      var low = NEEDS.slice().sort(function (a, b) { return S.needs[a] - S.needs[b]; })[0];
      if (S.needs[low] >= 38) { return; }
      var day = hr() >= 6 && hr() < 19, pick = null, o;
      function f(id) { return OBJ.filter(function (x) { return x.id === id; })[0]; }
      if (low === 'hunger') { o = f('buffet'); pick = [o, o.acts[0]]; }
      else if (low === 'energy') { o = f('bed'); pick = [o, o.acts[day ? 1 : 0]]; }
      else if (low === 'hygiene') { o = f('shower'); pick = [o, o.acts[0]]; }
      else if (low === 'social') { if (Math.random() < .5) { o = f('bar'); pick = [o, o.acts[1]]; } else { var n = npcs[Math.floor(Math.random() * npcs.length)]; pick = [{ id: 'npc', npc: n, deck: n.deck, ax: n.x }, { id: 'talk', label: 'Have a chat', h: 1, d: { social: 40, fun: 10 }, pose: 'stand', tag: 'CHAT' }]; } }
      else { var c = ['tv', 'pool', 'floor', 'arcade']; o = f(c[Math.floor(Math.random() * c.length)]); pick = [o, o.acts[0]]; }
      if (pick) { S.queue.push({ o: pick[0], a: pick[1], npc: pick[0].npc || null }); drawQ(); }
    }

    /* ---- UI refresh ---- */
    var qEls = el.querySelectorAll('.cl-q button'), nEls = {};
    NEEDS.forEach(function (n) { nEls[n] = el.querySelector('i[data-n="' + n + '"]'); });
    function drawQ() {
      var items = (S.cur ? [S.cur.it] : []).concat(S.queue);
      for (var i = 0; i < 3; i++) { var b = qEls[i], it = items[i]; if (it) { b.disabled = false; b.textContent = it.a.tag; b.title = (i === 0 && S.cur ? 'Cancel: ' : 'Remove: ') + it.a.label; b.setAttribute('aria-label', b.title); } else { b.disabled = true; b.innerHTML = '&nbsp;'; b.title = ''; b.removeAttribute('aria-label'); } }
    }
    Array.prototype.forEach.call(qEls, function (b, i) { b.addEventListener('click', function () { if (b.disabled) { return; } if (i === 0 && S.cur) { cancelCur(); startNext(); } else { S.queue.splice(i - (S.cur ? 1 : 0), 1); drawQ(); } beep(400, .06); }); });
    function ui() {
      NEEDS.forEach(function (n) { nEls[n].style.width = Math.round(S.needs[n]) + '%'; });
      el.querySelector('.cl-clock').textContent = fmt(S.min);
      el.querySelector('.cl-day').textContent = 'Day ' + Math.min(S.day, DAYS) + ' of ' + DAYS + ((S.day === 2 || S.day === 4) ? ' (port day)' : '');
      var m = mood(); el.querySelector('.cl-mood').textContent = moodName(m); el.querySelector('.cl-mem').textContent = 'Memories: ' + S.mem;
    }
    function banner(t, ms) { ban.textContent = t; ban.classList.add('on'); setTimeout(function () { ban.classList.remove('on'); }, ms || 3800); }
    function setSpeed(v) { S.speed = v; Array.prototype.forEach.call(el.querySelectorAll('.cl-sp'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.s === v)); }); }
    Array.prototype.forEach.call(el.querySelectorAll('.cl-sp'), function (b) { b.addEventListener('click', function () { setSpeed(+b.dataset.s); beep(500, .04); }); });
    el.querySelector('.cl-fw').addEventListener('click', function (e) { S.free = !S.free; e.currentTarget.setAttribute('aria-pressed', String(S.free)); e.currentTarget.textContent = 'Free will: ' + (S.free ? 'ON' : 'OFF'); });
    el.querySelector('.cl-fa').addEventListener('click', function (e) { S.facts = !S.facts; e.currentTarget.setAttribute('aria-pressed', String(S.facts)); e.currentTarget.textContent = 'Facts: ' + (S.facts ? 'ON' : 'OFF'); if (!S.facts) { pa.classList.remove('on'); } });
    el.querySelector('.cl-so').addEventListener('click', function (e) { sound = !sound; var real = beep; beep = sound ? realBeep : function () { }; e.currentTarget.setAttribute('aria-pressed', String(sound)); e.currentTarget.textContent = 'Sound: ' + (sound ? 'ON' : 'OFF'); });
    var realBeep = beep;
    var ej = el.querySelector('.cl-eject'); if (ej) { ej.addEventListener('click', function () { if (opts.onExit) { opts.onExit(); } }); }
    st.addEventListener('click', closePie);
    el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closePie(); } });
    var sw = el.querySelectorAll('.cl-sw button');
    Array.prototype.forEach.call(sw, function (b) { b.addEventListener('click', function () { S.color = +b.dataset.c; Array.prototype.forEach.call(sw, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); el.querySelector('.cl-por i').style.setProperty('--sh', SHIRTS[S.color]); }); });
    el.querySelector('.cl-go').addEventListener('click', function () {
      el.querySelector('.cl-start').remove(); S.run = true; beep(660, .1, 'triangle'); beep(990, .18, 'triangle'); banner('Day 1: welcome aboard! Click the bed, the buffet or the pool.', 4500); ui(); drawQ();
    });
    el.querySelector('.cl-por i').style.setProperty('--sh', SHIRTS[0]);

    function endCruise() {
      S.ended = true; closePie();
      var avg = S.nS ? S.sum / S.nS : mood(), stars = clamp(Math.round(avg / 20), 1, 5);
      var o = document.createElement('div'); o.className = 'cl-ov';
      o.innerHTML = '<div class="cl-win"><b>DISEMBARK.EXE</b><div><h2>Land ahoy!</h2><p>Your ' + DAYS + '-night cruise is over.</p><p><b>Average mood:</b> ' + moodName(avg) + ' (' + Math.round(avg) + '%)</p><p><b>Memories collected:</b> ' + S.mem + '</p><p style="font-size:22px;color:#c58a00;letter-spacing:3px" aria-label="' + stars + ' out of 5 stars">' + new Array(stars + 1).join('★') + new Array(6 - stars).join('☆') + '</p><button type="button" class="cl-btn cl-again" style="font-size:14px;padding:4px 18px">Sail again</button></div></div>';
      st.appendChild(o);
      o.querySelector('.cl-again').addEventListener('click', function () { o.remove(); reset(); });
    }
    function reset() {
      var c = S.color; S.day = 1; S.min = 7 * 60; S.needs = { hunger: 82, energy: 92, fun: 72, social: 62, hygiene: 88 }; S.mem = 0; S.queue = []; S.cur = null; S.x = 130; S.y = FB; S.deck = 'B'; S.path = []; S.ended = false; S.sum = 0; S.nS = 0; S.color = c; drawQ(); banner('Day 1: welcome aboard!', 3000);
    }

    /* ---- simulation ---- */
    var sampleAcc = 0, lastDay = 1;
    function sim(dt) {
      var spd = S.speed, gm = dt * MIN_PER_SEC * spd, asleep = S.cur && S.cur.ph === 'do' && S.cur.it.a.pose === 'sleep';
      S.min += gm;
      if (S.min >= 24 * 60) { S.min -= 24 * 60; S.day++; }
      if (S.day !== lastDay) { lastDay = S.day; if (S.day > DAYS) { endCruise(); return; } banner('Day ' + S.day + (S.day === 2 || S.day === 4 ? ': port day! The gangway is open 9 AM to 5 PM.' : ': a full day at sea.'), 4200); }
      if (S.day === DAYS && hr() >= 8) { S.day = DAYS + 1; endCruise(); return; }
      var gh = gm / 60;
      NEEDS.forEach(function (n) { var r = DECAY[n]; if (asleep) { r = n === 'hunger' ? 2.2 : n === 'energy' ? 0 : r * .3; } else if (S.cur && S.cur.ph === 'do') { r *= .6; } S.needs[n] = clamp(S.needs[n] - r * gh, 0, 100); });
      sampleAcc += gm; if (sampleAcc >= 30) { sampleAcc = 0; S.sum += mood(); S.nS++; }
      // walking
      var sp = (spd === 1 ? 90 : spd === 2 ? 150 : 230) * dt;
      if (S.path.length) {
        var p = S.path[0], dx = p.x - S.x, dy = p.y - S.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= sp) { S.x = p.x; S.y = p.y; if (p.set) { S.deck = p.set; } S.path.shift(); } else { S.x += dx / d * sp; S.y += dy / d * sp * (p.climb ? .9 : 1); if (Math.abs(dx) > 1) { S.face = dx > 0 ? 1 : -1; } }
      }
      if (S.cur) {
        if (S.cur.ph === 'walk' && !S.path.length) { S.cur.ph = 'do'; S.face = S.cur.it.a.pose === 'sleep' || S.cur.it.a.pose === 'lie' ? 1 : S.face; beep(300, .05); }
        else if (S.cur.ph === 'do') {
          var dm = Math.min(gm, S.cur.left), a = S.cur.it.a;
          for (var k in a.d) { S.needs[k] = clamp(S.needs[k] + a.d[k] * dm / S.cur.tot, 0, 100); }
          S.cur.left -= dm; if (S.cur.left <= 0.01) { finish(); }
        }
      } else if (S.queue.length) { startNext(); }
      else {
        S.idle += dt;
        if (S.free && S.idle > 2.5 && !S.path.length) { autoPick(); S.idle = 0; }
      }
      if (!S.cur && !S.path.length && S.needs.energy <= 0) { S.queue = []; S.cur = { it: { o: { deck: S.deck, ax: S.x }, a: { id: 'collapse', label: 'Collapse', h: 2, d: { energy: 35 }, pose: 'sleep', tag: 'ZZZ' } }, ph: 'do', left: 120, tot: 120 }; say('So tired...'); drawQ(); }
      // npcs
      npcs.forEach(function (n) {
        if (n.hold) { return; }
        n.w -= dt; if (n.w <= 0) { n.tx = n.deck === 'A' ? 80 + Math.random() * 640 : (Math.random() < .5 ? 300 + Math.random() * 190 : 520 + Math.random() * 190); if (n.deck === 'A' && n.tx > 250 && n.tx < 280) { n.tx += 40; } n.w = 3 + Math.random() * 6; }
        var d2 = n.tx - n.x; n.x += clamp(d2, -30 * dt, 30 * dt); n.dir = d2 > 0 ? 1 : -1; n.walk = Math.abs(d2) > 2;
      });
      // dolphin
      S.dolT -= dt; if (S.dolT <= 0 && !S.dol) { S.dol = { t: 0, x: Math.random() < .5 ? 24 : 776, seen: 0 }; S.dolT = 40 + Math.random() * 40; }
      if (S.dol) { S.dol.t += dt; if (S.dol.t > 1.8) { S.dol = null; } }
      if (S.bt > 0) { S.bt -= dt; if (S.bt <= 0) { S.bubble = ''; } }
      S.factT -= dt; if (S.factT <= 0 && S.facts) { S.factT = 70; var f = FACTS[Math.floor(Math.random() * FACTS.length)]; pa.textContent = f; pa.classList.add('on'); setTimeout(function () { pa.classList.remove('on'); }, 7000); }
    }

    /* ---- drawing ---- */
    function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function person(x, y, shirt, pose, t, face, skin, hair) {
      skin = skin || '#f1c8a0'; hair = hair || '#3b2a1c'; face = face || 1;
      var sw = pose === 'walk' ? Math.sin(t * 10) * 3 : 0, bob = pose === 'dance' ? Math.abs(Math.sin(t * 8)) * 3 : 0;
      if (pose === 'sleep') { R(x - 18, y - 12, 8, 8, skin); R(x - 18, y - 14, 8, 3, hair); R(x - 10, y - 11, 26, 8, shirt); R(x + 14, y - 10, 10, 6, '#4a5a7a'); return; }
      if (pose === 'lie') { R(x - 20, y - 12, 8, 8, skin); R(x - 20, y - 14, 8, 3, hair); R(x - 12, y - 11, 18, 8, shirt); R(x + 6, y - 10, 14, 6, '#2f6fa0'); return; }
      if (pose === 'swim') { R(x - 6, y - 4, 12, 8, skin); R(x - 6, y - 6, 12, 3, hair); R(x - 9, y + 4, 18, 5, shirt); return; }
      var by = y - bob;
      if (pose === 'sit') { R(x - 5, by - 22, 10, 12, shirt); R(x - 4, by - 31, 8, 8, skin); R(x - 4, by - 32, 8, 3, hair); R(x - 5, by - 10, 14, 5, '#2f4a7a'); R(x + 6, by - 8, 4, 8, '#2f4a7a'); return; }
      R(x - 3 + sw, by - 10, 3, 10, '#2f4a7a'); R(x + 1 - sw, by - 10, 3, 10, '#2f4a7a');
      R(x - 5, by - 24, 10, 15, shirt); R(x - 4, by - 33, 8, 8, skin); R(x - 4, by - 34, 8, 3, hair);
      R(x - 7 + (pose === 'dance' ? Math.sin(t * 8) * 4 : 0), by - 23 - (pose === 'dance' ? 6 : 0), 3, 11, skin); R(x + 4, by - 23 - (pose === 'dance' ? 6 : 0), 3, 11, skin);
      R(x + (face > 0 ? 1 : -3), by - 31, 2, 2, '#222');
    }
    function face(x, y, m) { g.fillStyle = '#ffe14a'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = '#6a5500'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#222'; g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 1, y - 2, 2, 2); g.beginPath(); if (m >= 50) { g.arc(x, y + 1, 3.5, 0.15, 3); } else { g.arc(x, y + 5, 3.5, 3.3, 6); } g.stroke(); }
    function bubble(x, y, text) { g.font = 'bold 11px Tahoma,sans-serif'; var w = g.measureText(text).width + 10; R(x - w / 2, y - 14, w, 16, '#ffffe1'); g.strokeStyle = '#000'; g.strokeRect(Math.round(x - w / 2) + .5, Math.round(y - 14) + .5, w, 16); g.fillStyle = '#000'; g.textAlign = 'center'; g.fillText(text, x, y - 2); g.textAlign = 'left'; }
    function draw() {
      var h = hr(), t = S.t, cols = sky(h), night = h < 5.5 || h > 20.5, dock = docked();
      var gr = g.createLinearGradient(0, 0, 0, 250); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, CW, 260);
      if (night) { g.fillStyle = '#fff'; for (var i = 0; i < 40; i++) { g.fillRect((i * 97) % CW, (i * 53) % 150, 1 + (i % 2), 1 + (i % 2)); } }
      var dayT = (h - 6) / 13, sx = 60 + dayT * 680, sy = 230 - Math.sin(Math.PI * clamp(dayT, 0, 1)) * 190;
      if (h >= 5.5 && h <= 19.5) { R(sx - 14, sy - 14, 28, 28, '#fff3b0'); R(sx - 10, sy - 10, 20, 20, '#ffe14a'); } else { var mt = ((h + 6) % 24) / 11; R(60 + clamp(mt, 0, 1) * 680 - 10, 230 - Math.sin(Math.PI * clamp(mt, 0, 1)) * 180 - 10, 20, 20, '#e8ecff'); }
      if (dock) { R(0, 205, 800, 50, '#2f8a4a'); R(0, 214, 800, 40, '#3aa35a'); for (var p = 0; p < 6; p++) { var px = 20 + p * 140; R(px, 150, 5, 64, '#7a5a30'); R(px - 18, 146, 22, 6, '#2e9e5b'); R(px + 4, 146, 22, 6, '#2e9e5b'); R(px - 8, 140, 20, 6, '#3fb86b'); } }
      var sea = night ? '#0a2a4a' : '#1b78b8'; R(0, 250, 800, 130, sea); R(0, 250, 800, 4, night ? '#133f66' : '#4fb0e6');
      var off = dock ? 0 : (t * 40) % 40;
      g.fillStyle = night ? '#1a4d7a' : '#6fc6f0'; for (var wy = 262; wy < 380; wy += 14) { for (var wx = -40; wx < 820; wx += 40) { g.fillRect(wx + ((wy / 14) % 2) * 20 - off, wy + Math.sin(t * 2 + wx) * 1.5, 14, 2); } }
      if (S.dol) { var dd = S.dol, dpx = dd.x + (dd.x < 400 ? 1 : -1) * dd.t * 14, dpy = 290 - Math.sin(Math.PI * dd.t / 1.8) * 70; R(dpx - 14, dpy - 5, 26, 10, '#7a8fa6'); R(dpx + 10, dpy - 8, 8, 5, '#7a8fa6'); R(dpx - 4, dpy - 10, 4, 6, '#5a6f86'); R(dpx - 20, dpy - 3, 6, 4, '#5a6f86'); dolBtn.style.display = dd.seen ? 'none' : 'block'; dolBtn.style.left = (dpx - 20) + 'px'; dolBtn.style.top = (dpy - 15 + TOP) + 'px'; } else { dolBtn.style.display = 'none'; }
      // funnel and hull
      R(560, 26, 46, 110, '#c93a2e'); R(560, 26, 46, 14, '#1a1f3a'); R(566, 70, 34, 8, '#fff');
      g.fillStyle = '#18305a'; g.beginPath(); g.moveTo(30, 296); g.lineTo(770, 296); g.lineTo(738, 360); g.lineTo(72, 360); g.closePath(); g.fill(); R(40, 310, 720, 3, '#e8e8e8'); R(50, 336, 700, 2, '#c93a2e');
      g.fillStyle = '#ffe9a6'; for (var pw = 70; pw < 730; pw += 38) { g.fillRect(pw, 322, 10, 8); }
      if (dock) { R(740, 300, 60, 8, '#8a7a5a'); R(780, 262, 6, 46, '#6a5a3a'); }
      // deck B interior
      R(50, 180, 700, 116, '#b9b4a6'); R(54, 184, 192, 108, '#f6e7b4'); R(290, 184, 205, 108, '#f3c9a2'); R(500, 184, 246, 108, '#5a3a86');
      R(250, 184, 36, 108, '#9a9a9a'); R(54, 292, 692, 6, '#6a4a2a'); R(54, 180, 692, 6, '#4a4a55');
      for (var sI = 0; sI < 8; sI++) { R(252 + sI * 4, 292 - (sI + 1) * 14, 30 - sI * 4, 3, '#555'); }
      R(246, 184, 40, 4, '#9a9a9a'); R(250, 176, 32, 10, cols[1]);
      // deck A floor + rail
      R(50, 172, 700, 8, '#8a6a42'); R(50, 172, 700, 2, '#b08a56'); R(50, 140, 700, 2, '#e8e8e8'); for (var rl = 56; rl < 750; rl += 28) { R(rl, 140, 2, 32, '#e8e8e8'); }
      // objects deck B
      R(80, 276, 76, 16, '#7a4a2a'); R(80, 268, 76, 10, '#fff'); R(80, 262, 22, 10, '#e8e8f4'); R(130, 268, 26, 10, '#3f7fd0');
      R(168, 232, 38, 26, '#202428'); R(171, 235, 32, 20, S.cur && S.cur.ph === 'do' && S.cur.it.a.id === 'tv' ? (Math.floor(t * 4) % 2 ? '#4aa8ff' : '#e0509a') : '#2a4a6a'); R(176, 258, 28, 34, '#6a4a2a');
      R(216, 226, 32, 66, '#bfe3ee'); R(216, 226, 32, 6, '#888'); if (S.cur && S.cur.ph === 'do' && S.cur.it.a.id === 'shower') { g.fillStyle = '#8fd8ff'; for (var dr = 0; dr < 8; dr++) { g.fillRect(224 + (dr % 4) * 5, 236 + ((t * 80 + dr * 17) % 52), 2, 4); } }
      R(318, 262, 150, 30, '#8a5a30'); R(318, 256, 150, 6, '#d8d0b8'); for (var bf = 0; bf < 5; bf++) { R(326 + bf * 28, 246, 20, 10, ['#e0a31f', '#d6453d', '#2e9e5b', '#e8d8b0', '#c97a3a'][bf]); } R(318, 232, 150, 4, 'rgba(255,255,255,.55)'); R(318, 232, 3, 24, 'rgba(255,255,255,.55)'); R(465, 232, 3, 24, 'rgba(255,255,255,.55)');
      var dc = ['#e0509a', '#4aa8ff', '#e0a31f', '#2e9e5b']; for (var df = 0; df < 10; df++) { R(520 + df * 15, 284, 15, 8, dc[(df + Math.floor(t * 3)) % 4]); }
      R(595, 194, 12, 12, '#ddd'); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(598 + Math.sin(t * 3) * 3, 196, 3, 3);
      R(686, 242, 36, 50, '#2a2a6a'); R(690, 247, 28, 18, '#111'); R(693, 250, 10, 6, Math.floor(t * 3) % 2 ? '#e0509a' : '#4aa8ff'); R(692, 272, 6, 6, '#d6453d'); R(704, 272, 6, 6, '#e0a31f');
      var op = dock ? '#d9c68a' : '#4a4a55'; R(732, 222, 20, 70, op); if (dock) { R(740, 232, 10, 60, '#7a6a4a'); }
      // deck A objects
      R(78, 148, 168, 26, '#d8d0b8'); R(84, 154, 156, 20, '#35b5e8'); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(90 + Math.sin(t * 3) * 6, 158, 40, 2); g.fillRect(160 - Math.sin(t * 2) * 8, 164, 50, 2);
      R(238, 136, 4, 18, '#bbb'); R(244, 136, 4, 18, '#bbb');
      R(306, 160, 40, 12, '#e8e0c8'); R(306, 154, 14, 8, '#e8e0c8'); R(330, 160, 6, 12, '#aaa'); R(356, 160, 40, 12, '#e8e0c8'); R(356, 154, 14, 8, '#e8e0c8'); R(380, 160, 6, 12, '#aaa');
      R(540, 142, 190, 30, '#7a4a2a'); R(540, 138, 190, 6, '#d8b878'); R(552, 108, 170, 6, '#a07a4a'); for (var bt = 0; bt < 6; bt++) { R(560 + bt * 24, 118, 6, 20, ['#2e9e5b', '#e0a31f', '#d6453d', '#4aa8ff', '#8a63d2', '#c9c9c9'][bt]); } for (var st2 = 0; st2 < 3; st2++) { R(578 + st2 * 36, 152, 14, 4, '#c9c9c9'); R(584 + st2 * 36, 156, 3, 16, '#c9c9c9'); }
      person(684, 142, '#ffffff', 'stand', t, -1, '#d9a878', '#222');
      // npcs
      npcs.forEach(function (n) { var y = n.deck === 'A' ? FA : FB; person(n.x, y, n.c, n.walk && !n.hold ? 'walk' : 'stand', t + n.x, n.dir, '#e0b08a', '#222'); n.el.style.left = (n.x - 11) + 'px'; n.el.style.top = (y - 40 + TOP) + 'px'; });
      // guest
      var c = S.cur, pose = 'stand', px = S.x, py = S.y;
      if (c && c.ph === 'do') { pose = c.it.a.pose; var o = c.it.o; if (pose === 'sleep' && o.id === 'bed') { px = 118; py = 280; } else if (pose === 'swim') { py = 156; } else if (pose === 'lie') { py = 166; } else if (pose === 'sit') { py = 170; } if (pose === 'shower') { pose = 'stand'; } }
      else if (S.path.length) { pose = 'walk'; }
      var away = pose === 'away';
      if (!away) { if (pose === 'sit') { R(px - 6, 160, 12, 3, '#c9c9c9'); } person(px, py, SHIRTS[S.color], pose, t, S.face); }
      else { g.globalAlpha = .4; person(px, py, SHIRTS[S.color], 'stand', t, S.face); g.globalAlpha = 1; }
      var hy = py - (pose === 'sleep' || pose === 'lie' || pose === 'swim' ? 26 : 42);
      if (S.bubble) { bubble(px, hy - 8, S.bubble); } else if (c && c.ph === 'do') { bubble(px, hy - 8, c.it.a.tag); R(px - 14, hy, 28, 4, '#404040'); R(px - 13, hy + 1, 26 * (1 - c.left / c.tot), 2, '#2e9e5b'); } else { face(px, hy - 6, mood()); }
      // night tint on the open deck
      if (night) { g.fillStyle = 'rgba(10,15,50,.35)'; g.fillRect(50, 100, 700, 74); g.fillStyle = 'rgba(255,230,150,.2)'; g.fillRect(540, 120, 190, 54); }
      else if (h > 18 && h < 20.5) { g.fillStyle = 'rgba(255,120,40,.12)'; g.fillRect(50, 100, 700, 74); }
      // object availability marks
      OBJ.forEach(function (o) { o.el.style.display = (o.port && !dock) ? 'none' : 'block'; });
    }
    function loop(ts) {
      if (dead) { return; }
      if (!el.isConnected) { dead = true; if (ro) { ro.disconnect(); } return; }
      var dt = Math.min((ts - last) / 1000, .1); last = ts;
      if (S.run && !S.ended && !S.paused && S.speed > 0) { S.t += dt; sim(dt); } else if (!S.paused) { S.t += dt; }
      draw(); ui(); raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(function (ts) { last = ts; loop(ts); });
    drawQ();
    return {
      destroy: function () { dead = true; cancelAnimationFrame(raf); if (ro) { ro.disconnect(); } el.remove(); },
      setPaused: function (p) { S.paused = !!p; },
      state: S
    };
  }
  root.CruiseSim = { mount: mount };
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Cruise Life', route: 'cruiselife', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 15h18l-3 5H6z"/><path d="M6 15V9h12v6M9 9V5h6v4"/><path d="M2 22c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/></svg>', blurb: 'A life-sim at sea: look after one guest for a five-night cruise. Eat, sleep, swim, dance and go ashore on port days. (Also on the CD-ROM on top of the 90s PC.)' });
})(typeof window !== 'undefined' ? window : globalThis);
