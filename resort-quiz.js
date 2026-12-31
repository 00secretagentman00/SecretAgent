/* Match quizzes (Sandals, cruise lines, hotel brands). One engine; each quiz is a data file:
   sandals-quiz-data.js, cruise-quiz-data.js, hotel-quiz-data.js  (all register into window.QUIZZES). */
(function (root) {
  'use strict';
  var Q = null, curRoute = '', st = { i: 0, ans: [], must: [], done: false }, host = null;
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function backLink() { return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a>'; }

  function profile() {
    var p = {};
    st.ans.forEach(function (ai, qi) { if (Q.questions[qi].must) { return; } var pts = Q.questions[qi].a[ai].pts; for (var k in pts) { p[k] = (p[k] || 0) + pts[k]; } });
    return p;
  }
  function miss(r) { return (st.must || []).filter(function (m) { return (r.f || []).indexOf(m) < 0; }); }
  function mustLabel(id) { var l = ((Q.mustHave || []).filter(function (x) { return x.id === id; })[0] || {}).label; return l || id; }
  function rank() {
    var p = profile();
    return Q.options.map(function (r) {
      var sc = 0; for (var k in p) { sc += p[k] * (r.s[k] || 0); }
      return { r: r, sc: sc, miss: miss(r) };
    }).sort(function (a, b) { return a.miss.length - b.miss.length || b.sc - a.sc || (a.r.name < b.r.name ? -1 : 1); });
  }
  function why(r) {
    var p = profile(), arr = [];
    for (var k in p) { if ((r.s[k] || 0) >= 2 && p[k] > 0 && Q.labels[k]) { arr.push([k, p[k] * r.s[k]]); } }
    arr.sort(function (a, b) { return b[1] - a[1]; });
    return arr.slice(0, 3).map(function (a) { return Q.labels[a[0]]; });
  }
  function linkBtn(r, label) {
    if (r.routes) { return r.routes.map(function (x, i) { var ext = /^https?:/i.test(x[1]); return '<a class="btn' + (i ? ' alt' : '') + '" href="' + esc(x[1]) + '"' + (ext ? ' target="_blank" rel="noopener sponsored"' : '') + '>' + esc(x[0]) + '</a>'; }).join(' '); }
    if (r.agent) { return '<a class="btn" href="#agent">Ask an agent to arrange this</a>'; }
    var show = r.verified || (root.TRAVEL_SITE_DATA && root.TRAVEL_SITE_DATA.previewMode === true);
    if (!show) { return '<span class="sq-soon"><b>Booking link coming soon.</b> </span><a class="btn" href="#agent">Ask an agent to book it</a>'; }
    return '<a class="btn" href="' + esc(r.url) + '" target="_blank" rel="noopener sponsored">' + esc(label) + '</a>';
  }

  /* Crawlable guide under the Sandals quiz: every resort, what Sandals' own pages confirm, and plain-language answers to what people search. Built from the quiz data, so it never disagrees with the quiz. */
  function guideData(route) {
    var Z = root.QUIZZES && root.QUIZZES[route]; if (!Z || !Z.mustHave) { return null; }
    var lab = function (id) { return ((Z.mustHave.filter(function (m) { return m.id === id; })[0]) || {}).label || id; };
    var names = function (id) { return Z.options.filter(function (o) { return (o.f || []).indexOf(id) > -1; }).map(function (o) { return o.name; }); };
    var join = function (a) { return a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ', and ' + a[a.length - 1]; };
    var faq = [
      ['Which Sandals resort is best for me?', 'It depends on your style, budget and must-haves. Take the free quiz above: ten short questions plus a must-have checklist, and it ranks all ' + Z.options.length + ' Sandals resorts for you. Every Sandals resort is adults-only and all-inclusive.'],
      ['Which Sandals resorts have sushi?', 'Sandals\u2019 own resort pages list sushi at ' + join(names('sushi')) + '.'],
      ['Which Sandals resorts have bicycles?', 'Sandals\u2019 own pages and blog mention bicycles to ride around the resort at ' + join(names('bikes')) + '. Ask an agent to confirm availability before you book.'],
      ['Which Sandals resorts have swim-up rooms?', 'Swim-up rooms are listed at ' + join(names('swimup')) + '.'],
      ['Which Sandals resorts have overwater bungalows?', 'Overwater bungalows are listed at ' + join(names('overwater')) + '.'],
      ['Which Sandals resorts have golf?', 'Sandals lists golf included, either on site or with free green fees and a ride to a nearby course, at ' + join(names('golf')) + '.'],
      ['Which Sandals resorts let you visit a sister resort?', 'Stay at one, play at both: ' + join(names('sister')) + '. Sandals runs free rides between paired resorts.'],
      ['Which Sandals resorts have private-pool suites?', 'Suites with private pools are listed at ' + join(names('privpool')) + '.']
    ].filter(function (f) { return !/ at \.$| at ' \.$/.test(f[1]); });
    return { Z: Z, faq: faq, lab: lab };
  }
  function guideHTML(route) {
    var g = guideData(route); if (!g) { return ''; }
    var rows = g.Z.options.map(function (o) { return '<tr><th scope="row"><a href="' + esc(o.url) + '" target="_blank" rel="noopener sponsored">' + esc(o.name) + '</a></th><td>' + esc(o.place) + '</td><td>' + esc((o.f || []).map(g.lab).join(', ') || 'Ask an agent') + '</td></tr>'; }).join('');
    return '<section class="sq-guide" style="margin-top:34px"><h2>Every Sandals resort, compared</h2><p>Sandals has ' + g.Z.options.length + ' adults-only, all-inclusive resorts. This list shows what Sandals\u2019 own resort pages confirm for each one. If a feature is not listed, ask an agent to check before you book.</p>' +
      '<div style="overflow-x:auto"><table class="sq-gt" style="border-collapse:collapse;width:100%;font-size:14px"><thead><tr><th scope="col" style="text-align:left">Resort</th><th scope="col" style="text-align:left">Where</th><th scope="col" style="text-align:left">On Sandals\u2019 own pages</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<h2 style="margin-top:28px">Which Sandals resort questions, answered</h2>' + g.faq.map(function (f) { return '<h3>' + esc(f[0]) + '</h3><p>' + esc(f[1]) + '</p>'; }).join('') + '</section>';
  }
  function html(route) {
    Q = root.QUIZZES && root.QUIZZES[route]; curRoute = route;
    if (!Q) { return '<h1>Quiz</h1><p class="sub">Coming soon.</p>'; }
    return backLink() + '<h1>' + esc(Q.heading) + '</h1><p class="sub">' + esc(Q.intro) + '</p><div id="sq" class="sq"></div>' + guideHTML(route);
  }
  function draw() {
    if (!host) { return; }
    var n = Q.questions.length;
    if (st.done) { return drawResult(); }
    var q = Q.questions[st.i];
    if (q.must) { return drawMust(q, n); }
    host.innerHTML = '<div class="sq-card"><p class="sq-prog" role="status">Question ' + (st.i + 1) + ' of ' + n + '</p>' +
      '<div class="sq-bar" aria-hidden="true"><i style="width:' + Math.round(st.i / n * 100) + '%"></i></div>' +
      '<h2 id="sq-q">' + esc(q.q) + '</h2><div class="sq-opts" role="group" aria-labelledby="sq-q">' +
      q.a.map(function (a, i) { return '<button type="button" class="sq-opt' + (st.ans[st.i] === i ? ' sel' : '') + '" data-a="' + i + '">' + esc(a.t) + '</button>'; }).join('') +
      '</div><div class="sq-nav">' + (st.i ? '<button type="button" class="rx-mini" id="sq-back">Back</button>' : '') + '</div></div>';
    host.querySelectorAll('.sq-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        st.ans[st.i] = +b.getAttribute('data-a');
        if (st.i < n - 1) { st.i++; } else { st.done = true; }
        draw(); root.scrollTo(0, 0);
      });
    });
    var bk = host.querySelector('#sq-back'); if (bk) { bk.addEventListener('click', function () { st.i--; draw(); }); }
  }
  function drawMust(q, n) {
    host.innerHTML = '<div class="sq-card"><p class="sq-prog" role="status">Question ' + (st.i + 1) + ' of ' + n + '</p><div class="sq-bar" aria-hidden="true"><i style="width:' + Math.round(st.i / n * 100) + '%"></i></div>' +
      '<h2 id="sq-q">' + esc(q.q) + '</h2><div class="sq-opts" role="group" aria-labelledby="sq-q">' +
      Q.mustHave.map(function (m) { var on = st.must.indexOf(m.id) > -1; return '<button type="button" class="sq-opt' + (on ? ' sel' : '') + '" data-m="' + esc(m.id) + '" aria-pressed="' + on + '">' + (on ? '&#10003; ' : '') + esc(m.label) + '</button>'; }).join('') +
      '</div><p class="fine">' + esc(Q.mustNote || '') + '</p><div class="sq-nav"><button type="button" class="rx-mini" id="sq-back">Back</button> <button type="button" class="btn" id="sq-go">' + (st.must.length ? 'See my match' : 'Nothing is a must. See my match') + '</button></div></div>';
    host.querySelectorAll('[data-m]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-m'), i = st.must.indexOf(id); if (i > -1) { st.must.splice(i, 1); } else { st.must.push(id); } drawMust(q, n); }); });
    host.querySelector('#sq-back').addEventListener('click', function () { st.i--; draw(); });
    host.querySelector('#sq-go').addEventListener('click', function () { st.ans[st.i] = 0; st.done = true; draw(); root.scrollTo(0, 0); });
  }
  var DEAL_TYPE = { sandalsquiz: 'sandals', cruisequiz: 'cruise', hotelquiz: 'hotel', rentalquiz: 'rental' };
  /* Deals carry fits:[trait,...] using the quiz's own trait names. A deal is shown only if it fits traits this client actually scored on. */
  function matchedDeals() {
    if (!root.Leads || !DEAL_TYPE[curRoute]) { return []; }
    var p = profile();
    return root.Leads.dealsFor(DEAL_TYPE[curRoute], 99).map(function (d) {
      var sc = 0, hit = [];
      (d.fits || []).forEach(function (k) { if (p[k] > 0) { sc += p[k]; if (Q.labels && Q.labels[k]) { hit.push(Q.labels[k]); } } });
      return { d: d, sc: sc, hit: hit };
    }).filter(function (x) { return x.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3);
  }
  function dealsBlock() {
    if (!root.Leads) { return ''; }
    var m = matchedDeals();
    if (!m.length) {
      return '<h3>Matching deals</h3><p class="fine">No current deal fits your answers closely. Ask an agent and we will look for one. <a href="#value">See all Value picks</a> or <a href="#splurge">Splurge picks</a>.</p>';
    }
    return '<h3>Matching deals</h3><div class="sq-deals">' + m.map(function (x) { return root.Leads.dealCard(x.d, false) + '<p class="fine" style="margin:-6px 0 10px">Fits your answers: ' + esc(x.hit.join(', ')) + '.</p>'; }).join('') + '</div>' +
      '<p class="fine">' + (m.some(function (x) { return x.d.sample; }) ? 'Deals shown are sample placeholders until real offers are added. ' : '') + '<a href="#value">See all Value picks</a> or <a href="#splurge">Splurge picks</a>.</p>';
  }
  function leadCtx(top, more) {
    var lines = ['Quiz: ' + Q.heading, 'Best match: ' + top.name + ' (' + top.place + ')', 'Also considered: ' + more.map(function (m) { return m.r.name; }).join(', ')];
    st.ans.forEach(function (ai, qi) { if (Q.questions[qi].must) { return; } lines.push(Q.questions[qi].q + ' ' + Q.questions[qi].a[ai].t); });
    if (st.must && st.must.length) { lines.push('Must-haves: ' + st.must.map(mustLabel).join(', ')); }
    var d = matchedDeals().map(function (m) { return m.d; });
    d.forEach(function (x) { lines.push('Deal shown: ' + x.title + ' ' + x.price + (x.sample ? ' [SAMPLE]' : '')); });
    return { kind: 'quiz', title: Q.heading + ': ' + top.name, lines: lines };
  }
  function costHTML(r, full) {
    var c = r.cost; if (!c) { return ''; }
    var fm = function (n) { return '$' + n.toLocaleString('en-US'); };
    var rng = function (lo, hi) { return lo === hi ? 'about ' + fm(lo) : fm(lo) + ' to ' + fm(hi); };
    var unit = Q.costUnit || 'a night', src = Q.costSrc || 'BNB Calc';
    if (c.tbc) {
      return full ? '<div class="sq-budget"><h3>What to expect to spend</h3><p>Price to confirm. We have no verified published figure for this one yet, so ask an agent to price it for your dates.</p></div>'
                  : '<em class="sq-cost">Price to confirm. Ask an agent.</em>';
    }
    if (!full) { return '<em class="sq-cost">Typical: ' + rng(c.lo, c.hi) + ' ' + unit + '</em>'; }
    var wk = c.week || { lo: c.lo * 7, hi: c.hi * 7 };
    return '<div class="sq-budget"><h3>What to expect to spend</h3><p class="sq-bud-r"><b>' + rng(c.lo, c.hi) + '</b> ' + unit + '</p><p>' + (Q.costWeekLabel ? 'For a ' + esc(Q.costWeekLabel) : 'For a week (7 nights)') + ' that is ' + (wk.lo === wk.hi ? 'about' : 'roughly') + ' <b>' + rng(wk.lo, wk.hi) + '</b>' + (Q.costUnit ? '' : ' before cleaning fees and taxes') + '.</p>' +
      (c.markets ? '<ul>' + c.markets.map(function (m) { return '<li>' + esc(m.m) + ': ' + (m.hi !== m.lo ? fm(m.lo) + ' to ' + fm(m.hi) : fm(m.lo)) + (m.url ? ' (<a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(src) + '</a>)' : '') + '</li>'; }).join('') + '</ul>'
                  : (Q.costUrl ? '<p class="fine">Source: <a href="' + esc(Q.costUrl) + '" target="_blank" rel="noopener">' + esc(src) + '</a></p>' : '')) +
      '<p class="fine">' + esc(Q.costNote || '') + ' Not sure what to spend? Ask an agent to price it.</p></div>';
  }
  function drawResult() {
    var rk = rank(), top = rk[0].r, more = rk.slice(1, 3), w = why(top), tm = rk[0].miss;
    function mustBlock(r, m) { if (!st.must.length) { return ''; } var ok = st.must.filter(function (x) { return m.indexOf(x) < 0; }); return '<p class="sq-why"><b>' + (m.length ? 'Has:' : 'Has everything you asked for:') + '</b> ' + (ok.length ? esc(ok.map(mustLabel).join(', ')) : 'none of your must-haves') + '.' + (m.length ? ' <b>Does not have:</b> ' + esc(m.map(mustLabel).join(', ')) + '.' : '') + '</p>'; }
    var warn = (st.must.length && tm.length) ? '<p class="fine"><b>Heads up:</b> no ' + esc(Q.noun) + ' has everything you picked, so this is the closest match. An agent can suggest ways to get what you want.</p>' : '';
    host.innerHTML = '<section class="sq-res" aria-live="polite"><p class="sq-prog">Your best match</p><h2>' + esc(top.name) + '</h2><p class="sq-place">' + esc(top.place) + '</p>' +
      '<p>' + esc(top.blurb) + '</p>' + (w.length ? '<p class="sq-why"><b>Why it fits you:</b> ' + esc(w.join(', ')) + '.</p>' : '') + mustBlock(top, tm) + warn +
      costHTML(top, true) + '<div class="sq-act">' + linkBtn(top, 'Book now: ' + top.name) + '<button type="button" class="btn alt" id="sq-quote">Email me this plan and a quote.</button></div>' +
      '<h3>Also worth a look</h3><ul class="sq-more">' + more.map(function (m) {
        var ww = why(m.r);
        return '<li><b>' + esc(m.r.name) + '</b><small>' + esc(m.r.place) + '</small><span>' + esc(m.r.blurb) + '</span>' + (ww.length ? '<em>Fits: ' + esc(ww.join(', ')) + '</em>' : '') + (st.must.length ? '<em>' + (m.miss.length ? 'Does not have: ' + esc(m.miss.map(mustLabel).join(', ')) : 'Has all your must-haves') + '</em>' : '') + costHTML(m.r, false) + linkBtn(m.r, 'Ask about this ' + Q.noun) + '</li>';
      }).join('') + '</ul>' +
      '<p class="fine">' + esc(Q.disclaimer) + '</p>' + (root.DiscPit ? root.DiscPit() : '') +
      (Q.afterHTML ? Q.afterHTML(top) : '') + dealsBlock() + '<div id="sq-lead" class="lf-wrap">' + (root.Leads ? root.Leads.formHTML(leadCtx(top, more), { intro: 'Get your match, similar deals and a quote in your inbox.' }) : '') + '</div>' +
      '<div class="sq-act"><button type="button" class="btn alt" id="sq-retake">Retake the quiz</button><a class="btn alt" href="#shop">Back to Travel Shop</a></div></section>';
    if (root.Leads) { root.Leads.wire(host); }
    var qb = host.querySelector('#sq-quote'), ld = host.querySelector('#sq-lead');
    if (qb && ld) { qb.addEventListener('click', function () { ld.scrollIntoView({ behavior: 'smooth', block: 'center' }); var em = ld.querySelector('input[name=email]'); if (em) { em.focus({ preventScroll: true }); } }); }
    host.querySelector('#sq-retake').addEventListener('click', function () { st = { i: 0, ans: [], must: [], done: false }; draw(); root.scrollTo(0, 0); });
  }
  function mount(k, arg, el) {
    host = null;
    Q = root.QUIZZES && root.QUIZZES[k]; curRoute = k; if (!Q) { return; }
    st = { i: 0, ans: [], must: [], done: false };
    host = el.querySelector('#sq'); draw();
  }
  root.MatchQuiz = { guide: guideData, html: html, mount: mount, routes: function () { return Object.keys(root.QUIZZES || {}); },
    _debug: { rank: function (route, ans) { Q = root.QUIZZES[route]; st = { i: 0, ans: ans, done: true }; return rank().map(function (x) { return x.r.id + ':' + x.sc; }); } } };
})(typeof window !== 'undefined' ? window : globalThis);
