/* TAG-TERM 80: an 80s-style computer docked at the bottom of the Journal, News, tag and month pages.
   Browse by tag the way you would on an old terminal: type a number or a tag name and press ENTER (or tap a line, or use the arrow keys).
   Tags and months come from SiteSearch, so new entries appear here by themselves. */
(function (root) {
  'use strict';
  var VIEWS = { tagpage: 1, archivepage: 1 }, MON = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var dock = null, open = false, mode = 'tags', sel = 0, lines = [], items = [];
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function css() {
    if (document.getElementById('tt-css')) { return; }
    var st = document.createElement('style'); st.id = 'tt-css';
    st.textContent = '.tt{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:center;pointer-events:none;padding:0 max(8px,env(safe-area-inset-left,0px)) env(safe-area-inset-bottom,0px) max(8px,env(safe-area-inset-right,0px))}' +
      '.tt>*{pointer-events:auto}.tt-tab{font:700 12px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;background:#cfc6ad;color:#2a261c;border:2px solid #7d7560;border-bottom:0;border-radius:10px 10px 0 0;padding:10px 14px;cursor:pointer;display:flex;gap:8px;align-items:center;box-shadow:0 -2px 8px rgba(0,0,0,.25)}' +
      '.tt-tab i{width:8px;height:8px;border-radius:50%;background:#35e06f;box-shadow:0 0 6px #35e06f;display:inline-block}' +
      '.tt-box{width:min(560px,100%);background:#cfc6ad;border:2px solid #7d7560;border-bottom:0;border-radius:14px 14px 0 0;padding:10px 10px 0;box-shadow:0 -4px 18px rgba(0,0,0,.35);color:#2a261c}' +
      '.tt-bar{display:flex;justify-content:space-between;align-items:center;font:700 11px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;padding:0 2px 8px}' +
      '.tt-bar button{font:inherit;background:#b3aa90;color:#2a261c;border:1px solid #7d7560;border-radius:4px;padding:5px 9px;cursor:pointer}' +
      '.tt-crt{background:#06120a;border:6px solid #4d493c;border-radius:16px;box-shadow:inset 0 0 30px rgba(0,0,0,.8);padding:10px 12px;height:min(34vh,250px);display:flex;flex-direction:column;position:relative;overflow:hidden}' +
      '.tt-crt:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);pointer-events:none}' +
      '.tt-out{flex:1;overflow-y:auto;font:14px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#5dff8c;text-shadow:0 0 5px rgba(93,255,140,.6);white-space:pre-wrap;scrollbar-width:thin;scrollbar-color:#2b7a45 #06120a}' +
      '.tt-ln{display:block;width:100%;text-align:left;background:none;border:0;color:inherit;font:inherit;text-shadow:inherit;padding:0 2px;cursor:pointer}' +
      '.tt-ln.sel,.tt-ln:hover{background:#5dff8c;color:#06120a;text-shadow:none}' +
      '.tt-in{display:flex;gap:6px;align-items:center;font:14px ui-monospace,Menlo,Consolas,monospace;color:#5dff8c;border-top:1px solid #1d5a32;padding-top:6px;margin-top:6px;position:relative;z-index:1}' +
      '.tt-in input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#5dff8c;font:inherit;text-transform:uppercase;caret-color:#5dff8c;text-shadow:0 0 5px rgba(93,255,140,.6)}' +
      '.tt-kb{display:grid;grid-template-columns:repeat(14,1fr);gap:3px;padding:8px 6px 10px}' +
      '.tt-kb i{height:12px;background:#e8e0c8;border:1px solid #8e866e;border-radius:3px;box-shadow:0 2px 0 #8e866e}' +
      '.tt-kb button{grid-column:span 4;height:16px;background:#e8e0c8;border:1px solid #8e866e;border-radius:3px;box-shadow:0 2px 0 #8e866e;font:700 9px ui-monospace,monospace;color:#2a261c;cursor:pointer;padding:0}' +
      '.tt-kb button:active{transform:translateY(2px);box-shadow:none}' +
      'main.tt-pad{padding-bottom:64px}' +
      '@media (prefers-reduced-motion:no-preference){.tt-crt{animation:tt-on .35s ease-out}@keyframes tt-on{from{transform:scaleY(.04);opacity:.4}to{transform:none;opacity:1}}}';
    document.head.appendChild(st);
  }
  function tags() { return (root.SiteSearch && root.SiteSearch.tags) ? root.SiteSearch.tags() : []; }
  function months() { return (root.SiteSearch && root.SiteSearch.months) ? root.SiteSearch.months() : []; }
  function pad(n, w) { n = String(n); while (n.length < w) { n = ' ' + n; } return n; }
  function menu() {
    if (mode === 'months') { items = months().map(function (m) { return { label: MON[m.m] + ' ' + m.y, n: m.n, hash: '#archive-' + m.key }; }); }
    else { items = tags().map(function (t) { return { label: String(t.tag).toUpperCase(), n: t.n, hash: '#tag-' + t.slug }; }); }
    if (sel >= items.length) { sel = 0; }
  }
  function screen() {
    var out = dock.querySelector('.tt-out'); menu();
    var head = '<div>TAG-TERM 80  READY.</div><div>BROWSE BY ' + (mode === 'months' ? 'MONTH' : 'TAG') + '  (' + items.length + ' FILES)</div><div>TYPE A NUMBER OR NAME, THEN ENTER.</div><div>COMMANDS: TAGS  MONTHS  HELP  EXIT</div><div>&nbsp;</div>';
    var body = items.length ? items.map(function (it, i) { return '<button type="button" class="tt-ln' + (i === sel ? ' sel' : '') + '" data-i="' + i + '">' + pad(i + 1, 2) + '  ' + esc(it.label) + ' . . . ' + it.n + '</button>'; }).join('') : '<div>NO FILES YET.</div>';
    out.innerHTML = head + body + (lines.length ? '<div>&nbsp;</div>' + lines.map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') : '');
    var cur = out.querySelector('.sel'); if (cur && cur.scrollIntoView) { cur.scrollIntoView({ block: 'nearest' }); }
  }
  function go(it) { lines = ['LOADING ' + it.label + ' ...']; screen(); setTimeout(function () { root.location.hash = it.hash; toggle(false); }, 250); }
  function run(cmd) {
    cmd = String(cmd || '').trim().toUpperCase(); lines = [];
    if (!cmd) { if (items[sel]) { return go(items[sel]); } return screen(); }
    if (cmd === 'TAGS') { mode = 'tags'; sel = 0; return screen(); }
    if (cmd === 'MONTHS') { mode = 'months'; sel = 0; return screen(); }
    if (cmd === 'EXIT' || cmd === 'QUIT' || cmd === 'CLOSE') { return toggle(false); }
    if (cmd === 'HELP') { lines = ['TYPE A NUMBER FROM THE LIST, OR PART OF A NAME.', 'UP / DOWN ARROWS MOVE THE BAR, ENTER OPENS IT.', 'TAGS = LIST TAGS   MONTHS = LIST MONTHS   EXIT = CLOSE']; return screen(); }
    var n = parseInt(cmd, 10);
    if (String(n) === cmd && items[n - 1]) { return go(items[n - 1]); }
    var hit = items.filter(function (it) { return it.label.indexOf(cmd) === 0; }); if (!hit.length) { hit = items.filter(function (it) { return it.label.indexOf(cmd) > -1; }); }
    if (hit.length === 1) { return go(hit[0]); }
    lines = [hit.length ? hit.length + ' MATCHES. BE MORE SPECIFIC OR TYPE A NUMBER.' : '?SYNTAX ERROR: NO FILE "' + cmd + '". TYPE HELP.']; screen();
  }
  function build() {
    dock = document.createElement('div'); dock.className = 'tt'; dock.setAttribute('role', 'region'); dock.setAttribute('aria-label', 'Tag terminal');
    var kb = ''; for (var i = 0; i < 28; i++) { kb += '<i></i>'; }
    dock.innerHTML = '<button type="button" class="tt-tab" aria-expanded="false"><i></i>TAG-TERM 80 &middot; BROWSE BY TAG</button>' +
      '<div class="tt-box" hidden><div class="tt-bar"><span>TAG-TERM 80</span><button type="button" class="tt-x" aria-label="Close terminal">EXIT</button></div>' +
      '<div class="tt-crt"><div class="tt-out" tabindex="0" aria-live="polite"></div><form class="tt-in" autocomplete="off"><span>&gt;</span><input type="text" aria-label="Terminal command" spellcheck="false" autocapitalize="characters" enterkeyhint="go"></form></div>' +
      '<div class="tt-kb" aria-hidden="false">' + kb + '<button type="button" class="tt-enter" aria-label="Enter key">ENTER</button></div></div>';
    document.body.appendChild(dock);
    dock.querySelector('.tt-tab').addEventListener('click', function () { toggle(true); });
    dock.querySelector('.tt-x').addEventListener('click', function () { toggle(false); });
    dock.querySelector('.tt-enter').addEventListener('click', function () { var inp = dock.querySelector('input'); var v = inp.value; inp.value = ''; run(v); inp.focus(); });
    dock.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var inp = dock.querySelector('input'); var v = inp.value; inp.value = ''; run(v); });
    dock.querySelector('.tt-out').addEventListener('click', function (e) { var b = e.target.closest('.tt-ln'); if (b) { sel = +b.getAttribute('data-i'); go(items[sel]); } });
    dock.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { toggle(false); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; lines = []; screen(); } }
    });
  }
  function toggle(v) {
    if (!dock) { return; }
    open = v === undefined ? !open : v;
    dock.querySelector('.tt-box').hidden = !open; dock.querySelector('.tt-tab').hidden = open; dock.querySelector('.tt-tab').setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { lines = []; mode = 'tags'; sel = 0; screen(); var inp = dock.querySelector('input'); if (inp && !/Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) { inp.focus(); } }
  }
  function mount(k) {
    css(); var main = document.querySelector('main');
    if (!VIEWS[k]) { if (dock) { dock.hidden = true; } if (main) { main.classList.remove('tt-pad'); } return; }
    if (!dock) { build(); }
    dock.hidden = false; if (main) { main.classList.add('tt-pad'); }
  }
  root.TagTerm = { mount: mount, open: function () { toggle(true); } };
})(window);
