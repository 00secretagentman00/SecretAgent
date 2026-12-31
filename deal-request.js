/* DEAL REQUEST: a small booking-request popup, separate from the "Activate an agent" page.
   DealRequest.open(deal) or any element with data-dr="<id>" (id from DealRequest.reg(deal)).
   deal = { title, place, price, per, blurb, url, source }
   Sends {kind:'booking-request', contact, deal, link, text} to AGENCY.bookingEndpoint (or leadEndpoint).
   With no endpoint, nothing is sent; the visitor gets the request ready to copy / open in email. */
(function (root) {
  var REG = {}, n = 0, box = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (x) { return u; } }
  var PK = 'sam-picks';
  function dkey(d) { return (d.url || '') + '|' + d.title; }
  function picks() { try { return JSON.parse(sessionStorage.getItem(PK) || '[]'); } catch (x) { return []; } }
  function savePicks(a) { try { sessionStorage.setItem(PK, JSON.stringify(a)); } catch (x) { } }
  function isPicked(d) { var k = dkey(d); return picks().some(function (q) { return dkey(q) === k; }); }
  function setPick(d, on) { var k = dkey(d), a = picks().filter(function (q) { return dkey(q) !== k; }); if (on) { a.push({ title: d.title, place: d.place || '', price: d.price == null ? '' : d.price, per: d.per || '', blurb: d.blurb || '', url: d.url || '', source: d.source || '' }); } savePicks(a); chip(); syncCircles(); }
  /* the link shown without its affiliate part (or without its last 10 characters); "expand" shows all of it */
  function shortUrl(u) {
    try { var x = new URL(u), keep = [], dropped = false; x.searchParams.forEach(function (v, k) { if (/^(ref|referral|agentid|plcode|insider|aff|affid|affiliate|partner|clickid|cid|tag|utm_.*|campaign|source)$/i.test(k)) { dropped = true; } else { keep.push(k + '=' + v); } });
      if (dropped) { return x.origin + x.pathname + (keep.length ? '?' + keep.join('&') : '') + '\u2026'; } } catch (e) { }
    return u.length > 14 ? u.slice(0, u.length - 10) + '\u2026' : u;
  }
  function A() { return root.AGENCY || {}; }
  function priceStr(d) { if (typeof d.price === 'number') { return '$' + d.price.toLocaleString('en-US') + (d.per ? ' ' + String(d.per).split(';')[0] : ''); } return d.price ? String(d.price) : 'Price: an agent will quote it'; }
  function css() {
    if (document.getElementById('dr-css')) { return; }
    var s = document.createElement('style'); s.id = 'dr-css';
    s.textContent = '.dr-bg{position:fixed;inset:0;z-index:9999;background:rgba(8,6,4,.72);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}' +
      '.dr-box{background:#f6efdc;color:#22190f;max-width:460px;width:100%;border:2px solid #8a6a2f;border-radius:6px;box-shadow:0 14px 50px rgba(0,0,0,.6);padding:18px 18px 16px;font:15px/1.45 system-ui,sans-serif;position:relative}' +
      '.dr-box h2{margin:0 0 2px;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#7a1f1f}' +
      '.dr-deal{background:#fffaf0;border:1px solid #cdb98c;border-radius:4px;padding:10px 12px;margin:8px 0 12px}' +
      '.dr-deal b.t{display:block;font-size:17px;line-height:1.25}.dr-deal .p{font-size:20px;font-weight:700;color:#7a1f1f;margin-top:4px}.dr-deal small{color:#5a4b33}' +
      '.dr-box label{display:block;font-size:13px;font-weight:600;margin:8px 0 3px}.dr-box input[type=text],.dr-box input[type=email]{width:100%;box-sizing:border-box;padding:9px;border:1px solid #9a8a66;border-radius:4px;font:inherit;background:#fff;color:#22190f}' +
      '.dr-ok{display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0}.dr-err{color:#a01616;font-size:13px;margin:6px 0}' +
      '.dr-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.dr-b{padding:10px 14px;border-radius:4px;border:1px solid #7a1f1f;background:#7a1f1f;color:#fff;font:600 14px system-ui;cursor:pointer;text-decoration:none;display:inline-block}.dr-b.alt{background:transparent;color:#7a1f1f}' +
      '.dr-m{display:none!important;gap:6px 14px;flex-wrap:wrap;align-items:center;margin:8px 0 2px;font-size:13px}.dr-m label{display:inline-flex;gap:5px;align-items:center;margin:0;font-weight:600;cursor:pointer}.dr-ex{background:none;border:1px solid #9a8a66;border-radius:10px;color:#7a1f1f;font:600 11px system-ui;padding:1px 8px;cursor:pointer;margin-left:4px}.dr-rm{background:none;border:0;color:#7a1f1f;font:12px system-ui;text-decoration:underline;cursor:pointer;padding:6px 0 0;display:block}.dr-list{max-height:46vh;overflow:auto}.dr-box{max-height:94vh;overflow:auto}.pick-c{position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:50%;border:2px solid #9a8a66;background:rgba(255,255,255,.9);cursor:pointer;padding:0;z-index:3;display:flex;align-items:center;justify-content:center}.pick-c.on{background:#1f9d55;border-color:#1f9d55}.pick-c svg{width:16px;height:16px;display:none}.pick-c.on svg{display:block}#dr-chip{position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:9998;background:#1f9d55;color:#fff;border:0;border-radius:99px;padding:8px 14px;font:700 13px system-ui;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4)}.dr-x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:22px;cursor:pointer;color:#5a4b33}.dr-pre{white-space:pre-wrap;font-size:12px;background:#fffaf0;border:1px solid #cdb98c;padding:8px;max-height:150px;overflow:auto;border-radius:4px}';
    document.head.appendChild(s);
    var s2 = document.createElement('style'); s2.id = 'dr-css2'; s2.textContent = '.pick-c.pick-in{position:relative!important;top:auto!important;right:auto!important;display:inline-flex!important;vertical-align:middle;margin:-4px -8px -4px 10px!important;flex:none;width:22px!important;height:22px!important}.pick-c{width:26px!important;height:26px!important;top:6px!important;right:6px!important;border:1.5px solid #c9a24b!important;background:rgba(11,11,13,.92)!important;color:#ffd877!important;box-shadow:0 1px 4px rgba(0,0,0,.5);z-index:4!important;transition:transform .12s}.pick-c:hover,.pick-c:focus-visible{transform:scale(1.12);outline:2px solid #ffd877;outline-offset:1px}.pick-c .pc-pl{display:block!important;width:14px!important;height:14px!important}.pick-c .pc-ck{display:none!important;width:15px!important;height:15px!important}.pick-c.on{background:#1f9d55!important;border-color:#1f9d55!important;color:#fff!important}.pick-c.on .pc-pl{display:none!important}.pick-c.on .pc-ck{display:block!important}.pick-c::after{content:attr(data-tip);position:absolute;right:30px;top:50%;transform:translateY(-50%);white-space:nowrap;background:#0b0b0d;color:#ffd877;border:1px solid #c9a24b;font:700 11px/1 system-ui,sans-serif;padding:5px 8px;border-radius:3px;opacity:0;pointer-events:none;transition:opacity .12s}.pick-c:hover::after,.pick-c:focus-visible::after{opacity:1}#dr-chip{display:none!important}.mto{display:inline-flex;align-items:center;gap:7px;margin-left:8px;padding:6px 12px;border:1.5px solid #c9a24b;border-radius:99px;background:rgba(201,162,75,.12);color:#ffd877;font:700 12px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap}.mto:hover,.mto:focus-visible{background:#c9a24b;color:#0b0b0d}.mto .mto-n{display:inline-block;min-width:18px;padding:2px 5px;border-radius:99px;background:#c9a24b;color:#0b0b0d;font-size:11px;text-align:center}.mto:hover .mto-n{background:#0b0b0d;color:#ffd877}.mto.float{position:fixed;left:12px;bottom:12px;z-index:9998}.mto.pop{animation:mtopop .9s ease}@keyframes mtopop{0%{transform:scale(.8)}40%{transform:scale(1.15)}100%{transform:scale(1)}}@media(max-width:620px){.mto .mto-t{display:none}.mto::before{content:"Options"}}@media(prefers-reduced-motion:reduce){.mto.pop{animation:none}}'; document.head.appendChild(s2);
  }
  var cancelCb = null;
  function close() { var cb = cancelCb; cancelCb = null; if (box) { box.remove(); box = null; document.removeEventListener('keydown', onKey); if (cb) { cb(); } } }
  function onKey(e) { if (e.key === 'Escape') { close(); } }
  function compile(list, c) {
    var out = ['BOOKING REQUEST', '', 'Name: ' + c.name, 'Best way to reach: ' + c.method + ' at ' + c.reach, ''];
    if (c.message) { out.push('Message from the traveler: ' + c.message, ''); }
    list.forEach(function (d, i) { out.push((list.length > 1 ? 'Deal ' + (i + 1) + ' of ' + list.length + ': ' : 'Deal: ') + d.title); if (d.place) { out.push('Where: ' + d.place); } if (d.notes) { out.push('Traveler plans: ' + d.notes); } out.push('Price: ' + priceStr(d)); if (d.source) { out.push('Offered by: ' + d.source); } if (d.blurb) { out.push('Details: ' + d.blurb); } if (d.discussed) { out.push('What we discussed: ' + d.discussed); } if (d.url) { out.push('Webpage: ' + host(d.url)); } out.push('Link to the deal: ' + (d.url || '(no link on file)')); out.push(''); });
    out.push('Sent from the Secret Agent site. Please contact the traveler to confirm availability and a current price.'); return out.join('\n');
  }
  function block(d) {
    return '<div class="dr-deal" data-k="' + esc(dkey(d)) + '"><b class="t">' + esc(d.title) + '</b>' + (d.place ? '<small>' + esc(d.place) + '</small><br>' : '') + '<div class="p"' + (d.price ? '' : ' style="font-size:15px"') + '>' + esc(priceStr(d)) + '</div>' + (d.blurb ? '<small>' + esc(d.blurb) + '</small><br>' : '') + (d.source ? '<small>Offered by ' + esc(d.source) + '</small><br>' : '') + (d.notes ? '<small><b>Your plans:</b> ' + esc(d.notes) + '</small><br>' : '') + (d.discussed ? '<small><b>What we discussed:</b> ' + esc(d.discussed) + '</small><br>' : '') + (d.url ? '<a href="' + esc(d.url) + '" target="_blank" rel="noopener sponsored" style="font-size:13px">View the deal on its site &#8599;</a><div style="font-size:12px;margin-top:4px;color:#5a4b33"><b>Webpage:</b> ' + esc(host(d.url)) + '<br><b>Full link:</b> <span class="dr-lk" data-full="' + esc(d.url) + '" data-short="' + esc(shortUrl(d.url)) + '" style="word-break:break-all;user-select:all">' + esc(shortUrl(d.url)) + '</span> <button type="button" class="dr-ex" aria-expanded="false">expand</button></div>' : '') + '<button type="button" class="dr-rm" data-rm="1">Remove from this request</button></div>';
  }
  function open(d, opt) {
    var list = d ? [d] : []; picks().forEach(function (q) { if (!list.some(function (x) { return dkey(x) === dkey(q); })) { list.push(q); } });
    if (!list.length) { return; } d = list[0];
    if (d.blurb || /^You asked an agent about/.test(d.discussed || '')) { d = Object.assign({}, d, { discussed: '' }); } css(); close();
    var finished = false, a = A(); cancelCb = opt && opt.onCancel ? function () { if (!finished) { opt.onCancel(); } } : null; var el = document.createElement('div'); el.className = 'dr-bg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Booking request');
    el.innerHTML = '<div class="dr-box"><button class="dr-x" aria-label="Close" type="button">&times;</button><h2>' + (list.length > 1 ? 'My Travel Options: get a quote for ' + list.length + ' options' : 'My Travel Options: get a quote') + '</h2><p style="margin:0;font-size:13px">These are the options you added. Add your name and email and an agent will send you a quote. No payment is taken here.</p>' +
      '<div class="dr-list">' + list.map(block).join('') + '</div>' +
      '<form novalidate><label for="dr-n">Your name</label><input id="dr-n" name="name" type="text" autocomplete="name" required><label for="dr-e">Best way to reach you</label><input id="dr-e" name="reach" type="text" autocomplete="email" placeholder="Email address or phone number" required><div class="dr-m" role="radiogroup" aria-label="How should an agent reach you?"><span>Please:</span><label><input type="radio" name="method" value="Email"> Email me</label><label><input type="radio" name="method" value="Call"> Call me</label><label><input type="radio" name="method" value="Text"> Text me</label></div>' +
      '<label for="dr-msg">Message <span style="font-weight:400">(optional)</span></label><textarea id="dr-msg" name="msg" rows="3" maxlength="1500" placeholder="Travel dates, number of guests, budget, special occasions or anything else we should know" style="width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #888;border-radius:4px;resize:vertical;background:#fff;color:#111"></textarea><label class="dr-ok"><input type="checkbox" name="ok"> <span>I give my written consent for an agent to contact me about this deal the way I selected above. If I chose a call or text, I understand message and data rates may apply, consent is not required to buy anything, and I can opt out any time (reply STOP or tell the agent). See the <a href="#privacy">Privacy</a> page.</span></label><div class="dr-err" hidden></div>' +
      '<div class="dr-row"><button class="dr-b" type="submit">Send for a quote</button><button class="dr-b alt dr-cancel" type="button">Cancel</button></div></form></div>';
    document.body.appendChild(el); box = el; document.addEventListener('keydown', onKey);
    el.addEventListener('click', function (e) { if (e.target === el) { close(); } });
    el.querySelector('.dr-x').onclick = close; el.querySelector('.dr-cancel').onclick = close;
    el.querySelector('.dr-list').addEventListener('click', function (ev) { var xb = ev.target.closest('.dr-ex'); if (xb) { var sp = xb.parentNode.querySelector('.dr-lk'), open2 = xb.getAttribute('aria-expanded') === 'true'; sp.textContent = open2 ? sp.getAttribute('data-short') : sp.getAttribute('data-full'); xb.textContent = open2 ? 'expand' : 'hide'; xb.setAttribute('aria-expanded', open2 ? 'false' : 'true'); return; } var b = ev.target.closest('[data-rm]'); if (!b) { return; } var blk = b.closest('.dr-deal'), k = blk.getAttribute('data-k'); list = list.filter(function (x) { return dkey(x) !== k; }); setPick({ title: k.split('|').slice(1).join('|'), url: k.split('|')[0] }, false); blk.remove(); if (!list.length) { close(); } });
    var form = el.querySelector('form'); if (opt && opt.prefill) { form.name.value = opt.prefill.name || ''; form.reach.value = opt.prefill.reach || ''; var pm = form.querySelector('[name=method][value=' + (opt.prefill.method || 'Email') + ']'); if (pm) { pm.checked = true; form._manual = true; } } form.reach.addEventListener('input', function () { if (form.querySelector('[name=method]:checked') && form._manual) { return; } var v = form.reach.value, r = /@/.test(v) ? 'Email' : /\d{3}/.test(v) ? 'Call' : ''; if (r) { form.querySelector('[name=method][value=' + r + ']').checked = true; } }); form.querySelectorAll('[name=method]').forEach(function (r) { r.addEventListener('change', function () { form._manual = true; }); }); setTimeout(function () { var i = form.querySelector('[name=name]'); if (i) { i.focus(); } }, 30);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); var err = form.querySelector('.dr-err'), reach = form.reach.value.trim(), mEl = form.querySelector('[name=method]:checked'), isMail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reach), digits = reach.replace(/\D/g, ''), method = mEl ? mEl.value : (isMail ? 'Email' : 'Call'), c = { name: form.name.value.trim(), reach: reach, method: method, email: method === 'Email' ? reach : '', phone: method === 'Email' ? '' : reach, message: (form.msg ? form.msg.value.trim() : '') };
      if (!c.name) { err.textContent = 'Please enter your name.'; err.hidden = false; form.name.focus(); return; }
      if (!reach) { err.textContent = 'Please enter an email address or phone number.'; err.hidden = false; form.reach.focus(); return; }
      if (method === 'Email' && !isMail) { err.textContent = 'You chose email, so please enter a valid email address.'; err.hidden = false; form.reach.focus(); return; }
      if (method !== 'Email' && digits.length < 7) { err.textContent = 'You chose ' + method.toLowerCase() + ', so please enter a phone number with area code.'; err.hidden = false; form.reach.focus(); return; }
      if (!form.ok.checked) { err.textContent = 'Please tick the box so an agent may contact you.'; err.hidden = false; return; }
      err.hidden = true; form.querySelector('button[type=submit]').disabled = true;
      var text = compile(list, c), to = a.bookingEmail || a.email || '', ep = a.bookingEndpoint || a.leadEndpoint || '';
      var done = function (sent) { finished = true;
        var mail = 'mailto:' + to + '?subject=' + encodeURIComponent('Booking request: ' + list[0].title + (list.length > 1 ? ' and ' + (list.length - 1) + ' more' : '')) + '&body=' + encodeURIComponent(text);
        el.querySelector('.dr-box').innerHTML = '<button class="dr-x" aria-label="Close" type="button">&times;</button><h2>' + (sent ? 'Request sent' : 'Request ready') + '</h2>' +
          (sent ? '<p>Thank you, ' + esc(c.name) + '. Your request and the deal link are with ' + esc(a.hostAgency || 'the agency') + '. They will ' + (c.method === 'Email' ? 'email you at' : c.method === 'Text' ? 'text you at' : 'contact you at') + ' <b>' + esc(c.reach) + '</b>.</p>' :
            '<p><b>Preview mode: nothing has been sent yet.</b> Once the agency connects a booking inbox, this goes straight to them. For now, copy it or open it in your email app' + (to ? ' (to ' + esc(to) + ')' : '') + '.</p>') +
          '<div class="dr-pre" tabindex="0">' + esc(text) + '</div><div class="dr-row">' + (sent ? '' : '<button class="dr-b dr-cp" type="button">Copy request</button>' + (to ? '<a class="dr-b alt" href="' + esc(mail) + '">Open in email app</a>' : '')) + '<button class="dr-b alt dr-cancel" type="button">Close</button></div>';
        el.querySelector('.dr-x').onclick = close; el.querySelector('.dr-cancel').onclick = close;
        var cp = el.querySelector('.dr-cp'); if (cp) { cp.onclick = function () { var pre = el.querySelector('.dr-pre'), fb = function () { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Selected: press copy'; }; try { navigator.clipboard.writeText(text).then(function () { cp.textContent = 'Copied'; }, fb); } catch (x) { fb(); } }; }
        try { root.dispatchEvent(new CustomEvent('dealrequest', { detail: { sent: sent, deal: d, deals: list, contact: c } })); } catch (x) {}
      };
      if (ep) { try { fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'booking-request', contact: c, deal: { title: d.title, place: d.place || '', price: priceStr(d), source: d.source || '', blurb: d.blurb || '' }, deals: list.map(function (x) { return { title: x.title, place: x.place || '', price: priceStr(x), source: x.source || '', blurb: x.blurb || '', notes: x.notes || '', link: x.url || '' }; }), link: d.url || '', text: text }) }).then(function (r) { done(r.ok); }, function () { done(false); }); } catch (x) { done(false); } }
      else { setTimeout(function () { done(false); }, 350); }
    });
  }
  function reg(d) { var id = 'd' + (++n); REG[id] = d; return id; }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-dr]'); if (t && REG[t.getAttribute('data-dr')]) { e.preventDefault(); open(REG[t.getAttribute('data-dr')]); } });
  /* Finds the deal a link or button belongs to, by reading its card. Returns { deal, host } or null. */
  function ctxFor(a) {
    var c = a.parentElement, i, ext, pr, h, title, base = (a.textContent || '').replace(/^\s*ask an agent( about| to arrange)?\s*/i, '').trim();
    for (i = 0; c && i < 6 && c !== document.body; i++, c = c.parentElement) {
      ext = c.querySelector('a[target=_blank]'); pr = /\$\s?\d[\d,]*/.test(c.textContent || '');
      if ((ext || pr) && (c.textContent || '').length < 2500) { break; }
    }
    if (!c || c === document.body || !(c.querySelector('a[target=_blank]') || /\$\s?\d[\d,]*/.test(c.textContent || ''))) { return null; }
    var big = (c.textContent || '').length > 1200; h = c.querySelector('h1,h2,h3,h4'); title = base && !/^(a |the )?(deal|trip|resort|hotel)$/i.test(base) ? base : ((h && h.textContent.trim()) || 'Travel offer');
    var k = big ? null : c.querySelector('.k,.dp-tag,.vb-pl,small'), p = big ? null : c.querySelector('p'), m = big ? null : (c.textContent || '').match(/\$\s?\d[\d,]*[^.|\n<]{0,60}/), l = c.querySelector('a[target=_blank]');
    var lt = l ? (l.textContent || '').replace(/[\u2197]/g, '').trim() : '';
    return { host: big ? c : (c.closest('article,.dk-c,.vb-card') || c), deal: { title: title, place: k ? k.textContent.trim().slice(0, 120) : '', price: m ? m[0].trim() : '', blurb: p ? p.textContent.trim().slice(0, 300) : '', source: /^(see|search|book|open)/i.test(lt) || !lt ? title : lt.slice(0, 60), url: l ? l.href : '', discussed: 'You asked an agent about: ' + title } };
  }
  /* Any "Ask an agent" link next to a deal, hotel or trip opens the quote popup instead of the Activate Agent page. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#agent"]'); if (!a || a.hasAttribute('data-dr') || /activate agent/i.test(a.textContent || '') || a.closest('nav,header,footer,.foot-links,.tk-menu,.tk-b,.ab-reach,.ab-fold')) { return; }
    if (/arrange/i.test(a.textContent || '') && picks().length) { e.preventDefault(); e.stopPropagation(); open(null); return; }
    var x = ctxFor(a); if (!x) { return; } e.preventDefault(); e.stopPropagation(); open(x.deal);
  }, true);
  /* Selection circles: tap the empty circle on a deal card to select it; a green check shows it is selected. */
  var CHECK = '<svg class="pc-ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><svg class="pc-pl" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function syncCircles() { document.querySelectorAll('.pick-c').forEach(function (b) { var d = b._deal; if (!d) { return; } var on = isPicked(d); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', (on ? 'Added to my quote: ' : 'Add to my quote: ') + d.title); b.setAttribute('data-tip', on ? 'Added. Tap to remove' : 'Add to my quote'); }); }
  function chip() {
    var n = picks().length, c = document.getElementById('dr-mto'), old = document.getElementById('dr-chip'); if (old) { old.remove(); }
    if (!n) { if (c) { c.remove(); } return; }
    var plan = document.querySelector('.bar > a.plan, a.plan');
    if (!c) {
      c = document.createElement('button'); c.id = 'dr-mto'; c.type = 'button'; c.className = 'mto'; c.onclick = function () { open(null); };
      if (plan && plan.parentNode) { plan.parentNode.insertBefore(c, plan.nextSibling); } else { c.classList.add('float'); document.body.appendChild(c); }
      c.classList.add('pop'); setTimeout(function () { c.classList.remove('pop'); }, 900);
    }
    c.innerHTML = '<span class="mto-t">My Travel Options</span><b class="mto-n">' + n + '</b>'; c.setAttribute('aria-label', 'My Travel Options: ' + n + ' added. Open to get a quote');
  }
  /* any travel link (affiliate or partner offer) gets its own card, found by reading the page around it */
  function ctxForLink(a) {
    var cs = getComputedStyle(a), big = /^(block|flex|grid|none)$/.test(cs.display), url = a.href, tx = (a.textContent || '').replace(/[\u2197\u2192]/g, '').replace(/\s+/g, ' ').trim();
    var heads = 'h1,h2,h3,h4,b.t,.t', c = a.parentElement, i, hostEl = null;
    if (big && a.querySelector('span,b,em,h3,h4') && tx.length < 320 && tx.length > 12) { hostEl = a; }
    else {
      for (i = 0; c && i < 6 && c !== document.body; i++, c = c.parentElement) {
        if (c.querySelector(heads) && (c.textContent || '').length < 2400 && c.querySelectorAll('a[rel~=sponsored][target=_blank]').length <= 3) { hostEl = c; break; }
      }
    }
    if (!hostEl) { return null; }
    var h = hostEl === a ? a.querySelector('span,b,em') : hostEl.querySelector(heads), k = hostEl === a ? null : hostEl.querySelector('.k,.dp-tag,.vb-pl,small'), p = hostEl === a ? null : hostEl.querySelector('p');
    var m = (hostEl.textContent || '').match(/\$\s?\d[\d,]*(?:\.\d\d)?(?:\s+(?:per|for)\s+[A-Za-z]+(?:\s+[A-Za-z]+)?)?/), title = ((h && h.textContent.trim()) || tx).slice(0, 140);
    if (!title) { return null; }
    return { host: hostEl, deal: { title: title, place: k ? k.textContent.trim().slice(0, 120) : '', price: m ? m[0].trim() : '', blurb: p ? p.textContent.trim().slice(0, 300) : '', source: host(url), url: url, discussed: '' } };
  }
  function scan() {
    css(); var seen = [];
    document.querySelectorAll('[data-dr],a[href="#agent"],a[rel~="sponsored"][target="_blank"]').forEach(function (a) {
      if (a.closest('nav,header,footer,.foot-links,.tk-menu,.tk-b,.dr-bg,.ab-reach,.ab-fold,.rm-fine,.rm-back,.sp-stack,.ad-links,.pick-c,#awmodal')) { return; }
      var d, hostEl;
      if (a.hasAttribute('data-dr')) { d = REG[a.getAttribute('data-dr')]; hostEl = a.closest('article,.dk-c,.vb-card') || a.parentElement; }
      else if (a.matches('a[href="#agent"]')) { if (/arrange|activate agent/i.test(a.textContent || '')) { return; } var x = ctxFor(a); if (!x) { return; } d = x.deal; hostEl = x.host; }
      else { var y = ctxForLink(a); if (!y) { return; } d = y.deal; hostEl = y.host; }
      if (!d || !hostEl || hostEl === document.body || seen.indexOf(hostEl) > -1 || hostEl.querySelector(':scope > .pick-c')) { return; }
      seen.push(hostEl); if (getComputedStyle(hostEl).position === 'static') { hostEl.style.position = 'relative'; }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pick-c'; b.innerHTML = CHECK; b._deal = d; b.setAttribute('data-tip', 'Add to my quote');
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); setPick(d, !isPicked(d)); });
      hostEl.insertBefore(b, hostEl.firstChild);
    });
    document.querySelectorAll('.ad-links a[href^="http"]').forEach(function (a) {
      if (a.querySelector('.pick-in')) { return; }
      var row = a.closest('.ad-row,section,div[class*=ad-]') , hh = a.parentElement.parentElement && a.parentElement.parentElement.querySelector('h2,h3'), cat = hh ? hh.textContent.trim() : '';
      var d = { title: (a.textContent || '').trim() + (cat ? ' (' + cat + ')' : ''), place: cat, url: a.href, source: (a.textContent || '').trim(), blurb: '' };
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pick-c pick-in'; b.innerHTML = CHECK; b._deal = d; b.setAttribute('data-tip', 'Add to my quote');
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); setPick(d, !isPicked(d)); });
      a.appendChild(b);
    });
    syncCircles();
  }
  var st = null; function later() { if (st) { return; } st = setTimeout(function () { st = null; scan(); }, 300); }
  function boot() { new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden','class','style'] }); scan(); chip(); }
  if (document.body) { boot(); } else { document.addEventListener('DOMContentLoaded', boot); }
  root.DealRequest = { open: open, reg: reg, close: close, picks: picks, scan: scan };
})(window);
