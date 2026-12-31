/* =============================================================================
   AGENCY DATA  (edit this file; nothing here is real until you fill it in)
   Used by the dossier page (#agent), the "Email me this plan and a quote." forms,
   and the Value / Splurge deal pages.
   ============================================================================= */
window.AGENCY = {
  codename: 'Secret Agent',
  hostAgency: 'Secret Agent',
  email: '',   // hidden on purpose: leads go through a relay, no address in the page code        // shown as text and used for the "open in email app" button
  caseNo: 'SA-001',
  /* Where compiled dossiers are POSTed as JSON on a real website (a form service, your CRM, etc.).
     Leave '' while previewing: the form then only compiles the dossier and nothing is sent. */
  leadEndpoint: '',
  /* What visitors are told about follow-up. Only keep promises you can keep. */
  replyPromise: 'A named advisor reviews every message and replies by email within 1 business day.',
  priceMatch: 'Already have a quote? Paste it in and we’ll check it against ours and tell you honestly which is better.',
  /* Fill these in with real facts. Placeholders are shown in brackets. */
  accomplishments: [
    ['Experience Level', '10+ years'],
    ['Supplier partners', 'Sandals Resorts, Hyatt, Hilton, Marriott, Royal Caribbean, Celebrity, Universal, Disney and more'],
    ['Awards & recognition', '[Awards]']
  ],
  /* Star levels shown on the dossier. SAMPLE values: set real ones before launch. */
  stars: [],   // star ratings removed (they were sample values)

  /* Supplier partner list: replace each url with your real affiliate / co-branded link (placeholders now). */
  partners: [{ name: 'Sandals Resorts', url: 'https://www.sandals.com/?referral=134793&agentid=ROBSOL908' }, { name: 'Norwegian Cruise Line (preferred)', url: 'https://www.ncl.com?insider=xwpe5-kira-solomon' }, { name: 'Hyatt', url: 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO' }, { name: 'Hilton', url: 'https://www.funjet.com/?pLCode=908472ROSO' }, { name: 'Marriott', url: 'https://www.funjet.com/?pLCode=908472ROSO' }, { name: 'Royal Caribbean', url: 'https://expedia.com/affiliates/expedia-home.NecY0xw' }, { name: 'Celebrity Cruises', url: 'https://expedia.com/affiliates/expedia-home.NecY0xw' }, { name: 'Expedia', url: 'https://expedia.com/affiliates/expedia-home.NecY0xw' }, { name: 'Hotels.com', url: 'https://www.hotels.com/affiliates/hotelscom-home.XNqcc8v' }, { name: 'Universal', url: 'https://www.funjet.com/destinations/theme-parks/universal-orlando/?pLCode=908472ROSO' }, { name: 'Disney parks', url: 'https://www.funjet.com/?pLCode=908472ROSO' }, { name: 'Disney Cruise Line', url: 'https://expedia.com/affiliates/expedia-home.kUqhwXi' }],
  awardsUrl: '',
  website: '',
  /* SAMPLE legitimacy details: replace each with the real thing before launch. Some US states (for example California,
     Florida, Hawaii and Washington) require sellers of travel to register; list yours only if it applies to you. */
  sellerOfTravel: { agent: 'TI 57358', seller: 'ST 38227', number: 'TI 57358 (advisor) | ST 38227', states: 'Florida', lookup: 'the Florida Department of Agriculture and Consumer Services (FDACS) Seller of Travel registry' },
  memberships: [],   // hidden until confirmed (IATA/ARC, CLIA, ASTA, insurance)
  award: { name: 'Best Of The Best', year: '2013 to present', by: 'Sandals Resorts' },
  address: '',   // none yet: not shown anywhere. Marketing emails legally need a postal address (CAN-SPAM).
  aboutMe: 'Hi, I’m [redacted], the advisor behind the “Secret Agent” codename. I’ve been planning all-inclusive trips for 10+ years. This site was made playful on purpose, because planning a trip should be fun.',
  specialtyLinks: { 'Themed': 'https://www.ncl.com?insider=xwpe5-kira-solomon', 'stays': 'https://www.sandals.com/?referral=134793&agentid=ROBSOL908', 'special trips': 'https://www.sandals.com/sandals-saint-vincent/?referral=134793&agentid=ROBSOL908', 'celebrations': 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI' },   // Themed = cruise line affiliate (Norwegian); stays = Sandals co-brand; special trips = Sandals Saint Vincent co-brand; celebrations = VRBO affiliate link (PLACEHOLDER: replace with your real VRBO affiliate or co-brand link)
  chooseAdvisorUrl: '',
  specialties: ['Themed stays, special trips and celebrations'],
  testimonial: { quote: 'We just wanted to thank you so much for helping guide us and prepare us for the making of a most amazing honeymoon!', by: 'The Skoff family, honeymoon' },
  /* Set to true ONLY if it is accurate for your agency. */
  showNoFeeLine: true,
  noFeeLine: 'There is no fee to you for our planning.',
  emailFooter: 'Secret Agent. You can unsubscribe at any time.'
};
