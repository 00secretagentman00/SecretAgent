/* Leads: "Email me this plan and a quote." forms, the dossier page (#agent), and the
   Value picks (#value) and Splurge picks (#splurge) pages. Content lives in agency-data.js and deals-data.js.
   Nothing is sent anywhere unless AGENCY.leadEndpoint is set (see agency-data.js). */
(function (root) {
  'use strict';
  var A = function () { return root.AGENCY || {}; };
  var ctxs = {}, n = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function red(w) { return '<span class="redact" aria-hidden="true" style="width:' + w + 'em"></span><span class="sr">hidden until quoted</span>'; }
  function nightsOf(d) { var m = /(\d+)-night/i.exec(d.title || ''); return d.nights || (m ? +m[1] : 0); }
  function peopleOf(d) { var p = d.per || ''; return d.people || (/couple|room/i.test(p) ? 2 : /person/i.test(p) ? 1 : 2); }
  function perNote(d) { return String(d.per || '').replace(/^per (couple|room|person),?\s*/i, '').replace(/,?\s*from \$[\d,]+ per person/i, '').replace(/;.*$/, '').trim(); }
  function ppn(d) { var n = nightsOf(d); return n ? money(Math.round(d.price / (n * peopleOf(d)))) : 'Ask for rate'; }
  function money(v) { return '$' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function sel(id, label, opts) {
    return '<label class="lf-l" for="' + id + '">' + label + '</label><select id="' + id + '" name="' + id + '">' +
      opts.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
  }

  /* ctx = { kind, title, lines:[...], deal? }   full:true shows the longer dossier fields */
  function shownLines(ctx) { return ctx.show || ctx.lines || []; }
  /* remembers the client's email, name and phone on this device only, so any form that asks again is filled in */
  var SamClient = {
    get: function () { try { return JSON.parse(localStorage.getItem('sam-client') || '{}') || {}; } catch (e) { return {}; } },
    set: function (o) { try { var c = SamClient.get(); ['email', 'name', 'phone'].forEach(function (k) { if (o && typeof o[k] === 'string' && o[k].trim()) { c[k] = o[k].trim(); } }); localStorage.setItem('sam-client', JSON.stringify(c)); } catch (e) { } }
  };
  root.SamClient = SamClient;
  function ctxBlock(ctx) {
    var ls = shownLines(ctx);
    if (!ls.length) { return ''; }
    return '<details class="lf-ctx" open><summary>' + (ctx.kind === 'quiz' ? 'Summary of your quiz answers (' + ls.length + ')' : 'Attached to your request (' + ls.length + ')') + '</summary><ul>' +
      ls.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
  }
  function refreshCtx(form) {
    var ctx = ctxs[form.getAttribute('data-lf')] || {}, box = form.querySelector('.lf-ctxbox');
    if (box) { box.innerHTML = ctxBlock(ctx); box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  }
  var MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthList() { var now = new Date(), o = []; for (var i = 0; i < 18; i++) { var d = new Date(now.getFullYear(), now.getMonth() + i, 1); o.push(MONS[d.getMonth()] + ' ' + d.getFullYear()); } return o; }
  function monthOpts() { return '<option value="">Not sure yet</option>' + monthList().map(function (m) { return '<option>' + m + '</option>'; }).join(''); }
  function windowText(f) {
    var a = f.whenFrom || '', b = f.whenTo || ''; if (!a && !b) { return 'not sure yet'; }
    var L = monthList(), ia = L.indexOf(a), ib = L.indexOf(b);
    if (ia >= 0 && ib >= 0 && ib < ia) { var t = a; a = b; b = t; }
    return !a ? 'by ' + b : !b ? 'from ' + a : a === b ? a : a + ' to ' + b;
  }
  function formHTML(ctx, opt) {
    opt = opt || {}; var id = 'lf' + (++n); ctxs[id] = ctx;
    var a = A(), full = !!opt.full;
    if (opt.direct) { return '<form class="lf" data-lf="' + id + '" data-nopage novalidate><h3 class="lf-h">Write to us directly</h3><label class="lf-l" for="' + id + 'e">Your email address</label><input id="' + id + 'e" name="email" type="email" autocomplete="email" required placeholder="you@example.com"><label class="lf-l" for="' + id + 's">Subject</label><input id="' + id + 's" name="subject" type="text" maxlength="140"><label class="lf-l" for="' + id + 'm">Message</label><textarea id="' + id + 'm" name="note" rows="7"></textarea><p class="lf-err" role="alert" hidden></p><button type="submit" class="btn lf-go">Send</button></form>'; }
    return '<form class="lf" data-lf="' + id + '" novalidate>' +
      '<h3 class="lf-h">' + esc(opt.heading || 'Email me this plan and a quote.') + '</h3>' +
      (opt.intro ? '<p class="lf-p">' + esc(opt.intro) + '</p>' : '') + '<div class="lf-ctxbox">' + ctxBlock(ctx) + '</div>' +
      '<label class="lf-l" for="' + id + 'e">Email (required)</label><input id="' + id + 'e" name="email" type="email" autocomplete="email" required placeholder="you@example.com">' +
      '<label class="lf-l" for="' + id + 'n">First name (optional)</label><input id="' + id + 'n" name="name" type="text" autocomplete="given-name">' +
      (full ? '<label class="lf-l" for="' + id + 'd">Where do you want to go? (optional)</label><input id="' + id + 'd" name="dest" type="text" placeholder="Destination, resort, or ship">' +
              '<label class="lf-l" for="' + id + 't">Travelers and dates (optional)</label><input id="' + id + 't" name="trip" type="text" placeholder="2 adults, mid-June">' +
              '<label class="lf-l" for="' + id + 'p">Phone (optional)</label><input id="' + id + 'p" name="phone" type="tel" autocomplete="tel">' : '') +
      '<label class="lf-l" for="' + id + 'w">When do you want to travel? (optional)</label><div class="lf-row"><select id="' + id + 'w" name="whenFrom" aria-label="Earliest month">' + monthOpts() + '</select><span aria-hidden="true">to</span><select id="' + id + 'u" name="whenTo" aria-label="Latest month">' + monthOpts() + '</select></div>' +
      '<label class="lf-l" for="' + id + 'b">Budget for the whole trip, in dollars (optional)</label><div class="lf-row lf-money"><span aria-hidden="true">$</span><input id="' + id + 'b" name="budget" type="number" inputmode="decimal" min="0" step="50" placeholder="e.g. 4000"></div>' +
      '<label class="lf-l" for="' + id + 'q">' + (full ? 'Your mission (anything we should know)' : 'Have a quote already? (optional)') + '</label>' + (full ? '' : '<span class="fine" style="margin:0">' + esc(a.priceMatch || '') + '</span>') +
      '<textarea id="' + id + 'q" name="note" rows="3"' + (full ? ' placeholder="Food allergies, mobility issues, special requests..."' : ' placeholder="Paste your quote here"') + '></textarea>' +
      '<label class="lf-c"><input type="checkbox" name="ok" required> <span>Email me this plan and a quote. I agree to receive emails from ' + esc(a.hostAgency || 'the agency') + ' and can unsubscribe at any time. See the <a href="#privacy">Privacy</a> page.</span></label>' +
      (full ? '<label class="lf-c"><input type="checkbox" name="phoneok"> <span>Optional: I give my written consent for an agent to call or text me at the phone number above. Message and data rates may apply, consent is not required to buy anything, and I can opt out any time. If I leave this unchecked, only email is used.</span></label>' : '') +
      '<p class="lf-err" role="alert" hidden></p>' +
      '<button type="submit" class="btn lf-go">' + esc(opt.button || 'Email me this plan and a quote.') + '</button>' +
      '<p class="fine">' + esc(a.replyPromise || '') + (a.showNoFeeLine ? ' ' + esc(a.noFeeLine) : '') + '</p></form>';
  }

  function compile(ctx, f, full) {
    var a = A(), L = [];
    if (ctx.kind === 'direct') { return 'From: ' + f.email + '\nSubject: ' + (f.subject || '(no subject)') + '\n\n' + (f.note || ''); }
    L.push('DOSSIER FOR ' + (a.hostAgency || 'the agency').toUpperCase() + ' (via ' + (a.codename || 'site') + ')');
    L.push('Source: ' + (ctx.title || ctx.kind));
    L.push('Email: ' + f.email + (f.name ? '  |  Name: ' + f.name : '') + (f.phone ? '  |  Phone: ' + f.phone + (f.phoneok ? ' (WRITTEN CONSENT to calls/texts)' : ' (NO consent to call or text: email only)') : ''));
    var bn = parseFloat(f.budget);
    L.push('Travel window: ' + windowText(f) + '  |  Budget: ' + (bn > 0 ? '$' + Math.round(bn).toLocaleString('en-US') : 'not sure yet'));
    if (f.dest) L.push('Destination: ' + f.dest);
    if (f.trip) L.push('Travelers/dates: ' + f.trip);
    (full ? (ctx.lines || []) : shownLines(ctx)).forEach(function (l) { L.push('- ' + l); });
    if (f.note) L.push('Note / quote to check: ' + f.note);
    L.push('Consent to email: yes');
    return L.join('\n');
  }

  /* Turn a long form into at most 3 flip pages (About you / Your trip / Send it). */
  function pageForm(form) {
    if (form._pf) { return; } form._pf = 1;
    if (!document.getElementById('ff-css')) {
      var st = document.createElement('style'); st.id = 'ff-css';
      st.textContent = '.ff{background:var(--tint,#f3ebd3);border:3px solid var(--edge,#1b1f33);padding:8px;box-shadow:4px 4px 0 var(--shadow,rgba(0,0,0,.25))}.ff .fold-body{display:grid}.ff .pg{cursor:default}.ff-step{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:#A52A22;margin:0 0 6px}.ff .pg-nav{margin-top:16px}.ff-sum-h{font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;margin:0 0 6px}.ff-err{color:#b3261e;font:700 13px "IBM Plex Sans",sans-serif;margin:6px 0}.ff .pg .lf-h{margin-top:0}.ff .lf-go{margin:0}';
      document.head.appendChild(st);
    }
    var quiz = (ctxs[form.getAttribute('data-lf')] || {}).kind === 'quiz', N = quiz ? 2 : 3;
    /* quiz flow: the trip details were already answered in the quiz, so they stay in the form but out of sight, and the last page shows the quiz answers */
    var map = quiz ? { email: 0, name: 0, phone: 0, dest: 1, trip: 1, when: 1, whenFrom: 1, whenTo: 1, budget: 1, note: 1, ok: 1 } : { email: 0, name: 0, phone: 0, dest: 1, trip: 1, when: 1, whenFrom: 1, whenTo: 1, budget: 1, note: 2, ok: 2 }, groups = quiz ? [[], []] : [[], [], []], last = 0, go = null;
    var hideNames = { dest: 1, trip: 1, when: 1, whenFrom: 1, whenTo: 1, budget: 1 };
    var nameOf = function (el) {
      var n = el.getAttribute && el.getAttribute('name'); if (n) { return n; }
      var c = el.querySelector && el.querySelector('[name]'); if (c) { return c.getAttribute('name'); }
      if (el.tagName === 'LABEL' && el.htmlFor) { var t = form.querySelector('#' + el.htmlFor); return t && t.getAttribute('name'); }
      return '';
    };
    Array.prototype.slice.call(form.children).forEach(function (el) {
      var g;
      if (el.classList.contains('lf-go')) { go = el; return; }
      if (el.classList.contains('lf-err')) { g = N - 1; }
      else if (quiz && el.classList.contains('lf-ctxbox')) { g = 1; var sh = document.createElement('h4'); sh.className = 'ff-sum-h'; sh.textContent = 'Your quiz answers'; groups[1].push(sh); }
      else if (el.matches('h3.lf-h,p.lf-p,.lf-ctxbox')) { g = 0; }
      else { var nm = nameOf(el); g = (nm in map) ? map[nm] : last; if (quiz && nm && hideNames[nm]) { el.hidden = true; } else if (quiz && el.tagName === 'LABEL' && el.htmlFor && hideNames[(function () { var t = form.querySelector('#' + el.htmlFor); return t ? t.getAttribute('name') : ''; })()]) { el.hidden = true; } }
      last = g; groups[g].push(el);
    });
    var titles = quiz ? ['About you', 'Your mission'] : ['About you', 'Your trip', 'Send it'], body = document.createElement('div'), wrap = document.createElement('div'), pages = [], cur = 0;
    wrap.className = 'fold ff open'; body.className = 'fold-body';
    groups.forEach(function (g, i) {
      var pg = document.createElement('section'); pg.className = 'pg dos-paper ff-pg'; pg.setAttribute('aria-label', 'Page ' + (i + 1) + ' of ' + N + ': ' + titles[i]);
      var step = document.createElement('p'); step.className = 'ff-step'; step.textContent = 'Page ' + (i + 1) + ' of ' + N + ': ' + titles[i]; pg.appendChild(step);
      g.forEach(function (el) { pg.appendChild(el); });
      var er = document.createElement('p'); er.className = 'ff-err'; er.hidden = true; er.setAttribute('role', 'alert'); pg.appendChild(er);
      var nav = document.createElement('div'); nav.className = 'pg-nav';
      var back = document.createElement('button'); back.type = 'button'; back.className = 'pg-b'; back.textContent = '\u2039 Back'; back.disabled = i === 0; back.addEventListener('click', function () { show(cur - 1); });
      nav.appendChild(back);
      if (i < N - 1) { var nx = document.createElement('button'); nx.type = 'button'; nx.className = 'pg-b'; nx.textContent = 'Next \u203a'; nx.addEventListener('click', function () { next(); }); nav.appendChild(nx); }
      else if (go) { nav.appendChild(go); }
      pg.appendChild(nav); body.appendChild(pg); pages.push(pg);
    });
    function show(n) { cur = Math.max(0, Math.min(N - 1, n)); pages.forEach(function (p, i) { p.classList.toggle('flipped', i < cur); p.style.zIndex = i < cur ? i : N - i; p.inert = i !== cur; }); }
    function next() {
      if (cur === 0) {
        var em = form.querySelector('[name=email]'), er = pages[0].querySelector('.ff-err');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test((em && em.value || '').trim())) { er.textContent = 'Please enter a valid email address to continue.'; er.hidden = false; if (em) { em.focus(); } return; }
        er.hidden = true;
      }
      show(cur + 1);
    }
    wrap.appendChild(body); form.appendChild(wrap); show(0);
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && cur < N - 1 && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'submit') { e.preventDefault(); next(); } });
  }

  function ctx0(form) { return ctxs[form.getAttribute('data-lf')] || {}; }
  function wire(el) {
    (el || document).querySelectorAll('form.lf').forEach(function (form) {
      if (form._w) return; form._w = 1; if (!form.hasAttribute('data-nopage')) { pageForm(form); }
      var sc = SamClient.get(); ['email', 'name', 'phone'].forEach(function (k) { var e = form.querySelector('[name=' + k + ']'); if (e && !e.value && sc[k]) { e.value = sc[k]; } });
      form.addEventListener('input', function (ev) { var t = ev.target; if (t && t.name && /^(email|name|phone)$/.test(t.name)) { var o = {}; o[t.name] = t.value; if (t.name !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.value.trim())) { SamClient.set(o); } } });
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var d = {}; new FormData(form).forEach(function (v, k) { d[k] = String(v).trim(); });
        var err = form.querySelector('.lf-err'), a = A();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email || '')) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; form.querySelector('[name=email]').focus(); return; }
        if (!d.ok && ctx0(form).kind !== 'direct') { err.textContent = 'Please tick the box so we may email you.'; err.hidden = false; return; }
        err.hidden = true;
        var ctx = ctxs[form.getAttribute('data-lf')] || {}, text = compile(ctx, d, false), fullText = compile(ctx, d, true);
        form.querySelector('.lf-go').disabled = true;
        var done = function (sent) {
          var mail = 'mailto:' + (a.email || '') + '?subject=' + encodeURIComponent(ctx.kind === 'direct' ? (d.subject || 'Message from the site') : 'Dossier: ' + (ctx.title || 'trip request')) + '&body=' + encodeURIComponent(text);
          form.innerHTML = '<div class="lf-ok" role="status"><p class="lf-stamp">' + (ctx.kind === 'direct' ? (sent ? 'MESSAGE SENT' : 'MESSAGE READY') : (sent ? 'DOSSIER TRANSMITTED' : 'DOSSIER COMPILED')) + '</p>' +
            (sent ? '<p>Your file is with ' + esc(a.hostAgency || 'the agency') + '. ' + esc(a.replyPromise || '') + '</p>'
                  : '<p><b>Preview mode: nothing has been sent yet.</b> On the live site this file goes straight to ' + esc(a.hostAgency || 'the agency') + '. For now you can copy it, or open it in your email app (this may not work on every device). Send it to <b>' + esc(a.email || '') + '</b>.</p>') +
            '<pre class="lf-pre" tabindex="0">' + esc(text) + '</pre>' +
            '<div class="lf-act"><button type="button" class="btn alt lf-copy">Copy dossier</button><a class="btn alt" href="' + esc(mail) + '">Open in email app</a></div>' +
            '<p class="fine">' + esc(a.emailFooter || '') + '</p></div>';
          var cp = form.querySelector('.lf-copy');
          cp.addEventListener('click', function () {
            var pre = form.querySelector('.lf-pre');
            var fb = function () { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Selected: press copy'; };
            try { navigator.clipboard.writeText(text).then(function () { cp.textContent = 'Copied'; }, fb); } catch (e) { fb(); }
          });
        };
        if (a.leadEndpoint) {
          try { fetch(a.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: d, context: ctx, dossier: fullText }) })
            .then(function (r) { done(r.ok); }, function () { done(false); }); } catch (e) { done(false); }
        } else { setTimeout(function () { done(false); }, 450); }
      });
    });
  }

  /* ---- deals ---- */
  function dealsFor(type, max, kind) {
    return (root.DEALS || []).filter(function (d) {
      var ok = kind === 'value' ? d.price < 3000 : kind === 'splurge' ? d.price >= 5000 : true;
      return ok && (!type || d.type === type);
    }).slice(0, max || 99);
  }
  function totalsLine(d) { var two = d.total2 || (/^\s*per person/i.test(d.per || '') ? d.price * 2 : d.price), four = d.total4 || d.price4; return '<p class="dl-tot"><b>Total for 2:</b> $' + Math.round(two).toLocaleString('en-US') + ' &nbsp;|&nbsp; <b>For 4:</b> ' + (four ? '$' + Math.round(four).toLocaleString('en-US') : 'confirm on the partner site') + '</p>'; }
  function dealCard(d, ask) {
    var splurge = d.price >= 5000;
    return '<article class="card deal ' + (splurge ? 'dl-g' : 'dl-r') + '"><div class="body"><div class="meta">' + (splurge ? 'SPLURGE PICK' : 'VALUE PICK') + (d.sample ? ' &nbsp;|&nbsp; SAMPLE' : '') + '</div>' +
      '<h3>' + esc(d.title) + '</h3>' + totalsLine(d) + '<p class="dl-hid"><b>Resort:</b> ' + red(6) + ' &nbsp; <b>Dates:</b> ' + red(5) + '</p><p class="dl-price">' + ppn(d) + ' <small>per person / night' + (perNote(d) ? ' (' + esc(perNote(d)) + ')' : '') + '</small></p><p>' + esc(d.blurb) + '</p><p class="fine" style="margin:0">Resort and dates are revealed in your quote.</p>' + (d.seen ? '<p class="fine" style="margin:4px 0 0">Price seen on ' + esc(d.seen) + '. It changes, so confirm before you book.</p>' : '') +
      '<div class="dl-act"><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener sponsored">Book now</a>' +
      (ask ? '<button type="button" class="btn alt dl-ask" data-deal="' + esc(d.id) + '">Email me this deal and a quote</button>' : '') + '</div></div></article>';
  }
  function metaLine() {
    var m = root.DEALS_META || {};
    if (!m.checkedISO) { return 'Prices shown are sample placeholders until real offers are added.'; }
    var days = Math.floor((Date.now() - new Date(m.checkedISO + 'T12:00:00').getTime()) / 864e5);
    return 'Picks are refreshed every week. Last updated ' + esc(m.asOf || m.checkedISO) + '. Prices were seen on partner sites that day and change, so confirm before you book.' + (days > 9 ? ' <b class="qt-stale" style="display:block;margin-top:6px">This list was last updated ' + days + ' days ago and may be out of date. Ask an agent for current prices.</b>' : '');
  }
  function dealsHTML(kind) {
    var splurge = kind === 'splurge', list = dealsFor(null, 99, kind), a = A();
    var head = splurge ? 'Splurge picks' : 'Value picks';
    var sub = splurge ? 'Big-moment trips from $625 per person per night (4 nights, two guests).' : 'Strong trips under $375 per person per night (4 nights, two guests).';
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>' + head + '</h1><p class="sub">' + sub + ' ' + metaLine() + '</p>' +
      '<div class="grid">' + list.map(function (d) { return dealCard(d, true); }).join('') + '</div>' +
      '<div id="deal-form" class="lf-wrap">' + formHTML({ kind: kind, title: head + ' page', lines: [] }, { intro: 'Tap “Email me this deal and a quote” on any card and it fills in below, or just send your email and we’ll match you.' }) + '</div>' +
      (root.DiscPit ? root.DiscPit() : '');
  }
  function mountDeals(el) {
    var fw = el.querySelector('#deal-form'); if (!fw) return;
    wire(el);
    el.querySelectorAll('.dl-ask').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = (root.DEALS || []).filter(function (x) { return x.id === b.getAttribute('data-deal'); })[0]; if (!d) return;
        var f = fw.querySelector('form'); if (!f) return;
        var c = ctxs[f.getAttribute('data-lf')], tag = d.sample ? ' [SAMPLE LISTING]' : '';
        c.show = ['Deal: ' + d.title + tag, 'Rate: ' + ppn(d) + ' per person per night', 'Resort and dates: revealed in your quote', 'Deal ID: ' + d.id];
        c.lines = ['Deal: ' + d.title + tag, 'Resort: ' + d.place, 'Rate: ' + ppn(d) + ' per person per night (trip total ' + money(d.price) + ' ' + (d.per || '') + ')', 'Deal ID: ' + d.id, 'Deal link: ' + d.url];
        refreshCtx(f);
        var ta = f.querySelector('textarea[name=note]'); if (ta && !ta.value) { ta.value = 'I am interested in: ' + d.title + ' (' + ppn(d) + ' per person per night).'; }
        fw.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var h = fw.querySelector('.lf-h'); if (h) h.textContent = 'Email me this deal and a quote.';
      });
    });
  }

  /* ---- dossier page ---- */
  var SIL = '<svg viewBox="0 0 120 150" class="dos-ph" role="img" aria-label="Agent photo: classified, left blank"><rect width="120" height="150" fill="#d9d2bd"/><circle cx="60" cy="58" r="24" fill="#b9b19a"/><path d="M12 150c0-34 22-52 48-52s48 18 48 52z" fill="#b9b19a"/></svg>';
  function agentHTML() {
    var a = A();
    var bk = backTarget();
    return '<a class="crumb" href="#' + bk[0] + '">&larr; ' + bk[1] + '</a><h1>Contact us</h1><p class="sub">Tell us the mission and your agent will take it from here.</p>' +
      '<section class="dos dos-contact"' + (root.QuoteQuiz ? ' data-closed' : '') + '>' + (root.QuoteQuiz ? root.QuoteQuiz.html('tab') + root.QuoteQuiz.cover() : '') + '<div class="dos-id"></div>' +
      '<div class="lf-wrap dos-form"' + (root.QuoteQuiz ? ' data-qq-plain hidden' : '') + '>' + formHTML({ kind: 'direct', title: 'Direct message' }, { direct: true }) + '</div></section>';
  }
  /* where the visitor came from, so Back returns to the flight screens instead of always going to Deployment */
  var lastFrom = null, lastTitle = '';
  window.addEventListener('hashchange', function (e) {
    var o = String(e.oldURL || '').split('#')[1] || ''; if (o === 'agent') { return; }
    var h = document.querySelector('main h1'); lastFrom = o; lastTitle = h ? h.textContent.replace(/\s+/g, ' ').replace(/\s*\d+\s*\/\s*\d+\s*$/, '').trim() : '';
  });
  function backTarget() {
    if (lastFrom === null) { return ['shop', 'Back to Travel Shop']; }
    /* the Book a Flight screen belongs to the flight desk, so Back goes to Flight Info */
    if (lastFrom === 'flight-book' || lastFrom === 'flights') { return ['flights', 'Back to Flight Info']; }
    return [lastFrom, 'Back to ' + (lastTitle || 'the last page')];
  }
  function html(k) { return k === 'agent' ? agentHTML() : dealsHTML(k); }
  function mount(k, el) { if (k === 'agent') { if (root.QuoteQuiz) { root.QuoteQuiz.mount(el); } wire(el); } else if (k === 'value' || k === 'splurge') mountDeals(el); }

  root.Leads = { monthList: monthList, windowText: windowText, refresh: refreshCtx, formHTML: formHTML, wire: wire, dealsFor: dealsFor, dealCard: dealCard, html: html, mount: mount, routes: ['agent', 'value', 'splurge'] };
})(typeof window !== 'undefined' ? window : globalThis);
