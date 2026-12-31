/* News pictures matched to the story. Each kind is a hand-drawn halftone vignette (320 x 200) in the same ink-and-paper
   style as the gazette. NewsFigs.pick(story) reads the headline and summary and returns the kind that fits;
   alt-adult.js falls back to the section picture when nothing matches. */
(function (root) {
  'use strict';
  var D = '#d9d0b6', L = '#e7dfc8';
  function waves(n, y, x0, x1) { var d = 'M' + x0 + ' ' + y, x = x0; while (x < x1) { d += 'c10-7 20 7 30 0'; x += 30; } return '<path d="' + d + '" ' + n + '/>'; }
  var K = {
    tanker: function (f, n, id, ink) {
      return '<circle cx="246" cy="52" r="26" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="246" cy="52" r="26" fill="url(#' + id + 'b)" opacity=".3"/>' +
        '<path d="M26 134H294L270 166H50Z" fill="' + ink + '"/><g ' + n + '><rect x="226" y="92" width="48" height="42" fill="' + L + '"/><rect x="244" y="72" width="14" height="20" fill="' + ink + '"/><path d="M234 104h32M234 114h32"/>' +
        '<rect x="62" y="116" width="34" height="18" rx="8" fill="' + D + '"/><rect x="100" y="116" width="34" height="18" rx="8" fill="' + D + '"/><rect x="138" y="116" width="34" height="18" rx="8" fill="' + D + '"/><rect x="176" y="116" width="34" height="18" rx="8" fill="' + D + '"/></g>' +
        '<path d="M150 116c-14-12-4-26 3-36 2 12 12 14 9 28 9-7 8-19 5-25 12 12 14 26-3 33z" fill="' + ink + '"/><g ' + n + '><path d="M154 72c-8-10 6-18 12-26M170 68c8-8 20-10 30-22"/></g>' + waves(n, 172, 14, 310) + waves(n, 184, 0, 320);
    },
    carrier: function (f, n, id, ink) {
      var pl = ''; [60, 92, 124, 156].forEach(function (x) { pl += '<path d="M' + x + ' 117l12-6 12 6-12 3zM' + (x + 12) + ' 111v-8" fill="' + ink + '" stroke="' + ink + '" stroke-width="1.5"/>'; });
      return '<circle cx="70" cy="50" r="22" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><g ' + n + '><path d="M16 124H304L290 142H34Z" fill="' + D + '"/><path d="M42 142H284L262 164H62Z" fill="' + ink + '"/><rect x="226" y="92" width="26" height="32" fill="' + L + '"/><path d="M239 92V70M228 78h22M232 92h14M50 132h120" /></g>' + pl + waves(n, 172, 6, 316) + waves(n, 186, 0, 320);
    },
    missile: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M30 170C80 140 120 110 170 90" stroke-dasharray="3 7"/></g><g transform="translate(176 84) rotate(-28)"><path d="M-70 -9H40q24 0 34 9-10 9-34 9H-70z" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><path d="M40 -9q24 0 34 9-10 9-34 9z" fill="' + ink + '"/><path d="M-70 -9l-22-22 8 22 0 18-8 22 22-22z" fill="' + ink + '"/><path d="M-70 -6c-20-2-34 6-44 6 10 0 24 8 44 6z" fill="' + ink + '"/></g>' +
        '<g ' + n + '><circle cx="244" cy="152" r="34"/><circle cx="244" cy="152" r="20"/><circle cx="244" cy="152" r="6" fill="' + ink + '"/><path d="M244 108v90M200 152h88"/></g>';
    },
    atom: function (f, n, id, ink) {
      return '<g ' + n + '><ellipse cx="160" cy="100" rx="92" ry="30"/><ellipse cx="160" cy="100" rx="92" ry="30" transform="rotate(60 160 100)"/><ellipse cx="160" cy="100" rx="92" ry="30" transform="rotate(-60 160 100)"/></g><circle cx="160" cy="100" r="16" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="160" cy="100" r="16" fill="url(#' + id + 'b)" opacity=".5"/><g ' + f + '><circle cx="252" cy="100" r="7"/><circle cx="114" cy="21" r="7"/><circle cx="114" cy="179" r="7"/></g>';
    },
    oil: function (f, n, id, ink) {
      return '<circle cx="256" cy="46" r="24" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><path d="M0 164H320V200H0Z" fill="' + ink + '" opacity=".85"/><g ' + n + '><path d="M60 164L96 96 132 164M78 134h36"/><path d="M52 92L168 76" stroke-width="6"/><path d="M168 76l16 6-6 20-16-6z" fill="' + D + '"/><circle cx="96" cy="94" r="8" fill="' + D + '"/><path d="M96 102V96"/><circle cx="58" cy="94" r="12" fill="' + D + '"/><rect x="226" y="118" width="44" height="46" rx="6" fill="' + D + '"/><path d="M226 130h44M226 152h44"/><rect x="274" y="128" width="30" height="36" rx="5" fill="' + L + '"/></g><path d="M178 102c10 14 14 22 14 30a14 14 0 0 1-28 0c0-8 4-16 14-30z" fill="' + ink + '"/>';
    },
    coin: function (f, n, id, ink) {
      return '<g ' + n + '><ellipse cx="70" cy="160" rx="38" ry="12" fill="' + D + '"/><path d="M32 160v-14c0 6 17 12 38 12s38-6 38-12v14" fill="' + D + '"/><ellipse cx="70" cy="146" rx="38" ry="12" fill="' + D + '"/><path d="M32 146v-14c0 6 17 12 38 12s38-6 38-12v14" fill="' + D + '"/><ellipse cx="70" cy="132" rx="38" ry="12" fill="' + L + '"/><circle cx="196" cy="98" r="70" fill="' + D + '"/><circle cx="196" cy="98" r="56"/></g><circle cx="196" cy="98" r="70" fill="url(#' + id + 'b)" opacity=".25"/><text x="196" y="132" font-family="Georgia,serif" font-weight="700" font-size="92" text-anchor="middle" fill="' + ink + '">&#8383;</text><g ' + n + '><path d="M262 54l16-16 16 16M278 38v40"/></g>';
    },
    chip: function (f, n, id, ink) {
      var pins = '';[0, 1, 2, 3, 4, 5, 6].forEach(function (i) { var p = 108 + i * 16; pins += '<rect x="' + p + '" y="36" width="8" height="16"/><rect x="' + p + '" y="148" width="8" height="16"/><rect x="76" y="' + (p - 22) + '" width="16" height="8"/><rect x="228" y="' + (p - 22) + '" width="16" height="8"/>'; });
      return '<g ' + f + '>' + pins + '</g><rect x="92" y="52" width="136" height="96" rx="6" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><rect x="92" y="52" width="136" height="96" rx="6" fill="url(#' + id + 'b)" opacity=".25"/><rect x="118" y="72" width="84" height="56" fill="' + ink + '"/><g stroke="' + L + '" stroke-width="2" fill="none"><path d="M130 84h60M130 100h60M130 116h60M146 76v48M174 76v48"/></g><g ' + n + ' stroke-width="1.4"><path d="M20 80h56M20 120h56M244 80h56M244 120h56M60 40v-24h60M260 160v24h-60"/></g>';
    },
    ai: function (f, n, id, ink) {
      var xs = [70, 160, 250], rows = [[50, 100, 150], [34, 76, 124, 166], [60, 100, 140]], lines = '', dots = '';
      for (var a = 0; a < 2; a++) { rows[a].forEach(function (y1) { rows[a + 1].forEach(function (y2) { lines += '<path d="M' + xs[a] + ' ' + y1 + 'L' + xs[a + 1] + ' ' + y2 + '"/>'; }); }); }
      for (var c = 0; c < 3; c++) { rows[c].forEach(function (y, i) { dots += '<circle cx="' + xs[c] + '" cy="' + y + '" r="11" fill="' + ((i + c) % 2 ? ink : D) + '" stroke="' + ink + '" stroke-width="2"/>'; }); }
      return '<g ' + n + ' stroke-width="1.2">' + lines + '</g>' + dots + '<g ' + n + '><path d="M262 22l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="' + ink + '"/></g>';
    },
    dna: function (f, n, id, ink) {
      var a = '', b = '', r = '';
      for (var i = 0; i <= 40; i++) { var t = i / 40, x = 30 + t * 260, y1 = 100 + Math.sin(t * 12) * 50, y2 = 100 - Math.sin(t * 12) * 50; a += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y1.toFixed(1); b += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y2.toFixed(1); if (i % 2 === 0 && i < 40) { r += '<path d="M' + x.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke-width="1.6"/>'; } }
      return '<g ' + n + '>' + r + '</g><path d="' + a + '" ' + n + ' stroke-width="5"/><path d="' + b + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-dasharray="1 0" opacity=".55"/><circle cx="40" cy="40" r="14" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="286" cy="164" r="12" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/>';
    },
    lock: function (f, n, id, ink) {
      var dg = ''; for (var i = 0; i < 16; i++) { dg += '<text x="' + (12 + (i % 4) * 18 + (i > 7 ? 214 : 0)) + '" y="' + (30 + Math.floor((i % 8) / 4) * 40 + (i % 4) * 6) + '" font-family="monospace" font-size="14" fill="' + ink + '" opacity=".6">' + ((i * 7) % 2) + '</text>'; }
      return dg + '<g ' + n + '><path d="M122 92V70a38 38 0 0 1 76 0v22" stroke-width="9"/><rect x="100" y="90" width="120" height="86" rx="10" fill="' + D + '"/></g><rect x="100" y="90" width="120" height="86" rx="10" fill="url(#' + id + 'b)" opacity=".28"/><circle cx="160" cy="124" r="11" fill="' + ink + '"/><path d="M155 128h10l4 24h-18z" fill="' + ink + '"/>';
    },
    rocket: function (f, n, id, ink) {
      var st = '';[[30, 30], [70, 80], [250, 28], [290, 90], [210, 170], [40, 150], [120, 22]].forEach(function (p) { st += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="' + ink + '"/>'; });
      return st + '<circle cx="250" cy="150" r="30" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="240" cy="144" r="6" fill="url(#' + id + 'b)"/><circle cx="260" cy="162" r="4" fill="url(#' + id + 'b)"/><g transform="translate(150 98) rotate(38)"><path d="M0 -62c18 14 24 36 24 70H-24c0-34 6-56 24-70z" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="0" cy="-16" r="9" fill="' + L + '" stroke="' + ink + '" stroke-width="2"/><path d="M-24 8l-18 26 18-6zM24 8l18 26-18-6z" fill="' + ink + '"/><path d="M-12 8h24l-4 18h-16z" fill="' + ink + '"/><path d="M-10 28c-4 24 4 40 10 52 6-12 14-28 10-52z" fill="' + ink + '" opacity=".8"/></g>';
    },
    storm: function (f, n, id, ink) {
      var rain = '';[60, 90, 120, 200, 230, 260].forEach(function (x, i) { rain += '<path d="M' + x + ' ' + (120 + (i % 2) * 10) + 'l-8 24"/>'; });
      return '<g ' + n + '><path d="M80 110a30 30 0 0 1 8-58 44 44 0 0 1 84-8 36 36 0 0 1 58 20 28 28 0 0 1-2 46z" fill="' + D + '"/>' + rain + '</g><path d="M80 110a30 30 0 0 1 8-58 44 44 0 0 1 84-8 36 36 0 0 1 58 20 28 28 0 0 1-2 46z" fill="url(#' + id + 'b)" opacity=".35"/><path d="M168 96l-22 36h18l-10 40 36-50h-20l14-26z" fill="' + ink + '"/>' + waves(n, 178, 8, 312);
    },
    gavel: function (f, n, id, ink) {
      return '<g ' + n + '><rect x="28" y="152" width="140" height="22" rx="4" fill="' + D + '"/><ellipse cx="98" cy="152" rx="46" ry="9" fill="' + L + '"/></g><g transform="translate(96 82) rotate(-32)"><rect x="-56" y="-18" width="112" height="36" rx="8" fill="' + ink + '"/><rect x="-40" y="-18" width="8" height="36" fill="' + D + '"/><rect x="32" y="-18" width="8" height="36" fill="' + D + '"/><rect x="-6" y="18" width="12" height="86" rx="4" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/></g><g ' + n + '><path d="M244 40v110M214 150h60M244 52h-50M244 52h50M194 52l-18 42h36zM294 52l-18 42h36z" fill="none"/><path d="M176 94a18 8 0 0 0 36 0zM276 94a18 8 0 0 0 36 0z" fill="' + D + '"/></g>';
    },
    ballot: function (f, n, id, ink) {
      return '<g ' + n + '><rect x="92" y="96" width="136" height="84" rx="6" fill="' + D + '"/><rect x="118" y="96" width="84" height="10" fill="' + ink + '"/><path d="M104 130h112"/></g><rect x="92" y="96" width="136" height="84" rx="6" fill="url(#' + id + 'b)" opacity=".28"/><g transform="rotate(-8 160 70)"><rect x="124" y="20" width="72" height="84" fill="' + L + '" stroke="' + ink + '" stroke-width="2"/><path d="M136 40h16M136 60h16M136 80h16" stroke="' + ink + '" stroke-width="2"/><path d="M160 38h24M160 58h24M160 78h24" stroke="' + ink + '" stroke-width="2"/><path d="M134 38l4 5 8-10" fill="none" stroke="' + ink + '" stroke-width="3"/></g><g ' + f + '><path d="M40 40l4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z"/><path d="M276 150l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/></g>';
    },
    shield: function (f, n, id, ink) {
      return '<path d="M160 20l70 24v54c0 36-30 62-70 82-40-20-70-46-70-82V44z" fill="' + D + '" stroke="' + ink + '" stroke-width="3"/><path d="M160 20l70 24v54c0 36-30 62-70 82z" fill="url(#' + id + 'b)" opacity=".3"/><path d="M160 66l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="' + ink + '"/><g ' + n + '><path d="M46 100c-6 28 6 54 26 70M274 100c6 28-6 54-26 70"/><path d="M44 120l12-4M46 140l12-6M50 158l12-8M276 120l-12-4M274 140l-12-6M270 158l-12-8"/></g>';
    },
    film: function (f, n, id, ink) {
      var st = ''; for (var i = 0; i < 6; i++) { st += '<path d="M' + (28 + i * 22) + ' 80l16-24 12 0-16 24z" fill="' + (i % 2 ? ink : L) + '" stroke="' + ink + '" stroke-width="1.5"/>'; }
      return '<g ' + n + '><rect x="26" y="80" width="150" height="86" fill="' + D + '"/><rect x="26" y="56" width="150" height="24" fill="' + L + '"/><path d="M40 108h60M40 126h90M40 144h40"/></g>' + st + '<g ' + n + '><circle cx="244" cy="110" r="52" fill="' + D + '"/><circle cx="244" cy="110" r="12"/></g><g ' + f + '><circle cx="244" cy="76" r="9"/><circle cx="244" cy="144" r="9"/><circle cx="210" cy="110" r="9"/><circle cx="278" cy="110" r="9"/></g><path d="M254 30l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="' + ink + '"/>';
    },
    mic: function (f, n, id, ink) {
      return '<path d="M160 10L40 190H280Z" fill="url(#' + id + 'b)" opacity=".16"/><g ' + n + '><rect x="132" y="38" width="56" height="86" rx="28" fill="' + D + '"/><path d="M132 70h56M132 86h56M132 102h56"/><path d="M112 98c0 34 20 52 48 52s48-18 48-52M160 150v26M130 176h60"/></g><rect x="132" y="38" width="56" height="86" rx="28" fill="url(#' + id + 'b)" opacity=".3"/><g ' + f + '><ellipse cx="60" cy="140" rx="10" ry="7"/><path d="M68 138V96l30-8v40" fill="none" stroke="' + ink + '" stroke-width="4"/><ellipse cx="262" cy="110" rx="9" ry="6"/><path d="M269 108V72" stroke="' + ink + '" stroke-width="4"/></g>';
    },
    balloons: function (f, n, id, ink) {
      var b = '';[[80, 78, D], [130, 56, L], [186, 70, D], [236, 90, L]].forEach(function (p, i) { b += '<g ' + n + '><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="26" ry="32" fill="' + p[2] + '"/><path d="M' + p[0] + ' ' + (p[1] + 32) + 'c-6 30 10 50 0 74"/></g><ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="26" ry="32" fill="url(#' + id + 'b)" opacity="' + (i % 2 ? .12 : .3) + '"/>'; });
      return b + '<g ' + n + '><path d="M20 176H300"/><path d="M60 176v-26h200v26"/><path d="M60 150l200 0"/></g><g ' + f + '><path d="M34 30l6 4-6 4zM284 40l6 4-6 4zM156 18l6 4-6 4z"/></g>';
    },
    luggage: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M8 170H312"/><rect x="8" y="150" width="304" height="20" fill="' + D + '"/><path d="M30 150v20M70 150v20M110 150v20M150 150v20M190 150v20M230 150v20M270 150v20"/><path d="M62 150V58a30 30 0 0 1 30-30h136a30 30 0 0 1 30 30v92" stroke-width="3"/></g><g ' + n + '><rect x="108" y="86" width="104" height="64" rx="8" fill="' + D + '"/><path d="M136 86v-12h48v12M108 114h104M136 86v64M184 86v64"/></g><rect x="108" y="86" width="104" height="64" rx="8" fill="url(#' + id + 'b)" opacity=".3"/><g ' + n + ' stroke-width="1.4"><circle cx="246" cy="66" r="14"/><path d="M256 76l14 14"/></g>';
    },
    cruise: function (f, n, id, ink) {
      var po = ''; for (var i = 0; i < 12; i++) { po += '<circle cx="' + (60 + i * 17) + '" cy="136" r="3.4" fill="' + ink + '"/>'; }
      return '<circle cx="60" cy="48" r="22" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><g ' + n + '><path d="M30 126H292L270 164H52Z" fill="' + D + '"/><rect x="62" y="98" width="190" height="28" fill="' + L + '"/><rect x="82" y="72" width="140" height="26" fill="' + D + '"/><rect x="108" y="50" width="86" height="22" fill="' + L + '"/><rect x="172" y="30" width="18" height="22" fill="' + ink + '"/><path d="M70 110h174M92 84h124"/></g>' + po + waves(n, 176, 4, 316) + waves(n, 189, 0, 320);
    },
    train: function (f, n, id, ink) {
      return '<path d="M0 120L60 60 110 110 160 40 230 120 280 70 320 110V150H0Z" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><path d="M0 120L60 60 110 110 160 40 230 120 280 70 320 110V150H0Z" fill="url(#' + id + 'b)" opacity=".28"/><g ' + n + '><rect x="40" y="96" width="170" height="54" rx="6" fill="' + L + '"/><rect x="40" y="96" width="94" height="54" rx="6" fill="' + D + '"/><path d="M134 96V150M60 108h14v16H60zM84 108h14v16H84zM108 108h14v16h-14z"/><rect x="146" y="106" width="22" height="22"/><rect x="176" y="106" width="22" height="22"/><path d="M210 112l34-4v42h-34" fill="' + D + '"/></g><g ' + f + '><circle cx="66" cy="156" r="10"/><circle cx="106" cy="156" r="10"/><circle cx="170" cy="156" r="10"/><circle cx="226" cy="156" r="10"/></g><g ' + n + '><path d="M0 170H320M0 180H320"/></g>';
    },
    school: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M40 160l120-22 120 22v-82L160 100 40 78z" fill="' + D + '"/><path d="M160 100v60"/></g><path d="M160 20l110 44-110 44L50 64z" fill="' + ink + '"/><path d="M110 88v34c0 14 100 14 100 0V88" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><path d="M270 64v54" stroke="' + ink + '" stroke-width="3"/><circle cx="270" cy="124" r="7" fill="' + ink + '"/>';
    },
    trophy: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M110 36h100v48a50 50 0 0 1-100 0z" fill="' + D + '"/><path d="M110 50H78c0 34 14 48 36 52M210 50h32c0 34-14 48-36 52"/><path d="M160 134v24M120 176h80M132 158h56v18h-56z" fill="' + D + '"/></g><path d="M110 36h100v48a50 50 0 0 1-100 0z" fill="url(#' + id + 'b)" opacity=".3"/><path d="M160 58l8 17 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="' + ink + '"/><g ' + f + '><circle cx="44" cy="40" r="4"/><circle cx="280" cy="150" r="4"/><circle cx="270" cy="30" r="3"/><circle cx="52" cy="150" r="3"/></g>';
    },
    bank: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M30 80L160 24 290 80z" fill="' + D + '"/><rect x="40" y="152" width="240" height="22" fill="' + D + '"/><rect x="50" y="130" width="220" height="22" fill="' + L + '"/><path d="M66 92V130M106 92V130M146 92V130M186 92V130M226 92V130M262 92V130" stroke-width="6"/><circle cx="160" cy="62" r="12"/></g><path d="M30 80L160 24 290 80z" fill="url(#' + id + 'b)" opacity=".3"/><text x="160" y="72" font-family="Georgia,serif" font-weight="700" font-size="22" text-anchor="middle" fill="' + ink + '">$</text><g ' + n + '><path d="M240 40l16-16 16 16M256 24v34"/></g>';
    },
    files: function (f, n, id, ink) {
      var bars = '';[0, 1, 2, 3, 4].forEach(function (i) { bars += '<rect x="' + (86 + (i % 2) * 20) + '" y="' + (54 + i * 18) + '" width="' + (80 - (i % 3) * 14) + '" height="9" fill="' + ink + '"/>'; });
      return '<g ' + n + '><rect x="60" y="30" width="150" height="150" fill="' + L + '" transform="rotate(-6 135 105)"/><rect x="76" y="22" width="150" height="150" fill="' + D + '"/><path d="M92 36h80" stroke-width="3"/></g>' + bars + '<g ' + n + ' stroke-width="4"><circle cx="246" cy="118" r="34" fill="' + L + '" opacity=".85"/><path d="M270 142l28 28"/></g><text x="246" y="126" font-family="Georgia,serif" font-weight="700" font-size="22" text-anchor="middle" fill="' + ink + '">FILES</text>';
    },
    phone: function (f, n, id, ink) {
      var ic = ''; for (var i = 0; i < 9; i++) { ic += '<rect x="' + (126 + (i % 3) * 24) + '" y="' + (58 + Math.floor(i / 3) * 24) + '" width="16" height="16" rx="4" fill="' + (i % 2 ? ink : D) + '" stroke="' + ink + '" stroke-width="1.5"/>'; }
      return '<g ' + n + '><rect x="108" y="22" width="104" height="160" rx="16" fill="' + L + '"/><rect x="118" y="38" width="84" height="120" rx="4" fill="' + D + '"/><circle cx="160" cy="170" r="5"/></g>' + ic + '<g ' + n + '><rect x="198" y="114" width="52" height="42" rx="6" fill="' + D + '"/><path d="M208 114v-12a16 16 0 0 1 32 0v12"/></g><circle cx="224" cy="134" r="5" fill="' + ink + '"/><g ' + n + ' stroke-width="1.4"><path d="M60 80c-10 10-10 26 0 36M48 70c-16 16-16 38 0 56M268 70c16 16 16 38 0 56"/></g>';
    },
    resort: function (f, n, id, ink) {
      return '<circle cx="250" cy="52" r="28" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><circle cx="250" cy="52" r="28" fill="url(#' + id + 'b)" opacity=".3"/><path d="M0 150Q80 130 160 150T320 148V200H0Z" fill="' + D + '" stroke="' + ink + '" stroke-width="2"/><g ' + n + '><path d="M110 156L128 60"/><path d="M60 78c20-34 70-34 90 0z" fill="' + D + '"/><path d="M84 78c4-26 22-40 40-44M104 78c-2-22 4-34 14-44M132 78c-2-24-10-34-12-44"/></g><path d="M60 78c20-34 70-34 90 0z" fill="url(#' + id + 'b)" opacity=".3"/><g ' + n + '><path d="M236 156c-2-40 6-70 20-90"/><path d="M256 66c-20-4-34 4-44 18M256 66c14-14 32-14 46-2M256 66c-8-16-4-30 4-38M256 66c20 2 34 12 40 28"/></g>' + waves(n, 178, 6, 316);
    },
    passport: function (f, n, id, ink) {
      return '<g ' + n + '><rect x="86" y="24" width="148" height="152" rx="10" fill="' + D + '" transform="rotate(-4 160 100)"/></g><g transform="rotate(-4 160 100)"><rect x="86" y="24" width="148" height="152" rx="10" fill="url(#' + id + 'b)" opacity=".3"/><g fill="none" stroke="' + ink + '" stroke-width="2"><circle cx="160" cy="84" r="30"/><ellipse cx="160" cy="84" rx="14" ry="30"/><path d="M130 84h60M136 66h48M136 102h48"/></g><text x="160" y="146" font-family="Georgia,serif" font-weight="700" font-size="17" text-anchor="middle" fill="' + ink + '" letter-spacing="3">PASSPORT</text></g><g transform="rotate(14 250 150)" fill="none" stroke="' + ink + '" stroke-width="3"><circle cx="250" cy="150" r="30"/><circle cx="250" cy="150" r="24" stroke-width="1.5"/><path d="M232 150h36M240 140h20M240 160h20"/></g>';
    },
    tv: function (f, n, id, ink) {
      return '<g ' + n + '><path d="M120 44L160 16M200 44L160 16"/><rect x="50" y="44" width="220" height="130" rx="14" fill="' + D + '"/><rect x="66" y="58" width="150" height="102" rx="8" fill="' + L + '"/><circle cx="244" cy="82" r="8"/><circle cx="244" cy="110" r="8"/><path d="M232 138h24"/></g><path d="M116 84l56 25-56 25z" fill="' + ink + '"/><rect x="66" y="58" width="150" height="102" rx="8" fill="url(#' + id + 'b)" opacity=".22"/>';
    }
  };
  var RULES = [
    ['tanker', /tanker|hormuz|cargo ship|shipping lane|supertanker|freighter/],
    ['carrier', /carrier|aircraft carrier|navy|naval|warship|destroyer|submarine|fleet|uss /],
    ['missile', /missile|airstrike|air strike|drone strike|rocket attack|bombing|bombs|shelling|ballistic/],
    ['atom', /nuclear|atomic|uranium|reactor|fusion|fission/],
    ['oil', /\boil\b|crude|brent|opec|gasoline|diesel|refiner|pipeline|natural gas|\blng\b/],
    ['coin', /bitcoin|crypto|ethereum|stablecoin|token|\bgold\b|silver price/],
    ['chip', /chip|semiconductor|nvidia|\bgpu|processor|tsmc|intel\b|export control/],
    ['finance', /s&p|stocks?\b|\bdow\b|nasdaq|wall street|shares|rally|sell-off|selloff|stock market/],
    ['lock', /hack|cyber|breach|ransom|malware|phishing|data leak|security flaw|incident-response|encryption/],
    ['phone', /children|kids|privacy|smartphone|iphone|app store|social media|tiktok|instagram|youtube|data collection|tracking/],
    ['ai', /\bai\b|a\.i\.|artificial intelligence|chatbot|openai|anthropic|machine learning|large language|algorithm|robot/],
    ['dna', /biolog|\bdna\b|genom|gene |vaccine|drug|pharma|clinical|cancer|disease|virus|outbreak|medical|hospital|health/],
    ['rocket', /rocket|nasa|spacex|orbit|satellite|moon landing|astronaut|space station|launch pad|telescope|asteroid|comet|meteor|eclipse/],
    ['storm', /hurricane|tornado|storm|blizzard|flood|wildfire|earthquake|tsunami|heat wave|drought|weather|cyclone|typhoon|snowstorm/],
    ['files', /epstein|files|documents|records released|leak|declassif|subpoena|transcript|memo/],
    ['gavel', /court|judge|justice department|\bdoj\b|\bfbi\b|indict|charged|lawsuit|settlement|\bftc\b|prosecut|trial|verdict|sentenc|supreme|attorney general|veto|override|sues/],
    ['ballot', /election|ballot|voters|primary|poll|campaign|midterm|referendum/],
    ['shield', /oath|pentagon|hegseth|troops|soldier|army|marines|veteran|military|clearance|national guard|defense secretary/],
    ['film', /box office|opening weekend|movie|film|hollywood|actor|actress|oscar|director|trailer|sequel|marvel|avengers|dune/],
    ['mic', /album|singer|concert|tour|grammy|song|rapper|band|music|taylor swift|beyonc|dolly parton/],
    ['balloons', /parade|festival|grand marshal|celebrat|holiday|christmas|new year|carnival|fireworks|wedding|birthday/],
    ['tv', /tv show|series|streaming|netflix|season finale|sitcom|reality show|network|\bhbo\b/],
    ['trophy', /champion|nfl|nba|mlb|nhl|super bowl|world cup|olympic|playoff|title game|tournament|sports/],
    ['school', /school|student|teacher|college|university|education|campus|tuition|graduat/],
    ['travel', /airline|flights?\b|boeing|airbus|\bfaa\b|airfare|flying|airlines/],
    ['luggage', /\btsa\b|airport security|checked bag|baggage|luggage|carry-on|suitcase|customs|smuggl|seized|screening/],
    ['cruise', /cruise|ferry|\bship\b|carnival cruise|royal caribbean|norwegian/],
    ['train', /train|railway|rail |amtrak|subway|metro|high-speed|locomotive/],
    ['passport', /passport|visa|border|immigration|migrant|asylum|travel ban/],
    ['resort', /resort|vacation|beach|hotel|tourism|tourist|island|all-inclusive|honeymoon/],
    ['bank', /federal reserve|\bfed\b|interest rate|inflation|jobs report|unemployment|economy|recession|tariff|treasury|debt|deficit|budget|tax|bank|mortgage|housing/]
  ];
  function pick(s) {
    var t = String(s.title || '').toLowerCase(), a = t + ' ' + String(s.summary || '').toLowerCase(), i;
    for (i = 0; i < RULES.length; i++) { if (RULES[i][1].test(t)) { return RULES[i][0]; } }
    for (i = 0; i < RULES.length; i++) { if (RULES[i][1].test(a)) { return RULES[i][0]; } }
    return null;
  }
  root.NewsFigs = { kinds: K, pick: pick, rules: RULES };
})(window);
