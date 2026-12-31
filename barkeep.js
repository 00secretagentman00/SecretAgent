/* BARKEEP: a bartending game unlocked by dropping the gold coin in the White Rabbit bar's tip jar. Four bars stacked in rows. Thirsty guests walk in from the left;
   you stand at the right end. Move up and down the bars, pick a color with B, slide it with A. Serve the right color to push a guest back; catch the empty
   glasses they send home. Three lives. window.Barkeep = { html(), mount(k, el), stop() }. Original game. */
(function (root) {
  'use strict';
  var INK = '#1b1f33', W = 640, H = 400, ROWS = [118, 190, 262, 334], BX = 578, raf = 0, keyH = null, keyU = null;
  var COL = [{ n: 'Red', c: '#d62a3c' }, { n: 'Blue', c: '#2a64d6' }, { n: 'Yellow', c: '#f2cf1c' }, { n: 'Orange', c: '#ee7a22' }, { n: 'Green', c: '#35a04a' }, { n: 'Purple', c: '#8a3fb8' }];
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Barkeep', route: 'barkeep', blurb: 'BONUS: drop the gold coin in the White Rabbit’s tip jar. Run up and down four bars, mix the right color for each thirsty guest, slide it down the counter and catch the empty glasses.', icon: '' });
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (keyH) { window.removeEventListener('keydown', keyH); keyH = null; } if (keyU) { window.removeEventListener('keyup', keyU); keyU = null; } }
  function html() {
    return '<section class="bkg"><p><a href="#bar">&larr; The White Rabbit</a></p><h1>Barkeep</h1><p class="bk-lead">The coin in the tip jar bought you a shift. Four bars, one you. Guests want a color: use the arrows: <b>Up/Down</b> change bars, <b>Left</b> (or <b>B</b>) changes the color, <b>Right</b> (or <b>A</b>) slides the drink.</p>' +
      '<div class="bk-stage" style="max-width:820px;border:3px solid ' + INK + ';background:#1b1020;box-shadow:0 4px 0 ' + INK + ';line-height:0;position:relative"><canvas class="bk-cv" style="width:100%;height:auto;display:block;touch-action:none"></canvas><div class="bk-ov" style="position:absolute;inset:0;z-index:4;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8%;pointer-events:none"><button type="button" class="btn bk-go" style="pointer-events:auto;line-height:1.2;background:#ffd34a;color:#1b1b1b;border:3px solid #1b1b1b;font-weight:800;min-height:44px;padding:8px 20px">Start your shift</button></div></div>' +
      '<div class="bk-pad" style="max-width:820px;display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0"><button type="button" class="btn" data-up>&#9650; Up</button><button type="button" class="btn" data-dn>&#9660; Down</button><button type="button" class="btn ab-b" data-b><i class="ab-dot ab-yel">B</i> &#9664; Next color</button><button type="button" class="btn ab-a" data-a><i class="ab-dot ab-red">A</i> Slide drink &#9654;</button></div></section>';
  }
  function mount(k, el) {
    stop(); if (k !== 'barkeep') { return; }
    var cv = el.querySelector('.bk-cv'), go = el.querySelector('.bk-go'), dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = null, last = 0, best = 0; try { best = +localStorage.getItem('sam-barkeep-best') || 0; } catch (e) { }
    function fresh() { return { ph: 'play', t: 0, row: 1, col: 0, score: 0, lives: 3, served: 0, level: 1, drinks: [], glasses: [], guests: [], fx: [], spawn: 1.2, cd: 0, shake: 0, msg: '', msgT: 0, pour: 0 }; }
    function ncol(s) { return s.level >= 4 ? 6 : s.level >= 3 ? 5 : s.level >= 2 ? 4 : 3; }
    function say(t) { S.msg = t; S.msgT = 1.8; }
    function begin() { S = fresh(); go.parentNode.style.display = 'none'; say('Level 1. Three colors.'); }
    function slide() { var s = S; if (!s || s.ph !== 'play' || s.cd > 0) { return; } s.cd = .28; s.pour = .25; s.drinks.push({ row: s.row, x: BX - 22, col: s.col }); }
    function nextCol() { if (S && S.ph === 'play') { S.col = (S.col + 1) % ncol(S); } }
    function mv(d) { if (S && S.ph === 'play') { S.row = Math.max(0, Math.min(3, S.row + d)); } }
    function lose() { S.lives--; S.shake = .4; if (S.lives <= 0) { S.ph = 'over'; if (S.score > best) { best = S.score; try { localStorage.setItem('sam-barkeep-best', String(best)); } catch (e) { } } go.textContent = 'Play again'; go.parentNode.style.display = ''; } }
    function update(dt) {
      var s = S; if (!s) { return; } s.fx = s.fx.filter(function (f) { f.t -= dt; return f.t > 0; }); s.shake = Math.max(0, s.shake - dt); s.msgT = Math.max(0, s.msgT - dt); if (s.ph !== 'play') { return; }
      s.t += dt; s.cd = Math.max(0, s.cd - dt); s.pour = Math.max(0, s.pour - dt); s.spawn -= dt;
      if (s.spawn <= 0) { s.spawn = Math.max(.9, 3.1 - s.level * .28) * (.7 + Math.random() * .6); s.guests.push({ row: Math.floor(Math.random() * 4), x: 40, v: 14 + s.level * 3 + Math.random() * 6, want: Math.floor(Math.random() * ncol(s)), st: 'walk', back: 0, ph: Math.random() * 6, hat: Math.floor(Math.random() * 5), w: 0 }); }
      s.drinks.forEach(function (d) {
        d.x -= 230 * dt; var g = null; s.guests.forEach(function (q) { if (q.row === d.row && q.st === 'walk' && d.x <= q.x + 16 && d.x > q.x - 20 && (!g || q.x > g.x)) { g = q; } });
        if (g) { d.dead = 1; if (g.want === d.col) { s.score += 50 + s.level * 10; s.served++; g.st = 'drink'; g.t = 1.1; g.back = 70; s.fx.push({ x: g.x, y: ROWS[g.row] - 40, t: .8, txt: '+' + (50 + s.level * 10), col: '#ffd34a' }); if (s.served % 8 === 0) { s.level++; say('Level ' + s.level + (ncol(s) > ncol({ level: s.level - 1 }) ? ': a new color!' : '')); } } else { g.w = .6; s.fx.push({ x: g.x, y: ROWS[g.row] - 40, t: .8, txt: 'WRONG!', col: '#ff6a5e' }); } }
        else if (d.x < 14) { d.dead = 1; }
      }); s.drinks = s.drinks.filter(function (d) { return !d.dead; });
      s.guests.forEach(function (q) {
        q.ph += dt * 6; q.w = Math.max(0, q.w - dt);
        if (q.st === 'walk') { q.x += q.v * dt * (q.w > 0 ? 1.8 : 1); if (q.x >= BX - 30) { q.dead = 1; s.fx.push({ x: BX - 40, y: ROWS[q.row] - 40, t: .9, txt: 'THIRSTY GUEST GOT THROUGH', col: '#ff6a5e' }); lose(); } }
        else if (q.st === 'drink') { q.t -= dt; q.x -= (q.back / 1.1) * dt; if (q.t <= 0) { q.st = 'leave'; s.glasses.push({ row: q.row, x: q.x + 14 }); q.dead = 1; } }
      }); s.guests = s.guests.filter(function (q) { return !q.dead; });
      s.glasses.forEach(function (g) {
        g.x += 120 * dt; if (g.row === s.row && g.x >= BX - 34 && g.x <= BX + 10) { g.dead = 1; s.score += 25; s.fx.push({ x: BX - 30, y: ROWS[g.row] - 30, t: .6, txt: '+25', col: '#7cd66b' }); }
        else if (g.x > BX + 14) { g.dead = 1; s.fx.push({ x: BX, y: ROWS[g.row] - 20, t: .9, txt: 'CRASH!', col: '#ff6a5e' }); lose(); }
      }); s.glasses = s.glasses.filter(function (g) { return !g.dead; });
    }
    function mug(x, y, col, sc) { sc = sc || 1; c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(4, 1, 8, 2.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(215,235,245,.55)'; c.beginPath(); c.moveTo(-6, -15); c.lineTo(6, -15); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill(); if (col) { c.fillStyle = col; c.beginPath(); c.moveTo(-5.3, -11); c.lineTo(5.3, -11); c.lineTo(5, -.8); c.lineTo(-5, -.8); c.closePath(); c.fill(); } c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-4, -14, 2, 12); c.strokeStyle = 'rgba(230,245,255,.8)'; c.lineWidth = 1; c.beginPath(); c.arc(7, -8, 3.2, -1.2, 1.2); c.stroke(); c.restore(); }
    function guest(q) {
      var y = ROWS[q.row], x = q.x, bob = q.st === 'walk' ? Math.sin(q.ph) * 1.6 : 0, hats = ['#7a3fb0', '#2f8f6a', '#c0392b', '#d9a21b', '#2a64d6'], skins = ['#e0b08a', '#c68a5e', '#8a5a3a', '#f0c8a0', '#a8724a'];
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + 5, y + 8, 12, 3.2, 0, 0, 7); c.fill();
      c.fillStyle = hats[q.hat]; c.fillRect(x - 8, y - 22 + bob, 16, 22); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - 8, y - 22 + bob, 4, 22); c.fillStyle = '#23283f'; c.fillRect(x - 6, y - 1, 5, 9 + Math.sin(q.ph) * 2 * (q.st === 'walk' ? 1 : 0)); c.fillRect(x + 1, y - 1, 5, 9 - Math.sin(q.ph) * 2 * (q.st === 'walk' ? 1 : 0));
      c.fillStyle = skins[q.hat]; c.beginPath(); c.arc(x, y - 29 + bob, 8, 0, 7); c.fill(); c.fillStyle = hats[(q.hat + 2) % 5]; c.fillRect(x - 9, y - 38 + bob, 18, 5); c.fillRect(x - 6, y - 43 + bob, 12, 6);
      c.fillStyle = '#111'; c.fillRect(x + 1, y - 31 + bob, 2, 2); c.fillRect(x + 4, y - 31 + bob, 2, 2); c.strokeStyle = '#4a2a1c'; c.lineWidth = 1.2; c.beginPath(); if (q.w > 0) { c.moveTo(x - 1, y - 24 + bob); c.lineTo(x + 5, y - 26 + bob); } else { c.moveTo(x - 1, y - 25 + bob); c.quadraticCurveTo(x + 2, y - 23 + bob, x + 5, y - 25 + bob); } c.stroke();
      if (q.st === 'walk') { var bx = x + 4, by = y - 66; c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(bx, by, 11, 0, 7); c.fill(); c.beginPath(); c.moveTo(bx - 3, by + 9); c.lineTo(bx + 1, by + 17); c.lineTo(bx + 4, by + 9); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke(); c.fillStyle = COL[q.want].c; c.beginPath(); c.arc(bx, by, 6.4, 0, 7); c.fill(); }
      if (q.st === 'drink') { mug(x + 14, y + 2, null); }
    }
    function bartender(s) {
      var x = BX + 10, y = ROWS[s.row], t = s.t; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + 6, y + 10, 16, 4, 0, 0, 7); c.fill();
      var jg = c.createLinearGradient(x - 12, 0, x + 12, 0); jg.addColorStop(0, '#34406a'); jg.addColorStop(1, '#141a30'); c.fillStyle = jg; c.fillRect(x - 12, y - 28, 24, 30); c.fillStyle = '#e8e3d4'; c.fillRect(x - 4, y - 28, 8, 20); c.fillStyle = '#b02a3a'; c.fillRect(x - 3, y - 27, 6, 3);
      c.save(); c.translate(x + 6, y - 14); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 3.6, 0, 7); c.fill(); c.fillRect(-1.4, -9, 1.5, 5); c.fillRect(.8, -9, 1.5, 5); c.restore();
      c.fillStyle = '#d4a07a'; c.beginPath(); c.arc(x, y - 36, 8.5, 0, 7); c.fill(); c.fillStyle = '#241812'; c.beginPath(); c.arc(x, y - 39, 8.8, Math.PI, 0); c.fill(); c.fillStyle = '#0c0c14'; c.fillRect(x - 9, y - 38, 8, 4); c.fillRect(x + 1, y - 38, 8, 4); c.fillRect(x - 2, y - 37, 4, 1.4);
      c.fillStyle = '#23283f'; c.fillRect(x - 8, y + 1, 6, 8); c.fillRect(x + 2, y + 1, 6, 8); var hx = x - 14 - (s.pour > 0 ? 6 : 0); c.strokeStyle = '#1f2744'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, y - 22); c.lineTo(hx, y - 10); c.stroke(); mug(hx - 4, y - 4, COL[s.col].c);
    }
    function draw() {
      var s = S || fresh(), t = performance.now() / 1000, sx = s.shake > 0 ? Math.sin(s.shake * 90) * 3 : 0; c.save(); c.translate(sx, 0);
      var wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#2a1830'); wg.addColorStop(1, '#3a2439'); c.fillStyle = wg; c.fillRect(0, 0, W, H);
      for (var i = 0; i < W; i += 40) { c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(i, 0, 1, H); }
      [120, 320, 520].forEach(function (lx) { c.strokeStyle = '#0a0608'; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, 14); c.stroke(); c.fillStyle = '#d9a84a'; c.beginPath(); c.moveTo(lx - 5, 14); c.lineTo(lx - 22, 30); c.lineTo(lx + 22, 30); c.lineTo(lx + 5, 14); c.fill(); var g = c.createRadialGradient(lx, 30, 2, lx, 30, 130); g.addColorStop(0, 'rgba(255,214,140,.28)'); g.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g; c.fillRect(lx - 130, 0, 260, 170); });
      ROWS.forEach(function (y, r) {
        var on = r === s.row; var tg = c.createLinearGradient(0, y, 0, y + 22); tg.addColorStop(0, on ? '#b57a44' : '#8a5a30'); tg.addColorStop(.4, on ? '#9a6232' : '#6e4524'); tg.addColorStop(1, '#4a2c16'); c.fillStyle = tg; c.fillRect(30, y + 4, 568, 20); c.fillStyle = 'rgba(255,235,190,.35)'; c.fillRect(30, y + 4, 568, 2); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(30, y + 24, 568, 6); c.fillStyle = '#3a2210'; c.fillRect(30, y + 24, 568, 3);
        [120, 320, 520].forEach(function (lx) { var g = c.createRadialGradient(lx, y + 8, 2, lx, y + 8, 80); g.addColorStop(0, 'rgba(255,230,170,.35)'); g.addColorStop(1, 'rgba(255,230,170,0)'); c.fillStyle = g; c.fillRect(lx - 80, y + 4, 160, 20); });
        if (on) { c.fillStyle = 'rgba(255,211,74,.16)'; c.fillRect(0, y - 44, W, 76); }
        c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y + 8, 30, 20); c.fillStyle = '#1a0f20'; c.fillRect(0, y - 46, 26, 72); c.fillStyle = '#ffd34a'; c.font = '700 8px monospace'; c.textAlign = 'center'; c.fillText('DOOR', 13, y - 36);
      });
      s.guests.slice().sort(function (a, b) { return a.row - b.row; }).forEach(guest);
      s.glasses.forEach(function (g) { mug(g.x, ROWS[g.row] + 10, null); });
      s.drinks.forEach(function (d) { var y = ROWS[d.row] + 10, nx = d.x; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(nx + 6, y + 6, 9, 2.4, 0, 0, 7); c.fill(); for (var q = 1; q < 4; q++) { c.globalAlpha = .12; mug(nx + q * 9, y, COL[d.col].c); } c.globalAlpha = 1; mug(nx, y, COL[d.col].c); });
      bartender(s);
      s.fx.forEach(function (f) { c.globalAlpha = Math.min(1, f.t * 2); c.fillStyle = f.col; c.font = '700 11px monospace'; c.textAlign = 'center'; c.fillText(f.txt, f.x, f.y - (1 - f.t) * 14); c.globalAlpha = 1; });
      c.restore();
      /* HUD */
      c.fillStyle = 'rgba(5,8,24,.85)'; c.fillRect(0, 0, W, 20); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 11px monospace'; c.fillStyle = '#ffd34a'; c.fillText('SCORE ' + s.score, 8, 10); c.fillStyle = '#fff'; c.fillText('LEVEL ' + s.level, 120, 10); c.fillStyle = '#ff7a6e'; var hh = ''; for (var l = 0; l < s.lives; l++) { hh += '♥ '; } c.fillText(hh, 200, 10); c.fillStyle = '#9fe0ff'; c.fillText('BEST ' + best, 280, 10);
      c.textAlign = 'right'; c.fillStyle = COL[s.col].c; c.fillRect(W - 196, 5, 10, 10); c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(W - 196.5, 4.5, 11, 11); c.fillStyle = '#fff'; c.fillText('DRINK: ' + COL[s.col].n.toUpperCase() + ' (B)', W - 8, 10); c.textBaseline = 'alphabetic';
      if (s.msgT > 0) { c.textAlign = 'center'; c.fillStyle = 'rgba(5,8,24,.7)'; c.fillRect(W / 2 - 130, 26, 260, 18); c.fillStyle = '#fff'; c.font = '700 11px monospace'; c.fillText(s.msg, W / 2, 39); }
      if (!S) { c.fillStyle = 'rgba(5,8,24,.78)'; c.fillRect(0, 20, W, H - 20); c.textAlign = 'center'; c.fillStyle = '#ffd34a'; c.font = '700 26px "Special Elite","Courier New",monospace'; c.fillText('BARKEEP', W / 2, 110); c.fillStyle = '#cfe0ff'; c.font = '600 12px monospace'; ['Guests walk in from the left door. Each wants a color.', 'Match the color bubble: Left arrow changes color, Right arrow slides.', 'Serve them to push them back, then catch the empty glass.', 'Three misses and your shift is over.'].forEach(function (l, i) { c.fillText(l, W / 2, 150 + i * 22); }); }
      if (s && s.ph === 'over') { c.fillStyle = 'rgba(5,8,24,.78)'; c.fillRect(0, 20, W, H - 20); c.textAlign = 'center'; c.fillStyle = '#ff7a6e'; c.font = '700 26px "Special Elite","Courier New",monospace'; c.fillText('LAST CALL', W / 2, 150); c.fillStyle = '#fff'; c.font = '600 13px monospace'; c.fillText('Score ' + s.score + ' · ' + s.served + ' drinks served · best ' + best, W / 2, 182); }
    }
    function frame(ts) { var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts; if (!document.body.contains(cv)) { stop(); return; } try { update(dt); draw(); } catch (e) { } raf = requestAnimationFrame(frame); }
    go.addEventListener('click', begin); cv.addEventListener('click', function () { if (!S || S.ph === 'over') { begin(); } });
    cv.addEventListener('pointerdown', function (e) { if (!S || S.ph !== 'play') { return; } var r = cv.getBoundingClientRect(), py = (e.clientY - r.top) / r.height * H, best2 = 0, bd = 1e9; ROWS.forEach(function (y, i) { var d = Math.abs(py - (y - 10)); if (d < bd) { bd = d; best2 = i; } }); S.row = best2; });
    el.querySelector('[data-up]').addEventListener('click', function () { mv(-1); }); el.querySelector('[data-dn]').addEventListener('click', function () { mv(1); }); el.querySelector('[data-b]').addEventListener('click', nextCol); el.querySelector('[data-a]').addEventListener('click', slide);
    keyH = function (e) { var k = e.key, h = true, lk = (k || '').toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) { return; } if (k === 'ArrowUp' || lk === 'w') { mv(-1); } else if (k === 'ArrowDown' || lk === 's') { mv(1); } else if ((k === 'ArrowRight' || lk === 'd') && S && S.ph === 'play') { if (!e.repeat) { slide(); } } else if ((k === 'ArrowLeft' || lk === 'a') && S && S.ph === 'play') { if (!e.repeat) { nextCol(); } } else if (k === ' ' || lk === 'z' || lk === 'j') { if (!S || S.ph !== 'play') { if (k === ' ') { begin(); } else { h = false; } } else { slide(); } } else if (lk === 'x' || lk === 'k' || k === 'b') { nextCol(); } else { h = false; } if (h) { e.preventDefault(); } };
    window.addEventListener('keydown', keyH); raf = requestAnimationFrame(frame);
    root.Barkeep._d = { begin: begin, S: function () { return S; }, update: update, slide: slide, next: nextCol, mv: mv };
  }
  root.Barkeep = { html: html, mount: mount, stop: stop };
})(window);
