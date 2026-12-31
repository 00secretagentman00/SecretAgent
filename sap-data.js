/* =============================================================================
   SPECIAL ACCESS PROGRAMS  (edit this file; prices are as read on Nov 16, 2026 and can change)
   Add another program by copying the object. "price" is per adult in USD; null = not published yet:
   confirm with the operator and fill it in. Nothing here is a booking: guests request a quote
   through the Activate Agent form. Operators are independent companies.
   ============================================================================= */
window.SAP = {
  programs: [{
    id: 'opmontego', route: 'opmontego', caseNo: 'SAP-001',
    codename: 'Operation Midnight Montego',
    tagline: '4 nights, 5 days. One couples-only resort. Three missions.',
    art: 'sap_resort',
    resort: { name: 'Sandals Montego Bay', place: 'Montego Bay, Jamaica', blurb: 'Couples-only, all-inclusive, about a 10-minute drive from Sangster International Airport. Unlimited non-motorized water sports and unlimited scuba for certified divers are included.',
      url: 'https://www.oyster.com/jamaica/hotels/sandals-montego-bay/rooms/', urlLabel: 'Resort details (Oyster review)', nightlyNote: 'Resort rate: quoted for your dates (varies by room and season; not published here).' },
    nights: 4,
    video: { src: 'montego-15s.mp4', poster: 'montego-poster.jpg' },
    baseNote: 'Couples-only and all-inclusive. Water sports and unlimited scuba for certified divers included.',
    lead: 'One resort, three missions, one file.',
    /* SAMPLE QUOTE. Published "from" rates per guest per night read from sandals.com on Nov 17, 2026 (not date-specific).
       Replace perGuest with the real rate for the October 2027 dates from the Sandals agent portal. */
    quote: { stay: 'October 2027', nights: 4, guests: 2, asOf: 'Dec 5, 2026, sandals.com rooms page', checkedISO: '2026-12-05', recheck: 'We re-check them every day until Sandals Montego Bay reopens on Dec 18, 2026.',
      status: 'Sandals Montego Bay is closed for a major renovation and is scheduled to reopen on December 18, 2026 (Sandals announcement, March 18, 2026). Sandals’ own page shows it open for booking for stays after it reopens.',
      caveat: 'These are the lowest “all-inclusive from” rates per person per night that sandals.com lists today for each room level, during its Black Friday sale. They are not a quote for October 2027: Sandals shows the exact price only after dates are searched in its booking engine, and rates change with season, sale and availability. Taxes, fees and flights are not included. Your agent confirms the real figure for your dates.',
      tiers: [
        { id: 'entry', name: 'Entry room', cat: 'Luxury', perGuest: 508, blurb: 'Luxury Room w/ Balcony and Tranquility Soaking Tub (code GLX), the lowest-priced room.' },
        { id: 'club', name: 'Club room', cat: 'Club Level', perGuest: 567, blurb: 'Beachfront Club Level Room w/ Balcony (code BCL), the lowest-priced Club Level room.' },
        { id: 'butler', name: 'Butler suite', cat: 'Butler Elite', perGuest: 581, blurb: 'Beachfront Honeymoon One-Bedroom Butler Suite w/ Balcony (code B1B), the lowest-priced Butler suite.' }
      ],
      sources: [['Rates: sandals.com rooms and suites', 'https://www.sandals.com/montego-bay/rooms-suites/?referral=134793&agentid=ROBSOL908'], ['Reopening: Sandals news, Mar 18, 2026', 'https://news.sandals.com/article/1861/'], ['Booking status: sandals.com', 'https://www.sandals.com/montego-bay/?referral=134793&agentid=ROBSOL908']] },
    missions: [
      { id: 'boat', name: 'Speedboat: West Coast Powerboat Adventure', operator: 'Island Routes (Sunisland Routes Adventure Tours Ltd)', price: 246, per: 'per adult, incl. taxes and fees', detail: '4.5 hours, hotel pickup, water and soft drinks, island-style lunch. Age 6+.', art: 'sap_boat',
        url: 'https://www.islandroutes.com?agency_id=5a1c297ab095f0f7e71b570a&agent_id=5f0cd6ac511731001a6314a2', source: 'Island Routes (partner link). Price from an Expedia listing read Nov 16, 2026' },
      { id: 'horse', name: 'Horseback: Ride and Swim', operator: 'Island Routes (Sandals’ own tour company)', price: 140, per: 'per adult, incl. taxes and fees', detail: '3 hours with Montego Bay hotel pickup. Horseback ride, snacks and round-trip transport included. Riders under 230 lb; children 5 and under not allowed. Chukka excludes guests of Sandals resorts, so we use Island Routes.', art: 'sap_horse',
        url: 'https://www.islandroutes.com?agency_id=5a1c297ab095f0f7e71b570a&agent_id=5f0cd6ac511731001a6314a2', source: 'Island Routes (partner link). Price from a Travelocity listing read Nov 16, 2026' },
      { id: 'paint', name: 'Paintball: Jamaica Paintball Adventure', operator: 'Paintball Jamaica, Irving Tower Estate, Falmouth', price: null, per: 'price to be confirmed', detail: '90 minutes of play. Marker, air, 100 paintballs, face and ear protection and refreshments included. Ages 14+. Wear jeans, long sleeves and sneakers. Hotel transfer is not included, so we arrange it.', art: 'sap_paint',
        url: 'https://holiday-jamaica.com/attractions/paintball-jamaica', source: 'Operator listing; Viator listing shows no price' },
      { id: 'dive', name: 'Bonus: Snorkel and dive on the house', operator: 'Included at the resort', price: 0, per: 'included in the stay', detail: 'Resort snorkeling and non-motorized water sports are included; certified divers can dive for no extra charge. Check current resort rules.', art: 'sap_dive',
        url: 'https://www.oyster.com/jamaica/hotels/sandals-montego-bay/rooms/', source: 'Oyster review of Sandals Montego Bay' }
    ],
    days: [
      { n: 1, title: 'Briefing', art: 'sap_resort', text: 'Land at Sangster, check in and receive your dossier. Welcome cocktails, a beach recon at sunset, and a “cover story” dinner at one of the resort’s restaurants.' },
      { n: 2, title: 'Mission 1: Speedboat', art: 'sap_boat', mission: 'boat', text: 'Half a day on the water by powerboat along the west coast, then a lazy afternoon by the pool.' },
      { n: 3, title: 'Mission 2: Horseback', art: 'sap_horse', mission: 'horse', text: 'A trail ride that ends with a swim in the sea. Evening: a candlelit dinner at the resort.' },
      { n: 4, title: 'Mission 3: Paintball', art: 'sap_paint', mission: 'paint', text: 'Drive to Falmouth for 90 minutes of paintball, then wind down with a snorkel or a dive back at the resort.' },
      { n: 5, title: 'Extraction', art: 'sap_resort', text: 'Final breakfast, check-out and transfer to the airport. Classified bonus mission: ' }
    ],
    notes: [
      'Flights are not included. Ask whether airport transfers are included in your resort rate.',
      'Prices were read from public listings on Nov 16, 2026, are per adult in US dollars and can change.',
      'Operators are independent companies. This is an unofficial concept itinerary, not an offer from Sandals or the operators.'
    ]
  }
  , {
    id: 'opsvincent', route: 'opsvincent', caseNo: 'SAP-002',
    codename: 'Operation Black Sand',
    tagline: '4 nights, 5 days. One couples-only resort on a volcanic island. Three missions.',
    art: 'sap_svg_resort',
    video: { src: 'blacksand-15s.mp4', poster: 'blacksand-poster.jpg' },
    resort: { name: 'Sandals St. Vincent', place: 'Buccament, Saint Vincent and the Grenadines', blurb: 'The brand’s 18th resort, opened March 29, 2024: 301 rooms and suites on 50 acres with a mountain backdrop, overwater and beachfront villas, a 300-foot linear pool, eleven dining concepts and unlimited scuba for certified divers.',
      url: 'https://www.sandals.com/sandals-saint-vincent/rooms-suites/?referral=134793&agentid=ROBSOL908', urlLabel: 'Rooms and suites (sandals.com)', nightlyNote: 'Resort rate: quoted for your dates.' },
    nights: 4,
    baseNote: 'Couples-only and all-inclusive. Buccament Bay setting with black-sand beaches and volcanic scenery nearby.',
    lead: 'One resort, three missions, one file.',
    quote: { stay: 'October 2027', nights: 4, guests: 2, asOf: 'Dec 5, 2026, sandals.com rooms page', checkedISO: '2026-12-05', recheck: 'We re-check them every day until Sandals Montego Bay reopens on Dec 18, 2026.',
      status: 'Sandals St. Vincent has been open since March 2024 (Hospitality Net, Mar 29, 2024). Sandals’ own page lists it for booking.',
      caveat: 'These are the lowest “all-inclusive from” rates per person per night that sandals.com lists today for each room level, during its Black Friday sale. They are not a quote for October 2027: Sandals shows exact prices only after dates are searched in its booking engine, and rates change with season, sale and availability. Taxes, fees and flights are not included. Your agent confirms the real figure for your dates.',
      tiers: [
        { id: 'entry', name: 'Entry room', cat: 'Luxury', perGuest: 412, blurb: 'Bamboo Palm Room w/ Balcony and Tranquility Soaking Tub (code LX), the lowest-priced room.' },
        { id: 'club', name: 'Club suite', cat: 'Club Level', perGuest: 470, blurb: 'Lady Palm Club Suite w/ Fitness Room and Balcony (code CBE), the lowest-priced Club suite.' },
        { id: 'butler', name: 'Butler villa', cat: 'Butler Elite', perGuest: 624, blurb: 'Butler Villa Suite w/ Patio and Tranquility Soaking Tub (code VG), the lowest-priced Butler villa.' }
      ],
      sources: [['Rates: sandals.com rooms and suites', 'https://www.sandals.com/sandals-saint-vincent/rooms-suites/?referral=134793&agentid=ROBSOL908'], ['Resort facts: Hospitality Net, Mar 29, 2024', 'https://www.hospitalitynet.org/announcement/41010885/sandals-saint-vincent-and-the-grenadines-opens-in-the-eastern-caribbean.html']] },
    missions: [
      { id: 'falls', name: 'Dark View Falls, Wallilabou and Fort Charlotte', operator: 'IV Tours', price: 82, per: 'per adult, incl. taxes and fees', detail: '5.5 hours in an air-conditioned minivan with water, soda and fresh fruit. Admission fees are not included. Listing shows a Bay Street, St. George meeting point and “selective hotel pickup”, so confirm pickup from the resort.', art: 'sap_falls',
        url: 'https://www.travelocity.com/things-to-do/dark-view-falls-wallilabou-fort-charlotte-kingstown-from-iv-tours.a3370403.activity-details', source: 'Travelocity listing, read Nov 17, 2026' },
      { id: 'volcano', name: 'La Soufrière Volcano Hike', operator: 'Topdawg Taxi and Tours', price: 150, per: 'per adult, incl. taxes and fees', detail: '6 or 7 hours starting 8:30 AM with a local guide, water, rum punch and juice, photos and an air-conditioned vehicle. Listing says it is not suitable for people with mobility impairments. Hotel pickup beyond the Kingstown area may cost extra.', art: 'sap_volcano',
        url: 'https://www.travelocity.com/things-to-do/kingstown-la-soufriere-volcano-hike.a4558598.activity-details', source: 'Travelocity listing, read Nov 17, 2026' },
      { id: 'snorkel', name: 'Pirates of the Caribbean Set Snorkel Tour', operator: 'Across Caribbean Excursions, LLC', price: null, per: 'price to be confirmed (listed at CA$156 per adult on Travelocity Canada)', detail: '6 hours with drinks and meals, entrance fees and snorkel gear included. Listing gives a Villa Beach meeting point, so we arrange transport from the resort.', art: 'sap_snorkel',
        url: 'https://www.travelocity.ca/things-to-do/st-vincent-pirates-of-the-caribbean-set-snorkel-tour.a51885249.activity-details', source: 'Travelocity Canada listing, read Nov 17, 2026 (CAD price)' }
    ],
    days: [
      { n: 1, title: 'Briefing', art: 'sap_svg_resort', text: 'Land at Argyle International, transfer to Buccament Bay and receive your dossier. Welcome rum cocktails and a sunset recon of the beach.' },
      { n: 2, title: 'Mission 1: The Falls', art: 'sap_falls', mission: 'falls', text: 'Island loop to the waterfalls, the pirate-film coast and the old fort, then a quiet evening back at the resort.' },
      { n: 3, title: 'Mission 2: The Volcano', art: 'sap_volcano', mission: 'volcano', text: 'An early start for the hike up La Soufrière with a local guide. Recover with a long dinner.' },
      { n: 4, title: 'Mission 3: The Reef', art: 'sap_snorkel', mission: 'snorkel', text: 'A day on the water snorkeling the reef and the film-set coast, with lunch on board.' },
      { n: 5, title: 'Extraction', art: 'sap_svg_resort', text: 'Final breakfast, check-out and transfer to the airport. Classified bonus mission: ' }
    ],
    notes: [
      'Flights are not included. Ask whether airport transfers are included in your resort rate.',
      'Tour prices were read from public listings on Nov 17, 2026, are per adult in US dollars unless noted and can change.',
      'Operators are independent companies. This is an unofficial concept itinerary, not an offer from Sandals or the operators.'
    ]
  }, {
    id: 'opsmoky', route: 'opsmoky', caseNo: 'SAP-003',
    codename: 'Operation Smoky Hideout',
    tagline: '4 nights, 5 days. One private cabin in the Smokies. Three missions.',
    art: 'sap_cabin',
    video: { src: 'smoky-15s.mp4', poster: 'smoky-poster.jpg' },
    resort: { name: 'Smoky Mountains cabin rental', place: 'Gatlinburg and Pigeon Forge, Tennessee', blurb: 'A private cabin or home near the Great Smoky Mountains National Park, chosen to match your group (take the Rental Match quiz). The property, nightly rate, cleaning and service fees depend on your dates and the home, so your agent quotes them for you.',
      url: 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI', urlLabel: 'Browse rentals (Vrbo partner link)', nightlyNote: 'Rental rate: quoted by property and dates.' },
    nights: 4,
    baseNote: 'A cabin or home for your group. Nightly rate, cleaning and service fees are quoted by property, so no price is shown here.',
    lead: 'One cabin, three missions, one file.',
    missions: [
      { id: 'anakeesta', name: 'Anakeesta Mountain Adventure Park', operator: 'Anakeesta, Gatlinburg', price: 40, per: 'per adult, incl. taxes and fees', detail: 'Crystal Express gondola ride, Firefly Village, 16-bridge Tree Canopy Walk, Vista Gardens and 270-degree mountain views. Ziplines, Rail Runner coaster and Gem Mining are not included in this ticket.', art: 'sap_gondola',
        url: 'https://www.expedia.com/things-to-do/enjoy-the-magic-in-the-mountains-of-beautiful-anakeesta.a559087.activity-details', source: 'Expedia listing, read Nov 17, 2026' },
      { id: 'raft', name: 'Upper Pigeon River Rafting', operator: 'Big Creek Expeditions, Hartford, TN', price: null, per: 'price to be confirmed (listing shows no price)', detail: 'About 2 hours on the river plus time at the outfitter. Life jacket, helmet and paddle included; lunch and snacks are not. Moderate fitness expected; not recommended with spinal injuries or poor cardiovascular health.', art: 'sap_raft',
        url: 'https://www.travelocity.com/things-to-do/white-water-rafting-experience-on-the-upper-pigeon-river.a748812.activity-details', source: 'Travelocity listing; no price shown' },
      { id: 'walk', name: 'Guided Smoky Mountain Walk', operator: 'A Walk in the Woods', price: 109, per: 'per adult, incl. taxes', detail: '3.5 hours with an expert guide and peanut-based snacks. Lunch, drinks, transport and a parking tag are not included. Bring plenty of water.', art: 'sap_trail',
        url: 'https://www.expedia.com/zh/things-to-do/explore-a-simpler-time-smoky-mountain-tour.a1354744.activity-details', source: 'Expedia listing, read Nov 17, 2026' }
    ],
    days: [
      { n: 1, title: 'Briefing', art: 'sap_cabin', text: 'Arrive, collect the keys, stock the kitchen and learn the layout. First night: a fire pit or the hot tub, if your cabin has one.' },
      { n: 2, title: 'Mission 1: The Gondola', art: 'sap_gondola', mission: 'anakeesta', text: 'Ride up to the treetops, cross the canopy bridges and have dinner in town.' },
      { n: 3, title: 'Mission 2: The River', art: 'sap_raft', mission: 'raft', text: 'A morning on the Pigeon River, then a slow afternoon back at the cabin.' },
      { n: 4, title: 'Mission 3: The Trail', art: 'sap_trail', mission: 'walk', text: 'A guided walk into the national park, then a cook-out on the deck.' },
      { n: 5, title: 'Extraction', art: 'sap_cabin', text: 'Pack up, check out of the cabin and head home. Classified bonus mission: ' }
    ],
    notes: [
      'Flights, driving costs and park fees are not included. The cabin, nightly rate and fees are quoted by property.',
      'Tour prices were read from public listings on Nov 17, 2026, are per adult in US dollars and can change.',
      'Operators are independent companies. This is an unofficial concept itinerary, not an offer from any operator.'
    ]
  }]
};
