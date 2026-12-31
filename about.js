/* About page: "Who is Secret Agent?" (#about). Opened by the header mark. Content comes from agency-data.js; bracketed items are placeholders. */
(function (root) {
  'use strict';
  var A = function () { return root.AGENCY || {}; };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function RD(t) { return String(t).replace(/\[redacted\]/gi, '<span class="redact" role="img" aria-label="redacted"></span>'); }
  function rows(list) { return (list || []).map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + RD(r[1]) + '</td></tr>'; }).join(''); }
  var MEDAL = '<svg viewBox="0 0 120 150" class="aw-svg" role="img" aria-label="Award medal"><path d="M34 0h22l14 52H48z" fill="#ff6b4a"/><path d="M86 0H64l-14 52h22z" fill="#2aa7a0"/><circle cx="60" cy="86" r="46" fill="#ffd34a"/><circle cx="60" cy="86" r="38" fill="none" stroke="#1b1f33" stroke-width="3"/><circle cx="60" cy="86" r="31" fill="#f3ebd3"/><path d="M60 62l7.3 14.8 16.3 2.4-11.8 11.5 2.8 16.2L60 99.2l-14.6 7.7 2.8-16.2-11.8-11.5 16.3-2.4z" fill="#ff6b4a"/></svg>';
  /* Busy coffee shop: 10 customers + 2 baristas drawn as silhouettes with necks, arms and legs. Only 5 are "in the crosshairs" (clickable). */
  function person(cx, fy, o) {
    o = o || {}; var hip = o.seat ? fy - 24 : fy - 28, sh = hip - 24, hc = sh - 10, d = o.dir || 1, g = '', ink = '#1b1f33';
    /* legs */
    if (o.seat) { g += '<path d="M' + (cx - 3) + ' ' + hip + 'h' + (11 * d) + 'v' + (fy - hip) + 'M' + (cx + 3) + ' ' + hip + 'h' + (14 * d) + 'v' + (fy - hip) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'; }
    else if (o.dress) { g += '<path d="M' + (cx - 9) + ' ' + (hip + 2) + 'L' + (cx - 11) + ' ' + (hip + 14) + 'h22L' + (cx + 9) + ' ' + (hip + 2) + 'z"/><path d="M' + (cx - 4) + ' ' + (hip + 12) + 'V' + (fy) + 'M' + (cx + 4) + ' ' + (hip + 12) + 'V' + fy + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; }
    else { g += '<path d="M' + (cx - 4) + ' ' + hip + 'L' + (cx - 5) + ' ' + fy + 'M' + (cx + 4) + ' ' + hip + 'L' + (cx + 5) + ' ' + fy + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/><path d="M' + (cx - 9) + ' ' + fy + 'h5M' + (cx + 4) + ' ' + fy + 'h6" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/>'; }
    /* torso + neck + head */
    g += '<path d="M' + (cx - 10) + ' ' + (sh + 2) + 'Q' + (cx - 10) + ' ' + (sh - 2) + ' ' + (cx - 5) + ' ' + (sh - 2) + 'h10Q' + (cx + 10) + ' ' + (sh - 2) + ' ' + (cx + 10) + ' ' + (sh + 2) + 'L' + (cx + 8) + ' ' + (hip + 3) + 'H' + (cx - 8) + 'z"/>';
    g += '<rect x="' + (cx - 2.5) + '" y="' + (hc + 4) + '" width="5" height="' + (sh - hc) + '"/><circle cx="' + cx + '" cy="' + hc + '" r="6.2"/>';
    /* arms */
    var arm = o.arm || 'down', ax = cx + 10 * d;
    if (arm === 'cup') { g += '<path d="M' + (cx - 9) + ' ' + (sh + 3) + 'L' + (cx - 12) + ' ' + (hip - 4) + 'M' + (cx + 9) + ' ' + (sh + 3) + 'L' + (cx + 13 * d) + ' ' + (sh + 14) + 'L' + (cx + 5 * d) + ' ' + (sh + 11) + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="' + (cx + 2 * d - 3) + '" y="' + (sh + 5) + '" width="6" height="7" rx="1.5" fill="#ff6b4a"/>'; }
    else if (arm === 'phone') { g += '<path d="M' + (cx - 9) + ' ' + (sh + 3) + 'L' + (cx - 12) + ' ' + (hip - 3) + 'M' + (cx + 9) + ' ' + (sh + 3) + 'L' + (cx + 13) + ' ' + (sh + 13) + 'L' + (cx + 5) + ' ' + (sh + 4) + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="' + (cx + 3) + '" y="' + (sh - 2) + '" width="4" height="7" rx="1" fill="#2aa7a0"/>'; }
    else if (arm === 'table') { g += '<path d="M' + (cx - 9) + ' ' + (sh + 3) + 'L' + (cx - 6 + 8 * d) + ' ' + (sh + 18) + 'M' + (cx + 9) + ' ' + (sh + 3) + 'L' + (cx + 4 + 12 * d) + ' ' + (sh + 18) + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; }
    else if (arm === 'serve') { g += '<path d="M' + (cx - 9) + ' ' + (sh + 3) + 'L' + (cx - 14) + ' ' + (sh + 16) + 'L' + (cx - 8) + ' ' + (sh + 22) + 'M' + (cx + 9) + ' ' + (sh + 3) + 'L' + (cx + 14) + ' ' + (sh + 16) + 'L' + (cx + 8) + ' ' + (sh + 22) + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; }
    else { g += '<path d="M' + (cx - 9) + ' ' + (sh + 3) + 'L' + (cx - 11) + ' ' + (hip - 2) + 'M' + (cx + 9) + ' ' + (sh + 3) + 'L' + (cx + 11) + ' ' + (hip - 2) + '" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/>'; }
    /* hair / hat */
    var hat = o.hat;
    if (hat === 'pony') { g += '<circle cx="' + (cx - 7 * d) + '" cy="' + (hc + 2) + '" r="3.6"/>'; }
    if (hat === 'bun') { g += '<circle cx="' + cx + '" cy="' + (hc - 8) + '" r="3.4"/>'; }
    if (hat === 'cap') { g += '<path d="M' + (cx - 6.5) + ' ' + (hc - 1) + 'a6.5 6 0 0 1 13 0z"/><rect x="' + (cx + (d > 0 ? 1 : -9)) + '" y="' + (hc - 3) + '" width="9" height="2.6" rx="1"/>'; }
    if (hat === 'fedora') { g += '<ellipse cx="' + cx + '" cy="' + (hc - 4) + '" rx="10" ry="2.6"/><rect x="' + (cx - 5.5) + '" y="' + (hc - 11) + '" width="11" height="8" rx="2"/>'; }
    if (hat === 'beanie') { g += '<path d="M' + (cx - 6.6) + ' ' + (hc - 1) + 'a6.6 7 0 0 1 13.2 0z"/>'; }
    if (hat === 'long') { g += '<path d="M' + (cx - 6.5) + ' ' + (hc - 2) + 'q-1 12 1 14h3v-8M' + (cx + 6.5) + ' ' + (hc - 2) + 'q1 12 -1 14h-3v-8"/>'; }
    if (o.apron) { g += '<path d="M' + (cx - 7) + ' ' + (sh + 2) + 'h14l2 ' + (hip - sh + 1) + 'h-18z" fill="#ff6b4a"/>'; }
    if (o.bag) { g += '<rect x="' + (cx - 14) + '" y="' + (hip - 8) + '" width="7" height="9" rx="1.5" fill="#2aa7a0"/>'; }
    if (o.lap) { g += '<path d="M' + (cx + 12 * d) + ' ' + (hip - 12) + 'l' + (10 * d) + ' -2v10h' + (-10 * d) + 'z" fill="#f3ebd3" stroke="' + ink + '" stroke-width="1.4"/>'; }
    return { svg: g, cx: cx, cy: hc + 14, hc: hc, top: hc - 12, bot: fy + 2 };
  }

  /* hyperreal lighting layer: marble floor with reflections, panelled walls, window light shafts, pendant glow, contact shadows, vignette and grain. Sits behind/over the existing art; never intercepts clicks. */
  var RDEFS = '<defs><linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ecd4"/><stop offset=".55" stop-color="#e6d6b0"/><stop offset="1" stop-color="#c9b185"/></linearGradient><linearGradient id="rwp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4f2c"/><stop offset=".5" stop-color="#5d3a1f"/><stop offset="1" stop-color="#3b2312"/></linearGradient><linearGradient id="rfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e1d0"/><stop offset=".4" stop-color="#cfc4ae"/><stop offset="1" stop-color="#8e836f"/></linearGradient><linearGradient id="rsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".75"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></linearGradient><radialGradient id="rpen"><stop offset="0" stop-color="#fff2c8" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><radialGradient id="rvg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0d05" stop-opacity=".55"/></radialGradient><linearGradient id="rwarm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb35a" stop-opacity=".16"/><stop offset=".6" stop-color="#ffdca0" stop-opacity="0"/><stop offset="1" stop-color="#3a2a6a" stop-opacity=".18"/></linearGradient><filter id="rgr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .45 0 0 0 0 .4 0 0 0 .5 0"/></filter><filter id="rbl"><feGaussianBlur stdDeviation="1.6"/></filter></defs>';
  function realBG(W, H, FL) {
    var o = RDEFS + '<rect width="' + W + '" height="' + FL + '" fill="url(#rw)"/>';
    for (var x = 0; x < W; x += 30) { o += '<rect x="' + x + '" y="10" width="1" height="' + (FL - 10) + '" fill="#b89a62" opacity=".16"/>'; }
    o += '<rect y="0" width="' + W + '" height="9" fill="#e9d6a6"/><rect y="9" width="' + W + '" height="2.4" fill="#8c6a36" opacity=".55"/><rect y="11.4" width="' + W + '" height="4" fill="#000" opacity=".12"/>';
    o += '<rect y="108" width="' + W + '" height="' + (FL - 108) + '" fill="url(#rwp)"/><rect y="108" width="' + W + '" height="2" fill="#d9a468" opacity=".8"/>';
    for (var p = 0; p < W; p += 36) { o += '<rect x="' + (p + 4) + '" y="115" width="28" height="30" fill="none" stroke="#2a170a" stroke-opacity=".6" stroke-width="1"/><rect x="' + (p + 5) + '" y="116" width="28" height="30" fill="none" stroke="#e0a56a" stroke-opacity=".28" stroke-width=".7"/>'; }
    o += '<rect y="' + (FL - 5) + '" width="' + W + '" height="5" fill="#241208"/><rect y="' + (FL - 5) + '" width="' + W + '" height="1" fill="#c88a4c" opacity=".7"/>';
    o += '<rect y="' + FL + '" width="' + W + '" height="' + (H - FL) + '" fill="url(#rfl)"/>';
    for (var i = -8; i <= 18; i++) { o += '<path d="M' + (i * 30 + 15) + ' ' + FL + 'L' + (W / 2 + (i * 30 + 15 - W / 2) * 1.9) + ' ' + H + '" stroke="#5a5040" stroke-opacity=".28" stroke-width=".5"/>'; }
    for (var r = 1; r < 4; r++) { var yy = FL + r * r * 1.9; o += '<path d="M0 ' + yy + 'H' + W + '" stroke="#5a5040" stroke-opacity=".3" stroke-width=".5"/>'; }
    o += '<path d="M150 ' + FL + 'L96 ' + H + 'H300L246 ' + FL + 'z" fill="#fff7dc" opacity=".35" filter="url(#rbl)"/>';
    o += '<g style="mix-blend-mode:screen"><path d="M150 14L96 ' + FL + 'H190L246 14z" fill="url(#rsh)" opacity=".42"/><path d="M168 14L140 ' + FL + 'H172L230 14z" fill="url(#rsh)" opacity=".28"/></g>';
    o += '<ellipse cx="198" cy="4" rx="46" ry="26" fill="url(#rpen)"/><ellipse cx="303" cy="4" rx="30" ry="18" fill="url(#rpen)" opacity=".7"/><ellipse cx="66" cy="4" rx="34" ry="18" fill="url(#rpen)" opacity=".7"/>';
    o += '<rect x="0" y="' + (FL - 1) + '" width="' + W + '" height="3" fill="#000" opacity=".22" filter="url(#rbl)"/>';
    return o;
  }
  function realFG(W, H) {
    return '<g pointer-events="none"><rect width="' + W + '" height="' + H + '" fill="url(#rwarm)"/><rect x="150" y="14" width="96" height="138" fill="#fff" opacity=".07"/><path d="M152 16L200 16L152 90z" fill="#fff" opacity=".16"/><rect width="' + W + '" height="' + H + '" fill="url(#rvg)"/><rect width="' + W + '" height="' + H + '" filter="url(#rgr)" opacity=".16" style="mix-blend-mode:multiply"/></g>';
  }
  function lineup() {
    return '<p class="lb-tease"><a href="#lineup">Have more questions? Need an FAQ? Click the interrogation room to ask an agent about their field.</a></p>';
    var W = 360, H = 170, FLOOR = 152, back = '', front = '', n = 0;
    /* [cx, floorY, scale, opts, role, target] : same 10 guests + 2 staff, drawn small so the lobby looks twice as big */
    var ppl = [
      [24, 141, .52, { apron: 1, arm: 'serve', hat: 'bun' }, 'Front desk', 1],
      [50, 141, .52, { apron: 1, arm: 'serve', hat: 'cap', dir: -1 }, 'Front desk', 0],
      [116, 158, .58, { arm: 'phone', hat: 'beanie' }, 'Guest', 0],
      [138, 160, .58, { arm: 'down', hat: 'long', dress: 1, bag: 1 }, 'Guest', 1],
      [160, 158, .58, { arm: 'cup', hat: 'fedora' }, 'Guest', 0],
      [182, 155, .5, { arm: 'cup', hat: 'beanie' }, 'Guest', 0],
      [193, 157, .58, { seat: 1, arm: 'table', hat: 'pony', dir: 1 }, 'Guest', 0],
      [221, 157, .58, { seat: 1, arm: 'cup', dir: -1, hat: 'cap' }, 'Guest', 1],
      [252, 159, .58, { arm: 'phone', hat: 'long', dress: 1 }, 'Guest', 1],
      [289, 157, .58, { seat: 1, arm: 'table', hat: 'bun', dir: 1, lap: 1 }, 'Guest', 0],
      [317, 157, .58, { seat: 1, arm: 'cup', dir: -1, hat: 'beanie' }, 'Guest', 0],
      [345, 160, .58, { arm: 'cup', hat: 'cap', dir: -1 }, 'Guest', 1]
    ];
    ppl.forEach(function (p, i) {
      var pr = person(p[0], p[1], p[3]), tf = 'translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ') translate(' + (-p[0]) + ' ' + (-p[1]) + ')', body = '<g class="sil-body">' + pr.svg + '</g>';
      if (p[5]) {
        n++;
        var lock = '<g class="lock" transform="translate(' + pr.cx + ' ' + pr.cy + ')"><g class="lock-in"><circle r="17"/><circle r="2" fill="#E5322D" stroke="none"/><path d="M0-24v10M0 14v10M-24 0h10M14 0h10"/><path d="M-22-14v-8h8M22-14v-8h-8M-22 14v8h8M22 14v8h-8" class="lock-br"/></g><path class="lock-b2" d="M-30-20v-12h12M30-20v-12h-12M-30 20v12h12M30 20v12h-12"/><path class="lock-b3" d="M-24-8v-5M24-8v-5M-24 8v5M24 8v5M-8-24h-5M8-24h5M-8 24h-5M8 24h5"/><text class="lock-t" y="-28" text-anchor="middle">TARGET</text><path class="lock-t lock-tb" d="M-44-35v-8h8M44-35v-8h-8M-44-30v8h8M44-30v8h-8"/></g>';
        body = '<a class="sil" href="#blog" aria-label="' + p[4] + ' ' + n + ' of 5: select, then extract. Drops you off at the Journal" data-x="' + p[0] + '" data-y="' + p[1] + '" data-s="' + p[2] + '"><g transform="' + tf + '"><rect class="sil-hit" x="' + (p[0] - 18) + '" y="' + (pr.top - 4) + '" width="36" height="' + (pr.bot - pr.top + 6) + '" fill="transparent"/>' + body + lock + '</g></a>';
      } else { body = '<g transform="' + tf + '" class="sil-still" aria-hidden="true">' + body + '</g>'; }
      if (i < 2) { back += body; } else { front += body; }
    });
    var floor = ''; for (var fx = 0; fx < W; fx += 24) { floor += '<rect x="' + fx + '" y="' + FLOOR + '" width="12" height="9" fill="#e8c88a"/><rect x="' + (fx + 12) + '" y="' + (FLOOR + 9) + '" width="12" height="9" fill="#e8c88a"/>'; }
    var scene = '<rect width="' + W + '" height="' + H + '" fill="#f3ebd3"/><rect width="' + W + '" height="8" fill="#d2ad6e"/><rect y="' + FLOOR + '" width="' + W + '" height="' + (H - FLOOR) + '" fill="#d2ad6e"/>' + floor + '<path d="M0 ' + FLOOR + 'H' + W + '" stroke="#1b1f33" stroke-width="2"/>' +
      realBG(W, H, FLOOR) +
      '<rect x="150" y="14" width="96" height="138" fill="#cfeee8" stroke="#1b1f33" stroke-width="2"/><circle cx="198" cy="96" r="40" fill="#f3ebd3" stroke="#1b1f33" stroke-width="2"/><path d="M198 56v80M158 96h80" stroke="#1b1f33" stroke-width="2"/><path d="M150 14h96l-6-12h-84z" fill="#ffd34a" stroke="#1b1f33" stroke-width="2"/>' +
      '<g class="lb-bar-deco" aria-hidden="true"><g><rect x="154" y="22" width="88" height="14" rx="3" fill="#2a1030" stroke="#ff5fa2" stroke-width="1.6"/><text x="198" y="32.5" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="#ff7ab8" letter-spacing="2">BAR</text>' +
      '<rect x="158" y="96" width="80" height="2.5" fill="#6b4a2a"/>' + [[162, '#2aa7a0'], [172, '#ffd34a'], [182, '#c0392b'], [192, '#7d3fb0'], [202, '#2f6fb0'], [212, '#e08a2e'], [222, '#3f9a58'], [231, '#c0392b']].map(function (b, n) { return '<rect x="' + b[0] + '" y="' + (84 - (n % 3) * 3) + '" width="5" height="' + (12 + (n % 3) * 3) + '" rx="1.2" fill="' + b[1] + '" stroke="#1b1f33" stroke-width=".8"/>'; }).join('') +
      '<circle cx="198" cy="106" r="6.5" fill="#e8b88a" stroke="#1b1f33" stroke-width="1.2"/><path d="M191.5 104.5q6.5-8 13 0" fill="#2a1d14"/><path d="M190 128v-12q0-6 8-6t8 6v12z" fill="#1c2236" stroke="#1b1f33" stroke-width="1.2"/><ellipse cx="195.6" cy="117" rx="1.5" ry="3.6" fill="#fff"/><ellipse cx="200.4" cy="117" rx="1.5" ry="3.6" fill="#fff"/><circle cx="198" cy="121" r="2.6" fill="#fff"/>' +
      '<rect x="148" y="124" width="100" height="28" fill="#7a4a26" stroke="#1b1f33" stroke-width="2"/><rect x="144" y="119" width="108" height="7" rx="1.5" fill="#b0743c" stroke="#1b1f33" stroke-width="2"/><path d="M158 132v14M174 132v14M190 132v14M206 132v14M222 132v14M238 132v14" stroke="#5a3318" stroke-width="1.4"/>' +
      [160, 198, 236].map(function (x) { return '<ellipse cx="' + x + '" cy="159" rx="8" ry="2.8" fill="#c0392b" stroke="#1b1f33" stroke-width="1.4"/><path d="M' + x + ' 161.5v7" stroke="#1b1f33" stroke-width="2"/>'; }).join('') + '</g></g>' + ARC +
      '<rect x="262" y="52" width="82" height="100" fill="#d2ad6e" stroke="#1b1f33" stroke-width="2"/><rect x="270" y="60" width="66" height="92" fill="#3b4a6b"/><rect class="dleaf dl" x="270" y="60" width="33" height="92" fill="#e8dcc0" stroke="#1b1f33" stroke-width="2"/><rect class="dleaf dr" x="303" y="60" width="33" height="92" fill="#e8dcc0" stroke="#1b1f33" stroke-width="2"/><circle class="knob" cx="299" cy="108" r="1.6" fill="#1b1f33"/><circle class="knob" cx="307" cy="108" r="1.6" fill="#1b1f33"/>' +
      '<rect x="284" y="38" width="38" height="11" rx="1" fill="#3f9a58" stroke="#1b1f33" stroke-width="1.6"/><text x="303" y="46.4" text-anchor="middle" font-family="IBM Plex Mono,Courier New,monospace" font-size="7.4" font-weight="700" fill="#f3ebd3" letter-spacing=".8">EXIT</text>' +
      '<g class="painting"><title>A framed painting of an arcade room</title><rect x="279" y="9" width="48" height="27" fill="#8a5a2c" stroke="#1b1f33" stroke-width="1.6"/><rect x="282" y="12" width="42" height="21" fill="#2b1d44"/><rect x="282" y="12" width="42" height="3" fill="#ff6b4a" opacity=".85"/><rect x="282" y="29" width="42" height="4" fill="#5a3a6e"/>' +
        [[284, '#ff6b4a'], [294, '#2aa7a0'], [304, '#ffd34a'], [314, '#2f6fb0']].map(function (c) { return '<rect x="' + c[0] + '" y="17" width="8" height="15" fill="' + c[1] + '" stroke="#1b1f33" stroke-width=".8"/><rect x="' + (c[0] + 1.3) + '" y="19" width="5.4" height="4.6" fill="#cfeee8"/><circle cx="' + (c[0] + 4) + '" cy="27" r="1.1" fill="#1b1f33"/><rect x="' + (c[0] + 1.6) + '" y="29.2" width="1.6" height="1.6" fill="#f3ebd3"/><rect x="' + (c[0] + 4.8) + '" y="29.2" width="1.6" height="1.6" fill="#f3ebd3"/>'; }).join('') + '</g>' +
      '<path d="M200 0v10" stroke="#1b1f33" stroke-width="2"/>' +
      '<rect x="6" y="14" width="124" height="92" fill="#5a3a6e" stroke="#1b1f33" stroke-width="2"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return [0, 1, 2].map(function (r) { return '<rect x="' + (14 + k * 13) + '" y="' + (24 + r * 24) + '" width="7" height="10" fill="#ffd34a"/>'; }).join(''); }).join('') +
      '<rect x="20" y="2" width="36" height="6" fill="#ffd34a" stroke="#1b1f33" stroke-width="1.5"/>';
    var furn = '<rect x="4" y="126" width="98" height="30" fill="#5a3a6e" stroke="#1b1f33" stroke-width="1.5"/><rect x="2" y="123" width="102" height="4" fill="#f3ebd3" stroke="#1b1f33" stroke-width="1.5"/><rect x="84" y="111" width="12" height="10" rx="1" fill="#cfeee8" stroke="#1b1f33" stroke-width="1.5"/><path d="M40 123a3.5 3.5 0 0 1 7 0z" fill="#ffd34a" stroke="#1b1f33" stroke-width="1.2"/>' +
      '<g class="desk-sign"><title>A hotel lobby: ten guests, two front-desk staff. One of them is Secret Agent. Five are marked: move over one to select it, then tap and two mysterious people extract them through the exit into the arcade.</title><rect x="9" y="128.5" width="88" height="26" rx="1.5" fill="#f3ebd3" stroke="#1b1f33" stroke-width="1.4"/><rect x="9" y="128.5" width="88" height="6.4" rx="1.5" fill="#ff6b4a" stroke="#1b1f33" stroke-width="1.4"/><text x="53" y="133.4" text-anchor="middle" font-family="IBM Plex Mono,Courier New,monospace" font-size="4.8" font-weight="700" fill="#f3ebd3" letter-spacing=".4">AGENT CHECK-IN</text><g font-family="IBM Plex Mono,Courier New,monospace" font-size="4.5" fill="#1b1f33" text-anchor="middle"><text x="53" y="140">Secret Agent is one</text><text x="53" y="145.2">of the 12. 5 are marked:</text><text x="53" y="150.4">select, then tap to begin.</text></g></g>';
    [[207, 0], [303, 0]].forEach(function (t) { var x = t[0]; furn += '<ellipse cx="' + x + '" cy="136" rx="14" ry="3" fill="#ffd34a" stroke="#1b1f33" stroke-width="1.5"/><path d="M' + x + ' 138v19M' + (x - 6) + ' 157h12" stroke="#1b1f33" stroke-width="2" stroke-linecap="round"/><rect x="' + (x - 2) + '" y="132" width="4" height="4" rx="1" fill="#ff6b4a"/>'; });
    furn += '<rect x="104" y="146" width="8" height="11" rx="1.5" fill="#2aa7a0" stroke="#1b1f33" stroke-width="1.2"/><rect x="172" y="146" width="9" height="10" rx="1.5" fill="#ff6b4a" stroke="#1b1f33" stroke-width="1.2"/><rect x="330" y="148" width="9" height="9" rx="1.5" fill="#2f6fb0" stroke="#1b1f33" stroke-width="1.2"/>' +
      '<g transform="translate(246 152) scale(.5) translate(-354 -152)"><path d="M354 150v-14M348 150v-10M360 150v-10" stroke="#1b1f33" stroke-width="3"/><path d="M354 138c-12-6-12-20-4-26 3 8 6 12 4 26zM354 138c10-4 12-18 6-24-3 8-6 12-6 24z" fill="#3f9a58" stroke="#1b1f33" stroke-width="2"/></g>';
    return '<figure class="lineup"><svg viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="A grand hotel lobby with ten guests and two front-desk staff. Five of them are marked. Pick one and two mysterious people extract them through the exit.">' + scene + back + furn + front + '<g class="wr-hole" role="button" tabindex="-1" aria-label="A dark hole in the wall where the painting hung. Click to go in." style="transform:translate(255px,63px)"><ellipse cx="0" cy="0" rx="6.4" ry="7.6" fill="#0b0716" stroke="#1b1f33" stroke-width="1.4"/><ellipse cx="0" cy="0" rx="4" ry="5" fill="#000"/><ellipse class="wr-ring" cx="0" cy="0" rx="8" ry="9.4" fill="none" stroke="#ffd34a" stroke-width="1"/><rect x="-10" y="-11" width="20" height="22" fill="transparent"/></g><g class="wp" role="button" tabindex="0" aria-label="A small framed painting of a white rabbit, hung between the window and the door. Hover to aim, click to knock on it." style="transform:translate(249px,55px)"><g class="wp-in"><rect x="0" y="0" width="12" height="16" fill="#8a5a2c" stroke="#1b1f33" stroke-width="1"/><rect x="1.4" y="1.4" width="9.2" height="13.2" fill="#14301f"/><ellipse cx="6" cy="10.8" rx="3" ry="2.4" fill="#fff"/><circle cx="8" cy="8.6" r="1.7" fill="#fff"/><ellipse cx="8.4" cy="5.8" rx=".7" ry="2" fill="#fff"/><ellipse cx="7.2" cy="5.9" rx=".6" ry="1.8" fill="#fff"/><circle cx="8.8" cy="8.4" r=".3" fill="#d9376e"/><circle cx="3.1" cy="11" r="1" fill="#fff"/><path d="M1.4 12.6q4-1.4 9.2 0v2H1.4z" fill="#1d4a2c"/></g><g class="wp-x" aria-hidden="true"><circle cx="6" cy="8" r="11" fill="none" stroke="#E5322D" stroke-width="1"/><circle cx="6" cy="8" r="1" fill="#E5322D"/><path d="M6-6v7M6 15v7M-8 8h7M13 8h7" stroke="#E5322D" stroke-width="1"/></g><rect class="wp-hit" x="-7" y="-7" width="26" height="30" fill="transparent"/></g>' + realFG(W, H) + '<g class="xl"></g></svg></figure><p class="lb-bar"><a href="#bar">Thirsty? The White Rabbit bar is open.</a></p>';
  }
  /* supplier photo stack: illustrated placeholders until real photos are supplied. Click cycles the suppliers. */
  var PH = {
    beach: '<svg viewBox="0 0 120 84" role="img" aria-label="Beach resort"><defs><radialGradient id="spg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#0f0f12"/></radialGradient></defs><rect width="120" height="84" fill="url(#spg)"/><rect x="4" y="4" width="112" height="76" fill="none" stroke="#c9a24b" stroke-opacity=".3"/><g fill="none" stroke="#c9a24b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)"><circle cx="90" cy="26" r="9"/><path d="M0 66q20-6 40 0t40 0 40 0M10 76h100M44 70Q47 46 42 28"/><path d="M42 28q-14-4-20 6M42 28q-8-12-20-10M42 28q6-14 18-12M42 28q12-6 20 4"/></g></svg>',
    hotel: '<svg viewBox="0 0 120 84" role="img" aria-label="Hotel"><defs><radialGradient id="spg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#0f0f12"/></radialGradient></defs><rect width="120" height="84" fill="url(#spg)"/><rect x="4" y="4" width="112" height="76" fill="none" stroke="#c9a24b" stroke-opacity=".3"/><g fill="none" stroke="#c9a24b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)"><path d="M20 74h80M28 74V30h34v44M62 44h28v30"/><path d="M36 40h6M48 40h6M36 52h6M48 52h6M36 64h6M48 64h6M70 54h10M70 64h10"/></g></svg>',
    ship: '<svg viewBox="0 0 120 84" role="img" aria-label="Cruise ship"><defs><radialGradient id="spg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#0f0f12"/></radialGradient></defs><rect width="120" height="84" fill="url(#spg)"/><rect x="4" y="4" width="112" height="76" fill="none" stroke="#c9a24b" stroke-opacity=".3"/><g fill="none" stroke="#c9a24b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)"><path d="M12 56h96l-12 14H24zM30 56V38h48v18M42 38V26h24v12M54 26V16"/><path d="M8 76c10-4 20-4 30 0s20 4 30 0 20-4 30 0"/></g></svg>',
    park: '<svg viewBox="0 0 120 84" role="img" aria-label="Theme park"><defs><radialGradient id="spg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#0f0f12"/></radialGradient></defs><rect width="120" height="84" fill="url(#spg)"/><rect x="4" y="4" width="112" height="76" fill="none" stroke="#c9a24b" stroke-opacity=".3"/><g fill="none" stroke="#c9a24b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)"><circle cx="60" cy="38" r="22"/><path d="M60 16v44M38 38h44M44 22l32 32M44 54l32-32M44 74l16-16 16 16"/></g></svg>',
    globe: '<svg viewBox="0 0 120 84" role="img" aria-label="Travel search"><defs><radialGradient id="spg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#1b1b20"/><stop offset="1" stop-color="#0f0f12"/></radialGradient></defs><rect width="120" height="84" fill="url(#spg)"/><rect x="4" y="4" width="112" height="76" fill="none" stroke="#c9a24b" stroke-opacity=".3"/><g fill="none" stroke="#c9a24b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -6)"><circle cx="60" cy="40" r="24"/><path d="M60 16v48M36 40h48M42 24c10 8 26 8 36 0M42 56c10-8 26-8 36 0"/></g></svg>'
  };
  function artFor(n) { return /cruise|ncl|norwegian|celebrity|royal/i.test(n) ? PH.ship : /sandals|resort|beach/i.test(n) ? PH.beach : /universal|disney parks|park/i.test(n) ? PH.park : /expedia|hotels\.com|vrbo/i.test(n) ? PH.globe : PH.hotel; }
  function stack(a) {
    var P = a.partners || [], art = [PH.beach, PH.pool, PH.ship];
    if (!P.length) { return ''; }
    var clip = '<svg class="pc-clip" viewBox="0 0 20 46" aria-hidden="true"><path d="M5 18V8a5 5 0 0 1 10 0v26a8 8 0 0 1-16 0V12" transform="translate(2 2)" fill="none" stroke="#8a8f9a" stroke-width="2.6" stroke-linecap="round"/></svg>';
    return '<style>.sp{background:#141417!important;border:1px solid rgba(201,162,75,.6)!important;box-shadow:inset 0 0 0 3px #0b0b0d,inset 0 0 0 4px rgba(201,162,75,.25),2px 3px 0 rgba(0,0,0,.5)!important}.sp-ph svg{border:0!important}.sp .sp-name{background:rgba(11,11,13,.9)!important;color:#ffd877!important;border-top:1px solid rgba(201,162,75,.5)}</style><div class="sp-wrap"><div class="sp-stack" data-n="' + P.length + '" role="group" aria-label="Supplier photos. Tap the photo to see the next supplier.">' + P.map(function (p, i) {
      return '<div class="sp" data-i="' + i + '" style="--p:' + i + '" tabindex="' + (i ? -1 : 0) + '" role="button" aria-label="' + esc(p.name) + ' photo. Tap for the next supplier."><span class="sp-ph">' + artFor(p.name) + '' + (/^disney parks$/i.test(p.name) ? '<a class="sp-name" href="#agent">' + esc(p.name) + ' &middot; book with an agent &rarr;</a>' : '<a class="sp-name" href="' + esc(p.url) + '" target="_blank" rel="sponsored noopener">' + esc(p.name) + ' &#8599;</a>') + '</span></div>';
    }).join('') + clip + '</div></div>';
  }
  function starRows(a) {
    if (!(a.stars || []).length) { return ''; }
    return '<div class="stars" role="list">' + (a.stars || []).map(function (r) { var n = r[1]; return '<div class="st-r" role="listitem" aria-label="' + esc(r[0]) + ': ' + n + ' of 5 stars"><span class="st-l">' + esc(r[0]) + '</span><span class="st-s" aria-hidden="true">' + '\u2605'.repeat(n) + '<i>' + '\u2605'.repeat(5 - n) + '</i></span></div>'; }).join('') + '</div><p class="pc-note">Sample star levels until the real ones are set.</p>';
  }
  function html() {
    var a = A(), s = a.sellerOfTravel || {}, sot = s, w = a.website || '#', aw = a.award || {};
    var biz = (a.memberships || []).map(function (m) { return [m[0], esc(m[1])]; });
    var cert = '<div class="cert" role="group" aria-label="Seller of Travel certificate"><div class="cert-in"><p class="cert-k">Certificate of Registration</p><h3 class="cert-h">Seller of Travel</h3><p class="cert-s">This certifies that the travel advisor behind Secret Agent is registered as a seller of travel</p><p class="cert-n">' + (sot.agent && sot.seller ? '<b>Agent ' + esc(sot.agent) + '</b> <b>Agency ' + esc(sot.seller) + '</b>' : '<b>' + esc(sot.number || '[Number]') + '</b>') + '</p><p class="cert-s">Registered in <b>' + esc(sot.states || '') + '</b>. Look it up with ' + esc(sot.lookup || '') + '.</p><p class="cert-a">Host agency: <a href="' + esc(w) + '" target="_blank" rel="noopener">' + esc(a.hostAgency || '') + '</a></p><span class="cert-rib" aria-hidden="true"><svg viewBox="0 0 56 84"><path d="M14 40 L6 82 L20 72 L28 82 L30 44z" fill="#173e72"/><path d="M42 40 L50 82 L36 72 L28 82 L26 44z" fill="#1f4e8c"/><g fill="#2f6fc0"><circle cx="28" cy="26" r="24" fill="#173e72"/><path d="M28 26 L52 26 L50 35 z" fill="#245aa3"/><path d="M28 26 L50 35 L44 42 z" fill="#2f6fc0"/><path d="M28 26 L44 42 L37 48 z" fill="#245aa3"/><path d="M28 26 L37 48 L28 49 z" fill="#2f6fc0"/><path d="M28 26 L28 49 L18 48 z" fill="#245aa3"/><path d="M28 26 L18 48 L11 42 z" fill="#2f6fc0"/><path d="M28 26 L11 42 L5 35 z" fill="#245aa3"/><path d="M28 26 L5 35 L4 26 z" fill="#2f6fc0"/><path d="M28 26 L4 26 L5 16 z" fill="#245aa3"/><path d="M28 26 L5 16 L11 9 z" fill="#2f6fc0"/><path d="M28 26 L11 9 L18 3 z" fill="#245aa3"/><path d="M28 26 L18 3 L27 2 z" fill="#2f6fc0"/><path d="M28 26 L27 2 L37 3 z" fill="#245aa3"/><path d="M28 26 L37 3 L44 9 z" fill="#2f6fc0"/><path d="M28 26 L44 9 L50 16 z" fill="#245aa3"/><path d="M28 26 L50 16 L51 25 z" fill="#2f6fc0"/></g><circle cx="28" cy="26" r="16.5" fill="#c9a227"/><circle cx="28" cy="26" r="15" fill="#fff"/><circle cx="28" cy="26" r="12.5" fill="none" stroke="#c9a227" stroke-width="1.6"/><path d="M28 17l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z" fill="#c9a227" stroke="#8a6d1f" stroke-width=".5"/></svg></span></div></div>';
        var steps = ['Click Plan my trip above to take a match quiz or open a file. It only takes a minute.', 'Press Activate Agent. Your answers become a dossier that goes to the agency.', 'A named advisor reviews it and sends you a quote by email. You decide whether to go ahead.', 'You can book through your agent or through this site.', 'You get the supplier’s confirmation number, so you can check your booking directly with them.'];
    var faq = (root.SITE_FAQ || []); /* single source: faq-data.js (also feeds the interrogation room) */
    var pages = [
      ['About me', '<p class="ab-bio">' + RD(esc(a.aboutMe || '')) + '</p><div class="ab-reach"><p><b>How do I contact my agent?</b></p><p>Submit your info through <a href="#agent">Activate Agent</a> and your agent will be <b>declassified</b> to you and will reply to your message through the site. Prefer to choose your own advisor? <a href="' + esc(a.chooseAdvisorUrl || w) + '" target="_blank" rel="noopener">Click here</a>.</p></div><p><b>Specialty:</b> ' + (a.specialties || []).map(esc).join(' &bull; ').replace(/Themed|stays|special trips|celebrations/g, function (m) { var u = (a.specialtyLinks || {})[m]; return u ? '<a href="' + esc(u) + '" target="_blank" rel="sponsored noopener">' + m + '</a>' : m; }) + '</p>' + '<h3 class="dos-h ab-sv">The short version</h3>' + '<ul class="dos-l"><li>The real business: Agent ' + esc(sot.agent || 'TI 57358') + ' (Seller of Travel ' + esc(sot.seller || 'ST 38227') + '), selling real travel experiences.</li><li>Every booking is made with the supplier or your agent, and you get their confirmation number.</li><li>Enjoy the site.</li></ul>'],
      ['How booking works', '<ol class="ab-steps">' + steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol><div class="ab-incbox"><h3 class="dos-h ab-sv">Incentives to book</h3><p class="ab-inc">Each supplier has different incentives, perks or discounts. Speak with your agent today to learn about yours.</p><p class="ab-inc">Find the <a href="#sapgate">Special Access Programs</a> and activate incentives to book with us.</p><p class="ab-inc"><b>Ask about extra features and savings.</b> These are the kinds of perks your advisor can look for when you book:</p><p class="ab-inc"><b>Added features.</b> Resort credits, free nights, upgrades and bonus amenities, when a supplier offers them.</p><p class="ab-incn">Offers, minimum group sizes and dates change often and vary by supplier. Your advisor confirms the current terms in writing before you pay.</p></div>'],
      ['Partners', stack(a)],
      ['Enjoy the site.', '<div class="ab-end"><p class="ab-enjoy">The purpose of this site is to get you excited and inspired to travel, and to have fun while you plan. Wander around, play the games, take a quiz and daydream, then book where you want to go next.</p><a class="btn ab-go" href="#agent">Activate Agent</a></div>']
    ];
    var fold = '<div class="fold" data-n="' + pages.length + '"><div class="fold-body">' + pages.map(function (p, i) {
      return '<section class="pg dos-paper" data-i="' + i + '" aria-label="Page ' + (i + 1) + ' of ' + pages.length + ': ' + esc(p[0]) + '">' + '<div class="pg-nav pg-top"><button type="button" class="pg-b" data-d="-1"' + (i ? '' : ' disabled') + '>&lsaquo; Back</button><span>Page ' + (i + 1) + ' of ' + pages.length + '</span><button type="button" class="pg-b" data-d="1"' + (i < pages.length - 1 ? '' : ' disabled') + '>Next &rsaquo;</button></div>' + '<h2 class="dos-h">' + esc(p[0]) + '</h2>' + p[1] + '</section>';
    }).join('') + '</div><button type="button" class="fold-cover" aria-label="Open the case file"><span class="fc-no">CASE FILE No. ' + esc(a.caseNo || '') + '</span><span class="lf-stamp">ON THE RECORD</span><span class="fc-go">Tap to open</span></button></div>';
    return '<h1>Who is Secret Agent?</h1><p class="sub">A travel agent with a spy theme. The spy theme is for fun. The business is real: see dossier below.</p>' +
      '<section class="dos dos-fold ab-fold">' + '<div class="dos-tab">CASE FILE No. ' + esc(a.caseNo || '') + '</div>' + fold + '</section>' +
      (root.DiscPit ? root.DiscPit() : '');
  }
  function modal(el) {
    var a = A(), aw = a.award || {}, w = a.website || '#', old = document.getElementById('awmodal'); if (old) { old.remove(); }
    var m = document.createElement('div'); m.id = 'awmodal'; m.className = 'aw-back'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Award');
    m.innerHTML = '<div class="aw-card">' + MEDAL + '<p class="aw-k">AWARD-WINNING AGENCY</p><h2 class="aw-t">' + esc(aw.name || '[Award name]') + ', ' + esc(aw.year || '[Year]') + '</h2><p class="aw-by">Presented by ' + esc(aw.by || '[Awarding body]') + ' to ' + esc(a.hostAgency || '') + '</p><p class="aw-go">Taking you to <b>' + esc(a.hostAgency || '') + '</b> in <span id="awcount">6</span>…</p>' +
      '<div class="dl-act"><a class="btn" id="awlink" href="' + esc(w) + '" target="_blank" rel="noopener">Go now</a><button type="button" class="btn alt" id="awstay">Stay here</button></div><p class="fine">If the site does not open by itself, tap Go now.</p></div>';
    document.body.appendChild(m);
    var n = 6, t = setInterval(function () { n--; var c = document.getElementById('awcount'); if (c) { c.textContent = n; } if (n <= 0) { clearInterval(t); try { document.getElementById('awlink').click(); } catch (e) {} } }, 1000);
    var close = function () { clearInterval(t); m.remove(); document.removeEventListener('keydown', esc2); };
    var esc2 = function (e) { if (e.key === 'Escape') { close(); } };
    document.addEventListener('keydown', esc2);
    m.querySelector('#awstay').addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) { close(); } });
    m.querySelector('#awlink').addEventListener('click', function () { clearInterval(t); });
    m.querySelector('#awstay').focus();
  }

  /* Extraction: the exit doors open, two mysterious people walk in, flank the marked guest and escort them out through the exit. */
  var ARC = '<a class="lb-arcade" href="#games" aria-label="Arcade cabinet. Step up to play the games."><g transform="translate(100 2) scale(.92)"><title>Arcade cabinet: play the games</title><ellipse cx="30" cy="154" rx="24" ry="3.6" fill="rgba(0,0,0,.28)"/><path d="M8 152V70l7-10h30l7 10v82z" fill="#1b1f33" stroke="#0b0d1b" stroke-width="1.6"/><path d="M12 152V72l5-7h26l5 7v80z" fill="#2a3a8a"/><rect x="12" y="58" width="36" height="9" rx="1.4" fill="#ff5fa2" stroke="#1b1f33" stroke-width="1.2"/><text x="30" y="65" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#fff" letter-spacing="1">ARCADE</text><rect x="14" y="70" width="32" height="26" rx="2" fill="#0b0d1b" stroke="#7a8aaa" stroke-width="1.2"/><rect class="lb-scr" x="16" y="72" width="28" height="22" rx="1" fill="#2fd7ff"/><path d="M18 90l6-8 5 4 6-9 7 13z" fill="#1b4a8a" opacity=".8"/><circle cx="36" cy="78" r="2.2" fill="#ffd34a"/><path d="M12 100h36l-3 9H15z" fill="#3a4a9a" stroke="#0b0d1b" stroke-width="1"/><circle cx="22" cy="104" r="2" fill="#ff4a4a"/><circle cx="30" cy="105" r="2" fill="#4a9aff"/><rect x="38" y="102" width="6" height="2" fill="#111"/><rect x="25" y="116" width="10" height="8" rx="1" fill="#0b0d1b" stroke="#ffd34a" stroke-width="1"/><path d="M28 120h4" stroke="#ffd34a" stroke-width="1.4"/><text x="30" y="140" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="4" fill="#ffd34a">PLAY</text></g></a>';
  function dropOff(done) {
    if (!document.getElementById('dr-style')) { var st = document.createElement('style'); st.id = 'dr-style'; st.textContent = '.dr-ov{position:fixed;inset:0;z-index:3500;background:#070a1c;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity .5s}.dr-ov.on{opacity:1}.dr-ov svg{width:min(94vw,820px);height:auto}.dr-t{margin-top:12px;color:#f3ebd3;font:700 clamp(14px,2.6vw,20px) "IBM Plex Mono",monospace;letter-spacing:.06em}.dr-van{animation:drvan 4.6s ease-in-out forwards}@keyframes drvan{0%{transform:translateX(-160px)}22%,62%{transform:translateX(0)}100%{transform:translateX(-200px)}}.dr-door{transform-origin:112px 0;animation:drdoor 4.6s ease-in-out forwards}@keyframes drdoor{0%,24%{transform:scaleX(1)}34%,58%{transform:scaleX(.25)}66%,100%{transform:scaleX(1)}}.dr-ag{animation:drag 4.6s ease-in-out forwards}@keyframes drag{0%,30%{transform:translate(-10px,0);opacity:0}36%{opacity:1}74%,100%{transform:translate(150px,0);opacity:1}}.dr-lit{animation:drlit 4.6s forwards}@keyframes drlit{0%,70%{opacity:.3}85%,100%{opacity:1}}@media(prefers-reduced-motion:reduce){.dr-van,.dr-door,.dr-ag,.dr-lit{animation:none}}'; document.head.appendChild(st); }
    var ov = document.createElement('div'); ov.className = 'dr-ov'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<svg viewBox="0 0 360 200"><rect width="360" height="200" fill="#0b1030"/><g fill="#fff" opacity=".6"><circle cx="30" cy="20" r="1"/><circle cx="90" cy="34" r="1"/><circle cx="170" cy="14" r="1"/><circle cx="300" cy="26" r="1"/><circle cx="330" cy="60" r="1"/></g><circle cx="320" cy="30" r="12" fill="#f2e6a8"/>' +
      '<rect x="190" y="40" width="150" height="120" fill="#3a2a4a" stroke="#1b1f33" stroke-width="2"/><rect x="200" y="22" width="130" height="22" rx="2" fill="#2a1030" stroke="#ffd34a" stroke-width="2"/><text x="265" y="38" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="13" fill="#ffd34a">THE JOURNAL</text>' +
      '<rect class="dr-lit" x="210" y="58" width="34" height="30" fill="#ffd98a"/><rect class="dr-lit" x="286" y="58" width="34" height="30" fill="#ffd98a"/><rect x="254" y="92" width="26" height="68" fill="#6a4524" stroke="#1b1f33" stroke-width="1.6"/><circle cx="275" cy="128" r="2" fill="#ffd34a"/><rect class="dr-lit" x="258" y="96" width="18" height="60" fill="#ffb347"/>' +
      '<rect y="160" width="360" height="40" fill="#1a1a26"/><rect y="160" width="360" height="4" fill="#4a4a5c"/><path d="M0 182h360" stroke="#2a2a38" stroke-dasharray="14 10" stroke-width="2"/>' +
      '<g class="dr-van"><ellipse cx="70" cy="176" rx="64" ry="5" fill="rgba(0,0,0,.5)"/><path d="M10 172v-30q0-8 8-8h72l22 18v20z" fill="#14161f" stroke="#000" stroke-width="2"/><path d="M96 138l16 14h-16z" fill="#6a8aaa" opacity=".7"/><g class="dr-door"><rect x="30" y="140" width="50" height="26" fill="#1f2230" stroke="#000"/></g><circle cx="34" cy="172" r="8" fill="#0a0a0a" stroke="#555" stroke-width="2"/><circle cx="96" cy="172" r="8" fill="#0a0a0a" stroke="#555" stroke-width="2"/><rect x="112" y="156" width="6" height="5" fill="#ffd98a"/></g>' +
      '<g class="dr-ag"><ellipse cx="78" cy="176" rx="8" ry="2.4" fill="rgba(0,0,0,.5)"/><rect x="73" y="148" width="10" height="22" fill="#1c2236" stroke="#000"/><circle cx="78" cy="143" r="6" fill="#d9a77a" stroke="#000"/><rect x="72" y="141" width="12" height="4" fill="#111"/></g></svg><div class="dr-t">Dropped off at the Journal&hellip;</div>';
    document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); });
    setTimeout(function () { done(); setTimeout(function () { ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 600); }, 250); }, 4800);
  }
  function extract(svg, a, done) {
    var x0 = +a.getAttribute('data-x'), y0 = +a.getAttribute('data-y'), DX = 303, DY = 157, SC = .62, layer = svg.querySelector('.xl');
    function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
    function agent(pose) {
      var pr = person(0, 0, pose);
      return pr.svg + '<rect x="-5.4" y="' + (pr.hc - 1.2) + '" width="10.8" height="2.6" rx="1" fill="#f3ebd3"/><path d="M0 -50l-2.2 8 2.2 6 2.2-6z" fill="#ff6b4a"/>';
    }
    var A = [document.createElementNS('http://www.w3.org/2000/svg', 'g'), document.createElementNS('http://www.w3.org/2000/svg', 'g')];
    A.forEach(function (g, i) { g.setAttribute('class', 'xb'); g.style.opacity = 0; g.innerHTML = agent({ arm: 'down', hat: 'fedora' }); layer.appendChild(g); });
    var dist = Math.abs(x0 - DX), W = 800 + dist * 3.2, T0 = 450, T1 = T0 + W, T2 = T1 + 450, T3 = T2 + W, T4 = T3 + 450, start = performance.now(), grabbed = false;
    function place(g, x, y, o, flip) { g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (flip ? -SC : SC) + ' ' + SC + ')'); g.style.opacity = o; }
    svg.classList.add('xo');
    (function frame(now) {
      if (!document.body.contains(svg)) { return; }
      var t = now - start, bob = Math.abs(Math.sin(t / 95)) * 1.6, tx, ty, x1, x2, y, o = 1, k;
      if (t < T0) { k = t / T0; place(A[0], DX - 6, DY, k, 0); place(A[1], DX + 6, DY, k, 1); }
      else if (t < T1) {
        k = ease((t - T0) / W); y = DY + (y0 - DY) * k - bob; x1 = DX - 6 + (x0 - 14 - (DX - 6)) * k; x2 = DX + 6 + (x0 + 14 - (DX + 6)) * k;
        place(A[0], x1, y, 1, x0 < DX); place(A[1], x2, y, 1, x0 > DX ? 0 : 1);
      }
      else if (t < T2) {
        if (!grabbed) { grabbed = true; A[0].innerHTML = agent({ arm: 'table', hat: 'fedora', dir: 1 }); A[1].innerHTML = agent({ arm: 'table', hat: 'fedora', dir: -1 }); }
        place(A[0], x0 - 14, y0, 1, 0); place(A[1], x0 + 14, y0, 1, 1);
      }
      else if (t < T3) {
        k = ease((t - T2) / W); var cx = x0 + (DX - x0) * k; y = y0 + (DY - y0) * k;
        place(A[0], cx - 14, y - bob, 1, 0); place(A[1], cx + 14, y - bob, 1, 1);
        a.setAttribute('transform', 'translate(' + (cx - x0).toFixed(1) + ' ' + (y - y0 - bob * .6).toFixed(1) + ')');
      }
      else if (t < T4) {
        k = (t - T3) / (T4 - T3); o = 1 - k; var s2 = 1 - .12 * k;
        place(A[0], DX - 14 * s2 + 14 * k, DY, o, 0); place(A[1], DX + 14 * s2 - 14 * k, DY, o, 1);
        a.style.opacity = o; a.setAttribute('transform', 'translate(' + (DX - x0 + 0).toFixed(1) + ' ' + (DY - y0).toFixed(1) + ')');
      }
      else { a.style.opacity = 0; svg.classList.remove('xo'); setTimeout(done, 350); return; }
      requestAnimationFrame(frame);
    })(start);
  }
  function mount(k, el) {
    if (k !== 'about') { return; }
    if (!document.getElementById('wr-style')) { var wst = document.createElement('style'); wst.id = 'wr-style'; wst.textContent = '.wp{cursor:crosshair;outline:none}.wp-in{transform-box:fill-box;transform-origin:0 0;transition:transform .9s cubic-bezier(.4,0,.3,1.3)}.wp-x{opacity:0;transition:opacity .15s;pointer-events:none;transform-box:fill-box;transform-origin:center}.wp:hover .wp-x,.wp:focus-visible .wp-x{opacity:1;animation:wpx 1.2s ease-in-out infinite}@keyframes wpx{50%{transform:scale(.88)}}.wp.knock .wp-in{animation:wpknock .6s ease-in-out}@keyframes wpknock{0%,100%{transform:rotate(0)}15%{transform:rotate(5deg)}30%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}70%{transform:rotate(-2deg)}}.wp.open .wp-in{animation:none;transform:rotate(-38deg) translateY(1px)}.wp.open{pointer-events:none}.wp.open .wp-x{display:none}.wr-hole{opacity:0;pointer-events:none;transition:opacity .5s .35s;cursor:pointer;outline:none}.wr-hole.show{opacity:1;pointer-events:auto}.wr-hole .wr-ring{animation:wrring 1.6s ease-out infinite;transform-box:fill-box;transform-origin:center}@keyframes wrring{0%{opacity:.9;transform:scale(.5)}100%{opacity:0;transform:scale(1.3)}}.wr-hole:focus-visible ellipse:first-child{stroke:#2f6fb0;stroke-width:2}.wr-ov{position:fixed;inset:0;z-index:2000;overflow:hidden;pointer-events:all}.wr-ov .wr-c{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:conic-gradient(from 0deg,#000,#3b1d6e,#000,#7a3fb0,#000,#3b1d6e,#000);transform:scale(1) rotate(0);transition:transform 1.5s cubic-bezier(.6,0,.9,.5)}.wr-ov.go .wr-c{transform:scale(180) rotate(540deg)}.wr-ov .wr-t{position:absolute;left:0;right:0;top:42%;text-align:center;color:#fff;font:700 20px "Special Elite","Courier New",monospace;opacity:0;transition:opacity .6s .5s}.wr-ov.go .wr-t{opacity:1}.wr-ov.fade{opacity:0;transition:opacity .5s}'; document.head.appendChild(wst); }
    var wp = el.querySelector('.wp'), wh = el.querySelector('.wr-hole'), wrBusy = false, calmW = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (wp && wh) {
      var knock = function () { if (wrBusy) { return; } wrBusy = true; wp.classList.add('knock');
        setTimeout(function () { wp.classList.remove('knock'); wp.classList.add('open'); wh.classList.add('show'); setTimeout(function () { wh.tabIndex = 0; if (wh.focus) { wh.focus({ preventScroll: true }); } }, 600); }, calmW ? 30 : 650); };
      wp.addEventListener('click', knock); wp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knock(); } });
      var fall = function () {
        if (wh.getAttribute('data-f')) { return; } wh.setAttribute('data-f', '1'); var r = wh.getBoundingClientRect(), go = function () { try { sessionStorage.setItem('sam-tv', '1'); } catch (e) { } location.hash = 'rabbithole'; };
        if (calmW) { setTimeout(go, 200); return; }
        var ov = document.createElement('div'); ov.className = 'wr-ov'; ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<div class="wr-c" style="left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px"></div><div class="wr-t">Down the rabbit hole&hellip;</div>'; document.body.appendChild(ov);
        requestAnimationFrame(function () { requestAnimationFrame(function () { ov.classList.add('go'); }); });
        setTimeout(go, 1650); window.addEventListener('hashchange', function () { setTimeout(function () { ov.classList.add('fade'); setTimeout(function () { ov.remove(); }, 600); }, 150); }, { once: true });
      };
      wh.addEventListener('click', fall); wh.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fall(); } });
    }
    var busy = false;
    el.querySelectorAll('a.sil').forEach(function (s) {
      s.addEventListener('click', function (e) {
        e.preventDefault(); if (busy) { return; } busy = true; s.classList.add('hit');
        var t = s.querySelector('.lock-t'); if (t) { t.textContent = 'EXTRACT'; }
        var svg = el.querySelector('.lineup svg'), go = function () { dropOff(function () { location.hash = 'blog'; }); };
        if (!svg || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) { setTimeout(go, 900); return; }
        extract(svg, s, go);
      });
    });
    var F = el.querySelector('.fold');
    if (F) {
      var pgs = Array.prototype.slice.call(F.querySelectorAll('.pg')), cur = 0, cover = F.querySelector('.fold-cover'), calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
      var paint = function () { pgs.forEach(function (p, i) { p.classList.toggle('flipped', i < cur); p.style.zIndex = i < cur ? i : pgs.length - i; p.setAttribute('aria-hidden', i === cur ? 'false' : 'true'); p.inert = i !== cur; }); };
      var go = function (d) { var n = Math.max(0, Math.min(pgs.length - 1, cur + d)); if (n !== cur) { cur = n; paint(); } };
      var open = function () { if (F.classList.contains('open')) { return; } F.classList.add('open'); setTimeout(function () { cover.hidden = true; }, calm ? 0 : 1000); };
      paint(); if (calm) { F.classList.add('calm'); }
      cover.addEventListener('click', open);
      if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); setTimeout(open, calm ? 0 : 700); } }, { threshold: .5 }); io.observe(F); } else { open(); }
      F.querySelectorAll('.pg-b').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); go(+b.dataset.d); }); });
      F.querySelector('.fold-body').addEventListener('click', function (e) { if (e.target.closest('a,button,summary,details,input,.sp-stack')) { return; } go(1); });
      F.addEventListener('keydown', function (e) { if (e.target.closest('input,textarea')) { return; } if (e.key === 'ArrowRight') { go(1); } else if (e.key === 'ArrowLeft') { go(-1); } });
      var st = F.querySelector('.sp-stack');
      if (st) {
        var cards = Array.prototype.slice.call(st.querySelectorAll('.sp')), n = cards.length, pos = cards.map(function (c, i) { return i; });
        var cyc = function () { cards.forEach(function (c, i) { var was = pos[i]; pos[i] = (was - 1 + n) % n; c.style.setProperty('--p', pos[i]); c.tabIndex = pos[i] === 0 ? 0 : -1; if (was === 0) { c.classList.remove('fly'); void c.offsetWidth; c.classList.add('fly'); } }); };
        st.addEventListener('click', function (e) { if (e.target.closest('a')) { return; } cyc(); });
        st.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cyc(); } });
      }
    }
    el.querySelectorAll('[data-award]').forEach(function (l) { l.addEventListener('click', function (e) { e.preventDefault(); modal(el); }); });
  }
  root.AboutPage = { html: html, mount: mount };
})(window);
