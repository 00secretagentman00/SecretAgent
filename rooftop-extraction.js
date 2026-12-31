/* Rooftop Extraction: top-down stealth game. One engine for every hotel.
   Hotels (floor plans, patrol routes, colors, uniforms) live in their own files:
   hotel-boardwalk.js, hotel-meridian.js, hotel-glass-tower.js.
   See the header of hotel-boardwalk.js for how to write or change a hotel. */
(function (root) {
  'use strict';

  var T = 20;            /* tile size in picture pixels */
  var TICK = 260;        /* ms per step: everyone moves one tile per step */
  var SLIDE = 150;       /* ms of walking animation after each step */
  var DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  var SOLID = '#DTPpgvER';   /* tiles nobody can walk through */
  var BLOCKS = '#pvER';      /* tiles that block sight (walls, pillars, doors, vents) */
  var HIDES = 'ac@';         /* alcove, luggage cart, start tile: the agent cannot be seen here */

  /* =========================================================================
     CORE: pure logic (no drawing). Also used by the level solver in tests.
     ========================================================================= */
  function tileAt(f, x, y) { return (x < 0 || y < 0 || x >= f.w || y >= f.h) ? '#' : f.tiles[y * f.w + x]; }
  function passable(f, x, y) { return SOLID.indexOf(tileAt(f, x, y)) < 0; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function dirOf(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) > Math.abs(dy)) { return dx > 0 ? 'E' : 'W'; }
    if (dy !== 0) { return dy > 0 ? 'S' : 'N'; }
    return 'S';
  }

  /* A patrol route is a list of corners [x, y, wait, face]. The person walks a straight
     line between corners, stands wait extra steps at a corner (looking toward face if given),
     and loops forever. Each entry of the result is where they are on that step. */
  function expandRoute(route) {
    var pts = route.map(function (r) { return { x: r[0], y: r[1], wait: r[2] || 0, face: r[3] || null }; });
    var n = pts.length, track = [];
    if (n < 2) { throw new Error('A route needs at least two points'); }
    for (var i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n], prev = pts[(i + n - 1) % n];
      var out = dirOf(a, b), inc = dirOf(prev, a);
      var dx = Math.sign(b.x - a.x), dy = Math.sign(b.y - a.y);
      if (dx && dy) { throw new Error('Route corners must line up: ' + a.x + ',' + a.y + ' to ' + b.x + ',' + b.y); }
      track.push({ x: a.x, y: a.y, f: inc });
      for (var k = 0; k < a.wait; k++) { track.push({ x: a.x, y: a.y, f: a.face || out }); }
      var d = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      for (var s = 1; s < d; s++) { track.push({ x: a.x + dx * s, y: a.y + dy * s, f: out }); }
    }
    return track;
  }

  /* A person who stays put and turns: watch is a list of [face, steps]. */
  function expandWatch(at, watch) {
    var track = [];
    watch.forEach(function (w) { for (var k = 0; k < w[1]; k++) { track.push({ x: at[0], y: at[1], f: w[0] }); } });
    return track;
  }

  function buildPerson(pd) {
    var track = pd.watch ? expandWatch(pd.at, pd.watch) : expandRoute(pd.route);
    var type = pd.type || 'staff';
    return { type: type, uniform: pd.uniform || type, range: pd.range || (type === 'guard' ? 4 : 3), cart: !!pd.cart, track: track };
  }

  function los(f, x0, y0, x1, y1) {
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx - dy, x = x0, y = y0;
    while (!(x === x1 && y === y1)) {
      var e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
      if (x === x1 && y === y1) { break; }
      if (BLOCKS.indexOf(tileAt(f, x, y)) > -1) { return false; }
    }
    return true;
  }

  /* The tiles a person can see: a cone that widens with distance. Walls block it. */
  function cone(f, x, y, face, range) {
    var d = DIRS[face], px = -d[1], py = d[0], out = [[x, y]];
    for (var k = 1; k <= range; k++) {
      var lat = Math.floor(k / 2);
      for (var l = -lat; l <= lat; l++) {
        var tx = x + d[0] * k + px * l, ty = y + d[1] * k + py * l;
        if (tx < 0 || ty < 0 || tx >= f.w || ty >= f.h) { continue; }
        if (BLOCKS.indexOf(tileAt(f, tx, ty)) > -1) { continue; }
        if (los(f, x, y, tx, ty)) { out.push([tx, ty]); }
      }
    }
    return out;
  }

  function cartTile(person, s) {
    var d = DIRS[s.f];
    return { x: s.x - d[0], y: s.y - d[1] };
  }

  function compileFloor(def) {
    var rows = def.map, h = rows.length, w = rows[0].length, tiles = [], start = null, goals = [];
    for (var y = 0; y < h; y++) {
      if (rows[y].length !== w) { throw new Error('Row ' + y + ' of "' + def.name + '" is ' + rows[y].length + ' wide, expected ' + w); }
      for (var x = 0; x < w; x++) {
        var ch = rows[y].charAt(x);
        tiles.push(ch);
        if (ch === '@') { start = { x: x, y: y }; }
        if (ch === 'U' || ch === 'H') { goals.push({ x: x, y: y, ch: ch }); }
      }
    }
    if (!start) { throw new Error('Floor "' + def.name + '" has no start tile @'); }
    if (!goals.length) { throw new Error('Floor "' + def.name + '" has no stairs U or helipad H'); }
    var people = (def.people || []).map(buildPerson);
    var period = 1;
    people.forEach(function (p) { period = lcm(period, p.track.length); });
    var f = { name: def.name, style: def.style || 'lobby', w: w, h: h, tiles: tiles, start: start, goals: goals, people: people, period: period, seen: [], cones: [], def: def };
    for (var t = 0; t < period; t++) {
      f.seen.push(new Uint8Array(w * h));
      f.cones.push([]);
      people.forEach(function (p, i) {
        var s = p.track[t % p.track.length];
        var list = cone(f, s.x, s.y, s.f, p.range);
        f.cones[t][i] = list;
        list.forEach(function (c) { f.seen[t][c[1] * w + c[0]] = 1; });
      });
    }
    return f;
  }

  function personAt(f, i, t) { var p = f.people[i]; return p.track[t % p.track.length]; }

  function collides(f, t, x, y) {
    for (var i = 0; i < f.people.length; i++) {
      var s = personAt(f, i, t);
      if (s.x === x && s.y === y) { return true; }
      if (f.people[i].cart) { var c = cartTile(f.people[i], s); if (c.x === x && c.y === y) { return true; } }
    }
    return false;
  }

  /* Would someone at (x, y) be noticed while the patrols are in step t? */
  function spottedAt(f, t, x, y) {
    if (collides(f, t, x, y)) { return true; }
    if (HIDES.indexOf(tileAt(f, x, y)) > -1) { return false; }
    return f.seen[t % f.period][y * f.w + x] === 1;
  }

  function swapped(f, t, ox, oy, nx, ny) {
    for (var i = 0; i < f.people.length; i++) {
      var a = personAt(f, i, t), b = personAt(f, i, t + 1);
      if (a.x === nx && a.y === ny && b.x === ox && b.y === oy) { return true; }
    }
    return false;
  }

  /* One step of the game. The agent moves first and must not walk into anything now in view;
     then the patrols move and must not end up looking at the agent. */
  function stepAgent(f, t, x, y, move) {
    var nx = x, ny = y;
    if (move) {
      var d = DIRS[move];
      if (passable(f, x + d[0], y + d[1])) { nx = x + d[0]; ny = y + d[1]; }
    }
    if (spottedAt(f, t, nx, ny)) { return { x: nx, y: ny, spotted: true }; }
    if (spottedAt(f, t + 1, nx, ny) || swapped(f, t, x, y, nx, ny)) { return { x: nx, y: ny, spotted: true }; }
    var ch = tileAt(f, nx, ny);
    return { x: nx, y: ny, spotted: false, reached: (ch === 'U' || ch === 'H') ? ch : null };
  }

  /* Breadth-first search over (position, patrol step): finds the quickest unseen route. */
  function solve(f) {
    var P = f.period, w = f.w, h = f.h, MOVES = [null, 'N', 'E', 'S', 'W'];
    var seen = new Int32Array(w * h * P).fill(-1), q = [], par = [], mv = [];
    var s0 = (f.start.y * w + f.start.x) * P;
    seen[s0] = 0; q.push([f.start.x, f.start.y, 0, 0]); par.push(-1); mv.push(null);
    for (var qi = 0; qi < q.length; qi++) {
      var cur = q[qi];
      for (var m = 0; m < MOVES.length; m++) {
        var r = stepAgent(f, cur[2], cur[0], cur[1], MOVES[m]);
        if (r.spotted) { continue; }
        var tm = (cur[2] + 1) % P, key = (r.y * w + r.x) * P + tm;
        if (r.reached) {
          var path = [MOVES[m]], i = qi;
          while (par[i] !== -1) { path.push(mv[i]); i = par[i]; }
          return { ticks: path.length, path: path.reverse() };
        }
        if (seen[key] !== -1) { continue; }
        seen[key] = 1;
        q.push([r.x, r.y, cur[2] + 1, cur[3] + 1]); par.push(qi); mv.push(MOVES[m]);
      }
    }
    return null;
  }

  var Core = { compileFloor: compileFloor, stepAgent: stepAgent, solve: solve, tileAt: tileAt, personAt: personAt, cartTile: cartTile, DIRS: DIRS };
  root.RooftopCore = Core;
  if (typeof module !== 'undefined' && module.exports) { module.exports = Core; }
  if (typeof document === 'undefined') { return; }

  /* =========================================================================
     LOOK: colors, tiles, people, helicopter  (richly shaded "32-bit" style, 20px tiles)
     ========================================================================= */
  var DEFAULT_PAL = {
    line: '#1d1b2e', wall: '#8c7ea6', wallTop: '#b3a6c9', wallShade: '#6b5d84', trim: '#f2c14e',
    floorA: '#efe4cc', floorB: '#e0d2b4', rugA: '#d97a7a', rugB: '#a84f55',
    deskA: '#a8723f', deskB: '#cf9a62', furnA: '#4aa3a0', furnB: '#7fd0cc',
    plantA: '#4caf50', plantB: '#2f7d3a', pot: '#c0553d',
    alcove: '#2b2540', curtain: '#8e3a59', cartA: '#d4af37', cartB: '#9a7d1f', bagA: '#d9444b', bagB: '#4a86e8',
    stairsA: '#f4efe1', stairsB: '#b8ad94', glass: '#a8dcef', glassHi: '#e6f8ff', metal: '#c3cad3', door: '#8a5230',
    roofA: '#c9bfa8', roofB: '#b3a88f', vent: '#9aa3ad', padA: '#37474f', padB: '#f2c14e',
    pillar: '#e7e1d2', pillarHi: '#ffffff', heliA: '#d9444b', heliB: '#8f2a34'
  };
  var DEFAULT_UNI = {
    staff: { shirt: '#4aa3a0', pants: '#37474f', hair: '#3b2a20', hat: null, accent: '#ffffff' },
    guard: { shirt: '#37474f', pants: '#1f2933', hair: '#2a2118', hat: '#1f2933', accent: '#f2c14e' }
  };
  var AGENT = { shirt: '#15141d', pants: '#15141d', hair: '#15141d', hat: null, accent: '#2c2b3f', shades: true, rim: '#8c8cc0', skin: '#e9c29c', agent: true };
  var reduced = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function merge() {
    var o = {};
    for (var i = 0; i < arguments.length; i++) { var a = arguments[i] || {}; for (var k in a) { if (Object.prototype.hasOwnProperty.call(a, k)) { o[k] = a[k]; } } }
    return o;
  }
  function R(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }

  /* colour helpers: mix a hex colour toward white (amt > 0) or black (amt < 0) */
  function tint(hex, amt) {
    var h = String(hex).replace('#', ''); if (h.length === 3) { h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; }
    var n = parseInt(h, 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, t = amt < 0 ? 0 : 255, a = Math.abs(amt);
    return 'rgb(' + Math.round(r + (t - r) * a) + ',' + Math.round(g + (t - g) * a) + ',' + Math.round(b + (t - b) * a) + ')';
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function lg(c, x0, y0, x1, y1, a, b) { var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function slab(c, pal, x, y, w, h, r, base, outline) {      /* a rounded, lit object */
    rr(c, x, y, w, h, r); c.fillStyle = lg(c, x, y, x, y + h, tint(base, 0.28), tint(base, -0.18)); c.fill();
    c.lineWidth = 1; c.strokeStyle = outline || pal.line; c.stroke();
    rr(c, x + 1.5, y + 1.5, w - 3, Math.min(4, h / 3), r / 2); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  }
  function ell(c, cx, cy, rx, ry, col) { c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) ^ (x * y + 1013); h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

  function floorTile(c, pal, style, x, y) {
    if (style === 'guest') {                       /* carpet */
      c.fillStyle = lg(c, 0, 0, 0, T, tint(pal.floorA, 0.06), pal.floorA); c.fillRect(0, 0, T, T);
      c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(0, (y % 2) ? 10 : 0, T, 10);
      c.fillStyle = tint(pal.floorB, -0.05); for (var i = 0; i < 4; i++) { c.fillRect(2 + (hash(x, y + i) * 15 | 0), 2 + (hash(y, x + i * 7) * 15 | 0), 1.5, 1.5); }
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, T, 1);
    } else if (style === 'roof') {                 /* concrete slabs */
      c.fillStyle = lg(c, 0, 0, T, T, tint(pal.roofA, 0.08), tint(pal.roofA, -0.05)); c.fillRect(0, 0, T, T);
      c.fillStyle = pal.roofB; c.fillRect(0, T - 1, T, 1); c.fillRect((y % 2) ? 6 : 13, 0, 1, T - 1);
      c.fillStyle = 'rgba(0,0,0,.07)'; for (var j = 0; j < 4; j++) { c.fillRect((hash(x + j, y) * 18 | 0), (hash(x, y + j) * 18 | 0), 2, 1); }
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 0, T, 1);
    } else {                                       /* polished lobby tile */
      var base = ((x + y) & 1) ? pal.floorA : pal.floorB;
      c.fillStyle = lg(c, 0, 0, T, T, tint(base, 0.12), tint(base, -0.06)); c.fillRect(0, 0, T, T);
      c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, 0, T, 1); c.fillRect(0, 0, 1, T);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, T - 1, T, 1); c.fillRect(T - 1, 0, 1, T);
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(3, 12); c.lineTo(9, 3); c.lineTo(11, 3); c.lineTo(5, 12); c.fill();
    }
  }

  function objectTile(c, pal, ch) {
    switch (ch) {
      case 'D':                                   /* reception desk with monitor and bell */
        ell(c, 10, 17, 9, 2, 'rgba(0,0,0,.22)'); slab(c, pal, 1, 3, 18, 13, 3, pal.deskA);
        rr(c, 2, 9, 16, 6, 2); c.fillStyle = tint(pal.deskA, -0.25); c.fill();
        rr(c, 3, 4, 7, 5, 1); c.fillStyle = '#20283a'; c.fill(); c.fillStyle = '#7fd7ff'; c.fillRect(4, 5, 5, 3); c.fillStyle = '#fff'; c.fillRect(4, 5, 2, 1);
        ell(c, 14, 7, 2.6, 2.2, pal.trim); ell(c, 14, 6.4, 1.4, 1, tint(pal.trim, 0.5)); break;
      case 'T':                                   /* sofa / lounge seating */
        ell(c, 10, 17, 9.5, 2, 'rgba(0,0,0,.22)'); slab(c, pal, 0.5, 3, 19, 13, 4, pal.furnA);
        rr(c, 2, 4, 16, 4, 2); c.fillStyle = tint(pal.furnA, -0.22); c.fill();
        slab(c, pal, 2, 8, 7.5, 6, 2, pal.furnB); slab(c, pal, 10.5, 8, 7.5, 6, 2, pal.furnB); break;
      case 'P':                                   /* potted plant */
        ell(c, 10, 17, 7, 2, 'rgba(0,0,0,.25)'); slab(c, pal, 5, 11, 10, 7, 2, pal.pot);
        [[10, 5, 6, 5, -0.4], [5, 8, 5, 4, -1], [15, 8, 5, 4, 1], [10, 9, 6, 4, 0], [7, 4, 4, 3.5, -0.7], [13, 4, 4, 3.5, 0.7]].forEach(function (l) {
          c.save(); c.translate(l[0], l[1]); c.rotate(l[4]); ell(c, 0, 0, l[2], l[3], pal.plantB); ell(c, -0.5, -0.8, l[2] * 0.72, l[3] * 0.6, pal.plantA); c.restore();
        }); break;
      case 'p':                                   /* round pillar seen from above */
        ell(c, 11, 11.5, 8.5, 8, 'rgba(0,0,0,.25)');
        c.beginPath(); c.arc(10, 10, 8, 0, 7); c.fillStyle = pal.line; c.fill();
        var pg = c.createRadialGradient(7, 7, 1, 10, 10, 8); pg.addColorStop(0, pal.pillarHi); pg.addColorStop(1, tint(pal.pillar, -0.22));
        c.beginPath(); c.arc(10, 10, 7, 0, 7); c.fillStyle = pg; c.fill();
        c.beginPath(); c.arc(10, 10, 5, 0, 7); c.lineWidth = 1.2; c.strokeStyle = pal.trim; c.stroke(); break;
      case 'g':                                   /* glass panel */
        c.fillStyle = lg(c, 0, 0, T, T, tint(pal.glass, 0.25), pal.glass); c.fillRect(0, 0, T, T);
        c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(3, T); c.lineTo(9, 0); c.lineTo(12, 0); c.lineTo(6, T); c.fill();
        c.beginPath(); c.moveTo(11, T); c.lineTo(15, 3); c.lineTo(16.5, 3); c.lineTo(12.5, T); c.fill();
        c.fillStyle = pal.metal; c.fillRect(0, 0, T, 2); c.fillRect(0, T - 2, T, 2); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, T - 1, T, 1); break;
      case 'v':                                   /* vent / crate */
        ell(c, 11, 17, 8, 2, 'rgba(0,0,0,.22)'); slab(c, pal, 1.5, 2, 17, 15, 2, pal.vent);
        c.fillStyle = pal.line; for (var s = 0; s < 4; s++) { c.fillRect(4, 5 + s * 3, 12, 1.5); }
        c.fillStyle = 'rgba(255,255,255,.35)'; for (var s2 = 0; s2 < 4; s2++) { c.fillRect(4, 6.5 + s2 * 3, 12, 0.8); } break;
      case 'E':                                   /* elevator doors */
        c.fillStyle = pal.line; c.fillRect(0, 0, T, T);
        c.fillStyle = lg(c, 0, 0, T, 0, tint(pal.metal, 0.2), tint(pal.metal, -0.2)); c.fillRect(1.5, 3, 8, 16.5); c.fillRect(10.5, 3, 8, 16.5);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(3, 4, 1.5, 14); c.fillRect(12, 4, 1.5, 14);
        c.fillStyle = pal.trim; c.fillRect(6, 0.8, 8, 1.6); c.fillStyle = '#7dffb0'; c.fillRect(9, 1, 2, 1); break;
      case 'R':                                   /* room door */
        c.fillStyle = lg(c, 0, 0, 0, T, pal.wallTop, pal.wall); c.fillRect(0, 0, T, T);
        c.fillStyle = pal.line; c.fillRect(3, 2, 14, 18); c.fillStyle = lg(c, 0, 2, 0, 18, tint(pal.door, 0.2), tint(pal.door, -0.2)); c.fillRect(4, 3, 12, 17);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(6, 5, 8, 5); c.fillRect(6, 12, 8, 6);
        ell(c, 14, 12, 1.2, 1.2, pal.trim); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 0, T, 1.5); break;
      case 'a':                                   /* alcove with drapes */
        c.fillStyle = lg(c, 0, 0, 0, T, tint(pal.alcove, -0.1), tint(pal.alcove, 0.1)); c.fillRect(0, 0, T, T);
        c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, 0, T, 4);
        [[0, 6], [14, 6]].forEach(function (d) {
          c.fillStyle = lg(c, d[0], 0, d[0] + d[1], 0, tint(pal.curtain, 0.15), tint(pal.curtain, -0.3)); c.fillRect(d[0], 0, d[1], T);
          c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(d[0] + 1.5, 0, 1, T); c.fillRect(d[0] + 4, 0, 0.8, T);
        });
        c.fillStyle = pal.trim; c.fillRect(0, 0, T, 1.5); break;
      case 'c':                                   /* luggage cart with bags */
        ell(c, 10, 17.5, 9, 2, 'rgba(0,0,0,.25)');
        c.fillStyle = pal.line; c.fillRect(1, 15, 3, 3); c.fillRect(16, 15, 3, 3); c.fillStyle = '#888'; c.fillRect(1.6, 15.6, 1.8, 1.8); c.fillRect(16.6, 15.6, 1.8, 1.8);
        slab(c, pal, 0.5, 12, 19, 4, 1.5, pal.cartA);
        slab(c, pal, 2, 4, 8, 9, 2, pal.bagA); slab(c, pal, 10.5, 6, 7.5, 7, 2, pal.bagB);
        c.fillStyle = pal.line; c.fillRect(4.5, 2, 3, 2); c.fillRect(12.5, 4, 3, 2);
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(3.5, 6, 1, 5); c.fillStyle = pal.cartB; c.fillRect(2, 9, 8, 1); break;
      case 'U': {                                 /* stairs with up arrow */
        c.fillStyle = pal.line; c.fillRect(0, 0, T, T);
        for (var k = 0; k < 5; k++) { c.fillStyle = lg(c, 0, 1 + k * 3.6, 0, 3.6 + k * 3.6, tint(pal.stairsA, 0.1 - k * 0.06), tint(pal.stairsB, -0.05 * k)); c.fillRect(1, 1 + k * 3.6, 18, 3.2); }
        c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(10, 3); c.lineTo(16, 10); c.lineTo(12, 10); c.lineTo(12, 17); c.lineTo(8, 17); c.lineTo(8, 10); c.lineTo(4, 10); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1; c.stroke(); break; }
      case '@':                                   /* checkpoint marker */
        c.strokeStyle = 'rgba(255,205,70,.95)'; c.lineWidth = 1.5; c.setLineDash([3, 2]); rr(c, 2, 2, 16, 16, 4); c.stroke(); c.setLineDash([]);
        c.fillStyle = 'rgba(255,205,70,.25)'; rr(c, 2, 2, 16, 16, 4); c.fill(); break;
      case ',':                                   /* rug */
        c.fillStyle = pal.rugB; c.fillRect(0, 0, T, T); c.fillStyle = pal.rugA; c.fillRect(1.5, 1.5, 17, 17);
        c.strokeStyle = pal.trim; c.lineWidth = 1; c.strokeRect(3.5, 3.5, 13, 13); c.fillStyle = pal.rugB; c.beginPath(); c.moveTo(10, 6); c.lineTo(14, 10); c.lineTo(10, 14); c.lineTo(6, 10); c.fill(); break;
      case 'H': c.fillStyle = pal.padA; c.fillRect(0, 0, T, T); break;
      default: break;
    }
  }

  function paintStatic(cv, f, pal) {
    cv.width = f.w * T; cv.height = f.h * T;
    var c = cv.getContext('2d');
    var minx = 99, miny = 99, maxx = -1, maxy = -1;
    for (var y = 0; y < f.h; y++) {
      for (var x = 0; x < f.w; x++) {
        var ch = f.tiles[y * f.w + x];
        c.save(); c.translate(x * T, y * T);
        if (ch === '#') {
          var open = SOLID.indexOf(tileAt(f, x, y + 1)) < 0;       /* the face you can see */
          var top = open ? 13 : T;
          c.fillStyle = lg(c, 0, 0, 0, top, pal.wallTop, tint(pal.wallTop, -0.08)); c.fillRect(0, 0, T, T);
          c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, T, 1.5);
          if (open) {
            c.fillStyle = lg(c, 0, 13, 0, T, pal.wall, pal.wallShade); c.fillRect(0, 13, T, 7);
            c.fillStyle = pal.trim; c.fillRect(0, 13, T, 1.6); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, T - 1.5, T, 1.5);
          }
        } else {
          floorTile(c, pal, f.style, x, y); objectTile(c, pal, ch);
          if (SOLID.indexOf(ch) < 0 && tileAt(f, x, y - 1) === '#') {   /* shadow under a wall */
            c.fillStyle = lg(c, 0, 0, 0, 8, 'rgba(0,0,0,.28)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, T, 8);
          }
          if (SOLID.indexOf(ch) < 0 && tileAt(f, x - 1, y) === '#') {
            c.fillStyle = lg(c, 0, 0, 5, 0, 'rgba(0,0,0,.16)', 'rgba(0,0,0,0)'); c.fillRect(0, 0, 5, T);
          }
        }
        c.restore();
        if (ch === 'H') { minx = Math.min(minx, x); miny = Math.min(miny, y); maxx = Math.max(maxx, x); maxy = Math.max(maxy, y); }
      }
    }
    if (maxx >= 0) {                              /* helipad */
      var cx = (minx + maxx + 1) * T / 2, cy = (miny + maxy + 1) * T / 2, r = Math.min(maxx - minx + 1, maxy - miny + 1) * T / 2 - 3;
      c.beginPath(); c.arc(cx, cy, r + 2, 0, 7); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
      c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = pal.padB; c.fill();
      var pgd = c.createRadialGradient(cx - r / 3, cy - r / 3, 2, cx, cy, r); pgd.addColorStop(0, tint(pal.padA, 0.18)); pgd.addColorStop(1, tint(pal.padA, -0.2));
      c.beginPath(); c.arc(cx, cy, r - 3, 0, 7); c.fillStyle = pgd; c.fill();
      c.fillStyle = pal.padB; c.fillRect(cx - r * 0.42, cy - r * 0.5, r * 0.2, r); c.fillRect(cx + r * 0.22, cy - r * 0.5, r * 0.2, r); c.fillRect(cx - r * 0.3, cy - r * 0.1, r * 0.6, r * 0.2);
      for (var a = 0; a < 8; a++) { c.beginPath(); c.arc(cx + Math.cos(a * Math.PI / 4) * (r - 1.5), cy + Math.sin(a * Math.PI / 4) * (r - 1.5), 1.2, 0, 7); c.fillStyle = '#fff'; c.fill(); }
      f.pad = { cx: cx, cy: cy };
    }
    /* soft vignette so the picture feels lit from above */
    var vg = c.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.35, cv.width / 2, cv.height / 2, cv.width * 0.62);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = vg; c.fillRect(0, 0, cv.width, cv.height);
  }

  function person(c, px, py, face, u, walk) {
    var skin = u.skin || '#f1c9a0', hair = u.hair || '#3b2a20', sw = walk ? 1.6 : 0, shirt = u.shirt, pants = u.pants;
    c.save(); c.translate(Math.round(px), Math.round(py));
    ell(c, 10, 18.6, 7, 2.2, 'rgba(0,0,0,.3)');
    if (u.agent) { c.shadowColor = 'rgba(140,140,220,.55)'; c.shadowBlur = 4; }
    var side = (face === 'E' || face === 'W');
    if (face === 'W') { c.translate(T, 0); c.scale(-1, 1); }
    var out = u.rim || 'rgba(0,0,0,.55)';
    function limb(x, y, w, h, col) { rr(c, x, y, w, h, 1.4); c.fillStyle = lg(c, x, y, x + w, y, tint(col, 0.2), tint(col, -0.2)); c.fill(); c.lineWidth = 0.8; c.strokeStyle = out; c.stroke(); }
    if (side) {
      limb(7.5, 15 - sw, 3.4, 4.5, pants); limb(9.5, 15 + sw, 3.4, 4.5, pants);
      limb(6.5, 8.5, 7, 7.5, shirt);
      if (u.accent) { c.fillStyle = u.accent; c.fillRect(11, 9.5, 1.6, 5); }
      limb(8.5, 10, 3, 5.6 - sw * 0.3, shirt);
      c.fillStyle = skin; c.beginPath(); c.arc(10, 5.8, 4.4, 0, 7); c.fill(); c.lineWidth = 0.8; c.strokeStyle = out; c.stroke();
      c.fillStyle = hair; c.beginPath(); c.arc(9.3, 5, 4.4, Math.PI * 0.85, Math.PI * 2.1); c.fill(); c.fillRect(5.6, 4.6, 3.4, 3.4);
      if (u.shades) { c.fillStyle = '#05050a'; c.fillRect(10.4, 4.6, 4, 1.8); c.fillStyle = '#fff'; c.fillRect(13, 4.8, 0.9, 0.9); } else { c.fillStyle = '#2a2118'; c.fillRect(12.2, 5, 1.2, 1.4); }
      if (u.hat) { c.fillStyle = u.hat; rr(c, 5.2, 0.8, 9, 3.6, 1.6); c.fill(); c.fillRect(11, 3.4, 4.4, 1.3); }
    } else {
      limb(6.2, 15 - sw, 3.6, 4.6, pants); limb(10.2, 15 + sw, 3.6, 4.6, pants);
      limb(3.2, 9.6, 3, 6.4 + sw * 0.4, shirt); limb(13.8, 9.6, 3, 6.4 - sw * 0.4, shirt);
      c.fillStyle = skin; c.fillRect(3.6, 15, 2.2, 1.6); c.fillRect(14.2, 15, 2.2, 1.6);
      limb(5.2, 8.4, 9.6, 8, shirt);
      if (u.accent) { c.fillStyle = u.accent; if (face === 'S') { c.fillRect(9.2, 9, 1.6, 6.5); c.fillRect(5.6, 8.8, 8.8, 1.3); } else { c.fillRect(5.6, 8.8, 8.8, 1.3); } }
      c.fillStyle = skin; c.beginPath(); c.arc(10, 5.8, 4.5, 0, 7); c.fill(); c.lineWidth = 0.8; c.strokeStyle = out; c.stroke();
      if (face === 'S') {
        c.fillStyle = hair; c.beginPath(); c.arc(10, 5.2, 4.5, Math.PI, Math.PI * 2); c.fill(); c.fillRect(5.5, 4.4, 9, 1.3);
        if (u.shades) { c.fillStyle = '#05050a'; rr(c, 5.8, 5.2, 8.4, 2.4, 1); c.fill(); c.fillStyle = '#fff'; c.fillRect(7, 5.5, 1.3, 0.9); }
        else { c.fillStyle = '#2a2118'; c.fillRect(7.2, 6, 1.3, 1.5); c.fillRect(11.5, 6, 1.3, 1.5); c.fillStyle = 'rgba(200,90,90,.7)'; c.fillRect(9, 8.4, 2, 0.8); }
      } else { c.fillStyle = hair; c.beginPath(); c.arc(10, 5.8, 4.5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(7, 3.4, 5, 1); }
      if (u.hat) { c.fillStyle = u.hat; c.beginPath(); c.arc(10, 4.4, 4.7, Math.PI, Math.PI * 2); c.fill(); if (face === 'S') { c.fillRect(5.2, 4.2, 9.6, 1.7); } c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(7, 1.6, 4, 0.9); }
    }
    c.restore();
  }

  function cartSprite(c, pal, px, py) {
    c.save(); c.translate(Math.round(px), Math.round(py));
    ell(c, 10, 17.5, 9, 2, 'rgba(0,0,0,.25)');
    c.fillStyle = pal.line; c.fillRect(2, 15, 3, 3); c.fillRect(15, 15, 3, 3);
    slab(c, pal, 0.5, 5, 19, 11, 2, pal.metal);
    slab(c, pal, 2, 7, 8, 6, 1.5, '#ffffff'); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(4, 9, 4, 1); c.fillRect(4, 11, 4, 1);
    slab(c, pal, 11, 7, 7, 6, 1.5, pal.bagB);
    c.restore();
  }

  function heli(c, pal, cx, cy, alt, ang) {
    var so = alt * 22;
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, cx - 18 + so, cy - 8 + so, 36, 16, 8); c.fill(); c.fillRect(cx - 42 + so, cy - 2 + so, 26, 4);
    c.fillStyle = pal.line; c.fillRect(cx - 22, cy - 12, 36, 2.4); c.fillRect(cx - 22, cy + 10, 36, 2.4);
    c.fillStyle = lg(c, 0, cy - 3, 0, cy + 3, tint(pal.heliA, 0.15), pal.heliB); c.fillRect(cx - 44, cy - 3, 28, 6);
    c.fillStyle = pal.line; c.fillRect(cx - 46, cy - 8, 4, 16); c.fillStyle = pal.heliA; c.fillRect(cx - 45, cy - 7, 2, 14);
    c.beginPath(); c.arc(cx - 44, cy, 4.5, 0, 7); c.fillStyle = 'rgba(40,40,60,.5)'; c.fill();
    rr(c, cx - 20, cy - 11, 38, 22, 10); c.fillStyle = pal.line; c.fill();
    rr(c, cx - 19, cy - 10, 36, 20, 9); c.fillStyle = lg(c, 0, cy - 10, 0, cy + 10, tint(pal.heliA, 0.3), pal.heliB); c.fill();
    rr(c, cx - 14, cy - 8, 22, 4, 2); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    rr(c, cx + 4, cy - 9, 13, 18, 6); c.fillStyle = pal.line; c.fill();
    rr(c, cx + 5.5, cy - 7.5, 10, 15, 5); c.fillStyle = lg(c, cx, cy - 8, cx + 10, cy + 8, '#c8f2ff', '#4aa6cf'); c.fill();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(cx + 7, cy - 6, 2, 5);
    c.beginPath(); c.arc(cx - 2, cy, 24, 0, 7); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
    for (var k = 0; k < 4; k++) {
      var a = ang + k * Math.PI / 2; c.save(); c.translate(cx - 2, cy); c.rotate(a);
      c.fillStyle = k % 2 ? 'rgba(30,30,45,.55)' : 'rgba(30,30,45,.85)'; rr(c, 2, -1.3, 22, 2.6, 1.2); c.fill(); c.restore();
    }
    c.beginPath(); c.arc(cx - 2, cy, 3.6, 0, 7); c.fillStyle = pal.line; c.fill(); c.beginPath(); c.arc(cx - 2, cy, 1.5, 0, 7); c.fillStyle = '#d6dbe6'; c.fill();
  }

  /* =========================================================================
     GAME: state, loop, input, screens
     ========================================================================= */
  var rx = null, raf = 0, last = 0, listening = false;
  var S = null, cvEl, ctx, bg, held = [], queued = null;
  var manual = false; /* tests only: stop the clock so steps can be driven one by one */
  var PROG_KEY = 'rooftop-extraction-progress-v1';

  function hotels() { return (root.ROOFTOP_HOTELS || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); }
  function cfg() { return root.TRAVEL_SITE_DATA || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function loadProg() { try { var p = JSON.parse(localStorage.getItem(PROG_KEY) || '{}'); return { unlocked: Math.max(1, p.unlocked || 1), cleared: p.cleared || [] }; } catch (e) { return { unlocked: 1, cleared: [] }; } }
  function saveProg(p) { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) {} }
  var memProg = null;
  function prog() { if (!memProg) { memProg = loadProg(); } return memProg; }

  function palOf(hotel, f) { return merge(DEFAULT_PAL, hotel.colors, f.def.colors); }
  function uniOf(hotel, name) { return merge(DEFAULT_UNI[name === 'guard' ? 'guard' : 'staff'], (hotel.uniforms || {})[name]); }

  function html() {
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>Rooftop Extraction</h1>' +
      '<p class="sub">Sneak through three hotels. In each one, reach the stairs, cross a guest floor and make the rooftop helipad before anyone sees you.</p>' +
      '<div id="rx" class="rx"></div>';
  }

  function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  function teardown() {
    stopLoop();
    if (listening) { root.removeEventListener('keydown', onKeyDown); root.removeEventListener('keyup', onKeyUp); listening = false; }
    held = []; queued = null; S = null; rx = null;
  }

  function mount(k, arg, el) {
    teardown();
    if (k !== 'rooftop') { return; }
    rx = el.querySelector('#rx');
    if (rx) { showSelect(); }
  }

  /* While playing, hide the page title so the picture and the pad fit on one phone screen. */
  function chrome(hide) {
    if (!rx || !rx.parentNode) { return; }
    Array.prototype.forEach.call(rx.parentNode.children, function (e) { if (e !== rx) { e.hidden = !!hide; } });
    if (hide) { root.scrollTo(0, 0); }
  }

  /* ---- hotel picker ---- */
  function showSelect() {
    stopLoop(); chrome(false);
    var hs = hotels(), pr = prog();
    var cards = hs.map(function (h, i) {
      var locked = i > pr.unlocked - 1, done = pr.cleared.indexOf(h.id) > -1;
      var swatches = ['wall', 'floorA', 'trim', 'furnA'].map(function (k) { return '<i style="background:' + esc(merge(DEFAULT_PAL, h.colors)[k]) + '"></i>'; }).join('');
      return '<article class="rx-hotel' + (locked ? ' locked' : '') + '"><canvas data-hotel="' + i + '" width="160" height="120" aria-hidden="true"></canvas>' +
        '<div class="rx-hb"><h2>' + esc(h.name) + '</h2><p class="rx-tag">' + esc(h.tagline) + '</p>' +
        '<p class="rx-sw" aria-hidden="true">' + swatches + '</p>' +
        '<p class="rx-brief">' + esc(h.brief || '') + '</p>' +
        '<p class="rx-state">' + (locked ? 'Locked. Clear ' + esc(hs[i - 1] ? hs[i - 1].name : 'the last hotel') + ' first.' : (done ? 'Cleared' : 'Ready')) + '</p>' +
        '<button type="button" class="btn' + (locked ? '' : ' play') + '" data-start="' + i + '"' + (locked ? ' disabled' : '') + '>' + (locked ? 'Locked' : (done ? 'Play again' : 'Start mission')) + '</button>' + exploreHTML(h) + '</div></article>';
    }).join('');
    rx.innerHTML =
      '<div class="rx-how"><h2>How to play</h2><ul>' +
      '<li>Move with the arrow keys or W A S D. On a phone, use the pad under the picture.</li>' +
      '<li>Yellow and red zones show what each person can see. Walls block their view.</li>' +
      '<li>Step into an alcove or behind a luggage cart to hide. Keep out of their way, too.</li>' +
      '<li>Reach the stairs on each floor, then the helipad on the roof. If you are spotted, you restart the floor.</li></ul></div>' +
      '<div class="rx-hotels">' + cards + '</div>';
    rx.querySelectorAll('canvas[data-hotel]').forEach(function (cv) {
      var h = hs[+cv.getAttribute('data-hotel')];
      try { var f = compileFloor(h.floors[0]); paintStatic(cv, f, palOf(h, f)); } catch (e) {}
    });
    wireExplore();
    rx.querySelectorAll('[data-start]').forEach(function (b) {
      b.addEventListener('click', function () { startHotel(+b.getAttribute('data-start')); });
    });
  }

  /* ---- play screen ---- */
  function arrow(d) {
    var p = { N: 'M12 5l7 9H5z', S: 'M12 19l-7-9h14z', W: 'M5 12l9-7v14z', E: 'M19 12l-9-7v14z' }[d];
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>';
  }

  function startHotel(i) {
    var hs = hotels(), h = hs[i];
    chrome(true);
    S = { hotelIdx: i, hotel: h, floorIdx: 0, floors: {}, phase: 'ready', t: 0, acc: 0, phaseT: 0, spotted: 0, startedAt: Date.now(), steps: 0 };
    rx.innerHTML =
      '<div class="rx-hud"><div class="rx-where"><b id="rx-hotel"></b><span id="rx-floor"></span></div>' +
      '<div class="rx-hudr"><span class="rx-count" id="rx-seen" role="status"></span>' +
      '<button type="button" class="rx-mini" id="rx-restart">Restart floor</button><button type="button" class="rx-mini" id="rx-quit">Quit</button></div></div>' +
      '<div class="rx-stage" id="rx-stage"><canvas id="rx-cv" width="160" height="120" aria-label="Hotel floor plan. Use the arrow keys, W A S D, or the pad to move."></canvas>' +
      '<div class="rx-banner" id="rx-banner" hidden></div></div>' +
      '<p class="rx-tip" id="rx-tip" role="status"></p>' +
      '<div class="rx-pad" id="rx-pad" aria-label="Directional pad">' +
      '<button type="button" class="n" data-d="N" aria-label="Move up">' + arrow('N') + '</button>' +
      '<button type="button" class="w" data-d="W" aria-label="Move left">' + arrow('W') + '</button>' +
      '<button type="button" class="e" data-d="E" aria-label="Move right">' + arrow('E') + '</button>' +
      '<button type="button" class="s" data-d="S" aria-label="Move down">' + arrow('S') + '</button></div>';
    cvEl = rx.querySelector('#rx-cv'); ctx = cvEl.getContext('2d'); bg = document.createElement('canvas');
    rx.querySelector('#rx-restart').addEventListener('click', function () { if (S.phase === 'ready' || S.phase === 'run') { loadFloor(S.floorIdx); } });
    rx.querySelector('#rx-quit').addEventListener('click', function () { teardownLoop(); showSelect(); });
    rx.querySelectorAll('#rx-pad button').forEach(function (b) {
      var d = b.getAttribute('data-d');
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} press(d); b.classList.add('on'); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function () { release(d); b.classList.remove('on'); }); });
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    if (!listening) { root.addEventListener('keydown', onKeyDown); root.addEventListener('keyup', onKeyUp); listening = true; }
    held = []; queued = null;
    loadFloor(0);
    last = 0; stopLoop(); raf = requestAnimationFrame(frame);
  }
  function teardownLoop() { stopLoop(); held = []; queued = null; }

  function loadFloor(i) {
    var h = S.hotel, def = h.floors[i];
    var key = i;
    if (!S.floors[key]) { S.floors[key] = compileFloor(def); }
    S.floorIdx = i; S.f = S.floors[key]; S.pal = palOf(h, S.f);
    paintStatic(bg, S.f, S.pal);
    cvEl.width = S.f.w * T; cvEl.height = S.f.h * T;
    S.ax = S.f.start.x; S.ay = S.f.start.y; S.px = S.ax; S.py = S.ay; S.af = 'S'; S.walking = false;
    S.t = 0; S.acc = 0; S.phase = 'ready';
    S.prevPeople = null;
    rx.querySelector('#rx-hotel').textContent = h.name;
    rx.querySelector('#rx-floor').textContent = 'Floor ' + (i + 1) + ' of ' + h.floors.length + ': ' + S.f.name;
    rx.querySelector('#rx-seen').textContent = 'Spotted ' + S.spotted + (S.spotted === 1 ? ' time' : ' times');
    rx.querySelector('#rx-tip').textContent = 'Checkpoint. Press an arrow key, W A S D, or the pad to begin.';
    banner(null);
  }

  function banner(text, cls) {
    var b = rx && rx.querySelector('#rx-banner');
    if (!b) { return; }
    if (!text) { b.hidden = true; return; }
    b.hidden = false; b.textContent = text; b.className = 'rx-banner ' + (cls || '');
  }

  /* ---- input ---- */
  var KEYS = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E', w: 'N', W: 'N', s: 'S', S: 'S', a: 'W', A: 'W', d: 'E', D: 'E' };
  function press(d) { held = held.filter(function (x) { return x !== d; }); held.push(d); queued = d; }
  function release(d) { held = held.filter(function (x) { return x !== d; }); }
  function onKeyDown(e) {
    var d = KEYS[e.key];
    if (!d || e.ctrlKey || e.metaKey || e.altKey) { return; }
    e.preventDefault();
    if (!e.repeat) { press(d); }
  }
  function onKeyUp(e) { var d = KEYS[e.key]; if (d) { release(d); } }
  function takeInput() { var d = held.length ? held[held.length - 1] : queued; queued = null; return d || null; }

  /* ---- one step ---- */
  function doTick(dir) {
    var f = S.f, ox = S.ax, oy = S.ay;
    var res = stepAgent(f, S.t, ox, oy, dir);
    S.prevAx = ox; S.prevAy = oy; S.prevT = S.t;
    S.ax = res.x; S.ay = res.y; S.t++; S.steps++;
    if (dir) { S.af = dir; }
    S.walking = (ox !== res.x || oy !== res.y);
    S.slideT = 0;
    if (res.spotted) {
      S.phase = 'spotted'; S.phaseT = 0; S.spotted++;
      rx.querySelector('#rx-seen').textContent = 'Spotted ' + S.spotted + (S.spotted === 1 ? ' time' : ' times');
      banner('Spotted!', 'bad');
      rx.querySelector('#rx-tip').textContent = 'Restarting this floor from the checkpoint.';
    } else if (res.reached === 'U') {
      S.phase = 'trans'; S.phaseT = 0;
      var nf = S.hotel.floors[S.floorIdx + 1];
      banner(nf ? 'Floor ' + (S.floorIdx + 2) + ': ' + nf.name : 'Up we go', 'good');
    } else if (res.reached === 'H') {
      S.phase = 'heli'; S.phaseT = 0;
      rx.querySelector('#rx-tip').textContent = 'Extraction inbound.';
      banner('Extraction!', 'good');
    } else {
      var here = tileAt(f, S.ax, S.ay);
      var tip = rx.querySelector('#rx-tip');
      tip.textContent = (here === 'a' || here === 'c') ? 'Hidden. Nobody can see you here.' : '';
    }
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!S || !rx) { return; }
    var dt = last ? Math.min(100, ts - last) : 16; last = ts;
    if (S.phase === 'ready') {
      var d0 = takeInput();
      if (d0) { S.phase = 'run'; S.acc = 0; doTick(d0); }
    } else if (S.phase === 'run') {
      S.acc += dt; S.slideT = (S.slideT || 0) + dt;
      while (!manual && S.acc >= TICK && S.phase === 'run') { S.acc -= TICK; doTick(takeInput()); }
    } else if (S.phase === 'spotted') {
      S.phaseT += dt;
      if (S.phaseT > 1100) { loadFloor(S.floorIdx); }
    } else if (S.phase === 'trans') {
      S.phaseT += dt;
      if (S.phaseT > 700) { loadFloor(S.floorIdx + 1); }
    } else if (S.phase === 'heli') {
      S.phaseT += dt;
      if (S.phaseT > HELI_TOTAL) { finishHotel(); return; }
    }
    render();
  }

  /* ---- drawing ---- */
  var HELI_LAND = 1600, HELI_REST = 1000, HELI_UP = 1900, HELI_TOTAL = HELI_LAND + HELI_REST + HELI_UP;
  function ease(u) { return u * u * (3 - 2 * u); }

  function render() {
    var f = S.f, c = ctx, pal = S.pal, h = S.hotel;
    c.clearRect(0, 0, cvEl.width, cvEl.height);
    c.drawImage(bg, 0, 0);
    var tm = S.t % f.period, tt = S.phase === 'run' ? Math.min(1, (S.slideT || 0) / SLIDE) : 1;
    var tmPrev = Math.max(0, S.t - 1);
    var moving = S.phase === 'run' && S.t > 0;
    /* goal glow */
    var pulse = 0.25 + 0.2 * Math.sin(Date.now() / 220);
    f.goals.forEach(function (g) { if (g.ch === 'U') { c.fillStyle = 'rgba(255,255,255,' + pulse.toFixed(2) + ')'; rr(c, g.x * T + 1, g.y * T + 1, T - 2, T - 2, 4); c.fill(); } });
    /* view cones */
    f.cones[tm].forEach(function (list, i) {
      var g = f.people[i].type === 'guard', o = list[0];
      list.forEach(function (p) {
        var d = Math.max(Math.abs(p[0] - o[0]), Math.abs(p[1] - o[1])), al = Math.max(0.2, 0.52 - d * 0.075);
        c.fillStyle = (g ? 'rgba(255,60,60,' : 'rgba(255,205,50,') + al.toFixed(2) + ')'; c.fillRect(p[0] * T, p[1] * T, T, T);
        c.strokeStyle = g ? 'rgba(255,200,200,.35)' : 'rgba(255,245,190,.4)'; c.lineWidth = 1; c.strokeRect(p[0] * T + 0.5, p[1] * T + 0.5, T - 1, T - 1);
      });
    });
    /* carts and people */
    f.people.forEach(function (p, i) {
      var s = personAt(f, i, S.t), sp = moving ? personAt(f, i, tmPrev) : s;
      var x = sp.x + (s.x - sp.x) * tt, y = sp.y + (s.y - sp.y) * tt;
      if (p.cart) {
        var ct = cartTile(p, s), cp = moving ? cartTile(p, sp) : ct;
        cartSprite(c, pal, (cp.x + (ct.x - cp.x) * tt) * T, (cp.y + (ct.y - cp.y) * tt) * T);
      }
      person(c, x * T, y * T - 2, s.f, uniOf(h, p.uniform), moving && (s.x !== sp.x || s.y !== sp.y));
    });
    /* agent */
    var showAgent = !(S.phase === 'heli' && S.phaseT > HELI_LAND + 500);
    if (showAgent) {
      var ax = S.ax, ay = S.ay;
      if (S.phase === 'run' || S.phase === 'spotted') { ax = S.prevAx + (S.ax - S.prevAx) * tt; ay = S.prevAy + (S.ay - S.prevAy) * tt; }
      var hidden = HIDES.indexOf(tileAt(f, S.ax, S.ay)) > -1 && 'ac'.indexOf(tileAt(f, S.ax, S.ay)) > -1;
      c.globalAlpha = hidden ? 0.55 : 1;
      person(c, ax * T, ay * T - 2, S.af, AGENT, S.walking && tt < 1);
      c.globalAlpha = 1;
    }
    /* helicopter */
    if (S.phase === 'heli' && f.pad) {
      var p = S.phaseT, cx, cy, alt;
      if (p < HELI_LAND) { var u = ease(p / HELI_LAND); cx = cvEl.width + 60 + (f.pad.cx - cvEl.width - 60) * u; cy = -44 + (f.pad.cy + 44) * u; alt = 1 - u; }
      else if (p < HELI_LAND + HELI_REST) { cx = f.pad.cx; cy = f.pad.cy; alt = 0; }
      else { var v = ease((p - HELI_LAND - HELI_REST) / HELI_UP); cx = f.pad.cx + (-80 - f.pad.cx) * v; cy = f.pad.cy + (-60 - f.pad.cy) * v; alt = v; }
      heli(c, pal, cx, cy, alt, p / 38);
    }
    /* floor change fade */
    if (S.phase === 'trans') { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, S.phaseT / 600).toFixed(2) + ')'; c.fillRect(0, 0, cvEl.width, cvEl.height); }
    if (S.phase === 'spotted') { c.fillStyle = 'rgba(220,30,30,' + (0.18 + 0.12 * Math.sin(S.phaseT / 60)).toFixed(2) + ')'; c.fillRect(0, 0, cvEl.width, cvEl.height); }
  }

  /* ---- finishing a hotel ---- */
  function finishHotel() {
    stopLoop(); chrome(false);
    var hs = hotels(), h = S.hotel, pr = prog(), i = S.hotelIdx, last = i === hs.length - 1;
    if (pr.cleared.indexOf(h.id) < 0) { pr.cleared.push(h.id); }
    pr.unlocked = Math.max(pr.unlocked, Math.min(hs.length, i + 2));
    saveProg(pr);
    var secs = Math.round((Date.now() - S.startedAt) / 1000), time = Math.floor(secs / 60) + ':' + ('0' + (secs % 60)).slice(-2);
    var stats = '<p class="rx-stats">Time ' + time + '. Spotted ' + S.spotted + (S.spotted === 1 ? ' time' : ' times') + '.</p>';
    var next = hs[i + 1];
    rx.innerHTML = '<section class="rx-clear' + (last ? ' final' : '') + '" aria-live="polite">' +
      '<h2>' + (last ? 'Mission Complete' : 'Hotel cleared') + '</h2>' +
      '<p class="rx-lead">' + (last ? 'All three extractions done. Nobody saw you.' : esc(h.name) + ' is behind you. Next up: ' + esc(next ? next.name : '') + '.') + '</p>' + stats +
      '<div class="rx-actions">' +
      (last ? '<button type="button" class="btn play" id="rx-again">Play again</button><a class="btn" href="#shop">Back to Travel Shop</a>'
            : '<button type="button" class="btn play" id="rx-next">Next hotel</button><button type="button" class="btn alt" id="rx-replay">Replay this hotel</button><a class="btn alt" href="#book-now">Back to Games</a>') +
      '</div>' + exploreHTML(h) + '</section>';
    wireExplore();
    var again = rx.querySelector('#rx-again'), nx = rx.querySelector('#rx-next'), rp = rx.querySelector('#rx-replay');
    if (again) { again.addEventListener('click', function () { startHotel(0); }); }
    if (nx) { nx.addEventListener('click', function () { startHotel(i + 1); }); }
    if (rp) { rp.addEventListener('click', function () { startHotel(i); }); }
    var b = rx.querySelector('.rx-actions .btn'); if (b) { b.focus(); }
  }

  function wireExplore() {
    rx.querySelectorAll('.rx-xbtn').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation(); var l = b.parentNode.querySelector('.rx-xlist'), open = l.hidden;
        l.hidden = !open; b.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }
  function exploreHTML(h) {
    var picks = (h.explore || []).filter(function (e) { return !e.placeholder || cfg().previewMode === true; });
    if (!picks.length) { return ''; }
    var note = cfg().bookingNote || 'I may earn a commission if you book through these links.';
    return '<div class="rx-explore"><button type="button" class="btn rx-xbtn" aria-expanded="false">Explore real hotels like this</button><div class="rx-xlist" hidden><ul>' + picks.map(function (e) {
      return '<li><span class="nm">' + esc(e.name) + (e.area ? '<small>' + esc(e.area) + '</small>' : '') + '</span>' +
        '<a class="btn" href="' + esc(e.url) + '" target="_blank" rel="noopener sponsored">View on Expedia</a></li>';
    }).join('') + '</ul>' + (window.DiscPit ? window.DiscPit() : '') + '</div></div>';
  }

  /* small helicopter icon for the Games page */
  function paintIcon(cv) {
    var c = cv.getContext('2d'); c.clearRect(0, 0, 24, 18);
    R(c, '#1d1b2e', 2, 8, 9, 2); R(c, '#8f2a34', 3, 8, 8, 1); R(c, '#1d1b2e', 1, 5, 2, 5);
    R(c, '#1d1b2e', 9, 5, 11, 9); R(c, '#d9444b', 10, 6, 9, 7); R(c, '#8f2a34', 10, 11, 9, 2);
    R(c, '#1d1b2e', 16, 6, 4, 7); R(c, '#9ee7ff', 17, 7, 2, 5);
    R(c, '#1d1b2e', 9, 15, 11, 1); R(c, '#262636', 4, 2, 17, 1); R(c, '#262636', 13, 3, 1, 2);
  }

  root.RooftopGame = { html: html, mount: mount, paintIcon: paintIcon, _debug: { manual: function (v) { manual = !!v; }, state: function () { return S; }, tick: function (d) { if (S && (S.phase === 'ready' || S.phase === 'run')) { if (S.phase === 'ready') { S.phase = 'run'; S.acc = 0; } doTick(d || null); render(); } }, hotels: hotels } };
})(typeof window !== 'undefined' ? window : globalThis);
