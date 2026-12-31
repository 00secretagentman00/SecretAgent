/* Landing intro: a first-person flight. Jet dives into the sea, becomes a cruise ship, reaches an island and is launched by a rollercoaster into the site.
   All drawn on one canvas, no assets. Landing.intro({done}) plays it; Landing.frame(ctx,W,H,T) draws a single frame (used for testing). */
(function (root) {
  var TOTAL = 59.8; /* dogfight 0-7.4, submarine 7.4-19.4, balloon and the seven wonders 19.4-33.4, satellites and the dive to the Big Picture 33.4-46.4 */
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(11), CLOUDS = [], SPARK = [], TREES = [], LINES = [], BUB = [];
  for (var i = 0; i < 48; i++) { CLOUDS.push({ x: R() * 2 - 1, y: -(0.08 + R() * 0.8), z: R(), s: .7 + R() * .9 }); }
  for (i = 0; i < 90; i++) { SPARK.push([R(), R()]); }
  for (i = 0; i < 40; i++) { TREES.push({ side: i % 2 ? 1 : -1, z: R(), off: .18 + R() * .5, k: i % 5 }); }
  for (i = 0; i < 70; i++) { LINES.push([R() * 6.283, R()]); }
  for (i = 0; i < 40; i++) { BUB.push([R(), R(), R()]); }

  function sky(c, W, H, hy, top, bot) { var g = c.createLinearGradient(0, hy - H * .9, 0, hy); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(-W, hy - 3 * H, 3 * W, 3 * H + 1); }
  function ocean(c, W, H, hy, T, deep, shallow, speed) {
    var g = c.createLinearGradient(0, hy, 0, hy + H * .9); g.addColorStop(0, shallow); g.addColorStop(1, deep); c.fillStyle = g; c.fillRect(-W, hy, 3 * W, 4 * H);
    var N = 28, off = (T * speed) % 1;
    for (var i = 0; i < N; i++) {
      var p = (i + off) / N, y = hy + Math.pow(p, 2.2) * H * 1.7; if (y < 0 || y > H * 1.1) { continue; }
      c.fillStyle = 'rgba(255,255,255,' + (.06 + p * .22) + ')'; c.fillRect(-W, y, 3 * W, 1 + p * p * 7);
      for (var j = 0; j < 7; j++) { var q = SPARK[(i * 7 + j) % 90], x = (q[0] * 1.6 - .3) * W, w = 16 + 120 * p * (.4 + q[1]); c.fillStyle = 'rgba(255,255,255,' + (.15 + p * .4) + ')'; c.fillRect(x, y - 1, w, 2 + p * 5); }
    }
  }
  function puff(c, x, y, r, a) {
    c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.arc(x + r * .9, y + r * .15, r * .8, 0, 6.283); c.arc(x - r * .9, y + r * .2, r * .75, 0, 6.283); c.arc(x + r * .3, y - r * .45, r * .7, 0, 6.283); c.fill();
  }
  function clouds(c, W, H, hy, T, sp) {
    var arr = CLOUDS.map(function (q) { return { q: q, d: (((q.z - T * sp) % 1) + 1) % 1 + .06 }; }).sort(function (a, b) { return b.d - a.d; });
    arr.forEach(function (o) { var d = o.d, q = o.q, sx = W / 2 + q.x * W * .4 / d, sy = hy + q.y * H * .4 / d, r = 26 * q.s / d; if (sx < -r * 2 || sx > W + r * 2 || sy < -r * 2 || sy > H + r * 2) { return; } puff(c, sx, sy, Math.min(r, W * .5), cl(1.1 - d, 0, .95)); });
  }
  function cap(c, W, H, text, t0, t1, T, col, subt) {
    if (T < t0 || T > t1) { return; }
    var u = (T - t0) / (t1 - t0), pop = ease(u / .12), out = 1 - ease((u - .82) / .18), sc = (.6 + .4 * pop) * (1 + (1 - u) * .05), f = Math.min(W * .1, 110, W * 1.5 / text.length);
    c.save(); c.globalAlpha = pop * out; c.translate(W * .5, H * .22); c.rotate(-.06); c.transform(1, 0, -.22, 1, 0, 0); c.scale(sc, sc);
    c.font = 'italic 900 ' + f + 'px "Arial Black",Impact,sans-serif'; var mw = c.measureText(text).width + f * .5; if (mw > W * .8) { f = f * W * .8 / mw; c.font = 'italic 900 ' + f + 'px "Arial Black",Impact,sans-serif'; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = f * .22; c.strokeStyle = '#111'; c.strokeText(text, 5, 7); c.strokeStyle = col || '#e5322d'; c.lineWidth = f * .16; c.strokeText(text, 0, 0); c.fillStyle = '#fff'; c.fillText(text, 0, 0);
    if (subt) { var sf = Math.max(13, Math.min(W * .028, f * .34)); c.font = '800 ' + sf + 'px "IBM Plex Sans",Arial,sans-serif'; var sw = c.measureText(subt).width + sf; if (sw > W * .84) { sf = Math.max(9, sf * W * .84 / sw); c.font = '800 ' + sf + 'px "IBM Plex Sans",Arial,sans-serif'; } c.lineWidth = sf * .35; c.strokeStyle = '#111'; c.strokeText(subt, 0, f * .85); c.fillStyle = '#ffd34a'; c.fillText(subt, 0, f * .85); }
    c.restore();
  }
  /* shared cockpit parts: bezeled glass screens, round gauges, toggle banks, LEDs */
  function bezel(c, x, y, w, h) { c.fillStyle = LGx(c, x, y, x, y + h, [[0, '#3a4049'], [1, '#14171c']]); c.fillRect(x - 5, y - 5, w + 10, h + 10); c.strokeStyle = '#05070a'; c.lineWidth = 2; c.strokeRect(x - 5, y - 5, w + 10, h + 10); c.fillStyle = '#9aa3b2'; [[x - 3, y - 3], [x + w + 3, y - 3], [x - 3, y + h + 3], [x + w + 3, y + h + 3]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 1.6, 0, 6.283); c.fill(); }); }
  function glare(c, x, y, w, h) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(255,255,255,.09)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .55, y); c.lineTo(x + w * .25, y + h); c.lineTo(x, y + h); c.fill(); c.restore(); }
  function screen(c, x, y, w, h, kind, t, extra) {
    bezel(c, x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); var fs = Math.max(8, h * .11);
    if (kind === 'pfd') { var rl = (extra && extra.roll) || 0, pt = (extra && extra.pitch) || 0; c.fillStyle = '#05080e'; c.fillRect(x, y, w, h); c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rl); c.fillStyle = '#2a79c4'; c.fillRect(-w, -h * 2 + pt * h, w * 2, h * 2); c.fillStyle = '#7a5530'; c.fillRect(-w, pt * h, w * 2, h * 2); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w, pt * h); c.lineTo(w, pt * h); c.stroke(); for (var q = -3; q <= 3; q++) { if (!q) { continue; } var yy = pt * h + q * h * .14, ww = q % 2 ? w * .1 : w * .18; c.beginPath(); c.moveTo(-ww, yy); c.lineTo(ww, yy); c.stroke(); } c.restore(); c.strokeStyle = '#ffd34a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + w * .3, y + h / 2); c.lineTo(x + w * .45, y + h / 2); c.lineTo(x + w * .5, y + h / 2 + h * .06); c.lineTo(x + w * .55, y + h / 2); c.lineTo(x + w * .7, y + h / 2); c.stroke(); c.fillStyle = 'rgba(10,20,30,.85)'; c.fillRect(x, y, w * .13, h); c.fillRect(x + w * .87, y, w * .13, h); c.fillStyle = '#fff'; c.font = '700 ' + fs + 'px monospace'; c.textAlign = 'center'; c.fillText(String(Math.round(380 + Math.sin(t) * 12)), x + w * .065, y + h / 2 + fs * .35); c.fillText(String(Math.round(12000 - t * 900)), x + w * .935, y + h / 2 + fs * .35); }
    else if (kind === 'map') { c.fillStyle = '#04120c'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(60,255,140,.28)'; c.lineWidth = 1; for (var gx = 1; gx < 6; gx++) { c.beginPath(); c.moveTo(x + w * gx / 6, y); c.lineTo(x + w * gx / 6, y + h); c.stroke(); } for (var gy = 1; gy < 4; gy++) { c.beginPath(); c.moveTo(x, y + h * gy / 4); c.lineTo(x + w, y + h * gy / 4); c.stroke(); } c.beginPath(); c.arc(x + w / 2, y + h * .85, h * .75, 0, 6.283); c.stroke(); c.beginPath(); c.arc(x + w / 2, y + h * .85, h * .45, 0, 6.283); c.stroke(); var sa = -Math.PI / 2 + Math.sin(t * 1.6) * .9; c.fillStyle = 'rgba(60,255,140,.22)'; c.beginPath(); c.moveTo(x + w / 2, y + h * .85); c.arc(x + w / 2, y + h * .85, h * .75, sa - .3, sa + .02); c.fill(); c.strokeStyle = '#7dffb0'; c.beginPath(); c.moveTo(x + w / 2, y + h * .85); c.lineTo(x + w / 2 + Math.cos(sa) * h * .75, y + h * .85 + Math.sin(sa) * h * .75); c.stroke(); c.fillStyle = '#ff4d4d'; c.fillRect(x + w * .3, y + h * .3, 5, 5); c.fillRect(x + w * .66, y + h * .45, 5, 5); c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(x + w / 2, y + h * .8); c.lineTo(x + w / 2 - 4, y + h * .9); c.lineTo(x + w / 2 + 4, y + h * .9); c.fill(); c.fillStyle = '#7dffb0'; c.font = '700 ' + fs + 'px monospace'; c.textAlign = 'left'; c.fillText('RDR  A/A  40NM', x + 5, y + fs + 2); }
    else { c.fillStyle = '#05080e'; c.fillRect(x, y, w, h); var lab = ['FUEL', 'ENG L', 'ENG R', 'HYD']; for (var b = 0; b < 4; b++) { var by = y + 8 + b * (h - 12) / 4, v = .45 + .4 * Math.abs(Math.sin(t * .7 + b * 1.7)); c.fillStyle = '#9fd1ff'; c.font = '700 ' + Math.max(7, h * .085) + 'px monospace'; c.textAlign = 'left'; c.fillText(lab[b], x + 5, by + h * .07); c.fillStyle = '#1a2a3a'; c.fillRect(x + w * .3, by, w * .62, h * .07); c.fillStyle = b === 0 ? '#ffb020' : '#39ff88'; c.fillRect(x + w * .3, by, w * .62 * v, h * .07); } }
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
  function cockpit(c, W, H, T, dive, roll) {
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
    screen(c, W * .12, H * .79, W * .22, H * .15, 'map', T); screen(c, W * .66, H * .79, W * .22, H * .15, 'pfd', T, { roll: roll * .8, pitch: dive * .35 });
    screen(c, W * .37, H * .795, W * .26, H * .052, 'eng', T);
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
  function speedLines(c, W, H, T, a) {
    if (a <= 0) { return; } c.save(); c.translate(W / 2, H / 2); c.strokeStyle = 'rgba(255,255,255,' + (.55 * a) + ')'; c.lineWidth = 2;
    LINES.forEach(function (l, i) { var u = (l[1] + T * (1.4 + i % 3 * .3)) % 1, r0 = (.12 + u * .95) * W * .6, r1 = r0 + (.04 + u * .35) * W * .4; c.beginPath(); c.moveTo(Math.cos(l[0]) * r0, Math.sin(l[0]) * r0 * .7); c.lineTo(Math.cos(l[0]) * r1, Math.sin(l[0]) * r1 * .7); c.stroke(); }); c.restore();
  }

  function mix(a, b, x) { return 'rgb(' + a.map(function (v, i) { return Math.round(lerp(v, b[i], x)); }).join(',') + ')'; }
  function flash(c, W, H, T, tc, dur, col) { var u = 1 - Math.abs(T - tc) / dur; if (u > 0) { c.fillStyle = (col || 'rgba(255,255,255,') + Math.min(1, u * 1.2) + ')'; c.fillRect(0, 0, W, H); } }
  function LGx(c, x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function (q) { g.addColorStop(q[0], q[1]); }); return g; }
  /* a twin-engine fighter seen from behind and above: shaded wings and tailplanes with panel lines, twin canted fins, canopy, detailed nozzles and afterburner glow */
  function jet(c, x, y, s, rot, fire) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    [-1, 1].forEach(function (sd) {
      c.fillStyle = LGx(c, 0, 0, sd * 130, 0, [[0, '#8e97a6'], [.5, '#606a7a'], [1, '#3e4654']]); c.strokeStyle = '#242a35'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sd * 14, 4); c.lineTo(sd * 128, 22); c.lineTo(sd * 114, 36); c.lineTo(sd * 14, 28); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(20,24,32,.5)'; c.lineWidth = .8; for (var r = 1; r < 5; r++) { c.beginPath(); c.moveTo(sd * (14 + r * 5), 5 + r * 5); c.lineTo(sd * (14 + r * 22), 27 + r * 1.5); c.stroke(); } c.beginPath(); c.moveTo(sd * 70, 14); c.lineTo(sd * 66, 33); c.stroke();
      c.strokeStyle = 'rgba(235,240,248,.55)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sd * 14, 4); c.lineTo(sd * 128, 22); c.stroke();
      c.fillStyle = sd < 0 ? '#ff3b30' : '#3bff7a'; c.beginPath(); c.arc(sd * 127, 22, 2.6, 0, 6.283); c.fill(); c.fillStyle = sd < 0 ? 'rgba(255,59,48,.35)' : 'rgba(59,255,122,.35)'; c.beginPath(); c.arc(sd * 127, 22, 7, 0, 6.283); c.fill();
      c.fillStyle = '#d9dde4'; c.fillRect(sd * 124 - 3, 20, 6, 22); c.fillStyle = '#c4161c'; c.fillRect(sd * 124 - 3, 30, 6, 3);
      c.fillStyle = LGx(c, 0, 0, sd * 60, 0, [[0, '#7c8696'], [1, '#434b59']]); c.strokeStyle = '#242a35'; c.beginPath(); c.moveTo(sd * 16, 14); c.lineTo(sd * 62, 26); c.lineTo(sd * 52, 36); c.lineTo(sd * 16, 30); c.closePath(); c.fill(); c.stroke();
    });
    c.fillStyle = LGx(c, 0, -10, 0, 34, [[0, '#a3acba'], [.45, '#6c7686'], [1, '#2f3643']]); c.strokeStyle = '#222833'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-26, 20); c.quadraticCurveTo(-28, -2, -10, -8); c.lineTo(10, -8); c.quadraticCurveTo(28, -2, 26, 20); c.quadraticCurveTo(0, 34, -26, 20); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(15,20,28,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -8); c.lineTo(0, 28); c.stroke(); for (var pl = 0; pl < 3; pl++) { c.beginPath(); c.moveTo(-22, 2 + pl * 8); c.lineTo(22, 2 + pl * 8); c.stroke(); }
    [-1, 1].forEach(function (sd) { c.fillStyle = LGx(c, sd * 8, 0, sd * 34, -50, [[0, '#8892a2'], [1, '#4b5362']]); c.strokeStyle = '#222833'; c.lineWidth = 1; c.beginPath(); c.moveTo(sd * 8, 4); c.lineTo(sd * 34, -52); c.lineTo(sd * 24, -54); c.lineTo(sd * 4, 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#c4161c'; c.beginPath(); c.arc(sd * 21, -30, 4.5, 0, 6.283); c.fill(); c.fillStyle = '#f2f2f2'; c.beginPath(); c.arc(sd * 21, -30, 2, 0, 6.283); c.fill(); });
    c.fillStyle = LGx(c, -10, -16, 10, 0, [[0, '#cfe6f4'], [.5, '#4f7390'], [1, '#1b2a38']]); c.strokeStyle = '#1b222c'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -2, 11, 9, 0, Math.PI, 0); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-3, -6, 4, 2, -.4, 0, 6.283); c.fill();
    [-12, 12].forEach(function (nx) {
      var g = c.createRadialGradient(nx, 16, 0, nx, 16, fire ? 34 : 26); g.addColorStop(0, fire ? 'rgba(255,255,230,.95)' : 'rgba(255,240,200,.85)'); g.addColorStop(.3, fire ? 'rgba(255,170,60,.7)' : 'rgba(255,150,50,.55)'); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(nx, 16, fire ? 34 : 26, 0, 6.283); c.fill();
      c.fillStyle = '#2a2f39'; c.strokeStyle = '#11141a'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(nx, 16, 11, 11, 0, 0, 6.283); c.fill(); c.stroke(); c.fillStyle = '#ffe8b0'; c.beginPath(); c.ellipse(nx, 16, 7.5, 7.5, 0, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(80,40,10,.7)'; c.lineWidth = 1; for (var pt = 0; pt < 8; pt++) { c.beginPath(); c.moveTo(nx, 16); c.lineTo(nx + Math.cos(pt * .785) * 10, 16 + Math.sin(pt * .785) * 10); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(nx, 16, 3, 0, 6.283); c.fill();
    });
    c.restore();
  }
  function boom(c, x, y, r, u) {
    if (u <= 0 || u >= 1) { return; } c.save(); c.globalAlpha = 1 - u * .85; for (var i = 0; i < 9; i++) { var a = i * .7, d = u * r * (.4 + (i % 3) * .3), g = c.createRadialGradient(x + Math.cos(a) * d, y + Math.sin(a) * d, 0, x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.35 - u * .12)); g.addColorStop(0, '#fff6c0'); g.addColorStop(.35, '#ffb020'); g.addColorStop(.7, '#e5322d'); g.addColorStop(1, 'rgba(60,20,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.35 - u * .12), 0, 6.283); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,' + (1 - u) + ')'; c.lineWidth = 6 * (1 - u); c.beginPath(); c.arc(x, y, u * r * 1.5, 0, 6.283); c.stroke(); c.restore();
  }
  /* S1 (0-7.4): dogfight. Shoot down the enemy jet and follow it down to the sea */
  function dog(c, W, H, T) {
    var d = ease((T - 3.4) / 3.0), hy = H * (.46 - .8 * d) + Math.sin(T * 2) * 3, roll = Math.sin(T * 1.1) * .18 + (T > 3.4 ? Math.sin((T - 3.4) * 2.5) * .1 : 0);
    c.save(); c.translate(W / 2, H / 2); c.rotate(roll); c.translate(-W / 2, -H / 2);
    sky(c, W, H, hy, '#1d6fd1', '#bfe4ff'); var sg = c.createRadialGradient(W * .75, hy - H * .3, 0, W * .75, hy - H * .3, H * .5); sg.addColorStop(0, 'rgba(255,248,200,.95)'); sg.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = sg; c.fillRect(-W, -H, 3 * W, 3 * H);
    ocean(c, W, H, hy, T, '#062f66', '#2aa7c9', 1.4 + d * 3); clouds(c, W, H, hy, T, .25 + d * .3);
    var jx, jy, js, jr = 0, k = T - 3.4;
    if (T < 3.4) { jx = W / 2 + Math.sin(T * .9) * W * .12; jy = H * .3 + Math.cos(T * 1.3) * H * .035; js = H * .0016 * (1 + T * .04); } else { var f = ease(k / 3.4); jx = W / 2 + Math.sin(3.4 * .9) * W * .12 * (1 - f) + k * 6; jy = lerp(H * .3, H * .52, f); js = H * .0016 * lerp(1.15, .22, f); jr = k * 4.2; }
    if (T >= 3.4) { for (var i = 16; i > 0; i--) { var tx = jx - i * 9 * (1 - k * .02) - Math.sin(i + k * 3) * 6, ty = jy - i * H * .028, r = (6 + i * 3.4) * js * 500; c.fillStyle = 'rgba(' + (i < 4 ? '255,140,40' : '40,40,44') + ',' + Math.max(0, .5 - i * .028) + ')'; c.beginPath(); c.arc(tx, ty, Math.min(r, 70), 0, 6.283); c.fill(); } }
    if (T < 3.7 || T > 3.4) { jet(c, jx, jy, js, jr, T > 3.4); }
    if (T > 3.4 && T < 5.2) { var g = c.createRadialGradient(jx, jy, 0, jx, jy, 80 * js * 400); g.addColorStop(0, 'rgba(255,200,80,' + (.7 - k * .2) + ')'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(jx, jy, 80 * js * 400, 0, 6.283); c.fill(); }
    boom(c, jx, jy, H * .22, (T - 3.35) / .9);
    c.restore();
    if (T > 2.6 && T < 3.4) { var u = (T - 2.6) / .8, mx = lerp(W / 2, jx, u), my = lerp(H * .88, jy, u); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5 * (1 - u * .6); c.beginPath(); c.moveTo(lerp(W / 2, mx, .0) + (W / 2 - mx) * 0, H * .88); c.lineTo(mx, my); c.stroke(); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(mx, my, 8, 0, 6.283); c.fill(); }
    if (T > 3.35 && T < 3.6) { c.fillStyle = 'rgba(255,255,255,' + (1 - (T - 3.35) / .25) * .85 + ')'; c.fillRect(0, 0, W, H); }
    speedLines(c, W, H, T, d); cockpit(c, W, H, T, d, roll);
    if (T < 3.4) { var lk = cl((T - 1.2) / .5, 0, 1), bx = jx, by = jy + (H * 0), bs = H * .13 * (1.6 - lk * .6); c.strokeStyle = 'rgba(255,60,60,' + lk + ')'; c.lineWidth = 3; c.strokeRect(bx - bs, by - bs * .7, bs * 2, bs * 1.4); c.fillStyle = 'rgba(255,60,60,' + lk + ')'; c.font = '700 ' + Math.max(12, H * .028) + 'px monospace'; c.textAlign = 'center'; c.fillText(T < 2.5 ? 'LOCKING' : 'LOCKED', bx, by - bs * .8); }
  }
  /* S2 (7.2-15.2): underwater. Pass the enemy sub, fire a torpedo; the enemy floats up and we follow it out */
  function LG(c, x0, y0, x1, y1, st) { var g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(function (q) { g.addColorStop(q[0], q[1]); }); return g; }
  var TT = 0;
  /* a submarine seen side on: nose leads to the left; shaded hull, anti-fouling paint, plates and rivets, sail with portholes and periscope, shrouded propeller */
  function sub(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); var t = TT;
    for (var b = 0; b < 10; b++) { var bx = 292 + ((b * 41 + t * 80) % 190), by = Math.sin(b * 2.1 + t * 3) * 16; c.strokeStyle = 'rgba(255,255,255,' + Math.max(0, .55 - (bx - 292) / 330) + ')'; c.lineWidth = 1.5; c.beginPath(); c.arc(bx, by, 2.5 + (b % 3) * 2, 0, 6.283); c.stroke(); }
    c.fillStyle = '#1f2631'; c.beginPath(); c.moveTo(205, -40); c.quadraticCurveTo(236, -78, 270, -74); c.quadraticCurveTo(282, -70, 276, -56); c.quadraticCurveTo(262, -30, 252, -12); c.closePath(); c.fill(); c.beginPath(); c.moveTo(205, 40); c.quadraticCurveTo(236, 72, 266, 68); c.quadraticCurveTo(276, 62, 270, 50); c.quadraticCurveTo(260, 28, 252, 12); c.closePath(); c.fill();
    function hull() { c.beginPath(); c.moveTo(-252, 0); c.bezierCurveTo(-252, -46, -176, -56, -60, -56); c.lineTo(150, -52); c.bezierCurveTo(216, -48, 258, -17, 276, -3); c.lineTo(276, 3); c.bezierCurveTo(258, 17, 216, 48, 150, 52); c.lineTo(-60, 56); c.bezierCurveTo(-176, 56, -252, 46, -252, 0); c.closePath(); }
    hull(); c.fillStyle = LG(c, 0, -56, 0, 56, [[0, '#7d8ea4'], [.22, '#566478'], [.5, '#38424f'], [.78, '#1f2631'], [1, '#12161d']]); c.fill();
    c.save(); hull(); c.clip();
    c.fillStyle = LG(c, 0, 10, 0, 34, [[0, 'rgba(84,28,32,0)'], [.35, 'rgba(84,28,32,.88)'], [1, 'rgba(60,20,24,.95)']]); c.fillRect(-260, 10, 540, 60);
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (var sx2 = -220; sx2 < 270; sx2 += 34) { c.beginPath(); c.moveTo(sx2, -56); c.lineTo(sx2 + 2, 56); c.stroke(); } c.beginPath(); c.moveTo(-252, -16); c.lineTo(276, -16); c.moveTo(-252, 12); c.lineTo(276, 12); c.stroke();
    c.fillStyle = 'rgba(200,215,230,.35)'; for (var rx = -218; rx < 270; rx += 34) { for (var ry = -36; ry < 12; ry += 16) { c.beginPath(); c.arc(rx + 3, ry, .9, 0, 6.283); c.fill(); } }
    c.fillStyle = LG(c, 0, -56, 0, -8, [[0, 'rgba(150,215,240,.5)'], [1, 'rgba(150,215,240,0)']]); c.fillRect(-260, -58, 540, 52);
    c.strokeStyle = 'rgba(225,238,250,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-200, -44); c.lineTo(190, -42); c.stroke();
    c.fillStyle = 'rgba(8,70,110,.16)'; c.fillRect(-260, -60, 540, 120); c.restore();
    c.fillStyle = 'rgba(220,235,245,.4)'; c.beginPath(); c.ellipse(-238, -4, 12, 20, 0, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(-44, -52); c.lineTo(-38, -98); c.quadraticCurveTo(-34, -110, -18, -110); c.lineTo(48, -110); c.quadraticCurveTo(64, -110, 68, -96); c.lineTo(82, -50); c.closePath(); c.fillStyle = LG(c, 0, -110, 0, -50, [[0, '#6e7f96'], [1, '#2f3947']]); c.fill(); c.strokeStyle = '#1c232e'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#ffd678'; for (var pw = 0; pw < 4; pw++) { c.beginPath(); c.arc(-18 + pw * 22, -88, 4, 0, 6.283); c.fill(); c.fillStyle = 'rgba(255,214,120,.25)'; c.beginPath(); c.arc(-18 + pw * 22, -88, 9, 0, 6.283); c.fill(); c.fillStyle = '#ffd678'; }
    c.strokeStyle = '#27303d'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, -110); c.lineTo(8, -142); c.lineTo(20, -142); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(34, -110); c.lineTo(34, -130); c.stroke();
    c.strokeStyle = '#161b24'; c.lineWidth = 4; c.beginPath(); c.ellipse(284, 0, 7, 26, 0, 0, 6.283); c.stroke(); c.save(); c.translate(284, 0); c.rotate(t * 14); c.fillStyle = '#10141b'; for (var bl = 0; bl < 5; bl++) { c.rotate(1.2566); c.beginPath(); c.ellipse(0, -14, 3.2, 12, 0, 0, 6.283); c.fill(); } c.restore();
    c.restore();
  }
  function under(c, W, H, T) {
    TT = T;
    var k = T - 7.2, surf = ease((k - 4.8) / 3), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([40, 150, 190], [90, 200, 230], surf)); g.addColorStop(1, mix([2, 18, 50], [10, 90, 140], surf)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,' + (.08 + surf * .1) + ')'; for (var i = 0; i < 7; i++) { var x = W * (i * .17 - .05) + Math.sin(T * .6 + i) * 30; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 70, 0); c.lineTo(x + 230, H); c.lineTo(x + 90, H); c.fill(); }
    var up = k > 4.8 ? 1 : 0; SPARK.forEach(function (q, i) { var y = ((q[1] + (up ? 1 : -.2) * T * .2 * (.5 + q[0])) % 1 + 1) % 1; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(q[0] * W, y * H, 2, 2); });
    BUB.forEach(function (b, i) { var y = H - ((b[0] + T * (.12 + b[2] * .2)) % 1) * H, x = b[1] * W + Math.sin(T * 2 + i) * 8; c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 3 + b[2] * 9, 0, 6.283); c.stroke(); });
    if (k < 2.8) { var a = 1 - k / 2.8; jet(c, W / 2 + Math.sin(k * 2) * 20, H * (.3 + k * .12), H * .0016 * (1.1 - k * .15), k * 2.5, false); c.globalAlpha = 1; c.fillStyle = 'rgba(8,60,100,' + (k / 2.8 * .9) + ')'; c.fillRect(0, 0, W, H * .0); }
    var sx = lerp(W * 1.45, -W * .55, ease((k - 1.6) / 3.2)), sy = H * .46 + Math.sin(T) * 6, tp = k > 4.4;
    if (k > 1.6 && !tp) { sub(c, sx, sy, W / 900 * 1.6); }
    if (k > 3.3 && k < 4.4) { var u = ease((k - 3.3) / 1.1), ex = lerp(W * 1.45, -W * .55, ease((4.4 - 1.6) / 3.2)) + 200 * (W / 900 * 1.6), x0 = W / 2, y0 = H * .95, tx = lerp(x0, ex, u), ty = lerp(y0, sy, u), an = Math.atan2(sy - y0, ex - x0), ts = H / 520 * 1.3;
      for (var tb = 0; tb < 16; tb++) { var tu = u - tb * .022; if (tu < 0) { break; } c.fillStyle = 'rgba(255,255,255,' + Math.max(0, .5 - tb * .03) + ')'; c.beginPath(); c.arc(lerp(x0, ex, tu) + Math.sin(tb * 2.3) * 4, lerp(y0, sy, tu) + Math.cos(tb * 1.7) * 4, (2 + tb * .7) * ts, 0, 6.283); c.fill(); }
      c.save(); c.translate(tx, ty); c.rotate(an); c.scale(ts, ts); c.fillStyle = LG(c, 0, -7, 0, 7, [[0, '#dfe5ee'], [.5, '#8d96a4'], [1, '#444b57']]); c.beginPath(); c.moveTo(-42, -7); c.lineTo(28, -7); c.quadraticCurveTo(50, -7, 50, 0); c.quadraticCurveTo(50, 7, 28, 7); c.lineTo(-42, 7); c.closePath(); c.fill(); c.strokeStyle = '#2f343d'; c.lineWidth = .8; c.stroke(); c.fillStyle = '#d6a21e'; c.fillRect(8, -7, 4, 14); c.fillStyle = '#2b3039'; c.fillRect(-46, -3, 5, 6); c.beginPath(); c.moveTo(-40, -7); c.lineTo(-46, -13); c.lineTo(-30, -7); c.moveTo(-40, 7); c.lineTo(-46, 13); c.lineTo(-30, 7); c.fill(); c.restore(); }
    if (tp) { var e = (k - 4.4) / 1.4; boom(c, lerp(W * .1, W * .1, 0) + W * .25, sy, H * .5, e); if (e < .3) { c.fillStyle = 'rgba(255,255,255,' + (.7 - e * 2.2) + ')'; c.fillRect(0, 0, W, H); } }
    if (k > 4.8) { var pu = ease((k - 4.8) / 2.9), py = lerp(H * .6, H * .28, pu); c.save(); c.translate(W / 2 + Math.sin(k * 3) * 12, py); c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(0, 0, 44, 62, 0, 0, 6.283); c.fill(); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(0, -14, 14, 0, 6.283); c.fill(); c.strokeStyle = '#7a3a10'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#d62828'; c.fillRect(-44, 14, 88, 10); c.restore(); }
    var vg = c.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95); vg.addColorStop(0, 'rgba(0,20,40,0)'); vg.addColorStop(1, 'rgba(0,20,40,.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    if (k > 7.2) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, (k - 7.2) / .6) + ')'; c.fillRect(0, 0, W, H); }
  }
  /* S3 (15-23.6): hot-air balloon over the seven ancient wonders */
  var WN = ['Great Pyramid of Giza', 'Hanging Gardens of Babylon', 'Temple of Artemis', 'Statue of Zeus', 'Mausoleum at Halicarnassus', 'Colossus of Rhodes', 'Lighthouse of Alexandria'];
  /* the seven wonders, drawn with side lighting, stone courses, fluting, patina, water and atmosphere. Baseline y=0, up is negative, about +-190 wide and up to 210 tall. */
  function rect3(c, x, y, w, h, g) { c.fillStyle = g; c.fillRect(x, y, w, h); }
  function courses(c, x0, x1, y0, y1, n, a) { c.save(); c.strokeStyle = 'rgba(70,45,15,' + a + ')'; c.lineWidth = .8; for (var q = 1; q < n; q++) { var yy = y0 + (y1 - y0) * q / n; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke(); } c.restore(); }
  function column(c, x, y, w, h, light) {
    c.fillStyle = LGx(c, x, 0, x + w, 0, [[0, light ? '#fff8e8' : '#efe6cf'], [.35, light ? '#eadfc2' : '#d9cba6'], [1, light ? '#a89670' : '#8e7c58']]); c.fillRect(x, y - h, w, h);
    c.strokeStyle = 'rgba(90,70,40,.35)'; c.lineWidth = .7; for (var f = 1; f < 4; f++) { c.beginPath(); c.moveTo(x + w * f / 4, y - h); c.lineTo(x + w * f / 4, y); c.stroke(); }
    c.fillStyle = '#e4d8b8'; c.fillRect(x - 2, y - h - 4, w + 4, 4); c.fillRect(x - 2, y - 3, w + 4, 3); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x + w * .7, y - h, w * .3, h);
  }
  function palm(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#6b4a2a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, -14, 1, -26); c.stroke(); c.strokeStyle = '#3f8a3a'; c.lineWidth = 2; for (var a = -2; a <= 2; a++) { c.beginPath(); c.moveTo(1, -26); c.quadraticCurveTo(1 + a * 9, -34 + Math.abs(a) * 3, 1 + a * 14, -22 + Math.abs(a) * 6); c.stroke(); } c.restore(); }
  function bush(c, x, y, r, col) { var g = c.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); }
  function wonder(c, i) {
    var hz = c.createLinearGradient(0, -230, 0, 10);
    if (i === 0) {
      c.fillStyle = LGx(c, 0, -120, 0, 0, [[0, 'rgba(230,215,185,.55)'], [1, 'rgba(210,180,130,.9)']]); c.beginPath(); c.moveTo(60, 0); c.lineTo(138, -86); c.lineTo(190, 0); c.fill();
      c.fillStyle = LGx(c, 90, 0, 190, 0, [[0, '#c9a46a'], [1, '#8a6a3c']]); c.beginPath(); c.moveTo(100, 0); c.lineTo(150, -52); c.lineTo(196, 0); c.fill();
      c.fillStyle = LGx(c, -190, 0, -100, 0, [[0, '#a98852'], [1, '#d6b57a']]); c.beginPath(); c.moveTo(-190, 0); c.lineTo(-146, -50); c.lineTo(-96, 0); c.fill();
      c.fillStyle = LGx(c, -118, 0, 0, 0, [[0, '#f5dc9c'], [.6, '#e0b968'], [1, '#c79c4e']]); c.beginPath(); c.moveTo(-118, 0); c.lineTo(0, -156); c.lineTo(14, 0); c.fill();
      c.fillStyle = LGx(c, 0, 0, 122, 0, [[0, '#a8773a'], [1, '#6e4a22']]); c.beginPath(); c.moveTo(0, -156); c.lineTo(122, 0); c.lineTo(10, 0); c.fill();
      c.save(); c.beginPath(); c.moveTo(-118, 0); c.lineTo(0, -156); c.lineTo(14, 0); c.clip(); courses(c, -130, 20, -156, 0, 34, .28); c.restore();
      c.save(); c.beginPath(); c.moveTo(0, -156); c.lineTo(122, 0); c.lineTo(10, 0); c.clip(); courses(c, 0, 130, -156, 0, 34, .35); c.restore();
      c.strokeStyle = 'rgba(255,245,210,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -156); c.lineTo(10, 0); c.stroke(); c.fillStyle = '#fff3c4'; c.beginPath(); c.moveTo(-5, -148); c.lineTo(0, -158); c.lineTo(5, -148); c.fill();
      var hh = c.createLinearGradient(0, -40, 0, 8); hh.addColorStop(0, 'rgba(236,200,130,0)'); hh.addColorStop(1, 'rgba(236,200,130,.55)'); c.fillStyle = hh; c.fillRect(-200, -40, 400, 48);
      c.fillStyle = LGx(c, 0, -12, 0, 8, [[0, '#e4c37e'], [1, '#c39a58']]); c.beginPath(); c.moveTo(-200, 4); c.quadraticCurveTo(-120, -14, -30, -2); c.quadraticCurveTo(80, -10, 200, 2); c.lineTo(200, 10); c.lineTo(-200, 10); c.fill();
      c.fillStyle = 'rgba(80,50,15,.25)'; c.beginPath(); c.moveTo(14, 0); c.lineTo(176, 0); c.lineTo(190, 8); c.lineTo(10, 8); c.fill();
    } else if (i === 1) {
      var tiers = [[-98, 98, 52], [-84, 84, 50], [-68, 68, 48], [-50, 50, 44]], yb = 0, t;
      for (t = 0; t < 4; t++) {
        var T0 = tiers[t], h = T0[2] * .62; c.fillStyle = LGx(c, T0[0], 0, T0[1], 0, [[0, '#ddc9a0'], [.55, '#bba377'], [1, '#85704c']]); c.fillRect(T0[0], yb - h, T0[1] - T0[0], h);
        courses(c, T0[0], T0[1], yb - h, yb, 3, .3); c.fillStyle = 'rgba(40,25,10,.55)'; for (var ar = T0[0] + 10; ar < T0[1] - 12; ar += 18) { c.beginPath(); c.moveTo(ar, yb - 2); c.lineTo(ar, yb - h * .55); c.quadraticCurveTo(ar + 5, yb - h * .85, ar + 10, yb - h * .55); c.lineTo(ar + 10, yb - 2); c.fill(); }
        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(T0[1] - 22, yb - h, 22, h); c.fillStyle = LGx(c, 0, yb - h - 5, 0, yb - h + 3, [[0, '#3f9a45'], [1, '#2a6e32']]); c.fillRect(T0[0] - 3, yb - h - 4, T0[1] - T0[0] + 6, 7);
        for (var b = T0[0]; b < T0[1]; b += 9) { bush(c, b + 4, yb - h - 4 + (b % 3), 7 + (b % 4), ['#79c25a', '#2f7a34']); }
        c.strokeStyle = '#2f7f36'; c.lineWidth = 1.4; for (var v = T0[0] + 6; v < T0[1]; v += 11) { var vl = 8 + ((v * 7) % 14); c.beginPath(); c.moveTo(v, yb - h + 2); c.quadraticCurveTo(v + 3, yb - h + vl * .5, v - 1, yb - h + vl); c.stroke(); }
        yb -= h;
      }
      var wf = c.createLinearGradient(0, -60, 0, 0); wf.addColorStop(0, 'rgba(240,250,255,.95)'); wf.addColorStop(1, 'rgba(120,190,230,.7)'); c.fillStyle = wf; c.fillRect(-6, -84, 8, 80); c.fillStyle = 'rgba(210,235,250,.8)'; c.beginPath(); c.ellipse(-2, -2, 22, 5, 0, 0, 6.283); c.fill();
      palm(c, -34, yb + 4, 1.1); palm(c, 30, yb + 4, 1.3); palm(c, 4, yb + 2, 1); c.fillStyle = 'rgba(40,30,10,.22)'; c.beginPath(); c.ellipse(50, 3, 120, 8, 0, 0, 6.283); c.fill();
    } else if (i === 2) {
      for (var st = 0; st < 3; st++) { c.fillStyle = LGx(c, 0, -st * 6 - 6, 0, -st * 6, [[0, '#f1e9d3'], [1, '#c9bb97']]); c.fillRect(-150 + st * 8, -st * 6 - 6, 300 - st * 16, 6); }
      var base = -18, ch = 92, x;
      c.fillStyle = '#2a2018'; c.fillRect(-112, base - ch, 224, ch);
      for (x = -118; x <= 104; x += 24) { column(c, x, base, 14, ch, x < 0); }
      c.fillStyle = LGx(c, 0, -122, 0, -108, [[0, '#f3ecd8'], [1, '#c9bb97']]); c.fillRect(-124, base - ch - 12, 248, 12);
      c.fillStyle = '#e6dbbd'; c.fillRect(-124, base - ch - 22, 248, 10); c.fillStyle = 'rgba(150,110,60,.5)'; for (var fz = -118; fz < 118; fz += 8) { c.fillRect(fz, base - ch - 20, 4, 6); }
      c.fillStyle = LGx(c, -130, 0, 130, 0, [[0, '#f4ecd8'], [.6, '#dccfae'], [1, '#a8976f']]); c.beginPath(); c.moveTo(-132, base - ch - 22); c.lineTo(0, base - ch - 62); c.lineTo(132, base - ch - 22); c.closePath(); c.fill();
      c.fillStyle = 'rgba(100,75,40,.22)'; c.beginPath(); c.moveTo(-100, base - ch - 26); c.lineTo(0, base - ch - 54); c.lineTo(100, base - ch - 26); c.fill();
      c.fillStyle = LGx(c, 0, 0, 0, 1, [[0, '#b5593a'], [1, '#8a3d25']]); c.beginPath(); c.moveTo(-136, base - ch - 20); c.lineTo(0, base - ch - 66); c.lineTo(136, base - ch - 20); c.lineTo(136, base - ch - 24); c.lineTo(0, base - ch - 71); c.lineTo(-136, base - ch - 24); c.fill();
      c.fillStyle = 'rgba(40,30,15,.2)'; c.beginPath(); c.ellipse(56, 3, 130, 7, 0, 0, 6.283); c.fill();
    } else if (i === 3) {
      c.fillStyle = '#2b1f16'; c.fillRect(-120, -190, 240, 190); c.fillStyle = LGx(c, 0, -190, 0, 0, [[0, '#4a3524'], [1, '#1d140d']]); c.fillRect(-112, -182, 224, 176);
      var lg = c.createRadialGradient(0, -120, 8, 0, -120, 150); lg.addColorStop(0, 'rgba(255,225,150,.55)'); lg.addColorStop(1, 'rgba(255,225,150,0)'); c.fillStyle = lg; c.fillRect(-120, -190, 240, 190);
      [-104, 84].forEach(function (cx) { column(c, cx, 0, 20, 190, cx < 0); });
      c.fillStyle = LGx(c, -50, 0, 50, 0, [[0, '#4b2f17'], [.5, '#7a4d26'], [1, '#3a2210']]); c.fillRect(-52, -108, 104, 108); c.fillStyle = '#d4a93a'; c.fillRect(-52, -110, 104, 4); c.fillRect(-52, -4, 104, 4); c.fillRect(-50, -104, 8, 100); c.fillRect(42, -104, 8, 100);
      c.fillStyle = LGx(c, -34, 0, 34, 0, [[0, '#f6e6c8'], [.5, '#e3c9a0'], [1, '#a98a63']]); c.beginPath(); c.moveTo(-30, -88); c.lineTo(30, -88); c.lineTo(26, -150); c.lineTo(-26, -150); c.fill();
      c.beginPath(); c.arc(0, -168, 20, 0, 6.283); c.fillStyle = LGx(c, -20, 0, 20, 0, [[0, '#f9ecd2'], [1, '#c9a67a']]); c.fill();
      c.fillStyle = '#3a2412'; c.beginPath(); c.moveTo(-22, -176); c.quadraticCurveTo(0, -204, 22, -176); c.lineTo(24, -160); c.quadraticCurveTo(0, -150, -24, -160); c.fill(); c.fillStyle = '#d9b445'; c.fillRect(-22, -182, 44, 4);
      c.fillStyle = LGx(c, -50, -100, 50, -60, [[0, '#f0c850'], [.5, '#c79a28'], [1, '#8a6414']]); c.beginPath(); c.moveTo(-34, -112); c.lineTo(34, -112); c.lineTo(48, -70); c.lineTo(-48, -70); c.fill(); c.fillStyle = 'rgba(255,240,180,.4)'; c.fillRect(-30, -110, 10, 38);
      c.strokeStyle = '#d4a93a'; c.lineWidth = 3; c.beginPath(); c.moveTo(66, -4); c.lineTo(66, -150); c.stroke(); c.fillStyle = '#f0c850'; c.beginPath(); c.arc(66, -152, 5, 0, 6.283); c.fill();
      c.fillStyle = '#f6e6c8'; c.beginPath(); c.moveTo(34, -130); c.lineTo(58, -122); c.lineTo(34, -118); c.fill(); c.fillStyle = '#c9a96a'; c.fillRect(-124, -6, 248, 6);
    } else if (i === 4) {
      c.fillStyle = LGx(c, 0, 0, 0, 1, [[0, '#e9dfc4'], [1, '#c3b38a']]); for (var s2 = 0; s2 < 3; s2++) { c.fillRect(-126 + s2 * 6, -s2 * 6 - 6, 252 - s2 * 12, 6); }
      c.fillStyle = LGx(c, -110, 0, 110, 0, [[0, '#f6efdc'], [.55, '#dccfae'], [1, '#9c8a62']]); c.fillRect(-108, -60, 216, 42);
      c.fillStyle = '#c9b88a'; c.fillRect(-108, -44, 216, 6); c.fillStyle = 'rgba(70,50,25,.3)'; for (var rl = -100; rl < 100; rl += 9) { c.fillRect(rl, -58, 5, 10); c.fillRect(rl + 3, -38, 4, 8); }
      for (x = -102; x <= 92; x += 20) { column(c, x, -18, 11, 40, x < 0); }
      c.fillStyle = LGx(c, 0, -98, 0, -76, [[0, '#f4ecd6'], [1, '#c9bb97']]); c.fillRect(-114, -86, 228, 26);
      var rw = 100; for (var tt = 0; tt < 8; tt++) { var xw = rw - tt * 11; c.fillStyle = LGx(c, -xw, 0, xw, 0, [[0, '#c46a45'], [.5, '#a9502f'], [1, '#7a321a']]); c.fillRect(-xw, -86 - (tt + 1) * 8, xw * 2, 8); c.fillStyle = 'rgba(255,230,190,.25)'; c.fillRect(-xw, -86 - (tt + 1) * 8, xw * 2, 1.5); }
      c.fillStyle = LGx(c, -22, -160, 22, -150, [[0, '#f4d36a'], [1, '#a37a1c']]); c.fillRect(-20, -168, 40, 14); c.beginPath(); c.moveTo(-20, -168); c.lineTo(20, -168); c.lineTo(14, -176); c.lineTo(-14, -176); c.fill();
      c.fillStyle = '#e0b43c'; [-15, -5, 5, 15].forEach(function (hx) { c.beginPath(); c.ellipse(hx, -184, 3.6, 7, .2, 0, 6.283); c.fill(); c.fillRect(hx - 1, -178, 2, 10); }); c.fillStyle = '#c99a28'; c.fillRect(-24, -176, 48, 3);
      c.fillStyle = 'rgba(40,30,15,.2)'; c.beginPath(); c.ellipse(60, 3, 140, 7, 0, 0, 6.283); c.fill();
    } else if (i === 5) {
      c.fillStyle = LGx(c, 0, -14, 0, 8, [[0, '#4aa4cc'], [1, '#1a6a96']]); c.fillRect(-196, -12, 392, 20);
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; for (var wv = 0; wv < 14; wv++) { c.beginPath(); c.moveTo(-190 + wv * 28, -6 + (wv % 3) * 4); c.quadraticCurveTo(-182 + wv * 28, -9 + (wv % 3) * 4, -172 + wv * 28, -6 + (wv % 3) * 4); c.stroke(); }
      [-1, 1].forEach(function (sd) {
        c.fillStyle = LGx(c, sd * 60 - 26, 0, sd * 60 + 26, 0, [[0, '#cdbf9c'], [1, '#8a7b58']]); c.fillRect(sd * 62 - 28, -34, 56, 30); courses(c, sd * 62 - 28, sd * 62 + 28, -34, -4, 3, .3); c.fillStyle = '#bfae86'; c.fillRect(sd * 62 - 32, -38, 64, 6);
        var bg = LGx(c, sd * 62 - 22, 0, sd * 62 + 22, 0, [[0, '#cf9a52'], [.4, '#b87a36'], [1, '#6a8a62']]); c.fillStyle = bg; c.beginPath(); c.moveTo(sd * 62 - 22, -38); c.lineTo(sd * 30 - 14, -108); c.lineTo(sd * 30 + 16, -108); c.lineTo(sd * 62 + 22, -38); c.fill();
      });
      c.fillStyle = LGx(c, -50, 0, 50, 0, [[0, '#dca45a'], [.4, '#b87a36'], [1, '#5a7a58']]); c.beginPath(); c.moveTo(-34, -108); c.lineTo(34, -108); c.lineTo(30, -150); c.lineTo(-30, -150); c.fill();
      c.fillStyle = 'rgba(80,140,110,.3)'; c.fillRect(10, -148, 20, 40);
      c.fillStyle = LGx(c, -30, 0, 30, 0, [[0, '#e0aa60'], [.45, '#bd7e3a'], [1, '#6a8a62']]); c.beginPath(); c.moveTo(-34, -112); c.quadraticCurveTo(-52, -140, -40, -170); c.lineTo(-16, -174); c.lineTo(-20, -146); c.fill();
      c.beginPath(); c.moveTo(34, -112); c.quadraticCurveTo(52, -150, 46, -176); c.lineTo(58, -200); c.lineTo(70, -176); c.lineTo(62, -132); c.fill();
      c.fillStyle = LGx(c, -16, 0, 16, 0, [[0, '#e8b86a'], [1, '#8a6a3a']]); c.beginPath(); c.arc(-10, -168, 12, 0, 6.283); c.fill(); c.strokeStyle = '#d9a94a'; c.lineWidth = 2; for (var rr = 0; rr < 7; rr++) { var an = -2.6 + rr * .4; c.beginPath(); c.moveTo(-10 + Math.cos(an) * 12, -168 + Math.sin(an) * 12); c.lineTo(-10 + Math.cos(an) * 22, -168 + Math.sin(an) * 22); c.stroke(); }
      c.fillStyle = '#6a4a22'; c.fillRect(54, -214, 6, 18); var fg = c.createRadialGradient(57, -222, 0, 57, -222, 22); fg.addColorStop(0, 'rgba(255,250,200,1)'); fg.addColorStop(.35, 'rgba(255,180,60,.9)'); fg.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = fg; c.beginPath(); c.arc(57, -222, 22, 0, 6.283); c.fill();
      c.fillStyle = '#f4efe2'; c.beginPath(); c.moveTo(-150, -6); c.lineTo(-124, -6); c.lineTo(-130, -26); c.lineTo(-146, -22); c.fill(); c.fillStyle = '#6a4a22'; c.fillRect(-138, -34, 2, 12);
    } else {
      var seaG = LGx(c, 0, -14, 0, 8, [[0, '#55acd0'], [1, '#1e6f9a']]); c.fillStyle = seaG; c.fillRect(-196, -10, 392, 18);
      c.fillStyle = LGx(c, -80, 0, 80, 0, [[0, '#9a8a6a'], [1, '#5a4c36']]); c.beginPath(); c.moveTo(-100, 4); c.quadraticCurveTo(-70, -22, -34, -22); c.lineTo(46, -22); c.quadraticCurveTo(84, -20, 108, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(-104, 4); c.quadraticCurveTo(-60, -4, -20, 3); c.quadraticCurveTo(40, -3, 112, 4); c.lineTo(112, 8); c.lineTo(-104, 8); c.fill();
      c.fillStyle = LGx(c, -42, 0, 42, 0, [[0, '#efe6cc'], [.5, '#d4c7a2'], [1, '#8c7c58']]); c.fillRect(-42, -96, 84, 74); courses(c, -42, 42, -96, -22, 7, .3);
      c.fillStyle = 'rgba(40,30,15,.7)'; [-60, -42].forEach(function (wy) { c.fillRect(-4, wy, 8, 10); }); c.beginPath(); c.moveTo(-10, -22); c.lineTo(-10, -34); c.quadraticCurveTo(0, -42, 10, -34); c.lineTo(10, -22); c.fill();
      c.fillStyle = '#c9bb97'; c.fillRect(-46, -100, 92, 6);
      c.fillStyle = LGx(c, -30, 0, 30, 0, [[0, '#f1e8d0'], [.5, '#d9cca6'], [1, '#93835e']]); c.beginPath(); c.moveTo(-26, -100); c.lineTo(-14, -152); c.lineTo(14, -152); c.lineTo(26, -100); c.fill(); courses(c, -26, 26, -152, -100, 5, .3);
      c.fillStyle = 'rgba(40,30,15,.6)'; c.fillRect(-3, -134, 6, 9); c.fillRect(-3, -116, 6, 9); c.fillStyle = '#c9bb97'; c.fillRect(-18, -156, 36, 5);
      c.fillStyle = LGx(c, -16, 0, 16, 0, [[0, '#f4ecd6'], [.5, '#ddd0aa'], [1, '#9a8a64']]); c.fillRect(-14, -186, 28, 31); c.fillStyle = '#c9bb97'; c.fillRect(-18, -190, 36, 5);
      c.fillStyle = 'rgba(40,30,15,.55)'; c.beginPath(); c.moveTo(-9, -155); c.lineTo(-9, -170); c.quadraticCurveTo(0, -178, 9, -170); c.lineTo(9, -155); c.fill();
      var bm = c.createLinearGradient(0, 0, 220, 0); bm.addColorStop(0, 'rgba(255,240,170,.55)'); bm.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(14, -198); c.lineTo(200, -226); c.lineTo(200, -170); c.lineTo(14, -192); c.fill();
      var fl = c.createRadialGradient(0, -202, 0, 0, -202, 28); fl.addColorStop(0, 'rgba(255,250,200,1)'); fl.addColorStop(.3, 'rgba(255,190,70,.9)'); fl.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = fl; c.beginPath(); c.arc(0, -202, 28, 0, 6.283); c.fill(); c.fillStyle = '#c9bb97'; c.beginPath(); c.moveTo(-12, -190); c.lineTo(0, -210); c.lineTo(12, -190); c.fill();
    }
  }
  function balloon(c, W, H, T) {
    var k = T - 15, hy = H * .4, tl = 0; c.save(); c.translate(0, tl * H * .95); c.fillStyle = '#5aa9ff'; c.fillRect(0, -H * 1.3, W, H * 1.4);
    sky(c, W, H, hy, '#5aa9ff', '#ffe2b8'); var sg = c.createRadialGradient(W * .2, hy - H * .1, 0, W * .2, hy - H * .1, H * .5); sg.addColorStop(0, 'rgba(255,240,190,.9)'); sg.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H); clouds(c, W, H, hy, T, .03);
    ocean(c, W, H, hy, T, '#1b7fb3', '#7fd3dc', .15);
    var gr = c.createLinearGradient(0, hy + H * .06, 0, H); gr.addColorStop(0, '#e9d49b'); gr.addColorStop(1, '#bf9a5e'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, hy + H * .07); c.quadraticCurveTo(W * .5, hy + H * .03, W, hy + H * .08); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    for (var i = 0; i < 7; i++) {
      var u = (k - .6 - i * 1.0) / 2.9; if (u < 0 || u > 1) { continue; } var side = i % 2 ? 1 : -1, e = Math.pow(u, 1.5), x = W / 2 + side * W * (.12 + .2 * e), y = hy + H * .05 + e * H * .5, sc = lerp(.2, 2.7, e) * H / 560;
      c.save(); c.globalAlpha = u > .85 ? (1 - u) / .15 : Math.min(1, u * 5); c.translate(x, y); c.scale(sc, sc); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(0, 4, 130, 12, 0, 0, 6.283); c.fill(); wonder(c, i); c.restore();
      if (u > .15 && u < .8) { c.save(); c.globalAlpha = Math.min(1, (u - .15) * 6) * Math.min(1, (.8 - u) * 6); c.font = 'italic 800 ' + Math.max(16, H * .042) + 'px "IBM Plex Sans",Arial,sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#2a1a0c'; c.strokeText(WN[i], x, y + 22 * sc + H * .03); c.fillStyle = '#fff'; c.fillText(WN[i], x, y + 22 * sc + H * .03); c.restore(); }
    }
    c.restore(); c.save(); c.translate(0, tl * H * .38);
    var rw = c.createLinearGradient(0, H * .84, 0, H); rw.addColorStop(0, '#b98a52'); rw.addColorStop(1, '#6f4a24'); c.fillStyle = rw; c.fillRect(0, H * .86, W, H * .15); c.strokeStyle = 'rgba(60,35,10,.5)'; c.lineWidth = 2; for (var x2 = -30; x2 < W + 30; x2 += 26) { c.beginPath(); c.moveTo(x2, H * .86); c.lineTo(x2 + 14, H); c.stroke(); c.beginPath(); c.moveTo(x2 + 14, H * .86); c.lineTo(x2, H); c.stroke(); }
    c.fillStyle = '#8a5f30'; c.fillRect(0, H * .84, W, H * .03); c.strokeStyle = '#d9d2c4'; c.lineWidth = 3; [[W * .05, H * .84], [W * .95, H * .84]].forEach(function (p) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(W * .46, -10); c.stroke(); c.beginPath(); c.moveTo(p[0] + (p[0] < W / 2 ? 40 : -40), p[1]); c.lineTo(W * .5, -10); c.stroke(); });
    c.fillStyle = '#e5322d'; c.beginPath(); c.ellipse(W / 2, -H * .25, W * .5, H * .3, 0, 0, Math.PI); c.fill(); c.fillStyle = '#fff'; for (var s2 = -2; s2 < 3; s2 += 2) { c.beginPath(); c.moveTo(W / 2 + s2 * W * .08 - W * .04, -H * .02); c.lineTo(W / 2 + s2 * W * .08 + W * .04, -H * .02); c.lineTo(W / 2 + s2 * W * .08 + W * .02, H * .05); c.lineTo(W / 2 + s2 * W * .08 - W * .02, H * .05); c.fill(); }
    var fl = 1 + Math.sin(T * 30) * .12, fg2 = c.createRadialGradient(W / 2, H * .12, 0, W / 2, H * .12, H * .12 * fl); fg2.addColorStop(0, 'rgba(255,240,180,.9)'); fg2.addColorStop(.4, 'rgba(255,150,40,.5)'); fg2.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = fg2; c.fillRect(W / 2 - H * .15, 0, H * .3, H * .3); c.restore();
  }
  /* S4 (23.4-29.8): up to space; pill-shaped UFOs dart past satellites; fly through one and drop back down */
  function satellite(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#d8b24a'; c.fillRect(-26, -20, 52, 40); c.strokeStyle = '#6b5420'; c.lineWidth = 2; c.strokeRect(-26, -20, 52, 40);
    [-1, 1].forEach(function (sd) { c.fillStyle = '#2a5db8'; c.fillRect(sd > 0 ? 32 : -118, -18, 86, 36); c.strokeStyle = '#9ec5ff'; c.lineWidth = 1; for (var i = 1; i < 6; i++) { c.beginPath(); c.moveTo((sd > 0 ? 32 : -118) + i * 14, -18); c.lineTo((sd > 0 ? 32 : -118) + i * 14, 18); c.stroke(); } c.beginPath(); c.moveTo(sd > 0 ? 32 : -118, 0); c.lineTo(sd > 0 ? 118 : -32, 0); c.stroke(); c.fillStyle = '#8a93a6'; c.fillRect(sd > 0 ? 26 : -32, -3, 6, 6); });
    c.fillStyle = '#e8ecf4'; c.beginPath(); c.ellipse(0, -28, 16, 8, 0, 0, 6.283); c.fill(); c.restore();
  }
  /* a stainless-steel starship, side on: brushed hull, black belly tiles, nose and tail flaps, engine glow */
  function ufo(c, x, y, ang, s, trail) {
    c.save(); c.translate(x, y); var fl = Math.cos(ang) < 0; c.rotate(fl ? ang - Math.PI : ang); if (fl) { c.scale(-1, 1); } c.scale(s, s);
    var pg = c.createLinearGradient(-36 - trail, 0, -36, 0); pg.addColorStop(0, 'rgba(255,150,60,0)'); pg.addColorStop(.7, 'rgba(255,180,90,.45)'); pg.addColorStop(1, 'rgba(255,245,220,.95)'); c.fillStyle = pg; c.beginPath(); c.moveTo(-36, -4); c.lineTo(-36 - trail, 0); c.lineTo(-36, 4); c.fill();
    var eg = c.createRadialGradient(-36, 0, 0, -36, 0, 14); eg.addColorStop(0, 'rgba(255,255,235,.95)'); eg.addColorStop(.4, 'rgba(255,170,80,.6)'); eg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = eg; c.beginPath(); c.arc(-36, 0, 14, 0, 6.283); c.fill();
    c.fillStyle = '#7d848f'; c.beginPath(); c.moveTo(-30, -7); c.lineTo(-22, -7); c.lineTo(-34, -17); c.lineTo(-37, -15); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-30, 7); c.lineTo(-22, 7); c.lineTo(-34, 17); c.lineTo(-37, 15); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(14, -7); c.lineTo(22, -7); c.lineTo(20, -13); c.lineTo(14, -12); c.closePath(); c.fill(); c.beginPath(); c.moveTo(14, 7); c.lineTo(22, 7); c.lineTo(20, 13); c.lineTo(14, 12); c.closePath(); c.fill();
    var bg = c.createLinearGradient(0, -9, 0, 9); bg.addColorStop(0, '#f4f7fa'); bg.addColorStop(.35, '#c4cad3'); bg.addColorStop(.7, '#8a919c'); bg.addColorStop(1, '#4c525c'); c.fillStyle = bg; c.beginPath(); c.moveTo(-36, -8); c.lineTo(16, -8); c.quadraticCurveTo(40, -7, 46, 0); c.quadraticCurveTo(40, 7, 16, 8); c.lineTo(-36, 8); c.closePath(); c.fill(); c.strokeStyle = '#4a505a'; c.lineWidth = .7; c.stroke();
    c.fillStyle = 'rgba(12,12,18,.78)'; c.beginPath(); c.moveTo(-36, 3); c.lineTo(30, 3.5); c.quadraticCurveTo(38, 6, 36, 6.5); c.lineTo(16, 8); c.lineTo(-36, 8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(55,60,70,.5)'; c.lineWidth = .6; for (var q = -28; q < 16; q += 10) { c.beginPath(); c.moveTo(q, -8); c.lineTo(q, 8); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-32, -5); c.lineTo(30, -5.2); c.stroke(); c.fillStyle = '#2b2f37'; c.fillRect(-39, -5, 3, 10); c.restore();
  }
  /* a dark triangular craft with three soft lights at its corners */
  function tri(c, x, y, ang, s, trail) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
    var g = c.createLinearGradient(-trail, 0, -10, 0); g.addColorStop(0, 'rgba(255,200,140,0)'); g.addColorStop(1, 'rgba(255,220,170,.5)'); c.fillStyle = g; c.beginPath(); c.moveTo(-10, -3); c.lineTo(-trail, 0); c.lineTo(-10, 3); c.fill();
    var bg = c.createLinearGradient(-14, 0, 22, 0); bg.addColorStop(0, '#2a2f3a'); bg.addColorStop(1, '#6d7686'); c.fillStyle = bg; c.strokeStyle = '#9aa3b4'; c.lineWidth = .8; c.beginPath(); c.moveTo(22, 0); c.lineTo(-14, -15); c.lineTo(-14, 15); c.closePath(); c.fill(); c.stroke();
    [[22, 0], [-14, -15], [-14, 15]].forEach(function (p) { var lg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 10); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(.4, 'rgba(255,230,160,.6)'); lg.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = lg; c.beginPath(); c.arc(p[0], p[1], 10, 0, 6.283); c.fill(); });
    c.restore();
  }
  /* a small pill craft (unused) */
  function pill(c, x, y, ang, s, trail) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); var g = c.createLinearGradient(-trail, 0, 0, 0); g.addColorStop(0, 'rgba(120,255,240,0)'); g.addColorStop(1, 'rgba(120,255,240,.8)'); c.fillStyle = g; c.fillRect(-trail, -3, trail, 6);
    var gl = c.createRadialGradient(0, 0, 0, 0, 0, 24); gl.addColorStop(0, 'rgba(120,255,240,.45)'); gl.addColorStop(1, 'rgba(120,255,240,0)'); c.fillStyle = gl; c.beginPath(); c.arc(0, 0, 24, 0, 6.283); c.fill();
    var bg = c.createLinearGradient(0, -6, 0, 6); bg.addColorStop(0, '#f0f4fa'); bg.addColorStop(.5, '#b6bfcf'); bg.addColorStop(1, '#5d667a'); c.fillStyle = bg; c.beginPath(); c.moveTo(-12, -5); c.lineTo(12, -5); c.arc(12, 0, 5, -1.5708, 1.5708); c.lineTo(-12, 5); c.arc(-12, 0, 5, 1.5708, 4.7124); c.fill(); c.strokeStyle = '#5a6376'; c.lineWidth = .8; c.stroke();
    c.fillStyle = '#7ff7ee'; c.beginPath(); c.ellipse(4, -3, 6, 2.6, 0, Math.PI, 0); c.fill(); c.restore();
  }
  /* the mothership: layered saucer hull, glass dome, ring of lights, glowing underside */
  function mothership(c, t, back, front) {
    var ug = c.createRadialGradient(0, 34, 0, 0, 34, 150); ug.addColorStop(0, 'rgba(130,255,245,.55)'); ug.addColorStop(1, 'rgba(130,255,245,0)'); c.fillStyle = ug; c.beginPath(); c.ellipse(0, 34, 160, 56, 0, 0, 6.283); c.fill();
    var hg = c.createLinearGradient(-170, 0, 170, 0); hg.addColorStop(0, '#d9dfe9'); hg.addColorStop(.35, '#a7b0c0'); hg.addColorStop(.7, '#6b7488'); hg.addColorStop(1, '#3d4456');
    c.fillStyle = '#4a5266'; c.beginPath(); c.ellipse(0, 12, 128, 26, 0, 0, 6.283); c.fill(); c.fillStyle = '#0a1c2a'; c.beginPath(); c.ellipse(0, 24, 56, 9, 0, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(120,255,245,.9)'; c.lineWidth = 2; for (var r = 0; r < 3; r++) { c.beginPath(); c.ellipse(0, 24, 18 + r * 15, 3 + r * 2.4, 0, 0, 6.283); c.stroke(); }
    if (back) { back(); }
    c.fillStyle = hg; c.strokeStyle = '#2f3646'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 2, 172, 34, 0, 0, 6.283); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 168, 31, 0, Math.PI * 1.08, Math.PI * 1.7); c.stroke();
    c.strokeStyle = 'rgba(30,36,50,.5)'; c.lineWidth = 1; for (var m = -4; m <= 4; m++) { c.beginPath(); c.moveTo(m * 34, 2 - 33 * Math.sqrt(Math.max(0, 1 - (m * 34 / 172) * (m * 34 / 172)))); c.lineTo(m * 34, 2 + 33 * Math.sqrt(Math.max(0, 1 - (m * 34 / 172) * (m * 34 / 172)))); c.stroke(); }
    var dg = c.createLinearGradient(0, -52, 0, 0); dg.addColorStop(0, '#dff4ff'); dg.addColorStop(.5, '#7fb2d6'); dg.addColorStop(1, '#2d4968'); c.fillStyle = dg; c.strokeStyle = '#2f3646'; c.lineWidth = 2; c.beginPath(); c.moveTo(-70, -6); c.bezierCurveTo(-62, -52, 62, -52, 70, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-22, -30, 18, 6, -.4, 0, 6.283); c.fill();
    for (var i = 0; i <= 30; i++) { var an = Math.PI * i / 30, lx = Math.cos(an) * 150, ly = 6 + Math.sin(an) * 24, on = .6 + .4 * Math.sin(t * 6 + i * .9); c.fillStyle = 'rgba(255,214,120,' + on + ')'; c.beginPath(); c.arc(lx, ly, 2.4, 0, 6.283); c.fill(); }
    if (front) { front(); }
  }
  /* ---- S4: step from the balloon onto a cruise ship, walk the promenade deck toward the rocket standing on the ship ---- */
  var CZ = 0, CT = 0, CZM = 1; /* set by the boarding scene: fixed distance to the rocket, camera tilt (px) and zoom into the hatch */
  function rocketBody(c, cx, by, k) {
    c.save(); c.translate(cx, by); c.scale(k, -k);
    var hg = LG(c, -1.2, 0, 1.2, 0, [[0, '#8e96a5'], [.2, '#e9edf3'], [.55, '#ffffff'], [.85, '#c3c9d4'], [1, '#6e7685']]);
    c.fillStyle = '#20242c'; c.beginPath(); c.moveTo(-1.35, 0); c.lineTo(-1.1, 1.4); c.lineTo(1.1, 1.4); c.lineTo(1.35, 0); c.fill();
    c.fillStyle = '#16191f'; c.beginPath(); c.moveTo(-1.1, 1.4); c.lineTo(-2.6, .2); c.lineTo(-2.6, 0); c.lineTo(-1.1, 0); c.fill(); c.beginPath(); c.moveTo(1.1, 1.4); c.lineTo(2.6, .2); c.lineTo(2.6, 0); c.lineTo(1.1, 0); c.fill();
    c.fillStyle = hg; c.fillRect(-1.1, 1.4, 2.2, 9); c.fillStyle = '#15171c'; c.fillRect(-1.1, 10.4, 2.2, 1.1); c.fillStyle = hg; c.fillRect(-1.1, 11.5, 2.2, 7.6);
    c.beginPath(); c.moveTo(-1.1, 19.1); c.bezierCurveTo(-1.1, 22, -.5, 24, 0, 25); c.bezierCurveTo(.5, 24, 1.1, 22, 1.1, 19.1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,46,58,.35)'; c.lineWidth = .03; for (var q = 2.6; q < 19; q += 1.5) { c.beginPath(); c.moveTo(-1.1, q); c.lineTo(1.1, q); c.stroke(); }
    c.fillStyle = '#c4161c'; c.fillRect(-1.1, 6.2, 2.2, .35); c.fillStyle = '#1b1f33'; c.fillRect(-1.1, 6.55, 2.2, .12);
    c.save(); c.translate(.12, 14.4); c.rotate(-Math.PI / 2); c.scale(1, -1); c.fillStyle = '#1b1f33'; c.font = '800 .52px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('SECRET AGENT', 0, .2); c.restore();
    c.fillStyle = '#0e1117'; c.beginPath(); c.arc(0, 17.4, .56, 0, 6.283); c.fill(); c.strokeStyle = '#aab2bf'; c.lineWidth = .1; c.stroke(); c.fillStyle = 'rgba(255,214,120,.9)'; c.beginPath(); c.arc(0, 17.4, .38, 0, 6.283); c.fill();
    c.restore();
  }
  function cruise(c, W, H, t) {
    var hz = H * .46, bob = Math.sin(t * 1.7) * H * .004, e = ease(t / 2.4), pxm = H * .3375, side = Math.max(0, 1 - ease(t / 2.4));
    c.save(); c.translate(0, bob - side * H * .08 + CT); if (CZM !== 1) { var hyP = hz + (1.6 - 17.4) * pxm / (CZ || 1.7); c.translate(W / 2, hyP); c.scale(CZM, CZM); c.translate(-W / 2, -hyP); }
    c.fillStyle = LG(c, 0, 0, 0, hz, [[0, '#2f6db5'], [.6, '#86b9e6'], [1, '#ffe1b0']]); c.fillRect(-W, -7 * H, W * 3, hz + 7 * H + 4);
    var sx = W * .74, sy = hz - H * .05, sg = c.createRadialGradient(sx, sy, 0, sx, sy, H * .45); sg.addColorStop(0, 'rgba(255,248,220,.95)'); sg.addColorStop(.25, 'rgba(255,220,150,.45)'); sg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, hz + 10); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(sx, sy, H * .022, 0, 6.283); c.fill();
    clouds(c, W, H, hz, 33 + t, .02);
    c.fillStyle = '#6f8f9c'; c.beginPath(); c.moveTo(W * .08 - t * 4, hz); c.bezierCurveTo(W * .12, hz - H * .03, W * .18, hz - H * .02, W * .24, hz); c.fill();
    c.fillStyle = LG(c, 0, hz, 0, H, [[0, '#86c9da'], [.2, '#2b86b4'], [1, '#0a3b6a']]); c.fillRect(-10, hz, W + 20, H - hz + 10);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = LG(c, 0, hz, 0, H, [[0, 'rgba(255,230,170,.55)'], [1, 'rgba(255,230,170,0)']]); c.beginPath(); c.moveTo(sx - W * .015, hz); c.lineTo(sx + W * .015, hz); c.lineTo(sx + W * .2, H); c.lineTo(sx - W * .2, H); c.fill(); c.restore();
    for (var i = 0; i < 46; i++) { var f = i / 45, y = hz + Math.pow(f, 2.1) * (H - hz), amp = 1 + f * 5, len = 26 + f * 90, a = .1 + f * .18; c.strokeStyle = i % 3 ? 'rgba(255,255,255,' + a + ')' : 'rgba(5,40,80,' + a + ')'; c.lineWidth = 1 + f * 1.6; c.beginPath(); for (var x = -20; x <= W + 20; x += Math.max(6, len / 4)) { var yy = y + Math.sin(x / len * 6.283 + t * (1.4 + f * 2) + i * 1.7) * amp; if (x === -20) { c.moveTo(x, yy); } else { c.lineTo(x, yy); } } c.stroke(); }
    for (var j = 0; j < 200; j++) { var gf = ((j * .6180339) % 1), gy = hz + Math.pow(gf, 1.7) * (H - hz), gw = (gy - hz) * .18 + W * .01, gx = sx + (((j * .7548) % 1) - .5) * 2 * gw; c.fillStyle = 'rgba(255,250,225,' + (.25 + .6 * Math.abs(Math.sin(t * 7 + j))) + ')'; c.fillRect(gx, gy, 1.5 + gf * 3, 1 + gf); }
    for (var g2 = 0; g2 < 3; g2++) { var gx2 = W * (.22 + g2 * .21) + Math.sin(t * .8 + g2) * 20, gy2 = H * (.14 + g2 * .05) + Math.cos(t * .6 + g2) * 8, fl = Math.sin(t * 9 + g2 * 2) * 5; c.strokeStyle = '#f4f4f4'; c.lineWidth = 2; c.beginPath(); c.moveTo(gx2 - 14, gy2 + fl * .4); c.quadraticCurveTo(gx2 - 6, gy2 - 6 - fl, gx2, gy2); c.quadraticCurveTo(gx2 + 6, gy2 - 6 + fl, gx2 + 14, gy2 + fl * .4); c.stroke(); }
    var tw = Math.max(0, (t - 2.2) / 5.8), Z0 = 1 + 8 * (1 - ease(Math.min(1, tw))) * (1 - ease(Math.min(1, tw)) * .0); Z0 = CZ || lerp(9, 1.7, ease(Math.min(1, tw)));
    function P(mx, my, Z) { return [W / 2 + mx * pxm / Z, hz + my * pxm / Z]; }
    var halfM = W * .5 / pxm;
    /* rocket on the foredeck, far ahead */
    var rb = P(0, 1.6, Z0); rocketBody(c, rb[0], rb[1], pxm / Z0);
    if (CZ) { var ax = rb[0] + 1.1 * pxm / Z0, ay = rb[1] - 17.4 * pxm / Z0, au = pxm / Z0; c.fillStyle = '#c0392b'; c.fillRect(ax, ay - .55 * au, W * .6, 1.1 * au); c.strokeStyle = '#7d2118'; c.lineWidth = 2; c.strokeRect(ax, ay - .55 * au, W * .6, 1.1 * au); for (var tr = 0; tr < 14; tr++) { c.beginPath(); c.moveTo(ax + tr * W * .6 / 14, ay - .55 * au); c.lineTo(ax + (tr + 1) * W * .6 / 14, ay + .55 * au); c.stroke(); } c.fillStyle = '#c0392b'; c.fillRect(ax + W * .22, ay - 12 * au, 1.1 * au, 40 * au); c.fillRect(ax + W * .3, ay - 12 * au, 1.1 * au, 40 * au); c.strokeStyle = '#7d2118'; for (var xb = 0; xb < 18; xb++) { c.beginPath(); c.moveTo(ax + W * .22, ay - 12 * au + xb * 2.2 * au); c.lineTo(ax + W * .3 + 1.1 * au, ay - 12 * au + (xb + 1) * 2.2 * au); c.stroke(); } }
    /* deck floor */
    var fl0 = P(-halfM, 1.6, 1), fl1 = P(halfM, 1.6, 1), far = 12, f0 = P(-halfM, 1.6, far), f1 = P(halfM, 1.6, far);
    c.fillStyle = LG(c, 0, hz, 0, H, [[0, '#8a5a30'], [1, '#b98550']]); c.beginPath(); c.moveTo(fl0[0] - 4, H + 10); c.lineTo(f0[0], f0[1]); c.lineTo(f1[0], f1[1]); c.lineTo(fl1[0] + 4, H + 10); c.fill();
    c.strokeStyle = 'rgba(40,22,8,.45)'; c.lineWidth = 1.2; for (var pl = -8; pl <= 8; pl++) { var a1 = P(pl * halfM / 8, 1.6, 1), b1 = P(pl * halfM / 8, 1.6, far); c.beginPath(); c.moveTo(a1[0], H + 10); c.lineTo(b1[0], b1[1]); c.stroke(); }
    for (var sm = 0; sm < 16; sm++) { var Zs = .6 + ((sm + 1 - ((t * 1.1 + tw * 6) % 1))) * .75, ya = hz + 1.6 * pxm / Zs; if (Zs < .55 || ya > H + 10) { continue; } c.beginPath(); c.moveTo(0, ya); c.lineTo(W, ya); c.stroke(); }
    /* left: the ship's side wall with windows, doors and orange lifeboats overhead */
    var wt0 = P(-halfM, -6, 1), wt1 = P(-halfM, -6, far), wb0 = P(-halfM, 1.6, 1), wb1 = P(-halfM, 1.6, far);
    c.fillStyle = LG(c, 0, 0, W * .5, 0, [[0, '#e9e4d6'], [1, '#bdb8aa']]); c.beginPath(); c.moveTo(wt0[0], -7 * H); c.lineTo(wt1[0], wt1[1] - H * .5); c.lineTo(wb1[0], wb1[1]); c.lineTo(wb0[0], H + 10); c.closePath(); c.fill();
    for (var k2 = 0; k2 < 14; k2++) { var Zk = .6 + (k2 + 1 - ((t * 1.1 + tw * 6) % 1)) * .75; if (Zk < .5) { continue; } var za = Zk - .22, zb = Zk + .22, ta = P(-halfM, -.2, za), tb = P(-halfM, -.2, zb), ba = P(-halfM, 1.0, za), bb = P(-halfM, 1.0, zb);
      c.fillStyle = k2 % 4 === 3 ? '#7a4a24' : LG(c, ta[0], ta[1], bb[0], bb[1], [[0, '#2a4f78'], [.5, '#6aa0cc'], [1, '#1d3550']]); c.beginPath(); c.moveTo(ta[0], ta[1]); c.lineTo(tb[0], tb[1]); c.lineTo(bb[0], bb[1]); c.lineTo(ba[0], ba[1]); c.closePath(); c.fill(); c.strokeStyle = '#f4f1e8'; c.lineWidth = Math.max(1, 3 / Zk); c.stroke();
      var la = P(-halfM, -3.6, za), lb = P(-halfM, -3.6, zb), lc = P(-halfM, -2.2, zb), ld = P(-halfM, -2.2, za); c.fillStyle = '#e66a1c'; c.beginPath(); c.moveTo(la[0], la[1]); c.lineTo(lb[0], lb[1]); c.lineTo(lc[0], lc[1]); c.lineTo(ld[0], ld[1]); c.closePath(); c.fill(); }
    /* right: white rail with posts, top rail and mid rail, the sea beyond */
    var rt = [P(halfM, .55, 1), P(halfM, .55, far)], rm = [P(halfM, 1.05, 1), P(halfM, 1.05, far)], rl = [P(halfM, 1.45, 1), P(halfM, 1.45, far)], sh0 = [P(halfM - .25, 1.6, 1), P(halfM - .25, 1.6, far)];
    c.fillStyle = 'rgba(30,18,6,.28)'; c.beginPath(); c.moveTo(P(halfM, 1.6, 1)[0], H + 10); c.lineTo(P(halfM, 1.6, far)[0], P(halfM, 1.6, far)[1]); c.lineTo(sh0[1][0], sh0[1][1]); c.lineTo(sh0[0][0], H + 10); c.fill();
    [[rl, 2.2], [rm, 3]].forEach(function (R) { c.strokeStyle = '#6d7684'; c.lineWidth = R[1] + 1.5; c.beginPath(); c.moveTo(R[0][0][0], R[0][0][1]); c.lineTo(R[0][1][0], R[0][1][1]); c.stroke(); c.strokeStyle = '#f2f4f7'; c.lineWidth = R[1]; c.beginPath(); c.moveTo(R[0][0][0], R[0][0][1]); c.lineTo(R[0][1][0], R[0][1][1]); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(R[0][0][0], R[0][0][1] - 1); c.lineTo(R[0][1][0], R[0][1][1] - 1); c.stroke(); });
    for (var pp = 0; pp < 24; pp++) { var Zp = .5 + (pp + 1 - ((t * 1.1 + tw * 6) % 1)) * .5; if (Zp < .45) { continue; } var pa = P(halfM, 1.6, Zp), pb = P(halfM, .55, Zp), pw = Math.max(2.4, 9 / Zp);
      c.fillStyle = LG(c, pa[0] - pw, 0, pa[0] + pw, 0, [[0, '#ffffff'], [.5, '#d9dde4'], [1, '#7b8494']]); c.fillRect(pa[0] - pw / 2, pb[1], pw, pa[1] - pb[1]); c.fillStyle = '#4d5562'; c.beginPath(); c.ellipse(pa[0], pa[1], pw * 1.5, pw * .45, 0, 0, 6.283); c.fill(); c.fillStyle = '#c3c9d3'; c.beginPath(); c.ellipse(pa[0], pa[1] - 1, pw * 1.2, pw * .32, 0, 0, 6.283); c.fill(); c.fillStyle = '#1e232b'; c.beginPath(); c.arc(pa[0] - pw * .7, pa[1], Math.max(.8, pw * .12), 0, 6.283); c.arc(pa[0] + pw * .7, pa[1], Math.max(.8, pw * .12), 0, 6.283); c.fill(); }
    c.strokeStyle = '#2a1a0c'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(rt[0][0], rt[0][1]); c.lineTo(rt[1][0], rt[1][1]); c.stroke(); c.strokeStyle = LG(c, 0, 0, 0, H, [[0, '#a8743b'], [1, '#c79a5e']]); c.lineWidth = 8; c.beginPath(); c.moveTo(rt[0][0], rt[0][1]); c.lineTo(rt[1][0], rt[1][1]); c.stroke(); c.strokeStyle = 'rgba(255,225,170,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(rt[0][0], rt[0][1] - 2); c.lineTo(rt[1][0], rt[1][1] - 2); c.stroke(); c.lineCap = 'butt';
    for (var lr = 0; lr < 6; lr++) { var Zr = .8 + (lr * 4 + 2 - ((t * 1.1 + tw * 6) % 1)) * .5; if (Zr < .6) { continue; } var q1 = P(halfM, .95, Zr), rr0 = Math.max(6, 30 / Zr); c.strokeStyle = '#d62828'; c.lineWidth = rr0 * .38; c.beginPath(); c.ellipse(q1[0] - rr0 * .35, q1[1], rr0 * .35, rr0, 0, 0, 6.283); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = rr0 * .38; c.setLineDash([rr0 * .8, rr0 * 1.9]); c.beginPath(); c.ellipse(q1[0] - rr0 * .35, q1[1], rr0 * .35, rr0, 0, 0, 6.283); c.stroke(); c.setLineDash([]); }
    /* the balloon basket slides away as we step across */
    if (side > 0) { c.save(); c.translate(0, -(-side * H * .08)); var by0 = H * (.86 + (1 - side) * .3); c.fillStyle = LG(c, 0, by0, 0, H + 40, [[0, '#c09a5b'], [1, '#6f4a24']]); c.fillRect(-10, by0, W + 20, H); c.strokeStyle = 'rgba(60,35,10,.55)'; c.lineWidth = 2; for (var wk = -30; wk < W + 30; wk += 24) { c.beginPath(); c.moveTo(wk, by0); c.lineTo(wk + 12, H + 20); c.stroke(); } c.fillStyle = '#8a5f30'; c.fillRect(-10, by0 - H * .02, W + 20, H * .03); c.strokeStyle = 'rgba(230,225,215,' + side + ')'; c.lineWidth = 3; [W * .05, W * .95].forEach(function (rx) { c.beginPath(); c.moveTo(rx, by0); c.lineTo(W * .5, -H * .2); c.stroke(); }); c.restore(); }
    c.restore();
  }
  /* ---- S5: board the rocket on the ship, count down, blast off ---- */
  function cabin(c, W, H, t, shake) {
    c.fillStyle = '#0d0f14'; c.fillRect(0, 0, W, H);
    var wx = W * .5, wy = H * .4, rx = W * .3, ry = H * .3;
    c.save(); c.beginPath(); c.ellipse(wx, wy, rx, ry, 0, 0, 6.283); c.clip(); outside(c, W, H, t); c.restore();
    c.strokeStyle = LG(c, wx - rx, wy - ry, wx + rx, wy + ry, [[0, '#7c8493'], [.5, '#2b3039'], [1, '#9aa2b0']]); c.lineWidth = Math.min(W, H) * .04; c.beginPath(); c.ellipse(wx, wy, rx + 6, ry + 6, 0, 0, 6.283); c.stroke(); c.fillStyle = '#9aa2b0'; for (var b = 0; b < 16; b++) { var an = b / 16 * 6.283; c.beginPath(); c.arc(wx + Math.cos(an) * (rx + Math.min(W, H) * .04), wy + Math.sin(an) * (ry + Math.min(W, H) * .04), 3, 0, 6.283); c.fill(); }
    var u = H / 560, cy0 = H * .7;
    c.fillStyle = LGx(c, 0, cy0, 0, H, [[0, '#2b313c'], [.12, '#1a1e26'], [1, '#0a0c10']]); c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .79); c.quadraticCurveTo(W * .5, cy0 - H * .06, W, H * .79); c.lineTo(W, H); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, H * .79); c.quadraticCurveTo(W * .5, cy0 - H * .06, W, H * .79); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.03)'; for (var tx = 0; tx < W; tx += 6) { c.fillRect(tx, cy0, 1, H - cy0); }
    var cd = 0, alt = Math.round(CABALT), gf = Math.max(1, CABG + Math.sin(t * 20) * .12).toFixed(1);
    var scr = function (x, y, w, h, fn) { bezel(c, x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(x, y, w, h); c.restore(); glare(c, x, y, w, h); };
    var fs = Math.max(8, H * .022);
    scr(W * .08, H * .8, W * .22, H * .14, function (x, y, w, h) { c.fillStyle = '#03100a'; c.fillRect(x, y, w, h); c.fillStyle = '#39ff88'; c.font = '700 ' + fs * 1.3 + 'px "IBM Plex Mono",monospace'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(cd ? 'T-' + String(cd).padStart(2, '0') : 'T+' + CABT.toFixed(1), x + 8, y + 6); c.font = '700 ' + fs + 'px "IBM Plex Mono",monospace'; c.fillStyle = cd ? '#ffd34a' : '#39ff88'; c.fillText('VEL ' + Math.round(CABV) + ' M/S', x + 8, y + 8 + fs * 1.5); c.fillStyle = '#39ff88'; c.fillText('ALT ' + alt + ' M', x + 8, y + 10 + fs * 3); c.fillText('G   ' + gf, x + 8, y + 12 + fs * 4.4); c.fillStyle = 'rgba(57,255,136,.3)'; for (var ln = 0; ln < 3; ln++) { c.fillRect(x + w * .55, y + 10 + ln * fs * 1.6, w * .38 * (.3 + .7 * Math.abs(Math.sin(t * 2 + ln))), fs * .9); } c.textBaseline = 'alphabetic'; });
    scr(W * .34, H * .775, W * .32, H * .17, function (x, y, w, h) { c.fillStyle = '#050b14'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgba(90,170,255,.3)'; c.lineWidth = 1; for (var gx = 1; gx < 8; gx++) { c.beginPath(); c.moveTo(x + w * gx / 8, y); c.lineTo(x + w * gx / 8, y + h); c.stroke(); } for (var gy = 1; gy < 5; gy++) { c.beginPath(); c.moveTo(x, y + h * gy / 5); c.lineTo(x + w, y + h * gy / 5); c.stroke(); } var prog = Math.min(1, Math.max(0, (t - 4.9) / 3)); c.strokeStyle = '#2a79c4'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 6, y + h - 6); c.quadraticCurveTo(x + w * .45, y + h - 6, x + w * .9, y + 8); c.stroke(); var qx = x + 6 + prog * (w * .84), qy = y + h - 6 - Math.pow(prog, 2.2) * (h - 14); c.strokeStyle = '#ffd34a'; c.beginPath(); c.moveTo(x + 6, y + h - 6); for (var s1 = 1; s1 <= 20; s1++) { var pf = prog * s1 / 20; c.lineTo(x + 6 + pf * (w * .84), y + h - 6 - Math.pow(pf, 2.2) * (h - 14)); } c.stroke(); c.fillStyle = '#ff4d4d'; c.beginPath(); c.arc(qx, qy, 4, 0, 6.283); c.fill(); c.fillStyle = '#9fd1ff'; c.font = '700 ' + fs + 'px monospace'; c.textAlign = 'left'; c.fillText('ASCENT PROFILE  LEO', x + 6, y + fs + 2); c.fillText('MAX-Q ' + (CABQ > .94 ? 'NOW' : Math.round(CABQ * 100) + '%'), x + 6, y + fs * 2.3 + 2); });
    scr(W * .7, H * .8, W * .22, H * .14, function (x, y, w, h) { c.fillStyle = '#05080e'; c.fillRect(x, y, w, h); var lab = ['ENG 1', 'ENG 2', 'ENG 3', 'FUEL']; for (var b = 0; b < 4; b++) { var by = y + 8 + b * (h - 12) / 4, v = t < 4.9 ? .08 + .04 * Math.sin(t * 5 + b) : Math.min(1, .5 + (t - 4.9) * .4) * (.9 + .1 * Math.sin(t * 25 + b)); c.fillStyle = '#9fd1ff'; c.font = '700 ' + Math.max(7, h * .085) + 'px monospace'; c.textAlign = 'left'; c.fillText(lab[b], x + 5, by + h * .08); c.fillStyle = '#1a2a3a'; c.fillRect(x + w * .3, by, w * .64, h * .075); c.fillStyle = b === 3 ? '#ffb020' : '#39ff88'; c.fillRect(x + w * .3, by, w * .64 * (b === 3 ? Math.max(.1, .95 - Math.max(0, t - 4.9) * .06) : v), h * .075); } });
    toggles(c, W * .06, H * .965, 6, H * .03, t, 5); toggles(c, W * .64, H * .965, 6, H * .03, t, 6); [[.05, .775, '#39ff88'], [.08, .775, '#ffb020'], [.92, .775, '#39ff88'], [.95, .775, '#ff3b30']].forEach(function (q, qi) { led(c, W * q[0], H * q[1], 3.5 * u + 1, q[2], qi === 3 ? Math.floor(t * 4) % 2 === 0 : true); });
    c.fillStyle = '#0a0c10'; c.fillRect(W * .33, H * .955, W * .34, H * .035); c.fillStyle = '#e8ecf4'; c.font = '700 ' + Math.max(6, H * .014) + 'px monospace'; c.textAlign = 'center'; c.fillText('ABORT   STAGE   IGNITION   MAIN BUS', W * .5, H * .978); [.37, .45, .53, .61].forEach(function (bx, bi) { c.fillStyle = bi === 0 ? '#c4161c' : bi === 2 ? (t > 4.9 ? '#39ff88' : '#7a6a1a') : '#2a2f38'; c.fillRect(W * bx, H * .96, W * .05, H * .012); });
    var hx = W * .13, hy = H * .96; c.fillStyle = '#0d0f13'; c.beginPath(); c.arc(hx, hy, 14 * u + 4, 0, 6.283); c.fill(); c.strokeStyle = '#5a6270'; c.lineWidth = 2; c.stroke(); c.strokeStyle = '#22272e'; c.lineWidth = 9 * u + 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + Math.sin(t * 22) * (t > 5.2 ? 2 : 0), hy - H * .07); c.stroke(); c.fillStyle = '#16191e'; c.beginPath(); c.arc(hx + Math.sin(t * 22) * (t > 5.2 ? 2 : 0), hy - H * .075, 10 * u + 3, 0, 6.283); c.fill(); c.fillStyle = '#d62828'; c.beginPath(); c.arc(hx + Math.sin(t * 22) * (t > 5.2 ? 2 : 0), hy - H * .078, 3.5 * u + 1, 0, 6.283); c.fill(); c.lineCap = 'butt';
    c.strokeStyle = '#c4161c'; c.lineWidth = Math.max(6, W * .015); [[0, 0, W * .3, H * .78], [W, 0, W * .7, H * .78]].forEach(function (s2) { c.beginPath(); c.moveTo(s2[0], s2[1]); c.lineTo(s2[2], s2[3]); c.stroke(); });
    c.strokeStyle = '#8f1218'; c.lineWidth = 2; [[0, 0, W * .3, H * .78], [W, 0, W * .7, H * .78]].forEach(function (s2) { c.beginPath(); c.moveTo(s2[0] + 6, s2[1]); c.lineTo(s2[2] + 6, s2[3]); c.stroke(); });
  }
  function outside(c, W, H, t) {
    var up = Math.max(0, t - 5.4), sp = up * up;
    var top = mix([96, 168, 232], [2, 4, 14], ease(up / 3.2)), bot = mix([255, 226, 184], [18, 40, 90], ease(up / 3.2)); var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (up > 2) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, (up - 2) / 1.2) + ')'; SPARK.forEach(function (q) { c.fillRect(q[0] * W, q[1] * H, 1.5, 1.5); }); }
    var hzv = H * (.62 + sp * .09); c.fillStyle = LG(c, 0, hzv, 0, H * 1.2, [[0, '#3a8fc0'], [1, '#0b3f6e']]); c.fillRect(0, hzv, W, H * 1.2); if (up > 1.5) { var er = Math.min(4, (up - 1.5) * 1.6), ar = c.createRadialGradient(W / 2, H * 1.6, H * .9, W / 2, H * 1.6, H * 1.06); ar.addColorStop(0, 'rgba(80,150,255,0)'); ar.addColorStop(.9, 'rgba(120,190,255,.6)'); ar.addColorStop(1, 'rgba(120,190,255,0)'); c.fillStyle = ar; c.globalAlpha = Math.min(1, er / 2); c.fillRect(0, H * .4, W, H); c.globalAlpha = 1; }
    for (var i = 0; i < 16; i++) { var cy = ((i * .37 + up * (.25 + sp * .12)) % 1) * H * 1.3 - H * .1, cx = ((i * .61) % 1) * W; if (up > 0 && up < 3) { c.fillStyle = 'rgba(255,255,255,' + (.5 * (1 - up / 3)) + ')'; c.beginPath(); c.ellipse(cx, cy, W * .09, H * .03, 0, 0, 6.283); c.fill(); } }
    if (t < 5.4) { var sx = W * .5, sy = H * .55; c.fillStyle = '#d9d2c2'; c.fillRect(0, H * .66, W, H * .5); c.strokeStyle = 'rgba(40,40,40,.35)'; for (var pl = 0; pl < 8; pl++) { c.beginPath(); c.moveTo(W * pl / 8, H * .66); c.lineTo(W * (pl / 8 - .5) * 2 + W * .5, H * 1.1); c.stroke(); } }
    if (t > 5.2) { var fg = c.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, H * .8); fg.addColorStop(0, 'rgba(255,240,190,' + (.8 + Math.random() * .2) + ')'); fg.addColorStop(.5, 'rgba(255,150,50,.5)'); fg.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = fg; c.fillRect(0, 0, W, H * 1.2); }
  }
  var CABALT = 0, CABV = 0, CABG = 1, CABT = 0, CABQ = 0;
  /* dynamic pressure q = air density x velocity squared. Density falls off with height, so q peaks and then drops: that peak is Max-Q.
     The scale height is solved so the peak lands at Mach 1 (343 m/s), where it really happens on a launch. */
  var QH = (function () { var best = 600, bd = 1e9; for (var h = 100; h < 4000; h += 10) { var mx = 0, at = 0; for (var u = 0; u < 14; u += .02) { var al = 5 * u * u + 1.5 * u * u * u, v = 10 * u + 4.5 * u * u, q = Math.exp(-al / h) * v * v; if (q > mx) { mx = q; at = u; } } var d = Math.abs(10 * at + 4.5 * at * at - 343); if (d < bd) { bd = d; best = h; } } return best; })();
  function qOf(tau) { var al = 5 * tau * tau + 1.5 * tau * tau * tau, v = 10 * tau + 4.5 * tau * tau; return Math.exp(-al / QH) * v * v; }
  var QMAX = (function () { var m = 0; for (var u = 0; u < 14; u += .02) { m = Math.max(m, qOf(u)); } return m; })();
  /* launch physics: thrust builds as the rocket burns off fuel, so acceleration climbs: a = 10 + 9t (m/s^2), v = 10t + 4.5t^2, altitude = 5t^2 + 1.5t^3 */
  function launchAlt(tau) { tau = Math.max(0, tau); return 5 * tau * tau + 1.5 * tau * tau * tau; }
  function rocketArt(c, s, fl, T) {
    c.save(); c.scale(s, s);
    var fg = c.createLinearGradient(0, 40, 0, 40 + fl); fg.addColorStop(0, 'rgba(255,252,225,.98)'); fg.addColorStop(.25, 'rgba(255,175,70,.8)'); fg.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(-9, 40); c.lineTo(0, 40 + fl + Math.sin(T * 50) * fl * .06); c.lineTo(9, 40); c.fill();
    var bg = c.createLinearGradient(-10, 0, 10, 0); bg.addColorStop(0, '#f4f6fa'); bg.addColorStop(.6, '#cfd5df'); bg.addColorStop(1, '#8a919e'); c.fillStyle = bg; c.strokeStyle = '#4a505a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, 40); c.lineTo(-10, -50); c.quadraticCurveTo(-10, -86, 0, -96); c.quadraticCurveTo(10, -86, 10, -50); c.lineTo(10, 40); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d62828'; c.fillRect(-10, -20, 20, 8); c.fillStyle = '#2b2f37'; c.fillRect(-10, 24, 20, 6); c.fillStyle = '#9aa1ab'; c.beginPath(); c.moveTo(-10, 26); c.lineTo(-24, 46); c.lineTo(-10, 40); c.fill(); c.beginPath(); c.moveTo(10, 26); c.lineTo(24, 46); c.lineTo(10, 40); c.fill(); c.fillStyle = '#e8ecf4'; c.beginPath(); c.ellipse(0, -52, 3.5, 6, 0, 0, 6.283); c.fill(); c.restore();
  }
  /* exterior: the rocket sits on the pad, ignites, creeps up, then leaves the frame in a rush */
  function launch(c, W, H, u) {
    var tau = u - .5, alt = launchAlt(tau), kpx = .6 * H / 85.5, d = alt * kpx, cam = Math.max(0, d - H * .2) * .7, gy = H * .8 + cam, s = H / 520 * 1.5;
    var up = ease(Math.min(1, alt / 700)), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([70, 150, 232], [8, 18, 60], up)); g.addColorStop(1, mix([206, 233, 255], [90, 150, 220], up * .7)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3f6a3a'; c.fillRect(0, gy, W, H * 2); c.fillStyle = '#8f9399'; c.fillRect(W * .3, gy, W * .4, H * .03); c.fillStyle = '#6b6f76'; c.fillRect(W * .3, gy + H * .03, W * .4, H * .02);
    c.strokeStyle = '#7b828d'; c.lineWidth = 3; var tx = W * .36; c.beginPath(); c.moveTo(tx, gy); c.lineTo(tx, gy - H * .5); c.moveTo(tx + W * .035, gy); c.lineTo(tx + W * .035, gy - H * .5); for (var i = 0; i < 12; i++) { var yy = gy - i * H * .042; c.moveTo(tx, yy); c.lineTo(tx + W * .035, yy - H * .042); c.moveTo(tx + W * .035, yy); c.lineTo(tx, yy - H * .042); } c.stroke();
    var rx = W / 2 + (tau > 0 ? Math.sin(u * 40) * Math.min(3, tau * 3) * (1 - Math.min(1, d / (H * .3))) : 0), ry = gy - 40 * s - d; c.save(); c.translate(rx, ry); rocketArt(c, s, tau < 0 ? 0 : Math.min(260, 40 + tau * 90 + d * .1), u); c.restore();
    if (tau > 0) { for (var k = 0; k < 14; k++) { var p = Math.min(1, tau / 4 + k * .03), sx = W / 2 + (k % 2 ? 1 : -1) * (30 + p * W * .3 * (1 + k * .05)), sy = gy - 6 - (k % 3) * 6, r = (28 + p * 90) * (1 + k * .04) * H / 520, sa = Math.max(0, .7 - tau * .08); var sg = c.createRadialGradient(sx, sy, 0, sx, sy, r); sg.addColorStop(0, 'rgba(245,245,245,' + sa + ')'); sg.addColorStop(1, 'rgba(210,210,210,0)'); c.fillStyle = sg; c.beginPath(); c.arc(sx, sy - r * .2, r, 0, 6.283); c.fill(); } var gl = c.createRadialGradient(W / 2, gy, 0, W / 2, gy, H * .3); gl.addColorStop(0, 'rgba(255,210,120,' + Math.max(0, .8 - tau * .15) + ')'); gl.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = gl; c.fillRect(0, gy - H * .3, W, H * .35); }
  }
  function rocketScene(c, W, H, t) {
    var A = 3.2, CB = 8.2, END = 12.7, IGT = A + .5;
    if (t < A) {
      CZ = 1.7; CT = ease((t - .3) / 2.2) * H * 3.13; CZM = 1 + ease((t - 2.1) / 1.1) * 2.6; cruise(c, W, H, 8.4); CZ = 0; CT = 0; CZM = 1;
      if (t > 2.7) { c.fillStyle = 'rgba(0,0,0,' + ease((t - 2.7) / .5) + ')'; c.fillRect(0, 0, W, H); }
    } else if (t < CB) {
      launch(c, W, H, t - A); if (t < A + .5) { c.fillStyle = 'rgba(0,0,0,' + (1 - (t - A) / .5) + ')'; c.fillRect(0, 0, W, H); } if (t > CB - .4) { c.fillStyle = 'rgba(0,0,0,' + (t - (CB - .4)) / .4 + ')'; c.fillRect(0, 0, W, H); }
    } else {
      var tau = t - IGT, sN = (t - CB) / (END - CB), tc = 4.9 + 2.7 * Math.pow(Math.min(1, sN), 1.7);
      CABALT = launchAlt(tau); CABV = 10 * tau + 4.5 * tau * tau; CABG = 1 + (10 + 9 * tau) / 9.8 * .35; CABT = tau; CABQ = qOf(tau) / QMAX;
      var sh = H * .008 * (.5 + Math.min(1, sN) * 1.6 + Math.pow(CABQ, 8) * 1.4); c.save(); c.translate((Math.random() - .5) * sh * 2, (Math.random() - .5) * sh * 2); cabin(c, W, H, tc); c.restore();
      if (CABQ > .85) { var qa = Math.min(1, (CABQ - .85) / .1), mach = CABV / 343; c.save(); c.globalAlpha = qa * .5; var vg = c.createRadialGradient(W / 2, H * .3, H * .02, W / 2, H * .3, H * .32); vg.addColorStop(0, 'rgba(255,255,255,.9)'); vg.addColorStop(.6, 'rgba(230,240,255,.35)'); vg.addColorStop(1, 'rgba(230,240,255,0)'); c.fillStyle = vg; c.beginPath(); c.ellipse(W / 2, H * .3, W * .26, H * .24, 0, 0, 6.283); c.fill(); c.globalAlpha = Math.min(1, qa * 1.3); c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = H * .02; c.fillStyle = '#fff'; c.font = '900 ' + H * .09 + 'px "Arial Black","Impact",sans-serif'; c.fillText('MAX Q', W / 2, H * .24); c.font = '700 ' + H * .042 + 'px "IBM Plex Mono",monospace'; c.fillStyle = '#ffe9a8'; c.fillText(Math.round(CABV) + ' M/S  ·  MACH ' + mach.toFixed(1), W / 2, H * .33); c.restore(); }
      if (t < CB + .4) { c.fillStyle = 'rgba(0,0,0,' + (1 - (t - CB) / .4) + ')'; c.fillRect(0, 0, W, H); }
      if (t > END) { c.fillStyle = 'rgba(255,255,255,' + ease((t - END) / .9) + ')'; c.fillRect(0, 0, W, H); }
    }
  }
  /* rockets carrying satellites rush past as the balloon climbs (global old-timeline seconds) */
  var RK = [[21.5, .16, 1.05], [22.1, .84, .9], [22.7, .66, 1.2], [23.5, .3, .8], [24.2, .78, 1.0], [25.0, .12, .7]];
  function rockets(c, W, H, T) {
    RK.forEach(function (r, i) {
      var p = (T - r[0]) / 2.6; if (p < 0 || p > 1) { return; } var sc = H / 520 * r[2] * (1 + p * .5), x = W * r[1] + Math.sin(p * 6 + i) * 6, y = H * (1.3 - p * 1.7);
      c.save(); c.translate(x, y); c.scale(sc, sc);
      var fg = c.createLinearGradient(0, 40, 0, 190); fg.addColorStop(0, 'rgba(255,250,220,.95)'); fg.addColorStop(.25, 'rgba(255,170,70,.7)'); fg.addColorStop(1, 'rgba(255,110,40,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(-8, 40); c.lineTo(0, 190 + Math.sin(T * 40 + i) * 12); c.lineTo(8, 40); c.fill();
      var bg = c.createLinearGradient(-10, 0, 10, 0); bg.addColorStop(0, '#f4f6fa'); bg.addColorStop(.6, '#cfd5df'); bg.addColorStop(1, '#8a919e'); c.fillStyle = bg; c.strokeStyle = '#4a505a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, 40); c.lineTo(-10, -50); c.quadraticCurveTo(-10, -86, 0, -96); c.quadraticCurveTo(10, -86, 10, -50); c.lineTo(10, 40); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#d62828'; c.fillRect(-10, -20, 20, 8); c.fillStyle = '#2b2f37'; c.fillRect(-10, 24, 20, 6); c.fillStyle = '#9aa1ab'; c.beginPath(); c.moveTo(-10, 26); c.lineTo(-24, 46); c.lineTo(-10, 40); c.fill(); c.beginPath(); c.moveTo(10, 26); c.lineTo(24, 46); c.lineTo(10, 40); c.fill();
      c.fillStyle = '#e8ecf4'; c.beginPath(); c.ellipse(0, -52, 3.5, 6, 0, 0, 6.283); c.fill();
      satellite(c, 52, -70 - p * 30, .2, .5 + p * 1.5); c.restore();
    });
  }
  function space(c, W, H, T) {
    var k = T - 23.4, a = ease(k / 2.4), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix([90, 169, 255], [2, 3, 12], a)); g.addColorStop(1, mix([255, 226, 184], [10, 16, 48], a)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,' + a + ')'; SPARK.forEach(function (q, i) { c.fillRect(q[0] * W, q[1] * H * .9, 1 + (i % 3 === 0), 1 + (i % 3 === 0)); }); LINES.forEach(function (l) { c.fillRect(((l[1] * 7) % 1) * W, ((l[0] / 6.283) * H * .9), 2, 2); });
    var dn = ease((k - 4.6) / 1.7), er = H * lerp(1.2, 3.4, dn), ecy = H * lerp(1.75 - a * .45, .95, dn), cx = W / 2;
    var ag = c.createRadialGradient(cx, ecy, er * .985, cx, ecy, er * 1.07); ag.addColorStop(0, 'rgba(110,190,255,' + (.7 * a) + ')'); ag.addColorStop(.25, 'rgba(70,140,255,' + (.35 * a) + ')'); ag.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = ag; c.beginPath(); c.arc(cx, ecy, er * 1.07, 0, 6.283); c.fill();
    var eg = c.createRadialGradient(cx - er * .38, ecy - er * .62, er * .05, cx - er * .1, ecy - er * .15, er * 1.1); eg.addColorStop(0, '#bff3ff'); eg.addColorStop(.1, '#4fb3e8'); eg.addColorStop(.4, '#1767b8'); eg.addColorStop(.75, '#0a2f6e'); eg.addColorStop(1, '#020a1e'); c.fillStyle = eg; c.beginPath(); c.arc(cx, ecy, er, 0, 6.283); c.fill();
    c.save(); c.beginPath(); c.arc(cx, ecy, er, 0, 6.283); c.clip();
    [[-.3, -.82, .22], [.25, -.9, .18], [.6, -.7, .12], [-.6, -.65, .1]].forEach(function (b, bi) { var bx = cx + b[0] * er, by = ecy + b[1] * er, br = er * b[2], lg = c.createRadialGradient(bx - br * .5, by - br * .4, br * .1, bx, by, br * 1.6); lg.addColorStop(0, '#7cc06a'); lg.addColorStop(.5, '#3f8f4f'); lg.addColorStop(1, '#8c7a4a'); c.fillStyle = lg; c.beginPath(); c.ellipse(bx, by, br * 1.6, br, bi * .3, 0, 6.283); c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.5; c.stroke(); });
    for (var i = 0; i < 40; i++) { var cxp = cx + (((i * .6180339) % 1) - .5) * er * 1.7 + k * 5 * (1 + (i % 3) * .3), cyp = ecy - er * (.42 + ((i * .37) % 1) * .55), cr = er * (.05 + ((i * .21) % 1) * .09), cgr = c.createRadialGradient(cxp, cyp, 0, cxp, cyp, cr * 1.6); cgr.addColorStop(0, 'rgba(255,255,255,.62)'); cgr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cgr; c.beginPath(); c.ellipse(cxp, cyp, cr * 1.8, cr * .7, 0, 0, 6.283); c.fill(); }
    var sg = c.createRadialGradient(cx - er * .62, ecy - er * .9, er * .2, cx - er * .3, ecy - er * .3, er * 1.7); sg.addColorStop(0, 'rgba(0,4,16,0)'); sg.addColorStop(.55, 'rgba(0,4,16,.1)'); sg.addColorStop(1, 'rgba(0,4,16,.82)'); c.fillStyle = sg; c.fillRect(cx - er, ecy - er, er * 2, er * 2);
    c.fillStyle = 'rgba(255,214,130,.85)'; for (var cl = 0; cl < 70; cl++) { var lx = cx + er * (.15 + ((cl * .7548) % 1) * .8), ly = ecy - er * (.2 + ((cl * .5698) % 1) * .75); if ((lx - cx) * (lx - cx) + (ly - ecy) * (ly - ecy) < er * er * .96) { c.fillRect(lx, ly, 1.5 + (cl % 3 === 0), 1.5); } }
    var sp = c.createRadialGradient(cx - er * .45, ecy - er * .86, 0, cx - er * .45, ecy - er * .86, er * .12); sp.addColorStop(0, 'rgba(255,255,255,.55)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sp; c.fillRect(cx - er, ecy - er, er * 2, er * 2); c.restore();
    c.strokeStyle = 'rgba(160,215,255,' + (.6 * a) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(cx, ecy, er + 1, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    if (a > .4) { var fx = W * .08, fy = H * .1, fl = c.createRadialGradient(fx, fy, 0, fx, fy, H * .22); fl.addColorStop(0, 'rgba(255,250,225,' + (.95 * a) + ')'); fl.addColorStop(.15, 'rgba(255,230,170,' + (.45 * a) + ')'); fl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = fl; c.fillRect(0, 0, W, H * .45); var st = c.createLinearGradient(0, 0, W, 0); st.addColorStop(0, 'rgba(255,240,200,' + (.6 * a) + ')'); st.addColorStop(.5, 'rgba(255,240,200,0)'); c.fillStyle = st; c.fillRect(0, fy - 1.5, W, 3); [.25, .45, .7].forEach(function (gp, gi) { var gx = fx + (W * .5 - fx) * gp * 2, gy = fy + (H * .5 - fy) * gp * 2, gg = c.createRadialGradient(gx, gy, 0, gx, gy, H * (.03 + gi * .02)); gg.addColorStop(0, 'rgba(160,210,255,' + (.18 * a) + ')'); gg.addColorStop(1, 'rgba(160,210,255,0)'); c.fillStyle = gg; c.beginPath(); c.arc(gx, gy, H * (.03 + gi * .02), 0, 6.283); c.fill(); }); }
    if (a > .6) { [[.2, .22, .5, .3], [.78, .3, .4, -.2], [.62, .14, .3, .4]].forEach(function (s, i) { satellite(c, W * s[0] + Math.sin(T * .4 + i) * 10, H * s[1], H / 520 * s[2] * (1 + k * .01), s[3] + T * .05); }); }
    for (var u = 0; u < 1; u++) { var t0 = 24.4 + u * .62, q = (T - t0) / 1.5; if (q < 0 || q > 1) { continue; } var dir = u % 2 ? -1 : 1, x = dir > 0 ? lerp(-W * .1, W * 1.1, q) : lerp(W * 1.1, -W * .1, q), y = H * .56 - q * H * .06, ang = dir > 0 ? 0 : Math.PI; c.save(); c.globalAlpha = .95 * Math.min(1, q * 8, (1 - q) * 8); tri(c, x, y, ang + Math.sin(q * 5 + u) * .05, H / 170, 120); c.restore(); }
    { var pq = (T - 27.2) / 2.2; if (pq > 0 && pq < 1) { c.save(); c.globalAlpha = .8 * Math.min(1, pq * 6, (1 - pq) * 6); pill(c, lerp(W * 1.08, -W * .08, pq), H * (.3 + .06 * Math.sin(pq * 5)), Math.PI + Math.sin(pq * 5) * .06, H / 380, 26); c.restore(); } }
    if (k > 5.7 && k < 6.5) { c.fillStyle = 'rgba(255,255,255,' + ease((k - 5.8) / .6) + ')'; c.fillRect(0, 0, W, H); }
  }
  /* S5 (29.6-35.4): slow motion at the penthouse balcony. A shadow inside, lit only by the TV */
  function balcony(c, W, H, T) {
    var k = T - 29.6, e = ease(k / 2.2), sh = (1 - e) * H * .6, zm = 1 + k * .012;
    c.save(); c.translate(W / 2, H * .5); c.scale(zm, zm); c.translate(-W / 2, -H * .5); c.translate(0, sh);
    var g = c.createLinearGradient(0, -H, 0, H); g.addColorStop(0, '#070a1e'); g.addColorStop(1, '#2a2147'); c.fillStyle = g; c.fillRect(-W, -H * 1.5, 3 * W, 3.5 * H);
    SPARK.forEach(function (q, i) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(q[0] * W, q[1] * H * .4 - H * .3, 1.5, 1.5); });
    for (var i = 0; i < 30; i++) { var bx = (i / 30) * W * 1.1 - W * .05, bh = H * (.12 + ((i * 37) % 11) / 11 * .3); c.fillStyle = '#0d1129'; c.fillRect(bx, H * .95 - bh, W * .045, bh + H); c.fillStyle = 'rgba(255,214,120,.7)'; for (var w = 0; w < 14; w++) { if (((i * 7 + w * 3) % 5) < 2) { c.fillRect(bx + 6 + (w % 3) * 12, H * .95 - bh + 8 + Math.floor(w / 3) * 18, 5, 7); } } }
    c.fillStyle = '#10142c'; c.fillRect(0, H * .1, W, H * .72); c.fillStyle = '#05060c'; c.fillRect(W * .16, H * .16, W * .68, H * .56);
    var tv = .75 + Math.sin(T * 9) * .12 + Math.sin(T * 23) * .06, tw = W * .2, th = H * .15, tx = W * .62, ty = H * .27; var gl = c.createRadialGradient(tx + tw / 2, ty + th / 2, 0, tx + tw / 2, ty + th / 2, W * .35); gl.addColorStop(0, 'rgba(110,170,255,' + .5 * tv + ')'); gl.addColorStop(1, 'rgba(110,170,255,0)'); c.fillStyle = gl; c.fillRect(W * .16, H * .16, W * .68, H * .56);
    c.fillStyle = 'rgb(' + Math.round(60 + tv * 50) + ',' + Math.round(100 + tv * 50) + ',' + Math.round(170 + tv * 40) + ')'; c.fillRect(tx, ty, tw, th); c.fillStyle = 'rgba(0,0,0,.25)'; for (var l = 0; l < th; l += 5) { c.fillRect(tx, ty + l, tw, 1.5); }
    c.fillStyle = 'rgba(30,40,70,.9)'; c.fillRect(W * .2, H * .52, W * .3, H * .14); c.fillRect(W * .18, H * .46, W * .06, H * .2);
    var fx = W * .44, fy = H * .5, br = Math.sin(T * 1.6) * 1.5; c.fillStyle = '#020307'; c.beginPath(); c.ellipse(fx, fy - H * .12 + br, H * .035, H * .042, 0, 0, 6.283); c.fill(); c.beginPath(); c.moveTo(fx - H * .06, fy + H * .2); c.quadraticCurveTo(fx - H * .075, fy - H * .06, fx, fy - H * .09 + br); c.quadraticCurveTo(fx + H * .075, fy - H * .06, fx + H * .06, fy + H * .2); c.fill();
    c.strokeStyle = 'rgba(130,180,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx + H * .062, fy + H * .1); c.quadraticCurveTo(fx + H * .076, fy - H * .05, fx + H * .036, fy - H * .09 + br); c.stroke(); c.beginPath(); c.arc(fx + H * .018, fy - H * .12 + br, H * .04, -1.2, .7); c.stroke();
    c.fillStyle = 'rgba(20,24,44,.95)'; c.fillRect(W * .16 - 8, H * .14, 8, H * .6); c.fillRect(W * .84, H * .14, 8, H * .6); c.fillRect(W * .5 - 4, H * .14, 8, H * .6);
    c.fillStyle = '#3a3a48'; c.fillRect(-W, H * .8, 3 * W, H * 2); c.fillStyle = '#4b4b5c'; c.fillRect(-W, H * .8, 3 * W, 8); c.strokeStyle = 'rgba(0,0,0,.35)'; for (var tl = 0; tl < W * 1.5; tl += 90) { c.beginPath(); c.moveTo(tl, H * .8); c.lineTo((tl - W * .5) * 1.6 + W * .5, H * 2); c.stroke(); }
    c.fillStyle = 'rgba(150,190,255,.08)'; c.fillRect(W * .04, H * .62, W * .92, H * .2); c.strokeStyle = 'rgba(220,235,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(W * .02, H * .62); c.lineTo(W * .98, H * .62); c.stroke(); c.lineWidth = 3; for (var pp = .06; pp < .96; pp += .18) { c.beginPath(); c.moveTo(W * pp, H * .62); c.lineTo(W * pp, H * .84); c.stroke(); }
    c.restore(); c.fillStyle = 'rgba(255,255,255,.5)'; BUB.forEach(function (b, i) { var x = ((b[1] + T * .01 * (i % 3 + 1)) % 1) * W, y = ((b[0] + T * .008) % 1) * H; c.fillRect(x, y, 2, 2); });
    var vg = c.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    if (k > 1.5 && k < 5.4) { c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '700 ' + Math.max(11, H * .022) + 'px "IBM Plex Mono",monospace'; c.textAlign = 'right'; c.fillText('▶▶  SLOW MOTION', W - 30, H * .12); }
  }
  /* S6 (35.2-39.4): freefall down the tower and through the opening lobby doors */
  function fall(c, W, H, T) {
    var k = T - 35.2;
    if (k < 3.5) {
      var v = k * k * 700 + 120, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#070a1e'); g.addColorStop(1, '#2a2147'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      LINES.forEach(function (l, i) { var x = W * .6 + (l[1] - .1) * W * .5, y = ((l[0] * 100 + T * v * .6) % (H * 1.2)) - H * .1; c.fillStyle = 'rgba(255,214,120,.6)'; c.fillRect(x, H - y, 2, Math.min(90, 6 + v * .05)); });
      c.fillStyle = '#12163a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * .52, 0); c.lineTo(W * .52 - k * 30, H); c.lineTo(0, H); c.fill(); var off = (T * v) % 80;
      for (var r = -1; r < H / 80 + 2; r++) { for (var q = 0; q < 6; q++) { var y = r * 80 + off; c.fillStyle = (q + r + Math.floor(T * v / 80)) % 3 ? 'rgba(255,214,120,.75)' : 'rgba(90,120,200,.55)'; c.fillRect(W * .04 + q * W * .08, y, W * .05, 40 + Math.min(40, v * .02)); } }
      var s = Math.pow(ease(k / 3.5), 2.2) * .95 + .04, px = W * .56, py = H * .92; c.save(); c.translate(px, py); c.scale(s, s); c.fillStyle = '#2b2b3a'; c.fillRect(-W * .7, 0, W * 1.4, H); c.fillStyle = '#ffd34a'; c.fillRect(-W * .22, -H * .22, W * .44, H * .045); c.fillStyle = '#1a1620'; c.fillRect(-W * .2, -H * .175, W * .4, H * .18); c.fillStyle = '#ffe9a8'; c.font = '800 ' + H * .035 + 'px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('LOBBY', 0, -H * .185); c.restore();
      c.strokeStyle = 'rgba(255,255,255,' + Math.min(.6, k * .3) + ')'; c.lineWidth = 2; for (i = 0; i < 24; i++) { var lx = LINES[i][1] * W, ly = LINES[i][0] / 6.283 * H; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 40 + v * .08); c.stroke(); }
    } else {
      var o = ease((k - 3.5) / .7), z = 1 + (k - 3.5) * .5; c.save(); c.translate(W / 2, H * .5); c.scale(z, z); c.translate(-W / 2, -H * .5);
      var wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#3a2a18'); wg.addColorStop(1, '#1b140c'); c.fillStyle = wg; c.fillRect(0, 0, W, H); var lw = W * .1 + o * W * .3, gl2 = c.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, W * .5); gl2.addColorStop(0, 'rgba(255,240,200,1)'); gl2.addColorStop(1, 'rgba(255,200,110,.6)'); c.fillStyle = gl2; c.fillRect(W / 2 - lw, H * .12, lw * 2, H * .76);
      [-1, 1].forEach(function (sd) { var dx = W / 2 + sd * (W * .1 + o * W * .22); c.fillStyle = '#c9a24a'; c.fillRect(sd < 0 ? dx - W * .1 : dx, H * .12, W * .1, H * .76); c.fillStyle = 'rgba(140,200,230,.5)'; c.fillRect(sd < 0 ? dx - W * .09 : dx + W * .01, H * .14, W * .08, H * .72); });
      c.fillStyle = '#e8c766'; c.fillRect(W * .2, H * .06, W * .6, H * .05); c.fillStyle = '#4a3410'; c.font = '800 ' + H * .035 + 'px "Arial Black",sans-serif'; c.textAlign = 'center'; c.fillText('LOBBY', W / 2, H * .098); c.restore();
    }
  }
  var GR = null;
  function post(c, W, H, T) {
    if (!GR) { try { var g = document.createElement('canvas'); g.width = g.height = 160; var gc = g.getContext('2d'), id = gc.createImageData(160, 160), r = rng(77); for (var i = 0; i < id.data.length; i += 4) { var v = 90 + r() * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); GR = c.createPattern(g, 'repeat'); } catch (e) { GR = 0; } }
    c.save(); c.globalCompositeOperation = 'soft-light'; var cg = c.createLinearGradient(0, 0, 0, H); cg.addColorStop(0, 'rgba(60,150,190,.22)'); cg.addColorStop(1, 'rgba(255,150,70,.2)'); c.fillStyle = cg; c.fillRect(0, 0, W, H); c.restore();
    if (GR) { c.save(); c.globalAlpha = .1; c.globalCompositeOperation = 'overlay'; c.translate(Math.floor((T * 997) % 160), Math.floor((T * 613) % 160)); c.fillStyle = GR; c.fillRect(-160, -160, W + 320, H + 320); c.restore(); }
  }
  /* old film leader: the circle with the sweeping clock hand and a countdown from 3 */
  var LEAD = 3.4, TOT15 = 15.0, SEG = [[1.0, 3.0, .8, 7.4], [3.0, 5.4, 7.4, 19.4], [5.4, 7.4, 19.4, 28.4], [7.4, 8.6, 28.4, 33.0], [8.6, 11.9, 35.0, 46.6], [11.9, 15.0, 46.6, 59.8]];
  /* the intro is a 15 second montage: each scene plays in a short window and this maps real seconds U onto the scene's own timeline */
  function warp(U) { for (var i = 0; i < SEG.length; i++) { var g = SEG[i]; if (U < g[1] || i === SEG.length - 1) { return g[2] + (Math.min(U, g[1]) - g[0]) / (g[1] - g[0]) * (g[3] - g[2]); } } return 59.8; }
  function leader(c, W, H, T) {
    var m = Math.min(W, H), R = m * .33, cx = W / 2 + Math.sin(T * 37) * 2, cy = H / 2 + Math.cos(T * 29) * 2, ph = T - .3, n = ph < 0 ? 3 : Math.max(1, 3 - Math.floor(ph)), u = ph < 0 ? 0 : ph % 1;
    var bg = c.createRadialGradient(W / 2, H / 2, m * .1, W / 2, H / 2, Math.max(W, H) * .7); bg.addColorStop(0, '#d9d0b8'); bg.addColorStop(.6, '#b8af98'); bg.addColorStop(1, '#6f6754'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#26221b'; c.lineWidth = Math.max(2, m * .004); c.beginPath(); c.moveTo(0, cy); c.lineTo(W, cy); c.moveTo(cx, 0); c.lineTo(cx, H); c.stroke();
    c.lineWidth = m * .008; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.stroke(); c.lineWidth = m * .003; c.beginPath(); c.arc(cx, cy, R * .9, 0, 6.283); c.stroke(); c.beginPath(); c.arc(cx, cy, R * 1.12, 0, 6.283); c.stroke();
    if (ph >= 0) { c.fillStyle = 'rgba(30,26,20,.3)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * .9, -Math.PI / 2, -Math.PI / 2 + u * 6.283); c.closePath(); c.fill(); c.strokeStyle = 'rgba(30,26,20,.85)'; c.lineWidth = m * .006; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(-Math.PI / 2 + u * 6.283) * R * .9, cy + Math.sin(-Math.PI / 2 + u * 6.283) * R * .9); c.stroke(); }
    c.fillStyle = 'rgba(28,25,20,.93)'; c.font = '900 ' + R * 1.45 + 'px "Times New Roman",Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), cx + (Math.random() - .5) * 3, cy + R * .06 + (Math.random() - .5) * 3);
    c.fillStyle = '#26221b'; for (var tk = 0; tk < 4; tk++) { c.save(); c.translate(cx, cy); c.rotate(tk * Math.PI / 2); c.fillRect(-m * .004, -R * 1.12 - m * .03, m * .008, m * .03); c.restore(); }
    for (var i = 0; i < 160; i++) { c.fillStyle = Math.random() < .5 ? 'rgba(20,18,14,' + (Math.random() * .35) + ')' : 'rgba(255,255,245,' + (Math.random() * .35) + ')'; var sz = 1 + Math.random() * 2.2; c.fillRect(Math.random() * W, Math.random() * H, sz, sz); }
    for (var sc = 0; sc < 3; sc++) { if (Math.random() < .6) { var sx = Math.random() * W, sl = H * (.2 + Math.random() * .6), sy = Math.random() * (H - sl); c.strokeStyle = Math.random() < .5 ? 'rgba(255,255,240,.35)' : 'rgba(20,18,14,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (Math.random() - .5) * 3, sy + sl); c.stroke(); } }
    var vg = c.createRadialGradient(W / 2, H / 2, m * .3, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,' + (.03 + Math.random() * .07) + ')'; c.fillRect(0, 0, W, H); if (T < .3) { c.fillStyle = 'rgba(0,0,0,' + (1 - T / .3) + ')'; c.fillRect(0, 0, W, H); }
    if (T > LEAD - .12) { c.fillStyle = 'rgba(0,0,0,' + (T - (LEAD - .12)) / .12 + ')'; c.fillRect(0, 0, W, H); }
  }
  var DR = [], r5 = rng(5); for (var di = 0; di < 260; di++) { DR.push({ a: -Math.PI * (.08 + .84 * r5()), sp: .25 + r5() * .95, sz: 1.4 + r5() * 4.8 }); }
  /* the water entry: a white column and crown of spray, thrown droplets with streaks, then the cloud of bubbles and foam as we plunge under */
  function splash(c, W, H, su) {
    var cx = W / 2, cy = H * .56, dive = ease((su - .28) / .3), clear = 1 - ease((su - .6) / .5);
    if (dive < 1) {
      c.save(); c.globalAlpha = 1 - dive * .6;
      for (var k = 0; k < 16; k++) { var f = k / 15, u2 = ease(su / .5), py = cy - f * H * .36 * u2, pw = W * (.02 + .07 * (1 - f * .6)) * (.4 + u2), pg = c.createRadialGradient(cx + Math.sin(k * 2.1) * W * .01, py, 0, cx, py, pw); pg.addColorStop(0, 'rgba(255,255,255,.9)'); pg.addColorStop(.6, 'rgba(225,240,252,.55)'); pg.addColorStop(1, 'rgba(210,230,250,0)'); c.fillStyle = pg; c.beginPath(); c.ellipse(cx, py, pw * 1.3, pw, 0, 0, 6.283); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7 * (1 - su * .6); c.beginPath(); c.ellipse(cx, cy + H * .03, W * .35 * ease(su / .6), H * .07 * ease(su / .6), 0, 0, 6.283); c.stroke(); c.lineWidth = 3; c.beginPath(); c.ellipse(cx, cy + H * .03, W * .22 * ease(su / .6), H * .045 * ease(su / .6), 0, 0, 6.283); c.stroke();
      DR.forEach(function (d) { var tt = su, x = cx + Math.cos(d.a) * d.sp * W * .6 * tt, y = cy + Math.sin(d.a) * d.sp * H * 1.1 * tt + H * 1.7 * tt * tt, x0 = cx + Math.cos(d.a) * d.sp * W * .6 * (tt - .035), y0 = cy + Math.sin(d.a) * d.sp * H * 1.1 * (tt - .035) + H * 1.7 * (tt - .035) * (tt - .035); c.strokeStyle = 'rgba(235,245,255,.5)'; c.lineWidth = d.sz * .55; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); var dg = c.createRadialGradient(x - d.sz * .3, y - d.sz * .3, 0, x, y, d.sz * 1.4); dg.addColorStop(0, 'rgba(255,255,255,.95)'); dg.addColorStop(1, 'rgba(190,220,245,.15)'); c.fillStyle = dg; c.beginPath(); c.arc(x, y, d.sz, 0, 6.283); c.fill(); });
      c.restore();
    }
    if (su > .25 && su < .5) { c.fillStyle = 'rgba(255,255,255,' + (.5 - Math.abs(su - .35) * 3.3) + ')'; c.fillRect(0, 0, W, H); }
    if (dive > 0) {
      c.save(); c.globalAlpha = Math.min(1, dive) * clear; var wg = c.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, '#7fd3d0'); wg.addColorStop(.35, '#1f8fb8'); wg.addColorStop(1, '#06305e'); c.fillStyle = wg; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,.14)'; for (var rr = 0; rr < 6; rr++) { var rx = W * (rr * .19 - .05) + Math.sin(su * 3 + rr) * 20; c.beginPath(); c.moveTo(rx, 0); c.lineTo(rx + 60, 0); c.lineTo(rx + 220, H); c.lineTo(rx + 90, H); c.fill(); }
      for (var fb = 0; fb < 70; fb++) { var fx = cx + (Math.sin(fb * 12.9) * .5) * W * .8, fy = H * (.15 + ((fb * .37) % 1) * .75) - su * H * .35, fr = (20 + (fb % 7) * 14) * (1 + su * .5), fg = c.createRadialGradient(fx, fy, 0, fx, fy, fr); fg.addColorStop(0, 'rgba(255,255,255,' + (.5 * (1 - su * .6)) + ')'); fg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = fg; c.beginPath(); c.arc(fx, fy, fr, 0, 6.283); c.fill(); }
      for (var bb = 0; bb < 130; bb++) { var bx = cx + Math.sin(bb * 7.7) * W * .5, by = H * (1.1 - ((bb * .6180339 + su * (.7 + (bb % 5) * .25)) % 1.2)), br = 2 + (bb % 6) * 2.4; c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2; c.beginPath(); c.arc(bx, by, br, 0, 6.283); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(bx - br * .35, by - br * .35, br * .22, 0, 6.283); c.fill(); }
      c.restore();
    }
  }
  function frame(c, W, H, T, U) {
    c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    if (T < 7.4) { dog(c, W, H, Math.min(T, 7.0)); }
    else if (T < 19.4) { under(c, W, H, 7.4 + (T - 7.4) * 7.9 / 12); }
    else if (T < 28.4) { balloon(c, W, H, 15.3 + (T - 19.4) * 8.3 / 9); }
    else if (T < 33.0) { cruise(c, W, H, (T - 28.4) * 2); }
    else if (T < 46.6) { rocketScene(c, W, H, T - 33.0); }
    else { space(c, W, H, Math.min(29.85, 23.6 + (T - 46.6) * 6.25 / 13)); }
    if (T >= 6.7 && T < 8.0) { splash(c, W, H, T - 6.7); }
    flash(c, W, H, T, 19.2, .5); flash(c, W, H, T, 28.4, .4); flash(c, W, H, T, 33.0, .3); flash(c, W, H, T, 46.6, .5);
    if (U === undefined) {
    cap(c, W, H, 'YOUR TRIP, MADE EASY', .3, 3.6, T, '#e5322d', 'Real agents plan it. You just go.'); cap(c, W, H, 'TRAVEL SMARTER', 3.8, 7.0, T, '#1769d6', 'Guides, deals and gear, all in one place.');
    cap(c, W, H, 'BOOK RIGHT HERE', 8.4, 13.4, T, '#e0a000', 'Flights, cruises, hotels, rentals and tours, all on this site.'); cap(c, W, H, 'FOLLOW THE SECRET AGENT', 13.8, 19.0, T, '#1f8fb8', 'Read his field dispatches in the Journal.'); cap(c, W, H, 'VISIT THE LOBBY', 19.8, 23.8, T, '#c98a3a', 'Meet the specialists and match the best trip for you.'); cap(c, W, H, 'PLAY THE GAMES', 24.2, 28.2, T, '#e5322d', 'Arcade games while you plan.'); cap(c, W, H, 'SAIL IN STYLE', 28.8, 32.8, T, '#0a8f8f', 'Cruises, matched to you, right on this site.'); cap(c, W, H, 'LIFTOFF!', 36.4, 41.6, T, '#e5322d', 'Your next trip is one click away.'); cap(c, W, H, 'EVERYTHING IN ONE PLACE', 47.4, 51.2, T, '#0a8f8f', 'Flights, cruises, hotels, rentals and tours.'); cap(c, W, H, 'THE BIG PICTURE', 56.0, 58.4, T, '#1769d6', 'Every trip starts here.');
    facet(c, W, H, 'One planet. Seven continents, five oceans.', 49.6, 52.0, T); facet(c, W, H, 'Rainforests, glaciers, deserts and coral reefs.', 52.2, 54.6, T); facet(c, W, H, 'Over 7,000 languages, and a way to say welcome in every one.', 54.8, 57.2, T);
    } else {
      cap(c, W, H, 'YOUR TRIP, MADE EASY', 1.0, 2.9, U, '#e5322d', 'Real agents plan it. You just go.'); cap(c, W, H, 'BOOK RIGHT HERE', 3.1, 5.2, U, '#e0a000', 'Flights, cruises, hotels, rentals and tours.'); cap(c, W, H, 'PLAY THE GAMES', 5.5, 7.4, U, '#c98a3a', 'Meet the specialists. Match your trip.'); cap(c, W, H, 'LIFTOFF!', 9.0, 11.4, U, '#d62828', 'Your next trip is one click away.');
      facet(c, W, H, 'One planet. Seven continents, five oceans.', 12.0, 13.4, U); cap(c, W, H, 'THE BIG PICTURE', 12.9, 14.5, U, '#1769d6', 'Every trip starts here.');
    }
    post(c, W, H, T);
    var bh = H * .07; c.fillStyle = '#000'; c.fillRect(0, 0, W, bh); c.fillRect(0, H - bh, W, bh);
    var vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .8); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    c.restore();
    var wf = U === undefined ? ease((T - 58.2) / 1.5) : ease((U - 14.1) / .9); if (wf > 0) { c.fillStyle = 'rgba(255,255,255,' + Math.min(1, wf) + ')'; c.fillRect(0, 0, W, H); } /* after the Big Picture caption: fade to white, then the page opens from the white */
  }
  function facet(c, W, H, text, t0, t1, T) {
    if (T < t0 || T > t1) { return; } var a = Math.min(1, (T - t0) / .5, (t1 - T) / .5), fs = Math.max(14, H * .034); c.save(); c.globalAlpha = a; c.font = 'italic 600 ' + fs + 'px "IBM Plex Sans",Georgia,serif'; c.textAlign = 'center'; var w = c.measureText(text).width + fs * 2, y = H * .83, x = W / 2;
    c.fillStyle = 'rgba(4,10,28,.55)'; c.beginPath(); if (c.roundRect) { c.roundRect(x - w / 2, y - fs * 1.1, w, fs * 1.9, fs); } else { c.rect(x - w / 2, y - fs * 1.1, w, fs * 1.9); } c.fill(); c.strokeStyle = 'rgba(160,215,255,.5)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#eaf6ff'; c.shadowColor = 'rgba(80,160,255,.8)'; c.shadowBlur = fs * .5; c.fillText(text, x, y + fs * .2); c.restore();
  }

  /* ---- THE AGENT'S JOURNEY intro: follows the Secret Agent along the real legs in window.TRAVEL. Never invents places: coordinates come from the leg's own ll:[lat,lon] or the small PLACE_LL table below. ---- */
  var PLACE_LL = [[/jamaica/i, 18.35, -77.3], [/bahamas/i, 25.0, -77.4], [/fort lauderdale/i, 26.1, -80.1], [/new york/i, 40.7, -74.0], [/oregon/i, 45.5, -122.7], [/louisville/i, 38.25, -85.76], [/santa claus, indiana|evansville/i, 38.1, -86.9]];
  var KIND_TAG = { relax: 'STAYED', stay: 'STAYED', mission: 'DID', tour: 'DID', air: 'FLEW', sea: 'SAILED', road: 'DROVE' };
  var JTOT = 15.0, JIN = 2.6, JOUT = 12.4;
  function jStops() {
    var out = [], L = (root.TRAVEL || []); for (var i = 0; i < L.length; i++) {
      var l = L[i], ll = l.ll || null, nm = (l.to || '') + ' ' + (l.place || '');
      if (!ll) { for (var k = 0; k < PLACE_LL.length; k++) { if (PLACE_LL[k][0].test(nm)) { ll = [PLACE_LL[k][1], PLACE_LL[k][2]]; break; } } }
      if (ll) { out.push({ lat: ll[0], lon: ll[1], leg: l }); }
    } return out.slice(0, 6);
  }
  function wrapT(c, t, maxW) { var w = t.split(' '), ln = [], cur = ''; for (var i = 0; i < w.length; i++) { var tr = cur ? cur + ' ' + w[i] : w[i]; if (c.measureText(tr).width > maxW && cur) { ln.push(cur); cur = w[i]; } else { cur = tr; } } if (cur) { ln.push(cur); } return ln; }
  function journey(c, W, H, U, stops) {
    var G = root.WorldGeo || {}, n = stops.length, u = Math.max(Math.min(W / 640, H / 420, 2.2), .95 * W / innerWidth), kk = W / innerWidth, ease3 = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    var span = (JOUT - JIN) / Math.max(1, n), idx = Math.max(0, Math.min(n - 1, Math.floor((U - JIN) / span))), lt = (U - JIN - idx * span) / span, st = stops[idx], pv = idx > 0 ? stops[idx - 1] : null;
    var zW = 1.0, zS = 34, cx, cy, z;
    if (U < JIN) { var a = ease3((U - .5) / (JIN - .5)); cx = -40 + (st.lon + 40) * a; cy = 20 + (st.lat - 20) * a; z = Math.exp(Math.log(zW) + (Math.log(zS) - Math.log(zW)) * a); }
    else if (U < JOUT) { var q = ease3(lt / .3); if (pv && lt < .3) { cx = pv.lon + (st.lon - pv.lon) * q; cy = pv.lat + (st.lat - pv.lat) * q; z = zS * Math.pow(.12, Math.sin(Math.PI * q)); } else { cx = st.lon; cy = st.lat; z = zS; } }
    else { var b = ease3((U - JOUT) / 1.4); cx = st.lon * (1 - b) - 40 * b; cy = st.lat * (1 - b) + 20 * b; z = zS * Math.pow(zW / zS, b); }
    var ppd = z * W / 360, X = function (lo) { return W / 2 + (lo - cx) * ppd; }, Y = function (la) { return H / 2 - (la - cy) * ppd; };
    var bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#071a33'); bg.addColorStop(1, '#0c2f52'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(120,180,255,.12)'; c.lineWidth = 1; var gs = z > 12 ? 2 : z > 3 ? 10 : 30;
    for (var lo = -180; lo <= 180; lo += gs) { c.beginPath(); c.moveTo(X(lo), 0); c.lineTo(X(lo), H); c.stroke(); } for (var la = -90; la <= 90; la += gs) { c.beginPath(); c.moveTo(0, Y(la)); c.lineTo(W, Y(la)); c.stroke(); }
    var land = Object.assign({}, G); land['Jamaica'] = [-78.35, 18.45, -77.6, 18.52, -76.9, 18.4, -76.3, 18.15, -76.35, 17.9, -77.2, 17.85, -77.85, 18.0];
    c.fillStyle = '#1d4a52'; c.strokeStyle = '#6fc2a0'; c.lineWidth = Math.max(1.2, u * 1.4);
    Object.keys(land).forEach(function (k) { var p = land[k]; c.beginPath(); for (var i = 0; i < p.length; i += 2) { var x = X(p[i]), y = Y(p[i + 1]); if (i) { c.lineTo(x, y); } else { c.moveTo(x, y); } } c.closePath(); c.fill(); c.stroke(); });
    var shown = U < JIN ? 0 : idx + (lt > .3 ? 1 : lt / .3) * (idx ? 1 : 0);
    if (n > 1) { c.save(); c.setLineDash([6 * u, 6 * u]); c.strokeStyle = 'rgba(255,190,70,.9)'; c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(X(stops[0].lon), Y(stops[0].lat)); for (var i2 = 1; i2 < n; i2++) { if (i2 > shown) { var f0 = shown - (i2 - 1); if (f0 > 0) { var A = stops[i2 - 1], B = stops[i2]; c.lineTo(X(A.lon + (B.lon - A.lon) * f0), Y(A.lat + (B.lat - A.lat) * f0)); } break; } c.lineTo(X(stops[i2].lon), Y(stops[i2].lat)); } c.stroke(); c.restore(); }
    for (var i3 = 0; i3 < n; i3++) { var s3 = stops[i3], px = X(s3.lon), py = Y(s3.lat), reached = U >= JIN + i3 * span + (i3 ? span * .3 : 0) || (i3 === 0 && U > JIN - .4);
      if (!reached) { continue; } var pul = 1 + .18 * Math.sin(U * 5); c.fillStyle = 'rgba(255,190,70,.28)'; c.beginPath(); c.arc(px, py, 22 * u * pul, 0, 7); c.fill(); c.fillStyle = '#ffbe46'; c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.beginPath(); c.arc(px, py, 7 * u, 0, 7); c.fill(); c.stroke(); }
    var ax = X(st.lon), ay = Y(st.lat); if (pv && U >= JIN && lt < .3) { var qq = ease3(lt / .3); ax = X(pv.lon + (st.lon - pv.lon) * qq); ay = Y(pv.lat + (st.lat - pv.lat) * qq); }
    if (U < JIN) { ay -= (1 - ease3((U - 1.4) / 1.0)) * H * .5; }
    var ms = 15 * u; c.save(); c.translate(ax, ay - 24 * u); c.fillStyle = '#3b4086'; c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.fillRect(-ms, -ms, ms * 2, ms * 2); c.strokeRect(-ms, -ms, ms * 2, ms * 2);
    c.strokeStyle = '#39ff88'; c.lineWidth = 1.6 * u; c.beginPath(); c.arc(0, 0, ms * .55, 0, 7); c.moveTo(-ms * .8, 0); c.lineTo(ms * .8, 0); c.moveTo(0, -ms * .8); c.lineTo(0, ms * .8); c.stroke(); c.restore();
    var f = function (px, wt) { return (wt || 700) + ' ' + Math.round(px * u) + 'px "IBM Plex Mono",monospace'; };
    c.textAlign = 'center'; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, W, 40 * u);
    c.font = f(15); c.fillStyle = '#ffbe46'; c.fillText('SECRET AGENT  •  THE AGENT’S PAGE', W / 2, 26 * u);
    if (U < JIN) { c.globalAlpha = Math.min(1, U / .5) * (1 - ease3((U - 2.0) / .6)); c.font = f(36, 800); c.fillStyle = '#fff'; c.fillText('FOLLOW THE AGENT', W / 2, H * .5); c.font = f(16); c.fillStyle = '#9fd0ff'; c.fillText('Stay where he stayed. Do what he did.', W / 2, H * .5 + 30 * u); c.globalAlpha = 1; }
    if (U >= JIN + .3 && U < JOUT) { var l = st.leg, cardT = (U - JIN - idx * span), ca = ease3((cardT - (idx ? .6 : .2)) / .5) * (1 - (idx < n - 1 ? ease3((cardT - span + .4) / .4) : 0));
      if (ca > .01) { var cw = Math.min(W * .92, 520 * u), chh, x0 = (W - cw) / 2, pad = 14 * u, tag = KIND_TAG[l.kind] || 'VISITED', sent = (l.story || '').split(/(?<=[.!?])\s/)[0], bk = (l.links && l.links[0] && l.links[0].l) || '';
        c.font = f(13, 500); var sl = wrapT(c, sent, cw - pad * 2).slice(0, 3); c.font = f(13, 700); var bl = bk ? wrapT(c, bk, cw - pad * 2 - 16 * u).slice(0, 2) : []; c.font = f(19, 800); var tl = wrapT(c, l.title || '', cw - pad * 2).slice(0, 2);
        chh = pad * 2 + 18 * u + tl.length * 24 * u + 20 * u + sl.length * 18 * u + (bl.length ? 14 * u + bl.length * 18 * u + 12 * u : 0); var y0 = H - chh - 76 * kk + (1 - ca) * 30 * u;
        c.save(); c.globalAlpha = ca; c.fillStyle = 'rgba(6,14,30,.9)'; c.strokeStyle = '#ffbe46'; c.lineWidth = 2 * u; c.beginPath(); if (c.roundRect) { c.roundRect(x0, y0, cw, chh, 12 * u); } else { c.rect(x0, y0, cw, chh); } c.fill(); c.stroke(); c.textAlign = 'left'; var yy = y0 + pad + 12 * u;
        c.font = f(13); c.fillStyle = '#39ff88'; c.fillText('AGENT ' + tag + ' • STOP ' + (idx + 1) + ' OF ' + n, x0 + pad, yy); yy += 8 * u;
        c.font = f(19, 800); c.fillStyle = '#fff'; tl.forEach(function (t) { yy += 24 * u; c.fillText(t, x0 + pad, yy); }); yy += 4 * u;
        c.font = f(12, 500); c.fillStyle = '#9fd0ff'; if (l.when) { yy += 16 * u; c.fillText(l.when, x0 + pad, yy); }
        c.font = f(13, 500); c.fillStyle = '#dfe9f7'; sl.forEach(function (t) { yy += 18 * u; c.fillText(t, x0 + pad, yy); });
        if (bl.length) { yy += 12 * u; var bh2 = bl.length * 18 * u + 12 * u; c.fillStyle = '#e5322d'; c.beginPath(); if (c.roundRect) { c.roundRect(x0 + pad, yy, cw - pad * 2, bh2, 8 * u); } else { c.rect(x0 + pad, yy, cw - pad * 2, bh2); } c.fill(); c.fillStyle = '#fff'; c.font = f(13, 700); bl.forEach(function (t, k) { c.fillText((k ? '   ' : '▶ ') + t, x0 + pad + 8 * u, yy + 18 * u + k * 18 * u - 3 * u); }); }
        c.restore(); } }
    if (U >= JOUT) { c.globalAlpha = ease3((U - JOUT) / .6); c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(0, H * .3, W, H * .24); c.textAlign = 'center'; var fit = function (t, px, wt) { var z = px; c.font = f(z, wt); while (c.measureText(t).width > W * .92 && z > 8) { z -= 1; c.font = f(z, wt); } }; var t1 = 'BOOK WHERE HE’S BEEN', t2 = 'Every stop and every deal, in the Agent’s travel log.'; fit(t1, 30, 800); c.fillStyle = '#fff'; c.fillText(t1, W / 2, H * .39); fit(t2, 15, 700); c.fillStyle = '#ffbe46'; c.fillText(t2, W / 2, H * .39 + 30 * u); c.globalAlpha = 1; }
    var wf = ease3((U - 14.2) / .8); if (wf > 0) { c.fillStyle = 'rgba(255,255,255,' + wf + ')'; c.fillRect(0, 0, W, H); }
  }

  /* ---- 1960s TITLE SEQUENCE intro (upscale, cinematic): Saul Bass style flat colour, gold, iris transitions. Reels: where the Agent has been (real stops from window.TRAVEL), what he packed (shop), how he plays (arcade), then the title. ---- */
  var T60 = { A: [0, 4.2], B: [4.2, 7.6], C: [7.6, 10.8], D: [10.8, 16.0] }, T60CTA = 1.9;
  var GOLD = '#c9a24b', IVORY = '#f3ead3', INK = '#0b0b0d', CRIM = '#8e1b14', TEAL = '#0f4c5c';
  function e3(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function t60(c, W, H, txt, x, y, px, col, wt, al, fam, tr, maxW) {
    var z = px; c.font = (wt || 700) + ' ' + Math.round(z) + 'px ' + (fam || 'Georgia,"Times New Roman",serif'); try { c.letterSpacing = (tr || 0) * z + 'px'; } catch (e) { }
    while (maxW && c.measureText(txt).width > maxW && z > 8) { z -= 1; c.font = (wt || 700) + ' ' + Math.round(z) + 'px ' + (fam || 'Georgia,"Times New Roman",serif'); try { c.letterSpacing = (tr || 0) * z + 'px'; } catch (e) { } }
    c.fillStyle = col; c.textAlign = al || 'center'; c.fillText(txt, x, y); try { c.letterSpacing = '0px'; } catch (e) { } return z;
  }
  function rule60(c, x, y, w, col) { c.strokeStyle = col || GOLD; c.lineWidth = Math.max(1, w / 400); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke(); }
  function sun60(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function palm60(c, x, y, h, lean, t, col) {
    var sw = Math.sin(t * 1.3) * h * .02; c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = h * .035; var tx = x + lean * h, ty = y - h;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * h * .1, y - h * .6, tx + sw, ty); c.stroke();
    for (var i = 0; i < 8; i++) { var a = -Math.PI / 2 + (i - 3.5) * .42 + Math.sin(t * 1.3 + i) * .03, L = h * (.42 + (i % 2) * .07), ex = tx + sw + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + L * .45 * Math.abs(Math.sin((i - 3.5) * .4));
      c.beginPath(); c.moveTo(tx + sw, ty); c.quadraticCurveTo(tx + sw + Math.cos(a) * L * .6, ty + Math.sin(a) * L * .9 - h * .05, ex, ey); c.quadraticCurveTo(tx + sw + Math.cos(a) * L * .55, ty + Math.sin(a) * L * .5, tx + sw, ty); c.fill(); c.lineWidth = h * .012; c.stroke(); c.lineWidth = h * .035; }
  }
  function jet60(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x + s, y); c.lineTo(x - s * .5, y - s * .13); c.lineTo(x - s * .8, y - s * .5); c.lineTo(x - s * .9, y - s * .5); c.lineTo(x - s * .7, y - s * .1); c.lineTo(x - s * .95, y - s * .05); c.lineTo(x - s * .95, y + s * .05); c.lineTo(x - s * .7, y + s * .1); c.lineTo(x - s * .9, y + s * .5); c.lineTo(x - s * .8, y + s * .5); c.lineTo(x - s * .5, y + s * .13); c.closePath(); c.fill(); }
  function cross60(c, x, y, r, col, lw) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, 7); c.moveTo(x - r * 1.5, y); c.lineTo(x - r * .4, y); c.moveTo(x + r * .4, y); c.lineTo(x + r * 1.5, y); c.moveTo(x, y - r * 1.5); c.lineTo(x, y - r * .4); c.moveTo(x, y + r * .4); c.lineTo(x, y + r * 1.5); c.stroke(); }
  function case60(c, x, y, w, h, t) {
    c.save(); c.translate(x, y); c.fillStyle = '#6b3a1e'; c.beginPath(); if (c.roundRect) { c.roundRect(-w / 2, -h / 2, w, h, h * .08); } else { c.rect(-w / 2, -h / 2, w, h); } c.fill(); c.strokeStyle = GOLD; c.lineWidth = h * .025; c.stroke();
    c.fillStyle = GOLD; c.fillRect(-w * .3, -h / 2, w * .04, h); c.fillRect(w * .26, -h / 2, w * .04, h); c.strokeStyle = '#3d2210'; c.lineWidth = h * .05; c.beginPath(); c.moveTo(-w * .12, -h / 2); c.lineTo(-w * .12, -h / 2 - h * .16); c.lineTo(w * .12, -h / 2 - h * .16); c.lineTo(w * .12, -h / 2); c.stroke();
    c.fillStyle = GOLD; c.fillRect(-w * .06, -h * .1, w * .12, h * .14); var st = [[-.4, .18, '#c4452b'], [.38, -.2, IVORY], [-.34, -.26, TEAL], [.18, .22, '#c4452b']]; st.forEach(function (q, i) { c.fillStyle = q[2]; c.beginPath(); c.arc(w * q[0], h * q[1], h * .09, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = h * .01; c.stroke(); }); c.restore();
  }
  function shades60(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.ellipse(x - s * .28, y, s * .24, s * .16, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + s * .28, y, s * .24, s * .16, 0, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = s * .05; c.beginPath(); c.moveTo(x - s * .05, y - s * .03); c.quadraticCurveTo(x, y - s * .09, x + s * .05, y - s * .03); c.stroke(); }
  function sceneA(c, W, H, t, S, kk) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d2542f'); g.addColorStop(.62, CRIM); g.addColorStop(1, '#4a0f0b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    var hz = H * .62, rise = e3(t / 2.4); sun60(c, W * .68, hz - S * .02 - rise * S * .12, S * .13, IVORY);
    c.fillStyle = TEAL; c.fillRect(0, hz, W, H - hz); for (var i = 0; i < 6; i++) { c.strokeStyle = 'rgba(243,234,211,' + (.5 - i * .07) + ')'; c.lineWidth = Math.max(1, S * .004); c.beginPath(); var yy = hz + S * (.03 + i * .045); for (var x = 0; x <= W; x += 8) { var y = yy + Math.sin(x / (S * .05) + t * 1.4 + i) * S * .006; if (x) { c.lineTo(x, y); } else { c.moveTo(x, y); } } c.stroke(); }
    c.fillStyle = INK; c.fillRect(0, hz - 1, W, 2); palm60(c, W * .18, hz + S * .03, S * .5, .22, t, INK); palm60(c, W * .1, hz + S * .05, S * .34, .12, t + 1, INK);
    var L = root.TRAVEL || [], n = Math.max(1, Math.min(3, L.length)), li = n > 1 ? Math.min(n - 1, Math.floor(t / (3.4 / n))) : 0, lg = L[li];
    var a = e3((t - .9) / .6) * (1 - (t > 3.8 ? e3((t - 3.8) / .4) : 0)); c.save(); c.globalAlpha = Math.max(0, a);
    t60(c, W, H, 'FILE No. 1', W / 2, H * .17, S * .03, GOLD, 600, 'center', null, .5, W * .9); t60(c, W, H, 'WHERE WILL YOU GO?', W / 2, H * .17 + S * .07, S * .055, IVORY, 700, 'center', null, .12, W * .92); rule60(c, W / 2, H * .17 + S * .095, Math.min(W * .6, S * .6));
    { var bh = S * .34, cy0 = H * .91 - bh + S * .04, bw = Math.min(W * .92, S * .9), bx = W / 2 - bw / 2;
      c.fillStyle = 'rgba(11,11,13,.84)'; c.fillRect(bx, cy0 - S * .04, bw, bh); c.strokeStyle = GOLD; c.lineWidth = Math.max(1.2, S * .004); c.strokeRect(bx + S * .008, cy0 - S * .032, bw - S * .016, bh - S * .016);
      var jt = '“Was the sunrise more yellow? Was the sunset more red? And I thought, orange you glad there’s both, instead?”', jz = S * .033; c.font = 'italic 400 ' + Math.round(jz) + 'px Georgia,"Times New Roman",serif'; try { c.letterSpacing = '0px'; } catch (e) { }
      var jl = wrapT(c, jt, bw * .86); c.fillStyle = IVORY; c.textAlign = 'center'; jl.forEach(function (ln, k) { c.fillText(ln, W / 2, cy0 + S * .06 + k * jz * 1.35); });
      var by = cy0 + S * .06 + jl.length * jz * 1.35 + S * .02; rule60(c, W / 2, by - S * .012, Math.min(bw * .5, S * .4));
      t60(c, W, H, 'BOOK A TRIP LIKE THIS ONE', W / 2, by + S * .025, S * .03, '#f2c14e', 700, 'center', 'Arial,sans-serif', .04, bw * .92); } c.restore();
  }
  function sceneB(c, W, H, t, S) {
    c.fillStyle = TEAL; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(243,234,211,.07)'; for (var i = 0; i < 9; i++) { c.beginPath(); c.arc(W / 2, H * .56, S * (.14 + i * .07), 0, 7); c.lineWidth = S * .006; c.strokeStyle = 'rgba(201,162,75,' + (.25 - i * .02) + ')'; c.stroke(); }
    var pop = e3(t / .8), bob = Math.sin(t * 1.6) * S * .006; case60(c, W / 2, H * .6 + bob, S * .5 * pop, S * .32 * pop, t);
    var it = [[-.36, -.14, 0], [.36, -.12, 1], [-.3, .22, 2], [.34, .22, 3]]; it.forEach(function (q, k) { var a = e3((t - .5 - k * .22) / .5); if (a <= 0) { return; } c.save(); c.globalAlpha = a; var x = W / 2 + q[0] * S * 1.1, y = H * .6 + q[1] * S + (1 - a) * S * .1;
      if (q[2] === 0) { shades60(c, x, y, S * .16, INK); } else if (q[2] === 1) { c.fillStyle = '#1d3a6b'; c.fillRect(x - S * .05, y - S * .07, S * .1, S * .14); c.strokeStyle = GOLD; c.lineWidth = S * .004; c.strokeRect(x - S * .05, y - S * .07, S * .1, S * .14); sun60(c, x, y, S * .025, GOLD); } else if (q[2] === 2) { c.fillStyle = IVORY; c.beginPath(); c.ellipse(x, y, S * .08, S * .025, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - S * .02, S * .05, S * .03, 0, Math.PI, 0); c.fill(); c.fillStyle = CRIM; c.fillRect(x - S * .05, y - S * .02, S * .1, S * .008); } else { c.fillStyle = INK; c.fillRect(x - S * .06, y - S * .035, S * .12, S * .07); sun60(c, x, y, S * .026, GOLD); sun60(c, x, y, S * .014, INK); } c.restore(); });
    var a2 = e3((t - .3) / .5); c.save(); c.globalAlpha = a2; t60(c, W, H, 'FILE No. 2', W / 2, H * .17, S * .03, GOLD, 600, 'center', null, .5, W * .9); t60(c, W, H, 'WHAT WILL YOU PACK?', W / 2, H * .17 + S * .07, S * .055, IVORY, 700, 'center', null, .12, W * .92); rule60(c, W / 2, H * .17 + S * .095, Math.min(W * .6, S * .6));
    t60(c, W, H, 'Shop the gear for your own trip', W / 2, H * .9, S * .03, GOLD, 400, 'center', null, .08, W * .9); c.restore();
  }
  function sceneC(c, W, H, t, S) {
    c.fillStyle = INK; c.fillRect(0, 0, W, H); var cx = W / 2, cy = H * .55; for (var i = 1; i < 7; i++) { c.strokeStyle = 'rgba(201,162,75,' + (.55 - i * .07) + ')'; c.lineWidth = Math.max(1, S * .004); c.beginPath(); c.arc(cx, cy, S * .06 * i * (1 + .03 * Math.sin(t * 2 + i)), 0, 7); c.stroke(); }
    c.fillStyle = CRIM; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, S * .4, t * 2.2, t * 2.2 + .5); c.closePath(); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
    cross60(c, cx + Math.sin(t * 1.7) * S * .12, cy + Math.cos(t * 2.1) * S * .08, S * .05, '#f2c14e', Math.max(2, S * .006));
    var jx = -S * .3 + e3(t / 2.8) * (W + S * .6); jet60(c, jx, cy - S * .12 + Math.sin(t * 3) * S * .01, S * .14, IVORY); c.fillStyle = 'rgba(243,234,211,.3)'; c.fillRect(jx - S * .75, cy - S * .125, S * .6, S * .006);
    var a = e3((t - .2) / .5); c.save(); c.globalAlpha = a; t60(c, W, H, 'FILE No. 3', W / 2, H * .17, S * .03, GOLD, 600, 'center', null, .5, W * .9); t60(c, W, H, 'HOW WILL YOU PLAY?', W / 2, H * .17 + S * .07, S * .055, IVORY, 700, 'center', null, .12, W * .92); rule60(c, W / 2, H * .17 + S * .095, Math.min(W * .6, S * .6));
    t60(c, W, H, 'Cool games to play while you plan', W / 2, H * .9, S * .03, GOLD, 400, 'center', null, .08, W * .9); c.restore();
  }
  /* title card radar: a fixed sweep that starts in the middle and circles. The red blip wanders the whole screen like a guest in the lobby (walks, pauses, walks on) for as long as the card shows. TRAVEL appears once the sweep has turned one full circle. */
  var SW60 = 1.7, SW0 = .9, TR60 = SW0 + SW60;
  function wp60(n, W, H) { var a = Math.sin(n * 12.9898 + 4.1) * 43758.5453, b = Math.sin(n * 78.233 + 1.7) * 24634.6345; a -= Math.floor(a); b -= Math.floor(b); return [W * (.08 + .84 * a), H * (.14 + .72 * b)]; }
  function blipW(t, W, H) { var seg = 2.6, mv = 1.9, n = Math.floor(t / seg), f = t - n * seg, A = wp60(n, W, H), B = wp60(n + 1, W, H), u = f >= mv ? 1 : f / mv; u = u * u * (3 - 2 * u); return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, f < mv]; }
  /* near the end of the hold the blip stops wandering and closes in on Sam, where he stands in the lobby underneath, so the dot fades into him as the lobby appears */
  function blip60(t, W, H) { var p = blipW(t, W, H), m = window.__samMix || 0, T = window.__samT; if (m > 0 && T) { m = m * m * (3 - 2 * m); return [p[0] + (T[0] - p[0]) * m, p[1] + (T[1] - p[1]) * m]; } return p; }
  function radar60(c, W, H, t, S, rx, ry) {
    window.__echoes = [];
    var k = e3((t - .8) / .5); if (k <= 0) { return; } var R = S * .46, TAU = Math.PI * 2, ang = (t - SW0) * TAU / SW60 - Math.PI / 2, j, i;
    c.save(); c.lineWidth = Math.max(1, S * .003);
    for (i = 1; i <= 4; i++) { c.strokeStyle = 'rgba(110,255,160,' + .16 * k + ')'; c.beginPath(); c.arc(rx, ry, R * i / 4, 0, 7); c.stroke(); }
    c.strokeStyle = 'rgba(110,255,160,' + .14 * k + ')'; c.beginPath(); c.moveTo(rx - R, ry); c.lineTo(rx + R, ry); c.moveTo(rx, ry - R); c.lineTo(rx, ry + R); c.stroke();
    for (j = 0; j < 28; j++) { c.fillStyle = 'rgba(110,255,160,' + .2 * (1 - j / 28) * k + ')'; c.beginPath(); c.moveTo(rx, ry); c.arc(rx, ry, R, ang - (j + 1) * .04, ang - j * .04); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(150,255,190,' + .95 * k + ')'; c.lineWidth = Math.max(1.5, S * .004); c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + Math.cos(ang) * R, ry + Math.sin(ang) * R); c.stroke();
    if (t > 1.0) {
      /* a real radar only shows an echo when the beam sweeps it: the contact flashes bright, holds its last seen spot, then fades until the next pass. Ghost echoes from earlier passes trail behind it. Near the end the contact locks on and stays lit. */
      var sm = window.__samMix || 0, ap = Math.min(1, (t - 1.0) / .4), PER = SW60, bj, since, tH, p, a, bx, by, bb, g;
      for (bj = 1; bj >= 0; bj--) {
        tH = t - (((ang - Math.atan2(blip60(t, W, H)[1] - ry, blip60(t, W, H)[0] - rx)) % TAU + TAU) % TAU) / TAU * PER - bj * PER; if (tH < 1.0) { continue; }
        p = blip60(tH, W, H); since = (t - tH) / (PER * 1.6); a = Math.max(0, 1 - since); a = a * a * (bj === 0 ? 1 : .5); if (sm > 0) { var q0 = blip60(t, W, H); p = [p[0] + (q0[0] - p[0]) * sm, p[1] + (q0[1] - p[1]) * sm]; a = bj === 0 ? Math.max(a, sm) : a * (1 - sm); } a *= ap; if (a < .02) { continue; }
        bx = p[0]; by = p[1]; window.__echoes.push([bx, by, a]);
        if (bj === 0) { var fl = Math.max(0, 1 - (t - tH) / .35); if (fl > 0) { c.fillStyle = 'rgba(255,255,255,' + .55 * fl * ap + ')'; c.beginPath(); c.arc(bx, by, S * (.012 + .03 * (1 - fl)), 0, 7); c.fill(); } }
        c.fillStyle = 'rgba(255,107,74,' + a + ')'; c.beginPath(); c.arc(bx, by, Math.max(3, S * .01) * (bj === 0 ? 1 : .8), 0, 7); c.fill();
        if (bj === 0) { bb = S * (.026 + .004 * Math.sin(t * 7)); g = S * .011; c.strokeStyle = 'rgba(110,255,160,' + .9 * a + ')'; c.lineWidth = Math.max(1.5, S * .003); c.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q2) { c.moveTo(bx + q2[0] * bb, by + q2[1] * (bb - g)); c.lineTo(bx + q2[0] * bb, by + q2[1] * bb); c.lineTo(bx + q2[0] * (bb - g), by + q2[1] * bb); }); c.stroke(); }
      }
    }
    var pg = (t - TR60) / 1.1; if (pg > 0 && pg < 1) { c.strokeStyle = 'rgba(242,193,78,' + (1 - pg) + ')'; c.lineWidth = Math.max(2, S * .006); c.beginPath(); c.arc(rx, ry, S * .03 + pg * S * .3, 0, 7); c.stroke(); }
    c.restore();
  }
  function sceneD(c, W, H, t, S) {
    /* the radar runs on its own clock so the sweep and the wandering blip keep going while the card holds still */
    var ns = window.__radT != null ? window.__radT : performance.now() / 1000; if (sceneD.last == null || ns - sceneD.last > .4) { sceneD.d0 = ns; } sceneD.last = ns; var rt = ns - sceneD.d0;
    c.fillStyle = INK; c.fillRect(0, 0, W, H); var cx = W / 2, cy = H * .4, rcy = cy + S * .0745; for (var i = 1; i < 9; i++) { c.strokeStyle = 'rgba(201,162,75,' + Math.max(0, .5 - i * .05) * e3(t / 1.2) + ')'; c.lineWidth = Math.max(1, S * .003); c.beginPath(); c.arc(cx, rcy, S * .07 * i * (.6 + .4 * e3(t / 1.5)), 0, 7); c.stroke(); }
    radar60(c, W, H, rt, S, cx, rcy); window.__blipPos = blip60(rt, W, H); window.__blipOn = rt > 1.2 && (window.__samMix || 0) < .8;
    /* no 'presents' line: the title stands alone */
    var rv = e3((t - .6) / 1.0); c.save(); c.beginPath(); c.rect(0, 0, W * rv, H); c.clip(); c.globalAlpha = 1; t60(c, W, H, 'SECRET', W / 2, cy + S * .02, S * .115, IVORY, 700, 'center', null, .18, W * .92); t60(c, W, H, 'AGENT', W / 2, cy + S * .2, S * .115, GOLD, 700, 'center', null, .12, W * .92); c.restore();
    var a3 = e3((rt - TR60) / .5); c.globalAlpha = a3; t60(c, W, H, 'TRAVEL', W / 2, cy + S * .0745, S * .04, IVORY, 400, 'center', null, .3, W * .92);
    c.globalAlpha = 1;
  }
  function title60(c, W, H, U) {
    var kk = W / innerWidth, S = Math.max(Math.min(W * .95, H * 1.2), 340 * kk), sc = [sceneA, sceneB, sceneC, sceneD], rg = [T60.A, T60.B, T60.C, T60.D], idx = 3, loc = U, IR = .8;
    c.save(); if (false) { var pr = idx - 1; sc[pr](c, W, H, rg[pr][1] - rg[pr][0], S, kk); var rad = e3(loc / IR) * Math.hypot(W, H) * .52; c.save(); c.beginPath(); c.arc(W / 2, H / 2, rad, 0, 7); c.clip(); sc[idx](c, W, H, loc, S, kk); c.restore(); c.strokeStyle = GOLD; c.lineWidth = Math.max(2, S * .008); c.beginPath(); c.arc(W / 2, H / 2, rad, 0, 7); c.stroke(); }
    else if (U < IR) { c.fillStyle = INK; c.fillRect(0, 0, W, H); var r0 = e3(U / IR) * Math.hypot(W, H) * .52; c.save(); c.beginPath(); c.arc(W / 2, H / 2, r0, 0, 7); c.clip(); sc[3](c, W, H, U, S, kk); c.restore(); c.strokeStyle = GOLD; c.lineWidth = Math.max(2, S * .008); c.beginPath(); c.arc(W / 2, H / 2, r0, 0, 7); c.stroke(); }
    else { sc[idx](c, W, H, loc, S, kk); }
    c.restore();
    /* film finish: warm grade, grain, scratches, vignette, cinemascope bars */
    c.fillStyle = 'rgba(255,200,120,.05)'; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 70; i++) { c.fillStyle = 'rgba(255,255,255,' + (Math.random() * .12) + ')'; c.fillRect(Math.random() * W, Math.random() * H, 1.5 * kk, 1.5 * kk); }
    if (Math.random() < .35) { c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(Math.random() * W, 0, 1 * kk, H); }
    var vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    var bh = H * .06; c.fillStyle = '#000'; c.fillRect(0, 0, W, bh); c.fillRect(0, H - bh, W, bh);
    var fo = 0; /* the final page stays on screen: it is the landing page */ if (fo > 0) { c.fillStyle = 'rgba(0,0,0,' + fo + ')'; c.fillRect(0, 0, W, H); }
  }

  /* ---- THEME MUSIC (synthesised, no files): a 60s lounge-jazz theme in D minor. Vibraphone sings the on-screen words one note per syllable; walking bass, brushed snare and hats underneath; brass answers on the title. ---- */
  var SCORE = (function () {
    var q = [], N = { D2: 73.42, F2: 87.31, A2: 110, C3: 130.81, D3: 146.83, F3: 174.61, A3: 220, Bb3: 233.08, C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, D5: 587.33 };
    function m(t, f, d, v, k) { q.push({ t: t, k: k || 'v', f: f, d: d, v: v || .6 }); }
    /* reel 1: WHERE HAVE YOU BEEN?  (text on screen from 1.0) */
    m(1.0, N.D4, .3); m(1.3, N.D4, .3); m(1.55, N.F4, .3); m(1.85, N.A4, 1.4, .7);
    /* reel 2: WHAT HAVE YOU PACKED?  (reel starts 4.2, text from 4.8) */
    m(5.0, N.D4, .3); m(5.3, N.D4, .3); m(5.55, N.F4, .3); m(5.85, N.G4, 1.4, .7);
    /* reel 3: HOW DO YOU PLAY?  (reel starts 7.6, text from 8.0) */
    m(8.1, N.F4, .3); m(8.4, N.E4, .3); m(8.65, N.D4, .3); m(8.95, N.A3, 1.4, .7);
    /* reel 4: SECRET AGENT (title wipes in 11.4 to 12.4), then TRAVEL AGENT */
    m(11.4, N.D4, .3, .7, 'r'); m(11.7, N.F4, .3, .7, 'r'); m(12.0, N.A4, .3, .75, 'r'); m(12.35, N.D5, 1.6, .9, 'r');
    q.push({ t: 12.35, k: 'x', ch: [N.D3, N.F3, N.A3, N.D4] });
    m(12.9, N.A3, .3, .6); m(13.15, N.C4, .3, .6); m(13.45, N.D4, .3, .6); m(13.8, N.D3, 1.6, .8);
    q.push({ t: 13.8, k: 'x', ch: [N.D3, N.F3, N.A3, N.C4] });
    var walk = [N.D2, N.F2, N.A2, N.C3, N.A2, N.F2, N.D2, N.A2];
    for (var k = 0; k < 32; k++) { var t = .5 + k * .5; if (t < 15.5) { q.push({ t: t, k: 'b', f: walk[k % 8] }); if (k % 4 === 0 && t < 11) { q.push({ t: t + .25, k: 'c', ch: [N.F3, N.A3, N.C4] }); } if (k % 2 === 1) { q.push({ t: t, k: 's' }); } } }
    for (var h = 0; h < 64; h++) { var th = .5 + h * .25; if (th < 15.5) { q.push({ t: th, k: 'h', v: h % 2 ? .035 : .07 }); } }
    q.sort(function (a, b) { return a.t - b.t; }); return q;
  })();
  function mkAudio() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) { return null; } var x = new AC(), out = x.createGain(); out.gain.value = .55; var dl = x.createDelay(); dl.delayTime.value = .27; var fb = x.createGain(); fb.gain.value = .3; var lp = x.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    out.connect(x.destination); out.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(x.destination);
    var nb = x.createBuffer(1, x.sampleRate * .5, x.sampleRate), d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; }
    return { x: x, out: out, nb: nb };
  }
  function voice(A, f, d, v, kind, when) {
    var x = A.x, t = when || (x.currentTime + .02), ga = x.createGain(), fl = x.createBiquadFilter(), os = [];
    if (kind === 'v') { var o1 = x.createOscillator(), o2 = x.createOscillator(), g2 = x.createGain(), tr = x.createOscillator(), tg = x.createGain(); o1.type = 'sine'; o1.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 4; g2.gain.value = .22; tr.frequency.value = 5.2; tg.gain.value = .25; tr.connect(tg); tg.connect(ga.gain); o1.connect(ga); o2.connect(g2); g2.connect(ga); fl.type = 'allpass'; os = [o1, o2, tr]; ga.gain.setValueAtTime(0, t); ga.gain.linearRampToValueAtTime(v * .5, t + .005); ga.gain.exponentialRampToValueAtTime(.001, t + d + .5); ga.connect(A.out); }
    else { var a = x.createOscillator(), b = x.createOscillator(); a.type = kind === 'b' ? 'triangle' : 'sawtooth'; b.type = kind === 'b' ? 'sine' : 'sawtooth'; a.frequency.value = f; b.frequency.value = f * (kind === 'b' ? 1 : 1.006); fl.type = 'lowpass'; fl.frequency.setValueAtTime(kind === 'b' ? 520 : 600, t); if (kind !== 'b') { fl.frequency.linearRampToValueAtTime(2600, t + .09); } a.connect(fl); b.connect(fl); fl.connect(ga); os = [a, b];
      ga.gain.setValueAtTime(0, t); ga.gain.linearRampToValueAtTime(v * (kind === 'b' ? .6 : .22), t + (kind === 'b' ? .01 : .05)); ga.gain.setValueAtTime(v * (kind === 'b' ? .6 : .22) * .8, t + Math.max(.05, d - .1)); ga.gain.exponentialRampToValueAtTime(.001, t + (kind === 'b' ? .28 : d + .15)); ga.connect(A.out); d = kind === 'b' ? .28 : d; }
    os.forEach(function (o) { o.start(t); o.stop(t + d + .6); });
  }
  function noise(A, hp, lpf, d, v, when) { var x = A.x, t = when || (x.currentTime + .02), s = x.createBufferSource(), f1 = x.createBiquadFilter(), ga = x.createGain(); s.buffer = A.nb; f1.type = lpf ? 'bandpass' : 'highpass'; f1.frequency.value = hp; ga.gain.setValueAtTime(v, t); ga.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f1); f1.connect(ga); ga.connect(A.out); s.start(t); s.stop(t + d + .02); }
  function cue(A, c, w) {
    if (c.k === 'v' || c.k === 'r') { voice(A, c.f, c.d, c.v, c.k, w); } else if (c.k === 'b') { voice(A, c.f, .28, .8, 'b', w); } else if (c.k === 'h') { noise(A, 8000, 0, .06, c.v, w); } else if (c.k === 's') { noise(A, 1800, 1, .14, .16, w); }
    else if (c.k === 'c') { c.ch.forEach(function (f) { voice(A, f, .18, .3, 'v', w); }); } else if (c.k === 'x') { c.ch.forEach(function (f) { voice(A, f, 1.5, .8, 'r', w); }); noise(A, 4000, 0, 1.2, .25, w); }
  }
  function intro(o) {
    o = o || {}; var ov = document.createElement('div'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Opening animation');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;transition:opacity .5s'; var cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block'; ov.appendChild(cv);
    var sk = document.createElement('button'); sk.type = 'button'; sk.textContent = 'Skip intro »'; var BST = 'font:700 14px "IBM Plex Mono",monospace;padding:9px 12px;border:2px solid #fff;background:rgba(0,0,0,.6);color:#fff;cursor:pointer;border-radius:6px;min-width:44px'; sk.style.cssText = BST;
    var ctl = document.createElement('div'); ctl.style.cssText = 'position:absolute;right:16px;bottom:16px;z-index:2;display:flex;gap:8px;align-items:center'; var rate = 1, mode = 'play', btns = {};
    function mkb(id, label, txt) { var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.setAttribute('aria-label', label); b.title = label; b.style.cssText = BST; b.addEventListener('click', function () { setMode(id); }); btns[id] = b; ctl.appendChild(b); return b; }
    function setMode(m) { if (m === 'pp') { m = mode === 'pause' ? 'play' : 'pause'; } if ((m === 'ff' && mode === 'ff') || (m === 'rw' && mode === 'rw')) { m = 'play'; } mode = m; rate = m === 'pause' ? 0 : m === 'ff' ? 3 : m === 'rw' ? -3 : 1; btns.pp.textContent = m === 'pause' ? '▶' : '⏸'; btns.pp.setAttribute('aria-label', m === 'pause' ? 'Play' : 'Pause'); btns.pp.title = btns.pp.getAttribute('aria-label'); ['rw', 'ff'].forEach(function (k) { btns[k].style.background = mode === k ? '#e5322d' : 'rgba(0,0,0,.6)'; }); }
    mkb('rw', 'Rewind', '⏪'); mkb('pp', 'Pause', '⏸'); mkb('ff', 'Fast forward', '⏩'); var AUD = null, snd = true, pT = 0, sb = null, si = 0, sT = 0, wasRun = false; function seek(tt) { var k = 0; while (k < SCORE.length && SCORE[k].t <= tt) { k++; } return k; } if (!o.classic && !o.journey) { sb = document.createElement('button'); sb.type = 'button'; sb.style.cssText = BST; sb.setAttribute('aria-label', 'Music on or off'); ctl.insertBefore(sb, ctl.firstChild); try { AUD = mkAudio(); } catch (e) { AUD = null; } if (!AUD) { sb.remove(); sb = null; } else { var rsm = function () { try { if (AUD.x.state === 'closed') { return Promise.resolve(); } return AUD.x.resume().then(lab, function () { }); } catch (e) { return Promise.resolve(); } }; var lab = function () { sb.textContent = AUD.x.state !== 'running' ? '\u266A Tap for music' : (snd ? '\u266A On' : '\u266A Off'); }; sb.addEventListener('click', function () { if (AUD.x.state !== 'running') { rsm(); snd = true; } else { snd = !snd; AUD.out.gain.value = snd ? .55 : 0; } lab(); }); var wake = function () { if (AUD && AUD.x.state !== 'running') { rsm(); } }; document.addEventListener('pointerdown', wake, { once: true }); document.addEventListener('keydown', wake, { once: true }); try { rsm(); } catch (e) { } lab(); setTimeout(lab, 400); try { AUD.x.onstatechange = lab; } catch (e) { } } } ctl.appendChild(sk); ov.appendChild(ctl); document.body.appendChild(ov);
    var jst = o.journey && !o.classic ? jStops() : [], cta = null, t60m = !o.classic && !o.journey, idle0 = 0, c = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W, H, t0 = performance.now(), raf = 0, done = false, T = 0, lastN = performance.now();
    function size() { W = cv.width = Math.round(innerWidth * dpr); H = cv.height = Math.round(innerHeight * dpr); } size(); addEventListener('resize', size);
    var samEl = null; window.__samMix = 0; window.__samT = null;
    function samTrack(el) { if (el < 13300) { return false; } try { if (location.hash !== '#lobby' && !samEl) { location.hash = '#lobby'; } if (!samEl) { var all = [document.getElementById('main')].concat([].slice.call(document.querySelectorAll('#main *'))), q; for (q = 0; q < all.length; q++) { if (all[q].__lobby) { samEl = all[q]; break; } } } if (samEl && samEl.__lobby) { var ppl = samEl.__lobby.people, sm = null, i2; for (i2 = 0; i2 < ppl.length; i2++) { if (ppl[i2].mark === 'sam') { sm = ppl[i2]; break; } } var cn = samEl.querySelector('canvas') || samEl, r = cn.getBoundingClientRect(); if (sm && r.width) { var sx = r.left + sm.x / 1200 * r.width, sy = r.top + (sm.fy - 95 * sm.s) / 760 * r.height; if (!samEl.__sc && (sy > innerHeight - 90 || sy < 90)) { samEl.__sc = 1; window.scrollTo(0, Math.max(0, (window.scrollY || 0) + sy - innerHeight * .55)); r = cn.getBoundingClientRect(); sx = r.left + sm.x / 1200 * r.width; sy = r.top + (sm.fy - 95 * sm.s) / 760 * r.height; } window.__samT = [sx * dpr, sy * dpr]; window.__samMix = Math.min(1, Math.max(0, (el - 13500) / 1200)); } } } catch (e) { } return false; }
    function end() { if (done) { return; } done = true; if (AUD) { try { AUD.out.gain.setTargetAtTime(0, AUD.x.currentTime, .15); setTimeout(function () { try { AUD.x.close(); } catch (e) { } }, 900); } catch (e) { } } cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('keydown', key); ov.style.opacity = '0'; setTimeout(function () { ov.remove(); if (o.done) { o.done(); } }, 520); }
    function key(e) { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') { if (t60m) { if (T < 13.2 && e.target.tagName !== 'BUTTON') { T = 13.2; pT = T; } } else { end(); } } }
    if (t60m) { var rpb = document.createElement('button'); rpb.type = 'button'; rpb.style.cssText = BST; rpb.textContent = '\u21BB Replay intro'; rpb.setAttribute('aria-label', 'Replay the intro'); rpb.addEventListener('click', function () { T = 0; pT = 0; idle0 = 0; if (cta) { cta.remove(); cta = null; } }); ctl.insertBefore(rpb, sk); } if (t60m) { T = 0; ['rw', 'pp', 'ff'].forEach(function (k) { btns[k].style.display = 'none'; }); } document.addEventListener('keydown', key); sk.addEventListener('click', function () { if (t60m) { if (T < 13.2) { T = 13.2; pT = T; } } else { end(); } }); sk.focus();
    /* SHOOT THE DOT: on the title card the red radar blip can be shot (click or tap). A hit starts the battle against the shadow agent. */
    var shotOn = false, shotBtn = null, hint = null;
    if (t60m) {
      cv.style.cursor = 'crosshair';
      hint = document.createElement('div'); hint.style.cssText = 'position:absolute;left:16px;bottom:16px;z-index:2;max-width:46vw;font:700 13px/1.35 "IBM Plex Mono",monospace;color:#9bffb8;background:rgba(0,0,0,.6);border:1px solid #9bffb8;border-radius:6px;padding:8px 10px;display:none;pointer-events:none'; hint.textContent = 'Radar contact. Aim at the red dot and shoot.'; ov.appendChild(hint);
      shotBtn = document.createElement('button'); shotBtn.type = 'button'; shotBtn.textContent = '\u25CE Take the shot'; shotBtn.setAttribute('aria-label', 'Take the shot at the radar contact and start the battle'); shotBtn.style.cssText = BST + ';display:none'; shotBtn.addEventListener('click', function (e) { e.stopPropagation(); fire(innerWidth / 2, innerHeight / 2, true); }); ctl.insertBefore(shotBtn, ctl.firstChild);
      cv.addEventListener('pointerdown', function (e) {
        if (shotOn || done || !window.__blipOn) { return; } var r = cv.getBoundingClientRect(), k = cv.width / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, rad = Math.max(40 * dpr, Math.min(W, H) * .07), hit = false, i, E = window.__echoes || [], P = window.__blipPos;
        for (i = 0; i < E.length; i++) { if (E[i][2] > .06 && Math.hypot(x - E[i][0], y - E[i][1]) < rad) { hit = true; } } if (P && Math.hypot(x - P[0], y - P[1]) < rad * .8) { hit = true; }
        if (hit) { fire(e.clientX, e.clientY, false); } else { ring(e.clientX, e.clientY, '#ffffff', 'MISS'); beep60(220, .08); }
      });
    }
    function beep60(f, d, f2) { try { var A = window.AudioContext || window.webkitAudioContext, x = AUD ? AUD.x : (beep60.x = beep60.x || new A()), o = x.createOscillator(), g = x.createGain(), tt = x.currentTime; o.type = 'square'; o.frequency.setValueAtTime(f, tt); if (f2) { o.frequency.exponentialRampToValueAtTime(f2, tt + d); } g.gain.setValueAtTime(.06, tt); g.gain.exponentialRampToValueAtTime(.001, tt + d); o.connect(g); g.connect(x.destination); o.start(tt); o.stop(tt + d + .02); } catch (e) { } }
    function ring(px, py, col, txt) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:' + px + 'px;top:' + py + 'px;width:30px;height:30px;margin:-15px 0 0 -15px;border:3px solid ' + col + ';border-radius:50%;pointer-events:none;z-index:3;transition:transform .45s,opacity .45s;color:' + col + ';font:700 11px "IBM Plex Mono",monospace;text-align:center;line-height:24px'; d.textContent = txt || ''; ov.appendChild(d); requestAnimationFrame(function () { d.style.transform = 'scale(2.2)'; d.style.opacity = '0'; }); setTimeout(function () { d.remove(); }, 520); }
    function fire(px, py, viaBtn) {
      if (shotOn || done) { return; } shotOn = true; var loc = (px < window.innerWidth / 2 ? 1 : 0) + (py < window.innerHeight / 2 ? 0 : 2); loc = [0, 1, 2, 3][loc === 0 ? 0 : loc === 1 ? 1 : loc === 2 ? 3 : 2]; if (hint) { hint.style.display = 'none'; } if (shotBtn) { shotBtn.style.display = 'none'; } ring(px, py, '#ff6b4a', ''); beep60(900, .25, 120);
      var fl = document.createElement('div'); fl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:.7;pointer-events:none;z-index:3;transition:opacity .5s'; ov.appendChild(fl); requestAnimationFrame(function () { fl.style.opacity = '0'; });
      var tx = document.createElement('div'); tx.textContent = 'CONTACT!'; tx.style.cssText = 'position:absolute;left:0;right:0;top:38%;text-align:center;z-index:3;font:700 clamp(34px,9vw,84px) Georgia,serif;letter-spacing:.2em;color:#ff6b4a;text-shadow:0 0 18px #000,0 4px 0 #000;pointer-events:none'; ov.appendChild(tx);
      if (AUD) { try { AUD.out.gain.setTargetAtTime(0, AUD.x.currentTime, .2); } catch (e) { } }
      setTimeout(function () { tx.remove(); if (done) { return; } if (!root.AgentBattle) { shotOn = false; return; } root.AgentBattle.start({ loc: loc, onExit: function () { end(); try { location.hash = '#lobby'; } catch (e) { } } }); }, 1000);
    }
    function loop(now) { if (shotOn) { lastN = now; raf = requestAnimationFrame(loop); return; } if (t60m && hint) { var bo = !!window.__blipOn; hint.style.display = bo ? '' : 'none'; shotBtn.style.display = bo ? '' : 'none'; } var dt = Math.min(.5, Math.max(0, (now - lastN) / 1000)); lastN = now; T = Math.max(0, T + dt * rate); if (t60m && T > 15.5) { T = 15.5; } if (t60m) { if (T >= 13.2) { if (!idle0) { idle0 = now; } else if (samTrack(now - idle0) || now - idle0 > 15000) { end(); try { location.hash = '#lobby'; } catch (e) { } return; } } else { idle0 = 0; } } if (t60m && sk) { sk.style.display = T >= 13.2 ? 'none' : ''; } if (t60m && AUD && AUD.x.state === 'running') { if (!wasRun) { wasRun = true; if (T < 10 && rate === 1) { T = 0; idle0 = 0; if (cta) { cta.remove(); cta = null; } } si = seek(T); } else if (T < sT - .01 || T - sT > 1.2) { si = seek(T); } if (rate === 1) { while (si < SCORE.length && SCORE[si].t <= T + .3) { cue(AUD, SCORE[si], AUD.x.currentTime + Math.max(.01, SCORE[si].t - T)); si++; } } } else { wasRun = false; } sT = T; pT = T; if (!t60m && T >= (jst.length ? 15.0 : TOT15)) { end(); return; } if (t60m) { title60(c, W, H, T); if (T >= T60CTA && !cta) { cta = document.createElement('div'); cta.setAttribute('role', 'group'); cta.setAttribute('aria-label', 'Where to?'); cta.style.cssText = 'position:absolute;left:0;right:0;top:76%;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 16px'; [['PLAN A TRIP', '#agent', '#8e1b14'], ['SHOP', '#shop', '#0f4c5c'], ['PLAY', '#games', '#3b4086']].forEach(function (q) { var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = q[0]; bt.style.cssText = BST + ';background:' + q[2] + ';border-color:#c9a24b;color:#f3ead3;font:600 17px Georgia,serif;letter-spacing:.18em;padding:13px 24px;white-space:nowrap;min-width:140px'; bt.addEventListener('click', function () { end(); try { location.hash = q[1]; } catch (e) { } }); cta.appendChild(bt); }); ov.appendChild(cta); } else if (T < T60CTA && cta) { cta.remove(); cta = null; } } else if (jst.length) { journey(c, W, H, T, jst); if (T >= JOUT + .6 && !cta) { cta = document.createElement('button'); cta.type = 'button'; cta.textContent = 'Follow the Agent \u00BB'; cta.style.cssText = BST + ';position:absolute;left:50%;top:58%;transform:translateX(-50%);background:#e5322d;font-size:18px;padding:14px 22px;white-space:nowrap'; cta.addEventListener('click', function () { end(); try { location.hash = '#travel-journal'; } catch (e) { } }); ov.appendChild(cta); } else if (T < JOUT + .6 && cta) { cta.remove(); cta = null; } } else if (T < 1.0) { leader(c, W, H, T * LEAD); } else { frame(c, W, H, warp(T), T); } raf = requestAnimationFrame(loop); } raf = requestAnimationFrame(loop);
  }
  root.LandingIntro = { _wonder: wonder, title60: title60, journey: journey, jStops: jStops, intro: intro, frame: frame, leader: leader, LEAD: LEAD, TOTAL: TOTAL };
})(window);
