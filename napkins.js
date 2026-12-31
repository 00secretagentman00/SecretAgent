/* NAPKINS: a deal a lobby character mentions can be saved as a paper napkin. Napkins pile up at the lobby elevator.
   Pick one up (it follows the cursor), take it to reception and hand it to Marisol. */
(function (root) {
  var KEY = 'sam-napkins', HELD = 'sam-nap-held', cur = null, tray = null, mx = 0, my = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(a) { try { sessionStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { } }
  function heldId() { try { return sessionStorage.getItem(HELD) || ''; } catch (e) { return ''; } }
  function setHeld(id) { try { if (id) { sessionStorage.setItem(HELD, id); } else { sessionStorage.removeItem(HELD); } } catch (e) { } paint(); }
  function css() {
    if (document.getElementById('nap-css')) { return; }
    var s = document.createElement('style'); s.id = 'nap-css';
    s.textContent = '.nap{position:relative;width:176px;min-height:150px;box-sizing:border-box;padding:12px 12px 26px;background:#fbf7ec;background-image:radial-gradient(circle at 20% 20%,rgba(0,0,0,.03) 1px,transparent 1.5px);background-size:9px 9px;color:#2a2418;border:1px solid #d9cfb4;box-shadow:0 2px 6px rgba(0,0,0,.28);font:13px/1.3 "Caveat","Segoe Print",cursive,system-ui;transform:rotate(-1.5deg);clip-path:polygon(0 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%)}' +
      '.nap:before{content:"";position:absolute;right:0;bottom:0;width:14px;height:14px;background:linear-gradient(135deg,#e6dcc0 50%,transparent 50%)}' +
      '.nap b{display:block;font:700 14px/1.25 system-ui,sans-serif;margin-bottom:3px}.nap small{display:block;font:11px/1.3 system-ui,sans-serif;color:#5a4b33}.nap .pr{font:700 13px system-ui;color:#7a1f1f;margin-top:3px}' +
      '.nap .ft{position:absolute;left:0;right:14px;bottom:6px;text-align:center;font:700 10px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;color:#7a1f1f}.nap a{font:11px system-ui;color:#2a4c8a;word-break:break-all}' +
      'html.has-pkey:not(.has-coin) *:not(#_c){cursor:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'48\' height=\'40\' viewBox=\'0 0 48 40\'%3E%3Cg fill=\'none\' stroke=\'%23E5322D\' stroke-width=\'2\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'13\'/%3E%3Cpath d=\'M20 2v8M20 30v8M2 20h8M30 20h8\'/%3E%3C/g%3E%3Cg fill=\'none\' stroke=\'%23D9B04E\' stroke-width=\'3\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'33\' cy=\'10\' r=\'4\'/%3E%3Cpath d=\'M31 13l-9 9M26 18l3 3M23 21l3 3\'/%3E%3C/g%3E%3C/svg%3E") 20 20,crosshair}' +
      '@media (max-width:1200px){.hold-t{display:none}}#nap-cur{position:fixed;z-index:10000;pointer-events:none;transform:translate(14px,10px) scale(.72) rotate(6deg);transform-origin:top left;opacity:.97}' +
      '#nap-chip{display:flex;position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(max(12px,env(safe-area-inset-bottom,0px)) + 40px);z-index:9999;background:#fbf7ec;color:#7a1f1f;border:2px solid #b49a62;border-radius:99px;padding:6px 12px;font:700 12px "IBM Plex Mono",monospace;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.4)}' +
      '#nap-tray{position:fixed;left:0;right:0;bottom:0;z-index:10001;background:rgba(20,14,8,.94);border-top:2px solid #b49a62;padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));color:#f3e9cf;font:13px system-ui}' +
      '#nap-tray h4{margin:0 0 8px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.12em}#nap-tray .row{display:flex;gap:14px;overflow-x:auto;padding:6px 4px 10px}#nap-tray .row .nap{flex:0 0 auto;cursor:pointer}#nap-tray .row .nap.on{outline:3px solid #ffd34a}' +
      '#nap-tray .nap-t{display:block;margin:6px auto 0;background:#3a2a20;color:#f3e9cf;border:1px solid #8a6a4a;border-radius:6px;padding:4px 10px;font:600 12px system-ui;cursor:pointer}#nap-tray button.x{position:absolute;right:10px;top:6px;background:none;border:0;color:#f3e9cf;font-size:24px;cursor:pointer}';
    document.head.appendChild(s);
  }
  function card(n, link) {
    var h = host(n.url), shop = n.kind === 'shop' || String(n.url).charAt(0) === '#';
    return '<div class="nap"><b>' + esc(n.title) + '</b>' + (n.place ? '<small>' + esc(n.place) + '</small>' : '') + (n.price ? '<div class="pr">' + esc(n.price) + '</div>' : '') +
      (n.blurb ? '<small>' + esc(String(n.blurb).slice(0, 90)) + '</small>' : '') + (n.url ? (shop ? (link ? '<a href="' + esc(n.url) + '">Go to the item at the shop &rarr;</a>' : '<small>Takes you to the item at the shop</small>') : (link ? '<a href="' + esc(n.url) + '" target="_blank" rel="noopener sponsored">' + esc(h) + ' &#8599;</a>' : '<small>' + esc(h) + '</small>')) : '') + '<span class="ft">CLAIM AT RECEPTION</span></div>';
  }
  function byId(id) { return load().filter(function (n) { return n.id === id; })[0] || null; }
  function paint() {
    css(); var n = byId(heldId());
    if (!n) { if (cur) { cur.remove(); cur = null; } chips(); return; }
    if (!cur) { cur = document.createElement('div'); cur.id = 'nap-cur'; document.body.appendChild(cur); cur.style.left = (mx || innerWidth / 2) + 'px'; cur.style.top = (my || innerHeight / 2) + 'px'; }
    cur.innerHTML = card(n, false); chips();
  }
  function coinHeld() { try { return sessionStorage.getItem('sam-coin') === 'held'; } catch (e) { return false; } }
  var ICON = {
    key: '<svg viewBox="0 0 40 16" width="26" height="11" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="none" stroke="#ffd34a" stroke-width="2.5"/><path d="M13 8h24M31 8v5M36 8v4" stroke="#ffd34a" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
    coin: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#ffd34a" stroke="#1b1f33" stroke-width="1.5"/><text x="10" y="14" text-anchor="middle" font-size="10" font-weight="700" font-family="system-ui" fill="#1b1f33">$</text></svg>',
    nap: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3 3h14v10l-4 4H3z" fill="#fbf7ec" stroke="#b49a62" stroke-width="1.3"/><path d="M13 17v-4h4" fill="#e6dcc0" stroke="#b49a62" stroke-width="1"/></svg>'
  };
  function bar() {
    var plan = document.querySelector('.hdr a.plan'); if (!plan) { return null; }
    var g = document.getElementById('hold-bar');
    if (!g) {
      g = document.createElement('div'); g.id = 'hold-bar'; g.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto;flex:0 1 auto;min-width:0';
      var l = document.createElement('div'), r = document.createElement('div'); l.id = 'hold-l'; r.id = 'hold-r';
      [l, r].forEach(function (x) { x.style.cssText = 'display:flex;gap:6px;align-items:center'; });
      plan.parentNode.insertBefore(g, plan); g.appendChild(l); g.appendChild(plan); g.appendChild(r); plan.style.margin = '0';
      g.addEventListener('click', function (e) { var b = e.target.closest('button[data-k]'); if (b) { drop(b.getAttribute('data-k')); } });
    }
    return g;
  }
  function pill(k, label, tip) { return '<button type="button" data-k="' + k + '" title="' + esc(tip) + '" aria-label="' + esc(tip) + '" style="display:inline-flex;align-items:center;gap:5px;background:#26262e;color:#f3e9cf;border:1px solid #e2be60;border-radius:99px;padding:4px 9px;font:700 11px \'IBM Plex Mono\',monospace;cursor:pointer;white-space:nowrap">' + ICON[k] + '<span class="hold-t">' + esc(label) + '</span></button>'; }
  function chips() {
    var g = bar(), n = byId(heldId()), L = [], R = [], sig, box = document.getElementById('nap-chip');
    if (root.PKey && PKey.held()) { L.push(pill('key', 'Key', 'Rabbit key in your hand: click to put it back')); }
    if (coinHeld()) { L.push(pill('coin', 'Coin', 'Coin in your hand: click to put it away')); }
    if (n) { R.push(pill('nap', 'Napkin', 'Napkin: ' + n.title + '. Click to put it back')); }
    if (!g) { if (box) { box.remove(); } return; }
    if (box) { box.remove(); }
    sig = L.join('') + '|' + R.join(''); if (g.getAttribute('data-s') === sig) { return; } g.setAttribute('data-s', sig);
    document.getElementById('hold-l').innerHTML = L.join(''); document.getElementById('hold-r').innerHTML = R.join('');
  }
  function drop(k) {
    if (k === 'nap') { setHeld(''); return; }
    if (k === 'key' && root.PKey) { PKey.use(); }
    if (k === 'coin') { try { if (root.Coin) { Coin.held = false; } sessionStorage.setItem('sam-coin', ''); } catch (e) { } document.documentElement.classList.remove('has-coin'); }
    chips();
  }
  setInterval(chips, 500);
  function toast(msg) {
    css(); var t = document.createElement('div'); t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:10002;background:#fbf7ec;color:#2a2418;border:2px solid #b49a62;border-radius:6px;padding:9px 14px;font:600 14px system-ui;box-shadow:0 4px 16px rgba(0,0,0,.5);max-width:90vw;text-align:center';
    t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3600);
  }
  function add(d) {
    var a = load(), id = (d.url || '') + '|' + d.title, ex = a.filter(function (n) { return n.key === id; })[0];
    if (!ex) { ex = { id: 'n' + Date.now().toString(36) + Math.floor(Math.random() * 99), key: id, title: d.title, place: d.place || '', price: d.price || '', blurb: d.blurb || '', url: d.url || '', source: d.source || '', kind: d.kind || '' }; a.push(ex); if (a.length > 12) { a.shift(); } save(a); }
    toast(ex === a[a.length - 1] && !d._dup ? 'A napkin was set out at the elevator: ' + d.title : 'That napkin is already at the elevator.');
    return ex;
  }
  function closeTray() { if (tray) { tray.remove(); tray = null; } }
  function openTray() {
    css(); closeTray(); var a = load(); tray = document.createElement('div'); tray.id = 'nap-tray'; tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', 'Napkins at the elevator');
    tray.innerHTML = '<button class="x" type="button" aria-label="Close">&times;</button><h4>NAPKINS AT THE ELEVATOR</h4>' + (a.length ? '<div class="row">' + a.map(function (n) { return '<div data-id="' + n.id + '" class="nap-w">' + card(n, true).replace('class="nap"', 'class="nap' + (n.id === heldId() ? ' on' : '') + '" tabindex="0"') + '<button type="button" class="nap-t" data-t="' + n.id + '" aria-label="Throw away this napkin" title="Throw away">&#128465; Throw away</button></div>'; }).join('') + '</div><div>Tap a napkin to pick it up. Take it to reception and hand it to Marisol.</div>' : '<div>No napkins yet. Tap a deal a lobby guest mentions and it will be set out here.</div>');
    document.body.appendChild(tray);
    tray.querySelector('.x').onclick = closeTray;
    tray.addEventListener('click', function (e) { var tb = e.target.closest('.nap-t'); if (tb) { trash(tb.getAttribute('data-t')); openTray(); return; } if (e.target.closest('a')) { closeTray(); return; } var w = e.target.closest('.nap-w'); if (w) { setHeld(w.getAttribute('data-id')); closeTray(); } });
  }
  var BK = 'sam-nap-bin';
  function loadBin() { try { return JSON.parse(sessionStorage.getItem(BK) || '[]'); } catch (e) { return []; } }
  function saveBin(a) { try { sessionStorage.setItem(BK, JSON.stringify(a)); } catch (e) { } }
  function trash(id) { var a = load(), n = a.filter(function (x) { return x.id === id; })[0]; if (!n) { return; } save(a.filter(function (x) { return x.id !== id; })); var b = loadBin(); b.push(n); saveBin(b); if (heldId() === id) { setHeld(''); } toast('Napkin put in the bin: ' + n.title + '. Click the bin to take it back.'); }
  function recover(id) { var b = loadBin(), n = b.filter(function (x) { return x.id === id; })[0]; if (!n) { return; } saveBin(b.filter(function (x) { return x.id !== id; })); var a = load(); if (!a.some(function (x) { return x.id === n.id; })) { a.push(n); save(a); } toast('Napkin taken back from the bin: ' + n.title); }
  function emptyBin() { var n = loadBin().length; saveBin([]); return n; }
  function openBin() {
    css(); closeTray(); var b = loadBin(); tray = document.createElement('div'); tray.id = 'nap-tray'; tray.setAttribute('role', 'dialog'); tray.setAttribute('aria-label', 'The napkin bin');
    tray.innerHTML = '<button class="x" type="button" aria-label="Close">&times;</button><h4>THE BIN</h4>' + (b.length ? '<div class="row">' + b.map(function (n) { return '<div class="nap-w">' + card(n, false) + '<button type="button" class="nap-t" data-r="' + n.id + '">Take it back</button></div>'; }).join('') + '</div><div>Take back what you want to keep. Napkins stay here until you leave the lobby.</div>' : '<div>The bin is empty.</div>');
    document.body.appendChild(tray); tray.querySelector('.x').onclick = closeTray;
    tray.addEventListener('click', function (e) { var rb = e.target.closest('[data-r]'); if (rb) { recover(rb.getAttribute('data-r')); openBin(); } });
  }
  function restore(n) { var a = load(); if (!a.some(function (x) { return x.id === n.id; })) { a.push(n); save(a); } toast('The napkin was placed back on the elevator: ' + n.title); }
  function putBack() { var n = byId(heldId()); if (!n) { return false; } setHeld(''); toast('Napkin placed back on the elevator: ' + n.title); return true; }
  function give() { var n = byId(heldId()); if (!n) { return null; } save(load().filter(function (x) { return x.id !== n.id; })); setHeld(''); return n; }
  document.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; if (cur) { cur.style.left = mx + 'px'; cur.style.top = my + 'px'; } }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (tray) { closeTray(); } else if (heldId()) { setHeld(''); } else if (root.PKey && PKey.held()) { drop('key'); } else if (coinHeld()) { drop('coin'); } } });
  window.addEventListener('hashchange', function () { closeTray(); paint(); });
  root.Napkins = { binList: loadBin, binCount: function () { return loadBin().length; }, openBin: openBin, recover: recover, emptyBin: emptyBin, toast: toast, trash: trash, restore: restore, putBack: putBack, add: add, list: load, held: function () { return byId(heldId()); }, hold: setHeld, give: give, open: openTray, count: function () { return load().length; }, paint: paint };
  if (document.readyState !== 'loading') { paint(); } else { document.addEventListener('DOMContentLoaded', paint); }
})(window);
