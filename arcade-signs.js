/* ARCADE SIGNS: many arcade games draw their intro and instructions straight onto the game canvas, in small
   type over busy scenery, where they are hard to read. This watches those canvases (on game pages only). When a
   screen holds a block of instruction text, it puts a clear sign over it: a dark plate with a gold edge, a
   "HOW TO PLAY" tab and the same words in larger type. The sign never takes clicks, so the game still starts the
   way it always did, and it goes away on its own as soon as the game starts drawing something else. */
(function (root) {
  'use strict';
  var GAMES = ['game', 'cockpit', 'cruiselife', 'passportpursuit', 'rescue', 'conquest', 'tycoon', 'campaign', 'islandconquest', 'photofinish', 'wonders', 'sciencelab', 'gatedash', 'airportdash', 'airportrace', 'towercontrol', 'flatearth', 'ufoabduct', 'g7brawl', 'barkeep', 'bigfoot', 'pirates', 'submarine', 'trench', 'skystrike', 'stormchaser', 'jetfighter', 'paperace', 'sundae', 'takeoff', 'cab-flatearth', 'cab-ufoabduct', 'cab-bigfoot', 'cab-g7brawl', 'cab-airportrace', 'cab-paperace', 'cab-sundae'];
  var on = false;
  function route() { return String(location.hash || '').replace(/^#\/?/, '').split(/[\/?]/)[0].toLowerCase(); }
  function sync() { on = GAMES.indexOf(route()) > -1; if (!on) { clearAll(); } }
  var rec = new WeakMap(), signs = new Map(), queued = false, pend = [], raf = 0, timer = 0;
  var P = root.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (!P || !P.fillText) { return; }
  var oFill = P.fillText, oMeasure = P.measureText;
  function ok(cv) { return on && cv && cv.isConnected && cv.width >= 280 && !/(^|\s)fp-/.test(cv.className || '') && !(cv.closest && cv.closest('[class*="fp-"]')); }
  P.fillText = function (text, x, y) {
    var cv = this.canvas;
    if (on && ok(cv)) {
      try {
        var s = String(text); if (s.length >= 3) {
          var m = this.getTransform(), px = parseFloat(/(\d+(?:\.\d+)?)px/.exec(this.font || '12px')[1]) * Math.abs(m.d), w = 0;
          if (s.length >= 8) { w = oMeasure.call(this, s).width * Math.abs(m.a); }
          var al = this.textAlign, X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f, x0 = al === 'center' ? X - w / 2 : (al === 'right' || al === 'end') ? X - w : X;
          var r = rec.get(cv); if (!r) { r = { list: [], t: 0 }; rec.set(cv, r); }
          r.list.push({ s: s, px: px, X: X, Y: Y, w: w, x0: x0, al: al });
          if (pend.indexOf(cv) < 0) { pend.push(cv); }
          if (!queued) { queued = true; Promise.resolve().then(flush); }
        }
      } catch (e) { /* never break a game over a sign */ }
    }
    return oFill.apply(this, arguments);
  };
  function mark() { var cv = this.canvas, r = cv && rec.get(cv); if (r) { r.t = performance.now(); } }
  ['fillRect', 'clearRect', 'drawImage', 'putImageData'].forEach(function (k) { var o = P[k]; P[k] = function () { var r = rec.get(this.canvas); if (r) { r.t = performance.now(); } return o.apply(this, arguments); }; });
  function cluster(list, cw) {
    var seen = {}, L = list.filter(function (q) { var k = q.s + '|' + Math.round(q.Y / 3); if (seen[k]) { return false; } seen[k] = 1; return true; }).sort(function (a, b) { return a.Y - b.Y; }), out = [], i;
    var seeds = L.filter(function (q) { return q.s.length >= 14 && q.px <= 26 && q.px >= 6; });
    if (!seeds.length) { return null; }
    var best = null;
    seeds.forEach(function (sd) {
      var grp = L.filter(function (q) { return Math.abs(q.px - sd.px) <= 3 && Math.abs(q.X - sd.X) < cw * .3 + (q.al === sd.al ? cw * .1 : 0) && q.s.length >= 3; }).sort(function (a, b) { return a.Y - b.Y; });
      var run = [], prev = null; grp.forEach(function (q) { if (prev && q.Y - prev.Y > sd.px * 5.5) { if (run.indexOf(sd) >= 0) { return; } run = []; } run.push(q); prev = q; });
      if (run.indexOf(sd) < 0) { return; }
      var chars = run.reduce(function (a, q) { return a + q.s.length; }, 0), longN = run.filter(function (q) { return q.s.length >= 14; }).length;
      if ((longN >= 2 && chars >= 50) || (longN >= 1 && chars >= 70)) { if (!best || chars > best.chars) { best = { run: run, chars: chars }; } }
    });
    return best && best.run;
  }
  function flush() {
    queued = false; var cvs = pend; pend = [];
    cvs.forEach(function (cv) {
      var r = rec.get(cv); if (!r) { return; } var list = r.list; r.list = [];
      var cl = on && cv.isConnected ? cluster(list, cv.width) : null;
      if (cl) { r.cl = cl; r.ti = performance.now(); show(cv, cl); }
    });
    if (signs.size && !timer) { timer = setInterval(sweep, 140); }
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function paras(run) {
    var out = [], cur = [], prev = null; run.forEach(function (q) { if (prev && q.Y - prev.Y > q.px * 1.75) { out.push(cur.join(' ')); cur = []; } cur.push(q.s.replace(/\s+/g, ' ').trim()); prev = q; }); if (cur.length) { out.push(cur.join(' ')); } return out;
  }
  function show(cv, run) {
    var sg = signs.get(cv), txt = paras(run), key = txt.join('|'), all = txt.join(' ');
    var tag = /^(game over|you win|you lose|mission (complete|failed)|final score)/i.test(all) ? 'RESULT' : 'HOW TO PLAY';
    if (!sg) { var el = document.createElement('div'); el.className = 'asg'; el.setAttribute('role', 'note'); document.body.appendChild(el); sg = { el: el, key: '' }; signs.set(cv, sg); }
    if (sg.key !== key) { sg.key = key; sg.el.innerHTML = '<span class="asg-t">' + tag + '</span><div class="asg-b">' + txt.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>'; }
    var x0 = Math.min.apply(null, run.map(function (q) { return q.x0; })), x1 = Math.max.apply(null, run.map(function (q) { return q.x0 + q.w; })), y0 = run[0].Y - run[0].px * 1.1, y1 = run[run.length - 1].Y + run[run.length - 1].px * .5;
    sg.box = { x0: x0, x1: x1, y0: y0, y1: y1 }; place(cv, sg); loop();
  }
  function place(cv, sg) {
    var rc = cv.getBoundingClientRect(), el = sg.el, b = sg.box; if (!b) { return; }
    if (rc.width < 10 || rc.bottom < 0 || rc.top > innerHeight) { el.style.display = 'none'; return; }
    var sc = rc.width / cv.width, fs = Math.max(13, Math.min(19, rc.width / 44)), cx = rc.left + (b.x0 + b.x1) / 2 * sc, cy = rc.top + (b.y0 + b.y1) / 2 * sc;
    var w = Math.min(rc.width * .94, Math.max((b.x1 - b.x0) * sc + 56, 300, rc.width * .62));
    el.style.display = 'block'; el.style.fontSize = fs + 'px'; el.style.width = w + 'px';
    var h = el.offsetHeight, left = Math.max(rc.left + 6, Math.min(cx - w / 2, rc.right - w - 6)), top = Math.max(rc.top + 6, Math.min(cy - h / 2, rc.bottom - h - 6));
    el.style.left = left + 'px'; el.style.top = top + 'px';
  }
  function loop() { if (raf) { return; } var tick = function () { raf = 0; if (!signs.size) { return; } signs.forEach(function (sg, cv) { place(cv, sg); }); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); }
  function drop(cv) { var sg = signs.get(cv); if (sg) { sg.el.remove(); signs.delete(cv); } }
  function clearAll() { signs.forEach(function (sg, cv) { sg.el.remove(); }); signs.clear(); if (timer) { clearInterval(timer); timer = 0; } }
  function sweep() {
    var now = performance.now();
    signs.forEach(function (sg, cv) { var r = rec.get(cv); if (!cv.isConnected || !on) { drop(cv); return; } if (r && r.t > (r.ti || 0) + 220 && now - (r.ti || 0) > 220) { drop(cv); } });
    if (!signs.size && timer) { clearInterval(timer); timer = 0; }
  }
  var css = document.createElement('style');
  css.textContent = '.asg{position:fixed;z-index:60;display:none;box-sizing:border-box;padding:30px 22px 16px;border:3px solid #f0c24a;border-radius:12px;background:linear-gradient(#142a5a,#0a1736);color:#fff;font:600 15px/1.5 "Inter",system-ui,sans-serif;text-align:center;pointer-events:none;box-shadow:0 0 0 3px #0a1736,0 10px 28px rgba(0,0,0,.65),inset 0 0 22px rgba(240,194,74,.16)}.asg:before,.asg:after{content:"";position:absolute;top:8px;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#b98a1d);box-shadow:0 1px 2px #000}.asg:before{left:9px}.asg:after{right:9px}.asg-t{position:absolute;left:50%;top:-14px;transform:translateX(-50%);padding:3px 16px;border:2px solid #0a1736;border-radius:6px;background:#f0c24a;color:#10224d;font:800 .78em/1.3 "IBM Plex Mono",monospace;letter-spacing:.18em;white-space:nowrap}.asg-b p{margin:0 0 .55em}.asg-b p:last-child{margin:0}';
  document.head.appendChild(css);

  /* games that put their instructions in an overlay (not on the canvas) get the same sign look */
  var DCSS = '.asg-ov{box-sizing:border-box!important;padding:34px 22px 16px!important;border:3px solid #f0c24a!important;border-radius:12px!important;background:linear-gradient(#142a5a,#0a1736)!important;color:#fff!important;font:600 15px/1.5 "Inter",system-ui,sans-serif!important;text-align:center!important;overflow:visible!important;box-shadow:0 0 0 3px #0a1736,0 10px 28px rgba(0,0,0,.65),inset 0 0 22px rgba(240,194,74,.16)!important;max-width:94%!important}.asg-ov *{color:inherit!important;font-family:inherit!important;text-shadow:none!important}.asg-ov h1,.asg-ov h2,.asg-ov h3,.asg-ov .t{color:#f0c24a!important;font-size:1.25em!important}.asg-ov p,.asg-ov div,.asg-ov span{font-size:inherit!important}.asg-ov button,.asg-ov a{color:#10224d!important;pointer-events:auto}.asg-ov:before{content:attr(data-asg);position:absolute;left:50%;top:-6px;transform:translateX(-50%);padding:3px 16px;border:2px solid #0a1736;border-radius:6px;background:#f0c24a;color:#10224d;font:800 12px/1.3 "IBM Plex Mono",monospace;letter-spacing:.18em;white-space:nowrap}';
  var dst = document.createElement('style'); dst.textContent = DCSS; document.head.appendChild(dst);
  var SKIPCL = /(^|\s)(cl-|fp-|gx|asg)/;
  function scanDom() {
    if (!on) { return; }
    var main = document.getElementById('main') || document.body, seen = [];
    var els = main.querySelectorAll('div,section,aside');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.classList.contains('asg-ov')) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') { /* hidden now */ } continue; }
      if (SKIPCL.test(e.className || '') || e.closest('.asg,.asg-ov,[class*="fp-"],[class*="cl-"]')) { continue; }
      var cs = getComputedStyle(e); if (cs.position !== 'absolute' || cs.display === 'none' || cs.visibility === 'hidden') { continue; }
      var t = (e.innerText || '').trim(); if (t.length < 60 || t.length > 520) { continue; }
      var r = e.getBoundingClientRect(); if (r.width < 160 || r.height < 30) { continue; }
      if (!e.parentElement || !(e.parentElement.querySelector('canvas') || /ov|host|stage|screen/.test(e.className + ' ' + e.parentElement.className))) { continue; }
      if (e.querySelector('canvas')) { continue; }
      var inner = e.querySelectorAll('div'); var deeper = false; for (var k = 0; k < inner.length; k++) { var ics = getComputedStyle(inner[k]); if (ics.position === 'absolute' && (inner[k].innerText || '').trim().length >= 60) { deeper = true; break; } } if (deeper) { continue; }
      var parts = t.split(/\n+/); var longest = parts.reduce(function (a, b) { return b.length > a ? b.length : a; }, 0); if (longest < 30 && parts.length < 3) { continue; }
      e.classList.add('asg-ov'); e.setAttribute('data-asg', /^(game over|you win|you lose|mission (complete|failed)|final score)/i.test(t) ? 'RESULT' : 'HOW TO PLAY');
    }
  }
  setInterval(scanDom, 500);
  window.addEventListener('hashchange', sync); sync();
  root.ArcadeSigns = { sync: sync };
})(window);
