/* FIELD NOTES: one small module that makes the travel games educational.
   Learn.note(host, id)  shows a short card (what it is + what to do) inside the game overlay `host`, once per play.
   Learn.recap(game)     returns HTML for the end screen: every note the player met, so it can be re-read.
   Learn.reset(game)     starts a fresh list for a new play.
   All wording lives in FACTS below. Edit it here; the games only refer to ids. Check any number against an official
   source (FAA, TSA, ICAO) before you publish a change. */
(function (root) {
  'use strict';
  var FACTS = {
    /* Every fact here is confirmed against an FAA or TSA page. s = source shown after the answer. o[0] is the right answer. */
    turb:   { g: 'flight', h: 'Turbulence', q: 'Bumps ahead, and the sky looks perfectly clear. Is turbulence still possible?', o: ['Yes, it can hit in clear sky', 'No, only clouds cause it'], f: 'The FAA says turbulence is air movement you usually cannot see. Keep your seat belt buckled and follow the crew.', s: 'FAA: Turbulence', u: 'https://www.faa.gov/travelers/fly_safe/turbulence' },
    birds:  { g: 'flight', h: 'Bird strikes', q: 'Where do most airliner bird strikes happen?', o: ['Low down, 500 feet or less', 'Cruising at 35,000 feet', 'Only over water'], f: 'About 71% of reported strikes on airliners happen at 500 feet or lower, and about 62% happen while arriving.', s: 'FAA Wildlife Strike Report 1990-2025', u: 'https://www.faa.gov/airports/airport_safety/wildlife/wildlife-strike-report-1990-2024' },
    storm:  { g: 'flight', h: 'Thunderstorms', q: 'A storm cell is ahead. How close do pilots get before they take great caution?', o: ['Within about 20 miles', 'Within about 2 miles', 'Anywhere, storms are harmless'], f: 'The FAA says flying within 20 miles of thunderstorms should be approached with great caution, because turbulence can be worse than the radar suggests.', s: 'FAA AIM 7-1-12', u: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap7_section_1.html' },
    rwnum:  { g: 'tower', h: 'Runway numbers', q: 'You are working Runway 27. Which compass direction does it point?', o: ['About 270 degrees (west)', 'About 27 degrees (north-east)', 'About 90 degrees (east)'], f: 'A runway number is its magnetic heading divided by ten and rounded. Runway 27 points to about 270 degrees.', s: 'FAA AIM 2-3-3', u: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap2_section_3.html' },
    liquids:{ g: 'airport', h: 'Liquids', q: 'How big can each liquid container be in a carry-on?', o: ['3.4 oz (100 ml) or less', '8 oz (240 ml)', 'Any size if it is half full'], f: 'Liquids in a carry-on follow the 3-1-1 rule: 3.4 oz (100 ml) containers or smaller. Empty water bottles are fine.', s: 'TSA: What Can I Bring', u: 'https://www.tsa.gov/travel/security-screening/whatcanibring/all-list' },
    bat:    { g: 'airport', h: 'Sports gear', q: 'Where can a baseball bat travel?', o: ['Checked bag only', 'Carry-on only', 'Either one'], f: 'Sports gear that could be used as a club must go in checked baggage.', s: 'TSA: What Can I Bring', u: 'https://www.tsa.gov/travel/security-screening/whatcanibring/all-list' },
    fireworks:{ g: 'airport', h: 'Fireworks', q: 'Can fireworks fly in a checked bag?', o: ['No, not anywhere on the plane', 'Yes, if wrapped well', 'Yes, in carry-on only'], f: 'TSA does not allow fireworks in either carry-on or checked bags.', s: 'TSA: What Can I Bring', u: 'https://www.tsa.gov/travel/security-screening/whatcanibring/all-list' },
    scissors:{ g: 'airport', h: 'Scissors', q: 'How long can scissor blades be in a carry-on?', o: ['Under 4 inches from the pivot', 'Any length', 'No scissors at all'], f: 'Carry-on scissors must be under 4 inches from the pivot point. In checked bags, wrap sharp objects.', s: 'TSA: What Can I Bring', u: 'https://www.tsa.gov/travel/security-screening/whatcanibring/all-list' },
    knife:  { g: 'airport', h: 'Knives', q: 'Your steak knife needs a ride. Where does it go?', o: ['Checked bag, sheathed or wrapped', 'Carry-on, in a sock', 'Either one'], f: 'Knives are not allowed in carry-on bags. In checked bags they should be sheathed or securely wrapped.', s: 'TSA: Sharp objects', u: 'https://www.tsa.gov/travel/security-screening/whatcanibring/sharp-objects' }
  };
  var seen = {};
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function css() {
    if (document.getElementById('ln-css')) { return; }
    var st = document.createElement('style'); st.id = 'ln-css';
    st.textContent = '.ln{position:absolute;z-index:9;right:10px;top:128px;width:min(94%,310px);transform:translateY(-8px);opacity:0;transition:opacity .25s,transform .25s;background:#f6f0dc;color:#1b1f33;border:2px solid #1b1f33;border-left:8px solid #2aa7a0;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.45);padding:9px 34px 10px 12px;font:500 13px/1.4 "IBM Plex Sans",system-ui,sans-serif;pointer-events:auto}.ln.on{opacity:1;transform:none}.ln small{display:block;font:700 10px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:#a52a22;margin-bottom:2px}.ln b{display:block;font:700 15px "Special Elite","IBM Plex Mono",monospace;margin-bottom:3px}.ln p{margin:0 0 4px}.ln em{display:block;font-style:normal;font-weight:600;color:#1d5a52}.ln .ln-x{position:absolute;right:4px;top:3px;width:28px;height:28px;border:0;background:none;font:700 20px/1 sans-serif;color:#1b1f33;cursor:pointer}' +
      '.ln .ln-o{display:grid;gap:5px;margin:6px 0 2px}.ln .ln-a{position:static;width:auto;height:auto;text-align:left;border:2px solid #1b1f33;background:#fffdf3;color:#1b1f33;border-radius:5px;padding:6px 8px;font:600 12.5px/1.25 "IBM Plex Sans",sans-serif;cursor:pointer}.ln .ln-a.ok{background:#bfe8c8;border-color:#1f7a4d}.ln .ln-a.no{background:#f3c6c0;border-color:#a52a22}.ln .ln-r{margin-top:7px;font-size:12.5px}.ln .ln-r a{color:#1d5a52}.ln-rc{max-height:34vh;overflow:auto;text-align:left;width:min(92%,460px);background:rgba(246,240,220,.96);color:#1b1f33;border-radius:6px;padding:8px 12px;font:500 12.5px/1.4 "IBM Plex Sans",sans-serif}.ln-rc h4{margin:0 0 4px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#a52a22}.ln-rc p{margin:0 0 6px}.ln-rc b{font-weight:700}';
    document.head.appendChild(st);
  }
  function note(host, id) {
    var d = FACTS[id]; if (!d) { return; }
    (seen[d.g] = seen[d.g] || {});
    if (seen[d.g][id]) { return; }
    seen[d.g][id] = { n: Object.keys(seen[d.g]).length + 1, r: 1 };
    if (root.FactFeed) { root.FactFeed.say(d.g, d.f, d.s); }
  }
  function recap(game) {
    var m = seen[game] || {}, ids = Object.keys(m).sort(function (a, b) { return m[a].n - m[b].n; });
    if (!ids.length) { return ''; }
    return '<div class="ln-rc"><h4>Facts you met</h4>' + ids.map(function (i) { var d = FACTS[i]; return '<p><b>' + esc(d.h) + ':</b> ' + esc(d.f) + ' <i>' + esc(d.s) + '</i></p>'; }).join('') + '</div>';
  }
  function reset(game) { seen[game] = {}; }
  root.Learn = { note: note, recap: recap, reset: reset, FACTS: FACTS };
})(window);
