/* Shop booking computers: one Windows 95 desktop per category. Each icon opens a partner link.
   To go live, replace the placeholder (example.com) urls below with real affiliate / co-branded links.
   The "Book Now" window (data-w="0", #booking-widget-slot) holds a working trip-details form; swap it for the partner's real widget at launch. */
(function (root) {
  'use strict';
  var FUNJET = 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO';
  var SANDALS = 'https://www.sandals.com/?referral=134793&agentid=ROBSOL908';
  var EXPEDIA = 'https://expedia.com/affiliates/expedia-home.kUqhwXi'; /* temporary for cruise lines until their own links arrive */
  var TI = 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO', FJ = 'https://www.funjet.com/?pLCode=908472ROSO', VR = 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI';
  var NCL = 'https://www.ncl.com?insider=xwpe5-kira-solomon';
  var PH = function (n) { return 'https://example.com/affiliate-link-' + n; };
  function sv(inner) { return '<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true">' + inner + '</svg>'; }
  var S = {
    jet: sv('<path d="M4 24l34-10c4-1 7 1 6 3s-4 3-7 4l-8 2-10 9h-5l5-9-9 3-4 4H5l3-6z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M33 17l-14-9h5l16 7z" fill="#c0c0c0" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 22l20-6" stroke="#1084d0" stroke-width="2"/>'),
    sandal: sv('<path d="M10 33c-5-1-6-6-3-10 5-8 11-14 15-13 4 1 3 7 2 11l4 4c5 3 12 2 14 6-2 3-10 4-17 3z" fill="#e8b36a" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M19 12l7 12M30 24l-3-8" stroke="#000" stroke-width="1.5"/><path d="M20 12c3-1 7 1 8 5" fill="none" stroke="#c00" stroke-width="3"/><circle cx="25" cy="23" r="2" fill="#c00" stroke="#000"/>'),
    hotel: sv('<rect x="10" y="5" width="28" height="31" fill="#e8d9b0" stroke="#000" stroke-width="1.5"/><g fill="#1084d0" stroke="#000"><rect x="14" y="9" width="5" height="5"/><rect x="22" y="9" width="5" height="5"/><rect x="30" y="9" width="5" height="5"/><rect x="14" y="18" width="5" height="5"/><rect x="22" y="18" width="5" height="5"/><rect x="30" y="18" width="5" height="5"/></g><rect x="20" y="27" width="8" height="9" fill="#804000" stroke="#000"/>'),
    castle: sv('<path d="M8 36V16l4-4 4 4v-6l4-5 4 5v-6l4-4 4 4v6l4-5 4 5v-6l4 4 4 4v20z" fill="#f4b6d2" stroke="#000" stroke-width="1.4" stroke-linejoin="round" transform="translate(-1 0) scale(.96 1)"/><path d="M20 36v-8a4 4 0 0 1 8 0v8z" fill="#5a2d82" stroke="#000"/>'),
    globe: sv('<circle cx="24" cy="20" r="15" fill="#3a8fd8" stroke="#000" stroke-width="1.5"/><path d="M13 14c4-1 6 2 9 1s3-5 8-4M12 24c4 0 5 3 8 3s3 5 7 6M30 22c3-1 5 1 6 3" fill="none" stroke="#3aa04a" stroke-width="3"/><ellipse cx="24" cy="20" rx="7" ry="15" fill="none" stroke="#000" opacity=".5"/>'),
    crown: sv('<path d="M7 31L5 12l11 9 8-14 8 14 11-9-2 19z" fill="#f2c14e" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><rect x="7" y="31" width="34" height="5" fill="#d9a21b" stroke="#000" stroke-width="1.6"/><circle cx="5" cy="11" r="2.2" fill="#c00" stroke="#000"/><circle cx="24" cy="6" r="2.2" fill="#c00" stroke="#000"/><circle cx="43" cy="11" r="2.2" fill="#c00" stroke="#000"/>'),
    camera: sv('<path d="M14 11l3-4h14l3 4z" fill="#555" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="4" y="11" width="40" height="24" rx="3" fill="#333" stroke="#000" stroke-width="1.6"/><circle cx="24" cy="23" r="8.5" fill="#9fd3ff" stroke="#000" stroke-width="1.6"/><circle cx="24" cy="23" r="4" fill="#1d4ed8" stroke="#000"/><rect x="7" y="14" width="7" height="4" fill="#fff" stroke="#000"/><path d="M40 2l-3 5h3l-3 5" fill="none" stroke="#ffd400" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M33 3l-1 3M44 6l-3 2" stroke="#ffd400" stroke-width="2" stroke-linecap="round"/>'),
    mouse: sv('<path d="M4 33c0-8 5-14 13-14h11c6 0 10 4 11 9l5-2" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"/><path d="M6 33c0-8 6-13 14-13 7 0 12 4 14 11 0 3-3 5-8 5H12c-4 0-6-1-6-3z" fill="#1a1a1a" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 24l9 6-9 3z" fill="#1a1a1a" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><circle cx="40" cy="30" r="1.8" fill="#e75480" stroke="#000"/><circle cx="26" cy="19" r="5.5" fill="#f4b6c8" stroke="#000" stroke-width="1.6"/><circle cx="31" cy="26" r="1.5" fill="#fff"/><path d="M38 28l5-3M38 31l6 0M38 33l5 3" stroke="#555" stroke-width="1"/>'),
    sail: sv('<path d="M24 4v26" stroke="#000" stroke-width="2"/><path d="M26 5c9 5 14 13 15 22H26z" fill="#fff" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 10c-6 4-10 10-12 17h12z" fill="#e63946" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 31h40l-5 6H9z" fill="#1d4ed8" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/>'),
    ship: sv('<path d="M3 28h42l-5 8H8z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="9" y="18" width="30" height="10" fill="#f2f2f2" stroke="#000" stroke-width="1.5"/><rect x="15" y="11" width="18" height="7" fill="#fff" stroke="#000" stroke-width="1.5"/><rect x="21" y="4" width="6" height="7" fill="#c00" stroke="#000" stroke-width="1.5"/><g fill="#1084d0"><circle cx="14" cy="23" r="1.8"/><circle cx="21" cy="23" r="1.8"/><circle cx="28" cy="23" r="1.8"/><circle cx="35" cy="23" r="1.8"/></g><path d="M1 37q4-3 8 0t8 0 8 0 8 0 8 0 6 0" fill="none" stroke="#1084d0" stroke-width="2"/>'),
    house: sv('<path d="M5 20L24 5l19 15" fill="#c0392b" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="9" y="19" width="30" height="17" fill="#f6e7b4" stroke="#000" stroke-width="1.5"/><rect x="20" y="25" width="8" height="11" fill="#804000" stroke="#000"/><rect x="12" y="23" width="6" height="6" fill="#1084d0" stroke="#000"/><rect x="30" y="23" width="6" height="6" fill="#1084d0" stroke="#000"/>'),
    cabin: sv('<path d="M3 36l14-24 8 12 6-8 14 20z" fill="#2f7a3a" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 36V26l7-6 7 6v10z" fill="#b5772f" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="18" y="29" width="5" height="7" fill="#4a2a08" stroke="#000"/>'),
    beach: sv('<path d="M4 34q10-8 20-2t20-2v8H4z" fill="#f2d68a" stroke="#000" stroke-width="1.4"/><path d="M24 33V10" stroke="#000" stroke-width="2"/><path d="M8 17c4-9 15-10 16-7C26 7 38 8 41 17c-6-5-10-3-17-3S12 12 8 17z" fill="#e63946" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/>'),
    city: sv('<g fill="#9aa6b8" stroke="#000" stroke-width="1.4"><rect x="5" y="14" width="11" height="22"/><rect x="18" y="5" width="12" height="31"/><rect x="32" y="17" width="11" height="19"/></g><g fill="#ffe36b"><rect x="8" y="18" width="3" height="3"/><rect x="8" y="25" width="3" height="3"/><rect x="21" y="10" width="3" height="3"/><rect x="25" y="17" width="3" height="3"/><rect x="21" y="24" width="3" height="3"/><rect x="35" y="22" width="3" height="3"/></g>'),
    search: sv('<circle cx="20" cy="18" r="11" fill="#cfe9ff" stroke="#000" stroke-width="2"/><path d="M28 26l12 11" stroke="#000" stroke-width="5" stroke-linecap="round"/><path d="M14 15q3-4 8-2" fill="none" stroke="#fff" stroke-width="2"/>'),
    agent: sv('<circle cx="24" cy="14" r="8" fill="#f2c9a0" stroke="#000" stroke-width="1.5"/><path d="M8 38c0-10 7-15 16-15s16 5 16 15z" fill="#111" stroke="#000" stroke-width="1.5"/><path d="M16 12h16" stroke="#000" stroke-width="4"/><path d="M22 24l2 6 2-6z" fill="#fff"/>'),
    widget: sv('<rect x="4" y="6" width="40" height="28" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/><rect x="4" y="6" width="40" height="6" fill="#000080"/><rect x="8" y="16" width="14" height="5" fill="#fff" stroke="#000"/><rect x="26" y="16" width="14" height="5" fill="#fff" stroke="#000"/><rect x="14" y="25" width="20" height="6" fill="#ffd34a" stroke="#000"/>'),
    match: sv('<circle cx="24" cy="20" r="15" fill="#fff17a" stroke="#000" stroke-width="1.5"/><path d="M19 15a5 5 0 1 1 7 5c-2 1-2 2-2 4" fill="none" stroke="#000" stroke-width="2.5"/><circle cx="24" cy="29" r="1.8"/>'),
    ticket: sv('<path d="M3 10h42v6a4 4 0 0 0 0 8v6H3v-6a4 4 0 0 0 0-8z" fill="#f4e6b8" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><path d="M33 10v20" stroke="#000" stroke-width="1.5" stroke-dasharray="2.5 2.5"/><text x="18" y="18" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="6" fill="#b3140f">FLIGHT</text><text x="18" y="26" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="6" fill="#b3140f">DESK</text><text x="39" y="23" text-anchor="middle" font-family="Courier New,monospace" font-size="5" fill="#000">No.1</text>'),
    shop: sv('<path d="M6 14h36l-3-8H9z" fill="#c0392b" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="8" y="14" width="32" height="22" fill="#f6e7b4" stroke="#000" stroke-width="1.5"/><rect x="19" y="22" width="10" height="14" fill="#804000" stroke="#000"/>')
  };
  /* each icon: [svg, label, href] ; href may be #route or https url */
  var CATS = {
    'shop-land': { sap: true, nest: true, deskOnly: [], dep: [0, 4], title: 'Land / Hotels', sub: 'Resorts and hotel brands', icons: [
      ['jet', 'Funjet', FUNJET], ['sandal', 'Sandals Resorts', SANDALS], ['hotel', 'Hyatt', TI], ['hotel', 'Hilton', FJ], ['hotel', 'Marriott', FJ],
      ['castle', 'Disney parks (ask an agent)', '#agent'], ['globe', 'Universal', 'https://www.funjet.com/destinations/theme-parks/universal-orlando/?pLCode=908472ROSO'], ['beach', 'Beach Resorts', FUNJET], ['city', 'City Hotels', FUNJET]] },
    'shop-cruise': { deskOnly: [], dep: [1], title: 'Cruise', sub: 'Our preferred cruise lines', icons: [
      ['sail', 'Norwegian (preferred)', NCL], ['crown', 'Royal Caribbean', EXPEDIA], ['camera', 'Celebrity', EXPEDIA], ['mouse', 'Disney Cruise', EXPEDIA], ['ship', 'All Cruises', EXPEDIA], ['jet', 'Fly + Cruise', FUNJET]] },
    'shop-rentals': { deskOnly: [], dep: [3], title: 'VRBO / Rentals', sub: 'Homes, villas and cabins', icons: [
      ['house', 'VRBO', VR], ['beach', 'Beach Houses', VR], ['cabin', 'Mountain Cabins', VR], ['house', 'Private Villas', VR], ['city', 'City Apartments', VR]] },
    'shop-air': { deskOnly: ['Flight Desk'], dep: [2], title: 'Air / Flights', sub: 'Packages and airlines', icons: [
      ['jet', 'Funjet', FUNJET], ['ticket', 'Flight Desk', '#flights', 'deskonly'], ['jet', 'Delta', TI], ['jet', 'American', TI], ['jet', 'United', TI], ['jet', 'Southwest', TI],] }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var FOLD = '<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M2 8h16l4 4h24v26H2z" fill="#e8d44d" stroke="#000" stroke-width="1.5"/><path d="M2 14h44v24H2z" fill="#fff17a" stroke="#000" stroke-width="1.5"/></svg>';
  var CSSX = '<style>.w95-body .pbtn{display:inline-flex;align-items:center;gap:6px;text-decoration:none}.w95-body .pbox{background:#e8f4ff}.w95-body .sap-blk .acc{zoom:.9;margin:4px 0}.w95-body .sap-blk>p{margin:0 0 6px}.w95-win.sapwin .w95-body{max-height:380px}.w95-win.dep{width:min(94%,600px)}.w95-win.dep .w95-body{max-height:330px;overflow:auto}.w95-body .dep-acts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.w95-body .dep-acts .btn{text-decoration:none}.w95-body .dep-q{margin:10px 0 4px;padding:6px 8px;background:#ffffe1;border:1px solid #808080}.w95-body .fl-links{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.w95-body .fl-steps{margin:6px 0;padding-left:18px}.w95-sub{display:inline-flex;align-items:center;gap:8px;margin-top:8px;padding:4px 10px 4px 4px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 12px Tahoma,sans-serif;cursor:pointer;color:#000}.w95-sub svg{width:32px;height:26px}.w95-body h3::before,.w95-body h3::after{content:none!important}.bn-f{display:flex;flex-direction:column;gap:8px}.bn-f label{display:flex;flex-direction:column;gap:2px;font:700 12px Tahoma,sans-serif}.bn-f input,.bn-f select{font:14px Tahoma,sans-serif;padding:5px;min-height:34px;border:2px inset #808080;background:#fff;max-width:100%}.bn-f .bn-r{display:flex;flex-wrap:wrap;gap:8px}.bn-f .bn-r label{flex:1 1 110px}.bn-f .bn-e{margin:0;padding:4px 8px;background:#fff0f0;border:1px solid #b00;color:#900}.bn-f .btn{align-self:flex-start}.bn-f .bn-o{padding:8px;background:#ffffe1;border:1px solid #808080;font-size:14px}.bn-f .bn-n{margin:6px 0;font-size:13px}</style>';
  function labelOf(o) { return { Hotels: 'Land / Hotels', Cruises: 'Cruises', Flights: 'Flights', 'Vacation rentals': 'VRBO / Rentals' }[o[1]] || o[1]; }
  function winHTML(id, title, inner, cls) { return '<section class="w95-win dep' + (cls ? ' ' + cls : '') + '" data-w="' + id + '" hidden aria-label="' + esc(title) + '"><div class="w95-tt"><span>' + esc(title) + '</span><i><button type="button" class="w95-min" aria-label="Minimize">_</button><button type="button" class="w95-x" aria-label="Close">x</button></i></div><div class="w95-body">' + inner + '</div></section>'; }
  function folderBody(o, subId, subLabel, pre) {
    var acts = o[3].map(function (b, i) { return '<a class="btn' + (i ? ' alt' : '') + '" href="' + esc(b[1]) + '">' + esc(b[0]) + '</a>'; }).join('');
    var qz = (o[4] || []).map(function (q) { return '<a class="btn" href="' + esc(q[2]) + '">' + esc(q[0]) + ' ' + esc(q[1]) + ' &rarr;</a>'; }).join('');
    return (subId ? '<button type="button" class="w95-sub w95-subtop" data-open="' + subId + '">' + FOLD + '<span>' + esc(subLabel) + '</span></button>' : '') + (pre || '') + '<h3>' + esc(labelOf(o)) + '</h3><p>' + esc(o[2]) + '</p>' + (qz ? '<div class="dep-q"><b>Match quiz</b><div class="dep-acts">' + qz + '</div></div>' : '') + '<div class="dep-acts">' + acts + '</div>' + (o[5] || '');
  }
  /* Special Access = themed or group travel. Land only for now; cruises get it later (set sap:true on shop-cruise). */
  function sapBlock() {
    var G = root.SAPages && root.SAPages.gate; if (!G) { return ''; }
    return '<div class="sap-blk"><p><b>Themed and group travel</b> needs Special Access. Clearance runs when you open it.</p>' +
      G('<p>Clearance granted. Themed and group trips are planned as Special Access Programs.</p><div class="dep-acts"><a class="btn" href="#sap">Open Special Access Programs</a></div>') + '</div><hr>';
  }
  /* the category's partner choices as visible buttons (same links as the desktop icons) */
  function partnerBtns(c) {
    var seen = {}, b = c.icons.filter(function (i) { if (i[3] === 'deskonly') { return 0; } var k = i[1] + i[2]; if (seen[k]) { return 0; } seen[k] = 1; return 1; }).map(function (i) {
      var ext = /^https?:/i.test(i[2]);
      return '<a class="btn pbtn" href="' + esc(i[2]) + '"' + (ext ? ' target="_blank" rel="noopener sponsored"' : '') + '>' + S[i[0]].replace('width="48" height="40"', 'width="28" height="22"') + '<span>' + esc(i[1]) + (ext ? ' &#8599;' : '') + '</span></a>';
    }).join('');
    return '<div class="dep-q pbox"><b>Book with our partners</b><div class="dep-acts">' + b + '</div></div>';
  }
  /* BOOK NOW: a working booking form. It collects the trip (partner, place, dates, travellers), opens the chosen partner in a new tab and can hand the same details to reception. */
  /* Cruise Book Now window: the preferred cruise lines as clickable tiles with their links (no form to fill in first). */
  function cruiseTiles(c) {
    var tiles = c.icons.map(function (i) {
      var ext = /^https?:/i.test(i[2]), pref = /Norwegian/.test(i[1]), nm = i[1].replace(' (preferred)', '');
      return '<a class="cr-t' + (pref ? ' cr-pref' : '') + '" href="' + esc(i[2]) + '"' + (ext ? ' target="_blank" rel="noopener sponsored"' : '') + ' aria-label="Book ' + esc(nm) + (ext ? ' (opens in a new tab)' : '') + '">' + (pref ? '<em>Preferred</em>' : '') + S[i[0]] + '<b>' + esc(nm) + '</b><span>Book &rsaquo;</span></a>';
    }).join('');
    return '<style>.cr-h{margin:0 0 4px;font:700 15px/1.2 "Courier New",monospace}.cr-p{margin:0 0 10px;font-size:12px}.cr-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.cr-t{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 6px 8px;border:2px solid #000;border-radius:4px;background:#fff;color:#000;text-decoration:none;text-align:center}.cr-t svg{width:44px;height:44px}.cr-t b{font-size:12px;line-height:1.15}.cr-t span{font-size:11px;color:#1d4ed8;font-weight:700}.cr-t:hover,.cr-t:focus-visible{background:#ffffc8}.cr-pref{border-color:#b8860b;background:#fff7d6;grid-column:1/-1;flex-direction:row;justify-content:center;gap:10px;padding:12px 10px}.cr-pref em{position:absolute;top:-9px;left:8px;background:#b8860b;color:#fff;font-style:normal;font-size:10px;font-weight:700;padding:1px 6px;border-radius:3px;text-transform:uppercase;letter-spacing:.05em}</style>' +
      '<h3 class="cr-h">Our preferred cruise lines</h3><p class="cr-p">Pick one to go to a booking site.</p><div class="cr-g">' + tiles + '</div>';
  }
  function bookForm(c, k) {
    var seen = {}, opts = c.icons.filter(function (i) { if (i[3] === 'deskonly') { return 0; } var q = i[1] + i[2]; if (seen[q]) { return 0; } seen[q] = 1; return 1; }).map(function (i, n) { return '<option value="' + esc(i[2]) + '" data-n="' + esc(i[1]) + '">' + esc(i[1]) + '</option>'; }).join('');
    return '<form class="bn-f" novalidate><h3>Book Now</h3><p>Tell us the trip, then book it with a partner. ' + esc(c.title) + '.</p>' +
      '<label>Book with<select name="p">' + opts + '</select></label><label>Where to? (optional)<input name="w" type="text" maxlength="60" placeholder="City, resort or island"></label>' +
      '<div class="bn-r"><label>Leaving<input name="d1" type="date"></label><label>Returning<input name="d2" type="date"></label><label>Travelers<input name="n" type="number" min="1" max="12" value="2"></label></div>' +
      '<p class="bn-e" role="alert" hidden></p><button type="submit" class="btn">Book Now</button><div class="bn-o" aria-live="polite" hidden></div></form>';
  }
  function bookWire(el) {
    el.querySelectorAll('.bn-f').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var g = function (n) { return f.elements[n].value.trim(); }, er = f.querySelector('.bn-e'), out = f.querySelector('.bn-o'), sel = f.elements.p, pn = sel.options[sel.selectedIndex].getAttribute('data-n'), url = sel.value, n = parseInt(g('n'), 10), d1 = g('d1'), d2 = g('d2');
        var msg = ''; if (!(n >= 1 && n <= 12)) { msg = 'Enter 1 to 12 travelers.'; } else if (d1 && d2 && d2 < d1) { msg = 'The return date is before the leaving date.'; }
        er.hidden = !msg; er.textContent = msg; if (msg) { return; }
        var fd = function (d) { if (!d) { return ''; } var p = d.split('-'); return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; };
        var when = d1 && d2 ? fd(d1) + ' to ' + fd(d2) : d1 ? 'leaving ' + fd(d1) : d2 ? 'returning ' + fd(d2) : 'dates open', w = g('w'), who = n + (n === 1 ? ' traveler' : ' travelers');
        var label = (w ? 'a ' + pn + ' trip to ' + w : pn) + ' (' + when + ', ' + who + ')';
        root.ShopPC.lastDeal = { name: label, at: Date.now() };
        out.hidden = false; out.innerHTML = '<b>Your trip</b><br>' + esc(pn) + (w ? ' &middot; ' + esc(w) : '') + '<br>' + esc(when) + ' &middot; ' + esc(who) + '<p class="bn-n">The partner site opens in a new tab. It cannot take these details from here, so keep them handy. Want a person to check it first?</p><a class="btn alt" href="#desk-marisol">Send these details to reception</a>';
        var a = document.createElement('a'); a.href = url; if (/^https?:/i.test(url)) { a.target = '_blank'; a.rel = 'noopener sponsored'; } a.style.display = 'none'; f.appendChild(a); a.click(); a.remove();
      });
    });
  }
  function routes() { return Object.keys(CATS); }
  function html(k) {
    var c = CATS[k], A = root.SAPages && root.SAPages.w95; if (!c || !A) { return ''; }
    var O = root.DEPLOY_OPTS || [], deps = (c.dep || []).map(function (n) { return O[n]; }).filter(Boolean), fid = 10, fIcons = '', fWins = '', fMenu = '';
    if (c.nest && deps.length === 2) {
      /* Entertainment (with Tours inside it) lives inside the first folder, not on the desktop */
      var h = deps[0], e = deps[1], hid = fid++, eid = fid++, tr = O[5], trid = tr ? fid++ : 0;
      fIcons += '<button type="button" class="w95-ic" data-w="' + hid + '" aria-label="' + esc(labelOf(h)) + ' folder">' + FOLD + '<span>' + esc(labelOf(h)) + '</span></button>';
      fWins += winHTML(hid, labelOf(h), folderBody(h, eid, 'Entertainment', partnerBtns(c)));
      fWins += winHTML(eid, 'Land/Hotels/Entertainment', folderBody(e, trid, 'Tours'));
      if (tr) { fWins += winHTML(trid, 'Land/Hotels/Entertainment/Tours', folderBody(tr)); }
      fMenu += '<button type="button" data-open="' + hid + '">' + esc(labelOf(h)) + '</button><button type="button" data-open="' + eid + '">Entertainment</button>';
    } else deps.forEach(function (o) {
      var id = fid++, isEnt = o[1] === 'Entertainment', tour = isEnt ? O[5] : null, tid = tour ? fid++ : 0;
      fIcons += '<button type="button" class="w95-ic" data-w="' + id + '" aria-label="' + esc(labelOf(o)) + ' folder">' + FOLD + '<span>' + esc(labelOf(o)) + '</span></button>';
      fWins += winHTML(id, labelOf(o), folderBody(o, tid, 'Tours', isEnt ? '' : partnerBtns(c)));
      fMenu += '<button type="button" data-open="' + id + '">' + esc(labelOf(o)) + '</button>';
      if (tour) { fWins += winHTML(tid, 'Entertainment \\ Tours', folderBody(tour)); }
    });
    if (c.sap) {
      fIcons += '<button type="button" class="w95-ic" data-w="5" aria-label="Special Access">' + sv('<rect x="9" y="19" width="30" height="19" rx="2" fill="#f2c14e" stroke="#000" stroke-width="1.5"/><path d="M15 19v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#000" stroke-width="3"/><circle cx="24" cy="28" r="3" fill="#000"/><path d="M24 30v5" stroke="#000" stroke-width="2.5"/>') + '<span>Special Access</span></button>';
      fWins += winHTML(5, 'Special Access', sapBlock(), 'sapwin');
      fMenu += '<button type="button" data-open="5">Special Access</button>';
    }
    var icons = fIcons + c.icons.filter(function (i) { return !c.deskOnly || c.deskOnly.indexOf(i[1]) > -1; }).map(function (i) {
      var ext = /^https?:/i.test(i[2]);
      return '<a class="w95-ic w95-lnk" href="' + esc(i[2]) + '"' + (ext ? ' target="_blank" rel="noopener sponsored"' : '') + ' aria-label="Open ' + esc(i[1]) + (ext ? ' (partner site, opens in a new tab)' : '') + '">' + S[i[0]] + '<span>' + esc(i[1]) + '</span></a>';
    }).join('') +
      '<button type="button" class="w95-ic" data-w="0" aria-label="Book now">' + S.widget + '<span>Book Now</span></button>' +
      (k === 'shop-land' ? '<a class="w95-ic w95-lnk" href="#hotelquiz" aria-label="Take the quiz">' + S.match + '<span>The Quiz</span></a><a class="w95-ic w95-lnk" href="#desk-marisol" aria-label="Ask reception">' + S.agent + '<span>Ask Reception</span></a>' : '<a class="w95-ic w95-lnk" href="#desk-match" aria-label="Match me to a trip">' + S.match + '<span>Match Me</span></a><a class="w95-ic w95-lnk" href="#agent" aria-label="Ask an agent">' + S.agent + '<span>Ask an Agent</span></a>') +
      '<a class="w95-ic w95-lnk" href="#shop" aria-label="Back to Travel Shop">' + S.shop + '<span>Back to Travel Shop</span></a>';
    var win = '<section class="w95-win" data-w="0" hidden aria-label="Book Now"><div class="w95-tt"><span>Book Now</span><i><button type="button" class="w95-min" aria-label="Minimize">_</button><button type="button" class="w95-x" aria-label="Close">x</button></i></div><div class="w95-body"><div id="booking-widget-slot" data-category="' + esc(k) + '">' + (k === 'shop-cruise' ? cruiseTiles(c) : bookForm(c, k)) + ((k === 'shop-land' || k === 'shop-air') && root.ExpediaWidget ? root.ExpediaWidget.html() : (k === 'shop-cruise' && root.ExpediaWidget ? root.ExpediaWidget.cruise() : '')) + '</div></div></section>' + fWins;
    var menu = (fMenu ? '<small>Deployment</small>' + fMenu : '') + '<small>' + esc(c.title) + '</small>' + c.icons.map(function (i) { var ext = /^https?:/i.test(i[2]); return '<a href="' + esc(i[2]) + '"' + (ext ? ' target="_blank" rel="noopener sponsored"' : '') + '>' + esc(i[1]) + '</a>'; }).join('') + '<small>Programs</small>' + (k === 'shop-land' ? '<a href="#hotelquiz">The quiz</a><a href="#desk-marisol">Ask reception</a>' : '<a href="#desk-match">Match me to a trip</a><a href="#agent">Ask an agent</a>') + '<a href="#shop">Back to Travel Shop</a>';
    var S2 = root.TRAVEL_SITE_DATA || {}, note = S2.commissionNote || 'I may earn a commission if you buy through these links.';
    return CSSX + '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>Book ' + esc(c.title) + '</h1><p class="sub">' + esc(c.sub) + '. Double-click an icon to open that partner in a new tab. On a phone, tap.</p>' +
      A.shell(icons, win, 'Booking computer: ' + c.title, ' big', menu, 'Double-click an icon to visit that partner. Drag icons to rearrange. Minesweeper and Solitaire are in the Start menu.') +
      '<div class="pit" role="note"><span>' + esc(note) + '</span></div>';
  }
  function mount(k, el) {
    if (!CATS[k]) { return; }
    bookWire(el);
    if (k === 'shop-land') { el.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="http"]'); if (!a || /ask reception|the quiz|back to travel shop/i.test(a.textContent)) { return; } var nm = (a.textContent || '').replace(/[\u2197\u2192]/g, '').replace(/\s+/g, ' ').trim(); if (nm && nm.length < 90) { root.ShopPC.lastDeal = { name: nm, at: Date.now() }; } }, true); }
    var want = ''; try { want = sessionStorage.getItem('sam-vs-open') || ''; sessionStorage.removeItem('sam-vs-open'); } catch (x) { }
    if (want) { setTimeout(function () {
      var ic = el.querySelector('.w95-ic[data-w][aria-label$=" folder"]'); if (!ic) { return; }
      ic.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
      setTimeout(function () { var b = Array.prototype.filter.call(el.querySelectorAll('.w95-win:not([hidden]) [data-open]'), function (x) { return new RegExp(want, 'i').test(x.textContent + ' ' + (x.getAttribute('aria-label') || '')); })[0]; if (b) { b.click(); } }, 250);
    }, 450); } /* SAPages.mount already wires every .w95 desktop; wiring twice would double-toggle Start. */
    el.querySelectorAll('.w95-win.sapwin').forEach(function (x) {
      var run = function () { if (!x.hidden && root.SAPages.runAcc) { root.SAPages.runAcc(x); } };
      new MutationObserver(function () { if (x.hidden) { x._ran = 0; } else if (!x._ran) { x._ran = 1; run(); } }).observe(x, { attributes: true, attributeFilter: ['hidden'] });
    });
  }
  root.ShopPC = { html: html, mount: mount, routes: routes, cats: CATS };
})(window);
