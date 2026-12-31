/* =============================================================================
   HOTEL 1: THE BOARDWALK HOTEL  (pastel beachfront)
   -----------------------------------------------------------------------------
   One file per hotel. To add a level later, copy this file, change the name and
   id, set  order  to the next number, and add a <script> line for it.

   MAP LEGEND  (every row of a floor must be the same width, 16 tiles; 12 rows)
     #  wall              .  floor              ,  rug (decoration)
     D  desk (solid)      T  table or sofa (solid)   P  plant (solid)
     p  pillar (solid, blocks sight)   g  glass (solid, sight passes)
     v  vent / crate (solid, blocks sight)   E  elevator (solid, blocks sight)
     R  room door (solid, blocks sight)
     a  alcove: the agent can hide here       c  luggage cart: the agent can hide here
     @  where the agent starts (also a safe spot; this is the checkpoint)
     U  stairs up (reach it to finish the floor)   H  helipad (roof, finishes the level)

   PEOPLE  (in each floor's  people  list)
     { type:"staff"|"guard", uniform:"<name in uniforms>", range:<how far they see>,
       route:[[x,y,wait,face], ...] }     walks a loop between corners; at a corner it
                                          stands still for  wait  steps (looking  face:  N E S W)
     { ..., at:[x,y], watch:[["N",5],["S",4]] }    stands still and turns: look N for 5 steps, then S for 4
     cart:true   the person pushes a cart behind them; the cart is solid too
   One step is about a quarter of a second. Everyone moves one tile per step.
   ============================================================================= */
(function () {
  window.ROOFTOP_HOTELS = window.ROOFTOP_HOTELS || [];
  window.ROOFTOP_HOTELS.push({
    id: 'boardwalk',
    order: 1,
    name: 'Boardwalk Hotel',
    tagline: 'Pastel beachfront hotel',
    brief: 'The receptionist looks up from the desk every few seconds. Cross the lobby from luggage cart to luggage cart.',

    colors: {
      line: '#3b2f4a',
      wall: '#f4b6c8', wallTop: '#ffdce6', wallShade: '#d98fa8', trim: '#6fd3cc',
      floorA: '#fff3d9', floorB: '#f8e2b8', rugA: '#ff9aa8', rugB: '#e0607f',
      deskA: '#c98a52', deskB: '#eab27a', furnA: '#58c7c0', furnB: '#9eeae4',
      plantA: '#5fcf6a', plantB: '#349b4a', pot: '#e0705a',
      alcove: '#5d4f87', curtain: '#f58fb0', cartA: '#f2c14e', cartB: '#b8902a', bagA: '#ff7a8a', bagB: '#4aa8e8',
      stairsA: '#fffaf0', stairsB: '#d9c9a8', door: '#e9a36a',
      roofA: '#f4dfc0', roofB: '#e2c79d', vent: '#a9c7d6', padA: '#4a5a6a', padB: '#ffd166',
      pillar: '#fff0f4', heliA: '#ff6f91', heliB: '#c04668'
    },
    uniforms: {
      receptionist: { shirt: '#ff8fa8', pants: '#ffffff', hair: '#6a3b2a', hat: null, accent: '#ffffff', skin: '#f6cfa8' },
      bellhop:      { shirt: '#ffb347', pants: '#5d4f87', hair: '#3b2a20', hat: '#ff8fa8', accent: '#ffffff', skin: '#e6b48a' },
      guard:        { shirt: '#3aa7b8', pants: '#2d5f6e', hair: '#2a2118', hat: '#ffffff', accent: '#ffd166', skin: '#d9a47a' }
    },

    floors: [
      {
        name: 'Lobby', style: 'lobby',
        map: [
          '################',
          '#P.........#.U.#',
          '#..........#...#',
          '#...DDDDD..#...#',
          '#..........#...#',
          '#..........#...#',
          '#..........#...#',
          '#.P........#...#',
          '#..........#...#',
          '#...c....c.....#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'staff', uniform: 'receptionist', at: [6, 2], range: 8, watch: [['N', 5], ['S', 4]] }
        ]
      },
      {
        name: 'Guest floor', style: 'guest',
        map: [
          '################',
          '#RRR#RRR#RRR..U#',
          '#..............#',
          '#..............#',
          '#..##a####a##..#',
          '#..##########..#',
          '#..##########..#',
          '#..#a####a###..#',
          '#......vv......#',
          '#......vv......#',
          '#@.RRR#RRR#RRR.#',
          '################'
        ],
        people: [
          { type: 'staff', uniform: 'bellhop', cart: true, range: 3, route: [[2, 2, 2], [13, 2, 2]] }
        ]
      },
      {
        name: 'Rooftop', style: 'roof',
        map: [
          '################',
          '#..............#',
          '#..vv.......HHH#',
          '#...........HHH#',
          '#...vv.v....HHH#',
          '#..............#',
          '#..............#',
          '#a.vv.....vv..a#',
          '#.vvvvvvvvvvvvv#',
          '#..............#',
          '#@.............#',
          '################'
        ],
        people: [
          { type: 'guard', uniform: 'guard', range: 4, route: [[2, 6, 3], [12, 6, 3]] }
        ]
      }
    ],

    /* Optional "Explore Real Hotels Like This" picks shown when this hotel is cleared.
       Replace the placeholders with real hotels and your tracked Expedia links, exactly as
       given to you, and delete  placeholder:true  on each one. Placeholders only show while
       previewMode is true in packing-game-data.js. */
    explore: [
      { name: 'The Westin Maui Resort and Spa, Kaanapali', area: 'Maui, Hawaii', url: 'https://www.funjet.com/resorts/westin-maui-resort-and-spa-kaanapali/?pLCode=908472ROSO' },
      { name: 'Riu Palace Cabo San Lucas', area: 'Cabo San Lucas, Mexico', url: 'https://www.funjet.com/resorts/riu-palace-cabo-san-lucas-all-inclusive/?pLCode=908472ROSO' }
    ]
  });
})();
