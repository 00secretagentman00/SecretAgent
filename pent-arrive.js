/* PentArrive: the ride up to the penthouse and the walk down the hall to its door. PentArrive.play(done): elevator interior, floors counting up, doors open on the hallway, walk to the door, light. */
(function (root) {
  'use strict';
  function tone(f, d) { try { var A = root.AudioContext || root.webkitAudioContext, c = root.__paCtx || (root.__paCtx = new A()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.value = .0001; g.gain.exponentialRampToValueAtTime(.07, c.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + (d || .4)); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + (d || .4) + .05); } catch (e) { } }
  function signText(s) {
    var w = String(s).split(' '), a = w.length > 1 ? [w[0], w.slice(1).join(' ')] : [s];
    return a.map(function (t, i) { return '<text x="400" y="' + (a.length > 1 ? 172 + i * 8 : 177) + '" text-anchor="middle" font-family="monospace" font-size="' + (a.length > 1 ? 7.5 : 8) + '" font-weight="700" fill="#f6dfa0" letter-spacing=".6">' + t + '</text>'; }).join('');
  }

  /* the travel agency hall: art deco tropical, white, blue and gold */
  function tropHallSVG(sign) {
    function f(z) { return (1 / (1 + 4 * z) - .2) / .8; }
    function wl(z) { var k = f(z); return { x: 300 - 300 * k, t: 150 - 150 * k, b: 260 + 190 * k }; }
    var G = '#e2be60', B = '#1d5fa8', B2 = '#3b86d1', o, i, j;
    o = '<defs><linearGradient id="tw1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe3f2"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="tw2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfe3f2"/><stop offset="1" stop-color="#ffffff"/></linearGradient><linearGradient id="tc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd8ee"/></linearGradient><radialGradient id="tg"><stop offset="0" stop-color="#fff4c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff4c2" stop-opacity="0"/></radialGradient>'
      + '<path id="tl" d="M0 0 C-6 -14 -4 -26 0 -36 C4 -26 6 -14 0 0Z"/></defs>';
    o += '<rect width="800" height="450" fill="#dbeaf6"/><polygon points="0,0 800,0 500,150 300,150" fill="url(#tc)"/>';
    /* checkered floor */
    var zs = [0, .06, .14, .24, .38, .56, .8, 1.1], rows = zs.length - 1, cols = 8;
    for (j = 0; j < rows; j++) {
      var a = wl(zs[j]), b = wl(zs[j + 1]);
      for (i = 0; i < cols; i++) {
        var x0a = a.x + (800 - 2 * a.x) * i / cols, x1a = a.x + (800 - 2 * a.x) * (i + 1) / cols, x0b = b.x + (800 - 2 * b.x) * i / cols, x1b = b.x + (800 - 2 * b.x) * (i + 1) / cols;
        o += '<polygon points="' + x0a + ',' + a.b + ' ' + x1a + ',' + a.b + ' ' + x1b + ',' + b.b + ' ' + x0b + ',' + b.b + '" fill="' + ((i + j) % 2 ? '#f7fbff' : '#2a73bd') + '"/>';
      }
    }
    o += '<polygon points="0,0 300,150 300,260 0,450" fill="url(#tw1)"/><polygon points="800,0 500,150 500,260 800,450" fill="url(#tw2)"/><rect x="300" y="150" width="200" height="110" fill="#e8f2fa"/>';
    o += '<polygon points="326,450 474,450 410,260 390,260" fill="#f2dc8e"/><polygon points="346,450 454,450 406,260 394,260" fill="#fff8e0"/>';
    /* gold floor and ceiling trim */
    [0, .06, .14, .24, .38, .56, .8].forEach(function (z) { var a = wl(z); o += '<line x1="' + a.x + '" y1="' + a.b + '" x2="' + (800 - a.x) + '" y2="' + a.b + '" stroke="' + G + '" stroke-width="2"/>'; });
    o += '<polyline points="0,0 300,150 300,260 0,450" fill="none" stroke="' + G + '" stroke-width="4"/><polyline points="800,0 500,150 500,260 800,450" fill="none" stroke="' + G + '" stroke-width="4"/>';
    /* blue deco wall panels with a gold fan */
    function panel(a, b, side) {
      var X = function (x) { return side ? 800 - x : x; }, h1 = (a.b - a.t) * .72, h2 = (b.b - b.t) * .72;
      o += '<polygon points="' + X(a.x) + ',' + a.b + ' ' + X(a.x) + ',' + (a.b - h1) + ' ' + X(b.x) + ',' + (b.b - h2) + ' ' + X(b.x) + ',' + b.b + '" fill="' + B + '" stroke="' + G + '" stroke-width="2.5"/>';
      var m = .18, ax = a.x + (b.x - a.x) * m, bx = b.x - (b.x - a.x) * m, ah = h1 * (1 - .12), bh = h2 * (1 - .12);
      o += '<polygon points="' + X(ax) + ',' + (a.b - h1 * .06) + ' ' + X(ax) + ',' + (a.b - ah) + ' ' + X(bx) + ',' + (b.b - bh) + ' ' + X(bx) + ',' + (b.b - h2 * .06) + '" fill="' + B2 + '" stroke="' + G + '" stroke-width="1.2"/>';
      var cx = (ax + bx) / 2, cy = ((a.b - h1 * .06) + (b.b - h2 * .06)) / 2 + (((a.b - h1 * .06) - (a.b - ah)) * .0), base = (a.b - h1 * .5), top = (b.b - h2 * .5);
      for (var r = -2; r <= 2; r++) { o += '<line x1="' + X(cx) + '" y1="' + ((a.b + b.b) / 2 - (h1 + h2) * .12) + '" x2="' + X(cx + r * (bx - ax) * .17) + '" y2="' + ((a.b + b.b) / 2 - (h1 + h2) * .36) + '" stroke="' + G + '" stroke-width="1.4"/>'; }
    }
    [[.06, .2], [.3, .42], [.54, .64]].forEach(function (d) { var a = wl(d[0]), b = wl(d[1]); panel(a, b, 0); panel(a, b, 1); });
    /* palm-frond wall lights in gold */
    [.02, .26, .5].forEach(function (z) {
      var a = wl(z), y = a.t + (a.b - a.t) * .28, s = f(z) * .9 + .25;
      [a.x, 800 - a.x].forEach(function (x) {
        o += '<circle cx="' + x + '" cy="' + (y - 10 * s) + '" r="' + 40 * s + '" fill="url(#tg)"/><g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
        [-62, -32, 0, 32, 62].forEach(function (r) { o += '<use href="#tl" transform="rotate(' + r + ')" fill="' + G + '" stroke="#b8902e" stroke-width=".8"/>'; });
        o += '</g>';
      });
    });
    /* potted palms in blue, gold and white */
    [[.1, 0], [.1, 1], [.36, 0], [.36, 1]].forEach(function (q) {
      var a = wl(q[0]), s = f(q[0]) * .95 + .25, x = q[1] ? 800 - a.x - 52 * s : a.x + 52 * s, y = a.b - 2;
      o += '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><path d="M-14 0 L-10 -22 L10 -22 L14 0Z" fill="' + G + '" stroke="#b8902e"/><rect x="-11" y="-26" width="22" height="5" fill="#f7fbff" stroke="' + G + '"/><path d="M0 -26 C-2 -60 2 -86 0 -110" stroke="#8a6a22" stroke-width="4" fill="none"/>';
      [-78, -50, -22, 0, 22, 50, 78].forEach(function (r) { o += '<use href="#tl" transform="translate(0,-108) rotate(' + r + ') scale(1.9)" fill="' + (r % 2 ? B2 : B) + '" stroke="' + G + '" stroke-width=".5"/>'; });
      o += '</g>';
    });
    /* ceiling lights */
    [.12, .38, .62].forEach(function (z) { var a = wl(z); o += '<ellipse cx="400" cy="' + (a.t + 4) + '" rx="' + (34 * f(z) + 10) + '" ry="' + (6 * f(z) + 2.5) + '" fill="#fff6d0" stroke="' + G + '" stroke-width="1.5"/>'; });
    /* door */
    o += '<rect x="370" y="184" width="60" height="76" fill="#fff" stroke="' + G + '" stroke-width="2.5"/><rect x="377" y="191" width="46" height="69" fill="' + B + '"/><polygon points="400,196 418,230 400,258 382,230" fill="none" stroke="' + G + '" stroke-width="1.2"/>';
    for (i = -3; i <= 3; i++) { o += '<line x1="400" y1="258" x2="' + (400 + i * 6) + '" y2="238" stroke="' + G + '" stroke-width="1"/>'; }
    o += '<rect x="360" y="161" width="80" height="22" rx="2" fill="#0f3e75" stroke="' + G + '" stroke-width="1.8"/><rect x="363" y="164" width="74" height="16" fill="none" stroke="' + G + '" stroke-width=".6"/>' + signText(sign) + '<circle cx="417" cy="228" r="2.6" fill="' + G + '"/>';
    return '<svg class="pa-hallsvg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>';
  }
  function hallSVG(sign) {
    if (sign === 'TRAVEL AGENCY') { return tropHallSVG(sign); }
        function f(z) { return (1 / (1 + 4 * z) - .2) / .8; }
        function wl(z) { var k = f(z); return { x: 300 - 300 * k, t: 150 - 150 * k, b: 260 + 190 * k }; }
        var o = '<defs><linearGradient id="hw1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a0f18"/><stop offset="1" stop-color="#3a2230"/></linearGradient><linearGradient id="hw2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#1a0f18"/><stop offset="1" stop-color="#3a2230"/></linearGradient><linearGradient id="hf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4a0e1e"/><stop offset="1" stop-color="#1c0a10"/></linearGradient><linearGradient id="hc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0808"/><stop offset="1" stop-color="#241418"/></linearGradient></defs>';
        o += '<rect width="800" height="450" fill="#05030a"/><polygon points="0,0 800,0 500,150 300,150" fill="url(#hc)"/><polygon points="0,450 800,450 500,260 300,260" fill="url(#hf)"/><polygon points="0,0 300,150 300,260 0,450" fill="url(#hw1)"/><polygon points="800,0 500,150 500,260 800,450" fill="url(#hw2)"/><rect x="300" y="150" width="200" height="110" fill="#120a10"/>';
        o += '<polygon points="330,450 470,450 408,260 392,260" fill="#7a1a2c" opacity=".55"/>';
        [.0, .1, .2, .32, .45, .6, .8].forEach(function (z) { var a = wl(z); o += '<line x1="' + a.x + '" y1="' + a.b + '" x2="' + (800 - a.x) + '" y2="' + a.b + '" stroke="#d8b25a" stroke-opacity=".18" stroke-width="1.5"/>'; });
        [[.06, .2], [.3, .42], [.54, .64]].forEach(function (d) { var a = wl(d[0]), b = wl(d[1]), h1 = (a.b - a.t) * .72, h2 = (b.b - b.t) * .72;
          o += '<polygon points="' + a.x + ',' + a.b + ' ' + a.x + ',' + (a.b - h1) + ' ' + b.x + ',' + (b.b - h2) + ' ' + b.x + ',' + b.b + '" fill="#2a1a12" stroke="#d8b25a" stroke-width="2"/>';
          o += '<polygon points="' + (800 - a.x) + ',' + a.b + ' ' + (800 - a.x) + ',' + (a.b - h1) + ' ' + (800 - b.x) + ',' + (b.b - h2) + ' ' + (800 - b.x) + ',' + b.b + '" fill="#2a1a12" stroke="#d8b25a" stroke-width="2"/>'; });
        [.02, .26, .5, .72].forEach(function (z) { var a = wl(z), y = a.t + (a.b - a.t) * .3, r = 10 * f(z) + 3;
          o += '<circle cx="' + a.x + '" cy="' + y + '" r="' + r * 3 + '" fill="#ffd9a0" opacity=".16"/><circle cx="' + a.x + '" cy="' + y + '" r="' + r + '" fill="#ffe9a8"/><circle cx="' + (800 - a.x) + '" cy="' + y + '" r="' + r * 3 + '" fill="#ffd9a0" opacity=".16"/><circle cx="' + (800 - a.x) + '" cy="' + y + '" r="' + r + '" fill="#ffe9a8"/>'; });
        [.12, .38, .62].forEach(function (z) { var a = wl(z); o += '<ellipse cx="400" cy="' + (a.t + 4) + '" rx="' + (30 * f(z) + 8) + '" ry="' + (6 * f(z) + 2) + '" fill="#ffe9a8" opacity=".5"/>'; });
        o += '<rect x="372" y="186" width="56" height="74" fill="#1a0c12" stroke="#e2be60" stroke-width="2"/><rect x="378" y="192" width="44" height="68" fill="#3a1a22"/><rect x="368" y="163" width="64" height="20" rx="1.5" fill="#2a1c0a" stroke="#e2be60" stroke-width="1.5"/>' + signText(sign || 'PENTHOUSE') + '<circle cx="416" cy="228" r="2.4" fill="#e8c766"/>';
        return '<svg class="pa-hallsvg" viewBox="0 0 800 450" preserveAspectRatio="none" aria-hidden="true">' + o + '</svg>';
      }

  var CSS = '.pa-ov{position:fixed;inset:0;z-index:99999;background:#030206;overflow:hidden;opacity:0;transition:opacity .6s}.pa-ov.on{opacity:1}'
    + '.pa-hall{position:absolute;inset:0;transform-origin:50% 52%;transform:scale(1)}.pa-hallsvg{width:100%;height:100%;display:block}'
    + '.pa-hall.walk{transition:transform 5.4s cubic-bezier(.3,.1,.5,1);transform:scale(3.4)}'
    + '.pa-cab{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,#5a4020,#1a1008 75%)}'
    + '.pa-mir{position:absolute;left:12%;right:12%;top:10%;bottom:16%;background:linear-gradient(120deg,#3a3f4a,#6a7384 40%,#2a2f3a);border:6px solid #c9a24a;box-shadow:inset 0 0 60px rgba(0,0,0,.6)}'
    + '.pa-disp{position:absolute;left:50%;top:3.5%;transform:translateX(-50%);background:#0c0d12;color:#ff9a3a;font:700 clamp(18px,3.2vw,34px) "IBM Plex Mono",monospace;padding:4px 16px;border:2px solid #c9a24a;border-radius:6px;z-index:3}'
    + '.pa-door{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#9a7a2c,#f0d27a 50%,#8a6a22);z-index:2;transition:transform 1.4s ease-in-out}.pa-dl{left:0;border-right:3px solid #4a3410}.pa-dr{right:0;border-left:3px solid #4a3410}'
    + '.pa-open .pa-dl{transform:translateX(-100%)}.pa-open .pa-dr{transform:translateX(100%)}'
    + '.pa-msg{position:absolute;left:0;right:0;bottom:4%;text-align:center;color:#f6dfa0;font:600 clamp(13px,1.8vw,18px) Inter,Arial,sans-serif;text-shadow:0 2px 6px #000;z-index:4;padding:0 16px}'
    + '.pa-shake{animation:pash .18s linear infinite}@keyframes pash{0%{transform:translate(0,0)}50%{transform:translate(0,1.5px)}100%{transform:translate(0,0)}}'
    + '.pa-trop .pa-msg{color:#fff;text-shadow:0 1px 4px #062a52,0 0 12px #062a52}.pa-trop{background:#0b3a6e}'
    + '.pa-skip{position:absolute;top:max(14px,env(safe-area-inset-top,0px));right:max(14px,env(safe-area-inset-right,0px));z-index:9;background:rgba(10,8,14,.72);color:#f6dfa0;border:1.5px solid #c9a24a;border-radius:99px;padding:8px 16px;font:700 14px Inter,Arial,sans-serif;cursor:pointer}.pa-skip:hover,.pa-skip:focus-visible{background:#c9a24a;color:#1a1008}'
    + '.pa-white{position:absolute;inset:0;background:#fff;opacity:0;transition:opacity 1.2s;z-index:5;pointer-events:none}';
  var done = false;
  function play(cb, o) {
    o = o || {}; if (done) { return; } done = true;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var ov = document.createElement('div'); ov.className = 'pa-ov' + (o.sign === 'TRAVEL AGENCY' ? ' pa-trop' : '');
    ov.innerHTML = '<div class="pa-hall" data-h>' + hallSVG(o.sign) + '</div><div class="pa-cab pa-shake" data-c><div class="pa-mir"></div></div><div class="pa-disp" data-d>L</div><div class="pa-door pa-dl" data-dl></div><div class="pa-door pa-dr" data-dr></div><div class="pa-msg" data-m>The elevator doors slide shut.</div><div class="pa-white" data-w></div><button type="button" class="pa-skip" data-skip>Skip &rsaquo;&rsaquo;</button>';
    document.body.appendChild(ov); var msg = ov.querySelector('[data-m]'), disp = ov.querySelector('[data-d]'), cab = ov.querySelector('[data-c]'), hall = ov.querySelector('[data-h]'), fin = false;
    /* start with the doors open on the lobby side, then shut them */
    ov.classList.add('pa-open'); requestAnimationFrame(function () { ov.classList.add('on'); setTimeout(function () { ov.classList.remove('pa-open'); tone(110, .5); }, 500); });
    var fls = o.floors || ['L', '3', '9', '17', '24', '31', '38', 'PH'], k = 0;
    function tick() { disp.textContent = fls[k]; k++; if (k < fls.length) { setTimeout(tick, 380); } else { setTimeout(arrive, 600); } }
    setTimeout(function () { msg.textContent = o.going || 'Going up.'; tick(); }, 2200);
    function arrive() {
      cab.classList.remove('pa-shake'); tone(988, .4); setTimeout(function () { tone(740, .5); }, 170); msg.textContent = o.arrive || 'Penthouse. The doors open on a long, quiet hallway.';
      cab.style.display = 'none'; ov.classList.add('pa-open'); ov.querySelector('.pa-door.pa-dl').style.zIndex = ov.querySelector('.pa-door.pa-dr').style.zIndex = 6; disp.style.display = 'none';
      setTimeout(function () { ov.querySelector('[data-dl]').style.display = ov.querySelector('[data-dr]').style.display = 'none'; msg.textContent = 'You walk down the hall.'; hall.classList.add('walk'); var n = 0, w = setInterval(function () { n++; tone(n % 2 ? 88 : 80, .12); if (n > 11) { clearInterval(w); } }, 600); }, 1500);
      setTimeout(function () { msg.textContent = o.end || 'Penthouse 1. The door is already open.'; ov.querySelector('[data-w]').style.opacity = 1; }, 6200);
      setTimeout(finishNow, 7400);
    }
    function finishNow() { if (fin) { return; } fin = true; done = false; document.removeEventListener('keydown', onSkipKey); try { cb && cb(); } catch (e) { } setTimeout(function () { ov.style.transition = 'opacity .8s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); st.remove(); }, 900); }, 400); }
    function onSkipKey(e) { if (e.key === 'Escape' || e.key === 'Enter') { finishNow(); } }
    ov.querySelector('[data-skip]').addEventListener('click', finishNow); document.addEventListener('keydown', onSkipKey);
  }
  root.PentArrive = { play: play };
}(window));
