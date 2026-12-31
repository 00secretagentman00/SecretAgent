/* LinkWatch: placeholder links (example.com), broken in-site links, and a live link audit. Clicking a placeholder shows a friendly "coming soon" notice, logs it, and the launch checklist lists every placeholder with its schedule. */
(function (root) {
  var PH = /^https?:\/\/(www\.)?example\.(com|org|net)(\/|$|\?)/i, DUE = 'before launch', KEY = 'sam-deadlinks';
  function isPh(h) { return PH.test(h || ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 60))); } catch (e) { } }
  function log(kind, text, href) { var a = load(); a.unshift({ kind: kind, text: text, href: href, page: location.hash || '#', at: new Date().toISOString().slice(0, 16).replace('T', ' ') }); save(a); if (root.LinkWatch && root.LinkWatch.onReport) { try { root.LinkWatch.onReport(a[0]); } catch (e) { } } }
  function notice(label, href) {
    var old = document.getElementById('lw-box'); if (old) { old.remove(); }
    var ov = document.createElement('div'); ov.id = 'lw-box'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Link coming soon');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(10,12,20,.65);display:flex;align-items:center;justify-content:center;padding:16px';
    ov.innerHTML = '<div style="max-width:440px;background:#fffdf3;color:#1b1f33;border:3px solid #1b1f33;border-radius:12px;padding:18px 18px 16px;box-shadow:6px 8px 0 rgba(0,0,0,.35);font:15px/1.5 Inter,system-ui,sans-serif"><p style="margin:0 0 4px;font:800 12px \'IBM Plex Mono\',monospace;letter-spacing:.08em;color:#8a0f0b">LINK COMING SOON</p><h2 style="margin:0 0 8px;font-size:20px">' + esc(label || 'This link') + ' is not live yet</h2><p style="margin:0 0 6px">This booking link is a placeholder. It is scheduled to go live ' + DUE + '.</p><p style="margin:0 0 14px">Meanwhile, an agent can price or book it for you.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="#agent" data-lw-go>Ask an agent</a><button type="button" class="btn alt" data-lw-x>Close</button></div></div>';
    document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') { close(); } }
    document.addEventListener('keydown', key); ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('[data-lw-x],[data-lw-go]')) { close(); } });
    var b = ov.querySelector('[data-lw-go]'); if (b) { b.focus(); }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) { return; }
    var h = a.getAttribute('href'); if (!isPh(h)) { return; }
    e.preventDefault(); e.stopPropagation(); var t = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').replace(/[↗→]/g, '').trim().slice(0, 70);
    log('placeholder', t, h); notice(t, h);
  }, true);
  var PREF = ['room-', 'desk-', 'list-', 'item-', 'shop-', 'tag-', 'archive-'];
  function validHash(h) {
    h = (h || '').replace(/^#/, ''); if (!h) { return true; } var V = root.SAM_VIEWS || {}; if (V[h] || h === 'travel-journal') { return true; }
    for (var i = 0; i < PREF.length; i++) { if (h.indexOf(PREF[i]) === 0) { if (PREF[i] === 'item-' && root.VillageShop && VillageShop.ids) { return VillageShop.ids().indexOf(h.slice(5)) > -1; } return true; } }
    return false;
  }
  addEventListener('hashchange', function () { if (root.SAM_VIEWS && !validHash(location.hash)) { log('broken-internal', location.hash, location.hash); } });
  function audit() {
    var V = root.SAM_VIEWS || {}, out = { internal: [], placeholder: [], real: [], pages: 0 }, seen = {};
    Object.keys(V).forEach(function (k) {
      var html = ''; try { html = String(V[k]('') || ''); } catch (e) { return; } out.pages++;
      var re = /<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, m;
      while ((m = re.exec(html))) {
        var href = m[1].replace(/&amp;/g, '&'), txt = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 50), id = k + '|' + href; if (seen[id]) { continue; } seen[id] = 1;
        if (/^#/.test(href)) { if (!validHash(href)) { out.internal.push({ page: k, href: href, text: txt }); } }
        else if (/^https?:/i.test(href)) { (isPh(href) ? out.placeholder : out.real).push({ page: k, href: href, text: txt }); }
      }
    });
    return out;
  }
  function section() {
    var a = audit(), d = load(), by = {}; a.placeholder.forEach(function (x) { by[x.href] = by[x.href] || { href: x.href, text: x.text, pages: [] }; by[x.href].pages.push(x.page); });
    var rows = Object.keys(by).map(function (h) { var x = by[h]; return '<tr><td>' + esc(x.text || '(no text)') + '</td><td><code>' + esc(h.replace(/^https?:\/\//, '')) + '</code></td><td>' + esc(x.pages.slice(0, 3).join(', ')) + '</td><td>' + DUE + '</td></tr>'; }).join('');
    return '<section class="lw-audit" id="link-audit"><h2>Link audit</h2><p><b>' + a.pages + '</b> pages scanned. <b>' + a.placeholder.length + '</b> placeholder links (' + Object.keys(by).length + ' unique), <b>' + a.real.length + '</b> live external links, <b>' + a.internal.length + '</b> broken in-site links.</p>' +
      (a.internal.length ? '<h3>Broken in-site links</h3><ul>' + a.internal.map(function (x) { return '<li>' + esc(x.page) + ': <code>' + esc(x.href) + '</code> ' + esc(x.text) + '</li>'; }).join('') + '</ul>' : '<p>No broken in-site links found.</p>') +
      (rows ? '<h3>Placeholder links and their schedule</h3><div style="overflow-x:auto"><table class="lw-t"><thead><tr><th>Link</th><th>Placeholder</th><th>Pages</th><th>Due</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '') +
      '<h3>Clicks on dead links in this browser</h3>' + (d.length ? '<ul>' + d.slice(0, 15).map(function (x) { return '<li>' + esc(x.at) + ' &middot; ' + esc(x.kind) + ' &middot; ' + esc(x.text) + ' <code>' + esc(x.href) + '</code> on <code>' + esc(x.page) + '</code></li>'; }).join('') + '</ul><p><button type="button" class="btn alt" data-lw-clear>Clear this log</button></p>' : '<p>None yet.</p>') +
      '<p class="lw-fine">To be notified from visitors’ browsers, set <code>LinkWatch.onReport</code> to send each report to your email or form endpoint. A scheduled check of live external links also runs weekly.</p></section>';
  }
  function mount(k, el) {
    if (location.hash !== '#publish-check' || !el) { return; } var h = document.createElement('div'); h.innerHTML = section(); el.appendChild(h.firstChild);
    el.addEventListener('click', function (e) { if (e.target.closest('[data-lw-clear]')) { save([]); var s = el.querySelector('#link-audit'); if (s) { var n = document.createElement('div'); n.innerHTML = section(); s.replaceWith(n.firstChild); } } });
  }
  root.LinkWatch = { isPlaceholder: isPh, audit: audit, mount: mount, log: log, validHash: validHash, onReport: null };
})(window);
