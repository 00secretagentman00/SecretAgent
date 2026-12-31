/* SITE SEARCH: offline keyword search, tag pages, month archive pages and the publish checklist for the Journal and News.
   Everything is built in the browser from the site's own data (Folders.entries() for journal entries, NEWS_DATA.stories + NEWS_ARCHIVE for news), so a new entry is
   searchable, tagged and archived the moment it is added to the data. Nothing is fetched: it works offline.
   Routes (added in index.html): #tag-<slug>  #archive-<yyyy>-<mm>  #publish-check (unlisted, noindex). */
(function (root) {
  'use strict';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var CSS = '.ss{margin:14px 0 18px;padding:12px 14px;border:2px solid #1b1f33;background:#fbf8ef;max-width:820px}.ss-l{display:block;font:700 13px "IBM Plex Mono",monospace;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}' +
    '.ss-r{display:flex;gap:8px;flex-wrap:wrap}.ss-r input{flex:1 1 220px;min-width:0;padding:10px 12px;font:16px/1.2 Inter,system-ui,sans-serif;border:2px solid #1b1f33;background:#fff;color:#1b1f33}.ss-r input:focus{outline:3px solid #2a6df4}' +
    '.ss-sc{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0 0}.ss-sc button,.ss-clear{font:700 12px "IBM Plex Mono",monospace;padding:6px 10px;border:2px solid #1b1f33;background:#fff;color:#1b1f33;cursor:pointer}.ss-sc button[aria-pressed=true]{background:#1b1f33;color:#ffd34a}' +
    '.ss-n{margin:8px 0 0;font:13px/1.4 "IBM Plex Mono",monospace;color:#5b6074}.ss-out{display:grid;gap:10px;margin-top:10px}' +
    '.ss-c{padding:10px 12px;border:2px solid #1b1f33;background:#fff}.ss-c h3{margin:4px 0;font-size:18px;line-height:1.25}.ss-c p{margin:4px 0;font-size:14px;line-height:1.45}.ss-c mark{background:#ffd34a;color:#1b1f33;padding:0 1px}' +
    '.ss-m{font:12px/1.4 "IBM Plex Mono",monospace;color:#5b6074;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ss-k{background:#1b1f33;color:#ffd34a;padding:1px 6px;font-weight:700}' +
    '.ss-chip{display:inline-block;padding:2px 8px;border:1.5px solid #1b1f33;border-radius:99px;background:#f3ebd3;color:#1b1f33;font:700 12px "IBM Plex Mono",monospace;text-decoration:none}.ss-chip:hover,.ss-chip:focus-visible{background:#ffd34a}' +
    '.ss-b{margin-top:10px;font:13px/1.9 "IBM Plex Mono",monospace}.ss-b b{margin-right:6px}.ss-act{font-weight:700;color:#a52a22;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;font-size:14px}' +
    '.sp{max-width:820px}.sp .crumb{display:inline-block;margin-bottom:8px}.ck{width:100%;border-collapse:collapse;font-size:13px;margin:10px 0}.ck th,.ck td{border:1px solid #b8b09a;padding:5px 7px;text-align:left;vertical-align:top}.ck .ok{color:#1d6b32;font-weight:700}.ck .no{color:#b3140f;font-weight:700}.ck-w{overflow-x:auto}.ck-s{padding:8px 12px;border:2px solid #1b1f33;font-weight:700;margin:10px 0}.ck-s.good{background:#d8f2d0}.ck-s.bad{background:#ffd9d4}';
  function css() { if (document.getElementById('ss-css')) { return; } var s = document.createElement('style'); s.id = 'ss-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function slug(t) { return String(t || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function red(t) { try { return root.NewsSafe ? root.NewsSafe.plain(t, '[hidden]') : t; } catch (e) { return t; } }
  var YEAR = 2026, MONTH_NOW = 10;
  function ym(date) {
    var m = String(date || '').match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?/); if (!m) { return null; }
    var mi = MON.indexOf(m[1].charAt(0).toUpperCase() + m[1].slice(1, 3).toLowerCase()); if (mi < 0) { return null; }
    var y = m[3] ? +m[3] : (mi > MONTH_NOW ? YEAR - 1 : YEAR); return { y: y, m: mi, day: +m[2], key: y + '-' + (mi < 9 ? '0' : '') + (mi + 1) };
  }
  var cache = null;
  function build() {
    if (cache) { return cache; }
    try { var a = String((root.NEWS_DATA && root.NEWS_DATA.asOf) || '').match(/([A-Za-z]{3})[a-z]*\s+\d+,\s*(\d{4})/); if (a) { YEAR = +a[2]; MONTH_NOW = MON.indexOf(a[1]); } } catch (e) { }
    var recs = [], seen = {};
    function add(r) { r.d = ym(r.date); r.tagSlug = slug(r.tag); r.rtitle = red(r.title); r.rtext = red(r.text); r.words = { t: words(r.rtitle), g: words(r.tag), x: words(r.rtext + ' ' + (r.source || '')) }; recs.push(r); }
    try { (root.Folders && Folders.entries ? Folders.entries() : []).forEach(function (e) { add({ id: 'j-' + e.k, kind: 'journal', tag: e.tab, title: e.title, date: e.date, text: (e.paras || []).join(' '), url: '#blog' }); }); } catch (e) { }
    var N = root.NEWS_DATA || {}; (N.stories || []).concat(root.NEWS_ARCHIVE || []).forEach(function (s) { var key = s.url || s.title; if (seen[key]) { return; } seen[key] = 1; add({ id: 'n-' + slug(key).slice(-60), kind: 'news', tag: s.topic || 'News', title: s.title, date: s.date, text: s.summary || '', source: s.source || '', url: s.url, image: s.image, imageAlt: s.imageAlt }); });
    cache = recs; return recs;
  }
  function words(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9À-ɏ]+/g, ' ').trim().split(' ').filter(Boolean); }
  function has(arr, tok) { for (var i = 0; i < arr.length; i++) { if (arr[i].indexOf(tok) === 0) { return true; } } return false; }
  function count(arr, tok) { var n = 0; for (var i = 0; i < arr.length; i++) { if (arr[i].indexOf(tok) === 0) { n++; } } return n; }
  function find(q, scope) {
    var toks = words(q); if (!toks.length) { return []; } var out = [];
    build().forEach(function (r) {
      if (scope && scope !== 'all' && r.kind !== scope) { return; } var sc = 0;
      for (var i = 0; i < toks.length; i++) { var t = toks[i], a = has(r.words.t, t), b = has(r.words.g, t), c = count(r.words.x, t); if (!a && !b && !c) { return; } sc += (a ? 6 : 0) + (b ? 4 : 0) + Math.min(c, 5); }
      out.push({ r: r, s: sc });
    });
    out.sort(function (x, y) { return y.s - x.s || stamp(y.r) - stamp(x.r); }); return out.map(function (o) { return o.r; });
  }
  function stamp(r) { return r.d ? r.d.y * 400 + r.d.m * 32 + r.d.day : 0; }
  function mark(text, toks) {
    var h = esc(text); toks.forEach(function (t) { if (t.length < 2) { return; } h = h.replace(new RegExp('(\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\wÀ-ɏ]*)', 'gi'), '<mark>$1</mark>'); }); return h;
  }
  function snippet(r, toks) {
    var t = r.rtext || '', i = -1; for (var k = 0; k < toks.length && i < 0; k++) { i = t.toLowerCase().indexOf(toks[k]); }
    var s = i > 80 ? t.slice(i - 60, i + 180) : t.slice(0, 220); if (i > 80) { s = '...' + s.replace(/^\S*\s/, ''); } if (s.length < t.length && !/\.$/.test(s)) { s += '...'; } return s;
  }
  function chips(r) { var tg = '<a class="ss-chip" href="#tag-' + r.tagSlug + '">' + esc(r.tag) + '</a>', mo = r.d ? '<a class="ss-chip" href="#archive-' + r.d.key + '">' + MONL[r.d.m].slice(0, 3) + ' ' + r.d.y + '</a>' : ''; return tg + ' ' + mo; }
  function card(r, toks) {
    toks = toks || []; var act = r.kind === 'journal' ? '<button type="button" class="ss-act ss-open" data-title="' + esc(r.title) + '">Open in the Journal</button>' : (r.url ? '<a class="ss-act" href="' + esc(r.url) + '" target="_blank" rel="noopener">Read the original' + (r.source ? ' (' + esc(r.source) + ')' : '') + ' &#8599;</a>' : '');
    return '<article class="ss-c"><div class="ss-m"><span class="ss-k">' + (r.kind === 'journal' ? 'Journal' : 'News') + '</span><span>' + esc(r.date || '') + '</span>' + chips(r) + '</div><h3>' + mark(r.rtitle, toks) + '</h3><p>' + (toks.length ? mark(snippet(r, toks), toks) : esc(r.rtext.length > 260 ? r.rtext.slice(0, 257) + '...' : r.rtext)) + '</p>' + act + '</article>';
  }
  function allTags() { var m = {}; build().forEach(function (r) { var k = r.tagSlug; (m[k] = m[k] || { tag: r.tag, n: 0 }).n++; }); return Object.keys(m).sort().map(function (k) { return { slug: k, tag: m[k].tag, n: m[k].n }; }); }
  function allMonths() { var m = {}; build().forEach(function (r) { if (r.d) { (m[r.d.key] = m[r.d.key] || { y: r.d.y, m: r.d.m, n: 0 }).n++; } }); return Object.keys(m).sort().reverse().map(function (k) { return { key: k, y: m[k].y, m: m[k].m, n: m[k].n }; }); }
  function browse() {
    return '<div class="ss-b"><div><b>Browse by tag:</b>' + allTags().map(function (t) { return '<a class="ss-chip" href="#tag-' + t.slug + '">' + esc(t.tag) + ' (' + t.n + ')</a>'; }).join(' ') + '</div><div><b>Browse by month:</b>' + allMonths().map(function (m) { return '<a class="ss-chip" href="#archive-' + m.key + '">' + MONL[m.m] + ' ' + m.y + ' (' + m.n + ')</a>'; }).join(' ') + '</div></div>';
  }
  function tagPage(arg) {
    css(); var recs = build().filter(function (r) { return r.tagSlug === arg; }).sort(function (a, b) { return stamp(b) - stamp(a); }), name = recs.length ? recs[0].tag : arg;
    return '<section class="sp"><a class="crumb" href="#news">&larr; Back to News</a> <a class="crumb" href="#blog">Journal</a><h1>Tag: ' + esc(name) + '</h1><p class="sub">' + recs.length + ' ' + (recs.length === 1 ? 'entry' : 'entries') + ' tagged ' + esc(name) + ', newest first.</p><div class="ss-out">' + (recs.map(function (r) { return card(r); }).join('') || '<p>No entries have this tag yet.</p>') + '</div>' + browse() + '</section>';
  }
  function archivePage(arg) {
    css(); var recs = build().filter(function (r) { return r.d && r.d.key === arg; }).sort(function (a, b) { return stamp(b) - stamp(a); }), p = arg.split('-'), label = MONL[(+p[1] || 1) - 1] + ' ' + p[0];
    return '<section class="sp"><a class="crumb" href="#news">&larr; Back to News</a> <a class="crumb" href="#blog">Journal</a><h1>Archive: ' + esc(label) + '</h1><p class="sub">' + recs.length + ' ' + (recs.length === 1 ? 'entry' : 'entries') + ' from ' + esc(label) + ', newest first.</p><div class="ss-out">' + (recs.map(function (r) { return card(r); }).join('') || '<p>Nothing was published this month.</p>') + '</div>' + browse() + '</section>';
  }
  /* ---- publish checklist: every entry is checked against the real search index and the real tag and month pages ---- */
  function checks() {
    var recs = build(), titles = {}; recs.forEach(function (r) { var k = r.title.toLowerCase(); titles[k] = (titles[k] || 0) + 1; });
    var tagHTML = {}, monHTML = {};
    return recs.map(function (r) {
      var th = tagHTML[r.tagSlug] || (tagHTML[r.tagSlug] = tagPage(r.tagSlug)), mh = r.d ? (monHTML[r.d.key] || (monHTML[r.d.key] = archivePage(r.d.key))) : '';
      var hit = find(r.rtitle, 'all').some(function (x) { return x.id === r.id; });
      var items = [
        ['Title is clear and 15+ characters', r.title.length >= 15], ['Date has a month and day', !!r.d], ['Has a tag', !!r.tag],
        ['Text or summary is 80+ characters', r.text.length >= 80], ['Title is unique', titles[r.title.toLowerCase()] === 1],
        ['Findable by keyword search', hit], ['Listed on its tag page', th.indexOf(esc(r.rtitle)) > -1], ['Listed on its month archive page', !!mh && mh.indexOf(esc(r.rtitle)) > -1]
      ];
      if (r.kind === 'news') { items.push(['Source name given', !!r.source], ['Link to the original is https', /^https:\/\//.test(r.url || '')]); if (r.image) { items.push(['Image has alt text', !!r.imageAlt]); } }
      return { r: r, items: items, ok: items.every(function (i) { return i[1]; }) };
    });
  }
  function seoBlock() {
    var P = root.PageSEO; if (!P) { return ''; }
    var au = P.audit(), bad = au.filter(function (r) { return r.issues.length; }), auto = Object.keys(P.AUTO || {});
    return '<h2 style="margin-top:26px">Placeholders to remove before launch</h2><ul>' + (P.LAUNCH || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><h2 style="margin-top:26px">SEO to-do before launch</h2><ul>' + P.TODO.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<h3>Page SEO audit</h3><p class="sub">' + au.length + ' pages have hand-written titles and descriptions. ' + (bad.length ? bad.length + ' need attention: ' + bad.map(function (r) { return esc(r.route) + ' (' + esc(r.issues.join(', ')) + ')'; }).join('; ') + '.' : 'None have length or duplicate problems.') + '</p>' +
      '<h3>Auto SEO</h3><p class="sub">' + (auto.length ? 'These pages used a title and description read from the page. Write real ones: ' + auto.map(esc).join(', ') + '. (Pages appear here after you visit them this session.)' : 'No page has needed auto SEO yet this session. Visit pages to fill this list.') + '</p>';
  }
  function checklistPage() {
    css(); var res = checks(), bad = res.filter(function (x) { return !x.ok; });
    return '<section class="sp"><a class="crumb" href="#about">&larr; Back</a><h1>Publish checklist</h1><p class="sub">Every Journal entry and news story is checked against the real search index and the real tag and month archive pages. New entries appear here automatically.</p>' +
      '<div class="ck-s ' + (bad.length ? 'bad' : 'good') + '">' + (bad.length ? bad.length + ' of ' + res.length + ' entries need attention.' : 'All ' + res.length + ' entries pass: indexed, tagged and archived.') + '</div>' +
      '<div class="ck-w"><table class="ck"><thead><tr><th>Entry</th><th>Result</th><th>Failed checks</th></tr></thead><tbody>' + res.map(function (x) { var f = x.items.filter(function (i) { return !i[1]; }).map(function (i) { return esc(i[0]); }); return '<tr><td>' + esc(x.r.kind === 'journal' ? 'Journal' : 'News') + ': ' + esc(x.r.rtitle) + '<br><small>' + esc(x.r.date || '') + ' | ' + esc(x.r.tag) + '</small></td><td class="' + (x.ok ? 'ok' : 'no') + '">' + (x.ok ? 'Ready' : 'Fix') + '</td><td>' + (f.join('; ') || '&mdash;') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      seoBlock() +
      '<p class="sub">Still done by hand: add a real photo with alt text and the SEO page title for any new section, and check that affiliate links are real.</p></section>';
  }
  /* ---- the search box on Journal and News ---- */
  var pend = null;
  function mount(k, arg, main) {
    try { if (root.PageSEO && PageSEO.NOINDEX) { PageSEO.NOINDEX['publish-check'] = 1; } } catch (e) { }
    if (k === 'blog' && pend) { var t = pend; pend = null; setTimeout(function () { openJ(t); }, 60); }
    if ((k !== 'blog' && k !== 'news' && k !== 'book-now') || !main || main.querySelector('.ss')) { return; }
    css(); var anchor = main.querySelector('.sub') || main.querySelector('h1'); if (!anchor) { return; }
    var box = document.createElement('section'); box.className = 'ss'; box.setAttribute('role', 'search');
    box.innerHTML = '<label class="ss-l" for="ss-q">Search past articles</label><div class="ss-r"><input id="ss-q" type="search" placeholder="Try: Jamaica, airfare, cruise, tower" autocomplete="off" spellcheck="false"><button type="button" class="ss-clear" hidden>Clear</button></div>' +
      '<div class="ss-sc" role="group" aria-label="Where to search"><button type="button" data-s="journal">Journal</button><button type="button" data-s="news">News</button><button type="button" data-s="all">Both</button></div><p class="ss-n" role="status" aria-live="polite"></p><div class="ss-out"></div>' + browse();
    anchor.insertAdjacentElement('afterend', box);
    var scope = k === 'blog' ? 'journal' : (k === 'news' ? 'news' : 'all'), inp = box.querySelector('input'), out = box.querySelector('.ss-out'), note = box.querySelector('.ss-n'), clr = box.querySelector('.ss-clear');
    function paintScope() { box.querySelectorAll('.ss-sc button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-s') === scope ? 'true' : 'false'); }); }
    function run() {
      var q = inp.value.trim(); clr.hidden = !q; paintScope();
      if (!q) { out.innerHTML = ''; note.textContent = 'Search works offline. ' + build().length + ' entries are searchable.'; return; }
      var toks = words(q), res = find(q, scope);
      note.textContent = res.length ? res.length + (res.length === 1 ? ' result' : ' results') + ' for “' + q + '”' : 'No results for “' + q + '”. Try a shorter word, or search Both.';
      out.innerHTML = res.slice(0, 40).map(function (r) { return card(r, toks); }).join('');
    }
    inp.addEventListener('input', run); clr.addEventListener('click', function () { inp.value = ''; run(); inp.focus(); });
    box.querySelector('.ss-sc').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { scope = b.getAttribute('data-s'); run(); } });
    run();
  }
  function openJ(title) {
    try { if (root.JournalBook && root.JournalBook.open(title)) { return; } } catch (e) { }
    var cov = [].slice.call(document.querySelectorAll('.fl-cover')).filter(function (c) { return c.getAttribute('aria-label') === 'Open the folder: ' + title; })[0];
    if (cov) { cov.scrollIntoView({ block: 'center' }); cov.click(); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.ss-open'); if (!b) { return; }
    var t = b.getAttribute('data-title'); if (location.hash === '#blog' || location.hash === '') { openJ(t); } else { pend = t; location.hash = '#blog'; }
  });
  root.SiteSearch = { tags: allTags, months: allMonths, mount: mount, tagPage: tagPage, archivePage: archivePage, checklistPage: checklistPage, find: find, checks: checks };
})(window);
