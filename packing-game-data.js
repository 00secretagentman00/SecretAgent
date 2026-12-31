/* =============================================================================
   TRAVEL SITE DATA  -  the one file you edit to swap products
   -----------------------------------------------------------------------------
   This file controls three things:
     1. The Shop page: sections, products, and your affiliate links  (SHOP)
     2. The "Pack your bags" game: rooms and the 8 hidden items      (ROOMS, ITEMS)
     3. The link between them: each game item can point to a product (shop: "id")

   HOW TO SWAP A PRODUCT
     a. In SHOP, change the product's name, description, retailer and url.
        Paste your affiliate URL exactly as your partner gave it. The site uses
        it as written and adds nothing to it.
     b. Set  verified: true  once you have checked that the link works.
     c. If the product is also a game item, its entry in ITEMS points to it with
        shop: "<product id>". Change the item's name there if the product changed.

   HOW TO ADD, MOVE OR REMOVE A GAME ITEM
     - Each entry in ITEMS is one hidden item. The game counts however many you list.
     - id      letters and digits only (no spaces or hyphens). It goes in the shared
               QR link, so keep it the same once people have printed or scanned lists.
     - room    one of the ids in ROOMS below.
     - spot    where it is hiding, in plain words: "in the dresser drawer".
     - sprite  the little picture: cubes, toiletry, scale, crossbody, journal, bands,
               adapter, pouch, hooks or gift  (gift is a good stand-in for anything new).
     - x, y    where it sits on the house picture. The picture is 160 wide by 144
               tall; x and y are the item's top-left corner (items are 12 by 12).
     - image   optional. A web address of your own photo of the product, for example
               image: "https://www.yourdomain.com/photos/cubes.jpg". When set, the photo is
               shown instead of the drawn picture. Leave it out to use the drawing.
               Only use photos you own or have a licence to use.
     - shop    the id of a product in SHOP, or null if there is no shop entry yet.
               An item with null shows on the checklist with no shopping button.
   ============================================================================= */

window.TRAVEL_SITE_DATA = {

  /* Used on the printed list. */
  agencyName: "Secret Agent",

  /* The web address the QR code opens, without anything after a # sign.
     Right now this is this preview. When the site moves to your own domain,
     replace it with your page address, for example "https://www.yourdomain.com/".
     The person scanning needs to be able to open this address without logging in. */
  siteUrl: "https://claude.ai/artifact/8efg8cfwzXbshopkG28Dwf",

  /* true  = show "View in shop" for every item that has a shop entry, even while
             its link is still a placeholder (good for reviewing the layout).
     false = show "View in shop" only for products marked verified: true.
     Set this to false before you launch. */
  previewMode: true,

  /* The two disclosure sentences used across the Shop page and the packing list. */
  commissionNote: "I may earn a commission if you buy through these links.",
  amazonNote: "As an Amazon Associate I earn from qualifying purchases.",

  /* Shown beside the Expedia links on the Rooftop Extraction level-complete screens. */
  bookingNote: "I may earn a commission if you book through these links.",

  /* ---------------------------------------------------------------------------
     SHOP  -  sections and products
     url is your affiliate link. These example.com links are placeholders.
     --------------------------------------------------------------------------- */
  shop: [
    {
      title: "Essentials",
      blurb: "The things most travelers pack first, led by packing cubes, the best-selling travel item in the Amazon sales data we checked. Everything here fits a carry-on or backpack.",
      products: [
        { id: "cubes", price: "About $25", rank: 1, name: "BAGAIL 8-set packing cubes", desc: "Eight zip cubes in mixed sizes that keep a suitcase sorted. Also on the Travel + Leisure readers' list and several Amazon travel round-ups.", stat: "About 20,000 sold a month. 43.8K reviews. Estimate for Aug 2026.", retailer: "Amazon", url: "https://www.amazon.com/BAGAIL-Packing-Luggage-Organizers-Accessories/dp/B0C58697GB", verified: false },
        { id: "bottles", price: "About $17", name: "Leakproof silicone travel bottles, 4-pack", desc: "Four squeezable bottles with suction-cup bases for shampoo, lotion and sunscreen in a carry-on. On the Travel + Leisure readers' most-bought list for 2025.", stat: "Top-20 pick from the Travel + Leisure readers' 2025 list. No unit count published.", retailer: "Amazon", url: "https://www.amazon.com/Squeezable-Refillable-Accessories-Containers-Conditioner/dp/B0C7S8D4Y9", verified: false },
        { id: "neckpillow", price: "About $20", name: "Memory foam travel neck pillow", desc: "The top-selling travel neck pillow on Amazon, a soft U-shaped support for planes, trains and car rides.", stat: "About 10,000 sold a month. 20.9K reviews. Estimate for Jul 2026.", retailer: "Amazon", url: "https://www.amazon.com/Best-Sellers-Travel-Pillows/zgbs/home-garden/3732121", verified: false },
        { id: "hammock", price: "About $15", name: "Airplane foot hammock", desc: "A fabric hammock that hangs from the tray table so your feet can rest during a long flight.", stat: "Over 5,000 bought in a month, per Travel + Leisure (2025).", retailer: "Amazon", url: "https://www.amazon.com/Portable-Airplane-Footrest-Travel-Comfortable/dp/B0C7D1J2C5", verified: false },
        { id: "towel2", price: "See current price on Amazon", name: "Microfiber travel towels, 2-pack (Rainleaf)", desc: "Rainleaf is the microfiber travel towel Bob Vila and Yahoo Life name best overall for travel. Light, quick drying, and each one rolls up small enough for a carry-on or backpack.", stat: "Named best overall by Bob Vila and a customer-review favorite on Amazon. Pick the 2-pack in the size you want.", retailer: "Amazon", url: "https://www.amazon.com/s?k=Rainleaf+microfiber+towel+2+pack", verified: false },
        { id: "towel4", price: "See current price on Amazon", name: "Quick-dry microfiber towels, 4-pack", desc: "Four compact, quick-drying towels with hanging loops that roll small for a carry-on or backpack. Good for a family or a group trip.", stat: "Venture 4th 4-pack quick dry towels. Check the listing for the current price and reviews.", retailer: "Amazon", url: "https://www.amazon.com/s?k=Venture+4th+4+pack+quick+dry+microfiber+travel+towels", verified: false }
      ]
    },
    {
      title: "Fun",
      blurb: "For the pool, the beach and the deck: cards, a float and a floating table that all pack flat.",
      products: [
        { id: "unosplash", price: "See current price on Amazon", name: "UNO Splash waterproof card game", desc: "The classic UNO game on waterproof cards with a portable clip, made for pools, beaches, camping and cruise decks.", stat: "Mattel UNO Splash (DHW42). Check the Amazon listing for the current price and reviews.", retailer: "Amazon", url: "https://www.amazon.com/dp/B00TXI1NEW", asin: "B00TXI1NEW", verified: false },
        { id: "hoylecards", price: "See current price on Amazon", name: "Hoyle waterproof playing cards", desc: "A standard 52-card plastic deck that shrugs off sand, spills and splashes. Good for poker, blackjack and rummy at the pool or on a ship.", stat: "Hoyle clear waterproof playing cards. Check the Amazon listing for the current price and reviews.", retailer: "Amazon", url: "https://www.amazon.com/Hoyle-Waterproof-Clear-Playing-Cards/dp/B000J3Z7TC", asin: "B000J3Z7TC", verified: false },
        { id: "poolfloat", price: "See current price on Amazon", name: "Packable inflatable pool float, travel size", desc: "A foldable 3-in-1 lounger float that deflates flat to fit a carry-on or backpack. Amazon shoppers and travel writers pick these for vacations. Check the listing for rating, weight and folded size before you buy.", stat: "Search results are sorted by Amazon so you can pick a 4.5-star-plus listing that folds small.", retailer: "Amazon", url: "https://www.amazon.com/s?k=packable+inflatable+pool+float+lounger+travel+foldable+no+pump", verified: false },
        { id: "floattable", price: "See current price on Amazon", name: "Inflatable floating table for the pool", desc: "A small inflatable table that floats beside you for a meal, a hand of cards or a round of drinks (it pairs with the waterproof cards above). Deflates flat to fit in a backpack or carry-on. Check the listing for the folded size.", stat: "Search for an inflatable floating card table with cup holders and pick the best-rated one that folds flat.", retailer: "Amazon", url: "https://www.amazon.com/s?k=inflatable+floating+table+pool+card+table+cup+holders", verified: false }
      ]
    },
    {
      title: "Tech",
      blurb: "Small gadgets that travelers buy the most to stay powered and keep track of their things.",
      products: [
        { id: "airtag", price: "About $75", name: "Apple AirTag, 4-pack", desc: "Slip one in each bag and see where it is on your phone if it goes missing.", stat: "About 10,000 sold a month. Estimate for Jul 2026.", retailer: "Amazon", url: "https://www.amazon.com/Apple-AirTag-2nd-Generation-Precision/dp/B0GJTXVN9Z", verified: false },
        { id: "adapter", price: "About $18", name: "Travel adapter with USB ports", desc: "One compact adapter with AC outlets and USB ports for plugs in most countries.", stat: "About 10,000 sold a month. Estimate for Feb 2026.", retailer: "Amazon", url: "https://www.amazon.com/travel-plug-adapter-USB-port/s?k=travel+plug+adapter+with+USB+port", verified: false },
        { id: "powerbank", price: "About $25", name: "Slim 10,000 mAh power bank", desc: "A pocket-size battery to keep your phone alive between the airport and the hotel.", stat: "About 10,000 sold a month. 72.9K reviews. Estimate for Feb 2026.", retailer: "Amazon", url: "https://us.amazon.com/Amazon-Basics-Portable-Charger-Battery/dp/B0FFLSSHTR", verified: false }
      ]
    },
    {
      title: "Misc",
      blurb: "Handy extras for cruise days and shore trips.",
      products: [
        { id: "pouch", price: "About $12", name: "Waterproof phone pouch with lanyard", desc: "Keep your phone and cards dry on the pool deck and on shore excursions.", stat: "About 10,000 sold a month. 111.4K reviews. Estimate for Jun 2026.", retailer: "Amazon", url: "https://www.amazon.com/Waterproof-Phone-Pouch-Universal-Lanyard/dp/B0F6K1RN6H", verified: false },
        { id: "cruisetags", price: "About $12", name: "Cruise luggage tag holders, 6-pack", desc: "Clear holders that protect the paper tags on your bags so they arrive at your cabin.", stat: "About 10,000 sold a month. 14.4K reviews. Estimate for Jun 2026.", retailer: "Amazon", url: "https://www.amazon.com/Cruise-Luggage-Holders-Plastic-Essentials/dp/B0FH4BK5BY", verified: false },
        { id: "badge", price: "About $10", name: "Retractable badge holder for your ship card", desc: "A clip and reel that keeps your cruise card handy and snaps back when you let go.", stat: "About 10,000 sold a month. Estimate for Jun 2026.", retailer: "Amazon", url: "https://www.amazon.com/Cruise-Lanyards-Cards-Retractable-Badge/dp/B0F9KH5BK5", verified: false }
      ]
    }
  ],

  /* ---------------------------------------------------------------------------
     ROOMS  -  the three rooms of the house
     --------------------------------------------------------------------------- */
  rooms: [
    { id: "bedroom", name: "Bedroom" },
    { id: "bathroom", name: "Bathroom" },
    { id: "living", name: "Living room" }
  ],

  /* ---------------------------------------------------------------------------
     ITEMS  -  the 10 Shop top-10 travel items hidden around the house
     --------------------------------------------------------------------------- */
  items: [
    { id: "cubes",      name: "Packing cubes",                 room: "bedroom",  spot: "in the dresser drawer",    sprite: "cubes",      x: 68,  y: 19,  shop: "cubes" },
    { id: "neckpillow", name: "Memory foam neck pillow",       room: "bedroom",  spot: "on the bed",               sprite: "neckpillow", x: 20,  y: 24,  shop: "neckpillow" },
    { id: "hammock",    name: "Airplane foot hammock",         room: "bedroom",  spot: "on the chair",             sprite: "hammock",    x: 69,  y: 51,  shop: "hammock" },
    { id: "cruisetags", name: "Cruise luggage tag holders",    room: "bedroom",  spot: "in the wardrobe",          sprite: "cruisetags", x: 18,  y: 48,  shop: "cruisetags" },
    { id: "bottles",    name: "Leakproof travel bottles",      room: "bathroom", spot: "by the sink",              sprite: "bottles",    x: 137, y: 47,  shop: "bottles" },
    { id: "powerbank",  name: "Slim power bank",               room: "bathroom", spot: "on the towel shelf",       sprite: "powerbank",  x: 92,  y: 37,  shop: "powerbank" },
    { id: "pouch",      name: "Waterproof phone pouch",        room: "living",   spot: "on the coffee table",      sprite: "pouch",      x: 41,  y: 97,  shop: "pouch" },
    { id: "adapter",    name: "Travel adapter with USB ports", room: "living",   spot: "next to the TV",           sprite: "adapter",    x: 64,  y: 111, shop: "adapter" },
    { id: "airtag",     name: "Apple AirTag tracker",          room: "living",   spot: "by the front door",        sprite: "airtag",     x: 130, y: 110, shop: "airtag" },
    { id: "badge",      name: "Cruise ship-card badge holder", room: "living",   spot: "on the bookshelf",         sprite: "badge",      x: 102, y: 80,  shop: "badge" }
  ]
};
