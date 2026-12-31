/* =============================================================================
   WHAT DO YOU WANT TO BOOK?  -  the shop's "Find your match" quiz (#quiz)
   Same engine as the other match quizzes (resort-quiz.js). This one decides the KIND of
   booking, then sends the person to that kind's own quiz or booking page.
   The Sandals resort quiz (#sandalsquiz) is offered only when the answer is Sandals resorts.
   TRAITS: air, rental, hotel, resort, cruise, park, tour (each option scores 3 on its own trait)
   ============================================================================= */
window.QUIZZES = window.QUIZZES || {};
window.QUIZZES.quiz = {
  heading: "Find Your Match",
  noun: "type of trip",
  intro: "Eight quick questions. We work out what kind of booking you want, then point you to the right quiz or booking page.",
  disclaimer: "This is a starting point, not a recommendation to buy. An agent can help with any of these at no extra cost to you.",
  commissionNote: "I may earn a commission if you book through these links.",
  labels: { air: 'getting somewhere fast', rental: 'space, a kitchen and privacy', hotel: 'a comfortable place to sleep', resort: 'everything in one price', cruise: 'a floating hotel that moves you around', park: 'rides, shows and big attractions', tour: 'guided days out and experiences' },
  questions: [
    { q: "What do you need most right now?", a: [
      { t: "To get somewhere. The place is sorted", pts: { air: 3 } },
      { t: "A place to stay", pts: { hotel: 2, rental: 2 } },
      { t: "A whole vacation, planned for me", pts: { resort: 2, cruise: 2 } },
      { t: "Something to do once I am there", pts: { park: 2, tour: 2 } } ] },
    { q: "Where would you like to wake up?", a: [
      { t: "A hotel room with someone to bring breakfast", pts: { hotel: 3 } },
      { t: "A house or condo that is all ours", pts: { rental: 3 } },
      { t: "A beach resort where everything is included", pts: { resort: 3 } },
      { t: "A cabin on a ship, somewhere new each day", pts: { cruise: 3 } } ] },
    { q: "How do you feel about unpacking?", a: [
      { t: "Once, and never again", pts: { cruise: 2, resort: 2 } },
      { t: "Happy to move around", pts: { hotel: 1, tour: 2, air: 1 } },
      { t: "I will spread out and stay a while", pts: { rental: 3 } },
      { t: "I only need to get there", pts: { air: 3 } } ] },
    { q: "How would you like to pay?", a: [
      { t: "One price up front, everything covered", pts: { resort: 3, cruise: 2 } },
      { t: "Pay for the parts I use", pts: { hotel: 2, rental: 1, air: 1 } },
      { t: "Split it with a group", pts: { rental: 3 } },
      { t: "Just a ticket or two", pts: { air: 2, park: 1, tour: 1 } } ] },
    { q: "Who is coming along?", a: [
      { t: "Just the two of us", pts: { resort: 2, cruise: 1, hotel: 1 } },
      { t: "The family, kids included", pts: { park: 3, rental: 1, cruise: 1 } },
      { t: "A big group of friends or relatives", pts: { rental: 3, cruise: 1 } },
      { t: "Just me", pts: { air: 1, tour: 2, hotel: 1 } } ] },
    { q: "Pick a day.", a: [
      { t: "Pool, beach and a drink with an umbrella", pts: { resort: 3 } },
      { t: "Rides, shows and a long queue worth waiting for", pts: { park: 3 } },
      { t: "A guide, a boat or a hike with a story", pts: { tour: 3 } },
      { t: "A new port every morning", pts: { cruise: 3 } } ] },
    { q: "How long is the trip?", a: [
      { t: "A long weekend", pts: { hotel: 2, air: 1, park: 1 } },
      { t: "A week", pts: { resort: 2, cruise: 2 } },
      { t: "Two weeks or more", pts: { rental: 2, cruise: 1 } },
      { t: "I am not sure yet", pts: { air: 1, hotel: 1 } } ] },
    { q: "What matters most?", a: [
      { t: "Price and flexibility", pts: { air: 1, hotel: 2, rental: 1 } },
      { t: "No surprises", pts: { resort: 2, cruise: 2 } },
      { t: "Space and privacy", pts: { rental: 3 } },
      { t: "Experiences I will talk about for years", pts: { tour: 2, park: 2 } } ] }
  ],
  options: [
    { id: "flights", name: "Flights", place: "Book the flight first", blurb: "If the destination is settled, start with the flight. Use the air reservations terminal, or ask an agent to bundle air with a hotel or cruise.", routes: [["Go to flights", "#shop-air"], ["Book a flight", "#flight-book"]], s: { air: 3 } },
    { id: "rental", name: "Vacation rentals (Vrbo and more)", place: "A house, condo or cabin", blurb: "More space, a kitchen and privacy, and often better value for a group. The rental quiz matches your group to a villa, condo or house.", routes: [["Take the rental quiz", "#rentalquiz"], ["Browse rentals", "#shop-rentals"]], s: { rental: 3 } },
    { id: "hotel", name: "Hotels", place: "Brands, boutiques and city stays", blurb: "A hotel is the simplest, most flexible place to sleep. The hotel quiz matches your style to a brand, and Sandals resorts show up there if an all-inclusive suits you.", routes: [["Take the hotel quiz", "#hotelquiz"], ["Browse hotels", "#shop-land"]], s: { hotel: 3 } },
    { id: "resort", name: "All-inclusive resorts (Sandals)", place: "Meals, drinks and activities in one price", blurb: "One price covers meals, drinks and many activities, so there are no surprises. Sandals is our featured all-inclusive for couples. Go straight to Sandals, or take the resort quiz to find the right resort.", routes: [["Go to Sandals", "https://www.sandals.com/?referral=134793&agentid=ROBSOL908"], ["Take the Sandals resort quiz", "#sandalsquiz"]], s: { resort: 3 } },
    { id: "cruise", name: "Cruises", place: "A floating hotel that moves", blurb: "Unpack once and wake up somewhere new. The cruise quiz matches your group to a cruise line and ship style.", routes: [["Take the cruise quiz", "#cruisequiz"], ["Browse cruises", "#shop-cruise"]], s: { cruise: 3 } },
    { id: "park", name: "Theme parks", place: "Rides, shows and big days out", blurb: "Pick the right park for your family, thrill level and budget with the park quiz.", routes: [["Take the theme park quiz", "#parkquiz"]], s: { park: 3 } },
    { id: "tour", name: "Tours and excursions", place: "Guided days and experiences", blurb: "Day trips, guided tours and excursions that fit your pace. The tour quiz finds what suits you.", routes: [["Take the tour quiz", "#tourquiz"]], s: { tour: 3 } }
  ]
};
