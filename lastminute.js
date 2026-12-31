/* LAST MINUTE DEALS: #lastminute = typed WARNING page with the red "Immediate Deployment" button;
   #lastminute-go = paper planes drift across the sky, each carries a deal number. Aim (crosshair), click, the plane is shot down,
   "Mission is a GO!" shows, then the visitor is taken to that deal's affiliate link. Deals live in deals-data.js (window.LASTMIN). */
(function (root) {
  'use strict';
  var KEY = 'sam-lm-warned';
  function lab(d) { return '$' + (Math.round(d.rate / 50) * 50); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function calm() { return !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
  function money(v) { return '$' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var WARN = 'Every deal on the next page deploys within the month, some within days. At that point most flights, rooms and cabins are non-refundable or carry steep change fees, so treat each one as a committed mission and do not deploy unless you are ready to go. Before you launch: lock in your flights (many of these deals do not include them), ask about travel insurance and its purchase deadline, check that your passport is valid for the trip, and have your agent on standby.';
  var CSS = '' +
    '.lm-w{position:relative;max-width:760px;margin:10px auto 40px;padding:28px 22px 26px;background:#14080a;color:#ffd9d4;border:3px solid #c4161c;border-radius:6px;box-shadow:0 0 0 6px #14080a,0 0 0 9px #c4161c55,0 20px 50px #0006;font-family:"Special Elite","Courier New",monospace;overflow:hidden}' +
    '.lm-w:before,.lm-w:after{content:"";position:absolute;left:0;right:0;height:16px;background:repeating-linear-gradient(-45deg,#ffcc00 0 18px,#14080a 18px 36px)}.lm-w:before{top:0}.lm-w:after{bottom:0}' +
    '.lm-h{margin:14px 0 14px;font:400 clamp(34px,9vw,58px)/1 "Special Elite","Courier New",monospace;color:#ff3b30;letter-spacing:.08em;text-shadow:0 0 14px #ff3b3088;min-height:1.1em}' +
    '.lm-p{margin:0 0 22px;font-size:clamp(15px,3.6vw,18px);line-height:1.6;min-height:11em;color:#ffe6e2}' +
    '.lm-cur{display:inline-block;width:.55em;height:1em;margin-left:2px;background:#ff3b30;vertical-align:-.12em;animation:lmblink .7s steps(1) infinite}@keyframes lmblink{50%{opacity:0}}' +
    '.lm-btn{display:block;width:100%;max-width:420px;margin:0 auto;padding:18px 34px 18px 16px;border:3px solid #fff;border-radius:10px;background:radial-gradient(circle at 50% 30%,#ff5a4d,#c4161c 60%,#8c0b10);color:#fff;font:400 clamp(18px,5vw,24px) "Special Elite","Courier New",monospace;letter-spacing:.12em;text-transform:uppercase;text-align:center;text-decoration:none;cursor:pointer;box-shadow:0 6px 0 #5e0509,0 0 26px #ff3b3077;opacity:0;pointer-events:none;transform:translateY(8px);transition:opacity .6s,transform .6s}' +
    '.lm-btn{position:relative;overflow:hidden}.lm-btn.on{opacity:1;pointer-events:auto;transform:none;animation:lmpulse 1.2s ease-in-out infinite,lmwig 3s ease-in-out infinite}.lm-btn:hover,.lm-btn:focus-visible{animation-play-state:paused;filter:brightness(1.2)}.lm-btn:active{transform:translateY(4px);box-shadow:0 2px 0 #5e0509}' +
    '.lm-btn:before{content:"";position:absolute;top:0;bottom:0;left:-40%;width:30%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-20deg);animation:lmshine 2.2s ease-in-out infinite}' +
    '.lm-btn:after{content:"\\25B6\\25B6";position:absolute;right:14px;top:50%;margin-top:-.6em;font-size:.8em;letter-spacing:-.1em;animation:lmarr .8s ease-in-out infinite}' +
    '.lm-wrap{position:relative;max-width:420px;margin:0 auto}.lm-wrap:before,.lm-wrap:after{content:"";position:absolute;inset:0;border-radius:12px;border:3px solid #ff3b30;opacity:0;pointer-events:none}.lm-wrap:has(.on):before,.lm-wrap:has(.on):after{animation:lmring 1.8s ease-out infinite}.lm-wrap:has(.on):after{animation-delay:.9s}' +
    '@keyframes lmpulse{0%,100%{transform:scale(1);box-shadow:0 6px 0 #5e0509,0 0 22px #ff3b3088}50%{transform:scale(1.045);box-shadow:0 6px 0 #5e0509,0 0 52px #ff3b30}}@keyframes lmwig{0%,86%,100%{rotate:0deg}89%{rotate:-2.2deg}92%{rotate:2.2deg}95%{rotate:-1.5deg}98%{rotate:1deg}}' +
    '@keyframes lmshine{0%,45%{left:-40%}100%{left:130%}}@keyframes lmarr{50%{transform:translateX(6px);opacity:.5}}@keyframes lmring{0%{transform:scale(1);opacity:.9}100%{transform:scale(1.28,1.7);opacity:0}}' +
    '.lm-skip{display:block;margin:14px auto 0;text-align:center;font-size:12px;color:#c99;text-decoration:underline;cursor:pointer;background:none;border:0;font-family:inherit}' +
    '.lm-sky{position:relative;height:min(62vh,520px);min-height:380px;margin:8px 0 16px;border:3px solid #1b1f33;border-radius:8px;overflow:hidden;background:linear-gradient(180deg,#5fb4ff 0,#a9dcff 55%,#fff1d0 100%);touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
    '.lm-cl{position:absolute;background:#fff;border-radius:40px;opacity:.85;box-shadow:30px 8px 0 -4px #fff,-26px 10px 0 -6px #fff;animation:lmcl linear infinite}@keyframes lmcl{from{transform:translateX(-120px)}to{transform:translateX(calc(100vw + 160px))}}' +
    '.lm-pl{position:absolute;left:0;top:0;width:96px;height:64px;padding:0;border:0;background:none;cursor:none;will-change:transform;-webkit-tap-highlight-color:transparent}.lm-pl svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 6px 4px rgba(20,40,80,.3))}' +
    '.lm-pl .lm-n{font:900 11px "Courier New",monospace;letter-spacing:-.3px;fill:#b3140f;stroke:#b3140f;stroke-width:.5px;paint-order:stroke}.lm-pl .lm-bd{transform-box:view-box;transform-origin:48px 32px}.lm-pl.fl .lm-bd{transform:scaleX(-1)}.lm-pl .lm-t2{display:none}.lm-pl.fl .lm-t1{display:none}.lm-pl.fl .lm-t2{display:inline}.lm-pl.dead{pointer-events:none}.lm-pl.dead svg{filter:drop-shadow(0 0 6px #f60)}' +
    '.lm-hole{position:absolute;width:15px;height:15px;margin:-8px 0 0 -8px;border-radius:50%;background:radial-gradient(#000 0 45%,#5a3a2a 60%,transparent 70%);box-shadow:0 0 0 2px #fff8}' +
    '.lm-smoke{position:absolute;width:14px;height:14px;border-radius:50%;background:rgba(60,60,60,.55);pointer-events:none;animation:lmsm 1s ease-out forwards}@keyframes lmsm{to{transform:translate(var(--dx),-30px) scale(3);opacity:0}}' +
    '.lm-ret{position:fixed;left:0;top:0;width:68px;height:68px;margin:-34px 0 0 -34px;pointer-events:none;z-index:10060;opacity:0;transition:opacity .08s}.lm-ret.on{opacity:1}.lm-ret svg{width:100%;height:100%}' +
    '.lm-ppn{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 14px;margin:10px 0;padding:12px 10px;border:4px solid #b3140f;border-radius:12px;background:#fff7e6;box-shadow:0 0 0 3px #fff,0 0 22px rgba(179,20,15,.45)}.lm-ppn-w{display:inline-flex}.lm-ppn-s{display:inline-block;width:.5em}.lm-ppn-l{display:inline-block;font:900 clamp(22px,6.4vw,44px) "Courier New",monospace;letter-spacing:.04em;color:#b3140f;animation:lmppn 1.6s ease-in-out infinite;text-shadow:0 2px 0 #fff}.lm-ppn-dot{font-size:clamp(20px,5vw,34px);color:#b3140f;animation:lmppnd 1.6s ease-in-out infinite}@keyframes lmppn{0%,100%{transform:translateY(0) scale(1);color:#b3140f}35%{transform:translateY(-.22em) scale(1.25);color:#ff3b2a;text-shadow:0 0 10px #ff9a8a}60%{transform:translateY(0) scale(1)}}@keyframes lmppnd{0%,100%{opacity:1}50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.lm-ppn-l,.lm-ppn-dot{animation:none}}' +
    '.lm-go{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0008;z-index:5;text-align:center;opacity:0;pointer-events:none;transition:opacity .25s}.lm-go.on{opacity:1;pointer-events:auto}' +
    '.lm-go b{display:block;padding:12px 22px;border:6px solid #1ea04b;border-radius:10px;color:#1ea04b;background:#fffffff2;font:400 clamp(30px,8vw,56px) "Special Elite","Courier New",monospace;letter-spacing:.06em;text-transform:uppercase;transform:rotate(-6deg) scale(2.2);opacity:0}.lm-go.on b{animation:lmstamp .45s cubic-bezier(.2,1.4,.4,1) forwards}@keyframes lmstamp{to{transform:rotate(-6deg) scale(1);opacity:1}}' +
    '.lm-go .lm-back{cursor:pointer;color:#1b1f33;font:400 15px "Special Elite","Courier New",monospace;background:#fff;border:2px solid #1b1f33;padding:9px 16px;border-radius:8px}.lm-go a{color:#fff;font:400 16px "Special Elite","Courier New",monospace;background:#1ea04b;padding:10px 18px;border-radius:8px;text-decoration:none}' +
    '.lm-flash{position:absolute;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:radial-gradient(#fff,#ffb347 50%,transparent 70%);animation:lmfl .25s ease-out forwards;pointer-events:none;z-index:4}@keyframes lmfl{to{transform:scale(2.2);opacity:0}}' +
    '.lm-hint{text-align:center;line-height:1.5;font:400 14px "Special Elite","Courier New",monospace;margin:0 0 14px}' +
    '.lm-tbl{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 10px}.lm-tbl th,.lm-tbl td{padding:8px 6px;border-bottom:1px solid rgba(128,128,128,.35);text-align:left;vertical-align:top}.lm-tbl td:first-child{white-space:nowrap;font:700 16px "Special Elite","Courier New",monospace;color:#a52a22;}' +
    '.lm-tw{overflow-x:auto}';
  function css() { if (document.getElementById('lm-css')) { return; } var s = document.createElement('style'); s.id = 'lm-css'; s.textContent = CSS; document.head.appendChild(s); }

  function warnHTML() {
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><section class="lm-w" aria-labelledby="lm-h"><h1 class="lm-h" id="lm-h" data-lm-h></h1><p class="lm-p" data-lm-p aria-live="polite"></p>' +
      '<div class="lm-wrap"><a class="lm-btn" href="#lastminute-go" data-lm-deploy>Immediate Deployment</a></div><button type="button" class="lm-skip" data-lm-skip>Skip the typing</button></section>';
  }
  var RETSVG = '<svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="20" fill="none" stroke="#ff2b2b" stroke-width="3"/><circle cx="34" cy="34" r="3" fill="#ff2b2b"/><path d="M34 2v22M34 44v22M2 34h22M44 34h22" stroke="#ff2b2b" stroke-width="3" stroke-linecap="round"/></svg>';
  function planeSVG(n) {
    return '<svg viewBox="0 0 96 64" aria-hidden="true"><g class="lm-bd"><path d="M4 30L92 4 60 60 46 38z" fill="#fff" stroke="#1b1f33" stroke-width="2.5" stroke-linejoin="round"/><path d="M46 38L92 4 40 44z" fill="#dfe8f2" stroke="#1b1f33" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 30L46 38 40 44" fill="#cfd9e6" stroke="#1b1f33" stroke-width="2.5" stroke-linejoin="round"/></g><text class="lm-n lm-t1" x="48" y="27" text-anchor="middle" transform="rotate(-16 48 27)">' + n + '</text><text class="lm-n lm-t2" x="48" y="27" text-anchor="middle" transform="rotate(16 48 27)">' + n + '</text></svg>';
  }
  function goHTML() {
    var L = root.LASTMIN || [];
    var rows = L.map(function (d) {
      return '<tr><td>' + lab(d) + '</td><td><b>' + esc(d.title) + '</b><br><span class="fine">' + esc(d.departs) + '</span></td><td>about ' + money(d.rate) + '</td><td><a href="' + esc(d.url) + '" target="_blank" rel="noopener sponsored">Book</a></td></tr>';
    }).join('');
    return '<a class="crumb" href="#lastminute">&larr; Back to the warning</a><h1>Last minute deals</h1><p class="sub">Every price on this page is per person, per night. Each plane shows its price in $50 steps, from $50 to $500. Shoot one down to claim its deal. Deals deploy soon and refunds may not be possible.</p>' +
      '<div class="lm-ppn" role="note" aria-label="All prices are per person, per night">' + ppn('PER PERSON') + '<span class="lm-ppn-dot" aria-hidden="true">&bull;</span>' + ppn('PER NIGHT') + '</div><p class="lm-hint">Every plane price is per person, per night. Pick a target and click to fire.</p>' +
      '<div class="lm-sky" data-lm-sky role="group" aria-label="Paper planes carrying deal numbers"></div>' +
      '<h2 style="font-size:20px">Target list</h2><div class="lm-tw"><table class="lm-tbl"><thead><tr><th>Plane</th><th>Deal</th><th>Per person / night</th><th>Link</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="fine">Prices are per person per night, based on double occupancy where the deal is for two, and change quickly. Partner links: we may earn a commission. ' + (L[0] && L[0].sample ? 'These are sample placeholders until real deals are added.' : '') + '</p>';
  }
  function ppn(t) { return '<span class="lm-ppn-w" aria-hidden="true">' + t.split('').map(function (c, i) { return c === ' ' ? '<span class="lm-ppn-s"></span>' : '<span class="lm-ppn-l" style="animation-delay:' + (i * 0.09).toFixed(2) + 's">' + c + '</span>'; }).join('') + '</span>'; }
  function html(k) { css(); return k === 'lastminute-go' ? goHTML() : warnHTML(); }

  var cleanup = [];
  function mount(k, main) {
    cleanup.forEach(function (f) { try { f(); } catch (e) { } }); cleanup = [];
    if (k === 'lastminute') { mountWarn(main); } else if (k === 'lastminute-go') { mountGo(main); }
  }
  function mountWarn(main) {
    var h = main.querySelector('[data-lm-h]'), p = main.querySelector('[data-lm-p]'), b = main.querySelector('[data-lm-deploy]'), sk = main.querySelector('[data-lm-skip]');
    if (!h) { return; }
    var HEAD = 'WARNING!', timers = [], done = false;
    b.addEventListener('click', function () { try { sessionStorage.setItem(KEY, '1'); } catch (e) { } });
    function fin() { if (done) { return; } done = true; timers.forEach(clearTimeout); h.textContent = HEAD; p.textContent = WARN; b.classList.add('on'); sk.hidden = true; }
    sk.addEventListener('click', fin);
    if (calm()) { fin(); return; }
    var cur = document.createElement('span'); cur.className = 'lm-cur'; cur.setAttribute('aria-hidden', 'true');
    var i = 0, j = 0;
    function typeH() { if (done) { return; } h.textContent = HEAD.slice(0, ++i); h.appendChild(cur); if (i < HEAD.length) { timers.push(setTimeout(typeH, 120)); } else { timers.push(setTimeout(typeP, 500)); } }
    function typeP() { if (done) { return; } j = Math.min(WARN.length, j + 1); p.textContent = WARN.slice(0, j); p.appendChild(cur); if (j < WARN.length) { timers.push(setTimeout(typeP, /[.,:]/.test(WARN[j - 1]) ? 150 : 26)); } else { timers.push(setTimeout(fin, 400)); } }
    timers.push(setTimeout(typeH, 400));
    cleanup.push(function () { timers.forEach(clearTimeout); done = true; });
  }

  function beep(kind) {
    try {
      var AC = root.AudioContext || root.webkitAudioContext; if (!AC) { return; }
      var c = beep.c || (beep.c = new AC()); if (c.state === 'suspended') { c.resume(); }
      var t = c.currentTime;
      if (kind === 'shot') {
        var len = Math.floor(c.sampleRate * .25), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
        var s = c.createBufferSource(); s.buffer = buf; var g = c.createGain(); g.gain.value = .5; s.connect(g); g.connect(c.destination); s.start(t);
      } else {
        [523, 659, 784].forEach(function (f, n) { var o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.001, t + n * .12); g.gain.linearRampToValueAtTime(.12, t + n * .12 + .02); g.gain.exponentialRampToValueAtTime(.001, t + n * .12 + .22); o.connect(g); g.connect(c.destination); o.start(t + n * .12); o.stop(t + n * .12 + .25); });
      }
    } catch (e) { }
  }

  function mountGo(main) {
    var sky = main.querySelector('[data-lm-sky]'); if (!sky) { return; }
    var L = root.LASTMIN || [], planes = [], raf = 0, last = 0, fired = false;
    var ret = document.createElement('div'); ret.className = 'lm-ret'; ret.innerHTML = RETSVG; document.body.appendChild(ret);
    cleanup.push(function () { cancelAnimationFrame(raf); ret.remove(); });
    var W = function () { return sky.clientWidth; }, H = function () { return sky.clientHeight; };
    for (var c = 0; c < 4; c++) { var cl = document.createElement('i'); cl.className = 'lm-cl'; cl.style.cssText = 'top:' + (8 + c * 20) + '%;width:' + (60 + c * 14) + 'px;height:' + (22 + c * 4) + 'px;animation-duration:' + (50 + c * 17) + 's;animation-delay:-' + (c * 13) + 's'; if (!calm()) { sky.appendChild(cl); } }
    L.forEach(function (d, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lm-pl'; b.setAttribute('aria-label', 'Plane ' + lab(d) + ' per person per night: ' + d.title + ', ' + money(d.rate) + ' per person per night. Fire to claim.');
      b.innerHTML = planeSVG(lab(d)); sky.appendChild(b);
      var p = { d: d, el: b, x: Math.random() * Math.max(10, W() - 100), y: 8 + (i % 5) * 86 + (i < 5 ? 0 : 42), v: (55 + (i * 23) % 60) * (i % 2 ? -1 : 1), ph: i * 1.3, dead: false, vy: 0, rot: 0 }; p.y0 = p.y;
      planes.push(p);
      b.addEventListener('pointerenter', function () { ret.classList.add('on'); });
      b.addEventListener('pointermove', function (e) { ret.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; ret.classList.add('on'); });
      b.addEventListener('pointerleave', function () { ret.classList.remove('on'); });
      b.addEventListener('click', function (e) { var r = b.getBoundingClientRect(); var kb = !e.detail && !e.clientX; shoot(p, kb ? r.left + r.width * .6 : e.clientX, kb ? r.top + r.height * .5 : e.clientY); });
    });
    function pos(p, t) {
      var dir = p.v < 0 ? -1 : 1, by = p.dead ? 0 : Math.sin(t / 700 + p.ph) * 14;
      p.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + (p.y + by).toFixed(1) + 'px) rotate(' + (p.rot).toFixed(1) + 'deg)'; p.el.classList.toggle('fl', dir < 0);
    }
    function tick(t) {
      var dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      planes.forEach(function (p) {
        if (!p.dead) {
          if (!calm()) { p.x += p.v * dt; }
          var max = W() - 96; if (p.x < 0) { p.x = 0; p.v = Math.abs(p.v); } else if (p.x > max) { p.x = max; p.v = -Math.abs(p.v); }
        } else if (p.falling) {
          p.vy += 900 * dt; p.y += p.vy * dt; p.x += p.v * dt * .4; p.rot += 420 * dt;
          if (Math.random() < .5) { smoke(p); }
          if (p.y > H() + 20) { p.falling = false; p.el.style.display = 'none'; win(p); }
        }
        pos(p, t);
      });
      raf = requestAnimationFrame(tick);
    }
    function smoke(p) { var s = document.createElement('i'); s.className = 'lm-smoke'; s.style.cssText = 'left:' + (p.x + 40) + 'px;top:' + (p.y + 24) + 'px;--dx:' + (Math.random() * 30 - 15).toFixed(0) + 'px'; sky.appendChild(s); setTimeout(function () { s.remove(); }, 1000); }
    function shoot(p, cx, cy) {
      if (fired || p.dead) { return; } fired = true; ret.classList.remove('on'); beep('shot');
      var br = p.el.getBoundingClientRect(), sr = sky.getBoundingClientRect();
      var hole = document.createElement('i'); hole.className = 'lm-hole'; hole.style.left = Math.max(10, Math.min(86, cx - br.left)) + 'px'; hole.style.top = Math.max(8, Math.min(56, cy - br.top)) + 'px';
      p.el.appendChild(hole);
      var fl = document.createElement('i'); fl.className = 'lm-flash'; fl.style.left = (cx - sr.left) + 'px'; fl.style.top = (cy - sr.top) + 'px'; sky.appendChild(fl); setTimeout(function () { fl.remove(); }, 300);
      planes.forEach(function (o) { o.el.disabled = true; });
      setTimeout(function () { p.dead = true; p.falling = true; p.el.classList.add('dead'); }, 140);
      if (calm()) { setTimeout(function () { p.falling = false; p.el.style.display = 'none'; win(p); }, 500); }
    }
    function win(p) {
      beep('go');
      var g = document.createElement('div'); g.className = 'lm-go'; g.setAttribute('role', 'status');
      g.innerHTML = '<b>Mission is a GO!</b><a href="' + esc(p.d.url) + '" target="_blank" rel="noopener sponsored">Continue to the ' + lab(p.d) + ' deal &rarr;</a><button type="button" class="lm-back" data-lm-back>&larr; Back to the shooting range</button>';
      sky.appendChild(g); requestAnimationFrame(function () { g.classList.add('on'); });
      g.querySelector('[data-lm-back]').addEventListener('click', function () {
        g.classList.remove('on'); setTimeout(function () { g.remove(); }, 250);
        p.dead = false; p.falling = false; p.vy = 0; p.rot = 0; p.y = p.y0; p.x = Math.random() * Math.max(10, W() - 100);
        p.el.classList.remove('dead'); p.el.style.display = ''; var h = p.el.querySelector('.lm-hole'); if (h) { h.remove(); }
        planes.forEach(function (o) { o.el.disabled = false; }); fired = false;
      });
      var a = g.querySelector('a');
      setTimeout(function () { try { a.click(); } catch (e) { } }, 1600);
    }
    planes.forEach(function (p) { pos(p, 0); });
    raf = requestAnimationFrame(tick);
  }
  root.LastMinute = { html: html, mount: mount };
})(window);
