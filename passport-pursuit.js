/* PASSPORT PURSUIT: a globe-trotting detective game in the spirit of the 90s geography-chase floppies.
   A thief has stolen a treasure and fled across the world. Question witnesses, read the clues (landmarks, currencies, languages),
   fly to the right city, gather the suspect's description, and make the arrest before the deadline.
   PassportPursuit.mount(host, {onExit, noEject}) -> {destroy, setPaused}. Original characters; all art and sound are drawn/synthesised in code. */
(function (root) {
  'use strict';
  var CITIES = [
    { id: 'paris', n: 'Paris', c: 'France', lm: 'the Eiffel Tower', cur: 'the euro', lang: 'French', f: 'The Eiffel Tower was completed in 1889.', h: 210 },
    { id: 'tokyo', n: 'Tokyo', c: 'Japan', lm: 'the Shibuya Crossing', cur: 'the yen', lang: 'Japanese', f: 'Tokyo hosted the Summer Olympics in 1964 and again in 2021 (the Games postponed from 2020).', h: 340 },
    { id: 'cairo', n: 'Cairo', c: 'Egypt', lm: 'the Pyramids of Giza', cur: 'the Egyptian pound', lang: 'Arabic', f: 'The Great Pyramid of Giza was built for the pharaoh Khufu about 4,500 years ago.', h: 40 },
    { id: 'rome', n: 'Rome', c: 'Italy', lm: 'the Colosseum', cur: 'the euro', lang: 'Italian', f: 'The Colosseum opened in the year 80 AD.', h: 20 },
    { id: 'rio', n: 'Rio de Janeiro', c: 'Brazil', lm: 'Christ the Redeemer', cur: 'the Brazilian real', lang: 'Portuguese', f: 'Christ the Redeemer was completed in 1931.', h: 150 },
    { id: 'sydney', n: 'Sydney', c: 'Australia', lm: 'the Opera House', cur: 'the Australian dollar', lang: 'English', f: 'The Sydney Opera House officially opened in 1973.', h: 190 },
    { id: 'delhi', n: 'New Delhi', c: 'India', lm: 'India Gate', cur: 'the Indian rupee', lang: 'Hindi', f: 'India Gate is a war memorial in the middle of New Delhi.', h: 28 },
    { id: 'cusco', n: 'Cusco', c: 'Peru', lm: 'Machu Picchu', cur: 'the Peruvian sol', lang: 'Spanish', f: 'Machu Picchu was built by the Inca in the 15th century.', h: 120 },
    { id: 'london', n: 'London', c: 'United Kingdom', lm: 'Big Ben', cur: 'the pound sterling', lang: 'English', f: 'Big Ben is actually the nickname of the great bell, not the clock tower.', h: 225 },
    { id: 'istanbul', n: 'Istanbul', c: 'Türkiye', lm: 'the Hagia Sophia', cur: 'the Turkish lira', lang: 'Turkish', f: 'Istanbul sits on two continents, Europe and Asia, divided by the Bosphorus strait.', h: 10 },
    { id: 'beijing', n: 'Beijing', c: 'China', lm: 'the Forbidden City', cur: 'the yuan', lang: 'Mandarin Chinese', f: 'The Forbidden City was the home of Chinese emperors for about five hundred years.', h: 0 },
    { id: 'capetown', n: 'Cape Town', c: 'South Africa', lm: 'Table Mountain', cur: 'the rand', lang: 'Afrikaans', f: 'Table Mountain is a flat-topped mountain that looks over Cape Town.', h: 160 },
    { id: 'athens', n: 'Athens', c: 'Greece', lm: 'the Acropolis', cur: 'the euro', lang: 'Greek', f: 'The Parthenon on the Acropolis dates from the 5th century BC.', h: 215 },
    { id: 'bangkok', n: 'Bangkok', c: 'Thailand', lm: 'the Grand Palace', cur: 'the baht', lang: 'Thai', f: 'Thais call their capital Krung Thep.', h: 45 },
    { id: 'reykjavik', n: 'Reykjavik', c: 'Iceland', lm: 'Hallgrímskirkja church', cur: 'the Icelandic króna', lang: 'Icelandic', f: 'Reykjavik is often described as the world’s northernmost capital of a sovereign state.', h: 195 },
    { id: 'toronto', n: 'Toronto', c: 'Canada', lm: 'the CN Tower', cur: 'the Canadian dollar', lang: 'English', f: 'The CN Tower is about 553 metres tall.', h: 205 }
  ];
  var HAIR = ['red', 'silver', 'black', 'blond'], HOBBY = ['plays chess', 'collects stamps', 'dances the tango', 'does crosswords'], RIDE = ['rides a scooter', 'takes taxis', 'drives a vintage car', 'rides a bicycle'];
  var NAMES = ['Baron Quill', 'Madame Zora', 'Lola Fenwick', 'Count Ruiz', 'Sasha Pike', 'Mr. Tallow', 'Inez Marlowe', 'Otto Blythe'];
  var LOOT = ['the Jade Compass', 'the Silver Passport', 'the Golden Globe', 'the Emerald Ticket', 'the Ruby Stamp'];
  var WIT = ['A baggage handler', 'A street vendor', 'A museum guard', 'A taxi driver', 'A hotel clerk', 'A cafe waiter', 'A ticket seller'];
  var DAYN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var CSS = '.pp{position:relative;width:100%;aspect-ratio:8/5;overflow:hidden;background:#000;container-type:size;font:14px/1.3 "IBM Plex Mono",monospace;-webkit-user-select:none;user-select:none}' +
    '.pp-st{position:absolute;left:0;top:0;width:800px;height:500px;transform-origin:0 0;background:#0000a8;color:#fff}.pp *{box-sizing:border-box}' +
    '.pp-hd{position:absolute;left:0;top:0;width:800px;height:34px;background:#00a8a8;color:#000;display:flex;align-items:center;padding:0 10px;gap:12px;font-weight:700}.pp-hd span{flex:1}' +
    '.pp-b{background:#a8a8a8;color:#000;border:2px solid #fff;border-right-color:#555;border-bottom-color:#555;font:700 13px "IBM Plex Mono",monospace;padding:5px 12px;cursor:pointer}.pp-b:hover,.pp-b:focus-visible{background:#ffff54;outline:0}.pp-b:disabled{color:#666;cursor:default;background:#a8a8a8}' +
    '.pp-sc{position:absolute;left:12px;top:44px;width:400px;height:236px;border:3px solid #fff;background:#000}.pp-sc canvas{display:block;width:400px;height:230px;image-rendering:pixelated}' +
    '.pp-info{position:absolute;left:424px;top:44px;width:364px;height:236px;border:3px solid #fff;padding:10px 12px;overflow:hidden}.pp-info h2{margin:0 0 4px;font-size:20px;color:#ffff54}.pp-info p{margin:4px 0}.pp-fx{color:#54ffff}' +
    '.pp-dlg{position:absolute;left:12px;top:290px;width:776px;height:130px;border:3px solid #fff;background:#000;padding:10px 14px;overflow:auto;font-size:15px}.pp-dlg b{color:#54ff54}.pp-dlg .pp-bad{color:#ff5454}.pp-dlg .pp-ch{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px}' +
    '.pp-act{position:absolute;left:12px;top:430px;width:776px;display:flex;gap:10px;flex-wrap:wrap}.pp-tg{margin-left:auto}' +
    '.pp-ov{position:absolute;inset:0;z-index:5;background:rgba(0,0,40,.92);display:flex;align-items:center;justify-content:center;text-align:center}.pp-ov>div{width:560px;border:4px double #fff;padding:20px 26px;background:#0000a8}.pp-ov h1{margin:0 0 8px;font-size:30px;color:#ffff54;letter-spacing:.1em}.pp-ov p{margin:6px 0}' +
    '.pp-ln{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px}.pp-ln button{width:150px;padding:6px;text-align:center;font-size:12px}' +
    '.pp-tu{position:absolute;inset:0;z-index:8;background:rgba(0,0,40,.94);display:flex;align-items:center;justify-content:center}.pp-tu>div{width:640px;border:4px double #fff;padding:18px 26px;background:#0000a8}.pp-tu h2{margin:0 0 8px;color:#ffff54;font-size:22px}.pp-tu p{margin:6px 0;font-size:15px}.pp-tu .pp-ex{background:#000;border:2px solid #54ffff;padding:8px 10px;margin:10px 0;color:#54ffff}.pp-tu .pp-nv{display:flex;justify-content:space-between;align-items:center;margin-top:14px}.pp-doss{color:#fff}.pp-doss li{margin:3px 0}';
  var styled = false;
  function css() { if (styled) { return; } styled = true; var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function byId(id) { return CITIES.filter(function (c) { return c.id === id; })[0]; }
  function beepFn() { var ac = null; return function (f, d, ty, v) { try { var A = root.AudioContext || root.webkitAudioContext; ac = ac || new A(); var o = ac.createOscillator(), g = ac.createGain(); o.type = ty || 'square'; o.frequency.value = f; g.gain.setValueAtTime(v || .04, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + (d || .08)); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (d || .08) + .02); } catch (e) { /* optional */ } }; }
  function rank(n) { return n >= 5 ? 'Master Spy' : n >= 3 ? 'Special Agent' : n >= 2 ? 'Senior Agent' : n >= 1 ? 'Field Agent' : 'Rookie'; }

  function mount(host, opts) {
    css(); opts = opts || {};
    var beep = beepFn(), facts = true, paused = false, dead = false, raf = 0, t = 0;
    var el = document.createElement('div'); el.className = 'pp';
    el.innerHTML = '<div class="pp-st"><div class="pp-hd"><span class="pp-case">PASSPORT PURSUIT</span><b class="pp-time"></b>' + (opts.noEject ? '' : '<button type="button" class="pp-b pp-eject" style="padding:1px 8px">Eject disk</button>') + '</div>' +
      '<div class="pp-sc"><canvas width="400" height="230" aria-hidden="true"></canvas></div><div class="pp-info" aria-live="polite"></div><div class="pp-dlg" aria-live="polite"></div><div class="pp-act"></div><div class="pp-ov"></div></div>';
    host.appendChild(el);
    var st = el.querySelector('.pp-st'), cv = el.querySelector('canvas'), g = cv.getContext('2d'), info = el.querySelector('.pp-info'), dlg = el.querySelector('.pp-dlg'), act = el.querySelector('.pp-act'), ov = el.querySelector('.pp-ov'), tm = el.querySelector('.pp-time');
    function fit() { st.style.transform = 'scale(' + (el.clientWidth / 800) + ')'; } fit(); var ro = root.ResizeObserver ? new ResizeObserver(fit) : null; if (ro) { ro.observe(el); }
    var G = { solved: 0, mode: 'title', flying: 0 }, C = null;
    function clock() { var h = Math.max(0, C.left), used = C.limit - h, d = Math.floor((9 + used) / 24) % 7, hh = Math.floor(9 + used) % 24; return DAYN[d] + ' ' + ((hh % 12) || 12) + ':00 ' + (hh < 12 ? 'AM' : 'PM'); }

    function newCase() {
      var n = G.solved, len = Math.min(8, 4 + n), limit = Math.max(72, 130 - n * 12);
      var route = shuffle(CITIES).slice(0, len + 1), culprit = pick(NAMES);
      var sus = shuffle(NAMES).slice(0, 8).map(function (nm) { return { n: nm }; });
      // culprit traits; decoys differ in at least two traits
      var ct = { hair: pick(HAIR), hobby: pick(HOBBY), ride: pick(RIDE) };
      var cul = { n: culprit, hair: ct.hair, hobby: ct.hobby, ride: ct.ride };
      var decoys = shuffle(NAMES.filter(function (x) { return x !== culprit; })).slice(0, 3).map(function (nm) {
        var d = { n: nm }, keys = shuffle(['hair', 'hobby', 'ride']), sets = { hair: HAIR, hobby: HOBBY, ride: RIDE };
        keys.forEach(function (k, i) { var other = sets[k].filter(function (v) { return v !== ct[k]; }); d[k] = i < 2 ? pick(other) : (Math.random() < .5 ? ct[k] : pick(other)); });
        return d;
      });
      C = { route: route, i: 0, at: route[0].id, left: limit, limit: limit, cul: cul, line: shuffle(decoys.concat([cul])), got: {}, asked: {}, loot: pick(LOOT), log: [], over: false, visited: [route[0].id] };
      G.mode = 'play'; ov.style.display = 'none';
      say('<b>HQ:</b> Agent, ' + esc(C.loot) + ' has been stolen. The thief flew out of <b>' + esc(route[0].n) + '</b>. You have until Sunday evening. Question witnesses, follow the clues and fly to the right city. Good luck!');
      refresh();
    }
    function curCity() { return byId(C.at); }
    function onTrail() { return C.at === C.route[C.i].id; }
    function say(h) { dlg.innerHTML = h; }
    function spend(h) { C.left -= h; if (C.left <= 0) { C.left = 0; lose('Time is up. The thief has vanished with ' + C.loot + '.'); return false; } return true; }
    function lose(m) { C.over = true; G.mode = 'over'; beep(200, .4, 'sawtooth', .05); ov.style.display = 'flex'; ov.innerHTML = '<div><h1>CASE COLD</h1><p>' + m + '</p><p>Rank: ' + rank(G.solved) + ' &middot; Cases solved: ' + G.solved + '</p><div class="pp-ln"><button type="button" class="pp-b pp-new">New case</button></div></div>'; ov.querySelector('.pp-new').onclick = function () { G.solved = 0; newCase(); }; refresh(); }
    function hint(next) {
      var kind = pick(['lm', 'cur', 'lang']), val = next[kind], t0 = '';
      if (kind === 'lm') { t0 = 'bought a postcard showing <b>' + esc(val) + '</b>'; }
      else if (kind === 'cur') { t0 = 'asked where to change money into <b>' + esc(val) + '</b>'; }
      else { t0 = 'was practising <b>' + esc(val) + '</b> phrases'; }
      return { kind: kind, text: t0 };
    }
    function ask() {
      var city = curCity(), key = city.id;
      if (C.asked[key]) { say('You already questioned a witness here.'); return; }
      C.asked[key] = 1; if (!spend(3)) { return; } beep(520, .06);
      var w = pick(WIT);
      if (!onTrail()) { say('<b>' + w + ':</b> <span class="pp-bad">I haven’t seen anyone like that. You’re on the wrong trail, agent. Try another city.</span>'); refresh(); return; }
      var k = ['hair', 'hobby', 'ride'], i = C.i, out = '', cu = C.cul;
      if (i >= 1 && i <= 3) { var key2 = k[i - 1]; C.got[key2] = cu[key2]; var phr = key2 === 'hair' ? 'had <b>' + cu.hair + '</b> hair' : key2 === 'hobby' ? '<b>' + cu.hobby + '</b>' : '<b>' + cu.ride + '</b>'; out += ' I noticed the suspect ' + phr + '.'; }
      if (i < C.route.length - 1) { var nx = C.route[i + 1], h = hint(nx); C.log.push(h.text.replace(/<[^>]+>/g, '')); out = '<b>' + w + ':</b> Someone like that ' + h.text + '.' + out; }
      else { out = '<b>' + w + ':</b> The thief is still here, right now! Make the arrest. Check the dossier first.'; }
      say(out); refresh();
    }
    function fly() {
      var city = curCity(), nx = C.route[C.i + 1], correct = nx ? nx.id : null;
      var pool = CITIES.filter(function (c) { return c.id !== city.id && c.id !== correct; });
      var opts2 = shuffle(shuffle(pool).slice(0, 2).concat(nx ? [nx] : [shuffle(pool)[2]]));
      if (!onTrail()) { var back = C.route[C.i]; opts2 = shuffle(shuffle(pool.filter(function (c) { return c.id !== back.id; })).slice(0, 2).concat([back])); }
      say('<b>Book a flight to:</b><div class="pp-ch">' + opts2.map(function (c) { return '<button type="button" class="pp-b pp-fl" data-id="' + c.id + '">' + esc(c.n) + ' (12h)</button>'; }).join('') + '<button type="button" class="pp-b pp-fx">Cancel</button></div>');
      dlg.querySelector('.pp-fx').onclick = function () { say('Where next?'); };
      Array.prototype.forEach.call(dlg.querySelectorAll('.pp-fl'), function (b) { b.onclick = function () { goTo(b.dataset.id); }; });
    }
    function goTo(id) {
      if (!spend(12)) { return; } beep(300, .15, 'sawtooth', .03); beep(500, .2, 'triangle', .03);
      G.flying = 1.1; var from = C.at; C.at = id;
      var rt = C.route[C.i + 1];
      if (rt && id === rt.id) { C.i++; }
      refresh();
      var c = curCity();
      if (onTrail()) { say('You land in <b>' + esc(c.n) + '</b>, ' + esc(c.c) + '. This is where the trail leads. Question a witness.'); }
      else { say('You land in <b>' + esc(c.n) + '</b>. <span class="pp-bad">Something feels off. Ask around.</span>'); }
    }
    function dossier() {
      var k = C.got, l = '';
      l += '<li>Hair: ' + (k.hair ? '<b>' + k.hair + '</b>' : '???') + '</li><li>Hobby: ' + (k.hobby ? '<b>' + k.hobby + '</b>' : '???') + '</li><li>Travels: ' + (k.ride ? '<b>' + k.ride + '</b>' : '???') + '</li>';
      var trail = C.log.length ? '<br>Trail notes:<ul class="pp-doss">' + C.log.map(function (x) { return '<li>The thief ' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
      say('<b>DOSSIER</b> (suspect description)<ul class="pp-doss">' + l + '</ul>' + trail);
    }
    function arrest() {
      if (!onTrail() || C.i !== C.route.length - 1) { say('<span class="pp-bad">Nobody to arrest here.</span>'); return; }
      say('<b>Pick the suspect to arrest:</b><div class="pp-ch">' + C.line.map(function (s, i) { return '<button type="button" class="pp-b pp-su" data-i="' + i + '">' + esc(s.n) + '<br><small>' + s.hair + ' hair, ' + s.hobby + ', ' + s.ride.replace('rides a ', '').replace('takes ', '').replace('drives a ', '') + '</small></button>'; }).join('') + '</div>');
      Array.prototype.forEach.call(dlg.querySelectorAll('.pp-su'), function (b) { b.onclick = function () { var s = C.line[+b.dataset.i]; if (s === C.cul) { win(); } else { lose('That was the wrong person. ' + esc(s.n) + ' has an alibi, and the real thief has slipped away with ' + esc(C.loot) + '.'); } }; });
    }
    function win() {
      G.solved++; C.over = true; G.mode = 'won'; [660, 880, 1100, 1320].forEach(function (f, i) { setTimeout(function () { beep(f, .15, 'triangle', .05); }, i * 120); });
      ov.style.display = 'flex'; ov.innerHTML = '<div><h1>CASE SOLVED!</h1><p>' + esc(C.cul.n) + ' is in handcuffs and ' + esc(C.loot) + ' is back where it belongs.</p><p>Time left: ' + Math.round(C.left) + ' hours</p><p>New rank: <b style="color:#ffff54">' + rank(G.solved) + '</b></p><div class="pp-ln"><button type="button" class="pp-b pp-new">Next case</button></div></div>';
      ov.querySelector('.pp-new').onclick = newCase; refresh();
    }
    function refresh() {
      if (!C) { return; }
      var c = curCity(), trailTag = '';
      tm.textContent = clock() + ' | ' + Math.round(C.left) + 'h left';
      el.querySelector('.pp-case').textContent = 'PASSPORT PURSUIT  |  ' + rank(G.solved).toUpperCase();
      info.innerHTML = '<h2>' + esc(c.n) + '</h2><p>' + esc(c.c) + '</p><p>Landmark: ' + esc(c.lm) + '</p><p>Stolen: ' + esc(C.loot) + '</p>' + (facts ? '<p class="pp-fx">Did you know? ' + esc(c.f) + '</p>' : '') + '<p style="font-size:12px;color:#aaa">Case ' + (G.solved + 1) + ' &middot; ' + C.route.length + ' cities on the trail</p>';
      var last = onTrail() && C.i === C.route.length - 1;
      act.innerHTML = '<button type="button" class="pp-b pp-a1">Ask a witness (3h)</button><button type="button" class="pp-b pp-a2">Dossier</button>' + (last ? '<button type="button" class="pp-b pp-a4">Make the arrest!</button>' : '<button type="button" class="pp-b pp-a3">Book a flight</button>') + '<button type="button" class="pp-b pp-tg pp-hw">How to play</button><button type="button" class="pp-b pp-ft" aria-pressed="' + facts + '">Facts: ' + (facts ? 'ON' : 'OFF') + '</button>';
      var q = function (s, f) { var b = act.querySelector(s); if (b) { b.onclick = function () { if (!C.over) { f(); } }; } };
      q('.pp-a1', ask); q('.pp-a2', dossier); q('.pp-a3', fly); q('.pp-a4', arrest);
      act.querySelector('.pp-hw').onclick = function () { tutorial(); };
      act.querySelector('.pp-ft').onclick = function () { facts = !facts; refresh(); };
    }
    var TUT = [
      ['1. Your mission', '<p>A thief has stolen a world treasure and is fleeing from city to city. You are the agent on the case.</p><p>Catch them before the <b>deadline</b> shown at the top right (Monday morning to Sunday evening). Every action costs hours.</p><div class="pp-ex">Ask a witness = 3 hours<br>Fly to another city = 12 hours</div>'],
      ['2. Ask a witness', '<p>In every city, press <b>Ask a witness</b>. If you are on the thief\u2019s trail, the witness tells you what the thief did next: bought a postcard of a landmark, exchanged a currency, or practised a language.</p><div class="pp-ex">\u201CSomeone like that bought a postcard showing the Colosseum.\u201D<br>That points to Rome!</div><p>Not on the trail? The witness says so, and you have lost 3 hours.</p>'],
      ['3. Book a flight', '<p>Press <b>Book a flight</b> and pick the city the clue points to. The other two choices are decoys.</p><p>Not sure? Use what you know: landmarks, money and languages tell you the city. The <b>Did you know?</b> panel also gives hints about each place.</p><div class="pp-ex">Wrong city = 12 hours lost, plus a flight back to the trail.</div>'],
      ['4. Build the description', '<p>In the first few cities of the trail, witnesses also describe the thief: hair, hobby and how they travel. Press <b>Dossier</b> to read your notes.</p><p>You need at least <b>two</b> of the three details to pick the right suspect later, so question a witness in every city on the trail.</p>'],
      ['5. Make the arrest', '<p>At the last city the button changes to <b>Make the arrest!</b> You will see four suspects. Match them against your dossier and choose the one who fits every detail you found.</p><p>Wrong suspect and the thief escapes. Right one and you solve the case and rank up: Rookie, Field Agent, Senior Agent, Special Agent, Master Spy. Each case is harder.</p><div class="pp-ex">Tip: do not waste hours. Ask first, then fly.</div>']
    ];
    function tutorial(after) {
      var i = 0, tu = document.createElement('div'); tu.className = 'pp-tu'; st.appendChild(tu);
      function draw() {
        var t = TUT[i]; tu.innerHTML = '<div role="dialog" aria-label="How to play"><h2>HOW TO PLAY: ' + t[0] + '</h2>' + t[1] + '<div class="pp-nv"><button type="button" class="pp-b pp-tb"' + (i ? '' : ' disabled') + '>&lsaquo; Back</button><span>' + (i + 1) + ' / ' + TUT.length + '</span><button type="button" class="pp-b pp-tn">' + (i < TUT.length - 1 ? 'Next &rsaquo;' : 'Got it!') + '</button></div></div>';
        tu.querySelector('.pp-tb').onclick = function () { i--; draw(); beep(400, .04); };
        tu.querySelector('.pp-tn').onclick = function () { beep(600, .05); if (i < TUT.length - 1) { i++; draw(); } else { tu.remove(); try { localStorage.setItem('pp-tut', '1'); } catch (e) { } if (after) { after(); } } };
        tu.querySelector('.pp-tn').focus();
      }
      draw();
    }
    /* ---- scene ---- */
    function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    function scene() {
      var c = C ? curCity() : CITIES[0], r = rnd(c.n.length * 977 + c.n.charCodeAt(0) * 31 + c.n.charCodeAt(1));
      var gr = g.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, 'hsl(' + c.h + ',60%,22%)'); gr.addColorStop(1, 'hsl(' + ((c.h + 30) % 360) + ',80%,62%)'); g.fillStyle = gr; g.fillRect(0, 0, 400, 230);
      g.fillStyle = '#fff6b0'; g.beginPath(); g.arc(310 + Math.sin(t / 8) * 4, 56, 20, 0, 7); g.fill();
      var x = 0, layer = 0;
      for (layer = 0; layer < 2; layer++) { x = -10; var base = layer ? 190 : 170; g.fillStyle = layer ? '#111830' : '#2a3558'; while (x < 410) { var w = 22 + r() * 30, hh = 30 + r() * (layer ? 60 : 80); g.fillRect(x, base - hh, w, hh + 60); if (layer) { g.fillStyle = '#ffd86b'; for (var wy = base - hh + 6; wy < base - 4; wy += 9) { for (var wx = x + 4; wx < x + w - 5; wx += 8) { if (r() > .55) { g.fillRect(wx, wy, 3, 4); } } } g.fillStyle = '#111830'; } x += w + 2; } }
      g.fillStyle = '#0a0f20'; g.fillRect(0, 196, 400, 34);
      if (G.flying > 0) { var px = 460 - (1.1 - G.flying) * 560; g.fillStyle = '#fff'; g.fillRect(px, 60, 40, 8); g.fillRect(px + 12, 52, 10, 24); g.fillRect(px - 6, 56, 8, 8); g.fillStyle = '#c33'; g.fillRect(px + 30, 62, 8, 3); }
      g.fillStyle = '#fff'; g.font = 'bold 22px "IBM Plex Mono",monospace'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText(c.n.toUpperCase(), 14, 36); g.shadowBlur = 0;
      g.font = '13px "IBM Plex Mono",monospace'; g.fillStyle = '#ffff54'; g.fillText('✈ ' + c.c, 14, 56);
    }
    function loop() { if (dead) { return; } if (!el.isConnected) { dead = true; if (ro) { ro.disconnect(); } return; } if (!paused) { t += .016; if (G.flying > 0) { G.flying -= .016; } } if (G.mode !== 'title' || true) { scene(); } raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    var ej = el.querySelector('.pp-eject'); if (ej) { ej.onclick = function () { if (opts.onExit) { opts.onExit(); } }; }
    ov.innerHTML = '<div><h1>PASSPORT PURSUIT</h1><p>A thief has stolen a world treasure and is fleeing from city to city.</p><p>Question witnesses, decode their clues (landmarks, currencies, languages), fly to the right city and arrest the right suspect before Sunday evening.</p><div class="pp-ln"><button type="button" class="pp-b pp-how">How to play</button><button type="button" class="pp-b pp-start">Take the case</button></div></div>';
    ov.querySelector('.pp-how').onclick = function () { tutorial(); };
    ov.querySelector('.pp-start').onclick = function () { beep(660, .1, 'triangle'); newCase(); var seen = false; try { seen = localStorage.getItem('pp-tut') === '1'; } catch (e) { } if (!seen) { tutorial(); } };
    return { destroy: function () { dead = true; cancelAnimationFrame(raf); if (ro) { ro.disconnect(); } el.remove(); }, setPaused: function (p) { paused = !!p; }, state: G };
  }
  root.PassportPursuit = { mount: mount };
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Passport Pursuit', route: 'passportpursuit', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>', blurb: 'Chase a world-class thief across the globe. Question witnesses, decode clues about landmarks, currencies and languages, and arrest the right suspect before the deadline. (Also on the floppy disk on top of the 90s PC.)' });
})(typeof window !== 'undefined' ? window : globalThis);
