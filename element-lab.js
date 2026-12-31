/* ELEMENT LAB (replaces the old two-element picker in science-games.js).
   A scientist stands in a lab with three closets: the PERIODIC TABLE, CHEMICALS and MATERIALS. Pick up to 5 items from them, put them in the glass dish,
   then HEAT them (with a burner), add ELECTRICITY, DIP them in water, SPRAY them with water, or just MIX. Reactions are drawn live (fire, smoke, foam, sparks, fizz...).
   Loaded after science-games.js: it overrides SciGames.elemHTML / SciGames.elem. All reactions are simplified for play and the text says so. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var SG = root.SciGames; if (!SG || !SG._h) { return; }
  var E = SG._h.E, pos = SG.pos || SG._h.pos, BYS = {}; E.forEach(function (e) { BYS[e.s] = e; });
  var CATN = { alk: ['Alkali metal', '#ff9a8a'], ae: ['Alkaline earth', '#ffcf8a'], tm: ['Transition metal', '#ffe48a'], pt: ['Post-transition metal', '#cfe8a0'], md: ['Metalloid', '#9fe0c0'], nm: ['Nonmetal', '#9ad8ff'], hal: ['Halogen', '#c9b0ff'], ng: ['Noble gas', '#f0a8e0'], ln: ['Lanthanide', '#ffd0e8'], ac: ['Actinide', '#f0b8b8'], un: ['Unknown', '#d8d8d8'] };
  /* element symbol -> the id the reactions use (so Iron the element and Iron nail the material behave the same) */
  var CANON = { Fe: 'iron', Cu: 'copper', Al: 'aluminum', S: 'sulfur', Mg: 'magnesium', Na: 'sodium', K: 'potassium', Li: 'lithium', Ca: 'calcium', O: 'oxygen', H: 'hydrogen', Cl: 'chlorine', C: 'carbon', Zn: 'zinc', P: 'phosphorus', Ne: 'neon', Ar: 'argon', He: 'helium', Kr: 'krypton', Xe: 'xenon', Sn: 'tin', Pb: 'lead', Au: 'gold', Ag: 'silver', Hg: 'mercury', Rb: 'rubidium', Cs: 'caesium', Si: 'silicon', N: 'nitrogen', F: 'fluorine', Br: 'bromine', I: 'iodine', Ti: 'titanium', Ni: 'nickel' };
  var GASES = { H: 1, He: 1, N: 1, O: 1, F: 1, Ne: 1, Cl: 1, Ar: 1, Kr: 1, Xe: 1, Rn: 1 };
  function restricted(e) { return e.z >= 84 && e.z !== 82 || e.z === 43 || e.z === 61 || e.z === 83 && false; }
  /* ---------- closets ---------- */
  /* chemicals: id, name, formula, color, kind (l liquid, p powder, g gas/solid block), note */
  var CH = [
    { id: 'water', n: 'Water', f: 'H₂O', c: '#9fd4f2', k: 'l', t: 'Clear and everywhere.' },
    { id: 'vinegar', n: 'Vinegar', f: 'CH₃COOH (aq)', c: '#f1d9a6', k: 'l', t: 'A mild acid.' },
    { id: 'lemon', n: 'Lemon juice', f: 'citric acid (aq)', c: '#fff29a', k: 'l', t: 'A mild acid.' },
    { id: 'hcl', n: 'Hydrochloric acid', f: 'HCl (aq)', c: '#e7f3a8', k: 'l', t: 'A strong acid. Lab only.' },
    { id: 'h2so4', n: 'Sulfuric acid', f: 'H₂SO₄ (conc.)', c: '#f5e6a0', k: 'l', t: 'Strong, oily and dehydrating. Lab only.' },
    { id: 'soda', n: 'Baking soda', f: 'NaHCO₃', c: '#f4f4f0', k: 'p', t: 'A mild base.' },
    { id: 'ammonia', n: 'Ammonia cleaner', f: 'NH₃ (aq)', c: '#d4e8ff', k: 'l', t: 'A base. Sharp smell.' },
    { id: 'bleach', n: 'Household bleach', f: 'NaOCl (aq)', c: '#eaf6a8', k: 'l', t: 'Strong oxidizer.' },
    { id: 'peroxide', n: 'Hydrogen peroxide', f: 'H₂O₂ (aq)', c: '#e3f2fa', k: 'l', t: 'Releases oxygen.' },
    { id: 'yeast', n: 'Dry yeast', f: 'catalase enzyme', c: '#c9a36a', k: 'p', t: 'A living catalyst.' },
    { id: 'soap', n: 'Dish soap', f: 'surfactant', c: '#8fe0c8', k: 'l', t: 'Traps gas in bubbles.' },
    { id: 'salt', n: 'Table salt', f: 'NaCl', c: '#e6e8ec', k: 'p', t: 'Sodium chloride.' },
    { id: 'sugar', n: 'Sugar', f: 'C₁₂H₂₂O₁₁', c: '#fbf7ef', k: 'p', t: 'Sucrose. A carbon-rich fuel.' },
    { id: 'kno3', n: 'Potassium nitrate', f: 'KNO₃', c: '#f0f0f4', k: 'p', t: 'Saltpeter. Supplies oxygen.' },
    { id: 'ethanol', n: 'Rubbing alcohol', f: 'C₃H₈O', c: '#e6f0f7', k: 'l', t: 'Flammable liquid.' },
    { id: 'oil', n: 'Cooking oil', f: 'fats and oils', c: '#f2d46b', k: 'l', t: 'Floats on water.' },
    { id: 'cabbage', n: 'Red cabbage juice', f: 'anthocyanin', c: '#8a45b0', k: 'l', t: 'A natural pH indicator.' },
    { id: 'dryice', n: 'Dry ice', f: 'CO₂ (solid)', c: '#e9f6ff', k: 'g', t: '−78 °C. Use tongs.' }
  ];
  var MT = [
    { id: 'wood', n: 'Wood', c: '#a8743c', t: 'A dry pine stick.' },
    { id: 'paper', n: 'Paper', c: '#f6f1e2', t: 'Burns fast.' },
    { id: 'cotton', n: 'Cotton cloth', c: '#f0ece4', t: 'Plant fiber.' },
    { id: 'iron', n: 'Iron nail', c: '#7d848f', t: 'Rusts and dissolves in acid.' },
    { id: 'steelwool', n: 'Steel wool', c: '#9aa0aa', t: 'Thin iron fibers.' },
    { id: 'aluminum', n: 'Aluminum foil', c: '#d6dae2', t: 'Melts at 660 °C.' },
    { id: 'copper', n: 'Copper wire', c: '#c9703a', t: 'Great conductor.' },
    { id: 'graphite', n: 'Pencil lead', c: '#4a4d55', t: 'Graphite. Conducts.' },
    { id: 'glass', n: 'Glass rod', c: '#bfe4f0', t: 'Softens when very hot.' },
    { id: 'plastic', n: 'Plastic cup', c: '#e8504a', t: 'Melts, then smokes.' },
    { id: 'rubber', n: 'Rubber band', c: '#b89a6a', t: 'Stretchy and smoky.' },
    { id: 'wax', n: 'Candle wax', c: '#fff1c4', t: 'Melts at 60 °C.' },
    { id: 'chalk', n: 'Chalk', c: '#f4f4ee', t: 'Calcium carbonate.' },
    { id: 'sand', n: 'Sand', c: '#e6cf9a', t: 'Silica. Very heat tolerant.' }
  ];
  var ITEM = {}; CH.forEach(function (x) { x.kind = 'ch'; ITEM[x.id] = x; }); MT.forEach(function (x) { x.kind = 'mt'; x.f = ''; ITEM[x.id] = x; });
  /* products that appear on the bench after a reaction */
  var PROD = {
    char: { id: 'char', n: 'Charcoal', c: '#2a2724', kind: 'pr' }, ash: { id: 'ash', n: 'Ash', c: '#b9b6b0', kind: 'pr' }, rustnail: { id: 'rustnail', n: 'Rusty iron', c: '#a8502a', kind: 'pr' },
    fecl: { id: 'fecl', n: 'Iron chloride solution', c: '#d7d36a', kind: 'pr', liquid: 1 }, fesul: { id: 'fesul', n: 'Iron sulfate solution', c: '#9fc79a', kind: 'pr', liquid: 1 }, fes: { id: 'fes', n: 'Iron sulfide', c: '#3b3434', kind: 'pr' },
    saltw: { id: 'saltw', n: 'Salt water', c: '#b6dff0', kind: 'pr', liquid: 1 }, naoh: { id: 'naoh', n: 'Sodium hydroxide solution', c: '#e8f0f8', kind: 'pr', liquid: 1 }, nacl: { id: 'nacl', n: 'Table salt', c: '#e6e8ec', kind: 'pr' },
    carbon: { id: 'carbon', n: 'Black carbon', c: '#17171a', kind: 'pr' }, caramel: { id: 'caramel', n: 'Caramel', c: '#b8741f', kind: 'pr' }, molten: { id: 'molten', n: 'Molten metal', c: '#ffb050', kind: 'pr', liquid: 1 },
    wmelt: { id: 'wmelt', n: 'Melted wax', c: '#f6e7a8', kind: 'pr', liquid: 1 }, goo: { id: 'goo', n: 'Melted plastic', c: '#a83a36', kind: 'pr' }, cuo: { id: 'cuo', n: 'Black copper oxide', c: '#2c2420', kind: 'pr' },
    mgo: { id: 'mgo', n: 'Magnesium oxide ash', c: '#f2f0ea', kind: 'pr' }, lime: { id: 'lime', n: 'Quicklime', c: '#f6f6f0', kind: 'pr' }, nacitrate: { id: 'nacitrate', n: 'Salty fizz water', c: '#d6ecf4', kind: 'pr', liquid: 1 }, steam: { id: 'steam', n: 'Hot water', c: '#bfe4f5', kind: 'pr', liquid: 1 }
  };
  function addP(id) { var p = PROD[id]; return { kind: 'pr', id: p.id, n: p.n, c: p.c, liquid: p.liquid }; }
  function itemFromEl(e) { return { kind: 'el', id: e.s, n: e.n, s: e.s, c: CATN[e.c][1], gas: !!GASES[e.s] }; }
  function canon(it) { return it.kind === 'el' ? (CANON[it.id] || it.id) : it.id; }

  /* ---------- reaction engine ---------- */
  var FLAMEC = { sodium: '#ffd03a', potassium: '#c08cff', lithium: '#ff4a5a', calcium: '#ff8a3a', copper: '#3cf0a8', rubidium: '#d85cff', caesium: '#9ab8ff', Sr: '#ff3b3b', Ba: '#9be85a', B: '#7fff7f' };
  var MELT = { wax: 60, plastic: 160, aluminum: 660, tin: 232, lead: 327, zinc: 420, copper: 1085, gold: 1064, silver: 962, iron: 1538, glass: 700, sulfur: 115, sugar: 186, salt: 801, silicon: 1414, steelwool: 1500 };
  var BURN = { wood: 300, paper: 233, cotton: 250, wax: 230, plastic: 400, rubber: 350, oil: 350, ethanol: 365, sulfur: 232, carbon: 700, hydrogen: 500, phosphorus: 34, steelwool: 600, sugar: 370, magnesium: 473 };
  function R(t, d, o) { o = o || {}; o.t = t; o.d = d; return o; }
  function react(items, act, temp, wetHint) {
    var ids = items.map(canon), has = function (x) { return ids.indexOf(x) >= 0; }, any = function (a) { return a.some(has); };
    var count = items.length, wet = has('water') || has('saltw') || has('steam') || act === 'dip' || act === 'spray' || !!wetHint;
    var acid = any(['hcl', 'h2so4', 'vinegar', 'lemon']), strongAcid = any(['hcl', 'h2so4']), base = any(['ammonia', 'soda', 'naoh']);
    var alk = ['sodium', 'potassium', 'lithium', 'rubidium', 'caesium'].filter(has)[0];
    var metal = ids.filter(function (x) { return ['iron', 'steelwool', 'aluminum', 'copper', 'zinc', 'magnesium', 'tin', 'lead', 'gold', 'silver', 'titanium', 'nickel', 'calcium'].indexOf(x) >= 0; })[0];
    var out;
    /* ---- noble gas glow tubes ---- */
    if (act === 'zap') { var ng = { neon: ['#ff5a2a', 'Neon glows red-orange: the classic neon sign.'], argon: ['#b070ff', 'Argon glows violet-blue.'], helium: ['#ffb0e0', 'Helium glows pinkish-white.'], krypton: ['#e0e8ff', 'Krypton glows a pale white-green.'], xenon: ['#a0b8ff', 'Xenon glows blue-lavender.'] }, g = Object.keys(ng).filter(has)[0];
      if (g) { return R(BYS[Object.keys(CANON).filter(function (k) { return CANON[k] === g; })[0]].n + ' glow tube', ng[g][1] + ' Electricity knocks electrons around the gas, and they give the energy back as colored light. Noble gases do not react, so the glow is all you get.', { fx: [{ k: 'glow', c: ng[g][0] }, { k: 'zap', c: ng[g][0] }], disc: 'noble glow' }); } }
    /* ---- boom family ---- */
    if (has('hydrogen') && has('oxygen') && (act === 'heat' || act === 'zap')) { return R('Pop! Water forms', 'Hydrogen and oxygen react with a loud bang and make water vapor. This is the same reaction that lifts rockets. In real labs the gas is handled in tiny amounts.', { eq: '2H₂ + O₂ → 2H₂O', fx: [{ k: 'boom', c: '#9ad8ff' }, { k: 'steam' }], after: ['steam'], hz: 'Explosive mixture', disc: 'H2+O2' }); }
    if (has('hydrogen') && act === 'heat' && !has('oxygen')) { return R('Hydrogen burns', 'Hydrogen burns in the air with a nearly invisible pale flame and makes only water. Keep it away from sparks.', { eq: '2H₂ + O₂ (air) → 2H₂O', fx: [{ k: 'flame', c: '#bfe6ff' }, { k: 'steam' }], disc: 'H burns' }); }
    /* ---- alkali metals ---- */
    if (alk && (wet || has('ethanol') && false)) {
      var al = { lithium: ['Lithium in water', 'Lithium fizzes steadily and skates around, with a faint red flame.', '2Li + 2H₂O → 2LiOH + H₂↑', [{ k: 'fizz', c: '#ffffff', n: 2 }, { k: 'flame', c: '#ff4a5a', small: 1 }]], sodium: ['Sodium in water', 'Sodium melts into a silver ball, zips across the water, and the hydrogen it releases ignites with a yellow flame. It leaves lye (sodium hydroxide).', '2Na + 2H₂O → 2NaOH + H₂↑', [{ k: 'fizz', c: '#ffffff', n: 3 }, { k: 'flame', c: '#ffd03a' }, { k: 'steam' }, { k: 'sparks', c: '#ffd03a' }]], potassium: ['Potassium in water', 'Potassium reacts even faster than sodium. It bursts into a lilac flame almost at once and pops.', '2K + 2H₂O → 2KOH + H₂↑', [{ k: 'fizz', c: '#ffffff', n: 3 }, { k: 'flame', c: '#c08cff', big: 1 }, { k: 'boom', c: '#c08cff', small: 1 }, { k: 'steam' }]], rubidium: ['Rubidium in water', 'Violent. The metal explodes on contact and sprays hot hydroxide.', '2Rb + 2H₂O → 2RbOH + H₂↑', [{ k: 'boom', c: '#d85cff' }, { k: 'flame', c: '#d85cff', big: 1 }]], caesium: ['Caesium in water', 'The most violent of the common alkali metals: it explodes as it touches water.', '2Cs + 2H₂O → 2CsOH + H₂↑', [{ k: 'boom', c: '#9ab8ff' }, { k: 'flame', c: '#9ab8ff', big: 1 }]] }[alk];
      if (act === 'spray') { al[1] = 'Even a light mist is enough. ' + al[1]; }
      return R(al[0], al[1], { eq: al[2], fx: al[3], after: ['naoh'], tint: '#e8f0f8', hz: 'Violent reaction. Real labs use pea-sized pieces behind a shield', disc: alk + ' water' });
    }
    if (alk && any(['chlorine', 'fluorine', 'bromine', 'iodine'])) { var hx = ['chlorine', 'fluorine', 'bromine', 'iodine'].filter(has)[0], hn = { chlorine: 'chloride', fluorine: 'fluoride', bromine: 'bromide', iodine: 'iodide' }[hx]; return R(alk.charAt(0).toUpperCase() + alk.slice(1) + ' ' + hn, 'A soft explosive metal meets a poisonous gas and they make a harmless salt. ' + (alk === 'sodium' && hx === 'chlorine' ? 'This one is ordinary table salt.' : ''), { eq: '2' + (alk === 'sodium' ? 'Na' : alk === 'potassium' ? 'K' : 'Li') + ' + ' + (hx === 'chlorine' ? 'Cl₂' : 'X₂') + ' → 2 salt', fx: [{ k: 'flame', c: FLAMEC[alk] || '#ffd03a', big: 1 }, { k: 'smoke', c: '#f4f4f4' }, { k: 'sparks', c: '#ffd03a' }], after: ['nacl'], hz: 'Violent reaction', disc: alk + ' ' + hx }); }
    if (alk && strongAcid) { return R('Alkali metal in acid', 'The metal reacts far faster in acid than in water. The hydrogen ignites and the dish erupts.', { fx: [{ k: 'boom', c: '#ffd03a' }, { k: 'flame', c: FLAMEC[alk], big: 1 }], hz: 'Explosive', disc: 'alk acid' }); }
    /* ---- smoke bomb ---- */
    if (has('kno3') && has('sugar')) {
      if (act === 'heat' || temp >= 190) { return R('Smoke bomb!', 'Potassium nitrate supplies the oxygen and sugar is the fuel. Together they burn slowly and give off a thick cloud of white smoke. Simple mixtures like this are how smoke grenades work, but they must only be made and lit by trained adults.', { eq: 'KNO₃ + sugar → CO₂ + H₂O + N₂ + K₂CO₃ + smoke', fx: [{ k: 'smoke', c: '#e4e4ea', dense: 1 }, { k: 'flame', c: '#c08cff', small: 1 }, { k: 'glow', c: '#ff9a3a' }], after: ['carbon'], hz: 'Fire hazard. Never try this at home', disc: 'smoke bomb' }); }
      return R('Smoke bomb mix is ready', 'Potassium nitrate and sugar sit together without reacting. They need heat to start. Try the burner.', { fx: [], disc: null });
    }
    /* ---- sugar + sulfuric acid: carbon snake ---- */
    if (has('sugar') && has('h2so4')) { return R('The carbon snake', 'Sulfuric acid rips the water out of sugar. What is left is a column of black carbon that grows up out of the dish, steaming and smelling of burnt caramel.', { eq: 'C₁₂H₂₂O₁₁ → 12C + 11H₂O (acid removes the water)', fx: [{ k: 'snake' }, { k: 'steam' }, { k: 'smoke', c: '#cfcfcf' }], after: ['carbon'], hz: 'Corrosive and very hot', disc: 'carbon snake' }); }
    /* ---- iron / metals in acid ---- */
    if (strongAcid && (has('iron') || has('steelwool'))) { var s2 = has('hcl'); return R('Iron dissolves in acid', 'The acid attacks the iron, bubbling out hydrogen while the metal shrinks away until it has dissolved into the liquid as iron salt. It looks like melting, but the iron has really changed into a new substance.', { eq: s2 ? 'Fe + 2HCl → FeCl₂ + H₂↑' : 'Fe + H₂SO₄ → FeSO₄ + H₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 3 }, { k: 'dissolve', c: s2 ? '#d7d36a' : '#9fc79a' }, { k: 'steam', light: 1 }], tint: s2 ? '#d7d36a' : '#9fc79a', after: [s2 ? 'fecl' : 'fesul'], hz: 'Acid and flammable hydrogen gas', disc: 'iron acid' }); }
    if (acid && (has('iron') || has('steelwool'))) { return R('Iron in a mild acid', 'The acid is weak, so only a few bubbles of hydrogen form and the iron fizzes slowly. The nail would take days to dissolve.', { eq: 'Fe + 2CH₃COOH → Fe(CH₃COO)₂ + H₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 1 }], tint: '#e8d6a0', disc: 'iron vinegar' }); }
    var fizzm = ['magnesium', 'zinc', 'aluminum', 'calcium'].filter(has)[0];
    if (fizzm && strongAcid) { return R(fizzm.charAt(0).toUpperCase() + fizzm.slice(1) + ' in acid', 'The metal fizzes away quickly, releasing hydrogen gas. The dish warms up as the reaction gives off heat.', { eq: { magnesium: 'Mg + 2HCl → MgCl₂ + H₂↑', zinc: 'Zn + 2HCl → ZnCl₂ + H₂↑', aluminum: '2Al + 6HCl → 2AlCl₃ + 3H₂↑', calcium: 'Ca + 2HCl → CaCl₂ + H₂↑' }[fizzm], fx: [{ k: 'fizz', c: '#ffffff', n: 3 }, { k: 'dissolve', c: '#e7f3a8' }, { k: 'steam', light: 1 }], disc: fizzm + ' acid' }); }
    if (has('copper') && strongAcid) { return R('Copper and acid: nothing', 'Copper sits below hydrogen in the reactivity series, so a dilute acid like this cannot push hydrogen out of it. The wire stays shiny.', { fx: [], disc: 'cu hcl' }); }
    if (has('chalk') && acid) { return R('Chalk fizzes', 'Acid reacts with calcium carbonate and releases carbon dioxide. The same reaction wears away limestone statues in acid rain.', { eq: 'CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 2 }, { k: 'dissolve', c: '#f4f4ee' }], disc: 'chalk acid' }); }
    /* ---- baking soda ---- */
    if (has('soda') && acid) { var big = has('soap'), vol = strongAcid ? 3 : 2; return R(big ? 'Soap volcano' : 'Fizzing carbon dioxide', 'The acid and baking soda make carbon dioxide gas. ' + (big ? 'Soap traps the gas, so the fizz turns into a tall, bubbly foam column.' : 'The mixture bubbles and froths.'), { eq: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: vol }, big ? { k: 'foam', c: has('cabbage') ? '#e86aa0' : '#ffffff' } : { k: 'steam', light: 1 }], tint: '#e8f2f7', after: ['nacitrate'], disc: big ? 'soap volcano' : 'soda acid' }); }
    /* ---- peroxide ---- */
    if (has('peroxide') && has('yeast')) { var tp = has('soap'); return R(tp ? 'Elephant toothpaste!' : 'Yeast pops the peroxide', 'The enzyme in yeast breaks hydrogen peroxide into water and oxygen almost instantly. ' + (tp ? 'The soap catches the oxygen, and a thick warm foam shoots out of the dish.' : 'You get a rapid stream of oxygen bubbles. Add dish soap to see it turn to foam.'), { eq: '2H₂O₂ → 2H₂O + O₂↑ (yeast is the catalyst)', fx: tp ? [{ k: 'foam', c: has('cabbage') ? '#c27ae8' : '#f5f0e0', big: 1 }, { k: 'steam' }] : [{ k: 'fizz', c: '#ffffff', n: 3 }], disc: tp ? 'elephant toothpaste' : 'peroxide yeast' }); }
    if (has('peroxide') && (has('iron') || has('copper') || has('steelwool')) && act !== 'heat') { return R('Metal speeds up peroxide', 'A rough metal surface helps hydrogen peroxide break into water and oxygen, so tiny bubbles stream off it. The metal is not used up.', { eq: '2H₂O₂ → 2H₂O + O₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 1 }], disc: 'peroxide metal' }); }
    if (has('peroxide') && act === 'heat') { return R('Peroxide decomposes', 'Heat makes hydrogen peroxide break down into water and oxygen. The bubbles you see are pure oxygen, which makes fires burn hotter.', { eq: '2H₂O₂ → 2H₂O + O₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 2 }, { k: 'steam' }], disc: 'peroxide heat' }); }
    /* ---- dangerous household mixes ---- */
    if (has('bleach') && has('ammonia')) { return R('Toxic gas! Never mix these', 'Bleach and ammonia cleaner make chloramine gas, which damages the lungs. This is one of the most common household chemical accidents. Keep them apart, always.', { eq: 'NaOCl + NH₃ → NH₂Cl + NaOH', fx: [{ k: 'gas', c: '#d4e86a' }, { k: 'fizz', c: '#e8f0a0', n: 1 }], hz: 'Poisonous gas', disc: 'bleach ammonia' }); }
    if (has('bleach') && acid) { return R('Toxic chlorine gas! Never mix these', 'Acids set free chlorine gas from bleach. Chlorine was used as a war gas. Never mix bleach with vinegar or toilet cleaners.', { eq: 'NaOCl + 2HCl → Cl₂↑ + NaCl + H₂O', fx: [{ k: 'gas', c: '#b8e04a' }], hz: 'Poisonous gas', disc: 'bleach acid' }); }
    if (has('bleach') && has('cabbage')) { return R('Bleached', 'Bleach destroys the purple pigment, so the cabbage juice slowly fades to almost clear.', { fx: [{ k: 'dissolve', c: '#f4f0c8' }], tint: '#f4f0c8', after: ['saltw'], disc: 'bleach cabbage' }); }
    /* ---- indicator ---- */
    if (has('cabbage') && (acid || base)) { var a2 = acid, col = strongAcid ? '#e8283c' : acid ? '#e8508a' : has('ammonia') ? '#2f9a72' : '#4a7ae0'; return R(a2 ? 'Cabbage juice turns pink' : 'Cabbage juice turns blue-green', 'Red cabbage juice is a natural indicator. Acids turn it red or pink, bases turn it blue or green, and neutral stays purple. ' + (a2 ? 'The stronger the acid, the redder it gets.' : ''), { fx: [{ k: 'swirl', c: col }], tint: col, disc: 'cabbage ' + (a2 ? 'acid' : 'base') }); }
    /* ---- dry ice ---- */
    if (has('dryice') && wet) { return R('Fog machine!', 'Dry ice is frozen carbon dioxide at −78 °C. In water it turns to gas so fast it makes a thick, cold fog that pours over the bench, and the water bubbles furiously' + (has('soap') ? ', turning into giant fog-filled bubbles' : '') + '.', { fx: [{ k: 'fog' }, { k: 'fizz', c: '#ffffff', n: 3 }].concat(has('soap') ? [{ k: 'foam', c: '#e8f6ff' }] : []), disc: 'dry ice water' }); }
    if (has('dryice') && act === 'heat') { return R('Dry ice vanishes', 'It never melts into a liquid. The solid goes straight to gas (sublimation) and the dish is left empty.', { fx: [{ k: 'fog' }], after: [], disc: 'dry ice heat' }); }
    /* ---- electrolysis ---- */
    if (act === 'zap' && (has('water') || has('saltw')) && !any(['hcl', 'h2so4'])) { var brine = has('salt') || has('saltw'); return R(brine ? 'Salt water electrolysis' : 'Splitting water', brine ? 'Salt makes the water carry electricity much better. Hydrogen bubbles form at one wire and chlorine at the other. The chlorine is poisonous, which is why this is done in factories and fume cupboards.' : 'Electricity splits water into hydrogen at one wire and oxygen at the other, twice as much hydrogen as oxygen. Pure water carries current badly, so it is slow. Try adding salt.', { eq: brine ? '2NaCl + 2H₂O → H₂ + Cl₂ + 2NaOH' : '2H₂O → 2H₂↑ + O₂↑', fx: [{ k: 'zap', c: '#9ad8ff', soft: 1 }, { k: 'fizz', c: '#ffffff', n: brine ? 3 : 1 }], hz: brine ? 'Makes poisonous chlorine' : '', disc: brine ? 'brine electrolysis' : 'electrolysis' }); }
    /* ---- zap on solids ---- */
    if (act === 'zap') {
      if (has('steelwool')) { return R('Steel wool ignites', 'Touch a battery to steel wool and the thin iron fibers carry the current. They get so hot that they glow and burn with orange sparks, because the fibers are thin enough to catch fire in the air.', { eq: '3Fe + 2O₂ → Fe₃O₄', fx: [{ k: 'zap', c: '#ffe27a' }, { k: 'sparks', c: '#ff9a3a' }, { k: 'glow', c: '#ff7a1a' }, { k: 'smoke', c: '#999' }], after: ['rustnail'], disc: 'steel wool zap' }); }
      if (has('graphite')) { return R('The pencil lead glows', 'Graphite is the one nonmetal that conducts electricity well. Enough current makes it glow white-hot. Early light bulbs used carbon the same way.', { fx: [{ k: 'zap', c: '#fff2c0' }, { k: 'glow', c: '#fff0b0' }], disc: 'graphite zap' }); }
      if (metal) { return R('Current flows', 'Metals are good conductors because their outer electrons move freely. The ' + metal + ' warms a little as the current passes, but it stays solid.', { fx: [{ k: 'zap', c: '#9ad8ff' }, { k: 'sparks', c: '#9ad8ff', small: 1 }, { k: 'glow', c: '#ff7a1a', mild: 1 }], disc: 'metal zap' }); }
      if (any(['wood', 'glass', 'plastic', 'rubber', 'paper', 'cotton', 'wax', 'chalk', 'sand'])) { return R('No current flows', 'These materials are insulators. They hold their electrons tightly, so the spark jumps around them and nothing happens. That is why wires wear plastic coats and linesmen wear rubber gloves.', { fx: [{ k: 'zap', c: '#9ad8ff', miss: 1 }], disc: 'insulator zap' }); }
      if (has('ethanol') || has('oil')) { return R('A spark near fuel!', 'The spark ignites the vapor above the liquid, and it burns with a flame.', { fx: [{ k: 'zap', c: '#ffe27a' }, { k: 'flame', c: has('ethanol') ? '#6aa8ff' : '#ffb040' }], hz: 'Fire hazard', disc: 'fuel spark' }); }
    }
    /* ---- heat reactions with named items ---- */
    if (act === 'heat') {
      if (has('magnesium')) { return R('Magnesium burns brilliantly', 'Magnesium catches fire and burns with a blinding white flame, hot enough to burn even in carbon dioxide. Old camera flashes used it. Look away!', { eq: '2Mg + O₂ → 2MgO', fx: [{ k: 'flame', c: '#fffbe8', big: 1, blind: 1 }, { k: 'sparks', c: '#ffffff' }, { k: 'smoke', c: '#f2f0ea' }], after: ['mgo'], hz: 'Blinding light', disc: 'magnesium burn' }); }
      if (has('iron') && has('sulfur')) { return R('Iron sulfide forms', 'Heat the mixture and it glows red on its own as the iron and sulfur join into a new, dark, brittle substance. The glow spreads through the pile after you remove the flame.', { eq: 'Fe + S → FeS', fx: [{ k: 'glow', c: '#ff4a2a', big: 1 }, { k: 'smoke', c: '#d8d46a' }], after: ['fes'], hz: 'Sulfur dioxide fumes', disc: 'iron sulfur' }); }
      if (has('copper') && !wet) { return R('Copper blackens', 'Hot copper reacts with oxygen in the air and gets a black coat of copper oxide. It also tints the flame blue-green.', { eq: '2Cu + O₂ → 2CuO', fx: [{ k: 'flame', c: '#3cf0a8', small: 1 }, { k: 'glow', c: '#ff7a1a', mild: 1 }], after: ['cuo'], disc: 'copper heat' }); }
      if (has('chalk')) { return R('Chalk glows: the limelight', 'Strongly heated, chalk gives off carbon dioxide and leaves quicklime, which glows with a dazzling white light. Theater stage lights once used it, which is where "in the limelight" comes from.', { eq: 'CaCO₃ → CaO + CO₂↑', fx: [{ k: 'glow', c: '#fffaf0', big: 1 }, { k: 'flame', c: '#ff8a3a', small: 1 }], after: ['lime'], disc: 'limelight' }); }
      if (has('sugar') && !wet) { return temp >= 380 ? R('Sugar burns black', 'Past its caramel stage, sugar burns. It chars into black carbon and smells of burnt toffee.', { fx: [{ k: 'smoke', c: '#555' }, { k: 'flame', c: '#ffb040', small: 1 }], after: ['carbon'], disc: 'sugar burn' }) : R('Sugar melts to caramel', 'At 186 °C sugar melts and then browns into caramel, a mix of hundreds of new flavor molecules. Heat it more and it burns.', { fx: [{ k: 'fizz', c: '#ffe0a0', n: 1 }, { k: 'steam', light: 1 }, { k: 'melt', c: '#b8741f' }], after: ['caramel'], disc: 'caramel' }); }
      if (has('wood')) { return R('Wood catches fire!', 'Heat breaks the wood down into flammable gases, and those gases burn with a yellow flame. What is left behind is charcoal, which glows and burns more slowly. Fire needs fuel, heat and oxygen together.', { eq: 'wood (cellulose) + O₂ → CO₂ + H₂O + ash', fx: [{ k: 'flame', c: '#ff9a2a', big: 1 }, { k: 'smoke', c: '#666' }, { k: 'sparks', c: '#ff9a2a', small: 1 }], after: ['char'], disc: 'wood fire' }); }
      if (has('paper') || has('cotton')) { return R(has('paper') ? 'Paper flashes into flame' : 'Cotton burns', 'Thin plant fibers have lots of surface touching the air, so they catch fire quickly and burn up fast, leaving only a light ash.', { fx: [{ k: 'flame', c: '#ffb040', big: 1 }, { k: 'smoke', c: '#777' }], after: ['ash'], disc: 'paper fire' }); }
      if (has('wax')) { return temp >= 230 ? R('Wax vapor burns', 'Only the vapor burns, and the wick just feeds liquid wax up to be vaporized. That is how a candle stays lit.', { fx: [{ k: 'flame', c: '#ffcc66' }], disc: 'wax burn' }) : R('Wax melts', 'Wax melts at about 60 °C into a clear liquid. It is a physical change: cool it and it sets again. Keep heating to make it burn.', { fx: [{ k: 'melt', c: '#f6e7a8' }, { k: 'steam', light: 1 }], after: ['wmelt'], disc: 'wax melt' }); }
      if (has('plastic')) { return R('Plastic melts and smokes', 'The cup softens, droops into a puddle, then gives off thick black smoke full of nasty fumes. Plastics are made from oil, so they burn like it.', { fx: [{ k: 'melt', c: '#a83a36' }, { k: 'smoke', c: '#333', dense: 1 }, { k: 'flame', c: '#ffb040', small: 1 }], after: ['goo'], hz: 'Toxic fumes', disc: 'plastic melt' }); }
      if (has('rubber')) { return R('Rubber burns smoky', 'Rubber catches fire with a sooty orange flame and a strong smell. Fresh black smoke is a sign of incomplete burning.', { fx: [{ k: 'flame', c: '#ff9a2a' }, { k: 'smoke', c: '#222', dense: 1 }], after: ['char'], hz: 'Toxic fumes', disc: 'rubber burn' }); }
      if (has('aluminum') && temp >= 640) { return R('Aluminum melts', 'At 660 °C the foil collapses into shiny silver droplets. Metals melt without changing chemically. Cool them down and they set solid again.', { fx: [{ k: 'melt', c: '#e6e9f0' }, { k: 'glow', c: '#ff7a1a', mild: 1 }], after: ['molten'], disc: 'alu melt' }); }
      if (has('iron') && !wet && temp >= 1500) { return R('Iron melts', 'At about 1,538 °C even iron turns to glowing liquid. This is what a blast furnace does to make steel.', { fx: [{ k: 'melt', c: '#ffb050' }, { k: 'glow', c: '#ffb050', big: 1 }, { k: 'sparks', c: '#ffd070' }], after: ['molten'], disc: 'iron melt' }); }
      if (has('glass') && temp >= 640) { return R('Glass softens', 'Glass has no fixed melting point. It gets soft and bendy at around 700 °C, which is when glassblowers shape it.', { fx: [{ k: 'glow', c: '#ff9a3a' }, { k: 'melt', c: '#bfe4f0', soft: 1 }], disc: 'glass soften' }); }
      if (has('sulfur')) { return temp >= 220 ? R('Sulfur burns blue', 'Sulfur catches fire with an eerie blue flame and a choking smell, making sulfur dioxide, the gas behind acid rain.', { eq: 'S + O₂ → SO₂', fx: [{ k: 'flame', c: '#5a8aff' }, { k: 'smoke', c: '#d8d8f0' }], hz: 'Choking gas', disc: 'sulfur burn' }) : R('Sulfur melts', 'Sulfur melts at 115 °C into a runny yellow liquid that darkens as it is heated. Keep going and it ignites.', { fx: [{ k: 'melt', c: '#f0d030' }, { k: 'steam', light: 1 }], disc: 'sulfur melt' }); }
      if (has('carbon')) { return R('Carbon glows like an ember', 'Pure carbon burns slowly with a red glow and no flame. This is a charcoal fire.', { eq: 'C + O₂ → CO₂', fx: [{ k: 'glow', c: '#ff6a2a', big: 1 }, { k: 'smoke', c: '#999', light: 1 }], disc: 'carbon burn' }); }
      if (has('phosphorus')) { return R('Phosphorus ignites', 'It catches fire at body temperature in some forms. It burns bright yellow-white with thick white smoke.', { fx: [{ k: 'flame', c: '#fff4b0', big: 1 }, { k: 'smoke', c: '#f8f8f0', dense: 1 }], hz: 'Fire hazard', disc: 'p burn' }); }
      if (has('oil') && wet) { return R('Hot oil and water spit!', 'Water sinks under the oil and flashes to steam, throwing burning drops. Never put water on a grease fire.', { fx: [{ k: 'boom', c: '#ffb040', small: 1 }, { k: 'sparks', c: '#ffb040' }, { k: 'steam' }, { k: 'flame', c: '#ffb040' }], hz: 'Dangerous', disc: 'oil water heat' }); }
      if (has('oil')) { return temp >= 340 ? R('Oil catches fire', 'Hot oil gives off flammable vapor and bursts into flame. A pan fire like this must be smothered with a lid, never with water.', { fx: [{ k: 'flame', c: '#ffb040', big: 1 }, { k: 'smoke', c: '#444' }], disc: 'oil burn' }) : R('Oil smokes', 'The oil heats up and starts to smoke. That is its smoke point.', { fx: [{ k: 'smoke', c: '#cfcfcf', light: 1 }, { k: 'fizz', c: '#ffe08a', n: 1 }], disc: 'oil smoke' }); }
      if (has('ethanol')) { return R('Alcohol burns blue', 'Alcohol vapor burns with a faint blue flame that is hard to see in daylight, and leaves almost no soot.', { eq: 'C₃H₈O + O₂ → CO₂ + H₂O', fx: [{ k: 'flame', c: '#6aa8ff', big: has('wood') ? 1 : 0 }], disc: 'ethanol burn' }); }
      if (has('soda')) { return R('Baking soda breaks down', 'At about 80 °C baking soda releases carbon dioxide. That is how it makes cakes rise in the oven.', { eq: '2NaHCO₃ → Na₂CO₃ + H₂O + CO₂↑', fx: [{ k: 'fizz', c: '#ffffff', n: 1 }, { k: 'steam', light: 1 }], disc: 'soda heat' }); }
      if (has('salt') && !wet) { return R('Salt turns the flame yellow', 'Salt crackles and gives the flame a bright yellow color. Every metal gives its own flame color, which is how scientists test for it.', { fx: [{ k: 'flame', c: '#ffd03a' }, { k: 'sparks', c: '#ffd03a', small: 1 }], disc: 'salt flame' }); }
      if (has('kno3')) { return R('Potassium nitrate: lilac flame', 'Heated, it gives off oxygen and tints the flame lilac because of the potassium. Fireworks use it in many colors.', { fx: [{ k: 'flame', c: '#c08cff', small: 1 }], disc: 'kno3 heat' }); }
      var fl = Object.keys(FLAMEC).filter(function (k) { return has(k); })[0]; if (fl) { return R(fl.charAt(0).toUpperCase() + fl.slice(1) + ' flame test', 'Heating a metal makes its electrons jump up and fall back, giving out light of one color. That color is a fingerprint: ' + fl + ' burns ' + ({ sodium: 'yellow', potassium: 'lilac', lithium: 'red', calcium: 'orange-red', copper: 'blue-green', rubidium: 'purple', caesium: 'blue' }[fl] || 'in its own color') + '.', { fx: [{ k: 'flame', c: FLAMEC[fl], big: 1 }, { k: 'sparks', c: FLAMEC[fl], small: 1 }], disc: fl + ' flame test' }); }
      if (wet) { return R('Water boils', 'The water heats up, bubbles hard and turns to steam at 100 °C. Anything dissolved in it is left behind.', { fx: [{ k: 'fizz', c: '#ffffff', n: 2 }, { k: 'steam' }], disc: 'boil' }); }
    }
    /* ---- wet reactions with solids ---- */
    if (wet && has('iron') && act !== 'heat') { return R(act === 'spray' ? 'Iron beads with water' : 'Iron starts to rust', 'Iron, water and oxygen slowly make rust (iron oxide). It takes days in real life, so the dish shows a time lapse. Salt in the water speeds it up, which is why cars rust near the sea.', { eq: '4Fe + 3O₂ + 6H₂O → 4Fe(OH)₃', fx: [{ k: 'rust' }], after: ['rustnail'], disc: 'rust' }); }
    if (wet && has('salt')) { return R('Salt dissolves', 'Water pulls salt crystals apart into ions that spread through the liquid. The water looks clear again. Evaporate it and the salt comes back.', { eq: 'NaCl → Na⁺ + Cl⁻', fx: [{ k: 'dissolve', c: '#b6dff0' }], tint: '#b6dff0', after: ['saltw'], disc: 'salt dissolves' }); }
    if (has('oil') && wet) { return R('Oil floats on water', 'Water molecules stick to each other and push the oil out. Oil is less dense, so it forms a separate layer on top.', { fx: [{ k: 'layers' }], disc: 'oil layers' }); }
    if (has('sugar') && wet) { return R('Sugar dissolves', 'Sugar dissolves in water, spreading out as single molecules. It makes the liquid slightly thicker.', { fx: [{ k: 'dissolve', c: '#e8f4f8' }], disc: 'sugar dissolves' }); }
    if (has('ethanol') && wet) { return R('Alcohol and water mix', 'The two liquids blend all the way. There is no reaction, just a mixture.', { fx: [{ k: 'swirl', c: '#e8f2f8' }], disc: 'ethanol water' }); }
    if (wet && any(['paper', 'cotton', 'wood'])) { return R(has('wood') ? 'The wood gets wet' : 'The material soaks up water', 'It absorbs the water and darkens, and now it is much harder to set on fire. Water cools a fire and keeps the fuel away from air.', { fx: [{ k: 'dissolve', c: '#a8d4ee' }], disc: 'soak' }); }
    if (wet && has('soap')) { return R('Soapy water', 'Dish soap lets the water spread out and make bubbles. Nothing reacts, but the mixture foams if you shake it.', { fx: [{ k: 'foam', c: '#e8fff6', small: 1 }], disc: 'soapy' }); }
    if (wet && any(['soda', 'chalk', 'sand', 'yeast'])) { return R('Mostly mixes', 'It spreads through the water or sinks as a cloudy layer. No new substance forms.', { fx: [{ k: 'swirl', c: '#ece8dc' }], disc: 'mix cloudy' }); }
    /* ---- nothing else matched ---- */
    var alone = count === 1 ? items[0].n : null;
    if (act === 'heat') { return R(alone ? alone + ' gets hot' : 'Everything gets hot', 'The dish warms up and nothing else happens. Many things need to be mixed with something else before they react. Try adding water, an acid or a fuel.', { fx: [{ k: 'glow', c: '#ff7a1a', mild: 1 }], disc: null }); }
    if (act === 'zap') { return R('Sparks and nothing more', 'The current finds no useful path through this mixture. Try a metal, salt water or a noble gas.', { fx: [{ k: 'zap', c: '#9ad8ff', miss: 1 }], disc: null }); }
    return R(count < 2 ? 'Add something else' : 'No visible reaction', count < 2 ? 'One item alone has little to react with. Try adding a second item from a closet, then heat it, zap it or add water.' : 'These just sit together. Try heating them, zapping them, or dipping them in water. Or swap one item for something from another closet.', { fx: [], disc: null });
  }

  /* ---------- scene + UI ---------- */
  var CSS = '.el-top{display:flex;align-items:center;gap:12px;margin:0 0 8px}.el-wrap{position:relative;max-width:900px;margin:0 auto}.el-stage{position:relative;border:3px solid #1b1f33;border-radius:10px;overflow:hidden;background:#cfd8e4;box-shadow:4px 5px 0 rgba(27,31,51,.3)}.el-stage svg.el-sc{display:block;width:100%;height:auto}.el-cv{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}' +
    '.el-door{cursor:pointer}.el-door:focus-visible{outline:none}.el-door:focus-visible .el-dl,.el-door:hover .el-dl{filter:brightness(1.18)}.el-dl,.el-dr{transition:transform .5s cubic-bezier(.4,0,.2,1)}.el-door.open .el-dl{transform:scaleX(.14)}.el-door.open .el-dr{transform:scaleX(.14)}' +
    '.el-tool{cursor:pointer}.el-tool:hover,.el-tool:focus-visible{filter:brightness(1.15)}.el-tool:focus-visible{outline:none}' +
    '#el-sci{transition:transform .8s cubic-bezier(.4,0,.2,1)}.el-sci-bob{animation:elbob 1.6s ease-in-out infinite}@keyframes elbob{50%{transform:translateY(-2px)}}.el-flinch #el-sci{transform:translateX(var(--sx,255px)) translateX(-14px) rotate(-4deg)!important;transition:transform .12s}' +
    '.el-shake{animation:elshk .4s linear}@keyframes elshk{0%,100%{transform:none}20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,3px)}}' +
    '.el-bar{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 6px;align-items:center}.el-btn{font:700 14px "Special Elite","Courier New",monospace;padding:0 14px;min-height:44px;border:2px solid #1b1f33;border-radius:8px;background:#fff;color:#1b1f33;cursor:pointer;box-shadow:0 3px 0 #1b1f33}.el-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #1b1f33}.el-btn:disabled{opacity:.45;cursor:default}.el-heat{background:#ff8a4a}.el-zap{background:#ffe27a}.el-dip{background:#9fd4f2}.el-spr{background:#bfe8ff}.el-mix{background:#d8f0c8}.el-rst{background:#eee}' +
    '.el-tray{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin:12px 0}.el-slot{position:relative;min-height:62px;border:2px dashed #1b1f33;border-radius:8px;background:rgba(255,255,255,.65);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px;text-align:center;font:12px/1.2 "IBM Plex Mono",monospace;color:#1b1f33;cursor:pointer}.el-slot i{display:block;width:22px;height:22px;border-radius:5px;border:2px solid #1b1f33;margin-bottom:3px}.el-slot.empty{color:#778;cursor:default}.el-slot b{font-size:12px;overflow-wrap:anywhere}.el-slot small{position:absolute;top:1px;right:4px;font-size:13px}' +
    '.el-res{border:2px solid #1b1f33;border-radius:8px;background:#fffdf3;padding:12px 14px;margin:8px 0}.el-res h3{margin:0 0 6px;font-size:19px}.el-res p{margin:0 0 6px;font-size:14px;line-height:1.5}.el-res .eq{font:13px "IBM Plex Mono",monospace;background:#f1ecd8;padding:4px 8px;border-radius:5px;display:inline-block;overflow-wrap:anywhere}.el-res .hz{display:inline-block;background:#a52a22;color:#fff;font:700 11px "IBM Plex Mono",monospace;padding:2px 8px;border-radius:4px;margin-bottom:6px;letter-spacing:.04em}' +
    '.el-temp{margin-left:auto;font:700 13px "IBM Plex Mono",monospace;color:#1b1f33;display:flex;align-items:center;gap:8px}.el-temp span{display:inline-block;width:110px;height:12px;border:2px solid #1b1f33;border-radius:7px;background:#fff;overflow:hidden}.el-temp span i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd34a,#ff7a2a,#e5322d);transition:width .5s}' +
    '.el-book{font-size:13px;margin:8px 0}.el-book b{font-family:"IBM Plex Mono",monospace}.el-book span{display:inline-block;margin:2px 4px 2px 0;padding:2px 8px;border:1px solid #1b1f33;border-radius:12px;background:#fff7d6}' +
    '.el-cl{position:fixed;left:50%;top:72px;bottom:10px;transform:translateX(-50%);width:min(900px,calc(100vw - 16px));box-sizing:border-box;z-index:10100;background:rgba(18,20,43,.97);border:3px solid #ffd34a;border-radius:12px;display:flex;flex-direction:column;padding:12px;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.6)}.el-cl[hidden]{display:none!important}.el-cl h3{margin:0 0 4px;color:#fff6d8;font:400 16px "Press Start 2P","Courier New",monospace;line-height:1.4}.el-cl p{color:#c8cfe8;font-size:12px;margin:0 0 8px}.el-ch{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}.el-done{flex:none;font:700 13px "Special Elite",monospace;padding:6px 12px;border:2px solid #fff;border-radius:6px;background:#e5322d;color:#fff;cursor:pointer}' +
    '.el-pt{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:2px;max-width:100%}.el-pt .e,.el-pt .g{aspect-ratio:1/1;min-width:0}.el-pt .g{visibility:hidden}.el-pt button.e{border:1px solid #1b1f33;border-radius:3px;padding:0;color:#1b1f33;font:700 clamp(8px,1.8vw,13px) "IBM Plex Mono",monospace;cursor:pointer;position:relative;line-height:1}.el-pt button.e small{position:absolute;top:1px;left:2px;font-size:clamp(5px,.9vw,8px);font-weight:400}.el-pt button.e.sel{outline:3px solid #e5322d;outline-offset:-1px;filter:brightness(1.12)}.el-pt button.e.rs{opacity:.35}' +
    '.el-lg{display:flex;flex-wrap:wrap;gap:3px 10px;margin:6px 0;font-size:11px;color:#c8cfe8}.el-lg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:3px;vertical-align:-1px}' +
    '.el-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.el-card{display:flex;gap:8px;align-items:center;text-align:left;padding:8px;border:2px solid #1b1f33;border-radius:8px;background:#fffdf3;color:#1b1f33;cursor:pointer;min-height:56px}.el-card i{flex:none;width:30px;height:30px;border-radius:6px;border:2px solid #1b1f33}.el-card b{display:block;font-size:13px}.el-card small{display:block;font-size:11px;color:#556;line-height:1.25}.el-card.sel{outline:3px solid #e5322d}' +
    '.el-say{font:700 11px "Special Elite",monospace}@media(max-width:560px){.el-btn{flex:1 1 40%}.el-temp{margin-left:0;width:100%}}';
  function css() { if (!document.getElementById('el-css')) { var s = document.createElement('style'); s.id = 'el-css'; s.textContent = CSS; document.head.appendChild(s); } }
  var CLOSETS = [
    { id: 'pt', n: 'PERIODIC TABLE', x: 30, c: '#4a5d8a', sub: 'Every element' },
    { id: 'ch', n: 'CHEMICALS', x: 190, c: '#3d7a62', sub: 'Acids, bases, powders' },
    { id: 'mt', n: 'MATERIALS', x: 350, c: '#8a5a38', sub: 'Wood, iron and more' }
  ];
  var HOME = 255;
  function sceneSVG() {
    var o = '<svg class="el-sc" viewBox="0 0 720 420" role="img" aria-label="A science lab. A scientist in goggles and a white coat stands at a bench with a glass dish, a water tub, a burner, a battery and a spray bottle. Three closets on the back wall hold the periodic table, chemicals and materials.">';
    o += '<defs><linearGradient id="elw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8ef"/><stop offset="1" stop-color="#c3cfdb"/></linearGradient><linearGradient id="elf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8f98"/><stop offset="1" stop-color="#5e636c"/></linearGradient><linearGradient id="elb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5b6a"/><stop offset="1" stop-color="#2b3640"/></linearGradient><radialGradient id="elgl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="rgba(255,255,255,.7)"/><stop offset="1" stop-color="rgba(210,238,250,.18)"/></radialGradient></defs>';
    o += '<rect width="720" height="280" fill="url(#elw)"/><rect y="280" width="720" height="140" fill="url(#elf)"/><rect y="272" width="720" height="10" fill="#9aa5b2"/>';
    /* tile lines */
    for (var i = 0; i < 18; i++) { o += '<path d="M' + (i * 42) + ' 0V272" stroke="rgba(0,0,0,.05)"/>'; }
    /* window + poster + clock on the right wall */
    o += '<rect x="510" y="34" width="86" height="70" rx="3" fill="#a9d8f4" stroke="#6a7a88" stroke-width="4"/><path d="M553 34V104M510 69H596" stroke="#6a7a88" stroke-width="3"/><circle cx="534" cy="54" r="7" fill="#fff" opacity=".8"/>';
    o += '<rect x="618" y="30" width="72" height="92" rx="2" fill="#fffdf3" stroke="#556" stroke-width="2"/><text x="654" y="48" text-anchor="middle" font-size="9" font-family="monospace" fill="#a52a22" font-weight="700">SAFETY</text><text x="654" y="62" text-anchor="middle" font-size="8" font-family="monospace" fill="#223">Goggles on</text><text x="654" y="74" text-anchor="middle" font-size="8" font-family="monospace" fill="#223">Hair back</text><text x="654" y="86" text-anchor="middle" font-size="8" font-family="monospace" fill="#223">Ask first</text><circle cx="654" cy="104" r="9" fill="none" stroke="#a52a22" stroke-width="2"/><path d="M648 98l12 12" stroke="#a52a22" stroke-width="2"/>';
    o += '<circle cx="640" cy="168" r="18" fill="#fff" stroke="#445" stroke-width="3"/><path d="M640 168V156M640 168l8 4" stroke="#223" stroke-width="2"/>';
    /* closets */
    CLOSETS.forEach(function (c) {
      var x = c.x;
      o += '<g class="el-door" data-cl="' + c.id + '" role="button" tabindex="0" aria-label="Open the ' + c.n.toLowerCase() + ' closet">';
      o += '<rect x="' + (x - 4) + '" y="34" width="138" height="182" rx="4" fill="#2b3340"/><rect x="' + x + '" y="38" width="130" height="174" fill="#18202a"/>';
      for (var s = 0; s < 3; s++) { o += '<rect x="' + x + '" y="' + (84 + s * 42) + '" width="130" height="5" fill="#3e4a58"/>'; }
      /* contents on the shelves */
      if (c.id === 'pt') { for (var r = 0; r < 3; r++) for (var q = 0; q < 6; q++) { o += '<rect x="' + (x + 8 + q * 20) + '" y="' + (48 + r * 42) + '" width="16" height="30" fill="' + ['#ff9a8a', '#ffe48a', '#9ad8ff', '#c9b0ff', '#9fe0c0', '#f0a8e0'][(r + q) % 6] + '" stroke="#111" opacity=".9"/>'; } }
      if (c.id === 'ch') { for (var r2 = 0; r2 < 3; r2++) for (var q2 = 0; q2 < 5; q2++) { var cc = ['#9fd4f2', '#f1d9a6', '#e7f3a8', '#8fe0c8', '#8a45b0'][(r2 * 2 + q2) % 5]; o += '<rect x="' + (x + 8 + q2 * 24) + '" y="' + (58 + r2 * 42) + '" width="14" height="22" rx="3" fill="' + cc + '" stroke="#111"/><rect x="' + (x + 10 + q2 * 24) + '" y="' + (52 + r2 * 42) + '" width="10" height="7" fill="#ddd" stroke="#111"/>'; } }
      if (c.id === 'mt') { for (var r3 = 0; r3 < 3; r3++) for (var q3 = 0; q3 < 4; q3++) { o += '<rect x="' + (x + 10 + q3 * 29) + '" y="' + (62 + r3 * 42) + '" width="24" height="18" fill="' + ['#a8743c', '#7d848f', '#c9703a', '#d6dae2', '#e8504a', '#f4f4ee'][(r3 * 3 + q3) % 6] + '" stroke="#111"/>'; } }
      /* doors */
      o += '<g class="el-dl" style="transform-box:fill-box;transform-origin:left center"><rect x="' + x + '" y="38" width="65" height="174" fill="' + c.c + '" stroke="#111" stroke-width="2"/><circle cx="' + (x + 57) + '" cy="130" r="4" fill="#e8e0c0"/></g>';
      o += '<g class="el-dr" style="transform-box:fill-box;transform-origin:right center"><rect x="' + (x + 65) + '" y="38" width="65" height="174" fill="' + c.c + '" stroke="#111" stroke-width="2"/><circle cx="' + (x + 73) + '" cy="130" r="4" fill="#e8e0c0"/></g>';
      o += '<rect x="' + (x + 8) + '" y="12" width="114" height="22" rx="3" fill="#fffdf3" stroke="#111" stroke-width="2"/><text x="' + (x + 65) + '" y="28" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#1b1f33">' + c.n + '</text>';
      o += '<text x="' + (x + 65) + '" y="232" text-anchor="middle" font-size="9" font-family="monospace" fill="#445">' + c.sub + '</text></g>';
    });
    /* scientist */
    o += '<g id="el-sci" style="transform:translateX(' + HOME + 'px)"><g class="el-sci-bob">' +
      '<path d="M-34 300V210q0-24 34-24t34 24v90z" fill="#fff" stroke="#556" stroke-width="2.5"/><path d="M-8 190L0 232 8 190z" fill="#2a8ea8" stroke="#556" stroke-width="1.5"/><path d="M0 232V300" stroke="#cfd6de" stroke-width="2"/><circle cx="-9" cy="250" r="2.5" fill="#99a"/><circle cx="-9" cy="266" r="2.5" fill="#99a"/>' +
      '<rect x="-7" y="172" width="14" height="18" fill="#e8b890"/><ellipse cx="0" cy="150" rx="26" ry="29" fill="#f0c8a0" stroke="#7a5030" stroke-width="2"/>' +
      '<path d="M-27 148q-3-34 27-34t27 34q-8-14-27-14t-27 14z" fill="#5b3a22"/><path d="M-26 150q-6 10-2 22" stroke="#5b3a22" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<rect x="-24" y="142" width="48" height="16" rx="8" fill="url(#elgl)" stroke="#1d6a86" stroke-width="3"/><circle cx="-9" cy="150" r="3" fill="#223"/><circle cx="9" cy="150" r="3" fill="#223"/><path d="M-26 150h-5M26 150h5" stroke="#1d6a86" stroke-width="3"/>' +
      '<path d="M-8 166q8 6 16 0" fill="none" stroke="#a04030" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M-34 214l-16 52" stroke="#fff" stroke-width="13" stroke-linecap="round"/><path d="M34 214l16 52" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cx="-52" cy="270" r="8" fill="#46a0d0" stroke="#1b1f33" stroke-width="2"/><circle cx="52" cy="270" r="8" fill="#46a0d0" stroke="#1b1f33" stroke-width="2"/></g>' +
      '<g id="el-bub" opacity="0"><rect x="-70" y="60" width="150" height="34" rx="8" fill="#fff" stroke="#1b1f33" stroke-width="2"/><path d="M-6 94l6 14 8-14z" fill="#fff" stroke="#1b1f33" stroke-width="2"/><path d="M-4 93h10" stroke="#fff" stroke-width="3"/><text id="el-bt" x="5" y="82" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#1b1f33"></text></g></g>';
    /* bench */
    o += '<rect x="0" y="300" width="720" height="22" fill="#6a7580" stroke="#2b3640" stroke-width="2"/><rect x="0" y="322" width="720" height="98" fill="url(#elb)"/><path d="M180 322V420M360 322V420M540 322V420" stroke="#1d2730" stroke-width="3"/><rect x="190" y="336" width="160" height="22" rx="3" fill="#3a4856"/><circle cx="270" cy="347" r="4" fill="#99a"/><rect x="370" y="336" width="160" height="22" rx="3" fill="#3a4856"/><circle cx="450" cy="347" r="4" fill="#99a"/>';
    /* dish (glass beaker) */
    o += '<g id="el-dish"><path d="M316 202L316 292Q316 300 324 300L396 300Q404 300 404 292L404 202" fill="rgba(210,238,250,.28)" stroke="#6a8aa0" stroke-width="3"/></g><g id="el-contents"></g><path d="M316 202L316 292Q316 300 324 300L396 300Q404 300 404 292L404 202" fill="none" stroke="#6a8aa0" stroke-width="3" pointer-events="none"/><path d="M324 210V288" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M310 202h100" stroke="#6a8aa0" stroke-width="3" stroke-linecap="round"/>';
    o += '<text x="360" y="318" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#e8f0f4">REACTION DISH</text>';
    /* tools */
    o += '<g class="el-tool" data-act="dip" role="button" tabindex="0" aria-label="Dip in water"><path d="M436 262h64l-6 36h-52z" fill="#9fd4f2" stroke="#2a6a8a" stroke-width="3"/><path d="M440 270h56" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="430" y="256" width="76" height="8" rx="3" fill="#cfe6f2" stroke="#2a6a8a" stroke-width="2"/><text x="468" y="288" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#134a66">WATER</text></g>';
    o += '<g class="el-tool" data-act="heat" role="button" tabindex="0" aria-label="Heat with the burner"><rect x="522" y="286" width="42" height="14" rx="3" fill="#8a929c" stroke="#222" stroke-width="2"/><rect x="535" y="244" width="16" height="44" fill="#b8bec8" stroke="#222" stroke-width="2"/><rect x="530" y="244" width="26" height="8" rx="2" fill="#6a717b" stroke="#222" stroke-width="2"/><text x="543" y="236" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#a52a22">FIRE</text></g>';
    o += '<g class="el-tool" data-act="zap" role="button" tabindex="0" aria-label="Add electricity"><rect x="578" y="258" width="48" height="42" rx="5" fill="#2a2e3a" stroke="#111" stroke-width="2"/><rect x="584" y="264" width="36" height="12" fill="#ffd34a"/><path d="M606 266l-6 7h6l-4 7" stroke="#222" stroke-width="2" fill="none"/><circle cx="590" cy="290" r="4" fill="#e5322d"/><circle cx="614" cy="290" r="4" fill="#222"/><text x="602" y="250" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#8a6a00">ZAP</text></g>';
    o += '<g class="el-tool" data-act="spray" role="button" tabindex="0" aria-label="Spray with water"><rect x="646" y="262" width="30" height="38" rx="5" fill="#bfe8ff" stroke="#2a6a8a" stroke-width="2"/><rect x="652" y="248" width="18" height="16" fill="#e5322d" stroke="#222" stroke-width="2"/><path d="M670 252h14l2 6h-16" fill="#e5322d" stroke="#222" stroke-width="2"/><text x="661" y="242" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#134a66">SPRAY</text></g>';
    return o + '</svg>';
  }
  function elemHTML() {
    css();
    return '<div class="el-top"><button class="btn alt sl-back sg-back" type="button" data-go="home" style="min-height:36px;padding:0 12px;font-size:13px">&larr; Games</button><h2 style="margin:0;font-size:22px">Element Lab</h2></div>' +
      '<div class="el-wrap" data-el><div class="el-stage" data-stage>' + sceneSVG() + '<canvas class="el-cv" data-cv width="720" height="420"></canvas></div><div class="el-cl" data-closet hidden></div>' +
      '<div class="el-tray" data-tray aria-label="Items on the bench"></div>' +
      '<div class="el-bar"><button class="el-btn el-heat" type="button" data-act="heat">Heat (fire)</button><button class="el-btn el-zap" type="button" data-act="zap">Electricity</button><button class="el-btn el-dip" type="button" data-act="dip">Dip in water</button><button class="el-btn el-spr" type="button" data-act="spray">Spray water</button><button class="el-btn el-mix" type="button" data-act="mix">Mix</button><button class="el-btn el-rst" type="button" data-reset>Clear bench</button><div class="el-temp" aria-live="off">Heat <span><i data-tbar></i></span><b data-tnum>25&deg;C</b></div></div>' +
      '<div class="el-res" data-res aria-live="polite"><h3>Waiting for an experiment</h3><p>Tap a closet door (periodic table, chemicals or materials) and take up to 5 items. Then heat them, add electricity, dip them in water, spray them, or just mix. Try wood and fire, iron and acid, or potassium nitrate and sugar.</p></div><div class="el-book" data-book></div></div>';
  }

  function elem(root0) {
    css();
    var wrap = root0.querySelector('[data-el]'); if (!wrap) { return; }
    var stage = wrap.querySelector('[data-stage]'), cv = wrap.querySelector('[data-cv]'), ctx = cv.getContext('2d'), tray = wrap.querySelector('[data-tray]'), res = wrap.querySelector('[data-res]'), book = wrap.querySelector('[data-book]'), cl = wrap.querySelector('[data-closet]');
    var sci = wrap.querySelector('#el-sci'), bub = wrap.querySelector('#el-bub'), bt = wrap.querySelector('#el-bt'), cont = wrap.querySelector('#el-contents'), tbar = wrap.querySelector('[data-tbar]'), tnum = wrap.querySelector('[data-tnum]');
    var items = [], temp = 25, found = {}, fxs = [], parts = [], flash = 0, glow = null, glowA = 0, liq = '#9fd4f2', liqT = '#9fd4f2', foam = 0, foamC = '#fff', snake = 0, melt = 0, meltC = '#fff', fog = 0, rust = 0, zapT = 0, zapC = '#9ad8ff', zapMiss = 0, burner = 0, flameC = null, flameBig = 0, tintT = 0, rafId = 0, last = 0, done = false, bubT = null, openCl = null, shownLayers = 0, blind = 0, dishPour = 0, sprayT = 0, dissolveA = 0;
    var MAX = 5; var timers = [];
    function T(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
    function say(s, ms) { bt.textContent = s; bub.setAttribute('opacity', 1); clearTimeout(bubT); bubT = setTimeout(function () { bub.setAttribute('opacity', 0); }, ms || 2600); }
    /* ---- sound ---- */
    var ac = null;
    function snd(kind) { try { var AC = root.AudioContext || root.webkitAudioContext; if (!AC) { return; } ac = ac || new AC(); if (ac.state === 'suspended') { ac.resume(); } var t = ac.currentTime, dur = kind === 'boom' ? .6 : kind === 'zap' ? .5 : .9, len = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < len; i++) { d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, kind === 'boom' ? 2 : 1.5); } var s = ac.createBufferSource(); s.buffer = b; var f = ac.createBiquadFilter(); f.type = kind === 'boom' ? 'lowpass' : 'bandpass'; f.frequency.value = kind === 'boom' ? 400 : kind === 'zap' ? 3000 : kind === 'fizz' ? 5000 : 1200; var g = ac.createGain(); g.gain.value = kind === 'boom' ? .6 : .18; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t); } catch (e) { } }

    /* ---- tray ---- */
    function trayHTML() {
      var o = ''; for (var i = 0; i < MAX; i++) { var it = items[i]; o += it ? '<button type="button" class="el-slot" data-rm="' + i + '" aria-label="Remove ' + esc(it.n) + ' from the bench"><small aria-hidden="true">&times;</small><i style="background:' + it.c + '"></i><b>' + esc(it.n) + '</b></button>' : '<div class="el-slot empty">empty</div>'; }
      tray.innerHTML = o; tray.querySelectorAll('[data-rm]').forEach(function (b) { b.addEventListener('click', function () { items.splice(+b.getAttribute('data-rm'), 1); itemsChanged(); }); });
    }
    function itemsChanged() { trayHTML(); temp = 25; drawTemp(); resetFx(false); redrawContents(); }
    function resetFx(all) { fxs = []; parts = []; foam = 0; snake = 0; melt = 0; fog = 0; rust = 0; zapT = 0; glow = null; glowA = 0; flash = 0; blind = 0; shownLayers = 0; dissolveA = 0; if (all) { liq = liqT = '#9fd4f2'; } }
    function drawTemp() { var p = Math.max(0, Math.min(1, (temp - 25) / 1600)); tbar.style.width = (p * 100) + '%'; tnum.textContent = Math.round(temp) + '°C'; }
    function liquids() { return items.filter(function (it) { return it.kind === 'ch' && it.k === 'l' || it.liquid; }); }
    function mixedColor() { var l = liquids(); if (!l.length) { return null; } var r = 0, g = 0, b = 0; l.forEach(function (it) { var c = hex(it.c); r += c[0]; g += c[1]; b += c[2]; }); return rgb([r / l.length, g / l.length, b / l.length]); }
    function hex(h) { h = String(h).replace('#', ''); if (h.length === 3) { h = h.replace(/(.)/g, '$1$1'); } return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
    function rgb(a) { return 'rgb(' + Math.round(a[0]) + ',' + Math.round(a[1]) + ',' + Math.round(a[2]) + ')'; }
    function lerpC(a, b, t) { var x = hex(a), y = hex(b); return rgb([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
    function toHex(c) { var m = /rgb\((\d+),(\d+),(\d+)\)/.exec(c); if (!m) { return c; } return '#' + [m[1], m[2], m[3]].map(function (v) { return ('0' + (+v).toString(16)).slice(-2); }).join(''); }

    /* ---- what sits in the dish (SVG) ---- */
    function redrawContents() {
      var o = '', mc = mixedColor(); liqT = mc ? toHex(mc) : liqT;
      var solids = items.filter(function (it) { return !(it.kind === 'ch' && it.k === 'l') && !it.liquid; });
      var lvl = Math.min(60, liquids().length * 22);
      solids.forEach(function (it, i) {
        var x = 332 + (i % 3) * 22, y = 296 - Math.floor(i / 3) * 14 - 8, c = it.c, w = 20, h = 12, shape = '';
        var id = canon(it);
        if (id === 'wood') { shape = '<rect x="' + x + '" y="' + (y - 4) + '" width="30" height="9" rx="3" fill="' + c + '" stroke="#5a3a18" stroke-width="1.5"/>'; }
        else if (id === 'iron') { shape = '<rect x="' + x + '" y="' + (y - 2) + '" width="28" height="5" fill="' + c + '" stroke="#333"/><rect x="' + (x - 3) + '" y="' + (y - 4) + '" width="5" height="9" fill="' + c + '" stroke="#333"/>'; }
        else if (it.kind === 'el' && it.gas) { shape = '<circle cx="' + (x + 10) + '" cy="' + (y - 4) + '" r="9" fill="' + c + '" opacity=".55" stroke="#445"/><text x="' + (x + 10) + '" y="' + (y - 1) + '" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#223">' + esc(it.s) + '</text>'; }
        else if (it.kind === 'el') { shape = '<rect x="' + x + '" y="' + (y - 4) + '" width="22" height="14" rx="3" fill="' + c + '" stroke="#333"/><text x="' + (x + 11) + '" y="' + (y + 6) + '" text-anchor="middle" font-size="9" font-family="monospace" font-weight="700" fill="#223">' + esc(it.s) + '</text>'; }
        else if (it.kind === 'ch' && it.k === 'p' || id === 'sand' || id === 'carbon' || id === 'ash' || id === 'char') { shape = '<path d="M' + x + ' ' + (y + 6) + 'q11 -20 22 0z" fill="' + c + '" stroke="#555" stroke-width="1"/>'; }
        else if (id === 'dryice') { shape = '<rect x="' + x + '" y="' + (y - 4) + '" width="22" height="14" rx="3" fill="' + c + '" stroke="#7aa8c8"/>'; }
        else if (id === 'paper' || id === 'cotton') { shape = '<path d="M' + x + ' ' + (y + 6) + 'l6 -14 8 8 8 -8 4 14z" fill="' + c + '" stroke="#777"/>'; }
        else if (id === 'glass') { shape = '<rect x="' + x + '" y="' + (y - 2) + '" width="30" height="5" rx="2" fill="' + c + '" stroke="#5a8aa0"/>'; }
        else { shape = '<rect x="' + x + '" y="' + (y - 4) + '" width="' + w + '" height="14" rx="3" fill="' + c + '" stroke="#333"/>'; }
        o += '<g class="el-itm" data-i="' + i + '">' + shape + '</g>';
      });
      cont.innerHTML = '<g id="el-liqg"></g>' + o; cont.setAttribute('data-lvl', lvl);
      drawLiquid();
    }
    function drawLiquid() {
      var g = cont.querySelector('#el-liqg'); if (!g) { return; } var lvl = +cont.getAttribute('data-lvl') || 0; var mc = liq;
      if (!lvl) { g.innerHTML = ''; return; }
      var yTop = 298 - lvl;
      g.innerHTML = '<path d="M318 ' + yTop + 'H402V292Q402 298 396 298H324Q318 298 318 292z" fill="' + mc + '" opacity=".78"/><path d="M318 ' + yTop + 'q10 -3 21 0t21 0t21 0t21 0" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>';
    }

    /* ---- closets ---- */
    function walkTo(x) { sci.style.transform = 'translateX(' + x + 'px)'; sci.style.setProperty('--sx', x + 'px'); }
    function openCloset(id) {
      if (openCl) { return; } openCl = id; var c = CLOSETS.filter(function (z) { return z.id === id; })[0], door = wrap.querySelector('.el-door[data-cl="' + id + '"]');
      walkTo(c.x + 65); say(id === 'pt' ? 'Let me check the table...' : id === 'ch' ? 'Which bottle?' : 'What material?', 1600);
      T(function () { if (door) { door.classList.add('open'); } }, 500);
      T(function () { renderCloset(id); cl.hidden = false; var f = cl.querySelector('button'); if (f) { f.focus({ preventScroll: true }); } }, 950);
    }
    function closeCloset() {
      if (!openCl) { return; } var door = wrap.querySelector('.el-door[data-cl="' + openCl + '"]'); cl.hidden = true; if (door) { door.classList.remove('open'); } openCl = null; walkTo(HOME);
      say(items.length ? 'Got ' + items.length + ' item' + (items.length > 1 ? 's' : '') + '!' : 'Nothing yet.', 1500);
    }
    function addItem(it) {
      if (items.length >= MAX) { say('My hands are full! Max 5.', 1800); return false; }
      if (items.some(function (x) { return x.kind === it.kind && x.id === it.id; })) { say('Already have that one.', 1400); return false; }
      items.push(it); itemsChanged(); res.innerHTML = '<h3>' + esc(it.n) + ' is on the bench</h3><p>' + items.length + ' of 5 items. Add more, or pick something to do to them.</p>'; return true;
    }
    function renderCloset(id) {
      var c = CLOSETS.filter(function (z) { return z.id === id; })[0], o = '<div class="el-ch"><div><h3>' + c.n + '</h3><p>Tap to take an item. ' + items.length + ' of ' + MAX + ' on the bench.</p></div><button type="button" class="el-done" data-done>Done</button></div>';
      if (id === 'pt') {
        o += '<div class="el-lg">' + Object.keys(CATN).filter(function (k) { return k !== 'un'; }).map(function (k) { return '<span><i style="background:' + CATN[k][1] + '"></i>' + CATN[k][0] + '</span>'; }).join('') + '</div><div class="el-pt" data-pt></div>';
      } else {
        var list = id === 'ch' ? CH : MT;
        o += '<div class="el-grid">' + list.map(function (x) { var on = items.some(function (i) { return i.id === x.id && i.kind === x.kind; }); return '<button type="button" class="el-card' + (on ? ' sel' : '') + '" data-id="' + x.id + '"><i style="background:' + x.c + '"></i><span><b>' + esc(x.n) + '</b><small>' + esc((x.f ? x.f + '. ' : '') + x.t) + '</small></span></button>'; }).join('') + '</div>';
      }
      cl.innerHTML = o; cl.querySelector('[data-done]').addEventListener('click', closeCloset);
      if (id === 'pt') {
        var pt = cl.querySelector('[data-pt]'), cells = {};
        for (var r = 1; r <= 9; r++) { for (var q = 1; q <= 18; q++) { var d = document.createElement('div'); d.className = 'g'; d.style.gridColumn = q; d.style.gridRow = r; pt.appendChild(d); cells[q + ',' + r] = d; } }
        E.forEach(function (e) { var p = pos(e.z), cell = cells[p[0] + ',' + p[1]]; if (!cell) { return; } var b = document.createElement('button'); b.type = 'button'; b.className = 'e' + (restricted(e) ? ' rs' : '') + (items.some(function (i) { return i.kind === 'el' && i.id === e.s; }) ? ' sel' : ''); b.style.gridColumn = p[0]; b.style.gridRow = p[1]; if (p[1] >= 8) { b.style.marginTop = p[1] === 8 ? '6px' : '0'; } b.style.background = CATN[e.c][1]; b.setAttribute('data-s', e.s); b.setAttribute('aria-label', e.n + ', atomic number ' + e.z + ', ' + CATN[e.c][0] + (restricted(e) ? ', restricted' : '')); b.innerHTML = '<small>' + e.z + '</small>' + e.s; pt.replaceChild(b, cell); });
        pt.addEventListener('click', function (ev) { var b = ev.target.closest('button.e'); if (!b) { return; } var e = BYS[b.getAttribute('data-s')]; if (restricted(e)) { say('Locked in the vault: radioactive!', 2200); return; } if (addItem(itemFromEl(e))) { b.classList.add('sel'); } });
      } else {
        cl.querySelectorAll('.el-card').forEach(function (b) { b.addEventListener('click', function () { var x = ITEM[b.getAttribute('data-id')], ex = -1; items.forEach(function (i, ix) { if (i.id === x.id && i.kind === x.kind) { ex = ix; } }); if (ex >= 0) { items.splice(ex, 1); itemsChanged(); b.classList.remove('sel'); } else if (addItem({ kind: x.kind, id: x.id, n: x.n, c: x.c, k: x.k, f: x.f })) { b.classList.add('sel'); } cl.querySelector('p').textContent = 'Tap to take an item. ' + items.length + ' of ' + MAX + ' on the bench.'; }); });
      }
    }
    wrap.querySelectorAll('.el-door').forEach(function (d) { function go() { openCloset(d.getAttribute('data-cl')); } d.addEventListener('click', go); d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
    cl.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCloset(); } });

    /* ---- actions ---- */
    function act(a) {
      if (openCl) { closeCloset(); }
      if (!items.length) { say('Take something from a closet first!', 2200); res.innerHTML = '<h3>The dish is empty</h3><p>Tap a closet door to pick up items, then try again.</p>'; return; }
      var before = temp; if (a === 'heat') { temp = Math.min(1800, temp + 380); } else { temp = Math.max(25, temp - 60); }
      /* a fresh reaction clears the old visuals but keeps the dish contents */
      var keepLiq = liq; resetFx(false); drawTemp();
      var snapshot = items.slice(), wetHint = a === 'dip' || a === 'spray';
      var r = react(snapshot, a, temp, wetHint);
      /* temperature rises are real: show tool animation first */
      if (a === 'heat') { burner = 2.2; } if (a === 'dip') { dishPour = 1.2; } if (a === 'spray') { sprayT = 1.4; } if (a === 'zap') { zapT = 1.6; }
      T(function () { applyResult(r, a); }, a === 'dip' ? 600 : a === 'spray' ? 500 : a === 'heat' ? 700 : 300);
      say({ heat: 'Lighting the burner...', zap: 'Stand back! Power on...', dip: 'Splash!', spray: 'Psst psst...', mix: 'Stirring...' }[a], 1400);
    }
    function applyResult(r, a) {
      var hasBoom = false; (r.fx || []).forEach(function (f) { fxs.push(f); if (f.k === 'boom') { hasBoom = true; } });
      (r.fx || []).forEach(function (f) { startFx(f); });
      if (r.tint) { liqT = r.tint; } else if (a === 'dip' || a === 'spray') { if (!items.some(function (i) { return i.id === 'water'; })) { liqT = mixedColor() ? toHex(mixedColor()) : '#9fd4f2'; } }
      res.innerHTML = '<h3>' + esc(r.t) + '</h3>' + (r.hz ? '<span class="hz">' + esc(r.hz) + '</span>' : '') + '<p>' + esc(r.d) + '</p>' + (r.eq ? '<span class="eq">' + esc(r.eq) + '</span>' : '') + '<p style="margin-top:6px;font-size:12px;color:#667">Simplified for play. Never mix chemicals at home.</p>';
      if (r.disc && !found[r.disc]) { found[r.disc] = r.t; renderBook(); }
      if (r.after) { T(function () { items = r.after.map(addP); /* keep wet items? products replace everything */ itemsChanged2(); }, 3200); }
      say(hasBoom ? 'Whoa!' : (r.fx && r.fx.length ? 'Look at that!' : 'Hmm, nothing...'), 2200);
      if (hasBoom) { stage.classList.remove('el-shake'); void stage.offsetWidth; stage.classList.add('el-shake'); wrap.classList.add('el-flinch'); T(function () { wrap.classList.remove('el-flinch'); }, 450); }
    }
    function itemsChanged2() { trayHTML(); redrawContents(); res.insertAdjacentHTML('beforeend', '<p style="font-size:12px;color:#556;margin:4px 0 0">The bench now holds what the reaction made. Keep experimenting with it.</p>'); }
    function renderBook() { var k = Object.keys(found); book.innerHTML = '<b>LAB NOTEBOOK (' + k.length + ' discovered):</b> ' + k.map(function (x) { return '<span>' + esc(found[x]) + '</span>'; }).join(''); }
    wrap.querySelectorAll('[data-act]').forEach(function (b) { b.addEventListener('click', function () { act(b.getAttribute('data-act')); }); if (b.tagName !== 'BUTTON') { b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(b.getAttribute('data-act')); } }); } });
    wrap.querySelector('[data-reset]').addEventListener('click', function () { items = []; found = found; itemsChanged(); res.innerHTML = '<h3>Bench cleared</h3><p>Open a closet and pick new items.</p>'; say('Fresh start!', 1400); });

    /* ---- effects ---- */
    function startFx(f) {
      var k = f.k;
      if (k === 'flame') { flameC = f.c; flameBig = f.big ? 2 : f.small ? .5 : 1; fxT.flame = 3.4; if (f.blind) { blind = 1.6; } snd('fizz'); }
      if (k === 'smoke') { fxT.smoke = f.dense ? 6 : f.light ? 2.5 : 4; smokeC = f.c || '#999'; smokeD = f.dense ? 2 : f.light ? .4 : 1; }
      if (k === 'fizz') { fxT.fizz = 3.5; fizzN = f.n || 2; snd('fizz'); }
      if (k === 'steam') { fxT.steam = f.light ? 2 : 3.5; steamL = f.light ? .5 : 1; }
      if (k === 'sparks') { fxT.sparks = f.small ? 1 : 2.5; sparkC = f.c || '#ffd03a'; }
      if (k === 'boom') { flash = f.small ? .6 : 1; snd('boom'); burst(f.c || '#ffb040', f.small ? 30 : 70); }
      if (k === 'foam') { foamC = f.c || '#fff'; foamT = f.big ? 1.6 : f.small ? .45 : 1; foam = 0.001; fxT.foam = 1; }
      if (k === 'fog') { fog = 1; fxT.fog = 6; }
      if (k === 'snake') { snake = 0.001; fxT.snake = 1; }
      if (k === 'gas') { gasC = f.c || '#c8e86a'; fxT.gas = 5; }
      if (k === 'zap') { zapT = 1.6; zapC = f.c || '#9ad8ff'; zapMiss = f.miss ? 1 : 0; zapSoft = f.soft ? 1 : 0; snd('zap'); }
      if (k === 'glow') { glow = f.c; glowA = f.big ? 1 : f.mild ? .35 : .7; glowT = 6; }
      if (k === 'melt') { meltC = f.c; melt = 0.001; fxT.melt = 1; meltSoft = f.soft ? 1 : 0; }
      if (k === 'dissolve') { dissolveA = 1; liqT = f.c || liqT; }
      if (k === 'rust') { rust = 0.001; fxT.rust = 1; }
      if (k === 'swirl') { swirlC = f.c; fxT.swirl = 2.5; }
      if (k === 'layers') { layersT = 1; }
    }
    var fxT = {}, smokeC = '#999', smokeD = 1, fizzN = 2, steamL = 1, sparkC = '#ffd03a', foamT = 1, gasC = '#c8e86a', zapSoft = 0, glowT = 0, meltSoft = 0, swirlC = '#fff', layersT = 0;
    function burst(c, n) { for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, s = 80 + Math.random() * 260; parts.push({ t: 'sp', x: 360, y: 250, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: .7 + Math.random() * .6, age: 0, c: c, r: 2 + Math.random() * 3 }); } }
    function emit(dt) {
      var rnd = Math.random;
      if (fxT.flame > 0) { fxT.flame -= dt; var fb = flameBig, n = Math.round((4 + 4 * fb) * dt * 60 / 3); for (var i = 0; i < n; i++) { parts.push({ t: 'fl', x: 360 + (rnd() - .5) * (24 + 22 * fb), y: 262 - rnd() * 20, vx: (rnd() - .5) * 20, vy: -(70 + rnd() * 90 * (.6 + fb * .4)), life: .5 + rnd() * .5, age: 0, c: flameC || '#ffb040', r: 8 + rnd() * 10 * (.5 + fb * .5) }); } }
      if (fxT.smoke > 0) { fxT.smoke -= dt; if (rnd() < 14 * dt * smokeD) { parts.push({ t: 'sm', x: 360 + (rnd() - .5) * 30, y: 235, vx: (rnd() - .5) * 20, vy: -(30 + rnd() * 30), life: 2.2 + rnd() * 1.4, age: 0, c: smokeC, r: 10 + rnd() * 10, a: Math.min(.7, .3 + smokeD * .2) }); } }
      if (fxT.fizz > 0) { fxT.fizz -= dt; if (rnd() < 28 * dt * fizzN) { parts.push({ t: 'bb', x: 322 + rnd() * 76, y: 296, vx: 0, vy: -(30 + rnd() * 50), life: 1.1, age: 0, c: '#fff', r: 1.5 + rnd() * 2.5, top: 296 - ((+cont.getAttribute('data-lvl')) || 30) }); } }
      if (fxT.steam > 0) { fxT.steam -= dt; if (rnd() < 10 * dt * steamL) { parts.push({ t: 'sm', x: 345 + rnd() * 30, y: 230, vx: (rnd() - .5) * 14, vy: -(40 + rnd() * 30), life: 1.5 + rnd(), age: 0, c: '#f4f8fb', r: 9 + rnd() * 8, a: .35 }); } }
      if (fxT.sparks > 0) { fxT.sparks -= dt; if (rnd() < 40 * dt) { var a = -Math.PI / 2 + (rnd() - .5) * 2.2, s = 120 + rnd() * 200; parts.push({ t: 'sp', x: 360 + (rnd() - .5) * 30, y: 255, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: .6 + rnd() * .5, age: 0, c: sparkC, r: 1.5 + rnd() * 2 }); } }
      if (fxT.gas > 0) { fxT.gas -= dt; if (rnd() < 10 * dt) { parts.push({ t: 'sm', x: 345 + rnd() * 30, y: 225, vx: (rnd() - .5) * 60, vy: -(25 + rnd() * 20), life: 3.6, age: 0, c: gasC, r: 16 + rnd() * 14, a: .38 }); } }
      if (fxT.fog > 0) { fxT.fog -= dt; if (rnd() < 18 * dt) { var d = rnd() < .5 ? -1 : 1; parts.push({ t: 'sm', x: 345 + rnd() * 30, y: 214, vx: d * (50 + rnd() * 60), vy: 30 + rnd() * 20, life: 3.2, age: 0, c: '#eaf6ff', r: 14 + rnd() * 12, a: .5, g: 1 }); } }
      if (fxT.swirl > 0) { fxT.swirl -= dt; liq = lerpC(toHex(liq), swirlC, Math.min(1, dt * 1.4)); liqT = swirlC; }
    }
    function step(dt) {
      emit(dt);
      for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; } if (p.t === 'sp') { p.vy += 500 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.t === 'sm') { p.r += dt * (p.g ? 6 : 9); if (p.g && p.y > 308) { p.y = 308; p.vy = 0; } } if (p.t === 'bb' && p.y <= p.top) { p.age = p.life; } }
      if (foam > 0 && foam < 1) { foam = Math.min(1, foam + dt * .5 * foamT); }
      if (snake > 0 && snake < 1) { snake = Math.min(1, snake + dt * .3); }
      if (melt > 0 && melt < 1) { melt = Math.min(1, melt + dt * .35); }
      if (rust > 0 && rust < 1) { rust = Math.min(1, rust + dt * .3); }
      if (flash > 0) { flash = Math.max(0, flash - dt * 1.6); } if (blind > 0) { blind = Math.max(0, blind - dt); }
      if (zapT > 0) { zapT -= dt; } if (burner > 0) { burner -= dt; } if (dishPour > 0) { dishPour -= dt; } if (sprayT > 0) { sprayT -= dt; }
      if (glowT > 0) { glowT -= dt; if (glowT <= 0) { glow = null; } } else if (glow) { glow = null; }
      if (dissolveA > 0) { dissolveA = Math.max(0, dissolveA - dt * .4); }
      if (liq !== liqT) { liq = lerpC(toHex(liq), liqT, Math.min(1, dt * 1.6)); drawLiquid(); }
      /* items react visually */
      var sv = cont.querySelectorAll('.el-itm'); sv.forEach(function (g) { var sc = 1, op = 1, ty = 0; if (melt > 0) { sc = 1 - melt * (meltSoft ? .25 : .7); ty = melt * 6; } if (dissolveA < 1 && dissolveA > 0 && false) { op = dissolveA; } if (glow) { g.style.filter = 'drop-shadow(0 0 ' + (6 * glowA) + 'px ' + glow + ') brightness(' + (1 + glowA * .6) + ')'; } else { g.style.filter = ''; } g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'bottom center'; g.style.transform = 'translateY(' + ty + 'px) scaleY(' + sc + ') scaleX(' + (1 + melt * (meltSoft ? .1 : .35)) + ')'; g.style.opacity = op; });
    }
    function bolt(x1, y1, x2, y2, c, w) { var n = 7, px = x1, py = y1; ctx.beginPath(); ctx.moveTo(x1, y1); for (var i = 1; i < n; i++) { var t = i / n, jx = (Math.random() - .5) * 22, jy = (Math.random() - .5) * 14; px = x1 + (x2 - x1) * t + jx; py = y1 + (y2 - y1) * t + jy; ctx.lineTo(px, py); } ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    function draw(ts) {
      var dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
      if (!wrap.isConnected) { return; }
      step(dt);
      ctx.clearRect(0, 0, 720, 420);
      /* burner flame under the dish */
      if (burner > 0) { var bx = 360, a = Math.min(1, burner), fl = 14 + Math.random() * 10; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; var g = ctx.createRadialGradient(bx, 306, 2, bx, 300, 38 + fl); g.addColorStop(0, 'rgba(120,170,255,.95)'); g.addColorStop(.4, 'rgba(255,160,50,.7)'); g.addColorStop(1, 'rgba(255,120,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - 26, 312); ctx.quadraticCurveTo(bx - 20, 270 - fl, bx, 262 - fl); ctx.quadraticCurveTo(bx + 20, 270 - fl, bx + 26, 312); ctx.fill(); ctx.restore(); ctx.fillStyle = '#8a929c'; ctx.fillRect(bx - 20, 306, 40, 6); ctx.strokeStyle = '#222'; ctx.strokeRect(bx - 20, 306, 40, 6); }
      /* water pour (dip) */
      if (dishPour > 0) { var pr = dishPour / 1.2; ctx.fillStyle = 'rgba(120,190,235,.8)'; for (var d = 0; d < 14; d++) { var yy = 180 + ((1 - pr) * 140 + d * 9) % 120; ctx.beginPath(); ctx.arc(360 + Math.sin(d * 7 + pr * 8) * 12, yy, 3, 0, 7); ctx.fill(); } ctx.fillStyle = 'rgba(159,212,242,.85)'; ctx.beginPath(); ctx.moveTo(430, 270); ctx.lineTo(470, 250); ctx.lineTo(470, 262); ctx.lineTo(440, 280); ctx.fill(); }
      if (sprayT > 0) { ctx.fillStyle = 'rgba(190,230,255,.75)'; for (var s2 = 0; s2 < 26; s2++) { var t = ((1.4 - sprayT) * 1.2 + s2 * .035) % 1; ctx.beginPath(); ctx.arc(650 - t * 270 + Math.sin(s2) * 4, 252 + t * 20 + Math.sin(s2 * 3) * 14 * t, 1.4 + (1 - t) * 1.5, 0, 7); ctx.fill(); } }
      /* electricity */
      if (zapT > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var amp = Math.min(1, zapT * 2); for (var b2 = 0; b2 < 2; b2++) { ctx.shadowColor = zapC; ctx.shadowBlur = 14; ctx.globalAlpha = amp * (.6 + Math.random() * .4); bolt(zapMiss ? 575 : 580, 280, zapMiss ? 470 + Math.random() * 60 : 380 + b2 * 20, zapMiss ? 250 : 268, zapC, 2.5 - b2); if (!zapMiss) { bolt(330, 268, 345 + b2 * 30, 280, zapC, 2); } } ctx.restore(); ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(590, 296); ctx.quadraticCurveTo(480, 340, 336, 270); ctx.moveTo(614, 296); ctx.quadraticCurveTo(520, 350, 388, 270); ctx.stroke(); }
      /* glow of items */
      if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var gg = ctx.createRadialGradient(360, 280, 4, 360, 270, 90 * (.6 + glowA * .6)); gg.addColorStop(0, glow); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = Math.min(.8, glowA * (glowT > 1 ? 1 : glowT)); ctx.fillStyle = gg; ctx.fillRect(250, 170, 220, 160); ctx.restore(); }
      /* particles */
      parts.forEach(function (p) {
        var k = p.age / p.life;
        if (p.t === 'fl') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(.4, p.c); gr.addColorStop(1, 'rgba(255,60,0,0)'); ctx.globalAlpha = (1 - k) * .85; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - k * .4), 0, 7); ctx.fill(); ctx.restore(); }
        else if (p.t === 'sm') { ctx.globalAlpha = (1 - k) * (p.a || .4) * Math.min(1, k * 6); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
        else if (p.t === 'bb') { ctx.globalAlpha = .85 * (1 - k * .3); ctx.strokeStyle = '#fff'; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.age * 9 + p.x) * 3, p.y, p.r, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
        else if (p.t === 'sp') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.restore(); }
      });
      /* foam column */
      if (foam > 0) { var h = 190 * foam, n = Math.floor(30 + foam * 60); ctx.fillStyle = foamC; ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (var q = 0; q < n; q++) { var rr = (q * 9301 + 49297) % 233280 / 233280, r2 = (q * 7919 + 1013) % 10007 / 10007; var y = 210 - r2 * h + (q % 3) * 2, spread = 34 + (1 - r2) * 18 + foam * 8; var x = 360 + (rr - .5) * spread * 2 * (.7 + (1 - r2) * .5); ctx.beginPath(); ctx.arc(x, y + 30 * (1 - foam), 8 + (q % 4) * 2.5, 0, 7); ctx.fill(); ctx.stroke(); } }
      /* carbon snake */
      if (snake > 0) { var sh = 150 * snake; ctx.fillStyle = '#17171a'; ctx.beginPath(); ctx.moveTo(334, 270); var xs; for (var yy2 = 270; yy2 > 270 - sh; yy2 -= 6) { xs = 334 + Math.sin(yy2 / 14 + snake * 5) * 6 - (270 - yy2) * .05; ctx.lineTo(xs, yy2); } for (var yy3 = 270 - sh; yy3 <= 270; yy3 += 6) { xs = 386 + Math.sin(yy3 / 14 + snake * 5) * 6 + (270 - yy3) * .05; ctx.lineTo(xs, yy3); } ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(345, 270 - sh, 6, sh); }
      /* rust creep */
      if (rust > 0) { ctx.fillStyle = 'rgba(168,80,42,' + (.55 * rust) + ')'; ctx.fillRect(322, 296 - 10 - rust * 8, 76, 10 + rust * 8); }
      /* layers (oil on water) */
      if (layersT > 0) { ctx.fillStyle = 'rgba(242,212,107,.75)'; var ly = 298 - ((+cont.getAttribute('data-lvl')) || 40); ctx.fillRect(318, ly, 84, 12); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(318, ly, 84, 2); }
      /* flash */
      if (flash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var fg = ctx.createRadialGradient(360, 250, 10, 360, 250, 320); fg.addColorStop(0, 'rgba(255,255,255,' + flash + ')'); fg.addColorStop(.4, 'rgba(255,200,120,' + flash * .5 + ')'); fg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = fg; ctx.fillRect(0, 0, 720, 420); ctx.restore(); }
      if (blind > 0) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(.7, blind * .5) + ')'; ctx.fillRect(0, 0, 720, 420); }
      rafId = requestAnimationFrame(draw);
    }
    function sizeStage() { var sc = wrap.closest('.cb-screen'), h = Math.min(innerHeight - 160, 700); var w = Math.max(300, Math.min(900, Math.floor((h - 70) * 1.714))); wrap.style.maxWidth = w + 'px'; }
    sizeStage(); var szT = setInterval(function () { if (!wrap.isConnected) { clearInterval(szT); return; } sizeStage(); }, 700); timers.push(szT);
    trayHTML(); redrawContents(); renderBook(); drawTemp();
    rafId = requestAnimationFrame(draw);
    /* hide the Science Lab page heading while this game is open so the scene gets the whole screen */
    var scr = wrap.closest('.cb-screen'); if (scr) { scr.scrollTop = 0; }
    var hid = []; var sec = wrap.closest('[data-sl]'); if (sec) { var sib = sec.previousElementSibling; while (sib) { hid.push([sib, sib.style.display]); sib.style.display = 'none'; sib = sib.previousElementSibling; } }
    SG._elTest = function (ids, a) { items = ids.map(function (id) { return BYS[id] ? itemFromEl(BYS[id]) : ITEM[id] ? { kind: ITEM[id].kind, id: ITEM[id].id, n: ITEM[id].n, c: ITEM[id].c, k: ITEM[id].k, f: ITEM[id].f } : addP(id); }); itemsChanged(); if (a) { act(a); } };
    SG._elCleanup = function () { cancelAnimationFrame(rafId); timers.forEach(clearTimeout); hid.forEach(function (h) { h[0].style.display = h[1]; }); };
  }
  var oldStop = SG.stop;
  SG.elemHTML = elemHTML; SG.elem = elem;
  SG.stop = function () { if (SG._elCleanup) { try { SG._elCleanup(); } catch (e) { } SG._elCleanup = null; } if (oldStop) { oldStop(); } };
  SG._el = { react: react, ITEM: ITEM, CH: CH, MT: MT, PROD: PROD };
})(window);
