/* =============================================================================
   TRAVEL JOURNAL DATA: the route Secret Agent is travelling, leg by leg.
   Each leg feeds a journal entry that is written WITH the travel diary.
   REMINDER FOR WHOEVER WRITES JOURNAL ENTRIES: ask the owner for the diary notes for the leg first, then draft the entry.

   Fields:  n (order), from, to, kind (sea|air|road|stay|mission|tour|relax), title, nights (text), when (text, "To be set" until booked),
            status: planned | booked | done      diary: none | notes | drafted | published
            story: one line of the plot            note: planning note (what must be verified)
            links: [{l: label, u: url}]  u = '' means the tracked link has not been supplied yet (shown as "Link pending").
   Internal links (starting with #) are real pages on this site. External partner links come from the owner only: never invent one.
   The list below is EMPTY on purpose: the owner's first example route was only an example of what is expected. Add real legs only when the owner supplies them.
   Destinations and fares in any leg are the PLAN. Confirm every fare, date and listing before it goes live.
   ============================================================================= */
window.TRAVEL_META = { asOf: 'Dec 1, 2026', title: 'The Travel Journal: where the Agent is headed next' };
/* RULE (Sandals): list Sandals Resorts only when the entry is in a country Sandals serves (Jamaica, Bahamas, Antigua, Barbados, Grenada, St. Lucia, Curacao, Turks and Caicos). Search that country's Sandals page; when a deal shows, link Sandals Resorts to that page with our referral suffix and state the price read there. Add a separate '(agent quote)' link to #agent (the contact page). Never put Sandals on entries outside those countries. */
/* RULE (links): travel record links must lead to a SPECIFIC deal with a price read on the partner page, shown in the label, plus the check date in `deals`. Affiliate partners first (Funjet, Travel Impressions, Expedia, Sandals). Never generic homepages unless no deal exists.
   RULE: every Journal (blog) entry gets a matching travel journal record here, so readers can follow the Agent. Use post = the blog entry key (resort, flight, vrbo, cruise ...).
   LINKS IN THE RECORD: stayU = the booking/deal page for the resort named in 'stay'; rateU = the deal page that shows the rate named in 'rate'. Both render as clickable links on 'Stayed at' and 'Rate'. Set them with stay/rate, never alone.
   Fill place, dates, rate and stay from the owner; leave '' until supplied (the page shows 'To be added'). Never invent them. */
window.TRAVEL = [
  { n:1, post:'rome', from:'Miami Beach, Florida', to:'Rome, Italy', kind:'air', title:'Miami Beach to Rome: a redirect', nights:'1 night in Miami Beach, 5 nights in Rome', when:'Journal entry: Jan 1', status:'posted', diary:'published',
    place:'Miami Beach, then Rome, Italy', stay:'Numa Rome Trastevere', stayU:'https://expedia.com/affiliate/iAJfaWi', dates:'Planned: Jan 2 to Jan 7, 2027', rate:'From $114 a night (Expedia page price for Jan 12, 2027)', rateU:'https://expedia.com/affiliate/iAJfaWi',
    story:'A night at Nobu in Miami Beach, a flight in moments, and a redirect from St. Barths to five nights in Rome.',
    note:'The nightly rate for Jan 2 to 7 is not confirmed. Check the link for the nights you want.',
    links:[{l:'Nobu Hotel Miami Beach (tonight\'s rate on the link)', u:'https://expedia.com/affiliate/cCP99iD'},{l:'Numa Rome Trastevere, from $114 a night', u:'https://expedia.com/affiliate/iAJfaWi'}],
    deals:'Numa price read on the Expedia page Jan 1, 2027: from $114 for 1 night for 2 adults on Jan 12, 2027, taxes and fees included. Not confirmed for Jan 2 to 7. The Nobu rate for tonight shows on its link. Prices change, so confirm on the partner page.' }
];
/* FORMAT EXAMPLE (not live; the owner's example of the expected style, kept for reference):
window.TRAVEL = [
  { n:1, from:'Fort Lauderdale, Florida', to:'The Bahamas', kind:'sea', title:'Cruise to the Bahamas', nights:'Nights to be set', when:'To be set', status:'planned', diary:'none',
    story:'The case begins at sea. Cover story: a quiet cruise out of Port Everglades.',
    note:'Pick the sailing and the cruise line, then add the tracked link.',
    links:[{l:'Find a cruise (take the quiz)', u:'#cruisequiz'},{l:'Cruise deal link', u:''}] },
  { n:2, from:'Fort Lauderdale, Florida', to:'Evansville, Indiana (for Santa Claus, Indiana)', kind:'air', title:'The $200 flight to a Christmas town', nights:'Same day', when:'To be set', status:'planned', diary:'none',
    story:'Back on land, the Agent catches a cheap flight to the Midwest and a town that celebrates Christmas all year.',
    note:'Target fare is $200. Check that a $200 fare really exists on this route and date before publishing it; swap the airport if it does not.',
    links:[{l:'Flight help and quotes', u:'#flights'},{l:'Flight link (Fort Lauderdale)', u:''}] },
  { n:3, from:'Santa Claus, Indiana', to:'Santa Claus, Indiana', kind:'stay', title:'One night at the local festival', nights:'1 night', when:'To be set', status:'planned', diary:'none',
    story:'A night in a rental, hot cocoa, lights and the local festivities. Nothing suspicious. Yet.',
    note:'Choose the VRBO listing near the festival.',
    links:[{l:'Find a rental (take the quiz)', u:'#rentalquiz'},{l:'VRBO listing link', u:''}] },
  { n:4, from:'Santa Claus, Indiana', to:'Louisville, Kentucky (airport)', kind:'road', title:'Rental car across the state line', nights:'Drive day', when:'To be set', status:'planned', diary:'none',
    story:'Morning of the drive. A coded message arrives on the road: there is a mission.',
    note:'Rental car link and drive time to be confirmed.',
    links:[{l:'Rental car link', u:''}] },
  { n:5, from:'Louisville, Kentucky', to:'New York City', kind:'mission', title:'The mission begins: flight and hotel', nights:'4 days', when:'To be set', status:'planned', diary:'none',
    story:'The mission lasts four days and every move is on the record.',
    note:'Book flight and hotel together if a package exists.',
    links:[{l:'Flight link (to New York)', u:''},{l:'New York hotel link', u:''},{l:'Hotel quiz', u:'#hotelquiz'}] },
  { n:6, from:'New York City', to:'New York City', kind:'mission', title:'Shows, tours and attractions', nights:'During the 4 days', when:'To be set', status:'planned', diary:'none',
    story:'Cover story: a tourist seeing the sights. The truth: every theater and landmark holds a clue.',
    note:'Shows, tours and attractions are quoted by an agent. Add the links once the agent has them.',
    links:[{l:'Tour quiz', u:'#tourquiz'},{l:'Ask an agent about shows and attractions', u:'#agent'},{l:'Show tickets link', u:''},{l:'Tour link', u:''},{l:'Attraction link', u:''}] },
  { n:7, from:'New York City', to:'An all-inclusive resort (to be chosen)', kind:'relax', title:'Mission complete: a $15,000 suite with a friend', nights:'Nights to be set', when:'To be set', status:'planned', diary:'none',
    story:'Time to relax. The Agent brings a friend to a luxury suite, flights included.',
    note:'Target is a $15,000 suite plus flights. Pick a real resort and confirm the price for two.',
    links:[{l:'See luxury and premium trips', u:'#splurge'},{l:'Resort and flights link', u:''}] },
  { n:8, from:'The resort', to:'Portland, Oregon area', kind:'stay', title:'Separate ways: 3 nights in Oregon', nights:'3 nights', when:'To be set', status:'planned', diary:'none',
    story:'The friend heads home. The Agent flies west and keeps a low profile in a rental.',
    note:'Choose the Oregon area (city or coast) and the rental.',
    links:[{l:'Flight link (to Oregon)', u:''},{l:'VRBO listing link', u:''}] },
  { n:9, from:'Oregon', to:'Japan', kind:'air', title:'Flights to Japan', nights:'Travel day', when:'To be set', status:'planned', diary:'none',
    story:'A tip points east.',
    note:'Pick the arrival city and confirm the fare.',
    links:[{l:'Flight help and quotes', u:'#flights'},{l:'Flight link (to Japan)', u:''}] },
  { n:10, from:'Japan', to:'Japan', kind:'stay', title:'Settling in: a rental and a hotel', nights:'Nights to be set', when:'To be set', status:'planned', diary:'none',
    story:'One base in a rental, one night at a hotel, and a new city to learn.',
    note:'Choose the cities.',
    links:[{l:'VRBO listing link', u:''},{l:'Hotel link', u:''}] },
  { n:11, from:'Japan', to:'Japan', kind:'tour', title:'The 10-night tour', nights:'10 nights', when:'To be set', status:'planned', diary:'none',
    story:'Ten nights on the road with a guide, and the biggest case yet.',
    note:'Pick the tour operator and confirm the price and dates.',
    links:[{l:'Tour quiz', u:'#tourquiz'},{l:'Tour link', u:''}] },
  { n:12, from:'Japan', to:'To be decided', kind:'air', title:'And so forth: the next destination', nights:'To be decided', when:'To be set', status:'planned', diary:'none',
    story:'The file stays open. Where does the trail go next?',
    note:'Add the next leg here when it is chosen.',
    links:[] }
];

*/
