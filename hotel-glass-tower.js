/* =============================================================================
   HOTEL 3: THE GLASS TOWER  (modern luxury high-rise)
   Same map legend and people format as hotel-boardwalk.js (see the notes at the top of that file).
   ============================================================================= */
(function () {
  window.ROOFTOP_HOTELS = window.ROOFTOP_HOTELS || [];
  window.ROOFTOP_HOTELS.push({
    id: 'glasstower',
    order: 3,
    name: 'Glass Tower',
    tagline: 'Modern luxury high-rise',
    brief: 'Two guards’ sightlines overlap in the open atrium. Slip through the service corridor, then time the final dash to the helipad.',

    colors: {
      line: '#0c1620',
      wall: '#3d566f', wallTop: '#7aa3c4', wallShade: '#27394b', trim: '#4ff0ff',
      floorA: '#eef3f6', floorB: '#d5e0e8', rugA: '#2f4a63', rugB: '#1b2d3e',
      deskA: '#2f3e4e', deskB: '#56708a', furnA: '#2fc9be', furnB: '#9af2ec',
      plantA: '#4fcf7a', plantB: '#2a8a52', pot: '#2f3e4e',
      alcove: '#0c1620', curtain: '#2fc9be', cartA: '#c3cad3', cartB: '#7f8a96', bagA: '#4ff0ff', bagB: '#ff7aa8',
      stairsA: '#f4fbff', stairsB: '#a9bcc9', door: '#56708a', glass: '#a8dcef', glassHi: '#eefaff', metal: '#c3cad3',
      roofA: '#b9c6d1', roofB: '#a2b1be', vent: '#6f8aa0', padA: '#1b2630', padB: '#4ff0ff',
      pillar: '#f4fbff', heliA: '#1f2a36', heliB: '#4ff0ff'
    },
    uniforms: {
      guard:   { shirt: '#1f2a36', pants: '#0f1820', hair: '#1a1410', hat: null, accent: '#4ff0ff', skin: '#e6b48a', shades: true },
      tower:   { shirt: '#1f2a36', pants: '#0f1820', hair: '#2a2118', hat: '#1f2a36', accent: '#4ff0ff', skin: '#f1c9a0' },
      service: { shirt: '#9aa8b4', pants: '#3d566f', hair: '#4b2e1a', hat: '#ffd166', accent: '#ffd166', skin: '#d9a47a' }
    },

    floors: [
      {
        name: 'Atrium', style: 'lobby',
        map: [
          '################',
          '#............EU#',
          '#............E.#',
          '#..............#',
          '#............E.#',
          '#...p...p....E.#',
          '#............E.#',
          '#..............#',
          '#...p...p....E.#',
          '#............E.#',
          '#@...........E.#',
          '################'
        ],
        people: [
          { type: 'guard', uniform: 'tower', range: 7, at: [4, 3], watch: [['E', 4], ['S', 4], ['E', 2], ['S', 2]] },
          { type: 'guard', uniform: 'tower', range: 7, at: [9, 7], watch: [['N', 4], ['W', 4], ['N', 2], ['W', 2]] }
        ]
      },
      {
        name: 'Executive floor', style: 'guest',
        map: [
          '################',
          '#.............U#',
          '#gggggggggggg..#',
          '#..............#',
          '#.gggggggggggg.#',
          '#..............#',
          '#gggggggggggg..#',
          '#..............#',
          '#.gggggggggggg.#',
          '#..............#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'guard', uniform: 'guard', range: 4, route: [[12, 3, 2], [2, 3, 2]] },
          { type: 'guard', uniform: 'guard', range: 4, route: [[2, 7, 2], [12, 7, 2]] }
        ]
      },
      {
        name: 'Rooftop', style: 'roof',
        map: [
          '################',
          '#...........HHH#',
          '#..vv.......HHH#',
          '#...........HHH#',
          '#..............#',
          '#...p......p...#',
          '#..............#',
          '#a.vv....vv...a#',
          '#..............#',
          '#a............a#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'guard', uniform: 'guard', range: 6, at: [8, 5], watch: [['E', 3], ['S', 3], ['W', 3], ['N', 3]] },
          { type: 'staff', uniform: 'service', range: 3, route: [[2, 8, 2], [13, 8, 2]] }
        ]
      }
    ],

    /* Replace the placeholders with real hotels and your tracked Expedia links, exactly as given,
       and delete  placeholder:true  on each one. */
    explore: [
      { name: 'SAHARA Las Vegas', area: 'Las Vegas, Nevada', url: 'https://www.funjet.com/resorts/sahara-las-vegas/?pLCode=908472ROSO' },
      { name: 'MGM Grand Hotel & Casino', area: 'Las Vegas, Nevada', url: 'https://www.funjet.com/resorts/mgm-grand-hotel-casino/?pLCode=908472ROSO' }
    ]
  });
})();
