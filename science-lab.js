/* Science Lab: a compact disc on the Science & Technology Learn page (#sciencelab) with two games.
   1) Chem Lab: pick up to three real household chemicals, mix them in a glass box and see the result with its science signs and hazard sign.
   2) Robot Rescue: build a robot from parts, then test whether it can rescue a cat from a fire. */
(function (root) {
  'use strict';
  var INK = '#1b1f33';
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Science Lab', route: 'sciencelab', blurb: 'Three games: build a robot to rescue a cat, evolve a frog into a dragon, or run experiments with the periodic table, chemicals and materials: fire, electricity and water.', icon: '' });
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* ================= CHEM LAB DATA ================= */
  var CH = [
    { id: 'water', n: 'Water', f: 'H₂O', k: 'l', c: '#bfe4f5', d: 3 }, { id: 'vinegar', n: 'Vinegar', f: 'CH₃COOH (aq)', k: 'l', c: '#f1d9a6', d: 3 },
    { id: 'soda', n: 'Baking soda', f: 'NaHCO₃', k: 'p', c: '#f4f4f0', d: 0 }, { id: 'salt', n: 'Table salt', f: 'NaCl', k: 'p', c: '#dfe2e6', d: 0 },
    { id: 'oil', n: 'Cooking oil', f: 'fats & oils', k: 'l', c: '#f2d46b', d: 5 }, { id: 'lemon', n: 'Lemon juice', f: 'citric acid (aq)', k: 'l', c: '#fff29a', d: 3 },
    { id: 'peroxide', n: 'Hydrogen peroxide 3%', f: 'H₂O₂ (aq)', k: 'l', c: '#e3f2fa', d: 3 }, { id: 'yeast', n: 'Dry yeast', f: 'catalase enzyme', k: 'p', c: '#c9a36a', d: 0 },
    { id: 'soap', n: 'Dish soap', f: 'surfactant', k: 'l', c: '#8fe0c8', d: 2 }, { id: 'bleach', n: 'Household bleach', f: 'NaOCl (aq)', k: 'l', c: '#eaf6a8', d: 3 },
    { id: 'ammonia', n: 'Ammonia cleaner', f: 'NH₃ (aq)', k: 'l', c: '#d4e8ff', d: 3 }, { id: 'milk', n: 'Milk', f: 'water, fat, casein', k: 'l', c: '#fbf7ef', d: 3 },
    { id: 'alcohol', n: 'Rubbing alcohol', f: 'C₃H₈O', k: 'l', c: '#e6f0f7', d: 3 }, { id: 'cabbage', n: 'Red cabbage juice', f: 'anthocyanin indicator', k: 'l', c: '#8a45b0', d: 3 }];
  var BY = {}; CH.forEach(function (x) { BY[x.id] = x; });
  var SG = { gas: ['↑', 'Gas given off'], ppt: ['↓', 'Solid forms (precipitate)'], heat: ['Δ', 'Heat given off'], cold: ['❄', 'Gets colder'], col: ['◐', 'Color change'], lay: ['⇅', 'Separates into layers'], aq: ['(aq)', 'Dissolves in water'], mix: ['=', 'Just mixes'], none: ['✕', 'No reaction'], foam: ['☁', 'Foam forms'], emu: ['≈', 'Emulsion (droplets spread out)'] };
  function O(o) { return o; }
  var RULES = [
    { s: ['vinegar', 'soda'], o: O({ t: 'Fizzing carbon dioxide', w: 'The acid in vinegar reacts with baking soda and makes carbon dioxide gas, so the mixture bubbles and fizzes.', eq: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑', sc: 'An acid meets a base. The gas CO₂ is what makes the bubbles. The mixture also gets a little colder.', sg: ['gas', 'cold'], fx: 'gas', to: '#f3ead0', lv: 'ok' }) },
    { s: ['lemon', 'soda'], o: O({ t: 'Fizzing carbon dioxide', w: 'Citric acid in lemon juice reacts with baking soda and releases carbon dioxide gas.', eq: 'NaHCO₃ + C₆H₈O₇ → sodium citrate + H₂O + CO₂↑', sc: 'Another acid and base reaction. This is the same fizz in many drink tablets.', sg: ['gas', 'cold'], fx: 'gas', to: '#fff3b8', lv: 'ok' }) },
    { s: ['water', 'salt'], o: O({ t: 'Salt dissolves', w: 'Water pulls the salt crystals apart into tiny ions that spread through the liquid. It looks clear again.', eq: 'NaCl(s) → Na⁺(aq) + Cl⁻(aq)', sc: 'Dissolving is a physical change. You can get the salt back by letting the water evaporate.', sg: ['aq'], fx: 'dissolve', to: '#c9e8f5', lv: 'ok' }) },
    { s: ['water', 'soda'], o: O({ t: 'Baking soda dissolves', w: 'Baking soda dissolves in water and the mixture stays clear with a slightly cloudy start.', eq: 'NaHCO₃(s) → Na⁺(aq) + HCO₃⁻(aq)', sc: 'A physical change. The solution is mildly basic.', sg: ['aq'], fx: 'dissolve', to: '#d3ecf7', lv: 'ok' }) },
    { s: ['peroxide', 'yeast'], o: O({ t: 'Oxygen foam and heat', w: 'Yeast contains an enzyme called catalase that breaks hydrogen peroxide into water and oxygen very fast. The mixture bubbles and warms up.', eq: '2H₂O₂ → 2H₂O + O₂↑ (catalase speeds it up)', sc: 'A catalyst speeds up a reaction without being used up. The reaction gives off heat (exothermic).', sg: ['gas', 'heat'], fx: 'gas', to: '#e9d9b8', lv: 'ok' }) },
    { s: ['peroxide', 'yeast', 'soap'], o: O({ t: 'Foam fountain (elephant toothpaste)', w: 'The oxygen made by yeast and peroxide is trapped by the soap, so it shoots up as a huge warm foam.', eq: '2H₂O₂ → 2H₂O + O₂↑ (soap traps the gas)', sc: 'Catalyst plus surfactant. Oxygen bubbles are held in soap films, which makes foam. It is warm because the reaction is exothermic.', sg: ['gas', 'heat', 'foam'], fx: 'foam', to: '#ffe9b0', lv: 'ok' }) },
    { s: ['bleach', 'ammonia'], o: O({ t: 'Toxic chloramine gas', w: 'Bleach and ammonia react and give off toxic chloramine vapor that can burn the eyes, nose and lungs.', eq: 'NaOCl + NH₃ → NH₂Cl↑ (toxic) + NaOH', sc: 'Chlorine-containing cleaners release harmful gases when mixed with ammonia. Never mix cleaning products.', sg: ['gas'], fx: 'fumes', to: '#e8efb0', lv: 'danger', hz: 'toxic' }) },
    { s: ['bleach', 'vinegar'], o: O({ t: 'Toxic chlorine gas', w: 'Acids make bleach release chlorine gas, which is poisonous and irritates the lungs.', eq: 'NaOCl + 2H⁺ + Cl⁻ → Cl₂↑ + H₂O + Na⁺', sc: 'Bleach plus an acid frees chlorine gas. This is why you should never mix bleach with acidic cleaners.', sg: ['gas'], fx: 'fumes', to: '#e9f2a0', lv: 'danger', hz: 'toxic' }) },
    { s: ['bleach', 'lemon'], o: O({ t: 'Toxic chlorine gas', w: 'Lemon juice is acidic, and acids make bleach give off poisonous chlorine gas.', eq: 'NaOCl + 2H⁺ + Cl⁻ → Cl₂↑ + H₂O + Na⁺', sc: 'Bleach plus an acid frees chlorine gas. Never mix them.', sg: ['gas'], fx: 'fumes', to: '#eef5a0', lv: 'danger', hz: 'toxic' }) },
    { s: ['bleach', 'alcohol'], o: O({ t: 'Toxic fumes', w: 'Bleach and rubbing alcohol can form harmful chlorinated compounds such as chloroform, which are toxic to breathe.', eq: 'NaOCl + alcohol → chlorinated organic compounds↑ (toxic)', sc: 'Strong oxidizers like bleach react with alcohols. The products are harmful vapors.', sg: ['gas'], fx: 'fumes', to: '#e8efb8', lv: 'danger', hz: 'toxic' }) },
    { s: ['vinegar', 'peroxide'], o: O({ t: 'Corrosive peracetic acid', w: 'Hydrogen peroxide and vinegar can form peracetic acid, which can burn skin, eyes and lungs.', eq: 'H₂O₂ + CH₃COOH ⇌ CH₃CO₃H + H₂O', sc: 'A strong oxidizing acid forms. It is used in disinfectants by trained people, not as a home mix.', sg: ['col'], fx: 'mix', to: '#eaf3f7', lv: 'danger', hz: 'corrosive' }) },
    { s: ['bleach', 'peroxide'], o: O({ t: 'Oxygen gas and heat', w: 'Bleach breaks peroxide down quickly and releases oxygen gas with foaming, which can splash irritating liquid.', eq: 'NaOCl + H₂O₂ → NaCl + H₂O + O₂↑', sc: 'Two oxidizers react with each other. The reaction is strong enough to splash, so it is not a safe mix.', sg: ['gas', 'heat'], fx: 'foam', to: '#f1f7d0', lv: 'caution', hz: 'irritant' }) },
    { s: ['ammonia', 'vinegar'], o: O({ t: 'Neutralization makes a salt', w: 'The acid and the base cancel each other out and make a salt, ammonium acetate, plus a little warmth.', eq: 'NH₃ + CH₃COOH → CH₃COONH₄', sc: 'Neutralization: acid + base → salt. The mixture gets slightly warm. Ammonia fumes still smell strongly.', sg: ['heat'], fx: 'heat', to: '#f0e5cc', lv: 'caution', hz: 'irritant' }) },
    { s: ['ammonia', 'lemon'], o: O({ t: 'Neutralization makes a salt', w: 'The acid in lemon juice cancels the base ammonia and a salt forms. A little heat is released.', eq: 'NH₃ + C₆H₈O₇ → ammonium citrate', sc: 'Acid + base → salt. Ammonia fumes still irritate the nose, so keep air moving.', sg: ['heat'], fx: 'heat', to: '#fff2b0', lv: 'caution', hz: 'irritant' }) },
    { s: ['cabbage', 'vinegar'], o: O({ t: 'Indicator turns pink-red', w: 'Red cabbage juice changes color with acidity. Acids turn it pink or red.', eq: 'anthocyanin + H⁺ → red-pink form', sc: 'It is a natural pH indicator. Low pH (acid) gives red and pink.', sg: ['col'], fx: 'color', to: '#e0457d', lv: 'ok' }) },
    { s: ['cabbage', 'lemon'], o: O({ t: 'Indicator turns pink-red', w: 'Lemon juice is acidic, so the purple cabbage juice turns pink.', eq: 'anthocyanin + H⁺ → red-pink form', sc: 'Acids make anthocyanin pigments red and pink.', sg: ['col'], fx: 'color', to: '#ee5b8c', lv: 'ok' }) },
    { s: ['cabbage', 'soda'], o: O({ t: 'Indicator turns blue-green', w: 'Baking soda is a mild base, so the purple juice turns blue and teal.', eq: 'anthocyanin + OH⁻ → blue-green form', sc: 'Bases push the pigment toward blue and green.', sg: ['col'], fx: 'color', to: '#3d8fb4', lv: 'ok' }) },
    { s: ['cabbage', 'ammonia'], o: O({ t: 'Indicator turns green', w: 'Ammonia is a stronger base, so the juice turns green and then yellow-green.', eq: 'anthocyanin + OH⁻ → green form', sc: 'The higher the pH, the greener the pigment becomes.', sg: ['col'], fx: 'color', to: '#6fbf6a', lv: 'caution', hz: 'irritant' }) },
    { s: ['cabbage', 'bleach'], o: O({ t: 'Color is bleached away', w: 'Bleach destroys the pigment molecules, so the purple fades to pale yellow.', eq: 'pigment + NaOCl → colorless products', sc: 'Bleach is an oxidizer that breaks the bonds that give color.', sg: ['col'], fx: 'color', to: '#f2edb0', lv: 'caution', hz: 'irritant' }) },
    { s: ['cabbage', 'water'], o: O({ t: 'Stays purple', w: 'Water is neutral, so the juice stays purple. It is just more diluted.', eq: 'no chemical change', sc: 'Neutral pH (about 7) keeps the pigment purple.', sg: ['mix'], fx: 'color', to: '#b08ad0', lv: 'ok' }) },
    { s: ['milk', 'vinegar'], o: O({ t: 'Milk curdles', w: 'Acid makes the milk protein casein clump together into solid curds.', eq: 'casein (dissolved) + H⁺ → casein curds↓', sc: 'Acid changes the charge on protein molecules so they stick together. This is how cheese and paneer are made.', sg: ['ppt'], fx: 'curdle', to: '#f3ecd8', lv: 'ok' }) },
    { s: ['milk', 'lemon'], o: O({ t: 'Milk curdles', w: 'Lemon juice makes milk protein clump into curds and a thinner liquid called whey.', eq: 'casein (dissolved) + H⁺ → casein curds↓', sc: 'Acid causes proteins to coagulate.', sg: ['ppt'], fx: 'curdle', to: '#f6efd0', lv: 'ok' }) },
    { s: ['oil', 'soap'], o: O({ t: 'Soap breaks up oil', w: 'Soap molecules grab oil on one end and water on the other, so oil spreads out as tiny droplets.', eq: 'oil + surfactant → emulsion', sc: 'Surfactants let oil and water mix a little. This is how dish soap removes grease.', sg: ['emu'], fx: 'mix', to: '#f6ecbf', lv: 'ok' }) },
    { s: ['water', 'soap'], o: O({ t: 'Soapy water', w: 'Soap mixes with water and lowers its surface tension, so it makes bubbles when you shake it.', eq: 'no chemical change', sc: 'Surfactants reduce surface tension.', sg: ['mix'], fx: 'mix', to: '#bfeede', lv: 'ok' }) },
    { s: ['water', 'alcohol'], o: O({ t: 'They mix freely', w: 'Water and rubbing alcohol are both polar, so they blend into one clear liquid.', eq: 'no chemical change', sc: 'Like dissolves like: similar molecules mix.', sg: ['mix'], fx: 'mix', to: '#dbeaf5', lv: 'ok' }) },
    { s: ['water', 'vinegar'], o: O({ t: 'They mix', w: 'Vinegar is mostly water, so the two blend into one liquid with no reaction.', eq: 'no chemical change', sc: 'Both liquids are polar, so they mix.', sg: ['mix'], fx: 'mix', to: '#e6e8d8', lv: 'ok' }) },
    { s: ['salt', 'oil'], o: O({ t: 'Salt sinks through the oil', w: 'Salt does not dissolve in oil. The crystals sink to the bottom and the oil stays on top.', eq: 'no chemical change', sc: 'Salt is ionic and oil is nonpolar, so they do not dissolve in each other.', sg: ['lay'], fx: 'layers', to: '#f2d46b', lv: 'ok' }) }];
  var DNG = { toxic: 'NEVER mix these at home. Leave the area, get fresh air and call Poison Control if anyone breathes it.', corrosive: 'Do not mix these. It can burn skin and eyes.', irritant: 'Irritating to eyes, nose and skin. Do not try this at home without an adult and ventilation.' };
  function hz(t) {
    var sym = t === 'toxic' ? '<circle cx="50" cy="38" r="9" fill="#000"/><rect x="43" y="46" width="14" height="7" fill="#000"/><circle cx="46" cy="37" r="2.6" fill="#fff"/><circle cx="54" cy="37" r="2.6" fill="#fff"/><path d="M34 58L66 72M66 58L34 72" stroke="#000" stroke-width="5" stroke-linecap="round"/>'
      : t === 'corrosive' ? '<path d="M38 28h24" stroke="#000" stroke-width="3"/><path d="M42 32l-4 12h8zM58 32l-4 12h8z" fill="#000"/><rect x="30" y="56" width="40" height="8" fill="#000"/><path d="M36 56l-2-6h12zM60 56l-2-6h12z" fill="#000"/>'
      : '<rect x="46" y="28" width="8" height="26" rx="3" fill="#000"/><circle cx="50" cy="64" r="4.5" fill="#000"/>';
    return '<svg class="sl-hz" viewBox="0 0 100 100" role="img" aria-label="' + (t === 'toxic' ? 'Toxic hazard sign: skull and crossbones' : t === 'corrosive' ? 'Corrosive hazard sign' : 'Irritant hazard sign: exclamation mark') + '"><path d="M50 4L96 50L50 96L4 50z" fill="#fff" stroke="#d3261f" stroke-width="8" stroke-linejoin="round"/>' + sym + '</svg>';
  }
  function resultFor(sel) {
    var ids = sel.slice(), best = null;
    RULES.forEach(function (r) { if (r.s.every(function (x) { return ids.indexOf(x) >= 0; })) { if (!best || r.s.length > best.s.length) { best = r; } } });
    if (best) { return best.o; }
    var hasOil = ids.indexOf('oil') >= 0, hasBleach = ids.indexOf('bleach') >= 0;
    if (hasOil) { return { t: 'Oil floats on top', w: 'Oil does not mix with water-based liquids. It is less dense, so it floats in its own layer.', eq: 'no chemical change', sc: 'Oil molecules are nonpolar and water molecules are polar, so they stay apart. Density decides which layer is on top.', sg: ['lay'], fx: 'layers', to: '#f2d46b', lv: 'ok' }; }
    if (hasBleach) { return { t: 'No obvious reaction', w: 'Nothing dramatic happens here, but bleach should never be mixed with other cleaners because some combinations make toxic gas.', eq: 'no reaction shown', sc: 'Bleach is a strong oxidizer and is only safe with water.', sg: ['mix'], fx: 'mix', to: '#eaf3c0', lv: 'caution', hz: 'irritant' }; }
    return { t: 'They just mix', w: 'These do not react with each other. They blend or sit together without a new substance forming.', eq: 'no chemical change', sc: 'A mixture keeps each substance unchanged. You could separate them again without a reaction.', sg: ['none'], fx: 'mix', to: null, lv: 'ok' };
  }
  function avg(cols) {
    var r = 0, g = 0, b = 0; cols.forEach(function (c) { r += parseInt(c.substr(1, 2), 16); g += parseInt(c.substr(3, 2), 16); b += parseInt(c.substr(5, 2), 16); });
    var n = cols.length || 1; function h(v) { v = Math.round(v / n); return (v < 16 ? '0' : '') + v.toString(16); } return '#' + h(r) + h(g) + h(b);
  }
  function boxSVG(sel, res, mixed) {
    var BX = 34, BW = 172, BOT = 188, parts = '', y = BOT, items = sel.map(function (i) { return BY[i]; }).sort(function (a, b) { return a.d - b.d; });
    var liq = items.filter(function (x) { return x.k === 'l'; }), pw = items.filter(function (x) { return x.k === 'p'; });
    var lcols = liq.map(function (x) { return x.c; }), mixCol = lcols.length ? avg(lcols) : '#cfe8f3', end = res && res.to ? res.to : mixCol;
    var pwH = pw.length ? 20 : 0, LH = liq.length ? Math.min(100, 140 / Math.max(1, liq.length)) : 0;
    if (!mixed) {
      pw.forEach(function (p, i) { parts += '<path d="M' + (BX + 8 + i * 4) + ' ' + BOT + 'q' + (BW / 2 - 8) + ' -' + (22 + i * 4) + ' ' + (BW - 16 - i * 8) + ' 0z" fill="' + p.c + '" stroke="#aab" stroke-width="1"/>'; });
      y = BOT - pwH; liq.forEach(function (l) { y -= LH; parts += '<rect x="' + BX + '" y="' + y + '" width="' + BW + '" height="' + LH + '" fill="' + l.c + '" opacity=".92"/><line x1="' + BX + '" y1="' + y + '" x2="' + (BX + BW) + '" y2="' + y + '" stroke="rgba(0,0,0,.18)"/>'; });
    } else {
      var tot = liq.length ? Math.min(150, LH * liq.length) : 0, fx = res.fx;
      var heapScale = (fx === 'dissolve' || fx === 'gas' || fx === 'foam' || fx === 'color' || fx === 'curdle' || fx === 'mix' || fx === 'fumes') ? 0 : 1;
      pw.forEach(function (p, i) { parts += '<path class="sl-heap" style="transform-origin:' + (BX + BW / 2) + 'px ' + BOT + 'px;' + (heapScale ? '' : '') + '" d="M' + (BX + 8 + i * 4) + ' ' + BOT + 'q' + (BW / 2 - 8) + ' -' + (22 + i * 4) + ' ' + (BW - 16 - i * 8) + ' 0z" fill="' + p.c + '" stroke="#aab" stroke-width="1"/>'; });
      if (fx === 'layers') { y = BOT - pwH; liq.forEach(function (l) { y -= LH; parts += '<rect x="' + BX + '" y="' + y + '" width="' + BW + '" height="' + LH + '" fill="' + l.c + '" opacity=".92"/><line x1="' + BX + '" y1="' + y + '" x2="' + (BX + BW) + '" y2="' + y + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/>'; }); }
      else { var top = BOT - Math.max(60, tot) - (fx === 'dissolve' ? 0 : 0); parts += '<rect class="sl-liq" x="' + BX + '" y="' + top + '" width="' + BW + '" height="' + (BOT - top) + '" fill="' + mixCol + '" data-to="' + end + '" opacity=".95"/>'; }
      var topY = BOT - Math.max(60, tot);
      if (fx === 'gas') { for (var b = 0; b < 16; b++) { parts += '<circle class="sl-bub" cx="' + (BX + 12 + (b * 37) % (BW - 24)) + '" cy="' + (BOT - 6) + '" r="' + (2 + b % 3) + '" style="animation-delay:' + (b * .13) + 's"/>'; } }
      if (fx === 'foam') { for (var f = 0; f < 22; f++) { parts += '<circle class="sl-foam" cx="' + (BX + 14 + (f * 29) % (BW - 28)) + '" cy="' + (topY - 4 - (f % 5) * 6) + '" r="' + (9 + f % 4 * 2) + '" fill="' + (res.to || '#fff') + '" stroke="rgba(0,0,0,.15)" style="animation-delay:' + (f * .06) + 's"/>'; } }
      if (fx === 'curdle') { for (var q = 0; q < 14; q++) { parts += '<circle class="sl-cur" cx="' + (BX + 14 + (q * 41) % (BW - 28)) + '" cy="' + (topY + 14 + (q * 23) % Math.max(30, BOT - topY - 24)) + '" r="' + (4 + q % 3 * 2) + '" fill="#fffaf0" stroke="rgba(0,0,0,.15)" style="animation-delay:' + (q * .08) + 's"/>'; } }
      if (fx === 'fumes') { for (var z = 0; z < 8; z++) { parts += '<circle class="sl-fume" cx="' + (BX + 30 + (z * 31) % (BW - 60)) + '" cy="' + (topY - 6) + '" r="' + (16 + z % 3 * 5) + '" style="animation-delay:' + (z * .35) + 's"/>'; } }
      if (fx === 'heat') { for (var h2 = 0; h2 < 5; h2++) { parts += '<path class="sl-steam" d="M' + (BX + 24 + h2 * 32) + ' ' + (topY - 4) + 'q-6 -10 0 -18t0 -18" fill="none" stroke="rgba(120,130,150,.6)" stroke-width="3" stroke-linecap="round" style="animation-delay:' + (h2 * .3) + 's"/>'; } }
      if (res.sg && res.sg.indexOf('heat') >= 0 && fx !== 'heat') { for (var h3 = 0; h3 < 3; h3++) { parts += '<path class="sl-steam" d="M' + (BX + 40 + h3 * 44) + ' ' + (topY - 2) + 'q-6 -8 0 -16" fill="none" stroke="rgba(120,130,150,.5)" stroke-width="2.5" stroke-linecap="round" style="animation-delay:' + (h3 * .4) + 's"/>'; } }
    }
    return '<svg class="sl-box' + (mixed ? ' mixed' : '') + '" viewBox="0 0 240 220" role="img" aria-label="Glass box holding ' + (items.map(function (x) { return x.n; }).join(', ') || 'nothing yet') + '"><rect x="26" y="14" width="188" height="182" rx="8" fill="rgba(210,238,250,.28)" stroke="#8fb6c9" stroke-width="5"/><g clip-path="url(#slc)">' + parts + '</g><defs><clipPath id="slc"><rect x="' + BX + '" y="0" width="' + BW + '" height="' + BOT + '"/></clipPath></defs><rect x="40" y="26" width="8" height="150" rx="4" fill="#fff" opacity=".35"/><rect x="20" y="196" width="200" height="10" rx="4" fill="#6e8fa3"/></svg>';
  }
  /* ================= ROBOT DATA ================= */
  var RP = {
    drive: [['wheels', 'Wheels', 2, 10, 'Fast and cheap. Gets stuck in rubble.', { cap: 10, e: 25, rub: 0 }], ['treads', 'Treads', 4, 20, 'Slow and strong. Climbs over rubble.', { cap: 18, e: 50, rub: 1 }], ['legs', 'Legs', 3, 35, 'Steps over obstacles. Uses a lot of power.', { cap: 12, e: 60, rub: 1 }], ['hover', 'Hover fans', 3, 45, 'Flies over rubble. Lifts little weight.', { cap: 11, e: 70, rub: 1 }]],
    armor: [['none', 'No armor', 0, 0, 'Light, but melts near flames.', { h: 0, e: 0 }], ['foil', 'Foil heat shield', 1, 10, 'Reflects some heat.', { h: 2, e: 0 }], ['water', 'Water-spray cooling', 3, 20, 'Cools the robot. Uses extra power.', { h: 3, e: 20 }], ['ceramic', 'Ceramic tiles', 3, 25, 'Heavy but handles extreme heat.', { h: 4, e: 0 }]],
    sensor: [['camera', 'Camera', 1, 10, 'Great in clear air. Blinded by smoke.', { see: 0 }], ['thermal', 'Thermal imager', 1, 20, 'Sees heat through smoke.', { see: 1 }], ['sonar', 'Sonar', 2, 25, 'Maps the room with sound.', { see: 1 }]],
    arm: [['claw', 'Metal claw', 1, 10, 'Strong grip, but a scared cat wriggles free.', { g: 0 }], ['net', 'Padded net', 2, 15, 'Scoops the cat gently.', { g: 1 }], ['carrier', 'Cat carrier box', 3, 25, 'The safest ride for a cat.', { g: 1 }]],
    batt: [['small', 'Small battery', 1, 10, 'Light. Stores less energy.', { cap: 70 }], ['medium', 'Medium battery', 2, 20, 'A good balance.', { cap: 100 }], ['large', 'Large battery', 4, 35, 'Lots of energy. Heavy.', { cap: 150 }]]
  };
  var RL = { drive: 'Drive', armor: 'Armor', sensor: 'Sensor', arm: 'Rescue arm', batt: 'Battery' };
  var MIS = [{ n: 'Kitchen fire', rub: 0, smoke: 1, heat: 2, d: 'Smoke and flames, but the floor is clear.' }, { n: 'Living room fire', rub: 1, smoke: 1, heat: 3, d: 'Fallen furniture, thick smoke and strong heat.' }, { n: 'Attic fire', rub: 1, smoke: 1, heat: 4, d: 'Rubble, black smoke and extreme heat.' }];
  var BUDGET = 130, CHASSIS = 3;
  function part(g, id) { var a = RP[g]; for (var i = 0; i < a.length; i++) { if (a[i][0] === id) { return a[i]; } } return a[0]; }
  function evalBot(pick, m) {
    var dr = part('drive', pick.drive), ar = part('armor', pick.armor), se = part('sensor', pick.sensor), am = part('arm', pick.arm), ba = part('batt', pick.batt), W = CHASSIS, C = 0;
    ['drive', 'armor', 'sensor', 'arm', 'batt'].forEach(function (g) { var p = part(g, pick[g]); W += p[2]; C += p[3]; });
    var need = dr[5].e + ar[5].e + 2 * W, cap = ba[5].cap;
    var st = [
      { k: 'Power on', ok: W <= dr[5].cap && C <= BUDGET, m: C > BUDGET ? 'Over budget: $' + C + ' of $' + BUDGET + '. Choose cheaper parts.' : 'Too heavy: ' + W + ' weight but the ' + dr[1].toLowerCase() + ' can carry only ' + dr[5].cap + '. Choose lighter parts or a stronger drive.' },
      { k: 'Cross the rubble', ok: !m.rub || dr[5].rub, m: 'The ' + dr[1].toLowerCase() + ' got stuck in the rubble. Treads, legs or hover fans can cross it.' },
      { k: 'See through smoke', ok: !m.smoke || se[5].see, m: 'The ' + se[1].toLowerCase() + ' was blinded by thick smoke. A thermal imager or sonar can see through smoke.' },
      { k: 'Survive the heat', ok: ar[5].h >= m.heat, m: 'The ' + ar[1].toLowerCase() + ' could not stop the heat (it handles level ' + ar[5].h + ' and this fire is level ' + m.heat + '). The electronics overheated.' },
      { k: 'Pick up the cat', ok: am[5].g === 1, m: 'The ' + am[1].toLowerCase() + ' scared the cat and it wriggled free and ran off. Use a gentle carrier or net.' },
      { k: 'Carry her home', ok: cap >= need, m: 'The battery ran out on the way back (needs ' + need + ' energy, has ' + cap + '). Use a bigger battery or lighter, lower-power parts.' }];
    var ok = st.every(function (s) { return s.ok; });
    return { st: st, ok: ok, W: W, C: C, need: need, cap: cap, heat: ar[5].h, dr: dr, ar: ar, se: se, am: am, ba: ba };
  }
  /* ================= HTML ================= */
  var CSS = '.sl-pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;max-width:760px;margin:12px 0}.sl-card{all:unset;box-sizing:border-box;cursor:pointer;display:block;background:#fffdf3;border:3px solid ' + INK + ';box-shadow:5px 6px 0 rgba(27,31,51,.3);padding:16px;transition:transform .15s}.sl-card:hover,.sl-card:focus-visible{transform:translateY(-3px) rotate(-.6deg)}.sl-card:focus-visible{outline:3px solid #2f6fb0}' +
    '.sl-card h2{margin:6px 0 4px;font:700 22px "Special Elite","Courier New",monospace}.sl-card p{margin:0;font-size:14px}.sl-card svg{width:100%;height:96px;display:block;background:#dfe9f5;border:2px solid ' + INK + '}.sl-back{margin:6px 0 10px}' +
    '.sl-cols{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:18px;max-width:900px;align-items:start}@media(max-width:700px){.sl-cols{grid-template-columns:1fr}}' +
    '.sl-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:8px 0}.sl-chem{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:3px;padding:7px;border:2px solid ' + INK + ';background:#fffdf3;font:600 11px/1.25 "IBM Plex Mono",monospace;min-width:0}.sl-chem i{display:block;height:16px;border:2px solid ' + INK + ';border-radius:3px}.sl-chem small{font-weight:400;color:#555;font-size:10px}.sl-chem[aria-pressed="true"]{background:#ffd34a;box-shadow:inset 0 0 0 2px ' + INK + '}.sl-chem:focus-visible{outline:3px solid #2f6fb0}' +
    '.sl-boxwrap{background:#e9f2f7;border:3px solid ' + INK + ';padding:8px;max-width:300px;line-height:0}.sl-box{width:100%;height:auto}.sl-bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.sl-sel{font:600 12px "IBM Plex Mono",monospace;min-height:18px;margin:4px 0}' +
    '.sl-res{background:#fffdf3;border:3px solid ' + INK + ';padding:14px;box-shadow:4px 5px 0 rgba(27,31,51,.25)}.sl-res h3{margin:0 0 6px;font:700 22px "Special Elite","Courier New",monospace}.sl-res p{margin:6px 0;font-size:14px}.sl-signs{display:flex;flex-wrap:wrap;gap:10px;margin:10px 0}.sl-sign{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid ' + INK + ';padding:6px 10px 6px 6px;font:600 12px "IBM Plex Mono",monospace}.sl-sign b{display:inline-flex;min-width:42px;height:42px;align-items:center;justify-content:center;background:' + INK + ';color:#ffd34a;font:700 24px "IBM Plex Mono",monospace;padding:0 4px;box-sizing:border-box}' +
    '.sl-hzr{display:flex;gap:12px;align-items:center;margin:8px 0}.sl-hz{width:84px;height:84px;flex:none}.sl-eq{font:600 13px/1.4 "IBM Plex Mono",monospace;background:#f1efe3;border:2px dashed #999;padding:8px;word-break:break-word}.sl-safe{padding:8px 10px;font-weight:700;font-size:13px;border:2px solid ' + INK + '}.sl-safe.ok{background:#d9f2d0}.sl-safe.caution{background:#ffe9a8}.sl-safe.danger{background:#ffc9c2}' +
    '@keyframes slrise{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-150px);opacity:0}}.sl-bub{fill:rgba(255,255,255,.85);stroke:rgba(0,0,0,.25);animation:slrise 1.6s linear infinite}@keyframes slfoam{0%{transform:translateY(40px) scale(.2);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.2);opacity:1}}.sl-foam{transform-box:fill-box;transform-origin:center;animation:slfoam 1.6s ease-out forwards}' +
    '@keyframes slcur{0%{transform:scale(0);opacity:0}100%{transform:scale(1);opacity:1}}.sl-cur{transform-box:fill-box;transform-origin:center;animation:slcur .9s ease-out forwards;opacity:0}@keyframes slfume{0%{transform:translate(0,0) scale(.5);opacity:0}25%{opacity:.7}100%{transform:translate(18px,-120px) scale(1.5);opacity:0}}.sl-fume{fill:#d4e65a;animation:slfume 3s ease-out infinite;opacity:0}' +
    '@keyframes slsteam{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-34px);opacity:0}}.sl-steam{animation:slsteam 1.8s ease-out infinite}.sl-heap{transition:transform 1.4s ease-in;transform:scale(1)}.sl-box.mixed.go .sl-heap{transform:scale(1,.01)}.sl-liq{transition:fill 1.6s}' +
    '@keyframes slshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}.sl-box.shake{animation:slshake .5s}' +
    '.sl-parts{display:grid;gap:12px;margin:8px 0}.sl-grp h4{margin:0 0 4px;font:700 14px "IBM Plex Mono",monospace}.sl-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px}.sl-opt{all:unset;box-sizing:border-box;cursor:pointer;padding:7px;border:2px solid ' + INK + ';background:#fffdf3;font:12px/1.3 "IBM Plex Sans",sans-serif;min-width:0}.sl-opt b{display:block;font:700 12px "IBM Plex Mono",monospace}.sl-opt small{display:block;color:#555}.sl-opt em{font-style:normal;font:600 11px "IBM Plex Mono",monospace;color:#2f6fb0}.sl-opt[aria-pressed="true"]{background:#ffd34a}.sl-opt:focus-visible{outline:3px solid #2f6fb0}' +
    '.sl-stats{display:flex;gap:10px;flex-wrap:wrap;font:700 13px "IBM Plex Mono",monospace;margin:8px 0}.sl-stats span{background:#fff;border:2px solid ' + INK + ';padding:4px 8px}.sl-stats .bad{background:#ffc9c2}.sl-mis{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.sl-mis .btn[aria-pressed="true"]{outline:3px solid ' + INK + '}' +
    '.sl-cv{width:100%;max-width:720px;height:auto;aspect-ratio:12/5;display:block;border:3px solid ' + INK + ';background:#8fd0e8}.sl-log{max-width:720px;margin:8px 0;padding:0;list-style:none}.sl-log li{padding:5px 8px;border:2px solid ' + INK + ';margin:4px 0;font:600 13px "IBM Plex Mono",monospace;background:#fffdf3}.sl-log li.ok{background:#d9f2d0}.sl-log li.no{background:#ffc9c2}.sl-note{max-width:720px;font-size:14px}main[data-view="sciencelab"] h1::after{content:"Bonus Level"}';
  var raf = 0;
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } if (root.SciGames) { root.SciGames.stop(); } }
  function html() {
    return '<a class="crumb" href="#news">&larr; News</a><h1>Science Lab</h1><p class="sub">Three games on one disc. Choose which to play.</p><section class="slgame" data-sl>' + chooser() + '</section>';
  }
  function chooser() {
    var a = '<svg viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#dfe9f5"/><rect x="34" y="14" width="92" height="70" rx="5" fill="rgba(210,238,250,.6)" stroke="#8fb6c9" stroke-width="3"/><rect x="37" y="52" width="86" height="29" fill="#e0457d"/><rect x="37" y="36" width="86" height="16" fill="#f1d9a6"/><circle cx="60" cy="48" r="4" fill="#fff"/><circle cx="82" cy="40" r="3" fill="#fff"/><circle cx="100" cy="46" r="5" fill="#fff"/></svg>',
      b = '<svg viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#2d3a55"/><path d="M110 96q4-30 14-30t12 30z" fill="#ff7a2e"/><path d="M118 96q2-18 8-18t8 18z" fill="#ffd34a"/><rect x="30" y="52" width="40" height="22" rx="4" fill="#9aa0b0" stroke="#1b1f33" stroke-width="2"/><rect x="36" y="42" width="28" height="12" rx="3" fill="#2aa7a0" stroke="#1b1f33" stroke-width="2"/><circle cx="40" cy="78" r="7" fill="#1b1f33"/><circle cx="62" cy="78" r="7" fill="#1b1f33"/><circle cx="50" cy="48" r="3" fill="#ffd34a"/><path d="M84 66q10-10 22-4" stroke="#9aa0b0" stroke-width="5" fill="none"/></svg>';
    var ev = '<svg viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#bfe6f5"/><rect y="68" width="160" height="28" fill="#4f9a4a"/><ellipse cx="44" cy="62" rx="16" ry="11" fill="#6cc04a" stroke="#1b3a1b" stroke-width="2"/><circle cx="38" cy="52" r="4" fill="#fff" stroke="#1b3a1b"/><circle cx="50" cy="52" r="4" fill="#fff" stroke="#1b3a1b"/><path d="M64 60h14" stroke="#1b1f33" stroke-width="2"/><path d="M74 54l6 6-6 6" fill="none" stroke="#1b1f33" stroke-width="2"/><path d="M96 66q10-34 30-20q8-10 18 4q-4 8-14 8q4 8-6 12q-14 4-28-4z" fill="#b22234" stroke="#1b1f33" stroke-width="2"/><path d="M104 52l-10-16 18 8z" fill="#7a1f2c" stroke="#1b1f33" stroke-width="2"/><path d="M144 54q10-4 12 4q-8 2-12-4z" fill="#ff9a3a"/></svg>',
      pe = '<svg viewBox="0 0 160 96" aria-hidden="true"><rect width="160" height="96" fill="#2d3a55"/>' + [['H', 12, 12, '#9ad8ff'], ['He', 128, 12, '#f0a8e0'], ['Li', 12, 32, '#ff9a8a'], ['C', 76, 32, '#9ad8ff'], ['O', 100, 32, '#9ad8ff'], ['Na', 12, 52, '#ff9a8a'], ['Cl', 108, 52, '#c9b0ff'], ['Fe', 52, 72, '#ffe48a'], ['Au', 84, 72, '#ffe48a']].map(function (q) { return '<rect x="' + q[1] + '" y="' + q[2] + '" width="22" height="18" fill="' + q[3] + '" stroke="#1b1f33"/><text x="' + (q[1] + 11) + '" y="' + (q[2] + 13) + '" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#1b1f33">' + q[0] + '</text>'; }).join('') + '</svg>';
    return '<div class="sl-pick"><button class="sl-card" type="button" data-go="robot">' + b + '<h2>Robot Rescue</h2><p>Build a robot from parts, then test whether it can save a cat from a fire.</p></button><button class="sl-card" type="button" data-go="evo">' + ev + '<h2>Evolution</h2><p>Start as a frog. Survive eight pressures and pass on the right traits. You might end up a dragon.</p></button><button class="sl-card" type="button" data-go="elem">' + pe + '<h2>Element Lab</h2><p>Walk a scientist to three closets, take up to 5 items, then heat, zap, dip or spray them and watch the reaction.</p></button></div>';
  }
  function chemHTML() {
    return '<button class="btn alt sl-back" type="button" data-go="home">&larr; Choose a different game</button><h2>Chem Lab</h2><p class="sl-note">Tap up to three chemicals from the shelf to pour them into the glass box, then press Mix. These are common household products. Some combinations are dangerous, which is exactly why you test them here and never at home.</p>' +
      '<div class="sl-cols"><div><div class="sl-boxwrap" data-box>' + boxSVG([], null, false) + '</div><p class="sl-sel" data-sel>Glass box is empty.</p><div class="sl-bar"><button class="btn" type="button" data-mix disabled>Mix</button><button class="btn alt" type="button" data-clear>Empty the box</button></div></div>' +
      '<div><div class="sl-shelf" data-shelf>' + CH.map(function (x) { return '<button type="button" class="sl-chem" data-c="' + x.id + '" aria-pressed="false"><i style="background:' + x.c + '"></i>' + esc(x.n) + '<small>' + esc(x.f) + '</small></button>'; }).join('') + '</div></div></div>' +
      '<div class="sl-res" data-res aria-live="polite" hidden></div>';
  }
  function robotHTML() {
    return '<button class="btn alt sl-back" type="button" data-go="home">&larr; Choose a different game</button><h2>Robot Rescue</h2><p class="sl-note">A cat is trapped in a burning building. Build a robot, pick a mission and press Test. Watch where it succeeds or fails, then improve the design. Budget: $' + BUDGET + '.</p>' +
      '<div class="sl-mis" data-mis>' + MIS.map(function (m, i) { return '<button type="button" class="btn alt" data-m="' + i + '" aria-pressed="' + (i === 0) + '">' + (i + 1) + '. ' + esc(m.n) + '</button>'; }).join('') + '</div><p class="sl-note" data-md></p>' +
      '<canvas class="sl-cv" data-cv width="960" height="400" aria-label="Robot rescue test animation"></canvas><div class="sl-stats" data-stats></div>' +
      '<div class="sl-bar"><button class="btn" type="button" data-test>Test the robot</button></div><ol class="sl-log" data-log aria-live="polite"></ol>' +
      '<div class="sl-parts" data-parts>' + Object.keys(RP).map(function (g) { return '<div class="sl-grp"><h4>' + RL[g] + '</h4><div class="sl-opts">' + RP[g].map(function (p, i) { return '<button type="button" class="sl-opt" data-g="' + g + '" data-p="' + p[0] + '" aria-pressed="' + (i === 0) + '"><b>' + esc(p[1]) + '</b><small>' + esc(p[4]) + '</small><em>$' + p[3] + ' &middot; weight ' + p[2] + '</em></button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
  }
  /* ================= MOUNT ================= */
  function mount(k, el) {
    stop(); if (k !== 'sciencelab') { return; }
    if (!document.getElementById('sl-css')) { var st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS; document.head.appendChild(st); }
    var root0 = el.querySelector('[data-sl]'); if (!root0) { return; }
    function head(hide) { var sib = root0.previousElementSibling; while (sib) { sib.style.display = hide ? 'none' : ''; sib = sib.previousElementSibling; } var sc = root0.closest('.cb-screen'); if (sc) { sc.scrollTop = 0; } }
    function home() { stop(); head(false); root0.innerHTML = chooser(); wire(); }
    function wire() { root0.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-go'); if (g === 'home') { home(); } else if (head(true), false) { } else if (g === 'evo') { root0.innerHTML = SciGames.evoHTML(); SciGames.evo(root0); wire(); } else if (g === 'elem') { root0.innerHTML = SciGames.elemHTML(); SciGames.elem(root0); wire(); } else { root0.innerHTML = robotHTML(); robot(); } window.scrollTo(0, 0); }); }); }
    function chem() {
      wire(); var sel = [], box = root0.querySelector('[data-box]'), selEl = root0.querySelector('[data-sel]'), mixBtn = root0.querySelector('[data-mix]'), resEl = root0.querySelector('[data-res]');
      function sync() { root0.querySelectorAll('[data-c]').forEach(function (b) { b.setAttribute('aria-pressed', sel.indexOf(b.getAttribute('data-c')) >= 0); }); box.innerHTML = boxSVG(sel, null, false); selEl.textContent = sel.length ? 'In the box: ' + sel.map(function (i) { return BY[i].n; }).join(' + ') : 'Glass box is empty.'; mixBtn.disabled = sel.length < 2; resEl.hidden = true; }
      root0.querySelectorAll('[data-c]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-c'), i = sel.indexOf(id); if (i >= 0) { sel.splice(i, 1); } else { if (sel.length >= 3) { sel.shift(); } sel.push(id); } sync(); }); });
      root0.querySelector('[data-clear]').addEventListener('click', function () { sel = []; sync(); });
      mixBtn.addEventListener('click', function () {
        if (sel.length < 2) { return; } var r = resultFor(sel);
        box.innerHTML = boxSVG(sel, r, true); var svg = box.querySelector('svg'); svg.classList.add('shake');
        setTimeout(function () { svg.classList.add('go'); var l = svg.querySelector('.sl-liq'); if (l) { l.setAttribute('fill', l.getAttribute('data-to')); } }, 80);
        var signs = (r.sg || []).map(function (s) { var g = SG[s]; return '<div class="sl-sign"><b aria-hidden="true">' + g[0] + '</b><span>' + g[1] + '</span></div>'; }).join('');
        resEl.hidden = false;
        resEl.innerHTML = '<h3>' + esc(r.t) + '</h3><div class="sl-hzr">' + (r.hz ? hz(r.hz) : '') + '<div><p>' + esc(r.w) + '</p></div></div><div class="sl-signs" aria-label="Science signs">' + signs + '</div><div class="sl-eq">' + esc(r.eq) + '</div><p><b>The science:</b> ' + esc(r.sc) + '</p><div class="sl-safe ' + r.lv + '">' + (r.lv === 'ok' ? 'Everyday and low risk. Try real experiments only with an adult, small amounts and eye protection.' : DNG[r.hz || 'irritant']) + '</div>';
        resEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      sync();
    }
    function robot() {
      wire(); var pick = { drive: 'wheels', armor: 'none', sensor: 'camera', arm: 'claw', batt: 'small' }, mi = 0, running = false;
      var cv = root0.querySelector('[data-cv]'), c = cv.getContext('2d'), logEl = root0.querySelector('[data-log]'), statsEl = root0.querySelector('[data-stats]'), md = root0.querySelector('[data-md]'), testBtn = root0.querySelector('[data-test]');
      var Z = [60, 330, 520, 690, 830];
      function stats() { var e = evalBot(pick, MIS[mi]); statsEl.innerHTML = '<span class="' + (e.C > BUDGET ? 'bad' : '') + '">Cost $' + e.C + ' / $' + BUDGET + '</span><span class="' + (e.W > e.dr[5].cap ? 'bad' : '') + '">Weight ' + e.W + ' / ' + e.dr[5].cap + '</span><span class="' + (e.cap < e.need ? 'bad' : '') + '">Energy ' + e.cap + ' (needs ' + e.need + ')</span><span class="' + (e.heat < MIS[mi].heat ? 'bad' : '') + '">Heat shield ' + e.heat + ' (fire ' + MIS[mi].heat + ')</span>'; md.textContent = MIS[mi].d; return e; }
      function drawBot(x, y, carrying, t) {
        var dr = pick.drive, ar = pick.armor; c.save(); c.translate(x, y);
        if (dr === 'wheels') { c.fillStyle = INK; c.beginPath(); c.arc(-16, 0, 9, 0, 7); c.arc(16, 0, 9, 0, 7); c.fill(); }
        else if (dr === 'treads') { c.fillStyle = INK; c.fillRect(-26, -8, 52, 16); c.fillStyle = '#5a6078'; for (var i = 0; i < 6; i++) { c.fillRect(-24 + i * 9 + (t * 20 % 9), -6, 3, 12); } }
        else if (dr === 'legs') { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -4); c.lineTo(-22, 10 + Math.sin(t * 8) * 3); c.moveTo(14, -4); c.lineTo(22, 10 - Math.sin(t * 8) * 3); c.moveTo(-5, -4); c.lineTo(-6, 12); c.moveTo(5, -4); c.lineTo(6, 12); c.stroke(); }
        else { c.fillStyle = 'rgba(180,230,255,.6)'; c.fillRect(-24, 4 + Math.sin(t * 20) * 2, 48, 6); c.fillStyle = INK; c.fillRect(-22, 0, 44, 5); }
        c.fillStyle = ar === 'ceramic' ? '#cfc9bb' : ar === 'foil' ? '#e6e9ee' : ar === 'water' ? '#6fb6e8' : '#9aa0b0'; c.strokeStyle = INK; c.lineWidth = 3; c.fillRect(-20, -36, 40, 30); c.strokeRect(-20, -36, 40, 30);
        c.fillStyle = '#2aa7a0'; c.fillRect(-12, -48, 24, 12); c.strokeRect(-12, -48, 24, 12);
        c.fillStyle = pick.sensor === 'camera' ? '#222' : pick.sensor === 'thermal' ? '#e5322d' : '#ffd34a'; c.beginPath(); c.arc(0, -42, 4, 0, 7); c.fill();
        c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(20, -26); c.lineTo(34, -26); c.stroke();
        if (pick.arm === 'claw') { c.beginPath(); c.moveTo(34, -32); c.lineTo(42, -26); c.lineTo(34, -20); c.stroke(); } else if (pick.arm === 'net') { c.fillStyle = '#f3ebd3'; c.fillRect(34, -22, 20, 6); c.strokeRect(34, -22, 20, 6); } else { c.fillStyle = '#f3ebd3'; c.fillRect(34, -34, 22, 18); c.strokeRect(34, -34, 22, 18); }
        if (carrying) { c.fillStyle = '#f5a54a'; c.beginPath(); c.arc(carrying === 2 ? 44 : 44, -26, 7, 0, 7); c.fill(); c.beginPath(); c.moveTo(39, -32); c.lineTo(41, -39); c.lineTo(45, -33); c.fill(); }
        c.restore();
      }
      function scene(x, carrying, t, lvl, stageIdx, failAt) {
        var W2 = 960, H2 = 400, G = 330; c.fillStyle = '#8fd0e8'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#4f9a4f'; c.fillRect(0, G, W2, H2 - G);
        c.fillStyle = '#c9b48a'; c.fillRect(0, G, 270, 10);
        c.fillStyle = '#8a4a3a'; c.fillRect(540, 120, 400, G - 120); c.fillStyle = '#6f382c'; c.beginPath(); c.moveTo(520, 120); c.lineTo(740, 50); c.lineTo(960, 120); c.fill(); c.fillStyle = '#2d3a55'; c.fillRect(570, 180, 70, 60);
        for (var f = 0; f < 6; f++) { var fx = 570 + f * 64, fh = 50 + Math.sin(t * 6 + f) * 14 + lvl.heat * 8; c.fillStyle = '#ff7a2e'; c.beginPath(); c.moveTo(fx, G); c.quadraticCurveTo(fx + 16, G - fh, fx + 32, G); c.fill(); c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(fx + 8, G); c.quadraticCurveTo(fx + 16, G - fh * .55, fx + 26, G); c.fill(); }
        if (lvl.smoke) { c.fillStyle = 'rgba(40,40,50,.55)'; for (var s = 0; s < 6; s++) { c.beginPath(); c.arc(620 + s * 60 + Math.sin(t * 2 + s) * 10, 130 - (s % 3) * 24, 42, 0, 7); c.fill(); } }
        if (lvl.rub) { c.fillStyle = '#6b5a45'; [[330, 20], [350, 14], [372, 18], [394, 12], [412, 16]].forEach(function (r, i) { c.beginPath(); c.moveTo(r[0] - 14, G); c.lineTo(r[0], G - r[1] - 6); c.lineTo(r[0] + 14, G); c.fill(); }); }
        c.fillStyle = INK; c.font = '700 13px monospace'; c.fillText('START', 30, G + 28); c.fillText('FIRE', 800, G + 28);
        if (!(carrying || stageIdx >= 99)) { c.fillStyle = '#f5a54a'; c.beginPath(); c.arc(860, G - 10, 11, 0, 7); c.fill(); c.beginPath(); c.moveTo(852, G - 18); c.lineTo(855, G - 30); c.lineTo(861, G - 20); c.fill(); c.fillStyle = INK; c.fillRect(857, G - 14, 3, 3); c.fillRect(865, G - 14, 3, 3); }
        drawBot(x, G - 10, carrying, t);
        if (failAt) { c.fillStyle = '#e5322d'; c.font = '700 40px sans-serif'; c.fillText('!', x - 8, G - 80); }
      }
      function idle() { var lvl = MIS[mi], t0 = performance.now(); (function f(ts) { if (running) { return; } scene(Z[0], 0, (ts - t0) / 1000, lvl, 0, false); raf = requestAnimationFrame(f); })(performance.now()); }
      function test() {
        if (running) { return; } running = true; stop(); testBtn.disabled = true; logEl.innerHTML = '';
        var e = stats(), lvl = MIS[mi], st = e.st, idx = 0, x = Z[0], t0 = performance.now(), phase = 'go', tgt = Z[1], lastT = t0, carry = 0, stageT = 0, failAt = false, done = false;
        var tpos = [Z[0], Z[1], Z[2], Z[3], Z[4], Z[0]];
        function addLog(s) { var li = document.createElement('li'); li.className = s.ok ? 'ok' : 'no'; li.textContent = (s.ok ? '✓ ' : '✗ ') + s.k + (s.ok ? '' : ': ' + s.m); logEl.appendChild(li); }
        function frame(ts) {
          var dt = Math.min(.05, (ts - lastT) / 1000); lastT = ts; var t = (ts - t0) / 1000;
          if (!done) {
            var target = tpos[Math.min(idx, 5)], sp = 230; if (idx === 0 && !st[0].ok) { target = x; }
            if (Math.abs(target - x) > 3) { x += Math.sign(target - x) * Math.min(sp * dt, Math.abs(target - x)); }
            else { stageT += dt; if (stageT > .55) { stageT = 0; var s = st[idx]; addLog(s); if (!s.ok) { failAt = true; done = true; testBtn.disabled = false; running = false; logEl.insertAdjacentHTML('beforeend', '<li class="no">Mission failed. Change a part and test again.</li>'); }
              else { if (idx === 4) { carry = 1; } idx++; if (idx >= 6) { done = true; testBtn.disabled = false; running = false; logEl.insertAdjacentHTML('beforeend', '<li class="ok">Cat rescued! Her purr says thank you. You spent $' + e.C + ' of $' + BUDGET + '. Try a cheaper robot or a harder mission.</li>'); } } } }
          }
          scene(x, carry, t, lvl, idx >= 5 ? 99 : 0, failAt); if (!(done && failAt) || true) { raf = requestAnimationFrame(frame); }
        }
        // tpos maps stage index to where the robot stands when it checks that stage; the first four checks happen on the way in.
        raf = requestAnimationFrame(frame);
      }
      root0.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { if (running) { return; } mi = +b.getAttribute('data-m'); root0.querySelectorAll('[data-m]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); logEl.innerHTML = ''; stats(); stop(); idle(); }); });
      root0.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { if (running) { return; } var g = b.getAttribute('data-g'); pick[g] = b.getAttribute('data-p'); root0.querySelectorAll('[data-g="' + g + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); stats(); }); });
      testBtn.addEventListener('click', test);
      stats(); idle();
      root.ScienceLab._d = { eval: evalBot, MIS: MIS, RP: RP };
    }
    wire();
    root.ScienceLab._h = { resultFor: resultFor, RULES: RULES, CH: CH, evalBot: evalBot, MIS: MIS, RP: RP };
  }
  root.ScienceLab = { html: html, mount: mount };
  root.ScienceLab._h = { resultFor: resultFor, RULES: RULES, CH: CH, evalBot: evalBot, MIS: MIS, RP: RP };
})(window);
