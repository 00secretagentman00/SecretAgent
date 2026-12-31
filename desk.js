/* FRONT DESK: click a receptionist in the lobby (#desk-marisol or #desk-theo) and get help planning and booking a trip.
   Everything shown comes from the site's own data: DEALS (value picks), LASTMIN (last-minute deals, rate per person per night), and the quiz and flight pages.
   Nothing is invented: if a type of trip has no deal on file, the desk says so and points to an agent. window.Desk = { html(arg), mount(k, el, arg) } */
(function (root) {
  'use strict';
  /* the rabbit (penthouse) key: take it from reception, use it at the elevator in the lobby */
  var PKey = root.PKey = root.PKey || {
    held: function () { try { return sessionStorage.getItem('sam-pkey') === '1'; } catch (e) { return false; } },
    take: function () { try { sessionStorage.setItem('sam-pkey', '1'); } catch (e) { } PKey.chip(); },
    use: function () { try { sessionStorage.removeItem('sam-pkey'); } catch (e) { } PKey.chip(); },
    chip: function () { document.documentElement.classList.toggle('has-pkey', PKey.held()); if (root.Napkins) { Napkins.paint(); } }
  };
  PKey.chip(); window.addEventListener('hashchange', PKey.chip);
  var WHO = {
    marisol: { name: 'Marisol', role: 'Front desk', skin: '#e8b890', hair: '#4a2a18', hs: 'bun', top: '#f3ebd3', hat: '' },
    theo: { name: 'Theo', role: 'Front desk', skin: '#a8704a', hair: '#111', hs: 'cap', top: '#f3ebd3', hat: '#c0392b' }
  };
  var TRIPS = [['match', 'Match me to a trip'], ['premium', 'Premium Options'], ['beach', 'All-Inclusive'], ['luxury', 'Couples Trips'], ['parks', 'Theme Parks'], ['vegas', 'Domestic'], ['cruise', 'Cruise'], ['flights', 'Flights'], ['world', 'More places'], ['last', 'Cheapest Last Minute'], ['surprise', 'Surprise me']];
  /* premium experiences: official pages only (no prices shown, an agent quotes each). Sandals links carry our Sandals referral suffix. */
  var SUF = '?referral=134793&agentid=ROBSOL908';
  /* premium options come from premium-data.js (refreshed daily): one per region, never more than 7, no duplicates in a region */
  var REGIONS = ['Caribbean', 'North America', 'South America', 'Europe', 'Africa', 'Asia & Middle East', 'Pacific'];
  function PREM1() { var seen = {}, out = []; (window.PREMIUM || []).forEach(function (x) { if (!x || !x.r || seen[x.r] || REGIONS.indexOf(x.r) < 0) { return; } seen[x.r] = 1; out.push(x); }); out.sort(function (a, b) { return REGIONS.indexOf(a.r) - REGIONS.indexOf(b.r); }); return out.slice(0, 7); }

  function premCard(x) { return '<article class="dk-c"><span class="k">' + esc(x.r ? x.r.toUpperCase() + ': ' + x.k : x.k) + '</span><h3>' + esc(x.t) + '</h3><p>' + esc(x.m) + '</p><p class="dk-tot"><b>Total for 2 and for 4:</b> an agent prices the room, dates and group size.</p>' + x.ls.map(function (l, n) { return '<a class="btn' + (n ? ' alt' : '') + '" href="' + esc(l[1]) + '" target="_blank" rel="noopener' + (l[2] ? ' sponsored' : '') + '">' + esc(l[0]) + ' &#8599;</a> '; }).join('') + '<a class="btn alt" href="#agent">Ask an agent for a quote</a></article>'; }
  function dealBlock(d, lab) { return '<div class="dk-tot"><b>' + lab + ':</b> ' + esc(d.t) + ' (' + esc(d.n) + ')' + (d.note ? '<br><i>' + esc(d.note) + '</i>' : '') + '<br>' + esc(d.len) + '<br><b>Price:</b> ' + esc(d.price) + '<br><small>Seen Dec 2, 2026. Prices and dates change, so confirm before you book. Totals for 2 and 4: an agent can confirm.</small></div><p><a class="btn" href="' + esc(d.u) + '" target="_blank" rel="noopener' + (d.n === 'Expedia' ? ' sponsored' : '') + '">See this deal &#8599;</a> <button type="button" class="btn alt" data-dr="' + DealRequest.reg({ title: d.t, place: d.len, price: d.price, source: d.n, blurb: d.note || '', url: d.u }) + '">Ask an agent about this deal</button></p>'; }
  /* the globe: one random bucket-list trip abroad. Prices are not shown, so an agent quotes each one. Add price and url fields to an entry only when the partner page shows them. */
  var WORLD = [
    { k: 'ANTARCTICA', t: 'An Antarctica expedition cruise', p: 'Argentina to the White Continent', links: [['Approved Antarctic tour operators (IAATO)', 'https://iaato.org/about-us/member-directory']], m: 'Cross the Drake Passage and see penguin colonies, icebergs and whales from a small expedition ship, with landings by inflatable boat.', b: 'Roughly November to March, the southern summer.', deal: {"n": "Expedia", "t": "Antarctica and Arctic cruises", "len": "e.g. 17 nights on the Majestic Princess from Buenos Aires, Jan 6-23, 2027", "price": "from $3,072 per traveler (inside room)", "u": "https://www.expedia.com/Cruises-to-Antarctica.d11700.Travel-Guide-Cruise"}, alt: {"n": "Polar Cruises", "t": "Antarctic Explorer: Discovering the 7th Continent", "len": "11 days from Ushuaia, Argentina", "price": "from $12,028 per person (Triple Suite, Mar 12-22, 2028 sailing, after a 15% discount)", "u": "https://polarcruises.com/expeditions/antarctic-explorer-ocean-explorer/"} },
    { k: 'NORTHERN LIGHTS', t: 'The northern lights from Tromsø', p: 'Arctic Norway', links: [['Northern lights in Tromsø (Visit Tromsø)', 'https://www.visittromso.no/northern-lights/faq']], m: 'Chase the aurora from an Arctic city, with dog sledding, a fjord cruise and whale watching in the cold season.', b: 'Roughly late September to March.', deal: {"n": "Expedia", "t": "Northern Lights Chase with free photos and expert guides, Tromsø", "len": "6.5-hour evening tour", "price": "$132 per adult, taxes and fees included", "u": "https://www.expedia.com/things-to-do/tromso-northern-lights-guided-bus-tour.a5036208.activity-details"}, alt: {"n": "Nordic Visitor", "t": "Northern Lights Norway Express", "len": "4 days, 3 nights in Tromsø with snowmobiling and a northern lights tour", "price": "from about 1,729 EUR per person (flights and transfers not included)", "u": "https://www.nordicvisitor.com/norway/partially-guided-tours/northern-lights-in-tromso/1479/"} },
    { k: 'RAINFOREST', t: 'A river lodge in the Amazon rainforest', p: 'Brazil or Peru', m: 'Sleep in a jungle lodge, cruise the river at dawn and look for pink dolphins, monkeys and macaws.', b: 'Seasons change the water level, so an agent matches the month to the lodge.', deal: {note: 'No Expedia listing was available when I checked, so this is an outside operator.', "n": "G Adventures", "t": "G Lodge Amazon: 5-day independent adventure", "len": "5 days at a lodge on the Tambopata River, Peru (from Puerto Maldonado)", "price": "from US$879 per traveler; the Jan 5-9, 2027 departure is US$1,239 per person", "u": "https://www.gadventures.com/checkout/22924/overview"} },
    { k: 'CHERRY BLOSSOMS', t: 'Cherry blossom season in Japan', p: 'Tokyo, Kyoto and Osaka', links: [['Cherry blossom forecast (Japan National Tourism Organization)', 'https://www.japan.travel/en/see-and-do/cherry-blossom-forecast/']], m: 'Picnics under the blossoms, temple gardens and bullet trains between the big cities.', b: 'Usually late March to early April. The peak moves from year to year.', deal: {"n": "Expedia", "t": "Japan vacation packages (hotel and flight)", "len": "e.g. Osaka hotel with a nonstop flight from Denver, Feb 2-9, 2027", "price": "from $1,561 per person (2 adults, 1 room)", "u": "https://www.expedia.com/Kyoto.d6131486.Destination-Travel-Guides"}, alt: {"n": "MW Tours (via TourRadar)", "t": "Cherry Blossom & Garden tour", "len": "13 days, Tokyo to Osaka; 2027 departures Mar 21, Mar 25 and Mar 30", "price": "from US$5,952 per person (private double room)", "u": "https://www.tourradar.com/t/166900"} },
    { k: 'WILDLIFE', t: 'The Galápagos Islands by small ship', p: 'Ecuador', links: [['Galápagos visitor fee (Galápagos government)', 'https://www.gobiernogalapagos.gob.ec/galapagos-fee/']], m: 'Swim with sea lions, walk past giant tortoises and snorkel with marine iguanas on a small-ship cruise between islands.', b: 'Open all year. Each season has different highlights.', deal: {"n": "Expedia", "t": "Galápagos cruises", "len": "Small-ship sailings such as the Celebrity Flora", "price": "see current sailings and prices on Expedia", "u": "https://www.expedia.com/Cruises-to-Galapagos.d1371.Travel-Guide-Cruise"}, alt: {"n": "Silversea via Frosch Vacations", "t": "7-night Galápagos Islands cruise on the Silver Origin", "len": "7 nights, Jul 10-17, 2027", "price": "call for pricing (no rate shown on the page)", "u": "https://www.froschvacations.com/cruise/offer/1669126"} },
    { k: 'SAFARI', t: 'The Great Migration on the Serengeti', p: 'Tanzania', m: 'A safari lodge or camp on the plains where huge herds of wildebeest and zebra move through lion country.', b: 'River crossings are usually seen from about July to October.', deal: {note: 'The Expedia safari listing I tried was unavailable, so this is an outside operator.', "n": "Safari.com", "t": "6 Day Great Migration Safari", "len": "6 days: Tarangire, Serengeti and the Ngorongoro Crater", "price": "from $3,690 per person sharing (Dec 1-9, 2026 departures; rate valid until Dec 31, 2026; international flights not included)", "u": "https://www.safari.com/safaris/6-day-the-great-migration-safari"} },
    { k: 'PATAGONIA', t: 'Hiking Patagonia at the end of the world', p: 'Chile and Argentina', m: 'Granite towers, glaciers and turquoise lakes in Torres del Paine, with lodges for the nights.', b: 'The warm months, roughly November to March.', deal: {"n": "Expedia", "t": "Torres del Paine area vacation packages", "len": "e.g. 5 nights in Punta Arenas with a nonstop flight from New York, Jan 4-9, 2027", "price": "from $2,130 per person (2 adults, 1 room)", "u": "https://www.expedia.com/Torres-Del-Paine.d6127101.Destination-Travel-Guides"}, alt: {"n": "G Adventures", "t": "Patagonia: Torres del Paine & Los Glaciares National Park", "len": "10 days, Puerto Natales to El Calafate, with guided hikes and a glacier visit", "price": "from US$7,999 per person; the Jan 6-15 departure is US$8,999", "u": "https://www.gadventures.com/trips/patagonia-torres-del-paine-los-glaciares-national-park/SCPG/"} },
    { k: 'RAINFOREST', t: 'Orangutans and jungle in Borneo', p: 'Sabah, Malaysia', m: 'River safaris, canopy walks and a chance to see orangutans and proboscis monkeys in the wild.', b: 'An agent matches the month to the region.', deal: {"n": "Expedia", "t": "3D2N Sepilok orangutans, sun bears and Gomantong Cave", "len": "3 days, 2 nights in Sabah", "price": "see tickets on Expedia (no price shown on the page)", "u": "https://www.expedia.com/things-to-do/3d2n-sepilok-org-utan-sunbear-bilit-gomantong-cave.a3261334.activity-details"}, alt: {"n": "G Adventures", "t": "Borneo: East Sabah Adventure", "len": "8 days, Kota Kinabalu round trip, with orangutans and a river cruise", "price": "from US$1,104 per person for the Dec 18, 2026 departure (marked down from US$1,699)", "u": "https://www.gadventures.com/trips/borneo-east-sabah-adventure/9273/"} },
    { k: 'CLOUD FOREST', t: 'Cloud forest and sloths in Costa Rica', p: 'Monteverde and the Arenal volcano', m: 'Hanging bridges, hot springs and wildlife in a rainforest country only a short flight from the US.', b: 'The dry season is roughly December to April.', deal: {"n": "Expedia", "t": "Monteverde vacation packages (hotel and flight)", "len": "e.g. 5 nights in a glamping hotel with a flight from Los Angeles, Feb 11-16, 2027", "price": "from $1,218 per person (2 adults, 1 room)", "u": "https://www.expedia.com/Monteverde.d6046749.Destination-Travel-Guides"}, alt: {"n": "Costa Rica Experts", "t": "Arenal Adventure Week Classic", "len": "7 nights, with a private-pool suite at Arenal Manoa Resort and six guided tours", "price": "$11,000 total for 4 sharing one suite (airfare not included); an agent can price it for 2", "u": "https://costaricaexperts.com/vacations/arenal-adventure-week-classic/"} },
    { k: 'HIMALAYAS', t: 'Bhutan: monasteries in the Himalayas', p: 'The Kingdom of Bhutan', links: [['Bhutan tourism (official)', 'https://bhutan.travel/visit']], m: 'Cliffside monasteries, mountain passes and village festivals. Visits are arranged through licensed tour operators, so an agent sets it up.', b: 'Spring and autumn are the usual choices.', deal: {"n": "Expedia", "t": "6 Days Best of Bhutan Tour", "len": "6 days, 5 nights", "price": "from $1,985 per adult, taxes and fees included", "u": "https://www.expedia.com/things-to-do/6-days-best-of-bhutan-tour.a3299049.activity-details"}, alt: {"n": "Passage Holidays (via TourRadar)", "t": "Bhutan Heritage Tour", "len": "11 days", "price": "from US$1,725 per person (private double room, listed as 50% off $3,450)", "u": "https://www.tourradar.com/t/277886"} },
  ];
  /* total-trip price tiers (our target guest spends $5,000 and up, so those lead). A tier holds trips priced above the tier before it, up to its own amount. */
  var TIERS = [5000, 8000, 10000, 20000, 3000, 1000], PREV = { 1000: 0, 3000: 1000, 5000: 3000, 8000: 5000, 10000: 8000, 20000: 10000 };
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  var BUDGETS = [['any', 'Any price']].concat(TIERS.map(function (t) { return [String(t), 'About ' + money(t)]; }));
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() {
    if (document.getElementById('dk-css')) { return; } var s = document.createElement('style'); s.id = 'dk-css';
    s.textContent = '.dk{max-width:860px}.dk-top{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin:10px 0 14px}.dk-pt{flex:0 0 120px;width:120px;border:3px solid #1b1f33;background:#e6d4a8;box-shadow:0 4px 0 #1b1f33}.dk-pt svg{display:block;width:100%;height:auto}' +
      '.dk-np{display:block;background:#1b1f33;color:#ffd34a;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;text-align:center;padding:4px}.dk-say{flex:1 1 260px;min-width:0;position:relative;background:#fbf8ef;color:#1b1f33;border:3px solid #1b1f33;border-radius:14px;padding:12px 14px;font:16px/1.5 Inter,system-ui,sans-serif}' +
      '.dk-say:before{content:"";position:absolute;left:-14px;top:26px;border:8px solid transparent;border-right:12px solid #1b1f33}.dk-say b{display:block;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.08em;margin-bottom:4px;color:#8e1b14}' +
      '.dk-st{margin:14px 0 6px;font:700 13px "IBM Plex Mono",monospace;letter-spacing:.06em;text-transform:uppercase}.dk-ch{display:flex;gap:8px;flex-wrap:wrap}.dk-ch button{font:700 14px Inter,system-ui,sans-serif;padding:10px 14px;border:2px solid #1b1f33;background:#fbf8ef;color:#1b1f33;border-radius:99px;cursor:pointer}.dk-ch button[aria-pressed=true]{background:#1b1f33;color:#ffd34a}.dk-ch button:focus-visible{outline:3px solid #2a6df4}' +
      '.dk-ask{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.dk-ask input{flex:1 1 220px;min-width:0;padding:10px 12px;font:16px Inter,system-ui,sans-serif;border:2px solid #1b1f33;background:#fff;color:#1b1f33}' +
      '.dk-out{display:grid;gap:12px;margin:14px 0}.dk-c{background:#fbf8ef;color:#1b1f33;border:2px solid #1b1f33;padding:12px 14px;box-shadow:0 3px 0 #1b1f33}.dk-c h3{margin:0 0 4px;font-size:18px;line-height:1.25;color:#1b1f33}.dk-c p{margin:4px 0;font-size:14px;line-height:1.45;color:#1b1f33}.dk-c .k{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.08em;background:#1b1f33;color:#ffd34a;padding:2px 6px;display:inline-block}' +
      '.dk-pr{font:700 20px "IBM Plex Mono",monospace;color:#8e1b14!important}.dk-pr small{font:12px Inter,sans-serif;color:#4a4232}.dk-c .btn{display:inline-block;margin:6px 8px 0 0}.dk-tot{font:13px/1.5 Inter,system-ui,sans-serif!important;margin:6px 0!important}.dk-tot b{font-family:"IBM Plex Mono",monospace;font-size:12px;letter-spacing:.04em}.dk-fine{font-size:12px;line-height:1.5;color:var(--muted,#5b6074);margin:10px 0}.dk-go{display:flex;gap:8px;flex-wrap:wrap}';
    document.head.appendChild(s);
  }
  function face(w) {
    var h = w.hs === 'cap' ? '<path d="M28 34q0-22 22-22t22 22z" fill="' + w.hat + '"/><rect x="48" y="30" width="34" height="6" fill="' + w.hat + '"/>' : '<path d="M28 38q0-26 22-26t22 26q-6-12-22-12t-22 12z" fill="' + w.hair + '"/><circle cx="50" cy="8" r="9" fill="' + w.hair + '"/>';
    return '<svg viewBox="0 0 100 120" role="img" aria-label="' + esc(w.name) + ' at the front desk"><rect width="100" height="120" fill="#e6d4a8"/><rect y="86" width="100" height="34" fill="#4a3018"/><path d="M14 120q2-34 36-34t36 34z" fill="' + w.top + '" stroke="#1b1f33" stroke-width="2"/><rect x="43" y="68" width="14" height="20" fill="' + w.skin + '"/><ellipse cx="50" cy="44" rx="22" ry="26" fill="' + w.skin + '" stroke="#1b1f33" stroke-width="2"/>' + h + '<circle cx="41" cy="44" r="2.6" fill="#1b1f33"/><circle cx="59" cy="44" r="2.6" fill="#1b1f33"/><path d="M40 57q10 8 20 0" fill="none" stroke="#8a3b3b" stroke-width="2.4" stroke-linecap="round"/><rect x="58" y="96" width="22" height="9" fill="#e0b25a" stroke="#1b1f33"/></svg>';
  }
  function who(arg) { return WHO[arg] || WHO.marisol; }
  /* ---- the site's real data ---- */
  function ppnDeal(d) { var n = (String(d.per).match(/(\d+)\s*-?\s*night/i) || [])[1], pe = /^\s*per person/i.test(d.per) ? 1 : 2; return n ? Math.round(d.price / (+n * pe)) : null; }
  /* total for two travelers, and for four when the partner page showed it (price4 / total4 in the data). Nothing is estimated. */
  function t2(d) { if (d.total2) { return d.total2; } if (d.totalPP && d.nights) { return d.totalPP * 2; } if (d.price) { return /^\s*per person/i.test(d.per || '') ? d.price * 2 : d.price; } return null; }
  function t4(d) { return d.total4 || d.price4 || null; }
  function inTier(total, tier) { if (tier === 'any') { return true; } if (total == null) { return false; } var t = +tier; return total > (PREV[t] || 0) && total <= t; }
  function totals(d) { var a = t2(d), b = t4(d); return '<p class="dk-tot"><b>Total for 2:</b> ' + (a ? money(a) : 'ask an agent') + ' &nbsp;|&nbsp; <b>Total for 4:</b> ' + (b ? money(b) : 'not shown on the page: confirm on the partner site') + '</p>'; }
  function lm() { return (root.LASTMIN || []).slice().sort(function (a, b) { return a.rate - b.rate; }); }
  function deals() { return (root.DEALS || []).filter(function (d) { return !d.sample; }); }
  function dealCard(d) {
    var pp = ppnDeal(d), tail = String(d.per || '').replace(/^per (couple|room|person),?\s*/i, '').replace(/;.*$/, '');
    return '<article class="dk-c"><span class="k">' + (t2(d) >= 5000 ? 'PREMIUM PICK' : 'VALUE PICK') + '</span><h3>' + esc(d.title) + '</h3>' + totals(d) + (pp ? '<p class="dk-pr">$' + pp + ' <small>per person, per night (' + esc(tail) + ')</small></p>' : '<p class="dk-pr"><small>' + esc(d.per) + '</small></p>') + '<p>' + esc(d.blurb) + '</p><p class="dk-fine" style="margin:0">Price seen ' + esc(d.seen || '') + '. ' + esc(d.dates ? 'Travel date shown: ' + d.dates + '.' : '') + ' It changes, so confirm before you book.</p><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener sponsored">Book on the partner site</a></article>';
  }
  function lmCard(d) {
    return '<article class="dk-c"><span class="k">LAST MINUTE</span><h3>' + esc(d.title) + '</h3>' + totals(d) + '<p class="dk-pr">$' + d.rate + ' <small>per person, per night (' + d.nights + ' nights)</small></p><p>' + esc(d.departs) + '. Seen on ' + esc(d.seen) + '. It changes, so confirm before you book.</p><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener sponsored">Book on the partner site</a></article>';
  }
  function sandals() { var z = (root.QUIZZES || {}).quiz; return (z && z.options) || []; }
  function sandalsCard(o, z) {
    var c = o.cost || {}, price = c.tbc || !c.lo ? '<p class="dk-pr"><small>Price to confirm: ask an agent for a current rate.</small></p>' : '<p class="dk-pr">$' + c.lo + (c.hi && c.hi !== c.lo ? '&ndash;$' + c.hi : '') + ' <small>a night for two, all-inclusive, typical standard room</small></p>';
    var act = o.verified && /^https:\/\/www\.sandals\.com\//.test(o.url || '') ? '<a class="btn" href="' + esc(o.url) + '" target="_blank" rel="noopener sponsored">See it on Sandals</a>' : '<button type="button" class="btn alt" data-dr="' + DealRequest.reg({ title: o.name, place: o.place, price: c.lo ? '$' + c.lo + (c.hi && c.hi !== c.lo ? '-$' + c.hi : '') + ' a night for two, all-inclusive (typical, not a live quote)' : '', blurb: o.blurb, source: 'Sandals Resorts', url: o.url || '' }) + '">Ask an agent about this resort</button>';
    return '<article class="dk-c"><span class="k">SANDALS LUXURY</span><h3>' + esc(o.name) + '</h3><p>' + esc(o.place) + '. ' + esc(o.blurb) + '</p>' + price + '<p class="dk-tot"><b>Total for 2 and for 4:</b> an agent prices the room, dates and group size.</p><p class="dk-fine" style="margin:0">Typical ranges come from a published 2026 price guide, not a live quote. High season (mid-December to mid-April) can run 40 to 60 percent higher, and butler suites cost more. Flights are extra.</p>' + act + '</article>';
  }
  function luxList(n) {
    var L = sandals().filter(function (o) { return o.s && o.s.luxury >= 2; });
    L.sort(function (a, b) { return (b.verified ? 1 : 0) - (a.verified ? 1 : 0) || b.s.luxury - a.s.luxury || ((b.cost && b.cost.hi) || 0) - ((a.cost && a.cost.hi) || 0); });
    return L.slice(0, n || 6);
  }
  /* the ONE Sandals option on the all-inclusive list: price read on the Sandals Jamaica page (Dec 2, 2026); the agent-quote link goes to the contact page */
  function sandalsOne(tag) { return '<article class="dk-c"><span class="k">' + (tag || 'ALL-INCLUSIVE') + ': SANDALS RESORTS</span><h3>Sandals Ocho Rios, Jamaica</h3><p>Adults-only, all-inclusive Caribbean resort for couples, with meals, drinks and activities in the rate.</p><p class="dk-tot"><b>From $233 per person per night</b><br><small>Read on the Sandals Jamaica page Dec 2, 2026. No travel dates stated, so prices change: confirm on the partner page.</small></p><a class="btn" href="https://www.sandals.com/ocho-rios/' + SUF + '" target="_blank" rel="noopener sponsored">Sandals Resorts &#8599;</a> <a class="btn alt" href="#agent">Sandals Resorts (agent quote)</a></article>'; }
  /* every theme park we have an affiliate (Funjet) link for; water parks, shows and attractions are agent-only. No prices shown: package prices change, so confirm on the partner page. */
  var PARKS = [['Walt Disney World, Florida', 'Four theme parks, two water parks and resort hotels.', 'https://www.funjet.com/destinations/theme-parks/walt-disney-world/?pLCode=908472ROSO'], ['Disneyland Resort, California', 'Disneyland Park and Disney California Adventure side by side in Anaheim.', 'https://www.funjet.com/destinations/theme-parks/disneyland/?pLCode=908472ROSO'], ['Universal Orlando Resort, Florida', 'Thrill rides and Harry Potter worlds.', 'https://www.funjet.com/destinations/theme-parks/universal-orlando/?pLCode=908472ROSO'], ['Universal Studios Hollywood, California', 'A working-studio tour plus rides and attractions.', 'https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO'], ['SeaWorld and Busch Gardens', 'Animal encounters, shows and roller coasters at several US parks.', 'https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO'], ['Six Flags and Cedar Point', 'Roller coaster parks across the US.', 'https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO']];
  function parkCard(p) { return '<article class="dk-c"><span class="k">THEME PARK PACKAGES</span><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p><p class="dk-tot"><small>Park-and-hotel packages through our Funjet partner. Prices change by date, so confirm on the partner page, or ask an agent.</small></p><a class="btn" href="' + esc(p[2]) + '" target="_blank" rel="noopener sponsored">See packages &#8599;</a> <a class="btn alt" href="#agent">Ask an agent</a></article>'; }
  function linkCard(t, p, href, lab) { return '<article class="dk-c"><h3>' + esc(t) + '</h3><p>' + esc(p) + '</p><a class="btn alt" href="' + esc(href) + '">' + esc(lab) + '</a></article>'; }
  function agentCard(why) { return linkCard('Want a person to handle it?', why || 'An agent can check current prices, build a package and send you a quote by email. You decide.', '#agent', 'Ask an agent to arrange this'); }
  function answer(trip, bud) {
    var L = lm(), D = deals(), out = [], say = '', hi = trip !== 'last';
    function lmBy(re) { return L.filter(function (d) { return re.test(d.place + ' ' + d.title) && inTier(t2(d), bud); }); }
    function dBy(f) { return D.filter(function (d) { return f(d) && inTier(t2(d), bud); }); }
    function ord(arr) { return arr.slice().sort(function (a, b) { return hi ? (t2(b) || 0) - (t2(a) || 0) : (t2(a) || 0) - (t2(b) || 0); }); }
    function none(what) { return 'I have no ' + what + ' on file at that price today. Try another price tier, or ask an agent to hunt one down.'; }
    if (trip === 'premium') {
      var pd = D.filter(function (d) { return (bud === 'any' ? t2(d) >= 5000 : inTier(t2(d), bud)); }), lx0 = bud === 'any' || +bud >= 5000 ? PREM1() : [];
      out = lx0.length ? lx0.map(premCard) : ord(pd).slice(0, 7).map(dealCard);
      say = (pd.length || lx0.length) ? 'Premium trips, $5,000 and up: our priced deals first, then signature stays like overwater villas, castles and an ice hotel. An agent prices each one for two or four travelers.' : none('premium trip');
    } else if (trip === 'luxury') {
      var lv = D.filter(function (d) { return (d.fits || []).some(function (f) { return /^(luxury|intimate|beach|relax)$/.test(f); }) && (d.fits || []).indexOf('family') < 0; });
      out = [sandalsOne('COUPLES')].concat(ord(lv.filter(function (d) { return !/sandals/i.test((d.title || '') + ' ' + (d.place || '')); })).map(dealCard));
      say = 'Couples trips: romantic getaways for two, shown at any price, highest total first. Every price is for two travelers. An agent can confirm a live rate.';
    } else if (trip === 'beach') {
      var a = dBy(function (d) { return (d.fits || []).indexOf('beach') > -1; }), b = lmBy(/Cancun|Riviera|Tulum|Maya|Sandals/i);
      var noS = function (d) { return !/sandals/i.test((d.title || '') + ' ' + (d.place || '')); };
      out = [sandalsOne()].concat(ord(a.filter(noS)).map(dealCard)).concat(ord(b.filter(noS)).map(lmCard)); out.push(linkCard('Not sure which resort?', 'The resort match quiz picks beach resorts for how you like to travel.', '#hotelquiz', 'Take the resort quiz'));
      say = (a.length + b.length) ? 'Beach and all-inclusive: here is what is on file, highest total first.' : none('beach deal');
    } else if (trip === 'parks') {
      var a2 = dBy(function (d) { return (d.fits || []).indexOf('family') > -1 && d.type !== 'cruise'; }), b2 = lmBy(/Orlando|Universal|Disney/i);
      out = ord(a2).map(dealCard).concat(ord(b2).map(lmCard)).concat(PARKS.map(parkCard)); out.push(linkCard('Pick the right park', 'The theme park quiz matches parks to your group.', '#parkquiz', 'Take the park quiz')); out.push(linkCard('Park tickets and packages', 'Universal and Disney packages are on our Deployment page.', '#book-now', 'Open Deployment'));
      say = 'Theme parks: every park we have a partner link for, plus the hotel stays on file next to the parks. Tickets are separate, so confirm prices on the partner page.';
    } else if (trip === 'vegas') {
      var US = /Las Vegas|Orlando|Florida|Hawaii|Maui|Miami|New York|California|Texas|Arizona|Colorado|Nashville|Alaska|Universal|Disney/i, d3 = dBy(function (d) { return US.test((d.title || '') + ' ' + (d.place || '')) && d.type !== 'cruise'; }), b3 = lmBy(US); out = ord(d3).map(dealCard).concat(ord(b3).map(lmCard)); say = out.length ? 'Domestic trips inside the United States, highest total first.' : none('domestic deal');
    } else if (trip === 'rabbit') {
      var UX = (window.Unexplained && Unexplained.STOPS) || [];
      out = UX.map(function (x) { var l = (x.links || [])[0]; return '<article class="dk-c"><span class="k">' + esc(x.k) + '</span><h3>' + esc(x.t) + '</h3><p>' + esc(x.m) + '</p><p class="dk-tot"><small>Tours and stays are quoted by an agent. Prices and dates are confirmed before you book.</small></p>' + (l ? '<a class="btn" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' &#8599;</a> ' : '') + '<button type="button" class="btn alt" data-dr="' + DealRequest.reg({ title: x.t, place: x.k, price: '', blurb: x.m, source: 'Marisol, rabbit hole trips', url: l ? l[1] : '', discussed: 'Marisol described this unexplained place or trip: ' + x.m }) + '">Ask an agent</button></article>'; });
      out.push(linkCard('The whole rabbit file', 'Every trip on one page, with the tour quiz and the two spooky games.', '#unexplained', 'Open the rabbit file'));
      say = out.length > 1 ? 'The rabbit file trips. These are real places with stories nobody can explain.' : none('rabbit file trip');
    } else if (trip === 'world') {
      var WP = [
        ['PACIFIC MEXICO', 'Puerto Vallarta and Riviera Nayarit', 'Mexico\'s Pacific coast, the other side from Cancun. Funjet lists all-inclusive resorts here including Melia Puerto Vallarta, Sunscape Puerto Vallarta, Velas Vallarta, Secrets Vallarta Bay (adults only), Hilton Vallarta Riviera and Grand Park Royal. Packages ran 4 nights on the page; get the price for your dates on the partner page.', 'https://www.funjet.com/destinations/mexico/puerto-vallarta/?pLCode=908472ROSO', 'See Puerto Vallarta packages (Funjet)'],
        ['PACIFIC MEXICO', 'Los Cabos, Baja California', 'The southern tip of Baja where the desert meets the Sea of Cortez. On Funjet\'s page the lowest 3-night all-inclusive prices seen on Dec 2, 2026 were Riu Santa Fe from $339 per person, Riu Palace Baja California (adults only) from $554 and Breathless Cabo San Lucas (adults only) from $783, departing Jan 18 to Mar 21, 2027. Confirm your dates and departure city on the partner page.', 'https://www.funjet.com/destinations/mexico/los-cabos/?pLCode=908472ROSO', 'See Los Cabos packages (Funjet)'],
        ['JAPAN BEACHES', 'Okinawa Island and Prefecture, Japan', 'Japan\'s beach side is Okinawa, a subtropical island chain south of the mainland. Expedia has an Okinawa vacation page. Tokyo and Kyoto are covered on the Lost in Translation tape in the arcade. We have no partner package price for Okinawa yet, so an agent can build one.', 'https://www.expedia.com/lp/theme-vacations/romantic-vacations/6048153/Okinawa-Prefecture', 'See Okinawa vacations (Expedia)'],
        ['CITY BREAK', 'Prague, Czechia', 'A walkable old town, the Charles Bridge and Prague Castle. Expedia has a Prague vacation page for flight-and-hotel packages, and our Travel Impressions search includes Europe flight-and-hotel packages. We do not quote a price here because it changes by date and departure city.', 'https://www.expedia.com/prague.d180014.destination-travel-guides', 'See Prague vacations (Expedia)'],
        ['TOURS', 'Albania: Tirana and the Albanian Riviera', 'Tirana, the beaches around Saranda and Ksamil, and the hill towns inland. We have no partner link for Albania tours yet, so an agent builds and quotes these. No price is listed.', '', '']
      ];
      out = WP.map(function (x) { return '<article class="dk-c"><span class="k">' + esc(x[0]) + '</span><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p>' + (x[3] ? '<a class="btn" href="' + esc(x[3]) + '" target="_blank" rel="noopener sponsored">' + esc(x[4]) + ' &#8599;</a> ' : '') + '<button type="button" class="btn alt" data-dr="' + DealRequest.reg({ title: x[1], place: x[0], price: '', blurb: x[2], source: 'Marisol, rabbit hole trips', url: x[3] || '', discussed: 'Marisol described this stay or trip: ' + x[2] }) + '">Ask an agent</button></article>'; });
      out.push(linkCard('Search Europe packages', 'Travel Impressions builds Europe flight-and-hotel packages for Prague and other cities.', 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO', 'Open the search'));
      say = 'More places: the Pacific side of Mexico, Japan\'s beaches, a Prague city break and Albania tours.';
    } else if (trip === 'cruise') {
      var a4 = dBy(function (d) { return d.type === 'cruise'; }); out = ord(a4).map(dealCard); out.push(linkCard('Cruise match quiz', 'Seven quick questions to match a cruise line to you.', '#cruisequiz', 'Take the cruise quiz'));
      say = a4.length ? 'Cruises: here is the sailing on file, plus the quiz to match a line.' : none('cruise fare');
    } else if (trip === 'last') {
      var b5 = L.filter(function (d) { return inTier(t2(d), bud); }); out = ord(b5).map(lmCard); out.push(linkCard('Play for a deal', 'The last-minute flight game turns these rates into paper planes.', '#lastminute', 'Open the game'));
      say = b5.length ? 'Last-minute, cheapest total first. Every one departs Jan 17, 2027 or later, so there is no deal inside the next month today.' : none('last-minute deal');
    } else if (trip === 'flights') {
      out = [linkCard('Search and book flights', 'Our flight desk has floppy discs, a ticket counter and a link to book.', '#flights', 'Go to Flights')]; say = 'Flights: I do not keep fares at the desk, because they change by the minute. The flight page links to live search.';
    } else {
      out = ord(D).slice(0, 3).map(dealCard).concat(L.slice(0, 2).map(lmCard)).concat(luxList(1).map(sandalsCard)); say = 'Surprise: our biggest trips on file, two of the lowest last-minute rates and one luxury Sandals pick.';
    }
    out.push(agentCard()); return { say: say, html: out.join('') };
  }
  function ask(q) {
    q = String(q || '').toLowerCase();
    if (/how.*book|book.*how|next step|reserve/.test(q)) { return { say: 'Booking is simple. Pick a deal, press Book on the partner site, and finish on theirs: you get their confirmation number. Prefer a person? Ask an agent and they will send a quote.', trip: null }; }
    if (/commission|cost|fee|free|charge/.test(q)) { return { say: 'Using the desk costs you nothing. Some of our partner links may earn us a commission at no extra cost to you.', trip: null }; }
    var map = [[/prague|albania|tirana|okinawa|japan|puerto vallarta|cabo|pacific mexico|west(ern)? mexico|czech/, 'world'], [/premium|\$?[5-9],?000|\$?(10|20),?000|high.?end|big trip/, 'premium'], [/couple|luxur|splurge|sandals|butler|overwater|five.?star|romantic|honeymoon|anniversary|upscale|fancy/, 'luxury'], [/beach|cancun|resort|all.?inclusive|tropic|island|mexico|jamaica/, 'beach'], [/park|disney|universal|orlando|coaster|kids|family/, 'parks'], [/domestic|stateside|within the (us|states)|vegas|casino|city/, 'vegas'], [/cruise|ship|sail/, 'cruise'], [/flight|fly|air ?fare|plane|ticket/, 'flights'], [/cheap|last.?minute|deal|budget|sale|lowest/, 'last']];
    for (var i = 0; i < map.length; i++) { if (map[i][0].test(q)) { return { say: null, trip: map[i][1] }; } }
    return { say: 'I can help with beach trips, theme parks, Las Vegas, cruises, last-minute deals or flights. Tap one above, or ask an agent about something else.', trip: null };
  }
  /* ---- the animated front desk scene (same style as the lobby bar): canvas, speech bubble, choices ---- */
  var W = 800, H = 470, raf = 0, timers = [];
  function sceneCss() {
    if (document.getElementById('dks-css')) { return; } var s = document.createElement('style'); s.id = 'dks-css';
    s.textContent = '.dk{min-width:0;width:100%;max-width:860px;overflow-x:clip}.dks{contain:inline-size;width:100%;min-width:0;position:relative;max-width:960px;border:3px solid #1b1f33;background:#0c1a18;box-shadow:0 4px 0 #1b1f33;line-height:0}.dks canvas{width:100%;height:auto;display:block;touch-action:manipulation}' +
      '.dks-b{position:relative;left:auto;top:auto;width:46%;min-width:0;margin:10px 3% 10px auto;z-index:4;line-height:1.4;background:#fffdf6;color:#14161f;border:3px solid #1b1f33;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.5);overflow:visible}' +
      '.dks-b:before{content:"";position:absolute;left:calc(50% - 11px);top:-17px;border:11px solid transparent;border-bottom:17px solid #1b1f33;border-top:0}' +
      '.dks-bt{background:#16161d;color:#e8c766;font:700 10px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;display:flex;gap:8px;align-items:center}.dks-bt i{width:8px;height:8px;border-radius:50%;background:#35e06f;box-shadow:0 0 6px #35e06f}' +
      '.dks-bb{padding:6px 10px 8px;max-height:none;overflow:visible}.dks-who{font:700 10px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;color:#8e1b14;margin:0 0 2px}.dks-say{margin:0 0 7px;font:13px/1.4 Inter,system-ui,sans-serif;min-height:0}' +
      '.dks-card{border:2px solid #1b1f33;background:#f3ebd3;padding:5px 8px;margin:0 0 7px;font:600 11px/1.35 "IBM Plex Mono",monospace;box-shadow:3px 3px 0 #1b1f3333}.dks-card b{display:block;color:#8e1b14;font-size:9px;letter-spacing:.08em;text-transform:uppercase}.dks-card q{display:block;font-size:12px;font-weight:700;quotes:none;margin-top:2px}.dks-card span{display:block;color:#8e1b14;font-size:13px;margin-top:2px}' +
      '.dks-ch .btn.rs{background:#c8281f;color:#fff;border-color:#7a120d;letter-spacing:.04em;text-transform:uppercase}.dks-ch{display:flex;flex-wrap:wrap;gap:5px}.dks-ch .btn{min-height:30px;font-size:12px;padding:3px 9px;border-width:2px;box-shadow:none}' +
      '.dks{line-height:1.4}.dks-b:before{display:none}@media(min-width:701px){.dks-b{position:absolute;left:30%;right:1.5%;top:61%;bottom:2.5%;width:auto;margin:0;overflow:auto;border-width:3px;border-radius:10px;background:rgba(255,253,246,.97);box-shadow:0 4px 14px rgba(0,0,0,.55)}.dks-bb{padding:4px 10px 6px}.dks-say{margin:0 0 5px;font-size:12.5px;line-height:1.35}.dks-ch .btn{min-height:26px;font-size:11.5px;padding:2px 8px}}'+
      '.dks.spk .dks-b{background:rgba(8,16,20,.97)!important;color:#cfe9e0;border-color:#2c5a52!important;box-shadow:0 0 22px rgba(90,255,200,.25)}.dks.spk .dks-say{color:#d8efe8}.dks.spk .dks-who{color:#7fe3c6}.dks.spk .dks-bt{background:#0a1a1c;color:#7fe3c6}.dks.spk .dks-ch .btn{background:#12262a;color:#d8efe8;border-color:#2c5a52}.dks.spk .dks-card{background:#0f1f22;color:#d8efe8;border-color:#2c5a52}.dks.spk .dks-card b,.dks.spk .dks-card span{color:#7fe3c6}'+
      '@media(max-width:700px){.dks{line-height:1.4}.dks-b{width:auto;margin:0;border-radius:0;border-width:3px 0 0;box-shadow:none}.dks-b:before{display:none}}';
    document.head.appendChild(s);
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lg(c, x1, y1, x2, y2, st) { var g = c.createLinearGradient(x1, y1, x2, y2); st.forEach(function (a) { g.addColorStop(a[0], a[1]); }); return g; }
  function bg(dpr) {
    var cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.scale(dpr, dpr);
    var i, j, x, y;
    c.fillStyle = lg(c, 0, 0, 0, 330, [[0, '#1d3a35'], [.6, '#142a27'], [1, '#0c1a18']]); c.fillRect(0, 0, W, 330);
    for (x = 0; x < W; x += 40) { c.fillStyle = 'rgba(226,190,96,.09)'; c.fillRect(x, 20, 20, 300); c.fillStyle = 'rgba(226,190,96,.35)'; c.fillRect(x, 20, 1.5, 300); }
    c.fillStyle = lg(c, 0, 0, 0, 22, [[0, '#8a6a22'], [1, '#e8c766']]); c.fillRect(0, 0, W, 22); c.fillStyle = '#16161d'; c.fillRect(0, 22, W, 3);
    /* sunburst behind the desk clerk */
    c.strokeStyle = 'rgba(232,199,102,.55)'; c.lineWidth = 2; for (i = 0; i <= 22; i++) { var a = Math.PI + i * Math.PI / 22; c.beginPath(); c.moveTo(560 + Math.cos(a) * 70, 330 + Math.sin(a) * 70); c.lineTo(560 + Math.cos(a) * 300, 330 + Math.sin(a) * 300); c.stroke(); } [70, 130, 200, 300].forEach(function (r) { c.beginPath(); c.arc(560, 330, r, Math.PI, 0); c.stroke(); });
    /* key rack */
    c.fillStyle = lg(c, 0, 60, 0, 250, [[0, '#2a1a0c'], [1, '#150c05']]); c.fillRect(24, 56, 270, 196); c.strokeStyle = '#e2be60'; c.lineWidth = 3; c.strokeRect(24, 56, 270, 196);
    for (i = 0; i < 6; i++) { for (j = 0; j < 4; j++) { var kx = 34 + i * 43, ky = 66 + j * 46; c.fillStyle = '#0a0603'; c.fillRect(kx, ky, 38, 40); if ((i * 3 + j * 5) % 7 !== 0) { c.strokeStyle = '#e8c766'; c.lineWidth = 2; c.beginPath(); c.arc(kx + 19, ky + 12, 5, 0, 7); c.moveTo(kx + 19, ky + 17); c.lineTo(kx + 19, ky + 32); c.moveTo(kx + 19, ky + 27); c.lineTo(kx + 25, ky + 27); c.stroke(); c.fillStyle = '#7a1f3c'; c.fillRect(kx + 12, ky + 33, 14, 5); } } }
    c.fillStyle = '#16161d'; rr(c, 80, 20, 160, 30, 5); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#f6dfa0'; c.font = '700 18px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('RECEPTION', 160, 42); c.textAlign = 'left';
    /* floor: ivory and black diamonds */
    c.fillStyle = '#e9e1cf'; c.fillRect(0, 330, W, H - 330); var R = 7, ys = []; for (j = 0; j <= R; j++) { ys.push(330 + Math.pow(j / R, 1.6) * (H - 330)); }
    function xa(i2, yy) { var k = .45 + (yy - 330) / (H - 330) * 1.2; return 400 + (i2 * 50 - 400) * k; }
    for (j = 0; j < R; j++) { for (i = -10; i < 26; i++) { if ((i + j) % 2) { c.fillStyle = 'rgba(14,14,20,.7)'; c.beginPath(); c.moveTo(xa(i, ys[j]), ys[j]); c.lineTo(xa(i + 1, ys[j]), ys[j]); c.lineTo(xa(i + 1, ys[j + 1]), ys[j + 1]); c.lineTo(xa(i, ys[j + 1]), ys[j + 1]); c.closePath(); c.fill(); } } }
    /* art deco wall art: two travel posters, a gold arch window, sconces */
    function poster(px, py, pw, ph, kind) {
      c.fillStyle = '#e2be60'; c.fillRect(px - 6, py - 6, pw + 12, ph + 12); c.fillStyle = '#16161d'; c.fillRect(px - 3, py - 3, pw + 6, ph + 6);
      c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
      if (kind === 'sun') { c.fillStyle = lg(c, 0, py, 0, py + ph, [[0, '#0e5a4a'], [1, '#07302a']]); c.fillRect(px, py, pw, ph); c.fillStyle = '#e8c766'; c.beginPath(); c.arc(px + pw / 2, py + ph * .62, pw * .3, Math.PI, 0); c.fill(); c.strokeStyle = '#e8c766'; c.lineWidth = 2; for (var r = 0; r < 11; r++) { var aa = Math.PI + r * Math.PI / 10; c.beginPath(); c.moveTo(px + pw / 2 + Math.cos(aa) * pw * .34, py + ph * .62 + Math.sin(aa) * pw * .34); c.lineTo(px + pw / 2 + Math.cos(aa) * pw * .62, py + ph * .62 + Math.sin(aa) * pw * .62); c.stroke(); } c.fillStyle = '#16161d'; c.fillRect(px, py + ph * .62, pw, ph * .38); c.fillStyle = '#e8c766'; for (var w = 0; w < 4; w++) { c.fillRect(px, py + ph * .66 + w * 8, pw, 2); } c.fillStyle = '#f6efe0'; c.font = '700 10px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('SANDALS', px + pw / 2, py + ph - 8); c.textAlign = 'left'; }
      else { c.fillStyle = lg(c, 0, py, 0, py + ph, [[0, '#23406e'], [1, '#0f1d38']]); c.fillRect(px, py, pw, ph); c.fillStyle = '#f6efe0'; c.beginPath(); c.moveTo(px + 10, py + ph * .62); c.lineTo(px + pw - 10, py + ph * .62); c.lineTo(px + pw - 22, py + ph * .76); c.lineTo(px + 22, py + ph * .76); c.closePath(); c.fill(); c.fillRect(px + 24, py + ph * .5, pw - 48, ph * .12); c.fillStyle = '#c0392b'; c.fillRect(px + pw * .38, py + ph * .3, 9, ph * .2); c.fillRect(px + pw * .58, py + ph * .34, 9, ph * .16); c.fillStyle = '#e8c766'; for (var z = 0; z < 5; z++) { c.beginPath(); c.moveTo(px, py + ph * .8 + z * 6); c.quadraticCurveTo(px + pw / 2, py + ph * .74 + z * 6, px + pw, py + ph * .8 + z * 6); c.lineWidth = 2; c.strokeStyle = '#e8c766'; c.stroke(); } c.fillStyle = '#f6efe0'; c.font = '700 10px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('NCL CRUISES', px + pw / 2, py + 16); c.textAlign = 'left'; }
      c.restore();
    }
    poster(318, 62, 86, 128, 'sun'); poster(426, 62, 86, 128, 'ship');
    [[306, 122], [524, 122], [640, 122]].forEach(function (p) { var gl = c.createRadialGradient(p[0], p[1], 2, p[0], p[1], 46); gl.addColorStop(0, 'rgba(255,230,160,.45)'); gl.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = gl; c.beginPath(); c.arc(p[0], p[1], 46, 0, 7); c.fill(); c.fillStyle = '#e2be60'; c.beginPath(); c.moveTo(p[0] - 8, p[1] - 14); c.lineTo(p[0] + 8, p[1] - 14); c.lineTo(p[0] + 14, p[1] + 10); c.lineTo(p[0] - 14, p[1] + 10); c.closePath(); c.fill(); c.fillStyle = '#f6dfa0'; c.beginPath(); c.moveTo(p[0] - 5, p[1] - 10); c.lineTo(p[0] + 5, p[1] - 10); c.lineTo(p[0] + 9, p[1] + 6); c.lineTo(p[0] - 9, p[1] + 6); c.closePath(); c.fill(); });
    /* gold arch window with a skyline at dusk */
    c.fillStyle = '#e2be60'; c.beginPath(); c.moveTo(668, 232); c.lineTo(668, 122); c.arc(719, 122, 51, Math.PI, 0); c.lineTo(770, 232); c.closePath(); c.fill(); c.fillStyle = lg(c, 0, 80, 0, 232, [[0, '#2a1a4a'], [.7, '#d9763a'], [1, '#f2c36a']]); c.beginPath(); c.moveTo(676, 232); c.lineTo(676, 122); c.arc(719, 122, 43, Math.PI, 0); c.lineTo(762, 232); c.closePath(); c.fill();
    c.fillStyle = '#0c0f1c'; [[684, 170, 14], [702, 150, 12], [718, 130, 12], [734, 158, 14], [750, 176, 12]].forEach(function (b) { c.fillRect(b[0], b[1], b[2], 232 - b[1]); c.fillRect(b[0] + 3, b[1] - 8, b[2] - 6, 8); });
    /* ceiling pendant */
    c.strokeStyle = '#3a2a14'; c.lineWidth = 2; c.beginPath(); c.moveTo(500, 25); c.lineTo(500, 38); c.stroke(); c.fillStyle = lg(c, 470, 0, 530, 0, [[0, '#e0b25a'], [1, '#8a6a22']]); c.beginPath(); c.moveTo(488, 38); c.lineTo(512, 38); c.lineTo(528, 56); c.lineTo(472, 56); c.closePath(); c.fill();
    /* ---- depth pass: this is what makes the room read as 3D rather than flat ---- */
    function castShadow(x0, y0, w0, h0, ox, oy, blur, alpha) { c.save(); c.shadowColor = 'rgba(0,0,0,' + alpha + ')'; c.shadowBlur = blur * dpr; c.shadowOffsetX = ox * dpr; c.shadowOffsetY = oy * dpr; c.drawImage(cv, x0 * dpr, y0 * dpr, w0 * dpr, h0 * dpr, x0, y0, w0, h0); c.restore(); }
    /* cubbies: dark inner top and left walls, a lit lower lip, so each hole is really recessed */
    for (i = 0; i < 6; i++) { for (j = 0; j < 4; j++) { var qx = 34 + i * 43, qy = 66 + j * 46; var gt = c.createLinearGradient(0, qy, 0, qy + 14); gt.addColorStop(0, 'rgba(0,0,0,.7)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gt; c.fillRect(qx, qy, 38, 14); var gl2 = c.createLinearGradient(qx, 0, qx + 10, 0); gl2.addColorStop(0, 'rgba(0,0,0,.6)'); gl2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl2; c.fillRect(qx, qy, 10, 40); c.fillStyle = 'rgba(255,214,140,.22)'; c.fillRect(qx, qy + 39, 38, 1.5); c.fillStyle = 'rgba(255,214,140,.10)'; c.fillRect(qx + 37, qy, 1.5, 40); } }
    var rgI = c.createLinearGradient(24, 0, 44, 0); rgI.addColorStop(0, 'rgba(0,0,0,.55)'); rgI.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rgI; c.fillRect(24, 56, 20, 196); var rgT = c.createLinearGradient(0, 56, 0, 76); rgT.addColorStop(0, 'rgba(0,0,0,.5)'); rgT.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rgT; c.fillRect(24, 56, 270, 20);
    c.strokeStyle = 'rgba(255,240,190,.55)'; c.lineWidth = 1; c.strokeRect(25.5, 57.5, 267, 193);
    /* things standing off the wall throw shadows down and to the right, away from the sconces */
    castShadow(20, 52, 278, 204, 9, 8, 12, .55); castShadow(312, 56, 98, 140, 8, 7, 10, .5); castShadow(420, 56, 98, 140, 8, 7, 10, .5); castShadow(78, 18, 164, 34, 5, 6, 8, .5);
    /* glass glare across the framed posters */
    [[318, 62], [426, 62]].forEach(function (p) { c.save(); c.beginPath(); c.rect(p[0], p[1], 86, 128); c.clip(); var gg = c.createLinearGradient(p[0], p[1], p[0] + 86, p[1] + 128); gg.addColorStop(0, 'rgba(255,255,255,.22)'); gg.addColorStop(.35, 'rgba(255,255,255,.05)'); gg.addColorStop(.5, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = gg; c.fillRect(p[0], p[1], 86, 128); c.restore(); c.strokeStyle = 'rgba(255,245,200,.6)'; c.lineWidth = 1; c.strokeRect(p[0] - 5.5, p[1] - 5.5, 97, 139); c.strokeStyle = 'rgba(0,0,0,.5)'; c.strokeRect(p[0] - 2.5, p[1] - 2.5, 91, 133); });
    /* sconce light: warm pools fanning up and down the wall, the wall falling to shadow between lamps */
    c.save(); c.globalCompositeOperation = 'lighter'; [[306, 122], [524, 122], [640, 122]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.scale(.7, 1.5); var cg2 = c.createRadialGradient(0, 0, 4, 0, 0, 90); cg2.addColorStop(0, 'rgba(255,214,140,.30)'); cg2.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = cg2; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill(); c.restore(); }); c.restore();
    var cr = c.createLinearGradient(0, 25, 0, 100); cr.addColorStop(0, 'rgba(0,0,0,.6)'); cr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = cr; c.fillRect(0, 25, W, 75);
    var bw = c.createLinearGradient(0, 220, 0, 330); bw.addColorStop(0, 'rgba(0,0,0,0)'); bw.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = bw; c.fillRect(0, 220, W, 110);
    var sd = c.createLinearGradient(0, 0, W, 0); sd.addColorStop(0, 'rgba(0,0,0,.45)'); sd.addColorStop(.12, 'rgba(0,0,0,0)'); sd.addColorStop(.88, 'rgba(0,0,0,0)'); sd.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = sd; c.fillRect(0, 22, W, 308);
    /* polished floor: a glossy sheen fading with distance, and the counter's long shadow lying across it */
    var fl = c.createLinearGradient(0, 330, 0, H); fl.addColorStop(0, 'rgba(255,255,255,.0)'); fl.addColorStop(.5, 'rgba(255,255,255,.10)'); fl.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = fl; c.fillRect(0, 330, W, H - 330);
    c.fillStyle = '#16161d'; rr(c, 80, 20, 160, 30, 5); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#f6dfa0'; c.font = '700 18px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.shadowColor = 'rgba(255,200,110,.7)'; c.shadowBlur = 6; c.fillText('RECEPTION', 160, 42); c.shadowBlur = 0; c.textAlign = 'left';
    /* dimmer room lighting for the front-desk scene */
    c.fillStyle = 'rgba(4,3,8,.42)'; c.fillRect(0, 0, W, H);
    return cv;
  }
  var LOOK = { skin: '#e8b890', hair: '#4a2a18', hs: 'bun', top: '#f3ebd3', bot: '#222', pearls: 1, band: 1, face: 1 };
  var WALK = [{ skin: '#8a5a3a', hair: '#1a110c', hs: 'cloche', hat: '#0e5a4a', top: '#7a1f3c', dress: 1, pearls: 1, arm: 'down' }, { skin: '#e8b890', hair: '#2a1d14', hs: 'fedora', hat: '#16161d', top: '#23406e', bot: '#15151b', bow: 1, arm: 'down' }, { skin: '#c88a5c', hair: '#111', hs: 'short', top: '#a8842c', bot: '#15151b', bow: 1, arm: 'phone' }];
  function html() {
    return '<section class="dk"><a class="crumb" href="#lobby">&larr; Back to the lobby</a><h1>The front desk</h1><p class="sub">Marisol runs reception. Tap her, the brass bell, the globe (a surprise trip abroad), the rabbit key, the mystery book or the brochure rack, or just answer her questions. Everything she shows comes from the deals on this site.</p>' +
      '<div class="dks"><canvas class="dks-cv" aria-label="The art deco reception desk. Marisol stands behind a marble counter with a brass bell, a globe and a brochure rack. A wall of room keys hangs behind her and a white rabbit key."></canvas>' +
      '<div class="dks-b" hidden aria-live="polite"><div class="dks-bt"><i></i>Front desk</div><div class="dks-bb"><p class="dks-who">Marisol</p><p class="dks-say"></p><div class="dks-card" hidden></div><div class="dks-ch"></div></div></div></div>' +
      '<form class="dk-ask" role="search"><label class="sr" for="dk-q">Ask the front desk</label><input id="dk-q" type="text" maxlength="120" placeholder="Or type: how do I book? cheap Vegas? Disney with kids?" autocomplete="off"><button class="btn" type="submit">Ask</button></form>' +
      '<div class="dk-out" aria-live="polite"></div>' +
      '<p class="dk-fine">Prices come from our partner sites and were last checked ' + esc((root.DEALS_META || {}).asOf || 'recently') + '. They change, so confirm before you book. Partner links may earn us a commission at no extra cost to you. <a href="#shop">Browse the whole Shop</a></p></section>';
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } timers.forEach(clearTimeout); timers = []; }
  function mount(k, el, arg) {
    stop(); if (k !== 'desk') { return; } css(); sceneCss();
    var sec = el.querySelector('.dk'), cv = el.querySelector('.dks-cv'); if (!sec || !cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var BG = bg(dpr), bub = el.querySelector('.dks-b'), say = el.querySelector('.dks-say'), card = el.querySelector('.dks-card'), ch = el.querySelector('.dks-ch'), out = el.querySelector('.dk-out');
    var calm = !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches), P = root.Lobby && Lobby.person, T = 0, last = 0, spk = 0, spkT = 0, cz = 1, MR = null, talking = false, typing = 0, bell = 0, marWalk = null, nervUntil = 0, hover = '', gest = 0, trip = null, bud = 'any';
    function T2(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
    function addBtn(h, go, alt, href, cls) { var b; if (href) { b = document.createElement('a'); b.href = href; b.target = '_blank'; b.rel = 'noopener sponsored'; b.className = 'btn'; } else { b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (alt ? ' alt' : '') + (cls ? ' ' + cls : ''); b.addEventListener('click', go); } b.innerHTML = h; ch.appendChild(b); }
    var mbub = null;
    function mSay(t) { var s = String(t || '').replace(/<[^>]*>/g, ''), m = s.match(/^.{12,110}?[.!?](\s|$)/); s = (m ? m[0] : s.slice(0, 100)).trim(); if (s) { mbub = { t: s, life: 6 }; } }
    function line(text, choices, cardH) {
      mSay(text);
      bub.hidden = false; clearInterval(typing); card.hidden = !cardH; card.innerHTML = cardH || ''; ch.innerHTML = ''; say.textContent = ''; talking = true; gest = 2.4;
      var i = 0, done = function () { clearInterval(typing); talking = false; say.textContent = text; (choices || []).forEach(function (x) { addBtn(x.html || esc(x.t), x.go, x.alt, x.href, x.cls); }); var f = ch.querySelector('button,a'); if (f && f.focus) { f.focus({ preventScroll: true }); } };
      if (calm) { done(); return; } typing = setInterval(function () { i += 2; say.textContent = text.slice(0, i); if (i >= text.length) { done(); } }, 16);
      say.onclick = function () { if (i < text.length) { i = text.length; done(); } };
    }
    function tripChoices() { return TRIPS.map(function (t) { return { t: t[1], go: function () { pick(t[0]); } }; }); }
    function journalMystery() {
      var T = root.TRAVEL || [], nx = null; T.forEach(function (l) { if (!nx && l.status !== 'done') { nx = l; } });
      line('Oh, that old book. It is not our guest book at all. It appeared one morning and nobody will say who writes in it. Every few days a new line shows up in ink that is still wet, tracing one traveler along their journey. Would you like to read it?', [{ t: 'Read the travel journal', go: function () { location.hash = '#travel-journal'; } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }]);
    }
    /* the wall clock: "it is time to fly". Flight-inclusive deals from the partner data; click again for another, or go back. */
    var TIFLY = 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO';
    function flightList() {
      /* budget fares first (cheapest to most expensive); the old package list is only a fallback when no fares are on file */
      var seen = {}, out = (window.FLIGHT_DEALS || []).slice().sort(function (a, b) { return a.price - b.price; }).filter(function (f) { var r = f.region || f.to; if (seen[r]) { return false; } seen[r] = 1; return true; }).slice(0, 7).map(function (f) { return { reg: f.region || '', t: f.from + ' to ' + f.to, price: '$' + f.price + ' ' + f.trip, sub: f.date + (f.airline ? ' on ' + f.airline : ''), u: f.u, src: f.src + ', ' + f.checked, fare: 1, from: f.from, src2: f.src }; });
      if (out.length) { return out; }
      deals().forEach(function (d) { if (/flights? (included|and)|and round-trip flights|with flights|flight from/i.test(d.title + ' ' + d.per + ' ' + d.place) && !/flights? (not|and tickets not) shown|hotel only/i.test(d.title + ' ' + d.place)) { out.push({ t: d.title, price: money(d.price) + ' for two', sub: d.per, u: d.url, src: d.seen }); } });
      lm().forEach(function (d) { if (/with flights|flights included/i.test(d.title) && !/not shown/i.test(d.title)) { out.push({ t: d.title, price: money(d.totalPP) + ' per person', sub: d.nights + ' nights, ' + d.departs, u: d.url, src: d.seen }); } });
      return out;
    }
    var fShuf = 0;
    function fCard(d, n, tot) { return '<article class="dk-c"><span class="k">' + (d.reg ? esc(d.reg.toUpperCase()) + ': ' : '') + 'BUDGET FLIGHT ' + n + ' OF ' + tot + '</span><h3>' + esc(d.t) + '</h3><div class="dk-tot"><b>Fare:</b> ' + esc(d.price) + '<br>' + esc(d.sub) + '<br><small>Seen on ' + esc(d.src) + '. Fares change fast and may be gone by the time you book, so confirm on the partner page. Taxes and bag fees can add to the price.</small></div><p><a class="btn" href="' + TIFLY + '" target="_blank" rel="noopener sponsored">Search this trip (Travel Impressions)</a> <a class="btn alt" href="' + esc(d.u) + '" target="_blank" rel="noopener">See this fare on ' + esc(d.src2) + '</a></p></article>'; }
    /* the clock shows EVERY budget fare on the board at once (one per region), cheapest first; Reshuffle rotates the order */
    function flightsAll() {
      var F = flightList(); if (!F.length || !F[0].fare) { return false; }
      backFn = null; var n = F.length, order = F.map(function (f, k) { return k; });
      if (fShuf) { var x = fShuf * 9301 + 49297; for (var k = order.length - 1; k > 0; k--) { x = (x * 9301 + 49297) % 233280; var j = Math.floor(x / 233280 * (k + 1)), t = order[k]; order[k] = order[j]; order[j] = t; } }
      out.innerHTML = order.map(function (k, p) { return fCard(F[k], k + 1, n); }).join('') + linkCard('Search flights yourself', 'Our flight desk links to live search with our Travel Impressions partner.', '#flights', 'Go to Flights') + agentCard();
      var ch = []; order.forEach(function (k) { ch.push({ html: esc(shortT(F[k].t.replace(/^.* to /, ''))) + ' ' + esc(F[k].price.split(' ')[0]) + ' &#8599;', href: F[k].u }); });
      ch.push({ t: 'See all of them below', alt: 1, go: function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); } });
      ch.push({ t: 'Reshuffle', cls: 'rs', go: function () { fShuf++; flightsAll(); T2(function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); }, 900); } });
      ch.push({ t: 'Search flights', href: TIFLY }); ch.push({ t: 'Ask an agent', alt: 1, go: function () { location.hash = '#agent'; } }); ch.push({ t: 'Back to trips', alt: 1, go: function () { intro(false); } });
      line('The clock chimes: time to fly. ' + n + ' budget fares on the board, one for each region, cheapest first. Tap one to see it, or Reshuffle for a new order.', ch, '<b>Cheapest fare</b><q>' + esc(F[0].t) + '</q><span>' + esc(F[0].price) + '</span>');
      T2(function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }, 1400);
      return true;
    }
    /* each click on the clock puts the NEXT budget fare in Marisol's own box, cheapest first, wrapping round */
    var cfi = -1;
    function clockFlight(back) {
      var F = flightList(); if (!F.length || !F[0].fare) { return false; }
      backFn = null; cfi = (cfi + (back ? -1 : 1) + F.length) % F.length; var d = F[cfi], n = F.length;
      out.innerHTML = '';
      var ch = [{ html: 'See this fare on ' + esc(d.src2) + ' &#8599;', href: d.u }, { html: 'Search this trip (Travel Impressions) &#8599;', href: TIFLY }, { t: 'Next flight', cls: 'rs', go: function () { clockFlight(); } }, { t: 'See all ' + n, alt: 1, go: function () { flightsAll(); } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }];
      line('Flight ' + (cfi + 1) + ' of ' + n + ': ' + d.t.replace(/\s*\([A-Z]{3}\)/g, '') + ', ' + d.price + '. Tap the clock again for the next one.', ch, '<b>' + esc((d.reg || 'Budget flight').toUpperCase()) + ' · ' + (cfi + 1) + ' OF ' + n + '</b><q>' + esc(d.t) + '</q><span>' + esc(d.price) + ' · ' + esc(d.sub) + '</span><small style="display:block;font-weight:400;line-height:1.3;margin-top:3px">Seen on ' + esc(d.src) + '. Fares change fast, so confirm on the partner page.</small>');
      return true;
    }
    function flightDeal(idx) {
      if (typeof idx !== 'number' && clockFlight()) { return; }
      var F = flightList(); if (!F.length) { line('I do not have a flight deal on the board right now. Our flight page links to live search.', [{ t: 'Go to Flights', href: '#flights' }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }]); return; }
      var i; if (typeof idx === 'number') { i = idx; } else { if (lastF >= 0) { fHist.push(lastF); } if (F[0].fare) { i = 0; lastF = -1; fHist = []; } else if (F.length === 1) { i = 0; } else { do { i = Math.floor(Math.random() * F.length); } while (i === lastF); } }
      lastF = i; backFn = flightBack; var d = F[i];
      if (d.fare) { out.innerHTML = '<article class="dk-c"><span class="k">' + (d.reg ? esc(d.reg.toUpperCase()) + ': ' : '') + 'BUDGET FLIGHT ' + (i + 1) + ' OF ' + F.length + '</span><h3>' + esc(d.t) + '</h3><div class="dk-tot"><b>Fare:</b> ' + esc(d.price) + '<br>' + esc(d.sub) + '<br><small>Seen on ' + esc(d.src) + '. Fares change fast and may be gone by the time you book, so confirm on the partner page. Taxes and bag fees can add to the price.</small></div><p><a class="btn" href="' + TIFLY + '" target="_blank" rel="noopener sponsored">Search this trip (Travel Impressions)</a> <a class="btn alt" href="' + esc(d.u) + '" target="_blank" rel="noopener">See this fare on ' + esc(d.src2) + '</a></p></article>'; line('The cheapest flight on the board: ' + d.price + ', ' + d.t + '. Tap the clock or Next for the next cheapest, or type "go back".', [{ t: 'Next cheapest', go: function () { flightDeal((i + 1) % F.length); } }, { t: 'Go back', alt: 1, go: flightBack }, { t: 'Search flights', href: TIFLY }, { t: 'Ask an agent', go: function () { location.hash = '#agent'; } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }], '<b>BUDGET FLIGHT</b><q>' + esc(d.t) + '</q>'); return; }
      out.innerHTML = '<article class="dk-c"><span class="k">FLIGHT DEAL</span><h3>' + esc(d.t) + '</h3><div class="dk-tot"><b>Price:</b> ' + esc(d.price) + '<br>' + esc(d.sub || '') + '<br><small>Flights are part of this package. The departure city and dates can change, so confirm on the partner page. Seen ' + esc(String(d.src || '').replace(/^[^,]*,\s*/, '') || 'recently') + '. An agent can confirm the total for 4.</small></div><p><a class="btn" href="' + esc(d.u) + '" target="_blank" rel="noopener sponsored">See this deal</a></p></article>';
      line('The clock chimes: time to fly. Here is a flight deal, ' + d.price + '. Tap the clock again for a new one, or type "go back" for the last one.', [{ t: 'Next flight deal', go: function () { flightDeal(); } }, { t: 'Go back', alt: 1, go: flightBack }, { t: 'See the deal', href: d.u }, { t: 'Ask an agent', go: function () { DealRequest.open({ title: d.t, place: d.sub || '', price: d.price, source: d.src2 || d.src || 'Flight deal', url: d.u, discussed: 'Marisol showed this flight deal: ' + d.t + ', ' + d.price + '.' }); } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }], '<b>FLIGHT DEAL</b><q>' + esc(d.t) + '</q>');
    }
    function flightBack() { if (fHist.length) { flightDeal(fHist.pop()); } else { backFn = null; intro(false); } }
    var lastW = -1;
    var wHist = [], backFn = null, fHist = [], lastF = -1;
    function worldBack() { if (wHist.length) { worldTrip(wHist.pop(), true); } else { backFn = null; intro(false); } }
    function worldTrip(idx, isBack) {
      var i; if (typeof idx === 'number') { i = idx; } else { if (lastW >= 0) { wHist.push(lastW); } do { i = Math.floor(Math.random() * WORLD.length); } while (i === lastW && WORLD.length > 1); } lastW = i; backFn = worldBack; var w = WORLD[i];
      out.innerHTML = '<article class="dk-c"><span class="k">' + esc(w.k) + '</span><h3>' + esc(w.t) + '</h3><p><b>Where:</b> ' + esc(w.p) + '</p><p>' + esc(w.m) + '</p><p><b>Best time:</b> ' + esc(w.b) + '</p>' + (w.deal ? dealBlock(w.deal, 'The deal') + (w.alt ? dealBlock(w.alt, 'Also found, from an outside operator') : '') : '') + (w.links || []).map(function (l) { return '<p><a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' &#8599;</a></p>'; }).join('') + '<a class="btn" href="#agent">Ask an agent about this trip</a> <a class="btn alt" href="#flights">Flights</a></article>';
      line('I spun the globe and it landed on ' + w.p + ': ' + w.t + '.' + (w.deal ? ' Here is an offer I found: ' + w.deal.price + '.' : '') + ' Each spin shows a new place. Type or tap "go back" to see the last one.', [{ t: 'Spin again', go: function () { worldTrip(); } }, { t: 'Go back', alt: 1, go: worldBack }, { t: 'See the deal', href: (w.deal && w.deal.u) || '#agent' }, { t: 'Ask an agent about this', go: function () { DealRequest.open({ title: w.t, place: w.p, price: w.deal ? w.deal.price : '', blurb: w.m, source: w.deal ? w.deal.n : 'Marisol, world trips', url: (w.deal && w.deal.u) || '', discussed: 'Marisol described ' + w.t + ' in ' + w.p + (w.deal ? ' and an offer at ' + w.deal.price : '') + '. ' + (w.m || '') }); } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }], '<b>' + esc(w.k) + '</b><q>' + esc(w.t) + '</q>');
    }
    function enterSpooky() { spkT = 1; var b = cv.parentNode; if (b && b.classList) { b.classList.add('spk'); } }
    function exitSpooky() { spkT = 0; var b = cv.parentNode; if (b && b.classList) { b.classList.remove('spk'); } }
    function intro(first) { exitSpooky(); backFn = null; out.innerHTML = ''; line(first ? 'Welcome in! I am Marisol. I can help you plan and book a trip using the live deals on this site. What are you dreaming about?' : 'Of course. What kind of trip is it?', first ? [{ t: 'Describe what I want', go: function () { line('Tell me in your own words: where you want to go, when, who is coming and what matters most. Type it in the box below and I will find a match.', tripChoices()); var q = document.getElementById('dk-q'); if (q) { q.focus(); } } }].concat(tripChoices()) : tripChoices()); }
    function topCard(html) {
      var d = document.createElement('div'); d.innerHTML = html; var a = d.querySelector('.dk-c a[target=_blank]'); if (!a) { return null; }
      var cd = a.closest('.dk-c'); return { title: (cd.querySelector('h3') || {}).textContent || '', price: (cd.querySelector('.dk-pr') || {}).textContent || '', href: a.getAttribute('href') };
    }
    function cards(html) {
      var dv = document.createElement('div'); dv.innerHTML = html;
      return [].slice.call(dv.querySelectorAll('.dk-c')).map(function (cd) { var a = cd.querySelector('a[target=_blank]'); return a ? { title: (cd.querySelector('h3') || {}).textContent || '', price: ((cd.querySelector('.dk-pr') || {}).textContent || '').split(' per ')[0].trim(), href: a.getAttribute('href') } : null; }).filter(Boolean);
    }
    function shortT(t) { t = String(t).replace(/:.*$/, '').replace(/\s*\(.*$/, ''); return t.length > 34 ? t.slice(0, 32) + '…' : t; }
    var shuf = 0;
    /* reshuffle: reorder the deal cards (a different top pick and a different first three) while the plain link cards stay at the bottom */
    function reshuffle(html, seed) {
      var dv = document.createElement('div'), arts, deal, rest, x; dv.innerHTML = html; arts = [].slice.call(dv.querySelectorAll(':scope > .dk-c')), deal = arts.filter(function (a) { return a.querySelector('.k'); }); rest = arts.filter(function (a) { return !a.querySelector('.k'); }); x = seed * 9301 + 49297;
      function rnd() { x = (x * 9301 + 49297) % 233280; return x / 233280; }
      for (var i = deal.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = deal[i]; deal[i] = deal[j]; deal[j] = t; }
      return deal.concat(rest).map(function (a) { return a.outerHTML; }).join('');
    }
    function show() {
      var r = answer(trip, bud); if (shuf) { r.html = reshuffle(r.html, shuf); } var cs = cards(r.html), tp = cs[0]; out.innerHTML = r.html;
      var ch2 = []; cs.slice(0, 3).forEach(function (x) { ch2.push({ html: esc(shortT(x.title)) + ' ' + esc(x.price) + ' &#8599;', href: x.href }); });
      ch2.push({ t: 'See all of them below', alt: 1, go: function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); } });
      if (trip !== 'luxury' && trip !== 'flights' && trip !== 'rabbit' && trip !== 'world') { BUDGETS.forEach(function (b) { if (b[0] !== bud) { var n = cards(answer(trip, b[0]).html).length; ch2.push({ html: esc(b[1]) + ' (' + n + ' deal' + (n === 1 ? '' : 's') + ')', alt: 1, go: function () { bud = b[0]; show(); T2(function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); }, 900); } }); } }); }
      ch2.push({ t: trip === 'rabbit' ? 'Search for another trip' : 'Another kind of trip', alt: 1, go: function () { intro(false); } }); ch2.push({ t: 'Reshuffle', cls: 'rs', go: function () { shuf++; show(); T2(function () { out.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); }, 900); } }); ch2.push({ t: 'Ask an agent instead', alt: 1, go: function () { location.hash = '#agent'; } });
      var lab = (BUDGETS.filter(function (b) { return b[0] === bud; })[0] || [0, 'Any price'])[1];
      line(r.say + (cs.length ? ' ' + cs.length + (cs.length === 1 ? ' deal' : ' deals') + ' at ' + lab.toLowerCase() + '. Tap one to book:' : ' Nothing is on file at ' + lab.toLowerCase() + ' today.'), ch2, tp ? '<b>Top pick</b><q>' + esc(tp.title) + '</q><span>' + esc(tp.price) + '</span>' : null);
    }

    /* the match quiz: Marisol asks which kind of trip suits the client, then asks that kind's own quiz questions and names the best option */
    var mqLead = '';
    var VQ = [
      { q: 'It is four in the afternoon on your dream trip. Where are you?', a: [
        { t: 'Stretched out by the ocean while a drink finds me', pts: { land: 3, ai: 2, beach: 3, relax: 2, calm: 2, resort: 1 } },
        { t: 'Perched at a swim-up bar, feet in the water', pts: { land: 2, ai: 3, pool: 3, lively: 2, party: 1, resort: 1 } },
        { t: 'On a deck, watching the horizon slide by', pts: { cruise: 3, relax: 2, adult: 1 } },
        { t: 'On the porch of a place that is all ours', pts: { vrbo: 3, privacy: 3, kitchen: 1, nature: 1 } },
        { t: 'Wandering a city I have never seen', pts: { land: 1, hb: 2, walk: 3, boutique: 1, unique: 1, adventure: 1 } }] },
      { q: 'Which dinner sounds like yours?', a: [
        { t: 'A table by the water, someone else chose the wine', pts: { land: 2, ai: 2, dining: 3, luxury: 2, intimate: 2 } },
        { t: 'A little of everything, whenever I get hungry', pts: { cruise: 2, ai: 1, value: 2, dining: 1, family: 1 } },
        { t: 'We all cook together and eat too late', pts: { vrbo: 3, kitchen: 3, group: 2 } },
        { t: 'Street food, standing up, tell me nothing about it', pts: { hb: 2, adventure: 2, value: 1, walk: 2, air: 1 } }] },
      { q: 'Pick a morning.', a: [
        { t: 'Sleep late. Breakfast comes to me.', pts: { relax: 3, luxury: 2, intimate: 2, calm: 2, ai: 1 } },
        { t: 'Up at dawn to paddle, hike or snorkel', pts: { adventure: 3, nature: 3, thrill: 1, wellness: 1 } },
        { t: 'A cannonball into the pool, kids shrieking', pts: { family: 3, pool: 3, group: 1, lively: 1 } },
        { t: 'Strong coffee, a market, nowhere to be', pts: { walk: 3, boutique: 2, unique: 2, hb: 1 } }] },
      { q: 'How do you feel about unpacking?', a: [
        { t: 'Once. Then never again.', pts: { cruise: 2, ai: 2, land: 1, vrbo: 1, relax: 1 } },
        { t: 'Happy to hop around. Pack light.', pts: { hb: 2, adventure: 2, air: 2, walk: 1, network: 1 } },
        { t: 'I will unpack, spread out and stay a while', pts: { vrbo: 3, kitchen: 1, group: 1 } },
        { t: 'The place is sorted. I only need to get there.', pts: { air: 5 } }] },
      { q: 'What does the evening look like?', a: [
        { t: 'A show, music, dancing till late', pts: { cruise: 3, shows: 3, party: 3, lively: 3 } },
        { t: 'A fire pit and more stars than I can count', pts: { vrbo: 2, nature: 3, privacy: 3, calm: 2 } },
        { t: 'Rooftop cocktails somewhere stylish', pts: { hb: 2, land: 1, luxury: 2, boutique: 3, unique: 1 } },
        { t: 'Candles, quiet, and early to bed', pts: { land: 2, ai: 2, calm: 3, intimate: 3, wellness: 2 } }] },
      { q: 'Who is coming along?', a: [
        { t: 'Just the two of us', pts: { adult: 3, intimate: 3, privacy: 2, luxury: 1 } },
        { t: 'The whole family, kids included', pts: { family: 3, group: 2, pool: 1, kitchen: 1 } },
        { t: 'Friends. Plenty of them.', pts: { party: 3, group: 3, lively: 2, value: 1 } },
        { t: 'Just me, thank you', pts: { adult: 2, adventure: 1, business: 1, boutique: 1 } }] },
      { q: 'And how would you like to pay?', a: [
        { t: 'One price up front, everything covered', pts: { ai: 3, cruise: 2, value: 1 } },
        { t: 'Splurge once, then never think about money', pts: { luxury: 3, ai: 2, land: 1 } },
        { t: 'Pay for what I use, keep it flexible', pts: { hb: 2, vrbo: 1, value: 2, network: 1 } }] }
    ];
    /* four different openers for "Let us skip the brochure talk": one is picked each time (never the same one twice in a row) */
    var OPENERS = [VQ[0],
      { q: 'You have just arrived, bags down, door shut behind you. What do you do first?', a: [
        { t: 'Kick off my shoes and step onto a balcony over the water', pts: { land: 3, ai: 2, beach: 3, relax: 2, calm: 2, resort: 1 } },
        { t: 'Change and head straight for the pool and the bar', pts: { land: 2, ai: 3, pool: 3, lively: 2, party: 1, resort: 1 } },
        { t: 'Find the top deck to watch us pull away from the dock', pts: { cruise: 3, relax: 2, adult: 1 } },
        { t: 'Open every door and the fridge. Our place, our rules', pts: { vrbo: 3, privacy: 3, kitchen: 1, nature: 1 } },
        { t: 'Leave the bags and go see what is down the street', pts: { land: 1, hb: 2, walk: 3, boutique: 1, unique: 1, adventure: 1 } }] },
      { q: 'Close your eyes. What is the first sound of your dream trip?', a: [
        { t: 'Gentle waves and ice clinking in a glass', pts: { land: 3, ai: 2, beach: 3, relax: 2, calm: 2, resort: 1 } },
        { t: 'A ship\u2019s horn and the hum of the open sea', pts: { cruise: 3, relax: 2, adult: 1 } },
        { t: 'A crackling fire and nothing else for miles', pts: { vrbo: 3, privacy: 3, nature: 3, calm: 2 } },
        { t: 'A busy market, scooters and a language I do not know', pts: { land: 1, hb: 2, walk: 3, boutique: 1, unique: 1, adventure: 2 } },
        { t: 'Engines spooling up. The adventure starts at the airport', pts: { air: 4, adventure: 1 } }] },
      { q: 'You are about to post one photo from the trip. Which one is it?', a: [
        { t: 'Toes in the sand, a drink in the corner of the frame', pts: { land: 3, ai: 2, beach: 3, relax: 2, calm: 2, resort: 1 } },
        { t: 'A giant ship lit up against the sunset', pts: { cruise: 3, shows: 1, relax: 1, adult: 1 } },
        { t: 'Everyone crowded around a long table at our own house', pts: { vrbo: 3, kitchen: 2, group: 3, privacy: 1 } },
        { t: 'A cobbled alley with a door I could not resist opening', pts: { land: 1, hb: 2, walk: 3, boutique: 2, unique: 2, adventure: 1 } },
        { t: 'The view from my window seat as the clouds break', pts: { air: 4, adventure: 1 } }] }
    ];
    var lastOpen = -1; try { lastOpen = +(sessionStorage.getItem('sam-open') || -1); } catch (x) { }
    function chooseOpener() { var n; do { n = Math.floor(Math.random() * OPENERS.length); } while (n === lastOpen && OPENERS.length > 1); lastOpen = n; try { sessionStorage.setItem('sam-open', String(n)); } catch (x) { } VQ[0] = OPENERS[n]; }
    function vibeAsk(i, picks) {
      if (i === 0) { chooseOpener(); }
      if (i >= VQ.length) { vibeDone(picks); return; }
      var q = VQ[i];
      line((i === 0 ? 'Let us skip the brochure talk. ' : '') + q.q + ' (' + (i + 1) + ' of ' + VQ.length + ')', q.a.map(function (a) { return { t: a.t, go: function () { vibeAsk(i + 1, picks.concat([a])); } }; }).concat([{ t: 'Start over', alt: 1, go: function () { matchQuiz(); } }]));
    }
    function vibeDone(picks) {
      var Z = root.QUIZZES || {}, t = { land: 0, cruise: 0, vrbo: 0, air: 0, ai: 0, hb: 0 };
      picks.forEach(function (a) { Object.keys(t).forEach(function (k) { t[k] += (a.pts || {})[k] || 0; }); });
      var kind = ['air', 'cruise', 'vrbo', 'land'].sort(function (x, y) { return t[y] - t[x]; })[0];
      if (kind === 'air') { mqFlights(); return; }
      var info = { cruise: ['Cruise line', Z.cruisequiz, 'cruise', 'a cruise'], vrbo: ['Vacation rental', Z.rentalquiz, null, 'a place of your own'] }[kind];
      if (kind === 'land') { info = t.ai >= t.hb ? ['Sandals resort', Z.quiz, 'beach', 'an all-inclusive resort'] : ['Hotel brand', Z.hotelquiz, 'vegas', 'a stay in a great hotel']; }
      if (!info || !info[1]) { intro(false); return; }
      mqLead = 'Everything you picked points to ' + info[3] + '. ';
      mqResult(info[0], info[1], picks, info[2]); mqLead = '';
    }
    function mqScore(Q, picks) { var tot = {}; picks.forEach(function (a) { Object.keys(a.pts || {}).forEach(function (k) { tot[k] = (tot[k] || 0) + a.pts[k]; }); }); return (Q.options || []).map(function (o) { var sc = 0; Object.keys(tot).forEach(function (k) { sc += tot[k] * ((o.s || {})[k] || 0); }); return { o: o, sc: sc }; }).sort(function (a, b) { return b.sc - a.sc; }); }
    function mqAgent(label, o) { if (root.DealRequest && DealRequest.open) { DealRequest.open({ title: 'Trip match: ' + label + ': ' + o.name, place: o.place || '', blurb: o.blurb || '', url: o.url || '' }); } }
    function mqResult(label, Q, picks, key) {
      var r = mqScore(Q, picks), top = r[0] && r[0].o; if (!top) { intro(false); return; }
      var ru = r.slice(1, 3).map(function (x) { return x.o.name; }), cost = top.cost && top.cost.lo ? ' Typical cost: about $' + top.cost.lo + (top.cost.hi && top.cost.hi !== top.cost.lo ? ' to $' + top.cost.hi : '') + ' ' + (Q.costUnit || '') + '.' : '';
      var ch2 = [{ t: 'Have an agent price it', go: function () { mqAgent(label, top); } }];
      if (key) { ch2.push({ t: 'Show me deals like this', go: function () { pick(key); } }); }
      if (top.verified && top.url && /^https:\/\//.test(top.url) && !/example\.com/.test(top.url)) { ch2.unshift({ html: 'Look at ' + esc(top.name) + ' &#8599;', href: top.url }); }
ch2.push({ t: 'Start the match over', alt: 1, go: function () { matchQuiz(); } }); ch2.push({ t: 'Back to trips', alt: 1, go: function () { intro(false); } });
      line((mqLead || '') + 'Here is my pick for you: ' + top.name + '. ' + (top.blurb || '') + cost + (ru.length ? ' Close behind: ' + ru.join(' and ') + '.' : '') + ' Prices move, so an agent can confirm today’s rate.', ch2, '<b>Best match (' + esc(label) + ')</b><q>' + esc(top.name) + '</q><span>' + esc(top.place || '') + '</span>');
    }
    function mqAsk(label, Q, qs, i, picks, key) {
      if (i >= qs.length) { mqResult(label, Q, picks, key); return; }
      var q = qs[i]; line((i === 0 ? 'Let us find the right one. ' : '') + q.q + ' (' + (i + 1) + ' of ' + qs.length + ')', q.a.map(function (a) { return { t: a.t, go: function () { mqAsk(label, Q, qs, i + 1, picks.concat([a]), key); } }; }).concat([{ t: 'Start over', alt: 1, go: function () { matchQuiz(); } }]));
    }
    function mqFlights() {
      line('Flights it is. Where are you hoping to go?', [{ t: 'Somewhere in the U.S.', go: function () { mqFlightList(false); } }, { t: 'Outside the U.S.', go: function () { mqFlightList(true); } }, { t: 'Start over', alt: 1, go: function () { matchQuiz(); } }]);
    }
    function mqFlightList(intl) {
      var F = (window.FLIGHT_DEALS || []).filter(function (f) { return intl ? !/^domestic/i.test(f.region || '') : /^domestic/i.test(f.region || ''); }).sort(function (a, b) { return a.price - b.price; }).slice(0, 5);
      if (!F.length) { F = (window.FLIGHT_DEALS || []).slice().sort(function (a, b) { return a.price - b.price; }).slice(0, 5); }
      if (!F.length) { line('I have no fares on file today, but an agent can search for you.', [{ t: 'Have an agent search', go: function () { mqAgent('Flights', { name: 'Flights', place: '', blurb: '', url: '' }); } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }]); return; }
      var ch2 = F.map(function (f) { return { html: esc(f.airline || 'Airline') + ': ' + esc(String(f.from || '').replace(/\s*\(.*\)/, '')) + ' to ' + esc(String(f.to || '').replace(/\s*\(.*\)/, '')) + ' from $' + esc(f.price) + ' &#8599;', href: f.u }; });
      ch2.push({ t: 'Have an agent find my airline', alt: 1, go: function () { mqAgent('Flights', { name: F[0].airline || 'Flights', place: F[0].from + ' to ' + F[0].to, blurb: '', url: '' }); } }, { t: 'Start over', alt: 1, go: function () { matchQuiz(); } });
      line('These are the lowest fares on file, with the airline for each. Fares change fast, so check the price on the airline or partner page.', ch2, '<b>Lowest fare</b><q>' + esc(F[0].airline || '') + '</q><span>' + esc(F[0].from + ' to ' + F[0].to) + ' from $' + esc(F[0].price) + '</span>');
    }
    function mqType(t) {
      var Z = root.QUIZZES || {};
      if (t === 'flights') { mqFlights(); return; }
      if (t === 'cruise') { var C = Z.cruisequiz; if (C) { mqAsk('Cruise line', C, C.questions.slice(0, 6), 0, [], 'cruise'); return; } }
      if (t === 'vrbo') { var R = Z.rentalquiz; if (R) { mqAsk('Vacation rental', R, R.questions.slice(0, 6), 0, [], null); return; } }
      if (t === 'land') {
        line('A stay on land. Would you like an all-inclusive resort, or a hotel from one of the big brands?', [{ t: 'All-inclusive resort', go: function () { var S = Z.quiz; if (S) { mqAsk('Sandals resort', S, S.questions.slice(0, 6), 0, [], 'beach'); } } }, { t: 'A hotel brand (Hilton, Hyatt, Marriott, IHG)', go: function () { var H = Z.hotelquiz; if (H) { mqAsk('Hotel brand', H, H.questions.slice(0, 6), 0, [], 'vegas'); } } }, { t: 'A luxury escape', go: function () { pick('luxury'); } }, { t: 'Start over', alt: 1, go: function () { matchQuiz(); } }]); return;
      }
      intro(false);
    }
    function matchQuiz() {
      exitSpooky(); backFn = null; out.innerHTML = '';
      line('I will not ask where you want to go. Just a few questions about how you want to feel, and I will tell you where, and with whom.', [{ t: 'Ask me', go: function () { vibeAsk(0, []); } }, { t: 'I already know what I want', alt: 1, go: mqDirect }, { t: 'Back to Travel Shop', alt: 1, go: function () { location.hash = '#shop'; } }]);
    }
    function mqDirect() {
      line('Which of these sounds most like the trip you want?', [
        { t: 'A hotel or resort on land', go: function () { mqType('land'); } }, { t: 'A cruise', go: function () { mqType('cruise'); } }, { t: 'A vacation rental (VRBO style)', go: function () { mqType('vrbo'); } }, { t: 'Just flights', go: function () { mqType('flights'); } },
        { t: 'Back to Travel Shop', alt: 1, go: function () { location.hash = '#shop'; } },
        { t: 'I am not sure yet', alt: 1, go: function () {
          line('No problem. What matters most to you?', [
            { t: 'Everything in one price, nothing to plan', go: function () { mqType('cruise'); } }, { t: 'A beach or resort to relax at', go: function () { mqType('land'); } }, { t: 'A hotel I can count on', go: function () { var H = (root.QUIZZES || {}).hotelquiz; if (H) { mqAsk('Hotel brand', H, H.questions.slice(0, 6), 0, [], 'vegas'); } } }, { t: 'Luxury, a special treat', go: function () { pick('luxury'); } }, { t: 'Space, a kitchen and privacy', go: function () { mqType('vrbo'); } }, { t: 'Just getting there at a good fare', go: function () { mqType('flights'); } }, { t: 'Back', alt: 1, go: matchQuiz }]);
        } }]);
    }
    function pick(t) { if (t === 'match') { matchQuiz(); return; } if (t === 'flights' && flightsAll()) { return; } trip = t; bud = 'any'; shuf = 0; show(); }
    function ring() { bell = 1; line('Ding! Would you like to speak with an agent right away?', [{ t: 'Yes, connect me', go: agentAsk }, { t: 'No, show me trips', alt: 1, go: function () { intro(false); } }]); }
    function agentAsk() { line('Of course. Would you like me to activate an agent for you, or would you like to demand to speak to someone at once?', [{ t: 'Activate an agent', go: function () { location.hash = '#agent'; } }, { t: 'Demand to speak to someone at once', go: demand }, { t: 'Never mind', alt: 1, go: function () { intro(false); } }]); }
    function demand() {
      line('Oh. Of course. Right this way, please. Follow me to the elevator. We are going up to the seventh floor.', []);
      setTimeout(function () { bub.hidden = true; marWalk = { t: 0, go: 0 }; }, calm ? 600 : 2600);
    }
    function quizzes() { line('Not sure yet? Take a quick quiz and I will match you.', [{ t: 'Resort quiz', go: function () { location.hash = '#hotelquiz'; } }, { t: 'Theme park quiz', go: function () { location.hash = '#parkquiz'; } }, { t: 'Cruise quiz', go: function () { location.hash = '#cruisequiz'; } }, { t: 'Back to trips', alt: 1, go: function () { intro(false); } }]); }
    sec.querySelector('.dk-ask').addEventListener('submit', function (e) { e.preventDefault(); var inp = sec.querySelector('input'), r; if (/rabbit|unexplained|haunt|ghost|spooky|paranormal/i.test(inp.value) && !spkT) { inp.value = ''; rabbitKey(); return; } if (/^\s*(go\s*back|back|previous|undo|last one)\s*[.!]*\s*$/i.test(inp.value)) { inp.value = ''; if (backFn) { backFn(); } else { intro(false); } return; } r = ask(inp.value); inp.value = ''; if (r.trip) { pick(r.trip); } else { line(r.say, [{ t: 'Pick a kind of trip', go: function () { intro(false); } }, { t: 'Ask an agent', alt: 1, go: function () { location.hash = '#agent'; } }]); } });
    /* hotspots */
    function px(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    function hit(p) { if (spkT) { return ''; } if ((p.x - 610) * (p.x - 610) + (p.y - 40) * (p.y - 40) < 26 * 26) { return 'clock'; } if (p.y > 62 && p.y < 190 && p.x >= 318 && p.x < 404) { return 'adS'; } if (p.y > 62 && p.y < 190 && p.x >= 426 && p.x < 512) { return 'adN'; } if (p.x >= 34 && p.x < 72 && p.y >= 66 && p.y < 106) { return 'key'; } if (window.VhsBox && !VhsBox.held() && !VhsBox.opened() && p.x >= 585 && p.x < 645 && p.y >= 252 && p.y < 278) { return 'bkey'; } if (p.x >= 494 && p.x < 590 && p.y > 234 && p.y < 266) { return 'book'; } if (p.x > 300 && p.x < 360 && p.y > 228 && p.y < 270) { return 'bell'; } if (p.x > 95 && p.x < 168 && p.y > 188 && p.y < 270) { return 'globe'; } if (p.x > 660 && p.x < 770 && p.y > 140 && p.y < 270) { return 'rack'; } if (p.x > 470 && p.x < 650 && p.y > 60 && p.y < 270) { return 'mar'; } if (p.x >= 22 && p.x < 212 && p.y >= 320 && p.y < 384) { return 'lobby'; } return ''; }
    cv.addEventListener('pointermove', function (e) { hover = hit(px(e)); cv.style.cursor = hover ? 'pointer' : 'default'; });
    cv.addEventListener('pointerleave', function () { hover = ''; });
    function toLobby() { location.hash = '#lobby'; }
    function returnKey() { PKey.use(); line('Thank you. I will hang it back in its cubby, where it belongs. Quietly. Did you see anything strange up there?', [{t:'Keep looking around', go:function () { intro(false); }}]); }
    function returnOffer() { nervUntil = T + 12; line('Is that the rabbit key? If you are finished with the penthouse, you can place it in my hand.', [{t:'Place it in her hand', go:returnKey},{t:'Keep it', go:function () { intro(false); }, alt:1}]); }
    function takeKey() { PKey.take(); nervUntil = T + 20; line('Then it is yours. The elevator is in the lobby, next to the bar. Put the key in the slot and it will take you up to the penthouse. When you are done, bring it back and place it in my hand.', [{t:'To the elevator', go:toLobby},{t:'Keep looking around', go:function () { intro(false); }, alt:1}]); }
    function rabbitKey() {
      nervUntil = T + 40; line('Oh. That key. Hmm. I am not sure you want that one. Nobody on staff likes to talk about the rabbit hole trips. Guests do say the penthouse is a great place to discover interesting and unexplainable things. Unless you\'d like to hear about other unexplainable places to stay and trips to take. Most have stories no one can quite explain.', [{t:'Take the key', go:takeKey},{t:'Hear about unexplained places', go:function () { enterSpooky(); T2(function () { pick('rabbit'); }, calm ? 0 : 1400); }},{t:'Never mind', go:function () { intro(false); }, alt:1}]);
    }
    function handNapkin() {
      var n = Napkins.give(); if (!n) { return; } nervUntil = 0;
      line('A napkin for me? Let me look that up&hellip;'.replace('&hellip;', '...'), []);
      T2(function () {
        if (n.kind === 'shop' || String(n.url).charAt(0) === '#') { line('Ah, ' + n.title + (n.price ? ', ' + n.price : '') + '. That one is at the shop. Let me point you to it.', [{ t: 'Go to the item at the shop', go: function () { location.hash = n.url; } }, { t: 'Back to trips', alt: 1, go: function () { Napkins.restore(n); intro(false); } }]); return; }
        line('Found it: ' + n.title + (n.place ? ', ' + n.place : '') + (n.price ? ', ' + n.price : '') + '. Would you like to book it on your own, or have an agent put together a quote?', [{ t: 'Book on my own', href: n.url || '#', go: n.url ? null : function () { intro(false); } }, { t: 'Ask an agent', go: function () { DealRequest.open({ title: n.title, place: n.place, price: n.price, blurb: n.blurb, source: n.source || 'Lobby napkin', url: n.url }, { onCancel: function () { Napkins.restore(n); line('No problem. I have put your napkin back on the elevator, so you can come back for it.', [{ t: 'Back to trips', go: function () { intro(false); } }]); } }); } }, { t: 'Back to trips', alt: 1, go: function () { Napkins.restore(n); intro(false); } }]);
      }, 1100);
    }
    cv.addEventListener('click', function (e) { var h = hit(px(e)); if (h === 'mar' && root.Napkins && Napkins.held()) { handNapkin(); return; } if (h === 'lobby') { location.hash = '#lobby'; return; } if (h === 'key') { if (PKey.held()) { line('The cubby is empty. You are holding the rabbit key. Put it in the lobby elevator, or place it in my hand if you want to return it.', [{t:'Return the key', go:returnKey},{t:'To the lobby', go:toLobby},{t:'Keep looking around', go:function () { intro(false); }, alt:1}]); } else { rabbitKey(); } } else if (h === 'bkey') { if (VhsBox.take()) { line('Take it. It is a brass key for a locked box in the arcade, down under the boom box. Hold it in your crosshairs and go find it.', [{t:'Go to the arcade', go:()=>location.hash='#games'},{t:'Keep looking around', go:()=>intro(false), alt:1}]); } } else if (h === 'adS') { line('Sandals Resorts: luxury-included, adults-only romance on the Caribbean. Want me to open it?', [{t:'Open Sandals', href:'https://www.sandals.com/?referral=134793&agentid=ROBSOL908'},{t:'Ask an agent', go:()=>DealRequest.open({title:'Sandals Resorts: luxury-included, adults-only Caribbean', source:'Sandals Resorts', blurb:'Adults-only, all-inclusive romance on the Caribbean.', url:'https://www.sandals.com/?referral=134793&agentid=ROBSOL908', discussed:'Marisol showed the Sandals Resorts ad.'}), alt:1}]); } else if (h === 'adN') { line('Norwegian Cruise Line: freestyle cruising, no fixed dining times. Want me to open it?', [{t:'Open NCL', href:'https://www.ncl.com?insider=xwpe5-kira-solomon'},{t:'Ask an agent', go:()=>DealRequest.open({title:'Norwegian Cruise Line: freestyle cruising', source:'Norwegian Cruise Line', blurb:'Freestyle cruising with no fixed dining times.', url:'https://www.ncl.com?insider=xwpe5-kira-solomon', discussed:'Marisol showed the Norwegian Cruise Line ad.'}), alt:1}]); } else if (h === 'bell') { ring(); } else if (h === 'book') { journalMystery(); } else if (h === 'globe') { worldTrip(); } else if (h === 'clock') { flightDeal(); } else if (h === 'rack') { quizzes(); } else if (h === 'mar') { if (PKey.held()) { returnOffer(); } else { intro(false); } } });
    var walkers = [];
    function label(c, t, x, y) { c.font = '700 12px "IBM Plex Mono",monospace'; var w = c.measureText(t).width + 16; c.fillStyle = 'rgba(20,10,30,.9)'; rr(c, x - w / 2, y - 18, w, 20, 5); c.fill(); c.fillStyle = '#ffd34a'; c.textAlign = 'center'; c.fillText(t, x, y - 4); c.textAlign = 'left'; }
    function frame(now) {
      if (!document.body.contains(cv)) { stop(); return; } var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; T += dt; gest = Math.max(0, gest - dt); bell = Math.max(0, bell - dt * 1.2);
      cz += ((spkT ? 2.3 : 1) - cz) * Math.min(1, dt * 2.2); spk += (spkT - spk) * Math.min(1, dt * 1.6); if (Math.abs(cz - 1) < .002 && !spkT) { cz = 1; }
      c.clearRect(0, 0, W, H); c.save(); if (cz !== 1) { c.translate(560, 112); c.scale(cz, cz); c.translate(-560, -112); } c.drawImage(BG, 0, 0, W, H);
      /* clock with moving hands */
      var nw = new Date(), cx = 610, cy = 40; c.fillStyle = '#16161d'; c.beginPath(); c.arc(cx, cy, 22, 0, 7); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#f6efe0'; c.beginPath(); c.arc(cx, cy, 18, 0, 7); c.fill(); c.strokeStyle = '#16161d'; c.lineCap = 'round';
      [[(nw.getHours() % 12 + nw.getMinutes() / 60) * Math.PI / 6, 9, 3], [(nw.getMinutes() + nw.getSeconds() / 60) * Math.PI / 30, 13, 2], [nw.getSeconds() * Math.PI / 30, 15, 1]].forEach(function (h, i) { c.strokeStyle = i === 2 ? '#a52a22' : '#16161d'; c.lineWidth = h[2]; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(h[0]) * h[1], cy - Math.cos(h[0]) * h[1]); c.stroke(); }); c.lineCap = 'butt';
      /* guests strolling behind the desk */
      walkers.forEach(function (w) { w.x += w.v * dt; if (w.v > 0 && w.x > 860) { w.x = -60; } if (w.v < 0 && w.x < -60) { w.x = 860; } w.o.walk = T * 4 + w.fy; if (P) { P(c, w.x, w.fy, .62, w.o, T, w.v < 0); } });
      /* Marisol's shadow on the wall behind her, thrown to the right by the sconce at her left */
      c.save(); c.fillStyle = 'rgba(6,3,10,.17)'; c.translate(46 + Math.sin(T * .9) * 2, 5); c.beginPath(); c.ellipse(570, 134, 26, 31, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(500, 262); c.quadraticCurveTo(500, 190, 566, 180); c.quadraticCurveTo(632, 190, 638, 262); c.closePath(); c.fill(); c.restore();
      /* Marisol: breathing, a little lean, hands move while she talks */
      var o = LOOK, nv = T < nervUntil; o.talk = talking; o.arm = (talking || gest > 0) ? 'serve' : 'wipe';
      if (marWalk) { marWalk.t += dt; var mt = marWalk.t, mx = Math.max(60, 560 - mt * 150); o.walk = mt * 9; o.arm = 'down'; o.talk = false; if (root.RealBartender) { MR = MR || root.RealBartender.make({ female: true }); MR.draw(c, mx, 295 + Math.abs(Math.sin(mt * 9)) * 3, 1.1, T, { talking: false, gx: -1, gy: 0 }); } else if (P) { P(c, mx, 398, 1.55, o, T, 0, true); } if (mx <= 60 && !marWalk.go) { marWalk.go = 1; if (window.PentArrive) { PentArrive.play(function () { try { sessionStorage.setItem('sam-office', '1'); } catch (e) { } location.hash = '#office'; }, { floors: ['L', '2', '3', '4', '5', '6', '7'], sign: 'TRAVEL AGENCY', going: 'Going up to the seventh floor. Marisol keeps her eyes on the floor numbers.', arrive: 'Seven. The doors open on a quiet corridor.', end: 'Marisol shows you in.' }); } else { try { sessionStorage.setItem('sam-office', '1'); } catch (e) { } location.hash = '#office'; } } } else { o.walk = null; }
      if (!marWalk && P) { var mx2 = 560 + Math.sin(T * (nv ? 2.6 : .9)) * (nv ? 4 : 3) + (nv ? Math.sin(T * 17) * .8 : 0), my2 = 398 + Math.abs(Math.sin(T * (nv ? 3.2 : 1.3))) * (talking ? 2 : (nv ? 1.4 : .6)); if (root.RealBartender) { MR = MR || root.RealBartender.make({ female: true }); MR.draw(c, mx2, my2 - 268 + 165, 1.1, T, { talking: talking, gx: 0, gy: 0 }); } else { P(c, mx2, my2, 1.55, o, T, 0); } }
      if (nv) { /* nervous: a bead of sweat at her temple, and a fidgety sway */ c.save(); var sd = (T * .7) % 1; c.fillStyle = 'rgba(170,220,255,.9)'; c.beginPath(); c.moveTo(584, 108 + sd * 22); c.quadraticCurveTo(590, 118 + sd * 22, 584, 124 + sd * 22); c.quadraticCurveTo(578, 118 + sd * 22, 584, 108 + sd * 22); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(582, 116 + sd * 22, 1.4, 3); var sd2 = (T * .7 + .5) % 1; c.fillStyle = 'rgba(170,220,255,.8)'; c.beginPath(); c.arc(538, 112 + sd2 * 18, 2.4, 0, 7); c.fill(); c.restore(); }
      /* a tall marble counter: Marisol stands behind it, hidden from the waist down */
      var CT = 258; c.fillStyle = lg(c, 0, CT, 0, 440, [[0, '#2c2c36'], [1, '#0e0e12']]); c.fillRect(0, CT + 12, W, 190); c.fillStyle = lg(c, 0, CT, 0, CT + 14, [[0, '#f2ecdc'], [1, '#c8bfa8']]); rr(c, -4, CT, W + 8, 14, 3); c.fill(); c.fillStyle = '#e2be60'; c.fillRect(0, CT + 14, W, 3); c.fillRect(0, 436, W, 5);
      for (var x = 0; x < W; x += 100) { c.strokeStyle = 'rgba(226,190,96,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 50, CT + 22); c.lineTo(x + 50, 430); c.stroke(); for (var f = 0; f < 5; f++) { c.beginPath(); c.arc(x + 50, CT + 22, 14 + f * 12, Math.PI * .15, Math.PI * .85); c.stroke(); } c.fillStyle = 'rgba(226,190,96,.18)'; c.fillRect(x + 4, CT + 24, 40, 196); c.fillRect(x + 56, CT + 24, 40, 196); }
      /* counter depth: shadow under the gold lip, beveled panels, a lit marble edge, reflections and contact shadows of what stands on it */
      var cl = c.createLinearGradient(0, CT + 17, 0, CT + 40); cl.addColorStop(0, 'rgba(0,0,0,.6)'); cl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = cl; c.fillRect(0, CT + 17, W, 23);
      for (var px2 = 0; px2 < W; px2 += 100) { [4, 56].forEach(function (o2) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(px2 + o2, CT + 24, 40, 3); c.fillRect(px2 + o2, CT + 24, 3, 196); c.fillStyle = 'rgba(255,230,160,.22)'; c.fillRect(px2 + o2, CT + 217, 40, 3); c.fillRect(px2 + o2 + 37, CT + 24, 3, 196); }); }
      c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, CT, W, 1.5); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, CT + 12, W, 2);
      c.save(); c.globalAlpha = .22; c.translate(0, 2 * CT + 14); c.scale(1, -1); c.beginPath(); c.rect(0, CT + 2, W, 30); c.clip(); c.restore();
      [[330, 20], [128, 26], [598, 36], [700, 40]].forEach(function (s2) { var sg2 = c.createRadialGradient(s2[0] + 6, CT + 6, 2, s2[0] + 6, CT + 6, s2[1] + 8); sg2.addColorStop(0, 'rgba(0,0,0,.4)'); sg2.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sg2; c.save(); c.translate(s2[0] + 6, CT + 6); c.scale(1, .22); c.translate(-(s2[0] + 6), -(CT + 6)); c.beginPath(); c.arc(s2[0] + 6, CT + 6, s2[1] + 8, 0, 7); c.fill(); c.restore(); });
      /* brass sign on the counter front: the way back to the lobby */
      (function () { var x = 22, y = 322, w = 190, h = 60, hv = hover === 'lobby' ? 1 : 0; c.save(); c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, x + 3, y + 5, w, h, 6); c.fill();
        var pg = lg(c, 0, y, 0, y + h, [[0, hv ? '#fff0b0' : '#f0d98a'], [.45, '#c9a24a'], [1, '#7a5a1c']]); c.fillStyle = pg; rr(c, x, y, w, h, 6); c.fill(); c.strokeStyle = 'rgba(255,245,200,.7)'; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = 'rgba(70,45,8,.6)'; c.lineWidth = 1; rr(c, x + 5, y + 5, w - 10, h - 10, 4); c.stroke();
        [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]].forEach(function (r) { c.fillStyle = '#5a3f0e'; c.beginPath(); c.arc(r[0], r[1], 2.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(r[0] - .6, r[1] - .6, .9, 0, 7); c.fill(); });
        c.fillStyle = '#3a2705'; c.beginPath(); c.moveTo(x + 14, y + 30); c.lineTo(x + 28, y + 19); c.lineTo(x + 28, y + 25); c.lineTo(x + 38, y + 25); c.lineTo(x + 38, y + 35); c.lineTo(x + 28, y + 35); c.lineTo(x + 28, y + 41); c.closePath(); c.fill();
        c.textAlign = 'center'; c.font = '900 15px "IBM Plex Mono",monospace'; c.fillStyle = '#2a1c03'; c.fillText('TO THE LOBBY', x + 118, y + 31); c.font = '700 8.5px "IBM Plex Mono",monospace'; c.fillText('ELEVATOR · BAR · ARCADE', x + 118, y + 47); c.textAlign = 'left';
        c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 6, y + 6, w - 12, 3); c.restore(); })();
      /* bell */
      var by = CT - Math.abs(Math.sin(bell * 9)) * 6 * bell; c.fillStyle = '#e8c766'; c.beginPath(); c.arc(330, by, 16, Math.PI, 0); c.fill(); c.fillRect(312, by, 36, 5); c.fillStyle = '#8a6a22'; c.fillRect(326, by - 21, 8, 5); if (bell > 0) { c.strokeStyle = 'rgba(255,230,140,' + bell + ')'; c.lineWidth = 2; for (var q = 1; q < 4; q++) { c.beginPath(); c.arc(330, by - 4, 18 + q * 10 * (1 - bell + .3), Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
      /* the white rabbit room key: a brass key on a rabbit-head tag, lying on the counter */
      (function () { c.save(); c.fillStyle = '#2a1c0a'; c.fillRect(36, 68, 34, 36); c.strokeStyle = '#e2be60'; c.lineWidth = 1.5; c.strokeRect(36.5, 68.5, 33, 35); c.fillStyle = '#f6dfa0'; c.textAlign = 'center'; c.font = '700 6.2px "IBM Plex Mono",monospace'; c.fillText('PENTHOUSE', 53, 79); c.restore(); c.textAlign = 'left'; })();
      (function () { if (PKey.held()) { return; } var kx = 0, ky = 0, hv = hover === 'key' ? Math.sin(T * 6) * 1.2 : 0; c.save(); c.translate(41, 95 + hv * .5); c.scale(.5, .5);
        c.strokeStyle = '#e8c766'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx + 18, ky); c.lineTo(kx + 50, ky); c.moveTo(kx + 44, ky); c.lineTo(kx + 44, ky + 6); c.moveTo(kx + 50, ky); c.lineTo(kx + 50, ky + 7); c.stroke(); c.lineCap = 'butt';
        c.fillStyle = '#fbf8ef'; c.beginPath(); c.ellipse(kx + 5, ky - 12, 3, 9, -.2, 0, 7); c.ellipse(kx + 14, ky - 12, 3, 9, .2, 0, 7); c.fill(); c.fillStyle = '#f0b6b6'; c.beginPath(); c.ellipse(kx + 5, ky - 12, 1.2, 6, -.2, 0, 7); c.ellipse(kx + 14, ky - 12, 1.2, 6, .2, 0, 7); c.fill();
        c.fillStyle = '#fbf8ef'; c.beginPath(); c.arc(kx + 10, ky - 1, 10, 0, 7); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#16161d'; c.beginPath(); c.arc(kx + 6.5, ky - 3, 1.4, 0, 7); c.arc(kx + 13.5, ky - 3, 1.4, 0, 7); c.fill(); c.fillStyle = '#f0a0a0'; c.beginPath(); c.arc(kx + 10, ky + 1, 1.6, 0, 7); c.fill();
        c.restore(); })();
      /* Marisol's own speech bubble, above her, for whatever she is saying right now */
      if (mbub) { mbub.life -= dt; if (mbub.life <= 0) { mbub = null; } else { (function (b) { c.save(); if (cz !== 1) { c.translate(560, 112); c.scale(1 / cz, 1 / cz); c.translate(-560, -112); } c.font = '600 13px Inter,Arial,sans-serif'; var words = b.t.split(' '), ln = [], cur = ''; words.forEach(function (w) { var tt = cur ? cur + ' ' + w : w; if (cur && c.measureText(tt).width > 210) { ln.push(cur); cur = w; } else { cur = tt; } }); ln.push(cur); var bw = 0; ln.forEach(function (l) { bw = Math.max(bw, c.measureText(l).width); }); var w = bw + 22, h = 12 + ln.length * 17, x = 520 - w / 2 + 40, y = 92 - h; x = Math.max(8, Math.min(W - w - 8, x)); c.globalAlpha = Math.min(1, b.life * 2); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#fffdf5'; rr(c, x, y, w, h, 10); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = '#2a1d14'; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(590, y + h - 1); c.lineTo(603, 106); c.lineTo(606, y + h - 1); c.fillStyle = '#fffdf5'; c.fill(); c.fillStyle = '#2a1d14'; ln.forEach(function (l, k) { c.fillText(l, x + 11, y + 18 + k * 17); }); c.restore(); })(mbub); } }
      /* a plain brass room key lying on the counter in front of Marisol */
      (function () { if (window.VhsBox && (VhsBox.held() || VhsBox.opened())) { return; } var x = 598, y = CT + 6; c.save(); c.translate(x, y); c.rotate(-.06); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(16, 4, 26, 3, 0, 0, 7); c.fill();
        c.strokeStyle = '#d9b04e'; c.fillStyle = '#d9b04e'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(7, 0); c.lineTo(36, 0); c.moveTo(30, 0); c.lineTo(30, 6); c.moveTo(36, 0); c.lineTo(36, 7); c.stroke();
        c.beginPath(); c.arc(0, 0, 7, 0, 7); c.lineWidth = 3; c.stroke(); c.strokeStyle = '#fff2b8'; c.lineWidth = 1; c.beginPath(); c.arc(-1, -1, 4.5, 3.6, 5.2); c.stroke(); c.restore(); })();
      /* globe */
      c.fillStyle = '#2a170a'; c.fillRect(126, CT - 22, 8, 22); c.fillRect(112, CT - 4, 36, 5); var gg = c.createRadialGradient(124, CT - 50, 3, 130, CT - 44, 28); gg.addColorStop(0, '#6ab4c8'); gg.addColorStop(1, '#14506a'); c.fillStyle = gg; c.beginPath(); c.arc(130, CT - 42, 25, 0, 7); c.fill(); c.strokeStyle = '#e2be60'; c.lineWidth = 2; c.stroke(); c.save(); c.beginPath(); c.arc(130, CT - 42, 24, 0, 7); c.clip(); c.fillStyle = '#3f8a4a'; var gs = T * .5 % 1; [[-12, -8, 9, 6], [4, 2, 11, 8], [-6, 10, 7, 5]].forEach(function (b) { c.beginPath(); c.ellipse(130 + ((b[0] + gs * 50 + 50) % 60) - 30, CT - 42 + b[1], b[2], b[3], 0, 0, 7); c.fill(); }); c.restore();
      /* brochure rack */
      c.fillStyle = '#16161d'; c.fillRect(712, CT - 60, 6, 60); c.fillRect(694, CT - 4, 42, 5); [[668, CT - 112, '#c0392b'], [706, CT - 112, '#2aa7a0'], [687, CT - 76, '#e8c766'], [725, CT - 76, '#7a1f3c']].forEach(function (b) { c.fillStyle = b[2]; rr(c, b[0], b[1], 34, 40, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(b[0] + 6, b[1] + 8, 22, 3); c.fillRect(b[0] + 6, b[1] + 15, 16, 3); });
      /* guest book and pen */
      c.fillStyle = '#f6efe0'; c.fillRect(496, CT - 10, 70, 10); c.strokeStyle = '#8a6a22'; c.lineWidth = 1.5; c.strokeRect(496, CT - 10, 70, 10); c.strokeStyle = '#16161d'; c.lineWidth = 2; c.beginPath(); c.moveTo(554, CT - 4); c.lineTo(576, CT - 18); c.stroke();
      if (hover === 'lobby') { label(c, 'Back to the lobby', 117, 312); } else if (hover === 'clock') { label(c, 'Flight deals: tap the clock', 610, 76); } else if (hover === 'bkey') { label(c, 'Brass key: tap to take it', 615, 244); } else if (hover === 'adS') { label(c, 'Sandals Resorts', 361, 50); } else if (hover === 'adN') { label(c, 'Norwegian Cruise Line', 469, 50); } else if (hover === 'bell') { label(c, 'Ring the bell', 330, 206); } else if (hover === 'globe') { label(c, 'Spin the globe: a surprise trip abroad', 150, 176); } else if (hover === 'rack') { label(c, 'Match quizzes', 715, 128); } else if (hover === 'mar') { label(c, 'Talk to Marisol', 560, 78); } else if (hover === 'book') { label(c, 'The mystery book: the Agent\'s travel journal', 535, 214); } else if (hover === 'key') { label(c, 'The White Rabbit key: unexplained tours', 390, 196); }
      c.restore();
      /* realism: warm lamp bloom, polished-marble streak and counter reflection, drifting dust, a soft vignette and film grain */
      c.save(); c.globalCompositeOperation = 'lighter';
      [[307, 120, 120], [639, 120, 120], [610, 40, 70]].forEach(function (l) { var fl = 1 + Math.sin(T * 7 + l[0]) * .04, g1 = c.createRadialGradient(l[0], l[1], 2, l[0], l[1], l[2] * fl); g1.addColorStop(0, 'rgba(255,214,140,.16)'); g1.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = g1; c.fillRect(l[0] - l[2], l[1] - l[2], l[2] * 2, l[2] * 2); });
      var sw = ((T * 40) % (W + 300)) - 150, sg = c.createLinearGradient(sw - 90, 0, sw + 90, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,248,225,.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(0, CT + 1, W, 6);
      var dustK = Math.max(0, Math.min(1, (30 - T) / 8)); for (var di = 0; di < (dustK > 0 ? 9 : 0); di++) { var ph = di * 12.9898, dx2 = (ph * 97 + T * (4 + di % 4)) % W, dy2 = 40 + ((ph * 53 + T * (6 + di % 5)) % 230); c.fillStyle = 'rgba(255,238,200,' + (dustK * (.06 + .12 * Math.abs(Math.sin(ph + T * .8)))) + ')'; c.beginPath(); c.arc(dx2, dy2, .8 + (di % 3) * .45, 0, 7); c.fill(); }
      c.restore();
      var rf = c.createLinearGradient(0, CT + 14, 0, 436); rf.addColorStop(0, 'rgba(255,240,210,.10)'); rf.addColorStop(.4, 'rgba(255,240,210,0)'); c.fillStyle = rf; c.fillRect(0, CT + 17, W, 150);
      var vg = c.createRadialGradient(W / 2, H * .46, H * .35, W / 2, H * .5, W * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      for (var gn = 0; gn < 70; gn++) { c.fillStyle = 'rgba(255,255,255,' + Math.random() * .045 + ')'; c.fillRect(Math.random() * W, Math.random() * H, 1.2, 1.2); }
      if (spk > .01) { /* spooky: cold dark room, a flickering ghost-green light on Marisol, heavy vignette */
        var fk = (Math.sin(T * 23) + Math.sin(T * 37.7) + Math.sin(T * 5.3)) > 2.1 ? .5 : 1;
        c.fillStyle = 'rgba(2,9,14,' + (.66 * spk * (.85 + .15 * fk)) + ')'; c.fillRect(0, 0, W, H);
        c.save(); c.globalCompositeOperation = 'lighter'; var gg = c.createRadialGradient(560, 150, 6, 560, 190, 230 * fk + 80); gg.addColorStop(0, 'rgba(110,255,205,' + (.16 * spk * fk) + ')'); gg.addColorStop(1, 'rgba(110,255,205,0)'); c.fillStyle = gg; c.fillRect(0, 0, W, H); c.restore();
        var sv = c.createRadialGradient(560, 200, 70, 560, 220, 480); sv.addColorStop(0, 'rgba(0,0,0,0)'); sv.addColorStop(1, 'rgba(0,0,0,' + (.82 * spk) + ')'); c.fillStyle = sv; c.fillRect(0, 0, W, H);
        c.fillStyle = 'rgba(160,230,215,' + (.05 * spk) + ')'; for (var fg2 = 0; fg2 < 4; fg2++) { var fx = ((T * (6 + fg2 * 3) + fg2 * 210) % (W + 300)) - 150; c.beginPath(); c.ellipse(fx, 300 + fg2 * 26 + Math.sin(T + fg2) * 8, 150, 20, 0, 0, 7); c.fill(); }
      }
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener('hashchange', stop, { once: true });
    raf = requestAnimationFrame(function (n) { last = n; frame(n); });
    T2(function () { var LD = root.ShopPC && root.ShopPC.lastDeal; if (arg === 'match') { matchQuiz(); } else if (arg === 'marisol' && LD && Date.now() - LD.at < 3600000) { var nmx = LD.name; root.ShopPC.lastDeal = null; line('Welcome in! I am Marisol. I saw you were looking at ' + nmx + '. Is that the deal you were inquiring about?', [{ t: 'Yes, ask about it', go: function () { line('Wonderful. Tell me your dates, how many are travelling and your budget, and I will pass ' + nmx + ' to an agent for a real quote.', [{ t: 'Send it to an agent', go: function () { location.hash = '#agent'; } }, { t: 'Look at other trips', go: function () { intro(false); } }]); } }, { t: 'No, something else', go: function () { intro(false); } }]); } else { intro(true); } }, 500);
  }
  root.Desk = { html: html, mount: mount, stop: stop, _d: { answer: answer, ask: ask, ppnDeal: ppnDeal, t2: t2, deals: deals, lm: lm, world: WORLD, money: money } };
})(window);
