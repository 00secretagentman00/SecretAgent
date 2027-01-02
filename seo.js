/* PAGE SEO: per-route title, description, Open Graph / Twitter tags, canonical, robots, JSON-LD (site + FAQ + breadcrumb), plus link and SVG hygiene.
   Called from route() after the view renders. The News route keeps its daily trending title/description (set by folders.js seoMeta); everything else comes from this table.
   Titles under 60 chars, descriptions under 155. noindex = gated games, lobby, bar, room, cabinets and the error page. Edit TABLE when a page changes. */
(function (root) {
  'use strict';
  function U() { var h = ''; try { h = SAM.loc.hash.slice(1); } catch (e) { } return location.origin + '/' + h; }
  var BRAND = 'Secret Agent';
  var TABLE = {
    privacy: ["Privacy Policy", "What information Secret Agent collects when you use the site or message us, and how it is used."],
    terms: ["Terms of Use", "The terms that apply when you use the Secret Agent site."],
    disclosure: ["Affiliate Disclosure", "Some links on Secret Agent are affiliate links: if you book or buy through them, we may earn a commission at no extra cost to you."],
    travellog: ["Travel Journal: Notes From the Agent", "Travel notes and stories from the agent on the road."],
    cockpit: ["Cockpit Takeoff Game", "A cockpit takeoff game with weather-based runway conditions, airspeed, altitude and flap controls."],
    cruiselife: ["Cruise Life Game: Five Nights Aboard", "Look after your guest for five nights aboard a cruise ship: eat, sleep, swim, dance and make friends."],
    passportpursuit: ["Passport Pursuit: Chase the Treasure Thief", "A thief has stolen a world treasure and is fleeing from city to city. Follow the trail in this travel game."],
    livenews: ["Live Sky and Daily Horoscope", "A live view of the sky with today's Sun, Moon and planet positions, plus a daily horoscope for every sign. Horoscopes are for fun, not predictions."],
    stormchaser: ["Storm Chaser Game: Three Storm Missions", "Three storm missions, each with a short guided tutorial you can skip. Play with the arrow keys or by dragging."],
    search: ["Search Every Page on Secret Agent", "Search news, past articles, journal entries, pages and deals across the whole site."],
    blog: ['Travel Tips and Guides: Jamaica, Cruises, Vrbo, Flying', 'Real advice before you book: all-inclusive resort stays in Jamaica, flying, Vrbo rentals and cruises, written by a travel agent team.'],
    'book-now': ['Book a Vacation: Sandals, Cruises, Hotels, Flights', 'Choose your trip type, from Sandals-style all-inclusives and cruises to flights, hotels, rentals and tours, and a travel agent plans it with you.'],
    shop: ['Travel Gear and Cruise Essentials Shop', 'Hand-picked travel gear, cruise essentials and trip extras, with the top-selling item and honest picks for your next vacation.'],
    value: ['Travel Deals Under $3,000 for Two', 'Verified vacation deals for two under $3,000: all-inclusive resorts, cruises and hotels, checked and refreshed every week.'],
    splurge: ['Luxury Vacation Splurge Deals for Two', 'Luxury trips for two from $5,000: butler suites, club-level resorts and premium cruises, checked and refreshed every week.'],
    lastminute: ['Last Minute Travel Deals: Read This Before You Deploy','Last minute vacation deals that depart within the month: what to know about flights, travel insurance and refunds before you book.'],
    'lastminute-go': ['Last Minute Vacation Deals','Shoot a paper plane to claim a last minute vacation deal that departs soon. Deals are usually non-refundable.'],
    flights: ['Flying Tips: Airport Security, Gate and Seat Guide', 'Flying start to finish: what to pack, how security works, finding your gate and choosing a seat, plus flight booking help.'],
    quiz: ['Find Your Match: What Should You Book? Quiz', 'Not sure whether to book flights, a hotel, a vacation rental, an all-inclusive resort or a cruise? Answer eight quick questions and get matched.'],
    sandalsquiz: ['Which Sandals Resort Is Best for You? Quiz + Every Resort Compared', 'Which Sandals resort should you book? Take the free quiz and compare all Sandals resorts: sushi, bikes, golf, swim-up rooms, overwater bungalows and more.'],
    cruisequiz: ['Which Cruise Line Is Best for You? Quiz', 'Answer a few questions and get matched with the cruise line, ship style and itinerary that suits your group.'],
    hotelquiz: ['Which Hotel Style Is Best for You? Quiz', 'A quick quiz that matches you with the right hotel type: boutique, resort, business or family-friendly.'],
    rentalquiz: ['Vacation Rental Match Quiz', 'Find out whether a villa, condo or house is the best vacation rental for your group in a few quick questions.'],
    familyquiz: ['Family Vacation Quiz for Kids and Parents', 'A quick quiz for ages 5 to 15, alone or together, that matches your family to a cruise, resort, rental or park trip.'],
    parkquiz: ['Theme Park Match Quiz', 'Pick the right theme park trip for your family, thrill level and budget with this short quiz.'],
    tourquiz: ['Tour and Excursion Match Quiz', 'Find the guided tours and day trips that match your pace and interests with this quick quiz.'],
    about: ['Who Is Secret Agent? Real Agents, Straight Answers', 'Who we are, how booking works, how to verify a seller of travel, and answers to the most common questions.'],
    agent: ['Contact a Travel Agent: Start Your Booking', 'Tell us your trip in three short steps and a real travel agent replies with options and a quote.'],
    sap: ['Sandals Rates: Montego Bay and Saint Vincent Trips', 'Two Sandals-style trip programs with room tiers and per-guest rates, rechecked daily.'],
    opmontego: ['Sandals Montego Bay Reopening 2026: Rates and Rooms', 'Room tiers, per-guest nightly rates and what is included for the Montego Bay trip mission, with the reopening status.'],
    opsvincent: ['Sandals Saint Vincent: Room Types and Rates', 'Room tiers, per-guest nightly rates and what is included for the Saint Vincent trip mission.'],
    opsmoky: ['Operation Smoky Mountain Getaway', 'A mountain cabin getaway mission with what is included and how to book it with an agent.'],
    games: ['Free Travel Games and Arcade', 'Free browser games with a travel twist: pack your suitcase, race to the gate, defend the island and more.'],
    list: ['Packing List Game and Printable Checklist', 'Build the right packing list for your trip and check it twice with this quick game.'],
    wonders: ['Wonders of the World Flight Game', 'Fly over the world\'s great landmarks in this free browser game.'],
    'flight-book': ['Book a Flight: Search Fares and Airlines', 'Search flights at the air reservations terminal, with real agents ready to bundle air with a resort, cruise or rental.'],
    'flight-new': ['New to Travel? Step-by-Step First Trip Guide', 'Never flown or booked a trip? A beginner travel guide in order: passport, choosing a trip, booking, packing, airport security and arriving, with rough times for each step.'],
    'flight-passport': ['How to Get a U.S. Passport: Cost, Time, Renewal', 'How to apply for or renew a U.S. passport: first-time steps, current fees, how long it takes, renewing online or by mail, and what to do if you are in a hurry.'],
    'flight-global': ['Global Entry: How to Apply, Cost and PreCheck', 'How to get Global Entry: the $120 fee, the application and interview steps, how long it takes, and how it compares with TSA PreCheck.'],
    'flight-precheck': ['TSA PreCheck: How to Apply, Cost and Renew', 'How to apply for TSA PreCheck: what it costs, the enrollment steps, how to renew, how to add your Known Traveler Number and how it differs from Global Entry.'],
    'flight-prohibited': ['TSA Prohibited Items: Carry-On and Liquids Rules', 'What you cannot pack in a carry-on or checked bag: liquids (3-1-1), batteries, sharp objects and other airport security rules, with official sources.'],
    'flight-times': ['Flight Times and Airport Arrival Times Guide', 'How long flights take, when to arrive at the airport and how much time to leave for security, connections and customs.'],
    'flight-id': ['REAL ID and Passport Guide: What ID to Bring to Fly', 'What ID you need for domestic and international flights: REAL ID, passports, passport cards and what to check before you book.'],
    'village-shop': ['Travel Shop: Packing Gear and Trip Essentials', 'Walk into the travel shop: top-selling packing cubes, luggage and trip essentials, with the shopkeeper reading out each description.'],
    'shop-land': ['Book a Land Vacation: Hotels, Resorts, Tours', 'Book hotels, all-inclusive resorts, tours and entertainment, take the match quiz or ask an agent to plan a land trip.'],
    'shop-cruise': ['Book a Cruise: Cruise Lines, Quiz, Agent Help', 'Compare cruise lines, take the cruise match quiz and ask an agent to book your next cruise.'],
    'shop-rentals': ['Book a Vacation Rental: Villas, Condos, Cabins', 'Find a vacation rental that fits your group, take the rental quiz and get agent help booking.'],
    'shop-air': ['Book Flights: Flight Search and Flight Info', 'Search flights, read the flight info guides and book air with help from a real travel agent.'],
    tours: ['Tours and Excursions Guide', 'Guided tours, day trips and excursions matched to your pace and interests.'],
    flights2: ['Flight Booking Help', 'Help with booking flights, global entry and times.']
  };
  var NOINDEX = { lobby: 1, room: 1, bar: 1, barkeep: 1, rabbithole: 1, flatearth: 1, ufoabduct: 1, g7brawl: 1, bigfoot: 1, meltdown: 1, sapgate: 1 };
  function meta(sel, attr, name, val) { var m = document.querySelector(sel); if (!m) { m = document.createElement('meta'); m.setAttribute(attr, name); document.head.appendChild(m); } m.setAttribute('content', val); }
  function link(rel, href) { var l = document.querySelector('link[rel="' + rel + '"]'); if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); } l.href = href; }
  function ld(id, obj) { var s = document.getElementById(id); if (!obj) { if (s) { s.remove(); } return; } if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = id; document.head.appendChild(s); } s.textContent = JSON.stringify(obj); }
  /* pages without a hand-written TABLE row get a title and description read from the page itself, and are listed on the launch checklist */
  var AUTO = {};
  function autoEntry(k) {
    try {
      var m = document.querySelector('main'); if (!m || k === 'news' || NOINDEX[k] || k.indexOf('cab-') === 0) { return null; }
      var h = m.querySelector('h1'), p = [].slice.call(m.querySelectorAll('.sub,.sd,p')).map(function (x) { return (x.textContent || '').replace(/\s+/g, ' ').trim(); }).filter(function (x) { return x.length > 50; })[0] || '';
      var ht = h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; if (!ht) { return null; }
      var d = p.length > 155 ? p.slice(0, 152).replace(/\s+\S*$/, '') + '...' : p; AUTO[k] = 1;
      return [ht.length > 46 ? ht.slice(0, 46).replace(/\s+\S*$/, '') : ht, d || ht + ' from ' + BRAND + ', a travel agent team.'];
    } catch (e) { return null; }
  }
  var PARENT = { 'flight-': ['flights', 'Flight Info'], 'shop-': ['shop', 'Travel Shop'] };
  function crumbs(k, T) {
    var base = location.origin + '/', list = [['Home', base]], par = null;
    Object.keys(PARENT).forEach(function (p) { if (k.indexOf(p) === 0 && k !== 'flight-book') { par = PARENT[p]; } });
    if (k === 'flight-book') { par = ['flights', 'Flight Info']; } if (par) { list.push([par[1], base + par[0]]); }
    if (k !== 'blog') { list.push([T.split(' | ')[0], base + SAM.loc.hash.slice(1)]); }
    return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(function (x, i) { return { '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] }; }) };
  }
  /* disc pages: Article + HowTo-style body for the flight guides, built from the same text shown on the old computer */
  function discLD(k, T, D) {
    var tp = root.FlightPages && FlightPages.topics ? FlightPages.topics().filter(function (x) { return x.route === k; })[0] : null; if (!tp) { return null; }
    return { '@context': 'https://schema.org', '@type': 'Article', headline: tp.title, description: D, inLanguage: 'en-US', author: { '@type': 'Organization', name: BRAND }, publisher: { '@type': 'Organization', name: BRAND }, mainEntityOfPage: U(), articleBody: tp.text.join(' ').slice(0, 5000), citation: tp.src.map(function (s) { return s[1]; }) };
  }
  function topicOf(k) { return root.FlightPages && FlightPages.topics ? FlightPages.topics().filter(function (x) { return x.route === k; })[0] : null; }
  function topicFaq(k) { var tp = topicOf(k); if (!tp && k === 'sandalsquiz' && root.MatchQuiz && root.MatchQuiz.guide) { var gq = root.MatchQuiz.guide(k); tp = gq ? { faq: gq.faq } : null; } if (!tp || !tp.faq || !tp.faq.length) { return null; } return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: tp.faq.map(function (f) { return { '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } }; }) }; }
  /* HowTo markup for the step-by-step guides (passport, Global Entry, PreCheck, new to travel), built from the same steps shown on the page */
  function howLD(k, T, D) { var tp = topicOf(k); if (!tp || !tp.steps || !tp.steps.length || ['flight-passport', 'flight-global', 'flight-precheck', 'flight-new'].indexOf(k) < 0) { return null; } return { '@context': 'https://schema.org', '@type': 'HowTo', name: tp.title, description: D, inLanguage: 'en-US', step: tp.steps.map(function (x, i) { return { '@type': 'HowToStep', position: i + 1, text: x }; }) }; }
  /* a crawlable, always-present guide to the flight desk discs (summary and link for each), shown on the Journal home */
  function guide(k) {
    var old = document.getElementById('seo-guide'); if (old) { old.remove(); }
    if (k !== 'blog' || !root.FlightPages || !FlightPages.topics) { return; }
    var main = document.querySelector('main'); if (!main) { return; }
    var sec = document.createElement('section'); sec.id = 'seo-guide'; sec.setAttribute('aria-label', 'Travel basics guides');
    sec.innerHTML = '<h2>Travel basics for first-time travelers</h2>' + FlightPages.topics().map(function (t) { var one = (t.text.filter(function (x) { return x.length > 60; })[0] || '').slice(0, 260); return '<h3><a href="#' + t.route + '">' + t.title + '</a></h3><p>' + one.replace(/</g, '&lt;') + '</p>'; }).join('');
    sec.style.cssText = 'max-width:760px;margin:32px auto;padding:0 4px;font-size:15px;line-height:1.5'; main.appendChild(sec);
  }
  function prodLD(id, D) {
    try { var p = ((root.TRAVEL_SITE_DATA || {}).shop || []).reduce(function (a, s) { return a.concat(s.products || []); }, []).filter(function (x) { return x.id === id; })[0]; if (!p) { return null; }
      return { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: D || p.desc, url: U() }; } catch (e) { return null; }
  }
  function apply(k, arg) {
    try {
      var keyBase = k.indexOf('cab-') === 0 ? 'cab' : k, t = TABLE[keyBase] || (k === 'shopitem' && root.VillageShop && VillageShop.itemMeta(arg)) || autoEntry(k), isNews = (k === 'news'), noidx = !!NOINDEX[k] || k.indexOf('cab-') === 0 || k.indexOf('room') === 0;
      if (!isNews) {
        var title = t ? t[0] + ' | ' + BRAND : (noidx ? BRAND + ': by invitation' : BRAND + ': travel agent for resorts, cruises and hotels');
        document.title = (t && title.length > 60) ? t[0] : title;
        meta('meta[name="description"]', 'name', 'description', t ? t[1] : 'A travel agent team for all-inclusive resorts, cruises, flights and hotels. Quizzes, deals and real agents.');
      }
      var T = document.title, D = (document.querySelector('meta[name="description"]') || {}).content || '';
      meta('meta[name="robots"]', 'name', 'robots', noidx ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
      meta('meta[property="og:title"]', 'property', 'og:title', T); meta('meta[property="og:description"]', 'property', 'og:description', D);
      meta('meta[property="og:type"]', 'property', 'og:type', 'website'); meta('meta[property="og:site_name"]', 'property', 'og:site_name', BRAND);
      meta('meta[property="og:url"]', 'property', 'og:url', U());
      meta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image'); meta('meta[name="twitter:title"]', 'name', 'twitter:title', T); meta('meta[name="twitter:description"]', 'name', 'twitter:description', D);
      meta('meta[name="theme-color"]', 'name', 'theme-color', '#15191E');
      link('canonical', U());
      ld('ld-site', { '@context': 'https://schema.org', '@type': 'TravelAgency', name: BRAND, description: 'Travel agent team for all-inclusive resorts, cruises, flights and hotels.', url: location.origin + '/', knowsAbout: ['all-inclusive resorts', 'Sandals Resorts', 'cruises', 'honeymoons', 'family vacations', 'flights', 'hotels'] });
      ld('ld-faq', null); ld('ld-crumb', noidx ? null : crumbs(k, T)); ld('ld-article', noidx ? null : discLD(k, T, D)); ld('ld-howto', noidx ? null : howLD(k, T, D)); var fq = noidx ? null : topicFaq(k); if (fq) { ld('ld-faq', fq); } guide(k); ld('ld-product', k === 'shopitem' ? prodLD(arg, D) : null); var gz = (k === 'sandalsquiz' && root.MatchQuiz && root.MatchQuiz.guide) ? root.MatchQuiz.guide(k) : null; ld('ld-itemlist', gz ? { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Sandals Resorts', itemListElement: gz.Z.options.map(function (o, i) { return { '@type': 'ListItem', position: i + 1, name: o.name, url: o.url, description: o.blurb }; }) } : null);
      if (k === 'about' && root.SITE_FAQ && root.SITE_FAQ.length) { ld('ld-faq', { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: root.SITE_FAQ.map(function (f) { return { '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: String(f[1]).replace(/<[^>]+>/g, '') } }; }) }); }
      var main = document.querySelector('main') || document;
      main.querySelectorAll('svg:not([role]):not([aria-label]):not([aria-hidden])').forEach(function (s) { if (!s.querySelector('title')) { s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); } });
      main.querySelectorAll('a[href^="http"]').forEach(function (a) {
        var rel = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean), add = function (x) { if (rel.indexOf(x) < 0) { rel.push(x); } };
        add('noopener'); if (/example\.com|affiliate|[?&](aff|ref|tag|utm_)/i.test(a.href)) { add('sponsored'); } a.setAttribute('rel', rel.join(' '));
      });
    } catch (e) { }
  }
  /* LAUNCH: SEO items for the publish checklist. Add a line whenever a page, image or link needs SEO work by hand. */
  /* LAUNCH: placeholders to remove before the site goes live (shown on the Publish checklist page) */
  var LAUNCH = [
    'Go over every placeholder and the wording of every placeholder, and remove them from the site: example.com affiliate links, "coming soon" notices, bracketed text such as [Awards] and [redacted], sample values and any placeholder wording.',
    'Book Now button (Land / Hotels, Cruise, VRBO / Rentals and Air booking computers): it works today as a trip-details form that opens the chosen partner. Replace it with the partner\'s real booking widget when you have the embed code.'
  ];
  var TODO = [
    'Shop cart button: add each product\'s Amazon ASIN (p.asin in packing-game-data.js) and your Associates tag (VS_CART.tag in village-shop.js) so "Add to Amazon cart" fills the cart in one click; until then it lists each item\'s own link.',
    'Hosting: Google ignores #fragments, so each hash page is one URL to a crawler. Before launch, host the site with real paths (/flights/global-entry, /flights/prohibited-items ...) or pre-render each route to its own HTML file, then add sitemap.xml and robots.txt.',
    'Set the real production domain for canonical, Open Graph and JSON-LD URLs (currently read from the page address).',
    'Add a 1200x630 share image (og:image) for the site and one per main section.',
    'Add real photos with descriptive alt text to the shop, quizzes and flight discs where images help the topic.',
    'Replace example.com placeholder affiliate links (shop-pc.js, agency-data.js, deploy-data.js) with tracked partner links; all affiliate links are already marked rel=sponsored.',
    'Write hand-tuned titles and descriptions for any page listed under Auto SEO below, then add them to TABLE in seo.js.',
    'Add a Google Search Console and Bing Webmaster property and submit the sitemap once real URLs exist.',
    'Flight discs (New to Travel, Global Entry, Prohibited Items, Travel Times, ID and Passports): add FAQ markup for the top questions people search, and re-check every fact against its official source each quarter.'
  ];
  function audit() {
    var rows = [], seen = {}; Object.keys(TABLE).forEach(function (k) { var t = TABLE[k], title = t[0] + ' | ' + BRAND; rows.push({ route: k, title: title, desc: t[1], issues: [].concat(title.length > 70 && t[0].length > 60 ? ['Title over 60 chars'] : [], t[1].length > 160 ? ['Description over 160 chars'] : [], t[1].length < 50 ? ['Description under 50 chars'] : [], seen[t[0]] ? ['Duplicate title'] : []) }); seen[t[0]] = 1; });
    return rows;
  }
  root.PageSEO = { LAUNCH: LAUNCH, apply: apply, TABLE: TABLE, NOINDEX: NOINDEX, AUTO: AUTO, TODO: TODO, audit: audit };
})(window);
