/* Retro 90s computer: site-wide search page (#search). Black room, beige PC, Win95-style Find dialog. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CSS = '.rs{background:#000;min-height:80vh;padding:22px 12px 60px;display:flex;justify-content:center}.rs-pc{width:min(980px,100%)}' +
    '.rs-mon{background:linear-gradient(#d8d2bd,#bdb7a2);border-radius:22px 22px 14px 14px;padding:26px 26px 18px;box-shadow:0 0 0 2px #8f8975,0 18px 40px #000,inset 0 2px 0 #f2eedd,inset 0 -4px 8px #8f8975}' +
    '.rs-bez{background:#0a0a0a;border-radius:16px;padding:14px;box-shadow:inset 0 0 14px #000,0 0 0 3px #8f8975}' +
    '.rs-scr{position:relative;background:#008080;border-radius:44px/36px;overflow:hidden;min-height:520px;padding:14px;box-shadow:inset 0 0 70px rgba(0,0,0,.65)}' +
    '.rs-scr:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(rgba(0,0,0,.14) 0 1px,transparent 1px 3px);border-radius:inherit}' +
    '.rs-bar{display:flex;gap:10px;align-items:center;color:#fff;font:12px/1 "MS Sans Serif",Tahoma,Arial,sans-serif;margin-bottom:10px}.rs-ico{display:inline-block;width:34px;height:30px;background:#c0c0c0;border:2px outset #fff;text-align:center;font-size:18px;line-height:28px}' +
    '.rs-win,.rs-win *{text-transform:none;letter-spacing:0}.rs-win{background:#c0c0c0;border:2px outset #fff;color:#000;font:13px/1.35 "MS Sans Serif",Tahoma,Arial,sans-serif;box-shadow:2px 2px 0 #000}' +
    '.rs-t{background:linear-gradient(90deg,#000080,#1084d0);color:#fff;padding:3px 6px;font-weight:700;display:flex;justify-content:space-between;align-items:center}.rs-t i{font-style:normal;background:#c0c0c0;color:#000;border:2px outset #fff;width:18px;height:16px;line-height:12px;text-align:center;font-size:11px}' +
    '.rs-scr{padding-bottom:58px}.rs-tb{position:absolute;left:14px;right:14px;bottom:12px;display:flex;align-items:center;gap:6px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;padding:3px;min-height:34px;z-index:8;font:700 13px Tahoma,Arial,sans-serif;color:#000;text-transform:none;letter-spacing:0}' +
    '.rs-start,.rs-task{background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 13px Tahoma,Arial,sans-serif;padding:3px 10px;min-height:26px;cursor:pointer}.rs-start:active,.rs-start.on,.rs-task.on{border-color:#404040 #fff #fff #404040}.rs-tasks{display:flex;gap:4px;flex:1;min-width:0}.rs-clock{padding:3px 8px;border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff;font-weight:400;font-size:12px}' +
    '.rs-sm{position:absolute;left:0;bottom:38px;width:210px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;box-shadow:2px 2px 0 #000;padding:2px;display:flex;flex-direction:column;z-index:9}.rs-sm[hidden],.rs-gw[hidden]{display:none}.rs-sm small{background:#808080;color:#fff;padding:3px 8px;font:700 11px Tahoma,sans-serif;letter-spacing:.04em}.rs-sm button,.rs-sm a{display:block;text-align:left;background:#c0c0c0;border:0;color:#000;font:13px Tahoma,Arial,sans-serif;padding:7px 12px;cursor:pointer;text-decoration:none}.rs-sm button:hover,.rs-sm a:hover{background:#000080;color:#fff}' +
    '.rs-gw{position:absolute;left:50%;transform:translateX(-50%);top:28px;width:min(94%,440px);background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;box-shadow:2px 2px 0 #000,5px 5px 0 rgba(0,0,0,.35);padding:2px;z-index:6;color:#000;font:13px Tahoma,Arial,sans-serif;text-transform:none;letter-spacing:0}.rs-gw .rs-gt{background:linear-gradient(90deg,#000080,#1084d0);color:#fff;padding:3px 6px;font-weight:700;display:flex;justify-content:space-between;align-items:center}.rs-gw .rs-gt i{font-style:normal;display:flex;gap:2px}.rs-gw .rs-gt button{width:20px;height:18px;padding:0;background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 11px/1 Tahoma,sans-serif;cursor:pointer}.rs-gb{background:#c0c0c0;border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff;margin-top:2px;padding:8px;overflow:auto;max-height:420px}' +
    '.rs-menu{display:flex;gap:14px;padding:3px 8px;border-bottom:1px solid #808080}' +
    '.rs-f{padding:12px 14px;display:grid;grid-template-columns:auto 1fr auto;gap:8px 10px;align-items:center}.rs-f label{white-space:nowrap}' +
    '.rs-in{border:2px inset #fff;background:#fff;padding:4px 6px;font:14px "Courier New",monospace;width:100%;min-width:0;color:#000;border-radius:0}' +
    '.rs-sel{border:2px inset #fff;background:#fff;font:13px Tahoma,Arial,sans-serif;padding:3px;color:#000;border-radius:0}' +
    '.rs-b{background:#c0c0c0;border:2px outset #fff;padding:5px 14px;font:13px Tahoma,Arial,sans-serif;color:#000;cursor:pointer;border-radius:0;min-width:84px}.rs-b:active{border-style:inset}' +
    '.rs-res{margin:0 14px 10px;border:2px inset #fff;background:#fff;max-height:380px;overflow:auto}' +
    '.rs-h,.rs-r{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,1.1fr) minmax(0,.8fr) minmax(0,.9fr);gap:0}.rs-h{background:#c0c0c0;position:sticky;top:0;border-bottom:2px groove #fff}.rs-h b{padding:3px 6px;border-right:1px solid #808080;font-weight:400}' +
    '.rs-r{cursor:pointer;border-bottom:1px dotted #c8c8c8}.rs-r>*{padding:4px 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.rs-r:hover,.rs-r:focus,.rs-r.on{background:#000080;color:#fff;outline:none}.rs-r small{font:11px/1.25 Tahoma,Arial,sans-serif;text-transform:none;letter-spacing:0;display:block;white-space:normal;color:#555;font-size:11px;line-height:1.25;max-height:2.5em;overflow:hidden}.rs-r:hover small,.rs-r:focus small,.rs-r.on small{color:#dde}' +
    '.rs-r mark{background:#ff0;color:#000}.rs-st{border-top:2px groove #fff;padding:3px 8px;display:flex;justify-content:space-between;color:#000}' +
    '.rs-cur:after{content:"_";animation:rsb 1s steps(1) infinite}@keyframes rsb{50%{opacity:0}}' +
    '.rs-base{margin:6px auto 0;width:70%;height:12px;background:linear-gradient(#cfc9b4,#a7a18c);border-radius:0 0 12px 12px;box-shadow:0 8px 14px #000}.rs-led{display:flex;justify-content:flex-end;gap:8px;padding:8px 6px 0;font:10px monospace;color:#6d6853}.rs-led i{width:9px;height:9px;border-radius:50%;background:#2c2;box-shadow:0 0 6px #2f2;display:inline-block;vertical-align:middle;margin-right:4px}' +
    '.rs-cap{color:#6b6;font:12px/1.5 "Courier New",monospace;text-align:center;margin:14px 0 0}' +
    '@media(max-width:640px){.rs-mon{padding:12px 10px}.rs-scr{padding:8px;border-radius:24px/20px}.rs-f{grid-template-columns:1fr}.rs-h b:nth-child(n+3),.rs-r>:nth-child(n+3){display:none}.rs-h,.rs-r{grid-template-columns:2fr 1fr}}';
  var pages = null;
  function pageIndex() {
    if (pages) { return pages; } pages = [];
    var T = (root.PageSEO && root.PageSEO.TABLE) || {};
    Object.keys(T).forEach(function (k) { if (/^(admin|quiz-|_)/.test(k)) { return; } pages.push({ kind: 'Page', title: T[k][0], text: T[k][1] || '', url: '#' + k, where: 'secretagent\\' + k }); });
    try { root.SpiritAnimals && SpiritAnimals._data.forEach(function (g) { g[2].forEach(function (a) { pages.push({ kind: 'Spirit', title: a[2] + ' spirit animal', text: a[3], url: '#spirit', where: 'spirit\\' + g[1].toLowerCase() }); }); }); } catch (e) { }
    try { (root.DEALS || []).forEach(function (d) { pages.push({ kind: 'Deal', title: d.title, text: (d.place || '') + ' ' + (d.per || ''), url: '#deals', where: 'deals\\' + (d.type || '') }); }); } catch (e) { }
    ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'].forEach(function (s) { pages.push({ kind: 'Horoscope', title: s + ' horoscope', text: 'Daily horoscope and astrology for ' + s + '.', url: '#news', where: 'astrology\\' + s.toLowerCase() }); });
    return pages;
  }
  function toks(q) { return String(q || '').toLowerCase().split(/[^a-z0-9$&']+/).filter(function (t) { return t.length > 1; }); }
  function search(q, scope) {
    var t = toks(q); if (!t.length) { return []; } var out = [];
    if (scope === 'all' || scope === 'pages') { pageIndex().forEach(function (p) { var h = (p.title + ' ' + p.text).toLowerCase(), s = 0; for (var i = 0; i < t.length; i++) { if (h.indexOf(t[i]) < 0) { return; } s += p.title.toLowerCase().indexOf(t[i]) >= 0 ? 6 : 1; } out.push({ s: s + 2, title: p.title, text: p.text, url: p.url, ext: false, type: p.kind, where: p.where, date: '' }); }); }
    if (scope !== 'pages' && root.SiteSearch) { var kind = scope === 'journal' || scope === 'news' ? scope : 'all'; try { SiteSearch.find(q, kind).slice(0, 60).forEach(function (r, i) { out.push({ s: 60 - i, title: r.title, text: r.text || '', url: r.kind === 'journal' ? '#blog' : r.url, ext: r.kind !== 'journal', type: r.kind === 'journal' ? 'Journal' : 'News', where: (r.kind === 'journal' ? 'journal\\' : 'news\\') + (r.tag || '').toLowerCase().replace(/\s+/g, '_'), date: r.date || '' }); }); } catch (e) { } }
    out.sort(function (a, b) { return b.s - a.s; }); return out.slice(0, 80);
  }
  function hi(s, t) { var h = esc(s); t.forEach(function (w) { h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; }
  function html() {
    return '<style>' + CSS + '</style><div class="rs" data-rs><div class="rs-pc"><div class="rs-mon"><div class="rs-bez"><div class="rs-scr">' +
      '<div class="rs-bar"><span class="rs-ico">&#128187;</span><span>My Computer &nbsp;&nbsp; Secret Agent 95</span></div>' +
      '<div class="rs-win"><div class="rs-t"><span>Find: All Files</span><i>x</i></div><div class="rs-menu"><span>File</span><span>Edit</span><span>View</span><span>Options</span><span>Help</span></div>' +
      '<form class="rs-f" data-rsf><label for="rsq">Named:</label><input id="rsq" class="rs-in" data-rsq autocomplete="off" spellcheck="false" placeholder="type anything: cruise, Mars, wolf, Sandals..."><button class="rs-b" type="submit">Find Now</button>' +
      '<label>Look in:</label><select class="rs-sel" data-rss><option value="all">Entire site (C:\\SECRETAGENT)</option><option value="news">News and past articles</option><option value="journal">Journal entries</option><option value="pages">Pages, deals, animals, signs</option></select><button class="rs-b" type="button" data-rsn>New Search</button></form>' +
      '<div class="rs-res" data-rsr><div class="rs-h"><b>Name</b><b>In Folder</b><b>Type</b><b>Modified</b></div><div data-rsl><div class="rs-r" style="cursor:default"><span>Type a word above and press Find Now.</span></div></div></div>' +
      '<div class="rs-st"><span data-rsc>Ready</span><span>Secret Agent Find</span></div></div>' +
      ['mine:Minesweeper', 'sol:Solitaire'].map(function (g) { var a = g.split(':'); return '<section class="rs-gw" data-gw="' + a[0] + '" hidden aria-label="' + a[1] + '"><div class="rs-gt"><span>' + a[1] + '</span><i><button type="button" data-gmin aria-label="Minimize">_</button><button type="button" data-gx aria-label="Close">x</button></i></div><div class="rs-gb"></div></section>'; }).join('') +
      '<div class="rs-tb"><button type="button" class="rs-start" data-rst aria-haspopup="true"><b>&#9638;</b> Start</button><span class="rs-tasks" data-rstk></span><span class="rs-clock" data-rck aria-hidden="true">12:00 PM</span><div class="rs-sm" data-rsm hidden><small>Games</small><button type="button" data-gopen="mine">Minesweeper</button><button type="button" data-gopen="sol">Solitaire</button><small>Programs</small><a href="#sap">Special Access Programs</a><a href="#shop">Travel Shop</a><a href="#games">Arcade</a></div></div>' +
      '</div></div><div class="rs-led"><span><i></i>POWER</span><span>HDD</span></div></div><div class="rs-base"></div>' +
      '<p class="rs-cap rs-cur">C:\\SECRETAGENT&gt; SEARCH EVERY PAGE AND PAST ARTICLE</p></div></div>';
  }
  function mount(el) {
    var r = (el || document).querySelector('[data-rs]'); if (!r || r.__m) { return; } r.__m = 1;
    var q = r.querySelector('[data-rsq]'), sel = r.querySelector('[data-rss]'), L = r.querySelector('[data-rsl]'), C = r.querySelector('[data-rsc]');
    function go(u, ext) { if (ext) { window.open(u, '_blank', 'noopener'); } else { location.hash = u; } }
    function run() {
      var t = toks(q.value); if (!t.length) { C.textContent = 'Ready'; return; } C.textContent = 'Searching...';
      var res = search(q.value, sel.value); C.textContent = res.length + ' file(s) found';
      L.innerHTML = res.length ? res.map(function (x, i) { return '<div class="rs-r" tabindex="0" data-i="' + i + '"><span>' + hi(x.title, t) + '<small>' + hi(String(x.text).slice(0, 160), t) + '</small></span><span>' + esc(x.where) + '</span><span>' + esc(x.type) + '</span><span>' + esc(x.date) + '</span></div>'; }).join('') : '<div class="rs-r" style="cursor:default"><span>No files found.</span></div>';
      L.__res = res;
    }
    r.querySelector('[data-rsf]').addEventListener('submit', function (e) { e.preventDefault(); run(); });
    r.querySelector('[data-rsn]').addEventListener('click', function () { q.value = ''; L.innerHTML = '<div class="rs-r" style="cursor:default"><span>Type a word above and press Find Now.</span></div>'; C.textContent = 'Ready'; q.focus(); });
    sel.addEventListener('change', run);
    L.addEventListener('click', function (e) { var row = e.target.closest('.rs-r[data-i]'); if (row && L.__res) { var x = L.__res[+row.getAttribute('data-i')]; go(x.url, x.ext); } });
    L.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var row = e.target.closest('.rs-r[data-i]'); if (row) { row.click(); } } });
    /* Start menu: Minesweeper and Solitaire, like the Special Access desktop */
    var stb = r.querySelector('[data-rst]'), smn = r.querySelector('[data-rsm]'), tk = r.querySelector('[data-rstk]'), gz = 6;
    function gwin(i) { return r.querySelector('.rs-gw[data-gw="' + i + '"]'); }
    function gfront(i) { var x = gwin(i); x.style.zIndex = ++gz; tk.querySelectorAll('.rs-task').forEach(function (t) { t.classList.toggle('on', t.dataset.g === i); }); }
    function gopen(i) {
      var x = gwin(i); if (!x) { return; } if (x.hidden && !x.__p) { x.__p = 1; var n = (gz - 6) % 4; x.style.top = (28 + 30 * n) + 'px'; x.style.marginLeft = (n * 34 - 40) + 'px'; } x.hidden = false;
      if (!x.__m && root.W95Games && root.W95Games[i]) { x.__m = 1; root.W95Games[i](x.querySelector('.rs-gb')); }
      if (!tk.querySelector('[data-g="' + i + '"]')) { var t = document.createElement('button'); t.type = 'button'; t.className = 'rs-task'; t.dataset.g = i; t.textContent = x.getAttribute('aria-label'); t.addEventListener('click', function () { if (x.hidden) { x.hidden = false; gfront(i); } else if (t.classList.contains('on')) { x.hidden = true; t.classList.remove('on'); } else { gfront(i); } }); tk.appendChild(t); }
      gfront(i); smn.hidden = true; stb.classList.remove('on');
    }
    stb.addEventListener('click', function (e) { e.stopPropagation(); smn.hidden = !smn.hidden; stb.classList.toggle('on', !smn.hidden); });
    smn.addEventListener('click', function (e) { var b = e.target.closest('[data-gopen]'); if (b) { gopen(b.dataset.gopen); } });
    r.querySelectorAll('.rs-gw').forEach(function (x) {
      var i = x.dataset.gw; x.addEventListener('pointerdown', function () { gfront(i); });
      x.querySelector('[data-gx]').addEventListener('click', function () { x.hidden = true; var t = tk.querySelector('[data-g="' + i + '"]'); if (t) { t.remove(); } });
      x.querySelector('[data-gmin]').addEventListener('click', function () { x.hidden = true; var t = tk.querySelector('[data-g="' + i + '"]'); if (t) { t.classList.remove('on'); } });
    });
    document.addEventListener('click', function (e) { if (!document.body.contains(r)) { return; } if (!smn.contains(e.target)) { smn.hidden = true; stb.classList.remove('on'); } });
    var ck = r.querySelector('[data-rck]'); (function tick() { if (!document.body.contains(ck)) { return; } var d = new Date(); ck.textContent = (d.getHours() % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (d.getHours() < 12 ? ' AM' : ' PM'); setTimeout(tick, 20000); })();
    var pre = decodeURIComponent((location.search.match(/[?&]q=([^&]*)/) || [])[1] || ''); if (pre) { q.value = pre; run(); }
  }
  root.RetroSearch = { html: html, mount: mount, search: search };
})(window);
