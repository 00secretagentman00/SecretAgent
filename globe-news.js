/* Live News globe: a spinning Earth against a real sky.
   - Sun and Moon positions come from standard low-precision astronomical formulas (Meeus / Astronomical Almanac) for the current time.
   - Stars: the ~70 brightest stars at their catalogue right ascension and declination (entered from standard star references), placed in the same sky as the Sun and Moon. Very faint background stars are decorative.
   - Earth: coastlines from the site's simplified world outline (about 2 to 3 degrees accuracy), shaded for the real Sun direction. The spin is time-lapsed; the orientation at the start is the real orientation for the current time.
   - Red dot: where each story takes place (story.geo = [lat, lon, "place"]). */
(function (root) {
  'use strict';
  var D2R = Math.PI / 180, TAU = Math.PI * 2;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function V(x, y, z) { return [x, y, z]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function radec(ra, dec) { return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)]; }

  /* ---------- ephemeris ---------- */
  function jdNow(ms) { return ms / 86400000 + 2440587.5; }
  function sunEq(jd) {
    var d = jd - 2451545, L = (280.460 + 0.9856474 * d) % 360, g = ((357.528 + 0.9856003 * d) % 360) * D2R,
      lam = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D2R, eps = (23.439 - 0.0000004 * d) * D2R;
    return { ra: Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec: Math.asin(Math.sin(eps) * Math.sin(lam)), lam: lam };
  }
  function moonEq(jd) {
    var T = (jd - 2451545) / 36525, d = jd - 2451545, S = function (a) { return Math.sin(a * D2R); };
    var lam = (218.32 + 481267.881 * T + 6.29 * S(135.0 + 477198.87 * T) - 1.27 * S(259.3 - 413335.36 * T) + 0.66 * S(235.7 + 890534.22 * T) + 0.21 * S(269.9 + 954397.74 * T) - 0.19 * S(357.5 + 35999.05 * T) - 0.11 * S(186.5 + 966404.03 * T)) * D2R,
      bet = (5.13 * S(93.3 + 483202.02 * T) + 0.28 * S(228.2 + 960400.89 * T) - 0.28 * S(318.3 + 6003.15 * T) - 0.17 * S(217.6 - 407332.21 * T)) * D2R, eps = (23.439 - 0.0000004 * d) * D2R;
    var x = Math.cos(bet) * Math.cos(lam), y = Math.cos(eps) * Math.cos(bet) * Math.sin(lam) - Math.sin(eps) * Math.sin(bet), z = Math.sin(eps) * Math.cos(bet) * Math.sin(lam) + Math.cos(eps) * Math.sin(bet);
    return { ra: Math.atan2(y, x), dec: Math.asin(z), lam: lam };
  }
  function gmst(jd) { return (((280.46061837 + 360.98564736629 * (jd - 2451545)) % 360) + 360) % 360 * D2R; }

  /* ---------- bright stars: name, RA hours, Dec degrees, magnitude, B-V ---------- */
  var STARS = [['Sirius', 6.752, -16.716, -1.46, 0], ['Canopus', 6.399, -52.696, -.74, .15], ['Rigil Kentaurus', 14.660, -60.834, -.27, .71], ['Arcturus', 14.261, 19.182, -.05, 1.23], ['Vega', 18.616, 38.784, .03, 0], ['Capella', 5.278, 45.998, .08, .8], ['Rigel', 5.242, -8.202, .13, -.03], ['Procyon', 7.655, 5.225, .34, .42], ['Achernar', 1.629, -57.237, .46, -.16], ['Betelgeuse', 5.919, 7.407, .5, 1.85], ['Hadar', 14.064, -60.373, .61, -.23], ['Altair', 19.846, 8.868, .76, .22], ['Acrux', 12.443, -63.099, .76, -.26], ['Aldebaran', 4.599, 16.509, .85, 1.54], ['Antares', 16.490, -26.432, 1.09, 1.83], ['Spica', 13.420, -11.161, .97, -.23], ['Pollux', 7.755, 28.026, 1.14, 1.0], ['Fomalhaut', 22.961, -29.622, 1.16, .09], ['Deneb', 20.691, 45.280, 1.25, .09], ['Mimosa', 12.795, -59.689, 1.25, -.23], ['Regulus', 10.140, 11.967, 1.35, -.11], ['Adhara', 6.977, -28.972, 1.5, -.21], ['Castor', 7.577, 31.888, 1.58, .03], ['Gacrux', 12.519, -57.113, 1.64, 1.6], ['Shaula', 17.560, -37.104, 1.62, -.22], ['Bellatrix', 5.419, 6.350, 1.64, -.22], ['Elnath', 5.438, 28.608, 1.65, -.13], ['Miaplacidus', 9.220, -69.717, 1.67, 0], ['Alnilam', 5.604, -1.202, 1.69, -.18], ['Alnair', 22.137, -46.961, 1.74, -.13], ['Alioth', 12.900, 55.960, 1.77, -.02], ['Alnitak', 5.679, -1.943, 1.77, -.21], ['Dubhe', 11.062, 61.751, 1.79, 1.07], ['Mirfak', 3.405, 49.861, 1.79, .48], ['Wezen', 7.140, -26.393, 1.84, .67], ['Sargas', 17.622, -42.998, 1.87, .4], ['Kaus Australis', 18.403, -34.385, 1.85, -.03], ['Avior', 8.375, -59.510, 1.86, 1.2], ['Alkaid', 13.792, 49.313, 1.86, -.1], ['Menkalinan', 5.992, 44.948, 1.9, .03], ['Atria', 16.811, -69.028, 1.92, 1.44], ['Alhena', 6.629, 16.399, 1.93, 0], ['Peacock', 20.427, -56.735, 1.94, -.2], ['Polaris', 2.530, 89.264, 1.98, .6], ['Mirzam', 6.378, -17.956, 1.98, -.24], ['Alphard', 9.460, -8.659, 1.98, 1.44], ['Hamal', 2.120, 23.462, 2, 1.15], ['Diphda', .726, -17.987, 2.04, 1.02], ['Nunki', 18.921, -26.297, 2.05, -.2], ['Menkent', 14.111, -36.370, 2.06, 1.01], ['Mirach', 1.162, 35.621, 2.05, 1.58], ['Alpheratz', .140, 29.091, 2.06, -.11], ['Rasalhague', 17.582, 12.560, 2.08, .16], ['Kochab', 14.845, 74.156, 2.08, 1.47], ['Saiph', 5.796, -9.670, 2.07, -.17], ['Denebola', 11.818, 14.572, 2.14, .09], ['Algol', 3.136, 40.956, 2.1, -.05], ['Mizar', 13.399, 54.925, 2.23, .02], ['Schedar', .675, 56.537, 2.24, 1.17], ['Eltanin', 17.943, 51.489, 2.23, 1.52], ['Alphecca', 15.578, 26.715, 2.23, .03], ['Sadr', 20.370, 40.257, 2.2, .67], ['Mintaka', 5.533, -.299, 2.23, -.22], ['Enif', 21.736, 9.875, 2.39, 1.52], ['Merak', 11.031, 56.382, 2.37, 0], ['Phecda', 11.897, 53.695, 2.44, 0], ['Scheat', 23.063, 28.083, 2.42, 1.67], ['Markab', 23.079, 15.205, 2.49, -.04], ['Alcyone', 3.791, 24.105, 2.87, -.09], ['Megrez', 12.257, 57.033, 3.31, .08], ['Albireo', 19.512, 27.960, 3.1, 1.1]];
  function bvRGB(bv) { var t = clamp((bv + .3) / 2.1, 0, 1); return [Math.round(mix(165, 255, Math.min(1, t * 1.7))), Math.round(mix(190, 190, 1) - Math.abs(t - .45) * 90 + 45), Math.round(mix(255, 120, t))]; }

  /* ---------- places (fallback when a story has no geo) ---------- */
  var PLACES = [[/kyiv|ukrain/i, 50.45, 30.52, 'Kyiv, Ukraine'], [/russia|moscow/i, 55.75, 37.62, 'Moscow, Russia'], [/gaza|israel|jerusalem|tel aviv/i, 31.77, 35.21, 'Jerusalem'], [/iran|tehran/i, 35.69, 51.39, 'Tehran, Iran'], [/china|beijing/i, 39.9, 116.4, 'Beijing, China'], [/taiwan|taipei/i, 25.03, 121.56, 'Taipei'], [/japan|yen|tokyo/i, 35.68, 139.69, 'Tokyo, Japan'], [/korea|seoul/i, 37.57, 126.98, 'Seoul'], [/india|delhi/i, 28.61, 77.21, 'New Delhi'], [/denmark|copenhagen/i, 55.68, 12.57, 'Copenhagen, Denmark'], [/france|paris|french/i, 48.86, 2.35, 'Paris, France'], [/germany|berlin/i, 52.52, 13.4, 'Berlin, Germany'], [/uk\b|britain|london|british/i, 51.51, -.13, 'London, UK'], [/europe|brussels|etias|european/i, 50.85, 4.35, 'Brussels, Europe'], [/senate|congress|washington|white house|nvidia|fed\b|treasury|wall street|u\.s\./i, 38.9, -77.04, 'Washington, D.C.'], [/hollywood|los angeles|celebrity|model/i, 34.05, -118.24, 'Los Angeles'], [/caribbean|jamaica/i, 18.1, -77.3, 'Jamaica'], [/mexico/i, 19.43, -99.13, 'Mexico City'], [/brazil/i, -15.8, -47.9, 'Brasília'], [/australia/i, -33.87, 151.21, 'Sydney'], [/africa/i, 1.3, 32.3, 'Africa']];
  function geoOf(s) { if (s.geo && s.geo.length >= 2) { return { lat: +s.geo[0], lon: +s.geo[1], name: s.geo[2] || '' }; } var t = (s.title || '') + ' ' + (s.summary || ''); for (var i = 0; i < PLACES.length; i++) { if (PLACES[i][0].test(t)) { return { lat: PLACES[i][1], lon: PLACES[i][2], name: PLACES[i][3] }; } } return { lat: 20, lon: 0, name: 'Worldwide' }; }

  /* ---------- Earth texture (built once) ---------- */
  var TW = 1024, TH = 512, TEX = null;
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); }
  function fbm(x, y, o) { var a = .5, s = 0, f = 1; for (var i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2.07; a *= .5; } return s; }
  function box(lat, lon, a, b, c, d, soft) { var dx = Math.min(lon - a, c - lon), dy = Math.min(lat - b, d - lat); return clamp(Math.min(dx, dy) / soft, 0, 1); }
  function buildTex() {
    if (TEX) { return TEX; }
    var G = root.WorldGeo || {}, cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; var g = cv.getContext('2d');
    function poly(g2, pts) { g2.beginPath(); for (var i = 0; i < pts.length; i += 2) { var x = (pts[i] + 180) / 360 * TW, y = (90 - pts[i + 1]) / 180 * TH; if (i === 0) { g2.moveTo(x, y); } else { g2.lineTo(x, y); } } g2.closePath(); g2.fill(); }
    g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.fillStyle = '#fff'; Object.keys(G).forEach(function (k) { if (k !== 'Black Sea' && k !== 'Caspian') { poly(g, G[k]); } }); g.fillStyle = '#000'; poly(g, G['Black Sea'] || []); poly(g, G['Caspian'] || []);
    var mask = g.getImageData(0, 0, TW, TH).data;
    var cb = document.createElement('canvas'); cb.width = TW; cb.height = TH; var gb = cb.getContext('2d'); try { gb.filter = 'blur(6px)'; } catch (e) { } gb.drawImage(cv, 0, 0); var blur = gb.getImageData(0, 0, TW, TH).data;
    var ice = document.createElement('canvas'); ice.width = TW; ice.height = TH; var gi = ice.getContext('2d'); gi.fillStyle = '#000'; gi.fillRect(0, 0, TW, TH); gi.fillStyle = '#fff'; ['Greenland', 'Antarctica'].forEach(function (k) { if (G[k]) { poly(gi, G[k]); } }); var iceD = gi.getImageData(0, 0, TW, TH).data;
    var out = new Uint8ClampedArray(TW * TH * 4), i, x, y;
    for (y = 0; y < TH; y++) {
      var lat = 90 - (y + .5) / TH * 180;
      for (x = 0; x < TW; x++) {
        var lon = (x + .5) / TW * 360 - 180, p = (y * TW + x) * 4, land = mask[p] > 127, n = fbm(x / 22, y / 22, 4), n2 = fbm(x / 6 + 40, y / 6, 3), r, gg, b, al = lat < 0 ? -lat : lat;
        if (!land) {
          var bl = blur[p] / 255, deep = clamp(1 - bl * 2.2, 0, 1); r = mix(26, 5, deep) + n * 6; gg = mix(112, 38, deep) + n * 10; b = mix(138, 86, deep) + n * 14;
          if (al > 78) { var ic = clamp((al - 78) / 6, 0, 1) * (.6 + .4 * n2); r = mix(r, 205, ic); gg = mix(gg, 220, ic); b = mix(b, 232, ic); }
          out[p] = r; out[p + 1] = gg; out[p + 2] = b; out[p + 3] = 255; continue;
        }
        if (al < 12) { r = 38; gg = 88; b = 44; } else if (al < 26) { var t = (al - 12) / 14; r = mix(38, 116, t); gg = mix(88, 124, t); b = mix(44, 62, t); } else if (al < 45) { var t2 = (al - 26) / 19; r = mix(116, 78, t2); gg = mix(124, 106, t2); b = mix(62, 56, t2); } else if (al < 62) { var t3 = (al - 45) / 17; r = mix(78, 52, t3); gg = mix(106, 76, t3); b = mix(56, 52, t3); } else { var t4 = clamp((al - 62) / 14, 0, 1); r = mix(52, 140, t4); gg = mix(76, 142, t4); b = mix(52, 126, t4); }
        var de = Math.max(box(lat, lon, -17, 14, 38, 31, 4) * 1.0, box(lat, lon, 36, 14, 58, 31, 3), box(lat, lon, 90, 38, 114, 47, 3) * .8, box(lat, lon, 114, -31, 142, -20, 4), box(lat, lon, 12, -30, 26, -17, 3) * .85, box(lat, lon, -116, 30, -104, 37, 3) * .75, box(lat, lon, 60, 24, 72, 33, 3) * .7, box(lat, lon, -72, -30, -68, -18, 2) * .8);
        if (de > 0) { var dc = [mix(188, 214, n2), mix(150, 176, n2), mix(98, 122, n2)]; r = mix(r, dc[0], de * .9); gg = mix(gg, dc[1], de * .9); b = mix(b, dc[2], de * .9); }
        var mt = Math.max(box(lat, lon, 74, 27, 100, 38, 4), box(lat, lon, -124, 33, -106, 58, 3) * .6, box(lat, lon, 5, 44, 15, 47.5, 1.5) * .8, box(lat, lon, 36, 5, 42, 14, 2) * .6, box(lat, lon, -76, -52, -66, 8, 1.5) * .9);
        if (mt > 0) { var mv = clamp(mt * (.4 + n * .9), 0, 1), sn = clamp((n2 - .5) * 3 * mt + (al > 40 ? .15 : 0), 0, 1); r = mix(r, 138, mv * .6); gg = mix(gg, 126, mv * .6); b = mix(b, 112, mv * .6); r = mix(r, 240, sn * .7); gg = mix(gg, 244, sn * .7); b = mix(b, 248, sn * .7); }
        var ii = iceD[p] / 255; if (ii > .5) { var iv = .86 + n2 * .14; r = 238 * iv; gg = 243 * iv; b = 248 * iv; }
        var v = .8 + n * .4; out[p] = clamp(r * v, 0, 255); out[p + 1] = clamp(gg * v, 0, 255); out[p + 2] = clamp(b * v, 0, 255); out[p + 3] = 254;
      }
    }
    /* clouds */
    var CW = 512, CH = 256, cl = new Uint8Array(CW * CH);
    for (y = 0; y < CH; y++) { for (x = 0; x < CW; x++) { var c1 = fbm(x / 28 + 7, y / 20 + 3, 5), band = 1 + .35 * Math.cos((y / CH - .5) * Math.PI * 3.1); var v2 = clamp((c1 * band - .46) * 3.2, 0, 1); cl[y * CW + x] = v2 * 255; } }
    /* night lights */
    var lg = new Float32Array(TW * TH);
    function glow(lat, lon, s) { var x0 = (lon + 180) / 360 * TW, y0 = (90 - lat) / 180 * TH, R = 2 + s * 2.2; for (var yy = Math.floor(y0 - R * 2); yy <= y0 + R * 2; yy++) { if (yy < 0 || yy >= TH) { continue; } for (var xx = Math.floor(x0 - R * 2); xx <= x0 + R * 2; xx++) { var xw = (xx + TW) % TW, d2 = ((xx - x0) * (xx - x0) + (yy - y0) * (yy - y0)) / (R * R); var v3 = Math.exp(-d2 * 1.6) * (.5 + s * .22); if (mask[(yy * TW + xw) * 4] > 127 && v3 > lg[yy * TW + xw]) { lg[yy * TW + xw] = v3; } } } }
    var CITIES = [[35.7, 139.7, 3], [28.6, 77.2, 3], [31.2, 121.5, 3], [-23.5, -46.6, 2.5], [19.4, -99.1, 2.5], [30, 31.2, 2.5], [19.1, 72.9, 2.5], [39.9, 116.4, 2.5], [23.8, 90.4, 2], [34.7, 135.5, 2], [40.7, -74, 3], [24.9, 67, 2], [-34.6, -58.4, 2], [41, 29, 2], [6.5, 3.4, 2], [14.6, 121, 2], [-22.9, -43.2, 2], [55.8, 37.6, 2.5], [48.9, 2.35, 2.5], [51.5, -.1, 2.5], [34, -118.2, 2.5], [41.9, -87.6, 2], [-6.2, 106.8, 2.5], [13.8, 100.5, 2], [37.6, 127, 2.5], [-12, -77, 1.5], [-4.3, 15.3, 1.5], [-26.2, 28, 2], [35.7, 51.4, 2], [24.7, 46.7, 1.5], [-33.9, 151.2, 2], [43.7, -79.4, 1.5], [40.4, -3.7, 1.5], [52.5, 13.4, 1.5], [41.9, 12.5, 1.5], [50.45, 30.5, 1.5], [22.3, 114.2, 2], [1.35, 103.8, 1.5], [-1.3, 36.8, 1], [4.7, -74.1, 1.5], [25.8, -80.2, 1.5], [32.8, -96.8, 1.5], [37.8, -122.4, 1.5], [38.9, -77, 1.5], [29.8, -95.4, 1.5], [55.7, 12.6, 1], [50.85, 4.35, 1.2], [59.9, 30.3, 1.5], [45.5, -73.6, 1], [33.4, 44.4, 1.5], [9, 38.7, 1], [-37.8, 145, 1.5]];
    CITIES.forEach(function (c) { glow(c[0], c[1], c[2]); });
    var REG = [[36, 56, -10, 30, 140, 1.4], [20, 34, 70, 90, 120, 1.2], [24, 40, 105, 122, 140, 1.4], [30, 42, 128, 142, 40, 1.2], [30, 45, -90, -70, 120, 1.2], [32, 42, -122, -115, 40, 1], [-32, -20, -52, -42, 40, 1], [4, 12, 2, 8, 30, 1]], rs = 7;
    REG.forEach(function (R) { for (var q = 0; q < R[4]; q++) { rs = (rs * 16807) % 2147483647; var a = rs / 2147483647; rs = (rs * 16807) % 2147483647; var bq = rs / 2147483647; glow(R[0] + (R[1] - R[0]) * a, R[2] + (R[3] - R[2]) * bq, R[5] * .9); } });
    var lt = new Uint8Array(TW * TH); for (i = 0; i < lt.length; i++) { lt[i] = Math.min(255, lg[i] * 255); }
    TEX = { tex: out, cl: cl, CW: CW, CH: CH, lt: lt }; return TEX;
  }

  /* ---------- scene ---------- */
  function Scene(canvas, stories) {
    var W = canvas.width, H = canvas.height, g = canvas.getContext('2d'), T = buildTex(), now0 = Date.now(), jd0 = jdNow(now0);
    var S = sunEq(jd0), M = moonEq(jd0), s = radec(S.ra, S.dec), m = radec(M.ra, M.dec), Z = [0, 0, 1];
    var narrow = W < 800, K = narrow ? W / 80 : Math.min(W / 152, H / 88), CX = narrow ? W / 2 : W * .42, CY = narrow ? H * .36 : H * .37, DIST = narrow ? 2.4 : 2.1;
    /* choose a camera: sun near the right edge on the horizontal, north up, moon in view when it can be */
    var best = null, n0 = norm(sub(Z, sc(s, dot(Z, s)))), e0 = cross(s, n0), al, psi;
    for (al = 76; al <= 92; al += 3) { for (psi = 0; psi < 360; psi += 2) { var p = add(sc(n0, Math.cos(psi * D2R)), sc(e0, Math.sin(psi * D2R))), c = add(sc(s, -Math.cos(al * D2R)), sc(p, Math.sin(al * D2R))), f = sc(c, -1), u = norm(sub(Z, sc(f, dot(Z, f)))), r = cross(f, u); if (dot(s, r) <= 0) { continue; }
      var sc1 = Math.abs(dot(s, u)) * 70 + Math.abs(Math.asin(clamp(c[2], -1, 1)) / D2R - 28) * .35 + Math.abs(al - (narrow ? 80 : 84)) * .4; var mb = Math.acos(clamp(dot(m, f), -1, 1)) / D2R, mh = Math.hypot(dot(m, r), dot(m, u)) || 1, mx = mb * dot(m, r) / mh, my = mb * dot(m, u) / mh; if (Math.abs(mx) < 70 && Math.abs(my) < 34) { sc1 -= 30; }
      if (!best || sc1 < best.sc) { best = { sc: sc1, f: f, u: u, r: r, c: c }; } } }
    var F = best.f, U = best.u, R = best.r, C = best.c, P = sc(C, DIST);
    function toScreen(dir) { var a = Math.acos(clamp(dot(dir, F), -1, 1)), x = dot(dir, R), y = dot(dir, U), h = Math.hypot(x, y) || 1; return { x: CX + a / D2R * K * x / h, y: CY - a / D2R * K * y / h, a: a }; }
    function rayDir(px, py) { var x = (px - CX) / K * D2R, y = -(py - CY) / K * D2R, a = Math.hypot(x, y); if (a < 1e-9) { return F; } var sa = Math.sin(a) / a; return norm(add(add(sc(F, Math.cos(a)), sc(R, x * sa)), sc(U, y * sa))); }
    /* per-pixel geometry (fixed camera, so computed once) */
    var N = [], i, px, py; var lonI = [], latI = [], lit = [], rim = [], spec = [], halo = [], idx = [];
    var x0 = Math.max(0, Math.floor(CX - DIST * K * 60 / 2.1)), x1 = W, y0 = 0, y1 = H;
    var apparent = Math.asin(1 / DIST) / D2R, RR = apparent * K * 1.25;
    for (py = Math.max(0, Math.floor(CY - RR)); py < Math.min(H, Math.ceil(CY + RR)); py++) { for (px = Math.max(0, Math.floor(CX - RR)); px < Math.min(W, Math.ceil(CX + RR)); px++) {
      var d = rayDir(px + .5, py + .5), b = dot(P, d), cc = dot(P, P) - 1, disc = b * b - cc;
      if (disc > 0) { var t = -b - Math.sqrt(disc), Hh = add(P, sc(d, t)), nrm = Hh, ndl = dot(nrm, s), ndv = dot(nrm, sc(d, -1)); var L = clamp((ndl + .08) / .3, 0, 1); L = L * L * (3 - 2 * L); var rf = Math.pow(1 - clamp(ndv, 0, 1), 3); var Hf = norm(add(s, sc(d, -1))), sp = Math.pow(clamp(dot(nrm, Hf), 0, 1), 90) * clamp(ndl * 3, 0, 1);
        idx.push(py * W + px); lonI.push(Math.atan2(Hh[1], Hh[0])); latI.push(Math.asin(clamp(Hh[2], -1, 1))); lit.push(L); rim.push(rf); spec.push(sp); halo.push(0); }
      else { var dm = Math.sqrt(Math.max(0, cc - b * b + 0)); var closest = norm(add(P, sc(d, -b))); var h = Math.hypot(0, 0); var alt = Math.sqrt(Math.max(0, dot(P, P) - b * b)) - 1; if (alt < 0.09 && alt >= 0) { var cl2 = add(P, sc(d, -b)); var side = clamp((dot(norm(cl2), s) + .35) / .9, 0, 1); var hv = Math.exp(-alt / .022) * side; if (hv > .01) { idx.push(py * W + px); lonI.push(0); latI.push(0); lit.push(0); rim.push(0); spec.push(0); halo.push(hv); } } }
    } }
    var n = idx.length, earth = document.createElement('canvas'); earth.width = W; earth.height = H; var eg = earth.getContext('2d'), img = eg.createImageData(W, H), dat = img.data;
    /* sky: stars, sun, moon */
    var sky = document.createElement('canvas'); sky.width = W; sky.height = H; var sg = sky.getContext('2d');
    (function () {
      sg.fillStyle = '#02030a'; sg.fillRect(0, 0, W, H); var gr = sg.createRadialGradient(CX, CY, 10, CX, CY, W * .7); gr.addColorStop(0, 'rgba(10,14,34,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, W, H);
      var rs = 99; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
      for (var q = 0; q < 700; q++) { var ra = rnd() * TAU, dec = Math.asin(rnd() * 2 - 1), sp = toScreen(radec(ra, dec)), mg = 4 + rnd() * 2, a = clamp((6.2 - mg) / 3, .1, .7); if (sp.a > 1.5 || sp.x < 0 || sp.x > W || sp.y < 0 || sp.y > H) { continue; } sg.fillStyle = 'rgba(210,220,255,' + a + ')'; sg.fillRect(sp.x, sp.y, 1.2, 1.2); }
      STARS.forEach(function (st) { var dir = radec(st[1] * 15 * D2R, st[2] * D2R), sp = toScreen(dir); if (sp.a > 1.55 || sp.x < -20 || sp.x > W + 20 || sp.y < -20 || sp.y > H + 20) { return; } var col = bvRGB(st[4]), rad = clamp(.7 + (3.2 - st[3]) * .55, .7, 3.4); var gl = sg.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, rad * 4); gl.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + clamp(.9 - st[3] * .12, .35, 1) + ')'); gl.addColorStop(.25, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',.25)'); gl.addColorStop(1, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0)'); sg.fillStyle = gl; sg.beginPath(); sg.arc(sp.x, sp.y, rad * 4, 0, TAU); sg.fill(); sg.fillStyle = '#fff'; sg.beginPath(); sg.arc(sp.x, sp.y, rad * .55, 0, TAU); sg.fill(); if (st[3] < .9 && W > 800) { sg.fillStyle = 'rgba(200,210,235,.55)'; sg.font = '10px sans-serif'; sg.fillText(st[0], sp.x + rad * 4 + 2, sp.y + 3); } });
      var ss = toScreen(s); if (ss.a < 1.6) { var sr = sg.createRadialGradient(ss.x, ss.y, 0, ss.x, ss.y, K * 14); sr.addColorStop(0, 'rgba(255,255,245,1)'); sr.addColorStop(.06, 'rgba(255,244,210,.95)'); sr.addColorStop(.2, 'rgba(255,214,140,.35)'); sr.addColorStop(1, 'rgba(255,190,100,0)'); sg.fillStyle = sr; sg.beginPath(); sg.arc(ss.x, ss.y, K * 14, 0, TAU); sg.fill(); sg.fillStyle = '#fff'; sg.beginPath(); sg.arc(ss.x, ss.y, K * .55, 0, TAU); sg.fill(); sg.fillStyle = 'rgba(255,236,190,.8)'; sg.font = '11px sans-serif'; sg.fillText('Sun', ss.x - 10, ss.y + K * 1.8 + 8); }
      var ms = toScreen(m); if (ms.a < 1.55 && ms.x > 0 && ms.x < W && ms.y > 0 && ms.y < H) { var mr = Math.max(8, K * 1.6), ph = (1 + Math.cos(Math.acos(clamp(dot(m, s), -1, 1)))) / 2; sg.save(); sg.translate(ms.x, ms.y); var sd = norm([dot(s, R), dot(s, U), 0]), ang = Math.atan2(-sd[1], sd[0]); sg.rotate(ang); sg.fillStyle = '#2a2d36'; sg.beginPath(); sg.arc(0, 0, mr, 0, TAU); sg.fill(); var kk = Math.cos(Math.acos(clamp(dot(m, s), -1, 1))); sg.beginPath(); sg.arc(0, 0, mr, -Math.PI / 2, Math.PI / 2, false); sg.ellipse(0, 0, Math.abs(kk) * mr, mr, 0, Math.PI / 2, -Math.PI / 2, kk > 0); sg.closePath(); sg.fillStyle = '#e9e6dc'; sg.fill(); sg.restore(); sg.fillStyle = 'rgba(220,225,240,.75)'; sg.font = '11px sans-serif'; sg.fillText('Moon', ms.x - 12, ms.y + mr + 14); }
    })();
    var phaseAng = Math.acos(clamp(dot(m, s), -1, 1)), illum = (1 - Math.cos(phaseAng)) / 2, waxing = ((M.lam - S.lam) % TAU + TAU) % TAU < Math.PI;
    var phaseName = illum < .04 ? 'new moon' : illum > .96 ? 'full moon' : (waxing ? 'waxing ' : 'waning ') + (illum < .45 ? 'crescent' : illum < .55 ? 'quarter' : 'gibbous');
    var gm = gmst(jd0), subLon = ((S.ra - gm) / D2R + 540) % 360 - 180;
    /* story windows */
    var si = 0, w0 = performance.now(), WIN = 30000, theta0 = gm, thetaMid = 0, thetaDisp = gm, BASE = 8 * D2R, lonCam = Math.atan2(C[1], C[0]), paused = false, tPaused = 0;
    function start(k) { si = (k + stories.length) % stories.length; w0 = performance.now(); theta0 = thetaDisp; var gstory = geoOf(stories[si]), target = lonCam - gstory.lon * D2R, dlt = (((target - theta0) % TAU) + TAU) % TAU, half = WIN / 2000, want = BASE * half, kk = Math.round((want - dlt) / TAU); thetaMid = theta0 + dlt + TAU * Math.max(0, kk); if (thetaMid - theta0 < 40 * D2R) { thetaMid += TAU; } }
    function thetaAt(ms) { var p = ms / WIN; if (p < .5) { return theta0 + (thetaMid - theta0) * (p / .5); } return thetaMid + BASE * (ms - WIN / 2) / 1000; }
    start(0);
    var cloudDrift = 0, last = performance.now();
    function frame(now) {
      var dt = Math.min(.1, (now - last) / 1000); last = now;
      if (!paused) { if (now - w0 > WIN) { start(si + 1); } } else { w0 += now - (frame._p || now); } frame._p = now;
      var th = thetaAt(now - w0); thetaDisp += (th - thetaDisp) * clamp(dt * 8, 0, 1); cloudDrift += dt * .004;
      var tex = T.tex, cl = T.cl, lt = T.lt, CW = T.CW, CH = T.CH, k, o;
      for (k = 0; k < n; k++) { o = idx[k] * 4;
        if (halo[k] > 0) { var hv = halo[k]; dat[o] = 90 * hv; dat[o + 1] = 160 * hv; dat[o + 2] = 255 * hv; dat[o + 3] = Math.min(255, 255 * hv * .9); continue; }
        var lon = lonI[k] - thetaDisp, fu = ((lon / TAU) % 1 + 1.5) % 1 * TW, fv = (.5 - latI[k] / Math.PI) * TH, xi = Math.floor(fu), yi = clamp(Math.floor(fv), 0, TH - 1), ax = fu - xi, ay = fv - Math.floor(fv), x2 = (xi + 1) % TW, y2 = Math.min(TH - 1, yi + 1), xi2 = xi % TW;
        var p00 = (yi * TW + xi2) * 4, p10 = (yi * TW + x2) * 4, p01 = (y2 * TW + xi2) * 4, p11 = (y2 * TW + x2) * 4, w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay;
        var r = tex[p00] * w00 + tex[p10] * w10 + tex[p01] * w01 + tex[p11] * w11, gg = tex[p00 + 1] * w00 + tex[p10 + 1] * w10 + tex[p01 + 1] * w01 + tex[p11 + 1] * w11, bb = tex[p00 + 2] * w00 + tex[p10 + 2] * w10 + tex[p01 + 2] * w01 + tex[p11 + 2] * w11, isLand = tex[p00 + 3] < 255;
        var cu = Math.floor((((lon + cloudDrift * 0) / TAU) % 1 + 1.5) % 1 * CW), cvv = clamp(Math.floor((.5 - latI[k] / Math.PI) * CH), 0, CH - 1), cd = 0; /* clouds removed: they were procedural, not real weather */
        var L = lit[k], amb = .17, ill = amb + L * 1.0, wash = 1;
        r = mix(r, 245, cd); gg = mix(gg, 247, cd); bb = mix(bb, 250, cd);
        var tw = clamp(1 - Math.abs(L - .3) / .3, 0, 1) * .5;
        var R2 = r * (ill * (1 + tw * .5)) + (L < 1 ? 4 * (1 - L) : 0), G2 = gg * (ill * (1 + tw * .15)), B2 = bb * (ill * (1 - tw * .25)) + (1 - L) * 9;
        if (!isLand) { var sp = spec[k] * (1 - cd); R2 += 255 * sp; G2 += 250 * sp; B2 += 235 * sp; }
        var nl = (lt[p00 >> 2] * w00 + lt[p10 >> 2] * w10 + lt[p01 >> 2] * w01 + lt[p11 >> 2] * w11) / 255 * (1 - L) * (1 - L) * (1 - cd * .8) * .75; if (nl > 0) { R2 += 255 * nl * .95; G2 += 190 * nl * .8; B2 += 90 * nl * .5; }
        var rm = rim[k] * (.12 + L * .95); R2 += 70 * rm; G2 += 130 * rm; B2 += 255 * rm;
        dat[o] = R2; dat[o + 1] = G2; dat[o + 2] = B2; dat[o + 3] = 255; }
      eg.putImageData(img, 0, 0);
      g.drawImage(sky, 0, 0); g.drawImage(earth, 0, 0);
      /* story dot */
      var gs = geoOf(stories[si]), la = gs.lat * D2R, lo = gs.lon * D2R + thetaDisp, pt = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)], vis = dot(pt, C) > 1 / DIST + .02;
      if (vis) { var q = toScreen(norm(sub(pt, P))), pulse = (now % 1600) / 1600; g.save(); g.strokeStyle = 'rgba(255,90,70,' + (1 - pulse) * .9 + ')'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, 6 + pulse * 26, 0, TAU); g.stroke(); var gl = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 16); gl.addColorStop(0, 'rgba(255,120,90,.9)'); gl.addColorStop(1, 'rgba(255,80,60,0)'); g.fillStyle = gl; g.beginPath(); g.arc(q.x, q.y, 16, 0, TAU); g.fill(); g.fillStyle = '#ff4a3a'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(q.x, q.y, 5, 0, TAU); g.fill(); g.stroke(); g.font = '600 ' + (W < 800 ? 12 : 14) + 'px Georgia,serif'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 6; g.textAlign = q.x > W * .62 ? 'right' : 'left'; g.fillText(gs.name, q.x + (q.x > W * .62 ? -12 : 12), q.y - 10); g.restore(); }
      return { story: si, visible: vis, place: gs.name };
    }
    return { frame: frame, next: function (d) { start(si + d); }, go: function (k) { start(k); }, pause: function (p) { paused = p; }, isPaused: function () { return paused; }, index: function () { return si; },
      info: { when: new Date(now0), subLat: S.dec / D2R, subLon: subLon, illum: illum, phase: phaseName, moonVisible: true } };
  }

  /* ---------- page ---------- */
  var CSS = '.gn{position:relative;background:#02030a;color:#f3ead3;margin:0 -4px;overflow:hidden;border:1px solid rgba(201,162,75,.35);font-family:Georgia,serif}' +
    '.gn-stage{position:relative;width:100%;aspect-ratio:16/9;max-height:calc(100vh - 96px);min-height:360px}.gn-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.gn-hud{position:absolute;left:14px;top:12px;z-index:3;font:600 11px/1.6 Georgia,serif;letter-spacing:.16em;text-transform:uppercase;color:#d8cfb6;text-shadow:0 1px 3px #000}.gn-hud b{color:#c9a24b;font-weight:700}.gn-live{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff4a3a;margin-right:8px;animation:gnp 1.4s infinite}@keyframes gnp{50%{opacity:.25}}' +
    '.gn-ctl{position:absolute;right:12px;top:10px;z-index:3;display:flex;gap:8px}.gn-ctl button{background:rgba(0,0,0,.55);border:1px solid rgba(201,162,75,.6);color:#f3ead3;font:600 12px/1 Georgia,serif;letter-spacing:.14em;text-transform:uppercase;padding:9px 12px;min-height:38px;cursor:pointer}.gn-ctl button:hover{background:#c9a24b;color:#0b0b0d}' +
    '.gn-wrap{position:relative}.gn-cap{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:34px clamp(16px,3vw,40px) 14px;background:linear-gradient(180deg,rgba(2,3,10,0),rgba(2,3,10,.86) 34%,rgba(2,3,10,.96))}.gn-k{font:600 11px/1.4 Georgia,serif;letter-spacing:.28em;text-transform:uppercase;color:#c9a24b;margin:0 0 6px}.gn-cap h2{font:700 clamp(18px,2.2vw,26px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 10px;color:#f3ead3;text-wrap:balance}' +
    '.gn-ps{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}.gn-ps p{margin:0;font:400 14px/1.5 Georgia,serif;color:#e0d8c2;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.gn-ps p b{display:block;font:700 10.5px/1.6 Georgia,serif;letter-spacing:.22em;text-transform:uppercase;color:#c9a24b;margin-bottom:2px}' +
    '.gn .gn-lnk{color:#0b0b0d!important;display:inline-block;margin-top:12px;font:700 12px/1 Georgia,serif;letter-spacing:.2em;text-transform:uppercase;color:#0b0b0d;background:#c9a24b;padding:10px 16px;text-decoration:none}.gn-lnk:hover{background:#f3ead3}' +
    '.gn-dots{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.gn-dots button{width:34px;height:6px;padding:0;border:0;background:rgba(243,234,211,.3);cursor:pointer}.gn-dots button[aria-current=true]{background:#c9a24b}' +
    '.gn-note{font:italic 400 12.5px/1.6 Georgia,serif;color:#9a927c;padding:12px 18px;margin:0}' +
    '@media(max-width:899px){.gn-ps p{display:block;-webkit-line-clamp:unset}.gn-stage{aspect-ratio:4/5;min-height:0;max-height:none}.gn-cap{position:static;background:#02030a;padding:6px 16px 18px}.gn-ps{grid-template-columns:1fr;gap:12px}.gn-hud{font-size:10px;max-width:92%}.gn-ctl{top:auto;bottom:10px}}';
  function paras(s) { var l = s.learn || {}, a = []; var sp = root.NewsParas ? root.NewsParas.split(s.summary) : [s.summary || '']; a.push(['The report', sp[0] || '']); if (sp[1]) { a.push(['The report, continued', sp[1]]); } if (l.fact) { a.push(['Background', l.fact]); } if (l.why) { a.push(['Why it matters', l.why]); } return a; }
  function html() { return '<div class="gn" data-globe="1"><div class="gn-wrap"><div class="gn-stage"><canvas data-gn-c></canvas><div class="gn-hud" data-gn-hud></div><div class="gn-ctl"><button type="button" data-gn-prev aria-label="Previous story">&lsaquo;</button><button type="button" data-gn-pp aria-label="Pause">Pause</button><button type="button" data-gn-next aria-label="Next story">&rsaquo;</button></div></div><div class="gn-cap" data-gn-cap></div></div><p class="gn-note">Sun and Moon are placed from astronomical formulas for the current time. Bright stars are at their catalogue positions. The coastlines are simplified, and the spin is time-lapsed. Very faint background stars are decorative.</p></div>'; }
  var cur = null;
  function mount(el) {
    var host = el.querySelector('.gn'); if (!host) { return; }
    if (!document.getElementById('gn-css')) { var st = document.createElement('style'); st.id = 'gn-css'; st.textContent = CSS; document.head.appendChild(st); }
    if (cur) { cur.stop = true; }
    var N = root.NEWS_DATA || { stories: [] }, stories = (N.stories || []).slice(), ORDER = ['Travel', 'Science & Technology', 'Finance', 'Celebrity Gossip'];
    stories.sort(function (a, b) { var ia = ORDER.indexOf(a.topic), ib = ORDER.indexOf(b.topic); return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib); });
    var cv = host.querySelector('[data-gn-c]'), narrow = host.clientWidth < 800; cv.width = narrow ? 720 : 1280; cv.height = narrow ? 900 : 720;
    if (!stories.length) { host.querySelector('[data-gn-cap]').innerHTML = '<p class="gn-k">No stories today</p>'; }
    var scene = Scene(cv, stories.length ? stories : [{ title: '', summary: '', geo: [20, 0, ''] }]), me = { stop: false }; cur = me;
    var hud = host.querySelector('[data-gn-hud]'), cap = host.querySelector('[data-gn-cap]'), lastIdx = -1;
    var inf = scene.info, ut = inf.when.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
    hud.innerHTML = '<span class="gn-live"></span><b>Live Earth</b> &middot; ' + esc(ut) + '<br>Sun over ' + Math.abs(inf.subLat).toFixed(0) + '&deg;' + (inf.subLat >= 0 ? 'N' : 'S') + ' ' + Math.abs(inf.subLon).toFixed(0) + '&deg;' + (inf.subLon >= 0 ? 'E' : 'W') + ' &middot; Moon ' + esc(inf.phase) + ', ' + Math.round(inf.illum * 100) + '% lit';
    function showCap(i) { var s = stories[i]; if (!s) { return; } var ps = paras(s), gs = geoOf(s); cap.innerHTML = '<p class="gn-k">' + esc(s.topic) + ' &middot; ' + esc(gs.name) + ' &middot; ' + esc(s.date || '') + '</p><h2>' + esc(s.title) + '</h2><div class="gn-ps">' + ps.map(function (p) { return '<p><b>' + esc(p[0]) + '</b>' + esc(p[1]) + '</p>'; }).join('') + '</div>' + (root.SeenOnNews ? '<a class="gn-lnk" href="#" data-son="' + SeenOnNews.reg([{ t: s.title, h: s.source, d: s.date, s: s.summary, u: s.url, r: s.topic }]) + '.0">Seen on news: open the story &rarr;</a>' : '') + ' <span style="font:italic 12.5px Georgia,serif;color:#9a927c;margin-left:10px">' + esc(s.source || '') + '</span><div class="gn-dots">' + stories.map(function (x, k) { return '<button type="button" data-gn-go="' + k + '" aria-label="Story ' + (k + 1) + ': ' + esc(x.title) + '"' + (k === i ? ' aria-current="true"' : '') + '></button>'; }).join('') + '</div>'; }
    host.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b) { return; } if (b.hasAttribute('data-gn-prev')) { scene.next(-1); } else if (b.hasAttribute('data-gn-next')) { scene.next(1); } else if (b.hasAttribute('data-gn-pp')) { var p = !scene.isPaused(); scene.pause(p); b.textContent = p ? 'Play' : 'Pause'; } else if (b.hasAttribute('data-gn-go')) { scene.go(+b.getAttribute('data-gn-go')); } });
    function loop(now) { if (me.stop || !host.isConnected) { return; } var r = scene.frame(now); if (r.story !== lastIdx) { lastIdx = r.story; showCap(lastIdx); } requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
  }
  root.GlobeNews = { html: html, mount: mount, _scene: Scene, _geo: geoOf, _buildTex: buildTex, _STARS: STARS, _paras: paras, _bv: bvRGB };
})(window);
