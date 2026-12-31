/* =============================================================================
   HOTEL 2: THE GRAND MERIDIAN  (Art Deco city hotel)
   Same map legend and people format as hotel-boardwalk.js (see the notes at the top of that file).
   ============================================================================= */
(function () {
  window.ROOFTOP_HOTELS = window.ROOFTOP_HOTELS || [];
  window.ROOFTOP_HOTELS.push({
    id: 'meridian',
    order: 2,
    name: 'Grand Meridian',
    tagline: 'Art Deco city hotel',
    brief: 'Housekeeping carts roll through narrow hallways and security patrols the stairs. Time your moves from alcove to alcove.',

    colors: {
      line: '#14142b',
      wall: '#2c3a6b', wallTop: '#4d63a6', wallShade: '#1d2750', trim: '#e0b84a',
      floorA: '#e4d8bd', floorB: '#cdbf9e', rugA: '#a3263f', rugB: '#6d1428',
      deskA: '#5a3a2a', deskB: '#8a5c42', furnA: '#1f7a7a', furnB: '#4fb8b0',
      plantA: '#3f9d5a', plantB: '#256b3c', pot: '#b8902a',
      alcove: '#10122b', curtain: '#a3263f', cartA: '#e0b84a', cartB: '#a2802a', bagA: '#a3263f', bagB: '#2f6fb5',
      stairsA: '#f3ead2', stairsB: '#b4a47c', door: '#7a4a2a',
      roofA: '#8d93a8', roofB: '#767c92', vent: '#c0b070', padA: '#20243a', padB: '#e0b84a',
      pillar: '#efe4c2', heliA: '#c9a227', heliB: '#7a6014'
    },
    uniforms: {
      housekeeper: { shirt: '#2e2e42', pants: '#2e2e42', hair: '#4b2e1a', hat: '#ffffff', accent: '#ffffff', skin: '#e6b48a' },
      security:    { shirt: '#8c2342', pants: '#1c1c2b', hair: '#241a12', hat: '#8c2342', accent: '#e0b84a', skin: '#f1c9a0' },
      doorman:     { shirt: '#e0b84a', pants: '#1c1c2b', hair: '#3b2a20', hat: '#1c1c2b', accent: '#8c2342', skin: '#d9a47a' }
    },

    floors: [
      {
        name: 'Lobby', style: 'lobby',
        map: [
          '################',
          '#P............U#',
          '#.p..p..p..p...#',
          '#..............#',
          '#aTT........TTa#',
          '#..............#',
          '#.p..p..p..p...#',
          '#..............#',
          '#aDDD......DDDa#',
          '#..............#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'staff', uniform: 'housekeeper', cart: true, range: 3, route: [[2, 5, 2], [13, 5, 2]] },
          { type: 'guard', uniform: 'doorman', range: 4, route: [[2, 9, 3], [13, 9, 3]] },
          { type: 'staff', uniform: 'doorman', range: 5, at: [12, 3], watch: [['W', 4], ['S', 4], ['W', 3], ['N', 3]] }
        ]
      },
      {
        name: 'Guest floor', style: 'guest',
        map: [
          '################',
          '#.............U#',
          '#..............#',
          '#..###a####a####',
          '#..............#',
          '#..............#',
          '########a####..#',
          '#..............#',
          '#@.............#',
          '#RRRRRRRRRRRRRR#',
          '################',
          '################'
        ],
        people: [
          { type: 'staff', uniform: 'housekeeper', cart: true, range: 3, route: [[2, 8, 2], [13, 8, 2]] },
          { type: 'staff', uniform: 'housekeeper', cart: true, range: 3, route: [[13, 4, 2], [2, 4, 2]] },
          { type: 'guard', uniform: 'security', range: 4, route: [[8, 2, 3], [11, 2, 3]] }
        ]
      },
      {
        name: 'Rooftop', style: 'roof',
        map: [
          '################',
          '#..............#',
          '#.pp........HHH#',
          '#...........HHH#',
          '#.pp........HHH#',
          '#a............a#',
          '#...vvvvvvvv...#',
          '#...vvvvvvvv...#',
          '#..............#',
          '#a............a#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'guard', uniform: 'security', range: 5, route: [[3, 5, 2], [12, 5, 2], [12, 8, 2], [3, 8, 2]] },
          { type: 'staff', uniform: 'security', range: 5, at: [10, 3], watch: [['S', 3], ['W', 3], ['N', 2], ['W', 2]] }
        ]
      }
    ],

    /* Replace the placeholders with real hotels and your tracked Expedia links, exactly as given,
       and delete  placeholder:true  on each one. */
    explore: [
      { name: 'SLS South Beach', area: 'Miami Beach, Florida', url: 'https://www.funjet.com/resorts/sls-south-beach-miami-beach/?pLCode=908472ROSO' }
    ]
  });
})();
