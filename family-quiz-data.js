/* =============================================================================
   FAMILY VACATION QUIZ  -  for ages 5 to 15, alone or as a family
   Same format as park-quiz-data.js. Each answer adds points to traits; each option scores 0-3 on every trait.
   TRAITS: water, thrills, characters, outdoors, culture, together, kids, connected, photo, treats, chill, space, value
   Options are general trip styles (a cruise, an all-inclusive resort, a rental house...), not specific suppliers. Replace the example.com links before launch.
   afterHTML shows the three age-group game buttons at the end of the quiz.
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.familyquiz = {
  heading: "Family Vacation",
  noun: "family trip",
  intro: "Twelve quick questions for kids ages 5 to 15. Take it on your own, or all together and vote on each answer. We match your answers to the kind of trip your family will love most, and then there is a game at the end.",
  disclaimer: "Matches are a starting point based on general trip styles, not a guarantee. Minimum ages, kids-club hours, Wi-Fi coverage, ride height rules and prices vary by supplier and season, so confirm details and cancellation terms before you book.",
  commissionNote: "I may earn a commission if you book through these links.",
  costNote: "",
  labels: { water: 'pools, slides and the beach', thrills: 'big thrills', characters: 'characters and stories', outdoors: 'outdoor adventure', culture: 'museums and city sights', together: 'time together as a family', kids: 'making friends your own age', connected: 'staying connected', photo: 'photo-worthy spots', treats: 'dessert and treats', chill: 'slowing down', space: 'room to spread out', value: 'good value' },
  questions: [
    { q: "Pick a dessert!", a: [
      { t: "An ice cream sundae bar, any time I want", pts: { treats: 3, kids: 1 } },
      { t: "Cotton candy and funnel cake", pts: { treats: 2, thrills: 1, characters: 1 } },
      { t: "S'mores over a campfire", pts: { outdoors: 2, together: 2, chill: 1 } },
      { t: "A fancy pastry from a bakery I just found", pts: { culture: 2, treats: 1, photo: 1 } },
      { t: "Something we bake or make together", pts: { space: 2, together: 2, value: 1 } } ] },
    { q: "What is the best thing to DO on vacation?", a: [
      { t: "Swim, slide and splash", pts: { water: 3 } },
      { t: "Ride the fastest rides", pts: { thrills: 3 } },
      { t: "Hike, explore and look for animals", pts: { outdoors: 3 } },
      { t: "Visit museums and see the sights", pts: { culture: 3 } },
      { t: "Build sandcastles and hunt for shells", pts: { water: 2, chill: 2, outdoors: 1 } } ] },
    { q: "Who do you like to hang out with?", a: [
      { t: "Other kids my age, doing our own thing", pts: { kids: 3 } },
      { t: "My whole family, all together", pts: { together: 3 } },
      { t: "A mix: some friends, some family", pts: { kids: 1, together: 1, chill: 1 } },
      { t: "Just me with a book or a game", pts: { chill: 2, connected: 1, space: 1 } } ] },
    { q: "How important is Wi-Fi?", a: [
      { t: "I need it all day", pts: { connected: 3 } },
      { t: "Some, for photos and calling home", pts: { connected: 1, photo: 1 } },
      { t: "I would love a break from screens", pts: { outdoors: 2, chill: 1, together: 1 } } ] },
    { q: "How social-media worthy should it be?", a: [
      { t: "Every spot should be camera-ready", pts: { photo: 3 } },
      { t: "A few great photos is plenty", pts: { photo: 1, culture: 1 } },
      { t: "Not my thing. I just want to have fun", pts: { chill: 1, outdoors: 1, together: 1 } } ] },
    { q: "What weather sounds perfect?", a: [
      { t: "Hot and sunny all day", pts: { water: 3, chill: 1 } },
      { t: "Any weather, as long as there is indoor fun", pts: { culture: 2, characters: 1, thrills: 1 } },
      { t: "Cool and cozy with a fireplace", pts: { chill: 2, outdoors: 1, space: 1 } } ] },
    { q: "Where do you want to sleep?", a: [
      { t: "A big house with a kitchen and room for everyone", pts: { space: 3, together: 1, value: 1 } },
      { t: "A cabin with bunk beds in the woods", pts: { outdoors: 2, space: 2, together: 1 } },
      { t: "A cabin on a ship with a balcony", pts: { photo: 1, kids: 1, treats: 1 } },
      { t: "A hotel with a pool right outside", pts: { water: 2, kids: 1 } } ] },
    { q: "What is mealtime like?", a: [
      { t: "Eat anything, any time, as much as I want", pts: { treats: 2, kids: 1, chill: 1 } },
      { t: "Pizza, burgers and fries", pts: { value: 1, characters: 1, thrills: 1 } },
      { t: "We cook our own food together", pts: { space: 2, together: 2, value: 1 } },
      { t: "Try new foods from local places", pts: { culture: 3, photo: 1 } } ] },
    { q: "How do you like your days planned?", a: [
      { t: "Lots to do, all planned out for us", pts: { kids: 1, characters: 1, thrills: 1, treats: 1 } },
      { t: "A little plan and a little surprise", pts: { culture: 1, outdoors: 1, photo: 1 } },
      { t: "No plan. Just relax and see what happens", pts: { chill: 3, space: 1 } } ] },
    { q: "How would you like to get there?", a: [
      { t: "Fly on a plane", pts: { culture: 1, thrills: 1, characters: 1 } },
      { t: "A road trip with snacks and music", pts: { outdoors: 1, value: 2, together: 2 } },
      { t: "Hop on a big ship", pts: { water: 1, kids: 2, treats: 1 } } ] },
    { q: "What about meeting characters and mascots?", a: [
      { t: "Yes! I want to meet them all", pts: { characters: 3 } },
      { t: "Fun, but not the main thing", pts: { characters: 1 } },
      { t: "No thanks. I am too cool for that", pts: { thrills: 1, culture: 1 } } ] },
    { q: "For the grown-ups: what is the budget style?", a: [
      { t: "Keep it simple and affordable", pts: { value: 3, space: 1 } },
      { t: "Comfortable mid-range", pts: { value: 1, together: 1 } },
      { t: "Splurge so everything is easy and fun", pts: { kids: 2, treats: 1, chill: 1 } } ] }
  ],
  options: [
    { id: "cruise", name: "Family cruise", place: "A floating resort with a kids' club and a new port each day", blurb: "Water slides, shows, a kids' and teens' club, snacks and desserts on board, and a new place to explore every day, all in one trip. Many lines group kids by age, so a 6-year-old and a 14-year-old each get their own space.",
      url: "#shop-cruise", verified: false,
      s: { water: 3, thrills: 2, characters: 1, outdoors: 1, culture: 1, together: 2, kids: 3, connected: 1, photo: 3, treats: 3, chill: 1, space: 0, value: 2 } },
    { id: "allinc", name: "All-inclusive family resort", place: "Land resort with pools, kids' club and meals included", blurb: "Pools and water slides, activities all day, a kids' club, and food and treats included so nobody has to ask for a wallet. Easy for parents and great for kids who like to meet other kids.",
      url: "https://www.funjet.com/?pLCode=908472ROSO", verified: false,
      s: { water: 3, thrills: 1, characters: 1, outdoors: 1, culture: 0, together: 2, kids: 3, connected: 2, photo: 3, treats: 3, chill: 3, space: 1, value: 1 } },
    { id: "themepark", name: "Theme-park resort trip", place: "A hotel near the parks, rides and characters", blurb: "Roller coasters, characters, shows and fireworks, with a hotel pool to cool off after. Check ride height rules before you go.",
      url: "https://www.funjet.com/destinations/theme-parks/?pLCode=908472ROSO", verified: false,
      s: { water: 1, thrills: 3, characters: 3, outdoors: 0, culture: 0, together: 3, kids: 2, connected: 2, photo: 3, treats: 3, chill: 0, space: 1, value: 1 } },
    { id: "rental", name: "Vacation rental house (VRBO-style)", place: "A whole house with a kitchen, yard and room for everyone", blurb: "Everyone under one roof with a kitchen, a living room for game night and usually good Wi-Fi. A great fit for families who want space and a lower cost per person.",
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { water: 1, thrills: 0, characters: 0, outdoors: 1, culture: 0, together: 3, kids: 0, connected: 3, photo: 1, treats: 1, chill: 2, space: 3, value: 3 } },
    { id: "beach", name: "Beach condo or beach house", place: "Sand, waves and a slower pace", blurb: "Sandcastles in the morning, waves in the afternoon and sunset photos at night. A kitchen and extra space keep it relaxed and affordable.",
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { water: 3, thrills: 1, characters: 0, outdoors: 3, culture: 0, together: 2, kids: 1, connected: 2, photo: 3, treats: 2, chill: 3, space: 2, value: 2 } },
    { id: "cabin", name: "Mountain cabin", place: "Woods, campfires and board games", blurb: "Hiking, s'mores, stargazing and bunk beds. It is a great screen break. Wi-Fi and cell service can be limited in remote spots, so check before you book.",
      url: "https://vrbo.com/affiliates/vrbo-home.ymMp6ZI", verified: false,
      s: { water: 1, thrills: 1, characters: 0, outdoors: 3, culture: 1, together: 3, kids: 0, connected: 0, photo: 2, treats: 2, chill: 3, space: 3, value: 2 } },
    { id: "city", name: "City adventure", place: "Hotel base with museums, food and sights", blurb: "Museums, markets, skyline views and new foods to try. It suits curious kids and tweens and almost always has good Wi-Fi.",
      url: "https://vacations.travelimpressions.com/search/?plcode=908472ROSO", verified: false,
      s: { water: 0, thrills: 1, characters: 0, outdoors: 0, culture: 3, together: 2, kids: 1, connected: 3, photo: 3, treats: 3, chill: 0, space: 0, value: 1 } },
    { id: "roadtrip", name: "National parks road trip", place: "Wide-open spaces and a trip full of stops", blurb: "Hikes, wildlife, junior ranger programs, picnic stops and a lot of time together in the car. Cheap per person and full of stories.",
      url: "#agent", verified: false,
      s: { water: 1, thrills: 2, characters: 0, outdoors: 3, culture: 2, together: 3, kids: 0, connected: 0, photo: 3, treats: 1, chill: 1, space: 1, value: 3 } }
  ],
  afterHTML: function () {
    return '<section class="fq-games" aria-labelledby="fq-gh"><h3 id="fq-gh">You finished! Pick your game</h3><p class="fine">One game for each age group. Everyone can play any of them.</p><div class="fq-row">' +
      '<a class="fq-g fq-a" href="#cab-sundae"><b>Ages 5 to 8</b><strong>Sundae Stack</strong><span>Slide the cone and catch the scoops. How tall can you stack it?</span></a>' +
      '<a class="fq-g fq-b" href="#cab-paperace"><b>Ages 9 to 12</b><strong>Paper Ace</strong><span>Fly a jet and zap paper planes with staples and rubber-stamp missiles.</span></a>' +
      '<a class="fq-g fq-c" href="#cab-airportrace"><b>Ages 13 and up</b><strong>Airport Rush</strong><span>Drive the rider to the airport on time. Work the whole dashboard.</span></a></div></section>';
  }
};
