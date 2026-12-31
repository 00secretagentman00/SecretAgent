/* =============================================================================
   CRUISE QUIZ DATA  -  "Which cruise line is best for you?"
   Same format as sandals-quiz-data.js (read the notes at the top of that file).
   Every answer adds points to traits; each cruise line has a 0 to 3 score per trait.
   TRAITS: family, adult, value, luxury, thrill, dining, relax, party, shows
   Descriptions are general brand styles. Ships and offers change, so confirm details.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.cruisequiz = {
  costUnit: "a night per cabin for two",
  costWeekLabel: "7-night balcony cabin for two",
  costSrc: "Cruise Fever",
  costUrl: "https://cruisefever.net/cruise-lines-with-the-cheapest-7-day-cruises-out-of-florida-average-price-comparison/",
  costNote: "Average prices for a 7-night balcony cabin for two, including taxes, fees and gratuities, on Florida sailings from May 2024 through April 2026 (Cruise Fever). Disney and Virgin had one published port, so their figure is a single number. Flights, drinks, excursions and extras are not included, and inside cabins cost less.",
  heading: "Cruise Match",
  noun: "cruise line",
  intro: "Ten quick questions about your style. We match your answers to the cruise line most likely to suit you.",
  disclaimer: "Matches are a starting point based on general cruise-line styles, not a guarantee. Ships, itineraries and prices change, so confirm details before you book.",
  commissionNote: "I may earn a commission if you book through these links.",
  labels: { family: 'great for families', adult: 'an adult-focused feel', value: 'good value', luxury: 'a more upscale feel', thrill: 'big thrills on board', dining: 'standout dining', relax: 'a relaxed pace', party: 'a lively, social scene', shows: 'big entertainment and shows' },

  questions: [
    { q: "Who is sailing?", a: [
      { t: "Our family, kids included", pts: { family: 3 } },
      { t: "Just the adults", pts: { adult: 3 } },
      { t: "A group of friends", pts: { party: 2, value: 1 } } ] },
    { q: "Big ship with everything, or a smaller, quieter feel?", a: [
      { t: "Big ship with everything", pts: { thrill: 2, shows: 1, party: 1 } },
      { t: "Quieter and more refined", pts: { relax: 2, luxury: 1 } },
      { t: "Somewhere in between", pts: { relax: 1, shows: 1 } } ] },
    { q: "Splurge or keep it inexpensive?", a: [
      { t: "Splurge. Make it special", pts: { luxury: 3 } },
      { t: "Keep it inexpensive", pts: { value: 3 } },
      { t: "A fair price for a good experience", pts: { value: 1, luxury: 1 } } ] },
    { q: "Do you want kids on board?", a: [
      { t: "Yes, plenty of kids' fun", pts: { family: 3 } },
      { t: "No, I'd rather an adults-only feel", pts: { adult: 3 } },
      { t: "Don't mind either way", pts: { value: 1 } } ] },
    { q: "How much do the meals matter?", a: [
      { t: "A lot. I want great restaurants", pts: { dining: 3 } },
      { t: "Plenty of casual choices is fine", pts: { value: 1, family: 1 } },
      { t: "Surprise me with something new", pts: { dining: 1, adult: 1 } } ] },
    { q: "What are your evenings like?", a: [
      { t: "Dancing, bars and a party", pts: { party: 3 } },
      { t: "A big show, then a quiet drink", pts: { shows: 2, relax: 1 } },
      { t: "Early night after a good dinner", pts: { relax: 3 } } ] },
    { q: "Which sounds like your perfect sea day?", a: [
      { t: "Waterslides and thrill rides", pts: { thrill: 3 } },
      { t: "Spa, a book and a quiet deck", pts: { relax: 2, luxury: 1 } },
      { t: "Pool, music and meeting people", pts: { party: 2, value: 1 } } ] },
    { q: "What kind of entertainment?", a: [
      { t: "Characters and storytelling", pts: { family: 2, shows: 2 } },
      { t: "Big-production stage shows", pts: { shows: 3 } },
      { t: "Live music and clubs", pts: { party: 2, adult: 1 } } ] },
    { q: "Casual or dressy?", a: [
      { t: "Flip-flops all the way", pts: { value: 1, party: 1, family: 1 } },
      { t: "A little polish in the evening", pts: { luxury: 2, dining: 1 } },
      { t: "Whatever is comfortable", pts: { relax: 1 } } ] },
    { q: "How do you want to feel when you get home?", a: [
      { t: "Thrilled and worn out", pts: { thrill: 2, party: 1 } },
      { t: "Completely rested", pts: { relax: 3 } },
      { t: "Spoiled", pts: { luxury: 2, dining: 1 } } ] }
  ],

  /* id letters and digits only. Scores: family, adult, value, luxury, thrill, dining, relax, party, shows */
  options: [
    { id: "carnival", name: "Carnival Cruise Line", place: "Casual, lively, great value", blurb: "Fun-focused ships with a casual party feel, lots of family options and some of the lower fares at sea.", url: "#shop-cruise", verified: false,
      cost: { lo: 367, hi: 381, week: { lo: 2568, hi: 2664 } },
      s: { family: 2, adult: 0, value: 3, luxury: 0, thrill: 2, dining: 1, relax: 0, party: 3, shows: 2 } },
    { id: "celebrity", name: "Celebrity Cruises", place: "Modern, refined, upscale", blurb: "A polished, adult-leaning experience with strong dining, calm spaces and spa-style relaxation.", url: "#shop-cruise", verified: false,
      cost: { lo: 392, hi: 444, week: { lo: 2741, hi: 3109 } },
      s: { family: 1, adult: 3, value: 1, luxury: 3, thrill: 0, dining: 3, relax: 3, party: 1, shows: 1 } },
    { id: "royal", name: "Royal Caribbean", place: "Big ships, big thrills", blurb: "Giant ships packed with thrill rides, big shows and activities for every age.", url: "#shop-cruise", verified: false,
      cost: { lo: 442, hi: 645, week: { lo: 3092, hi: 4518 } },
      s: { family: 3, adult: 1, value: 2, luxury: 1, thrill: 3, dining: 2, relax: 1, party: 2, shows: 3 } },
    { id: "virgin", name: "Virgin Voyages", place: "Adults-only, hip, social", blurb: "An adults-only line with a stylish, social feel and a strong focus on dining and nightlife.", url: "#shop-cruise", verified: false,
      cost: { lo: 745, hi: 745, week: { lo: 5212, hi: 5212 } },
      s: { family: 0, adult: 3, value: 1, luxury: 2, thrill: 1, dining: 3, relax: 2, party: 3, shows: 2 } },
    { id: "msc", name: "MSC Cruises", place: "European flair, good value", blurb: "Large, modern ships with a European feel, family-friendly options and competitive prices.", url: "#shop-cruise", verified: false,
      cost: { lo: 307, hi: 344, week: { lo: 2146, hi: 2409 } },
      s: { family: 2, adult: 1, value: 3, luxury: 1, thrill: 1, dining: 2, relax: 1, party: 1, shows: 2 } },
    { id: "disney", name: "Disney Cruise Line", place: "Family storytelling at sea", blurb: "Family-first sailings with character moments, themed shows and kids' clubs, plus adults-only spaces to escape to.", url: "#shop-cruise", verified: false,
      cost: { lo: 980, hi: 980, week: { lo: 6859, hi: 6859 } },
      s: { family: 3, adult: 1, value: 0, luxury: 2, thrill: 1, dining: 2, relax: 1, party: 0, shows: 3 } },
    { id: "ncl", name: "Norwegian Cruise Line", place: "Freestyle cruising, flexible and casual", blurb: "Our preferred cruise line. Relaxed, flexible sailings with no fixed dining times, casual dress and many restaurant choices on board. A good fit if you like to set your own pace.", url: "https://www.ncl.com?insider=xwpe5-kira-solomon", verified: true,
      cost: { tbc: true },
      s: { family: 2, adult: 1, value: 2, luxury: 1, thrill: 2, dining: 3, relax: 1, party: 2, shows: 2 } }
  ]
};
