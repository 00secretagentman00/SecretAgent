/* Wonder Flight: a hot air balloon minigame (#wonders). Reached by popping the golden balloon on the Shop page with the pin from the note card.
   The agent boards a balloon, rides the wind layers, and lands on a pad at each of the seven wonders of the ancient world to take a photo. */
(function (root) {
  'use strict';
  var W = 480, H = 340, GY = 290, WORLD = 8000, INK = '#1b1f33', SUN = '#ffd34a', CREAM = '#f3ebd3';
  var WON = [
    { k: 'zeus', f: 'About 12 m (40 ft) tall and seated, made of ivory and gold by the sculptor Phidias around 435 BC.', n: 'Statue of Zeus at Olympia', x: 600 }, { k: 'artemis', f: 'A marble temple with over 100 columns. It burned in 356 BC, said to be the night Alexander the Great was born.', n: 'Temple of Artemis at Ephesus', x: 1700 },
    { k: 'maus', f: 'Tomb of King Mausolus, about 45 m tall, built around 350 BC. It gave us the word "mausoleum".', n: 'Mausoleum at Halicarnassus', x: 2800 }, { k: 'colossus', f: 'A bronze sun-god statue about 33 m tall, finished around 280 BC. An earthquake toppled it roughly 54 years later.', n: 'Colossus of Rhodes', x: 3900 },
    { k: 'light', f: 'The Pharos guided ships for about 1,500 years, until earthquakes brought it down. It may have stood over 100 m tall.', n: 'Lighthouse of Alexandria', x: 5000 }, { k: 'pyr', f: 'Built around 2560 BC and once 146 m tall. It is the oldest wonder and the only one still standing.', n: 'Great Pyramid of Giza', x: 6100 }, { k: 'garden', f: 'Lush terraced gardens said to be built for a homesick queen. No proof has been found that they stood in Babylon.', n: 'Hanging Gardens of Babylon', x: 7200 }];
  var CSS = '.wf-stage{position:relative;max-width:900px;border:3px solid ' + INK + ';line-height:0;background:#8fd3f4}.wf-cv{width:100%;height:auto;aspect-ratio:24/17;display:block;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.wf-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(27,31,51,.8);color:#fff;padding:14px;line-height:1.4}.wf-ov[hidden]{display:none}.wf-ov h2{margin:0;font:700 26px "Special Elite","Courier New",monospace}.wf-ov p{margin:0;max-width:420px;font-size:14px}' +
    '.wf-bar{display:flex;gap:8px;flex-wrap:wrap;max-width:900px;margin:10px 0}.wf-bar .btn{flex:1 1 140px;padding:14px 8px;touch-action:none;user-select:none;-webkit-user-select:none;font-size:15px}.wf-bar .btn[disabled]{opacity:.45;cursor:not-allowed}' +
    '.wf-ov .btn{align-self:center}.wf-say{max-width:720px;min-height:22px;font:600 13px "IBM Plex Mono",monospace;margin:4px 0}.wf-album{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-width:720px;margin:10px 0}' +
    '.wf-album figure{margin:0;background:#fffdf3;border:2px solid ' + INK + ';padding:5px 5px 6px;box-shadow:3px 4px 0 rgba(27,31,51,.25);transform:rotate(-1deg)}.wf-album figure:nth-child(even){transform:rotate(1.2deg)}.wf-album canvas{width:100%;height:auto;aspect-ratio:4/3;display:block;background:#dfe6ee}' +
    '.wf-fact{margin:0;aspect-ratio:4/3;overflow:hidden;display:flex;align-items:center;font:500 10px/1.35 "IBM Plex Sans",sans-serif;color:#3a3d4f;background:repeating-linear-gradient(0deg,#f3ebd3 0 15px,#ece2c4 15px 16px);padding:5px 6px;box-sizing:border-box}.wf-album figure.got .wf-fact{display:none}.wf-album figure:not(.got) canvas{display:none}' +
    '.wf-album figcaption{font:600 10px/1.25 "IBM Plex Mono",monospace;margin-top:4px;line-height:1.25}.wf-album figure.got figcaption::before{content:"\\2713 ";color:#2f7d3f}.wf-how{max-width:720px;font-size:14px}.wf-how h3{margin:14px 0 4px}.wf-how li{margin:3px 0}main[data-view="wonders"] h1::after{content:"Bonus Level"}';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Wonder Flight', route: 'wonders', blurb: 'Fly a hot air balloon to the seven wonders of the ancient world and photograph each one.', icon: '' });
  var raf = 0, onKey = null, onKeyUp = null;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (onKey) { window.removeEventListener('keydown', onKey); onKey = null; } if (onKeyUp) { window.removeEventListener('keyup', onKeyUp); onKeyUp = null; } }
  function html() {
    return '<a class="crumb" href="#shop">&larr; Shop</a><h1>Wonder Flight</h1><p class="sub">Board the balloon, ride the winds and land at all seven wonders of the ancient world to take a photo of each.</p>' +
      '<section class="wfgame"><div class="wf-stage"><canvas class="wf-cv" aria-label="Wonder Flight hot air balloon game. Hold space or the Burn button to rise, down arrow or Vent to sink, C to take a photo when landed on a wonder\'s pad."></canvas>' +
      '<div class="wf-ov" data-ov><h2>Wonder Flight</h2><p>Seven wonders, seven photos. Climb into different wind layers to drift east or west, then land softly on each wonder\'s pad and take the picture.</p><button class="btn" type="button" data-go>Board the balloon</button></div></div>' +
      '<div class="wf-bar"><button class="btn" type="button" data-burn>&#128293; Burn (rise)</button><button class="btn alt" type="button" data-vent>&#9660; Vent (sink)</button><button class="btn" type="button" data-cam disabled>&#128247; Take photo</button></div>' +
      '<p class="wf-say" aria-live="polite" data-say></p><div class="wf-album" data-album>' + WON.map(function (w, i) { return '<figure data-slot="' + i + '"><canvas width="192" height="144"></canvas><p class="wf-fact">' + w.f + '</p><figcaption>' + w.n + '</figcaption></figure>'; }).join('') + '</div>' +
      '<div class="wf-how"><h3>How to fly</h3><ol><li><b>Burn</b> (hold Space, Up arrow, or the button, or press and hold on the sky) to rise. Let go and the balloon sinks. <b>Vent</b> (Down arrow) sinks faster.</li>' +
      '<li><b>Wind layers:</b> low air drifts gently east, the middle layer blows west, and the high layer blows fast east. Arrows on the left show your layer.</li>' +
      '<li><b>Land softly</b> on a wonder\'s striped pad (descent speed under the green mark). A hard landing costs fuel. Landing on a pad refuels you.</li>' +
      '<li>Press <b>Take photo</b> (or C) while landed on the pad. Smoother landings earn more stars. Photograph all seven to finish.</li></ol></div></section>';
  }
  function mount(k, el) {
    stop(); if (k !== 'wonders') { return; }
    if (!document.getElementById('wf-css')) { var st = document.createElement('style'); st.id = 'wf-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.wf-cv'); if (!cv) { return; }
    var ov = el.querySelector('[data-ov]'), sayEl = el.querySelector('[data-say]'), camBtn = el.querySelector('[data-cam]');
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var S = null, last = 0, keys = { up: 0, down: 0 }, btn = { burn: 0, vent: 0 }, ptr = 0;
    function say(m) { if (sayEl) { sayEl.textContent = m; } }
    function fresh() { return { phase: 'ready', t: 0, time: 0, bx: 90, by: GY, vx: 0, vy: 0, fuel: 100, landed: true, pad: -1, shots: {}, n: 0, flash: 0, burning: false, empty: 0, lastVy: 0, refueled: false }; }
    function clearAlbum() { el.querySelectorAll('[data-slot]').forEach(function (f) { f.classList.remove('got'); var cc = f.querySelector('canvas'); cc.getContext('2d').clearRect(0, 0, 192, 144); }); }
    function begin() { S = fresh(); S.phase = 'intro'; ov.hidden = true; clearAlbum(); say('The agent climbs aboard...'); sync(); }
    function sync() { if (camBtn) { camBtn.disabled = !(S && S.phase === 'play' && S.landed && S.pad >= 0 && !S.shots[S.pad]); } }
    function photo() {
      if (!S || S.phase !== 'play' || !S.landed || S.pad < 0 || S.shots[S.pad]) { return; }
      var stars = S.lastVy < 20 ? 3 : S.lastVy < 38 ? 2 : 1; S.shots[S.pad] = stars; S.n++; S.flash = 1;
      draw(); var f = el.querySelector('[data-slot="' + S.pad + '"]'); if (f) { f.classList.add('got'); var cc = f.querySelector('canvas'); cc.getContext('2d').drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, 192, 144); }
      say('Click! ' + WON[S.pad].n + ' photographed (' + stars + ' star' + (stars > 1 ? 's' : '') + '). ' + (7 - S.n) + ' to go.'); sync();
      if (S.n >= 7) { S.phase = 'won'; setTimeout(function () { if (S && S.phase === 'won') { finish(); } }, 900); }
    }
    function finish() {
      var stars = 0; for (var k2 in S.shots) { stars += S.shots[k2]; }
      ov.hidden = false; ov.innerHTML = '<h2>SEVEN WONDERS!</h2><p>Every wonder photographed in ' + S.time.toFixed(0) + ' seconds, with ' + stars + ' of 21 landing stars. Your album is below.</p><button class="btn" type="button" data-go>Fly again</button>';
      var g = ov.querySelector('[data-go]'); if (g) { g.addEventListener('click', begin); }
    }
    function layer(alt) { return alt < 50 ? 22 : alt < 100 ? -38 : 60; }
    function update(dt) {
      if (!S) { return; } S.t += dt; if (S.flash > 0) { S.flash = Math.max(0, S.flash - dt * 2.2); }
      if (S.phase === 'intro') { if (S.t > 1.7) { S.phase = 'play'; S.t = 0; say('Lift off! Hold Burn to rise.'); sync(); } return; }
      if (S.phase !== 'play') { return; }
      S.time += dt;
      var burn = (keys.up || btn.burn || ptr) && S.fuel > 0, vent = keys.down || btn.vent; S.burning = burn;
      if (burn) { S.fuel = Math.max(0, S.fuel - 5 * dt); }
      if (S.landed) {
        S.vx = 0; S.vy = 0;
        if (burn) { S.landed = false; S.vy = -28; S.pad = -1; S.refueled = false; sync(); }
        else if (S.fuel <= 0.01 && S.pad < 0) { S.empty += dt; if (S.empty > 3) { S.fuel = 35; S.empty = 0; say('The ground crew topped up your fuel.'); } }
        return;
      }
      S.vy += (burn ? -75 : vent ? 90 : 26) * dt; S.vy *= (1 - .6 * dt); S.vy = Math.max(-55, Math.min(62, S.vy));
      var alt = GY - S.by; S.vx += (layer(alt) - S.vx) * Math.min(1, dt * .9);
      S.bx = Math.max(24, Math.min(WORLD - 24, S.bx + S.vx * dt)); S.by += S.vy * dt;
      if (S.by < GY - 142) { S.by = GY - 142; S.vy = Math.max(0, S.vy); }
      if (S.by >= GY) {
        if (S.vy > 52) { S.fuel = Math.max(0, S.fuel - 22); S.by = GY - 2; S.vy = -30; say('Hard landing! That cost some fuel. Burn a little before touching down.'); }
        else {
          S.by = GY; S.lastVy = S.vy; S.landed = true; S.pad = -1;
          WON.forEach(function (w, i) { if (Math.abs(S.bx - w.x) < 70) { S.pad = i; } });
          if (S.pad >= 0) { S.fuel = 100; say(S.shots[S.pad] ? 'Already photographed. Take off for the next wonder.' : 'On the pad at ' + WON[S.pad].n + '. Take the photo!'); }
          else { say('Landed in a field. Burn to take off again.'); }
          S.vx = 0; S.vy = 0; sync();
        }
      }
    }
    /* ---- drawing ---- */
    var cam = 0;
    function wonder(k, x) {
      c.save(); c.translate(x, GY); c.scale(1.45, 1.45);
      if (window.WFReal) { c.drawImage(WFReal.get(k), -130, -214, 260, 230); }
      c.restore();
    }
    function pad(x, i) {
      var got = S && S.shots[i]; c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 62, GY, 124, 4);
      for (var s = 0; s < 8; s++) { c.fillStyle = s % 2 ? '#fff' : '#e5322d'; c.fillRect(x - 56 + s * 14, GY - 3, 14, 7); }
      c.fillStyle = INK; c.fillRect(x + 58, GY - 26, 2, 26); c.fillStyle = got ? '#2f7d3f' : SUN; c.fillRect(x + 60, GY - 26, 14, 9);
      if (got) { c.fillStyle = '#fff'; c.font = '700 8px sans-serif'; c.textAlign = 'center'; c.fillText('✓', x + 67, GY - 18.5); }
    }
    function balloon(x, y, flame, t) {
      c.save(); c.translate(x, y); c.scale(.75, .75);
      c.strokeStyle = '#5a3a1e'; c.lineWidth = 1; c.beginPath(); c.moveTo(-14, -10); c.lineTo(-22, -46); c.moveTo(14, -10); c.lineTo(22, -46); c.moveTo(-5, -10); c.lineTo(-8, -46); c.moveTo(5, -10); c.lineTo(8, -46); c.stroke();
      var gr = c.createLinearGradient(-28, 0, 28, 0); gr.addColorStop(0, '#e5322d'); gr.addColorStop(.5, '#ffd34a'); gr.addColorStop(1, '#e5322d');
      c.fillStyle = '#e5322d'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -74, 28, 33, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#ffd34a'; c.beginPath(); c.ellipse(0, -74, 10, 33, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -74, 3, 33, 0, 0, 7); c.fill();
      c.save(); c.beginPath(); c.ellipse(0, -74, 28, 33, 0, 0, 7); c.clip();
      var sg = c.createLinearGradient(-28, 0, 28, 0); sg.addColorStop(0, 'rgba(20,10,40,.5)'); sg.addColorStop(.45, 'rgba(20,10,40,0)'); sg.addColorStop(.8, 'rgba(255,255,255,.18)'); sg.addColorStop(1, 'rgba(255,255,255,.05)'); c.fillStyle = sg; c.fillRect(-30, -110, 60, 70);
      var hg = c.createRadialGradient(12, -90, 1, 12, -90, 22); hg.addColorStop(0, 'rgba(255,255,255,.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hg; c.fillRect(-30, -110, 60, 70);
      c.strokeStyle = 'rgba(30,10,10,.28)'; c.lineWidth = .7; [-20, -12, 12, 20].forEach(function (gx) { c.beginPath(); c.moveTo(gx * .3, -107); c.quadraticCurveTo(gx * 1.35, -74, gx * .45, -41); c.stroke(); });
      var bg = c.createLinearGradient(0, -50, 0, -40); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(60,20,0,.35)'); c.fillStyle = bg; c.fillRect(-30, -50, 60, 12); c.restore();
      c.strokeStyle = INK; c.beginPath(); c.ellipse(0, -74, 28, 33, 0, 0, 7); c.stroke();
      c.fillStyle = '#8a5a2b'; c.fillRect(-14, -12, 28, 12); c.strokeRect(-14, -12, 28, 12); c.fillStyle = '#f3c9a0'; c.beginPath(); c.arc(0, -16, 4, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(-4, -19, 8, 3);
      if (flame) { c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(-5, -40); c.quadraticCurveTo(0, -62 - Math.sin(t * 40) * 4, 5, -40); c.fill(); c.fillStyle = '#fff3a0'; c.beginPath(); c.moveTo(-2.5, -40); c.quadraticCurveTo(0, -52, 2.5, -40); c.fill(); }
      c.restore();
    }
    function draw() {
      if (!S) { S = fresh(); }
      cam = Math.max(0, Math.min(WORLD - W, S.bx - 190));
      var g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#4f9fdc'); g.addColorStop(.55, '#9fd3ee'); g.addColorStop(1, '#fdf1c7'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      var sgl = c.createRadialGradient(400, 50, 6, 400, 50, 110); sgl.addColorStop(0, 'rgba(255,250,215,.95)'); sgl.addColorStop(.25, 'rgba(255,236,160,.45)'); sgl.addColorStop(1, 'rgba(255,236,160,0)'); c.fillStyle = sgl; c.fillRect(280, 0, 200, 190); c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(400, 50, 20, 0, 7); c.fill();
      // wind layers
      var bands = [[GY - 50, GY, 22], [GY - 100, GY - 50, -38], [28, GY - 100, 60]];
      bands.forEach(function (b, i) { c.fillStyle = i === 1 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.07)'; c.fillRect(0, b[0], W, b[1] - b[0]); var my = (b[0] + b[1]) / 2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (var q = 0; q < 6; q++) { var xx = (((q * 90 - S.t * b[2] * 1.2 + (i * 31)) % 540) + 540) % 540 - 30; c.beginPath(); c.moveTo(xx, my + (q % 2 ? 8 : -8)); c.lineTo(xx + 22, my + (q % 2 ? 8 : -8)); c.stroke(); }
        c.fillStyle = '#fff'; c.font = '700 13px sans-serif'; c.textAlign = 'left'; c.fillText(b[2] > 0 ? (b[2] > 40 ? '⇒⇒' : '⇒') : '⇐', 8, my + 5); });
      // clouds + hills
      for (var k = 0; k < 9; k++) { var cx = (((k * 260 - cam * .35) % 2340) + 2340) % 2340 - 160, cy = 40 + (k * 37) % 70; [[0, 0, 17], [19, 4, 13], [-19, 5, 12], [8, -7, 11], [-8, -5, 10]].forEach(function (pp) { var rg = c.createRadialGradient(cx + pp[0] + 4, cy + pp[1] - 5, 1, cx + pp[0], cy + pp[1], pp[2]); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(.7, 'rgba(240,246,255,.82)'); rg.addColorStop(1, 'rgba(190,205,228,.55)'); c.fillStyle = rg; c.beginPath(); c.arc(cx + pp[0], cy + pp[1], pp[2], 0, 7); c.fill(); }); }
      [[.25, 52, 90, '#9db4c4', .8], [.5, 32, 55, '#a9bd98', .9], [.75, 22, 40, '#8fa66f', 1]].forEach(function (L2) { var hg2 = c.createLinearGradient(0, GY - L2[1] - 20, 0, GY); hg2.addColorStop(0, L2[3]); hg2.addColorStop(1, '#d6dfb8'); c.globalAlpha = L2[4]; c.fillStyle = hg2; c.beginPath(); c.moveTo(0, GY); for (var h = 0; h <= W; h += 12) { c.lineTo(h, GY - L2[1] - 12 * Math.sin((h + cam * L2[0]) / L2[2]) - 6 * Math.sin((h + cam * L2[0]) / (L2[2] * .37))); } c.lineTo(W, GY); c.fill(); c.globalAlpha = 1; });
      var gg = c.createLinearGradient(0, GY, 0, H); gg.addColorStop(0, '#e6c88e'); gg.addColorStop(1, '#b98f52'); c.fillStyle = gg; c.fillRect(0, GY, W, H - GY); c.fillStyle = 'rgba(80,50,15,.28)'; c.fillRect(0, GY, W, 3);
      c.fillStyle = '#b89352'; for (var d = 0; d < 30; d++) { var dx = (((d * 83 - cam) % 2490) + 2490) % 2490 - 20; c.fillRect(dx, GY + 12 + (d * 7) % 30, 12, 3); }
      // start field
      var sx0 = 60 - cam; if (sx0 > -120 && sx0 < W + 40) { c.fillStyle = '#8a4a3a'; c.fillRect(sx0 - 70, GY - 38, 56, 38); c.fillStyle = '#6f382c'; c.beginPath(); c.moveTo(sx0 - 74, GY - 38); c.lineTo(sx0 - 42, GY - 56); c.lineTo(sx0 - 10, GY - 38); c.fill(); c.fillStyle = INK; c.fillRect(sx0 - 48, GY - 22, 12, 22); }
      WON.forEach(function (w, i) { var sx = w.x - cam; if (sx > -260 && sx < W + 260) { wonder(w.k, sx); pad(sx, i); c.fillStyle = INK; c.font = '700 11px monospace'; c.textAlign = 'center'; c.fillText(w.n.split(' of ')[0].replace('Statue', 'Zeus').replace('Great ', ''), sx, GY + 22); } });
      var bx = S.bx - cam, by = S.by, agentOff = 0;
      if (S.phase === 'intro') { var p = Math.min(1, S.t / 1.4); c.fillStyle = INK; c.beginPath(); c.arc(bx - 40 + 38 * p, GY - 14, 4, 0, 7); c.fill(); c.fillRect(bx - 43 + 38 * p, GY - 10, 6, 10); }
      balloon(bx, by, S.burning, S.t);
      // HUD
      c.fillStyle = 'rgba(27,31,51,.78)'; c.fillRect(0, 0, W, 26);
      c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.textAlign = 'left'; c.fillText('FUEL', 8, 11); c.fillStyle = '#3a3f55'; c.fillRect(8, 15, 90, 7); c.fillStyle = S.fuel < 25 ? '#e5322d' : '#ffb02e'; c.fillRect(8, 15, 90 * S.fuel / 100, 7);
      c.fillStyle = '#fff'; c.fillText('PHOTOS ' + S.n + '/7', 120, 11); for (var i2 = 0; i2 < 7; i2++) { c.fillStyle = S.shots[i2] ? SUN : '#3a3f55'; c.beginPath(); c.arc(126 + i2 * 14, 19, 4.5, 0, 7); c.fill(); }
      var alt = GY - S.by, wv = layer(alt); c.fillStyle = '#fff'; c.fillText('WIND', 260, 11); c.font = '700 13px sans-serif'; var nx = -1, nd = 1e9; WON.forEach(function (w2, i2) { if (!S.shots[i2] && Math.abs(w2.x - S.bx) < nd) { nd = Math.abs(w2.x - S.bx); nx = i2; } }); if (nx >= 0) { c.fillStyle = '#fff'; c.font = '700 9px monospace'; c.fillText('NEXT WONDER', 372, 11); c.fillStyle = SUN; c.font = '700 12px monospace'; c.fillText((WON[nx].x > S.bx ? '\u21d2 ' : '\u21d0 ') + Math.round(nd * .5) + ' m', 372, 23); }
      c.fillStyle = '#fff'; c.font = '700 13px sans-serif'; c.fillText(wv > 40 ? '⇒⇒ fast east' : wv > 0 ? '⇒ east' : '⇐ west', 260, 23);
      if (S.phase === 'play' && !S.landed && alt < 90) { var ok = S.vy < 38; c.font = '700 10px monospace'; c.fillStyle = ok ? '#7bd88f' : '#ff7a6e'; c.textAlign = 'right'; c.fillText('DESCENT ' + Math.round(Math.max(0, S.vy)) + (ok ? ' SAFE' : ' TOO FAST'), W - 8, 18); }
      if (S.phase === 'play' && S.landed && S.pad >= 0 && !S.shots[S.pad]) { c.fillStyle = SUN; c.font = '700 14px monospace'; c.textAlign = 'center'; c.fillText('TAKE THE PHOTO!', W / 2, 60); }
      if (S.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, S.flash) + ')'; c.fillRect(0, 0, W, H); }
    }
    function frame(ts) {
      var dt = Math.min(.05, ((ts - (last || ts)) / 1000) || 0); last = ts;
      if (!document.body.contains(cv)) { stop(); return; }
      try { update(dt); draw(); } catch (e) { }
      raf = requestAnimationFrame(frame);
    }
    function hold(sel, key) { var b = el.querySelector(sel); if (!b) { return; } b.addEventListener('pointerdown', function (e) { btn[key] = 1; e.preventDefault(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { b.addEventListener(n, function () { btn[key] = 0; }); }); }
    hold('[data-burn]', 'burn'); hold('[data-vent]', 'vent');
    cv.addEventListener('pointerdown', function () { ptr = 1; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { cv.addEventListener(n, function () { ptr = 0; }); });
    if (camBtn) { camBtn.addEventListener('click', photo); }
    onKey = function (e) { var k = e.key; if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { keys.up = 1; e.preventDefault(); } else if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.down = 1; e.preventDefault(); } else if (k === 'c' || k === 'C' || k === 'Enter') { photo(); } };
    onKeyUp = function (e) { var k = e.key; if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') { keys.up = 0; } else if (k === 'ArrowDown' || k === 's' || k === 'S') { keys.down = 0; } };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    var go = el.querySelector('[data-go]'); if (go) { go.addEventListener('click', begin); }
    S = fresh(); draw();
    root.WonderFlight._d = { S: function () { return S; }, begin: begin, update: update, photo: photo, keys: keys, btn: btn, WON: WON, GY: GY };
    raf = requestAnimationFrame(frame);
  }
  root.WonderFlight = { html: html, mount: mount };
})(window);
