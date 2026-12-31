/* Two Science Lab games: EVOLUTION (start with a frog, survive eight pressures, end up as a dragon, or something else) and ELEMENT LAB (the periodic table: pick two
   elements, mix them and watch the reaction). window.SciGames = { evoHTML, evo(el), elemHTML, elem(el), stop() }. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var timers = [];
  function T(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  var CSS = '.sg-back{margin-bottom:8px}.sg-grid{display:grid;grid-template-columns:minmax(0,300px) 1fr;gap:18px;align-items:start}@media(max-width:720px){.sg-grid{grid-template-columns:1fr}}.sg-card{border:2px solid #1b1f33;background:var(--bg,#fff);padding:12px 14px}.sg-cr{border:2px solid #1b1f33;background:linear-gradient(180deg,#bfe6f5,#6fa8c0);aspect-ratio:1;width:100%;display:block}.sg-cr svg{width:100%;height:100%;display:block}' +
    '.sg-ev h3{margin:0 0 4px;font:700 15px "IBM Plex Mono",monospace}.sg-prs{background:#fff7d6;border:2px solid #1b1f33;padding:10px 12px;margin:8px 0;font-size:15px}.sg-opts{display:grid;gap:8px;margin:8px 0}.sg-opt{border:2px solid #1b1f33;background:var(--bg,#fff);color:var(--fg,#1b1b1b);padding:9px 12px;text-align:left;cursor:pointer;font:inherit}.sg-opt b{display:block}.sg-opt small{opacity:.8}.sg-opt:hover{background:#ffd34a;color:#1b1b1b}.sg-opt:disabled{cursor:default;opacity:.55}.sg-opt.good{background:#cfeed3;color:#1b1b1b}.sg-opt.bad{background:#f7c9c4;color:#1b1b1b}' +
    '.sg-lv{font:700 12px "IBM Plex Mono",monospace;margin:4px 0}.sg-tl{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0}.sg-tl span{font:700 10px "IBM Plex Mono",monospace;border:1.5px solid #1b1f33;padding:2px 6px;opacity:.45}.sg-tl span.on{opacity:1;background:#ffd34a;color:#1b1b1b}' +
    '.sg-pt{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:2px;margin:8px 0;font-family:"IBM Plex Mono",monospace}.sg-el{position:relative;aspect-ratio:1;border:1px solid rgba(0,0,0,.45);padding:0;cursor:pointer;font:700 clamp(7px,1.3vw,12px)/1 "IBM Plex Mono",monospace;color:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0}.sg-el small{font-size:clamp(5px,.8vw,8px);font-weight:400;opacity:.75}.sg-el.sel{outline:3px solid #e5322d;z-index:2;transform:scale(1.18)}.sg-el.dim{opacity:.35}' +
    '.sg-lg{display:flex;gap:6px;flex-wrap:wrap;font:10px "IBM Plex Mono",monospace;margin:4px 0 8px}.sg-lg i{display:inline-block;width:11px;height:11px;border:1px solid #000;margin-right:3px;vertical-align:-1px}.sg-mix{display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:16px;align-items:start}@media(max-width:720px){.sg-mix{grid-template-columns:1fr}}.sg-bk{border:2px solid #1b1f33;background:#e8f1f7;width:100%;display:block}.sg-res{border:2px solid #1b1f33;padding:10px 12px;background:#fff7d6;min-height:120px}.sg-res h3{margin:0 0 4px;font:700 17px "IBM Plex Mono",monospace}.sg-res .hz{display:inline-block;background:#e5322d;color:#fff;font:700 10px "IBM Plex Mono",monospace;padding:1px 6px;margin:4px 0}.sg-dis{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}.sg-dis span{font:700 10px "IBM Plex Mono",monospace;border:1.5px solid #1b1f33;padding:2px 6px;background:#cfeed3;color:#1b1b1b}' +
    '@keyframes sgb{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-70px);opacity:0}}@keyframes sgf{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.25) translateY(-3px)}}@keyframes sgx{0%{opacity:0;transform:scale(.3)}30%{opacity:1}100%{opacity:0;transform:scale(2.2)}}.sg-bub{animation:sgb 1.4s ease-in infinite}.sg-fl{transform-box:fill-box;transform-origin:50% 100%;animation:sgf .35s ease-in-out infinite}.sg-fx{transform-box:fill-box;transform-origin:center;animation:sgx .8s ease-out forwards}@media(prefers-reduced-motion:reduce){.sg-bub,.sg-fl,.sg-fx{animation:none}}';
  function css() { if (!document.getElementById('sg-css')) { var s = document.createElement('style'); s.id = 'sg-css'; s.textContent = CSS; document.head.appendChild(s); } }

  /* ================= EVOLUTION ================= */
  var DR = ['horns', 'scales', 'wings', 'giant', 'fire'];
  var TR = {
    horns: ['Spiked horns', 'A crown of sharp bone.', 1], scales: ['Armored scales', 'Tough, dry, waterproof skin.', 1], wings: ['Leathery wings', 'Lift, glide and escape.', 1], giant: ['Giant size', 'Grow far bigger than rivals.', 1], fire: ['Fire gland', 'Heat from a special organ.', 1],
    camo: ['Mottled camouflage', 'Blend into the mud.'], burrow: ['Burrowing claws', 'Dig down and wait it out.'], webs: ['Webbed swimmer feet', 'Paddle away fast.'], tongue: ['Lightning tongue', 'Win the race for bugs.'], antifreeze: ['Antifreeze blood', 'Survive being frozen.'],
    glide: ['Gliding skin flaps', 'Sail between trees.'], night: ['Night vision', 'Hunt in the dark.'], salt: ['Salt glands', 'Drink from the sea.'],
    bright: ['Bright warning colors', 'Looks tasty to a bird, not scary.'], sing: ['Louder song', 'Attracts mates and predators.'], eyes: ['Bigger eyes', 'Better view of a dry pond.'], pale: ['Paler skin', 'Stand out against the mud.'], sleepy: ['Longer naps', 'Sleep through the problem.'], shy: ['Stay shy and small', 'Hide and hope.'], fuzz: ['A fuzzy coat', 'Not really a frog thing.']
  };
  var PR = [
    { id: 'p1', t: 'Herons stalk the pond and snap up frogs.', good: ['horns', 'camo'], bad: ['bright'], dr: 'horns' },
    { id: 'p2', t: 'A long drought is drying the pond out.', good: ['scales', 'burrow'], bad: ['eyes'], dr: 'scales' },
    { id: 'p3', t: 'A flood sweeps the pond downstream into new, dangerous land.', good: ['wings', 'webs'], bad: ['sleepy'], dr: 'wings' },
    { id: 'p4', t: 'Huge rival predators move in and take all the food.', good: ['giant', 'tongue'], bad: ['shy'], dr: 'giant' },
    { id: 'p5', t: 'An ice age closes in. The water freezes every night.', good: ['fire', 'antifreeze'], bad: ['sing'], dr: 'fire' },
    { id: 'p6', t: 'You wake up in a rainforest. The ground is full of snakes.', good: ['glide', 'camo'], bad: ['pale'] },
    { id: 'p7', t: 'The sun sets for months. Nothing but darkness at night.', good: ['night', 'tongue'], bad: ['bright'] },
    { id: 'p8', t: 'Your new home is a salt marsh. The water burns your skin.', good: ['salt', 'webs'], bad: ['fuzz'] }
  ];
  var STAGES = ['Frog', 'Spiny frog', 'Armored newt', 'Drake', 'Wyvern', 'Dragon'];
  function creature(tr) {
    var h = tr.horns, s = tr.scales, w = tr.wings, g = tr.giant, f = tr.fire, sc = g ? 1.2 : .85, body = s ? '#3f8a4a' : '#6cc04a', belly = s ? '#c9b46a' : '#e8f0a8', n = [h, s, w, g, f].filter(Boolean).length;
    var o = '<svg viewBox="0 0 200 200" role="img" aria-label="Your creature: ' + esc(stageName(tr)) + '"><defs><radialGradient id="eb" cx=".4" cy=".3"><stop offset="0" stop-color="' + (s ? '#7ad07c' : '#a6e86e') + '"/><stop offset="1" stop-color="' + body + '"/></radialGradient></defs><ellipse cx="100" cy="176" rx="' + 56 * sc + '" ry="8" fill="rgba(0,0,0,.25)"/><g transform="translate(100 118) scale(' + sc + ') translate(-100 -118)">';
    if (w) { o += '<path d="M78 98 Q20 40 14 96 Q40 80 52 100 Q34 94 36 122 Q64 108 82 116z" fill="#5a2a4a" stroke="#2a1030" stroke-width="2"/><path d="M122 98 Q180 40 186 96 Q160 80 148 100 Q166 94 164 122 Q136 108 118 116z" fill="#5a2a4a" stroke="#2a1030" stroke-width="2"/>'; }
    if (n >= 3) { o += '<path d="M128 140 Q178 150 186 120 Q160 136 134 126z" fill="' + body + '" stroke="#1b3a1b" stroke-width="2"/>'; }
    o += '<ellipse cx="62" cy="152" rx="16" ry="9" fill="' + body + '" stroke="#1b3a1b" stroke-width="2"/><ellipse cx="138" cy="152" rx="16" ry="9" fill="' + body + '" stroke="#1b3a1b" stroke-width="2"/>';
    o += '<ellipse cx="100" cy="124" rx="48" ry="40" fill="url(#eb)" stroke="#1b3a1b" stroke-width="2.5"/><ellipse cx="100" cy="138" rx="30" ry="22" fill="' + belly + '" opacity=".9"/>';
    if (s) { for (var i = 0; i < 14; i++) { o += '<path d="M' + (66 + (i % 7) * 11) + ' ' + (98 + Math.floor(i / 7) * 12) + ' q5 6 10 0" fill="none" stroke="#1d5a2a" stroke-width="1.6"/>'; } }
    o += '<ellipse cx="100" cy="82" rx="30" ry="24" fill="url(#eb)" stroke="#1b3a1b" stroke-width="2.5"/>';
    o += '<circle cx="84" cy="66" r="10" fill="#fff" stroke="#1b3a1b" stroke-width="2"/><circle cx="116" cy="66" r="10" fill="#fff" stroke="#1b3a1b" stroke-width="2"/><circle cx="86" cy="67" r="4.6" fill="#111"/><circle cx="114" cy="67" r="4.6" fill="#111"/><path d="M82 92 Q100 104 118 92" fill="none" stroke="#1b3a1b" stroke-width="3" stroke-linecap="round"/>';
    if (h) { o += '<path d="M82 60 L72 36 L92 54z" fill="#e8dcc0" stroke="#5a4a2a" stroke-width="2"/><path d="M118 60 L128 36 L108 54z" fill="#e8dcc0" stroke="#5a4a2a" stroke-width="2"/>'; }
    if (f) { o += '<g class="sg-fl"><path d="M122 94 Q160 80 176 96 Q160 108 124 102z" fill="#ff7a2e"/><path d="M126 96 Q154 90 166 97 Q154 103 128 100z" fill="#ffd34a"/></g>'; }
    return o + '</g></svg>';
  }
  function stageName(tr) { var n = DR.filter(function (k) { return tr[k]; }).length; if (n >= 5) { return 'Dragon'; } return STAGES[n]; }
  function endName(tr, picks) {
    var n = DR.filter(function (k) { return tr[k]; }).length; if (n >= 5) { return ['Dragon', 'Horns, scales, wings, size and a fire gland: every draconic trait, picked just when your ancestors needed it. A dragon.']; }
    if (n === 4) { return ['Wyvern', 'Four dragon traits. You can fly and fight, but you are missing one of the five. Nearly a dragon.']; } if (n === 3) { return ['Drake', 'A big armored lizard-frog with some dragon traits. Not bad for a pond dweller.']; }
    var nd = picks.filter(function (k) { return DR.indexOf(k) < 0 && TR[k]; }); if (n === 0) { return ['Super frog', 'You mastered survival with practical traits (' + nd.map(function (k) { return TR[k][0].toLowerCase(); }).join(', ') + '). A tougher frog, but still a frog.']; }
    return ['Hardy ' + STAGES[n].toLowerCase(), 'A survivor with ' + n + ' dragon trait' + (n > 1 ? 's' : '') + '. Evolution rewards whatever works, not what is flashy.'];
  }
  function evoHTML() { return '<button class="btn alt sl-back sg-back" type="button" data-go="home">&larr; Choose a different game</button><h2>Evolution: Frog to Dragon</h2><p class="sl-note">You are a pond frog. Eight things go wrong over millions of years. Each time, pick one trait to pass on. Traits that fit the problem help you survive; traits that do not cost one of your three lives. Collect all five dragon traits (horns, scales, wings, giant size, fire) and you may end up a dragon.</p><div class="sg-grid sg-ev"><div><div class="sg-cr" data-cr></div><div class="sg-tl" data-tl></div></div><div class="sg-card" data-pn></div></div>'; }
  function evo(el) {
    css(); var cr = el.querySelector('[data-cr]'), pn = el.querySelector('[data-pn]'), tl = el.querySelector('[data-tl]'), tr, lives, round, order, picks;
    function begin() { tr = {}; lives = 3; round = 0; picks = []; order = PR.slice().sort(function () { return Math.random() - .5; }); show(); }
    function draw() { cr.innerHTML = creature(tr); var n = DR.filter(function (k) { return tr[k]; }).length; tl.innerHTML = STAGES.map(function (s, i) { return '<span class="' + (i === Math.min(n, 5) ? 'on' : '') + '">' + esc(s) + '</span>'; }).join(''); }
    function show() {
      draw(); if (lives <= 0) { pn.innerHTML = '<h3>Extinct</h3><p>Your line died out. The wrong trait at the wrong time is how most species end.</p><button class="btn" data-again type="button">Start over as a frog</button>'; pn.querySelector('[data-again]').addEventListener('click', begin); return; }
      if (round >= order.length) { var e = endName(tr, picks); pn.innerHTML = '<h3>You evolved into: ' + esc(e[0]) + '</h3><p>' + esc(e[1]) + '</p><p class="sl-note">Lives left: ' + lives + '. Dragon traits: ' + DR.filter(function (k) { return tr[k]; }).map(function (k) { return TR[k][0]; }).join(', ') + (DR.some(function (k) { return tr[k]; }) ? '' : 'none') + '.</p><button class="btn" data-again type="button">Evolve again</button>'; pn.querySelector('[data-again]').addEventListener('click', begin); return; }
      var p = order[round], opts = [], gd = p.good.slice(), bd = p.bad[0]; opts = gd.concat([bd]).sort(function () { return Math.random() - .5; });
      pn.innerHTML = '<div class="sg-lv">GENERATION ' + (round + 1) + ' OF ' + order.length + ' &nbsp; LIVES ' + '&#9829;'.repeat(lives) + '</div><div class="sg-prs">' + esc(p.t) + '</div><div class="sg-opts">' + opts.map(function (k) { return '<button type="button" class="sg-opt" data-k="' + k + '"><b>' + esc(TR[k][0]) + '</b><small>' + esc(TR[k][1]) + '</small></button>'; }).join('') + '</div><p class="sl-note" data-fb>Pick the trait your descendants will inherit.</p>';
      pn.querySelectorAll('.sg-opt').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-k'), ok = p.good.indexOf(k) >= 0; pn.querySelectorAll('.sg-opt').forEach(function (x) { x.disabled = true; x.classList.add(p.good.indexOf(x.getAttribute('data-k')) >= 0 ? 'good' : 'bad'); }); picks.push(k); if (ok) { if (DR.indexOf(k) >= 0) { tr[k] = 1; } pn.querySelector('[data-fb]').textContent = 'That fits. Your descendants survive' + (DR.indexOf(k) >= 0 ? ' and gain ' + TR[k][0].toLowerCase() + '.' : '.'); } else { lives--; pn.querySelector('[data-fb]').textContent = 'That trait did not help. Many of your descendants did not make it. -1 life.'; }
        draw(); T(function () { round++; show(); }, 1500); }); });
    }
    begin();
  }

  /* ================= ELEMENT LAB ================= */
  var CAT = { alk: ['Alkali metal', '#ff9a8a'], ae: ['Alkaline earth', '#ffcf8a'], tm: ['Transition metal', '#ffe48a'], pt: ['Post-transition metal', '#cfe8a0'], md: ['Metalloid', '#9fe0c0'], nm: ['Nonmetal', '#9ad8ff'], hal: ['Halogen', '#c9b0ff'], ng: ['Noble gas', '#f0a8e0'], ln: ['Lanthanide', '#ffd0e8'], ac: ['Actinide', '#f0b8b8'], un: ['Unknown', '#d8d8d8'] };
  var E = 'H Hydrogen nm|He Helium ng|Li Lithium alk|Be Beryllium ae|B Boron md|C Carbon nm|N Nitrogen nm|O Oxygen nm|F Fluorine hal|Ne Neon ng|Na Sodium alk|Mg Magnesium ae|Al Aluminium pt|Si Silicon md|P Phosphorus nm|S Sulfur nm|Cl Chlorine hal|Ar Argon ng|K Potassium alk|Ca Calcium ae|Sc Scandium tm|Ti Titanium tm|V Vanadium tm|Cr Chromium tm|Mn Manganese tm|Fe Iron tm|Co Cobalt tm|Ni Nickel tm|Cu Copper tm|Zn Zinc tm|Ga Gallium pt|Ge Germanium md|As Arsenic md|Se Selenium nm|Br Bromine hal|Kr Krypton ng|Rb Rubidium alk|Sr Strontium ae|Y Yttrium tm|Zr Zirconium tm|Nb Niobium tm|Mo Molybdenum tm|Tc Technetium tm|Ru Ruthenium tm|Rh Rhodium tm|Pd Palladium tm|Ag Silver tm|Cd Cadmium tm|In Indium pt|Sn Tin pt|Sb Antimony md|Te Tellurium md|I Iodine hal|Xe Xenon ng|Cs Caesium alk|Ba Barium ae|La Lanthanum ln|Ce Cerium ln|Pr Praseodymium ln|Nd Neodymium ln|Pm Promethium ln|Sm Samarium ln|Eu Europium ln|Gd Gadolinium ln|Tb Terbium ln|Dy Dysprosium ln|Ho Holmium ln|Er Erbium ln|Tm Thulium ln|Yb Ytterbium ln|Lu Lutetium ln|Hf Hafnium tm|Ta Tantalum tm|W Tungsten tm|Re Rhenium tm|Os Osmium tm|Ir Iridium tm|Pt Platinum tm|Au Gold tm|Hg Mercury tm|Tl Thallium pt|Pb Lead pt|Bi Bismuth pt|Po Polonium pt|At Astatine hal|Rn Radon ng|Fr Francium alk|Ra Radium ae|Ac Actinium ac|Th Thorium ac|Pa Protactinium ac|U Uranium ac|Np Neptunium ac|Pu Plutonium ac|Am Americium ac|Cm Curium ac|Bk Berkelium ac|Cf Californium ac|Es Einsteinium ac|Fm Fermium ac|Md Mendelevium ac|No Nobelium ac|Lr Lawrencium ac|Rf Rutherfordium tm|Db Dubnium tm|Sg Seaborgium tm|Bh Bohrium tm|Hs Hassium tm|Mt Meitnerium un|Ds Darmstadtium un|Rg Roentgenium un|Cn Copernicium tm|Nh Nihonium un|Fl Flerovium un|Mc Moscovium un|Lv Livermorium un|Ts Tennessine un|Og Oganesson un'.split('|').map(function (s, i) { var p = s.split(' '); return { z: i + 1, s: p[0], n: p[1], c: p[2] }; });
  var BYS = {}; E.forEach(function (e) { BYS[e.s] = e; });
  function pos(z) {
    if (z === 1) { return [1, 1]; } if (z === 2) { return [18, 1]; } if (z <= 4) { return [z - 2, 2]; } if (z <= 10) { return [z + 8, 2]; } if (z <= 12) { return [z - 10, 3]; } if (z <= 18) { return [z, 3]; }
    if (z <= 36) { return [z - 18, 4]; } if (z <= 54) { return [z - 36, 5]; } if (z <= 56) { return [z - 54, 6]; } if (z <= 71) { return [z - 57 + 3, 8]; } if (z <= 86) { return [z - 72 + 4, 6]; } if (z <= 88) { return [z - 86, 7]; } if (z <= 103) { return [z - 89 + 3, 9]; } return [z - 104 + 4, 7];
  }
  var CHG = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Al: 3, Zn: 2, Fe: 3, Cu: 2, Ag: 1, Ni: 2, Co: 2, Mn: 2, Cr: 3, Ti: 4, Sn: 2, Pb: 2, Hg: 2, Cd: 2, Ga: 3 }, AN = { F: [1, 'fluoride'], Cl: [1, 'chloride'], Br: [1, 'bromide'], I: [1, 'iodide'], O: [2, 'oxide'], S: [2, 'sulfide'], N: [3, 'nitride'], P: [3, 'phosphide'], H: [1, 'hydride'] };
  var FLAME = { Li: '#ff4a5a', Na: '#ffd03a', K: '#c08cff', Rb: '#d85cff', Cs: '#9ab8ff', Ca: '#ff8a3a', Sr: '#ff3b3b', Ba: '#9be85a', Cu: '#3cf0a8', Mg: '#fff6e0', Al: '#e8f0ff', Fe: '#ffb060', Zn: '#bfe8ff' };
  var SPEC = {
    'H+O': ['H₂O', 'Water', 'Hydrogen burns in oxygen and makes water. Mixed 2 to 1 it goes off with a loud pop, which is how rockets are fueled.', 'burn', '#9ad8ff', 'Explosive mixture'],
    'H+Cl': ['HCl', 'Hydrogen chloride', 'A sharp gas that dissolves in water to make hydrochloric acid, the acid in your stomach in a much weaker form.', 'burn', '#e8f0a8', 'Corrosive gas'],
    'H+N': ['NH₃', 'Ammonia', 'Made at huge scale with the Haber process, high pressure and heat. Fertilizer for much of the world’s food.', 'gas', '#e8f0ff', 'Pungent gas'],
    'C+H': ['CH₄', 'Methane', 'Natural gas. Carbon bonded to four hydrogens. It burns cleanly but is also a strong greenhouse gas.', 'gas', '#d8e8f8', ''],
    'H+S': ['H₂S', 'Hydrogen sulfide', 'Smells like rotten eggs, and is toxic at higher levels.', 'gas', '#e8e0a0', 'Toxic gas'],
    'F+H': ['HF', 'Hydrogen fluoride', 'Dissolved in water it makes hydrofluoric acid, which can eat glass and is very dangerous to skin.', 'gas', '#cfe8ff', 'Very dangerous'],
    'Br+H': ['HBr', 'Hydrogen bromide', 'A colorless acidic gas that fumes in moist air.', 'gas', '#e8d0b0', 'Corrosive gas'],
    'H+I': ['HI', 'Hydrogen iodide', 'A strong acid gas. Dissolved in water it makes hydroiodic acid.', 'gas', '#d8c0e8', 'Corrosive gas'],
    'C+O': ['CO₂', 'Carbon dioxide', 'Burning carbon in plenty of oxygen gives carbon dioxide, the gas plants breathe in and fizzy drinks hold.', 'burn', '#dfe8ef', ''],
    'N+O': ['NO', 'Nitric oxide', 'Made by lightning and by hot engines. It turns into brown nitrogen dioxide in air.', 'gas', '#e8a070', 'Toxic gas'],
    'O+S': ['SO₂', 'Sulfur dioxide', 'Sulfur burns with a blue flame and a choking smell. It is the gas behind acid rain.', 'burn', '#7aa8ff', 'Choking gas'],
    'O+P': ['P₄O₁₀', 'Phosphorus pentoxide', 'White phosphorus ignites in air and makes thick white smoke of this powder.', 'burn', '#fffaf0', 'Fire hazard'],
    'O+Si': ['SiO₂', 'Silicon dioxide', 'Quartz, sand and the main ingredient of glass.', 'solid', '#f0e6c8', ''],
    'Fe+S': ['FeS', 'Iron sulfide', 'Heat iron filings with sulfur and the mixture glows red as it reacts. You get a dark, brittle solid.', 'glow', '#4a3a3a', ''],
    'C+Fe': ['Fe+C', 'Steel (an alloy)', 'A little carbon in iron makes steel, much stronger than pure iron.', 'solid', '#8a909e', ''],
    'Cu+Zn': ['Cu+Zn', 'Brass (an alloy)', 'Copper and zinc make golden brass, used in instruments and door handles.', 'solid', '#d8b040', ''],
    'Cu+Sn': ['Cu+Sn', 'Bronze (an alloy)', 'Copper and tin make bronze, the metal that named an entire age.', 'solid', '#b87838', ''],
    'F+Xe': ['XeF₄', 'Xenon tetrafluoride', 'A surprise. Xenon is a noble gas, yet it forms compounds with fluorine, the most reactive element.', 'solid', '#f8f8ff', ''],
    'Fe+O': ['Fe₂O₃', 'Iron(III) oxide: rust', 'Iron slowly combines with oxygen to make rust. It is the same reaction as burning, only very slow.', 'slow', '#b8502a', ''],
    'Cl+Na': ['NaCl', 'Sodium chloride: table salt', 'A soft explosive metal and a poisonous green gas become the salt on your table.', 'burn', '#ffd03a', 'Violent reaction'],
    'Mg+O': ['MgO', 'Magnesium oxide', 'Magnesium burns with a blinding white light, used in old camera flashes. Never look straight at it.', 'burn', '#fff6e0', 'Blinding flame'],
    'Ca+O': ['CaO', 'Calcium oxide: quicklime', 'Calcium burns with an orange-red glow and leaves quicklime, used in cement.', 'burn', '#ff8a3a', '']
  };
  function key(a, b) { return [a, b].sort().join('+'); }
  function react(a, b) {
    var A = BYS[a], B = BYS[b]; if (a === b) { return { f: A.s + '₂', nm: A.n + ' (pure)', d: 'Two atoms of the same element just pair up or stay as they are. Pick two different elements to make something new.', fx: 'none', col: '#cfe8f3' }; }
    if (A.c === 'ng' || B.c === 'ng') { var sp0 = SPEC[key(a, b)]; if (!sp0) { return { f: 'No reaction', nm: 'Nothing happens', d: 'Noble gases keep a full outer shell of electrons, so they almost never react. That is why balloons use helium and not hydrogen.', fx: 'none', col: '#cfe8f3', ok: 1 }; } }
    var sp = SPEC[key(a, b)]; if (sp) { return { f: sp[0], nm: sp[1], d: sp[2], fx: sp[3], col: sp[4], hz: sp[5], flame: FLAME[a] || FLAME[b] }; }
    var m = CHG[a] ? A : CHG[b] ? B : null, n = m === A ? B : A;
    if (m && AN[n.s] && !(n.s === 'H' && false)) { var q = CHG[m.s], an = AN[n.s], g = gcd(q, an[0]), nm = an[0] / g, nn = q / g, f = m.s + (nm > 1 ? sub(nm) : '') + n.s + (nn > 1 ? sub(nn) : ''), viol = ['alk', 'ae'].indexOf(m.c) >= 0, hal = n.c === 'hal';
      return { f: f, nm: m.n + ' ' + an[1], d: (viol ? (m.c === 'alk' ? 'Alkali metals are so eager to give up an electron that this reaction is violent. ' : 'Alkaline earth metals react readily, often with a bright flame. ') : '') + m.n + ' gives up ' + q + ' electron' + (q > 1 ? 's' : '') + ' and ' + n.n.toLowerCase() + ' takes ' + an[0] + ', so they join as an ionic compound: ' + f + '.', fx: viol ? 'burn' : hal ? 'glow' : 'solid', col: '#e8e4d8', flame: FLAME[m.s], hz: viol ? 'Violent reaction' : '' }; }
    if ((A.c === 'tm' || A.c === 'pt' || A.c === 'alk' || A.c === 'ae') && (B.c === 'tm' || B.c === 'pt' || B.c === 'alk' || B.c === 'ae')) { return { f: A.s + '+' + B.s, nm: 'A metal mixture (alloy)', d: 'Two metals melted together make an alloy: a blend with different properties from either metal alone.', fx: 'solid', col: '#b8bcc8' }; }
    if (['Au', 'Pt', 'Ir', 'Os'].indexOf(a) >= 0 || ['Au', 'Pt', 'Ir', 'Os'].indexOf(b) >= 0) { return { f: 'No reaction', nm: 'Too noble to react', d: 'Gold, platinum and a few other metals resist reacting with almost anything, which is why gold stays shiny for thousands of years.', fx: 'none', col: '#cfe8f3', ok: 1 }; }
    return { f: 'No notable reaction', nm: 'Nothing obvious', d: 'These two do not react in an obvious way at room temperature. Some pairs need heat, pressure or a catalyst, or react in more complicated ways than this lab can show.', fx: 'none', col: '#cfe8f3', ok: 1 };
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function sub(n) { return String(n).split('').map(function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }).join(''); }
  function beaker(res, fresh) {
    var liq = res ? res.col : '#cfe8f3', fx = res ? res.fx : 'none', o = '<svg class="sg-bk" viewBox="0 0 240 240" role="img" aria-label="A glass beaker for the reaction"><rect width="240" height="240" fill="#e8f1f7"/><rect y="214" width="240" height="26" fill="#b8a888"/><path d="M62 40 L62 200 Q62 214 76 214 L164 214 Q178 214 178 200 L178 40" fill="rgba(210,238,250,.35)" stroke="#6a8aa0" stroke-width="3"/>';
    var lv = res ? 120 : 160; o += '<path d="M64 ' + lv + ' L64 200 Q64 212 76 212 L164 212 Q176 212 176 200 L176 ' + lv + 'z" fill="' + liq + '" opacity="' + (res ? .78 : .5) + '"/>';
    if (fx === 'gas' || fx === 'burn' || fx === 'glow') { for (var i = 0; i < 9; i++) { o += '<circle class="sg-bub" cx="' + (78 + i * 10) + '" cy="' + (196 - (i % 3) * 14) + '" r="' + (3 + i % 3) + '" fill="#fff" opacity=".8" style="animation-delay:' + (i * .17) + 's"/>'; } }
    if (fx === 'burn') { var fc = (res && res.flame) || '#ffb040'; o += '<g class="sg-fl"><path d="M80 ' + (lv + 4) + ' Q92 ' + (lv - 50) + ' 108 ' + (lv + 4) + ' Q116 ' + (lv - 70) + ' 130 ' + (lv + 4) + ' Q146 ' + (lv - 44) + ' 156 ' + (lv + 4) + 'z" fill="' + fc + '" opacity=".9"/><path d="M100 ' + (lv + 4) + ' Q112 ' + (lv - 36) + ' 124 ' + (lv + 4) + 'z" fill="#fff" opacity=".7"/></g>'; if (fresh && res && res.hz) { o += '<circle class="sg-fx" cx="120" cy="130" r="50" fill="' + fc + '" opacity=".5"/>'; } }
    if (fx === 'glow') { o += '<ellipse cx="120" cy="204" rx="40" ry="6" fill="#ff5a2a" opacity=".7"/>'; }
    if (fx === 'solid') { o += '<path d="M84 212 Q120 170 156 212z" fill="' + liq + '" stroke="#555" stroke-width="1.5"/>'; }
    if (fx === 'slow') { o += '<path d="M84 212 Q120 180 156 212z" fill="' + liq + '" stroke="#5a2a14" stroke-width="1.5"/>'; }
    return o + '<path d="M70 44 L70 190" stroke="#fff" stroke-width="3" opacity=".4"/></svg>';
  }
  function elemHTML() { return '<button class="btn alt sl-back sg-back" type="button" data-go="home">&larr; Choose a different game</button><h2>Element Lab</h2><p class="sl-note">Pick any two elements from the periodic table, press React and see what they make. Try hydrogen and oxygen, sodium and chlorine, iron and oxygen, or a noble gas and anything. Discover all the compounds you can.</p><div class="sg-lg">' + Object.keys(CAT).map(function (k) { return '<span><i style="background:' + CAT[k][1] + '"></i>' + CAT[k][0] + '</span>'; }).join('') + '</div><div class="sg-pt" data-pt></div><div class="sg-mix"><div><div data-bk></div></div><div><p class="sl-sel" data-sel>Pick two elements.</p><div class="sl-bar" style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0"><button class="btn" type="button" data-react disabled>React</button><button class="btn alt" type="button" data-clear>Clear</button></div><div class="sg-res" data-res><h3>Waiting for a reaction</h3><p>Choose two elements, then press React.</p></div><div class="sg-dis" data-dis></div></div></div>'; }
  function elem(el) {
    css(); var pt = el.querySelector('[data-pt]'), bk = el.querySelector('[data-bk]'), sel = el.querySelector('[data-sel]'), rb = el.querySelector('[data-react]'), res = el.querySelector('[data-res]'), dis = el.querySelector('[data-dis]'), picks = [], found = {};
    var cells = {}; for (var r = 1; r <= 9; r++) { for (var c = 1; c <= 18; c++) { var d = document.createElement('div'); d.style.gridColumn = c; d.style.gridRow = r; d.style.visibility = 'hidden'; d.className = 'sg-el'; if (r === 8 || r === 9) { d.style.marginTop = r === 8 ? '8px' : '0'; } pt.appendChild(d); cells[c + ',' + r] = d; } }
    E.forEach(function (e) { var p = pos(e.z), b = cells[p[0] + ',' + p[1]]; if (!b) { return; } var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sg-el'; btn.style.gridColumn = p[0]; btn.style.gridRow = p[1]; if (p[1] >= 8) { btn.style.marginTop = p[1] === 8 ? '8px' : '0'; } btn.style.background = CAT[e.c][1]; btn.setAttribute('data-s', e.s); btn.setAttribute('aria-label', e.n + ', atomic number ' + e.z + ', ' + CAT[e.c][0]); btn.innerHTML = '<small>' + e.z + '</small>' + e.s; pt.replaceChild(btn, b); cells[p[0] + ',' + p[1]] = btn; btn.addEventListener('click', function () { var i = picks.indexOf(e.s); if (i >= 0) { picks.splice(i, 1); } else { if (picks.length >= 2) { picks.shift(); } picks.push(e.s); } sync(); }); });
    pt.querySelectorAll('div.sg-el').forEach(function (d) { d.parentNode && d.style.visibility === 'hidden' && (d.style.pointerEvents = 'none'); });
    function sync() { pt.querySelectorAll('button.sg-el').forEach(function (b) { b.classList.toggle('sel', picks.indexOf(b.getAttribute('data-s')) >= 0); }); sel.textContent = picks.length ? picks.map(function (s) { var e = BYS[s]; return e.n + ' (' + e.s + ', ' + CAT[e.c][0].toLowerCase() + ')'; }).join('  +  ') : 'Pick two elements.'; rb.disabled = picks.length < 1; }
    function go() {
      var a = picks[0], b = picks[1] || picks[0]; var r = react(a, b); bk.innerHTML = beaker(r, true); res.innerHTML = '<h3>' + esc(r.f) + (r.nm ? ': ' + esc(r.nm) : '') + '</h3>' + (r.hz ? '<span class="hz">' + esc(r.hz) + '. Never try this at home.</span>' : '') + '<p>' + esc(r.d) + '</p>';
      if (!r.ok && r.f.indexOf('No') !== 0 && r.f !== A_pure(a)) { found[key(a, b)] = r.nm; dis.innerHTML = '<b style="font:700 10px \'IBM Plex Mono\',monospace;width:100%">DISCOVERED (' + Object.keys(found).length + '):</b>' + Object.keys(found).map(function (k) { return '<span>' + esc(found[k]) + '</span>'; }).join(''); }
    }
    function A_pure(a) { return a + '₂'; }
    rb.addEventListener('click', go); el.querySelector('[data-clear]').addEventListener('click', function () { picks = []; sync(); bk.innerHTML = beaker(null); res.innerHTML = '<h3>Waiting for a reaction</h3><p>Choose two elements, then press React.</p>'; });
    bk.innerHTML = beaker(null); sync();
  }
  root.SciGames = { evoHTML: evoHTML, evo: evo, elemHTML: elemHTML, elem: elem, stop: stop, _h: { react: react, E: E, pos: pos, creature: creature } };
})(window);
