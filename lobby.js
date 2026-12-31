/* LOBBY: its own page, reached through the News picture frame. A large lamp-lit hotel lobby drawn on canvas with gradient-shaded people (legs, shoes, faces, shadows),
   a front desk, an arcade cabinet that takes the gold coin, The White Rabbit bar, the white-rabbit painting beside it and the elevator. Seven marked guests: six specialists and Secret Agent.
   Pick one: two agents fetch them from the elevator, a disoriented car ride follows, then the interrogation room (#room-<key>) where that specialist's folder sits
   on the table. Opening the folder lists the options and partner links. window.Lobby = { html, mount, roomHTML, mountRoom, SPEC }. */
(function (root) {
  'use strict';
  var W = 1200, H = 760, FL = 400;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function frameDone() { try { return sessionStorage.getItem('rhDone') === '1'; } catch (e) { return false; } }
  function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }

  /* ---------- the five specialists (replace example.com links with your tracked affiliate links) ---------- */
  var SPEC = {
    land: { name: 'Agent Vesper', tag: 'LAND', field: 'Hotels and resorts', folder: 'HOTELS & RESORTS',
      intro: 'Vesper handles everything on dry land: hotels, resorts and all-inclusives. Pick a partner, or let a quiz narrow it down first.',
      tools: [['Which Hotel? Take the hotel quiz', '#hotelquiz'], ['Which Sandals? Take the resort quiz', '#sandalsquiz']],
      partners: [['Hotel and resort booking', 'Compare hotel brands and book direct with a partner.', 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO'], ['All-inclusive resorts', 'Meals, drinks and activities in one price.', 'https://www.funjet.com/?pLCode=908472ROSO'], ['Boutique and design stays', 'Small, characterful hotels away from the chains.', 'https://www.hotels.com/affiliates/hotelscom-home.XNqcc8v'], ['Hotel deals this week', 'Current partner offers and member rates.', 'https://www.hotels.com/affiliates/hotelscom-home.XNqcc8v']] },
    cruise: { name: 'Agent Mariner', tag: 'CRUISE', field: 'Cruises', folder: 'CRUISES',
      intro: 'Mariner lives for the open water. Ocean liners, river boats and expedition ships, matched to your style rather than just the price.',
      tools: [['Which Cruise? Take the cruise quiz', '#cruisequiz']],
      partners: [['Norwegian Cruise Line: our preferred line', 'Freestyle cruising with no fixed dining times. Our first pick to book.', 'https://www.ncl.com?insider=xwpe5-kira-solomon'], ['Cruise line booking', 'Compare lines, ships and itineraries.', '#shop-cruise'], ['River cruises', 'Slow, scenic sailings through city centers.', '#shop-cruise'], ['Expedition cruises', 'Small ships to wild places.', '#shop-cruise'], ['Cruise deals', 'Current sailings with a partner discount.', '#shop-cruise']] },
    vrbo: { name: 'Agent Haven', tag: 'VRBO', field: 'Vacation rentals', folder: 'VACATION RENTALS',
      intro: 'Haven finds the place with a kitchen, a porch and room for everyone: condos, cottages, cabins and villas.',
      tools: [['Which Rental? Take the rental quiz', '#rentalquiz']],
      partners: [['Vacation rental search', 'Whole homes matched to your group size.', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['Beach houses and condos', 'Walk to the sand.', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['Cabins and mountain stays', 'Fireplaces and big views.', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['Villas with a pool', 'Private pools, staffed options.', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI']] },
    flights: { name: 'Agent Skye', tag: 'FLIGHTS', field: 'Flights', folder: 'FLIGHTS',
      intro: 'Skye tracks routes, fares and layovers. Start with the flight desk, or send a route and dates for a quote.',
      tools: [['Flight info: floppy discs and a ticket desk', '#flights'], ['Request a flight quote', '#agent']],
      partners: [['Flight search', 'Compare fares across airlines.', 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO'], ['Flight deals', 'Current fare drops and error fares.', 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO'], ['Car rental at your destination', 'Pick up at the airport.', 'https://expedia.com/affiliates/expedia-home.NecY0xw'], ['Airport transfers and parking', 'Skip the taxi queue.', 'https://www.funjet.com/amstar/?pLCode=908472ROSO']] },
    fun: { name: 'Agent Showtime', tag: 'FUN', field: 'Parks, shows and attractions', folder: 'ENTERTAINMENT',
      intro: 'Showtime plans the fun first: theme parks, shows and attractions. Build the trip around it.',
      tools: [['Which Park? Take the theme park quiz', '#parkquiz']],
      partners: [['Theme park tickets', 'Multi-day passes and park combos.', 'https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO'], ['Water parks', 'Splash days for the whole family.', 'https://expedia.com/affiliates/expedia-home.NecY0xw'], ['Attractions and shows', 'Skip-the-line tickets and live shows.', 'https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO'] ]
    },
    tours: { name: 'Agent Wayfarer', tag: 'TOURS', field: 'Tours and excursions', folder: 'TOURS & EXCURSIONS',
      intro: 'Wayfarer plans what you do once you arrive: shore excursions, guided tours, day trips and adventures. Pick a partner, or let the tour quiz match your style first.',
      tools: [['Which Tour? Take the tour quiz', '#tourquiz']],
      partners: [['Shore excursions', 'Port-day tours matched to your cruise.', 'https://www.funjet.com/amstar/?pLCode=908472ROSO'], ['Guided city tours', 'Walking, food and history tours led by locals.', 'https://expedia.com/affiliates/expedia-home.NecY0xw'], ['Day trips', 'Out-of-town adventures and small groups.', 'https://expedia.com/affiliates/expedia-home.NecY0xw'], ['Adventure activities', 'Snorkeling, hikes, zip lines and boat days.', 'https://www.funjet.com/amstar/?pLCode=908472ROSO']] }
  };
  SPEC.sam = { name: 'Secret Agent', tag: 'SAM', field: 'The case file', folder: 'CASE FILE', intro: 'Helmet on, identity hidden. Everything he will tell you is in the case file: who he is, the business details and how booking works.', tools: [['Open the full case file', '#about'], ['Activate Agent', '#agent']], partners: [] };
  var ORDER = ['land', 'cruise', 'vrbo', 'flights', 'fun', 'tours', 'sam'];

  /* ---------- people ---------- */
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.max(0, Math.min(255, Math.round(r * k))); g = Math.max(0, Math.min(255, Math.round(g * k))); b = Math.max(0, Math.min(255, Math.round(b * k))); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function limb(c, x1, y1, x2, y2, w, col) { c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  /* o: skin, hair, hs (short|long|bun|cap|fedora|beanie|bald|pony), top, bot, shoe, dress, bag, arm (down|phone|cup|serve|wipe|hold), walk (phase), shades, suit, vest, face (1|-1), talk */
  /* every character is rendered through a lighting pass so it matches the lamp-lit bar: a warm key light from the upper left, a darker far side, a rim of lamp light on the lit edge, floor falloff, a soft contact shadow and a long cast shadow across the floor */
  var LIT = null, LITE = false;
  function litBuf(w, h) { if (!LIT) { LIT = { a: document.createElement('canvas'), b: document.createElement('canvas') }; } [LIT.a, LIT.b].forEach(function (k) { if (k.width < w || k.height < h) { k.width = Math.max(k.width, w); k.height = Math.max(k.height, h); } }); return LIT; }
  function person(c, x, fy, s, o, t, flipX) {
    var tf = c.getTransform ? c.getTransform() : null, sc = tf ? Math.hypot(tf.a, tf.b) : 1;
    var lite = LITE;
    if (lite) {
      c.save(); var cs0 = c.createRadialGradient(x + 3 * s, fy, 2, x + 3 * s, fy, 38 * s); cs0.addColorStop(0, 'rgba(6,2,8,.5)'); cs0.addColorStop(1, 'rgba(6,2,8,0)'); c.fillStyle = cs0; c.beginPath(); c.ellipse(x + 3 * s, fy, 38 * s, 8.5 * s, 0, 0, 7); c.fill(); c.restore();
      personRaw(c, x, fy, s, o, t, flipX);
      c.save(); c.beginPath(); c.rect(x - 20 * s, fy - 176 * s, 40 * s, 176 * s); c.clip(); var lg0 = c.createLinearGradient(x - 20 * s, 0, x + 20 * s, 0); lg0.addColorStop(0, 'rgba(255,205,140,.10)'); lg0.addColorStop(.45, 'rgba(255,205,140,0)'); lg0.addColorStop(1, 'rgba(8,4,14,.26)'); c.fillStyle = lg0; c.fillRect(x - 20 * s, fy - 176 * s, 40 * s, 176 * s); var lg1 = c.createLinearGradient(0, fy - 176 * s, 0, fy); lg1.addColorStop(.6, 'rgba(0,0,0,0)'); lg1.addColorStop(1, 'rgba(6,3,10,.28)'); c.fillStyle = lg1; c.fillRect(x - 20 * s, fy - 176 * s, 40 * s, 176 * s); c.restore();
      return;
    }
    if (!tf || !('filter' in c) && false) { return personRaw(c, x, fy, s, o, t, flipX); }
    var bw = Math.ceil(200 * s), bh = Math.ceil(290 * s), px = Math.ceil(bw * sc), py = Math.ceil(bh * sc), B = litBuf(px, py), ox = x - bw / 2, oy = fy - bh + 16 * s, A = B.a.getContext('2d'), R = B.b.getContext('2d');
    A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-over'; A.clearRect(0, 0, B.a.width, B.a.height); A.setTransform(sc, 0, 0, sc, -ox * sc, -oy * sc); personRaw(A, x, fy, s, o, t, flipX);
    A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-atop';
    var gx = A.createLinearGradient(0, 0, px, 0); gx.addColorStop(0, 'rgba(255,205,140,.20)'); gx.addColorStop(.4, 'rgba(255,205,140,0)'); gx.addColorStop(.62, 'rgba(8,4,14,.12)'); gx.addColorStop(1, 'rgba(8,4,14,.46)'); A.fillStyle = gx; A.fillRect(0, 0, px, py);
    var gy = A.createLinearGradient(0, 0, 0, py); gy.addColorStop(0, 'rgba(255,225,170,.10)'); gy.addColorStop(.55, 'rgba(0,0,0,0)'); gy.addColorStop(1, 'rgba(6,3,10,.34)'); A.fillStyle = gy; A.fillRect(0, 0, px, py);
    if (!lite) {
    /* rim light: a thin lit sliver on the lamp side of the silhouette */
    R.setTransform(1, 0, 0, 1, 0, 0); R.globalCompositeOperation = 'source-over'; R.clearRect(0, 0, B.b.width, B.b.height); R.drawImage(B.a, 0, 0, px, py, 0, 0, px, py); R.globalCompositeOperation = 'destination-out'; R.drawImage(B.a, 0, 0, px, py, Math.max(2, 2.4 * sc * s), 1.2 * sc, px, py); R.globalCompositeOperation = 'source-in'; R.fillStyle = 'rgba(255,214,150,.8)'; R.fillRect(0, 0, px, py);
    A.globalCompositeOperation = 'source-over'; A.drawImage(B.b, 0, 0, px, py, 0, 0, px, py); }
    /* soft contact shadow, then the lit figure with a faint cast shadow on the wall behind */
    c.save(); var cs = c.createRadialGradient(x + 3 * s, fy, 2, x + 3 * s, fy, 38 * s); cs.addColorStop(0, 'rgba(6,2,8,.55)'); cs.addColorStop(1, 'rgba(6,2,8,0)'); c.fillStyle = cs; c.beginPath(); c.ellipse(x + 3 * s, fy, 38 * s, 8.5 * s, 0, 0, 7); c.fill();
    if (lite) { c.drawImage(B.a, 0, 0, px, py, ox, oy, bw, bh); c.restore(); return; }
    if (s > .45 && !o.flat) { R.globalCompositeOperation = 'source-over'; R.clearRect(0, 0, B.b.width, B.b.height); R.drawImage(B.a, 0, 0, px, py, 0, 0, px, py); R.globalCompositeOperation = 'source-in'; R.fillStyle = '#05020a'; R.fillRect(0, 0, px, py); c.globalAlpha = .3; c.setTransform(tf.a, tf.b, tf.c, tf.d, tf.e, tf.f); c.translate(x, fy); c.transform(1, 0, -.95, .26, 0, 0); c.translate(-x, -fy); c.drawImage(B.b, 0, 0, px, py, ox, oy, bw, bh); c.setTransform(tf.a, tf.b, tf.c, tf.d, tf.e, tf.f); c.globalAlpha = 1; }
    c.shadowColor = 'rgba(6,2,10,.4)'; c.shadowBlur = 7 * sc; c.shadowOffsetX = o.flat ? 0 : 8 * sc * s; c.shadowOffsetY = o.flat ? 0 : 2 * sc; if (o.flat) { c.shadowColor = 'transparent'; } c.drawImage(B.a, 0, 0, px, py, ox, oy, bw, bh); c.restore();
  }
  function personRaw(c, x, fy, s, o, t, flipX) {
    var sk = o.skin || '#e0ac84', top = o.top || '#2f6fb0', bot = o.bot || '#2a2f45', sw = o.walk != null ? Math.sin(o.walk) : 0, br = Math.sin(t * 1.5 + x * .01) * 1.1;
    c.save(); c.translate(x, fy); c.scale((flipX ? -s : s) * (o.thin || 1), s); if (o.frail) { c.rotate(.07 + Math.sin(t * 1.2) * .006); } if (o.mood === 'angry') { c.translate(Math.sin(t * 23) * .5, 0); }
    var sh = c.createRadialGradient(0, 0, 2, 0, 0, 34); sh.addColorStop(0, 'rgba(10,5,0,.5)'); sh.addColorStop(1, 'rgba(10,5,0,0)'); c.fillStyle = sh; c.beginPath(); c.ellipse(4, 0, 34, 8, 0, 0, 7); c.fill();
    var hipY = -92, lg = o.walk != null ? 26 : 0;
    function leg(sx, ph) {
      var fx = sx + Math.sin(ph) * lg, up = o.walk != null ? Math.max(0, Math.cos(ph)) * 7 : 0, kx = sx + Math.sin(ph) * lg * .5, ky = -48 - up * .5;
      if (o.dress) { limb(c, sx, hipY + 8, kx, ky, 11, sk); limb(c, kx, ky, fx, -9 - up, 9.5, sk); }
      else { limb(c, sx, hipY, kx, ky, 17, bot); limb(c, kx, ky, fx, -9 - up, 15, bot); limb(c, sx - 3, hipY + 4, kx - 3, ky, 5, 'rgba(255,255,255,.08)'); }
      c.fillStyle = o.shoe || '#1a1612'; c.beginPath(); c.ellipse(fx + 5, -5 - up, 13, 5.6, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(fx + 7, -7 - up, 6, 1.6, 0, 0, 7); c.fill();
    }
    leg(-8, o.walk != null ? o.walk : 0); leg(8, o.walk != null ? o.walk + Math.PI : 0);
    /* arms behind torso */
    var sy = -150 + br;
    function arm(side, pose) {
      var sx = side * 23, ex, ey, hx, hy, sl = o.suit ? '#161a26' : top;
      if (pose === 'down') { var sw2 = o.walk != null ? Math.sin(o.walk + (side > 0 ? 0 : Math.PI)) * 14 : 0; ex = sx + side * 5 + sw2 * .3; ey = sy + 38; hx = sx + side * 4 + sw2; hy = sy + 74; }
      else if (pose === 'phone' && side > 0) { ex = sx + 12; ey = sy + 26; hx = 16; hy = sy - 8; }
      else if (pose === 'cup' && side > 0) { ex = sx + 14; ey = sy + 34; hx = sx + 24; hy = sy + 42; }
      else if (pose === 'serve') { ex = sx + side * 8; ey = sy + 36; hx = sx + side * 10 - side * 2; hy = sy + 62; }
      else if (pose === 'wipe' && side > 0) { var w = Math.sin(t * 3) * 6; ex = sx + 14; ey = sy + 34; hx = 24 + w; hy = sy + 52; }
      else if (pose === 'hold') { ex = sx + side * 10; ey = sy + 36; hx = side * 12; hy = sy + 58; }
      else { ex = sx + side * 5; ey = sy + 38; hx = sx + side * 4; hy = sy + 74; }
      limb(c, sx, sy + 6, ex, ey, 13, sl); limb(c, ex, ey, hx, hy, 11.5, sl); limb(c, sx - side * 2, sy + 6, ex - side * 2, ey, 4, 'rgba(255,255,255,.09)');
      c.fillStyle = o.gloves ? '#0b0b0f' : sk; c.beginPath(); c.arc(hx, hy, o.gloves ? 7.2 : 6.4, 0, 7); c.fill(); if (o.gloves) { c.fillStyle = '#d4af37'; c.fillRect(hx - 6.4, hy - 9, 12.8, 3.2); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - 2, hy - 1); c.lineTo(hx - 2, hy + 5); c.moveTo(hx + 2, hy - 1); c.lineTo(hx + 2, hy + 5); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(hx + 1.5, hy + 2, 4, 0, 7); c.fill();
      if (pose === 'phone' && side > 0) { c.fillStyle = '#111'; c.fillRect(hx - 2, hy - 12, 5, 12); c.fillStyle = '#6ab'; c.fillRect(hx - 1, hy - 10, 3, 8); }
      if (pose === 'cup' && side > 0) { c.fillStyle = '#f4efe4'; c.fillRect(hx - 5, hy - 12, 10, 12); c.fillStyle = '#6b4a2a'; c.fillRect(hx - 4, hy - 11, 8, 3); }
    }
    arm(-1, o.arm === 'phone' || o.arm === 'cup' ? 'down' : o.arm || 'down');
    /* torso */
    var tg = c.createLinearGradient(-24, 0, 24, 0); tg.addColorStop(0, shade(top, 1.25)); tg.addColorStop(.5, top); tg.addColorStop(1, shade(top, .55));
    c.fillStyle = tg; c.beginPath();
    if (o.dress) { c.moveTo(-23, sy + 4); c.quadraticCurveTo(0, sy - 4, 23, sy + 4); c.lineTo(17, sy + 52); c.lineTo(30, -44); c.quadraticCurveTo(0, -38, -30, -44); c.lineTo(-17, sy + 52); c.closePath(); }
    else { var shw = o.muscle ? 33 : 24, wsw = o.muscle ? 7 : 19; c.moveTo(-shw, sy + 6); c.quadraticCurveTo(0, sy - 5, shw, sy + 6); c.lineTo(wsw, hipY + 4); c.quadraticCurveTo(0, hipY + 12, -wsw, hipY + 4); c.closePath(); }
    c.fill();
    if (o.muscle) { /* tailored V-taper: rounded shoulders, chest and biceps showing through a fitted white suit */ [-1, 1].forEach(function (sd) { var dg = c.createRadialGradient(sd * 27 - sd * 3, sy + 8, 1, sd * 27, sy + 10, 11); dg.addColorStop(0, shade(top, 1.3)); dg.addColorStop(1, shade(top, .8)); c.fillStyle = dg; c.beginPath(); c.ellipse(sd * 28, sy + 10, 8, 11, sd * .2, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.09)'; c.beginPath(); c.ellipse(sd * 11, sy + 20, 11, 8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(sd * 11, sy + 15, 9, 4.5, 0, 0, 7); c.fill(); }); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, sy + 30); c.quadraticCurveTo(0, sy + 34, 9, sy + 30); c.moveTo(0, sy + 18); c.lineTo(0, sy + 32); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(-24, sy + 6); c.quadraticCurveTo(0, sy - 5, 24, sy + 6); c.lineTo(24, sy + 16); c.quadraticCurveTo(0, sy + 4, -24, sy + 16); c.fill();
    if (o.suit) { c.fillStyle = '#e8e3d4'; c.beginPath(); c.moveTo(-6, sy + 2); c.lineTo(6, sy + 2); c.lineTo(3, hipY); c.lineTo(-3, hipY); c.closePath(); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0, sy + 4); c.lineTo(-3, sy + 10); c.lineTo(0, sy + 40); c.lineTo(3, sy + 10); c.closePath(); c.fill(); c.fillStyle = '#0d0f18'; c.beginPath(); c.moveTo(-6, sy + 2); c.lineTo(-1, hipY); c.lineTo(-20, hipY + 6); c.lineTo(-24, sy + 8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(6, sy + 2); c.lineTo(1, hipY); c.lineTo(20, hipY + 6); c.lineTo(24, sy + 8); c.closePath(); c.fill(); }
    if (o.coat) { c.fillStyle = '#f4f0e0'; c.beginPath(); c.moveTo(-12, sy + 1); c.lineTo(0, sy + 24); c.lineTo(12, sy + 1); c.closePath(); c.fill(); c.fillStyle = shade(top, .7); c.beginPath(); c.moveTo(0, sy + 24); c.lineTo(0, hipY + 4); c.lineTo(2, hipY + 4); c.closePath(); c.fill(); c.strokeStyle = shade(top, .6); c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, sy + 4); c.lineTo(0, hipY + 6); c.stroke(); }
    if (o.jacket) {
      var lg1 = c.createLinearGradient(-24, 0, 24, 0); lg1.addColorStop(0, '#34353f'); lg1.addColorStop(.5, '#17171d'); lg1.addColorStop(1, '#0b0b0f');
      c.fillStyle = '#f1eee4'; c.beginPath(); c.moveTo(-8.5, sy - 12); c.lineTo(8.5, sy - 12); c.lineTo(11, sy + 16); c.lineTo(-11, sy + 16); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; for (var ri = 0; ri < 5; ri++) { c.beginPath(); c.moveTo(-8, sy - 9 + ri * 5); c.lineTo(8, sy - 9 + ri * 5); c.stroke(); }
      c.fillStyle = lg1; c.beginPath(); c.moveTo(-9, sy + 4); c.lineTo(-1.5, sy + 14); c.lineTo(-1.5, hipY + 6); c.lineTo(-20, hipY + 6); c.lineTo(-24, sy + 8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(9, sy + 4); c.lineTo(1.5, sy + 14); c.lineTo(1.5, hipY + 6); c.lineTo(20, hipY + 6); c.lineTo(24, sy + 8); c.closePath(); c.fill();
      c.fillStyle = '#d4af37'; c.beginPath(); c.moveTo(-9, sy + 4); c.lineTo(-20, sy + 10); c.lineTo(-7, sy + 26); c.lineTo(-1.5, sy + 14); c.closePath(); c.fill(); c.beginPath(); c.moveTo(9, sy + 4); c.lineTo(20, sy + 10); c.lineTo(7, sy + 26); c.lineTo(1.5, sy + 14); c.closePath(); c.fill();
      c.fillStyle = '#d4af37'; c.fillRect(-19, sy + 22, 4.2, hipY - sy - 14); c.fillRect(14.8, sy + 22, 4.2, hipY - sy - 14);
      c.strokeStyle = '#9aa0ad'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, sy + 14); c.lineTo(0, hipY + 6); c.stroke(); c.fillStyle = '#9aa0ad'; c.fillRect(-1.6, sy + 18, 3.2, 5);
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-21, sy + 8); c.quadraticCurveTo(-14, sy + 20, -12, sy + 36); c.stroke();
    }
    if (o.binoc) { c.strokeStyle = '#3a2a14'; c.lineWidth = 2; c.beginPath(); c.moveTo(-11, sy); c.quadraticCurveTo(0, sy + 36, 11, sy); c.stroke(); c.fillStyle = '#222'; c.fillRect(-9, sy + 24, 7, 11); c.fillRect(2, sy + 24, 7, 11); c.fillRect(-3, sy + 28, 6, 3); c.fillStyle = 'rgba(160,200,255,.5)'; c.fillRect(-8, sy + 33, 5, 2); c.fillRect(3, sy + 33, 5, 2); }
    if (o.vest) { c.fillStyle = '#1b2036'; c.beginPath(); c.moveTo(-20, sy + 4); c.lineTo(-5, sy + 2); c.lineTo(0, hipY + 10); c.lineTo(-18, hipY + 6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(20, sy + 4); c.lineTo(5, sy + 2); c.lineTo(0, hipY + 10); c.lineTo(18, hipY + 6); c.closePath(); c.fill(); c.fillStyle = '#eee'; c.fillRect(-4, sy + 2, 8, 50); }
    if (o.bartender) { c.fillStyle = '#e8e3d4'; c.beginPath(); c.moveTo(-9, sy + 1); c.lineTo(9, sy + 1); c.lineTo(5, hipY + 6); c.lineTo(-5, hipY + 6); c.closePath(); c.fill(); c.fillStyle = '#cfcabc'; c.beginPath(); c.moveTo(-9, sy + 1); c.lineTo(-1, sy + 24); c.lineTo(-19, hipY + 2); c.lineTo(-24, sy + 10); c.closePath(); c.fill(); c.beginPath(); c.moveTo(9, sy + 1); c.lineTo(1, sy + 24); c.lineTo(19, hipY + 2); c.lineTo(24, sy + 10); c.closePath(); c.fill(); c.fillStyle = '#b02a3a'; c.beginPath(); c.moveTo(0, sy + 3); c.lineTo(-6, sy); c.lineTo(-6, sy + 7); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, sy + 3); c.lineTo(6, sy); c.lineTo(6, sy + 7); c.closePath(); c.fill(); c.save(); c.translate(15, sy + 24); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.beginPath(); c.ellipse(-1.8, -6, 1.2, 3.3, -.1, 0, 7); c.ellipse(2, -6.2, 1.1, 3.1, .1, 0, 7); c.fill(); c.fillStyle = '#d9376e'; c.fillRect(-2.4, -1, 1.2, 1.2); c.fillRect(1.2, -1, 1.2, 1.2); c.restore(); }
    if (o.apron) { c.fillStyle = '#ff6b4a'; c.beginPath(); c.moveTo(-14, sy + 20); c.lineTo(14, sy + 20); c.lineTo(17, hipY + 8); c.lineTo(-17, hipY + 8); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(8, sy + 22, 6, 40); }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-19, hipY + 4); c.quadraticCurveTo(0, hipY + 12, 19, hipY + 4); c.stroke();
    if (o.bag) { c.fillStyle = '#2aa7a0'; c.fillRect(-36, hipY - 8, 14, 18); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-36, hipY - 8, 14, 4); c.strokeStyle = '#17615d'; c.lineWidth = 2; c.beginPath(); c.moveTo(-33, hipY - 8); c.lineTo(-24, sy + 8); c.stroke(); }
    arm(1, o.arm || 'down');
    /* neck + head */
    c.fillStyle = shade(sk, .86); c.fillRect(-5.5, sy - 6, 11, 12); if (o.turtle) { var tc = o.top || '#17171d', tg = c.createLinearGradient(-8, 0, 8, 0); tg.addColorStop(0, shade(tc, 1.6)); tg.addColorStop(.5, shade(tc, 2.2)); tg.addColorStop(1, shade(tc, 1.3)); c.fillStyle = tg; rr(c, -8.5, sy - 19, 17, 24, 5); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (var tr = -6; tr <= 6; tr += 3) { c.beginPath(); c.moveTo(tr, sy - 17); c.lineTo(tr, sy + 3); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-8.5, sy - 4, 17, 2); }
    var hy = -173 + br, hg = c.createRadialGradient(-5, hy - 5, 2, 0, hy, 17); hg.addColorStop(0, shade(sk, 1.14)); hg.addColorStop(.7, sk); hg.addColorStop(1, shade(sk, .72));
    c.fillStyle = shade(sk, .8); c.beginPath(); c.ellipse(-13.2, hy + 1, 2.6, 4.2, 0, 0, 7); c.ellipse(13.2, hy + 1, 2.6, 4.2, 0, 0, 7); c.fill();
    c.fillStyle = hg; c.beginPath(); c.ellipse(0, hy, 13.6, 16, 0, 0, 7); c.fill();
    var hc = o.hair || '#2a1d14', hs = o.hs || 'short';
    function hairCap() { var g = c.createLinearGradient(-14, hy - 16, 14, hy); g.addColorStop(0, shade(hc, 1.5)); g.addColorStop(1, shade(hc, .7)); c.fillStyle = g; }
    if (hs !== 'bald') { hairCap(); c.beginPath(); c.ellipse(0, hy - 6, 14.4, 11.5, 0, Math.PI, 0); c.lineTo(11, hy - 2); c.quadraticCurveTo(0, hy - 10, -11, hy - 2); c.closePath(); c.fill(); }
    if (hs === 'long') { hairCap(); c.beginPath(); c.moveTo(-14, hy - 4); c.quadraticCurveTo(-18, hy + 20, -10, hy + 30); c.lineTo(-6, hy + 6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(14, hy - 4); c.quadraticCurveTo(18, hy + 20, 10, hy + 30); c.lineTo(6, hy + 6); c.closePath(); c.fill(); }
    if (hs === 'bun') { hairCap(); c.beginPath(); c.arc(0, hy - 20, 6.4, 0, 7); c.fill(); }
    if (hs === 'pony') { hairCap(); c.beginPath(); c.ellipse(-16, hy + 6, 4, 11, .3, 0, 7); c.fill(); }
    /* face */
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-5, hy - 1, 3.1, 2.1, 0, 0, 7); c.ellipse(5, hy - 1, 3.1, 2.1, 0, 0, 7); c.fill();
    c.fillStyle = '#2a1d14'; c.beginPath(); c.arc(-4.5, hy - 1, 1.6, 0, 7); c.arc(5.5, hy - 1, 1.6, 0, 7); c.fill();
    c.strokeStyle = shade(hc, .8); c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); if (o.mood === 'angry') { c.lineWidth = 2; c.moveTo(-9, hy - 8.5); c.lineTo(-2, hy - 4.6); c.moveTo(2, hy - 4.6); c.lineTo(9, hy - 8.5); } else if (o.mood === 'happy') { c.moveTo(-8, hy - 6); c.quadraticCurveTo(-5, hy - 9.5, -2.5, hy - 7); c.moveTo(2.5, hy - 7); c.quadraticCurveTo(5, hy - 9.5, 8, hy - 6); } else { c.moveTo(-8, hy - 6); c.lineTo(-2.5, hy - 6.8); c.moveTo(2.5, hy - 6.8); c.lineTo(8, hy - 6); } c.stroke();
    c.strokeStyle = 'rgba(90,40,20,.35)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(.5, hy); c.lineTo(-1, hy + 5); c.lineTo(1.5, hy + 5.5); c.stroke();
    c.strokeStyle = '#8a3b3b'; c.lineWidth = 1.6; c.beginPath(); if (o.talk) { c.ellipse(.5, hy + 9, 3, 1.5 + Math.abs(Math.sin(t * 12)) * 2, 0, 0, 7); } else if (o.mood === 'happy') { c.moveTo(-6, hy + 7.5); c.quadraticCurveTo(.5, hy + 15, 7, hy + 7.5); } else if (o.mood === 'angry') { c.moveTo(-4.5, hy + 11); c.quadraticCurveTo(.5, hy + 6.5, 5, hy + 11); } else { c.moveTo(-3.5, hy + 9); c.quadraticCurveTo(.5, hy + 11, 4, hy + 9); } c.stroke();
    if (o.mood === 'happy') { c.fillStyle = 'rgba(232,110,120,.35)'; c.beginPath(); c.ellipse(-8.5, hy + 5, 3.2, 2.2, 0, 0, 7); c.ellipse(8.5, hy + 5, 3.2, 2.2, 0, 0, 7); c.fill(); }
    if (o.frail) { c.strokeStyle = 'rgba(80,45,30,.4)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-9, hy - 10); c.lineTo(-3, hy - 11); c.moveTo(3, hy - 11); c.lineTo(9, hy - 10); c.moveTo(-9.5, hy + 3); c.lineTo(-8, hy + 7); c.moveTo(9.5, hy + 3); c.lineTo(8, hy + 7); c.moveTo(-8, hy + 1.5); c.lineTo(-11, hy + 3); c.moveTo(8, hy + 1.5); c.lineTo(11, hy + 3); c.stroke(); }
    if (o.shades) { c.fillStyle = '#0a0a10'; c.fillRect(-10, hy - 4, 8.5, 5); c.fillRect(1.5, hy - 4, 8.5, 5); c.fillRect(-2, hy - 3, 4, 1.4); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(-9, hy - 3.4, 3, 1); c.fillRect(2.5, hy - 3.4, 3, 1); }
    
    if (hs === 'cap') { c.fillStyle = o.hat || '#c0392b'; c.beginPath(); c.ellipse(0, hy - 8, 14.6, 8.6, 0, Math.PI, 0); c.fill(); c.fillRect(2, hy - 8, 17, 3.2); }
    if (hs === 'fedora') { c.fillStyle = o.hat ? shade(o.hat, .7) : '#0d0f18'; c.beginPath(); c.ellipse(0, hy - 10, 21, 4.4, 0, 0, 7); c.fill(); c.fillStyle = o.hat || '#1a1e2e'; c.beginPath(); c.moveTo(-11, hy - 10); c.quadraticCurveTo(-10, hy - 28, 0, hy - 27); c.quadraticCurveTo(10, hy - 28, 11, hy - 10); c.closePath(); c.fill(); c.fillStyle = '#c0392b'; c.fillRect(-11, hy - 14, 22, 3); }
    if (o.glasses) { c.strokeStyle = '#222'; c.lineWidth = 1.8; c.beginPath(); c.arc(-5, hy - 1, 5, 0, 7); c.moveTo(10, hy - 1); c.arc(5, hy - 1, 5, 0, 7); c.moveTo(-0.2, hy - 1.5); c.lineTo(.2, hy - 1.5); c.stroke(); }
    if (hs === 'headset') { c.strokeStyle = '#2a2d33'; c.lineWidth = 3; c.beginPath(); c.arc(0, hy - 3, 15.5, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.fillStyle = '#1a1c22'; c.beginPath(); c.ellipse(-15, hy + 1, 4, 6.4, 0, 0, 7); c.ellipse(15, hy + 1, 4, 6.4, 0, 0, 7); c.fill(); c.strokeStyle = '#2a2d33'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-15, hy + 6); c.quadraticCurveTo(-12, hy + 15, -3, hy + 12); c.stroke(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(-3, hy + 12, 1.8, 0, 7); c.fill(); }
    if (hs === 'safari') { c.fillStyle = o.hat || '#d8c28a'; c.beginPath(); c.ellipse(0, hy - 9, 24, 5.4, 0, 0, 7); c.fill(); c.fillStyle = shade(o.hat || '#d8c28a', 1.08); c.beginPath(); c.moveTo(-12, hy - 9); c.quadraticCurveTo(-11, hy - 25, 0, hy - 24); c.quadraticCurveTo(11, hy - 25, 12, hy - 9); c.closePath(); c.fill(); c.fillStyle = '#6a4a22'; c.fillRect(-12, hy - 13, 24, 3.2); }
    if (hs === 'top') { c.fillStyle = o.hat || '#16161c'; c.beginPath(); c.ellipse(0, hy - 9, 19, 4.4, 0, 0, 7); c.fill(); c.fillRect(-11.5, hy - 36, 23, 28); c.beginPath(); c.ellipse(0, hy - 36, 11.5, 3.2, 0, 0, 7); c.fill(); c.fillStyle = o.hband || '#c0392b'; c.fillRect(-11.5, hy - 15, 23, 4); c.fillStyle = o.hband ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.15)'; c.fillRect(-8, hy - 34, 3, 24); }
    if (hs === 'beanie') { c.fillStyle = o.hat || '#2aa7a0'; c.beginPath(); c.ellipse(0, hy - 8, 14.4, 11, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-14, hy - 10, 28, 3); }
    if (hs === 'helmet') { var hl = c.createLinearGradient(-16, hy - 18, 16, hy + 14); hl.addColorStop(0, '#3a3a46'); hl.addColorStop(.5, '#16161d'); hl.addColorStop(1, '#0a0a0f'); c.fillStyle = hl; c.beginPath(); c.ellipse(0, hy - 1, 17.6, 19.4, 0, 0, 7); c.fill(); c.fillStyle = '#d4af37'; c.fillRect(-2.2, hy - 20, 4.4, 11); c.fillStyle = '#05060a'; c.beginPath(); c.moveTo(-13, hy - 8); c.quadraticCurveTo(0, hy - 12, 13, hy - 8); c.lineTo(12, hy + 7); c.quadraticCurveTo(0, hy + 11, -12, hy + 7); c.closePath(); c.fill(); c.fillStyle = 'rgba(120,180,255,.28)'; c.beginPath(); c.moveTo(-11, hy - 6); c.lineTo(-2, hy - 7); c.lineTo(-8, hy + 4); c.closePath(); c.fill(); c.fillStyle = '#2a2a33'; c.fillRect(-10, hy + 12, 20, 5); }
    if (hs !== 'helmet') {
      if (o.pearls) { c.fillStyle = '#f6efe0'; c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .6; for (var pi = 0; pi < 11; pi++) { var pa = .25 + pi * (Math.PI - .5) / 10, px = Math.cos(pa) * 10.5, py = sy - 3 + Math.sin(pa) * 8; c.beginPath(); c.arc(px, py, 2.1, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, sy + 7, 3.4, 0, 7); c.fill(); c.stroke(); }
      if (o.bow) { c.fillStyle = '#c9a24a'; c.beginPath(); c.moveTo(0, sy + 3); c.lineTo(-9, sy - 1); c.lineTo(-9, sy + 8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(0, sy + 3); c.lineTo(9, sy - 1); c.lineTo(9, sy + 8); c.closePath(); c.fill(); c.fillStyle = '#14100a'; c.fillRect(-2, sy + 1, 4, 5); c.fillStyle = '#e8c766'; c.fillRect(8, sy + 22, 2, 7); }
      if (o.band) { c.strokeStyle = '#d4af37'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, hy - 8, 14.2, 3.4, 0, .15, Math.PI - .15); c.stroke(); c.fillStyle = '#7a1f3c'; c.beginPath(); c.arc(-8, hy - 6.5, 2.6, 0, 7); c.fill(); c.strokeStyle = '#2aa7a0'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8, hy - 8); c.quadraticCurveTo(-18, hy - 28, -6, hy - 36); c.stroke(); c.strokeStyle = '#e8c766'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-8, hy - 8); c.quadraticCurveTo(-13, hy - 26, -4, hy - 33); c.stroke(); }
      if (hs === 'cloche') { var ch = c.createLinearGradient(-14, hy - 22, 14, hy); ch.addColorStop(0, o.hat || '#0e5a4a'); ch.addColorStop(1, shade(o.hat || '#0e5a4a', .6)); c.fillStyle = ch; c.beginPath(); c.moveTo(-15, hy + 2); c.quadraticCurveTo(-17, hy - 22, 0, hy - 22); c.quadraticCurveTo(17, hy - 22, 15, hy + 2); c.quadraticCurveTo(0, hy - 5, -15, hy + 2); c.closePath(); c.fill(); c.fillStyle = '#d4af37'; c.fillRect(-15.5, hy - 7, 31, 3); c.beginPath(); c.arc(11, hy - 8.5, 3, 0, 7); c.fill(); }
    }
    c.restore();
  }
  /* the specialists look the same here, in the lineup and in the interrogation room (keep in step with lineup.js) */
  var LK = { land: { skin: '#e8b890', top: '#cdb78a', hs: 'fedora', hat: '#3a3328', shades: 1, coat: 1 }, cruise: { skin: '#8a5a3a', top: '#24407a', hs: 'cap', hat: '#f4f0e0', coat: 1 }, vrbo: { skin: '#f0c8a0', top: '#4f8a5b', hs: 'beanie', hat: '#c9553d', glasses: 1, coat: 1 }, flights: { skin: '#c88a5c', top: '#6a7078', hs: 'headset', shades: 1, coat: 1 }, tours: { skin: '#c9926a', top: '#c2863a', hs: 'safari', hat: '#d8c28a', binoc: 1, coat: 1 }, fun: { skin: '#d49a6c', top: '#a52a22', hs: 'top', hat: '#16161c', coat: 1 } , sam: { skin: '#d9a77a', hair: '#111', hs: 'helmet', turtle: 1, top: '#17171d', bot: '#15161b', jacket: 1, gloves: 1 } };
  var LOOKS = [
    { skin: '#e8b890', hair: '#6a4a2a', hs: 'short', top: '#c9573f', bot: '#2a3350', arm: 'phone' },
    { skin: '#8a5a3a', hair: '#1a110c', hs: 'long', top: '#3f9a58', dress: 1, bag: 1, arm: 'down' },
    { skin: '#f0c8a0', hair: '#c9a24a', hs: 'bun', top: '#7d3fb0', bot: '#222', arm: 'cup' },
    { skin: '#d8a070', hair: '#222', hs: 'cap', top: '#2f6fb0', bot: '#6a5a42', hat: '#c0392b', arm: 'down' },
    { skin: '#a8704a', hair: '#111', hs: 'short', top: '#e0a63a', bot: '#2a2f45', arm: 'phone' },
    { skin: '#efc6a6', hair: '#8a3a20', hs: 'pony', top: '#d9376e', bot: '#33384a', arm: 'cup' },
    { skin: '#c88a5c', hair: '#2a1d14', hs: 'beanie', top: '#5a6a7a', bot: '#2a3350', hat: '#e08a2e', arm: 'down' },
    { skin: '#6e4328', hair: '#0e0a08', hs: 'bald', top: '#2aa7a0', bot: '#1d2538', arm: 'down' },
    { skin: '#f2d2b4', hair: '#d8d0c0', hs: 'short', top: '#9a3f5a', bot: '#3a3a4a', arm: 'cup' },
    { skin: '#d49a6c', hair: '#3a2418', hs: 'long', top: '#ff9f68', dress: 1, arm: 'down' },
    { skin: '#e8b890', hair: '#2a1d14', hs: 'fedora', top: '#c9b48a', bot: '#2a2d3a', hat: '#4a4030', shades: 1, coat: 1, arm: 'down' },
    { skin: '#8a5a3a', hair: '#111', hs: 'cap', top: '#2a4a8a', bot: '#2a2d3a', hat: '#efe9d6', coat: 1, arm: 'phone' },
    { skin: '#f0c8a0', hair: '#5a3a20', hs: 'beanie', top: '#5a9a68', bot: '#33384a', hat: '#d0603f', glasses: 1, coat: 1, arm: 'cup' },
    { skin: '#c88a5c', hair: '#1a110c', hs: 'headset', top: '#707880', bot: '#222', shades: 1, coat: 1, arm: 'down' },
    { skin: '#c9926a', hair: '#2a1d14', hs: 'safari', top: '#c8903f', bot: '#5a4a32', hat: '#d8c28a', coat: 1, arm: 'down' },
    { skin: '#efc6a6', hair: '#c9a24a', hs: 'long', top: '#3a6fb0', dress: 1, bag: 1, arm: 'phone' },
    { skin: '#6e4328', hair: '#0e0a08', hs: 'short', top: '#9a3f3a', bot: '#1d2538', glasses: 1, arm: 'cup' },
    { skin: '#f2d2b4', hair: '#8a8a90', hs: 'fedora', top: '#3a3a4a', bot: '#222', hat: '#2a2a34', arm: 'down' },
    { skin: '#a8704a', hair: '#222', hs: 'pony', top: '#7d3fb0', bot: '#2a3350', bag: 1, arm: 'down' },
    { skin: '#e0a880', hair: '#3a2418', hs: 'bun', top: '#e0a63a', dress: 1, arm: 'cup' }
  ];
  (function () {
    var PAL = ['#0e5a4a', '#16161d', '#7a1f3c', '#d8c27a', '#23406e', '#efe6cf', '#5a2a6a', '#a8842c', '#2a6a62', '#9a2f2f'], HATS = ['#0e5a4a', '#7a1f3c', '#16161d', '#d8c27a'];
    LOOKS.forEach(function (L, i) {
      L.top = PAL[i % PAL.length]; if (!L.dress) { L.bot = '#15151b'; }
      if (L.dress || L.hs === 'long' || L.hs === 'pony' || L.hs === 'bun') { L.pearls = 1; if (i % 2) { L.band = 1; } else if (i % 3 === 0 && L.hs === 'short') { L.hs = 'cloche'; } if (i % 4 === 1 && L.hs === 'long') { L.hs = 'cloche'; L.hat = HATS[i % 4]; L.band = 0; } }
      else if (L.hs === 'short' || L.hs === 'bald') { L.bow = 1; }
      else if (L.hs === 'fedora') { L.bow = 1; L.hat = '#16161d'; }
    });
    Object.keys(LK).forEach(function (k) { if (!LK[k].dress) { LK[k].bow = 1; } });
  })();
  var GUESTS = [ /* x, floorY, mark */
    [160, 585, 'land'], [540, 660, 'tours'], [690, 432, 'cruise'], [48, 436, 'sam'], [805, 436, 'flights'],
    [245, 715, 0], [1000, 668, 'vrbo'], [705, 715, 0], [310, 436, 'fun'], [1120, 715, 0],
    /* the crowd: unmarked guests, some dressed like the specialists, many half hidden behind furniture */
    [935, 715, 0], [350, 522, 0], [590, 610, 0], [1050, 610, 0], [960, 530, 0], [820, 610, 0],
    [300, 668, 0], [470, 575, 0], [690, 585, 0], [900, 580, 0], [1130, 590, 0], [40, 610, 0],
    [60, 662, 0], [130, 610, 0], [360, 610, 0], [760, 672, 0], [475, 715, 0], [1170, 675, 0],
    /* blockers in front of and beside the people at reception and the bar */
    [608, 478, 0], [658, 482, 0], [718, 478, 0], [776, 482, 0], [690, 434, 0], [825, 458, 0], [125, 478, 0], [175, 483, 0], [230, 478, 0], [292, 483, 0], [205, 436, 0], [345, 440, 0], [80, 440, 0],
    [130, 748, 0], [360, 752, 0], [590, 748, 0], [820, 752, 0], [1050, 748, 0]
  ];
  /* furniture drawn in depth order with the people, so it hides legs and shoulders */
  function ellS(c, x, y, rx) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y, rx, rx * .16, 0, 0, 7); c.fill(); }
  function palm(c, x, fy, k, t) {
    ellS(c, x, fy, 38 * k); c.fillStyle = lg(c, x - 30 * k, 0, x + 30 * k, 0, [[0, '#9a5a30'], [1, '#5a3018']]); c.beginPath(); c.moveTo(x - 28 * k, fy - 56 * k); c.lineTo(x + 28 * k, fy - 56 * k); c.lineTo(x + 20 * k, fy); c.lineTo(x - 20 * k, fy); c.closePath(); c.fill();
    c.fillStyle = '#d9a468'; c.fillRect(x - 30 * k, fy - 60 * k, 60 * k, 6 * k); c.strokeStyle = '#4a3018'; c.lineWidth = 6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, fy - 58 * k); c.quadraticCurveTo(x + 6 * k, fy - 130 * k, x - 2 * k, fy - 190 * k); c.stroke();
    var sw = Math.sin(t * 1.3 + x) * 4 * k, i; for (i = 0; i < 8; i++) { var a = -Math.PI + i * Math.PI / 7, L = (78 + (i % 2) * 18) * k; c.fillStyle = i % 2 ? '#2e8a4a' : '#1f6a38'; c.strokeStyle = '#17512b'; c.lineWidth = 1.5; var ex = x - 2 * k + Math.cos(a) * L + sw, ey = fy - 190 * k + Math.sin(a) * L * .55 + 26 * k;
      c.beginPath(); c.moveTo(x - 2 * k, fy - 190 * k); c.quadraticCurveTo(x - 2 * k + Math.cos(a) * L * .55, fy - 190 * k - 34 * k + Math.sin(a) * 10, ex, ey); c.quadraticCurveTo(x - 2 * k + Math.cos(a) * L * .55, fy - 190 * k - 14 * k, x - 2 * k, fy - 190 * k); c.fill(); c.stroke(); }
    c.lineCap = 'butt';
  }
  function sofa(c, x, fy, w, col) {
    ellS(c, x, fy + 2, w * .55); var h = 64, top = fy - h - 22; c.fillStyle = shade(col, .78); rr(c, x - w / 2, top, w, h, 14); c.fill();
    c.fillStyle = col; var n = w > 150 ? 3 : 2, cw = (w - 52) / n, i; for (i = 0; i < n; i++) { rr(c, x - w / 2 + 26 + i * cw + 2, top + 8, cw - 4, h - 12, 8); c.fill(); }
    c.fillStyle = shade(col, 1.12); rr(c, x - w / 2 + 14, fy - 40, w - 28, 26, 8); c.fill(); c.fillStyle = shade(col, .7); rr(c, x - w / 2 - 6, fy - 62, 30, 56, 10); c.fill(); rr(c, x + w / 2 - 24, fy - 62, 30, 56, 10); c.fill();
    c.fillStyle = '#e2be60'; c.fillRect(x - w / 2 + 12, top + 3, w - 24, 2); c.fillStyle = '#2a170a'; c.fillRect(x - w / 2 + 6, fy - 6, 8, 8); c.fillRect(x + w / 2 - 14, fy - 6, 8, 8);
  }
  function chair(c, x, fy, col) {
    ellS(c, x, fy + 2, 44); c.fillStyle = shade(col, .75); rr(c, x - 34, fy - 92, 68, 70, 14); c.fill(); c.fillStyle = col; rr(c, x - 22, fy - 82, 44, 50, 9); c.fill(); c.fillStyle = shade(col, 1.12); rr(c, x - 30, fy - 40, 60, 24, 8); c.fill(); c.fillStyle = shade(col, .7); rr(c, x - 42, fy - 58, 16, 44, 7); c.fill(); rr(c, x + 26, fy - 58, 16, 44, 7); c.fill();
    c.fillStyle = '#2a170a'; c.fillRect(x - 32, fy - 6, 6, 8); c.fillRect(x + 26, fy - 6, 6, 8);
  }
  function ctable(c, x, fy) {
    ellS(c, x, fy + 2, 48); c.fillStyle = '#2a170a'; c.fillRect(x - 4, fy - 34, 8, 34); c.fillRect(x - 22, fy - 3, 44, 4); c.fillStyle = lg(c, x - 46, 0, x + 46, 0, [[0, '#d9a468'], [1, '#8a5a2c']]); c.beginPath(); c.ellipse(x, fy - 36, 46, 11, 0, 0, 7); c.fill(); c.fillStyle = '#f3ebd3'; c.fillRect(x - 26, fy - 44, 22, 5); c.fillStyle = '#a52a22'; c.fillRect(x - 24, fy - 49, 18, 5); c.fillStyle = '#cfeee8'; c.fillRect(x + 14, fy - 58, 8, 20); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x + 18, fy - 62, 7, 0, 7); c.fill();
  }
  function cart(c, x, fy) {
    ellS(c, x, fy + 2, 54); c.strokeStyle = '#e0b25a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 42, fy - 120); c.lineTo(x - 42, fy - 14); c.moveTo(x + 42, fy - 120); c.lineTo(x + 42, fy - 14); c.moveTo(x - 42, fy - 120); c.lineTo(x + 42, fy - 120); c.moveTo(x - 46, fy - 28); c.lineTo(x + 46, fy - 28); c.stroke();
    c.fillStyle = '#6a3a2a'; rr(c, x - 38, fy - 84, 44, 56, 5); c.fill(); c.fillStyle = '#2a5a8a'; rr(c, x - 4, fy - 62, 38, 34, 5); c.fill(); c.fillStyle = '#c9a24a'; rr(c, x - 28, fy - 108, 36, 24, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x - 34, fy - 80, 6, 46);
    c.fillStyle = '#111'; c.beginPath(); c.arc(x - 34, fy - 8, 7, 0, 7); c.arc(x + 34, fy - 8, 7, 0, 7); c.fill();
  }
  function lamp(c, x, fy) {
    ellS(c, x, fy + 2, 22); c.fillStyle = '#3a2a14'; c.fillRect(x - 2, fy - 150, 4, 150); c.beginPath(); c.ellipse(x, fy - 2, 14, 4, 0, 0, 7); c.fill(); var g = c.createRadialGradient(x, fy - 160, 2, x, fy - 160, 60); g.addColorStop(0, 'rgba(255,230,160,.35)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, fy - 160, 60, 0, 7); c.fill();
    c.fillStyle = '#f6dfa0'; c.beginPath(); c.moveTo(x - 12, fy - 166); c.lineTo(x + 12, fy - 166); c.lineTo(x + 20, fy - 142); c.lineTo(x - 20, fy - 142); c.closePath(); c.fill();
  }
  var FURN = [
    { fy: 515, d: function (c) { sofa(c, 300, 545, 200, '#2a2a32'); } }, { fy: 545, d: function (c) { sofa(c, 300, 545, 200, '#2a2a32'); } },
    { fy: 540, d: function (c) { sofa(c, 880, 540, 180, '#1a1a22'); } },
    { fy: 565, d: function (c) { chair(c, 1010, 565, '#a8842c'); } }, { fy: 600, d: function (c) { ctable(c, 600, 600); } },
    { fy: 575, d: function (c, t) { palm(c, -14, 575, 1.0, t); } }, { fy: 640, d: function (c, t) { palm(c, 1182, 640, 1.15, t); } },
    /* a pair of palms frames each of land, tours and vrbo, which stand well apart */
    { fy: 560, d: function (c, t) { palm(c, 105, 560, 1.05, t); } }, { fy: 565, d: function (c, t) { palm(c, 220, 565, 1.05, t); } },
    { fy: 640, d: function (c, t) { palm(c, 480, 640, 1.05, t); } }, { fy: 645, d: function (c, t) { palm(c, 605, 645, 1.05, t); } },
    { fy: 645, d: function (c, t) { palm(c, 940, 645, 1.05, t); } }, { fy: 650, d: function (c, t) { palm(c, 1065, 650, 1.05, t); } },
    { fy: 560, d: function (c) { cart(c, 1150, 560); } }, { fy: 640, d: function (c) { lamp(c, 190, 640); } }, { fy: 650, d: function (c) { lamp(c, 790, 650); } },
    { fy: 690, d: function (c) { chair(c, 80, 700, '#7a1f3c'); } }
  ];
  FURN = FURN.filter(function (f, i) { return i !== 0; });
  var QUIPS = ['Just waiting on a table.',
    'Nice lobby, right?',
    'Have you tried the arcade?',
    'I am definitely not a spy.',
    'The bartender knows everything.',
    'Is it me, or is that elevator watching us?',
    'I am heading to reception to book a spontaneous trip.',
    'Marisol at reception keeps the last-minute deals.',
    'I am here to ask about a cruise.',
    'Thinking about an all-inclusive beach week.',
    'I am about to play the arcade. Wish me luck.',
    'All the room keys hang at reception.',
    'I am checking flights. The clock at reception shows a fare.',
    'Have you tried the travel quiz yet?',
    'I came for the daily news and stayed for the bar.',
    'Someone told me to look for a white rabbit.',
    'I am picking my next vacation. Beach or park?',
    'I am waiting to be matched with a travel agent.',
    'The premium trips at reception are something else.',
    'I might knock on that painting. Just to see.',
    'The bartender has travel deals on tap tonight.',
    'I have my passport in my pocket. Always.'];
  /* lines about things that really exist on the site: Shop products, the news page, journal entries. Built fresh at click time from the site's own data. */
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function cut(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/[ ,.;:]+$/, '') + '\u2026' : t; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function tot2(d) { return d.total2 || (d.totalPP && d.nights ? d.totalPP * 2 : null) || (d.price ? (/^\s*per person/i.test(d.per || '') ? d.price * 2 : d.price) : null); }
  function short(t) { return cut(String(t || '').replace(/:.*$/, function (m) { return m.length < 3 ? m : ''; }) || t, 44); }
  /* returns { t: text, url: optional partner link }: deal lines carry the site's own affiliate link, which opens when the speech bubble is clicked */
  function siteQuip() {
    var out = [], sd = root.TRAVEL_SITE_DATA || {}, prods = [], DL = (root.DEALS || []).filter(function (d) { return !d.sample && d.url && tot2(d); }), LM = (root.LASTMIN || []).filter(function (d) { return d.url && d.rate; });
    (sd.shop || []).forEach(function (s) { (s.products || []).forEach(function (p) { if (p && p.name) { prods.push(p); } }); });
    var land = DL.filter(function (d) { return d.type !== 'cruise'; }), cr = DL.filter(function (d) { return d.type === 'cruise'; }), fl = (root.FLIGHT_DEALS || []).filter(function (f) { return f.u && f.price; });
    if (land.length) { out.push([3, function () { var d = pick(land); return { t: pick(['Land deal: ', 'Spotted a deal: ', 'Reception has this one: ']) + short(d.title) + ', about ' + money(tot2(d)) + ' for two. Tap for a napkin.', url: d.url, deal: { title: d.title, place: d.place, price: money(tot2(d)) + ' for two (' + String(d.per || '').split(';')[0] + ')', blurb: d.blurb, url: d.url, source: 'Lobby guest' } }; }]); }
    if (LM.length) { out.push([2, function () { var d = pick(LM); return { t: 'Last-minute: ' + short(d.title) + ', ' + money(d.rate) + ' per person a night. Tap for a napkin.', url: d.url, deal: { title: d.title, place: d.place || '', price: money(d.rate) + ' per person a night', blurb: d.blurb || '', url: d.url, source: 'Lobby guest' } }; }]); }
    if (cr.length) { out.push([3, function () { var d = pick(cr); return { t: 'Cruise deal: ' + short(d.title) + ', about ' + money(tot2(d)) + ' for two. Tap for a napkin.', url: d.url, deal: { title: d.title, place: d.place, price: money(tot2(d)) + ' for two (' + String(d.per || '').split(';')[0] + ')', blurb: d.blurb, url: d.url, source: 'Lobby guest' } }; }]); }
    if (fl.length) { out.push([3, function () { var f = pick(fl); return { t: 'Flight deal: ' + cut(f.from.replace(/\s*\(.*\)/, ''), 22) + ' to ' + cut(f.to.replace(/\s*\(.*\)/, ''), 22) + ' from ' + money(f.price) + (f.trip ? ' ' + f.trip : '') + '. Tap for a napkin.', url: f.u, deal: { title: 'Flight: ' + f.from.replace(/\s*\(.*\)/, '') + ' to ' + f.to.replace(/\s*\(.*\)/, ''), place: f.trip || '', price: 'From ' + money(f.price), blurb: '', url: f.u, source: 'Lobby guest' } }; }]); }
    out.push([2, function () { var q = pick([['Not sure where to stay? The resort match quiz picks beach resorts for how you travel.', '#hotelquiz'], ['Which park is right for your group? The theme park quiz knows.', '#parkquiz'], ['Seven quick questions and the cruise match quiz picks a line for you.', '#cruisequiz']]); return { t: q[0] + ' Tap to take it.', url: q[1] }; }]);
    var ns = (root.NEWS_DATA && root.NEWS_DATA.stories) || [], tr = ns.filter(function (n) { return /travel/i.test(n.topic || ''); });
    if (tr.length) { out.push([1, function () { return { t: 'Just read today’s travel article: “' + cut(pick(tr).title, 58) + '”' }; }]); }
    var je = []; try { je = (root.Folders && Folders.entries && Folders.entries()) || []; } catch (e) { }
    if (je.length) { out.push([1, function () { return { t: 'I just finished the journal entry “' + cut(pick(je).title, 52) + '”.' }; }]); }
    if (prods.length) { out.push([2, function () { var p = pick(prods); return p.id ? { t: 'I have to pick up the ' + cut(p.name, 46) + ' at the Shop. Tap for a napkin.', url: '#shop-' + p.id, deal: { title: p.name, place: 'Item at the Shop', price: p.price || '', blurb: p.desc || '', url: '#shop-' + p.id, kind: 'shop', source: 'The Shop' } } : { t: 'I have to pick up the ' + cut(p.name, 46) + ' at the Shop.' }; }]); }
    var sum = 0; out.forEach(function (o) { sum += o[0]; }); if (!sum) { return null; } var r = Math.random() * sum; for (var k = 0; k < out.length; k++) { r -= out[k][0]; if (r <= 0) { return out[k][1](); } } return out[0][1]();
  }
  function quip() { var s = Math.random() < .6 ? siteQuip() : null; return s || { t: pick(QUIPS) }; }
  root.LobbyQuip = quip;
  function sAt(fy) { return .78 + (fy - FL) / 315 * .30; }

  /* ---------- static background (wall, floor, furniture) ---------- */
  function lg(c, x1, y1, x2, y2, st) { var g = c.createLinearGradient(x1, y1, x2, y2); st.forEach(function (a) { g.addColorStop(a[0], a[1]); }); return g; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function buildBG(dpr) {
    var cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var i, x, y;
    /* wall */
    c.fillStyle = lg(c, 0, 0, 0, FL, [[0, '#1d1d24'], [.6, '#131318'], [1, '#0a0a0d']]); c.fillRect(0, 0, W, FL);
    for (x = 0; x < W; x += 40) { c.fillStyle = 'rgba(226,190,96,.09)'; c.fillRect(x, 34, 20, 270); c.fillStyle = 'rgba(226,190,96,.35)'; c.fillRect(x, 34, 1.5, 270); }
    c.fillStyle = lg(c, 0, 0, 0, 36, [[0, '#8a6a22'], [1, '#e8c766']]); c.fillRect(0, 0, W, 34); c.fillStyle = '#e8c766'; c.fillRect(0, 34, W, 4); c.fillStyle = '#16161d'; c.fillRect(0, 30, W, 3); c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, 38, W, 10);
    /* wainscot */
    c.fillStyle = lg(c, 0, 300, 0, FL, [[0, '#25252c'], [1, '#0e0e12']]); c.fillRect(0, 300, W, 100); c.fillStyle = '#e2be60'; c.fillRect(0, 300, W, 3); c.fillRect(0, 306, W, 1); c.fillStyle = '#2a170a'; c.fillRect(0, 388, W, 12);
    for (x = 0; x < W; x += 60) { c.strokeStyle = 'rgba(0,0,0,.45)'; c.strokeRect(x + 8, 314, 44, 62); c.strokeStyle = 'rgba(226,190,96,.55)'; c.strokeRect(x + 9, 315, 44, 62); c.beginPath(); c.moveTo(x + 8, 376); c.lineTo(x + 30, 340); c.lineTo(x + 52, 376); c.stroke(); }
    /* floor: marble with perspective and reflections */
    c.fillStyle = lg(c, 0, FL, 0, H, [[0, '#e9e1cf'], [.35, '#d3c8b0'], [1, '#8f846e']]); c.fillRect(0, FL, W, H - FL);
    for (i = -14; i <= 26; i++) { c.strokeStyle = 'rgba(70,60,45,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(600 + (i * 60 - 600) * .35, FL); c.lineTo(600 + (i * 60 - 600) * 1.6, H); c.stroke(); }
    for (i = 1; i < 12; i++) { y = FL + Math.pow(i / 11, 1.7) * (H - FL); c.strokeStyle = 'rgba(70,60,45,.22)'; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    var vv = c.createLinearGradient(0, FL, 0, FL + 40); vv.addColorStop(0, 'rgba(0,0,0,.28)'); vv.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = vv; c.fillRect(0, FL, W, 40);
    /* art deco floor: black and ivory diamonds in perspective */
    (function () {
      var R = 11, cols = [], i2, j, ys = [];
      for (j = 0; j <= R; j++) { ys.push(FL + Math.pow(j / R, 1.7) * (H - FL)); }
      function xa(i, y) { var k = .35 + (y - FL) / (H - FL) * 1.25; return 600 + (i * 60 - 600) * k; }
      for (j = 0; j < R; j++) { for (i2 = -14; i2 < 26; i2++) { if ((i2 + j) % 2) { c.fillStyle = 'rgba(14,14,20,.62)'; c.beginPath(); c.moveTo(xa(i2, ys[j]), ys[j]); c.lineTo(xa(i2 + 1, ys[j]), ys[j]); c.lineTo(xa(i2 + 1, ys[j + 1]), ys[j + 1]); c.lineTo(xa(i2, ys[j + 1]), ys[j + 1]); c.closePath(); c.fill(); } } }
      c.strokeStyle = 'rgba(226,190,96,.55)'; c.lineWidth = 1; for (j = 0; j <= R; j++) { c.beginPath(); c.moveTo(0, ys[j]); c.lineTo(W, ys[j]); c.stroke(); } for (i2 = -14; i2 <= 26; i2++) { c.beginPath(); c.moveTo(xa(i2, FL), FL); c.lineTo(xa(i2, H), H); c.stroke(); }
    })();
    /* rug */
    c.fillStyle = lg(c, 0, 480, 0, 760, [[0, '#1c1c22'], [1, '#0b0b0f']]); c.beginPath(); c.moveTo(280, 480); c.lineTo(920, 480); c.lineTo(1160, 760); c.lineTo(40, 760); c.closePath(); c.fill();
    c.strokeStyle = '#d9b24a'; c.lineWidth = 4; c.beginPath(); c.moveTo(300, 494); c.lineTo(900, 494); c.lineTo(1120, 750); c.lineTo(80, 750); c.closePath(); c.stroke();
    c.strokeStyle = 'rgba(232,199,102,.7)'; c.lineWidth = 2; for (var zz = 0; zz < 6; zz++) { var zy = 520 + zz * 38, zw = 250 + zz * 52; c.beginPath(); c.moveTo(600 - zw, zy + 14); c.lineTo(600, zy - 8); c.lineTo(600 + zw, zy + 14); c.stroke(); } c.lineWidth = 1.5; c.beginPath(); c.moveTo(330, 510); c.lineTo(870, 510); c.lineTo(1075, 742); c.lineTo(125, 742); c.closePath(); c.stroke();
    /* light pools on the floor */
    [[250, 470], [715, 470], [1100, 470]].forEach(function (p) { var g = c.createRadialGradient(p[0], p[1], 4, p[0], p[1], 190); g.addColorStop(0, 'rgba(255,240,190,.38)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(p[0], p[1], 220, 56, 0, 0, 7); c.fill(); });
    /* ceiling pendants */
    [[250, 36], [715, 36], [1100, 36]].forEach(function (p) { c.strokeStyle = '#3a2a14'; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0], 0); c.lineTo(p[0], p[1] + 14); c.stroke(); c.fillStyle = lg(c, p[0] - 22, 0, p[0] + 22, 0, [[0, '#e0b25a'], [1, '#8a6a22']]); c.beginPath(); c.moveTo(p[0] - 10, p[1] + 10); c.lineTo(p[0] + 10, p[1] + 10); c.lineTo(p[0] + 24, p[1] + 36); c.lineTo(p[0] - 24, p[1] + 36); c.closePath(); c.fill(); var g = c.createRadialGradient(p[0], p[1] + 40, 2, p[0], p[1] + 40, 110); g.addColorStop(0, 'rgba(255,236,170,.55)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(p[0] - 120, p[1] + 10, 240, 220); c.fillStyle = '#fff6d0'; c.beginPath(); c.ellipse(p[0], p[1] + 36, 20, 4, 0, 0, 7); c.fill(); });
    /* ---- front desk (now on the right, where the bar was); hung lower so the ceiling light above it shows ---- */
    c.save(); c.translate(540, 36);
    /* key rack: every key hangs in this one rack (same as Marisol's desk), recessed cubbies with a lit lip, brass keys on rings with tags */
    c.fillStyle = lg(c, 0, 110, 0, 260, [[0, '#2a1a0c'], [1, '#150c05']]); c.fillRect(54, 116, 170, 148); c.strokeStyle = '#e2be60'; c.lineWidth = 3; c.strokeRect(54, 116, 170, 148);
    for (var ki = 0; ki < 4; ki++) { for (var kj = 0; kj < 3; kj++) { var kx = 62 + ki * 40, ky = 124 + kj * 46; c.fillStyle = '#0a0603'; c.fillRect(kx, ky, 34, 40); var kg = c.createLinearGradient(0, ky, 0, ky + 14); kg.addColorStop(0, 'rgba(0,0,0,.7)'); kg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = kg; c.fillRect(kx, ky, 34, 14); c.fillStyle = 'rgba(255,230,170,.35)'; c.fillRect(kx, ky + 39, 34, 1.5);
      if ((ki * 3 + kj * 5) % 7 !== 0) { c.strokeStyle = '#e8c766'; c.lineWidth = 2; c.beginPath(); c.arc(kx + 17, ky + 11, 4.5, 0, 7); c.stroke(); c.beginPath(); c.moveTo(kx + 17, ky + 15.5); c.lineTo(kx + 17, ky + 29); c.moveTo(kx + 17, ky + 25); c.lineTo(kx + 22, ky + 25); c.moveTo(kx + 17, ky + 29); c.lineTo(kx + 21, ky + 29); c.stroke(); c.fillStyle = (ki + kj) % 2 ? '#c8281f' : '#f3ebd3'; c.fillRect(kx + 12, ky + 31, 10, 6); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(kx + 12, ky + 36, 10, 1); } } }
    c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 1; c.strokeRect(55.5, 117.5, 167, 145); c.fillStyle = '#2a1c0a'; c.fillRect(64, 126, 30, 36); c.strokeStyle = '#e2be60'; c.lineWidth = 1.2; c.strokeRect(64.5, 126.5, 29, 35); c.fillStyle = '#f6dfa0'; c.textAlign = 'center'; c.font = '700 5.4px "IBM Plex Mono",monospace'; c.fillText('PENTHOUSE', 79, 137); c.textAlign = 'left';
    /* two framed paintings beside the rack: a golden sun over the sea and a night ship, with a glare */
    [[240, 'sun'], [300, 'ship']].forEach(function (P) { var px = P[0], py = 122, pw = 50, ph = 100; c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 8; c.shadowOffsetX = 4; c.shadowOffsetY = 4; c.fillStyle = '#e2be60'; c.fillRect(px - 4, py - 4, pw + 8, ph + 8); c.restore(); c.fillStyle = '#16161d'; c.fillRect(px - 2, py - 2, pw + 4, ph + 4); c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
      if (P[1] === 'sun') { c.fillStyle = lg(c, 0, py, 0, py + ph, [[0, '#0e5a4a'], [1, '#07302a']]); c.fillRect(px, py, pw, ph); c.fillStyle = '#e8c766'; c.beginPath(); c.arc(px + pw / 2, py + ph * .62, pw * .34, Math.PI, 0); c.fill(); c.strokeStyle = '#e8c766'; c.lineWidth = 1.2; for (var r = 0; r < 7; r++) { var aa = Math.PI + r * Math.PI / 6; c.beginPath(); c.moveTo(px + pw / 2 + Math.cos(aa) * pw * .38, py + ph * .62 + Math.sin(aa) * pw * .38); c.lineTo(px + pw / 2 + Math.cos(aa) * pw * .8, py + ph * .62 + Math.sin(aa) * pw * .8); c.stroke(); } c.fillStyle = '#0a3a30'; c.fillRect(px, py + ph * .62, pw, ph * .38); }
      else { c.fillStyle = lg(c, 0, py, 0, py + ph, [[0, '#23406e'], [1, '#0f1d38']]); c.fillRect(px, py, pw, ph); c.fillStyle = '#f6efe0'; c.beginPath(); c.moveTo(px + 4, py + ph * .62); c.lineTo(px + pw - 4, py + ph * .62); c.lineTo(px + pw - 9, py + ph * .74); c.lineTo(px + 9, py + ph * .74); c.closePath(); c.fill(); c.fillRect(px + 12, py + ph * .5, 8, ph * .12); c.fillStyle = '#e8c766'; c.beginPath(); c.arc(px + 24, py + 14, 5, 0, 7); c.fill(); c.fillStyle = '#16305a'; c.fillRect(px, py + ph * .76, pw, ph * .24); }
      var gg = c.createLinearGradient(px, py, px + pw, py + ph); gg.addColorStop(0, 'rgba(255,255,255,.24)'); gg.addColorStop(.4, 'rgba(255,255,255,.04)'); gg.addColorStop(.55, 'rgba(255,255,255,0)'); c.fillStyle = gg; c.fillRect(px, py, pw, ph); c.restore(); });
    /* painting lights */
    [[265, 114], [325, 114]].forEach(function (p) { c.fillStyle = '#e2be60'; c.fillRect(p[0] - 14, p[1] + 2, 28, 3); var gl = c.createRadialGradient(p[0], p[1] + 30, 2, p[0], p[1] + 30, 44); gl.addColorStop(0, 'rgba(255,230,160,.22)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = gl; c.fillRect(p[0] - 44, p[1], 88, 90); });
    c.fillStyle = lg(c, 0, 70, 0, 104, [[0, '#2a1030'], [1, '#14081a']]); rr(c, 110, 64, 160, 36, 6); c.fill(); c.strokeStyle = '#e0b25a'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#f6dfa0'; c.font = '700 20px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.shadowColor = '#e0b25a'; c.shadowBlur = 8; c.fillText('RECEPTION', 190, 89); c.shadowBlur = 0; c.textAlign = 'left';
    c.restore();
    /* desk geometry is drawn later (after staff) */
    /* ---- elevator frame ---- */
    c.fillStyle = lg(c, 1000, 0, 1200, 0, [[0, '#8a6a22'], [.5, '#f0d27a'], [1, '#7a5a18']]); c.fillRect(1006, 118, 176, 282); c.fillStyle = '#1b1c26'; c.fillRect(1020, 134, 148, 266);
    c.fillStyle = '#0c0d12'; rr(c, 1050, 92, 88, 24, 4); c.fill(); c.fillStyle = '#2f3a50'; c.fillRect(1006, 118, 176, 4);
    c.fillStyle = '#15803d'; rr(c, 1064, 56, 60, 24, 3); c.fill(); c.fillStyle = '#eafff0'; c.font = '700 16px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('EXIT', 1094, 74); c.textAlign = 'left';
    c.fillStyle = '#c4c8d4'; rr(c, 1186, 240, 10, 40, 3); c.fill();
    /* deco: gold sunburst fans above the desk, arcade and elevator, and stepped pilasters */
    function fan(cx, cy, r, n, col) { c.save(); c.strokeStyle = col; c.lineWidth = 1.6; for (var k = 0; k <= n; k++) { var a = Math.PI + k * Math.PI / n; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .28, cy + Math.sin(a) * r * .28); c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke(); } [.28, .5, .72, 1].forEach(function (f) { c.beginPath(); c.arc(cx, cy, r * f, Math.PI, 0); c.stroke(); }); c.restore(); }
    fan(1094, 118, 92, 14, 'rgba(232,199,102,.85)'); fan(436, 196, 78, 12, 'rgba(232,199,102,.7)'); fan(190, 118, 62, 10, 'rgba(232,199,102,.0)');
    [[340], [535], [905], [1000]].forEach(function (p) { var px = p[0]; c.fillStyle = '#16161d'; c.fillRect(px - 9, 44, 18, 356); c.fillStyle = '#e2be60'; for (var st = 0; st < 3; st++) { c.fillRect(px - 9 - st * 2, 44 + st * 6, 18 + st * 4, 3); } c.fillRect(px - 1, 70, 2, 330); c.fillRect(px - 9, 396, 18, 4); });
    c.fillStyle = '#e8c766'; c.fillRect(1006, 118, 176, 4);
    return cv;
  }

  /* ---------- scene ---------- */
  function html() {
    return '<section class="lbp"><h1>The lobby</h1><p class="lb-lead">Welcome to the lobby. Secret Agent is somewhere in this room. Seven guests are marked: six specialists and Secret Agent, in his helmet. Pick one and two agents will bring them in for questioning.</p><p class="lb-intro lb-ico"><button type="button" class="lb-ib" data-lobby-intro aria-label="Replay the intro" title="Replay the intro"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" fill="currentColor"/></svg></button><button type="button" class="lb-ib" data-lobby-help aria-label="Getting started: ring the bell for help" title="Ring the bell for help"><svg viewBox="0 0 24 30" width="22" height="26" aria-hidden="true"><text x="12" y="10" text-anchor="middle" font-size="12" font-weight="800" font-family="Arial,sans-serif" fill="currentColor">?</text><g class="lb-bell"><path d="M4 26a8 8 0 0 1 16 0z" fill="#e0b25a" stroke="currentColor" stroke-width="1.4"/><rect x="2.5" y="26" width="19" height="2.4" rx="1" fill="currentColor"/><circle cx="12" cy="14.5" r="1.7" fill="#e0b25a" stroke="currentColor" stroke-width="1.2"/></g></svg></button></p>' +
      '<div class="lb-scene"><canvas class="lb-cv" aria-label="A large art deco hotel lobby with gold sunbursts, black and ivory floor and guests in 1920s style. A front desk, an arcade cabinet, The White Rabbit bar, a painting of a white rabbit, a brass elevator, sofas, palms and a crowd of about thirty guests, seven of them marked: six travel specialists and Secret Agent in a motorcycle helmet."></canvas><div class="lb-say" role="status" aria-live="polite"></div></div>' +
      '<p class="lb-hint">Tap a marked guest to extract them. Tap the arcade cabinet to play (a gold coin from the Shop goes in its slot). Tap the bar to step inside, or knock on the white rabbit.</p>' +
      '<p class="lb-links"><a href="#bar">Enter The White Rabbit</a> &nbsp;|&nbsp; <a href="#games">Arcade</a></p></section>';
  }

  function mount(k, el) {
    if (k !== 'lobby') { return; }
    var hb = el.querySelector('[data-lobby-help]'); if (hb) { hb.addEventListener('click', function () { hb.classList.add('ring'); try { var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 1760; g.gain.setValueAtTime(.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(.15, ac.currentTime + .01); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + 1.2); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.3); } catch (e2) { } setTimeout(function () { hb.classList.remove('ring'); if (el.__lobby && el.__lobby.bell) { el.__lobby.bell(hb); } }, 700); }); }
    var ib = el.querySelector('[data-lobby-intro]'); if (ib) { ib.addEventListener('click', function () { if (window.Landing) { Landing.play(); } }); }
    var cv = el.querySelector('.lb-cv'), say = el.querySelector('.lb-say'); if (!cv) { return; } if (window.SlotMatch && SlotMatch.addToLobby) { SlotMatch.addToLobby(el.querySelector('.lb-scene')); }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var BG = buildBG(dpr), hover = null, st = 'idle', xt = null, bubbles = [], coinFx = null, credit = false, painting = { knock: 0 }, alive = true, last = 0, T = 0;
    var Coin = window.Coin || { held: false };
    var people = [];
    /* staff */
    people.push({ id: 'desk1', x: 670, fy: 392, s: .9, o: { skin: '#e8b890', hair: '#4a2a18', hs: 'bun', top: '#f3ebd3', bot: '#222', apron: 0, arm: 'serve', face: 1 }, staff: 1, fixed: 1 });
    people.push({ id: 'bar', x: 110, fy: 394, s: .95, o: { skin: '#d4a07a', hair: '#241812', hs: 'top', hat: '#f6f3ec', hband: '#d9376e', top: '#efebe0', bartender: 1, muscle: 1, thin: .9, shades: 1, bot: '#e6e2d6', arm: 'wipe' }, staff: 1, bar: 1, fixed: 1 });
    GUESTS.forEach(function (g, i) { var L = LK[g[2]] || LOOKS[i % LOOKS.length], o = { bot: '#2a2d3a', hair: '#2a1d14' }; for (var kk in L) { o[kk] = L[kk]; } people.push({ id: 'g' + i, x: g[0], fy: g[1], s: sAt(g[1]), o: o, mark: g[2] || null, flip: (i % 2) ? 1 : 0, ph: i * 1.7 }); });
    people.forEach(function (q) { if (q.id === 'desk1') { q.o.pearls = 1; q.o.band = 1; } if (q.bar) { q.o.bow = 1; } });
    var elev = { open: 0, dir: 0 }, agents = [], keyFx = null;

    function px(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function personAt(p) { var best = null; people.forEach(function (q) { if (q.staff) { return; } var s = q.s; if (Math.abs(p.x - q.x) < 30 * s && p.y > q.fy - 192 * s && p.y < q.fy + 4 && (!best || q.fy > best.fy)) { best = q; } }); return best; }
    function whereAt(p) {
      var q = personAt(p); if (q) { return { t: 'p', q: q }; }
      var dq = null; people.forEach(function (q) { if (q.staff && !q.bar && Math.abs(p.x - q.x) < 34 * q.s && p.y > q.fy - 192 * q.s && p.y < q.fy) { dq = q; } }); if (dq) { return { t: 'desk', q: dq }; }
      if (p.x > 580 && p.x < 870 && p.y > 56 && p.y < 400) { var d1 = people.filter(function (q) { return q.id === 'desk1' || q.id === 'desk2'; }).sort(function (a, b) { return Math.abs(a.x - p.x) - Math.abs(b.x - p.x); })[0]; if (d1) { return { t: 'desk', q: d1 }; } }
      if (p.x > 378 && p.x < 488 && p.y > 24 && p.y < 116) { return { t: 'paint' }; }
      if (p.x > 412 && p.x < 458 && p.y > 346 && p.y < 380) { return { t: 'slot' }; }
      if (p.x > 380 && p.x < 492 && p.y > 205 && p.y < 400) { return { t: 'cab' }; }
      if (p.x > 0 && p.x < 345 && p.y > 40 && p.y < 400) { return { t: 'bar' }; }
      return null;
    }
    function talk(x, y, txt, dur, url) { var deal = null; if (txt && typeof txt === 'object') { url = txt.url; deal = txt.deal || null; txt = txt.t; } bubbles.push({ x: x, y: y, t: txt, life: url ? Math.max(dur || 2.4, 6) : (dur || 2.4), url: url || null, deal: deal }); }
    function done() { alive = false; }

    function onMove(e) { if (st !== 'idle') { return; } var pm = px(e), h = whereAt(pm); hover = h; if (bubbleAt(pm)) { cv.style.cursor = 'pointer'; return; } cv.style.cursor = h && (h.t !== 'p' || h.q.mark) ? 'pointer' : h ? 'help' : 'default'; }
    function insertCoin() {
      coinFx = { t: 0 }; Coin.held = false; try { document.documentElement.classList.remove('has-coin'); sessionStorage.setItem('sam-coin', ''); } catch (e) { }
      try { if (!Coin.unlocked) { Coin.unlocked = true; localStorage.setItem('sam-unlock', '1'); } } catch (e) { }
      credit = true; talk(436, 200, 'COIN ACCEPTED!', 2.6); st = 'arcade'; setTimeout(function () { location.hash = '#conquest'; }, 1500);
    }
    function bubbleAt(p) { for (var k = bubbles.length - 1; k >= 0; k--) { var b = bubbles[k]; if (b.url && b.rect && p.x >= b.rect.x && p.x <= b.rect.x + b.rect.w && p.y >= b.rect.y && p.y <= b.rect.y + b.rect.h) { return b; } } return null; }
    function onClick(e) {
      if (st !== 'idle') { return; } var pp = px(e), bb = bubbleAt(pp); if (bb) { if (bb.deal && window.Napkins) { Napkins.add(bb.deal); bb.life = 0; return; } if (bb.url.charAt(0) === '#') { location.hash = bb.url; } else { try { window.open(bb.url, '_blank', 'noopener'); } catch (x) { } } return; } var h = whereAt(pp);
      if (window.Napkins && pp.x >= NB.x && pp.x <= NB.x + NB.w && pp.y >= NB.y && pp.y <= NB.y + NB.h) { if (Napkins.held()) { Napkins.putBack(); } else { Napkins.open(); } return; }
      if (window.Napkins && pp.x >= TB.x && pp.x <= TB.x + TB.w && pp.y >= TB.y - 4 && pp.y <= TB.y + TB.h) { var hn = Napkins.held(); if (hn) { Napkins.trash(hn.id); } else if (Napkins.binCount()) { Napkins.openBin(); } else { Napkins.toast('The bin is empty. Pick up a napkin and click the bin to throw it away.'); } return; }
      if (pp.x >= 1006 && pp.x <= 1198 && pp.y >= 92 && pp.y <= 400 && (!h || h.t !== 'p')) {
        if (window.PKey && PKey.held()) { PKey.use(); st = 'key'; keyFx = { t: 0, said: 0 }; talk(1094, 60, 'You slide the rabbit key into the slot.', 1.8); }
        else { talk(1094, 60, 'The penthouse needs a key. Ask at reception.', 2.8); }
        return;
      }
      if (!h) { return; }
      if (h.t === 'slot') { if (Coin.held) { insertCoin(); } else { talk(436, 200, 'INSERT COIN. One is hiding in the Shop.', 2.8); } return; }
      if (h.t === 'cab') { if (Coin.held) { insertCoin(); } else { st = 'arcade'; talk(436, 200, 'Starting the arcade…', 1.2); setTimeout(function () { location.hash = '#games'; }, 700); } return; }
      if (h.t === 'bar') { st = 'bar'; talk(175, 30, 'Right this way…', 1); setTimeout(function () { location.hash = '#bar'; }, 600); return; }
      if (h.t === 'paint') { painting.knock = 1; st = 'rabbit'; var bt = people.filter(function (q) { return q.bar; })[0], bx = bt ? bt.x : 650, by = bt ? bt.fy - 200 * bt.s : 190; talk(bx, by, 'Hey! You there. Yes, you.', 1.8); setTimeout(function () { talk(bx, by, 'Come over here. We need to talk about that rabbit.', 2.6); }, 1900); setTimeout(function () { talk(bx, by, 'Take a seat at the bar.', 1.2); }, 4300); setTimeout(function () { location.hash = '#bar'; }, 5200); return; }
      if (h.t === 'desk') { st = 'desk'; talk(h.q.x, h.q.fy - 200 * h.q.s, 'Welcome! Let me help you book a trip.', 1.4); setTimeout(function () { location.hash = '#desk-' + 'marisol'; }, 700); return; }
      if (h.t === 'p') { var q = h.q; if (q.mark) { startExtract(q); } else { talk(q.x, q.fy - 200 * q.s, quip(), 2.4); } }
    }
    function startExtract(q) {
      st = 'extract'; xt = { q: q, ph: 0, t: 0, spec: q.mark }; try { sessionStorage.setItem('sam-agent', q.mark); } catch (e) { }
      elev.dir = 1; agents = [{ x: 1090, fy: 398, face: 0, w: 0 }, { x: 1112, fy: 398, face: 0, w: 1 }];
    }
    function stepExtract(dt) {
      var q = xt.q; xt.t += dt; var A = agents, tgtL = { x: q.x - 36 * q.s, fy: q.fy }, tgtR = { x: q.x + 36 * q.s, fy: q.fy }, home = [{ x: 1072, fy: 398 }, { x: 1124, fy: 398 }], sp = 360;
      function walk(a, to, dtt) { var dx = to.x - a.x, dy = to.fy - a.fy, d = Math.hypot(dx, dy); if (d < 3) { return true; } var m = Math.min(d, sp * dtt); a.x += dx / d * m; a.fy += dy / d * m; a.w += dtt * 11; a.face = dx < 0 ? 1 : 0; return false; }
      if (xt.ph === 0) { elev.open = Math.min(1, elev.open + dt / .7); if (elev.open >= 1) { xt.ph = 1; } }
      else if (xt.ph === 1) { var a1 = walk(A[0], tgtL, dt), a2 = walk(A[1], tgtR, dt); if (a1 && a2) { xt.ph = 2; xt.t = 0; q.o.talk = 0; } }
      else if (xt.ph === 2) { A[0].face = 0; A[1].face = 1; A[0].w = A[1].w = 0; if (!xt.said) { xt.said = 1; xt.t = 0; q.o.talk = 1; talk(q.x, q.fy - 200 * q.s, 'What\u2019s going on?', 1.8); } else if (xt.said === 1 && xt.t > 2) { xt.said = 2; xt.t = 0; q.o.talk = 0; xt.badge = 1; talk(A[0].x, A[0].fy - 235 * sAt(A[0].fy), 'Someone has some questions for you.', 2.3); } else if (xt.said === 2 && xt.t > 2.4) { xt.ph = 3; } }
      else if (xt.ph === 3) { var b1 = walk(A[0], { x: home[0].x, fy: home[0].fy }, dt), d = walk(A[1], { x: home[1].x, fy: home[1].fy }, dt); q.x = (A[0].x + A[1].x) / 2; q.fy = (A[0].fy + A[1].fy) / 2; q.s = sAt(q.fy); q.o.walk = A[0].w; if (b1 && d) { xt.ph = 4; xt.t = 0; } }
      else if (xt.ph === 4) { q.hide = 1; A[0].gone = A[1].gone = 1; if (!xt.car) { xt.car = 1; vehicle(function () { location.hash = 'room-' + xt.spec; }); } elev.open = Math.max(0, elev.open - dt / .7); if (elev.open <= 0) { xt.ph = 6; xt.t = 0; } }
    }

    /* ---- the bellhop: "What do I do?" brings him out of the elevator to explain the site ---- */
    var BELL = [
      'Welcome to the lobby.',
      'To book a trip, please visit reception.',
      'Otherwise, the lobby is yours to explore.',
      'If you need help, ring the bell and someone will assist you.'
    ], bellQ = null, bellBtn = null;
    function startBell(btn) {
      if (st === 'bell') { endBell(); return; } if (st !== 'idle') { return; }
      st = 'bell'; bellBtn = btn || null; if (bellBtn) { bellBtn.classList.add('on'); bellBtn.title = 'Ring again to stop'; }
      bubbles.length = 0; var q = { id: 'bellhop', bell: 1, staff: 1, fixed: 1, hide: 1, x: 1094, fy: 398, s: sAt(398), flip: 1, o: { skin: '#c98f62', hair: '#1a1210', hs: 'cap', hat: '#8e1b14', top: '#8e1b14', bot: '#1a1a22', arm: 'down', face: 0 } };
      q.sortFy = 900; people.push(q); bellQ = { q: q, ph: 0, t: 0, i: 0, wait: 0 }; elev.dir = 1;
    }
    function endBell() {
      if (!bellQ) { return; } bubbles.length = 0; var i = people.indexOf(bellQ.q); if (i >= 0) { people.splice(i, 1); } bellQ = null; elev.open = 0; st = 'idle';
      if (bellBtn) { bellBtn.classList.remove('on'); bellBtn.title = 'Ring the bell for help'; bellBtn = null; }
    }
    function stepBell(dt) {
      var b = bellQ, q = b.q; if (!b) { return; } b.t += dt;
      function walk(to, sp) { var dx = to.x - q.x, dy = to.fy - q.fy, d = Math.hypot(dx, dy); if (d < 3) { return true; } var m = Math.min(d, sp * dt); q.x += dx / d * m; q.fy += dy / d * m; q.s = sAt(q.fy); q.o.walk = (q.o.walk || 0) + dt * 11; q.o.face = 0; q.flip = dx < 0 ? 1 : 0; return false; }
      if (b.ph === 0) { elev.open = Math.min(1, elev.open + dt / .7); if (elev.open >= 1) { q.hide = 0; b.ph = 1; } }
      else if (b.ph === 1) { if (walk({ x: 600, fy: 690 }, 190)) { b.ph = 2; b.t = 0; b.i = 0; b.said = 0; q.o.walk = 0; q.o.face = 1; q.flip = 0; } elev.open = Math.max(0, elev.open - dt / 1.6); }
      else if (b.ph === 2) {
        q.o.walk = 0; q.o.face = 1; elev.open = Math.max(0, elev.open - dt / 1.2);
        if (!b.said) { b.said = 1; b.t = 0; var tx = BELL[b.i]; talk(q.x, q.fy - 205 * q.s, tx, 2.2 + tx.length / 16); b.hold = 2.4 + tx.length / 16; }
        else if (b.t > b.hold) { b.said = 0; b.i++; if (b.i >= BELL.length) { b.ph = 3; } }
      }
      else if (b.ph === 3) { elev.open = Math.min(1, elev.open + dt / .7); if (walk({ x: 1094, fy: 398 }, 220) ) { q.hide = 1; b.ph = 4; } }
      else if (b.ph === 4) { elev.open = Math.max(0, elev.open - dt / .7); if (elev.open <= 0) { endBell(); } }
    }

    function drawBellTag(q) {
      c.save(); var pulse = .5 + .5 * Math.sin(T * 4); c.strokeStyle = 'rgba(242,193,78,' + (.55 + .35 * pulse) + ')'; c.lineWidth = 3; c.beginPath(); c.ellipse(q.x, q.fy + 2, 40 * q.s, 10 * q.s, 0, 0, 7); c.stroke();
      c.font = '700 11px "IBM Plex Mono",monospace'; var tw = c.measureText('BELLHOP').width + 16, tx = q.x - tw / 2, ty = q.fy + 14; c.fillStyle = 'rgba(11,11,13,.88)'; c.strokeStyle = '#f2c14e'; c.lineWidth = 1.5; c.beginPath(); c.roundRect ? c.roundRect(tx, ty, tw, 18, 9) : c.rect(tx, ty, tw, 18); c.fill(); c.stroke(); c.fillStyle = '#f2c14e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BELLHOP', q.x, ty + 9.5); c.restore();
    }
    function drawStatic() {
      c.drawImage(BG, 0, 0, W, H);
    }
    function drawDesk() {
      c.save(); c.translate(540, 0);
      /* counter in front of the staff */
      c.fillStyle = lg(c, 0, 318, 0, 334, [[0, '#f2ecdc'], [1, '#c8bfa8']]); rr(c, 14, 318, 332, 16, 4); c.fill();
      c.fillStyle = lg(c, 0, 334, 0, 400, [[0, '#7a4f2c'], [1, '#3e2612']]); c.fillRect(20, 334, 320, 66); for (var x = 40; x < 330; x += 40) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, 342, 3, 52); c.fillStyle = 'rgba(255,200,130,.18)'; c.fillRect(x + 3, 342, 1.5, 52); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(14, 334, 332, 6);
      c.fillStyle = '#f6efd8'; rr(c, 60, 348, 240, 42, 4); c.fill(); c.strokeStyle = '#8c6a36'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#c0392b'; c.fillRect(62, 350, 236, 10); c.fillStyle = '#fff'; c.font = '700 8px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('AGENT CHECK-IN', 180, 358); c.fillStyle = '#2a1d14'; c.font = '10px "IBM Plex Mono",monospace'; c.fillText('Secret Agent is one of the 12.', 180, 372); c.fillText('7 are marked. Pick one.', 180, 384); c.textAlign = 'left';
      c.fillStyle = '#e0b25a'; c.beginPath(); c.arc(330, 316, 7, Math.PI, 0); c.fill(); c.fillRect(323, 316, 14, 3);
      c.fillStyle = '#cfeee8'; rr(c, 70, 296, 36, 22, 3); c.fill(); c.fillStyle = '#233'; c.fillRect(74, 300, 28, 14); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(74, 300, 10, 14);
      c.restore();
    }
    function drawCab(t) {
      var x = 382, y = 210, w = 108, h = 190, g;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x + w / 2 + 6, 401, w * .62, 9, 0, 0, 7); c.fill();
      c.fillStyle = lg(c, x, 0, x + w, 0, [[0, '#080a1e'], [.12, '#1b2150'], [.88, '#141842'], [1, '#05061a']]); rr(c, x, y, w, h, 6); c.fill();
      c.fillStyle = 'rgba(255,95,162,.7)'; for (var i = 0; i < 6; i++) { c.fillRect(x + 2, y + 10 + i * 30, 5, 4); c.fillRect(x + w - 7, y + 10 + i * 30, 5, 4); }
      var mq = lg(c, x, y, x + w, y + 26, [[0, '#9a2fa8'], [.5, '#c83aa0'], [1, '#52156b']]); c.fillStyle = mq; rr(c, x + 6, y + 4, w - 12, 26, 4); c.fill();
      c.fillStyle = '#fff6d8'; c.shadowColor = '#ff4fa0'; c.shadowBlur = 10; c.font = '700 14px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('ARCADE', x + w / 2, y + 23); c.shadowBlur = 0; c.textAlign = 'left';
      c.fillStyle = '#030409'; rr(c, x + 10, y + 36, w - 20, 74, 5); c.fill(); var sx = x + 14, sy = y + 40, sw = w - 28, sh = 66;
      g = c.createLinearGradient(sx, sy, sx, sy + sh); g.addColorStop(0, '#0e2a4a'); g.addColorStop(1, '#173a2a'); c.fillStyle = g; c.fillRect(sx, sy, sw, sh);
      c.fillStyle = '#ffd34a'; c.font = '700 8px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(credit ? 'CREDIT 1' : (Coin.held ? 'COIN READY' : 'INSERT COIN'), sx + sw / 2, sy + 12); c.textAlign = 'left';
      var bx = sx + 6 + ((t * 30) % (sw - 20)); c.fillStyle = '#2aa7a0'; c.fillRect(bx, sy + 40, 8, 5); c.fillRect(bx + 2, sy + 36, 4, 4); c.fillStyle = '#ff6b4a'; c.fillRect(sx + 10 + ((t * 18) % (sw - 24)), sy + 22, 6, 6);
      c.fillStyle = 'rgba(0,0,0,.12)'; for (i = 0; i < sh; i += 3) { c.fillRect(sx, sy + i, sw, 1); } c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 36, sy); c.lineTo(sx, sy + 30); c.fill();
      c.fillStyle = lg(c, 0, y + 112, 0, y + 140, [[0, '#2c3070'], [1, '#0f1130']]); c.beginPath(); c.moveTo(x + 4, y + 118); c.lineTo(x + w - 4, y + 118); c.lineTo(x + w, y + 138); c.lineTo(x, y + 138); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 4, y + 118, w - 8, 2);
      var jg = c.createRadialGradient(x + 26, y + 122, 1, x + 26, y + 122, 9); jg.addColorStop(0, '#fff'); jg.addColorStop(.3, '#ec3a2c'); jg.addColorStop(1, '#6a0a0a'); c.strokeStyle = '#b8bcc8'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 26, y + 130); c.lineTo(x + 26, y + 118); c.stroke(); c.fillStyle = jg; c.beginPath(); c.arc(x + 26, y + 116, 7, 0, 7); c.fill();
      [[x + 66, '#e5322d'], [x + 84, '#ffd34a']].forEach(function (b) { var bg = c.createRadialGradient(b[0] - 2, y + 123, 1, b[0], y + 125, 8); bg.addColorStop(0, '#fff'); bg.addColorStop(.35, b[1]); bg.addColorStop(1, shade(b[1].length === 7 ? b[1] : '#e5322d', .5)); c.fillStyle = bg; c.beginPath(); c.arc(b[0], y + 125, 7, 0, 7); c.fill(); });
      c.fillStyle = lg(c, x, 0, x + w, 0, [[0, '#4a4e62'], [1, '#2a2d3c']]); rr(c, x + 20, y + 142, w - 40, 40, 4); c.fill();
      var ready = Coin.held ? .5 + .5 * Math.sin(t * 5) : 0, sl = [x + 36, x + 62];
      sl.forEach(function (sxx) { c.fillStyle = '#0a0000'; rr(c, sxx - 7, y + 148, 14, 24, 3); c.fill(); c.strokeStyle = Coin.held ? 'rgba(255,211,74,' + (.5 + ready * .5) + ')' : '#c8ccd8'; c.lineWidth = 2; c.stroke(); c.fillStyle = Coin.held ? 'rgba(255,211,74,.5)' : 'rgba(255,60,50,.6)'; c.fillRect(sxx - 1, y + 152, 2, 16); });
      if (Coin.held) { c.shadowColor = '#ffd34a'; c.shadowBlur = 14 + ready * 10; c.strokeStyle = '#ffd34a'; c.lineWidth = 2; rr(c, x + 24, y + 144, w - 48, 36, 4); c.stroke(); c.shadowBlur = 0; }
      c.fillStyle = '#05060f'; c.fillRect(x, y + h - 6, w, 6);
      if (coinFx) { coinFx.t += .016; var k = Math.min(1, coinFx.t / .5), cx = x + 49, cy = y + 120 + 36 * k; c.fillStyle = '#ffd34a'; c.beginPath(); c.ellipse(cx, cy, 8 * (1 - k * .6), 8, 0, 0, 7); c.fill(); }
      if (hover && (hover.t === 'cab' || hover.t === 'slot')) { c.strokeStyle = 'rgba(255,211,74,.9)'; c.lineWidth = 2; c.setLineDash([6, 4]); rr(c, x - 4, y - 4, w + 8, h + 8, 8); c.stroke(); c.setLineDash([]); }
    }
    function drawBar(t) {
      c.save(); c.translate(-540, 0);
      /* recessed alcove */
      c.fillStyle = lg(c, 0, 90, 0, 330, [[0, '#2a1430'], [1, '#150a1c']]); rr(c, 560, 90, 310, 240, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(572, 102, 286, 124);
      for (var sh = 0; sh < 2; sh++) { var y = 168 + sh * 66; c.fillStyle = lg(c, 0, y, 0, y + 6, [[0, '#ffffff'], [1, '#c9c4b6']]); c.fillRect(572, y, 286, 6); var cols = ['#2aa7a0', '#ffd34a', '#c0392b', '#7d3fb0', '#2f6fb0', '#e08a2e', '#3f9a58', '#d9376e', '#2aa7a0', '#ffd34a', '#c0392b', '#2f6fb0']; for (var b = 0; b < 12; b++) { var bx = 580 + b * 23, bh = 34 + (b * 7 + sh * 3) % 14, col = cols[(b + sh * 4) % cols.length]; var bg = c.createLinearGradient(bx, 0, bx + 12, 0); bg.addColorStop(0, shade(col, 1.4)); bg.addColorStop(.5, col); bg.addColorStop(1, shade(col, .5)); c.fillStyle = bg; rr(c, bx, y - bh, 12, bh, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(bx + 2, y - bh + 4, 2, bh - 10); c.fillStyle = '#ddd'; c.fillRect(bx + 3, y - bh - 5, 6, 6); } }
      var lamp = .85 + .15 * Math.sin(t * 2.3); var lgr = c.createRadialGradient(715, 120, 4, 715, 120, 160); lgr.addColorStop(0, 'rgba(255,214,140,' + .35 * lamp + ')'); lgr.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = lgr; c.fillRect(560, 90, 310, 240);
      /* arch frame */
      c.strokeStyle = lg(c, 0, 90, 0, 330, [[0, '#ffffff'], [1, '#bdb8aa']]); c.lineWidth = 12; rr(c, 554, 84, 322, 252, 8); c.stroke(); c.strokeStyle = 'rgba(255,220,160,.35)'; c.lineWidth = 2; rr(c, 549, 79, 332, 262, 10); c.stroke();
      /* neon sign */
      c.fillStyle = '#1a0a22'; rr(c, 665, 36, 100, 36, 8); c.fill(); c.shadowColor = '#ff5fa2'; c.shadowBlur = 14 + 6 * Math.sin(t * 4); c.strokeStyle = '#ff7ab8'; c.lineWidth = 3; rr(c, 667, 38, 96, 32, 7); c.stroke(); c.fillStyle = '#fff1f8'; c.font = '700 8px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('THE', 715, 50); c.font = '900 13px Georgia,serif'; c.fillText('WHITE RABBIT', 715, 63); c.shadowBlur = 0; c.textAlign = 'left';
      c.restore();
    }
    function drawBarCounter(t) {
      c.save(); c.translate(-540, 0);
      c.fillStyle = lg(c, 0, 318, 0, 334, [[0, '#ffffff'], [1, '#cfcabc']]); rr(c, 536, 318, 358, 16, 4); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(540, 319, 350, 2);
      c.fillStyle = lg(c, 0, 334, 0, 400, [[0, '#f4f1e8'], [1, '#b9b4a6']]); c.fillRect(544, 334, 342, 66); for (var x = 560; x < 880; x += 46) { c.strokeStyle = 'rgba(90,80,60,.4)'; c.strokeRect(x, 346, 36, 44); c.strokeStyle = 'rgba(255,255,255,.7)'; c.strokeRect(x + 1, 347, 36, 44); }
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(760, 318); c.lineTo(760, 296); c.lineTo(776, 296); c.lineTo(776, 318); c.closePath(); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
      c.fillStyle = '#e8d8a8'; c.fillRect(820, 306, 40, 12); c.fillStyle = '#8c6a36'; c.fillRect(822, 308, 36, 2);
      c.restore();
    }
    function drawPainting(t) {
      var x = 389, y = 42, w = 88, h = 62, hl = hover && hover.t === 'paint' ? .5 + .5 * Math.sin(t * 4) : 0, kk = painting.knock ? Math.sin(t * 30) * 2 : 0;
      c.save(); c.translate(kk, 0);
      c.fillStyle = '#6a4a22'; c.fillRect(x + 22, y - 18, 44, 4); c.fillStyle = '#e0b25a'; c.fillRect(x + 24, y - 17, 40, 2); var cone = c.createLinearGradient(0, y - 14, 0, y + h + 10); cone.addColorStop(0, 'rgba(255,230,160,.3)'); cone.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = cone; c.beginPath(); c.moveTo(x + 30, y - 14); c.lineTo(x + 58, y - 14); c.lineTo(x + w + 14, y + h + 8); c.lineTo(x - 14, y + h + 8); c.closePath(); c.fill();
      var fg = c.createLinearGradient(x, y, x + w, y + h); fg.addColorStop(0, '#f2d58a'); fg.addColorStop(.5, '#a8782c'); fg.addColorStop(1, '#6a4a18'); c.fillStyle = fg; c.fillRect(x - 6, y - 6, w + 12, h + 12); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); var sk = c.createLinearGradient(0, y, 0, y + h); sk.addColorStop(0, '#16304a'); sk.addColorStop(.6, '#2a5a6a'); sk.addColorStop(1, '#14301f'); c.fillStyle = sk; c.fillRect(x, y, w, h);
      var mg = c.createRadialGradient(x + 18, y + 14, 1, x + 18, y + 14, 10); mg.addColorStop(0, '#fffbe0'); mg.addColorStop(1, 'rgba(242,230,168,0)'); c.fillStyle = mg; c.beginPath(); c.arc(x + 18, y + 14, 10, 0, 7); c.fill();
      c.fillStyle = '#1c4a2a'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + 36, y + h - 14, x + w, y + h - 8); c.lineTo(x + w, y + h); c.fill();
      var rx = x + 52, ry = y + h - 6, rg = c.createRadialGradient(rx - 3, ry - 18, 2, rx, ry - 14, 18); rg.addColorStop(0, '#fff'); rg.addColorStop(1, '#c4cbd6'); c.fillStyle = rg; c.beginPath(); c.ellipse(rx, ry - 14, 9, 14, 0, 0, 7); c.fill(); c.fillStyle = '#7a1f2c'; c.fillRect(rx - 7, ry - 22, 14, 14); c.fillStyle = rg; c.beginPath(); c.ellipse(rx - 2, ry - 31, 6, 6.4, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(rx - 4, ry - 42, 2, 7, -.1, 0, 7); c.ellipse(rx + 1, ry - 42.5, 2, 7, .1, 0, 7); c.fill(); c.fillStyle = '#d9376e'; c.beginPath(); c.arc(rx - 5, ry - 32, 1, 0, 7); c.fill();
      c.restore(); c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.lineTo(x, y + 36); c.fill(); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(x - 6, y - 6, w + 12, h + 12);
      if (hl) { c.strokeStyle = 'rgba(255,211,74,' + (.4 + hl * .5) + ')'; c.lineWidth = 3; c.setLineDash([6, 4]); c.strokeRect(x - 11, y - 11, w + 22, h + 22); c.setLineDash([]); }
      c.restore();
    }
    var NB = { x: 944, y: 292, w: 54, h: 62 }, TB = { x: 947, y: 360, w: 48, h: 50 };
    /* the janitor: sweeps across the lobby floor, empties the napkin bin, and leaves. If napkins are in the bin when he arrives, the guest is warned. */
    var J = { on: 0, x: -60, fy: 436, dir: 1, ph: 0, phase: 'in', next: 22, tt: 0, warned: 0 }, JO = { skin: '#c98a62', hair: '#2a2018', hs: 'cap', hat: '#34495a', top: '#6a8aa0', bot: '#46586a', face: 1, flat: 1, walk: 0 };
    function stepJanitor(dt) {
      return; /* janitor removed */
      if (!J.on) { if (T >= J.next && st === 'idle') { J.on = 1; J.x = -50; J.dir = 1; J.phase = 'in'; J.tt = 0; J.warned = 0; var bn = window.Napkins ? Napkins.binCount() : 0; talk(120, 330, 'Janitor on the floor. Mind the broom.', 2.4); if (bn) { J.warned = 1; Napkins.toast('The janitor is coming to empty the bin! Take your ' + bn + ' napkin' + (bn > 1 ? 's' : '') + ' back from the bin or he will throw them out.'); talk(TB.x + 24, TB.y - 30, 'The janitor is coming. Take your napkins back from the bin!', 5); } } return; }
      J.ph += dt * 6; JO.walk = J.ph; var tgt = TB.x + 24;
      if (J.phase === 'in') { J.x += 52 * dt; if (J.x >= tgt - 46) { J.phase = 'empty'; J.tt = 0; } }
      else if (J.phase === 'empty') { J.tt += dt; if (J.tt > 3.2) { var n = window.Napkins ? Napkins.emptyBin() : 0; talk(J.x, J.fy - 150, n ? 'Bin emptied. All tidy.' : 'Nothing in the bin. All tidy.', 2.4); J.phase = 'out'; J.dir = -1; J.tt = 0; } }
      else { J.x -= 60 * dt; if (J.x < -70) { J.on = 0; J.next = T + 60 + Math.random() * 40; } }
    }
    function drawJanitor() {
      var s = .66, x = J.x, fy = J.fy, d = J.phase === 'empty' ? 1 : J.dir, still = J.phase === 'empty';
      c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, fy + 1, 26 * s, 6 * s, 0, 0, 7); c.fill(); c.restore();
      JO.walk = still ? null : J.ph; person(c, x, fy, s, JO, T, d < 0);
      var sw = still ? Math.sin(T * 14) * 3 : Math.sin(T * 9) * 9, bx = x + d * 30 * s, by = fy - 4;
      c.save(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + d * 12 * s, fy - 66 * s); c.lineTo(bx + sw * d, by - 10); c.stroke();
      c.fillStyle = '#d8b25a'; c.beginPath(); c.moveTo(bx + sw * d - 8, by - 10); c.lineTo(bx + sw * d + 8, by - 10); c.lineTo(bx + sw * d + 12, by + 3); c.lineTo(bx + sw * d - 12, by + 3); c.closePath(); c.fill(); c.strokeStyle = '#8a6a22'; c.lineWidth = 1; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(bx + sw * d + k * 4, by - 8); c.lineTo(bx + sw * d + k * 4.5, by + 3); c.stroke(); } c.restore();
    }
    function drawBin() {
      var x = TB.x, y = TB.y, w = TB.w, h = TB.h; c.save();
      var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#5a5f66'); g.addColorStop(.5, '#b9bec5'); g.addColorStop(1, '#4a4f56'); c.fillStyle = g;
      c.beginPath(); c.moveTo(x + 4, y + 8); c.lineTo(x + w - 4, y + 8); c.lineTo(x + w - 8, y + h); c.lineTo(x + 8, y + h); c.closePath(); c.fill();
      c.strokeStyle = '#e2be60'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 5.5, y + 16); c.lineTo(x + w - 5.5, y + 16); c.moveTo(x + 7, y + h - 6); c.lineTo(x + w - 7, y + h - 6); c.stroke();
      c.strokeStyle = 'rgba(20,22,28,.55)'; c.lineWidth = 1.4; for (var k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + 4 + k * (w - 8) / 5, y + 20); c.lineTo(x + 7 + k * (w - 14) / 5, y + h - 10); c.stroke(); }
      c.fillStyle = '#8a8f96'; c.beginPath(); c.ellipse(x + w / 2, y + 8, w / 2, 5, 0, 0, 7); c.fill(); c.fillStyle = '#1a1c22'; c.beginPath(); c.ellipse(x + w / 2, y + 8, w / 2 - 4, 3, 0, 0, 7); c.fill();
      var bn = window.Napkins ? Napkins.binCount() : 0; if (bn) { c.fillStyle = '#fbf7ec'; c.save(); c.translate(x + w / 2 + 4, y + 6); c.rotate(.5); c.fillRect(-4, -9, 8, 10); c.restore(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x + w - 2, y + 4, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '700 10px system-ui'; c.textAlign = 'center'; c.fillText(String(bn), x + w - 2, y + 7.5); }
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 1, w / 2 + 2, 4, 0, 0, 7); c.fill(); c.restore();
    }
    function drawNapBox() {
      var n = window.Napkins ? Napkins.count() : 0, x = NB.x, y = NB.y;
      c.save(); c.fillStyle = '#8a8f96'; c.fillRect(x, y + 14, NB.w, 44); c.fillStyle = '#b9bec5'; c.fillRect(x + 2, y + 16, NB.w - 4, 12); c.fillStyle = '#6c7178'; c.fillRect(x, y + 56, NB.w, 5);
      var k, m = Math.min(5, Math.max(1, n)); for (k = 0; k < m; k++) { c.fillStyle = k % 2 ? '#fbf7ec' : '#f1e9d3'; c.save(); c.translate(x + 10 + k * 7, y + 12 - k % 2 * 3); c.rotate(-0.25 + k * 0.1); c.fillRect(0, -14, 16, 18); c.restore(); }
      c.fillStyle = '#16161d'; c.fillRect(x + 6, y + 32, NB.w - 12, 14); c.fillStyle = '#ffd34a'; c.font = '700 9px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('NAPKINS', x + NB.w / 2, y + 42);
      if (n) { c.fillStyle = '#c0392b'; c.beginPath(); c.arc(x + NB.w - 4, y + 12, 9, 0, 6.3); c.fill(); c.fillStyle = '#fff'; c.font = '700 11px system-ui'; c.fillText(String(n), x + NB.w - 4, y + 16); }
      c.restore();
    }
    function drawElev(t) {
      var o = elev.open; c.fillStyle = lg(c, 0, 134, 0, 400, [[0, '#ffe2a0'], [1, '#c89a52']]); c.fillRect(1020, 134, 148, 266); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(1020, 134, 148, 20);
      for (var s = 0; s < 2; s++) { var wd = 74 * (1 - o), dx = s ? 1168 - wd : 1020; var dg = c.createLinearGradient(dx, 0, dx + 74, 0); dg.addColorStop(0, '#9a7a2c'); dg.addColorStop(.5, '#f0d27a'); dg.addColorStop(1, '#8a6a22'); c.fillStyle = dg; c.fillRect(dx, 134, wd, 266); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(dx + (s ? 0 : wd - 3), 134, 3, 266); }
      c.fillStyle = '#0c0d12'; rr(c, 1050, 92, 88, 24, 4); c.fill(); c.fillStyle = '#ff9a3a'; c.font = '700 16px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(o > 0 ? 'LOBBY ▼' : 'L', 1094, 110);       /* the key slot beside the doors: a brass plate that takes the rabbit key */
      (function () { var px0 = 1176, py0 = 240, kf = keyFx ? keyFx.t : 0, turn = Math.max(0, Math.min(1, (kf - .9) / .6)), slide = Math.min(1, kf / .9); c.save(); c.fillStyle = '#2a1c0a'; rr(c, px0, py0, 20, 54, 3); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#0a0806'; c.fillRect(px0 + 6, py0 + 24, 8, 2.4);
        var ok = kf > 1.5; c.fillStyle = ok ? '#3cff7a' : (window.PKey && PKey.held() ? '#ffd34a' : '#a33'); c.beginPath(); c.arc(px0 + 10, py0 + 10, 3, 0, 7); c.fill(); if (ok || (window.PKey && PKey.held())) { c.fillStyle = 'rgba(255,230,140,.25)'; c.beginPath(); c.arc(px0 + 10, py0 + 10, 7 + Math.sin(T * 5) * 1.5, 0, 7); c.fill(); }
        c.fillStyle = '#f6dfa0'; c.font = '700 4.6px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('PENTHOUSE', px0 + 10, py0 + 46); c.fillText('KEY ONLY', px0 + 10, py0 + 51);
        if (keyFx) { c.save(); c.translate(px0 - 34 + slide * 34 + 10, py0 + 25.2); c.rotate(turn * 1.5708); c.strokeStyle = '#e8c766'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(10, 0); c.moveTo(6, 0); c.lineTo(6, 3.4); c.moveTo(10, 0); c.lineTo(10, 4); c.stroke(); c.fillStyle = '#fbf8ef'; c.beginPath(); c.arc(-11, 0, 5.4, 0, 7); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#fbf8ef'; c.beginPath(); c.ellipse(-13, -8, 1.8, 5, -.2, 0, 7); c.ellipse(-8.6, -8, 1.8, 5, .2, 0, 7); c.fill(); c.restore(); }
        c.restore(); })();
      c.textAlign = 'left';
    }
    function drawTags(t) {
      people.forEach(function (q) { if (!q.mark || q.hide) { return; } var s = q.s, tx = q.x, ty = q.fy - 208 * s - 4, hv = hover && hover.t === 'p' && hover.q === q, pulse = .5 + .5 * Math.sin(t * 3 + q.x); var lab = SPEC[q.mark].tag; c.font = '700 11px "IBM Plex Mono",monospace'; var tw = c.measureText(lab).width + 16; c.fillStyle = hv ? '#ffd34a' : 'rgba(20,10,30,.88)'; rr(c, tx - tw / 2, ty - 18, tw, 18, 9); c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 1.2 + pulse; c.stroke(); c.fillStyle = hv ? '#2a1030' : '#ffd34a'; c.textAlign = 'center'; c.fillText(lab, tx, ty - 5); c.textAlign = 'left'; c.fillStyle = '#ffd34a'; c.beginPath(); c.moveTo(tx - 4, ty); c.lineTo(tx + 4, ty); c.lineTo(tx, ty + 5); c.fill();
        if (hv && st === 'idle') { c.strokeStyle = 'rgba(229,50,45,' + (.5 + .4 * pulse) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(tx, q.fy - 100 * s, 66 * s, 0, 7); c.stroke(); c.beginPath(); c.moveTo(tx - 76 * s, q.fy - 100 * s); c.lineTo(tx - 54 * s, q.fy - 100 * s); c.moveTo(tx + 54 * s, q.fy - 100 * s); c.lineTo(tx + 76 * s, q.fy - 100 * s); c.stroke(); } });
    }
    function drawBubbles(dt) {
      bubbles = bubbles.filter(function (b) { b.life -= dt; return b.life > 0; });
      bubbles.forEach(function (b) { c.font = '600 14px Inter,Arial,sans-serif'; var mw = Math.min(300, W - 30), words = String(b.t).split(' '), ln = [], cur = ''; words.forEach(function (wd) { var tt = cur ? cur + ' ' + wd : wd; if (cur && c.measureText(tt).width > mw - 22) { ln.push(cur); cur = wd; } else { cur = tt; } }); ln.push(cur); var bw = 0; ln.forEach(function (l) { bw = Math.max(bw, c.measureText(l).width); }); var w = Math.min(mw, bw + 22), hh = 12 + ln.length * 18, x = Math.max(8, Math.min(W - w - 8, b.x - w / 2)), y = Math.max(10, b.y - 26 - hh); c.globalAlpha = Math.min(1, b.life * 2); c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#fffdf5'; rr(c, x, y, w, hh, 10); c.fill(); c.strokeStyle = '#2a1d14'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(b.x - 5, y + hh); c.lineTo(b.x, b.y - 8); c.lineTo(b.x + 5, y + hh); c.fillStyle = '#fffdf5'; c.fill(); c.shadowColor = 'transparent'; b.rect = { x: x, y: y, w: w, h: hh }; if (b.url) { c.strokeStyle = '#c8281f'; c.lineWidth = 2.4; rr(c, x, y, w, hh, 10); c.stroke(); } c.fillStyle = b.url ? '#7a120d' : '#2a1d14'; ln.forEach(function (l, k) { c.fillText(l, x + 11, y + 19 + k * 18); }); c.restore(); });
    }
    function drawHoverTag(t) {
      if (!hover || st !== 'idle') { return; } var lab = hover.t === 'cab' ? (Coin.held ? 'Insert the gold coin' : 'Play the arcade') : hover.t === 'slot' ? (Coin.held ? 'Insert the gold coin' : 'Coin slot') : hover.t === 'bar' ? 'Enter The White Rabbit' : hover.t === 'paint' ? 'Knock on the white rabbit' : hover.t === 'desk' ? 'Enter reception: help me book' : hover.t === 'p' && !hover.q.mark ? 'Just a guest' : null; if (!lab) { return; }
      var pos = hover.t === 'cab' || hover.t === 'slot' ? [436, 198] : hover.t === 'desk' ? [670, 96] : hover.t === 'bar' ? [175, 88] : hover.t === 'paint' ? [433, 28] : [hover.q.x, hover.q.fy - 200 * hover.q.s - 8];
      c.font = '700 12px "IBM Plex Mono",monospace'; var w = c.measureText(lab).width + 16; c.fillStyle = 'rgba(20,10,30,.9)'; rr(c, pos[0] - w / 2, pos[1] - 18, w, 20, 5); c.fill(); c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.fillText(lab, pos[0], pos[1] - 4); c.textAlign = 'left';
    }
    function drawVignette() {
      var g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(20,8,0,0)'); g.addColorStop(1, 'rgba(20,8,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }

    /* the crowd arrives by the elevator, walks to every section of the lobby (desk, arcade, bar, painting, elevator, floor) and settles on its spot; later it sets off again */
    /* THE CROWD: every guest picks a random place to be (reception line, arcade crowd, a full bar, the sofas and chairs, or the open floor), walks there on a curved path, stays a while, then picks again.
       Each place has a fixed set of spots, so the reception line, the arcade and the bar stay busy and the seats stay taken. */
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
    var ZN = {
      desk: { w: 3, dw: [6, 13], spots: [[618, 462], [668, 468], [718, 462], [768, 468], [818, 462], [643, 502], [743, 504]] },
      arcade: { w: 2, dw: [6, 14], spots: [[395, 480], [450, 488], [505, 480], [380, 522], [440, 534], [500, 524]] },
      bar: { w: 3, dw: [10, 24], spots: [[30, 452], [68, 476], [106, 452], [144, 478], [182, 452], [220, 478], [258, 452], [296, 478], [334, 452], [80, 506], [200, 506], [280, 506], [150, 508]] },
      seat: { w: 3, dw: [12, 28], seat: 1, spots: [[255, 530], [300, 530], [345, 530], [840, 526], [880, 526], [920, 526], [1010, 552]] },
      floor: { w: 2, dw: [3, 8], spots: [[160, 585], [540, 660], [1000, 668], [245, 715], [705, 715], [1120, 715], [350, 640], [600, 600], [760, 640], [1060, 610], [60, 640], [470, 700], [900, 700], [330, 700]] }
    };
    Object.keys(ZN).forEach(function (k) { ZN[k].occ = ZN[k].spots.map(function () { return null; }); });
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function grab(zn, q) { var z = ZN[zn], free = []; z.occ.forEach(function (o, i) { if (!o || o === q) { free.push(i); } }); if (!free.length) { return -1; } var i = free[Math.floor(Math.random() * free.length)]; z.occ[i] = q; return i; }
    function release(q) { var m = q.m; if (m && m.zn != null && m.si != null && ZN[m.zn].occ[m.si] === q) { ZN[m.zn].occ[m.si] = null; } }
    function place(q, zn, si) { var sp = ZN[zn].spots[si]; q.x = sp[0]; q.fy = sp[1]; q.s = sAt(sp[1]); q.m.zn = zn; q.m.si = si; q.sit = ZN[zn].seat ? 1 : 0; q.dy = q.sit ? 30 * q.s : 0; q.sortFy = q.sit ? sp[1] - 12 : null; q.flip = (zn === 'seat' ? (sp[0] > 600 ? 1 : 0) : Math.random() < .5 ? 1 : 0); }
    var order = ['desk', 'arcade', 'bar', 'seat'], pool = people.filter(function (q) { return !q.staff; }), free = pool.filter(function (q) { return !q.mark; }), marked = pool.filter(function (q) { return q.mark; }), cur = 0;
    pool.forEach(function (q, idx) { q.hx = q.x; q.hfy = q.fy; q.m = { ph: 'wait', t: rnd(1, 9), v: rnd(26, 40), zn: null, si: null, path: [], i: 0, idx: idx }; });
    free.forEach(function (q) {
      var zn = null, tries = 0; while (tries++ < 4 && !zn) { var cand = order[cur++ % order.length]; if (ZN[cand].occ.filter(function (o) { return !o; }).length > (cand === 'floor' ? 0 : 1)) { zn = cand; } }
      if (!zn) { zn = 'floor'; } var si = grab(zn, q); if (si < 0) { zn = 'floor'; si = grab('floor', q); } if (si >= 0) { place(q, zn, si); } else { q.m.zn = null; }
    });
    function pickZone(q) {
      var tot = 0, opts = []; Object.keys(ZN).forEach(function (k) { var z = ZN[k]; if (z.seat && q.mark) { return; } var open = z.occ.some(function (o) { return !o; }); if (!open || (q.m.zn === k && Math.random() < .7)) { return; } opts.push([k, z.w]); tot += z.w; });
      if (!opts.length) { return null; } var r = Math.random() * tot, i = 0; while (i < opts.length - 1 && r > opts[i][1]) { r -= opts[i][1]; i++; } return opts[i][0];
    }
    function leave(q) {
      var m = q.m, zn = pickZone(q); if (!zn) { m.ph = 'dwell'; m.t = rnd(4, 9); return; }
      var si = grab(zn, q); if (si < 0) { m.ph = 'dwell'; m.t = rnd(4, 9); return; }
      var tx = ZN[zn].spots[si][0], ty = ZN[zn].spots[si][1], path = []; release(q); q.sit = 0; q.dy = 0; q.sortFy = null;
      var near = Math.abs(tx - q.x) + Math.abs(ty - q.fy) < 140;
      if (!near) { var lane = Math.max(560, Math.min(735, (q.fy + ty) / 2 + 70 + rnd(-20, 50))); path.push([Math.max(40, Math.min(1160, (q.x + tx) / 2 + rnd(-90, 90))), lane]); }
      if (ZN[zn].seat) { path.push([tx, Math.max(ty + 55, 590)]); }
      path.push([tx, ty]); m.path = path; m.i = 0; m.zn = zn; m.si = si; m.ph = 'walk'; m.v = rnd(26, 40);
    }
    function stepCrowd(dt) {
      pool.forEach(function (q) { if (st === 'extract' && xt && xt.q === q) { return; } try { stepGuest(q, dt); } catch (err) { var m = q.m; if (m) { m.ph = 'dwell'; m.t = 2; m.path = []; m.i = 0; } } });
    }
    function stepGuest(q, dt) {
      {
        var m = q.m; if (!m || still) { return; } var o = q.o;
        if (m.ph === 'wait' || m.ph === 'dwell') { m.t -= dt; if (m.t <= 0) { leave(q); } return; }
        if (!m.path || !m.path[m.i]) { m.ph = 'dwell'; m.t = 1; return; } var tg = m.path[m.i], dx = tg[0] - q.x, dy = tg[1] - q.fy, d = Math.sqrt(dx * dx + dy * dy), sp = m.v * Math.max(.6, q.s) * dt;
        if (d <= sp + .5) {
          q.x = tg[0]; q.fy = tg[1]; q.s = sAt(q.fy); m.i++;
          if (m.i >= m.path.length) { o.walk = null; var z = ZN[m.zn]; place(q, m.zn, m.si); m.ph = 'dwell'; m.t = rnd(z.dw[0], z.dw[1]); }
          return;
        }
        q.x += dx / d * sp; q.fy += dy / d * sp; q.s = sAt(q.fy); q.flip = dx < 0 ? 1 : 0; o.walk = (o.walk || 0) + dt * 9 * Math.max(.7, q.s);
      }
    }
    /* pre-run the crowd (about 70 seconds) so guests are already spread out and mid-walk when the visitor arrives */
    (function () { if (still) { return; } try { for (var wi = 0; wi < 1400; wi++) { stepCrowd(.05); } } catch (err) { } })();
    var errOnce = 0;
    function frame(now) {
      if (!alive || !document.body.contains(cv)) { return; }
      requestAnimationFrame(frame); /* schedule first, so one bad frame can never freeze the whole lobby */
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0; if ('filter' in c) { c.filter = 'none'; } c.setLineDash([]);
      try { frameBody(now); } catch (err) { if (!errOnce++) { try { console.warn('lobby frame', err); } catch (e) { } } try { if (c.reset) { c.reset(); } c.setTransform(dpr, 0, 0, dpr, 0, 0); } catch (e2) { } }
    }
    /* the two extraction agents: taller than the crowd, long black trench coats, earpiece cord, a gold badge shown at the door, a cold rim light, so they read as people and not as two hats */
    function drawAgentFig(a) {
      var s = sAt(a.fy) * 1.14, walking = a.w > 0 || xt && (xt.ph === 1 || xt.ph === 3), dir = a.face ? -1 : 1;
      var lit = c.createRadialGradient(a.x, a.fy - 90 * s, 10, a.x, a.fy - 90 * s, 150 * s); lit.addColorStop(0, 'rgba(190,215,255,.16)'); lit.addColorStop(1, 'rgba(190,215,255,0)'); c.fillStyle = lit; c.fillRect(a.x - 150 * s, a.fy - 240 * s, 300 * s, 260 * s);
      person(c, a.x, a.fy, s, { suit: 1, shades: 1, hs: 'fedora', skin: '#e0b090', hair: '#111', top: '#101219', bot: '#0b0d14', shoe: '#040405', arm: 'down', walk: walking ? a.w : null }, T, a.face);
      c.save(); c.translate(a.x, a.fy); c.scale(dir * s, s);
      var sw = walking ? Math.sin(a.w) : 0, sy = -150;
      var cg = c.createLinearGradient(-26, 0, 26, 0); cg.addColorStop(0, '#2b2e3a'); cg.addColorStop(.5, '#0c0d13'); cg.addColorStop(1, '#050609');
      c.fillStyle = cg; c.beginPath(); c.moveTo(-23, sy + 14); c.lineTo(23, sy + 14); c.lineTo(27 + sw * 5, -40); c.quadraticCurveTo(0, -34 + Math.abs(sw) * 3, -27 + sw * 5, -40); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, sy + 18); c.lineTo(sw * 3, -38); c.stroke();
      c.fillStyle = 'rgba(210,225,255,.2)'; c.beginPath(); c.moveTo(-23, sy + 14); c.lineTo(-18, sy + 14); c.lineTo(-22 + sw * 4, -42); c.lineTo(-27 + sw * 5, -40); c.closePath(); c.fill();
      c.fillStyle = '#16181f'; c.beginPath(); c.moveTo(-14, sy - 2); c.lineTo(-4, sy + 14); c.lineTo(-1, sy - 8); c.closePath(); c.fill(); c.beginPath(); c.moveTo(14, sy - 2); c.lineTo(4, sy + 14); c.lineTo(1, sy - 8); c.closePath(); c.fill();
      c.strokeStyle = '#c9a98a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(13, -171); c.quadraticCurveTo(17, -158, 11, -150); c.stroke();
      c.strokeStyle = '#3a3d46'; c.lineWidth = 1.5; c.setLineDash([2, 1.5]); c.beginPath(); c.moveTo(11, -150); c.quadraticCurveTo(8, -145, 4, sy + 10); c.stroke(); c.setLineDash([]);
      if (xt && xt.badge && xt.ph === 2 && a === agents[0]) { var bx = 18, by = sy + 40; c.fillStyle = '#16181f'; c.fillRect(bx - 7, by - 9, 14, 18); c.fillStyle = '#d4af37'; c.beginPath(); c.arc(bx, by - 1, 5.2, 0, 7); c.fill(); c.fillStyle = '#7a5c12'; c.fillRect(bx - 2, by - 3, 4, 4); c.fillStyle = 'rgba(255,255,255,' + (.35 + .3 * Math.sin(T * 14)) + ')'; c.beginPath(); c.arc(bx - 2, by - 3, 2, 0, 7); c.fill(); }
      c.restore();
    }
    function frameBody(now) {
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt;
      if (st === 'extract') { stepExtract(dt); }
      if (st === 'bell') { stepBell(dt); }
      if (keyFx) { keyFx.t += dt; var kt = keyFx.t; if (kt > 1.5 && !keyFx.said) { keyFx.said = 1; talk(1094, 60, 'The key turns. Penthouse.', 1.8); } if (kt > 2.2) { elev.open = Math.min(1, elev.open + dt / .7); } if (kt > 3.4 && keyFx.said < 2) { keyFx.said = 2; if (window.PentArrive) { PentArrive.play(function () { location.hash = '#rabbithole'; }); } else { location.hash = '#rabbithole'; } } }
      stepJanitor(dt);
      if (st === 'idle' || st === 'extract') { stepCrowd(dt * 1.2); } /* everyone else keeps moving while a guest is being extracted */
      if (painting.knock && T % 1 > .9) { painting.knock = 0; }
      c.clearRect(0, 0, W, H); drawStatic();
      drawBar(T); drawPainting(T); drawElev(T); drawNapBox(); drawBin(); drawCab(T);
      /* back-wall people (staff) first, then counters, then guests sorted by depth, agents among them */
      var list = people.filter(function (q) { return !q.hide; }).map(function (q) { return { fy: (q.sortFy != null ? q.sortFy : q.fy) + (q.staff && !q.bell ? -1000 : 0), q: q }; });
      agents.forEach(function (a) { if (!a.gone) { list.push({ fy: a.fy, a: a }); } });
      FURN.forEach(function (f) { list.push({ fy: f.fy, f: f }); });
      if (J.on) { list.push({ fy: 9999, jan: 1 }); }
      list.sort(function (a, b) { return a.fy - b.fy; });
      var deskDone = false, barDone = false;
      list.forEach(function (it) {
        if (!deskDone && it.fy > 0) { deskDone = true; drawDesk(); drawBarCounter(T); }
        if (it.jan) { drawJanitor(); return; }
        if (it.f) { it.f.d(c, T); return; }
        if (it.q) { var q = it.q, o = q.o; o.talk = bubbles.some(function (b) { return Math.abs(b.x - q.x) < 3 && b.life > .1; }); LITE = true; if (q.staff) { person(c, q.x, q.fy, q.s, o, T, q.bar ? 0 : 0); } else { var idle = o.walk != null ? 0 : 0; person(c, q.x, q.fy + (q.dy || 0), q.s, o, T + (q.ph || 0), q.flip); } LITE = false;  if (q.bell) { drawBellTag(q); } }
        else { drawAgentFig(it.a); }
      });
      if (!deskDone) { drawDesk(); drawBarCounter(T); }
      drawTags(T); drawHoverTag(T); drawVignette(); drawBubbles(dt); /* speech last, on top of the crowd and the vignette, so it is never covered */
    }
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointermove', function (e) { var q = px(e); if (window.Napkins && ((q.x >= NB.x && q.x <= NB.x + NB.w && q.y >= NB.y && q.y <= NB.y + NB.h) || (q.x >= TB.x && q.x <= TB.x + TB.w && q.y >= TB.y - 4 && q.y <= TB.y + TB.h))) { cv.style.cursor = 'pointer'; } }); cv.addEventListener('click', onClick);
    cv.addEventListener('pointerleave', function () { hover = null; });
    window.addEventListener('hashchange', done, { once: true });
    requestAnimationFrame(function (n) { last = n; frame(n); });
    el.__lobby = { bell: startBell, people: people, startExtract: startExtract, state: function () { return st + ':' + (xt ? xt.ph : ''); }, insertCoin: insertCoin, hoverAt: function (x, y) { onMove({ clientX: cv.getBoundingClientRect().left + x / W * cv.getBoundingClientRect().width, clientY: cv.getBoundingClientRect().top + y / H * cv.getBoundingClientRect().height }); } };
  }

  /* ---------- the knock-on-the-painting fall ---------- */
  function rabbitFall(el, go) {
    var ov = document.createElement('div'); ov.className = 'lbv-fall'; ov.innerHTML = '<div class="lbv-t">Down the rabbit hole…</div>'; document.body.appendChild(ov);
    requestAnimationFrame(function () { ov.classList.add('on'); }); setTimeout(go, 1400); window.addEventListener('hashchange', function () { setTimeout(function () { ov.classList.remove('on'); setTimeout(function () { ov.remove(); }, 600); }, 150); }, { once: true });
  }

  /* ---------- the ride: disoriented, in the back of a car ---------- */
  function vehicle(done) {
    var ov = document.createElement('div'); ov.className = 'lbv'; ov.setAttribute('aria-hidden', 'true');
    var CW = 960, CH = 560, K = .8;
    ov.innerHTML = '<div class="lbv-w"><canvas width="' + CW + '" height="' + CH + '"></canvas></div><div class="lbv-g"></div><div class="lbv-lid lbv-t1"></div><div class="lbv-lid lbv-b1"></div><div class="lbv-cap"><span class="c1">Mmm… where am I?</span><span class="c2">A seatbelt. Two hats in the front seat.</span><span class="c3">Nobody is talking.</span><span class="c4">The car slows down.</span></div>';
    var cv = ov.querySelector('canvas'), c = cv.getContext('2d'), sc = document.createElement('canvas'); sc.width = CW; sc.height = CH; var d = sc.getContext('2d');
    function R(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    var drops = []; for (var i = 0; i < 70; i++) { drops.push({ x: R(i) * 1200, y: R(i + 99) * 640, r: 2 + R(i + 7) * 5, v: R(i + 3) * 6 }); }
    var z = 0, last = performance.now(), t0 = last, alive = true;
    function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
    function scene(T, dt) {
      var v = T < 4.3 ? 1 : 1 - .82 * ease((T - 4.3) / 1.6); z += dt * v * .30;
      var sway = Math.sin(T * 1.3) * 26 + Math.sin(T * 2.9) * 8, VPx = 600 + sway, VPy = 292 + Math.sin(T * 2.1) * 6, bump = Math.sin(T * 9.5) * 2.2 * v;
      d.setTransform(K, 0, 0, K, 0, 0); d.clearRect(0, 0, 1200, 700);
      function gy(k) { return VPy + 410 * k + bump * k; }
      var sk = d.createLinearGradient(0, 0, 0, VPy + 10); sk.addColorStop(0, '#060818'); sk.addColorStop(.7, '#241a42'); sk.addColorStop(1, '#6a4a5e'); d.fillStyle = sk; d.fillRect(0, 0, 1200, 700);
      var gl = d.createRadialGradient(VPx, VPy, 4, VPx, VPy, 340); gl.addColorStop(0, 'rgba(255,170,90,.55)'); gl.addColorStop(1, 'rgba(255,170,90,0)'); d.fillStyle = gl; d.fillRect(0, 0, 1200, 700);
      d.fillStyle = '#0b0c1a'; for (var f = 0; f < 26; f++) { var fh = 20 + R(f) * 60; d.fillRect(VPx - 420 + f * 33, VPy - fh, 30, fh + 10); }
      /* road */
      var rg = d.createLinearGradient(0, VPy, 0, 700); rg.addColorStop(0, '#2c2a36'); rg.addColorStop(1, '#0c0c12'); d.fillStyle = rg; d.beginPath(); d.moveTo(VPx - 4, VPy); d.lineTo(VPx + 4, VPy); d.lineTo(VPx + 1500, 700); d.lineTo(VPx - 1500, 700); d.fill();
      /* buildings, far to near */
      var bl = []; for (var s = -1; s <= 1; s += 2) { for (i = 0; i < 9; i++) { var u = ((z * .55 + i / 9 + (s > 0 ? .05 : 0)) % 1); bl.push({ u: u, s: s, i: i + (s > 0 ? 40 : 0), n: Math.floor(z * .55 + i / 9 + (s > 0 ? .05 : 0)) }); } }
      bl.sort(function (a, b) { return a.u - b.u; });
      bl.forEach(function (b) { var k = Math.pow(b.u, 2.3); if (k < .01) { return; } var sd = b.i * 5 + b.n * 13, w = (300 + R(sd) * 200) * k, H = (330 + R(sd + 1) * 330) * k, x = b.s < 0 ? VPx - 560 * k - w : VPx + 560 * k, yb = gy(k), yt = yb - H;
        var bg = d.createLinearGradient(x, 0, x + w, 0); bg.addColorStop(b.s < 0 ? 1 : 0, '#1b1c30'); bg.addColorStop(b.s < 0 ? 0 : 1, '#07080f'); d.fillStyle = bg; d.fillRect(x, yt, w, H);
        d.fillStyle = 'rgba(255,190,120,.10)'; d.fillRect(b.s < 0 ? x + w - 2 * k - 1 : x, yt, 3 * k + 1, H);
        var cols = 4, rows = 8; for (var r = 0; r < rows; r++) { for (var cc = 0; cc < cols; cc++) { var q = R(sd * 7 + r * 5 + cc); if (q > .45) { d.fillStyle = q > .8 ? 'rgba(160,200,255,.7)' : 'rgba(255,208,120,' + (.45 + q * .4) + ')'; d.fillRect(x + w * (.1 + cc * .22), yt + H * (.07 + r * .11), w * .12, H * .06); } } } });
      /* wet road reflections, lane dashes, lamps */
      d.save(); d.globalCompositeOperation = 'lighter';
      var lm = []; for (s = -1; s <= 1; s += 2) { for (i = 0; i < 8; i++) { lm.push({ u: ((z * .9 + i / 8 + (s > 0 ? .06 : 0)) % 1), s: s }); } } lm.sort(function (a, b) { return a.u - b.u; });
      lm.forEach(function (l) { var k = Math.pow(l.u, 2.3); if (k < .012) { return; } var x = VPx + l.s * 520 * k, yb = gy(k), yt = yb - 340 * k; var rf = d.createLinearGradient(0, yb, 0, yb + 260 * k); rf.addColorStop(0, 'rgba(255,200,120,.45)'); rf.addColorStop(1, 'rgba(255,200,120,0)'); d.fillStyle = rf; d.fillRect(x - 10 * k - 1, yb, 20 * k + 2, 260 * k); var g = d.createRadialGradient(x, yt, 1, x, yt, 90 * k + 6); g.addColorStop(0, 'rgba(255,236,190,.95)'); g.addColorStop(.25, 'rgba(255,200,120,.45)'); g.addColorStop(1, 'rgba(255,200,120,0)'); d.fillStyle = g; d.fillRect(x - 100 * k - 8, yt - 100 * k - 8, 200 * k + 16, 200 * k + 16); d.fillStyle = 'rgba(40,40,55,.9)'; });
      d.restore();
      d.fillStyle = '#10121c'; lm.forEach(function (l) { var k = Math.pow(l.u, 2.3); if (k < .012) { return; } var x = VPx + l.s * 520 * k, yb = gy(k); d.fillRect(x - 3 * k - .5, yb - 340 * k, 6 * k + 1, 340 * k); });
      for (i = 0; i < 12; i++) { var du = ((z * 1.4 + i / 12) % 1), dk = Math.pow(du, 2.3); if (dk < .02) { continue; } d.fillStyle = 'rgba(225,220,190,' + (.2 + dk * .6) + ')'; d.fillRect(VPx - 5 * dk, gy(dk), 10 * dk, 70 * dk); }
      /* oncoming cars */
      d.save(); d.globalCompositeOperation = 'lighter'; for (i = 0; i < 3; i++) { var cu = ((z * .38 + i / 3 + .13) % 1), ck = Math.pow(cu, 2.3); if (ck < .03) { continue; } var cx = VPx - 230 * ck, cy = gy(ck) - 36 * ck; [-70, 70].forEach(function (o) { var g2 = d.createRadialGradient(cx + o * ck, cy, 1, cx + o * ck, cy, 120 * ck + 6); g2.addColorStop(0, 'rgba(240,248,255,1)'); g2.addColorStop(.18, 'rgba(210,230,255,.6)'); g2.addColorStop(1, 'rgba(180,210,255,0)'); d.fillStyle = g2; d.fillRect(cx + o * ck - 130 * ck - 8, cy - 130 * ck - 8, 260 * ck + 16, 260 * ck + 16); }); } d.restore();
      /* rain on the glass: beads that catch the lights, slowly sliding */
      drops.forEach(function (p) { var y = (p.y + T * p.v * 7) % 640, x = p.x + Math.sin(T * .7 + p.v) * 2; var g = d.createRadialGradient(x - p.r * .3, y - p.r * .3, 0, x, y, p.r * 1.5); g.addColorStop(0, 'rgba(255,230,190,.55)'); g.addColorStop(.6, 'rgba(120,150,200,.18)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); d.fillStyle = g; d.beginPath(); d.arc(x, y, p.r, 0, 7); d.fill(); d.fillStyle = 'rgba(255,255,255,.55)'; d.beginPath(); d.arc(x - p.r * .35, y - p.r * .4, p.r * .22, 0, 7); d.fill(); });
      d.strokeStyle = 'rgba(190,210,255,.13)'; d.lineWidth = 1.2; for (i = 0; i < 46; i++) { var rx = R(i + 500) * 1200, ry = ((R(i + 900) * 700) + T * 900 * (.7 + R(i + 3) * .6)) % 760 - 30; d.beginPath(); d.moveTo(rx, ry); d.lineTo(rx - 5, ry + 26); d.stroke(); }
      /* wiper */
      var wa = (Math.sin(T * 2.9) * .5 + .5), ang = -2.55 + wa * 1.75; d.save(); d.translate(860, 690); d.rotate(ang); d.strokeStyle = 'rgba(8,8,12,.92)'; d.lineWidth = 7; d.lineCap = 'round'; d.beginPath(); d.moveTo(0, 0); d.lineTo(560, 0); d.stroke(); d.lineWidth = 4; d.beginPath(); d.moveTo(230, 0); d.lineTo(560, 0); d.stroke(); d.strokeStyle = 'rgba(255,230,190,.25)'; d.lineWidth = 1.2; d.beginPath(); d.moveTo(30, -3); d.lineTo(550, -3); d.stroke(); d.restore();
      /* front seats: leather headrests, two hats, earpiece cords */
      var lampPulse = .5 + .5 * Math.sin(T * 3.4 + 1), cold = Math.max(0, Math.sin(T * 1.7 + 2)) ;
      [[470, 1], [730, -1]].forEach(function (pp, idx) { var hx = pp[0] + sway * .25 + Math.sin(T * 1.9 + idx) * 5, hy = 236 + bump * 3 + Math.sin(T * 1.1 + idx * 2) * 3;
        var sg = d.createLinearGradient(hx - 130, 0, hx + 130, 0); sg.addColorStop(0, '#0b0c12'); sg.addColorStop(.5, '#15171f'); sg.addColorStop(1, '#090a0f'); d.fillStyle = sg; d.beginPath(); d.moveTo(hx - 130, 720); d.lineTo(hx - 122, hy + 150); d.quadraticCurveTo(hx, hy + 110, hx + 122, hy + 150); d.lineTo(hx + 130, 720); d.fill();
        d.fillStyle = '#0a0b11'; d.beginPath(); d.ellipse(hx, hy + 60, 52, 66, 0, 0, 7); d.fill(); d.fillStyle = '#181a24'; d.fillRect(hx - 56, hy + 118, 112, 22);
        d.fillStyle = '#e8e8ec'; d.fillRect(hx - 22, hy + 116, 44, 8); d.fillStyle = '#050509'; d.beginPath(); d.moveTo(hx - 12, hy + 118); d.lineTo(hx, hy + 150); d.lineTo(hx + 12, hy + 118); d.fill();
        d.fillStyle = '#050509'; d.beginPath(); d.ellipse(hx, hy - 6, 94, 17, 0, 0, 7); d.fill(); d.beginPath(); d.moveTo(hx - 50, hy - 6); d.quadraticCurveTo(hx - 46, hy - 68, hx, hy - 66); d.quadraticCurveTo(hx + 46, hy - 68, hx + 50, hy - 6); d.fill(); d.fillStyle = '#3a0f12'; d.fillRect(hx - 50, hy - 18, 100, 11);
        d.strokeStyle = 'rgba(70,75,95,.8)'; d.lineWidth = 1.6; d.beginPath(); d.moveTo(hx + 48 * -pp[1], hy + 68); d.bezierCurveTo(hx + 56 * -pp[1], hy + 108, hx + 30 * -pp[1], hy + 126, hx + 40 * -pp[1], hy + 142); d.stroke();
        var ra = .2 + lampPulse * .55; d.save(); d.shadowColor = 'rgba(255,190,110,.9)'; d.shadowBlur = 14; d.strokeStyle = 'rgba(255,200,130,' + ra + ')'; d.lineWidth = 2.4; d.beginPath(); d.arc(hx, hy + 60, 52, pp[1] > 0 ? 3.6 : -.5, pp[1] > 0 ? 4.9 : .8); d.stroke(); d.strokeStyle = 'rgba(160,200,255,' + (cold * .6) + ')'; d.shadowColor = 'rgba(160,200,255,.9)'; d.beginPath(); d.arc(hx, hy + 60, 52, pp[1] > 0 ? -.5 : 2.3, pp[1] > 0 ? .8 : 3.5); d.stroke(); d.restore();
        d.strokeStyle = 'rgba(255,205,140,' + (.15 + lampPulse * .4) + ')'; d.lineWidth = 2; d.beginPath(); d.ellipse(hx, hy - 6, 94, 17, 0, Math.PI * .1, Math.PI * .6); d.stroke(); });
      /* rear-view mirror: the driver's eyes find you, then look away */
      d.fillStyle = '#07080c'; d.beginPath(); d.moveTo(450, 30); d.lineTo(750, 30); d.lineTo(742, 100); d.lineTo(458, 100); d.fill(); var mg = d.createLinearGradient(0, 36, 0, 96); mg.addColorStop(0, '#2a3446'); mg.addColorStop(1, '#10141c'); d.fillStyle = mg; d.beginPath(); d.moveTo(458, 38); d.lineTo(742, 38); d.lineTo(736, 94); d.lineTo(464, 94); d.fill();
      d.fillStyle = '#04050a'; d.fillRect(458, 38, 284, 24); var look = T > 1.8 && T < 3.6, bl2 = (T % 2.7) < .12; if (!bl2) { d.fillStyle = look ? '#e8ecf6' : '#7a8394'; d.beginPath(); d.ellipse(572, 66, 14, 6, 0, 0, 7); d.ellipse(628, 66, 14, 6, 0, 0, 7); d.fill(); d.fillStyle = '#05060a'; var po = look ? 0 : 6; d.beginPath(); d.arc(572 + po, 66, 4.2, 0, 7); d.arc(628 + po, 66, 4.2, 0, 7); d.fill(); }
      d.fillStyle = 'rgba(255,255,255,.07)'; d.beginPath(); d.moveTo(470, 40); d.lineTo(560, 40); d.lineTo(520, 94); d.lineTo(474, 94); d.fill();
      /* dashboard glow */
      var dg = d.createLinearGradient(0, 600, 0, 700); dg.addColorStop(0, 'rgba(6,8,14,0)'); dg.addColorStop(1, 'rgba(4,5,9,.97)'); d.fillStyle = dg; d.fillRect(0, 590, 1200, 110); d.fillStyle = 'rgba(60,240,170,.5)'; d.fillRect(410, 668, 380, 3); d.fillStyle = 'rgba(255,150,60,.55)'; d.fillRect(700, 676, 40, 3);
      /* seatbelt across the frame */
      d.fillStyle = '#0a0b10'; d.beginPath(); d.moveTo(-20, 150 + bump); d.lineTo(70, 100); d.lineTo(430, 720); d.lineTo(320, 720); d.fill(); d.fillStyle = 'rgba(255,255,255,.07)'; d.beginPath(); d.moveTo(60, 104); d.lineTo(70, 100); d.lineTo(430, 720); d.lineTo(422, 720); d.fill();
    }
    function frame(now) {
      if (!alive) { return; } var dt = Math.min(.05, (now - last) / 1000); last = now; var T = (now - t0) / 1000; scene(T, dt);
      var bl = 8 * (1 - ease((T - .5) / 2.6)) + 1.4 + Math.abs(Math.sin(T * 1.4)) * 2.4; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, CW, CH);
      var hasF = 'filter' in c; if (hasF) { c.filter = 'blur(' + bl.toFixed(1) + 'px)'; } c.drawImage(sc, 0, 0); if (hasF) { c.filter = 'none'; }
      var gh = 5 + Math.sin(T * 1.1) * 9; c.globalAlpha = .32; c.drawImage(sc, gh, Math.sin(T * 1.7) * 4); c.globalAlpha = 1;
      if (hasF) { c.globalCompositeOperation = 'lighter'; c.filter = 'blur(18px) brightness(1.2)'; c.globalAlpha = .45; c.drawImage(sc, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      for (var gi = 0; gi < 60; gi++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() * .07 + ')'; c.fillRect(Math.random() * CW, Math.random() * CH, 1.4, 1.4); }
      requestAnimationFrame(frame);
    }
    var st = document.createElement('style'); st.textContent = '.lbv{position:fixed;inset:0;z-index:4000;background:#04050c;opacity:0;transition:opacity 1.1s ease-in-out;overflow:hidden}.lbv.on{opacity:1}.lbv-w{position:absolute;inset:-4%;animation:lbvw 3.2s ease-in-out infinite}.lbv-w canvas{width:100%;height:100%;display:block;object-fit:cover}@keyframes lbvw{0%{transform:rotate(-2.4deg) translateX(-14px)}50%{transform:rotate(2.6deg) translateX(16px) translateY(6px)}100%{transform:rotate(-2.4deg) translateX(-14px)}}' +
      '.lbv-g{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,transparent 28%,rgba(0,0,0,.9) 100%);mix-blend-mode:multiply}' +
      '.lbv-lid{position:absolute;left:0;right:0;background:#000;z-index:3}.lbv-t1{top:0;height:50%;animation:lbvt 6s ease-in-out forwards}.lbv-b1{bottom:0;height:50%;animation:lbvb2 6s ease-in-out forwards}@keyframes lbvt{0%{transform:translateY(0)}14%{transform:translateY(-92%)}22%{transform:translateY(-30%)}32%{transform:translateY(-96%)}44%{transform:translateY(-70%)}52%{transform:translateY(-98%)}86%{transform:translateY(-98%)}100%{transform:translateY(0)}}@keyframes lbvb2{0%{transform:translateY(0)}14%{transform:translateY(92%)}22%{transform:translateY(30%)}32%{transform:translateY(96%)}44%{transform:translateY(70%)}52%{transform:translateY(98%)}86%{transform:translateY(98%)}100%{transform:translateY(0)}}' +
      '.lbv-cap{position:absolute;left:0;right:0;bottom:12%;text-align:center;z-index:4;font:600 clamp(16px,2.6vw,26px) "IBM Plex Mono",monospace;color:#e8ecf4;text-shadow:0 2px 10px #000}.lbv-cap span{position:absolute;left:0;right:0;opacity:0;animation:lbvc 1.4s ease forwards}.lbv-cap .c1{animation-delay:.9s}.lbv-cap .c2{animation-delay:2.4s}.lbv-cap .c3{animation-delay:3.8s}.lbv-cap .c4{animation-delay:4.8s}@keyframes lbvc{0%{opacity:0;transform:translateY(8px)}25%,75%{opacity:1;transform:none}100%{opacity:0}}@media(prefers-reduced-motion:reduce){.lbv-w{animation:none}}';
    ov.appendChild(st); document.body.appendChild(ov); requestAnimationFrame(function () { ov.classList.add('on'); requestAnimationFrame(frame); });
    window.__ride = { stop: function () { alive = false; } };
    setTimeout(function () { done(); setTimeout(function () { ov.classList.remove('on'); setTimeout(function () { alive = false; ov.remove(); }, 600); }, 250); }, calm() ? 1200 : 6200);
  }

  /* ---------- the interrogation room ---------- */

  var QS = ['Which is the best price?', 'Which is the most popular option?', 'When is the best time to go?'];
  var ITEMS = [['coffee', 'Coffee', 'I am running on empty. Something hot would help.'], ['fidget', 'Fidget toy', 'My hands will not sit still. Give me something to turn over.'], ['donut', 'Glazed donut', 'Honestly? Something sweet.']];
  /* questions that belong to each specialist; the general ones (verify you, who to call, booking, the spy theme) live with Secret Agent */
  var SPECQ = {
    land: [['Is all-inclusive worth it?', 'It depends on how much you eat, drink and do. One price covers meals, drinks and often activities, which makes budgeting simple. The resort quiz shows which resort fits you.', 'Open the resort quiz', '#quiz'], ['Which resort suits couples or families?', 'Couples often want adults-only and quiet. Families want kids clubs and space. The quiz matches your group.', 'Open the resort quiz', '#quiz'], ['What should I check before booking a hotel?', 'Total price with resort fees, cancellation terms, location and recent reviews. The hotel quiz narrows the list.', 'Open the hotel quiz', '#hotelquiz']],
    cruise: [['Which cabin should I book?', 'Inside is cheapest, oceanview adds a window, balcony gives you your own air and view. Choose by how much time you will spend in the room.', 'Open the cruise quiz', '#cruisequiz'], ['Which cruise line fits my family?', 'Big ships suit kids and variety. Smaller ships suit quiet and ports. The cruise quiz matches your group.', 'Open the cruise quiz', '#cruisequiz'], ['What is included in the fare?', 'Usually the cabin, main dining and entertainment. Drinks, specialty dining and excursions often cost extra and differ by line. Ask for the exact list.', 'Ask an agent', '#agent']],
    vrbo: [['Is a rental better than a hotel for a group?', 'Often, for the space, kitchen and shared cost. Hotels win on daily service. The rental quiz matches your group size.', 'Browse rentals on Vrbo', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['What should I check before booking a rental?', 'The total price with cleaning and service fees, cancellation terms, bed count and the reviews.', 'Browse rentals on Vrbo', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['Beach house or mountain cabin?', 'Beach condos and mountain cabins both sell out early. Pick by the trip you want, then book ahead.', 'Browse rentals on Vrbo', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI']],
    flights: [['Nonstop or a cheaper connection?', 'Nonstop saves time and avoids missed connections. A connection can cost less. Compare both at the flight desk.', 'Go to the flight desk', '#flights'], ['What about baggage fees?', 'They vary by airline and fare. Check the fare rules before you pay.', 'Go to the flight desk', '#flights'], ['Should I book one-way or round trip?', 'Round trip is often simpler, but compare both. Fares change by the hour, so check the desk.', 'Go to the flight desk', '#flights']],
    fun: [['Are multi-day park tickets worth it?', 'They cost less per day than single-day tickets, and tickets bought ahead usually beat the gate price. The park quiz lists value picks.', 'Open the theme park quiz', '#parkquiz'], ['How do I beat the lines?', 'Go early, pick weekdays, and check the park\u2019s own app for wait times.', 'Open the theme park quiz', '#parkquiz'], ['Which park is right for my group?', 'Coasters for thrill seekers, characters and shows for little kids. The park quiz matches your group.', 'Open the theme park quiz', '#parkquiz']],
    tours: [['Should I book tours ahead or on arrival?', 'Popular tours sell out, so book ahead. Booking early usually beats the walk-up price too.', 'Open the tour quiz', '#tourquiz'], ['Ship excursion or go on my own?', 'Excursions booked through the ship hold the ship if they run late. Independent tours can cost less, but you must be back by all-aboard time.', 'Open the tour quiz', '#tourquiz'], ['What kind of tour fits me?', 'Guided city walks, food tours, and snorkel or boat days lead the list. The tour quiz matches your style.', 'Open the tour quiz', '#tourquiz']]
  };
  var SAMQ = ['What is the short version of your story?', 'Tell me some details about your business.', 'How does booking work?', 'Got any straight answers for me?', 'Tell me about yourself.', 'What are your certifications and partners?', 'Any incentives?', 'Who is the agency behind this?'];
  function samAns() {
    var a = root.AGENCY || {}, s = a.sellerOfTravel || {}, h = a.hostAgency || 'the host agency', faq = (root.SITE_FAQ || []), w = (a.website || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
    var parts = (a.partners || []).map(function (p) { return p.name; }), aw = a.award || {};
    var acc = (a.accomplishments || []).filter(function (r) { return !/supplier partners|awards/i.test(r[0]); }).map(function (r) { return r[0] + ': ' + r[1]; });
    return [
      ['The short version:\n• Real business: a travel advisor affiliated with ' + h + '.\n• Every booking is made with the supplier or your agent, and you get their confirmation number.\n• Enjoy the site.', 'Case file, page 1 of 8', '#about'],
      ['Seller of Travel No.: ' + (s.number || '[Number]') + (s.states ? ', registered in ' + s.states : '') + '.\nWebsite: ' + (w || '[Website]') + '.', 'Case file, page 2 of 8', '#about'],
      ['How booking works:\n1. Click Plan my trip above to take a match quiz or open a file.\n2. Press Activate Agent. Your answers become a dossier.\n3. A named advisor sends you a quote by email. You decide.\n4. You can book via your agent, the site or on your own.\n5. You get the supplier’s confirmation number to check directly.', 'Activate Agent', '#agent'],
      ['Straight answers. The ones people ask most:\n' + faq.slice(0, 4).map(function (f) { return '• ' + f[0]; }).join('\n') + '\nTap one of these questions below and I will answer it.', 'Case file, page 4 of 8', '#about', 1],
      [String(a.aboutMe || 'I am the advisor behind the Secret Agent codename.') + ' Want my name, email and phone? Submit your info through Activate Agent and they are declassified to you.' + ((a.specialties || []).length ? ' Specialty: ' + a.specialties.join(', ') + '.' : ''), 'Go to Activate Agent', '#agent'],
      ['Partners and awards:' + (parts.length ? '\nSupplier partners include ' + parts.join(', ') + ' and more.' : '') + (acc.length ? '\n' + acc.map(function (x) { return '• ' + x; }).join('\n') : '') + '\nThe full list is on page 6 of the file.', 'Case file, page 6 of 8', '#about'],
      ['Each supplier has different incentives, perks or discounts. Speak with your agent today to learn about yours. You can also find the Special Access Programs and activate incentives to book with us.', 'Open Special Access Programs', '#sapgate'],
      [h + ' is the host travel agency behind this site, and the advisor behind Secret Agent is affiliated with it. It is an award-winning agency' + (aw.name ? ': ' + aw.name + (aw.year ? ', ' + aw.year : '') : '') + '. Tap the award link on the last page of the file to see it and visit their site' + (w ? ' (' + w + ')' : '') + '.', 'Case file, page 8 of 8', '#about']
    ];
  }
  var ANS = {
    land: [['Cheapest is usually midweek in shoulder season. Rates swing with sales, so trust the live value picks over me.', 'Open the hotel quiz for value picks', '#hotelquiz'], ['All-inclusive beach resorts, by a mile. Everything is covered. The resort quiz shows which one fits you.', 'Open the resort quiz', '#quiz'], ['Shoulder season: a few weeks either side of peak. Fewer crowds, lower rates. Watch hurricane months in the Caribbean.', 'Ask an agent for dates', '#agent']],
    cruise: [['Value shows up in off-peak sailings and inside or oceanview cabins. Prices change weekly. The cruise quiz lists current picks.', 'Open the cruise quiz for value picks', '#cruisequiz'], ['Caribbean and Alaska on big family ships lead the pack. The quiz shows which line suits you.', 'See which cruise lines match you', '#cruisequiz'], ['Caribbean: winter and spring. Alaska: May to September. Ask for exact sailing dates.', 'Ask an agent for sailing dates', '#agent']],
    vrbo: [['Rates drop in shoulder months and for longer stays. Splitting a big house is cheapest per person. The rental quiz shows options.', 'Browse rentals on Vrbo', 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI'], ['Beach condos and mountain cabins sell out first. The rental quiz matches your group.', 'See which rentals match you', '#rentalquiz'], ['Book early for peak weeks. Shoulder months give the best rate and fewer crowds. Ask for dates.', 'Ask an agent for dates', '#agent']],
    flights: [['Midweek departures booked ahead tend to be cheapest. Fares change by the hour, so the flight desk is the place to check.', 'Go to the flight desk', '#flights'], ['Early nonstop flights on major routes are the busiest. Details are at the flight desk.', 'Go to the flight desk', '#flights'], ['Tuesday and Wednesday, early morning, outside holiday weeks. Check the flight desk for your dates.', 'Go to the flight desk', '#flights']],
    fun: [['Multi-day park passes cost less per day, and tickets bought ahead beat the gate price. The park quiz lists value picks.', 'Open the theme park quiz', '#parkquiz'], ['Theme parks with big coasters and live shows lead the pack. The park quiz matches your group.', 'Open the theme park quiz', '#parkquiz'], ['Weekdays outside school holidays, early in the day. Ask for dates for your park.', 'Ask an agent for dates', '#agent']],
    tours: [['Group tours cost least per person, and booking ahead usually beats the walk-up price. The tour quiz lists value picks.', 'Open the tour quiz for value picks', '#tourquiz'], ['Guided city walks, food tours and snorkel or boat days lead the list. The tour quiz matches your style.', 'Open the tour quiz', '#tourquiz'], ['Book popular tours ahead. On a cruise port day, check the all-aboard time before you book. Ask for dates for your trip.', 'Ask an agent for dates', '#agent']]
  };
  function roomHTML(arg) {
    var key = SPEC[arg] ? arg : (function () { try { var s = sessionStorage.getItem('sam-agent'); return SPEC[s] ? s : 'land'; } catch (e) { return 'land'; } })(), S = SPEC[key];
    var chips = ORDER.map(function (k) { return '<a class="rm-chip' + (k === key ? ' on' : '') + '" href="#room-' + k + '">' + esc(SPEC[k].tag) + '</a>'; }).join('');
    return '<section class="lbp rmp" data-key="' + key + '"><a class="crumb" href="#lineup">&larr; Back to the lineup</a><h1>Interrogation room</h1><p class="lb-lead">' + esc(S.name) + ' sits across the table. ' + (key === 'sam' ? 'His whole conversation is the case file. Type a question, or tap one, then offer a little something so he talks.' : esc(S.field) + ' is their specialty. Type a question, or tap one. For prices, popularity and timing, offer a little something so they talk.') + '</p>' +
      '<div class="lb-scene rm-scene"><canvas class="lb-cv rm-cv" tabindex="0" aria-label="An interrogation room with a movable lamp (arrow keys move it). An interrogation room with a steel table, a one-way mirror and a hanging lamp. ' + esc(S.name) + ' sits across the table. A folder labeled ' + esc(S.folder) + ' lies on it."></canvas><div class="rm-file" hidden></div></div>' +
      '<div class="rm-ui"><div class="rm-step rm-faq"><b>1. Ask a question</b><form class="rm-ask" data-ask><input type="text" data-askq maxlength="120" placeholder="' + (key === 'sam' ? 'Type it here: how do I verify you, who do I call, how does booking work...' : 'Type it here: best price, most popular, best time to go...') + '" aria-label="Ask a question"><button type="submit" class="btn">Ask</button></form><div class="rm-btns" data-qs></div></div><div class="rm-step"><b>2. Offer something so ' + esc(key === 'sam' ? 'Secret Agent' : S.name.replace('Agent ', '')) + ' talks</b><div class="rm-btns" data-items></div></div><div class="rm-go" data-go hidden></div>' +
      '<div class="rm-step rm-lampc"><b>Overhead lamp</b> <span>drag it, or use these</span><div class="rm-btns"><button type="button" class="btn alt" data-lamp="l" aria-label="Move the lamp left">&#9664;</button><button type="button" class="btn alt" data-lamp="u" aria-label="Move the lamp up">&#9650;</button><button type="button" class="btn alt" data-lamp="d" aria-label="Move the lamp down">&#9660;</button><button type="button" class="btn alt" data-lamp="r" aria-label="Move the lamp right">&#9654;</button></div></div><p class="rm-cap" data-cap aria-live="polite"></p><button type="button" class="btn" data-rabbit hidden>Follow the white rabbit back to the lobby</button></div>' +
      '<p class="lb-hint">' + (key === 'sam' ? 'The folder on the table is his case file.' : 'The folder on the table lists partner links.') + ' Want a different specialist? Go back to the lobby, or <span class="rm-chips">' + chips + '</span></p></section>';
  }
  function fileHTML(key) {
    var S = SPEC[key];
    return '<div class="rm-paper"><p class="rm-k">CASE FILE &nbsp;|&nbsp; ' + esc(S.folder) + '</p><h2>' + esc(S.name) + ': ' + esc(S.field) + '</h2><p>' + esc(S.intro) + '</p>' +
      (S.tools.length ? '<h3>Start here</h3><div class="rm-row">' + S.tools.map(function (t) { return '<a class="btn" href="' + esc(t[1]) + '">' + esc(t[0]) + '</a>'; }).join('') + '</div>' : '') +
      (S.partners.length ? '<h3>Shop options now</h3><ul class="rm-list">' + S.partners.map(function (p) { return '<li><div><b class="t">' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></div><a class="btn alt" href="' + esc(p[2]) + '" target="_blank" rel="sponsored noopener">Shop now &#8599;</a></li>'; }).join('') + '</ul>' : '') +
      '<p class="rm-fine">' + (key === 'sam' ? 'Ask him across the table, or open the whole file.' : 'Shop options may earn us a commission at no extra cost to you. Or <a href="#agent">contact us</a> and ' + esc(S.name) + ' will take it from here.') + '</p><p class="rm-back"><button type="button" class="btn alt rm-x2">Back to the room</button></p></div>';
  }
  /* draw a specialist with the same character art as the 3D lobby (fp-lobby.js); falls back to the flat figure if it is not loaded */
  function lobbyFig(c, key, x, fy, s, o, t) {
    var f = root.FPLobby && root.FPLobby.figure && root.FPLobby.figure(key);
    if (!f) { person(c, x, fy, s, o, t, 0); return; }
    var bob = o && o.talk ? Math.sin(t * 9) * 1.5 * s : 0, w = 128 * s, h = 192 * s;
    c.drawImage(f, x - w / 2, fy - 184 * s - bob, w, h);
  }
  function mountRoom(k, el, arg) {
    if (k !== 'room') { return; }
    var sec = el.querySelector('.rmp'), key = sec && sec.getAttribute('data-key'), cv = el.querySelector('.rm-cv'), panel = el.querySelector('.rm-file'); if (!cv || !SPEC[key]) { return; }
    var S = SPEC[key], dpr = Math.min(2, window.devicePixelRatio || 1), RW = 1200, RH = 700; cv.width = RW * dpr; cv.height = RH * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var idx = ORDER.indexOf(key), gi = -1; GUESTS.forEach(function (g, i) { if (g[2] === key) { gi = i; } });
        var look = LK[key] ? (function () { var o = { hair: '#2a1d14', bot: '#2a2d3a', arm: 'hold' }, L = LK[key]; for (var kk in L) { o[kk] = L[kk]; } return o; })() : gi >= 0 ? (function () { var L = LOOKS[gi % LOOKS.length], o = {}; for (var kk in L) { o[kk] = L[kk]; } o.arm = 'hold'; delete o.walk; delete o.talk; return o; })() : { skin: ['#e8b890', '#8a5a3a', '#f0c8a0', '#c88a5c', '#d49a6c', '#c9926a'][idx], hair: ['#2a1d14', '#111', '#c9a24a', '#0e0a08', '#8a3a20', '#3b2a1c'][idx], hs: ['short', 'long', 'bun', 'cap', 'pony', 'short'][idx], top: ['#243a5e', '#1d4a52', '#5a2a4a', '#2a2f45', '#4a2a1a', '#6a5a2a'][idx], bot: '#14182a', suit: 1, arm: 'hold', hat: '#c0392b' };
    var open = false, hover = false, alive = true, last = 0, T = 0;
    var rab = { a: 0, t: 0, hit: false, go: 0 };
    var lamp = { x: 600, y: 168, drag: 0 }, mir = { st: 'hid', pk: 0, mt: 0, n: 0 }, esc2 = null, item = '', qDone = {}, qi = -1, said = '', meSay = '', fade = 0, ans = null, fav = '';
    var capEl = el.querySelector('[data-cap]'), qsEl = el.querySelector('[data-qs]'), itEl = el.querySelector('[data-items]'), goEl = el.querySelector('[data-go]');
    function cap(t) { if (capEl) { capEl.textContent = t; } }
    function setLamp(x, y) { lamp.x = Math.max(170, Math.min(1060, x)); lamp.y = Math.max(124, Math.min(300, y)); }
    function lg2(x1, y1, x2, y2, st) { var g = c.createLinearGradient(x1, y1, x2, y2); st.forEach(function (a) { g.addColorStop(a[0], a[1]); }); return g; }
    var BG = (function () {
      var b = document.createElement('canvas'); b.width = RW * dpr; b.height = RH * dpr; var d = b.getContext('2d'); d.scale(dpr, dpr);
      var g = d.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#46454a'); g.addColorStop(.55, '#33343c'); g.addColorStop(1, '#22242c'); d.fillStyle = g; d.fillRect(0, 0, RW, 520);
      for (var i = 0; i < 900; i++) { d.fillStyle = 'rgba(255,255,255,' + Math.random() * .04 + ')'; d.fillRect(Math.random() * RW, Math.random() * 520, 2, 2); d.fillStyle = 'rgba(0,0,0,' + Math.random() * .08 + ')'; d.fillRect(Math.random() * RW, Math.random() * 520, 3, 2); }
      d.fillStyle = '#12141a'; d.fillRect(0, 500, RW, 20);
      g = d.createLinearGradient(0, 520, 0, RH); g.addColorStop(0, '#2a2d34'); g.addColorStop(1, '#0e0f13'); d.fillStyle = g; d.fillRect(0, 520, RW, RH - 520);
      /* checkered floor in perspective, like the bar */
      (function () { var hz = 520, vx = 600, n = 14; for (var j = 0; j < 8; j++) { var y1 = hz + Math.pow(j / 8, 1.6) * (RH - hz), y2 = hz + Math.pow((j + 1) / 8, 1.6) * (RH - hz); for (var i = -n; i < n; i++) { var s1 = (y1 - hz) / (RH - hz), s2 = (y2 - hz) / (RH - hz), xa = vx + i * (46 + s1 * 120), xb = vx + (i + 1) * (46 + s1 * 120), xc = vx + (i + 1) * (46 + s2 * 120), xd = vx + i * (46 + s2 * 120); d.fillStyle = ((i + j) & 1) ? '#3a3d47' : '#202228'; d.beginPath(); d.moveTo(xa, y1); d.lineTo(xb, y1); d.lineTo(xc, y2); d.lineTo(xd, y2); d.closePath(); d.fill(); } } var fg = d.createLinearGradient(0, 520, 0, RH); fg.addColorStop(0, 'rgba(0,0,0,.55)'); fg.addColorStop(.5, 'rgba(0,0,0,.1)'); fg.addColorStop(1, 'rgba(0,0,0,.45)'); d.fillStyle = fg; d.fillRect(0, 520, RW, RH - 520); })();
      /* painted wainscot with brass rail and a picture rail up top */
      (function () { var wg = d.createLinearGradient(0, 330, 0, 500); wg.addColorStop(0, '#2a5a52'); wg.addColorStop(1, '#17332f'); d.fillStyle = wg; d.fillRect(0, 330, RW, 170); for (var x = 0; x < RW; x += 34) { d.fillStyle = 'rgba(0,0,0,.28)'; d.fillRect(x, 338, 2, 150); d.fillStyle = 'rgba(255,255,255,.06)'; d.fillRect(x + 2, 338, 1.5, 150); } var sh = d.createLinearGradient(0, 330, 0, 500); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(.25, 'rgba(255,255,255,0)'); d.fillStyle = sh; d.fillRect(0, 330, RW, 170); var rl = d.createLinearGradient(0, 322, 0, 338); rl.addColorStop(0, '#f0d98a'); rl.addColorStop(.5, '#c9a24a'); rl.addColorStop(1, '#6a4a14'); d.fillStyle = rl; d.fillRect(0, 322, RW, 14); d.fillStyle = 'rgba(0,0,0,.4)'; d.fillRect(0, 336, RW, 5); var pr = d.createLinearGradient(0, 70, 0, 80); pr.addColorStop(0, '#d6b45a'); pr.addColorStop(1, '#7a5a1c'); d.fillStyle = pr; d.fillRect(0, 70, RW, 8); d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(0, 78, RW, 6); d.fillStyle = '#1a1210'; d.fillRect(0, 490, RW, 14); d.fillStyle = '#c9a24a'; d.fillRect(0, 488, RW, 2); })();
      /* one-way mirror */
      d.fillStyle = '#0a0b10'; d.fillRect(138, 88, 346, 214); var mg = d.createLinearGradient(146, 96, 476, 294); mg.addColorStop(0, '#6a7a8e'); mg.addColorStop(.5, '#2a3444'); mg.addColorStop(1, '#4a5a70'); d.fillStyle = mg; d.fillRect(146, 96, 330, 198); d.fillStyle = 'rgba(255,255,255,.1)'; d.beginPath(); d.moveTo(146, 96); d.lineTo(260, 96); d.lineTo(146, 220); d.fill(); d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(300, 150, 60, 144);
      /* door */
      d.fillStyle = '#16181f'; d.fillRect(960, 130, 170, 390); var dg = d.createLinearGradient(968, 0, 1122, 0); dg.addColorStop(0, '#5a606c'); dg.addColorStop(.5, '#7e8592'); dg.addColorStop(1, '#4a505c'); d.fillStyle = dg; d.fillRect(968, 138, 154, 382); d.fillStyle = '#0a0b10'; d.fillRect(1012, 170, 66, 40); d.fillStyle = '#c4c8d4'; d.fillRect(976, 330, 10, 40); d.fillStyle = '#e8e3d4'; d.fillRect(1046, 110, 40, 16); d.fillStyle = '#111'; d.font = '700 10px "IBM Plex Mono",monospace'; d.textAlign = 'center'; d.fillText('ROOM 3', 1066, 122);
      /* camera */
      d.fillStyle = '#0a0b10'; d.beginPath(); d.moveTo(60, 20); d.lineTo(120, 40); d.lineTo(110, 62); d.lineTo(50, 40); d.closePath(); d.fill();
      /* brass-framed one-way mirror trim, case board with photos and red string, wall clock, a steel filing cabinet */
      (function () { var mf = d.createLinearGradient(130, 80, 130, 310); mf.addColorStop(0, '#f0d98a'); mf.addColorStop(.5, '#b8902e'); mf.addColorStop(1, '#6a4a14'); d.strokeStyle = mf; d.lineWidth = 8; d.strokeRect(134, 84, 354, 222); d.strokeStyle = 'rgba(0,0,0,.4)'; d.lineWidth = 2; d.strokeRect(140, 90, 342, 210);
        d.fillStyle = 'rgba(0,0,0,.4)'; d.fillRect(546, 106, 246, 164); d.fillStyle = '#6a4a22'; d.fillRect(540, 98, 246, 164); d.fillStyle = '#b8864a'; d.fillRect(548, 106, 230, 148); for (var ci = 0; ci < 420; ci++) { d.fillStyle = 'rgba(' + (ci % 2 ? '90,50,20' : '230,180,120') + ',.18)'; d.fillRect(548 + Math.random() * 228, 106 + Math.random() * 146, 2, 2); }
        var PH = [[566, 122, -4, '#d9d3c0'], [632, 130, 3, '#cfc9b4'], [698, 120, -2, '#ddd7c4'], [586, 190, 4, '#d4ceba'], [668, 192, -5, '#dcd6c2']]; d.strokeStyle = '#b3171f'; d.lineWidth = 1.6; d.beginPath(); d.moveTo(578, 126); d.lineTo(644, 134); d.lineTo(710, 124); d.lineTo(680, 196); d.lineTo(598, 194); d.lineTo(578, 126); d.stroke();
        PH.forEach(function (p) { d.save(); d.translate(p[0], p[1]); d.rotate(p[2] * Math.PI / 180); d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(2, 3, 46, 56); d.fillStyle = p[3]; d.fillRect(0, 0, 46, 56); d.fillStyle = '#4a4e5c'; d.fillRect(5, 5, 36, 38); d.fillStyle = '#8a8f9e'; d.beginPath(); d.arc(23, 20, 8, 0, 7); d.fill(); d.fillRect(12, 30, 22, 13); d.fillStyle = '#6b6b60'; d.fillRect(8, 47, 30, 2); d.fillRect(8, 51, 20, 2); d.fillStyle = '#c0392b'; d.beginPath(); d.arc(23, 3, 3, 0, 7); d.fill(); d.fillStyle = '#e9e5cf'; d.fillRect(700, 0, 0, 0); d.restore(); });
        d.fillStyle = '#eee8c8'; d.save(); d.translate(738, 190); d.rotate(.06); d.fillRect(0, 0, 36, 44); d.fillStyle = '#7a1a12'; d.font = '700 9px "IBM Plex Mono",monospace'; d.fillText('WHERE?', 3, 16); d.fillRect(3, 24, 28, 2); d.fillRect(3, 30, 20, 2); d.restore();
        var cg = d.createRadialGradient(900, 140, 2, 900, 150, 44); cg.addColorStop(0, '#fffdf2'); cg.addColorStop(1, '#d8d2bc'); d.fillStyle = '#6a4a14'; d.beginPath(); d.arc(900, 150, 42, 0, 7); d.fill(); d.fillStyle = cg; d.beginPath(); d.arc(900, 150, 36, 0, 7); d.fill(); d.strokeStyle = '#1a1a1a'; d.lineWidth = 2; for (var h = 0; h < 12; h++) { var a = h / 12 * Math.PI * 2; d.beginPath(); d.moveTo(900 + Math.cos(a) * 30, 150 + Math.sin(a) * 30); d.lineTo(900 + Math.cos(a) * 34, 150 + Math.sin(a) * 34); d.stroke(); } d.lineWidth = 3; d.beginPath(); d.moveTo(900, 150); d.lineTo(900, 128); d.stroke(); d.lineWidth = 2.4; d.beginPath(); d.moveTo(900, 150); d.lineTo(914, 158); d.stroke(); d.fillStyle = '#b3171f'; d.beginPath(); d.arc(900, 150, 2.6, 0, 7); d.fill();
        var fc = d.createLinearGradient(826, 0, 940, 0); fc.addColorStop(0, '#6a7280'); fc.addColorStop(.5, '#8f98a8'); fc.addColorStop(1, '#5a6270'); d.fillStyle = fc; d.fillRect(838, 338, 96, 152); d.fillStyle = 'rgba(0,0,0,.35)'; d.fillRect(838, 338, 96, 4); for (var dr = 0; dr < 3; dr++) { d.strokeStyle = 'rgba(0,0,0,.45)'; d.lineWidth = 2; d.strokeRect(844, 346 + dr * 48, 84, 42); d.fillStyle = '#d8d3bd'; d.fillRect(868, 358 + dr * 48, 36, 12); d.fillStyle = '#1a1a1a'; d.font = '700 7px "IBM Plex Mono",monospace'; d.textAlign = 'center'; d.fillText('CASE ' + (3 + dr), 886, 367 + dr * 48); d.fillStyle = '#c4c8d4'; d.fillRect(880, 376 + dr * 48, 12, 4); } d.textAlign = 'left'; })();
      /* realism: concrete panel seams, grime runs, ceiling vent, outlet, scuffed baseboard, perspective floor tiles and a wet-looking sheen */
      d.strokeStyle = 'rgba(0,0,0,.35)'; d.lineWidth = 2; for (var sx = 0; sx <= RW; sx += 200) { d.beginPath(); d.moveTo(sx, 0); d.lineTo(sx, 500); d.stroke(); d.strokeStyle = 'rgba(255,255,255,.05)'; d.beginPath(); d.moveTo(sx + 2, 0); d.lineTo(sx + 2, 500); d.stroke(); d.strokeStyle = 'rgba(0,0,0,.35)'; }
      for (var gi2 = 0; gi2 < 26; gi2++) { var gx = Math.random() * RW, gh = 40 + Math.random() * 150, gg = d.createLinearGradient(0, 0, 0, gh); gg.addColorStop(0, 'rgba(0,0,0,.2)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gg; d.fillRect(gx, 0, 3 + Math.random() * 7, gh); }
      d.fillStyle = '#15171d'; d.fillRect(820, 22, 150, 40); d.strokeStyle = '#0a0b10'; d.lineWidth = 2; d.strokeRect(820, 22, 150, 40); for (var vi = 0; vi < 7; vi++) { d.fillStyle = '#0a0b10'; d.fillRect(828, 28 + vi * 5, 134, 2.2); d.fillStyle = 'rgba(255,255,255,.07)'; d.fillRect(828, 30.2 + vi * 5, 134, 1); }
      d.fillStyle = '#c9c5b6'; rr(d, 560, 470, 22, 30, 3); d.fill(); d.fillStyle = '#4a4c52'; d.fillRect(566, 478, 3, 7); d.fillRect(573, 478, 3, 7); d.fillRect(566, 488, 3, 7); d.fillRect(573, 488, 3, 7);
      d.fillStyle = 'rgba(0,0,0,.45)'; d.fillRect(0, 488, RW, 12); d.fillStyle = 'rgba(255,255,255,.08)'; d.fillRect(0, 488, RW, 1.5);
      for (var fi = -8; fi <= 20; fi++) { d.strokeStyle = 'rgba(255,255,255,.05)'; d.lineWidth = 1.5; d.beginPath(); d.moveTo(600 + fi * 38, 520); d.lineTo(600 + fi * 200, RH); d.stroke(); }
      for (var fj = 0; fj < 6; fj++) { var fyy = 520 + Math.pow(fj / 5, 1.7) * (RH - 520); d.strokeStyle = 'rgba(255,255,255,.05)'; d.beginPath(); d.moveTo(0, fyy); d.lineTo(RW, fyy); d.stroke(); }
      var fs2 = d.createRadialGradient(600, 640, 20, 600, 640, 520); fs2.addColorStop(0, 'rgba(255,238,200,.16)'); fs2.addColorStop(1, 'rgba(255,238,200,0)'); d.fillStyle = fs2; d.fillRect(0, 520, RW, RH - 520);
      return b;
    })();
    function agentWho() { return { x: 600, fy: 612, s: 1.4 }; }
    function table(t) {
      c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(600, 650, 420, 40, 0, 0, 7); c.fill();
      c.fillStyle = '#1b1d24'; c.fillRect(350, 560, 14, 90); c.fillRect(836, 560, 14, 90);
      var tg = lg2(0, 480, 0, 560, [[0, '#d6dae4'], [1, '#8e94a4']]); c.fillStyle = tg; c.beginPath(); c.moveTo(330, 488); c.lineTo(870, 488); c.lineTo(930, 548); c.lineTo(270, 548); c.closePath(); c.fill();
      c.fillStyle = lg2(0, 548, 0, 578, [[0, '#9aa0b0'], [1, '#4a4f5c']]); c.fillRect(270, 548, 660, 30); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(270, 548, 660, 2); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(380, 492); c.lineTo(520, 492); c.lineTo(420, 546); c.lineTo(330, 546); c.closePath(); c.fill();
      var npT = S.name.toUpperCase() + ' · ' + S.tag, npF = 12; c.font = '700 ' + npF + 'px "IBM Plex Mono",monospace'; while (c.measureText(npT).width > 200 && npF > 7) { npF -= .5; c.font = '700 ' + npF + 'px "IBM Plex Mono",monospace'; } var npW = Math.max(150, c.measureText(npT).width + 28);
      var npg = lg2(0, 552, 0, 580, [[0, '#f0d98a'], [.5, '#c9a24a'], [1, '#8a6a22']]); c.fillStyle = 'rgba(0,0,0,.45)'; rr(c, 600 - npW / 2 + 2, 556, npW, 22, 3); c.fill(); c.fillStyle = npg; rr(c, 600 - npW / 2, 553, npW, 22, 3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#3a2a08'; c.beginPath(); c.arc(600 - npW / 2 + 6, 564, 1.6, 0, 7); c.arc(600 + npW / 2 - 6, 564, 1.6, 0, 7); c.fill();
      c.fillStyle = '#2a1d06'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(npT, 600, 564.5); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      c.fillStyle = '#2a2d36'; rr(c, 720, 498, 70, 26, 4); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(736, 511, 3 + Math.sin(T * 6), 0, 7); c.fill();
      c.fillStyle = '#f4efe4'; c.beginPath(); c.ellipse(482, 520, 14, 6, 0, 0, 7); c.fill(); c.fillRect(468, 506, 28, 14); c.fillStyle = '#4a2a14'; c.beginPath(); c.ellipse(482, 506, 14, 5, 0, 0, 7); c.fill();
      /* brushed steel grain, the lamp's hot spot on the tabletop, a contact shadow under the cup and rising steam */
      c.save(); c.beginPath(); c.moveTo(330, 488); c.lineTo(870, 488); c.lineTo(930, 548); c.lineTo(270, 548); c.closePath(); c.clip();
      for (var bi = 0; bi < 60; bi++) { c.fillStyle = 'rgba(' + (bi % 2 ? '255,255,255,.035' : '0,0,0,.05') + ')'; c.fillRect(270, 488 + bi, 660, 1); }
      var hs = c.createRadialGradient(lamp.x, 515, 4, lamp.x, 515, 150); hs.addColorStop(0, 'rgba(255,248,220,.55)'); hs.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = hs; c.fillRect(270, 488, 660, 60);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(486, 523, 17, 4, 0, 0, 7); c.fill(); c.restore();
      for (var sp = 0; sp < 3; sp++) { var st = (t * .5 + sp * .33) % 1; c.strokeStyle = 'rgba(255,255,255,' + (.28 * (1 - st)) + ')'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(478 + sp * 6, 504 - st * 26); c.quadraticCurveTo(474 + sp * 6 + Math.sin(t * 2 + sp) * 5, 494 - st * 26, 480 + sp * 6, 486 - st * 26); c.stroke(); }
    }
    function folder(t) {
      var x = 540, y = 500, pulse = open ? 0 : .5 + .5 * Math.sin(t * 4);
      c.save(); c.translate(0, open ? -4 : 0); c.translate(x + 62, y + 38); c.scale(1.28, 1.28); c.translate(-(x + 62), -(y + 38));
      c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x + 62, y + 38, 78, 10, 0, 0, 7); c.fill();
      c.fillStyle = '#d4b46a'; c.beginPath(); c.moveTo(x - 8, y + 36); c.lineTo(x + 20, y); c.lineTo(x + 132, y); c.lineTo(x + 130, y + 36); c.closePath(); c.fill(); c.fillStyle = '#c0a050'; c.fillRect(x + 14, y - 8, 46, 10);
      c.fillStyle = lg2(0, y, 0, y + 36, [[0, '#ecd085'], [1, '#c9a04a']]); c.beginPath(); c.moveTo(x - 14, y + 40); c.lineTo(x + 16, y + 6); c.lineTo(x + 138, y + 6); c.lineTo(x + 136, y + 40); c.closePath(); c.fill();
      /* label and stamp sit on the folder face; the label font shrinks to fit */
      c.save(); c.translate(x + 62, y + 22); c.transform(1, 0, -.2, 1, 0, 0); c.fillStyle = '#f6efd8'; c.fillRect(-52, -12, 104, 15); c.strokeStyle = 'rgba(120,80,20,.5)'; c.lineWidth = .8; c.strokeRect(-52, -12, 104, 15);
      var fs = 9.5, lab = S.folder; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; do { c.font = '700 ' + fs + 'px "IBM Plex Mono",monospace'; fs -= .5; } while (c.measureText(lab).width > 98 && fs > 5);
      c.fillStyle = '#a82a1f'; c.fillText(lab, 0, -1); c.restore();
      c.save(); c.translate(x + 62, y + 35); c.rotate(-.03); c.font = '700 7.5px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillStyle = 'rgba(190,40,35,.9)'; c.fillText('CONFIDENTIAL', 0, -1); c.restore();
      if (!open) { c.shadowColor = '#ffd34a'; c.shadowBlur = 12 + pulse * 12; c.strokeStyle = 'rgba(255,211,74,' + (.5 + pulse * .5) + ')'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 14, y + 40); c.lineTo(x + 16, y + 6); c.lineTo(x + 138, y + 6); c.lineTo(x + 136, y + 40); c.closePath(); c.stroke(); c.shadowBlur = 0; }
      c.restore();
    }
    var hoverL = false;
    function mirrorFx(dt, lx, ly) {
      var gl = Math.max(0, 1 - Math.abs(lx - 311) / 260) * (ly < 330 ? 1 : .6), near = gl > .35;
      if (near) { mir.mt += dt; } else { mir.mt = 0; if (mir.st === 'gone') { mir.st = 'hid'; } if (mir.st === 'up') { mir.st = 'duck2'; } }
      if (mir.st === 'hid' && mir.mt > .45) { mir.st = 'up'; }
      if (mir.st === 'up') { mir.pk = Math.min(1, mir.pk + dt * 2.6); if (mir.pk >= 1 && mir.mt > 1.5) { mir.st = 'duck'; } }
      if (mir.st === 'duck' || mir.st === 'duck2') { mir.pk = Math.max(0, mir.pk - dt * (mir.st === 'duck' ? 7 : 2)); if (mir.pk <= 0) { if (mir.st === 'duck') { mir.n++; cap('Caught them. Two figures ducked out of sight behind the glass' + (mir.n > 1 ? ' again.' : '. The mirror is not just a mirror.')); mir.st = near ? 'gone' : 'hid'; } else { mir.st = 'hid'; } } }
      c.save(); c.beginPath(); c.rect(146, 96, 330, 198); c.clip();
      if (gl > 0) { c.fillStyle = 'rgba(255,240,200,' + (gl * .32) + ')'; c.fillRect(146, 96, 330, 198); }
      if (mir.pk > 0 && gl > .2) {
        var dy = (1 - mir.pk) * 130; c.globalAlpha = Math.min(1, gl * 1.6) * .92;
        [[236, 1], [392, -1]].forEach(function (f) { var x = f[0], y = 294 + dy; c.fillStyle = '#07080c'; c.beginPath(); c.ellipse(x, y - 10, 52, 74, 0, Math.PI, 0); c.lineTo(x + 52, y + 10); c.lineTo(x - 52, y + 10); c.closePath(); c.fill(); c.beginPath(); c.arc(x, y - 92, 22, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y - 106, 36, 7, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 20, y - 108); c.lineTo(x - 12, y - 130); c.lineTo(x + 12, y - 130); c.lineTo(x + 20, y - 108); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 12 * f[1] - 4, y - 94, 8, 3); c.fillRect(x + 6 * f[1] - 2, y - 94, 8, 3); });
        c.globalAlpha = 1;
      }
      c.restore();
    }
    function wrap(t, w) { c.font = '600 15px Inter,Arial,sans-serif'; var out = []; String(t).split('\n').forEach(function (para) { var cur = ''; para.split(' ').forEach(function (wd) { var tt = cur ? cur + ' ' + wd : wd; if (c.measureText(tt).width > w - 28 && cur) { out.push(cur); cur = wd; } else { cur = tt; } }); out.push(cur); }); return out; }
    var TW = { me: { t: '', s: 0 }, ag: { t: '', s: 0 } }, typingAg = false;
    function bubble(t, x, y, w, who) {
      var tw = TW[who === 'me' ? 'me' : 'ag'];
      if (!t) { tw.t = ''; if (who !== 'me') { typingAg = false; } return; }
      if (tw.t !== t) { tw.t = t; tw.s = T; }
      var nShow = calm() ? 99999 : Math.floor((T - tw.s) * (who === 'me' ? 70 : Math.max(46, t.length / 3.2))); if (who !== 'me') { typingAg = nShow < t.length; }
      var ln = wrap(t, w), h = ln.length * 20 + 20;
      if (who === 'me') { y = 650 - h - 20; } else { y = Math.max(40, Math.min(y, 640 - h)); }
      c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x + 4, y + 5, w, h, 14); c.fill();
      c.fillStyle = who === 'me' ? '#e8f1ff' : '#fffdf5'; rr(c, x, y, w, h, 14); c.fill(); c.strokeStyle = '#2a1d14'; c.lineWidth = 2; c.stroke();
      c.beginPath(); if (who === 'me') { c.moveTo(x + 40, y + h - 1); c.lineTo(x + 28, y + h + 22); c.lineTo(x + 66, y + h - 1); } else { c.moveTo(x + 1, y + 30); c.lineTo(x - 28, y + 52); c.lineTo(x + 1, y + 54); } c.fillStyle = who === 'me' ? '#e8f1ff' : '#fffdf5'; c.fill(); c.stroke();
      c.fillStyle = '#e8f1ff'; if (who !== 'me') { c.fillStyle = '#fffdf5'; } c.fillRect(who === 'me' ? x + 41 : x + 1, who === 'me' ? y + h - 3 : y + 31, who === 'me' ? 24 : 2, who === 'me' ? 4 : 22);
      c.fillStyle = '#2a1d14'; c.textAlign = 'left'; var used = 0; ln.forEach(function (l, i) { var k = Math.max(0, Math.min(l.length, nShow - used)); used += l.length + 1; if (k > 0) { c.fillText(l.slice(0, k), x + 14, y + 28 + i * 20); } });
    }
    function itemArt(t) {
      if (!item) { return; } var x = 690, y = 522; c.save();
      if (item === 'coffee') { c.fillStyle = '#f4efe4'; rr(c, x - 12, y - 24, 24, 24, 3); c.fill(); c.strokeStyle = '#f4efe4'; c.lineWidth = 3; c.beginPath(); c.arc(x + 14, y - 12, 7, -1.5, 1.5); c.stroke(); c.fillStyle = '#4a2a14'; c.fillRect(x - 10, y - 22, 20, 4); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y - 28); c.quadraticCurveTo(x - 10, y - 36, x - 4, y - 44); c.moveTo(x + 4, y - 28); c.quadraticCurveTo(x + 10, y - 36, x + 4, y - 44); c.stroke(); }
      else if (item === 'fidget') { c.translate(x, y - 12); c.rotate(T * 5); c.fillStyle = '#2f6fb0'; for (var k = 0; k < 3; k++) { c.rotate(2.094); c.beginPath(); c.arc(16, 0, 9, 0, 7); c.fill(); } c.fillStyle = '#c0c8d8'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = '#2a2d36'; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); }
      else { c.fillStyle = '#d9a35a'; c.beginPath(); c.ellipse(x, y - 8, 20, 9, 0, 0, 7); c.fill(); c.fillStyle = '#f7a8c4'; c.beginPath(); c.ellipse(x, y - 11, 18, 7, 0, 0, 7); c.fill(); c.fillStyle = '#2a2d36'; c.beginPath(); c.ellipse(x, y - 11, 6, 2.5, 0, 0, 7); c.fill(); }
      c.restore();
    }
    var SUIT = { suit: 1, shades: 1, hs: 'fedora', skin: '#e0b090', hair: '#111', top: '#14161f', bot: '#0d0f18', shoe: '#050507', arm: 'down' };
    function mix(a, b, u) { return a + (b - a) * u; }
    function escortDraw(dt, A) {
      esc2.t += dt; var t = esc2.t, w = T * 9, e = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
      var ax = A.x, afy = A.fy, as = A.s, lo = null, ro = null;
      if (t < 1.8) { var u = e(t / 1.8); lo = { x: mix(1045, 480, u), fy: mix(520, 660, u), s: mix(1, 1.45, u) }; ro = { x: mix(1045, 720, u), fy: mix(520, 660, u), s: mix(1, 1.45, u) }; }
      else if (t < 2.4) { lo = { x: 480, fy: 660, s: 1.45 }; ro = { x: 720, fy: 660, s: 1.45 }; }
      else { var v = e((t - 2.4) / 2.4); ax = mix(600, 1045, v); afy = mix(612, 528, v); as = mix(1.4, 1.02, v); lo = { x: mix(480, ax - 70 * as, v), fy: afy + 40 * as, s: as * 1.04 }; ro = { x: mix(720, ax + 70 * as, v), fy: afy + 40 * as, s: as * 1.04 }; if (t > 4.2) { fade = (t - 4.2) / .5; } }
      var moving = t < 1.8 || t > 2.4;
      lobbyFig(c, key, ax, afy, as, Object.assign({}, look, moving && t > 2.4 ? { walk: w } : {}), T);
      person(c, lo.x, lo.fy, lo.s, Object.assign({}, SUIT, moving ? { walk: w } : {}), T, 0); person(c, ro.x, ro.fy, ro.s, Object.assign({}, SUIT, moving ? { walk: w + 1.3 } : {}), T, 0);
      if (t > 1.9 && t < 3.6) { said = esc2.line; } else if (t >= 3.6) { said = ''; }
      if (t > 4.8 && !esc2.gone) { esc2.gone = 1; location.hash = esc2.to; }
    }
    function lampHit(p) { return Math.abs(p.x - lamp.x) < 76 && p.y > lamp.y - 52 && p.y < lamp.y + 14; }
    function frame(now) {
      if (!alive || !document.body.contains(cv)) { return; } var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt;
      c.clearRect(0, 0, RW, RH); c.drawImage(BG, 0, 0, RW, RH);
      c.fillStyle = (Math.sin(T * 2.2) > 0 ? '#e5322d' : '#4a0e0c'); c.beginPath(); c.arc(104, 56, 4, 0, 7); c.fill();
      var lx = lamp.x, ly = lamp.y, dx = lx - 600;
      mirrorFx(dt, lx, ly);
      c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly - 44); c.stroke();
      var lg3 = c.createLinearGradient(lx - 80, 0, lx + 80, 0); lg3.addColorStop(0, '#2a2d36'); lg3.addColorStop(.5, lamp.drag ? '#9a9eac' : '#6a6e7c'); lg3.addColorStop(1, '#2a2d36'); c.fillStyle = lg3; c.beginPath(); c.moveTo(lx - 28, ly - 44); c.lineTo(lx + 28, ly - 44); c.lineTo(lx + 68, ly); c.lineTo(lx - 68, ly); c.closePath(); c.fill();
      var cone = c.createLinearGradient(0, ly, 0, 600); cone.addColorStop(0, 'rgba(255,240,200,.6)'); cone.addColorStop(1, 'rgba(255,240,200,.04)'); c.fillStyle = cone; c.beginPath(); c.moveTo(lx - 60, ly); c.lineTo(lx + 60, ly); c.lineTo(lx + 300 + dx * .2, 600); c.lineTo(lx - 300 + dx * .2, 600); c.closePath(); c.fill();
      c.fillStyle = '#fff8dc'; c.beginPath(); c.ellipse(lx, ly, 64, 6, 0, 0, 7); c.fill();
      if (lamp.drag || hoverL) { c.strokeStyle = 'rgba(255,211,74,.9)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(lx - 76, ly + 8); c.lineTo(lx - 30, ly - 50); c.lineTo(lx + 30, ly - 50); c.lineTo(lx + 76, ly + 8); c.closePath(); c.stroke(); c.setLineDash([]); }
      var A = agentWho();
      look.talk = typingAg; if (!esc2) { lobbyFig(c, key, A.x, A.fy, A.s, look, T); }
      table(T); folder(T); itemArt(T);
      if (esc2) { escortDraw(dt, A); }
      bubble(meSay, 40, 438, 330, 'me'); if (!esc2 || esc2.t < 2) { bubble(said, 735, 238, 400, 'ag'); }
      /* the white rabbit: waits by the exit door once the lamp is moved into that corner; it hops out of the dark and leads you back to the lobby */
      (function () {
        var near = lamp.x >= 960 && lamp.y <= 300; rab.t = near ? rab.t + dt : 0; var want = near && rab.t > .5 ? 1 : 0; rab.a += (want - rab.a) * Math.min(1, dt * 4); if (rab.a < .02) { rab.hit = false; if (rabBtn) { rabBtn.hidden = true; } return; } if (rabBtn) { rabBtn.hidden = rab.a < .6; }
        var gp = rab.go ? Math.max(0, Math.min(1, (rab.go - .45) / 1.0)) : 0, dop = rab.go ? Math.min(1, rab.go / .45) : 0;
        if (dop > 0) { /* the exit door swings open onto a dark corridor */
          var dgr = c.createLinearGradient(968, 0, 1122, 0); dgr.addColorStop(0, '#07080b'); dgr.addColorStop(1, '#000'); c.fillStyle = dgr; c.fillRect(968, 138, 154, 382);
          var cg = c.createRadialGradient(1045, 520, 4, 1045, 520, 140); cg.addColorStop(0, 'rgba(60,64,78,' + (.5 * dop) + ')'); cg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = cg; c.fillRect(968, 138, 154, 382);
          var lw = 154 * (1 - dop * .82), fh = 382 * (1 - dop * .1), fy = (382 - fh) / 2; c.fillStyle = '#5a606c'; c.beginPath(); c.moveTo(1122, 138); c.lineTo(1122 - lw, 138 + fy); c.lineTo(1122 - lw, 520 - fy); c.lineTo(1122, 520); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); c.strokeStyle = '#2a2d36'; c.lineWidth = 2; c.stroke();
        }
        var hop = rab.go ? Math.abs(Math.sin(T * 9)) * 16 * (1 - gp * .7) : Math.max(0, Math.sin(T * 2.3)) * 4, ex = 1010 + 36 * gp, ry = 586 - 62 * gp - hop, k = 1.05 * (1 - .55 * gp), ear = Math.sin(T * 3) * .06;
        c.save(); c.globalAlpha = rab.a * (1 - Math.max(0, (gp - .6) / .4)); c.translate(ex, ry); c.scale(k, k);
        var gl = c.createRadialGradient(0, -22, 4, 0, -22, 90); gl.addColorStop(0, 'rgba(255,245,215,.4)'); gl.addColorStop(1, 'rgba(255,245,215,0)'); c.fillStyle = gl; c.fillRect(-90, -112, 180, 180);
        c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(4, 2 + hop, 30, 6, 0, 0, 7); c.fill();
        c.fillStyle = '#e9e6e0'; c.beginPath(); c.arc(-27, -14, 8, 0, 7); c.fill(); c.fillStyle = '#fffef9'; c.beginPath(); c.arc(-29, -16, 4.5, 0, 7); c.fill();
        var bg = c.createRadialGradient(-6, -30, 4, 0, -16, 34); bg.addColorStop(0, '#ffffff'); bg.addColorStop(.6, '#ecebe6'); bg.addColorStop(1, '#bcbcc4'); c.fillStyle = bg; c.beginPath(); c.ellipse(-2, -14, 28, 17, 0, 0, 7); c.fill();
        c.fillStyle = '#dedcd8'; c.beginPath(); c.ellipse(14, 0, 9, 4.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-12, 0, 11, 5, 0, 0, 7); c.fill();
        var hg = c.createRadialGradient(18, -42, 3, 20, -34, 20); hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#d4d3d6'); c.fillStyle = hg; c.beginPath(); c.ellipse(20, -33, 15, 13, 0, 0, 7); c.fill();
        [[12, -1], [22, 1]].forEach(function (e2) { c.save(); c.translate(e2[0], -42); c.rotate(-.2 + e2[1] * .12 + ear * e2[1]); c.fillStyle = '#f4f3f0'; c.beginPath(); c.ellipse(0, -18, 5.4, 19, 0, 0, 7); c.fill(); c.fillStyle = '#f0b6c0'; c.beginPath(); c.ellipse(0, -18, 2.6, 14, 0, 0, 7); c.fill(); c.restore(); });
        c.fillStyle = '#1a1014'; c.beginPath(); c.arc(26, -36, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(25.2, -37, .9, 0, 7); c.fill(); c.fillStyle = '#f08ea0'; c.beginPath(); c.arc(34, -31, 1.8, 0, 7); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .7; [[-2, -1], [1, 1]].forEach(function (w) { c.beginPath(); c.moveTo(32, -30); c.lineTo(46, -30 + w[0] * 3); c.stroke(); });
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(-8, -5, 22, 8, 0, 0, Math.PI); c.fill();
        c.strokeStyle = 'rgba(255,240,200,.75)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(-2, -14, 28, 17, 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
        c.restore();
        rab.hit = true; if (rab.a > .6 && !rab.said) { rab.said = 1; }
        c.save(); c.globalAlpha = rab.go ? 0 : Math.min(1, rab.a * 1.2); c.font = '700 13px "IBM Plex Mono",monospace'; var tx = 'Follow the white rabbit', tw = c.measureText(tx).width + 18; c.fillStyle = 'rgba(20,10,30,.92)'; rr(c, ex - tw / 2, ry - 112, tw, 22, 5); c.fill(); c.strokeStyle = '#ffd34a'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.fillText(tx, ex, ry - 96); c.textAlign = 'left'; c.restore();
        if (rab.go) { rab.go += dt * .9; fade = Math.max(fade, (rab.go - 1.35) * 1.6); if (rab.go > 2.2) { rab.go = 0; location.hash = '#lobby'; } }
      })();
      /* dust drifting through the lamp's cone, a soft bloom round the bulb and a little film grain */
      c.save(); c.globalCompositeOperation = 'lighter';
      var dustK = Math.max(0, Math.min(1, (30 - T) / 8)); for (var di = 0; di < (dustK > 0 ? 5 : 0); di++) { var dph = di * 12.9898, dyy = ly + ((T * (6 + di % 5) + di * 31) % (600 - ly)), spread = 60 + (dyy - ly) * .5, dxx = lx + Math.sin(dph + T * .3 + dyy * .01) * spread; c.fillStyle = 'rgba(255,240,200,' + (dustK * (.04 + .08 * Math.abs(Math.sin(dph + T)))) + ')'; c.beginPath(); c.arc(dxx, dyy, .9 + (di % 3) * .5, 0, 7); c.fill(); }
      var bl = c.createRadialGradient(lx, ly, 4, lx, ly, 130); bl.addColorStop(0, 'rgba(255,236,190,.4)'); bl.addColorStop(1, 'rgba(255,236,190,0)'); c.fillStyle = bl; c.fillRect(lx - 130, ly - 130, 260, 260);
      c.restore();
      for (var gn = 0; gn < 90; gn++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() * .05 + ')'; c.fillRect(Math.random() * RW, Math.random() * RH, 1.5, 1.5); }
      var g = c.createRadialGradient(lx, 380, 160, lx, 380, 720); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.78)'); c.fillStyle = g; c.fillRect(0, 0, RW, RH);
      if (fade > 0) { c.fillStyle = 'rgba(0,0,0,' + Math.min(1, fade) + ')'; c.fillRect(0, 0, RW, RH); }
      requestAnimationFrame(frame);
    }
    function rabHit(p) { return rab.hit && rab.a > .5 && Math.abs(p.x - 1012) < 52 && p.y > 480 && p.y < 610; }
    function goRabbit() { if (!rab.go) { rab.go = .01; } }
    var rabBtn = el.querySelector('[data-rabbit]'); if (rabBtn) { rabBtn.addEventListener('click', goRabbit); }
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * RW, y: (e.clientY - r.top) / r.height * RH }; }
    function onF(p) { return p.x > 490 && p.x < 730 && p.y > 478 && p.y < 556; }
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', function (e) { var p = pt(e); if (rabHit(p)) { goRabbit(); e.preventDefault(); return; } if (lampHit(p)) { lamp.drag = 1; lamp.ox = lamp.x - p.x; lamp.oy = lamp.y - p.y; try { cv.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); } });
    cv.addEventListener('pointerup', function () { lamp.drag = 0; }); cv.addEventListener('pointercancel', function () { lamp.drag = 0; });
    cv.addEventListener('pointermove', function (e) { var p = pt(e); if (lamp.drag) { setLamp(p.x + lamp.ox, p.y + lamp.oy); return; } hoverL = lampHit(p); hover = onF(p); cv.style.cursor = hoverL ? 'grab' : (hover || rabHit(p)) ? 'pointer' : 'default'; });
    cv.addEventListener('keydown', function (e) { var m = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]; if (m) { setLamp(lamp.x + m[0], lamp.y + m[1]); e.preventDefault(); } });
    Array.prototype.forEach.call(el.querySelectorAll('[data-lamp]'), function (b) { b.addEventListener('click', function () { var d = b.getAttribute('data-lamp'); setLamp(lamp.x + (d === 'l' ? -50 : d === 'r' ? 50 : 0), lamp.y + (d === 'u' ? -35 : d === 'd' ? 35 : 0)); }); });
    /* questions and treats */
    var QSL = key === 'sam' ? SAMQ : QS, ANSL = key === 'sam' ? samAns() : ANS[key];
    said = key === 'sam' ? 'The file is open. Ask away. But a man in a helmet gets thirsty. Give me something.' : 'Three questions, that is the deal. But I think better when I am comfortable. Ask away, then give me something.';
    function askQS(i, typed) { var q = QSL[i]; if (esc2) { return; } qi = i; item = ''; ans = null; goEl.hidden = true; fav = ITEMS[(idx + i) % 3][0]; meSay = typed || q; said = qDone[i] ? 'You asked me that. Fine, I will say it again. Hand me something first.' : 'Hm. That I can answer. But not on an empty stomach. What have you got for me?'; Array.prototype.forEach.call(qsEl.children, function (x, j) { x.classList.toggle('on', j === i); }); Array.prototype.forEach.call(itEl.children, function (x) { x.disabled = false; }); }
    QSL.forEach(function (q, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = q; b.addEventListener('click', function () { askQS(i); }); qsEl.appendChild(b); });
    ITEMS.forEach(function (it) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = it[1]; b.disabled = true; b.addEventListener('click', function () { if (qi < 0 || esc2) { return; } item = it[0]; if (it[0] === fav) { var a = ANSL[qi]; ans = a; qDone[qi] = 1; said = a[0]; showGo(a); } else { ans = null; goEl.hidden = true; said = 'Not that. ' + ITEMS.filter(function (x) { return x[0] === fav; })[0][2]; } }); itEl.appendChild(b); });
    /* Q&A and FAQ desk: reads the shared list in faq-data.js at mount time, so new entries appear here automatically */
    var faqEl = qsEl, askF = el.querySelector('[data-ask]'), askQ = el.querySelector('[data-askq]');
    function faqList() { return (root.SITE_FAQ || []).slice(); }
    /* free-text questions answered from the site's own data only: deals and last-minute rates (budget), the passport and entry links already on the Flights page, and the best-time notes in the globe list. Nothing is invented; no data means we say so. */
    function goLinks(arr) { goEl.hidden = false; goEl.innerHTML = '<span>From the site:</span> ' + arr.map(function (l) { return '<a class="btn" style="margin:0 6px 6px 0" target="_blank" rel="noopener sponsored" href="' + esc(l[1]) + '">' + esc(l[0]) + ' &rarr;</a>'; }).join(''); }
    function agentLink(t) { showGo([said, t || 'Go to Activate Agent', '#agent']); }
    function setSay(q, t) { qi = -1; item = ''; ans = null; meSay = q; said = t; }
    function intent(q) {
      var D = root.Desk && root.Desk._d; if (!D) { return false; } var low = q.toLowerCase(), qw = words(q);
      if (/passport|visa\b|visas\b|travel document|real id|global entry|precheck|entry requirement|customs|immigration/.test(low)) {
        setSay(q, /visa\b|visas\b|entry requirement/.test(low) ? 'Visa rules depend on your passport and where you are going, so I will not guess. Check the destination’s official page, or ask an agent. For a U.S. passport you apply in person at an acceptance facility, and the wait takes weeks, so start early.' : 'A U.S. passport comes from the State Department. You apply in person at an acceptance facility with your proof of citizenship, ID and a passport photo. The paperwork takes about an hour, but the wait takes weeks, so start early. Confirm current fees and times on the official site.');
        goLinks([['U.S. State Department: passports', 'https://travel.state.gov/content/travel/en/passports.html'], ['TSA: REAL ID', 'https://www.tsa.gov/real-id'], ['CBP: Global Entry', 'https://www.cbp.gov/travel/trusted-traveler-programs/global-entry']]); return true;
      }
      var worldHit = null, ws = 0; (D.world || []).forEach(function (x) { var fw = words(x.k + ' ' + x.t + ' ' + (x.p || '')), sc = 0; qw.forEach(function (w) { if (fw.some(function (y) { return y.indexOf(w) === 0 || w.indexOf(y) === 0; })) { sc++; } }); if (sc > ws) { ws = sc; worldHit = x; } });
      function worldSay(wantTime) { var x = worldHit; setSay(q, x.t + ' (' + (x.p || x.k) + '). ' + (wantTime && x.b ? x.b + ' ' : '') + x.m + (x.b && !wantTime ? ' ' + x.b : '') + ' An agent can price it for your dates.'); var ls = (x.links || []).map(function (l) { return [l[0], l[1]]; }); if (x.deal && x.deal.url) { ls.push([x.deal.t || 'See it on ' + (x.deal.n || 'the partner site'), x.deal.url]); } if (ls.length) { goLinks(ls); } else { agentLink('Ask an agent to price it'); } }
      if (/weather|climate|season|best time|when (to|should|is)|rain|hurricane|hot\b|cold\b|temperature/.test(low)) {
        if (worldHit && ws >= 1) { worldSay(true); return true; }
        setSay(q, 'I do not keep a weather forecast, and I will not guess one. I do have best-time notes for the places on the Globe list: ' + (D.world || []).slice(0, 6).map(function (x) { return x.p || x.k; }).join(', ') + '. Ask about one of those, or send the month and place to an agent.'); agentLink('Ask an agent about the weather'); return true;
      }
      var wantDeal = /\b(deal|deals|offer|offers|budget|price|prices|pricing|cost|cheap|cheapest|afford|special|discount|package|packages|under|total|spend)\b|\$\s?\d|\d\s?k\b/.test(low);
      if (wantDeal) {
        var nm = low.match(/\$\s?([\d,]+(?:\.\d+)?)\s?(k)?|([\d,]+)\s?k\b/), N = null; if (nm) { N = parseFloat(String(nm[1] || nm[3]).replace(/,/g, '')); if (nm[2] || nm[3]) { N *= 1000; } if (!(N > 0)) { N = null; } }
        var geo = qw.filter(function (w) { return ['deal', 'deals', 'offer', 'offers', 'budget', 'price', 'prices', 'pricing', 'cost', 'cheap', 'cheapest', 'afford', 'special', 'discount', 'package', 'packages', 'under', 'total', 'spend', 'trip', 'trips', 'vacation', 'vacations', 'travel', 'much', 'need', 'looking', 'want', 'around', 'person', 'couple', 'week', 'night', 'nights'].indexOf(w) < 0; });
        var pool = D.deals().map(function (x) { return { t: x.title, tot: D.t2(x), url: x.url, seen: x.seen, k: x.title + ' ' + (x.place || '') + ' ' + (x.type || ''), what: 'deal' }; }).concat(D.lm().map(function (x) { return { t: x.title, tot: D.t2(x), url: x.url, seen: x.seen, k: x.title + ' ' + (x.place || ''), what: 'last-minute rate' }; })).filter(function (x) { return x.url && x.tot; });
        var pick = pool.filter(function (x) { return (!N || x.tot <= N) && (!geo.length || geo.some(function (g) { return x.k.toLowerCase().indexOf(g) > -1; })); });
        if (!pick.length && geo.length) { pick = pool.filter(function (x) { return !N || x.tot <= N; }); var geoMiss = true; }
        pick.sort(function (a, b) { return N ? b.tot - a.tot : a.tot - b.tot; }); pick = pick.slice(0, 3);
        if (!pick.length) { if (worldHit && ws >= 1) { worldSay(false); return true; } setSay(q, 'I have nothing on file ' + (N ? 'at or under ' + D.money(N) + ' for two' : 'for that') + ' today. Try a bigger number, or send it through Activate Agent and a person will hunt one down.'); agentLink(); return true; }
        setSay(q, (geoMiss ? 'Nothing on file for that exact place, but here is what fits ' : 'Here is what the site has ') + (N ? 'at or under ' + D.money(N) + ' for two' : 'right now') + '. Top pick: ' + pick[0].t + ', about ' + D.money(pick[0].tot) + ' for two' + (pick[0].seen ? ' (seen ' + pick[0].seen + ')' : '') + '. Prices move, so confirm on the partner page.');
        goLinks(pick.map(function (x) { return [x.t + ' · ' + D.money(x.tot), x.url]; })); return true;
      }
      if (worldHit && ws >= 1) { worldSay(false); return true; }
      return false;
    }
    function words(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3 && ['what', 'with', 'that', 'this', 'does', 'have', 'from', 'your', 'about', 'will', 'there'].indexOf(w) < 0; }); }
    function answerFaq(f, asked) { if (esc2) { return; } if (key !== 'sam') { qi = -1; item = ''; ans = null; meSay = asked || f[0]; said = 'That is a general question. Secret Agent keeps the case file and answers those. I stick to ' + S.field.toLowerCase() + '.'; showGo([said, 'Question Secret Agent', '#room-sam']); Array.prototype.forEach.call(qsEl.children, function (x) { x.classList.remove('on'); }); Array.prototype.forEach.call(itEl.children, function (x) { x.disabled = true; }); return; } qi = -1; item = ''; ans = null; meSay = asked || f[0]; said = f[1]; if (f[3]) { showGo([f[1], f[2] || 'Open the page', f[3]]); } else { goEl.hidden = true; } Array.prototype.forEach.call(qsEl.children, function (x) { x.classList.remove('on'); }); Array.prototype.forEach.call(itEl.children, function (x) { x.disabled = true; }); }
    function answerSpec(x, asked) { if (esc2) { return; } qi = -1; item = ''; ans = null; meSay = asked || x[0]; said = x[1]; showGo([x[1], x[2], x[3]]); Array.prototype.forEach.call(qsEl.children, function (y) { y.classList.remove('on'); }); Array.prototype.forEach.call(itEl.children, function (y) { y.disabled = true; }); }
    (key === 'sam' ? [] : (SPECQ[key] || [])).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = x[0]; b.addEventListener('click', function () { answerSpec(x); }); qsEl.appendChild(b); });
    (key === 'sam' ? faqList() : []).forEach(function (f) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt'; b.textContent = f[0]; b.addEventListener('click', function () { answerFaq(f); }); faqEl.appendChild(b); });
    if (askF) { askF.addEventListener('submit', function (e) { e.preventDefault(); var q = askQ.value.trim(); if (!q || esc2) { return; } if (/\b(book|booking|reserve|reservation|next step|move forward|moving forward|get started|sign ?up|purchase|buy|proceed|quote|ready to go)\b/i.test(q)) { var bf = faqList().filter(function (f) { return /^How do I book/i.test(f[0]); })[0]; if (bf) { answerFaq(bf, q); askQ.value = ''; return; } } if (intent(q)) { askQ.value = ''; return; } var qw = words(q), best = null, bs = 0; faqList().forEach(function (f) { var fw = words(f[0] + ' ' + f[1]), sc = 0; qw.forEach(function (w) { if (fw.some(function (x) { return x.indexOf(w) === 0 || w.indexOf(x) === 0; })) { sc++; } }); if (sc > bs) { bs = sc; best = f; } }); var QK = [/pric|cost|cheap|afford|deal|budget|expens|how much/i, /popular|most|favou?rite|top|best sell|common/i, /when|time|season|month|weather|date/i], qk = -1; QK.forEach(function (r, i) { if (qk < 0 && r.test(q)) { qk = i; } }); var sb = null, sbs = 0; if (key !== 'sam') { (SPECQ[key] || []).forEach(function (x) { var fw = words(x[0] + ' ' + x[1]), sc = 0; qw.forEach(function (w) { if (fw.some(function (y) { return y.indexOf(w) === 0 || w.indexOf(y) === 0; })) { sc++; } }); if (sc > sbs) { sbs = sc; sb = x; } }); } if (sb && sbs >= 1 && sbs >= bs && qk < 0) { answerSpec(sb, q); } else if (qk >= 0 && bs < 2) { askQS(qk, q); } else if (best) { answerFaq(best, q); } else { qi = -1; item = ''; ans = null; meSay = q; said = 'That one is above my clearance. Send it through Activate Agent and a real person will get back to you with a name and a number.'; showGo([said, 'Go to Activate Agent', '#agent']); } askQ.value = ''; }); }
    function showGo(a) { goEl.hidden = false; goEl.innerHTML = (a[3] ? '<span>Tap a question:</span> <span class="rm-fq"></span> ' : '<span>The answer lives on another page.</span> ') + '<a class="btn' + (a[3] ? ' alt' : '') + '" href="' + esc(a[2]) + '"' + (/^http/.test(a[2]) ? ' target="_blank" rel="noopener sponsored"' : '') + '>' + esc(a[1]) + ' &rarr;</a>'; if (a[3]) { var fq = goEl.querySelector('.rm-fq'); faqList().slice(0, 4).forEach(function (f) { var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'btn'; fb.textContent = f[0]; fb.style.margin = '0 6px 6px 0'; fb.addEventListener('click', function () { answerFaq(f); }); fq.appendChild(fb); }); } var l = goEl.querySelector('a'); l.addEventListener('click', function (ev) { if (esc2) { ev.preventDefault(); return; } if (calm()) { return; } ev.preventDefault(); esc2 = { t: 0, to: a[2], line: 'Our colleagues will take it from here.' }; meSay = ''; goEl.hidden = true; cap('Two agents enter and escort ' + S.name + ' out to the answer.'); }); }
    function closeFile() { open = false; panel.hidden = true; document.removeEventListener('keydown', fileKey); try { cv.focus({ preventScroll: true }); } catch (e) { } }
    function fileKey(e) { if (e.key === 'Escape' && !panel.hidden) { closeFile(); } }
    function openFile() { open = true; panel.innerHTML = fileHTML(key); panel.hidden = false; panel.querySelectorAll('.rm-x,.rm-x2').forEach(function (x) { x.addEventListener('click', closeFile); }); panel.onclick = function (e) { if (e.target === panel) { closeFile(); } }; document.addEventListener('keydown', fileKey); try { panel.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } catch (e) { } }
    cv.addEventListener('click', function (e) { if (onF(pt(e))) { openFile(); } });
    window.addEventListener('hashchange', function () { alive = false; }, { once: true });
    requestAnimationFrame(function (n) { last = n; frame(n); });
    el.__room = { open: openFile };
  }

  /* ---------- styles ---------- */
  (function () {
    var s = document.createElement('style'); s.id = 'lobby-css';
    s.textContent = '.lb-ico{display:flex;gap:10px;margin:0 0 10px}.lb-ib{display:inline-flex;align-items:center;justify-content:center;min-width:46px;height:46px;padding:0 10px;border:2px solid #1b1f33;border-radius:10px;background:#ffd34a;color:#1b1f33;cursor:pointer}.lb-ib:hover,.lb-ib:focus-visible{background:#ffe07a}.lb-ib.on{outline:3px solid #ff6b4a}.lb-ib .lb-bell{transform-origin:12px 22px}.lb-ib.ring .lb-bell{animation:lbring .7s ease-in-out}@keyframes lbring{0%,100%{transform:rotate(0)}15%{transform:rotate(-22deg)}35%{transform:rotate(20deg)}55%{transform:rotate(-14deg)}75%{transform:rotate(10deg)}}.lbp h1{margin-bottom:6px}.lb-lead{max-width:720px}.lb-scene{position:relative;max-width:1200px;margin:12px auto 8px;border:3px solid #2a1d12;border-radius:6px;overflow:hidden;box-shadow:0 22px 40px -18px rgba(40,20,5,.65),inset 0 0 0 1px rgba(255,255,255,.12);background:#1b1208;line-height:0}.lb-cv{width:100%;height:auto;display:block;touch-action:manipulation}' +
      '.lb-hint{font:13px/1.45 "IBM Plex Mono",ui-monospace,monospace;margin:6px 0}.lb-links{margin:6px 0 20px}.rm-chips{display:inline-flex;gap:6px;flex-wrap:wrap;vertical-align:middle}.rm-chip{padding:2px 9px;border:1.5px solid currentColor;border-radius:999px;font-weight:700;font-size:12px;text-decoration:none}.rm-chip.on{background:#1b1f33;color:#ffd34a}' +
      '.rm-scene{animation:rmin .9s ease both}@keyframes rmin{from{opacity:0;filter:brightness(.3)}to{opacity:1;filter:none}}.rm-file{position:absolute;inset:0;z-index:5;background:rgba(6,6,10,.72);display:flex;align-items:center;justify-content:center;padding:16px;line-height:1.45;overflow:auto}.rm-file[hidden]{display:none}' +
      '.rm-paper{position:relative;background:#f7f0dc;color:#2a1d14;max-width:720px;width:100%;max-height:100%;overflow:auto;padding:24px 26px;border-radius:4px;box-shadow:0 20px 40px rgba(0,0,0,.6);background-image:repeating-linear-gradient(0deg,transparent 0 27px,rgba(120,90,40,.1) 27px 28px)}.rm-paper h2{margin:4px 0 8px;font-size:22px}.rm-paper h3{margin:16px 0 6px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#8a3b3b}.rm-k{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.14em;color:#8a3b3b;margin:0}.rm-x{position:sticky;top:0;float:right;margin:-10px -12px 6px 8px;z-index:2;border:2px solid #2a1d14;background:#f7f0dc;font:700 13px "IBM Plex Mono",monospace;letter-spacing:.06em;padding:8px 12px;cursor:pointer;color:#2a1d14}.rm-x:hover,.rm-x:focus-visible{background:#2a1d14;color:#f7f0dc}.rm-back{margin:18px 0 0;text-align:center}.rm-list li{position:relative}.rm-list li .pick-c{top:-10px!important;right:-10px!important;left:auto!important}.rm-row{display:flex;gap:8px;flex-wrap:wrap}' +
      '.rm-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}.rm-list li{display:flex;gap:12px;align-items:center;justify-content:space-between;border:1.5px solid rgba(42,29,20,.25);border-radius:6px;padding:10px 12px;background:rgba(255,255,255,.5)}.rm-list b{display:block}.rm-list span{font-size:13px;opacity:.8}.rm-ui{max-width:1200px;margin:10px auto;display:grid;gap:10px;font:13px/1.4 "IBM Plex Mono",monospace}.rm-ask{display:flex;gap:8px;margin:2px 0 8px;max-width:640px}.rm-ask input{flex:1;min-width:0;font:inherit;padding:10px 12px;border:2px solid currentColor;border-radius:2px;background:transparent;color:inherit}.rm-faq .rm-btns .btn{font-size:12px;min-height:38px}.rm-step b{display:block;margin-bottom:4px}.rm-step>span{opacity:.7;margin-right:6px}.rm-btns{display:flex;gap:8px;flex-wrap:wrap}.rm-btns .btn.on{background:#1b1f33;color:#ffd34a}.rm-btns .btn:disabled{opacity:.45}.rm-go{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:2px solid #ffd34a;border-radius:8px;background:rgba(255,211,74,.12)}.rm-go[hidden]{display:none}.rm-cap{margin:0;min-height:1.4em;font-style:italic}.rm-fine{font-size:12px;opacity:.75;margin-top:14px}@media(max-width:600px){.rm-list li{flex-direction:column;align-items:stretch}.rm-paper{padding:18px 16px}}';
    document.head.appendChild(s);
  })();
  root.Lobby = { person: person, html: html, mount: mount, roomHTML: roomHTML, mountRoom: mountRoom, SPEC: SPEC, QA: { QS: QS, ITEMS: ITEMS, SPECQ: SPECQ, ANS: ANS, SAMQ: SAMQ, samAns: samAns, ORDER: ORDER } };
})(window);
