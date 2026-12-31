/* =============================================================================
   HOTEL BRAND QUIZ DATA  -  "Which hotel brand is best for you?"
   Same format as sandals-quiz-data.js (read the notes at the top of that file).
   The four brands are Hilton, Hyatt, Marriott and IHG (the "other brand"; swap it by
   editing its entry in  options  below).
   TRAITS: luxury, value, family, business, boutique, resort, wellness, network, unique
   Descriptions are general brand styles; every brand spans many price levels. Confirm details.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.hotelquiz = {
  costUnit: "a night per room",
  costSrc: "PwC",
  costNote: "U.S. average daily rates by hotel tier, PwC's May 2026 forecast for 2026. Each of these companies runs hotels in several tiers, so the range shown is midscale to upper upscale, with luxury listed above it. City, season and events can move a rate a lot. Taxes and resort fees are extra.",
  heading: "Hotel Match",
  noun: "hotel brand",
  intro: "Ten quick questions about your style. We match your answers to the hotel brand most likely to suit you.",
  disclaimer: "Matches are a starting point based on general brand styles, not a guarantee. Each brand includes many hotels at different price levels, so confirm details before you book.",
  commissionNote: "I may earn a commission if you book through these links.",
  labels: { luxury: 'a luxury option', value: 'good value', family: 'family-friendly stays', business: 'business-ready hotels', boutique: 'design-led, boutique style', resort: 'resort getaways', wellness: 'a wellness focus', network: 'hotels almost everywhere', unique: 'hotels with character' },

  questions: [
    { q: "Why are you traveling?", a: [
      { t: "Business", pts: { business: 3 } },
      { t: "A family vacation", pts: { family: 3 } },
      { t: "A romantic getaway", pts: { luxury: 2, boutique: 1 } },
      { t: "A beach or resort escape", pts: { resort: 3 } } ] },
    { q: "Butler-level luxury or keep it inexpensive?", a: [
      { t: "Luxury. Treat me", pts: { luxury: 3 } },
      { t: "Keep it inexpensive", pts: { value: 3 } },
      { t: "A comfortable mid-range stay", pts: { value: 1, luxury: 1 } } ] },
    { q: "Familiar and consistent, or unique and design-driven?", a: [
      { t: "Familiar and consistent", pts: { network: 2, business: 1 } },
      { t: "Unique and design-driven", pts: { boutique: 3, unique: 1 } },
      { t: "A little of each", pts: { network: 1, unique: 1 } } ] },
    { q: "How important are spa and wellness?", a: [
      { t: "Very. I plan around it", pts: { wellness: 3 } },
      { t: "Nice to have", pts: { wellness: 1 } },
      { t: "Not needed", pts: { value: 1, business: 1 } } ] },
    { q: "Will kids be along?", a: [
      { t: "Yes, often", pts: { family: 3 } },
      { t: "No kids", pts: { boutique: 1, luxury: 1 } },
      { t: "Sometimes", pts: { family: 1 } } ] },
    { q: "Where do you usually stay?", a: [
      { t: "City centers", pts: { business: 1, boutique: 1, unique: 1 } },
      { t: "Beach or resort destinations", pts: { resort: 3 } },
      { t: "Anywhere the trip takes me", pts: { network: 3 } } ] },
    { q: "What kind of room?", a: [
      { t: "A spacious suite", pts: { luxury: 1, family: 2 } },
      { t: "A simple, clean standard room", pts: { value: 2, business: 1 } },
      { t: "Something with character", pts: { unique: 2, boutique: 2 } } ] },
    { q: "Which perk would you value most?", a: [
      { t: "Free breakfast and family perks", pts: { family: 2, value: 1 } },
      { t: "A club lounge and room upgrades", pts: { luxury: 2, business: 1 } },
      { t: "Points toward free nights", pts: { network: 2, value: 1 } } ] },
    { q: "How long are your stays?", a: [
      { t: "A night or two", pts: { business: 2, value: 1 } },
      { t: "A week or more, with a kitchen", pts: { family: 2, value: 1 } },
      { t: "A mix", pts: { network: 1 } } ] },
    { q: "What should the hotel feel like?", a: [
      { t: "Polished and classic", pts: { luxury: 2, business: 1 } },
      { t: "Social and stylish", pts: { boutique: 2, unique: 1 } },
      { t: "Calm and restorative", pts: { wellness: 2, resort: 1 } } ] }
  ],

  /* id letters and digits only. Scores: luxury, value, family, business, boutique, resort, wellness, network, unique */
  options: [
    { id: "hilton", name: "Hilton", place: "Reliable and family-friendly", blurb: "A huge, dependable network from budget-friendly to luxury, with strong family and business options.", url: "https://www.funjet.com/?pLCode=908472ROSO", verified: false,
      cost: { lo: 98, hi: 233, markets: [{ m: "Midscale", lo: 98, hi: 98, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper midscale", lo: 136, hi: 136, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upscale", lo: 167, hi: 167, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper upscale", lo: 233, hi: 233, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Luxury", lo: 445, hi: 445, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }] },
      s: { luxury: 2, value: 2, family: 3, business: 3, boutique: 1, resort: 2, wellness: 1, network: 3, unique: 1 } },
    { id: "hyatt", name: "Hyatt", place: "Design, wellness and upscale", blurb: "A smaller, upscale-leaning brand known for stylish design, a wellness focus and polished service.", url: "https://vacations.travelimpressions.com/search/?plcode=908472ROSO", verified: false,
      cost: { lo: 98, hi: 233, markets: [{ m: "Midscale", lo: 98, hi: 98, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper midscale", lo: 136, hi: 136, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upscale", lo: 167, hi: 167, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper upscale", lo: 233, hi: 233, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Luxury", lo: 445, hi: 445, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }] },
      s: { luxury: 3, value: 1, family: 1, business: 2, boutique: 3, resort: 2, wellness: 3, network: 1, unique: 2 } },
    { id: "marriott", name: "Marriott", place: "The widest range of brands", blurb: "The largest hotel family, from simple everyday stays to luxury and resorts, with a brand for nearly every trip.", url: "https://www.funjet.com/?pLCode=908472ROSO", verified: false,
      cost: { lo: 98, hi: 233, markets: [{ m: "Midscale", lo: 98, hi: 98, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper midscale", lo: 136, hi: 136, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upscale", lo: 167, hi: 167, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper upscale", lo: 233, hi: 233, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Luxury", lo: 445, hi: 445, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }] },
      s: { luxury: 3, value: 2, family: 2, business: 3, boutique: 2, resort: 3, wellness: 1, network: 3, unique: 2 } },
    { id: "ihg", name: "IHG Hotels & Resorts", place: "Value, families and variety", blurb: "Home to familiar value-friendly names plus boutique and luxury picks, with plenty of family-ready hotels.", url: "https://vacations.travelimpressions.com/search/?plcode=908472ROSO", verified: false,
      cost: { lo: 98, hi: 233, markets: [{ m: "Midscale", lo: 98, hi: 98, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper midscale", lo: 136, hi: 136, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upscale", lo: 167, hi: 167, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Upper upscale", lo: 233, hi: 233, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }, { m: "Luxury", lo: 445, hi: 445, url: "https://www.pwc.com/us/en/industries/assets/pwc-2026-us-hospitality-directions-outlook-tables.pdf" }] },
      s: { luxury: 1, value: 3, family: 3, business: 2, boutique: 2, resort: 1, wellness: 1, network: 3, unique: 2 } },
    { id: "sandals", name: "Sandals Resorts", place: "Adults-only all-inclusive in the Caribbean", blurb: "A couples-only, all-inclusive resort where meals, drinks and many activities are in one price. If this is your match, go straight to Sandals or take the resort quiz to find the right resort.", routes: [["Go to Sandals", "https://www.sandals.com/?referral=134793&agentid=ROBSOL908"], ["Take the Sandals resort quiz", "#sandalsquiz"]],
      s: { luxury: 2, value: 1, family: 0, business: 0, boutique: 1, resort: 3, wellness: 2, network: 0, unique: 2 } }
  ]
};
