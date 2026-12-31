/* =============================================================================
   VACATION RENTAL QUIZ DATA  -  "Which kind of rental fits you?"
   Same format as hotel-quiz-data.js. Six rental styles; edit an entry in  options  to change it.
   TRAITS: beach, nature, pool, privacy, group, walk, value, luxury, kitchen
   These are general rental styles, not specific listings. Prices and availability vary by property and season.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.rentalquiz = {
  heading: "Rental Match",
  noun: "rental style",
  intro: "Ten quick questions about how you like to vacation. We match your answers to the kind of vacation rental most likely to suit you.",
  disclaimer: "Matches are a starting point based on general rental styles, not a guarantee. Every style spans many price levels and property managers, so confirm details, fees and cancellation terms before you book.",
  commissionNote: "I may earn a commission if you book through these links.",
  costNote: "Nightly averages for whole rental markets (all home sizes), from BNB Calc, 12 months ending September 2026, checked Nov 17, 2026. They are a guide to what to budget, not a quote. Cleaning fees, taxes and holiday weekends are extra, and a larger home costs more than a smaller one.",
  labels: { beach: 'beach access', nature: 'quiet nature', pool: 'a pool or hot tub', privacy: 'lots of privacy', group: 'room for a bigger group', walk: 'walkable dining and sights', value: 'good value', luxury: 'a more upscale stay', kitchen: 'a full kitchen' },

  questions: [
    { q: "Who is coming?", a: [
      { t: "Just the two of us", pts: { privacy: 2, luxury: 1 } },
      { t: "Our family with kids", pts: { group: 2, kitchen: 1, pool: 1 } },
      { t: "Several families or friends", pts: { group: 3, kitchen: 1 } },
      { t: "A small group of adults", pts: { walk: 1, group: 1, pool: 1 } } ] },
    { q: "What should the view be?", a: [
      { t: "Ocean and sand", pts: { beach: 3 } },
      { t: "Mountains and trees", pts: { nature: 3 } },
      { t: "A lake at the door", pts: { nature: 2, privacy: 1 } },
      { t: "A lively street or skyline", pts: { walk: 3 } } ] },
    { q: "How much do you want to cook?", a: [
      { t: "A full kitchen. We'll cook most meals", pts: { kitchen: 3, value: 1 } },
      { t: "Some breakfasts and snacks", pts: { kitchen: 1 } },
      { t: "Never. Restaurants are the point", pts: { walk: 2 } } ] },
    { q: "Pool or hot tub?", a: [
      { t: "A private pool, please", pts: { pool: 3, luxury: 2, privacy: 1 } },
      { t: "A shared resort pool is fine", pts: { pool: 1, value: 1 } },
      { t: "A hot tub on the deck", pts: { pool: 2, nature: 1 } },
      { t: "Not needed", pts: { value: 1 } } ] },
    { q: "Budget style?", a: [
      { t: "Keep it simple and affordable", pts: { value: 3 } },
      { t: "Comfortable mid-range", pts: { value: 1, kitchen: 1 } },
      { t: "Splurge for something special", pts: { luxury: 3 } } ] },
    { q: "Privacy or community?", a: [
      { t: "Our own space, no neighbors close", pts: { privacy: 3, nature: 1 } },
      { t: "Some amenities and a bit of buzz", pts: { pool: 1, walk: 1 } },
      { t: "Right in the middle of everything", pts: { walk: 3 } } ] },
    { q: "How will you spend most days?", a: [
      { t: "On the beach or the water", pts: { beach: 3 } },
      { t: "Hiking, fishing or exploring outdoors", pts: { nature: 3 } },
      { t: "Out and about: museums, food, shops", pts: { walk: 3 } },
      { t: "Relaxing at the property", pts: { privacy: 2, pool: 1, luxury: 1 } } ] },
    { q: "Do you want a car?", a: [
      { t: "No. I want to walk everywhere", pts: { walk: 3 } },
      { t: "Fine, we'll drive", pts: { nature: 1, privacy: 1 } },
      { t: "A short drive to the action is ideal", pts: { value: 1, nature: 1 } } ] },
    { q: "How long is the stay?", a: [
      { t: "A long weekend", pts: { walk: 1, value: 1 } },
      { t: "About a week", pts: { kitchen: 1, group: 1 } },
      { t: "Two weeks or more", pts: { kitchen: 2, value: 1 } } ] },
    { q: "Pets in the plan?", a: [
      { t: "Yes, a dog is coming", pts: { nature: 2, privacy: 1 } },
      { t: "No pets", pts: { luxury: 1, walk: 1 } },
      { t: "Not this time, but maybe later", pts: { value: 1 } } ] }
  ],

  options: [
    { id: "beachhouse", name: "Beach house", place: "Steps from the sand", blurb: "A whole home near the water with room to spread out, a kitchen for easy meals and sand-and-sunscreen days built in.",
      cost: { lo: 249, hi: 394, markets: [{ m: "Destin, FL", lo: 376, hi: 394, url: "https://www.bnbcalc.com/markets/us/destin-fl" }, { m: "Myrtle Beach, SC", lo: 249, hi: 258, url: "https://www.bnbcalc.com/markets/us/myrtle-beach-sc" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 3, nature: 1, pool: 2, privacy: 2, group: 3, walk: 1, value: 1, luxury: 2, kitchen: 3 } },
    { id: "cabin", name: "Mountain cabin", place: "Quiet, wooded and cozy", blurb: "A private cabin with a deck, often a hot tub and a fireplace. Best for hikers, families and anyone who wants to unplug.",
      cost: { lo: 316, hi: 340, markets: [{ m: "Sevierville / Gatlinburg, TN", lo: 316, hi: 340, url: "https://www.bnbcalc.com/markets/us/sevierville-tn" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 0, nature: 3, pool: 2, privacy: 3, group: 2, walk: 0, value: 2, luxury: 1, kitchen: 3 } },
    { id: "condo", name: "Resort-style condo", place: "Amenities without the hassle", blurb: "A condo with a kitchen plus shared pools and grounds. A good middle path between a hotel and a whole house, often at a friendlier price.",
      cost: { lo: 202, hi: 258, markets: [{ m: "Myrtle Beach, SC", lo: 249, hi: 258, url: "https://www.bnbcalc.com/markets/us/myrtle-beach-sc" }, { m: "Orlando, FL", lo: 202, hi: 252, url: "https://www.bnbcalc.com/markets/us/orlando-fl" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 2, nature: 1, pool: 2, privacy: 1, group: 1, walk: 2, value: 3, luxury: 1, kitchen: 2 } },
    { id: "villa", name: "Private pool villa", place: "Space, privacy and a pool of your own", blurb: "A villa with a private pool and plenty of room. The splurge option for celebrations, couples and groups who want the property to be the destination.",
      cost: { lo: 202, hi: 293, markets: [{ m: "Kissimmee, FL", lo: 271, hi: 293, url: "https://www.bnbcalc.com/markets/us/kissimmee-fl" }, { m: "Orlando, FL", lo: 202, hi: 252, url: "https://www.bnbcalc.com/markets/us/orlando-fl" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 1, nature: 1, pool: 3, privacy: 3, group: 3, walk: 0, value: 0, luxury: 3, kitchen: 2 } },
    { id: "lake", name: "Lake house", place: "Dock, deck and slow mornings", blurb: "A home on the water with a dock, a grill and room for everyone. Great for families and friends who like boating, fishing and long dinners.",
      cost: { lo: 210, hi: 527, markets: [{ m: "Lake of the Ozarks, MO", lo: 210, hi: 236, url: "https://www.bnbcalc.com/markets/us/lake-of-the-ozarks-mo" }, { m: "Lake Tahoe, CA", lo: 507, hi: 527, url: "https://www.bnbcalc.com/markets/us/lake-tahoe-ca" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 1, nature: 3, pool: 1, privacy: 2, group: 3, walk: 0, value: 2, luxury: 1, kitchen: 3 } },
    { id: "city", name: "City apartment", place: "Walk to dining and sights", blurb: "An apartment in a walkable neighborhood. You get local flavor and a kitchen, and you can leave the car behind.",
      cost: { lo: 265, hi: 345, markets: [{ m: "Austin, TX", lo: 265, hi: 329, url: "https://www.bnbcalc.com/markets/us/austin-tx" }, { m: "Chicago, IL", lo: 267, hi: 305, url: "https://www.bnbcalc.com/markets/us/chicago-il" }, { m: "Nashville, TN", lo: 306, hi: 345, url: "https://www.bnbcalc.com/markets/us/nashville-tn" }] },
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { beach: 0, nature: 0, pool: 0, privacy: 1, group: 1, walk: 3, value: 2, luxury: 1, kitchen: 2 } }
  ]
};
