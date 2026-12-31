/* Home / landing page: two concepts to choose from (A: spinning globe, B: map). Click either to enter the site (#shop). Plus the opening animation (landing-intro.js). */
(function (root) {
  var SYMS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<symbol id="lp-plane" viewBox="-20 -20 40 40"><path d="M-18 -2 L8 -2 L16 -10 L20 -10 L15 0 L20 10 L16 10 L8 2 L-18 2 Z" fill="#fff" stroke="#1b1f33" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4 -2 L-12 -16 L-8 -16 L2 -2 Z M-4 2 L-12 16 L-8 16 L2 2 Z" fill="#e5322d" stroke="#1b1f33" stroke-width="1.4"/></symbol>' +
    '<symbol id="lp-ship" viewBox="-24 -24 48 48"><path d="M-22 4 L22 4 L16 14 L-16 14 Z" fill="#1b1f33"/><rect x="-16" y="-4" width="30" height="8" fill="#fff" stroke="#1b1f33" stroke-width="1.4"/><rect x="-10" y="-11" width="20" height="7" fill="#fff" stroke="#1b1f33" stroke-width="1.4"/><rect x="-3" y="-20" width="7" height="9" fill="#e5322d" stroke="#1b1f33" stroke-width="1.4"/><g fill="#5aa9d6"><rect x="-13" y="-2" width="4" height="3"/><rect x="-6" y="-2" width="4" height="3"/><rect x="1" y="-2" width="4" height="3"/><rect x="8" y="-2" width="4" height="3"/></g></symbol>' +
    '<symbol id="lp-hotel" viewBox="-20 -34 40 40"><rect x="-16" y="-26" width="14" height="30" fill="#f6efe4" stroke="#1b1f33" stroke-width="1.4"/><rect x="0" y="-32" width="16" height="36" fill="#ffd9d2" stroke="#1b1f33" stroke-width="1.4"/><g fill="#5aa9d6"><rect x="-13" y="-21" width="3" height="4"/><rect x="-8" y="-21" width="3" height="4"/><rect x="-13" y="-13" width="3" height="4"/><rect x="-8" y="-13" width="3" height="4"/><rect x="-13" y="-5" width="3" height="4"/><rect x="3" y="-27" width="3" height="4"/><rect x="9" y="-27" width="3" height="4"/><rect x="3" y="-18" width="3" height="4"/><rect x="9" y="-18" width="3" height="4"/><rect x="3" y="-9" width="3" height="4"/><rect x="9" y="-9" width="3" height="4"/></g><path d="M0 -32 L0 -40 L8 -37 L0 -35" fill="#e5322d"/></symbol>' +
    '<symbol id="lp-coaster" viewBox="-30 -34 60 40"><path d="M-28 4 C-24 -28 -16 -30 -10 -8 C-6 8 0 -34 8 -30 C16 -26 12 0 20 -14 C24 -22 28 -20 28 4" fill="none" stroke="#e5322d" stroke-width="3.2" stroke-linecap="round"/><g stroke="#1b1f33" stroke-width="1.4"><path d="M-22 -14 V5 M-10 -8 V5 M6 -24 V5 M18 -12 V5"/></g><circle cx="22" cy="-14" r="2.4" fill="#ffd34a" stroke="#1b1f33"/></symbol>' +
    '<symbol id="lp-palm" viewBox="-14 -34 28 38"><path d="M0 4 Q4 -12 0 -26" fill="none" stroke="#6b4a2b" stroke-width="3"/><g fill="#1f8a43"><ellipse cx="-9" cy="-26" rx="10" ry="3.2" transform="rotate(-20 -9 -26)"/><ellipse cx="9" cy="-26" rx="10" ry="3.2" transform="rotate(20 9 -26)"/><ellipse cx="-6" cy="-31" rx="9" ry="3" transform="rotate(-55 -6 -31)"/><ellipse cx="6" cy="-31" rx="9" ry="3" transform="rotate(55 6 -31)"/><ellipse cx="0" cy="-33" rx="8" ry="3" transform="rotate(90 0 -33)"/></g></symbol>' +
    '<symbol id="lp-sat" viewBox="-30 -30 60 60"><g fill="none" stroke="#8fe3ff" stroke-width="1.8" stroke-linecap="round"><path d="M10 12 A12 12 0 0 1 18 20"><animate attributeName="opacity" values="1;.1;1" dur="1.6s" repeatCount="indefinite"/></path><path d="M8 18 A20 20 0 0 1 24 26"><animate attributeName="opacity" values=".1;1;.1" dur="1.6s" repeatCount="indefinite"/></path><path d="M6 24 A28 28 0 0 1 30 32" opacity=".6"/></g><g transform="rotate(-35)"><rect x="-6" y="-6" width="12" height="12" fill="#d9dde6" stroke="#1b1f33" stroke-width="1.4"/><rect x="-27" y="-4" width="19" height="8" fill="#2a6df4" stroke="#1b1f33" stroke-width="1.2"/><rect x="8" y="-4" width="19" height="8" fill="#2a6df4" stroke="#1b1f33" stroke-width="1.2"/><path d="M-22 -4v8M-16 -4v8M-11 -4v8M11 -4v8M17 -4v8M23 -4v8" stroke="#8fb4ff" stroke-width=".8"/><path d="M0 6 L0 11" stroke="#1b1f33" stroke-width="1.4"/><path d="M-6 17 Q0 8 6 17 Z" fill="#fff" stroke="#1b1f33" stroke-width="1.2"/></g></symbol>' +
    '<symbol id="lp-gal" viewBox="-24 -30 48 44"><path d="M-20 4 Q0 14 20 4 L16 -2 L-16 -2 Z" fill="#4a2f14" stroke="#2a1808" stroke-width="1"/><path d="M0 -2V-26" stroke="#2a1808" stroke-width="1.6"/><path d="M-14 -4 Q-2 -8 -2 -22 Q-12 -16 -14 -4Z M3 -6 Q3 -22 13 -4 Q8 -8 3 -6Z" fill="#f4e7c0" stroke="#2a1808" stroke-width="1"/><path d="M0 -26 L8 -24 L0 -22" fill="#8a1d12"/></symbol>' +
    '<symbol id="lp-wheel" viewBox="-24 -26 48 34"><circle cy="-10" r="13" fill="none" stroke="#1b1f33" stroke-width="1.8"/><path d="M0 -10 L-10 8 M0 -10 L10 8 M-13 -10 H13 M0 -23 V3" stroke="#1b1f33" stroke-width="1.2" fill="none"/><circle cy="-10" r="2" fill="#e5322d"/></symbol>' +
    '</defs></svg>';
  var SEA_ONLY = { 'Black Sea': 1, 'Caspian': 1 };
  function ring(name) { var g = (root.WorldGeo || {})[name] || [], o = [], i; for (i = 0; i + 1 < g.length; i += 2) { o.push([g[i], g[i + 1]]); } return o; }
  function mapPath(name, mp) { return 'M' + ring(name).map(function (q) { var m = mp(q[0], q[1]); return m[0].toFixed(1) + ' ' + m[1].toFixed(1); }).join('L') + 'Z'; }
  var D2R = Math.PI / 180, GR = 190, TILT = 22 * D2R;
  function projRing(pts, lon0) {
    var out = [], i, j, n, a, b, t, dl, k, la, lo, x, y, z, c, len;
    for (i = 0; i < pts.length; i++) {
      a = pts[i]; b = pts[(i + 1) % pts.length]; dl = b[0] - a[0]; if (dl > 180) { dl -= 360; } if (dl < -180) { dl += 360; }
      n = Math.max(1, Math.ceil(Math.max(Math.abs(dl), Math.abs(b[1] - a[1])) / 4));
      for (k = 0; k < n; k++) {
        t = k / n; lo = (a[0] + dl * t - lon0) * D2R; la = (a[1] + (b[1] - a[1]) * t) * D2R;
        x = Math.cos(la) * Math.sin(lo); y = Math.cos(TILT) * Math.sin(la) - Math.sin(TILT) * Math.cos(la) * Math.cos(lo); z = Math.sin(TILT) * Math.sin(la) + Math.cos(TILT) * Math.cos(la) * Math.cos(lo);
        if (z < 0) { len = Math.sqrt(x * x + y * y) || 1; x /= len; y /= len; }
        out.push([x * GR, -y * GR, z >= 0]);
      }
    }
    return out;
  }
  function globePaths(lon0) {
    var names = Object.keys(root.WorldGeo || {}), land = '', i, r, vis, d;
    for (i = 0; i < names.length; i++) {
      if (SEA_ONLY[names[i]]) { continue; }
      r = projRing(ring(names[i]), lon0); vis = r.some(function (q) { return q[2]; }); if (!vis) { continue; }
      d = 'M' + r.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; land += d;
    }
    var seas = '';
    ['Black Sea', 'Caspian'].forEach(function (nm) { var rr = projRing(ring(nm), lon0); if (rr.every(function (q) { return q[2]; })) { seas += 'M' + rr.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z'; } });
    return [land, seas];
  }
  function globe() {
    var gp = globePaths(-20);
    return '<svg class="lp-globe" viewBox="-250 -250 500 500" role="img" aria-label="A spinning globe showing the real continents, with airplanes and ships"><defs><radialGradient id="lp-sea" cx="38%" cy="32%"><stop offset="0" stop-color="#6fd6e6"/><stop offset=".6" stop-color="#1b8fc4"/><stop offset="1" stop-color="#0a3f7a"/></radialGradient><radialGradient id="lp-shade" cx="35%" cy="30%" r="75%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001228" stop-opacity=".72"/></radialGradient><radialGradient id="lp-glow"><stop offset=".86" stop-color="#8fe3ff" stop-opacity=".55"/><stop offset="1" stop-color="#8fe3ff" stop-opacity="0"/></radialGradient><clipPath id="lp-gc"><circle r="190"/></clipPath><path id="lp-orb1" d="M-235 40 A235 85 -18 1 1 235 -40 A235 85 -18 1 1 -235 40"/><path id="lp-orb3" d="M-226 -2 A226 52 8 1 1 226 2 A226 52 8 1 1 -226 -2"/><path id="lp-orb2" d="M-225 -30 A225 70 22 1 0 225 30 A225 70 22 1 0 -225 -30"/></defs>' +
      '<circle r="236" fill="url(#lp-glow)"/><circle r="190" fill="url(#lp-sea)"/><g clip-path="url(#lp-gc)"><path id="lp-land" d="' + gp[0] + '" fill="#5aa862" stroke="#2f6b3a" stroke-width="1.2" stroke-linejoin="round" fill-rule="nonzero"/><path id="lp-lake" d="' + gp[1] + '" fill="#1b8fc4" stroke="#2f6b3a" stroke-width="1"/>' +
      '</g><circle r="190" fill="url(#lp-shade)"/><circle r="190" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>' +
      '<g fill="none" stroke="#8fe3ff" stroke-width="2" stroke-dasharray="3 7" stroke-linecap="round" opacity=".85"><use href="#lp-orb1"/><use href="#lp-orb2"/><ellipse rx="226" ry="52" transform="rotate(8)" opacity=".7"/><ellipse rx="212" ry="212" stroke-dasharray="1 9" opacity=".55"/></g>' +
      '<g fill="#fff" stroke="#8fe3ff" stroke-width="1.5"><circle r="4"><animateMotion dur="7s" repeatCount="indefinite"><mpath href="#lp-orb1"/></animateMotion></circle><circle r="3.5"><animateMotion dur="9s" begin="-4s" repeatCount="indefinite"><mpath href="#lp-orb2"/></animateMotion></circle><circle r="3.5"><animateMotion dur="11s" begin="-2s" repeatCount="indefinite"><mpath href="#lp-orb3"/></animateMotion></circle><circle r="3"><animateMotion dur="14s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#lp-orb1"/></animateMotion></circle></g>' +
      '<g><use href="#lp-sat" width="72" height="72" x="-36" y="-36"><animateMotion dur="16s" repeatCount="indefinite" rotate="0"><mpath href="#lp-orb1"/></animateMotion></use></g>' +
      '<g><use href="#lp-sat" width="58" height="58" x="-29" y="-29"><animateMotion dur="22s" repeatCount="indefinite" rotate="0"><mpath href="#lp-orb2"/></animateMotion></use></g>' +
      '</svg>';
  }
  var MX0 = 30, MXS = 840 / 360, MY0 = 40, MYS = 2.333;
  function mp(lo, la) { return [MX0 + (lo + 180) * MXS, MY0 + (85 - la) * MYS]; }
  function ic(id, lo, la, w, h) { var m = mp(lo, la); return '<use href="#' + id + '" x="' + (m[0] - w / 2).toFixed(0) + '" y="' + (m[1] - h + 6).toFixed(0) + '" width="' + w + '" height="' + h + '"/>'; }
  function pt(lo, la) { var m = mp(lo, la); return m[0].toFixed(0) + ' ' + m[1].toFixed(0); }
  var PCX = 300, PCY = 262, PR = 236;
  function pp(lo, la) { var t = lo * D2R, r = (90 - la) / 180 * PR; return [PCX + r * Math.sin(t), PCY + r * Math.cos(t)]; }
  function ptsP(a) { return a.map(function (q) { var m = pp(q[0], q[1]); return m[0].toFixed(1) + ' ' + m[1].toFixed(1); }).join('L'); }
  function densify(pts, closed) {
    var out = [], n = pts.length, i, k, a, b, m, t;
    for (i = 0; i < (closed ? n : n - 1); i++) { a = pts[i]; b = pts[(i + 1) % n]; m = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 2.5)); for (k = 0; k < m; k++) { t = k / m; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    if (!closed) { out.push(pts[n - 1]); } return out;
  }
  function polyP(name) { return 'M' + ptsP(densify(ring(name), true)) + 'Z'; }
  function gc(a, b, n) {
    var la1 = a[1] * D2R, lo1 = a[0] * D2R, la2 = b[1] * D2R, lo2 = b[0] * D2R, out = [], i, t, d, A, B, x, y, z;
    d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la2 - la1) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo2 - lo1) / 2), 2))); if (d < 1e-6) { return [a, b]; }
    var prev = null;
    for (i = 0; i <= n; i++) { t = i / n; A = Math.sin((1 - t) * d) / Math.sin(d); B = Math.sin(t * d) / Math.sin(d); x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2); y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2); z = A * Math.sin(la1) + B * Math.sin(la2); var lo = Math.atan2(y, x) / D2R, la = Math.atan2(z, Math.sqrt(x * x + y * y)) / D2R; if (prev !== null) { while (lo - prev > 180) { lo -= 360; } while (lo - prev < -180) { lo += 360; } } prev = lo; out.push([lo, la]); }
    return out;
  }
  /* real great-circle airline routes (airport lon,lat) */
  var AIR = { JFK: [-73.8, 40.6], LHR: [-0.5, 51.5], CDG: [2.5, 49], LAX: [-118.4, 33.9], NRT: [140.4, 35.8], DXB: [55.4, 25.3], SIN: [103.9, 1.4], SYD: [151.2, -33.9], HKG: [114.2, 22.3], JNB: [28.2, -26.1], GRU: [-46.5, -23.4], MAD: [-3.6, 40.5], MIA: [-80.3, 25.8], HNL: [-157.9, 21.3], ORD: [-87.9, 42], DEL: [77.1, 28.6] };
  var FLY = [['JFK', 'LHR'], ['JFK', 'CDG'], ['LAX', 'NRT'], ['LHR', 'DXB'], ['DXB', 'SIN'], ['SIN', 'SYD'], ['LAX', 'SYD'], ['JFK', 'HKG'], ['LHR', 'HKG'], ['DXB', 'JNB'], ['GRU', 'MAD'], ['MIA', 'GRU'], ['LAX', 'HNL'], ['ORD', 'DEL'], ['DXB', 'JFK']];
  /* main commercial sea lanes, hand-placed waypoints (lon,lat; lons past 180 continue the Pacific crossing) */
  var SEA = [
    [[4, 52], [1.5, 51.2], [-3, 49.7], [-12, 49], [-35, 46], [-55, 42], [-69, 40.2], [-73.8, 40.4]],
    [[1.5, 51.2], [-6, 47], [-11, 43], [-12, 37], [-6, 35.9], [10, 37.7], [20, 35.2], [32.4, 31.6], [32.6, 29.9], [34, 27.3], [38, 21], [43, 13], [51, 12.5], [60, 12], [73, 6], [80, 5.3], [90, 5], [98, 5.5], [102, 2.6], [103.9, 1.1]],
    [[103.9, 1.1], [108, 6], [114, 12], [118, 20], [122, 25], [123, 30]],
    [[123, 30], [132, 32.5], [150, 37], [172, 43], [190, 46], [210, 44], [232, 40], [238, 35], [242, 33.6]],
    [[-79.9, 9.4], [-74, 13], [-73, 19.8], [-74, 25], [-73, 35], [-73.8, 40.4]],
    [[-79.5, 8.8], [-85, 5], [-100, 14], [-110, 20], [-118, 31], [-118.2, 33.6]],
    [[-6, 35.9], [-18, 28], [-20, 14], [-14, 2], [0, -10], [10, -25], [17, -34.5], [30, -35], [45, -30], [60, -22], [80, -8], [95, -1], [103, 1.1]],
    [[-80.2, 25.6], [-84, 23.6], [-85.6, 21.8], [-86.7, 20.5]],
    [[151.4, -34], [160, -35], [174, -36.6]],
    [[103.9, 1.1], [108, -5], [112, -9], [113, -15], [114, -24], [114.5, -32], [115.7, -32.2]]
  ];
  /* radar-style version of the polar (Gleason) map for the News computer: kind 'fly' draws only the airline great-circle paths, 'ship' only the shipping lanes */
  /* lesser-known Pacific links, drawn on the tracker screens only (airport / port lon,lat) */
  var OBS = { TRW: [173.15, 1.38, 'TARAWA'], CXI: [-157.35, 1.99, 'KIRITIMATI'], KNT: [-171.7, -2.8, 'KANTON'], NAN: [177.45, -17.75, 'NADI'], FUN: [179.2, -8.5, 'FUNAFUTI'], INU: [166.9, -0.55, 'NAURU'], MAJ: [171.4, 7.1, 'MAJURO'], SUV: [178.4, -18.1, 'SUVA'],
    ABA: [173.0, 1.85, 'ABAIANG'], ABE: [173.85, 0.4, 'ABEMAMA'], ARA: [173.6, 0.19, 'ARANUKA'], BUT: [172.8, 3.07, 'BUTARITARI'], KUR: [173.4, 0.23, 'KURIA'], MAI: [173.0, 0.93, 'MAIANA'], MAK: [172.98, 3.37, 'MAKIN'], MRK: [173.25, 2.0, 'MARAKEI'], NON: [174.4, -0.65, 'NONOUTI'], TAB: [174.8, -1.4, 'TABITEUEA'], TAM: [175.97, -2.5, 'TAMANA'], TNV: [-159.33, 3.87, 'TABUAERAN'], TNQ: [-160.4, 4.68, 'TERAINA'],
    KWA: [167.7, 8.7, 'KWAJALEIN'], KSA: [163.0, 5.36, 'KOSRAE'], PNI: [158.2, 6.98, 'POHNPEI'], TKK: [151.8, 7.46, 'CHUUK'], GUM: [144.8, 13.5, 'GUAM'], BNE: [153.1, -27.4, 'BRISBANE'], HIR: [160.0, -9.4, 'HONIARA'],
    CHT: [-176.5, -43.8, 'CHATHAM IS.'], AKL: [174.8, -37.0, 'AUCKLAND'], LHI: [159.1, -31.5, 'LORD HOWE'], IPC: [-109.4, -27.2, 'EASTER IS.'], SCL: [-70.8, -33.4, 'SANTIAGO'], PPT: [-149.6, -17.6, 'TAHITI'], HLE: [-5.7, -15.96, 'ST HELENA'], LYR: [15.5, 78.25, 'LONGYEARBYEN'], OSL: [11.1, 60.2, 'OSLO'], MCM: [166.7, -77.85, 'MCMURDO'], CHC: [172.5, -43.5, 'CHRISTCHURCH'], MGR: [-135.0, -23.1, 'MANGAREVA'], PIT: [-130.1, -25.07, 'PITCAIRN'], TRI: [-12.3, -37.1, 'TRISTAN DA CUNHA'], CPT: [18.4, -33.9, 'CAPE TOWN'], CSY: [110.5, -66.3, 'CASEY STN'], HBA: [147.3, -42.9, 'HOBART'],
    TVS: [-121.9, 38.27, 'TRAVIS AFB'], EDF: [-149.8, 61.25, 'ELMENDORF'], OKO: [139.35, 35.75, 'YOKOTA'], QPG: [103.91, 1.36, 'PAYA LEBAR'], NKW: [72.41, -7.31, 'DIEGO GARCIA'], PPG: [-170.71, -14.33, 'PAGO PAGO'], RAR: [-159.8, -21.2, 'RAROTONGA'], APW: [-171.98, -13.83, 'APIA'], PHM: [-119.2, 34.15, 'PORT HUENEME'], CPH: [-122.7, 48.85, 'CHERRY POINT'], LYT: [172.7, -43.6, 'LYTTELTON'],
    PER: [115.97, -31.94, 'PERTH'], CHR: [105.69, -10.45, 'CHRISTMAS IS. (AUS)'], CCK: [96.83, -12.19, 'COCOS (KEELING)'], CGK: [106.65, -6.13, 'JAKARTA'], KUL: [101.7, 2.75, 'KUALA LUMPUR'], FRE: [115.75, -32.05, 'FREMANTLE'],
    MPN: [-58.45, -51.82, 'MOUNT PLEASANT'], PUQ: [-70.84, -53.0, 'PUNTA ARENAS'], RGL: [-69.31, -51.61, 'RIO GALLEGOS'], EZE: [-58.54, -34.82, 'BUENOS AIRES'], USH: [-68.3, -54.84, 'USHUAIA'], RGA: [-67.75, -53.78, 'RIO GRANDE'], ASI: [-14.4, -7.97, 'ASCENSION'], BZZ: [-1.58, 51.75, 'BRIZE NORTON'], STL: [-57.85, -51.69, 'STANLEY'], GRY: [-36.5, -54.28, 'S. GEORGIA'], APN: [-62.0, -64.5, 'ANTARCTIC PENINSULA'],
    TRL: [2.5, -72.0, 'TROLL STN'], TNM: [-58.96, -62.19, 'KING GEORGE IS.'], UGL: [-83.4, -79.77, 'UNION GLACIER'], WFR: [5.0, -71.9, "WOLF'S FANG"], WLK: [111.5, -66.69, 'WILKINS AD.'], ROT: [-68.13, -67.57, 'ROTHERA'], KHT: [102.5, 71.98, 'KHATANGA'], BAR: [100, 89.5, 'BARNEO ICE CAMP'], NPL: [0, 90, 'NORTH POLE'], MUR: [33.1, 68.97, 'MURMANSK'] };
  var FLY2 = [['HNL', 'CXI'], ['CXI', 'TRW'], ['NAN', 'CXI'], ['MAJ', 'TRW'], ['INU', 'TRW'], ['NAN', 'TRW'], ['HNL', 'MAJ'], ['SYD', 'NAN'],
    ['TRW', 'ABA'], ['TRW', 'ABE'], ['TRW', 'ARA'], ['TRW', 'BUT'], ['TRW', 'KUR'], ['TRW', 'MAI'], ['TRW', 'MAK'], ['TRW', 'MRK'], ['TRW', 'NON'], ['TRW', 'TAB'], ['TRW', 'TAM'], ['CXI', 'TNV'], ['CXI', 'TNQ'],
    ['MAJ', 'KWA'], ['KWA', 'KSA'], ['KSA', 'PNI'], ['PNI', 'TKK'], ['TKK', 'GUM'], ['BNE', 'INU'], ['INU', 'HIR'],
    ['AKL', 'CHT'], ['SYD', 'LHI'], ['SCL', 'IPC'], ['IPC', 'PPT'], ['CPT', 'HLE'], ['OSL', 'LYR'],
    ['PER', 'CHR'], ['CHR', 'CCK'], ['CGK', 'CHR'], ['KUL', 'CHR'], ['SCL', 'PUQ'], ['PUQ', 'MPN'], ['RGL', 'MPN'], ['EZE', 'USH'], ['EZE', 'RGA'],
    ['CPT', 'TRL'], ['PUQ', 'TNM'], ['PUQ', 'UGL'], ['CPT', 'WFR'], ['HBA', 'WLK'], ['ROT', 'STL'], ['KHT', 'BAR'], ['BAR', 'NPL']];
  var SEA2 = [
    [[-157.4, 2.2], [-172, 2.5], [-186, 2.2], [-186.8, 1.4]],
    [[173.2, 1.4], [167, -0.5], [160, -10], [153.5, -27.4]],
    [[173.2, 1.4], [177, -8.5], [178.4, -18.1]],
    [[174.8, -36.8], [178, -27], [178.4, -18.1]],
    [[-157.4, 2.2], [-158.5, 3.3], [-159.33, 3.87], [-160.4, 4.68]],
    [[18.4, -33.9], [5, -35.5], [-12.3, -37.1]],
    [[-135.0, -23.1], [-132.5, -24.2], [-130.1, -25.07]],
    [[115.75, -32.05], [112, -22], [105.69, -10.45]],
    [[-68.3, -54.84], [-65, -59], [-63, -62], [-62, -64.5]],
    [[-68.3, -54.84], [-62, -53.5], [-57.85, -51.69], [-48, -53], [-36.5, -54.28]],
    [[33.1, 68.97], [45, 76], [60, 84], [90, 90]],
    [[147.3, -42.9], [135, -55], [118, -64], [110.5, -66.3]],
    [[33, 69.2], [60, 70.5], [80, 76.2], [105, 77.8], [140, 74.5], [170, 70], [188, 66.2]],
    [[-60, 64], [-70, 69], [-95, 74.2], [-115, 71], [-135, 70.2], [-155, 71.4], [-168, 66.2]]
  ];
  /* military and historic layers, from public sources: AMC Pacific channel route; Operation Deep Freeze C-17 and Military Sealift Command ships; Aloha Airlines Pacific routes ended Dec 2004 - Jan 2005; Samoa's airline ended Hawaii flights in 2005 */
  var MIL_FLY = [['TVS', 'EDF'], ['EDF', 'OKO'], ['OKO', 'QPG'], ['QPG', 'NKW'], ['CHC', 'MCM'], ['BZZ', 'ASI'], ['ASI', 'MPN']];
  var HIS_FLY = [['HNL', 'MAJ'], ['HNL', 'PPG'], ['HNL', 'RAR'], ['APW', 'HNL']];
  var MIL_SEA = [
    [[-119.2, 34.15], [-135, 20], [-160, 0], [-185, -20], [-187.3, -43.6]],
    [[-122.7, 48.85], [-135, 35], [-155, 10], [-170.7, -14.3]],
    [[-170.7, -14.3], [-175, -40], [-185, -60], [-190, -70], [-193.3, -77.4]],
    [[172.7, -43.6], [170, -55], [167, -70], [166.7, -77.4]]
  ];
  var MAJOR2 = { HNLMAJ: 1, SYDNAN: 1, EZEUSH: 1, EZERGA: 1, SCLPUQ: 1, PERCHR: 1 }, MAJORP = { NAN: 1, GUM: 1, BNE: 1, AKL: 1, SCL: 1, PPT: 1, PER: 1, CGK: 1, KUL: 1, EZE: 1, CPT: 1, USH: 1, CHR: 0 };
  function polar(kind) {
    var fly = kind === 'fly', names = Object.keys(root.WorldGeo || {}).filter(function (k) { return !SEA_ONLY[k]; }), g = '', lon, o = '', ob = '';
    var land = names.map(function (k) { return '<path d="' + polyP(k) + '" fill="#0b3a1c" stroke="#7cf29a" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'; }).join('');
    [[60, .5], [30, .5], [0, 1], [-30, .5]].forEach(function (q) { g += '<circle cx="' + PCX + '" cy="' + PCY + '" r="' + ((90 - q[0]) / 180 * PR).toFixed(1) + '" fill="none" stroke="#7cf29a" vector-effect="non-scaling-stroke" stroke-opacity="' + (q[1] > .9 ? .45 : .22) + '"/>'; });
    for (lon = 0; lon < 360; lon += 30) { var e = pp(lon, -90); g += '<path d="M' + PCX + ' ' + PCY + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" stroke="#7cf29a" vector-effect="non-scaling-stroke" stroke-opacity=".2"/>'; }
    var DEEP = { ABAIANG: 1, ABEMAMA: 1, ARANUKA: 1, BUTARITARI: 1, KURIA: 1, MAIANA: 1, MAKIN: 1, MARAKEI: 1, NONOUTI: 1, TABITEUEA: 1, TAMANA: 1, TABUAERAN: 1, TERAINA: 1 };
    function pt(m, lab, big) { var c = pp(m[0], m[1]); return '<circle class="sp-c" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + (big ? 3.4 : 2.6) + '" fill="#ffe94a" stroke="#000" stroke-width=".5"/><text class="sp-t' + (big ? '' : ' sp-obs') + '" x="' + (c[0] + 4).toFixed(1) + '" y="' + (c[1] - 3).toFixed(1) + '" font-size="9" fill="#fff3a0" font-family="monospace">' + lab + '</text>'; }
    if (fly) {
      FLY.forEach(function (f) { o += '<path class="L-civ" d="M' + ptsP(gc(AIR[f[0]], AIR[f[1]], 36)) + '" fill="none" stroke="#ffe94a" stroke-width="1.6" stroke-dasharray="5 3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      FLY2.forEach(function (f) { var A = AIR[f[0]] || OBS[f[0]], B = AIR[f[1]] || OBS[f[1]]; o += '<path class="L-civ" d="M' + ptsP(gc(A, B, 24)) + '" fill="none" stroke="' + (MAJOR2[f[0] + f[1]] ? '#ffe94a' : '#ff2a2a') + '" stroke-width="1.6" stroke-dasharray="3 3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      MIL_FLY.forEach(function (f) { o += '<path class="L-mil" d="M' + ptsP(gc(AIR[f[0]] || OBS[f[0]], AIR[f[1]] || OBS[f[1]], 24)) + '" fill="none" stroke="#ff9f1c" stroke-width="1.8" stroke-dasharray="7 2 2 2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      HIS_FLY.forEach(function (f) { o += '<path class="L-his" d="M' + ptsP(gc(AIR[f[0]] || OBS[f[0]], AIR[f[1]] || OBS[f[1]], 24)) + '" fill="none" stroke="#d68bff" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      ['TVS', 'EDF', 'OKO', 'QPG', 'NKW', 'MCM', 'CHC', 'BZZ', 'ASI'].forEach(function (k) { ob += '<g class="L-mil">' + pt(OBS[k], OBS[k][2], false).replace('#ffe94a', '#ff9f1c').replace('#fff3a0', '#ffd08a') + '</g>'; });
      ['PPG', 'RAR', 'APW'].forEach(function (k) { ob += '<g class="L-his">' + pt(OBS[k], OBS[k][2], false).replace('#ffe94a', '#d68bff').replace('#fff3a0', '#ecd0ff') + '</g>'; });
      Object.keys(AIR).forEach(function (k) { ob += pt(AIR[k], k, true); });
      ['TRW', 'CXI', 'NAN', 'FUN', 'INU', 'MAJ', 'SUV', 'KNT', 'ABA', 'ABE', 'ARA', 'BUT', 'KUR', 'MAI', 'MAK', 'MRK', 'NON', 'TAB', 'TAM', 'TNV', 'TNQ', 'KWA', 'KSA', 'PNI', 'TKK', 'GUM', 'BNE', 'HIR', 'CHT', 'AKL', 'LHI', 'IPC', 'SCL', 'PPT', 'HLE', 'LYR', 'OSL', 'PER', 'CHR', 'CCK', 'CGK', 'KUL', 'MPN', 'PUQ', 'RGL', 'EZE', 'USH', 'RGA', 'TRL', 'TNM', 'UGL', 'WFR', 'WLK', 'ROT', 'KHT', 'BAR', 'NPL'].forEach(function (k) { var q = pt(OBS[k], OBS[k][2], false); ob += MAJORP[k] ? q : q.replace('#ffe94a', '#ff2a2a').replace('#fff3a0', '#ff9a9a'); });
    } else {
      SEA.forEach(function (w) { o += '<path class="L-civ" d="M' + ptsP(densify(w, false)) + '" fill="none" stroke="#4aa8ff" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      SEA2.forEach(function (w) { o += '<path class="L-civ" d="M' + ptsP(densify(w, false)) + '" fill="none" stroke="#ff2a2a" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      MIL_SEA.forEach(function (w) { o += '<path class="L-mil" d="M' + ptsP(densify(w, false)) + '" fill="none" stroke="#ff9f1c" stroke-width="2" stroke-dasharray="7 2 2 2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'; });
      ['PHM', 'CPH', 'LYT', 'PPG'].forEach(function (k) { ob += '<g class="L-mil">' + pt(OBS[k], OBS[k][2], false).replace('#ffe94a', '#ff9f1c').replace('#fff3a0', '#ffd08a') + '</g>'; });
      ['TRW', 'CXI', 'SUV', 'AKL', 'TNV', 'TNQ', 'CPT', 'TRI', 'MGR', 'PIT', 'CHC', 'MCM', 'CSY', 'HBA', 'BNE', 'INU', 'FRE', 'CHR', 'USH', 'STL', 'GRY', 'APN', 'MUR', 'NPL'].forEach(function (k) { ob += pt(OBS[k], OBS[k][2], false).replace('#ffe94a', MAJORP[k] ? '#4aa8ff' : '#ff2a2a').replace('#fff3a0', MAJORP[k] ? '#a8d4ff' : '#ff9a9a'); });
    }
    var kr = pp(190, 1.5), tail = '<circle class="sp-k" cx="' + kr[0].toFixed(1) + '" cy="' + kr[1].toFixed(1) + '" r="4" fill="none" stroke="#ffd34a" stroke-width="1.5" vector-effect="non-scaling-stroke"/><text class="sp-t" x="' + (kr[0] + 8).toFixed(0) + '" y="' + (kr[1] + 4).toFixed(0) + '" font-size="11" fill="#ffd34a" font-family="monospace">KIRIBATI</text>';
    return '<div class="sp-wrap"><svg class="sc-radar sc-polar" data-vb="40 8 520 512" viewBox="40 8 520 512" role="img" aria-label="A radar-style polar map of the world centred on the North Pole showing ' + (fly ? 'airline flight paths' : 'main shipping lanes') + ', including the small Pacific routes around Kiribati. Use the zoom buttons to look closer."><defs><clipPath id="sp-clip"><circle cx="' + PCX + '" cy="' + PCY + '" r="' + PR + '"/></clipPath></defs><rect x="-2000" y="-2000" width="5000" height="5000" fill="#031a0c"/><circle cx="' + PCX + '" cy="' + PCY + '" r="' + PR + '" fill="#052a14" stroke="#7cf29a" stroke-width="2"/><g clip-path="url(#sp-clip)">' + g + land + o + '</g>' + ob + tail + '</svg>' +
      '<span class="sp-lab">' + (fly ? 'FLIGHT PATHS · GREAT-CIRCLE ROUTES' : 'SHIPPING LANES · MAIN SEA ROUTES') + '</span><span class="sp-ctl"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">&minus;</button><button type="button" data-z="kir" aria-label="Zoom to Kiribati">KIRIBATI</button><button type="button" data-z="reset" aria-label="Show the whole map">ALL</button></span>'+ '<span class="sp-lyr"><button type="button" data-l="all" aria-pressed="true">ALL</button><button type="button" data-l="civ" aria-pressed="false">CIVIL</button><button type="button" data-l="mil" aria-pressed="false">MILITARY</button>' + (fly ? '<button type="button" data-l="his" aria-pressed="false">2004-05</button>' : '') + '</span><span class="sp-hint">Drag to move · scroll or +/&minus; to zoom</span></div>';
  }
  function spView(svg, x, y, w) {
    var h = w * 512 / 520; w = Math.max(25, Math.min(520, w)); h = w * 512 / 520;
    x = Math.max(40 - (520 - w) * .1, Math.min(560 - w + (520 - w) * .1, x)); y = Math.max(8 - (512 - h) * .1, Math.min(520 - h + (512 - h) * .1, y));
    svg.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
    var k = w / 520; svg.style.setProperty('--sk', k.toFixed(3));
    svg.classList.toggle('sp-zoomed', k < .55); svg.classList.toggle('sp-dz', k < .105);
    svg.querySelectorAll('.sp-t').forEach(function (t) { t.style.fontSize = (9 * Math.max(.3, k * 1.6)).toFixed(1) + 'px'; });
    svg.querySelectorAll('.sp-k').forEach(function (c) { c.setAttribute('r', (7 * Math.max(.3, k * 1.5)).toFixed(1)); });
    svg.querySelectorAll('.sp-c').forEach(function (c) { c.setAttribute('r', (3 * Math.max(.3, k * 1.5)).toFixed(1)); });
  }
  function spGet(svg) { var v = svg.getAttribute('viewBox').split(' ').map(Number); return { x: v[0], y: v[1], w: v[2], h: v[3] }; }
  function spZoom(svg, f, cx, cy) { var v = spGet(svg), w = Math.max(25, Math.min(520, v.w * f)), r = w / v.w; cx = cx === undefined ? v.x + v.w / 2 : cx; cy = cy === undefined ? v.y + v.h / 2 : cy; spView(svg, cx - (cx - v.x) * r, cy - (cy - v.y) * r, w); }
  document.addEventListener('click', function (e) {
    var lb = e.target.closest && e.target.closest('.sp-lyr button');
    if (lb) { var w = lb.closest('.sp-wrap'); w.querySelector('svg').setAttribute('data-l', lb.getAttribute('data-l')); w.querySelectorAll('.sp-lyr button').forEach(function (x) { x.setAttribute('aria-pressed', x === lb ? 'true' : 'false'); }); return; }
    var b = e.target.closest && e.target.closest('.sp-ctl button'); if (!b) { return; }
    var svg = b.closest('.sp-wrap').querySelector('svg'), z = b.getAttribute('data-z');
    if (z === 'in') { spZoom(svg, .6); } else if (z === 'out') { spZoom(svg, 1 / .6); } else if (z === 'reset') { spView(svg, 40, 8, 520); }
    else { var c = pp(185, 1.5), w = 90; spView(svg, c[0] - w / 2, c[1] - w * 512 / 520 / 2, w); }
  });
  document.addEventListener('wheel', function (e) {
    var svg = e.target.closest && e.target.closest('.sp-wrap svg'); if (!svg) { return; } e.preventDefault();
    var R = svg.getBoundingClientRect(), v = spGet(svg), cx = v.x + (e.clientX - R.left) / R.width * v.w, cy = v.y + (e.clientY - R.top) / R.height * v.h; spZoom(svg, e.deltaY < 0 ? .8 : 1.25, cx, cy);
  }, { passive: false });
  var spDrag = null;
  document.addEventListener('pointerdown', function (e) { var svg = e.target.closest && e.target.closest('.sp-wrap svg'); if (!svg) { return; } spDrag = { svg: svg, x: e.clientX, y: e.clientY, v: spGet(svg) }; try { svg.setPointerCapture(e.pointerId); } catch (x) { } svg.style.cursor = 'grabbing'; });
  document.addEventListener('pointermove', function (e) { if (!spDrag) { return; } var R = spDrag.svg.getBoundingClientRect(), v = spDrag.v; spView(spDrag.svg, v.x - (e.clientX - spDrag.x) / R.width * v.w, v.y - (e.clientY - spDrag.y) / R.height * v.h, v.w); });
  document.addEventListener('pointerup', function () { if (spDrag) { spDrag.svg.style.cursor = ''; spDrag = null; } });
  function map() {
    var names = Object.keys(root.WorldGeo || {}).filter(function (k) { return !SEA_ONLY[k]; });
    var land = names.map(function (k) { return '<path d="' + polyP(k) + '" fill="' + (k === 'Antarctica' ? '#eef3ee' : '#8bc577') + '" stroke="#4a7d3b" stroke-width="1" stroke-linejoin="round" fill-rule="nonzero"/>'; }).join('');
    var lakes = ['Black Sea', 'Caspian'].map(function (k) { return '<path d="' + polyP(k) + '" fill="#8cc9d8" stroke="#4a7d3b" stroke-width=".8"/>'; }).join('');
    var g = '', lat, lon;
    [[60, 1], [30, 1], [0, 1.6], [-30, 1]].forEach(function (q) { g += '<circle cx="' + PCX + '" cy="' + PCY + '" r="' + ((90 - q[0]) / 180 * PR).toFixed(1) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="' + q[1] + '"/>'; });
    for (lon = 0; lon < 360; lon += 30) { var e = pp(lon, -90); g += '<path d="M' + PCX + ' ' + PCY + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/>'; }
    var ticks = ''; for (lon = 0; lon < 360; lon += 10) { var t0 = pp(lon, -90), t1 = [PCX + (t0[0] - PCX) * 1.025, PCY + (t0[1] - PCY) * 1.025]; ticks += '<path d="M' + t0[0].toFixed(1) + ' ' + t0[1].toFixed(1) + 'L' + t1[0].toFixed(1) + ' ' + t1[1].toFixed(1) + '" stroke="#5a3b12" stroke-width="' + (lon % 30 ? .8 : 1.6) + '"/>'; }
    var routes = '', ids = '';
    SEA.forEach(function (w, i) { var d = 'M' + ptsP(densify(w, false)); routes += '<path id="lp-sl' + i + '" d="' + d + '" fill="none" stroke="#1769d6" stroke-width="1.6" stroke-dasharray="1.5 4" stroke-linecap="round" opacity=".9"/>'; });
    FLY.forEach(function (f, i) { var d = 'M' + ptsP(gc(AIR[f[0]], AIR[f[1]], 36)); routes += '<path id="lp-fl' + i + '" d="' + d + '" fill="none" stroke="#e5322d" stroke-width="1.4" stroke-dasharray="4 3" stroke-linecap="round" opacity=".9"/>'; });
    var mv = '<g><use href="#lp-plane" width="26" height="26" x="-13" y="-13"><animateMotion dur="12s" repeatCount="indefinite" rotate="auto"><mpath href="#lp-fl0"/></animateMotion></use></g><g><use href="#lp-plane" width="26" height="26" x="-13" y="-13"><animateMotion dur="16s" begin="-5s" repeatCount="indefinite" rotate="auto"><mpath href="#lp-fl2"/></animateMotion></use></g><g><use href="#lp-plane" width="26" height="26" x="-13" y="-13"><animateMotion dur="18s" begin="-9s" repeatCount="indefinite" rotate="auto"><mpath href="#lp-fl7"/></animateMotion></use></g><g><use href="#lp-plane" width="24" height="24" x="-12" y="-12"><animateMotion dur="14s" begin="-3s" repeatCount="indefinite" rotate="auto"><mpath href="#lp-fl4"/></animateMotion></use></g>' +
      '<g><use href="#lp-ship" width="26" height="26" x="-13" y="-16"><animateMotion dur="26s" repeatCount="indefinite"><mpath href="#lp-sl1"/></animateMotion></use></g><g><use href="#lp-ship" width="26" height="26" x="-13" y="-16"><animateMotion dur="30s" begin="-10s" repeatCount="indefinite"><mpath href="#lp-sl3"/></animateMotion></use></g><g><use href="#lp-ship" width="26" height="26" x="-13" y="-16"><animateMotion dur="22s" begin="-6s" repeatCount="indefinite"><mpath href="#lp-sl0"/></animateMotion></use></g>';
    function icp(id, lo, la, w, h) { var m = pp(lo, la); return '<use href="#' + id + '" x="' + (m[0] - w / 2).toFixed(0) + '" y="' + (m[1] - h + 6).toFixed(0) + '" width="' + w + '" height="' + h + '"/>'; }
    return '<svg class="lp-map" viewBox="0 0 600 530" role="img" aria-label="A map of the world centred on the North Pole, with the continents, real airline great-circle routes and main shipping lanes"><defs><clipPath id="lp-mclip"><circle cx="' + PCX + '" cy="' + PCY + '" r="' + PR + '"/></clipPath></defs>' +
      '<rect width="600" height="530" rx="14" fill="#f0dcab"/><rect x="8" y="8" width="584" height="514" rx="10" fill="none" stroke="#7a5a2a" stroke-width="4" stroke-dasharray="14 6"/>' +
      '<circle cx="' + PCX + '" cy="' + PCY + '" r="' + PR + '" fill="#8cc9d8"/><g clip-path="url(#lp-mclip)">' + g + land + lakes + '</g><circle cx="' + PCX + '" cy="' + PCY + '" r="' + PR + '" fill="none" stroke="#5a3b12" stroke-width="3"/>' + ticks + '<g clip-path="url(#lp-mclip)">' + routes + '</g>' + mv +
      icp('lp-coaster', -81.4, 28.5, 40, 28) + icp('lp-hotel', -87, 21, 26, 26) + icp('lp-wheel', 0, 51.5, 30, 28) + icp('lp-hotel', 55, 25, 26, 26) + icp('lp-palm', 115, -8, 20, 26) + icp('lp-palm', -156, 20, 20, 26) + icp('lp-coaster', 139, 36, 40, 28) +
            '<g transform="translate(86 480)"><rect x="-70" y="-30" width="150" height="58" rx="6" fill="#f8ecc7" stroke="#7a5a2a" stroke-width="1.5"/><path d="M-60 -14H-34" stroke="#e5322d" stroke-width="2.4" stroke-dasharray="4 3"/><text x="-28" y="-10" font-family="IBM Plex Mono,monospace" font-size="11" fill="#3a2410">Flight routes</text><path d="M-60 10H-34" stroke="#1769d6" stroke-width="2.4" stroke-dasharray="1.5 4" stroke-linecap="round"/><text x="-28" y="14" font-family="IBM Plex Mono,monospace" font-size="11" fill="#3a2410">Shipping lanes</text></g></svg>';
  }
  /* the Sun and Moon move: the Moon circles the Earth (passing behind and in front of it), the Sun drifts slowly around the scene far behind both,
     and the Earth is shaded and the Moon's lit side turns to face the Sun. Skipped for people who prefer reduced motion. */
  var orbId = 0;
  function startOrbit(el) {
    var sp = el.querySelector('.lp-space'), sun = el.querySelector('.lp-sun'), moon = el.querySelector('.lp-moon'), gl = el.querySelector('.lp-globe'), sh = el.querySelector('#lp-shade');
    if (!sp || !sun || !moon || !gl) { return; }
    var rm = root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches, id = ++orbId, t0 = null;
    function place(t) {
      var S = sp.getBoundingClientRect(), G = gl.getBoundingClientRect(), cx = G.left + G.width / 2 - S.left, cy = G.top + G.height / 2 - S.top, er = G.width * 190 / 500;
      var sa = (232 + t * 2.2) * D2R, sw = sun.offsetWidth || 230, Rx = S.width / 2 - sw * .3, Ry = S.height / 2 - sw * .3;
      var sx = S.width / 2 + Rx * Math.cos(sa), sy = S.height / 2 + Ry * Math.sin(sa);
      sun.style.left = (sx - sw / 2) + 'px'; sun.style.top = (sy - sw / 2) + 'px'; lightMap(sx, sy, sw);
      var ma = t * 0.55, mw = moon.offsetWidth || 78, mx = cx + er * 1.75 * Math.cos(ma), my = cy + er * .5 * Math.sin(ma) - er * .2 * Math.cos(ma), far = Math.sin(ma) < 0;
      moon.style.left = (mx - mw / 2) + 'px'; moon.style.top = (my - mw / 2) + 'px'; moon.style.zIndex = far ? 0 : 3;
      var sc = far ? .85 : 1.05, lit = Math.atan2(sy - my, sx - mx) / D2R - 180; moon.style.transform = 'scale(' + sc + ') rotate(' + lit.toFixed(0) + 'deg)'; moon.style.opacity = '1';
      if (sh) { var da = Math.atan2(sy - cy, sx - cx); sh.setAttribute('cx', (50 + 38 * Math.cos(da)).toFixed(0) + '%'); sh.setAttribute('cy', (50 + 38 * Math.sin(da)).toFixed(0) + '%'); }
    }
    var mp = el.querySelector('.lp-map'), dome = el.querySelector('.lp-dome');
    if (!dome && mp) { dome = document.createElement('div'); dome.className = 'lp-dome'; dome.setAttribute('aria-hidden', 'true'); sp.insertBefore(dome, sp.firstChild.nextSibling); }
    var myth = null;
    function lightMap(sx, sy, sw) {
      if (!mp || !dome) { return; }
      var S = sp.getBoundingClientRect(), M = mp.getBoundingClientRect(), mx = M.left + M.width / 2 - S.left, my = M.top + M.height / 2 - S.top;
      var ex = Math.max(M.left - S.left - sx, 0, sx - (M.right - S.left)), ey = Math.max(M.top - S.top - sy, 0, sy - (M.bottom - S.top)), dist = Math.sqrt(ex * ex + ey * ey), k = Math.max(0, Math.min(1, 1 - (dist - sw * .3) / (sw * .35)));
      dome.style.left = (mx - M.width * .75) + 'px'; dome.style.top = (my - M.height * .85) + 'px'; dome.style.width = (M.width * 1.5) + 'px'; dome.style.height = (M.height * 1.7) + 'px';
      dome.style.opacity = k.toFixed(2);
      if (myth) { myth.style.left = (mx - M.width / 2) + 'px'; myth.style.top = (my - M.height / 2) + 'px'; myth.style.width = M.width + 'px'; myth.style.height = M.height + 'px'; myth.style.opacity = Math.max(0, Math.min(1, (k - .15) / .5)).toFixed(2); myth.style.fontSize = Math.max(16, M.width * .085).toFixed(0) + 'px'; }
      mp.style.filter = 'brightness(' + (1 + k * .45).toFixed(2) + ') drop-shadow(0 0 ' + (10 * k).toFixed(0) + 'px rgba(255,236,160,' + k.toFixed(2) + ')) drop-shadow(0 ' + (10 * k).toFixed(0) + 'px ' + (44 * k).toFixed(0) + 'px rgba(255,170,50,' + k.toFixed(2) + '))';
    }
    moon.style.right = 'auto'; sun.style.right = 'auto';
    place(0); if (rm) { return; }
    function f(ts) { if (id !== orbId || !sp.isConnected) { return; } if (t0 === null) { t0 = ts; } place((ts - t0) / 1000); root.requestAnimationFrame(f); }
    root.requestAnimationFrame(f);
  }
  var spin = 0;
  function startSpin(el) {
    var land = el.querySelector('#lp-land'), lake = el.querySelector('#lp-lake'); if (!land) { return; }
    if (root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches) { return; }
    var t0 = null, id = ++spin, last = 0;
    function f(ts) { if (id !== spin || !land.isConnected) { return; } if (t0 === null) { t0 = ts; } if (ts - last > 60) { last = ts; var g = globePaths(-20 + (ts - t0) / 1000 * 8); land.setAttribute('d', g[0]); lake.setAttribute('d', g[1]); } root.requestAnimationFrame(f); }
    root.requestAnimationFrame(f);
  }
  function stars() {
    var r = 7, o = '', n = 170; function R() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var i = 0; i < n; i++) { var s = R(); o += '<circle cx="' + (R() * 1000).toFixed(1) + '" cy="' + (R() * 600).toFixed(1) + '" r="' + (s > .93 ? 1.9 : s > .7 ? 1.2 : .7) + '" fill="#fff" opacity="' + (.4 + R() * .6).toFixed(2) + '"' + (s > .8 ? ' class="lp-tw" style="animation-delay:' + (R() * 4).toFixed(1) + 's"' : '') + '/>'; }
    return '<svg class="lp-stars" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + o + '</svg>';
  }
  function moon() {
    return '<svg class="lp-moon" viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="lp-mg" cx="35%" cy="35%"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#c9c5b4"/></radialGradient><clipPath id="lp-mc"><circle r="40"/></clipPath></defs><circle r="40" fill="url(#lp-mg)"/><g clip-path="url(#lp-mc)" fill="#b3ae9c" opacity=".7"><circle cx="-12" cy="-10" r="8"/><circle cx="10" cy="8" r="11"/><circle cx="-14" cy="18" r="5"/><circle cx="18" cy="-18" r="5"/></g><circle r="40" cx="22" fill="#040616" opacity=".62" clip-path="url(#lp-mc)"/></svg>';
  }
  function html() {
    css();
    return SYMS + '<div class="lp"><header class="lp-head"><h1>The Big Picture</h1><p class="lp-sub">Pick your way in. The world takes you to the Shop. The map takes you to the Journal. <a href="#landing" data-landing class="lp-back">Back to the landing page</a> <button type="button" class="lp-replay" data-replay aria-label="Replay the intro" title="Replay the intro"><svg viewBox="0 0 30 30" width="28" height="28" aria-hidden="true" focusable="false"><path d="M4.17 13.09A11 11 0 0 1 24.53 9.5" fill="none" stroke="#1b1f33" stroke-width="2.4" stroke-linecap="round"/><path d="M27.13 8 26.03 12.1 21.93 11z" fill="#1b1f33" stroke="#1b1f33" stroke-width="1" stroke-linejoin="round"/><path d="M25.83 16.91A11 11 0 0 1 5.47 20.5" fill="none" stroke="#1b1f33" stroke-width="2.4" stroke-linecap="round"/><path d="M2.87 22 3.97 17.9 8.07 19z" fill="#1b1f33" stroke="#1b1f33" stroke-width="1" stroke-linejoin="round"/><rect x="9" y="11" width="12" height="8" rx="1.6" fill="#f4efe1" stroke="#1b1f33" stroke-width="1.4"/><circle cx="12.3" cy="14.2" r="1.5" fill="#1b1f33"/><circle cx="17.7" cy="14.2" r="1.5" fill="#1b1f33"/><path d="M12 17.4h6" stroke="#1b1f33" stroke-width="1" stroke-linecap="round"/></svg><span>Intro</span></button></p></header>' +
      '<div class="lp-frame"><i class="lp-cn a"></i><i class="lp-cn b"></i><i class="lp-cn c"></i><i class="lp-cn d"></i><div class="lp-space">' + stars() + '<div class="lp-sun" aria-hidden="true"></div>' + moon() +
      '<button type="button" class="lp-enter lp-enter-globe" data-enter data-to="#shop" aria-label="Enter the site: go to Travel">' + globe() + '<span class="lp-cta">Travel</span></button>' +
      '<button type="button" class="lp-enter lp-enter-map" data-enter data-to="#blog" aria-label="Enter the site: go to the Journal">' + map() + '<span class="lp-cta">Journal</span></button></div></div></div>';
  }
  var cssDone = false;
  function css() {
    if (cssDone || document.getElementById('lp-css')) { return; } cssDone = true; var s = document.createElement('style'); s.id = 'lp-css';
    s.textContent = '.tab-home{display:flex!important;flex-direction:column;align-items:center;gap:3px;background:none!important;box-shadow:none!important;border:0!important;border-radius:0;margin:auto 6px;padding:4px 8px!important;color:inherit}.tab-home .bell{display:block;width:32px;height:22px;cursor:pointer;overflow:visible;transform-origin:50% 90%}.tab-home .bell.ring{animation:lpring .7s ease-in-out}@keyframes lpring{0%,100%{transform:none}15%{transform:translateY(-3px) rotate(-14deg)}35%{transform:translateY(-1px) rotate(12deg)}55%{transform:rotate(-8deg)}75%{transform:rotate(5deg)}}.tab-home .plate{display:block;font:800 9px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#4a3410;background:linear-gradient(#f3dc8a,#c9a24a);border:1px solid #6b5420;border-radius:2px;padding:2px 6px;cursor:pointer}.tab-home:hover .plate,.tab-home[aria-current=page] .plate{background:linear-gradient(#fff0b0,#e0b94e)}.tab-home:focus,.tab-home:focus-visible{outline:none}@media(prefers-reduced-motion:reduce){.tab-home .bell.ring{animation:none}}'+
      '.lp{max-width:1240px;margin:0 auto}.lp-head h1{margin:0 0 6px}.lp-sub{margin:0 0 18px}.lp-replay{display:inline-flex;align-items:center;gap:7px;vertical-align:middle;font:700 13px "IBM Plex Mono",monospace;padding:4px 10px;margin-left:6px;border:2px solid #1b1f33;background:#ffd34a;color:#1b1f33;border-radius:6px;cursor:pointer}' +
      '.lp-frame{position:relative;padding:18px;border-radius:6px;background:linear-gradient(135deg,#f7e08a 0,#c99a2e 22%,#8a6414 40%,#e9c35a 58%,#a77a1e 78%,#f3d97c 100%);box-shadow:0 0 0 2px #5a3f0a,0 12px 34px rgba(0,0,0,.45),inset 0 0 0 2px #fff3b8,inset 0 0 0 7px #8a6414,inset 0 0 0 9px #e9c35a}.lp-frame .lp-space{border-radius:2px;box-shadow:0 0 0 3px #5a3f0a,inset 0 0 0 2px #1b1204}.lp-cn{position:absolute;width:26px;height:26px;z-index:3;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3b8,#d9ac3a 45%,#6b4a0a);box-shadow:0 1px 3px rgba(0,0,0,.5)}.lp-cn.a{left:2px;top:2px}.lp-cn.b{right:2px;top:2px}.lp-cn.c{left:2px;bottom:2px}.lp-cn.d{right:2px;bottom:2px}@media(max-width:860px){.lp-frame{padding:12px}.lp-cn{width:18px;height:18px}}' +
      '.lp-concept{margin:26px 0}.lp-concept h2{font-size:20px;margin:0 0 10px}.lp-concept h2 span{display:inline-block;background:#1b1f33;color:#fff;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:4px;margin-right:8px;vertical-align:middle}' +
      '.lp-enter{display:block;position:relative;width:100%;border:0;padding:0;cursor:pointer;color:inherit;border-radius:16px;text-align:center}.lp-enter:focus-visible{outline:4px solid #2a6df4;outline-offset:4px}' +
      '.lp-space{position:relative;display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:28px;align-items:end;padding:36px 24px 44px 11%;border-radius:20px;overflow:hidden;background:radial-gradient(ellipse at 0 0,#1a1030 0,#02030c 55%),#02030c}.lp-stars{position:absolute;inset:0;width:100%;height:100%;z-index:0}.lp-tw{animation:lptw 3.5s ease-in-out infinite}@keyframes lptw{50%{opacity:.15}}.lp-sun{position:absolute;left:-95px;top:-95px;width:230px;height:230px;border-radius:50%;z-index:0;opacity:.9;background:radial-gradient(circle,#fffbe0 0,#ffe27a 22%,#ffb02e 40%,rgba(255,150,30,.35) 62%,rgba(255,120,20,0) 72%);box-shadow:0 0 80px 24px rgba(255,170,50,.3)}.lp-sunlbl{position:absolute;left:16px;top:12px;z-index:0;font:700 11px "IBM Plex Mono",monospace;color:#2a1600;letter-spacing:.06em;max-width:110px;line-height:1.3}.lp-moon{position:absolute;z-index:1;left:46%;top:8%;width:78px;height:78px;filter:drop-shadow(0 0 14px rgba(255,250,220,.5))}.lp-space .lp-enter{z-index:2}.lp-myth{position:absolute;z-index:3;pointer-events:none;opacity:0}.lp-myth i{position:absolute;font-style:normal;line-height:1;transform:translate(-50%,-50%);filter:drop-shadow(0 0 8px rgba(255,210,110,.9));animation:lpMy 2.6s ease-in-out infinite}@keyframes lpMy{50%{transform:translate(-50%,-62%) scale(1.12)}}@media(prefers-reduced-motion:reduce){.lp-myth i{animation:none}}.lp-dome{position:absolute;z-index:1;pointer-events:none;border-radius:50%;opacity:0;background:radial-gradient(ellipse at 50% 58%,rgba(255,226,140,.55) 0,rgba(255,176,60,.35) 38%,rgba(255,140,30,.12) 62%,rgba(255,120,20,0) 72%);filter:blur(6px)}.lp-enter-globe,.lp-enter-map{background:none}.lp-globe{overflow:visible;display:block;width:min(100%,300px);margin:40px auto 0;position:relative;z-index:1;transition:transform .5s}.lp-enter-globe:hover .lp-globe{transform:scale(1.04) rotate(-2deg)}' +
      '.lp-map{display:block;width:62%;margin:0 auto;height:auto;border-radius:14px;transition:transform .4s;box-shadow:0 10px 40px rgba(0,0,0,.6)}@media(max-width:860px){.lp-space{grid-template-columns:1fr;padding:44px 14px 56px}.lp-moon{left:auto;right:6%;top:3%;width:56px;height:56px}.lp-sun{left:-120px;top:-120px}}.lp-enter-map:hover .lp-map{transform:scale(1.015)}' +
      '.lp-enter{padding-bottom:30px!important}.lp-cta{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);background:#e5322d;color:#fff;font:800 15px "IBM Plex Mono",monospace;padding:9px 16px;border-radius:99px;border:3px solid #fff;box-shadow:0 3px 0 #8a0f0b;animation:lppulse 1.8s ease-in-out infinite;white-space:nowrap}@keyframes lppulse{50%{transform:translateX(-50%) scale(1.07)}}' +
      '.lp-enter.go .lp-globe,.lp-enter.go .lp-map{transform:scale(8);opacity:0;transition:transform .8s ease-in,opacity .8s}@media(prefers-reduced-motion:reduce){.lp-cta{animation:none}.lp-globe{transition:none}}';
    document.head.appendChild(s);
  }
  function mount(k, el) {
    if (k !== 'home') { return; }
    startSpin(el); startOrbit(el);
    el.querySelectorAll('[data-enter]').forEach(function (b) { b.addEventListener('click', function () { b.classList.add('go'); setTimeout(function () { location.hash = b.getAttribute('data-to') || '#shop'; }, 650); }); });
    var r = el.querySelector('[data-replay]'); if (r) { r.addEventListener('click', function () { play(); }); }
  }
  function play(cb, fin) { if (root.LandingIntro) { root.LandingIntro.intro({ done: cb, final: !!fin }); } }
  function toLanding() { if (location.hash === '#landing') { try { history.replaceState(null, '', '#lobby'); } catch (e) { } } play(null, true); }
  window.addEventListener('hashchange', function () { if (location.hash === '#landing') { toLanding(); } });
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-landing]'); if (a) { e.preventDefault(); toLanding(); } });
  function maybeIntro() {
    try {
      var h = location.hash; if (h && h !== '#home') { return; }
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) { play(null, true); return; }
    } catch (e) { return; }
    play();
  }
  function ding() { try { var AC = root.AudioContext || root.webkitAudioContext; if (!AC) { return; } var a = new AC(), t = a.currentTime; [1568, 2349].forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16 / (i + 1), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.2); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 1.25); }); setTimeout(function () { a.close(); }, 1500); } catch (e) { } }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.tab-home .bell'); if (!b) { return; } b.classList.remove('ring'); void b.getBoundingClientRect(); b.classList.add('ring'); ding(); setTimeout(function () { b.classList.remove('ring'); }, 800); }, true);
  css();
  root.Landing = { polar: polar, html: html, mount: mount, play: play, maybeIntro: maybeIntro };
})(window);
