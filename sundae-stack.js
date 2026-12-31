/* SUNDAE STACK (ages 5 to 8): slide the cone left and right and catch the falling ice cream scoops. Each scoop stacks on the one before.
   Catch cherries for bonus points, dodge the broccoli (yuck: it knocks off a scoop). Stack 10 scoops to finish the sundae and move up a level.
   Nobody loses: the game just starts the next sundae. Joystick or arrows or mouse or finger to move, A to zoom (hold). window.SundaeStack = { mount, stop, pad }. */
(function (root) {
  'use strict';
  var W = 480, H = 360;
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Sundae Stack', route: 'sundae', cabBlurb: 'Ages 5 to 8: slide the cone, catch the scoops and stack a sky-high sundae.', blurb: 'A gentle catching game for ages 5 to 8: stack ice cream scoops on a cone, grab cherries and dodge the broccoli.', icon: '' });
  var timers = { raf: 0, keys: null, keysUp: null }, actx = null;
  function stop() { if (timers.raf) { cancelAnimationFrame(timers.raf); timers.raf = 0; } if (timers.keys) { window.removeEventListener('keydown', timers.keys); timers.keys = null; } if (timers.keysUp) { window.removeEventListener('keyup', timers.keysUp); timers.keysUp = null; } }
  function blip(f, d, type, vol, f2) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'sine'; o.frequency.value = f; if (f2) { o.frequency.exponentialRampToValueAtTime(f2, actx.currentTime + d); } g.gain.value = vol || .06; o.connect(g); g.connect(actx.destination); var t = actx.currentTime; g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); } catch (e) { } }
  var FLAV = [['#ff8fb8', 'strawberry'], ['#fff3c4', 'vanilla'], ['#8b5a3c', 'chocolate'], ['#9fe0a8', 'mint'], ['#ffc24a', 'mango'], ['#b39ddb', 'grape']];
  function mount(host, ctl) {
    stop();
    host.innerHTML = '<canvas class="ss-cv" style="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none"></canvas><div class="ss-ov" style="position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:4%;text-align:center;color:#4a1236;font:700 clamp(12px,2.6vw,18px)/1.4 \'Trebuchet MS\',Arial,sans-serif;background:rgba(255,230,240,.92)"><div data-t style="max-width:90%"></div><button type="button" class="btn" data-go style="background:#ff6fa5;color:#fff;border:3px solid #4a1236;box-shadow:0 4px 0 #4a1236;font-weight:800;min-height:46px;font-size:clamp(14px,3vw,20px);padding:6px 22px">Let’s go!</button></div>';
    ctl.innerHTML = '<span class="rh-note" style="margin:0">Slide the joystick left and right (or use the arrow keys, or drag with your finger or mouse) to move the cone. Hold A to zoom faster. Catch scoops and cherries. Dodge the broccoli!</span>';
    var cv = host.querySelector('.ss-cv'), ov = host.querySelector('.ss-ov'), tx = host.querySelector('[data-t]'), go = host.querySelector('[data-go]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S, K = { l: 0, r: 0, a: 0 }, last = 0, drag = null;
    function fresh(level, score) { return { ph: 'play', lv: level, score: score || 0, x: W / 2, vx: 0, stack: [], items: [], t: 0, spawn: .6, fx: [], lean: 0, goal: 10, wob: 0, msg: '', msgT: 0 }; }
    S = fresh(1, 0); S.ph = 'ready';
    tx.innerHTML = '<span style="font-size:1.6em">🍨 Sundae Stack</span><br>Slide the cone and catch the scoops!<br>Stack <b>10 scoops</b> to finish the sundae.<br>Cherries are bonus. Broccoli is yucky!';
    go.addEventListener('click', function () { S = fresh(S.ph === 'win' ? S.lv + 1 : 1, S.ph === 'win' ? S.score : 0); ov.style.display = 'none'; blip(520, .15, 'triangle', .06, 880); });

    function addItem() { var r = Math.random(), lv = S.lv, kind = r < .12 ? 'cherry' : (r < .28 + Math.min(.12, lv * .03)) ? 'broc' : 'scoop'; S.items.push({ k: kind, x: 40 + Math.random() * (W - 80), y: -20, v: 70 + lv * 14 + Math.random() * 30, f: Math.floor(Math.random() * FLAV.length), rot: Math.random() * 6 }); }
    function update(dt) {
      var s = S; s.t += dt; s.msgT = Math.max(0, s.msgT - dt); if (s.ph !== 'play') { return; }
      var dir = (K.r ? 1 : 0) - (K.l ? 1 : 0), sp = K.a ? 460 : 300, tgt = drag != null ? drag : null, ox = s.x;
      if (tgt != null) { s.x += Math.max(-1, Math.min(1, (tgt - s.x) / 30)) * 520 * dt; } else { s.x += dir * sp * dt; }
      s.x = Math.max(34, Math.min(W - 34, s.x)); var mv = (s.x - ox) / Math.max(dt, .001); s.lean += (mv / 500) * dt * 2.2 * (1 + s.stack.length * .12); s.lean *= (1 - dt * 1.6); s.wob = s.lean;
      if (Math.abs(s.lean) > 1.1 && s.stack.length > 1) { var lost = s.stack.pop(); s.lean = 0; s.msg = 'Whoa! Wobbly! Go slower.'; s.msgT = 1.6; blip(220, .25, 'sawtooth', .05, 110); s.fx.push({ x: s.x, y: H - 120 - s.stack.length * 22, t: .8, c: lost.c }); }
      s.spawn -= dt; if (s.spawn <= 0) { addItem(); s.spawn = Math.max(.45, 1.1 - s.lv * .1) + Math.random() * .5; }
      var topY = H - 96 - s.stack.length * 24;
      s.items.forEach(function (it) {
        it.y += it.v * dt; it.rot += dt * 2;
        var cx = s.x + s.lean * 16 * (s.stack.length + 1) * .35;
        if (it.y > topY - 12 && it.y < topY + 26 && Math.abs(it.x - cx) < 42) {
          it.dead = 1;
          if (it.k === 'scoop') { s.stack.push({ c: FLAV[it.f][0] }); s.score += 10 * s.lv; blip(500 + s.stack.length * 60, .12, 'triangle', .07); s.fx.push({ x: it.x, y: it.y, t: .5, txt: '+' + 10 * s.lv }); if (s.stack.length >= s.goal) { s.ph = 'win'; blip(660, .15, 'triangle', .07); setTimeout(function () { blip(880, .15, 'triangle', .07); }, 150); setTimeout(function () { blip(1100, .3, 'triangle', .07); }, 300); tx.innerHTML = '<span style="font-size:1.6em">🎉 Yum! A sky-high sundae!</span><br>You stacked ' + s.goal + ' scoops.<br>Score: <b>' + s.score + '</b><br>Ready for level ' + (s.lv + 1) + '?'; go.textContent = 'Next sundae'; ov.style.display = 'flex'; } }
          else if (it.k === 'cherry') { s.score += 50; blip(900, .15, 'sine', .07, 1400); s.fx.push({ x: it.x, y: it.y, t: .7, txt: '+50 cherry!' }); }
          else { if (s.stack.length) { s.stack.pop(); } s.msg = 'Yuck! Broccoli!'; s.msgT = 1.4; blip(160, .3, 'sawtooth', .05, 90); s.fx.push({ x: it.x, y: it.y, t: .8, txt: 'YUCK!' }); }
        } else if (it.y > H + 20) { it.dead = 1; }
      });
      s.items = s.items.filter(function (i) { return !i.dead; }); s.fx.forEach(function (f) { f.t -= dt; f.y -= 30 * dt; }); s.fx = s.fx.filter(function (f) { return f.t > 0; });
    }
    function scoop(x, y, col, r) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.lineTo(x + r, y + 4); for (var i = 4; i >= -4; i--) { c.lineTo(x + i * r / 4.5, y + 4 + (i % 2 ? 4 : 0)); } c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - r * .35, y - r * .45, r * .25, r * .14, -.5, 0, 7); c.fill(); }
    function render() {
      var s = S, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd6e8'); g.addColorStop(1, '#fff3d6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (var i = 0; i < 7; i++) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(40 + i * 72 + Math.sin(s.t * .5 + i) * 8, 40 + (i % 3) * 26, 18 + (i % 2) * 6, 0, 7); c.fill(); }
      c.fillStyle = '#ffb6cf'; c.fillRect(0, H - 52, W, 52); c.fillStyle = '#fff'; for (i = 0; i < 12; i++) { c.fillRect(i * 44 + 6, H - 52, 22, 52); }
      s.items.forEach(function (it) { if (it.k === 'scoop') { scoop(it.x, it.y, FLAV[it.f][0], 20); } else if (it.k === 'cherry') { c.strokeStyle = '#3b7a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(it.x, it.y - 6); c.quadraticCurveTo(it.x + 8, it.y - 22, it.x + 14, it.y - 24); c.stroke(); c.fillStyle = '#e8362a'; c.beginPath(); c.arc(it.x, it.y, 12, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(it.x - 4, it.y - 4, 3.5, 0, 7); c.fill(); } else { c.fillStyle = '#7a4a2a'; c.fillRect(it.x - 3, it.y, 6, 14); c.fillStyle = '#2e8b3a'; [[-9, -4, 11], [9, -4, 11], [0, -12, 13]].forEach(function (p) { c.beginPath(); c.arc(it.x + p[0], it.y + p[1], p[2], 0, 7); c.fill(); }); c.fillStyle = '#18541f'; c.beginPath(); c.arc(it.x - 4, it.y - 6, 2, 0, 7); c.arc(it.x + 6, it.y - 8, 2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(it.x - 5, it.y - 12, 2.5, 0, 7); c.arc(it.x + 5, it.y - 12, 2.5, 0, 7); c.fill(); c.fillStyle = '#222'; c.beginPath(); c.arc(it.x - 5, it.y - 12, 1.2, 0, 7); c.arc(it.x + 5, it.y - 12, 1.2, 0, 7); c.fill(); } });
      /* cone + stack */
      var bx = s.x, by = H - 70; c.save(); c.translate(bx, by); c.fillStyle = '#e8b25a'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(0, 62); c.closePath(); c.fill(); c.strokeStyle = '#b27a2a'; c.lineWidth = 1.5; for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 9, 0); c.lineTo(i * 3, 44); c.stroke(); }
      c.rotate(0); for (i = 0; i < s.stack.length; i++) { var off = s.lean * 16 * (i + 1) * .35; scoop(off, -i * 24 - 4, s.stack[i].c, 24); }
      var top = s.stack.length; if (top) { c.fillStyle = '#e8362a'; c.beginPath(); c.arc(s.lean * 16 * (top + 1) * .35, -top * 24 - 26, 6, 0, 7); c.fill(); } c.restore();
      /* hud */
      c.fillStyle = '#4a1236'; c.font = '800 16px "Trebuchet MS",Arial'; c.textAlign = 'left'; c.fillText('Level ' + s.lv, 14, 26); c.textAlign = 'right'; c.fillText('Score ' + s.score, W - 14, 26); c.textAlign = 'center'; c.fillText(s.stack.length + ' / ' + s.goal + ' scoops', W / 2, 26); c.fillStyle = 'rgba(74,18,54,.15)'; c.fillRect(W / 2 - 80, 34, 160, 8); c.fillStyle = '#ff6fa5'; c.fillRect(W / 2 - 80, 34, 160 * s.stack.length / s.goal, 8);
      if (s.msgT > 0) { c.fillStyle = '#c0372a'; c.font = '800 22px "Trebuchet MS",Arial'; c.fillText(s.msg, W / 2, 80); }
      s.fx.forEach(function (f) { if (f.txt) { c.fillStyle = '#4a1236'; c.font = '800 14px "Trebuchet MS",Arial'; c.globalAlpha = Math.min(1, f.t * 2); c.fillText(f.txt, f.x, f.y); c.globalAlpha = 1; } });
    }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); render(); } catch (e) { console.warn(e); } timers.raf = requestAnimationFrame(frame); }
    function cx(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
    cv.addEventListener('pointerdown', function (e) { drag = cx(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { } }); cv.addEventListener('pointermove', function (e) { if (drag != null) { drag = cx(e); } }); ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
    timers.keys = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 1; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 1; e.preventDefault(); } else if (k === 'GamepadA' || k === 'z' || k === 'Z' || k === ' ') { K.a = 1; e.preventDefault(); } };
    timers.keysUp = function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') { K.l = 0; } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { K.r = 0; } else if (k === 'GamepadA' || k === 'z' || k === 'Z' || k === ' ') { K.a = 0; } };
    window.addEventListener('keydown', timers.keys); window.addEventListener('keyup', timers.keysUp);
    timers.raf = requestAnimationFrame(frame);
    root.SundaeStack._d = { S: function () { return S; }, K: K, items: function () { return S.items; } };
  }
  root.SundaeStack = { mount: mount, stop: stop, pad: { dpad: 'Left and right slide the cone', a: 'Hold: zoom faster', b: 'Not used' } };
})(window);
