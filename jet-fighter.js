/* Cockpit Strike: first-person fighter dogfight. The cockpit is the same one from the landing intro (canopy, glareshield,
   radar and attitude screens, gauges, switches, throttle and a stick that moves with the jet). Steer with mouse / finger /
   arrow keys, hold click or Space for guns, hold the reticle on a bandit to lock, M fires a missile. Listed on the Games page. */
(function (root) {
  'use strict';
  var W = 800, H = 450, INK = '#1b1f33';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Cockpit Strike', route: 'jetfighter', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 18V9l4-4h10l4 4v9"/><path d="M3 14h18M9 18v-4M15 18v-4"/><circle cx="12" cy="9" r="2.4"/></svg>', blurb: 'Sit in the fighter cockpit from the intro. Steer through three waves of enemy jets, strafe them with the guns, hold the lock and fire missiles. Watch the radar and your hull.' });

  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function LGx(c, x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function (q) { g.addColorStop(q[0], q[1]); }); return g; }
  var LG = LGx;

  /* shared cockpit parts: bezeled glass screens, round gauges, toggle banks, LEDs */
  function bezel(c, x, y, w, h) { c.fillStyle = LGx(c, x, y, x, y + h, [[0, '#3a4049'], [1, '#14171c']]); c.fillRect(x - 5, y - 5, w + 10, h + 10); c.strokeStyle = '#05070a'; c.lineWidth = 2; c.strokeRect(x - 5, y - 5, w + 10, h + 10); c.fillStyle = '#9aa3b2'; [[x - 3, y - 3], [x + w + 3, y - 3], [x - 3, y + h + 3], [x + w + 3, y + h + 3]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 1.6, 0, 6.283); c.fill(); }); }
  function glare(c, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .55, y); c.lineTo(x + w * .25, y + h); c.lineTo(x, y + h); c.fill(); c.restore(); }
  function screen(c, x, y, w, h, kind, t, extra) {
    bezel(c, x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); var fs = Math.max(8, h * .11);
    if (kind === 'pfd') { var rl = (extra && extra.roll) || 0, pt = (extra && extra.pitch) || 0; c.fillStyle = '#05080e'; c.fillRect(x, y, w, h); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rl); c.fillStyle = '#2a79c4'; c.fillRect(-w, -h * 2 + pt * h, w * 2, h * 2); c.fillStyle = '#7a5530'; c.fillRect(-w, pt * h, w * 2, h * 2); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w, pt * h); c.lineTo(w, pt * h); c.stroke(); for (var q = -3; q <= 3; q++) { if (!q) { continue; } var yy = pt * h + q * h * .14, ww = q % 2 ? w * .1 : w * .18; c.beginPath(); c.moveTo(-ww, yy); c.lineTo(ww, yy); c.stroke(); } c.restore(); c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w * .3, y + h / 2); c.lineTo(x + w * .45, y + h / 2); c.lineTo(x + w * .5, y + h / 2 + h * .06); c.lineTo(x + w * .55, y + h / 2); c.lineTo(x + w * .7, y + h / 2); c.stroke(); c.fillStyle = 'rgba(10,20,30,.85)'; c.fillRect(x, y, w * .13, h); c.fillRect(x + w * .87, y, w * .13, h); c.fillStyle = '#fff'; c.font = '700 ' + fs + 'px monospace'; c.textAlign = 'center'; c.fillText(String(Math.round(380 + Math.sin(t) * 12)), x + w * .065, y + h / 2 + fs * .35); c.fillText(String(Math.round(12000 - t * 900)), x + w * .935, y + h / 2 + fs * .35); }
    else if (kind === 'map') { c.fillStyle = '#04120c'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(60,255,140,.28)'; c.lineWidth = 1; for (var gx = 1; gx < 6; gx++) { c.beginPath(); c.moveTo(x + w * gx / 6, y); c.lineTo(x + w * gx / 6, y + h); c.stroke(); } for (var gy = 1; gy < 4; gy++) { c.beginPath(); c.moveTo(x, y + h * gy / 4); c.lineTo(x + w, y + h * gy / 4); c.stroke(); } c.beginPath(); c.arc(x + w / 2, y + h * .85, h * .75, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x + w / 2, y + h * .85, h * .45, 0, 6.283); c.stroke(); var sa = -Math.PI / 2 + Math.sin(t * 1.6) * .9; c.fillStyle = 'rgba(60,255,140,.22)'; c.beginPath(); c.moveTo(x + w / 2, y + h * .85); c.arc(x + w / 2, y + h * .85, h * .75, sa - .3, sa + .02); c.fill(); c.strokeStyle = '#7dffb0'; c.beginPath(); c.moveTo(x + w / 2, y + h * .85); c.lineTo(x + w / 2 + Math.cos(sa) * h * .75, y + h * .85 + Math.sin(sa) * h * .75); c.stroke(); ((extra && extra.blips) || []).forEach(function (bl) { c.fillStyle = bl[2] ? '#ffd34a' : '#ff4d4d'; c.fillRect(x + w * bl[0] - 2.5, y + h * bl[1] - 2.5, 5, 5); if (bl[2]) { c.strokeStyle = '#ffd34a'; c.strokeRect(x + w * bl[0] - 6, y + h * bl[1] - 6, 12, 12); } }); c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(x + w / 2, y + h * .8); c.lineTo(x + w / 2 - 4, y + h * .9); c.lineTo(x + w / 2 + 4, y + h * .9); c.fill(); c.fillStyle = '#7dffb0'; c.font = '700 ' + fs + 'px monospace'; c.textAlign = 'left'; c.fillText('RDR  A/A  40NM', x + 5, y + fs + 2); }
    else { c.fillStyle = '#05080e'; c.fillRect(x, y, w, h); var lab = ['FUEL', 'HULL', 'MSL', 'LOCK']; for (var b = 0; b < 4; b++) { var by = y + 8 + b * (h - 12) / 4, v = extra && extra.bars ? extra.bars[b] : .45 + .4 * Math.abs(Math.sin(t * .7 + b * 1.7)); c.fillStyle = '#9fd1ff'; c.font = '700 ' + Math.max(7, h * .085) + 'px monospace'; c.textAlign = 'left'; c.fillText(lab[b], x + 5, by + h * .07); c.fillStyle = '#1a2a3a'; c.fillRect(x + w * .3, by, w * .62, h * .07); c.fillStyle = b === 0 ? '#ffb020' : b === 1 ? (v < .35 ? '#ff3b30' : '#39ff88') : b === 3 ? '#ffd34a' : '#39ff88'; c.fillRect(x + w * .3, by, w * .62 * v, h * .07); } }
    c.restore(); glare(c, x, y, w, h);
  }
  function gauge(c, x, y, r, t, kind, a) {
    var g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r * 1.15); g.addColorStop(0, '#2c313a'); g.addColorStop(1, '#0a0c10'); c.fillStyle = '#6d7686'; c.beginPath(); c.arc(x, y, r * 1.18, 0, 6.283); c.fill(); c.fillStyle = '#111419'; c.beginPath(); c.arc(x, y, r * 1.08, 0, 6.283); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
    c.strokeStyle = '#e8ecf4'; c.fillStyle = '#e8ecf4'; c.lineWidth = Math.max(1, r * .03); c.font = '600 ' + Math.max(6, r * .24) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (var q = 0; q < 40; q++) { var an = -2.3 + q / 39 * 4.6, major = q % 5 === 0; c.beginPath(); c.moveTo(x + Math.cos(an) * r * (major ? .74 : .82), y + Math.sin(an) * r * (major ? .74 : .82)); c.lineTo(x + Math.cos(an) * r * .92, y + Math.sin(an) * r * .92); c.stroke(); if (major && q % 10 === 0) { c.fillText(String(q / 10 * (kind === 0 ? 1 : 100)), x + Math.cos(an) * r * .58, y + Math.sin(an) * r * .58); } }
    c.fillStyle = '#fff'; c.font = '700 ' + Math.max(6, r * .2) + 'px sans-serif'; c.fillText(kind === 0 ? 'ALT' : kind === 1 ? 'KNOTS' : 'VSI', x, y + r * .34);
    var an2 = -2.3 + (a - Math.floor(a)) * 4.6; c.strokeStyle = '#f4f4f4'; c.lineWidth = Math.max(1.5, r * .07); c.lineCap = 'round'; c.beginPath(); c.moveTo(x - Math.cos(an2) * r * .15, y - Math.sin(an2) * r * .15); c.lineTo(x + Math.cos(an2) * r * .78, y + Math.sin(an2) * r * .78); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#222'; c.beginPath(); c.arc(x, y, r * .08, 0, 6.283); c.fill(); c.textBaseline = 'alphabetic';
  }
  function toggles(c, x, y, n, sp, t, seed) { for (var i = 0; i < n; i++) { var on = ((i * 7 + seed) % 3) !== 0, cx = x + i * sp; c.fillStyle = '#0a0c10'; c.beginPath(); c.arc(cx, y, sp * .32, 0, 6.283); c.fill(); c.strokeStyle = '#8a93a2'; c.lineWidth = 1; c.stroke(); c.strokeStyle = '#c7ced9'; c.lineWidth = sp * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, y); c.lineTo(cx + (on ? 0 : 0), y + (on ? -sp * .55 : sp * .55)); c.stroke(); c.lineCap = 'butt'; c.fillStyle = on ? '#e8ecf4' : '#aeb6c4'; c.beginPath(); c.arc(cx, y + (on ? -sp * .55 : sp * .55), sp * .13, 0, 6.283); c.fill(); c.fillStyle = '#c4a0a0'; c.fillRect(cx - sp * .12, y + sp * .55 + (on ? 0 : sp * .1), sp * .24, sp * .08); } }
  function led(c, x, y, r, col, on) { c.fillStyle = '#0a0c10'; c.beginPath(); c.arc(x, y, r * 1.5, 0, 6.283); c.fill(); if (on) { var g = c.createRadialGradient(x, y, 0, x, y, r * 3.2); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.2, 0, 6.283); c.fill(); } c.fillStyle = on ? col : '#3a2a2a'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  function cockpit(c, W, H, T, dive, roll, ex) {
    var u = H / 560;
    /* canopy frame: heavy bow across the top and the two slanted rails, with highlights and bolts */
    c.fillStyle = LGx(c, 0, 0, 0, H * .09, [[0, '#0b0d11'], [.7, '#232830'], [1, '#12151a']]); c.fillRect(0, 0, W, H * .075); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, H * .074, W, 2);
    [[0, 1], [1, -1]].forEach(function (sd) { var x0 = sd[0] ? W : 0, dir = sd[1]; c.fillStyle = LGx(c, x0, 0, x0 + dir * W * .2, 0, [[0, '#0a0c10'], [.6, '#1d2128'], [1, '#2c323b']]); c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + dir * W * .2, 0); c.lineTo(x0 + dir * W * .06, H * .86); c.lineTo(x0, H * .86); c.fill(); c.strokeStyle = 'rgba(190,200,215,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + dir * W * .2, 0); c.lineTo(x0 + dir * W * .06, H * .86); c.stroke(); c.fillStyle = '#8c95a3'; for (var bo = 0; bo < 9; bo++) { var bt = bo / 8; c.beginPath(); c.arc(x0 + dir * (W * .185 - bt * W * .13), H * (.03 + bt * .8), 2.2 * u + 1, 0, 6.283); c.fill(); } });
    /* windscreen reflections */
    c.save(); c.globalAlpha = .09; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(W * .24, 0); c.lineTo(W * .34, 0); c.lineTo(W * .14, H * .8); c.lineTo(W * .08, H * .8); c.fill(); c.restore();
    /* HUD combiner glass and its frame */
    c.save(); c.translate(W / 2, H * .42); c.fillStyle = 'rgba(120,255,190,.05)'; c.fillRect(-H * .25, -H * .2, H * .5, H * .36); c.strokeStyle = 'rgba(200,215,230,.5)'; c.lineWidth = 2; c.strokeRect(-H * .25, -H * .2, H * .5, H * .36); c.fillStyle = '#1a1e25'; c.fillRect(-H * .25, -H * .2 - H * .012, H * .5, H * .012); c.fillRect(-H * .02, -H * .2 - H * .06, H * .04, H * .05); c.restore();
    /* glareshield */
    var gy = H * .72; c.fillStyle = LGx(c, 0, gy - H * .02, 0, gy + H * .07, [[0, '#2a2f38'], [.35, '#171a20'], [1, '#0c0e12']]); c.beginPath(); c.moveTo(0, gy + H * .05); c.lineTo(0, gy + H * .01); c.quadraticCurveTo(W * .5, gy - H * .045, W, gy + H * .01); c.lineTo(W, gy + H * .05); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, gy + H * .01); c.quadraticCurveTo(W * .5, gy - H * .045, W, gy + H * .01); c.stroke();
    led(c, W * .42, gy - H * .006, 4 * u + 1, '#ff3b30', Math.floor(T * 2) % 2 === 0); led(c, W * .46, gy - H * .012, 4 * u + 1, '#ffb020', true); led(c, W * .54, gy - H * .012, 4 * u + 1, '#39ff88', true); led(c, W * .58, gy - H * .006, 4 * u + 1, '#ffb020', Math.floor(T * 3) % 3 === 0);
    c.fillStyle = '#e8ecf4'; c.font = '700 ' + Math.max(6, H * .014) + 'px monospace'; c.textAlign = 'center'; c.fillText('WARN', W * .42, gy + H * .018); c.fillText('CAUT', W * .46, gy + H * .011); c.fillText('RDY', W * .54, gy + H * .011); c.fillText('LOCK', W * .58, gy + H * .018);
    /* instrument panel */
    var py = H * .775; c.fillStyle = LGx(c, 0, py, 0, H, [[0, '#262b33'], [1, '#0b0d11']]); c.beginPath(); c.moveTo(0, H); c.lineTo(0, py + H * .03); c.quadraticCurveTo(W * .5, py - H * .03, W, py + H * .03); c.lineTo(W, H); c.fill();
    c.fillStyle = 'rgba(255,255,255,.035)'; for (var tx = 0; tx < W; tx += 5) { c.fillRect(tx, py, 1, H - py); }
    screen(c, W * .12, H * .79, W * .22, H * .15, 'map', T, ex); screen(c, W * .66, H * .79, W * .22, H * .15, 'pfd', T, { roll: roll * 1.2, pitch: dive * .35 });
    screen(c, W * .37, H * .795, W * .26, H * .052, 'eng', T, ex);
    gauge(c, W * .41, H * .905, H * .042, T, 0, T * .09); gauge(c, W * .5, H * .905, H * .042, T, 1, .35 + dive * .4); gauge(c, W * .59, H * .905, H * .042, T, 2, .5 + Math.sin(T * 1.3) * .08);
    toggles(c, W * .03, H * .86, 4, H * .028, T, 1); toggles(c, W * .03, H * .925, 4, H * .028, T, 2); toggles(c, W * .895, H * .86, 4, H * .028, T, 3); toggles(c, W * .895, H * .925, 4, H * .028, T, 4);
    [[.03, .81], [.06, .81], [.9, .81], [.93, .81]].forEach(function (q, qi) { led(c, W * q[0], H * q[1], 3 * u + 1, qi % 2 ? '#39ff88' : '#ffb020', true); });
    c.fillStyle = '#0a0c10'; c.fillRect(W * .365, H * .955, W * .27, H * .014); c.fillStyle = '#e8ecf4'; c.font = '700 ' + Math.max(6, H * .012) + 'px monospace'; c.textAlign = 'center'; c.fillText('MASTER ARM   GEAR   FLAPS   AUTOPILOT', W * .5, H * .966);
    /* throttle quadrant on the left console, stick on the right-centre: grip, hat switch, trigger */
    var tq = W * .17, tyb = H * .93; c.fillStyle = '#0f1216'; c.fillRect(tq - W * .02, tyb - H * .08, W * .04, H * .1); c.fillStyle = LGx(c, tq - 9, 0, tq + 9, 0, [[0, '#4a525e'], [.5, '#22272e'], [1, '#101216']]); c.beginPath(); c.moveTo(tq - 10 * u, tyb - H * .04); c.lineTo(tq + 10 * u, tyb - H * .04); c.lineTo(tq + 7 * u, tyb - H * .1); c.lineTo(tq - 7 * u, tyb - H * .1); c.fill(); c.fillStyle = '#d62828'; c.fillRect(tq - 3 * u, tyb - H * .075, 6 * u, 3 * u);
    var sx = W * .5 + roll * W * .12, sb = H * 1.05, sh = H * .86; c.save(); c.strokeStyle = '#1a1d22'; c.lineWidth = 16 * u + 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(W * .5, sb); c.lineTo(sx, sh + H * .04); c.stroke(); c.strokeStyle = '#2d3239'; c.lineWidth = 10 * u + 3; c.beginPath(); c.moveTo(W * .5, sb); c.lineTo(sx, sh + H * .04); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#0d0f13'; c.beginPath(); c.moveTo(W * .5 - 34 * u, H); c.lineTo(W * .5 + 34 * u, H); c.lineTo(W * .5 + 14 * u, H * .96); c.lineTo(W * .5 - 14 * u, H * .96); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (var rb = 0; rb < 4; rb++) { c.beginPath(); c.moveTo(W * .5 - (30 - rb * 4) * u, H - rb * H * .01); c.lineTo(W * .5 + (30 - rb * 4) * u, H - rb * H * .01); c.stroke(); }
    c.translate(sx, sh); c.rotate(roll * .5); var gr = c.createLinearGradient(-16 * u, 0, 16 * u, 0); gr.addColorStop(0, '#3b414b'); gr.addColorStop(.5, '#16191e'); gr.addColorStop(1, '#07080a'); c.fillStyle = gr; c.beginPath(); c.moveTo(-14 * u, H * .05); c.quadraticCurveTo(-20 * u, 0, -13 * u, -H * .05); c.quadraticCurveTo(0, -H * .07, 13 * u, -H * .05); c.quadraticCurveTo(20 * u, 0, 14 * u, H * .05); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#0a0b0e'; c.beginPath(); c.arc(0, -H * .035, 6 * u, 0, 6.283); c.fill(); c.strokeStyle = '#6a7280'; c.stroke(); c.fillStyle = '#9aa2b0'; c.beginPath(); c.arc(0, -H * .035, 2.2 * u, 0, 6.283); c.fill(); c.fillStyle = '#d62828'; c.fillRect(-9 * u, -H * .012, 7 * u, 5 * u); c.fillStyle = '#c4c9d2'; c.fillRect(2 * u, -H * .012, 6 * u, 4 * u); c.fillStyle = '#ffb020'; c.beginPath(); c.arc(-6 * u, H * .014, 3 * u, 0, 6.283); c.fill(); c.fillStyle = '#39ff88'; c.beginPath(); c.arc(6 * u, H * .014, 3 * u, 0, 6.283); c.fill(); c.fillStyle = '#d62828'; c.fillRect(-6 * u, H * .03, 12 * u, 5 * u); c.restore();
    /* cockpit glow from the screens */
    var gl = c.createLinearGradient(0, H * .74, 0, H); gl.addColorStop(0, 'rgba(80,255,160,.0)'); gl.addColorStop(1, 'rgba(80,200,255,.07)'); c.fillStyle = gl; c.fillRect(0, H * .74, W, H * .26);
    c.save(); c.translate(W / 2, H * .42); c.rotate(-roll * .7); c.strokeStyle = 'rgba(120,255,170,.85)'; c.fillStyle = 'rgba(120,255,170,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, H * .06, 0, 6.283); c.moveTo(-H * .16, 0); c.lineTo(-H * .08, 0); c.moveTo(H * .08, 0); c.lineTo(H * .16, 0); c.moveTo(0, -H * .1); c.lineTo(0, -H * .06); c.stroke();
    for (var k = -2; k <= 2; k++) { if (!k) { continue; } var yy = k * H * .09 - dive * H * .15; c.beginPath(); c.moveTo(-H * .1, yy); c.lineTo(-H * .04, yy); c.moveTo(H * .04, yy); c.lineTo(H * .1, yy); c.stroke(); }
    c.font = '600 ' + Math.max(11, H * .022) + 'px monospace'; c.textAlign = 'left'; c.fillText('ALT ' + Math.max(0, Math.round(12000 - T * 3300 - dive * 6000)), H * .2, -H * .02); c.textAlign = 'right'; c.fillText('SPD ' + Math.round(380 + dive * 260), -H * .2, -H * .02); c.restore();
  }

  var CSS = '.jf-stage{position:relative;max-width:900px;border:3px solid ' + INK + ';background:#000;line-height:0}.jf-cv{width:100%;height:auto;aspect-ratio:16/9;display:block;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}' +
    '.jf-ov{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:rgba(8,12,20,.78);color:#fff;padding:12px;line-height:1.35}.jf-ov[hidden]{display:none}.jf-ov h2{margin:0;font-size:clamp(20px,5.5vw,34px);letter-spacing:.06em;font-family:"Special Elite","Courier New",monospace}.jf-ov p{margin:0;max-width:36em;font-size:clamp(11px,3vw,15px)}.jf-ov .btn{padding:8px 16px;font-size:14px;min-height:0}.jf-ov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
    '.jf-bar{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.jf-bar .btn{margin:0;min-height:44px;padding:0 18px;font-size:14px;touch-action:manipulation}.jf-help{max-width:62ch;font-size:14px;color:var(--muted)}';

  function html() {
    return '<a class="crumb" href="#games">&larr; Games</a><h1>Cockpit Strike</h1><p class="sub">The same cockpit as the intro, now with a sky full of enemy jets.</p>' +
      '<section class="jf"><div class="jf-stage"><canvas class="jf-cv" aria-label="Cockpit Strike game. Steer the jet with your finger, mouse or arrow keys. Hold click or Space to fire the guns, press M for a missile."></canvas><div class="jf-ov" data-ov></div></div>' +
      '<div class="jf-bar"><button class="btn play" type="button" data-fire>HOLD TO FIRE GUNS</button><button class="btn" type="button" data-mis disabled>MISSILE &nbsp;<b data-mn>6</b></button><a class="btn alt" href="#games">Back to the games</a></div>' +
      '<p class="jf-help"><b>Controls:</b> move the mouse or drag a finger over the windscreen to bank and climb (arrow keys / WASD also work). Hold click or Space for guns. Keep the reticle on a bandit until the radar shows LOCK, then press M or the missile button. Dodge the red bolts. Three waves to clear.</p></section>';
  }

  var raf = 0, cleanup = [];
  function stop() { cancelAnimationFrame(raf); cleanup.forEach(function (f) { f(); }); cleanup = []; }

  function drawJet(c, x, y, sc, bank, col, ace, T) {
    c.save(); c.translate(x, y); c.rotate(bank); c.scale(sc, sc);
    var dk = ace ? '#6d5712' : '#252b34', md = ace ? '#c9a227' : col, lt = ace ? '#f1d36a' : '#7b8696';
    var gw = c.createLinearGradient(-1, -.2, 1, .2); gw.addColorStop(0, lt); gw.addColorStop(.5, md); gw.addColorStop(1, dk);
    c.fillStyle = gw; c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = .02;
    c.beginPath(); c.moveTo(-1, .08); c.lineTo(-.22, -.1); c.lineTo(.22, -.1); c.lineTo(1, .08); c.lineTo(.96, .13); c.lineTo(.24, .17); c.lineTo(-.24, .17); c.lineTo(-.96, .13); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = dk; [[-1, 1], [1, -1]].forEach(function (s) { c.beginPath(); c.moveTo(s[0] * .22, -.32); c.lineTo(s[0] * .3, -.3); c.lineTo(s[0] * .27, -.06); c.lineTo(s[0] * .2, -.06); c.closePath(); c.fill(); c.stroke(); });
    var gf = c.createLinearGradient(-.2, 0, .2, 0); gf.addColorStop(0, lt); gf.addColorStop(.55, md); gf.addColorStop(1, dk); c.fillStyle = gf; c.beginPath(); c.ellipse(0, .04, .2, .21, 0, 0, 6.283); c.fill(); c.stroke();
    c.fillStyle = '#0c0f14'; c.fillRect(-.19, .06, .12, .1); c.fillRect(.07, .06, .12, .1);
    var gc = c.createLinearGradient(0, -.2, 0, 0); gc.addColorStop(0, '#bfe6ff'); gc.addColorStop(1, '#2c4a6a'); c.fillStyle = gc; c.beginPath(); c.ellipse(0, -.07, .09, .12, 0, 0, 6.283); c.fill();
    c.fillStyle = '#c4161c'; c.beginPath(); c.arc(0, .06, .04, 0, 6.283); c.fill();
    var bl = Math.floor(T * 3) % 2 === 0; c.fillStyle = bl ? '#ff3b30' : '#661510'; c.beginPath(); c.arc(-.99, .1, .035, 0, 6.283); c.fill(); c.fillStyle = bl ? '#39ff88' : '#14502c'; c.beginPath(); c.arc(.99, .1, .035, 0, 6.283); c.fill();
    c.restore();
  }

  function mount(k, el) {
    stop();
    if (k !== 'jetfighter') { return; }
    if (!document.getElementById('jf-css')) { var st = document.createElement('style'); st.id = 'jf-css'; st.textContent = CSS; document.head.appendChild(st); }
    var cv = el.querySelector('.jf-cv'), ov = el.querySelector('[data-ov]'), fbtn = el.querySelector('[data-fire]'), mbtn = el.querySelector('[data-mis]'), mn = el.querySelector('[data-mn]');
    if (!cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr;
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var F = H * 1.0, HY = H * .4, keys = {}, ptr = null, firing = false, last = 0, S, cloudsA = [], seed = 7;
    function R(a, b) { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }
    function reset() {
      S = { phase: 'ready', t: 0, px: 0, py: 0, vx: 0, vy: 0, roll: 0, hull: 100, fuel: 1, msl: 6, score: 0, kills: 0, shots: 0, hits: 0, wave: 0, toSpawn: 0, alive: 0, waveKills: 0, enemies: [], bolts: [], mis: [], fx: [], tracers: [], gunCd: 0, lock: 0, lockT: null, shake: 0, flash: 0, red: 0, banner: '', bannerT: 0, warn: 0 };
      cloudsA = []; for (var i = 0; i < 14; i++) { cloudsA.push({ x: R(-380, 380), y: R(-90, -25), z: R(60, 900), s: R(18, 40) }); }
      mn.textContent = S.msl; mbtn.disabled = true;
    }
    function P(x, y, z) { if (z < 1) { return null; } return { x: W / 2 + (x - S.px) / z * F, y: HY + (y - S.py) / z * F, k: F / z }; }
    var WAVES = [{ n: 4, max: 2, hp: 5 }, { n: 6, max: 3, hp: 6 }, { n: 8, max: 4, hp: 7 }];
    function setOv(t, p, btns) { ov.hidden = false; ov.innerHTML = '<h2>' + t + '</h2><p>' + p + '</p><div class="row">' + btns + '</div>'; }
    function intro() { setOv('COCKPIT STRIKE', 'Three waves of bandits are inbound. Guns for close work, missiles for the tough ones. Keep your hull above zero.', '<button class="btn play" data-start type="button">START ENGINES</button><a class="btn alt" href="#games">Back to the games</a>'); var b = ov.querySelector('[data-start]'); if (b) { b.addEventListener('click', begin); } }
    function begin() { reset(); S.phase = 'play'; ov.hidden = true; nextWave(); }
    function nextWave() { var w = WAVES[S.wave]; if (!w) { win(); return; } S.toSpawn = w.n; S.waveKills = 0; S.banner = 'WAVE ' + (S.wave + 1) + (S.wave === 2 ? '  ·  ACE INBOUND' : ''); S.bannerT = 2.4; }
    function spawn() {
      var w = WAVES[S.wave], ace = S.wave === 2 && S.toSpawn === 1;
      S.enemies.push({ x: R(-110, 110), y: R(-35, 35), z: R(520, 820), vx: 0, vy: 0, vz: -90, hp: ace ? w.hp * 2.4 : w.hp, max: ace ? w.hp * 2.4 : w.hp, ace: ace, ph: R(0, 6.28), fire: R(1.2, 3), mode: 'close', life: R(11, 17), bank: 0, flash: 0, dead: false });
      S.toSpawn--; S.alive++;
    }
    function boom(x, y, z, big) { var sp = []; for (var i = 0; i < (big ? 18 : 12); i++) { sp.push([R(-1, 1), R(-1, 1), R(.5, 1.5)]); } S.fx.push({ x: x, y: y, z: z, t: 0, big: !!big, sp: sp }); S.flash = Math.max(S.flash, big ? .35 : .15); S.shake = Math.max(S.shake, big ? 8 : 4); }
    function kill(e) { e.dead = true; S.alive--; S.kills++; S.waveKills++; S.score += e.ace ? 500 : 100; boom(e.x, e.y, e.z, true); if (S.kills % 4 === 0 && S.msl < 8) { S.msl++; mn.textContent = S.msl; S.banner = 'MISSILE RESUPPLY'; S.bannerT = 1.4; } }
    function win() { S.phase = 'end'; var acc = S.shots ? Math.round(S.hits / S.shots * 100) : 0, bonus = Math.round(S.hull * 5); S.score += bonus; setOv('MISSION COMPLETE', 'All bandits down. Kills ' + S.kills + ' · Accuracy ' + acc + '% · Hull bonus +' + bonus + '<br><b>SCORE ' + S.score + '</b>', '<button class="btn play" data-again type="button">FLY AGAIN</button><a class="btn" href="#games">Back to the games</a>'); wireAgain(); }
    function lose() { S.phase = 'end'; boom(S.px, S.py, 40, true); setOv('EJECT! EJECT!', 'The jet is going down. Kills ' + S.kills + ' · <b>SCORE ' + S.score + '</b>', '<button class="btn play" data-again type="button">TRY AGAIN</button><a class="btn" href="#games">Back to the games</a>'); wireAgain(); }
    function wireAgain() { var b = ov.querySelector('[data-again]'); if (b) { b.addEventListener('click', begin); } }

    function fireGuns() {
      if (S.phase !== 'play' || S.gunCd > 0) { return; } S.gunCd = .085; S.shots++;
      S.tracers.push({ t: 0, s: Math.random() < .5 ? -1 : 1 });
      var best = null, bd = 1e9; S.enemies.forEach(function (e) { if (e.dead) { return; } var p = P(e.x, e.y, e.z); if (!p) { return; } var d = Math.hypot(p.x - W / 2, p.y - HY), r = 13 * p.k * .5 + 8; if (d < r && e.z < 600 && e.z < bd) { best = e; bd = e.z; } });
      if (best) { best.hp -= 1; best.flash = .08; S.hits++; if (best.hp <= 0) { kill(best); } }
    }
    function fireMissile() { if (S.phase !== 'play' || S.msl <= 0 || !S.lockT || S.lockT.dead || S.lock < 1) { return; } S.msl--; mn.textContent = S.msl; S.mis.push({ x: S.px, y: S.py + 6, z: 4, tgt: S.lockT, t: 0 }); S.lock = 0; S.lockT = null; }
    mbtn.addEventListener('click', fireMissile);
    function fdown(e) { e.preventDefault(); firing = true; } function fup() { firing = false; }
    fbtn.addEventListener('pointerdown', fdown); fbtn.addEventListener('pointerup', fup); fbtn.addEventListener('pointerleave', fup);

    function update(dt) {
      if (S.phase === 'ready') { S.t += dt; return; }
      S.t += dt; S.gunCd -= dt; S.shake *= Math.pow(.02, dt); S.flash = Math.max(0, S.flash - dt); S.red = Math.max(0, S.red - dt * 1.4); S.bannerT -= dt; S.warn = Math.max(0, S.warn - dt);
      var sx = 0, sy = 0;
      if (ptr) { sx = cl((ptr.x / W - .5) * 2.1, -1, 1); sy = cl((ptr.y / H - .42) * 2.4, -1, 1); }
      if (keys.ArrowLeft || keys.a) { sx = -1; } if (keys.ArrowRight || keys.d) { sx = 1; } if (keys.ArrowUp || keys.w) { sy = -1; } if (keys.ArrowDown || keys.s) { sy = 1; }
      if (S.phase === 'play') { S.vx += (sx * 70 - S.vx) * Math.min(1, 3.2 * dt); S.vy += (sy * 45 - S.vy) * Math.min(1, 3.2 * dt); S.px = cl(S.px + S.vx * dt, -150, 150); S.py = cl(S.py + S.vy * dt, -60, 60); }
      S.roll += (cl(S.vx / 70, -1, 1) * .5 - S.roll) * Math.min(1, 4 * dt);
      if (S.phase === 'play' && (firing || keys[' '])) { fireGuns(); }
      cloudsA.forEach(function (q) { q.z -= 220 * dt; if (q.z < 12) { q.z = R(700, 950); q.x = R(-380, 380); q.y = R(-90, -25); } });
      // spawning
      if (S.phase === 'play') {
        var w = WAVES[S.wave];
        if (w) { if (S.toSpawn > 0 && S.alive < w.max && !S._sp) { S._sp = 1.1; } if (S._sp) { S._sp -= dt; if (S._sp <= 0) { S._sp = 0; if (S.toSpawn > 0 && S.alive < w.max) { spawn(); } } }
          if (S.toSpawn === 0 && S.alive === 0 && S.waveKills > 0) { S.wave++; S.waveKills = 0; S.bannerT = 0; if (S.wave >= WAVES.length) { win(); } else { setTimeout(function () { if (S && S.phase === 'play') { nextWave(); } }, 900); S.toSpawn = -1; } } }
      }
      // enemies
      S.enemies.forEach(function (e) {
        if (e.dead) { return; } e.ph += dt; e.flash = Math.max(0, e.flash - dt); e.life -= dt;
        var tx = Math.sin(e.ph * .8) * 70 + (e.ace ? Math.sin(e.ph * 1.9) * 30 : 0), ty = Math.cos(e.ph * 1.1) * 28;
        if (e.mode === 'close') { e.vz += ((e.z > 170 ? -80 : (e.z < 120 ? 45 : -8)) - e.vz) * Math.min(1, 1.6 * dt); if (e.life < 0) { e.mode = 'pass'; e.px = e.x > S.px ? 1 : -1; } }
        else { e.vz += (-210 - e.vz) * Math.min(1, 1.6 * dt); }
        var ax = (tx - e.x) * (e.mode === 'pass' ? 0.2 : 1.1) - (e.vx * .9), ay = (ty - e.y) * 1.1 - e.vy * .9; e.vx += ax * dt; e.vy += ay * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.bank += (cl(e.vx / 40, -1, 1) * .9 - e.bank) * Math.min(1, 5 * dt);
        e.fire -= dt; if (e.mode === 'close' && e.fire <= 0 && e.z < 360 && e.z > 70 && S.phase === 'play') { e.fire = (e.ace ? 1.1 : 1.9) + R(0, 1.8); var tt = .55 + e.z / 520; S.bolts.push({ x: e.x, y: e.y, z: e.z, vx: (S.px + R(-9, 9) - e.x) / tt, vy: (S.py + R(-7, 7) - e.y) / tt, vz: -e.z / tt }); e.flash = .1; S.warn = .8; }
        if (e.z < 3) { e.dead = true; S.alive--; S.toSpawn++; }
      });
      S.enemies = S.enemies.filter(function (e) { return !e.dead; });
      // bolts
      S.bolts.forEach(function (b) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z <= 2 && !b.done) { b.done = 1; if (S.phase === 'play' && Math.abs(b.x - S.px) < 7 && Math.abs(b.y - S.py) < 5) { S.hull -= 6; S.red = 1; S.shake = 12; if (S.hull <= 0) { S.hull = 0; lose(); } } } });
      S.bolts = S.bolts.filter(function (b) { return !b.done; });
      // lock
      var cand = null, cd = 1e9; S.enemies.forEach(function (e) { var p = P(e.x, e.y, e.z); if (!p) { return; } var d = Math.hypot(p.x - W / 2, p.y - HY); if (d < H * .17 && e.z < 520 && d < cd) { cand = e; cd = d; } });
      if (S.phase === 'play') { if (cand && cand === S.lockT) { S.lock = Math.min(1, S.lock + dt / .7); } else if (cand) { S.lockT = cand; S.lock = Math.max(0, S.lock - dt * 3); if (S.lock <= 0) { S.lock = .01; } } else { S.lock = Math.max(0, S.lock - dt * 2); if (S.lock <= 0) { S.lockT = null; } } if (S.lockT && S.lockT.dead) { S.lockT = null; S.lock = 0; } mbtn.disabled = !(S.lock >= 1 && S.msl > 0); }
      // missiles
      S.mis.forEach(function (m) { m.t += dt; var tg = m.tgt && !m.tgt.dead ? m.tgt : null; var tx = tg ? tg.x : m.x, ty = tg ? tg.y : m.y, tz = tg ? tg.z : m.z + 200; m.x += (tx - m.x) * Math.min(1, 4 * dt); m.y += (ty - m.y) * Math.min(1, 4 * dt); m.z += 340 * dt; if (tg && m.z >= tg.z - 6) { m.done = 1; kill(tg); } else if (!tg && m.t > 1.4) { m.done = 1; boom(m.x, m.y, m.z, false); } else if (m.z > 1100) { m.done = 1; } if (!m.done) { S.fx.push({ x: m.x, y: m.y, z: m.z - 6, t: 0, smoke: true, sp: [] }); } });
      S.mis = S.mis.filter(function (m) { return !m.done; });
      S.fx.forEach(function (f) { f.t += dt * (f.smoke ? 1.8 : 1); }); S.fx = S.fx.filter(function (f) { return f.t < (f.smoke ? .6 : 1); });
      S.tracers.forEach(function (t) { t.t += dt; }); S.tracers = S.tracers.filter(function (t) { return t.t < .12; });
    }

    function scene() {
      var T = S.t, shx = (Math.random() - .5) * S.shake, shy = (Math.random() - .5) * S.shake;
      c.save(); c.beginPath(); c.rect(0, 0, W, H * .8); c.clip(); c.translate(W / 2 + shx, HY + shy); c.rotate(-S.roll); c.translate(-W / 2, -HY);
      var hy = HY - S.py * .35;
      var sg = c.createLinearGradient(0, hy - H, 0, hy); sg.addColorStop(0, '#1d6fd1'); sg.addColorStop(1, '#cfe9ff'); c.fillStyle = sg; c.fillRect(-W, hy - 3 * H, 3 * W, 3 * H + 1);
      var sun = c.createRadialGradient(W * .72 - S.px * .5, hy - H * .3, 0, W * .72 - S.px * .5, hy - H * .3, H * .45); sun.addColorStop(0, 'rgba(255,250,210,.95)'); sun.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = sun; c.fillRect(-W, hy - H * 1.2, 3 * W, H * 1.2);
      var og = c.createLinearGradient(0, hy, 0, hy + H); og.addColorStop(0, '#5cc2dc'); og.addColorStop(.25, '#1f86ad'); og.addColorStop(1, '#06305f'); c.fillStyle = og; c.fillRect(-W, hy, 3 * W, H * 2);
      c.strokeStyle = 'rgba(255,255,255,.22)'; for (var i = 0; i < 26; i++) { var d = ((i + (T * 1.4) % 1) / 26), yy = hy + d * d * H * .8 + 2, hw = 18 + d * d * 300; c.lineWidth = .6 + d * 2.2; for (var j = -4; j < 5; j++) { var xx = W / 2 + j * (60 + d * 200) - S.px * d * 2 + Math.sin(i * 7.3 + j) * 18; c.beginPath(); c.moveTo(xx - hw * .12, yy); c.lineTo(xx + hw * .12, yy); c.stroke(); } }
      var hz = c.createLinearGradient(0, hy - 30, 0, hy + 22); hz.addColorStop(0, 'rgba(235,245,255,0)'); hz.addColorStop(.5, 'rgba(235,245,255,.75)'); hz.addColorStop(1, 'rgba(235,245,255,0)'); c.fillStyle = hz; c.fillRect(-W, hy - 30, 3 * W, 52);
      var list = []; cloudsA.forEach(function (q) { list.push({ z: q.z, k: 'c', o: q }); }); S.enemies.forEach(function (e) { list.push({ z: e.z, k: 'e', o: e }); }); S.bolts.forEach(function (b) { list.push({ z: b.z, k: 'b', o: b }); }); S.mis.forEach(function (m) { list.push({ z: m.z, k: 'm', o: m }); }); S.fx.forEach(function (f) { list.push({ z: f.z, k: 'f', o: f }); });
      list.sort(function (a, b) { return b.z - a.z; });
      list.forEach(function (it) {
        var o = it.o, p = P(o.x, o.y, o.z); if (!p) { return; }
        if (it.k === 'c') { var a = cl(1 - o.z / 950, 0, 1) * .85, s = o.s * p.k; c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.ellipse(p.x, p.y, s * 1.6, s * .45, 0, 0, 6.283); c.ellipse(p.x - s, p.y + s * .1, s, s * .38, 0, 0, 6.283); c.ellipse(p.x + s * 1.1, p.y + s * .1, s * 1.1, s * .38, 0, 0, 6.283); c.ellipse(p.x, p.y - s * .28, s, s * .4, 0, 0, 6.283); c.fill(); }
        else if (it.k === 'e') { var sc = 13 * p.k; if (sc < 1.5) { return; } c.save(); c.globalAlpha = cl(1.25 - o.z / 900, .35, 1); drawJet(c, p.x, p.y, sc, o.bank, '#5a6472', o.ace, T); if (o.flash > 0) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(p.x, p.y, sc * .5, 0, 6.283); c.fill(); } c.restore();
          if (o.hp < o.max && sc > 6) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(p.x - sc, p.y - sc * .55, sc * 2, 3); c.fillStyle = '#ff5a4a'; c.fillRect(p.x - sc, p.y - sc * .55, sc * 2 * Math.max(0, o.hp / o.max), 3); } }
        else if (it.k === 'b') { var r = Math.max(2, 3.2 * p.k * .5), tl = Math.max(4, 10 * p.k * .5); var p2 = P(o.x - o.vx * .04, o.y - o.vy * .04, o.z - o.vz * .04); c.strokeStyle = 'rgba(255,70,50,.9)'; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p2 ? p2.x : p.x, p2 ? p2.y : p.y); c.stroke(); c.fillStyle = '#ffe9c8'; c.beginPath(); c.arc(p.x, p.y, r * .7, 0, 6.283); c.fill(); var gl = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4); gl.addColorStop(0, 'rgba(255,90,60,.55)'); gl.addColorStop(1, 'rgba(255,90,60,0)'); c.fillStyle = gl; c.beginPath(); c.arc(p.x, p.y, r * 4, 0, 6.283); c.fill(); c.lineCap = 'butt'; }
        else if (it.k === 'm') { var s2 = Math.max(2, 5 * p.k * .5); c.fillStyle = '#f4f4f0'; c.fillRect(p.x - s2 * .35, p.y - s2 * .35, s2 * .7, s2 * .7); c.fillStyle = '#ffb020'; var gl2 = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, s2 * 3); gl2.addColorStop(0, 'rgba(255,200,80,.9)'); gl2.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = gl2; c.beginPath(); c.arc(p.x, p.y, s2 * 3, 0, 6.283); c.fill(); }
        else { var u = o.t, r3; if (o.smoke) { r3 = (3 + u * 8) * p.k * .5; c.fillStyle = 'rgba(230,230,230,' + (.5 * (1 - u / .6)) + ')'; c.beginPath(); c.arc(p.x, p.y, Math.max(1, r3), 0, 6.283); c.fill(); }
          else { r3 = (o.big ? 24 : 14) * p.k * (.4 + u * 1.1); var al = 1 - u; var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, Math.max(2, r3)); g.addColorStop(0, 'rgba(255,255,230,' + al + ')'); g.addColorStop(.3, 'rgba(255,190,60,' + al * .9 + ')'); g.addColorStop(.7, 'rgba(230,70,20,' + al * .7 + ')'); g.addColorStop(1, 'rgba(60,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, Math.max(2, r3), 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,220,120,' + al + ')'; o.sp.forEach(function (q) { c.fillRect(p.x + q[0] * r3 * (.6 + u * 1.4), p.y + q[1] * r3 * (.6 + u * 1.4) + u * u * r3 * .6, Math.max(1.5, 3 * p.k * .4), Math.max(1.5, 3 * p.k * .4)); }); } }
      });
      c.restore();
    }

    function hud() {
      var G = 'rgba(125,255,176,.92)', cx = W / 2, cy = HY, sw = .4;
      c.save(); c.translate(cx, cy); c.rotate(-S.roll * .7); c.strokeStyle = G; c.fillStyle = G; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 22, 0, 6.283); c.stroke(); c.beginPath(); c.moveTo(-34, 0); c.lineTo(-22, 0); c.moveTo(34, 0); c.lineTo(22, 0); c.moveTo(0, -34); c.lineTo(0, -22); c.stroke(); c.fillRect(-1.5, -1.5, 3, 3);
      c.font = '700 11px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.fillText('SPD ' + Math.round(520 + S.vx * .3), -H * .22, -H * .15); c.fillText('ALT ' + Math.round(8200 - S.py * 40), -H * .22, -H * .15 + 14); c.textAlign = 'right'; c.fillText('KILLS ' + S.kills, H * .22, -H * .15); c.fillText('SCORE ' + S.score, H * .22, -H * .15 + 14); c.restore();
      S.enemies.forEach(function (e) { var p = P(e.x, e.y, e.z); if (!p) { return; } var sc = 13 * p.k, locked = S.lockT === e && S.lock > 0, full = locked && S.lock >= 1; if (e.z > 700 || sc < 3) { return; } var b = Math.max(11, sc * .7); c.strokeStyle = full ? '#ffd34a' : locked ? 'rgba(255,211,74,.8)' : 'rgba(255,90,74,.7)'; c.lineWidth = full ? 2.2 : 1.2; c.beginPath(); c.moveTo(p.x - b, p.y - b + 5); c.lineTo(p.x - b, p.y - b); c.lineTo(p.x - b + 5, p.y - b); c.moveTo(p.x + b - 5, p.y - b); c.lineTo(p.x + b, p.y - b); c.lineTo(p.x + b, p.y - b + 5); c.moveTo(p.x - b, p.y + b - 5); c.lineTo(p.x - b, p.y + b); c.lineTo(p.x - b + 5, p.y + b); c.moveTo(p.x + b - 5, p.y + b); c.lineTo(p.x + b, p.y + b); c.lineTo(p.x + b, p.y + b - 5); c.stroke(); c.fillStyle = full ? '#ffd34a' : '#ff8a7a'; c.font = '700 10px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(Math.round(e.z * 8) + ' M' + (full ? '  LOCK' : ''), p.x, p.y + b + 12); });
      if (S.lock > 0 && S.lock < 1) { c.strokeStyle = '#ffd34a'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 30, -Math.PI / 2, -Math.PI / 2 + S.lock * 6.283); c.stroke(); }
      S.tracers.forEach(function (t) { var k2 = t.t / .12; c.strokeStyle = 'rgba(255,230,140,' + (1 - k2) + ')'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + t.s * W * .2, H * .78); c.lineTo(lerp(cx + t.s * W * .2, cx, .85 * k2 + .1), lerp(H * .78, cy, .85 * k2 + .1)); c.stroke(); });
      if (S.warn > 0 && Math.floor(S.t * 6) % 2 === 0) { c.fillStyle = '#ff3b30'; c.font = '700 18px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('! INCOMING !', cx, H * .12); }
      if (S.bannerT > 0) { c.globalAlpha = cl(S.bannerT / .5, 0, 1); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, H * .22, W, 44); c.fillStyle = '#fff'; c.font = '700 24px "Special Elite","Courier New",monospace'; c.textAlign = 'center'; c.fillText(S.banner, cx, H * .22 + 30); c.globalAlpha = 1; }
    }

    function render() {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      scene(); hud();
      var bl = S.enemies.map(function (e) { var nx = cl(.5 + (e.x - S.px) / 320, .03, .97), ny = cl(.9 - e.z / 900 * .8, .08, .92); return [nx, ny, S.lockT === e && S.lock >= 1]; });
      cockpit(c, W, H, S.t, cl(S.vy / 45, -1, 1), S.roll, { blips: bl, bars: [S.fuel, S.hull / 100, S.msl / 8, S.lock] });
      if (S.red > 0) { c.fillStyle = 'rgba(210,20,20,' + S.red * .35 + ')'; c.fillRect(0, 0, W, H); var vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); vg.addColorStop(0, 'rgba(160,0,0,0)'); vg.addColorStop(1, 'rgba(160,0,0,' + S.red * .6 + ')'); c.fillStyle = vg; c.fillRect(0, 0, W, H); }
      if (S.flash > 0) { c.fillStyle = 'rgba(255,240,200,' + S.flash * .5 + ')'; c.fillRect(0, 0, W, H * .8); }
      var g = c.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    function frame(ts) {
      if (!document.body.contains(cv)) { stop(); return; }
      var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; if (!document.hidden) { update(dt); } render(); raf = requestAnimationFrame(frame);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function onDown(e) { if (S.phase !== 'play') { return; } ptr = pos(e); firing = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } }
    function onMove(e) { if (e.pointerType === 'mouse' || e.buttons) { ptr = pos(e); } }
    function onUp(e) { firing = false; if (e.pointerType !== 'mouse') { ptr = null; } }
    function onKey(e) {
      if (!document.body.contains(cv)) { return; }
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.type === 'keydown') { if (k === ' ' || ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(k) > -1) { e.preventDefault(); } if (k === 'm' && !e.repeat) { fireMissile(); } if (k === 'Enter' && S.phase === 'ready') { begin(); } keys[k] = true; } else { keys[k] = false; }
    }
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { ptr = null; firing = false; } });
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
    cleanup.push(function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); });
    reset(); intro();
    root.JetFighter._d = { S: function () { return S; }, begin: begin, fire: fireGuns, mis: fireMissile, win: win, lose: lose };
    raf = requestAnimationFrame(frame);
  }
  root.JetFighter = { html: html, mount: mount };
})(window);
