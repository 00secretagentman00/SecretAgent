/* FACT FEED: simple, one-line fact blurbs written in each game's own voice and look that drift across the bottom of a game while you play.
   They never take clicks (pointer-events:none) and can be switched off with the small FACTS button. The choice is remembered.
   Topics follow the open game: an overlay (.tg flight, .ad airport, .tc tower) or the page route. All wording lives in TOPICS below.
   These are simple, well-known facts. Anything with a number should be checked against an official source before launch. */
(function (root) {
  'use strict';
  var TOPICS = {
    flight: [
      'Co-pilot here. North, east, south and west are 0, 90, 180 and 270 degrees on the compass.',
      'Airliners cruise between about 30,000 and 40,000 feet. Small prop planes stay much lower, often under 10,000.',
      'We fly high because thin air pushes back less. Less drag means less fuel burned.',
      'Many long-range airliners can fly more than 7,000 miles on one tank of fuel.',
      'Typical cruise speed is about 550 miles per hour.',
      'Speed is in knots up here. One knot is a little faster than one mile per hour.',
      'The cabin is pressurized to feel like a mountain town, not like 35,000 feet.',
      'We take off and land facing into the wind. It gives the wings extra lift.',
      'Runway numbers are the compass heading divided by ten. Runway 27 points west.',
      'The Wright brothers’ first flight, in 1903, lasted about 12 seconds.',
      'Flaps are the panels on the back of the wings. They let us fly slowly enough to land.'
    ],
    airport: [
      'Terminal info: every airport has a three-letter code. LAX is Los Angeles and JFK is New York.',
      'Security reminder: carry-on liquids must be in containers of 3.4 ounces (100 ml) or less.',
      'Security reminder: baseball bats and knives go in checked bags, never carry-ons.',
      'Security reminder: fireworks are not allowed on a plane at all.',
      'Your boarding pass shows your seat, your gate and your boarding time.',
      'Moving walkway tip: stand on the right, walk on the left.',
      'Airlines weigh bags because a lighter plane burns less fuel.',
      'A busy airport can land a plane every minute, all day and night.'
    ],
    tower: [
      'Tower radio: we keep planes apart with different heights, headings and runways.',
      'Tower radio: runway numbers are the compass heading divided by ten. Runway 27 points west, and 9 points east.',
      'Heading check: north is 0 degrees, east is 90, south is 180 and west is 270.',
      'Airliners cruise at 30,000 to 40,000 feet. Planes on approach are much lower.',
      'Planes land into the wind when they can. It slows them over the ground.',
      'A holding pattern is an oval racetrack in the sky where planes wait their turn.',
      'Radar sends out radio waves and listens for the echo to find planes.',
      'Pilots read each instruction back so we know it was heard.',
      'Many long-range airliners can fly over 7,000 miles on one tank of fuel.'
    ],
    pirates: [
      'Ship’s log: cannonballs be cast iron. Molten iron was poured into a round mold.',
      'Ship’s log: chain shot be two balls joined by a chain. It tears down sails and rope.',
      'Ship’s log: grapeshot be a bag of small iron balls, a giant shotgun for close fights.',
      'Ship’s log: gunpowder be charcoal, sulfur and saltpeter.',
      'A big warship like HMS Victory carried around 800 sailors.',
      'Pirate ships carried big crews so they could fight and board other ships.',
      'A ship floats because it pushes aside water equal to its own weight. Sailors call it buoyancy.',
      'An iron ship floats because the hull is hollow. It is mostly air inside.',
      'Warships were built of oak. It is strong and hard to splinter.',
      'Left on a ship be port. Right be starboard.',
      'Ship speed is in knots. The name comes from knots tied in a rope thrown overboard.'
    ],
    submarine: [
      'Sonar log: a sub dives by flooding its ballast tanks. It rises by blowing the water out with air.',
      'Sonar log: a periscope uses mirrors or prisms to see above the waves while hidden.',
      'Sonar log: sonar sends out sound and listens for echoes. Sound carries far better underwater than light.',
      'Sound moves about four times faster in water than in air.',
      'The first submarine used in war was the Turtle, in 1776. It held one person.',
      'Nuclear subs can stay under for months. Food for the crew is the limit.',
      'A torpedo is a self-powered underwater missile.',
      'Left on a ship is port. Right is starboard.'
    ],
    wonders: [
      'Traveler’s note: of the Seven Wonders of the Ancient World, only the Great Pyramid of Giza still stands.',
      'The Great Pyramid was about 481 feet tall when it was built.',
      'A balloon rises because the air inside is hotter, and so lighter, than the air outside.',
      'A balloon pilot cannot steer. They go up or down to find winds blowing the right way.',
      'The first people to fly did it in a hot air balloon in France in 1783.',
      'North, east, south and west are the four compass directions.',
      'The higher you fly, the farther away the horizon gets.'
    ],
    space: [
      'Incoming transmission: light from the Sun takes about 8 minutes to reach Earth.',
      'Incoming transmission: the Moon is about 239,000 miles away.',
      'The Earth is about 8,000 miles wide.',
      'Proxima Centauri is the nearest star after the Sun. Its light takes about 4 years to reach us.',
      'Voyager 1 is the farthest human-made object from Earth.',
      'The Milky Way has hundreds of billions of stars.',
      'The Moon’s gravity is about one sixth of Earth’s.',
      'Saturn’s rings are made of ice and rock.'
    ],
    robots: [
      'SYSTEM LOG: the word “robot” comes from a Czech word for forced labor, first used in a 1920 play.',
      'SYSTEM LOG: the first industrial robot, Unimate, started work at a car factory in 1961.',
      'SYSTEM LOG: Mars rovers Curiosity and Perseverance are robots exploring for scientists.',
      'SYSTEM LOG: in 2012 a four-legged robot called Cheetah ran 28 miles per hour, faster than any human sprinter.',
      'SYSTEM LOG: humanoid robots like Atlas can run, jump and do backflips.',
      'Factory robot arms weld, paint and lift heavy parts all day.',
      'A robot needs sensors to see and feel, a brain to decide, and motors to move.'
    ],
    science: [
      'Lab note: water boils at 100 degrees Celsius at sea level.',
      'Lab note: water freezes at 0 degrees Celsius.',
      'Lab note: sound travels about 767 miles per hour in air at sea level.',
      'Lab note: light travels about 186,000 miles every second.',
      'About 60 percent of your body is water.',
      'Everything is made of tiny particles called atoms.',
      'The Moon’s gravity is about one sixth of Earth’s.'
    ],
    sky: [
      'Radio check: the speed of sound is about 767 miles per hour at sea level. Faster than that is supersonic.',
      'Radio check: Chuck Yeager was the first to fly faster than sound, in 1947.',
      'Radar finds planes by bouncing radio waves off them.',
      'Fighter jets can climb tens of thousands of feet in a minute.',
      'North, east, south and west are 0, 90, 180 and 270 degrees on a compass.'
    ],
    toys: [
      'Toy box fact: the teddy bear is named after President Theodore “Teddy” Roosevelt.',
      'Toy box fact: LEGO comes from two Danish words meaning “play well.”',
      'The Slinky was invented by accident in 1943 when an engineer dropped a spring.',
      'The first Barbie doll went on sale in 1959.',
      'Yo-yos are thousands of years old. Ancient Greeks played with them.'
    ],
    photo: [
      'Finish line: a photo-finish camera records only the thin line at the finish, over and over, to see who crossed first.',
      'Finish line: photo finishes were first used at the Olympic Games in 1948.',
      'A shutter open for a thousandth of a second freezes fast motion.',
      'Human reaction time is about two tenths of a second.'
    ],
    bar: [
      'Bar tab: in the United States a standard shot is 1.5 ounces (44 ml).',
      'Bar tab: proof is double the alcohol percentage. An 80 proof drink is 40 percent alcohol.',
      'Big ice cubes melt slower than small ones, so they water a drink down less.',
      'A citrus twist adds aroma because the peel oils spray over the drink.'
    ],
    bigfoot: [
      'Field journal: Bigfoot is also called Sasquatch, a name from a Native American word.',
      'Field journal: the famous Bigfoot film was shot in California in 1967.',
      'No Bigfoot has ever been scientifically confirmed.',
      'Many forest animals are active at night. Scientists call them nocturnal.'
    ],
    rooftop: [
      'Briefing: a helicopter makes lift by pushing air down with its spinning blades.',
      'Briefing: a helipad is marked with a big letter H, usually inside a circle.',
      'Helicopters can hover, fly backward and land almost anywhere flat.',
      'Hotels post fire exit maps on the back of the room door.'
    ],
    campaign: [
      'Primary: in many countries, a party holds a primary to choose its candidate before the main election.',
      'Opposition research: campaigns study their rivals\u2019 public records, speeches and voting histories.',
      'Electoral map: many elections are decided state by state or district by district, not by one national tally.',
      'Swing state: a place where neither side is sure to win, so campaigns spend extra time there.',
      'Turnout: the share of eligible voters who actually cast a ballot.',
      'Everything in this game is invented: the Republic of Veridia, its states, parties and candidates.'
    ],
    tycoon: [
      'Deed office: rent is what you pay to use a property that someone else owns.',
      'Deed office: owning every city in a region lets you charge double rent here.',
      'Atlas entry: the Panama Canal links the Atlantic and Pacific oceans.',
      'Atlas entry: Reykjavik, Iceland, is the northernmost capital of an independent country.',
      'Atlas entry: Cairo sits on the Nile river.',
      'Atlas entry: London stands on the River Thames.',
      'Atlas entry: Lagos is the largest city in Nigeria.',
      'Atlas entry: Auckland is the largest city in New Zealand.',
      'Atlas entry: Honolulu is on the Hawaiian island of Oahu.',
      'Atlas entry: Tokyo is the capital of Japan and Nairobi is the capital of Kenya.',
      'Atlas entry: this map puts the North Pole in the middle. The oceans and continents wrap around it.',
      'Deed office: a bank holds your cash, your cities and your towers. Together they make your net worth.'
    ],
    island: [
      'Atlas entry: an island is land surrounded by water. Greenland is the biggest.',
      'Atlas entry: the Hawaiian Islands were built by volcanoes rising from the sea floor.',
      'Coral islands are built from the skeletons of tiny sea animals.',
      'North, east, south and west are the four compass directions.'
    ]
  };
  /* each game gets its own look: bg, text, accent, font */
  var LOOK = {
    campaign: ['rgba(10,28,48,.88)', '#eef3fb', '#ffd34a', '"IBM Plex Mono",monospace'],
    flight: ['rgba(20,16,6,.82)', '#ffd98a', '#ffb347', '"IBM Plex Mono",monospace'], airport: ['rgba(12,40,80,.84)', '#ffffff', '#ffd34a', '"IBM Plex Sans",sans-serif'],
    tower: ['rgba(4,16,10,.86)', '#baffd0', '#7dff9d', '"IBM Plex Mono",monospace'], pirates: ['rgba(58,36,16,.88)', '#f6e7c4', '#c8923a', '"Special Elite",Georgia,serif'],
    submarine: ['rgba(4,22,24,.86)', '#bff6e8', '#2fe0c2', '"IBM Plex Mono",monospace'], wonders: ['rgba(40,28,10,.84)', '#fff1cf', '#e2b04a', 'Georgia,serif'],
    space: ['rgba(10,6,30,.86)', '#e5dcff', '#9d7bff', '"IBM Plex Mono",monospace'], robots: ['rgba(6,10,20,.88)', '#9fe8ff', '#ff4d4d', '"IBM Plex Mono",monospace'],
    science: ['rgba(8,30,40,.85)', '#e6fbff', '#46d1e6', '"IBM Plex Sans",sans-serif'], sky: ['rgba(10,22,40,.86)', '#d6ecff', '#5fb4ff', '"IBM Plex Mono",monospace'],
    toys: ['rgba(80,40,100,.85)', '#fff0ff', '#ff8fd0', '"Special Elite",sans-serif'], photo: ['rgba(16,16,16,.86)', '#ffffff', '#ffd34a', '"IBM Plex Mono",monospace'],
    bar: ['rgba(40,14,10,.86)', '#ffe9c9', '#e0623a', '"Special Elite",Georgia,serif'], bigfoot: ['rgba(10,26,14,.86)', '#dff5d2', '#7ec850', '"Special Elite",Georgia,serif'],
    rooftop: ['rgba(20,24,30,.86)', '#ffffff', '#ff9d2e', '"IBM Plex Mono",monospace'], tycoon: ['rgba(6,24,40,.88)', '#f1f7ff', '#ffd34a', '"IBM Plex Mono",monospace'], island: ['rgba(10,40,50,.85)', '#eafaff', '#4fd0c0', 'Georgia,serif']
  };
  var ROUTE = { campaign: 'campaign', airportdash: 'airport', gatedash: 'airport', towercontrol: 'tower', pirates: 'pirates', submarine: 'submarine', wonders: 'wonders', g7brawl: 'space', ufoabduct: 'space', flatearth: 'robots', sciencelab: 'science', skystrike: 'sky', trench: 'toys', photofinish: 'photo', barkeep: 'bar', bigfoot: 'bigfoot', rooftop: 'rooftop', conquest: 'island', islandconquest: 'island', tycoon: 'tycoon' };
  var on = true, el = null, btn = null, cur = '', queue = [], phase = 0, tm = 0, nextAt = 0;
  try { on = localStorage.getItem('facts-off') !== '1'; } catch (e) { }
  function topic() {
    if (document.querySelector('.tg')) { return 'flight'; } if (document.querySelector('.ad')) { return 'airport'; } if (document.querySelector('.tc')) { return 'tower'; }
    var h = (location.hash || '').replace(/^#\/?/, '').split(/[/?]/)[0].replace(/^cab-/, ''); return ROUTE[h] || '';
  }
  function css() {
    if (document.getElementById('ff-css')) { return; }
    var s = document.createElement('style'); s.id = 'ff-css';
    s.textContent = '.ff{--bg:rgba(10,14,24,.72);--fg:#f3efe0;--ac:#2aa7a0;--ff:"IBM Plex Sans",system-ui,sans-serif;position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:10070;max-width:min(78vw,380px);pointer-events:none;background:var(--bg);color:var(--fg);border-left:4px solid var(--ac);border-radius:6px;padding:6px 10px;font:500 12.5px/1.35 var(--ff);opacity:0;transform:translateY(6px);transition:opacity .6s,transform .6s}.ff.on{opacity:1;transform:none}.ff.top{left:auto;right:10px;bottom:auto;top:152px;max-width:min(70vw,300px)}.ff.in{position:absolute;left:0;right:0;margin:0 auto;bottom:12px;width:max-content;max-width:88%;z-index:4;font-size:12px;text-align:center;border-left:0;border-bottom:3px solid var(--ac)}.ff i{display:block;font:700 9.5px "IBM Plex Mono",monospace;font-style:normal;letter-spacing:.1em;text-transform:uppercase;color:var(--ac);margin-top:2px;opacity:.85}' +
      '.ff-t{position:absolute;right:8px;bottom:8px;top:auto;z-index:7;width:28px;height:28px;min-height:0;padding:0;background:rgba(10,14,24,.78);color:#f3efe0;border:2px solid rgba(255,255,255,.7);border-radius:50%;font:italic 700 16px/1 Georgia,"Times New Roman",serif;cursor:pointer;opacity:.9;display:flex;align-items:center;justify-content:center}.ff-t.new:after{content:"";position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:50%;background:#ffd34a;box-shadow:0 0 0 0 rgba(255,211,74,.8);animation:ffdot 1.4s ease-out infinite}@keyframes ffdot{to{box-shadow:0 0 0 9px rgba(255,211,74,0)}}.ff-t:hover,.ff-t:focus-visible{opacity:1;outline:none;border-color:#fff}@media(prefers-reduced-motion:reduce){.ff{transition:none}}';
    document.head.appendChild(s);
  }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function ensure() { if (!el) { el = document.createElement('div'); el.className = 'ff'; el.setAttribute('aria-live', 'off'); document.body.appendChild(el); } return el; }
  var lastCv = null;
  function hostFor(t) {
    var ov = document.querySelector('.tg') || document.querySelector('.ad') || document.querySelector('.tc'), cv, h;
    if (ov) { h = ov.querySelector('.tc-box'); if (!h) { cv = ov.querySelector('canvas'); h = cv && cv.parentElement; } }
    else { cv = document.querySelector('canvas'); h = cv && cv.parentElement; }
    lastCv = h ? (ov ? (ov.querySelector('.tc-box canvas') || ov.querySelector('canvas')) : document.querySelector('canvas')) : null;
    if (h && getComputedStyle(h).position === 'static') { h.style.position = 'relative'; }
    return h || null;
  }
  /* Facts now live behind a small "i" button in the corner of the game, so they never cover the instructions. Tap it for a fact; tap again (or anywhere on the card) to close it. */
  var pending = null, openT = 0;
  function paint(t) {
    var L = LOOK[t] || LOOK.flight, e = ensure(), host = hostFor(t); if (!host) { return null; }
    e.className = 'ff in' + (e.classList.contains('on') ? ' on' : ''); if (e.parentNode !== host) { host.appendChild(e); }
    if (btn && btn.parentNode !== host) { host.appendChild(btn); }
    e.style.setProperty('--bg', L[0]); e.style.setProperty('--fg', L[1]); e.style.setProperty('--ac', L[2]); e.style.setProperty('--ff', L[3]); return e;
  }
  function place(e) { if (!e) { return; } e.style.cssText += ';position:absolute;left:auto;right:8px;top:auto;bottom:42px;margin:0;width:max-content;max-width:min(300px,86%);text-align:left;pointer-events:auto;cursor:pointer;z-index:6'; }
  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function hide() { clearTimeout(openT); if (el) { el.classList.remove('on'); } if (btn) { btn.setAttribute('aria-expanded', 'false'); } }
  function show(t, text, src) { css(); var e = paint(t); if (!e) { return; } e.innerHTML = esc(text) + (src ? '<i>' + esc(src) + '</i>' : ''); place(e); e.classList.add('on'); if (btn) { btn.classList.remove('new'); btn.setAttribute('aria-expanded', 'true'); } clearTimeout(openT); openT = setTimeout(hide, 14000); }
  /* a game can offer a specific fact: the "i" gets a glowing dot and shows that fact next */
  function say(t, text, src) { css(); pending = { t: t, text: text, src: src }; if (btn) { btn.classList.add('new'); } }
  function onClick() { var t = topic(); if (!t) { return; } if (el && el.classList.contains('on')) { hide(); return; } if (pending) { var p = pending; pending = null; show(p.t || t, p.text, p.src); return; } if (!queue.length) { queue = shuf(TOPICS[t] || TOPICS.flight); } show(t, queue.shift()); }
  function tick() {
    var t = topic(), now = Date.now();
    if (t !== cur) { cur = t; queue = t ? shuf(TOPICS[t]) : []; hide(); pending = null; nextAt = now + 15000; }
    if (!t) { if (btn) { btn.style.display = 'none'; } return; }
    css(); if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ff-t'; btn.textContent = 'i'; btn.setAttribute('aria-label', 'Show a fun fact about this game'); btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.addEventListener('click', onClick); document.body.appendChild(btn); }
    var hh = hostFor(t); if (!hh) { btn.style.display = 'none'; hide(); return; } if (btn.parentNode !== hh) { hh.appendChild(btn); } btn.style.display = '';
    if (el && !el.dataset.b) { el.dataset.b = '1'; el.addEventListener('click', hide); }
    if (now >= nextAt && !(el && el.classList.contains('on'))) { btn.classList.add('new'); nextAt = now + 40000; }
  }
  function toggle() { onClick(); }
  root.FactFeed = { toggle: toggle, say: say, TOPICS: TOPICS };
  setInterval(tick, 700);
})(window);
