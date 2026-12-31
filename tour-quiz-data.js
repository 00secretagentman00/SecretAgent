/* =============================================================================
   TOUR QUIZ DATA  -  "Which kind of tour fits you?"
   Same format as rental-quiz-data.js. Six tour styles; edit an entry in  options  to change it.
   TRAITS: history, food, adventure, nature, relax, social, easy, value
   These are general tour styles, not specific operators or prices. Availability, group size and fitness requirements vary.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.tourquiz = {
  heading: "Tour Match",
  noun: "tour style",
  intro: "Ten quick questions about how you like to explore. We match your answers to the kind of tour most likely to suit you.",
  disclaimer: "Matches are a starting point based on general tour styles, not a guarantee. Fitness levels, group sizes, pickup points and cancellation terms vary by operator, so confirm details before you book.",
  commissionNote: "I may earn a commission if you book through these links.",
  costNote: "",
  labels: { history: 'history and culture', food: 'food and drink', adventure: 'active adventure', nature: 'nature and wildlife', relax: 'a relaxed pace', social: 'meeting other travelers', easy: 'easy logistics', value: 'good value' },
  questions: [
    { q: "Who is coming?", a: [
      { t: "Just the two of us", pts: { relax: 1, food: 1 } },
      { t: "Family with kids", pts: { easy: 2, nature: 1 } },
      { t: "Friends", pts: { social: 2, adventure: 1, food: 1 } },
      { t: "Solo traveler", pts: { social: 3 } } ] },
    { q: "What do you most want to see?", a: [
      { t: "Old towns, museums and landmarks", pts: { history: 3 } },
      { t: "Markets, kitchens and tasting rooms", pts: { food: 3 } },
      { t: "Wildlife, reefs and views", pts: { nature: 3 } },
      { t: "Whatever gets my heart racing", pts: { adventure: 3 } } ] },
    { q: "How active do you want to be?", a: [
      { t: "Very. Hike, paddle, zip", pts: { adventure: 3, nature: 1 } },
      { t: "Some walking is fine", pts: { history: 1, food: 1, nature: 1 } },
      { t: "Mostly sitting. Let the vehicle do the work", pts: { relax: 2, easy: 2 } } ] },
    { q: "How big a group do you like?", a: [
      { t: "Private, just us", pts: { relax: 2, easy: 1 } },
      { t: "A small group of ten or fewer", pts: { social: 1, food: 1, history: 1 } },
      { t: "A big group is fine and usually cheaper", pts: { value: 3, social: 1 } } ] },
    { q: "How long should the tour last?", a: [
      { t: "A couple of hours", pts: { easy: 2, value: 1 } },
      { t: "Half a day", pts: { food: 1, history: 1, nature: 1 } },
      { t: "A full day or more", pts: { adventure: 2, nature: 1, history: 1 } } ] },
    { q: "How do you want to get around?", a: [
      { t: "On foot", pts: { history: 2, food: 2 } },
      { t: "Bus or van", pts: { easy: 2, value: 1 } },
      { t: "Boat", pts: { nature: 2, relax: 1 } },
      { t: "Bike, kayak or trail", pts: { adventure: 3 } } ] },
    { q: "How much planning do you want to do?", a: [
      { t: "None. Pick me up and go", pts: { easy: 3 } },
      { t: "A little. I like knowing the plan", pts: { history: 1, food: 1 } },
      { t: "I will plan it all myself", pts: { adventure: 1, value: 1 } } ] },
    { q: "Pick a meal.", a: [
      { t: "Street food with a local guide", pts: { food: 3, social: 1 } },
      { t: "A long lunch with a view", pts: { relax: 2, food: 1 } },
      { t: "A packed lunch on the trail", pts: { adventure: 2, nature: 1 } } ] },
    { q: "What is your budget style?", a: [
      { t: "Keep it simple and affordable", pts: { value: 3 } },
      { t: "Comfortable mid-range", pts: { value: 1, easy: 1 } },
      { t: "Splurge on something special", pts: { relax: 2, food: 1, nature: 1 } } ] },
    { q: "What will you remember?", a: [
      { t: "A story from the guide", pts: { history: 2, social: 1 } },
      { t: "A taste I had never tried", pts: { food: 2 } },
      { t: "An animal or a view", pts: { nature: 2 } },
      { t: "A moment that scared me a little", pts: { adventure: 2 } } ] }
  ],
  options: [
    { id: "walking", name: "Guided walking tour", place: "History and local stories on foot", blurb: "A local guide leads you through old streets, landmarks and neighborhoods. A low-cost way to get oriented on the first day.",
      url: "https://www.funjet.com/amstar/?pLCode=908472ROSO", verified: false,
      s: { history: 3, food: 1, adventure: 0, nature: 0, relax: 1, social: 2, easy: 2, value: 3 } },
    { id: "food", name: "Food and drink tour", place: "Taste the place", blurb: "Market visits, tastings and cooking classes with someone who knows where to eat. Come hungry.",
      url: "#agent", verified: false,
      s: { history: 1, food: 3, adventure: 0, nature: 0, relax: 2, social: 2, easy: 2, value: 1 } },
    { id: "adventure", name: "Adventure excursion", place: "Zip lines, kayaks, hikes and reefs", blurb: "An active day outdoors with the gear and a guide included. Best for travelers who would rather do than watch.",
      url: "https://www.funjet.com/amstar/?pLCode=908472ROSO", verified: false,
      s: { history: 0, food: 0, adventure: 3, nature: 2, relax: 0, social: 2, easy: 1, value: 1 } },
    { id: "wildlife", name: "Nature and wildlife tour", place: "Boats, safaris and scenic drives", blurb: "A guided trip to see animals, waterfalls and big views. A good match for families and curious travelers.",
      url: "https://www.funjet.com/amstar/?pLCode=908472ROSO", verified: false,
      s: { history: 0, food: 0, adventure: 1, nature: 3, relax: 2, social: 1, easy: 2, value: 2 } },
    { id: "bus", name: "Hop-on, hop-off or coach tour", place: "The easy way to see the highlights", blurb: "A set route with commentary and the freedom to get off where you like. Great when you want simple logistics and a good price.",
      url: "https://www.funjet.com/amstar/?pLCode=908472ROSO", verified: false,
      s: { history: 2, food: 0, adventure: 0, nature: 1, relax: 2, social: 1, easy: 3, value: 3 } },
    { id: "private", name: "Private guide or day trip", place: "Your pace, your plan", blurb: "A guide and a vehicle just for your group, with the day built around what you want to see. The splurge option for special trips.",
      url: "#agent", verified: false,
      s: { history: 2, food: 2, adventure: 1, nature: 2, relax: 3, social: 0, easy: 3, value: 0 } }
  ]
};
