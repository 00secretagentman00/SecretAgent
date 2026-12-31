/* TRAVEL LOG: the Agent's route, drawn from TRAVEL (travel-data.js).
   Route #travel-journal. A card on the Journal page opens it. Legs tie to journal entries written with the travel diary. */
(function (root) {
  'use strict';
  var KIND = { sea: 'AT SEA', air: 'FLIGHT', road: 'ROAD', stay: 'STAY', mission: 'MISSION', tour: 'TOUR', relax: 'RELAX' };
  var STAT = { planned: 'Planned', booked: 'Booked', done: 'Done', posted: 'Entry posted' };
  var DIARY = { none: 'Diary: not started', notes: 'Diary: notes in', drafted: 'Journal: drafted', published: 'Journal: published' };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function css() {
    if (document.getElementById('tl-css')) { return; }
    var s = document.createElement('style'); s.id = 'tl-css';
    s.textContent = '.tl-card{display:flex;gap:12px;align-items:center;margin:0 0 16px;padding:12px 14px;border:2px solid var(--edge);border-radius:12px;background:var(--surface);color:var(--ink);text-decoration:none}' +
      '.tl-card:hover{border-color:var(--link)}.tl-card b{display:block;font-size:17px}.tl-card span{display:block;font-size:14px;color:var(--muted)}.tl-card i{font-style:normal;font-size:26px}' +
      '.tl{max-width:760px;min-width:0}.tl h1{margin-bottom:4px}.tl-next{border:2px solid var(--link);border-radius:12px;padding:12px 14px;margin:14px 0;background:var(--surface)}' +
      '.tl-next small,.tl-k{font:700 11px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;color:var(--stamp)}' +
      '.tl-route{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0;padding:0;list-style:none}.tl-route li{font-size:13px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;background:var(--surface)}' +
      '.tl-route li.cur{border-color:var(--link);font-weight:700}.tl-list{list-style:none;margin:16px 0 0;padding:0;border-left:3px dashed var(--line)}' +
      '.tl-leg{position:relative;margin:0 0 16px 14px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);min-width:0}' +
      '.tl-leg:before{content:attr(data-n);position:absolute;left:-34px;top:12px;width:28px;height:28px;border-radius:50%;background:var(--btn);color:var(--on-btn);font:700 13px/28px system-ui,sans-serif;text-align:center}' +
      '.tl-leg h3{margin:4px 0 2px;font-size:18px}.tl-path{font-size:14px;color:var(--muted);margin:0 0 6px}.tl-meta{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;font-size:12px}' +
      '.tl-meta span{border:1px solid var(--line);border-radius:6px;padding:3px 7px}.tl-note{font-size:13px;color:var(--muted);margin:6px 0}' +
      '.tl-links{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0;padding:0;list-style:none}.tl-links a,.tl-links em{display:inline-block;font-size:14px;border:1px solid var(--edge);border-radius:8px;padding:6px 10px;color:var(--link)}' +
      '.tl-links em{font-style:normal;color:var(--muted);border-style:dashed}.tl-rec{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:8px 0;font-size:14px}.tl-rec dt{font-weight:700;color:var(--muted)}.tl-rec dd{margin:0;min-width:0}.tl-rec i{color:var(--muted)}.tl-rem{font-size:14px;border-left:4px solid var(--stamp);padding:6px 12px;margin:12px 0;color:var(--ink)}';
    document.head.appendChild(s);
  }
  function lkv(x, u) { return x ? (u ? '<a href="' + esc(u) + '"' + (u.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' + esc(x) + (u.charAt(0) === '#' ? '' : ' &#8599;') + '</a>' : esc(x)) : '<i>To be added</i>'; }
  function cur() { for (var i = 0; i < root.TRAVEL.length; i++) { if (root.TRAVEL[i].status !== 'done' && root.TRAVEL[i].status !== 'posted') { return root.TRAVEL[i]; } } return null; }
  function html() {
    css();
    var T = root.TRAVEL || [], c = cur(), pend = 0, i;
    T.forEach(function (l) { l.links.forEach(function (k) { if (!k.u) { pend++; } }); });
    var route = '<ol class="tl-route" aria-label="Route">' + T.map(function (l) { return '<li' + (c && l.n === c.n ? ' class="cur"' : '') + '>' + esc(l.to.split(' (')[0]) + '</li>'; }).join('') + '</ol>';
    var legs = T.map(function (l) {
      var links = l.links.map(function (k) {
        return k.u ? '<li><a href="' + esc(k.u) + '"' + (k.u.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' + esc(k.l) + (k.u.charAt(0) === '#' ? '' : ' &#8599;') + '</a></li>' : '<li><em>' + esc(k.l) + ': link pending</em></li>';
      }).join('');
      return '<li class="tl-leg" data-n="' + l.n + '"><span class="tl-k">' + esc(KIND[l.kind] || '') + '</span><h3>' + esc(l.title) + '</h3><p class="tl-path">' + esc(l.from) + (l.from !== l.to ? ' &rarr; ' + esc(l.to) : '') + '</p>' +
        '<p>' + esc(l.story) + '</p>' + (l.post ? '<dl class="tl-rec"><dt>Location</dt><dd>' + esc(l.place || l.to) + '</dd><dt>Stayed at</dt><dd>' + lkv(l.stay, l.stayU) + '</dd><dt>Dates</dt><dd>' + (l.dates ? esc(l.dates) : '<i>To be added</i>') + '</dd><dt>Rate</dt><dd>' + lkv(l.rate, l.rateU) + '</dd></dl><p><a href="#blog">Read the journal entry &rarr;</a></p>' : '') + '<div class="tl-meta"><span>' + esc(l.nights) + '</span><span>' + esc(l.when) + '</span><span>' + esc(STAT[l.status]) + '</span><span>' + esc(DIARY[l.diary]) + '</span></div>' +
        '<p class="tl-note">Planning note: ' + esc(l.note) + '</p>' + (links ? '<ul class="tl-links">' + links + '</ul>' : '') + (l.deals ? '<p class="tl-note">' + esc(l.deals) + '</p>' : '') + '</li>';
    }).join('');
    return '<div class="tl"><p><a href="#blog">&larr; Back to the Journal</a></p><h1>The Travel Journal</h1><p class="sub">Follow SecretAgent.travel. Every stop links to the deals, hotels and rentals used. Prices change so confirm on the partner page.</p>' +
      (c ? '<div class="tl-next"><small>NEXT MOVE</small><br><b>Leg ' + c.n + ': ' + esc(c.title) + '</b><br>' + esc(c.from) + (c.from !== c.to ? ' &rarr; ' + esc(c.to) : '') + '</div>' : '') +
      (T.length ? route : '') + (T.length ? '' : '<p class="tl-rem"><b>No entries yet.</b> The first leg of the journey has not been posted. Check back soon.</p>') + (T.length ? '<p class="tl-rem"><b>Journal tie-in:</b> each leg feeds a journal entry written with the travel diary. ' + pend + ' tracked links are still pending.</p><ol class="tl-list">' + legs + '</ol>' : '') + '</div>';
  }
  function mount(k, main) {
    if (!main) { return; }
    if (k === 'travellog') {
      main.innerHTML = html();
      var T = (root.TRAVEL || []).slice().sort(function (x, y) { return y.n - x.n; });
      if (root.JournalBook && T.length) {
        var items = T.map(function (l) {
          var v = function (x, u) { return x ? (u ? '<a href="' + esc(u) + '"' + (u.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' + esc(x) + (u.charAt(0) === '#' ? '' : ' &#8599;') + '</a>' : esc(x)) : '<i>To be added</i>'; };
          var lk = (l.links || []).map(function (k) { return k.u ? '<p><a href="' + esc(k.u) + '"' + (k.u.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener sponsored"') + '>' + esc(k.l) + (k.u.charAt(0) === '#' ? '' : ' &#8599;') + '</a></p>' : ''; }).join('');
          var rec = '<div class="jb-rec"><b>Travel journal record</b><dl><dt>Location</dt><dd>' + esc(l.place || l.to) + '</dd><dt>Stayed at</dt><dd>' + v(l.stay, l.stayU) + '</dd><dt>Dates</dt><dd>' + v(l.dates) + '</dd><dt>Rate</dt><dd>' + v(l.rate, l.rateU) + '</dd></dl></div>';
          return { tab: KIND[l.kind] || 'TRIP', date: l.when.replace('Journal entry: ', ''), title: l.title, html: '<div class="jr"><p>' + esc(l.story) + '</p></div>' + rec + lk + (l.deals ? '<p><small>' + esc(l.deals) + '</small></p>' : '') + (l.post ? '<div class="jb-lk"><a href="#blog">Read the matching journal entry</a></div>' : '') };
        });
        main.innerHTML = '<div class="tl"><p><a href="#blog">&larr; Back to the Journal</a></p><h1>The Travel Journal</h1><p class="sub">Follow SecretAgent.travel. Every stop links to the deals, hotels and rentals used. Prices change so confirm on the partner page.</p><div class="jb" data-jb></div></div>';
        root.JournalBook.book(main, items, 'Travel journal');
      }
      return;
    }
    if (k === 'blog' && false) {
      css(); var c = cur(), a = document.createElement('a');
      a.className = 'tl-card'; a.href = '#travel-journal';
      a.innerHTML = '<i aria-hidden="true">&#9992;</i><div><b>The Travel Journal</b><span>' + (c ? 'Next move: ' + esc(c.title) + '. Tap for the full route and the deals he is using.' : 'Follow the route and the deals used at each stop.') + '</span></div>';
      var h = main.querySelector('p.sub'); if (h && h.parentNode) { h.parentNode.insertBefore(a, h.nextSibling); } else { main.insertBefore(a, main.firstChild); }
    }
  }
  root.TravelLog = { mount: mount };
})(window);
