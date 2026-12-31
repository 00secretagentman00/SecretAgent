/* THE WHITE RABBIT FILE: tours of the unexplained. Reached by the white rabbit key on the front desk (#unexplained).
   Tours are quoted by an agent, so every card sends the guest to the agent page. No prices or tour operators are listed until the owner supplies them. */
(function (root) {
  'use strict';
  var STOPS = [
    { k: 'GHOST TOUR AND HAUNTED HOTEL', t: 'The Stanley Hotel, Estes Park, Colorado', m: 'A 1909 mountain hotel said to be haunted, and the place that inspired Stephen King\'s The Shining. Ask for a guided ghost tour and a night in a haunted room.', links: [['Stanley Hotel ghost tours (official)', 'https://www.stanleyhotel.com/tours/the-stanley-ghost-tours/']], ask: 'a ghost tour and a night at the Stanley Hotel' },
    { k: 'AREA 51 TRIP', t: 'The Extraterrestrial Highway and Rachel, Nevada', m: 'State Route 375 runs past the edge of the secret Air Force test range known as Area 51. The tiny town of Rachel has an alien-themed inn, a desert sky full of stars and a long list of strange sightings.', links: [['Little A\'Le\'Inn, Rachel (Travel Nevada)', 'https://travelnevada.com/hotels/unique-stays/little-aleinn/'], ['Rachel and the ET Highway (Travel Nevada)', 'https://travelnevada.com/cities/rachel/']], ask: 'an Area 51 road trip with a stay in Rachel, Nevada' },
    { k: 'UFO TOWN', t: 'Roswell, New Mexico', m: 'The 1947 crash story that launched a thousand theories. Visit the International UFO Museum and Research Center and walk the town that never stopped asking what landed.', links: [['International UFO Museum (official)', 'https://www.roswellufomuseum.com/']], ask: 'a Roswell UFO weekend' },
    { k: 'CRYPTID TRAIL', t: 'Point Pleasant, West Virginia', m: 'Home of the Mothman, first reported in 1966 and 1967. There is a Mothman museum and a statue, and the town holds a Mothman festival.', links: [['Mothman Museum (official)', 'https://mothmanmuseum.com/mothman-museum.html']], ask: 'a Mothman trip to Point Pleasant' },
    { k: 'BIGFOOT CAMPGROUND', t: 'Willow Creek and Bluff Creek, Northern California', m: 'Bigfoot country. The famous 1967 film was shot at Bluff Creek, and the forest campgrounds nearby make a base for a sighting hunt. An agent will pick a campground that is open and confirm the details.', links: [['China Flat Museum, Bigfoot collection (Visit Redwoods)', 'https://www.visitredwoods.com/listing/china-flat-museum-bigfoot/117/']], ask: 'a Bigfoot camping trip near Willow Creek, California' },
    { k: 'HISTORY AND GHOST TOUR', t: 'Salem, Massachusetts', m: 'The 1692 witch trials, graveyards and candlelit ghost walks. A classic haunted weekend, best booked for October.', links: [['Salem tours (Destination Salem)', 'https://www.salem.org/tours/']], ask: 'a Salem ghost and history tour' }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function css() {
    if (document.getElementById('ux-css')) { return; }
    var s = document.createElement('style'); s.id = 'ux-css';
    s.textContent = '.ux{max-width:760px;min-width:0}.ux-g{display:grid;gap:14px;margin:16px 0;padding:0;list-style:none}.ux-c{border:2px solid var(--edge);border-radius:12px;padding:12px 14px;background:var(--surface);min-width:0}' +
      '.ux-k{font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:var(--stamp)}.ux-c h3{margin:6px 0 4px;font-size:19px}.ux-c p{margin:0 0 10px}.ux-b{display:flex;flex-wrap:wrap;gap:8px}' +
      '.ux-b a{display:inline-block;font-size:14px;border:1px solid var(--edge);border-radius:8px;padding:7px 11px;color:var(--link);min-height:36px}.ux-fine{font-size:13px;color:var(--muted)}';
    document.head.appendChild(s);
  }
  function html() {
    css();
    var cards = STOPS.map(function (x) {
      return '<li class="ux-c"><span class="ux-k">' + esc(x.k) + '</span><h3>' + esc(x.t) + '</h3><p>' + esc(x.m) + '</p><div class="ux-b">' + (x.links || []).map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' &#8599;</a>'; }).join('') + '<a href="#agent">Ask an agent about ' + esc(x.ask) + '</a></div></li>';
    }).join('');
    return '<section class="ux"><p><a href="#desk-marisol">&larr; Back to the front desk</a></p><h1>The White Rabbit file</h1><p class="sub">You found the rabbit key. These trips go where the unexplained happens: haunted hotels, alien highways, cryptid trails and ghost tours. Tours and stays are quoted by an agent, so tap a card and ask.</p>' +
      '<ul class="ux-g">' + cards + '</ul><div class="ux-b"><a href="#tourquiz">Find the right tour (quiz)</a><a href="#bigfoot">Play Bigfoot Night</a><a href="#ufoabduct">Play UFO Abduction</a></div>' +
      '<p class="ux-fine">Places and stories are real. Links marked with an arrow go to official or tourism-board pages, not to a booking. Tours, dates and prices vary, so an agent confirms them before you book. We have not yet found a verified campground page for the Bigfoot trip.</p></section>';
  }
  root.Unexplained = { html: html, STOPS: STOPS };
})(window);
