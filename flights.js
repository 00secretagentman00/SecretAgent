/* Flight info: #flights (ticketing terminal, desk toys, floppy discs), #flight-book (booking link),
   and one page per disc (#flight-global, #flight-prohibited, #flight-times, #flight-id) read on an 80s computer.
   Edit TOPICS below to change the information. Facts were checked against TSA, CBP and State Dept pages; confirm before relying on them. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var AFFILIATE = 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO';
  var TOPICS = [
    { id: 'new', route: 'flight-new', label: 'NEW TO TRAVEL', sub: 'start here, step by step', file: 'NEWBIE.DAT', title: 'New to travel, step by step',
      blocks: [
        ['h', 'Read this first'],
        ['p', 'Never flown, never booked a trip, never been to a resort? This is the whole journey in order, with a rough time for each job. Times are typical or reported figures, not promises. Your own pace, your airport and the season will change them.'],
        ['h', 'The big picture'],
        ['li', ['4 to 6 months before: apply for a passport if you need one (the paperwork takes about an hour, the wait takes weeks).', '3 to 6 months before: talk to a travel agent and choose your trip.', '2 to 3 months before: pay your deposit and fill in your traveler details.', '1 to 2 weeks before: check your documents, buy any insurance, start packing.', 'Day before: check in online, pack your carry-on, charge your phone.', 'Travel day: airport, flight, transfer, check in at the resort.']],
        ['h', 'Step 1: Pick the kind of trip (30 to 60 minutes)'],
        ['p', 'Decide who is going, roughly when, and what a good week looks like: beach, pool, food, adventure or rest. Use the Resort Match quiz on this site to narrow it down in a few minutes. You do not need a final answer. Your agent will help you decide.'],
        ['h', 'Step 2: Get your documents (the longest job, so start first)'],
        ['ol', ['Check what you need. Domestic flights need a REAL ID-compliant license (look for the star) or a passport. Flights abroad need a passport book. About 5 minutes. The ID and Passports disc has the details.', 'Fill in the passport application. About 20 to 30 minutes.', 'Get a passport photo. About 10 minutes.', 'Gather proof of citizenship and ID, such as your birth certificate. About 15 minutes if you know where it is, much longer if you do not.', 'First passport: take it all to an acceptance facility in person. Book the visit, then plan about 30 minutes there. Renewals can often be done by mail.', 'Wait for it to arrive. Routine service is about 4 to 6 weeks, expedited about 2 to 3 weeks for an extra $60, plus mailing time. Book flights only after it is in your hands, and check the name matches your ticket exactly.']],
        ['h', 'Step 3: Why use a travel agent (and what to expect from one)'],
        ['li', ['One person to call: if a flight changes or something goes wrong, you are not alone on hold with an airline.', 'They know the places: room types, which resort suits your group, what is included, and what to skip.', 'Often no added cost for you: on resort and cruise bookings agents are commonly paid by the supplier. Ask whether there is any planning fee before you start.', 'They save hours of comparing sites, and they can spot perks and upgrades you would not find alone.', 'They check the small stuff: names match passports, dates line up, transfers are booked.', 'A first call or chat usually takes about 20 to 30 minutes. Have your dates, number of travelers and a rough budget ready.']],
        ['h', 'Step 4: Book it (what happens, in order)'],
        ['ol', ['Tell your agent your dates, budget and wishes. About 20 to 30 minutes.', 'Receive options and a written quote. Ask how long your agent needs; ask what is and is not included, and what taxes and fees are extra.', 'Choose, then confirm every traveler’s name exactly as it appears on their passport or ID. About 10 minutes. A wrong name can cost money to fix.', 'Pay the deposit. The balance is usually due some weeks before you go. Ask for the exact date and write it down.', 'Read the change and cancellation rules before you pay. About 10 minutes. Ask about travel insurance.', 'Get your confirmation numbers and keep them in your phone and on paper. Airline confirmations are usually a short code; resorts have their own.']],
        ['p', 'Booking flights yourself instead? The terminal on this desk can start a booking with our partner, and the Book a Flight page has tips. Saturday has been reported as the cheapest day to book U.S. domestic flights, and Tuesday the cheapest day to fly, but prices move, so treat it as a guide.'],
        ['h', 'Step 5: The week before (1 to 2 hours in total)'],
        ['li', ['Check your passport is valid for your trip. Some countries want 6 months of validity left.', 'Add your Known Traveler Number to your booking if you have one.', 'Tell your bank and phone company you are traveling, and check roaming costs. About 10 minutes.', 'Start a packing list. Check the Prohibited Items disc for liquids, batteries and other carry-on rules.', 'Save a photo of your passport page somewhere safe, separate from the passport.']],
        ['h', 'Step 6: The day before'],
        ['li', ['Check in online with your airline, usually possible about 24 hours before departure. About 5 minutes.', 'Pack your carry-on (medicines, chargers, documents, a change of clothes) and weigh your bags. About 30 to 60 minutes.', 'Charge your phone and download your boarding pass and confirmations.']],
        ['h', 'Step 7: At the airport'],
        ['ol', ['Arrive about 2 hours before a domestic flight and about 3 hours before an international one. Your airline’s rule wins.', 'Drop checked bags at the airline counter or kiosk. Plan 10 to 30 minutes, longer at busy times.', 'Go through security: liquids in a clear bag, laptops and belts out, shoes as asked. Lines can take minutes or close to an hour. Trusted traveler programs can shorten this.', 'Find your gate and check the screens, because gates change. Be there by boarding time, usually 30 to 40 minutes before departure.', 'Board by your group number. Stow your bag, fasten your seat belt and listen to the safety briefing.']],
        ['h', 'Step 8: On the plane'],
        ['li', ['Flight times vary: Miami to Montego Bay is about 2 hours, New York to Orlando about 2 hours 45 minutes. See the Travel Times disc.', 'Drink water, move around when the seat belt sign is off, and keep your documents handy.', 'For international flights you may get a customs form, or fill one in on an app. Have the address of your resort ready.']],
        ['h', 'Step 9: Landing and the trip to the resort'],
        ['ol', ['Follow signs to immigration and passport control when you arrive in another country. Allow an hour or more at busy airports.', 'Collect your bags, then go through customs. Allow another 15 to 30 minutes.', 'Meet your transfer, if your agent booked one, or find a licensed taxi or shuttle. Resort transfers are often 20 minutes to an hour, depending on the airport. Ask your agent for the exact time.']],
        ['h', 'Step 10: At the resort'],
        ['li', ['Check-in is often in the afternoon and check-out in the late morning, so an early arrival may mean waiting for your room. Ask the front desk to hold your bags so you can start enjoying the resort.', 'At an all-inclusive, meals, drinks and many activities are included. Ask what is not, such as some spa treatments, tours and premium extras.', 'Book specialty restaurants early in your stay, since popular times fill up.', 'Use the safe in your room for your passport and cash, and carry a copy.', 'Pack sunscreen, a hat and a refillable bottle. Tip staff if it suits you; ask your agent about local custom.', 'Tell the front desk right away if something is wrong with your room. It is much easier to fix on day one.']],
        ['h', 'Step 11: Going home'],
        ['ol', ['Pack the night before. About 30 to 45 minutes.', 'Check out in the morning and settle any extras. About 10 minutes.', 'Leave for the airport so you arrive about 3 hours before an international flight.', 'Coming back to the U.S.: immigration and customs, then your connection. Leave a generous gap before any connecting flight.']],
        ['h', 'Good to know'],
        ['li', ['Fees, passport times and airport rules change. Always confirm with the official site or your agent before you rely on a number here.', 'We can guide you, but we cannot guarantee any booking or price. Your agent will confirm everything for your dates.', 'Nervous? That is normal. Ask your agent anything. There are no silly questions.']]
      ],
      src: [['U.S. State Department: passports', 'https://travel.state.gov/content/travel/en/passports.html'], ['TSA: REAL ID', 'https://www.tsa.gov/real-id'], ['TSA: security screening', 'https://www.tsa.gov/travel/security-screening'], ['CBP: Global Entry', 'https://www.cbp.gov/travel/trusted-traveler-programs/global-entry']] },
    { id: 'passport', route: 'flight-passport', label: 'GET A PASSPORT', sub: 'first-time and renewal', file: 'PASSPORT.DAT', title: 'How to get a U.S. passport: first-time, renewal, cost and time',
      faq: [
        ['How much does a U.S. passport cost?', 'For an adult first-time passport book, the State Department application fee is $130, plus a $35 acceptance fee paid to the facility where you apply. A passport card is $30 plus $35, and a book and card together are $160 plus $35. Adult renewals cost the same application fee with no acceptance fee. Expedited service adds $60. Fees as listed by the State Department in October 2026.'],
        ['How long does it take to get a passport?', 'Typical reported times are about 4 to 6 weeks for routine service and about 2 to 3 weeks for expedited service, plus mailing time. Times change, so check the State Department processing times page, and do not book international travel until the passport is in your hands.'],
        ['Can I renew my passport online?', 'Often yes. You can renew online at the official State Department site if you want routine service, are not changing your name or sex, live in a U.S. state or territory, are not traveling for at least 6 weeks, and your passport is undamaged and not reported lost or stolen. Otherwise renew by mail.'],
        ['Do I need a passport book or is a passport card enough?', 'A passport card works only for land and sea travel to Canada, Mexico, Bermuda and the Caribbean. It is not valid for international air travel, so choose the book if you will fly abroad.'],
        ['What if I need a passport in less than 3 weeks?', 'If you are traveling within 14 calendar days, you can make an appointment at a passport agency or center, which charges the $60 expedite fee. For travel within about 3 weeks, expedited service by mail may still be too slow, so check your dates first.']
      ],
      blocks: [
        ['h', 'The short answer'],
        ['p', 'A first-time adult passport is applied for in person, with form DS-11, at a passport acceptance facility such as many post offices and county offices. Most people who already have a passport can renew online or by mail. Start months before you travel, because the paperwork takes an hour and the wait takes weeks.'],
        ['h', 'Which kind of application are you?'],
        ['li', ['First-time adult (16 and older), or an adult whose last passport was lost, stolen, damaged, or issued more than 15 years ago: apply in person with form DS-11.', 'Adult renewal: renew online or by mail if your most recent passport qualifies. The State Department checklist tells you in a minute.', 'Children under 16: every child applies in person, and a child’s passport cannot be renewed, so a new application is needed.', 'Name change, correction or a lost passport: use the State Department page for that situation, because the form is different.']],
        ['h', 'What a passport costs (State Department chart, October 2026)'],
        ['li', ['First-time adult passport book: $130 application fee plus $35 acceptance fee. Passport card: $30 plus $35. Book and card: $160 plus $35.', 'Adult renewal: book $130, card $30, book and card $160. No acceptance fee.', 'Child under 16, first passport: book $100 plus $35. Card $15 plus $35.', 'Expedited service: add $60 per application. Fast return delivery is an extra fee.', 'Two payments for a first-time application: the application fee to the Department of State, the acceptance fee to the facility.']],
        ['h', 'How to get your first passport, in order'],
        ['ol', ['Prove you are a U.S. citizen with an original or certified document, such as a birth certificate. Bring a photocopy too.', 'Fill in form DS-11 online with the State Department form filler, print it, and do not sign it until the acceptance agent tells you to. About 20 to 30 minutes.', 'Get one passport photo that meets the State Department rules. About 10 minutes.', 'Bring a valid photo ID, such as a driver’s license, and a photocopy of it.', 'Go in person to an acceptance facility. Book the visit, then plan about 30 minutes. Pay the $35 acceptance fee there, and pay the application fee by check or money order made out to U.S. Department of State.', 'Wait for the passport to arrive. Routine service is about 4 to 6 weeks and expedited about 2 to 3 weeks, plus mailing, as reported. You can track the application on the State Department status page.']],
        ['h', 'How to renew a passport'],
        ['ol', ['Check that you qualify: your most recent passport is undamaged, was issued when you were 16 or older and within the last 15 years, and you keep the same name or have the legal paperwork.', 'Online: use only the official site, opr.travel.state.gov. You need routine service and at least 6 weeks before you travel. Online renewals cannot be expedited. Keep your old passport.', 'By mail: fill in the renewal form, add your old passport, a photo and a check or money order for $130 for a book. Add $60 and write EXPEDITE on the envelope if you want expedited service.', 'Wait for your new passport. Do not use the old one after you renew, because it is cancelled.']],
        ['h', 'In a hurry?'],
        ['li', ['Traveling in less than 3 weeks: make an appointment at a passport agency or center. Your appointment must be within 14 calendar days of your travel date, and the $60 expedite fee applies.', 'Need a foreign visa within 28 days: the same agencies can help.', 'Do not pay a company that promises a passport faster than the government. Only travel.state.gov and its renewal site are official.']],
        ['h', 'Passport book or passport card?'],
        ['li', ['The book works for all international travel by air, land and sea.', 'The card is cheaper and fits in a wallet, but it is valid only for land and sea travel to Canada, Mexico, Bermuda and the Caribbean. It cannot be used to fly abroad.', 'Adult passports are valid for 10 years. A child’s passport, under 16, is valid for 5 years.', 'Some countries want your passport valid for 6 months beyond your trip. Check your destination.']],
        ['h', 'Going on a cruise or a resort trip?'],
        ['p', 'Some closed-loop cruises and a few places such as Puerto Rico do not need a passport book, but a passport is the safest choice and often required to fly. See the ID and Passports guide, then ask your agent. We can check which documents your trip needs before you book.']
      ],
      src: [['U.S. State Department: apply for your adult passport', 'https://travel.state.gov/en/passports/apply/adults.html'], ['U.S. State Department: passport fees (Oct 2026 chart)', 'https://travel.state.gov/content/dam/tsg_aem/passports/documents/forms-fees/Passport_Fees_OCT_2026.pdf'], ['U.S. State Department: renew online', 'https://travel.state.gov/en/passports/renew-replace/online.html'], ['U.S. State Department: renew by mail', 'https://travel.state.gov/en/passports/renew-replace/mail.html'], ['Passport times: The Points Guy, Sep 2025', 'https://thepointsguy.com/news/passport-processing-status/']] },
    { id: 'global', route: 'flight-global', label: 'GLOBAL ENTRY', sub: 'and PreCheck', file: 'GLOBAL.DAT', title: 'Global Entry and TSA PreCheck: how to apply, cost and time',
      faq: [
        ['How much does Global Entry cost?', 'Global Entry is $120 for a five-year membership, as reported in November 2026. It includes TSA PreCheck. Confirm the fee on the official CBP site before you apply.'],
        ['How long does it take to get Global Entry?', 'CBP says the whole process typically takes 4 to 6 months: an online application, conditional approval (most people hear within about 2 weeks), then an in-person interview. Interview waits range from a few weeks to several months depending on the location.'],
        ['Do I need a passport for Global Entry?', 'Yes. You need a valid passport to apply. If you do not have one, start with the passport guide.'],
        ['Is Global Entry worth it?', 'If you fly internationally, usually yes, because it speeds up U.S. customs and includes PreCheck for $120. If you only fly within the U.S., TSA PreCheck alone is cheaper.']
      ],
      blocks: [
        ['h', 'Skip the long lines'],
        ['p', 'Trusted traveler programs let pre-approved travelers move through airport lines faster.'],
        ['h', 'The two programs'],
        ['li', ['TSA PreCheck: faster security screening at U.S. airports. About $77 to $85 depending on the provider. See the TSA PreCheck guide for how to apply and renew.', 'Global Entry: faster U.S. customs when you return from abroad, and it includes PreCheck. $120.', 'Both are 5-year memberships. Fees as reported in Nov 2026; confirm them at the official sites before you apply.']],
        ['h', 'How to get Global Entry, with times'],
        ['ol', ['Have a valid passport first. No passport yet? Routine service is about 4 to 6 weeks, expedited about 2 to 3 weeks (+$60). Plan 10 minutes for the photo, 20 to 30 minutes for the form.', 'Create a Trusted Traveler Programs account on the official CBP site. About 10 minutes.', 'Fill in the application (passport, addresses and jobs for the past 5 years) and pay the $120 fee. About 30 to 45 minutes with your documents in front of you.', 'Wait for conditional approval. Most people hear back within about 2 weeks. Extra review can take much longer.', 'Book an interview at an enrollment center. Booking takes 5 minutes. The wait for a slot runs from a few weeks at small offices to 4 to 11 months at busy city centers. Or skip the appointment: after conditional approval, do the interview at customs when you land from abroad (Enrollment on Arrival, no appointment, at participating airports).', 'Go to the interview with your passport and a second ID. Plan 10 to 20 minutes at the desk, plus travel and waiting. Bring your conditional approval notice.', 'Get your Known Traveler Number (KTN) and card. The card arrives about 2 to 4 weeks after approval. Adding the KTN to each airline booking takes about 5 minutes.']],
        ['p', 'Overall: CBP says the whole process typically takes 4 to 6 months. Your conditional approval stays open for about 2 years, so you have time to book the interview.'],
        ['h', 'Good to know'],
        ['li', ['Add your KTN to every airline reservation, or PreCheck will not print on your boarding pass.', 'Mobile Passport Control is a free app for customs, but it does not include PreCheck.', 'Some premium credit cards reimburse the fee. Check yours.', 'Neither program guarantees a short line, and you can still be pulled aside for a random check.']]
      ],
      src: [['CBP: Global Entry', 'https://www.cbp.gov/travel/trusted-traveler-programs/global-entry'], ['TSA PreCheck', 'https://www.tsa.gov/precheck'], ['Fees: Mighty Travels, Nov 1, 2026', 'https://www.mightytravels.com/2026/11/airport-lines-tsa-precheck-vs-global-entry-2026-78-vs-120-42-break-even-or-skip/index.md'], ['Timeline: Capital One', 'https://www.capitalone.com/learn-grow/more-than-money/how-long-does-it-take-to-get-global-entry/'], ['Interview waits: Deep Arrival, Jun 2026', 'https://deeparrival.com/news/global-entry-interview-wait-2026/'], ['Passport times: The Points Guy, Sep 2025', 'https://thepointsguy.com/news/passport-processing-status/']] },
    { id: 'precheck', route: 'flight-precheck', label: 'TSA PRECHECK', sub: 'how to apply', file: 'PRECHECK.DAT', title: 'TSA PreCheck: how to apply, cost, renewal and how it works',
      faq: [
        ['How much does TSA PreCheck cost?', 'The fee depends on the enrollment provider. TSA lists $76.75 for a new five-year enrollment with its largest provider, and other providers charge somewhat more. Renewal is cheaper, roughly $59 to $70 online. Fees change, so check tsa.gov/precheck.'],
        ['How long does TSA PreCheck last?', 'Five years. You can renew online, as little as 5 minutes, and TSA says to renew up to 6 months before your membership expires.'],
        ['How do I apply for TSA PreCheck?', 'Start at tsa.gov/precheck, choose an enrollment provider, submit the short online application, then visit an enrollment location for about 10 minutes for fingerprints, documents, a photo and payment. If approved, you get a Known Traveler Number to add to your flight reservations.'],
        ['Is TSA PreCheck the same as Global Entry?', 'No. PreCheck speeds up airport security in the U.S. Global Entry speeds up U.S. customs on the way back from abroad and also includes PreCheck. Global Entry costs $120 for five years.'],
        ['Do I need to add my number to every flight?', 'Yes. Add your Known Traveler Number to each airline reservation, or PreCheck may not print on your boarding pass.']
      ],
      blocks: [
        ['h', 'What TSA PreCheck is'],
        ['p', 'TSA PreCheck is a trusted traveler program run by the Transportation Security Administration. Approved travelers use a faster lane at participating U.S. airports and generally keep shoes, belts and light jackets on, and leave laptops and liquids in the bag. It does not guarantee a short line, and you can still be selected for extra screening.'],
        ['h', 'What it costs'],
        ['li', ['New enrollment: about $77 to $85 for 5 years depending on the provider. TSA lists $76.75 with its largest provider, IDEMIA, which has hundreds of locations.', 'Renewal: roughly $59 to $70 online and $67 to $78 in person, depending on the provider.', 'First-time applicants cannot pay online. You pay at the in-person visit.', 'Some premium credit cards reimburse the fee. Check yours before you pay.']],
        ['h', 'How to apply, in order'],
        ['ol', ['Go to tsa.gov/precheck. Any website that claims to enroll you but does not end in .gov is not official.', 'Choose an enrollment provider with a location near you and submit the online application. About 5 minutes.', 'Visit an enrollment location for fingerprints, document check, photo and payment. About 10 minutes. Bring a valid ID and proof of citizenship or status.', 'Wait for the decision. You usually hear within days to a few weeks, and TSA emails your Known Traveler Number (KTN) if you are approved.', 'Add your KTN to every airline reservation and frequent flyer profile, so PreCheck prints on your boarding pass.']],
        ['h', 'How to renew'],
        ['ol', ['Renew up to 6 months before your membership expires. Starting early avoids a gap.', 'Go to tsa.gov/precheck, pick your provider and choose Renew.', 'Complete the renewal online, in as little as 5 minutes. Some people are asked to return to an enrollment center.']],
        ['h', 'TSA PreCheck or Global Entry?'],
        ['li', ['PreCheck: U.S. airport security only. About $77 to $85, 5 years.', 'Global Entry: faster U.S. customs on return from abroad, and it includes PreCheck. $120, 5 years.', 'If you travel abroad even once or twice a year, Global Entry is often the better value. See the Global Entry guide for its steps and timing.']],
        ['h', 'Get help planning your trip'],
        ['p', 'Passport, PreCheck and Global Entry all take weeks, and each one has to be ready before your trip. Tell your agent your travel dates and we will help you work backward from them.']
      ],
      src: [['TSA PreCheck: apply and renew', 'https://tsa.gov/precheck'], ['TSA PreCheck FAQ', 'https://tsa.gov/precheck/faq'], ['TSA: how much does renewal cost', 'https://tsa.gov/travel/frequently-asked-questions/how-much-does-tsa-precheckr-renewal-cost'], ['CBP: Global Entry', 'https://www.cbp.gov/travel/trusted-traveler-programs/global-entry']] },
    { id: 'prohibited', route: 'flight-prohibited', label: 'PROHIBITED ITEMS', sub: 'what not to pack', file: 'NOPACK.DAT', title: 'Prohibited items and carry-on rules',
      blocks: [
        ['h', 'Before you pack'],
        ['p', 'These are TSA screening rules for carry-on bags. Airlines add their own limits, so check yours too.'],
        ['h', 'Liquids: the 3-1-1 rule'],
        ['li', ['Carry-on liquids, gels and aerosols: containers of 3.4 oz (100 mL) or less, all in one clear quart-size bag, one bag per traveler.', 'Medically necessary liquids and baby formula, breast milk and baby food can be larger. Tell the officer at the start of screening.']],
        ['h', 'Batteries and devices'],
        ['li', ['Spare lithium batteries and power banks go in your carry-on, never in a checked bag.', 'Officers may ask you to power on a device. A dead phone or laptop may not be allowed on board.']],
        ['h', 'Not in your carry-on'],
        ['li', ['Baseball bats and similar sports gear (checked bags only).', 'BB guns (checked bags only, with special handling).', 'Knives and most sharp tools.']],
        ['h', 'Rules for firearms and hazards'],
        ['li', ['Firearms may travel only in checked bags: unloaded, in a locked hard case, and declared to your airline.', 'Fireworks, flares, explosives and most flammable fuels are not allowed in carry-on or checked bags.']],
        ['h', 'Not sure?'],
        ['p', 'Search the TSA “What Can I Bring?” tool or message AskTSA before you leave home.']
      ],
      src: [['TSA: What Can I Bring?', 'https://www.tsa.gov/travel/security-screening/whatcanibring/all']] },
    { id: 'times', route: 'flight-times', label: 'TRAVEL TIMES', sub: 'airport and flight times', file: 'TIMES.DAT', title: 'Travel times',
      blocks: [
        ['h', 'Getting to the airport'],
        ['li', ['Common airline guidance: arrive about 2 hours before a domestic flight and about 3 hours before an international one.', 'Holiday weekends and big airports may need more time. Your airline’s rule wins.', 'Check-in and bag-drop cutoffs vary by airline, often 45 to 60 minutes before departure.']],
        ['h', 'Connections'],
        ['li', ['Booking sites show the minimum connection time for each airport. A longer layover is safer.', 'Leave extra time if you change terminals or clear customs.']],
        ['h', 'Approximate nonstop flight times'],
        ['li', ['New York to Orlando: about 2 h 45 m', 'New York to Miami: about 3 h', 'Miami to Montego Bay: about 2 h', 'Los Angeles to Honolulu: about 5 h 30 m', 'New York to London: about 7 h']],
        ['p', 'These are rough figures. Winds, routes and airlines change them, and schedules change. Check your airline.']
      ],
      src: [['Check your flight status: your airline’s website', 'https://www.tsa.gov/travel/security-screening']] },
    { id: 'id', route: 'flight-id', label: 'ID AND PASSPORTS', sub: 'what to bring', file: 'IDDOCS.DAT', title: 'ID and passports',
      blocks: [
        ['h', 'What ID to bring'],
        ['li', ['Domestic flights: since May 7, 2025, U.S. airports require a REAL ID-compliant license or ID (look for the star), or another accepted ID such as a passport.', 'International flights: a valid passport. Some countries want 6 months of validity beyond your stay, so check your destination.', 'Children under 18 do not need ID for domestic flights with a ticketed adult, but they need a passport to fly abroad.']],
        ['h', 'Get a passport, with times'],
        ['ol', ['Fill in the application form. About 20 to 30 minutes.', 'Get a passport photo. About 10 minutes.', 'Gather proof of citizenship and ID, such as a birth certificate. About 15 minutes if you know where it is, much longer if you do not.', 'First passport: apply in person at an acceptance facility. Book the visit, then plan about 30 minutes there. Renewals can often be done by mail.', 'Wait for the passport to come back. Routine: about 4 to 6 weeks. Expedited: about 2 to 3 weeks for an extra $60. Add mailing time. Book travel only after it is in your hands.']],
        ['h', 'No passport book needed (U.S. citizens)'],
        ['li', ['Puerto Rico: photo ID only. It is U.S. soil.', 'U.S. Virgin Islands, Guam, Northern Mariana Islands, American Samoa: photo ID and a certified birth certificate.', 'Canada or Mexico by land or sea: a passport card works (cheaper, not valid for flights). Enhanced driver licenses from a few states also work. Canada also accepts a birth certificate and photo ID for citizens. Children under 16 need only proof of citizenship.', 'Closed-loop cruises (start and end at the same U.S. port): no passport needed for U.S. citizens. Take a certified birth certificate and photo ID. These sail to the Bahamas, Caribbean, Bermuda, Mexico, Canada and New England, Alaska and Hawaii.']],
        ['h', 'The catch'],
        ['li', ['Flying to or from Canada, Mexico or any other country needs a passport book.', 'A cruise line or port may still require a passport. Ask yours.', 'Closed-loop is a loophole with a risk: if you miss the ship or get sick abroad and must fly home, you cannot without a passport.', 'The passport card only works at land and sea crossings, not at airports.']],
        ['h', 'Cruises'],
        ['li', ['Closed-loop cruises may accept a birth certificate and photo ID. A passport is the safer choice.']],
        ['h', 'Passport tips'],
        ['li', ['Apply or renew early. Fees and processing times change, so check the State Department site.', 'The name on your ticket must match your passport exactly.', 'Keep a photo of your passport page in a safe place, separate from the passport.']]
      ],
      src: [['U.S. State Department: passports', 'https://travel.state.gov/content/travel/en/passports.html'], ['TSA: REAL ID', 'https://www.tsa.gov/real-id'], ['Where you can go without a passport book: Rustic Pathways', 'https://rusticpathways.com/blog/which-locations-do-not-require-a-us-passport'], ['Passport times: The Points Guy, Sep 2025', 'https://thepointsguy.com/news/passport-processing-status/']] }
  ];
  function topic(r) { return TOPICS.filter(function (t) { return t.route === r; })[0]; }

  /* ---------- ticketing terminal (pre-90s airline reservation terminal) ---------- */
  function terminal(small) {
    var rows = small ? ['AIR-RES TERMINAL 04', '', '&gt; NEW BOOKING', 'FROM . . . . HOME', 'TO . . . . . PARADISE', 'DATES . . . __/__ - __/__', 'PASSENGERS . 2', '', '** PRESS ENTER **'] : ['AIR-RES TERMINAL 04', 'HOW TO BOOK', '1 TAP THE COMPUTER', '2 BOOK WITH PARTNER', '3 OR ASK AN AGENT', 'BONUS: BOOK A FLIGHT', 'FROM THE PAST USING', 'AIR-RES 2000', '&gt; CLICK HERE TO BOOK'];
    var keys = ''; for (var i = 0; i < 30; i++) { keys += '<i></i>'; }
    return '<a class="tkt' + (small ? ' sm' : '') + '" href="#flight-book" aria-label="Airline ticketing terminal: open the flight booking page"><span class="tkt-box"><span class="tkt-bez"><span class="tkt-scr" aria-hidden="true">' +
      rows.map(function (t, n) { return '<b style="--i:' + n + '">' + (t || '&nbsp;') + '</b>'; }).join('') + '<u></u></span></span><span class="tkt-lbl">AIR-RES</span><span class="tkt-kb" aria-hidden="true">' + keys + '<em>ENTER</em></span></span>' +
      '<span class="tkt-cap">Ticketing terminal. Click to book a flight &rarr;</span></a>';
  }

  /* ---------- desk: terminal, big globe, lamp with switch, black hole bin, ocean ---------- */
  var HOLE = { x: 605, y: 622 }, HOLE_R = { globe: 66, plane: 48, soldier: 50 }, OCEAN = { x0: 190, y0: 338, x1: 390, y1: 444, y: 365 };
  var START = { globe: { x: 450, y: 360 }, plane: { x: 78, y: 420 }, boat: { x: 290, y: OCEAN.y }, soldier: { x: 150, y: 442 } };
  var AGX = 770, AGY = 444;
  function desk() {
    var ink = '#1b1f33', st = ' stroke="' + ink + '" stroke-width="1.8"';
    var s = '<svg class="dk" viewBox="0 0 1210 760" role="group" aria-label="A desk with a ticketing terminal. Drag the globe and plane into the black hole bin. Drag the boat around its fish tank. Flip the lamp switch and a helicopter comes from the globe for the secret agent." xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="dkcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="dksea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b8fd0"/><stop offset="1" stop-color="#1d4a82"/></linearGradient>' +
      '<clipPath id="dkgl"><circle cx="0" cy="0" r="15"/></clipPath><clipPath id="dkoc"><rect x="' + (OCEAN.x0 + 4) + '" y="374" width="' + (OCEAN.x1 - OCEAN.x0 - 8) + '" height="66"/></clipPath></defs>' +
      /* a long simple desk like the lobby bar: one flat brown slab on four legs; the drawer hangs under it, the bin sits between the middle legs */
      '<rect x="28" y="480" width="22" height="220" fill="#6e4622" stroke="#3b2612" stroke-width="1.5"/><rect x="392" y="480" width="22" height="220" fill="#6e4622" stroke="#3b2612" stroke-width="1.5"/><rect x="798" y="480" width="22" height="220" fill="#6e4622" stroke="#3b2612" stroke-width="1.5"/><rect x="1160" y="480" width="22" height="220" fill="#6e4622" stroke="#3b2612" stroke-width="1.5"/>' +
      '<rect x="0" y="444" width="1210" height="38" rx="5" fill="#9b6a38" stroke="#3b2612" stroke-width="2"/><rect x="0" y="444" width="1210" height="7" rx="3" fill="#c28552"/><rect x="0" y="470" width="1210" height="12" fill="#7a5128" opacity=".55"/>' +
      '<g class="dk-drawer" role="button" tabindex="0" aria-expanded="false" aria-label="Open the desk drawer to find the floppy discs"><rect x="520" y="484" width="228" height="32" rx="3" fill="#8a5a2c" stroke="#3b2612" stroke-width="1.5"/><rect x="580" y="492" width="108" height="16" rx="8" fill="#f3ebd3" stroke="#3b2612" stroke-width="1.2"/><text x="634" y="504" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="10" letter-spacing="2" fill="#a52a22">OPEN</text></g>' +
      /* ticketing terminal */
      '<ellipse cx="634" cy="443" rx="122" ry="6" fill="#000" opacity=".22"/>' +
      '<foreignObject x="520" y="104" width="228" height="340"><div class="tk-fo">' + terminal(false) + '</div></foreignObject>' +
      /* fish tank with two fish */
      '<g class="dkb" data-dk="tank"><rect x="' + OCEAN.x0 + '" y="' + OCEAN.y0 + '" width="' + (OCEAN.x1 - OCEAN.x0) + '" height="' + (OCEAN.y1 - OCEAN.y0) + '" rx="8" fill="#cfeee8" fill-opacity=".28" stroke="' + ink + '" stroke-width="3"/>' +
      '<rect x="' + (OCEAN.x0 + 4) + '" y="374" width="' + (OCEAN.x1 - OCEAN.x0 - 8) + '" height="66" fill="url(#dksea)"/><g clip-path="url(#dkoc)"><rect x="' + (OCEAN.x0 + 4) + '" y="430" width="' + (OCEAN.x1 - OCEAN.x0 - 8) + '" height="10" fill="#e8c88a"/><path d="M212 432q-6 -16 0 -30q4 14 0 30zM220 432q6 -12 2 -24q-4 12 -2 24zM350 432q-6 -18 0 -34q5 16 0 34zM358 432q6 -10 3 -22q-5 10 -3 22z" fill="#3f9a58" stroke="' + ink + '" stroke-width="1.2"/><circle cx="290" cy="436" r="3" fill="#cfc7b0"/><circle cx="302" cy="437" r="2.2" fill="#b9b19a"/>' +
      '<g class="owv"><path d="M80 375q10 -5 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#bfe3ff" stroke-width="2" opacity=".9"/></g>' +
      '<g class="fish f1"><g class="fb"><ellipse rx="9" ry="5" fill="#ff8a3d" stroke="' + ink + '" stroke-width="1.2"/><path d="M-8 0L-15 -5V5z" fill="#ff8a3d" stroke="' + ink + '" stroke-width="1.2" stroke-linejoin="round"/><path d="M-2 -5q3 -5 7 -4" fill="none" stroke="' + ink + '" stroke-width="1.2"/><circle cx="4.5" cy="-1.3" r="1.3" fill="' + ink + '"/></g></g>' +
      '<g class="fish f2"><g class="fb"><ellipse rx="10" ry="5.5" fill="#2aa7a0" stroke="' + ink + '" stroke-width="1.2"/><path d="M-9 0L-17 -6V6z" fill="#ffd34a" stroke="' + ink + '" stroke-width="1.2" stroke-linejoin="round"/><path d="M-1 5q3 5 7 4" fill="none" stroke="' + ink + '" stroke-width="1.2"/><circle cx="5" cy="-1.5" r="1.3" fill="' + ink + '"/></g></g>' +
      '<circle class="bub b1" cx="232" cy="430" r="2" fill="none" stroke="#fff" stroke-width="1.2"/><circle class="bub b2" cx="352" cy="430" r="2.4" fill="none" stroke="#fff" stroke-width="1.2"/><circle class="bub b3" cx="262" cy="430" r="1.6" fill="none" stroke="#fff" stroke-width="1.2"/></g>' +
      '<path d="M' + (OCEAN.x0 + 10) + ' ' + (OCEAN.y0 + 8) + 'v34" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45" fill="none"/></g>' +
      /* notepad with the desk instructions, in script */
      '<foreignObject class="dkpad-fo" x="925" y="338" width="200" height="106"><div class="dk-pad" tabindex="0" xmlns="http://www.w3.org/1999/xhtml"><b>Desk notes</b><ol><li>Tap a jet engine.</li><li>Tap the globe to spin it.</li><li>Tap or drag the boat.</li><li>Flip the lamp for a helicopter.</li><li>Drop the agent in the jet.</li></ol></div></foreignObject>' +
      /* black hole bin (back) */
      '<g class="dkb" data-dk="hole" transform="translate(552 70)"><ellipse cx="53" cy="560" rx="42" ry="11" fill="#05060d" stroke="' + ink + '" stroke-width="2"/><g class="swirl"><ellipse cx="53" cy="560" rx="32" ry="7.5" fill="none" stroke="#7a56a8" stroke-width="1.6" stroke-dasharray="22 10"/><ellipse cx="53" cy="560" rx="19" ry="4.5" fill="none" stroke="#2aa7a0" stroke-width="1.4" stroke-dasharray="12 8"/></g></g>' +
      '<g class="itm-low"></g>' +
      '<g class="dkf" transform="translate(552 70)"><path d="M11 562H95L90 618Q53 626 16 618Z" fill="#10121d" stroke="' + ink + '" stroke-width="2"/><text text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="9.5" letter-spacing="1.2" fill="#f3ebd3"><tspan x="53" y="589">BLACK HOLE</tspan><tspan x="53" y="602">BIN</tspan></text></g>' +
      '<g class="itm-top">' +
      /* big globe */
      '<g class="di d-globe" data-k="globe" tabindex="0" role="button" aria-label="Globe: drag it into the black hole, or tap to start and stop it spinning" transform="translate(' + START.globe.x + ' ' + START.globe.y + ')"><g class="in"><g class="sc" transform="scale(3.2)"><path d="M0 14v8M-13 26h26M-9 26q9 -6 18 0" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linecap="round"/><circle r="15" fill="#2f6fb0"/><g clip-path="url(#dkgl)"><g class="land"><path id="dkl" d="M-26 -4q6 -8 13 -2q4 6 -3 11q-8 2 -10 -9zM4 4q8 -6 15 0q4 7 -3 11q-9 0 -12 -11zM24 -10q9 -3 11 5q-3 6 -11 3z" fill="#3f9a58"/><use href="#dkl" x="60"/><use href="#dkl" x="-60"/></g></g><circle r="15" fill="none" stroke="' + ink + '" stroke-width="1.2"/><path d="M-8 -9q5 -5 10 -4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/></g></g></g>' +
      /* plane with clickable engines */
      '<g class="di d-plane" data-k="plane" tabindex="0" role="button" aria-label="Airplane: drag it into the black hole. Tap an engine to fly it off the desk and back." transform="translate(' + START.plane.x + ' ' + START.plane.y + ')"><g class="in"><g class="sc" transform="scale(1.3)">' +
        '<path d="M16 -2L25 -11L29 -11L26 -2zM16 2L25 11L29 11L26 2z" fill="#dfe6ec" stroke="\' + ink + \'" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<path d="M-4 -3L7 -23L14 -23L9 -3zM-4 3L7 23L14 23L9 3z" fill="#eef2f6" stroke="\' + ink + \'" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M6 -21L12 -21M6 21L12 21" stroke="#c9372c" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M-31 0Q-31 -4.4 -22 -4.4H22Q30 -3.6 33 0Q30 3.6 22 4.4H-22Q-31 4.4 -31 0Z" fill="#f7f9fb" stroke="\' + ink + \'" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<path d="M-19 -1.3H24M-19 1.3H24" stroke="#2f6fb0" stroke-width="1.1" opacity=".85"/><path d="M22 0H32" stroke="#c9372c" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M-28 -2.2Q-25 -3.2 -21.5 -2.4V2.4Q-25 3.2 -28 2.2Z" fill="#3b4a6b" stroke="\' + ink + \'" stroke-width=".8"/>' +
        '<g class="eng" data-e="1"><circle cx="2" cy="-12" r="9" fill="#000" fill-opacity="0"/><rect x="-5" y="-14.8" width="13" height="5.6" rx="2.8" fill="#cfd6dc" stroke="\' + ink + \'" stroke-width="1.2"/><ellipse cx="-5" cy="-12" rx="1.5" ry="2.6" fill="#ff6b4a" stroke="\' + ink + \'" stroke-width=".9"/></g>' +
        '<g class="eng" data-e="2"><circle cx="2" cy="12" r="9" fill="#000" fill-opacity="0"/><rect x="-5" y="9.2" width="13" height="5.6" rx="2.8" fill="#cfd6dc" stroke="\' + ink + \'" stroke-width="1.2"/><ellipse cx="-5" cy="12" rx="1.5" ry="2.6" fill="#ff6b4a" stroke="\' + ink + \'" stroke-width=".9"/></g>' +
        '<g class="gust"><path d="M36 -3H66" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 6"/><path d="M34 3H74" stroke="#bfe3ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 7"/><path d="M36 -9H58" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="8 6"/><path d="M36 9H60" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="8 6"/></g>' +
        '<g class="pilot"><circle class="pglow" cx="-24.6" cy="0" r="8.5" fill="#ffd34a" opacity=".85"/><ellipse cx="-24.6" cy="0" rx="6.2" ry="6.8" fill="#1b1f33" stroke="#fff" stroke-width="1"/><circle cx="-24.6" cy="0" r="3.6" fill="#3a3f5c"/><circle cx="-24.6" cy="0" r="3.6" fill="none" stroke="#ff6b4a" stroke-width="1.1"/></g></g></g></g>' +
      /* boat on the ocean */
      '<g class="di d-bob" data-k="boat" tabindex="0" role="button" aria-label="Boat on the ocean: tap to make it bounce on the waves, or drag it around the ocean" transform="translate(' + START.boat.x + ' ' + START.boat.y + ')"><g class="in"><g class="sc" transform="scale(.95)"><ellipse class="rip" cx="0" cy="17" rx="30" ry="4" fill="none" stroke="#fff" stroke-width="1.4" opacity="0"/><path d="M-28 4H28L22 16H-22z" fill="#c9372c" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/><rect x="-28" y="2" width="56" height="4" fill="#f3ebd3"/><rect x="-18" y="-10" width="34" height="12" fill="#f3ebd3" stroke="' + ink + '" stroke-width="1.1"/><rect x="-14" y="-7" width="5" height="4" fill="#2f6fb0"/><rect x="-5" y="-7" width="5" height="4" fill="#2f6fb0"/><rect x="4" y="-7" width="5" height="4" fill="#2f6fb0"/><rect x="-8" y="-20" width="16" height="10" fill="#f3ebd3" stroke="' + ink + '" stroke-width="1.1"/><rect x="-5" y="-17" width="4" height="3.5" fill="#2f6fb0"/><rect x="2" y="-17" width="4" height="3.5" fill="#2f6fb0"/><rect x="11" y="-24" width="7" height="14" fill="#ff6b4a" stroke="' + ink + '" stroke-width="1.1"/><rect x="11" y="-24" width="7" height="3" fill="' + ink + '"/><path d="M0 -20V-30" stroke="' + ink + '" stroke-width="1.2"/><path d="M0 -30h8l-2 3l2 3h-8z" fill="#ffd34a"/><g class="cap"><rect x="-26.5" y="-7" width="5" height="9" rx="1.5" fill="' + ink + '"/><circle cx="-24" cy="-10" r="3" fill="' + ink + '"/><ellipse cx="-24" cy="-12.2" rx="5.2" ry="1.2" fill="' + ink + '"/><rect x="-26.4" y="-16" width="4.8" height="4" rx="1" fill="' + ink + '"/></g></g></g></g>' +
      '<g class="di d-soldier" data-k="soldier" tabindex="0" role="button" aria-label="Toy army soldier: tap to fire his cork gun. Drag him into the fish tank to shoot fish, onto the globe to play Trench Toys, or onto the boat to play Periscope Patrol." transform="translate(' + START.soldier.x + ' ' + START.soldier.y + ')"><g class="in"><g class="sc" transform="scale(1.05)"><ellipse cy="2" rx="15" ry="4" fill="#4b6b2a" stroke="' + ink + '" stroke-width="1.3"/><rect x="-7" y="-14" width="5.5" height="14" rx="2" fill="#5b7a34" stroke="' + ink + '" stroke-width="1.2"/><rect x="1.5" y="-14" width="5.5" height="14" rx="2" fill="#5b7a34" stroke="' + ink + '" stroke-width="1.2"/><rect x="-9" y="-33" width="18" height="20" rx="3" fill="#6d8a3c" stroke="' + ink + '" stroke-width="1.3"/><rect x="-13" y="-31" width="5" height="12" rx="2" fill="#6d8a3c" stroke="' + ink + '" stroke-width="1.2"/><g class="gun"><rect x="5" y="-28" width="20" height="5" rx="1.5" fill="#6b4a2a" stroke="' + ink + '" stroke-width="1.1"/><rect x="22" y="-29.5" width="6" height="8" rx="2" fill="#d9a066" stroke="' + ink + '" stroke-width="1"/></g><circle cy="-39" r="7" fill="#e0b48a" stroke="' + ink + '" stroke-width="1.3"/><circle cx="2.5" cy="-40" r="1.1" fill="' + ink + '"/><path d="M-8.5 -41Q0 -54 8.5 -41z" fill="#4b6b2a" stroke="' + ink + '" stroke-width="1.3"/><rect x="-9.5" y="-42" width="19" height="3" rx="1.2" fill="#4b6b2a" stroke="' + ink + '" stroke-width="1.2"/><g class="gg"><rect x="-1" y="-43" width="11" height="6" rx="3" fill="#cfeee8" fill-opacity=".8" stroke="' + ink + '" stroke-width="1.2"/></g></g></g></g>' +
      /* lamp with on/off switch, light, agent */
      '<path class="cone" transform="translate(751 180) scale(2.2)" d="M30 10 L60 4 L92 120 L-4 120Z" fill="url(#dkcg)" opacity="0"/>' +
      '<g class="ag" data-s="idle" transform="translate(' + AGX + ' ' + AGY + ')"><rect x="-15" y="-50" width="30" height="54" fill="#000" fill-opacity="0"/><g class="agi"><g transform="scale(.62)" fill="' + ink + '"><path d="M-4 -28L-5 0M4 -28L5 0" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/><path d="M-9 0h5M4 0h6" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round"/><path d="M-10 -50Q-10 -54 -5 -54h10Q10 -54 10 -50L8 -25H-8z"/><path d="M-9 -47L-11 -28M9 -47L11 -28" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round"/><rect x="-2.5" y="-58" width="5" height="6"/><circle cy="-62" r="6.2"/><ellipse cy="-66" rx="11" ry="2.6"/><rect x="-5.5" y="-73" width="11" height="8" rx="2"/><rect x="-5" y="-64" width="10" height="2.6" fill="#f3ebd3"/><path d="M0 -52l-2 4l2 10l2 -10z" fill="#ff6b4a"/><g class="ox ox-a"><rect x="-16" y="-50" width="7" height="22" rx="2.5" fill="#cfc7b0" stroke="' + ink + '" stroke-width="1.6"/><path d="M-4 -24L-5 0M4 -24L5 0" fill="none" stroke="#f4f4f4" stroke-width="7.5" stroke-linecap="round"/><path d="M-9 0h7M2 0h7" stroke="' + ink + '" stroke-width="4.5" stroke-linecap="round"/><path d="M-11 -52Q-11 -57 -6 -57h12Q11 -57 11 -52L10 -22H-10z" fill="#f4f4f4" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/><path d="M-10 -48L-15 -29M10 -48L15 -29" fill="none" stroke="#f4f4f4" stroke-width="7" stroke-linecap="round"/><rect x="-5" y="-47" width="10" height="7" rx="1.5" fill="#ff6b4a" stroke="' + ink + '" stroke-width="1.2"/><circle cy="-64" r="11.5" fill="#dfeaf5" fill-opacity=".6" stroke="#f4f4f4" stroke-width="2.4"/><circle cy="-64" r="11.5" fill="none" stroke="' + ink + '" stroke-width="1.2"/><ellipse cy="-64" rx="7.5" ry="6.5" fill="' + ink + '" opacity=".88"/><path d="M-4 -67q3 -3 6 -1" fill="none" stroke="#fff" stroke-width="1.4" opacity=".8"/></g><g class="ox ox-d"><rect x="-16" y="-50" width="7" height="22" rx="3" fill="#ffd34a" stroke="' + ink + '" stroke-width="1.6"/><path d="M-4 -24L-5 -4M4 -24L5 -4" fill="none" stroke="#1d4a82" stroke-width="7" stroke-linecap="round"/><path d="M-9 -1l-9 6h13zM9 -1l9 6h-13z" fill="#ffd34a" stroke="' + ink + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M-11 -52Q-11 -57 -6 -57h12Q11 -57 11 -52L10 -22H-10z" fill="#1d4a82" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/><path d="M-10 -48L-15 -29M10 -48L15 -29" fill="none" stroke="#1d4a82" stroke-width="6" stroke-linecap="round"/><path d="M-10 -40H10" stroke="#ffd34a" stroke-width="2.2"/><ellipse cy="-62" rx="9" ry="5.2" fill="#9fe3de" fill-opacity=".75" stroke="#ffd34a" stroke-width="2.2"/><path d="M8 -64q9 -2 8 -20" fill="none" stroke="#ffd34a" stroke-width="2.6" stroke-linecap="round"/></g><g class="ox ox-c"><path d="M-9 -47L-11 -38M9 -47L11 -38" fill="none" stroke="#ff8a3d" stroke-width="5.5" stroke-linecap="round"/><path d="M-11 -38L-11 -28M11 -38L11 -28" fill="none" stroke="#f0c9a0" stroke-width="3.6" stroke-linecap="round"/><path d="M-4 -24L-5 -4M4 -24L5 -4" fill="none" stroke="#f0c9a0" stroke-width="5" stroke-linecap="round"/><path d="M-9 0h5M4 0h6" stroke="#f4f4f4" stroke-width="3.6" stroke-linecap="round"/><path d="M-10 -52Q-10 -56 -5 -56h10Q10 -56 10 -52L9 -25H-9z" fill="#ff8a3d" stroke="#1b1f33" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-4" cy="-45" r="1.6" fill="#fff"/><circle cx="3" cy="-40" r="1.6" fill="#fff"/><circle cx="-3" cy="-33" r="1.6" fill="#fff"/><circle cx="5" cy="-49" r="1.4" fill="#ffd34a"/><path d="M-9 -26H9L10 -13H1L0 -17L-1 -13H-10z" fill="#2f6fb0" stroke="#1b1f33" stroke-width="1.2" stroke-linejoin="round"/><circle cy="-62" r="6.6" fill="#f0c9a0" stroke="#1b1f33" stroke-width="1.2"/><rect x="-5.5" y="-64" width="11" height="3" rx="1.5" fill="#1b1f33"/><path d="M-9 -66Q-9 -78 0 -78Q9 -78 9 -66z" fill="#f2d27a" stroke="#1b1f33" stroke-width="1.2"/><ellipse cy="-66" rx="15" ry="3.6" fill="#f2d27a" stroke="#1b1f33" stroke-width="1.2"/><path d="M-9 -68H9" stroke="#c9372c" stroke-width="2"/></g></g><text class="bang" x="12" y="-56" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="24" fill="#ff3b30" stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round" opacity="0">!</text></g></g>' +
      '<g class="heli" opacity="0"><g class="hrot"><ellipse cx="0" cy="-15" rx="32" ry="2.2" fill="' + ink + '" opacity=".7"/></g><rect x="-1.6" y="-15" width="3.2" height="7" fill="' + ink + '"/><path d="M14 -2L42 -7V-1L14 4z" fill="#ff6b4a" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M39 -14l5 0l0 14l-5 0z" fill="#ff6b4a" stroke="' + ink + '" stroke-width="1.5"/><ellipse cx="0" cy="0" rx="17" ry="10.5" fill="#ff6b4a" stroke="' + ink + '" stroke-width="2"/><ellipse cx="-8" cy="-2" rx="6.5" ry="5" fill="#cfeee8" stroke="' + ink + '" stroke-width="1.5"/><path d="M-15 14H13M-8 10.5V14M6 10.5V14" fill="none" stroke="' + ink + '" stroke-width="2.4" stroke-linecap="round"/><line x1="0" y1="14" x2="0" y2="62" stroke="#f3ebd3" stroke-width="2.2" stroke-dasharray="3.5 3"/></g>' +
      '<g class="di d-lamp" transform="translate(751 180) scale(2.2)" tabindex="0" role="switch" aria-checked="false" aria-label="Desk lamp on/off switch. Flip it on and see who is on the desk."><rect x="-4" y="-20" width="80" height="144" fill="#000" fill-opacity="0"/><ellipse cx="36" cy="112" rx="28" ry="8" fill="#1b1f33"/><path d="M36 106L24 40L40 -6" fill="none" stroke="' + ink + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 -8L50 -18L60 2L30 10z" fill="#2aa7a0" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/><circle class="bulb" cx="42" cy="6" r="4.5" fill="#cfeee8"/>' +
      '<rect x="14" y="102" width="44" height="14" rx="5" fill="#2b2f45" stroke="' + ink + '" stroke-width="1.6"/><rect x="19" y="105" width="34" height="8" rx="4" fill="#0e1020"/><rect class="knob" x="20" y="105.5" width="15" height="7" rx="3.5" fill="#d8453a"/><text class="kt kt-off" x="27.5" y="110.6" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="5" fill="#fff">OFF</text><text class="kt kt-on" x="27.5" y="110.6" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="5" fill="#0e1020">ON</text></g>' +
      '</g></svg>';
    s = s.replace('</svg>', '<foreignObject x="505" y="704" width="200" height="50"><div class="dk-btns" xmlns="http://www.w3.org/1999/xhtml"><button type="button" class="btn alt dk-reset">Tidy the desk</button></div></foreignObject></svg>');
    return '<div class="dkw">' + s + '</div>';
  }

  function deskMount(el) {
    /* click the desk computer: the camera zooms in on the screen, then the Book a Flight page fades in */
    var dsk = el.querySelector('svg.dk'), tk = dsk && dsk.querySelector('.tk-fo .tkt');
    if (tk) {
      tk.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) { return; }
        e.preventDefault(); var go = function () { try { sessionStorage.setItem('fbzoom', '1'); } catch (x) { } location.hash = '#flight-book'; };
        if (matchMedia('(prefers-reduced-motion:reduce)').matches) { go(); return; }
        var box = dsk.parentNode; box.classList.add('dk-zooming'); dsk.style.transformOrigin = (634 / 1210 * 100).toFixed(1) + '% ' + (250 / 760 * 100).toFixed(1) + '%';
        void dsk.getBoundingClientRect(); dsk.classList.add('dk-zoom'); setTimeout(go, 900);
      });
    }
    var svg = el.querySelector('.dk'); if (!svg) { return; }
    var low = svg.querySelector('.itm-low'), top = svg.querySelector('.itm-top'), lamp = svg.querySelector('.d-lamp'), ag = svg.querySelector('.ag'), hole = svg.querySelector('.dkb[data-dk=hole]'), timers = [];
    var pos = {}, last = {}, items = {};
    function place(g) { var p = pos[g.dataset.k]; g.setAttribute('transform', 'translate(' + Math.round(p.x * 10) / 10 + ' ' + Math.round(p.y * 10) / 10 + ')'); }
    function pt(e) { var m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m); }
    function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    function inOcean(p) { return p.x > OCEAN.x0 && p.x < OCEAN.x1 && p.y > OCEAN.y0 - 14 && p.y < OCEAN.y1 + 10; }
    function replay(g, cls) { cls = cls || 'go'; g.classList.remove(cls); void g.getBoundingClientRect(); g.classList.add(cls); clearTimeout(g['_t' + cls]); g['_t' + cls] = setTimeout(function () { g.classList.remove(cls); }, 3200); }
    function spinToggle(g) { var on = !g.classList.contains('spin'); g.classList.toggle('spin', on); g.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    function setDocked(g, on) {
      var k = g.dataset.k; g.classList.toggle('docked', on);
      if (k !== 'boat') { (on ? low : top).appendChild(g); hole.classList.toggle('on', low.querySelectorAll('.docked').length > 0); }
    }
    function reject(g) { var k = g.dataset.k; g.classList.remove('nope'); void g.getBoundingClientRect(); g.classList.add('nope'); pos[k] = { x: last[k].x, y: last[k].y }; place(g); }
    function drop(g) {
      var k = g.dataset.k, p = pos[k];
      if (k === 'boat') {
        if (inOcean(p)) { pos[k] = { x: Math.max(OCEAN.x0 + 34, Math.min(OCEAN.x1 - 34, p.x)), y: OCEAN.y }; last[k] = { x: pos[k].x, y: pos[k].y }; place(g); setDocked(g, true); return; }
        if (dist(p, HOLE) < 72) { return reject(g); }
        last[k] = { x: p.x, y: p.y }; return;
      }
      if (dist(p, HOLE) <= HOLE_R[k]) { g.classList.remove('swim'); pos[k] = { x: HOLE.x, y: HOLE.y }; place(g); setDocked(g, true); return; }
      if (k === 'plane' && root.TowerControl && !items.globe.classList.contains('docked') && dist(p, pos.globe) < 58) {
        pos.plane = { x: pos.globe.x + 6, y: pos.globe.y - 36 }; last.plane = { x: pos.plane.x, y: pos.plane.y }; place(g);
        T(function () { root.TowerControl.open({ onClose: function () { pos.plane = { x: START.plane.x, y: START.plane.y }; last.plane = { x: START.plane.x, y: START.plane.y }; place(g); } }); }, 500); return;
      }
      if (k === 'soldier') {
        g.classList.remove('swim');
        if (dist(p, { x: pos.boat.x, y: pos.boat.y - 8 }) < 52) { pos[k] = { x: pos.boat.x - 4, y: pos.boat.y - 20 }; place(g); g.classList.add('boarded'); replay(items.boat, 'go'); T(function () { location.hash = '#submarine'; }, 1400); return; }
        if (inOcean(p)) { pos[k] = { x: Math.max(OCEAN.x0 + 30, Math.min(OCEAN.x1 - 30, p.x)), y: 436 }; last[k] = { x: pos[k].x, y: pos[k].y }; place(g); g.classList.add('swim'); if (ag.dataset.s === 'eating') { saveAgent(); } return; }
        if (!items.globe.classList.contains('docked') && dist(p, pos.globe) < 58) { pos[k] = { x: pos.globe.x + 6, y: pos.globe.y - 36 }; place(g); g.classList.add('boarded'); T(function () { location.hash = '#trench'; }, 1100); return; }
      }
      if (inOcean(p)) { return reject(g); }
      last[k] = { x: p.x, y: p.y };
    }
    function reset() {
      Object.keys(items).forEach(function (k) { var g = items[k]; pos[k] = { x: START[k].x, y: START[k].y }; last[k] = { x: START[k].x, y: START[k].y }; place(g); setDocked(g, false); g.classList.remove('go', 'nope', 'zoom', 'swim', 'boarded'); if (k === 'boat') { setDocked(g, true); } });
    }
    Array.prototype.forEach.call(svg.querySelectorAll('.di[data-k]'), function (g) {
      var k = g.dataset.k; items[k] = g; pos[k] = { x: START[k].x, y: START[k].y }; last[k] = { x: START[k].x, y: START[k].y };
      var down = null;
      g.addEventListener('pointerdown', function (e) {
        if (e.button > 0) { return; }
        var p = pt(e); down = { sx: e.clientX, sy: e.clientY, ox: p.x - pos[k].x, oy: p.y - pos[k].y, moved: false };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', cancel);
      });
      function mv(e) {
        if (!down) { return; }
        if (!down.moved && Math.hypot(e.clientX - down.sx, e.clientY - down.sy) < 6) { return; }
        if (!down.moved) { down.moved = true; if (g.classList.contains('docked')) { setDocked(g, false); } else { top.appendChild(g); } g.classList.add('drag'); }
        var p = pt(e); pos[k] = { x: Math.max(30, Math.min(1180, p.x - down.ox)), y: Math.max(90, Math.min(620, p.y - down.oy)) }; place(g);
      }
      function off() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', cancel); }
      function end() { off(); if (!down) { return; } var d = down; down = null; g.classList.remove('drag'); if (d.moved) { drop(g); } else if (!g._eng) { if (k === 'globe') { spinToggle(g); } else if (k === 'soldier') { shoot(g); } else { replay(g); } } g._eng = false; }
      function cancel() { off(); down = null; g.classList.remove('drag'); }
      g.addEventListener('keydown', function (e) {
        var step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (k === 'globe') { spinToggle(g); } else if (k === 'soldier') { shoot(g); } else { replay(g, k === 'plane' ? 'zoom' : 'go'); } }
        else if (step) { e.preventDefault(); if (g.classList.contains('docked')) { setDocked(g, false); } else { top.appendChild(g); } pos[k] = { x: Math.max(30, Math.min(1180, pos[k].x + step[0])), y: Math.max(40, Math.min(600, pos[k].y + step[1])) }; place(g); clearTimeout(g._kt); g._kt = setTimeout(function () { drop(g); }, 450); }
      });
    });
    /* plane engines: tap one and the plane flies off screen and back */
    Array.prototype.forEach.call(svg.querySelectorAll('.d-plane .eng'), function (en) {
      var pl = en.closest('.d-plane');
      en.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      en.addEventListener('click', function (e) { e.stopPropagation(); if (!pl.classList.contains('docked') && root.TakeoffGame) { root.TakeoffGame.launch(pl, { intro: false }); return; } if (!pl.classList.contains('docked')) { var c = 'zoom' + en.dataset.e; pl.classList.remove('zoom1', 'zoom2'); replay(pl, c); } });
    });
    setDocked(items.boat, true);
    /* the how-to-book post-it can be moved around the desk */
    var pn = svg.querySelector('.pn'), pnNote = pn && pn.querySelector('.tk-note'), pnHome = { x: 1060, y: 268 }, pnMoved = false;
    function pnSet(x, y) { pn.setAttribute('x', Math.round(x)); pn.setAttribute('y', Math.round(y)); }
    if (pn) {
      pnNote.addEventListener('pointerdown', function (e) {
        if (e.button > 0) { return; }
        var p = pt(e), x0 = +pn.getAttribute('x'), y0 = +pn.getAttribute('y'), sx = e.clientX, sy = e.clientY, moving = false; pnMoved = false;
        function mv(ev) {
          if (!moving && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) { return; }
          if (!moving) { moving = true; pnMoved = true; pn.classList.add('drag'); svg.appendChild(pn); }
          var q = pt(ev); pnSet(Math.max(0, Math.min(1210 - 138, x0 + q.x - p.x)), Math.max(0, Math.min(650 - 176, y0 + q.y - p.y)));
        }
        function up() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); pn.classList.remove('drag'); setTimeout(function () { pnMoved = false; }, 0); }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      });
      pnNote.addEventListener('click', function (e) { if (pnMoved) { e.preventDefault(); e.stopPropagation(); } }, true);
      pnNote.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }
    /* lamp switch + secret agent: the light spooks him, he radios for a helicopter that comes out of the globe and lifts him away.
       Grab him first and he can be placed on the boat, in the plane or in the black hole bin. */
    var heli = svg.querySelector('.heli'); svg.appendChild(ag); svg.appendChild(heli); var padfo = svg.querySelector('.dkpad-fo'); if (padfo) { svg.appendChild(padfo); }
    var agPos = { x: AGX, y: AGY }, GL = START.globe, HOVER = { x: AGX, y: 300 }, OFFX = -175, OFFY = 28;
    function T(f, ms) { timers.push(setTimeout(f, ms)); }
    function clearT() { timers.forEach(clearTimeout); timers = []; }
    function stopA(el) { el.getAnimations().forEach(function (a) { a.cancel(); }); }
    function agPlace(x, y) { agPos = { x: x, y: y }; ag.setAttribute('transform', 'translate(' + Math.round(x * 10) / 10 + ' ' + Math.round(y * 10) / 10 + ')'); }
    function holeGlow() { hole.classList.toggle('on', low.querySelectorAll('.docked').length > 0); }
    function resetAgent() { clearT(); stopA(ag); stopA(heli); agPlace(AGX, AGY); ag.dataset.s = 'idle'; ag.removeAttribute('data-o'); heli.setAttribute('opacity', '0'); svg.classList.remove('inplane', 'inboat'); svg.querySelectorAll('.gpin,.eater,.burp').forEach(function (n) { n.remove(); }); holeGlow(); }
    function tr(x, y, sc) { return 'translate(' + x + 'px,' + y + 'px) scale(' + (sc || 1) + ')'; }
    function heliIn() {
      heli.setAttribute('opacity', '1');
      heli.animate([{ transform: tr(GL.x, GL.y, .1), opacity: 0 }, { transform: tr(GL.x - 4, GL.y - 4, .22), opacity: 1, offset: .14 }, { transform: tr(HOVER.x, HOVER.y, 1), opacity: 1 }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
    }
    function heliLeave() {
      if (heli.getAttribute('opacity') !== '1') { return; }
      var cur = getComputedStyle(heli).transform; if (!cur || cur === 'none') { cur = tr(HOVER.x, HOVER.y, 1); }
      stopA(heli);
      var an = heli.animate([{ transform: cur }, { transform: tr(OFFX, OFFY, 1) }], { duration: 1000, easing: 'ease-in', fill: 'forwards' });
      an.onfinish = function () { heli.setAttribute('opacity', '0'); an.cancel(); };
    }
    function lampSet(on) {
      resetAgent(); svg.classList.toggle('lit', on); lamp.setAttribute('aria-checked', on ? 'true' : 'false');
      if (!on) { return; }
      ag.dataset.s = 'spook';
      T(function () { ag.dataset.s = 'wait'; heliIn(); }, 850);
      T(function () { ag.dataset.s = 'fly'; ag.animate([{ transform: tr(AGX, AGY) }, { transform: tr(HOVER.x, HOVER.y + 62) }], { duration: 800, easing: 'ease-in-out', fill: 'forwards' }); }, 850 + 1700);
      T(function () {
        heli.animate([{ transform: tr(HOVER.x, HOVER.y, 1) }, { transform: tr(OFFX, OFFY, 1) }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
        ag.animate([{ transform: tr(HOVER.x, HOVER.y + 62) }, { transform: tr(OFFX, OFFY + 62) }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
      }, 850 + 1700 + 900);
      T(function () { ag.dataset.s = 'gone'; stopA(ag); heli.setAttribute('opacity', '0'); stopA(heli); }, 850 + 1700 + 900 + 1550);
    }
    function mkSvg(parent, html) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = html; parent.appendChild(g); return g; }
    /* the agent can stand on the globe's land, or sail a tiny boat on its sea */
    function onGlobe(ev, pp, gp) {
      var sc = items.globe.querySelector('.sc'), land = ev ? document.elementsFromPoint(ev.clientX, ev.clientY).some(function (n) { return n.closest && n.closest('.land') && n.closest('.d-globe'); }) : false;
      var lx = (pp.x - gp.x) / 2.8, ly = (pp.y - gp.y) / 2.8, ink = '#1b1f33', fig = ag.querySelector('.agi > g').cloneNode(true);
      svg.querySelectorAll('.gpin').forEach(function (n) { n.remove(); });
      var pin = mkSvg(sc, ''); pin.setAttribute('class', 'gpin'); pin.setAttribute('transform', 'translate(' + lx.toFixed(2) + ' ' + ly.toFixed(2) + ')');
      if (!land) { pin.innerHTML = '<path d="M-6.5 -.5H6.5L4.8 3H-4.8z" fill="#c9372c" stroke="' + ink + '" stroke-width=".5" stroke-linejoin="round"/><rect x="-1" y="-3.5" width="2" height="3" fill="#f3ebd3"/>'; }
      fig.setAttribute('transform', 'scale(.17)'); pin.appendChild(fig);
      ag.dataset.s = 'aboard'; agPlace(AGX, AGY);
      pin.setAttribute('data-where', land ? 'land' : 'sea'); svg.setAttribute('data-gl', land ? 'land' : 'sea');
    }
    /* in the black hole he suits up as an astronaut and is pulled in */
    function sinkHole() {
      var x = agPos.x, y = agPos.y; ag.dataset.o = 'astro'; ag.dataset.s = 'sucked'; hole.classList.add('on');
      var an = ag.animate([{ transform: tr(x, y) + ' rotate(0deg) translate(0px,22px)' }, { transform: tr(HOLE.x, HOLE.y - 14) + ' rotate(200deg) translate(0px,22px)', offset: .45 }, { transform: tr(HOLE.x, HOLE.y + 6, .12) + ' rotate(560deg) translate(0px,22px)' }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
      an.onfinish = function () { stopA(ag); ag.dataset.s = 'sunk'; agPlace(HOLE.x, HOLE.y); };
    }
    /* toy soldier: cork gun, shoots fish, guards the agent */
    var eaterInfo = null;
    function svgPt(el) { var r = el.getBoundingClientRect(), m = svg.getScreenCTM().inverse(), q = svg.createSVGPoint(); q.x = r.left + r.width / 2; q.y = r.top + r.height / 2; return q.matrixTransform(m); }
    function corkTo(x0, y0, x1, y1, done) {
      var c = mkSvg(svg, '<g><circle r="3.4" fill="#d9a066" stroke="#1b1f33" stroke-width="1.2"/></g>');
      var an = c.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px)' }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px)' }], { duration: Math.max(180, Math.hypot(x1 - x0, y1 - y0) * 3), easing: 'linear', fill: 'forwards' });
      an.onfinish = function () { c.remove(); puffAt(x1, y1); if (done) { done(); } };
    }
    function puffAt(x, y) { for (var i = 0; i < 5; i++) { var d = mkSvg(svg, '<g><circle r="2.2" fill="#f3ebd3" stroke="#1b1f33" stroke-width=".8"/></g>'), a = i * 1.26; d.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', opacity: 1 }, { transform: 'translate(' + (x + Math.cos(a) * 12) + 'px,' + (y + Math.sin(a) * 12) + 'px)', opacity: 0 }], { duration: 420, fill: 'forwards' }).onfinish = (function (n) { return function () { n.remove(); }; })(d); } }
    function hitFish(f) { f.classList.remove('hit'); void f.getBoundingClientRect(); f.classList.add('hit'); setTimeout(function () { f.classList.remove('hit'); }, 1700); }
    function saveAgent() {
      if (!eaterInfo) { return; }
      var E = eaterInfo; eaterInfo = null; clearT(); stopA(ag); ag.dataset.s = 'placed'; agPlace(E.x, E.y0 + 20);
      var p = svgPt(E.fish); stopA(E.fish);
      corkTo(pos.soldier.x + 30, pos.soldier.y - 26, p.x, p.y, function () { E.fish.animate([{ opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).onfinish = function () { E.fish.remove(); }; });
    }
    function shoot(g) {
      var sx = pos.soldier.x + 30, sy = pos.soldier.y - 26; replay(g, 'fire');
      if (g.classList.contains('swim')) {
        if (eaterInfo && ag.dataset.s === 'eating') { return saveAgent(); }
        var best = null, bd = 1e9; Array.prototype.forEach.call(svg.querySelectorAll('.fish'), function (f) { var q = svgPt(f), d = dist(q, { x: sx, y: sy }); if (d < bd) { bd = d; best = { f: f, q: q }; } });
        if (best) { corkTo(sx, sy, best.q.x, best.q.y, function () { hitFish(best.f); }); return; }
      }
      corkTo(sx, sy, Math.min(395, sx + 70), sy - 4);
    }
    /* a fish eats an agent that is dropped in the tank */
    function feedFish(pp) {
      var x = Math.max(OCEAN.x0 + 24, Math.min(OCEAN.x1 - 24, pp.x)), y0 = Math.max(384, Math.min(420, pp.y)), clip = svg.querySelector('.dkb[data-dk=tank] g[clip-path]'), fromLeft = x < (OCEAN.x0 + OCEAN.x1) / 2, ink = '#1b1f33';
      ag.dataset.o = 'dive'; ag.dataset.s = 'eating'; agPlace(x, y0);
      ag.animate([{ transform: tr(x, y0) }, { transform: tr(x, y0 + 24) + ' rotate(' + (fromLeft ? 24 : -24) + 'deg)' }], { duration: 1000, easing: 'ease-in', fill: 'forwards' });
      var ey = y0 + 12, sx = fromLeft ? OCEAN.x0 - 20 : OCEAN.x1 + 20, dir = fromLeft ? 1 : -1, ex = fromLeft ? OCEAN.x1 + 30 : OCEAN.x0 - 30;
      var fish = mkSvg(clip, '<g class="fbx"><path d="M-14 0L-26 -9V9z" fill="#d8453a" stroke="' + ink + '" stroke-width="1.5" stroke-linejoin="round"/><ellipse rx="16" ry="10" fill="#e8553f" stroke="' + ink + '" stroke-width="1.8"/><path d="M4 2Q12 8 16 1" fill="#2b0a08" stroke="' + ink + '" stroke-width="1.4"/><path d="M5 -4l3 3l3 -3l3 3" fill="#fff" stroke="' + ink + '" stroke-width=".8"/><circle cx="7" cy="-4.5" r="2.4" fill="#fff" stroke="' + ink + '" stroke-width="1"/><circle cx="7.6" cy="-4.5" r="1.1" fill="' + ink + '"/></g>');
      fish.setAttribute('class', 'eater'); fish.setAttribute('opacity', '0');
      function pose(px, py, sc) { return 'translate(' + px + 'px,' + py + 'px) scale(' + (dir * (sc || 1)) + ',' + (sc || 1) + ')'; }
      T(function () {
        fish.setAttribute('opacity', '1');
        fish.animate([{ transform: pose(sx, ey) }, { transform: pose(x - dir * 12, ey) }], { duration: 750, easing: 'ease-in', fill: 'forwards' });
      }, 350);
      eaterInfo = { fish: fish, x: x, y0: y0 };
      if (items.soldier && items.soldier.classList.contains('swim')) { T(function () { shoot(items.soldier); }, 800); return; }
      T(function () {
        stopA(ag); ag.dataset.s = 'eaten';
        fish.animate([{ transform: pose(x - dir * 12, ey, 1) }, { transform: pose(x - dir * 12, ey, 1.35), offset: .4 }, { transform: pose(x - dir * 12, ey, 1.12) }], { duration: 420, fill: 'forwards' });
        for (var i = 0; i < 4; i++) {
          (function (i) { var c = mkSvg(clip, '<circle r="' + (1.4 + i * .5) + '" fill="none" stroke="#fff" stroke-width="1.2"/>'); c.setAttribute('class', 'burp'); c.animate([{ transform: 'translate(' + (x + (i - 1.5) * 7) + 'px,' + (ey - 6) + 'px)', opacity: .95 }, { transform: 'translate(' + (x + (i - 1.5) * 9) + 'px,' + (378 + i * 2) + 'px)', opacity: 0 }], { duration: 1100 + i * 120, delay: i * 90, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { c.remove(); }; })(i);
        }
      }, 350 + 800);
      T(function () {
        var an = fish.animate([{ transform: pose(x - dir * 12, ey, 1.12), opacity: 1 }, { transform: pose(ex, ey - 8, 1.12), opacity: 1 }], { duration: 1500, easing: 'ease-in', fill: 'forwards' });
        an.onfinish = function () { fish.remove(); };
      }, 350 + 800 + 550);
    }
    /* grab the agent before the helicopter takes him */
    ag.addEventListener('pointerdown', function (e) {
      var st = ag.dataset.s; if (e.button > 0 || ['spook', 'wait', 'fly', 'placed'].indexOf(st) < 0) { return; }
      e.preventDefault(); e.stopPropagation(); clearT(); heliLeave(); stopA(ag);
      var p = pt(e), ox = st === 'placed' || st === 'spook' ? p.x - agPos.x : 0, oy = st === 'placed' || st === 'spook' ? p.y - agPos.y : 22;
      ag.dataset.s = 'held'; agPlace(p.x - ox, p.y - oy);
      function mv(ev) { var q = pt(ev); agPlace(Math.max(20, Math.min(1190, q.x - ox)), Math.max(60, Math.min(630, q.y - oy))); }
      function up(ev) {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        var b = pos.boat, pl = pos.plane, bAt = { x: b.x, y: b.y - 10 }, pp = ev && ev.clientX != null ? pt(ev) : agPos, gp = pos.globe;
        svg.classList.remove('inplane', 'inboat');
        if (dist(agPos, HOLE) < 64) { sinkHole(); }
        else if (dist(agPos, bAt) < 56) { ag.dataset.s = 'aboard'; svg.classList.add('inboat'); replay(items.boat, 'go'); T(function () { if (svg.classList.contains('inboat')) { location.hash = '#pirates'; } }, 1400); }
        else if (!items.plane.classList.contains('docked') && dist(agPos, pl) < 50) { ag.dataset.s = 'aboard'; svg.classList.add('inplane'); T(function () { if (svg.classList.contains('inplane')) { location.hash = '#skystrike'; } }, 1300); }
        else if (!items.globe.classList.contains('docked') && dist(pp, gp) < 40) { onGlobe(ev, pp, gp); }
        else if (inOcean(agPos) || inOcean(pp)) { feedFish(pp); }
        else { ag.dataset.s = 'placed'; }
      }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    lamp.addEventListener('click', function () { lampSet(!svg.classList.contains('lit')); });
    lamp.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lampSet(!svg.classList.contains('lit')); } });
    (function () {
      var dr = svg.querySelector('.dk-drawer'), tray = el.querySelector('[data-tray]'); if (!dr || !tray) { return; }
      function tog() { var open = tray.hidden; tray.hidden = !open; dr.setAttribute('aria-expanded', open ? 'true' : 'false'); dr.classList.toggle('open', open); if (open) { tray.classList.remove('slide'); void tray.offsetWidth; tray.classList.add('slide'); if (tray.scrollIntoView) { tray.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } } }
      dr.addEventListener('click', tog); dr.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
    })();
    el.querySelector('.dk-reset').addEventListener('click', function () { reset(); lampSet(false); if (pn) { pnSet(pnHome.x, pnHome.y); } });
  }

  function floppy(t, extra) {
    return '<a class="flop' + (extra || '') + '" href="#' + esc(t.route) + '" aria-label="Open disc: ' + esc(t.label) + ' (' + esc(t.sub) + ')"><span class="fl-met"></span><span class="fl-lab"><b>' + esc(t.label) + '</b><i>' + esc(t.sub) + '</i></span><span class="fl-wp"></span></a>';
  }

  function indexHTML() {
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>Flight Info</h1><p class="sub">Start at the ticketing terminal to book a flight, or load a disc to read up before you fly.</p>' +
      '<style>.fcub{position:relative;margin:26px 0 8px;padding:44px 20px 18px;background:#8ea2b8 repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 3px,transparent 3px 6px);border:5px solid #5f7288;border-bottom-width:9px;border-radius:8px 8px 0 0;box-shadow:inset 0 0 50px rgba(0,0,0,.3),0 6px 0 #3e4d5f}.fcub-plate{position:absolute;top:-14px;left:50%;transform:translateX(-50%);padding:5px 16px;background:#d9b650;color:#2b2208;border:2px solid #7a5b12;border-radius:3px;font:700 13px "IBM Plex Mono",monospace;letter-spacing:.12em;white-space:nowrap}.fcub-pin{position:absolute;top:10px;width:104px;height:64px;box-sizing:border-box;background:#fff8c8;border:1px solid #bba;box-shadow:1px 2px 0 rgba(0,0,0,.25);font:11px/1.2 "IBM Plex Mono",monospace;padding:6px;color:#444}.fcub .fdesk{margin:0}.fcub-back{position:absolute;left:18px;top:10px;z-index:3;display:block;width:104px;height:64px;box-sizing:border-box;padding:6px 6px;background:#fff8c8;border:1px solid #bba;color:#444;text-decoration:none;font:11px/1.2 "IBM Plex Mono",monospace;transform:rotate(-4deg);box-shadow:1px 2px 0 rgba(0,0,0,.25);transition:transform .15s}.fcub-back::before{content:"";position:absolute;left:50%;top:-5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#c4372c;box-shadow:0 2px 0 rgba(0,0,0,.3)}.fcub-back:hover,.fcub-back:focus-visible{transform:rotate(0) scale(1.07);outline:2px solid #1b1f33}@media(max-width:560px){.fcub{padding:40px 8px 12px}.fcub-pin{display:none}}</style><div class="fcub"><a class="fcub-back" href="#office" aria-label="Back to the travel agency">&larr; Back to the travel agency</a><span class="fcub-plate">FLIGHT INFO &middot; CUBICLE 7</span><span class="fcub-pin" style="right:18px;transform:rotate(3deg)">GATE B7 OPEN</span><span class="fcub-pin" style="right:140px;transform:rotate(-3deg)">NO FOOD AT DESK</span>' + '<section class="fdesk"><div class="deskset">' + desk() + '</div>' +
      '<div class="dk-tray" data-tray hidden><h2 class="fd-h">The drawer: pick a disc</h2><div class="flops">' + TOPICS.map(function (t) { return floppy(t); }).join('') + '</div></div><p class="fine">Insert a disc and read it on the old computer. Information is general guidance and changes, so confirm details with the airline and the official sites before you travel.</p></section></div>' + '<p class="fd-book" style="text-align:center;margin:18px 0 6px"><a class="btn" href="#flight-book" style="font-size:18px;padding:14px 32px">Book now</a></p>';
  }

  /* ---------- year-2000 fare search (runs on the terminal screen) ---------- */
  var AP = [['LAX','Los Angeles',33.94,-118.41],['SFO','San Francisco',37.62,-122.38],['SEA','Seattle',47.45,-122.31],['DEN','Denver',39.86,-104.67],['DFW','Dallas/Fort Worth',32.9,-97.04],['MSP','Minneapolis',44.88,-93.22],['ORD','Chicago',41.98,-87.9],['ATL','Atlanta',33.64,-84.43],['MIA','Miami',25.79,-80.29],['MCO','Orlando',28.43,-81.31],['BOS','Boston',42.36,-71.01],['JFK','New York',40.64,-73.78],['DCA','Washington',38.85,-77.04],['HNL','Honolulu',21.32,-157.92],['MBJ','Montego Bay',18.5,-77.91],['SVD','St. Vincent',13.14,-61.2]];
  function miles(x, y) { var R = 3959, r = Math.PI / 180, dl = (y[3] - x[3]) * r, a = Math.sin((y[2] - x[2]) * r / 2) * Math.sin((y[2] - x[2]) * r / 2) + Math.cos(x[2] * r) * Math.cos(y[2] * r) * Math.sin(dl / 2) * Math.sin(dl / 2); return Math.round(2 * R * Math.asin(Math.sqrt(a))); }
  function fmtT(m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? 'P' : 'A'; h = h % 12 || 12; return h + ':' + (mm < 10 ? '0' : '') + mm + ap; }
  function dur(mi) { var m = Math.round(35 + mi / 8.2); return Math.floor(m / 60) + 'H' + (m % 60 < 10 ? '0' : '') + (m % 60) + 'M'; }
  /* Fare model (ESTIMATE, not a quote). Average U.S. domestic scheduled revenue per passenger-mile, cents, from BTS National Transportation Statistics table 3-20.
     Years between the published points are interpolated. The lowest published fare type is taken as a share of that average:
     0.55 before deregulation (1978), 0.42 for 1978-84, 0.38 from 1985 (checked against People Express Newark-London at $149 each way in 1983, about 36% of the average for that distance). */
  var YIELD = [[1960, 6.1], [1965, 6.1], [1970, 6.0], [1975, 7.7], [1980, 11.5], [1985, 12.2], [1990, 13.4], [1991, 13.2], [1992, 12.9], [1993, 13.8], [1994, 13.2], [1995, 13.5], [1996, 13.8], [1997, 14.0], [1998, 14.1], [1999, 14.0], [2000, 14.6]];
  function yieldFor(y) { for (var i = 1; i < YIELD.length; i++) { if (y <= YIELD[i][0]) { var a = YIELD[i - 1], b = YIELD[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } } return YIELD[YIELD.length - 1][1]; }
  function fares(mi, d1, d2) {
    var yr = +d1.slice(0, 4), yl = yieldFor(yr), share = yr < 1978 ? 0.55 : (yr < 1985 ? 0.42 : 0.38), sat = false;
    var avg = yl / 100 * mi * Math.pow(700 / Math.max(mi, 150), 0.15), low = Math.max(19, Math.round(avg * share)), full = Math.round(avg);
    if (d2) { var t = new Date(d1 + 'T12:00:00Z').getTime(), e = new Date(d2 + 'T12:00:00Z').getTime(); for (var x = t; x < e; x += 864e5) { if (new Date(x).getUTCDay() === 6) { sat = true; } } }
    return { full: full, low: low, sat: sat, yl: yl, yr: yr };
  }
  /* U.S. CPI-U annual averages (BLS), used only to show the old fare in today's money; 2024 average = 313.7 */
  var CPI = { 1960: 29.6, 1961: 29.9, 1962: 30.2, 1963: 30.6, 1964: 31.0, 1965: 31.5, 1966: 32.4, 1967: 33.4, 1968: 34.8, 1969: 36.7, 1970: 38.8, 1971: 40.5, 1972: 41.8, 1973: 44.4, 1974: 49.3, 1975: 53.8, 1976: 56.9, 1977: 60.6, 1978: 65.2, 1979: 72.6, 1980: 82.4, 1981: 90.9, 1982: 96.5, 1983: 99.6, 1984: 103.9, 1985: 107.6, 1986: 109.6, 1987: 113.6, 1988: 118.3, 1989: 124.0, 1990: 130.7, 1991: 136.2, 1992: 140.3, 1993: 144.5, 1994: 148.2, 1995: 152.4, 1996: 156.9, 1997: 160.5, 1998: 163.0, 1999: 166.6, 2000: 172.2 };
  function today(usd, yr) { return Math.round(usd * 313.7 / (CPI[yr] || 172.2)); }
  function runSearch(f) {
    var o = AP[+f.from.value], d = AP[+f.to.value], d1 = f.d1.value, d2 = f.d2.value, n = Math.max(1, Math.min(9, +f.pax.value || 1)), out = f.out;
    var lo = '1960-01-01', hi = '2000-12-31';
    function bad(m) { out.innerHTML = '<b class="er">** ' + esc(m) + ' **</b>'; out.hidden = false; }
    if (o === d) { return bad('FROM AND TO ARE THE SAME'); }
    if (!d1 || d1 < lo || d1 > hi) { return bad('DEPART DATE MUST BE 1960-2000'); }
    if (f.trip.value === 'rt') { if (!d2 || d2 < lo || d2 > hi) { return bad('RETURN DATE MUST BE 1960-2000'); } if (d2 < d1) { return bad('RETURN IS BEFORE DEPART'); } }
    var mi = miles(o, d), rt = f.trip.value === 'rt', fr = fares(mi, d1, rt ? d2 : null), yr = fr.yr;
    var seed = (+f.from.value * 7 + +f.to.value * 3 + parseInt(d1.slice(5, 7), 10)) % 4, dep = [415, 575, 790, 1000, 1170].slice(seed % 2, seed % 2 + 3), rows = '';
    var long = mi > 2300 || ap_stop(o, d), restrict = yr >= 1985 && rt && !fr.sat, unit = rt ? Math.round(fr.low * 2 * 0.85) : fr.low;
    if (restrict) { unit = Math.round(unit * 1.6); }
    dep.forEach(function (m, i) {
      var stop = (i === 1 && mi > 700) || (long && i === 2) || (yr < 1970 && mi > 1800 && i > 0), tm = Math.round(35 + mi / (yr < 1970 ? 6.5 : 8.2)) + (stop ? 70 : 0);
      var price = i === 2 ? Math.round(unit * 0.95) : unit;
      rows += '<tr><td>' + fmtT(m) + '</td><td>' + fmtT(m + tm + (Math.round(d[3] / 15) - Math.round(o[3] / 15)) * 60) + '</td><td>' + (stop ? '1 STOP' : 'NONSTOP') + '</td><td>$' + (price * n) + '</td></tr>';
    });
    var note = restrict ? 'NO SATURDAY-NIGHT STAY: HIGHER FARE SHOWN' : (rt ? 'LOWEST PUBLISHED ROUND-TRIP FARE' : 'LOWEST PUBLISHED ONE-WAY FARE');
    var minP = Math.round(unit * 0.95), yrTag = '<b class="tk-yr">' + yr + ' PRICES</b><b class="tk-big">FROM $' + minP + ' EACH' + (n > 1 ? '<br>$' + (minP * n) + ' FOR ' + n + ' PEOPLE' : '') + '</b><b class="tk-now">THAT IS ABOUT $' + today(minP, yr) + ' EACH IN 2024 DOLLARS</b>';
    out.innerHTML = yrTag + '<b>' + o[0] + '-' + d[0] + ' ' + (rt ? 'RT' : 'OW') + ' ' + d1.slice(5).replace('-', '/') + '/' + d1.slice(2, 4) + (rt ? ' - ' + d2.slice(5).replace('-', '/') + '/' + d2.slice(2, 4) : '') + ' &middot; ' + n + ' PAX &middot; ' + mi + ' MI</b><table><thead><tr><th>DEP</th><th>ARR</th><th>ROUTING</th><th>' + yr + (n > 1 ? ' TOTAL' : ' FARE') + '</th></tr></thead><tbody>' + rows + '</tbody></table><b>' + note + '</b><b>BASIS: U.S. AVG FARE ' + fr.yl.toFixed(1) + ' CENTS/MILE IN ' + yr + '</b><b class="am">ARR IS LOCAL TIME. ESTIMATE, NOT A QUOTE.</b>';
    out.hidden = false; out.focus && out.setAttribute('tabindex', '-1');
    var scr = out.closest && out.closest('.tkt-scr'); if (scr) { scr.scrollTop = Math.max(0, out.offsetTop - 4); }
    if (root.AirportDash) {
      out.insertAdjacentHTML('beforeend', '<button type="button" class="tk-pt">PRINT TICKET</button><span class="tk-pth">Print this flight and the Airport Dash game begins.</span>');
      var ptb = out.querySelector('.tk-pt'); ptb.addEventListener('click', function () { root.AirportDash.print(ptb); });
    }
  }
  function ap_stop(o, d) { return (o[0] === 'HNL' || d[0] === 'HNL') && miles(o, d) > 2300; }
  function opts(sel) { return AP.map(function (a, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + a[0] + ' ' + esc(a[1]) + '</option>'; }).join(''); }

  function bookHTML() {
    return '<a class="crumb" href="#flights">&larr; Flight Info</a><h1>Book a Flight</h1><p class="sub">Book with our partner for today’s real fares, ask an agent, or use the terminal to price a flight from the past, any date from 1960 (when airline reservation computers began) to 2000.</p>' +
      '<section class="fbook"><div class="fbz"><div class="fbz-in tk-fo"><div class="tkt tk-live"><span class="tkt-box"><span class="tkt-bez"><form class="tkt-scr tk-scr" data-fsearch novalidate aria-label="Airline reservation terminal: fare search, 1960 to 2000">' +
      '<b class="tk-h">AIR-RES TERMINAL 04 &nbsp; FARE FILE 1960-2000</b>' +
      '<div class="tk-b tk-menu"><a class="tk-btn go" href="' + esc(AFFILIATE) + '" target="_blank" rel="noopener sponsored">BOOK WITH OUR PARTNER</a><a class="tk-btn" href="#agent">ASK AN AGENT</a><button type="button" class="tk-btn" data-hist aria-expanded="false">PRICE A FLIGHT FROM THE PAST</button></div>' +
      '<div class="tk-hist" hidden><label>FROM<select name="from">' + opts(0) + '</select></label><label>TO<select name="to">' + opts(14) + '</select></label>' +
      '<label>TRIP<select name="trip"><option value="rt">ROUND TRIP</option><option value="ow">ONE WAY</option></select></label>' +
      '<label>DEPART<input type="date" name="d1" min="1960-01-01" max="2000-12-31" value="1985-06-12"></label>' +
      '<label class="rt-only">RETURN<input type="date" name="d2" min="1960-01-01" max="2000-12-31" value="1985-06-19"></label>' +
      '<label>PAX<input type="number" name="pax" min="1" max="9" value="2" inputmode="numeric"></label>' +
      '<div class="tk-b"><button type="submit" class="tk-btn go">SEARCH FARES</button></div>' +
      '<div class="tk-out" name="out" hidden role="status" aria-live="polite"></div>' +
      '<p class="tk-d">PRICES ARE ESTIMATES OF THE LOWEST PUBLISHED FARES FOR THE YEAR YOU PICK (1960 TO 2000), MODELED FROM U.S. GOVERNMENT AVERAGE-FARE DATA. THEY ARE NOT TODAY’S PRICES AND NOT A QUOTE. FOR A REAL PRICE, BOOK WITH OUR PARTNER OR ASK AN AGENT TO PRICE IT.</p></div>' +
      '</form></span><span class="tkt-lbl">AIR-RES</span><span class="tkt-row"><span class="tkt-kb" aria-hidden="true">' + new Array(31).join('<i></i>') + '<em>ENTER</em></span><span class="tkt-pad" aria-hidden="true"><svg viewBox="0 0 70 110" width="70" height="110"><path d="M35 0C35 22 30 32 28 50" fill="none" stroke="#2b2b2b" stroke-width="2.4"/><rect x="2" y="30" width="66" height="78" rx="8" fill="#5b5a66" stroke="#1b1f33" stroke-width="2"/><g transform="rotate(-8 35 70)"><rect x="21" y="48" width="28" height="44" rx="13" fill="#ece6d2" stroke="#1b1f33" stroke-width="2"/><path d="M35 48v18M21 66h28" stroke="#1b1f33" stroke-width="1.6"/><rect x="32" y="54" width="6" height="10" rx="3" fill="#a59d86"/></g></svg></span></span></span></div></div></div>' +
      '<div class="tk-note fbook-note" role="note"><i class="tp"></i><b>HOW TO BOOK</b><ol><li>Book with our partner</li><li>Or ask an agent</li><li class="bonus"><b>Bonus:</b> Price a past flight from 1960-2000</li></ol></div>' +
      '<p class="fine">How the estimates work: we start from the U.S. average domestic fare per mile for the year (<a href="https://www.bts.gov/archive/publications/national_transportation_statistics/2012/table_03_20" target="_blank" rel="noopener">BTS table 3-20</a>), then take the share a lowest published fare was of that average. Airline reservation computers began with Sabre in 1960 (<a href="https://www.computerworld.com/article/2564361/sidebar--sabre-timeline.html" target="_blank" rel="noopener">Computerworld</a>). We checked the share against People Express’s $149 Newark to London fare in 1983 (<a href="https://www.wikiwand.com/en/articles/People_Express" target="_blank" rel="noopener">People Express</a>). Real fares varied, so treat these as rough.</p><p class="fine">The partner link opens in a new tab. Real fares and seats change by the minute and are never guaranteed until your booking is confirmed. Want a flight bundled with a resort, cruise or rental? An agent can price it together.</p>' + (root.ExpediaWidget ? root.ExpediaWidget.html() : '') + '</section>' + (root.DiscPit ? root.DiscPit() : '');
  }

  function withFaq(t) { if (!t.faq || t._f) { return t.blocks; } var b = t.blocks.slice(); b.push(['h', 'Common questions']); t.faq.forEach(function (f) { b.push(['h3', f[0]]); b.push(['p', f[1]]); }); return b; }
  function bodyHTML(t) {
    var n = 0;
    return withFaq(t).map(function (b) {
      var i = n++, st = ' style="--i:' + i + '"';
      if (b[0] === 'h') { return '<h2' + st + '>' + esc(b[1]) + '</h2>'; }
      if (b[0] === 'p') { return '<p' + st + '>' + esc(b[1]) + '</p>'; }
      if (b[0] === 'h3') { return '<h3' + st + '>' + esc(b[1]) + '</h3>'; }
      var tag = b[0] === 'ol' ? 'ol' : 'ul';
      return '<' + tag + '>' + b[1].map(function (x) { var j = n++; return '<li style="--i:' + j + '">' + esc(x) + '</li>'; }).join('') + '</' + tag + '>';
    }).join('');
  }

  function topicHTML(t) {
    var others = TOPICS.filter(function (x) { return x.id !== t.id; });
    return '<a class="crumb" href="#flights">&larr; Flight Info</a><h1>' + esc(t.title) + '</h1>' +
      '<section class="rc play" data-rc aria-label="Retro computer reading the disc ' + esc(t.label) + '">' +
      '<div class="rc-hou"><div class="rc-bez"><div class="rc-scr"><div class="rc-boot" aria-hidden="true"><b>A:\\&gt; LOAD ' + esc(t.file) + '</b><b>READING DISK<span class="rc-dots"></span></b><span class="rc-bar"><i></i></span></div>' +
      '<div class="rc-doc" tabindex="0">' + bodyHTML(t) + '<h2 style="--i:' + (withFaq(t).length + 6) + '">Sources</h2><ul>' + t.src.map(function (s, k) { return '<li style="--i:' + (withFaq(t).length + 7 + k) + '"><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a></li>'; }).join('') + '</ul></div></div></div>' +
      '<div class="rc-drv"><span class="rc-slot"></span><i class="rc-led"></i><span class="rc-nm">DISK A</span></div></div>' +
      '<div class="rc-fl" aria-hidden="true"><span class="fl-met"></span><span class="fl-lab"><b>' + esc(t.label) + '</b><i>' + esc(t.sub) + '</i></span><span class="fl-wp"></span></div></section>' +
      '<div class="rc-btns"><button type="button" class="btn alt rc-re">Eject and reload the disc</button><button type="button" class="btn alt rc-skip">Skip the animation</button></div>' +
      '<h2 class="fd-h">Other discs</h2><div class="flops sm">' + others.map(function (x) { return floppy(x); }).join('') + '</div>' +
      '<p class="fd-book" style="text-align:center;margin:18px 0 6px"><a class="btn" href="#flight-book" style="font-size:18px;padding:14px 32px">Book now</a></p>' +
      '<p class="fine">General guidance, checked against the official sources above. Rules and fees change, so confirm before you travel.</p>';
  }

  function html(k) { if (k === 'flights') { return indexHTML(); } if (k === 'flight-book') { return bookHTML(); } var t = topic(k); return t ? topicHTML(t) : indexHTML(); }

  function mount(k, el) {
    if (k === 'flights') { deskMount(el); }
    if (k === 'flight-book') { var fz = el.querySelector('.fbz'), fi = fz && fz.querySelector('.fbz-in'); if (fz && fi) { var fit = function () { var sc = fz.clientWidth / 228; fi.style.transform = 'scale(' + sc + ')'; fz.style.height = Math.ceil(fi.offsetHeight * sc) + 'px'; }; var sc0 = fi.querySelector('.tkt-scr'); if (sc0) { var h0 = sc0.offsetHeight; sc0.style.height = h0 + 'px'; sc0.style.minHeight = h0 + 'px'; sc0.style.overflowY = 'auto'; } fit(); window.addEventListener('resize', fit); if (window.ResizeObserver) { new ResizeObserver(fit).observe(fi); } } }
    if (k === 'flight-book') { var fb = el.querySelector('.fbook'), z = false; try { z = sessionStorage.getItem('fbzoom') === '1'; sessionStorage.removeItem('fbzoom'); } catch (x) { } if (fb && z) { fb.classList.add('fb-zin'); } }
    var fs = el.querySelector('[data-fsearch]');
    if (fs) {
      var hb = fs.querySelector('[data-hist]'), hp = fs.querySelector('.tk-hist');
      hb.addEventListener('click', function () { var open = hp.hidden; hp.hidden = !open; hb.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var f1 = hp.querySelector('select'); if (f1) { f1.focus({ preventScroll: true }); } hp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
      var tr = fs.elements.trip, rtl = fs.querySelector('.rt-only'), sync = function () { rtl.style.display = tr.value === 'rt' ? '' : 'none'; };
      tr.addEventListener('change', sync); sync();
      fs.addEventListener('submit', function (e) { e.preventDefault(); fs.out = fs.querySelector('.tk-out'); runSearch(fs.elements.length ? { from: fs.elements.from, to: fs.elements.to, d1: fs.elements.d1, d2: fs.elements.d2, pax: fs.elements.pax, trip: tr, out: fs.out } : fs); });
    }
    var rc = el.querySelector('[data-rc]');
    if (rc) {
      var re = el.querySelector('.rc-re'), sk = el.querySelector('.rc-skip');
      re.addEventListener('click', function () { rc.classList.remove('play', 'skip'); void rc.offsetWidth; rc.classList.add('play'); rc.scrollIntoView({ block: 'center', behavior: 'smooth' }); var d = rc.querySelector('.rc-doc'); d.scrollTop = 0; });
      sk.addEventListener('click', function () { rc.classList.add('skip'); });
    }
  }

  function css() {
    return '' +
    /* terminal */
    '.tkt{display:block;max-width:440px;margin:0 auto 26px;text-decoration:none;color:inherit}.tkt.sm{margin-bottom:18px}' +
    '.tkt-box{display:block;position:relative;background:#cfc7b0;border:3px solid #1b1f33;border-radius:12px;padding:14px 14px 12px;box-shadow:0 5px 0 #1b1f33}' +
    '.tkt-bez{display:block;background:#b6ad92;border:3px solid #1b1f33;border-radius:10px;padding:10px}' +
    '.tkt-scr{display:block;position:relative;background:#06140c;border-radius:14px/18px;padding:12px 14px;min-height:196px;overflow:hidden;box-shadow:inset 0 0 22px #000;font:400 19px/1.25 VT323,"IBM Plex Mono",monospace;color:#7cf29a;text-shadow:0 0 6px rgba(124,242,154,.7);text-align:left}' +
    '.tkt-scr:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);pointer-events:none}' +
    '.tkt-scr b{display:block;font-weight:400;white-space:pre;opacity:0;animation:tkt-in .05s linear forwards;animation-delay:calc(var(--i)*.5s + .3s)}' +
    '.tkt-scr b:last-of-type{animation:tkt-in .05s linear forwards,tkt-bl 1s steps(2) infinite;animation-delay:calc(var(--i)*.5s + .3s),calc(var(--i)*.5s + .3s)}' +
    '.tkt-scr u{display:inline-block;width:9px;height:15px;background:#7cf29a;vertical-align:-2px;animation:tkt-bl 1s steps(2) infinite}' +
    '.tkt-lbl{display:block;text-align:right;margin:8px 4px 6px;font:700 11px/1 "IBM Plex Mono",monospace;letter-spacing:.2em;color:#4a4232}' +
    '.tkt-kb{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;padding:8px;background:#a59d86;border:2px solid #1b1f33;border-radius:6px}' +
    '.tkt-kb i{display:block;height:11px;background:#ece6d2;border:1.5px solid #1b1f33;border-radius:2px}' +
    '.tkt-kb em{grid-column:3/9;grid-row:4;font:700 10px/11px "IBM Plex Mono",monospace;font-style:normal;text-align:center;background:#ffd34a;border:1.5px solid #1b1f33;border-radius:2px;color:#1b1f33;animation:tkt-key 1.2s ease-in-out infinite}' +
    '.tkt-kb{grid-template-rows:repeat(3,auto) auto}' +
    '.tkt-cap{display:block;text-align:center;margin-top:12px;font-weight:700;color:var(--link)}.tkt:hover .tkt-box,.tkt:focus-visible .tkt-box{transform:translateY(-2px)}.tkt-box{transition:transform .15s}' +
    '@keyframes tkt-in{from{opacity:0}to{opacity:1}}@keyframes tkt-bl{50%{opacity:.25}}@keyframes tkt-key{50%{background:#fff3b0;transform:translateY(1px)}}' +
    /* desk */
    '.deskset{max-width:1210px;overflow-x:auto;margin:0 auto 6px;background:none;border:0;overflow:visible}.deskset .dkw{max-width:none;margin:0;background:none}.deskset .dk-hint{padding:8px 14px 0}.deskset .dk-btns{padding-bottom:12px}' +
    '@media(max-width:780px){.deskset{overflow-x:auto!important;overflow-y:hidden!important;-webkit-overflow-scrolling:touch}.fcub{overflow:hidden}}' +
    '.dk-drawer{cursor:pointer}.dk-drawer rect:first-child{transition:transform .35s}.dk-drawer:hover rect:first-child,.dk-drawer:focus-visible rect:first-child{filter:brightness(1.25)}.dk-drawer:focus-visible{outline:none}.dk-drawer.open>*{transform:translateY(8px)}.dk-drawer>*{transition:transform .35s}.dk-tray{margin:0 auto 14px;max-width:700px;background:#6e4622;border:3px solid #1b1f33;border-top:0;border-radius:0 0 12px 12px;padding:6px 10px 14px;box-shadow:inset 0 8px 14px rgba(0,0,0,.35)}.dk-tray .fd-h{color:#f3ebd3;margin:8px 0 10px;font-size:18px}.dk-tray.slide{animation:dktray .4s ease-out}@keyframes dktray{from{opacity:0;transform:translateY(-14px)}}.dk-tray .flops{margin:0;border-width:2px}'+
    '.dkpad-fo{overflow:visible;pointer-events:none}.dkpad-fo .dk-pad{pointer-events:auto;transform-origin:50% 100%;transform:scale(.5) rotate(-.8deg);transition:transform .22s ease-out;cursor:zoom-in;outline:none}.dkpad-fo .dk-pad:hover,.dkpad-fo .dk-pad:focus{transform:scale(1.75) rotate(0deg);cursor:default;box-shadow:0 10px 24px rgba(0,0,0,.45)}.dk-pad{box-sizing:border-box;width:100%;height:100%;padding:3px 6px 2px 12px;background:repeating-linear-gradient(#fffef6 0 13px,#b9c8e8 13px 14px);border-top:6px solid #c9372c;box-shadow:0 3px 6px rgba(0,0,0,.35);transform:rotate(-.8deg);font-family:"Dancing Script","Segoe Script","Brush Script MT",cursive;font-weight:600;color:#1d3a8a;line-height:14px;overflow:hidden}.dk-pad b{display:block;font-size:12.5px;line-height:14px;color:#c9372c}.dk-pad ol{margin:0;padding-left:11px;font-size:10.5px}.dk-pad li{margin:0;white-space:nowrap}.dkw{max-width:1210px;margin:0 auto 10px;position:relative}.dk{display:block;width:100%;min-width:720px;height:auto;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}.dk-hint{margin:0;text-align:center;font-size:14px;color:var(--muted)}.dk-btns{display:flex;justify-content:center;margin-top:4px}.dk-btns .btn{white-space:nowrap}' +
    '.tk-fo{width:228px;height:340px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end}.tk-fo .tkt-cap{display:none!important}.tk-fo .tkt{max-width:none;margin:0;padding:0}.tk-fo .tkt-box{padding:8px 8px 6px;border-width:2px;border-radius:9px;box-shadow:0 4px 0 #1b1f33}.tk-fo .tkt-bez{padding:6px;border-width:2px}.tk-fo .tkt-scr{font-size:14px;line-height:1.05;min-height:112px;padding:8px 10px;border-radius:10px/12px}.tk-fo .tkt-lbl{font-size:9px;margin:6px 2px 4px}.tk-fo .tkt-kb{padding:5px;gap:3px}.tk-fo .tkt-kb i{height:8px}.tk-fo .tkt-kb em{font-size:8px;line-height:8px}.tk-fo .tkt-cap{display:block;font-size:11px;line-height:1.15;margin:6px 0 0;background:#f3ebd3;border:2px solid #1b1f33;border-radius:6px;padding:4px 6px;text-align:center}' +
    '.tk-note{display:block;box-sizing:border-box;width:128px;margin:4px 0 0 4px;padding:13px 6px 6px;background:linear-gradient(180deg,#FFF59A 0,#FFEE86 22%,#FFE96E 100%);color:#1B2A6B;font:600 11px/1.12 "Dancing Script","Segoe Script","Brush Script MT",cursive;text-decoration:none;transform:rotate(3deg);box-shadow:0 1px 1px rgba(0,0,0,.25),0 10px 10px -8px rgba(0,0,0,.6);position:relative}.tk-note b{display:block;font-size:12px;letter-spacing:.04em;margin-bottom:3px;border-bottom:1px dashed rgba(27,42,107,.45)}.tk-note ol{margin:0;padding-left:13px}.tk-note li{margin:0 0 2px}.tk-note li.bonus{list-style:none;margin-left:-13px;margin-top:4px;padding:2px 4px;background:rgba(201,55,44,.12);border-left:3px solid #c9372c}.tk-note li.bonus b{color:#c9372c;letter-spacing:.05em}.tk-note .tp{position:absolute;top:-6px;left:50%;width:42px;height:13px;margin-left:-21px;background:rgba(255,255,255,.55);border:1px solid rgba(0,0,0,.12);transform:rotate(-2deg)}.tk-note:hover,.tk-note:focus-visible{outline:2px dashed #1B2A6B;outline-offset:2px}' +
    '.pn .tk-note{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.pn.drag .tk-note{cursor:grabbing;transform:rotate(-1deg) scale(1.04);box-shadow:0 14px 14px -8px rgba(0,0,0,.55)}' +
    '.fbook-note{position:relative;width:min(230px,70%);margin:-14px 14px 14px auto}.fbook-note.tk-note{width:min(230px,70%);margin:-14px 14px 14px auto;font-size:15px;padding:16px 12px 10px}.fbook-note b{font-size:16px}' +
    '.d-soldier.fire .gun{animation:dkrec .35s}@keyframes dkrec{30%{transform:translateX(-4px)}}.d-soldier .gg{display:none}.d-soldier.swim .gg{display:block}.fish.hit .fb{animation:dkfh 1.6s ease-in-out}@keyframes dkfh{20%{transform:rotate(180deg) translateY(4px)}70%{transform:rotate(180deg) translateY(-8px)}100%{transform:none}}.d-soldier.boarded{opacity:0}.di{outline:none}.di[data-k]{cursor:grab;touch-action:none}.di.drag{cursor:grabbing}.di.d-lamp{cursor:pointer}.di:focus-visible{outline:2px dashed #ffd34a;outline-offset:2px}.di *{transform-box:fill-box;transform-origin:center}.di .sc{transform-box:view-box;transform-origin:0 0}.di.drag .in{transform:scale(1.08) translateY(-3px);filter:drop-shadow(0 6px 3px rgba(0,0,0,.35))}.dk .dkb,.dk .dkf{pointer-events:none}.eng{cursor:pointer}' +
    '.di.nope .in{animation:nope .5s ease-in-out}@keyframes nope{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}' +
    /* black hole bin */
    '.swirl{transform-origin:53px 560px;transform-box:view-box;animation:swl 6s linear infinite}.dkb.on .swirl{animation-duration:1.4s}@keyframes swl{to{transform:rotate(360deg)}}' +
    '.d-globe .land{animation:gspin 2.6s linear infinite;animation-play-state:paused}.d-globe.spin .land{animation-play-state:running}@keyframes gspin{from{transform:translateX(0)}to{transform:translateX(-60px)}}' +
    '.d-globe.docked .in,.d-plane.docked .in{animation:sink 1.2s ease-in both}@keyframes sink{0%{transform:scale(1)}60%{transform:translateY(-6px) scale(.7) rotate(160deg)}100%{transform:translateY(6px) scale(.34) rotate(360deg)}}' +
    /* plane: tap an engine to fly off screen and back */
    '.d-plane.go:not(.docked) .in{animation:fly 1.6s ease-in-out}@keyframes fly{0%{transform:translate(0,0) rotate(0)}40%{transform:translate(20px,-18px) rotate(-14deg)}70%{transform:translate(-6px,-20px) rotate(10deg)}100%{transform:translate(0,0) rotate(0)}}' +
    '.d-plane.zoom1 .in{animation:zoomA 2.8s ease-in-out}.d-plane.zoom2 .in{animation:zoomB 2.8s ease-in-out}.gust{opacity:0}.d-plane.zoom1 .gust,.d-plane.zoom2 .gust{animation:gustp 2.8s linear}@keyframes gustp{0%,4%{opacity:0}10%,44%{opacity:1}50%,54%{opacity:0}60%,90%{opacity:1}96%,100%{opacity:0}}.gust path{animation:gustm .25s linear infinite}@keyframes gustm{from{transform:translateX(0)}to{transform:translateX(10px)}}@keyframes zoomA{0%{transform:translate(0,0) rotate(0)}12%{transform:translate(6px,-4px) rotate(100deg)}46%{transform:translate(330px,-290px) rotate(135deg)}54%{transform:translate(330px,-290px) rotate(315deg)}90%{transform:translate(20px,-12px) rotate(340deg)}100%{transform:translate(0,0) rotate(360deg)}}@keyframes zoomB{0%{transform:translate(0,0) rotate(0)}12%{transform:translate(6px,6px) rotate(-100deg)}46%{transform:translate(340px,170px) rotate(-135deg)}54%{transform:translate(340px,170px) rotate(-315deg)}90%{transform:translate(20px,10px) rotate(-340deg)}100%{transform:translate(0,0) rotate(-360deg)}}.d-plane.zoom .in{animation:zoom 3s ease-in-out}@keyframes zoom{0%{transform:translate(0,0) rotate(0)}12%{transform:translate(-14px,10px) rotate(8deg)}46%{transform:translate(520px,-70px) rotate(-14deg)}47%{transform:translate(-520px,-40px) rotate(0)}100%{transform:translate(0,0) rotate(0)}}' +
    /* fish tank + boat */
    '.fish{transform-box:view-box;transform-origin:0 0}.fb{transform-box:fill-box;transform-origin:center;animation:fwig .45s ease-in-out infinite alternate}@keyframes fwig{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}.f1{animation:fs1 10s linear infinite}.f2{animation:fs2 12s linear infinite}@keyframes fs1{0%{transform:translate(222px,412px) scaleX(1)}47%{transform:translate(352px,422px) scaleX(1)}50%{transform:translate(352px,422px) scaleX(-1)}97%{transform:translate(222px,412px) scaleX(-1)}100%{transform:translate(222px,412px) scaleX(1)}}@keyframes fs2{0%{transform:translate(338px,424px) scaleX(-1)}47%{transform:translate(214px,414px) scaleX(-1)}50%{transform:translate(214px,414px) scaleX(1)}97%{transform:translate(338px,424px) scaleX(1)}100%{transform:translate(338px,424px) scaleX(-1)}}.bub{transform-box:view-box;transform-origin:0 0;animation:bubr 4s ease-in infinite}.b2{animation-delay:1.3s}.b3{animation-delay:2.4s}@keyframes bubr{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-52px);opacity:0}}' +
    '.owv{animation:wvm 3.2s linear infinite}@keyframes wvm{to{transform:translateX(-40px)}}' +
    '.d-bob.docked .in{animation:srock 2.8s ease-in-out infinite alternate}.pilot,.cap{opacity:0}.dk.inplane .pilot,.dk.inboat .cap{opacity:1}.dk.inplane .pilot{animation:ppop .5s ease-out}.pglow{animation:pgl 1.2s ease-in-out infinite alternate}@keyframes ppop{0%{transform:scale(.2)}60%{transform:scale(1.5)}100%{transform:scale(1)}}@keyframes pgl{from{opacity:.35}to{opacity:.9}}@keyframes srock{from{transform:translateY(-2px) rotate(-2.5deg)}to{transform:translateY(3px) rotate(2.5deg)}}' +
    '.d-bob.go .in{animation:bounce 1.4s cubic-bezier(.3,.6,.4,1)}@keyframes bounce{0%{transform:translateY(0)}22%{transform:translateY(-30px) rotate(-5deg)}44%{transform:translateY(6px) rotate(4deg)}60%{transform:translateY(-12px) rotate(-3deg)}78%{transform:translateY(3px) rotate(2deg)}100%{transform:translateY(0)}}' +
    '.d-bob.go .rip{animation:rip 1.2s ease-out .35s}@keyframes rip{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.6)}}' +
    /* lamp switch, light, secret agent */
    '.cone{transition:opacity .3s}.dk.lit .cone{opacity:.85}.dk.lit .bulb{fill:#fff7c2}.knob{transition:transform .2s,fill .2s}.dk.lit .knob{transform:translateX(14px);fill:#5dff8f;filter:drop-shadow(0 0 3px #5dff8f)}.kt{pointer-events:none;transition:transform .2s}.kt-on{opacity:0}.dk.lit .kt{transform:translateX(14px)}.dk.lit .kt-off{opacity:0}.dk.lit .kt-on{opacity:1}' +
    '.ag .ox,.gpin .ox{display:none}.gpin[data-where=land] .ox-c{display:inline}.ag[data-o=astro] .ox-a,.ag[data-o=dive] .ox-d{display:inline}.ag .agi{transform-box:fill-box;transform-origin:50% 100%}.ag[data-s=idle]{opacity:0}.ag[data-s=spook]{opacity:1;animation:agin .3s ease-out}@keyframes agin{from{opacity:0}to{opacity:1}}.ag[data-s=spook] .agi{animation:spk .75s ease-in-out}.ag{pointer-events:none}.ag[data-s=spook],.ag[data-s=wait],.ag[data-s=fly],.ag[data-s=placed],.ag[data-s=held]{pointer-events:auto}.bang{transform-box:fill-box;transform-origin:center}.ag[data-s=spook] .bang,.ag[data-s=wait] .bang{opacity:1;animation:bpop .45s ease-out}@keyframes bpop{0%{transform:scale(.2)}60%{transform:scale(1.4)}100%{transform:scale(1)}}@keyframes spk{0%{transform:translateY(0)}20%{transform:translateY(-12px) rotate(-6deg)}40%{transform:translateY(0) rotate(5deg)}60%{transform:translateY(-6px) rotate(-4deg)}100%{transform:translateY(0)}}' +
    '.ag[data-s=wait],.ag[data-s=fly],.ag[data-s=held],.ag[data-s=placed]{opacity:1}.ag[data-s=eating],.ag[data-s=sucked]{opacity:1}.ag[data-s=aboard],.ag[data-s=sunk],.ag[data-s=gone],.ag[data-s=eaten]{opacity:0}.eater,.burp{transform-box:view-box;transform-origin:0 0}.gpin{pointer-events:none}.dk .di .gpin,.dk .di .gpin *{transform-box:view-box;transform-origin:0 0}.ag{transition:opacity .25s}.ag[data-s=spook],.ag[data-s=wait],.ag[data-s=fly],.ag[data-s=placed]{cursor:grab}.ag[data-s=held]{cursor:grabbing;filter:drop-shadow(0 6px 3px rgba(0,0,0,.35))}.ag{touch-action:none}.ag[data-s=wait] .agi,.ag[data-s=fly] .agi{animation:agsw 1.4s ease-in-out infinite alternate}@keyframes agsw{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}.heli,.ag{transform-box:view-box;transform-origin:0 0}.hrot{transform-box:fill-box;transform-origin:center;animation:hrt .1s linear infinite alternate}@keyframes hrt{from{transform:scaleX(1)}to{transform:scaleX(.45)}}.heli{pointer-events:none}' +
    '@media(prefers-reduced-motion:reduce){.dk *{animation-duration:.01s!important;animation-iteration-count:1!important}}' +
    /* floppy discs */
    '.fd-h{font-size:22px;margin:22px 0 12px}.flops{display:grid;grid-template-columns:repeat(2,1fr);gap:16px 14px;padding:18px 14px;background:linear-gradient(180deg,#c9925a,#b07a45);border:3px solid #1b1f33;border-radius:10px;margin:0 0 14px}' +
    '@media(min-width:760px){.flops{grid-template-columns:repeat(4,1fr)}.flops.sm{grid-template-columns:repeat(3,1fr)}}' +
    '.flop,.rc-fl{position:relative;display:block;aspect-ratio:1/1;background:#2b2f4a;border:2px solid #1b1f33;border-radius:4px 14px 4px 4px;box-shadow:0 4px 0 rgba(0,0,0,.35);text-decoration:none;transition:transform .18s}' +
    '.flop:hover,.flop:focus-visible{transform:translateY(-6px) rotate(-1.5deg)}' +
    '.fl-met{position:absolute;left:24%;top:0;width:52%;height:30%;background:#c9ccd6;border:2px solid #1b1f33;border-top:0;border-radius:0 0 3px 3px}.fl-met:after{content:"";position:absolute;right:12%;top:18%;width:16%;height:56%;background:#2b2f4a;border-radius:2px}' +
    '.fl-lab{position:absolute;left:9%;right:9%;bottom:7%;height:52%;background:#f8f4e6;border:1.5px solid #1b1f33;border-radius:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2px 4px;overflow:hidden}' +
    '.fl-lab:before{content:"";position:absolute;left:0;right:0;top:0;height:5px;background:#ff6b4a}' +
    '.fl-lab b{font:400 13px/1.05 "Special Elite","IBM Plex Mono",monospace;color:#1b1f33;letter-spacing:.02em;margin-top:5px}.fl-lab i{font:400 12px/1.1 "Dancing Script",cursive;font-style:normal;font-weight:600;color:#8e1b14;margin-top:3px}' +
    '.fl-wp{position:absolute;left:8%;top:8%;width:12%;height:12%;border-radius:50%;background:#16192e;opacity:.0}' +
    '.flops.sm .fl-lab b{font-size:12px}' +
    /* retro computer */
    '.rc{position:relative;max-width:620px;margin:0 auto;padding-bottom:44px}.rc-hou{position:relative;z-index:2;background:#d6cfb8;border:3px solid #1b1f33;border-radius:14px;padding:14px 14px 10px;box-shadow:0 6px 0 #1b1f33}' +
    '.rc-bez{background:#b6ad92;border:3px solid #1b1f33;border-radius:12px;padding:12px}' +
    '.rc-scr{position:relative;background:#06140c;border-radius:16px/20px;height:min(62vh,430px);min-height:300px;overflow:hidden;box-shadow:inset 0 0 30px #000;font:400 21px/1.28 VT323,"IBM Plex Mono",monospace;color:#7cf29a;text-shadow:0 0 6px rgba(124,242,154,.65);transform-origin:center}' +
    '.rc-scr:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.26) 0 1px,transparent 1px 3px);pointer-events:none;z-index:3}' +
    '.rc-boot{position:absolute;inset:0;padding:16px 18px;opacity:0}.rc-boot b{display:block;font-weight:400}.rc-bar{display:block;height:14px;margin-top:12px;border:2px solid #7cf29a}.rc-bar i{display:block;height:100%;width:0;background:#7cf29a}.rc-dots:after{content:"...";}' +
    '.rc-doc{position:absolute;inset:0;padding:14px 18px 20px;overflow-y:auto;opacity:0;outline:none}.rc-doc>*{opacity:0}' +
    '.rc-doc h2{font:400 24px/1.1 VT323,"IBM Plex Mono",monospace;margin:14px 0 4px;color:#ffd34a;text-shadow:0 0 6px rgba(255,211,74,.6);text-transform:uppercase;letter-spacing:.04em}.rc-doc h2:first-child{margin-top:0}' +
    '.rc-doc p,.rc-doc li{font-size:21px;line-height:1.28;margin:0 0 6px;color:#7cf29a;max-width:none}.rc-doc ul,.rc-doc ol{margin:0 0 4px;padding-left:20px}.rc-doc ul{list-style:none;padding-left:0}.rc-doc ul li{padding-left:18px;position:relative}.rc-doc ul li:before{content:">";position:absolute;left:0;color:#ffd34a}' +
    '.rc-doc a{color:#9ad7ff;text-decoration:underline}.rc-doc>*{opacity:0}' +
    '.rc-drv{position:relative;display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:8px 10px;background:#c4bba2;border:2px solid #1b1f33;border-radius:6px}.rc-slot{flex:1;height:8px;background:#1b1f33;border-radius:2px;box-shadow:inset 0 2px 0 #000}.rc-led{width:10px;height:10px;border-radius:50%;background:#5a1410;border:1.5px solid #1b1f33}.rc-nm{font:700 10px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;color:#4a4232}' +
    '.rc-fl{position:absolute;z-index:1;left:50%;margin-left:-45px;bottom:0;width:90px;transform:translateY(0)}' +
    '.rc-fl .fl-lab b{font-size:10px}.rc-fl .fl-lab i{font-size:10px}' +
    /* animation timeline: 0.2s floppy rises, 1.6s LED, 1.9s power on, 3.1s boot, 4.9s doc */
    '.rc.play .rc-fl{animation:flin 1.4s cubic-bezier(.4,0,.2,1) .2s both}' +
    '@keyframes flin{0%{transform:translateY(70px)}100%{transform:translateY(-20px)}}' +
    '.rc.play .rc-led{animation:led 3.2s steps(1) 1.6s 1 both,ledon 99s linear 4.9s infinite}@keyframes led{0%{background:#ff4a3d}8%{background:#5a1410}16%{background:#ff4a3d}24%{background:#5a1410}34%{background:#ff4a3d}44%{background:#5a1410}55%{background:#ff4a3d}100%{background:#5a1410}}@keyframes ledon{from,to{background:#ff4a3d}}' +
    '.rc.play .rc-scr{animation:pwr .9s ease-out 1.9s both}@keyframes pwr{0%{transform:scaleY(.01) scaleX(.3);filter:brightness(5)}50%{transform:scaleY(.02) scaleX(1)}100%{transform:none;filter:none}}' +
    '.rc:not(.play) .rc-scr{}.rc.play .rc-boot{animation:bootio 2s linear 3.1s both}@keyframes bootio{0%{opacity:1}92%{opacity:1}100%{opacity:0}}' +
    '.rc.play .rc-bar i{animation:bar 1.8s steps(18) 3.15s both}@keyframes bar{to{width:100%}}' +
    '.rc.play .rc-doc{animation:docin .01s linear 5.1s both}@keyframes docin{to{opacity:1}}' +
    '.rc.play .rc-doc>*{animation:linein .2s ease-out both;animation-delay:calc(5.1s + var(--i)*.14s)}@keyframes linein{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}' +
    '.rc.play .rc-scr:not(:hover){}' +
    /* before .play (and skip/reduced motion): final state */
    '.rc:not(.play) .rc-doc,.rc.skip .rc-doc{opacity:1;animation:none}.rc:not(.play) .rc-doc>*,.rc.skip .rc-doc>*{opacity:1;animation:none;transform:none}.rc:not(.play) .rc-fl,.rc.skip .rc-fl{animation:none;transform:translateY(-20px)}.rc.skip .rc-scr,.rc.skip .rc-boot,.rc.skip .rc-bar i,.rc.skip .rc-led{animation:none}.rc.skip .rc-boot{opacity:0}.rc.skip .rc-led{background:#ff4a3d}' +
    '@media(prefers-reduced-motion:reduce){.rc .rc-doc,.rc .rc-doc>*{opacity:1!important;animation:none!important;transform:none!important}.rc .rc-fl{animation:none!important;transform:translateY(-20px)}.rc .rc-scr,.rc .rc-boot,.rc .rc-led,.rc .rc-bar i{animation:none!important}.rc .rc-boot{opacity:0!important}.tkt-scr b{opacity:1;animation:none}.d-bob .head{animation:none!important}}' +
    '.rc-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:6px 0 4px}' +
    '.tk-scr{min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 10px;font-size:19px}.tk-scr:after{display:none}.tk-h,.tk-b,.tk-out,.tk-d{grid-column:1/-1}.tk-h{display:block;color:#ffd34a;white-space:normal}' +
    '.tk-scr label{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:16px;letter-spacing:.06em}.tk-scr select,.tk-scr input{font:400 19px/1.2 VT323,"IBM Plex Mono",monospace;color:#7cf29a;background:#021008;border:2px solid #7cf29a;border-radius:0;padding:5px 6px;min-width:0;width:100%;color-scheme:dark;text-transform:uppercase}' +
    '.tk-scr select:focus,.tk-scr input:focus{outline:2px solid #ffd34a;outline-offset:1px}.tk-b{display:flex;flex-wrap:wrap;gap:8px}' +
    '.tk-btn{font:400 19px/1 VT323,"IBM Plex Mono",monospace;letter-spacing:.06em;color:#021008;background:#7cf29a;border:2px solid #7cf29a;padding:9px 12px;cursor:pointer;text-decoration:none;text-align:center;flex:1 1 auto;box-shadow:3px 3px 0 #0b4a22}.tk-btn:hover,.tk-btn:focus-visible{background:#ffd34a;border-color:#ffd34a;outline:none}.tk-btn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #0b4a22}.tk-btn.go{background:#ffd34a;border-color:#ffd34a}' +
    '.tk-pt{display:block;margin:10px 0 2px;background:#1f8a45;color:#fff;border:3px solid #7cf29a;border-radius:8px;padding:10px 18px;min-height:46px;font:700 22px VT323,"IBM Plex Mono",monospace;letter-spacing:.08em;cursor:pointer;box-shadow:0 0 14px rgba(124,242,154,.6);animation:tkptp 1.4s ease-in-out infinite alternate}.tk-pt:hover,.tk-pt:focus-visible{background:#b3261e;border-color:#ff9a90;box-shadow:0 0 14px rgba(255,120,110,.7);outline:none}@keyframes tkptp{to{box-shadow:0 0 22px rgba(124,242,154,.95)}}.tk-pth{display:block;font-size:15px;opacity:.85}' +
    '.tk-out{border:2px dashed #7cf29a;padding:8px 10px;overflow-x:auto}.tk-out b{display:block;font-weight:400;white-space:normal;opacity:1;animation:none}.tk-out b.am,.tk-out b.er{color:#ffd34a}.tk-out b.tk-yr{display:inline-block;background:#ffd34a;color:#0b1a0f;padding:1px 8px;font-size:20px;letter-spacing:.06em;margin:0 0 4px}.tk-out b.tk-big{font-size:26px;color:#fff;line-height:1.15}.tk-out b.tk-now{color:#7cf29a;margin:0 0 6px;font-size:15px}.tk-out table{border-collapse:collapse;width:100%;margin:6px 0;font-size:18px}.tk-out th,.tk-out td{text-align:left;padding:2px 8px 2px 0;white-space:nowrap}.tk-out th{color:#ffd34a;font-weight:400}' +
    '.tk-hist{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:8px 10px}.tk-menu{margin-bottom:2px}.tk-btn[data-hist]{background:transparent;color:#7cf29a}.tk-btn[data-hist][aria-expanded=true]{background:#7cf29a;color:#021008}' +
    '.tk-d{margin:0;font-size:16px;line-height:1.15;color:#ffd34a}.tk-live .tkt-scr b{opacity:1;animation:none}' +
    '.fbz-in .tk-out{font-size:9px}.fbz-in .tk-out b{font-size:9px;line-height:1.2}.fbz-in .tk-out b.tk-yr{font-size:11px;padding:0 5px}.fbz-in .tk-out b.tk-big{font-size:12px;line-height:1.15}.fbz-in .tk-out b.tk-now{font-size:9px}.fbz-in .tk-out table{font-size:9px;table-layout:auto}.fbz-in .tk-out th,.fbz-in .tk-out td{white-space:normal;padding-right:4px;vertical-align:top}.fbz-in .tk-out td:last-child,.fbz-in .tk-out th:last-child{color:#fff;font-weight:700;white-space:nowrap}@media(max-width:480px){.tk-scr select,.tk-scr input{font-size:16px;padding:5px 4px}.tk-out table{font-size:15px}.tk-out th,.tk-out td{padding-right:5px}.tk-out{padding:6px}.tk-btn{flex-basis:100%}}' +
    '.dk-zooming{overflow:hidden;position:relative}.dk-zooming .dk{transition:transform .9s cubic-bezier(.6,.05,.3,1);will-change:transform}.dk-zooming .dk.dk-zoom{transform:scale(3.3)}' +
    '.fb-zin{animation:fbzin .75s ease-out both}@keyframes fbzin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}' +
    '.fbook .tkt-row{display:flex;gap:14px;align-items:flex-end;margin-top:6px}.fbook .tkt-row .tkt-kb{flex:1 1 auto;margin-top:0}.fbook .tkt-pad{flex:0 0 auto;display:block}.fbook .tkt-pad svg{display:block}@media(max-width:480px){.fbook .tkt-pad svg{width:54px;height:85px}}' +
    '.fbz-in .tkt-scr{scrollbar-width:thin;scrollbar-color:#7cf29a #06140c}.fbz-in .tkt-scr::-webkit-scrollbar{width:6px}.fbz-in .tkt-scr::-webkit-scrollbar-thumb{background:#7cf29a}' +
    '.fbz{width:min(560px,100%);margin:0 auto;position:relative}.fbz-in.tk-fo{height:auto;overflow:visible;transform-origin:0 0;display:block}.fbz-in .tkt-scr{min-height:150px}.fbz-in .tk-menu{display:flex;flex-direction:column;gap:5px;margin:8px 0 4px}.fbz-in .tk-btn{font-size:14px;padding:5px 6px;box-shadow:2px 2px 0 #0b4a22;flex:0 0 auto}.fbz-in .tk-d{font-size:9px;line-height:1.1}.fbz-in .tk-h{font-size:12px;white-space:normal}.fbz-in .tk-hist label{font-size:12px}.fbz-in .tk-hist select,.fbz-in .tk-hist input{font-size:12px}.fbz-in .tkt-row{display:flex;gap:6px;align-items:flex-end;margin-top:4px}.fbz-in .tkt-row .tkt-kb{flex:1 1 auto}.fbz-in .tkt-pad svg{display:block;width:30px;height:46px}' +
    '.fbook{position:relative;max-width:560px;margin:0 auto}' +
    '@media(min-width:1000px){.fbook .fbook-note,.fbook .fbook-note.tk-note{position:absolute;left:100%;top:36px;margin:0 0 0 14px;width:200px;transform:rotate(4deg)}.fbook .fbook-note .tp{position:absolute;left:50%;top:-8px;width:64px;height:20px;margin-left:-32px;background:rgba(235,230,200,.75);box-shadow:0 1px 2px rgba(0,0,0,.3);transform:rotate(-3deg)}}' +
    '@media(max-width:999px){.fbook .fbook-note,.fbook .fbook-note.tk-note{margin:10px auto 14px;width:min(260px,88%)}}' +
    '.fb-act{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:6px 0 10px}' +
    '@media(max-width:480px){.tkt-scr{font-size:17px;min-height:176px}.rc-scr{font-size:19px}.rc-doc p,.rc-doc li{font-size:19px}.rc-doc h2{font-size:22px}.fl-lab b{font-size:11px}}' +
    /* 80s computer realism: aged beige plastic, recessed bezel, curved glass with glare and vignette, 3D keycaps */
    '.tkt-box,.rc-hou{background:url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'120\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'2\' seed=\'3\'/><feColorMatrix values=\'0 0 0 0 .3  0 0 0 0 .26  0 0 0 0 .16  0 0 0 .22 0\'/></filter><rect width=\'120\' height=\'120\' filter=\'url(%23n)\'/></svg>"),linear-gradient(172deg,#e8e1c8 0,#d9d1b4 38%,#c4bb9c 100%)!important;border:0!important;border-radius:16px!important;box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 2px 0 2px rgba(255,255,255,.3),inset -2px 0 3px rgba(70,60,30,.28),inset 0 -5px 8px rgba(90,76,40,.4),0 1px 0 #7d7658,0 12px 16px -6px rgba(0,0,0,.55),0 26px 30px -20px rgba(0,0,0,.55)!important}' +
    '.tkt-bez,.rc-bez{background:linear-gradient(180deg,#8f8870,#b1a98f)!important;border:0!important;border-radius:14px!important;box-shadow:inset 0 4px 8px rgba(0,0,0,.55),inset 0 -1px 0 rgba(255,255,255,.4),0 1px 0 rgba(255,255,255,.6)!important}' +
    '.tkt-scr,.rc-scr{background:radial-gradient(ellipse at 50% 42%,#0d2a1a 0,#08190f 55%,#020804 100%)!important;border-radius:26px/30px!important;box-shadow:inset 0 0 46px #000,inset 0 0 10px rgba(124,242,154,.2),0 0 0 3px #15130d,0 0 0 5px #4a4535,0 0 18px rgba(124,242,154,.12)!important}' +
    '.tkt-scr:before,.rc-scr:before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:4;background:radial-gradient(ellipse 62% 30% at 28% 9%,rgba(255,255,255,.2),transparent 70%),linear-gradient(118deg,rgba(255,255,255,.08) 0 18%,transparent 19%),radial-gradient(ellipse at 50% 50%,transparent 58%,rgba(0,0,0,.5) 100%)}' +
    '.tkt-scr{text-shadow:0 0 3px rgba(124,242,154,.9),0 0 9px rgba(124,242,154,.45)!important}.rc-scr{text-shadow:0 0 3px rgba(124,242,154,.85),0 0 9px rgba(124,242,154,.4)!important}' +
    '.tkt-lbl{display:flex!important;align-items:center;justify-content:flex-end;gap:8px;background:repeating-linear-gradient(90deg,rgba(40,34,20,.45) 0 2px,transparent 2px 6px) left center/72px 9px no-repeat;text-shadow:0 1px 0 rgba(255,255,255,.5)}.tkt-lbl:after{content:"";width:8px;height:8px;border-radius:50%;background:#58ff7a;box-shadow:0 0 6px #58ff7a,inset 0 -1px 1px rgba(0,60,10,.6);order:2}' +
    '.tkt-kb{background:linear-gradient(180deg,#bdb59a,#a39b80)!important;border:0!important;border-radius:8px!important;box-shadow:inset 0 3px 6px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.55)!important}' +
    '.tkt-kb i{background:linear-gradient(180deg,#f6f1df 0,#e3dcc4 70%,#cfc7ac 100%)!important;border:0!important;border-radius:3px!important;box-shadow:0 2px 0 #7f7757,0 3px 2px rgba(0,0,0,.4),inset 0 1px 0 #fff,inset 0 0 0 1px rgba(120,108,70,.35)!important}' +
    '.tkt-kb em{background:linear-gradient(180deg,#ffe27a,#e8b93a)!important;border:0!important;border-radius:3px!important;box-shadow:0 2px 0 #8a6a12,0 3px 2px rgba(0,0,0,.4),inset 0 1px 0 #fff3b8!important}' +
    '.rc-drv{background:linear-gradient(180deg,#bdb59a,#aaa287)!important;border:0!important;box-shadow:inset 0 3px 6px rgba(0,0,0,.4),0 1px 0 rgba(255,255,255,.55)!important}.rc-slot{background:linear-gradient(180deg,#000,#1a1812)!important;box-shadow:inset 0 3px 4px #000,0 1px 0 rgba(255,255,255,.5)!important;height:10px!important}' +
    '.fbook .tkt-pad svg rect:first-of-type{filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}' +
    '';
  }
  var st = document.createElement('style'); st.textContent = css(); document.head.appendChild(st);
  /* plain-text view of each disc for SEO (page descriptions, JSON-LD, the crawlable guide) */
  function topicText(t) { var out = []; t.blocks.forEach(function (b) { if (b[0] === 'li') { out = out.concat(b[1]); } else if (b[0] === 'p' || b[0] === 'h' || b[0] === 'h3') { out.push(b[1]); } else if (typeof b[1] === 'string') { out.push(b[1]); } else if (b[1] && b[1].join) { out = out.concat(b[1].filter(function (x) { return typeof x === 'string'; })); } }); return out; }
  root.FlightPages = { topics: function () { return TOPICS.map(function (t) { return { id: t.id, route: t.route, label: t.label, sub: t.sub, title: t.title, text: topicText(t), faq: t.faq || [], steps: (t.blocks.filter(function (b) { return b[0] === 'ol'; })[0] || [0, []])[1], src: t.src || [] }; }); }, html: html, mount: mount, routes: function () { return ['flights', 'flight-book'].concat(TOPICS.map(function (t) { return t.route; })); } };
})(window);
