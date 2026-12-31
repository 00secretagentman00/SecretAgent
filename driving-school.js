/* DRIVING SCHOOL: a learn-to-drive simulator built like a course, in the same style as Sail School.
   Five lessons, each with a learn card, a hands-on practice and a quick check, ending in a game certificate.
   1 Know your car   2 Go and stop   3 Steering and curves   4 Intersections and signals   5 Wet roads and parking.
   The car uses simple real physics: engine force against drag and rolling resistance, brake force limited by tire grip (mu x g),
   and cornering limited by the same grip (lateral acceleration = speed squared / radius).
   It is a game and not a substitute for lessons from a qualified instructor. */
(function (root) {
  'use strict';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Driving School', route: 'driveschool', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M12 9.6V3.2M9.9 13.2l-6 2.6M14.1 13.2l6 2.6"/></svg>', blurb: 'Learn to drive by playing. Know your car, go and stop, steering and curves, intersections and signals, then wet roads and parking.' });
  var W = 640, H = 420, KEY = 'sam-drive-school', MS2MPH = 2.237, G = 9.81, MASS = 1300, WB = 2.7, SC = 7;
  var LESSONS = [
    { t: 'Know your car', k: 'Seat, mirrors, belt, shifter', learn: ['Good driving starts before the engine does. Get set up the same way every time:', '<b>Seat</b>: you can press the pedals fully and reach the wheel with bent arms.<br><b>Mirrors</b>: the rear-view and side mirrors show the road behind with a quick glance.<br><b>Seat belt</b>: clipped, with the strap low across your hips.<br><b>Brake and start</b>: foot on the brake pedal, then start the engine.<br><b>Shifter</b>: from Park (P) to Drive (D) with your foot still on the brake.<br><b>Signals and lights</b>: know where your turn signal stalk and light knob are without looking.', 'In the practice you tap each part of the cockpit in the right order. A wrong tap tells you why it belongs later.'] },
    { t: 'Go and stop', k: 'Throttle, brake, stopping distance', learn: ['You see the road from the driver seat, and the road is straight. <b>Up</b> is the gas pedal, <b>down</b> is the brake. Press gently: a smooth foot is a safe foot.', 'Stopping takes two parts. <b>Reaction distance</b> is how far you travel while you notice and move your foot: about 1.5 seconds of travel. <b>Braking distance</b> is v squared divided by twice the grip, so doubling your speed makes it <b>four times</b> longer.', 'The white bar across the road ahead shows how far you would need to brake right now. Use it to stop before the line.', '<b>Controls</b>: D-pad up gas, down brake, left and right steer. <b>A (1)</b> shifts between Drive and Reverse when stopped. <b>B (2)</b> turns the signal left, right or off.'] },
    { t: 'Steering and curves', k: 'Grip, speed and radius', learn: ['A car can only turn as hard as its tires can grip. The force you feel in a curve is <b>speed squared divided by the radius</b>. Go twice as fast and you need four times the grip.', 'The grip ring in the corner shows it. The dot is how hard the car is being pushed sideways or by braking. Inside the ring the tires hold. Touch the ring and the car <b>skids</b>.', 'Slow down <b>before</b> a curve, not in it. Look where you want to go, and steer smoothly with small movements.', 'Practice: follow the winding road and keep the dot inside the ring.'] },
    { t: 'Intersections', k: 'Stop signs, signals, turns', learn: ['At an intersection, the rules keep everyone safe:', '<b>Stop sign</b>: come to a <b>full stop</b> behind the white line, look both ways, then go when it is clear.<br><b>Traffic light</b>: red means stop, green means go if the way is clear.<br><b>Turn signal</b>: switch it on <b>before</b> you turn, so others know. Press B (2) to cycle left, right and off.', 'Practice: stop at the sign, turn right with the signal, stop at the red light, then turn left and pull up at the curb.'] },
    { t: 'Wet roads and parking', k: 'Less grip, reverse parking', learn: ['Rain cuts tire grip nearly in half. Dry pavement grips with a factor of about 0.85. Wet pavement is about <b>0.45</b>. That is why braking distance <b>doubles</b> on a wet road, and why you need to slow down and leave more space.', 'To park, stop fully before you change gear. Press <b>A (1)</b> to shift into Reverse. Look at the whole bay, steer slowly, and the back of the car swings the opposite way from the front.', 'Practice: brake to the line on a wet road, then reverse into the parking bay between the two parked cars.'] }
  ];
  var QUIZ = [
    [{ q: 'You get in the car. What comes before putting it in Drive?', o: ['Start the engine with your foot off the pedals', 'Adjust the seat and mirrors, buckle up, foot on the brake', 'Turn on the radio and set the map'], a: 1, w: 'Set up the seat, mirrors and belt, then foot on the brake to start and shift.' },
     { q: 'Where should your foot be when you shift from Park to Drive?', o: ['On the gas', 'On the brake', 'Off both pedals'], a: 1, w: 'Keep your foot on the brake so the car cannot lurch forward.' }],
    [{ q: 'You double your speed. What happens to your braking distance?', o: ['It doubles', 'It becomes four times longer', 'It stays about the same'], a: 1, w: 'Braking distance grows with the square of speed, so double speed means four times the distance.' },
     { q: 'What is reaction distance?', o: ['How far the car goes while you notice and move your foot', 'How far the brakes need to stop the car', 'The gap to the car ahead'], a: 0, w: 'It is the distance you travel before your foot is even on the brake.' }],
    [{ q: 'You are going too fast into a curve. The best fix is...', o: ['Brake hard in the middle of the curve', 'Slow down before the curve, and steer smoothly', 'Steer harder'], a: 1, w: 'Braking and steering both use grip. Slow down before the curve so you have grip left to turn.' },
     { q: 'Twice the speed in the same curve needs how much grip?', o: ['The same', 'Twice as much', 'Four times as much'], a: 2, w: 'Cornering force is speed squared divided by radius, so twice the speed is four times the force.' }],
    [{ q: 'At a stop sign you must...', o: ['Slow down and roll through if it is clear', 'Come to a full stop behind the line', 'Stop only if you see another car'], a: 1, w: 'A stop sign always means a full stop behind the line.' },
     { q: 'When do you switch on your turn signal?', o: ['Before the turn, with time to spare', 'In the middle of the turn', 'Only on the highway'], a: 0, w: 'Signal early so others can react.' }],
    [{ q: 'On a wet road, compared with dry, your braking distance is about...', o: ['The same', 'Double', 'A tenth longer'], a: 1, w: 'Wet roads give about half the grip, so you need roughly twice the distance.' },
     { q: 'Before shifting into Reverse you should...', o: ['Come to a complete stop', 'Slow to walking pace', 'Shift at any speed'], a: 0, w: 'Always stop completely before changing between Drive and Reverse.' }]
  ];
  var CSS = '.drv{max-width:760px;margin:0 auto}.drv-top{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.drv-chip{flex:1 1 120px;padding:8px 10px;border:2px solid #1b1f33;border-radius:8px;background:#eef1f6;font:700 13px/1.25 "IBM Plex Mono",monospace;color:#1b1f33;text-align:left;cursor:pointer}.drv-chip small{display:block;font:500 11px/1.3 Inter,sans-serif;opacity:.7}.drv-chip.on{background:#2b3a55;color:#fff}.drv-chip.done{background:#cdeedd}.drv-chip.lock{opacity:.5;cursor:not-allowed}' +
    '.drv-card{border:3px solid #1b1f33;border-radius:12px;background:#fdfcf6;padding:16px 18px;color:#1b1f33;box-shadow:5px 5px 0 #1b1f33}.drv-card h2{margin:0 0 8px;font:800 22px/1.2 "IBM Plex Mono",monospace}.drv-card p{margin:0 0 10px;font-size:16px;line-height:1.55}.drv-b{display:inline-block;padding:10px 16px;border:2px solid #1b1f33;border-radius:8px;background:#ffcf4a;color:#1b1f33;font:800 14px/1 "IBM Plex Mono",monospace;cursor:pointer;text-decoration:none}.drv-b.alt{background:#fff}' +
    '.drv-stage{position:relative;border:3px solid #1b1f33;border-radius:10px;overflow:hidden;background:#3f7d3a;line-height:0}.drv-cv{width:100%;height:auto;display:block;aspect-ratio:' + W + '/' + H + ';touch-action:none}.drv-coach{line-height:1.45;margin:8px 0 0;padding:9px 12px;border-radius:8px;background:#1f2a3d;color:#e7eefc;font:600 15px/1.45 Inter,sans-serif;min-height:46px}.drv-coach.bad{background:#6a1f1f;color:#fff}.drv-coach.good{background:#1d5a3a;color:#fff}' +
    '.drv-step{display:flex;gap:14px;align-items:center;margin:0 0 8px;padding:10px 14px;border:3px solid #1b1f33;border-radius:10px;background:#fff7d6;color:#1b1f33}.drv-step small{display:block;font:700 11px "IBM Plex Mono",monospace;letter-spacing:.14em;opacity:.7}.drv-step b{font:800 17px/1.3 "IBM Plex Mono",monospace}.drv-dots{display:flex;gap:5px;flex:none}.drv-dots i{width:12px;height:12px;border-radius:50%;border:2px solid #1b1f33;background:#fff}.drv-dots i.d{background:#2fc46a}.drv-dots i.c{background:#ffcf4a}' +
    '.drv-ctl{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin:10px 0 0}.drv-dpad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(3,52px);gap:3px}.drv-dpad button{border:2px solid #1b1f33;border-radius:8px;background:#eef1f6;color:#1b1f33;font:800 20px/1 monospace;touch-action:none;user-select:none;-webkit-user-select:none}.drv-dpad .u{grid-area:1/2}.drv-dpad .l{grid-area:2/1}.drv-dpad .r{grid-area:2/3}.drv-dpad .d{grid-area:3/2}.drv-dpad i{grid-area:2/2;background:#1b1f33;border-radius:50%;margin:10px}.drv-dpad button.hold,.drv-ab button.hold{background:#ffcf4a;color:#1b1f33}.drv-ab{display:flex;gap:12px}.drv-ab button{width:64px;height:64px;border-radius:50%;border:3px solid #1b1f33;background:#e0452f;color:#fff;font:800 22px/1 "IBM Plex Mono",monospace;touch-action:none;user-select:none;-webkit-user-select:none}.drv-ab button:first-child{background:#2f6fe0}.drv-ab small{display:block;font:600 10px monospace;opacity:.85}.drv-legend{flex:1 1 220px;margin:0;font:500 13px/1.5 Inter,sans-serif;color:#1b1f33}' +
    '.drv-opts{display:flex;flex-direction:column;gap:8px;margin-top:8px}.drv-opts button{padding:11px 14px;border:2px solid #1b1f33;border-radius:8px;background:#fff;text-align:left;font:600 15px/1.3 Inter,sans-serif;color:#1b1f33;cursor:pointer}.drv-opts button.ok{background:#cdeedd}.drv-opts button.no{background:#ffd9d4}.drv-fb{min-height:24px;margin:8px 0 0;font-weight:700;font-size:15px}.drv-prog{height:8px;background:#d7e4ea;border-radius:4px;margin:0 0 12px;overflow:hidden}.drv-prog i{display:block;height:100%;background:#1d7a4a}.drv-cert{text-align:center;border:5px double #b58a1d;background:#fffaf0}.drv-cert h2{font-size:26px}.drv-bk{margin-bottom:10px;display:inline-block;font:700 13px "IBM Plex Mono",monospace}' +
    '.drv-gwrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:14px;align-items:start}.drv-scene{border:3px solid #1b1f33;border-radius:10px;overflow:hidden;line-height:0;background:#222}.drv-scene.shake{animation:drshake .3s}@keyframes drshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}.drv-scene svg{width:100%;height:auto}.drv-hot circle{fill:rgba(255,211,74,0);cursor:pointer}.drv-hot.now circle{fill:rgba(255,211,74,.35);stroke:#ff9a1a;stroke-width:3}.drv-hot.ok circle{fill:rgba(47,196,106,.35);stroke:#2fc46a;stroke-width:2}.drv-hot:focus{outline:none}.drv-hot:focus circle{stroke:#1b1f33;stroke-width:3}.drv-task{background:#fff8d6;border:3px solid #1b1f33;border-radius:10px;padding:8px 12px}.drv-task small{font:700 11px monospace;letter-spacing:.08em;color:#a83a2e}.drv-now{margin:3px 0!important;font-weight:800;font-size:16px!important}.drv-why{margin:3px 0 0!important;font-size:14px!important}@media(max-width:640px){.drv-gwrap{grid-template-columns:1fr}.drv-card{padding:14px}}';
  function html() { return '<a class="crumb drv-bk" href="#games">&larr; Games</a><h1>Driving School</h1><p class="sub">Learn to drive by playing. Five short lessons.</p><div class="drv" data-drv></div>'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { done: o.done || [] }; } catch (e) { return { done: [] }; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage may be blocked */ } }
  var raf = 0, cleanup = [], R = null;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } cleanup.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); cleanup = []; }
  function wrap(a) { while (a > Math.PI) { a -= 2 * Math.PI; } while (a < -Math.PI) { a += 2 * Math.PI; } return a; }
  function hash(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  /* ---------- roads: built from straight and arc segments ---------- */
  function makeRoad(x, y, h, segs) {
    var pts = [{ x: x, y: y }]; segs.forEach(function (sg) {
      if (sg.len) { var n = Math.max(1, Math.round(sg.len / 4)); for (var i = 1; i <= n; i++) { x += Math.sin(h) * sg.len / n; y += Math.cos(h) * sg.len / n; pts.push({ x: x, y: y }); } }
      else { var d = sg.deg * Math.PI / 180, n2 = Math.max(4, Math.round(Math.abs(sg.deg) / 6)), r = sg.r, dh = d / n2, cx = x + Math.cos(h) * r * Math.sign(d), cy = y - Math.sin(h) * r * Math.sign(d); for (var j = 1; j <= n2; j++) { h += dh; x = cx - Math.cos(h) * r * Math.sign(d); y = cy + Math.sin(h) * r * Math.sign(d); pts.push({ x: x, y: y }); } }
    }); return pts;
  }
  function polyLen(p) { var L = 0; for (var i = 1; i < p.length; i++) { L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y); } return L; }
  function nearest(paths, x, y) {
    var best = { d: 1e9, s: 0, p: 0 };
    paths.forEach(function (p, pi) { var acc = 0; for (var i = 1; i < p.length; i++) { var ax = p[i - 1].x, ay = p[i - 1].y, bx = p[i].x, by = p[i].y, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0, qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(x - qx, y - qy), sl = Math.sqrt(l2); if (d < best.d) { best = { d: d, s: acc + sl * t, p: pi }; } acc += sl; } });
    return best;
  }
  var RW = 7;
  /* ---------- stages (lessons 2 to 5) ---------- */
  var S3PATH = makeRoad(0, -20, 0, [{ len: 80 }, { r: 45, deg: 90 }, { len: 50 }, { r: 40, deg: -90 }, { len: 40 }, { r: 30, deg: 90 }, { len: 30 }, { r: 28, deg: -90 }, { len: 60 }]);
  var STAGES = {
    2: {
      roads: [[{ x: 0, y: -30 }, { x: 0, y: 420 }]], start: { x: 1.75, y: -10, h: 0, v: 0 }, mu: .85,
      lines: [{ y: 120, lab: 'LINE 1' }, { y: 300, lab: 'LINE 2' }],
      steps: [
        { txt: 'Press UP gently to pull away. Reach 15 mph.', done: function (B, S) { return B.v * MS2MPH >= 15; } },
        { txt: 'Hold 15 to 25 mph for 4 seconds. A light, steady foot.', done: function (B, S) { var m = B.v * MS2MPH; S.hold = (m >= 15 && m <= 25.5) ? (S.hold || 0) + S.dt : 0; return S.hold >= 4; }, hint: 'Hold steady between 15 and 25 mph.' },
        { txt: 'Stop before LINE 1. Watch the white brake-distance bar, then press DOWN smoothly.', done: function (B) { return Math.abs(B.v) < .12 && B.y + 2.25 <= 121 && B.y + 2.25 > 106; }, fail: function (B) { return B.y + 2.25 > 122.5 ? 'You went past the line. Start braking when the white bar touches it.' : Math.abs(B.v) < .12 && B.y + 2.25 <= 106 && B.y > 20 ? 'Too early: you stopped short. Roll up closer to the line.' : ''; } },
        { txt: 'Now get up to 28 mph, then stop before LINE 2.', init: function (B, S) { S.fast = 0; }, done: function (B, S) { if (B.v * MS2MPH >= 28) { S.fast = 1; } return S.fast && Math.abs(B.v) < .12 && B.y + 2.25 <= 301 && B.y + 2.25 > 286; }, fail: function (B, S) { return B.y + 2.25 > 302.5 ? 'Past the line. At 28 mph you need much more room: brake earlier.' : ''; } },
        { txt: 'Total stopping distance = reaction distance + braking distance. At 30 mph in this game: about 66 ft of reaction plus 35 ft of braking.', to: 8 }
      ]
    },
    3: {
      roads: [S3PATH], start: { x: 1.75, y: -10, h: 0, v: 0 }, mu: .85, limit: 25, skidFail: true,
      steps: [
        { txt: 'Follow the road to the first curve at about 20 mph. Slow BEFORE the curve.', done: function (B, S) { return B.rs > 160; }, fail: function (B, S) { return B.skid ? 'Skid! Too fast for the curve. Slow down before it.' : B.off > 1.2 ? 'You left the road. Ease off and steer smoothly.' : ''; } },
        { txt: 'Take the S-bend: steer smoothly right, then left. Keep the dot inside the grip ring.', done: function (B) { return B.rs > 255; }, fail: function (B) { return B.skid ? 'Skid! Slow down before the bend.' : B.off > 1.2 ? 'You left the road.' : ''; } },
        { txt: 'Now the tight bends. Cornering force is speed squared over radius: slow down more.', done: function (B) { return B.rs > 360; }, fail: function (B) { return B.skid ? 'Skid! The tighter the bend, the slower you must go.' : B.off > 1.2 ? 'You left the road.' : ''; } },
        { txt: 'Well driven. Twice the speed in a curve needs four times the grip.', to: 7 }
      ]
    },
    4: {
      roads: [[{ x: 0, y: -30 }, { x: 0, y: 320 }], [{ x: -60, y: 120 }, { x: 220, y: 120 }], [{ x: 180, y: 120 }, { x: 180, y: 320 }]], start: { x: 1.75, y: -10, h: 0, v: 0 }, mu: .85,
      sign: { x: 5.2, y: 100 }, stopY: 98, light: { x: 100, y: 120 }, lightLine: 88,
      steps: [
        { txt: 'STOP sign ahead. Come to a full stop behind the white line.', init: function (B, S) { S.st = 0; }, done: function (B, S) { var fr = B.y + 2.25; if (Math.abs(B.v) < .12 && fr <= 99 && fr > 86) { S.st = 1; } return S.st && Math.abs(B.v) < .12 && S.stopT > 1; }, fail: function (B, S) { return B.y + 2.25 > 100.3 && !S.st ? 'You rolled through the stop sign. A stop sign means a FULL stop.' : ''; } },
        { txt: 'Signal RIGHT (B or 2), then turn right onto the cross road.', init: function (B, S) { S.sigUsed = 0; }, done: function (B, S) { if (B.sig === 1) { S.sigUsed = 1; } return B.x > 14 && Math.abs(wrap(B.h - Math.PI / 2)) < .5 && S.sigUsed; }, fail: function (B, S) { if (B.sig === 1) { S.sigUsed = 1; } return B.x > 6 && Math.abs(wrap(B.h - Math.PI / 2)) < 1.0 && !S.sigUsed ? 'You turned without signaling. Press B first, before the turn.' : ''; } },
        { txt: 'RED light ahead. Stop before the line. Go when it turns green.', init: function (B, S) { S.light = 'red'; S.stopped = 0; S.green = 0; }, done: function (B, S) { return S.green && B.x > 106; }, fail: function (B, S) { return S.light === 'red' && B.x > 91 && B.x < 104 ? 'You ran the red light. Stop behind the line.' : ''; } },
        { txt: 'Signal LEFT (B or 2) and turn left onto the side road, heading north.', init: function (B, S) { S.sigUsed = 0; }, done: function (B, S) { if (B.sig === -1) { S.sigUsed = 1; } return B.x > 176 && B.y > 130 && Math.abs(wrap(B.h)) < .5 && S.sigUsed; }, fail: function (B, S) { if (B.sig === -1) { S.sigUsed = 1; } return B.x > 150 && B.y > 123 && Math.abs(wrap(B.h)) < 1.0 && !S.sigUsed ? 'You turned without signaling. Press B first.' : ''; } },
        { txt: 'Pull up to the curb at the yellow mark and stop.', done: function (B) { return B.y > 215 && B.y < 235 && Math.abs(B.v) < .12; }, fail: function (B) { return B.y > 238 ? 'You overshot the mark. Brake earlier next time.' : ''; } },
        { txt: 'Parked. Stop, signal, look, go: that is every intersection.', to: 7 }
      ]
    },
    5: {
      roads: [[{ x: 0, y: -30 }, { x: 0, y: 320 }]], start: { x: 1.75, y: -10, h: 0, v: 0 }, mu: .45, wet: true,
      lines: [{ y: 120, lab: 'LINE' }], bay: { x: 8.6, y: 190, len: 5.6, wid: 3.6 }, parked: [{ x: 8.6, y: 185.4 }, { x: 8.6, y: 194.6 }],
      steps: [
        { txt: 'The road is wet: grip is about half. Get to 25 mph, then stop before the LINE. Compare the white bar with a dry road.', init: function (B, S) { S.fast = 0; }, done: function (B, S) { if (B.v * MS2MPH >= 22) { S.fast = 1; } return S.fast && Math.abs(B.v) < .12 && B.y + 2.25 <= 121 && B.y + 2.25 > 100; }, fail: function (B) { return B.y + 2.25 > 122.5 ? 'Past the line. On a wet road you need about twice the distance: brake earlier.' : ''; } },
        { txt: 'Drive on past the parking bay on your right, stop, then press A (1) to shift into REVERSE.', done: function (B) { return B.gear === 'R' && B.y > 192 && B.y < 215; }, fail: function (B) { return B.y > 232 ? 'Too far. Stop near the bay.' : ''; } },
        { txt: 'Back into the bay between the parked cars. Go slowly and steer into the bay. The back swings the opposite way.', done: function (B, S) { var b = STAGES[5].bay, d = Math.hypot(B.x - b.x, B.y - b.y), hv = Math.abs(Math.sin(B.h)); return d < 1.1 && hv > .97 && Math.abs(B.v) < .12; }, fail: function (B) { return B.bumps >= 3 ? 'Too many bumps. Take it slower and try again.' : ''; } },
        { txt: 'Parked! Always stop fully before changing gear, and leave extra room on wet roads.', to: 7 }
      ]
    }
  };
  /* ---------- first-person drawing: simple perspective projection from the driver's eyes ---------- */
  var FOC = 380;
  function mkView(x0, y0, w, h, ex, ey, hd, dir, eh, foc, hz) { return { x0: x0, y0: y0, w: w, h: h, ex: ex, ey: ey, s: Math.sin(hd), c: Math.cos(hd), d: dir, eh: eh, foc: foc, hz: hz }; }
  function cam3(v, x, y, z) { var dx = x - v.ex, dy = y - v.ey; return { r: dx * v.c - dy * v.s, f: v.d * (dx * v.s + dy * v.c), z: z - v.eh }; }
  function scr(v, p) { return [v.x0 + v.w / 2 + v.foc * p.r / p.f, v.hz - v.foc * p.z / p.f]; }
  function poly(g, v, pts, fill, stroke, lw) {
    var cs = pts.map(function (q) { return cam3(v, q[0], q[1], q[2] || 0); }), out = [], N = .25, i;
    for (i = 0; i < cs.length; i++) { var a = cs[i], b = cs[(i + 1) % cs.length], ain = a.f >= N, bin = b.f >= N; if (ain) { out.push(a); } if (ain !== bin) { var t = (N - a.f) / (b.f - a.f); out.push({ r: a.r + (b.r - a.r) * t, f: N, z: a.z + (b.z - a.z) * t }); } }
    if (out.length < 3) { return false; }
    g.beginPath(); out.forEach(function (p, k) { var s = scr(v, p); if (k) { g.lineTo(s[0], s[1]); } else { g.moveTo(s[0], s[1]); } }); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } return true;
  }
  function gquad(g, v, x0, y0, x1, y1, col) { poly(g, v, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], col); }
  function box(g, v, x0, x1, y0, y1, z0, z1, col, side2) {
    var F = [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], sh = [.8, .62, .72, .9, 1];
    F.map(function (f, i) { var cx = 0, cy = 0; f.forEach(function (p) { cx += p[0] / 4; cy += p[1] / 4; }); return { f: f, i: i, d: Math.hypot(cx - v.ex, cy - v.ey) }; }).sort(function (a, b) { return b.d - a.d; }).forEach(function (o) { poly(g, v, o.f, shade(o.i === 4 || !side2 ? col : side2, sh[o.i]), 'rgba(0,0,0,.25)', 1); });
  }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, gg = n >> 8 & 255, b = n & 255; return 'rgb(' + Math.round(r * k) + ',' + Math.round(gg * k) + ',' + Math.round(b * k) + ')'; }
  function pcar(g, v, q, col) { var x0 = q.x - 2.25, x1 = q.x + 2.25, y0 = q.y - .95, y1 = q.y + .95; box(g, v, x0, x1, y0, y1, .25, 1.0, col); box(g, v, x0 + .9, x1 - .9, y0 + .1, y1 - .1, 1.0, 1.5, '#a9d3e8'); }
  function bboard(g, v, x, y, z0, z1, wd, draw) { var p = cam3(v, x, y, 0); if (p.f < .6) { return; } var s = v.foc / p.f, sx = v.x0 + v.w / 2 + s * p.r, sy0 = v.hz - s * (z0 - v.eh), sy1 = v.hz - s * (z1 - v.eh); draw(sx, sy0, sy1, wd * s, s); }
  function sceneObjs(v, ST, paths, S, T) {
    var o = [], hw = RW / 2;
    function farFrom(x, y, skip) { for (var i = 0; i < paths.length; i++) { if (i === skip) { continue; } if (nearest([paths[i]], x, y).d < hw + 3) { return false; } } return true; }
    paths.forEach(function (pt, pi) { var acc = 0, step = 15, nxt = 0; for (var i = 1; i < pt.length; i++) { var a = pt[i - 1], b = pt[i], l = Math.hypot(b.x - a.x, b.y - a.y); while (nxt <= acc + l) { var t = l ? (nxt - acc) / l : 0, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, dx = (b.x - a.x) / (l || 1), dy = (b.y - a.y) / (l || 1); [-1, 1].forEach(function (sd) { var hh = hash(nxt + pi * 9, sd * 7 + 3), off = hw + 3.2 + hh * 9, px = x + dy * off * sd, py = y - dx * off * sd; if (Math.hypot(px - v.ex, py - v.ey) < 190 && hh > .18 && farFrom(px, py, -1)) { o.push({ x: px, y: py, k: 'tree', h: hh }); } }); nxt += step; } acc += l; } });
    return o;
  }
  function world(g, v, ST, B, T, S, paths, rearCam) {
    var W0 = v.w, H0 = v.h, hz = v.hz, hw = RW / 2, i, k;
    var sk = g.createLinearGradient(0, v.y0, 0, hz); sk.addColorStop(0, ST.wet ? '#6f7f93' : '#5aa4e6'); sk.addColorStop(1, ST.wet ? '#aab6c4' : '#cfe6f7'); g.fillStyle = sk; g.fillRect(v.x0, v.y0, W0, Math.max(0, hz - v.y0));
    var gr = g.createLinearGradient(0, hz, 0, v.y0 + H0); gr.addColorStop(0, ST.wet ? '#4d7a4c' : '#6aa355'); gr.addColorStop(1, ST.wet ? '#2f5a33' : '#3f7d3a'); g.fillStyle = gr; g.fillRect(v.x0, hz, W0, v.y0 + H0 - hz);
    /* distant hills */ g.fillStyle = ST.wet ? '#5d7a72' : '#7fae96'; g.beginPath(); g.moveTo(v.x0, hz); for (i = 0; i <= 16; i++) { g.lineTo(v.x0 + W0 * i / 16, hz - 14 - Math.abs(Math.sin(i * 1.7 + 1)) * 22 * (v.foc / FOC)); } g.lineTo(v.x0 + W0, hz); g.fill();
    g.fillStyle = ST.wet ? '#4d7a4c' : '#6aa355'; g.fillRect(v.x0, hz, W0, 2);
    paths.forEach(function (pt) { for (i = 1; i < pt.length; i++) { road(pt[i - 1], pt[i], hw + .6, '#d8d8cf'); } });
    paths.forEach(function (pt) { for (i = 1; i < pt.length; i++) { road(pt[i - 1], pt[i], hw, ST.wet ? '#2b3037' : '#3a3d45'); } });
    function road(a, b, w, col) { var l = Math.hypot(b.x - a.x, b.y - a.y); if (!l || (Math.hypot(a.x - v.ex, a.y - v.ey) > 330 && Math.hypot(b.x - v.ex, b.y - v.ey) > 330)) { return; } var dx = (b.x - a.x) / l, dy = (b.y - a.y) / l, nx = dy * w, ny = -dx * w, ax = a.x - dx * .2, ay = a.y - dy * .2, bx = b.x + dx * .2, by = b.y + dy * .2; poly(g, v, [[ax - nx, ay - ny], [ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny]], col); }
    if (ST.wet) { var sh = g.createLinearGradient(0, hz, 0, hz + 120); sh.addColorStop(0, 'rgba(210,225,245,.25)'); sh.addColorStop(1, 'rgba(210,225,245,0)'); g.fillStyle = sh; g.fillRect(v.x0, hz, W0, 120); }
    /* centre dashes */
    paths.forEach(function (pt, pi) { var acc = 0, nxt = 0; for (var j = 1; j < pt.length; j++) { var a = pt[j - 1], b = pt[j], l = Math.hypot(b.x - a.x, b.y - a.y); while (nxt < acc + l) { var t = (nxt - acc) / l, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, dx = (b.x - a.x) / l, dy = (b.y - a.y) / l; if (Math.hypot(x - v.ex, y - v.ey) < 140) { var ok = true; paths.forEach(function (q, qi) { if (qi !== pi && nearest([q], x, y).d < hw + 1.2) { ok = false; } }); if (ok) { var x2 = x + dx * 4, y2 = y + dy * 4, ex = dy * .11, ey = -dx * .11; poly(g, v, [[x - ex, y - ey], [x + ex, y + ey], [x2 + ex, y2 + ey], [x2 - ex, y2 - ey]], '#e8c13a'); } } nxt += 9; } acc += l; } });
    function edgeLine(pt, off, col) { var j; for (j = 1; j < pt.length; j++) { var a = pt[j - 1], b = pt[j], l = Math.hypot(b.x - a.x, b.y - a.y); if (!l || Math.hypot(a.x - v.ex, a.y - v.ey) > 200) { continue; } var dx = (b.x - a.x) / l, dy = (b.y - a.y) / l, nx = dy, ny = -dx; poly(g, v, [[a.x + nx * (off - .07), a.y + ny * (off - .07)], [a.x + nx * (off + .07), a.y + ny * (off + .07)], [b.x + nx * (off + .07), b.y + ny * (off + .07)], [b.x - nx * (-off + .07), b.y - ny * (-off + .07)]], col); } }
    if (paths.length === 1) { edgeLine(paths[0], hw - .45, 'rgba(255,255,255,.8)'); edgeLine(paths[0], -hw + .45, 'rgba(255,255,255,.8)'); }
    (ST.lines || []).forEach(function (l) { gquad(g, v, 0, l.y, RW / 2, l.y + .5, '#fff'); });
    if (ST.sign) { gquad(g, v, 0, ST.stopY - .5, RW / 2, ST.stopY, '#fff'); }
    if (ST.light) { gquad(g, v, ST.lightLine, 116.4, ST.lightLine + .5, 120, '#fff'); }
    if (ST === STAGES[4]) { gquad(g, v, 182.6, 215, 183.7, 235, 'rgba(255,225,77,.95)'); }
    if (ST.bay) { var b = ST.bay, x0 = b.x - b.len / 2, x1 = b.x + b.len / 2, y0 = b.y - b.wid / 2, y1 = b.y + b.wid / 2, lc = S && S.step === 2 ? '#ffe14d' : '#fff'; gquad(g, v, 3.6, y0 - 8, 22, y1 + 8, ST.wet ? '#2b3037' : '#3a3d45'); gquad(g, v, x0, y0, x1, y1, 'rgba(255,225,77,.22)'); gquad(g, v, x0, y0 - .1, x1, y0 + .1, lc); gquad(g, v, x0, y1 - .1, x1, y1 + .1, lc); gquad(g, v, x1 - .1, y0, x1 + .1, y1, lc); }
    /* things standing up, far to near */
    var obj = sceneObjs(v, ST, paths, S, T);
    (ST.parked || []).forEach(function (q, ki) { obj.push({ x: q.x, y: q.y, k: 'car', col: ki ? '#3a6fd0' : '#e8c13a', q: q }); });
    (ST.lines || []).forEach(function (l) { obj.push({ x: 4.8, y: l.y, k: 'flag', t: l.lab }); });
    if (ST.sign) { obj.push({ x: ST.sign.x, y: ST.stopY, k: 'stop' }); }
    if (ST.light) { obj.push({ x: ST.light.x - 2, y: 115, k: 'light' }); }
    if (ST === STAGES[4]) { obj.push({ x: 185, y: 225, k: 'flag', t: 'STOP HERE' }); }
    if (ST.limit) { obj.push({ x: 4.8, y: 8, k: 'limit' }); obj.push({ x: 4.8, y: 150, k: 'limit' }); }
    obj.forEach(function (q) { q.f = Math.hypot(q.x - v.ex, q.y - v.ey); }); obj.sort(function (a, b) { return b.f - a.f; });
    obj.forEach(function (q) {
      var fog = Math.min(.55, q.f / 400);
      if (q.k === 'car') { pcar(g, v, q.q, q.col); return; }
      bboard(g, v, q.x, q.y, 0, 1, 1, function (sx, sy0, sy1, wd, s) {
        if (q.k === 'tree') { var hh = q.h, th = 2.2 + hh * 1.5; g.fillStyle = '#5a3d27'; g.fillRect(sx - .2 * s, v.hz - s * (th - v.eh), .4 * s, th * s); g.fillStyle = shade(hh > .6 ? '#2f7d3a' : '#3f8f3f', 1 - fog * .5); g.beginPath(); g.arc(sx, v.hz - s * (th + 1.2 - v.eh), (1.5 + hh) * s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,' + fog * .5 + ')'; g.fill(); }
        else if (q.k === 'flag') { var zt = 2.6, zb = 1.7, pw = 3 * s; g.fillStyle = '#9aa0aa'; g.fillRect(sx - .06 * s, v.hz - s * (zt - v.eh), .12 * s, zt * s); g.fillStyle = '#1b6fd0'; g.fillRect(sx - pw / 2, v.hz - s * (zt - v.eh), pw, .9 * s); g.fillStyle = '#fff'; g.font = '800 ' + Math.max(6, .5 * s) + 'px monospace'; g.textAlign = 'center'; g.fillText(q.t, sx, v.hz - s * (zt - v.eh) + .62 * s); }
        else if (q.k === 'stop') { var R0 = .55 * s, cyy = v.hz - s * (2.4 - v.eh); g.fillStyle = '#9aa0aa'; g.fillRect(sx - .06 * s, cyy, .12 * s, 2.4 * s); g.fillStyle = '#d32f2f'; g.beginPath(); for (var kk = 0; kk < 8; kk++) { var a = Math.PI / 8 + kk * Math.PI / 4; g.lineTo(sx + Math.cos(a) * R0, cyy + Math.sin(a) * R0); } g.fill(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, .05 * s); g.stroke(); g.fillStyle = '#fff'; g.font = '800 ' + Math.max(5, .3 * s) + 'px monospace'; g.textAlign = 'center'; g.fillText('STOP', sx, cyy + .1 * s); }
        else if (q.k === 'light') { var top = v.hz - s * (6.7 - v.eh), bw = .9 * s, bh = 2.3 * s; g.fillStyle = '#555'; g.fillRect(sx - .1 * s, top, .2 * s, 6.7 * s); g.fillStyle = '#222'; g.fillRect(sx - bw / 2, top, bw, bh); var red = S && S.light !== 'green'; [[0, red ? '#ff3b30' : '#401512'], [1, '#403512'], [2, !red ? '#2fe070' : '#123a1f']].forEach(function (L) { g.fillStyle = L[1]; g.beginPath(); g.arc(sx, top + bh * (.18 + L[0] * .32), .27 * s, 0, 7); g.fill(); }); }
        else if (q.k === 'limit') { var cy2 = v.hz - s * (2.4 - v.eh); g.fillStyle = '#9aa0aa'; g.fillRect(sx - .06 * s, cy2, .12 * s, 2.4 * s); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, cy2, .55 * s, 0, 7); g.fill(); g.strokeStyle = '#d32f2f'; g.lineWidth = Math.max(1.5, .12 * s); g.stroke(); g.fillStyle = '#111'; g.font = '800 ' + Math.max(6, .55 * s) + 'px monospace'; g.textAlign = 'center'; g.fillText(ST.limit, sx, cy2 + .2 * s); }
      });
    });
    var hz2 = g.createLinearGradient(0, hz - 24, 0, hz + 50); hz2.addColorStop(0, 'rgba(210,230,245,0)'); hz2.addColorStop(.4, 'rgba(210,230,245,.55)'); hz2.addColorStop(1, 'rgba(210,230,245,0)'); g.fillStyle = hz2; g.fillRect(v.x0, hz - 24, W0, 74);
  }
  function fp(g, ST, B, T, S, paths) {
    var rev = B.gear === 'R', hd = B.h, shake = B.skid ? (Math.random() - .5) * 5 : 0, hz = H * .4 - Math.max(-8, Math.min(8, B.ax)) * 1.3 + shake;
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (!rev) { world(g, mkView(0, 0, W, H, B.x + Math.sin(hd) * .4, B.y + Math.cos(hd) * .4, hd, 1, 1.2, FOC, hz), ST, B, T, S, paths); brakeBar(g, ST, B, hz, paths); }
    else { world(g, mkView(0, 0, W, H, B.x - Math.sin(hd) * 2.3, B.y - Math.cos(hd) * 2.3, hd, -1, 1.0, FOC * .8, H * .42), ST, B, T, S, paths); guides(g, B, ST); }
    if (!rev) { /* rear-view mirror */ g.save(); g.beginPath(); g.rect(W / 2 - 62, 12, 124, 34); g.clip(); world(g, mkView(W / 2 - 62, 12, 124, 34, B.x, B.y, hd, -1, 1.2, 120, 12 + 17), ST, B, T, S, paths); g.restore(); g.strokeStyle = '#0c0d12'; g.lineWidth = 5; g.strokeRect(W / 2 - 64.5, 9.5, 129, 39); g.fillStyle = '#0c0d12'; g.fillRect(W / 2 - 4, 0, 8, 10); }
    dash(g, ST, B, T, rev); g.restore();
  }
  function brakeBar(g, ST, B, hz, paths) {
    if (Math.abs(B.v) < 1 || B.gear !== 'D') { return; } var grip = ST.mu * G, db = B.v * B.v / (2 * grip), d = 2.25 + db, hd = B.h, v = mkView(0, 0, W, H, B.x + Math.sin(hd) * .4, B.y + Math.cos(hd) * .4, hd, 1, 1.2, FOC, hz), fx = B.x + Math.sin(hd) * d, fy = B.y + Math.cos(hd) * d, nx = Math.cos(hd), ny = -Math.sin(hd), tx = Math.sin(hd) * .35, ty = Math.cos(hd) * .35;
    var ok = poly(g, v, [[fx - nx * 1.7, fy - ny * 1.7], [fx + nx * 1.7, fy + ny * 1.7], [fx + nx * 1.7 + tx, fy + ny * 1.7 + ty], [fx - nx * 1.7 + tx, fy - ny * 1.7 + ty]], 'rgba(255,255,255,.85)');
    var p = cam3(v, fx, fy, 0); if (ok && p.f > 3) { var s = scr(v, p); g.fillStyle = '#fff'; g.font = '700 11px monospace'; g.textAlign = 'center'; g.fillText('BRAKE ' + Math.round(db * 3.281) + ' ft', s[0], s[1] - 6); }
  }
  function guides(g, B, ST) {
    var hd = B.h, v = mkView(0, 0, W, H, B.x - Math.sin(hd) * 2.3, B.y - Math.cos(hd) * 2.3, hd, -1, 1.0, FOC * .8, H * .42), dl = B.steer * .55 / (1 + Math.abs(B.v) / 6.5), x = B.x, y = B.y, h = hd, L = [], R = [], i;
    for (i = 0; i <= 14; i++) { var nx = Math.cos(h), ny = -Math.sin(h); if (i > 0) { L.push([x - nx * 1.0, y - ny * 1.0, 0, i]); R.push([x + nx * 1.0, y + ny * 1.0, 0, i]); } h += -.5 * Math.tan(dl) / WB * -1; x -= Math.sin(h) * .5; y -= Math.cos(h) * .5; }
    function line(P) { for (var j = 1; j < P.length; j++) { var a = cam3(v, P[j - 1][0], P[j - 1][1], 0), b = cam3(v, P[j][0], P[j][1], 0); if (a.f < .3 || b.f < .3) { continue; } var A = scr(v, a), Bp = scr(v, b); g.strokeStyle = j < 4 ? '#ff4a3a' : j < 9 ? '#ffd34a' : '#4adf7a'; g.lineWidth = 4; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Bp[0], Bp[1]); g.stroke(); } }
    line(L); line(R);
  }
  function dash(g, ST, B, T, rev) {
    var i, hv = H * .78; g.save();
    if (!rev) { g.fillStyle = '#0c0d12'; [[[0, 0], [72, 0], [20, hv], [0, hv]], [[W, 0], [W - 72, 0], [W - 20, hv], [W, hv]]].forEach(function (P) { g.beginPath(); P.forEach(function (p, k) { k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.fill(); }); var rf = g.createLinearGradient(0, 0, 0, 22); rf.addColorStop(0, '#0c0d12'); rf.addColorStop(1, 'rgba(12,13,18,0)'); g.fillStyle = rf; g.fillRect(0, 0, W, 22);
      g.fillStyle = '#9c2420'; g.beginPath(); g.moveTo(W * .18, hv + 6); g.quadraticCurveTo(W * .5, H * .64, W * .82, hv + 6); g.lineTo(W, H); g.lineTo(0, H); g.fill(); var hl = g.createLinearGradient(0, H * .66, 0, hv + 6); hl.addColorStop(0, 'rgba(255,255,255,.28)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.moveTo(W * .26, hv); g.quadraticCurveTo(W * .5, H * .665, W * .74, hv); g.fill(); }
    else { g.strokeStyle = '#15171d'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, hv - 7); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(14, 14, 138, 20); g.fillStyle = '#7ff0a0'; g.font = '800 12px monospace'; g.textAlign = 'left'; g.fillText('REAR CAMERA', 20, 28); g.fillStyle = 'rgba(190,195,205,.9)'; g.fillRect(W * .18, hv - 22, W * .64, 22); }
    var dg = g.createLinearGradient(0, hv, 0, H); dg.addColorStop(0, '#242833'); dg.addColorStop(1, '#0b0c10'); g.fillStyle = dg; g.fillRect(0, hv + (rev ? 0 : 22), W, H); if (!rev) { g.fillStyle = '#242833'; g.fillRect(0, hv + 12, W, 12); }
    /* gauges */ var cx = W / 2, mph = Math.abs(B.v) * MS2MPH;
    g.fillStyle = '#05070a'; g.fillRect(cx - 52, hv + 14, 104, 36); g.strokeStyle = '#3a4150'; g.lineWidth = 2; g.strokeRect(cx - 52, hv + 14, 104, 36);
    g.fillStyle = '#7ff0ff'; g.font = '800 26px monospace'; g.textAlign = 'right'; g.fillText(Math.round(mph), cx + 20, hv + 42); g.font = '700 10px monospace'; g.textAlign = 'left'; g.fillText('MPH', cx + 24, hv + 42);
    g.fillStyle = B.gear === 'R' ? '#ffb02a' : '#7ff0a0'; g.font = '800 34px monospace'; g.textAlign = 'center'; g.fillText(B.gear, cx - 150, hv + 46);
    if (B.sig) { g.fillStyle = Math.floor(T * 3) % 2 ? '#2fe070' : '#12331c'; g.font = '800 30px monospace'; g.textAlign = 'center'; g.fillText(B.sig < 0 ? '\u25C0' : '\u25B6', cx + B.sig * 150 + (B.sig < 0 ? -20 : 20), hv + 46); }
    var ang = Math.min(1, mph / 80) * 4.2 - 2.1, gx = cx - 215, gy = hv + 46; g.strokeStyle = '#3a4150'; g.lineWidth = 3; g.beginPath(); g.arc(gx, gy, 20, Math.PI * .85, Math.PI * 2.15); g.stroke(); g.strokeStyle = '#ff4a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.sin(ang) * 18, gy - Math.cos(ang) * 18); g.stroke();
    /* pedal bars */ [['GAS', B.th, '#2fc46a', 40], ['BRK', B.br, '#e0452f', 76]].forEach(function (P) { g.fillStyle = '#05070a'; g.fillRect(P[3], H - 76, 26, 62); g.fillStyle = P[2]; g.fillRect(P[3] + 2, H - 14 - 58 * Math.max(0, Math.min(1, P[1])), 22, 58 * Math.max(0, Math.min(1, P[1]))); g.fillStyle = '#fff'; g.font = '700 9px monospace'; g.textAlign = 'center'; g.fillText(P[0], P[3] + 13, H - 80); });
    /* grip ring */ var gcx = W - 64, gcy = H - 50, r = 32, grip = ST.mu * G; g.fillStyle = '#05070a'; g.beginPath(); g.arc(gcx, gcy, r + 8, 0, 7); g.fill(); var ratio = Math.hypot(B.ay, B.ax) / grip; g.strokeStyle = ratio > .9 ? '#ff4a3a' : '#7ff0a0'; g.lineWidth = 3; g.beginPath(); g.arc(gcx, gcy, r, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(gcx - r, gcy); g.lineTo(gcx + r, gcy); g.moveTo(gcx, gcy - r); g.lineTo(gcx, gcy + r); g.stroke(); g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(gcx + Math.max(-1.3, Math.min(1.3, B.ay / grip)) * r, gcy - Math.max(-1.3, Math.min(1.3, B.ax / grip)) * r, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 9px monospace'; g.textAlign = 'center'; g.fillText('GRIP', gcx, gcy - r - 12);
    /* steering wheel */ g.save(); g.translate(cx, H + 8); g.rotate(B.steer * 1.25); g.lineCap = 'round'; g.strokeStyle = '#000'; g.globalAlpha = .35; g.lineWidth = 24; g.beginPath(); g.arc(4, 6, 104, 0, 7); g.stroke(); g.globalAlpha = 1; g.strokeStyle = '#1b1e26'; g.lineWidth = 20; g.beginPath(); g.arc(0, 0, 104, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 109, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.strokeStyle = '#1b1e26'; g.lineWidth = 16; g.beginPath(); g.moveTo(-96, 0); g.lineTo(96, 0); g.moveTo(0, 0); g.lineTo(0, -96); g.stroke(); g.fillStyle = '#2a2e38'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.fillStyle = '#e8c13a'; g.fillRect(-4, -104 - 8, 8, 16); g.restore();
    if (ST.limit) { g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 34, 70, 21, 0, 7); g.fill(); g.strokeStyle = '#d32f2f'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#111'; g.font = '800 18px monospace'; g.textAlign = 'center'; g.fillText(ST.limit, W - 34, 76); }
    g.font = '800 11px monospace'; g.textAlign = 'right'; g.fillStyle = ST.wet ? '#9dd6ff' : '#d6ffdc'; g.fillText((ST.wet ? 'WET ROAD  GRIP ' : 'DRY ROAD  GRIP ') + ST.mu.toFixed(2), W - 12, 18);
    if (ST.wet && !rev) { g.strokeStyle = 'rgba(210,230,255,.45)'; g.lineWidth = 1; for (i = 0; i < 46; i++) { var rx = hash(i, 1) * W, ry = (hash(i, 2) * H * .8 + T * 520 * (.7 + hash(i, 3) * .6)) % (H * .78); g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); g.stroke(); } var wa = Math.sin(T * 2.4) * .9 + 1.05; g.save(); g.translate(W * .58, hv + 4); g.rotate(-wa - .3); g.strokeStyle = '#0c0d12'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -230); g.stroke(); g.restore(); }
    g.restore();
  }
  function bar(g, x, y, lab, val, max, col, w) { g.fillStyle = 'rgba(10,14,24,.78)'; g.fillRect(x, y, w, 15); g.fillStyle = col; g.fillRect(x + 1, y + 1, Math.max(0, Math.min(1, val / max)) * (w - 2), 13); g.fillStyle = '#fff'; g.font = '700 10px monospace'; g.textAlign = 'left'; g.fillText(lab, x + 4, y + 11); }

  function mount(k, el) {
    stop(); if (k !== 'driveschool') { return; }
    if (!document.getElementById('drv-css')) { var st = document.createElement('style'); st.id = 'drv-css'; st.textContent = CSS; document.head.appendChild(st); }
    var host = el.querySelector('[data-drv]'); if (!host) { return; }
    if (root.__drvOff) { root.__drvOff(); }
    var P = load(), cur = 0, keys = {}, gone = false;
    function nextOpen() { for (var i = 0; i < 5; i++) { if (P.done.indexOf(i) < 0) { return i; } } return 5; }
    function top() { return '<div class="drv-top">' + LESSONS.map(function (l, i) { var d = P.done.indexOf(i) > -1, lock = i > nextOpen(); return '<button type="button" class="drv-chip' + (i === cur ? ' on' : '') + (d ? ' done' : '') + (lock ? ' lock' : '') + '" data-l="' + i + '">' + (i + 1) + '. ' + esc(l.t) + '<small>' + (d ? 'Passed' : esc(l.k)) + '</small></button>'; }).join('') + '</div><div class="drv-prog"><i style="width:' + P.done.length * 20 + '%"></i></div>'; }
    function frame(inner) { if (raf) { cancelAnimationFrame(raf); raf = 0; } cleanup.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); cleanup = []; host.innerHTML = top() + inner; R = null; hookKeys(); }
    function learn(i) { cur = i; frame('<div class="drv-card"><h2>Lesson ' + (i + 1) + ': ' + esc(LESSONS[i].t) + '</h2>' + LESSONS[i].learn.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<button type="button" class="drv-b" data-go>Start the practice</button></div>'); host.querySelector('[data-go]').onclick = function () { [cockpit, function () { drive(2); }, function () { drive(3); }, function () { drive(4); }, function () { drive(5); }][i](); }; }
    function quiz(i) {
      var qs = QUIZ[i], n = 0, right = 0; function show() { var q = qs[n]; frame('<div class="drv-card"><h2>Quick check ' + (n + 1) + ' of ' + qs.length + '</h2><p>' + esc(q.q) + '</p><div class="drv-opts">' + q.o.map(function (o, j) { return '<button type="button" data-o="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="drv-fb" data-fb></p></div>');
        host.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { var j = +b.dataset.o, fb = host.querySelector('[data-fb]'); if (j === q.a) { b.classList.add('ok'); right++; fb.textContent = 'Correct. ' + q.w; } else { b.classList.add('no'); host.querySelector('[data-o="' + q.a + '"]').classList.add('ok'); fb.textContent = 'Not quite. ' + q.w; } host.querySelectorAll('[data-o]').forEach(function (x) { x.onclick = null; }); setTimeout(function () { n++; if (n < qs.length) { show(); } else { right === qs.length ? pass(i) : retry(i, right, qs.length); } }, 2200); }; }); } show();
    }
    function retry(i, r, t) { frame('<div class="drv-card"><h2>Almost</h2><p>You got ' + r + ' of ' + t + '. Read the lesson once more and try again.</p><button type="button" class="drv-b" data-a>Read the lesson</button></div>'); host.querySelector('[data-a]').onclick = function () { learn(i); }; }
    function pass(i) { if (P.done.indexOf(i) < 0) { P.done.push(i); save(P); } if (P.done.length >= 5) { cert(); return; } frame('<div class="drv-card"><h2>Lesson ' + (i + 1) + ' passed</h2><p>Nice work. Next up: ' + esc(LESSONS[nextOpen()].t) + '.</p><button type="button" class="drv-b" data-n>Next lesson</button></div>'); host.querySelector('[data-n]').onclick = function () { learn(nextOpen()); }; }
    function cert() { frame('<div class="drv-card drv-cert"><h2>Learner Driver (game edition)</h2><p>You passed all five lessons: know your car, go and stop, steering and curves, intersections and signals, and wet roads and parking.</p><p><b>Please note:</b> this game certificate is only for fun. It does not mean you can legally or safely drive. Learning to drive takes lessons with a qualified instructor and a license from your local licensing office.</p><button type="button" class="drv-b alt" data-r>Replay a lesson</button></div>'); host.querySelector('[data-r]').onclick = function () { P.done = []; save(P); learn(0); }; }
    host.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('[data-l]'); if (!c) { return; } var i = +c.dataset.l; if (i > nextOpen()) { return; } learn(i); });
    var onA = null, onB = null;
    function onKey(e) { var kk = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(kk) > -1 && document.querySelector('.drv-cv')) { e.preventDefault(); } var dn = e.type === 'keydown'; if (dn && !keys[kk] || !dn) { if (dn) { if ((kk === '1' || kk === 'z') && onA) { onA(); } if ((kk === '2' || kk === 'x') && onB) { onB(); } } } keys[kk] = dn; }
    function hookKeys() { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey); }
    cleanup.push(function () { }); hookKeys();
    var whole = function () { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); gone = true; }; host._gone = whole; root.__drvOff = whole;
    /* ---------- lesson 1: cockpit ---------- */
    function cockpit() {
      var n = 0, mist = 0, done = {}, shake = '', F = {};
      var TASKS = [
        { id: 'seat', t: 'Adjust the seat (tap the seat)', w: 'You should reach the pedals fully and the wheel with slightly bent arms.' },
        { id: 'mirror', t: 'Set the rear-view mirror (tap it)', w: 'You should see the whole rear window with a glance and no head movement.' },
        { id: 'belt', t: 'Fasten the seat belt (tap the belt)', w: 'The belt goes low across your hips and snug across your chest. It is the single best safety feature.' },
        { id: 'brake', t: 'Press the brake pedal with your foot', w: 'Foot on the brake first, so the car cannot move when it starts.' },
        { id: 'start', t: 'Press START (tap the engine button)', w: 'Now start the engine with your foot still on the brake.' },
        { id: 'shift', t: 'Shift from P to D (tap the shifter)', w: 'Drive. The car stays still while you hold the brake.' },
        { id: 'signal', t: 'Test the turn signal (tap the stalk)', w: 'Signals tell other drivers what you plan. Know where the stalk is without looking.' },
        { id: 'lights', t: 'Check the lights (tap the light knob)', w: 'Headlights help you see and be seen, especially in rain or at dusk.' }
      ];
      function hot(id, x, y, r) { var T = TASKS[n]; return '<g class="drv-hot' + (done[id] ? ' ok' : '') + (T && T.id === id ? ' now' : '') + '" data-h="' + id + '" tabindex="0" role="button" aria-label="' + id + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/></g>'; }
      function scene() {
        var gearTxt = F.shift ? 'D' : 'P', eng = F.start;
        return '<svg viewBox="0 0 360 260" role="img" aria-label="Car cockpit view"><rect width="360" height="260" fill="#cfe3f2"/><path d="M0 0h360v96L0 112z" fill="#a8cde6"/><rect y="96" width="360" height="164" fill="#23262e"/><path d="M0 112q180-24 360-16v40H0z" fill="#31353f"/>' +
          '<rect x="140" y="12" width="80" height="26" rx="6" fill="#111" stroke="#555" stroke-width="2" transform="rotate(' + (F.mirror ? 0 : -9) + ' 180 25)"/><rect x="144" y="16" width="72" height="18" rx="4" fill="#8bb8d6" transform="rotate(' + (F.mirror ? 0 : -9) + ' 180 25)"/>' +
          '<rect x="22" y="132" width="150" height="14" rx="7" fill="#15171d"/><circle cx="96" cy="170" r="52" fill="none" stroke="#0e0f13" stroke-width="14"/><circle cx="96" cy="170" r="10" fill="#0e0f13"/><path d="M44 170h104M96 170v50" stroke="#0e0f13" stroke-width="9"/>' +
          '<g><rect x="60" y="122" width="72" height="30" rx="8" fill="#0a1220" stroke="#444" stroke-width="2"/><text x="96" y="142" fill="#7ff0ff" font-size="15" font-weight="700" font-family="monospace" text-anchor="middle">' + (eng ? '0 mph' : '--') + '</text></g>' +
          '<rect x="12" y="150" width="42" height="14" rx="5" fill="#15171d" transform="rotate(' + (F.signal ? -14 : 0) + ' 54 157)"/>' +
          '<rect x="196" y="126" width="30" height="30" rx="8" fill="' + (eng ? '#2fc46a' : '#c1272d') + '" stroke="#111" stroke-width="2"/><text x="211" y="146" font-size="9" font-weight="800" fill="#fff" text-anchor="middle" font-family="monospace">START</text>' +
          '<rect x="262" y="150" width="46" height="74" rx="10" fill="#15171d" stroke="#444" stroke-width="2"/><text x="285" y="170" font-size="12" fill="#ffd34a" font-weight="800" text-anchor="middle" font-family="monospace">' + gearTxt + '</text><circle cx="285" cy="198" r="11" fill="#555" stroke="#aaa" stroke-width="2"/>' +
          '<circle cx="42" cy="108" r="12" fill="#444" stroke="#aaa" stroke-width="2"/><path d="M42 108' + (F.lights ? 'l6-6' : 'l-6-6') + '" stroke="#ffd34a" stroke-width="3"/>' +
          '<rect x="276" y="14" width="70" height="86" rx="12" fill="' + (F.seat ? '#6b4a2f' : '#5a3d28') + '" stroke="#2b1c10" stroke-width="3" transform="translate(' + (F.seat ? -14 : 0) + ' 0)"/>' +
          '<path d="M16 8q60 26 108 64" stroke="' + (F.belt ? '#e8c13a' : '#777') + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="' + (F.belt ? '0' : '8 7') + '"/>' +
          '<rect x="190" y="206" width="70" height="38" rx="8" fill="#15171d" stroke="' + (F.brake ? '#ff6b5b' : '#555') + '" stroke-width="3"/><text x="225" y="230" font-size="11" font-weight="800" fill="' + (F.brake ? '#ff6b5b' : '#ddd') + '" text-anchor="middle" font-family="monospace">BRAKE</text><rect x="268" y="226" width="40" height="24" rx="6" fill="#15171d" stroke="#555" stroke-width="2"/><text x="288" y="243" font-size="10" fill="#ddd" text-anchor="middle" font-family="monospace">GAS</text>' +
          hot('seat', 312, 56, 28) + hot('mirror', 180, 25, 30) + hot('belt', 70, 40, 24) + hot('brake', 225, 225, 30) + hot('start', 211, 141, 17) + hot('shift', 285, 190, 22) + hot('signal', 33, 157, 22) + hot('lights', 42, 108, 15) + '</svg>';
      }
      function draw(fb) {
        var T = TASKS[n]; if (!T) { return; }
        frame('<div class="drv-card"><h2>Know your car: tap in order</h2><div class="drv-gwrap"><div class="drv-scene' + (shake ? ' shake' : '') + '">' + scene() + '</div><div class="drv-task"><small>STEP ' + (n + 1) + ' OF ' + TASKS.length + '</small><p class="drv-now">' + esc(T.t) + '</p><p class="drv-why">' + esc(fb || T.w) + '</p></div></div></div>');
        host.querySelectorAll('[data-h]').forEach(function (b) { function go() { act(b.getAttribute('data-h')); } b.addEventListener('click', go); b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }); shake = '';
      }
      function act(id) {
        var T = TASKS[n]; if (!T) { return; }
        if (id === T.id) { done[id] = 1; F[id] = 1; n++; if (n >= TASKS.length) { draw(); host.querySelector('.drv-now').textContent = 'Cockpit ready!'; host.querySelector('.drv-why').textContent = 'Everything is set and checked.' + (mist ? ' (' + mist + ' slips, now you know why.)' : ' Clean run.'); setTimeout(function () { quiz(0); }, 1800); } else { draw(); } }
        else { mist++; shake = 1; draw('Not yet. Next: ' + T.t + '. ' + T.w); }
      }
      draw();
    }
    /* ---------- the driving practice (lessons 2 to 5) ---------- */
    function stageHtml(L) {
      return '<div class="drv-step" data-step></div><div class="drv-stage"><canvas class="drv-cv" width="' + W + '" height="' + H + '" aria-label="First-person driving view"></canvas></div><p class="drv-coach" data-coach role="status"></p>' +
        '<div class="drv-ctl"><div class="drv-dpad"><button data-k="ArrowUp" class="u" aria-label="Gas">&#9650;</button><button data-k="ArrowLeft" class="l" aria-label="Steer left">&#9664;</button><button data-k="ArrowRight" class="r" aria-label="Steer right">&#9654;</button><button data-k="ArrowDown" class="d" aria-label="Brake">&#9660;</button><i></i></div>' +
        '<div class="drv-ab"><button data-act="b" aria-label="B, turn signal">B<small>2</small></button><button data-act="a" aria-label="A, shift gear">A<small>1</small></button></div>' +
        '<p class="drv-legend"><b>D-pad</b> up is gas, down is brake, left and right steer.<br><b>A (1)</b> shifts Drive and Reverse when stopped. <b>B (2)</b> turn signal: left, right, off.</p></div>';
    }
    function padBind() {
      host.querySelectorAll('[data-k]').forEach(function (b) { var kk = b.dataset.k; function dn(e) { e.preventDefault(); keys[kk] = true; b.classList.add('hold'); } function up() { keys[kk] = false; b.classList.remove('hold'); } b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up); });
      host.querySelectorAll('[data-act]').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (b.dataset.act === 'a' && onA) { onA(); } if (b.dataset.act === 'b' && onB) { onB(); } b.classList.add('hold'); setTimeout(function () { b.classList.remove('hold'); }, 160); }); });
    }
    function coach(t, c) { var e = host.querySelector('[data-coach]'); if (e && (e.textContent !== t || e.className.indexOf(c || 'zz') < 0)) { e.textContent = t; e.className = 'drv-coach' + (c ? ' ' + c : ''); } }
    function drive(L) {
      var ST = STAGES[L], paths = ST.roads; frame(stageHtml(L)); padBind();
      var cv = host.querySelector('.drv-cv'), g = cv.getContext('2d'), stepEl = host.querySelector('[data-step]');
      var B, S, cam, T = 0, finished = false, msg = '', msgT = 0;
      function fresh() { var s = ST.start; B = { x: s.x, y: s.y, h: s.h, v: s.v || 0, steer: 0, th: 0, br: 0, gear: 'D', sig: 0, skid: 0, off: 0, rs: 0, ax: 0, ay: 0, bumps: 0, ph: 0 }; }
      function snap() { return { x: B.x, y: B.y, h: B.h, v: B.v, gear: B.gear }; }
      function restore(c) { B.x = c.x; B.y = c.y; B.h = c.h; B.v = c.v; B.gear = c.gear; B.steer = 0; B.th = 0; B.br = 0; B.sig = 0; B.skid = 0; B.off = 0; B.bumps = 0; }
      fresh(); S = { step: 0, t: 0, dt: 0, stopT: 0, cp: null, flash: 0, light: 'red', lt: 0, fin: 0 }; S.cp = snap(); cam = { x: B.x, y: B.y + 18 };
      function stepsDots() { return '<div class="drv-dots">' + ST.steps.map(function (s, i) { return '<i class="' + (i < S.step ? 'd' : i === S.step ? 'c' : '') + '"></i>'; }).join('') + '</div>'; }
      function setStep() { var st = ST.steps[S.step]; stepEl.innerHTML = '<div style="flex:1"><small>STEP ' + (S.step + 1) + ' OF ' + ST.steps.length + '</small><b>' + esc(st.txt) + '</b></div>' + stepsDots(); S.t = 0; S.hold = 0; S.cp = snap(); if (st.init) { st.init(B, S); } }
      onA = function () { if (Math.abs(B.v) > .6) { msg = 'Stop completely before you change gear.'; msgT = 2.4; return; } B.gear = B.gear === 'D' ? 'R' : 'D'; B.v = 0; msg = B.gear === 'R' ? 'Reverse. Go slowly and look behind you.' : 'Drive.'; msgT = 1.8; };
      onB = function () { B.sig = B.sig === 0 ? -1 : B.sig === -1 ? 1 : 0; };
      R = { B: B, S: S, get B2() { return B; } };
      function phys(dt) {
        var mu = ST.mu, up = keys.ArrowUp || keys.w, dn = keys.ArrowDown || keys.s, lf = keys.ArrowLeft || keys.a, rt = keys.ArrowRight || keys.d;
        B.th += ((up ? 1 : 0) - B.th) * Math.min(1, dt * 3.2); B.br += ((dn ? 1 : 0) - B.br) * Math.min(1, dt * 4.5); var tgt = (rt ? 1 : 0) - (lf ? 1 : 0); B.steer += (tgt - B.steer) * Math.min(1, dt * 3.4);
        var dir = B.gear === 'D' ? 1 : -1, sp = Math.abs(B.v), Fe = B.th * Math.min(3800, 52000 / Math.max(sp, 1.2)) * dir; if (dir < 0 && B.v < -4) { Fe = 0; } if (dir > 0 && B.v > 33) { Fe = 0; }
        var drag = .42 * B.v * Math.abs(B.v), roll = (sp > .05 ? 190 * Math.sign(B.v) : 0), off = nearest(paths, B.x, B.y).d > RW / 2 + .9; B.off = off ? B.off + dt : 0; if (off) { roll += 1300 * Math.sign(B.v || 0) * (sp > .05 ? 1 : 0); }
        var Fb = B.br * mu * MASS * G; var net = Fe - drag - roll, a;
        if (sp < .08 && Math.abs(net) < Fb + 220) { B.v = 0; a = 0; } else { a = (net - Math.sign(B.v) * Fb) / MASS; var nv = B.v + a * dt; if (B.v !== 0 && Math.sign(nv) !== Math.sign(B.v) && (Fb > 0 || Math.abs(Fe) < Math.abs(drag + roll))) { nv = 0; } B.v = nv; }
        B.ax = a || 0; var dmax = .55 / (1 + sp / 6.5), dl = B.steer * dmax, yaw = B.v * Math.tan(dl) / WB, ay = B.v * yaw, grip = mu * G;
        B.skid = 0; if (Math.abs(ay) > grip * .98 && sp > 2) { B.skid = 1; yaw = Math.sign(yaw) * grip / sp * .9; B.v *= (1 - .35 * dt); ay = Math.sign(ay) * grip; }
        B.ay = ay; B.h = wrap(B.h + yaw * dt); var ox = B.x, oy = B.y; B.x += Math.sin(B.h) * B.v * dt; B.y += Math.cos(B.h) * B.v * dt;
        var pn = nearest(paths, B.x, B.y); B.rs = Math.max(B.rs, pn.s); B.ph += B.v * dt;
        if (ST.parked) { var hit = false; ST.parked.forEach(function (q) { [-1.7, 0, 1.7].forEach(function (o) { var px = B.x + Math.sin(B.h) * o, py = B.y + Math.cos(B.h) * o; if (Math.abs(px - q.x) < 2.4 + .3 && Math.abs(py - q.y) < 1.05 + .3) { hit = true; } }); }); if (hit) { B.x = ox; B.y = oy; B.v = 0; B.bumps++; msg = 'Bump! Go slower and watch the parked cars.'; msgT = 2; } }
        if (B.sig && Math.abs(wrap(B.h - (S.sigH === undefined ? (S.sigH = B.h) : S.sigH))) > 1.2) { B.sig = 0; S.sigH = undefined; } else if (!B.sig) { S.sigH = undefined; }
        if (Math.abs(B.v) < .12) { S.stopT += dt; } else { S.stopT = 0; }
      }
      function worldCtl(dt) {
        if (ST.light) { var lt = ST.steps[S.step]; if (S.step === 2) { S.lt += dt; if (S.light === 'red' && Math.abs(B.v) < .12 && B.x > 70 && B.x < ST.lightLine + .5) { S.stopped = (S.stopped || 0) + dt; if (S.stopped > 2.6) { S.light = 'green'; S.green = 1; } } } }
      }
      function frameStep(dt) {
        S.dt = dt; phys(dt); worldCtl(dt); var st = ST.steps[S.step]; S.t += dt;
        if (finished) { return; }
        if (S.flash > 0) { S.flash -= dt; if (S.flash <= 0) { S.step++; if (S.step >= ST.steps.length) { finished = true; quiz(L - 1); return; } setStep(); } return; }
        var f = st.fail ? st.fail(B, S) : ''; if (!f && ST.skidFail && B.skid && S.step < 3) { f = 'Skid! Too fast for the curve. Slow down before it.'; } if (!f && B.bumps >= 3) { f = 'Too many bumps. Take it slower.'; }
        if (f) { msg = f; msgT = 3.2; restore(S.cp); S.stopT = 0; if (st.init) { st.init(B, S); } S.light = 'red'; S.stopped = 0; S.green = 0; S.sigH = undefined; return; }
        var ok = st.done ? st.done(B, S) : false; if (st.to && S.t > st.to) { ok = true; }
        if (ok) { S.flash = st.to ? .05 : 1; if (!st.to) { msg = 'Good!'; msgT = 1; } }
      }
      function drawCar(t) {
        var p = worldToScr(cam, B.x, B.y); g.save(); g.translate(p[0], p[1]); g.rotate(B.h); carBody(g, '#d9322a', 0, 0, B.steer, B.br > .12, B.gear === 'R', B.sig, t); g.restore();
      }
      function hud(t) {
        if (B.skid) { g.fillStyle = '#ff4a3a'; g.font = '800 26px monospace'; g.textAlign = 'center'; g.fillText('SKID!', W / 2, 90); }
        if (msgT > 0) { g.fillStyle = 'rgba(10,14,24,.85)'; g.fillRect(W / 2 - 190, 56, 380, 28); g.fillStyle = '#ffd34a'; g.font = '700 13px Inter,sans-serif'; g.textAlign = 'center'; g.fillText(msg, W / 2, 75); }
        if (S.flash > .1) { g.fillStyle = 'rgba(80,255,150,' + Math.min(.25, S.flash * .25) + ')'; g.fillRect(0, 0, W, H); }
      }
      setStep();
      function loop(now) { if (!document.body.contains(host) || gone) { return; } var dt = Math.min(.05, (now - (loop.last || now)) / 1000); loop.last = now; T += dt; frameStep(dt); msgT = Math.max(0, msgT - dt);
        var aheadY = Math.cos(B.h) * Math.min(14, Math.abs(B.v) * 1.2), aheadX = Math.sin(B.h) * Math.min(14, Math.abs(B.v) * 1.2); cam.x += (B.x + aheadX - cam.x) * Math.min(1, dt * 4); cam.y += (B.y + aheadY + 12 - cam.y) * Math.min(1, dt * 4);
        fp(g, ST, B, T, S, paths); hud(T);
        var st = ST.steps[Math.min(S.step, ST.steps.length - 1)]; if (S.flash > 0) { coach('Good!', 'good'); } else if (msgT > 0) { coach(msg, /Good|Reverse|Drive/.test(msg) ? 'good' : 'bad'); } else { coach(st.hint || (L === 2 && S.step === 2 ? 'Speed ' + Math.round(Math.abs(B.v) * MS2MPH) + ' mph. Brake smoothly: a gentle, steady press.' : L === 5 && S.step === 2 ? 'Reverse slowly. Steer toward the bay and the back follows.' : 'Look ahead. Smooth hands, smooth feet.')); }
        raf = requestAnimationFrame(loop); }
      raf = requestAnimationFrame(loop);
    }
    cleanup.push(function () { onA = null; onB = null; });
    var n0 = nextOpen(); if (n0 >= 5) { cert(); } else { learn(n0); }
    root.DriveSchool._d = { stage: function (n) { return STAGES[n]; }, learn: learn, P: P, keys: keys, R: function () { return R; }, A: function () { if (onA) { onA(); } }, Bk: function () { if (onB) { onB(); } } };
  }
  root.DriveSchool = { html: html, mount: mount };
})(window);
