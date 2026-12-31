/* =============================================================================
   THEME PARK QUIZ DATA  -  "Which kind of park fits you?"
   Same format as rental-quiz-data.js. Six attraction styles; edit an entry in  options  to change it.
   TRAITS: thrill, kids, characters, water, animals, shows, calm, value
   These are general park styles, not specific parks or tickets. Prices, hours and height rules vary; confirm before you buy.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.parkquiz = {
  heading: "Park Match",
  noun: "park style",
  intro: "Ten quick questions about how you like to play. We match your answers to the kind of park or attraction most likely to suit your group.",
  disclaimer: "Matches are a starting point based on general park styles, not a guarantee. Ride height rules, hours and ticket types vary by park, so confirm details and cancellation terms before you buy.",
  commissionNote: "I may earn a commission if you buy tickets through these links. Water parks, zoos, shows and tours are arranged through an agent.",
  costNote: "",
  labels: { thrill: 'big thrills', kids: 'young-kid friendly', characters: 'characters and storytelling', water: 'water and splash fun', animals: 'animals and nature', shows: 'shows and evening fun', calm: 'a slower pace', value: 'good value' },
  questions: [
    { q: "Who is coming?", a: [
      { t: "Adults only", pts: { thrill: 2, shows: 1 } },
      { t: "Family with little kids", pts: { kids: 3, characters: 1 } },
      { t: "Family with teens", pts: { thrill: 2, water: 1, value: 1 } },
      { t: "Multi-generation group", pts: { calm: 2, animals: 1, shows: 1 } } ] },
    { q: "What does the perfect ride feel like?", a: [
      { t: "Fast, high and loud", pts: { thrill: 3 } },
      { t: "A story I can step into", pts: { characters: 3 } },
      { t: "A splash on a hot day", pts: { water: 3 } },
      { t: "Gentle and scenic", pts: { calm: 2, animals: 1 } } ] },
    { q: "How do your kids feel about characters?", a: [
      { t: "They want to meet every one", pts: { characters: 3, kids: 2 } },
      { t: "Fun, but not the point", pts: { characters: 1 } },
      { t: "No kids, or they have outgrown them", pts: { thrill: 1 } } ] },
    { q: "How do you handle crowds and lines?", a: [
      { t: "I will pay to skip them", pts: { thrill: 1, shows: 1 } },
      { t: "I can wait for the good stuff", pts: { thrill: 2, characters: 1 } },
      { t: "Lines make me crazy", pts: { calm: 2, animals: 1, water: 1 } } ] },
    { q: "Hot weather plans?", a: [
      { t: "Bring on the heat and the slides", pts: { water: 3 } },
      { t: "Some shade and breaks, please", pts: { calm: 1, animals: 1, shows: 1 } },
      { t: "I want air conditioning when I can get it", pts: { shows: 2, characters: 1 } } ] },
    { q: "How long do you want to stay?", a: [
      { t: "A few hours", pts: { calm: 2, animals: 1, value: 1 } },
      { t: "All day, open to close", pts: { thrill: 2, characters: 1, water: 1 } },
      { t: "Several days of different things", pts: { characters: 2, shows: 1, thrill: 1 } } ] },
    { q: "What about the evening?", a: [
      { t: "Fireworks and a show", pts: { shows: 3, characters: 1 } },
      { t: "A relaxed dinner", pts: { calm: 2, shows: 1 } },
      { t: "Back to the hotel to rest", pts: { value: 1, calm: 1 } } ] },
    { q: "Interested in animals?", a: [
      { t: "Yes. Safaris, aquariums and encounters", pts: { animals: 3 } },
      { t: "A little, as one stop", pts: { animals: 1 } },
      { t: "Not really", pts: { thrill: 1, characters: 1 } } ] },
    { q: "Budget style?", a: [
      { t: "Keep it simple and affordable", pts: { value: 3, calm: 1 } },
      { t: "Comfortable mid-range", pts: { value: 1, water: 1, animals: 1 } },
      { t: "Splurge for the full experience", pts: { characters: 2, shows: 1, thrill: 1 } } ] },
    { q: "Pick a souvenir.", a: [
      { t: "A coaster photo", pts: { thrill: 2 } },
      { t: "Ears, a wand or a plush", pts: { characters: 2, kids: 1 } },
      { t: "A shark tooth or sea-life plush", pts: { animals: 2, water: 1 } },
      { t: "A show program", pts: { shows: 2 } } ] }
  ],
  options: [
    { id: "coaster", name: "Thrill and coaster park", place: "Big rides and bragging rights", blurb: "A park built around coasters, drops and fast rides. Best for teens and adults who want the biggest rush. Check height rules before you go.",
      url: "https://www.funjet.com/destinations/theme-parks/universal-orlando/?pLCode=908472ROSO", verified: true,
      s: { thrill: 3, kids: 0, characters: 0, water: 0, animals: 0, shows: 1, calm: 0, value: 2 } },
    { id: "character", name: "Family character park", place: "Stories, characters and little-kid magic", blurb: "A park with themed lands, gentle rides, meet-and-greets and fireworks. A great fit for younger kids and anyone who loves the story.",
      url: "https://www.funjet.com/destinations/theme-parks/walt-disney-world/?pLCode=908472ROSO", verified: true,
      s: { thrill: 1, kids: 3, characters: 3, water: 0, animals: 0, shows: 3, calm: 1, value: 0 } },
    { id: "water", name: "Water park", place: "Slides, wave pools and lazy rivers", blurb: "A day built around water: slides for the bold and a lazy river for everyone else. Ideal for hot weather and a mix of ages.",
      agent: true,
      s: { thrill: 2, kids: 2, characters: 0, water: 3, animals: 0, shows: 0, calm: 1, value: 2 } },
    { id: "zoo", name: "Zoo, safari or aquarium", place: "Animals and a slower pace", blurb: "Walk-through habitats, feedings and encounters. It works well for all ages and for groups who want less rush and more to see.",
      agent: true,
      s: { thrill: 0, kids: 2, characters: 0, water: 1, animals: 3, shows: 1, calm: 3, value: 2 } },
    { id: "show", name: "Show or dinner attraction", place: "An evening out, indoors", blurb: "Dinner shows, theater and live events. Good for adults, mixed-age groups and a cool break from the heat.",
      agent: true,
      s: { thrill: 0, kids: 1, characters: 1, water: 0, animals: 0, shows: 3, calm: 2, value: 1 } },
    { id: "tour", name: "Tour or sightseeing pass", place: "See more, wait less", blurb: "A pass or guided tour that bundles several sights. A good value for curious travelers who want variety without a long day in one place.",
      agent: true,
      s: { thrill: 0, kids: 0, characters: 0, water: 0, animals: 1, shows: 1, calm: 2, value: 3 } }
  ]
};
