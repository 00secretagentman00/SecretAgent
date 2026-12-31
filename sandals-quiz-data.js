/* =============================================================================
   SANDALS QUIZ DATA  -  the one file for the "Which Sandals resort is best for you?" quiz
   -----------------------------------------------------------------------------
   HOW IT WORKS
     Every answer adds points to a few "style" traits (below). Every resort has a
     score from 0 to 3 for the same traits. The resort whose scores line up best
     with the client's answers wins; the next two are shown as runners-up.

   TRAITS (what each one means)
     lively    nightlife, entertainment, a busy social scene
     calm      quiet, relaxed, unhurried
     adventure diving, snorkeling, water sports, hikes, things to do
     luxury    butler service, premium suites, overwater or private-pool stays
     value     lower entry prices
     pool      big or standout pools, swim-up rooms
     beach     the beach is the main event
     dining    lots of restaurants, food-focused
     intimate  small, private, romantic, secluded

   HOW TO EDIT
     - Resort url: paste your affiliate / booking link exactly as given. Set verified: true
       once you have checked it. While previewMode is true in packing-game-data.js the
       button also shows for placeholder links; set previewMode to false before launch.
     - Resort scores and blurbs: change any number or sentence.
     - Questions: change the wording or the points. "pts" lists the traits an answer adds to.
       Keep exactly 10 questions if you want the progress text to say "of 10" (it counts for you).
     - Details at real resorts change. Have your travel advisor confirm current features.
   Resort names follow Sandals' own comparison article; confirm current names before launch.
   Resort descriptions were drawn from public resort guides (Sandals' own comparison article
   and independent reviewers) and kept general on purpose.
   ============================================================================= */

window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.sandalsquiz = {

  costUnit: "a night for two, all-inclusive",
  costSrc: "Caribbean Magazine",
  costUrl: "https://caribbeanmag.com/how-much-does-sandals-cost-2026-prices/",
  costNote: "Typical ranges through the year for a standard room, doubled from the per-person rates in Caribbean Magazine's 2026 Sandals price guide (published Feb 2026, updated Oct 2026). A single figure means that guide gave one typical rate. High season (mid-December to mid-April) can run 40 to 60 percent higher, and butler suites and overwater rooms cost much more. Flights are extra. Resorts marked to confirm had no published figure we could verify, so ask an agent for a current price.",
  heading: "Resort Match",
  noun: "resort",
  labels: { lively: 'a lively scene', calm: 'a calm, relaxed pace', adventure: 'plenty to do', luxury: 'a touch of luxury', value: 'good value', pool: 'great pools', beach: 'a beach-first stay', dining: 'great dining', intimate: 'an intimate, private feel' },

  title: "Which Sandals resort is best for you?",
  intro: "Ten quick questions about your style. We match your answers to the Sandals resort most likely to suit you.",
  disclaimer: "Matches are a starting point based on general resort styles, not a guarantee. Features and prices change, so confirm details before you book.",
  commissionNote: "I may earn a commission if you book through these links.",

  questions: [
    { q: "Beach or pool?", a: [
      { t: "Toes in the sand, all day", pts: { beach: 3 } },
      { t: "A great pool with a swim-up bar", pts: { pool: 3 } },
      { t: "A bit of both", pts: { beach: 1, pool: 1 } } ] },
    { q: "Adventure or laid back?", a: [
      { t: "Adventure. I want to do things", pts: { adventure: 3 } },
      { t: "Laid back. Nothing on the schedule", pts: { calm: 3 } },
      { t: "One activity a day, then relax", pts: { adventure: 1, calm: 1 } } ] },
    { q: "Butler suite or keep it inexpensive?", a: [
      { t: "Butler suite, please", pts: { luxury: 3 } },
      { t: "Keep it inexpensive", pts: { value: 3 } },
      { t: "A nice room at a fair price", pts: { luxury: 1, value: 1 } } ] },
    { q: "What are your evenings like?", a: [
      { t: "Out late: music, bars, people", pts: { lively: 3 } },
      { t: "Dinner, a walk, early night", pts: { calm: 2, intimate: 1 } },
      { t: "A show or a drink, then bed", pts: { lively: 1, calm: 1 } } ] },
    { q: "Small and intimate, or big with lots going on?", a: [
      { t: "Small and intimate", pts: { intimate: 3 } },
      { t: "Big, with lots to choose from", pts: { lively: 1, dining: 1, pool: 1 } },
      { t: "Somewhere in the middle", pts: { calm: 1, lively: 1 } } ] },
    { q: "How much does the food matter?", a: [
      { t: "A lot. I plan the trip around meals", pts: { dining: 3 } },
      { t: "Good meals are a bonus", pts: { dining: 1 } },
      { t: "I just want it easy and good enough", pts: { value: 1, calm: 1 } } ] },
    { q: "Which sounds like your perfect day?", a: [
      { t: "Snorkeling, diving or a waterfall hike", pts: { adventure: 3 } },
      { t: "A sunset walk on a long beach", pts: { beach: 2, calm: 1 } },
      { t: "Poolside cocktails with a view", pts: { pool: 2, luxury: 1 } } ] },
    { q: "Private hideaway or in the middle of the action?", a: [
      { t: "A private hideaway", pts: { intimate: 3 } },
      { t: "In the middle of the action", pts: { lively: 2, dining: 1 } },
      { t: "Quiet room, action close by", pts: { calm: 1, lively: 1 } } ] },
    { q: "Who is coming?", a: [
      { t: "Just us, for a honeymoon or anniversary", pts: { intimate: 2, luxury: 1 } },
      { t: "Friends or a big celebration", pts: { lively: 2, pool: 1 } },
      { t: "We just need to unwind", pts: { calm: 2, beach: 1 } } ] },
    { q: "How do you want to feel when you get home?", a: [
      { t: "Energized by new experiences", pts: { adventure: 2, lively: 1 } },
      { t: "Completely rested", pts: { calm: 3 } },
      { t: "Spoiled", pts: { luxury: 2, dining: 1 } } ] },
    { q: "Anything you must have? Tick any that matter, then continue.", must: true }
  ],
  mustHave: [
    { id: "sushi", label: "Sushi on site" },
    { id: "teppan", label: "Teppanyaki (Kimonos)" },
    { id: "bikes", label: "Bicycles and bike trails" },
    { id: "golf", label: "Golf with green fees included" },
    { id: "swimup", label: "Swim-up rooms" },
    { id: "overwater", label: "Overwater bungalows" },
    { id: "privpool", label: "A suite with a private pool" },
    { id: "rooftop", label: "A rooftop pool and bar" },
    { id: "island", label: "A private offshore island" },
    { id: "sister", label: "Free access to a nearby sister resort" }
  ],
  mustNote: "Every answer here was checked against that resort\u2019s own pages on sandals.com (restaurants, rooms and activities) in December 2026. A resort is matched only on what its own pages list. Resorts change, so an agent confirms before you book.",

  /* ids: letters and digits only. Scores are lively, calm, adventure, luxury, value, pool, beach, dining, intimate. */
  options: [
    { id: "montegobay", name: "Sandals Jamaica Montego Bay", place: "Montego Bay, Jamaica", blurb: "The original, lively flagship on a private white-sand beach, close to the airport.", url: "https://www.sandals.com/montego-bay/?referral=134793&agentid=ROBSOL908", verified: true,
      cost: { lo: 500, hi: 500 },
      s: { lively: 2, calm: 1, adventure: 1, luxury: 1, value: 2, pool: 1, beach: 3, dining: 3, intimate: 0 }, f: ["sushi", "swimup", "privpool", "sister"] },
    { id: "ocho", name: "Sandals Jamaica Ocho Rios", place: "Ocho Rios, Jamaica", blurb: "A big, busy resort with many restaurants and bars, known for some of the lower entry prices.", url: "https://www.sandals.com/ocho-rios/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 3, calm: 0, adventure: 1, luxury: 1, value: 3, pool: 2, beach: 2, dining: 3, intimate: 0 }, f: ["sushi", "teppan", "golf", "privpool"] },
    { id: "dunns", name: "Sandals Jamaica Dunn's River", place: "Ocho Rios, Jamaica", blurb: "Lively and upscale, with butler suites and a location near Dunn's River Falls.", url: "https://www.sandals.com/dunns-river/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 580, hi: 960 },
      s: { lively: 2, calm: 1, adventure: 2, luxury: 3, value: 1, pool: 2, beach: 1, dining: 2, intimate: 1 }, f: ["sushi", "golf", "swimup", "privpool"] },
    { id: "royalplantation", name: "Sandals Jamaica Royal Plantation", place: "Ocho Rios, Jamaica", blurb: "A small, quiet, romantic resort where every suite comes with butler service.", url: "https://www.sandals.com/royal-plantation/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 0, calm: 3, adventure: 0, luxury: 3, value: 0, pool: 1, beach: 2, dining: 2, intimate: 3 }, f: ["golf", "privpool", "sister"] },
    { id: "southcoast", name: "Sandals Jamaica South Coast", place: "Whitehouse, Jamaica", blurb: "Relaxed and good value, with a big pool, swim-up rooms and a nature-preserve setting.", url: "https://www.sandals.com/south-coast/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 560, hi: 560 },
      s: { lively: 1, calm: 2, adventure: 1, luxury: 2, value: 3, pool: 3, beach: 2, dining: 1, intimate: 1 }, f: ["sushi", "swimup", "overwater", "privpool"] },
    { id: "negril", name: "Sandals Jamaica Negril", place: "Negril, Jamaica", blurb: "Easygoing and beachfront on Seven Mile Beach, with calm water and sunsets.", url: "https://www.sandals.com/negril/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 540, hi: 540 },
      s: { lively: 1, calm: 3, adventure: 1, luxury: 1, value: 2, pool: 1, beach: 3, dining: 1, intimate: 1 }, f: ["teppan", "swimup", "privpool"] },
    { id: "caribbeancay", name: "Sandals Jamaica Caribbean Cay", place: "Montego Bay, Jamaica", blurb: "A private-island hideaway that is quiet, romantic and close to the airport.", url: "https://www.sandals.com/caribbean-cay/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 0, calm: 3, adventure: 0, luxury: 2, value: 2, pool: 1, beach: 2, dining: 1, intimate: 3 }, f: ["swimup", "overwater", "privpool", "island", "sister"] },
    { id: "grandbay", name: "Sandals St. Lucia Grand Bay", place: "Pigeon Island, Saint Lucia", blurb: "A scenic peninsula resort with big views, a lively pool scene and premium suites.", url: "https://www.sandals.com/grand-bay/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 632, hi: 1100 },
      s: { lively: 2, calm: 1, adventure: 2, luxury: 3, value: 0, pool: 3, beach: 2, dining: 2, intimate: 1 }, f: ["sushi", "teppan", "golf", "swimup", "overwater", "privpool", "sister"] },
    { id: "halcyon", name: "Sandals St. Lucia Halcyon Beach", place: "Saint Lucia", blurb: "Quiet and garden-like, with a long river-style pool and a calm, mature feel.", url: "https://www.sandals.com/halcyon-beach/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 0, calm: 3, adventure: 1, luxury: 1, value: 2, pool: 3, beach: 1, dining: 1, intimate: 2 }, f: ["sushi", "teppan", "golf", "swimup", "privpool", "sister"] },
    { id: "latoc", name: "Sandals St. Lucia La Toc", place: "Castries, Saint Lucia", blurb: "A hillside resort with big views and butler-service suites at friendly prices.", url: "https://www.sandals.com/la-toc/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 0, calm: 2, adventure: 1, luxury: 3, value: 2, pool: 1, beach: 1, dining: 1, intimate: 2 }, f: ["sushi", "teppan", "golf", "privpool", "sister"] },
    { id: "royalbarbados", name: "Sandals Royal Barbados", place: "St. Lawrence Gap, Barbados", blurb: "All-suite and busy, with lots of pools, a rooftop bar, standout dining and nightlife nearby.", url: "https://www.sandals.com/royal-barbados/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 640, hi: 1120 },
      s: { lively: 3, calm: 0, adventure: 1, luxury: 2, value: 0, pool: 3, beach: 1, dining: 3, intimate: 0 }, f: ["swimup", "privpool", "rooftop", "sister"] },
    { id: "barbados", name: "Sandals Barbados", place: "Dover Beach, Barbados", blurb: "A smaller resort within reach of Barbados nightlife, sharing amenities with its bigger sister.", url: "https://www.sandals.com/sandals-barbados/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 2, calm: 1, adventure: 2, luxury: 1, value: 2, pool: 2, beach: 2, dining: 2, intimate: 1 }, f: ["sushi", "teppan", "swimup", "rooftop", "sister"] },
    { id: "antigua", name: "Sandals Antigua", place: "Dickenson Bay, Antigua", blurb: "A romantic beachfront resort with a large pool and a more relaxed, mature crowd.", url: "https://www.sandals.com/sandals-antigua/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 600, hi: 1040 },
      s: { lively: 1, calm: 2, adventure: 0, luxury: 1, value: 2, pool: 3, beach: 3, dining: 1, intimate: 2 }, f: ["sushi", "teppan", "privpool"] },
    { id: "grenada", name: "Sandals Grenada", place: "Pink Gin Beach, Grenada", blurb: "Food-focused, with private-pool suites and good access to diving and the island.", url: "https://www.sandals.com/sandals-grenada/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { lo: 620, hi: 1000 },
      s: { lively: 1, calm: 2, adventure: 3, luxury: 2, value: 1, pool: 2, beach: 2, dining: 3, intimate: 1 }, f: ["sushi", "teppan", "swimup", "privpool"] },
    { id: "stvincent", name: "Sandals St. Vincent", place: "Buccament Bay, St. Vincent", blurb: "A newer, secluded resort with overwater villas, butler service and a serene feel.", url: "https://www.sandals.com/sandals-saint-vincent/?referral=134793&agentid=ROBSOL908", verified: true,
      cost: { lo: 818, hi: 1400 },
      s: { lively: 0, calm: 3, adventure: 2, luxury: 3, value: 0, pool: 2, beach: 1, dining: 1, intimate: 3 }, f: ["sushi", "bikes", "swimup", "overwater", "privpool"] },
    { id: "curacao", name: "Sandals Curaçao", place: "Willemstad, Curaçao", blurb: "A modern resort for active travelers, with standout pools and excellent diving and snorkeling.", url: "https://www.sandals.com/sandals-curacao/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 1, calm: 1, adventure: 3, luxury: 2, value: 1, pool: 3, beach: 1, dining: 2, intimate: 1 }, f: ["sushi", "bikes", "swimup", "privpool"] },
    { id: "nassau", name: "Sandals Bahamas Nassau", place: "Nassau, Bahamas", blurb: "A lively, quick trip from the U.S., with a private offshore island for day trips.", url: "https://www.sandals.com/nassau/?referral=134793&agentid=ROBSOL908", verified: false,
      cost: { tbc: true },
      s: { lively: 3, calm: 0, adventure: 2, luxury: 1, value: 2, pool: 1, beach: 2, dining: 2, intimate: 0 }, f: ["sushi", "teppan", "swimup", "privpool", "island"] }
  ]
};
