/* Special Access Programs: list page (#sap) and program dossier (#opmontego). Data in sap-data.js. */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(v) { return '$' + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var P = function () { return (root.SAP && root.SAP.programs) || []; };
  function art(k, label) { return '<div class="ph art' + (root.FlatArt && root.FlatArt.has(k) ? ' flat' : '') + '">' + (root.FlatArt && root.FlatArt.has(k) ? root.FlatArt.svg(k, label) : '<canvas data-art="' + esc(k) + '" role="img" aria-label="' + esc(label || 'Illustration') + '"></canvas>') + '</div>'; }
  function priceCell(m) { return m.price === 0 ? 'Included' : (m.price == null ? '<span class="sap-tbc">To confirm</span>' : money(m.price) + '<small> ' + esc(m.per) + '</small>'); }
  var CODE = '749103';
  function accHTML(full) {
    var keys = ['1','2','3','4','5','6','7','8','9','*','0','#'].map(function (k) { return '<i data-k="' + k + '">' + k + '</i>'; }).join('');
    return '<section class="acc' + (full ? ' full' : '') + '" aria-label="Clearance check (demo animation, no real credentials)"><div class="acc-top"><span class="acc-lv">SPECIAL ACCESS REQUIRED</span>' + '<span class="acc-btns"><button type="button" class="acc-replay">Retry</button>' + (full ? '' : '<button type="button" class="acc-enter" disabled>Enter</button>') + '</span>' + '</div>' +
      '<div class="acc-main">' + (full ? '<div class="acc-pad" aria-hidden="true">' + keys + '</div>' : '') + '<div class="acc-side"><div class="acc-cells" aria-hidden="true">' + CODE.split('').map(function () { return '<b></b>'; }).join('') + '</div>' +
      '<div class="acc-status" role="status" aria-live="polite">ENTER ACCESS CODE</div><div class="acc-bar" aria-hidden="true"><i></i></div></div></div><p class="acc-fine">Demo animation. No real credentials are used or stored.</p></section>';
  }
  /* "Digitize" transition: the screen breaks into green pixel blocks, the page changes underneath, then the blocks clear to reveal the mission screen. */
  function digitize(go) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { go(); return; }
    var old = document.getElementById('digi'); if (old) { return; }
    var cv = document.createElement('canvas'), w = window.innerWidth, h = window.innerHeight, S = 26, cols = Math.ceil(w / S), rows = Math.ceil(h / S), N = cols * rows;
    cv.id = 'digi'; cv.width = w; cv.height = h; cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:100000;pointer-events:all';
    document.body.appendChild(cv); var g = cv.getContext('2d'), order = [], i, col = ['#0d1117', '#0a2a1a', '#123d27', '#7cf29a'];
    for (i = 0; i < N; i++) { order.push(i); }
    for (i = N - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    var cell = function (k, c) { var x = (k % cols) * S, y = Math.floor(k / cols) * S; if (c) { g.fillStyle = c; g.fillRect(x, y, S - 1, S - 1); } else { g.clearRect(x - 1, y - 1, S + 2, S + 2); } };
    var scan = function () { g.fillStyle = 'rgba(124,242,154,.08)'; for (var y = 0; y < h; y += 4) { g.fillRect(0, y, w, 1); } };
    var label = function () { g.fillStyle = '#0d1117'; g.fillRect(w / 2 - 150, h / 2 - 22, 300, 44); g.strokeStyle = '#7cf29a'; g.strokeRect(w / 2 - 150, h / 2 - 22, 300, 44); g.fillStyle = '#7cf29a'; g.font = '700 15px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText('DIGITIZING MISSION FILE', w / 2, h / 2 + 5); };
    var T1 = 750, T2 = 750, t0 = performance.now(), done = 0;
    (function fill(now) {
      var p = Math.min(1, (now - t0) / T1), upto = Math.floor(p * N);
      for (; done < upto; done++) { var r = Math.random(); cell(order[done], r < .12 ? col[3] : col[Math.floor(r * 3)]); }
      if (p < 1) { requestAnimationFrame(fill); return; }
      scan(); label();
      setTimeout(function () {
        go();
        var t1 = performance.now(), gone = 0;
        (function clear(n2) {
          var q = Math.min(1, (n2 - t1) / T2), upto2 = Math.floor(q * N);
          for (; gone < upto2; gone++) { cell(order[gone], 0); }
          if (q === 1) { g.clearRect(0, 0, w, h); cv.remove(); return; }
          if (q > 0) { g.clearRect(w / 2 - 152, h / 2 - 24, 304, 48); }
          requestAnimationFrame(clear);
        })(t1);
      }, 450);
    })(t0);
  }
  var accTok = 0;
  function runAcc(el) {
    var sec = el.querySelector('.acc'), rev = el.querySelector('#accrev'); if (!sec || !rev) { return; }
    var tok = ++accTok, cells = sec.querySelectorAll('.acc-cells b'), keys = sec.querySelectorAll('.acc-pad i'), st = sec.querySelector('.acc-status'), bar = sec.querySelector('.acc-bar i');
    var live = function () { return tok === accTok && document.body.contains(sec); };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var en0 = sec.querySelector('.acc-enter'); if (en0) { en0.disabled = true; }
    var grant = function () { if (en0) { en0.disabled = false; } sec.classList.add('ok'); st.textContent = 'ACCESS GRANTED · SAP LEVEL 2'; rev.classList.remove('locked'); if (sec.dataset.auto) { setTimeout(function () { if (live()) { digitize(function () { root.__sapPass = 1; location.hash = 'sap'; }); } }, 1100); } };
    sec.classList.remove('ok', 'ver'); rev.classList.add('locked'); st.textContent = 'ENTER ACCESS CODE'; bar.style.width = '0%';
    cells.forEach(function (c) { c.textContent = ''; c.className = ''; });
    if (root.__sapPass && sec.classList.contains('full')) { root.__sapPass = 0; cells.forEach(function (c) { c.textContent = '\u25cf'; }); bar.style.width = '100%'; grant(); return; }
    if (reduce) { cells.forEach(function (c) { c.textContent = '●'; }); bar.style.width = '100%'; grant(); return; }
    var n = 0;
    (function type() {
      if (!live()) { return; }
      if (n < CODE.length) {
        var ch = CODE.charAt(n), c = cells[n], k = sec.querySelector('.acc-pad i[data-k="' + ch + '"]');
        c.textContent = ch; c.className = 'on'; if (k) { k.classList.add('hit'); setTimeout(function () { k.classList.remove('hit'); }, 220); }
        var prev = cells[n - 1]; if (prev) { prev.textContent = '●'; prev.className = ''; }
        n++; setTimeout(type, 420);
      } else {
        cells[n - 1].textContent = '●'; cells[n - 1].className = '';
        sec.classList.add('ver'); st.textContent = 'VERIFYING CLEARANCE...'; var p = 0;
        (function fill() { if (!live()) { return; } p += 5; bar.style.width = Math.min(100, p) + '%'; if (p < 100) { setTimeout(fill, 60); } else { setTimeout(function () { if (live()) { sec.classList.remove('ver'); grant(); } }, 250); } })();
      }
    })();
    var rp = sec.querySelector('.acc-replay'); if (rp && !rp._w) { rp._w = 1; rp.addEventListener('click', function () { runAcc(el); }); }
    var en = sec.querySelector('.acc-enter'); if (en && !en._w) { en._w = 1; en.addEventListener('click', function () { if (!en.disabled) { digitize(function () { root.__sapPass = 1; location.hash = 'sap'; }); } }); }
  }
  function listHTML() {
    return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>Special Access Programs</h1><p class="sub">Clearance required. Each program is a fully planned trip: one resort, a day-by-day plan and priced missions.</p>' +
      w95Shell(P().map(function (p, n) { return '<a class="w95-ic w95-lnk"' + '' + ' href="#' + esc(p.route) + '" aria-label="Open file: ' + esc(p.codename) + '">' + FOLDSVG + '<span>' + esc(p.codename) + '<br><small>' + esc(p.caseNo) + '</small></span></a>'; }).join(''), '', 'Special Access Programs on a computer desktop', ' big') +
      '<p class="note">More programs are being declassified. Want one built for a different destination? <a href="#agent">Open the agent file</a>.</p>';
  }
  var W95CSS = '.w95{max-width:940px;margin:14px auto;font:13px/1.35 Tahoma,"MS Sans Serif","IBM Plex Sans",sans-serif;color:#000}.w95-hint{margin:0 0 6px;font:600 13px "IBM Plex Sans",sans-serif;color:#555}.w95-desk{position:relative;background:#5f9fd8 url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27360%27 height=%27240%27%3E%3Crect width=%27360%27 height=%27240%27 fill=%27%235f9fd8%27/%3E%3Cg fill=%27%23fff%27 opacity=%27.95%27%3E%3Cellipse cx=%2770%27 cy=%2760%27 rx=%2752%27 ry=%2720%27/%3E%3Cellipse cx=%27110%27 cy=%2750%27 rx=%2740%27 ry=%2722%27/%3E%3Cellipse cx=%2740%27 cy=%2768%27 rx=%2730%27 ry=%2714%27/%3E%3Cellipse cx=%27260%27 cy=%27150%27 rx=%2758%27 ry=%2722%27/%3E%3Cellipse cx=%27300%27 cy=%27138%27 rx=%2738%27 ry=%2720%27/%3E%3Cellipse cx=%27225%27 cy=%27158%27 rx=%2730%27 ry=%2714%27/%3E%3Cellipse cx=%27300%27 cy=%2740%27 rx=%2734%27 ry=%2712%27/%3E%3Cellipse cx=%27120%27 cy=%27190%27 rx=%2744%27 ry=%2715%27/%3E%3C/g%3E%3Cg fill=%27%23cfe3f5%27 opacity=%27.8%27%3E%3Cellipse cx=%2775%27 cy=%2772%27 rx=%2746%27 ry=%279%27/%3E%3Cellipse cx=%27262%27 cy=%27162%27 rx=%2752%27 ry=%279%27/%3E%3C/g%3E%3C/svg%3E") repeat;min-height:540px;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;padding:12px;overflow:hidden}' +
    '.w95-desk:has(.w95-icons.big){min-height:480px}.w95-icons.big{grid-auto-flow:row;grid-template-rows:none;grid-template-columns:repeat(auto-fill,118px);grid-auto-rows:104px}.w95-ic{touch-action:none;-webkit-user-drag:none;user-select:none;-webkit-user-select:none}.w95-ic svg{pointer-events:none}.w95-ic.drag{z-index:2;opacity:.85}.w95-ic small{opacity:.9;font-size:10px}.w95-icons{display:grid;grid-auto-flow:column;grid-template-rows:repeat(5,86px);grid-auto-columns:92px;gap:4px}.w95-ic{background:none;border:0;color:#fff;text-shadow:1px 1px 0 #003,0 0 3px #003;text-decoration:none;font:12px/1.2 Tahoma,"IBM Plex Sans",sans-serif;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px;cursor:pointer;text-align:center;border:1px dotted transparent}.w95-ic span{padding:1px 3px;word-break:break-word;background:rgba(0,0,128,.6)}.w95-ic:focus-visible,.w95-ic.sel{outline:none;border-color:#fff}.w95-ic.sel span,.w95-ic:focus-visible span{background:#000080}' +
    '.w95-win{position:absolute;left:50%;transform:translateX(-50%);top:14px;width:min(92%,540px);background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;box-shadow:1px 1px 0 #000,3px 3px 0 rgba(0,0,0,.35);padding:2px;z-index:3}.w95-win[hidden]{display:none}.w95-tt{display:flex;align-items:center;justify-content:space-between;gap:6px;background:linear-gradient(90deg,#000080,#1084d0);color:#fff;font:700 12px Tahoma,"IBM Plex Sans",sans-serif;padding:2px 3px 2px 6px;min-height:20px}.w95-tt span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.w95-tt i{display:flex;gap:2px;font-style:normal}' +
    '.w95-tt button{width:20px;height:18px;padding:0;background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 11px/1 Tahoma,sans-serif;cursor:pointer}.w95-body{background:#fff;color:#000;border:2px solid #808080;border-right-color:#fff;border-bottom-color:#fff;margin-top:2px;padding:6px 8px;font:12px/1.35 "IBM Plex Sans",Tahoma,sans-serif;zoom:.82}.w95-body .pkg-th{flex:0 0 52px;width:52px}.w95-body .pkg-th .ph{height:36px;overflow:hidden}.w95-body h2,.w95-body h3{font-size:14px;margin:6px 0}.w95-body input,.w95-body select,.w95-body textarea{font-size:13px;padding:5px 7px;min-height:0}.w95-body .btn{padding:6px 10px;min-height:0;font-size:12px}.w95-body p{margin:4px 0}.w95-body .ph-link .ph.art{height:auto;aspect-ratio:16/10;max-height:200px;overflow:hidden;margin:2px auto;background:#fff}.w95-body .ph-link .ph.art svg,.w95-body .ph-link .ph.art canvas{width:100%;height:100%;display:block;object-fit:cover}.w95-body .pkg-total{margin-top:8px}.w95-body .dos-l{margin:4px 0;padding-left:18px}' +
    '.w95-bar{position:relative;display:flex;align-items:center;gap:6px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;border-top-color:#fff;padding:3px;min-height:34px}.w95-start,.w95-task{background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;font:700 12px Tahoma,"IBM Plex Sans",sans-serif;padding:3px 8px;min-height:26px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px}.w95-task.on{border-color:#404040 #fff #fff #404040;background:#e0e0e0}.w95-start b{color:#c00}.w95-tasks{display:flex;gap:4px;flex:1;min-width:0;overflow:hidden}.w95-clock{border:1px solid #808080;border-right-color:#fff;border-bottom-color:#fff;padding:3px 8px;font:12px Tahoma,sans-serif}' +
    '.w95-nv{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 6px;background:#c0c0c0;border-bottom:2px solid #808080;font:12px Tahoma,"MS Sans Serif",sans-serif;color:#000}.w95-nb{font:inherit;background:#c0c0c0;color:#000;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;padding:2px 12px;cursor:pointer;min-height:24px}.w95-nb:active{border-color:#404040 #fff #fff #404040}.w95-nb:disabled{color:#808080;cursor:default}' +
    '.w95-menu{position:absolute;left:3px;bottom:36px;width:200px;background:#c0c0c0;border:2px solid #fff;border-right-color:#404040;border-bottom-color:#404040;z-index:9;padding:2px}@media(max-width:520px){.w95-body{zoom:.74}.w95-desk{padding:8px}}'+'.w95-menu[hidden]{display:none}.w95-ml{max-height:132px;overflow-y:auto}.w95-ml small{display:block;background:#808080;color:#fff;font:700 11px Tahoma,sans-serif;padding:2px 8px}.w95-ml button{display:block;width:100%;text-align:left;background:none;border:0;padding:8px 10px;color:#000;font:13px Tahoma,"IBM Plex Sans",sans-serif;cursor:pointer}.w95-ml button:hover,.w95-ml button:focus-visible{background:#000080;color:#fff;outline:none}.w95-win.vid{width:min(92%,460px)}.w95-win.vid video{width:100%;display:block;background:#000}.w95-win.game{width:auto;max-width:92%}.w95-win.game .w95-body{zoom:1;padding:8px}.w95-menu a{display:block;padding:8px 10px;color:#000;text-decoration:none;font:13px Tahoma,"IBM Plex Sans",sans-serif}.w95-menu a:hover,.w95-menu a:focus-visible{background:#000080;color:#fff;outline:none}';
  function w95Shell(icons, wins, label, cls, menuHTML, hint) {
    var games = [['mine', 'Minesweeper'], ['sol', 'Solitaire']].map(function (g) { return '<section class="w95-win game" data-w="' + g[0] + '" data-g="' + g[0] + '" hidden aria-label="' + g[1] + '"><div class="w95-tt"><span>' + g[1] + '</span><i><button type="button" class="w95-min" aria-label="Minimize">_</button><button type="button" class="w95-x" aria-label="Close">x</button></i></div><div class="w95-body"></div></section>'; }).join('');
    var scr = '<div class="w95-desk"><div class="w95-icons' + (cls || '') + '">' + icons + '</div>' + wins + games + '</div>' +
      '<div class="w95-bar"><button type="button" class="w95-start"><b>&#9638;</b> Start</button><span class="w95-tasks"></span><span class="w95-clock" aria-hidden="true">12:00 PM</span><div class="w95-menu" hidden><div class="w95-ml"><small>Games</small><button type="button" data-open="mine">Minesweeper</button><button type="button" data-open="sol">Solitaire</button>' + (menuHTML || '<small>Programs</small><a href="#sap">Special Access Programs</a><a href="#shop">Travel Shop</a><a href="#agent">Ask an agent</a>') + '</div></div></div>';
    return '<style>' + W95CSS + (root.PC90 ? root.PC90.css : '') + '</style><div class="w95" aria-label="' + esc(label) + '"><p class="w95-hint">' + (hint || 'Double-click a folder to open it, or drag it to move it. On a phone, tap.') + '</p>' + (root.PC90 ? root.PC90.wrap(scr) : scr) + '</div>';
  }
  var GAMEICONS = '<button type="button" class="w95-ic" data-w="mine" aria-label="Minesweeper game"><svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><rect x="8" y="4" width="32" height="32" fill="#c0c0c0" stroke="#000" stroke-width="1.5"/><circle cx="24" cy="20" r="8" fill="#000"/><path d="M24 8v24M12 20h24M15 11l18 18M33 11L15 29" stroke="#000" stroke-width="2"/><rect x="20" y="16" width="3" height="3" fill="#fff"/></svg><span>Minesweeper</span></button><button type="button" class="w95-ic" data-w="sol" aria-label="Solitaire game"><svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><rect x="9" y="3" width="26" height="34" rx="3" fill="#fff" stroke="#000" stroke-width="1.5"/><rect x="15" y="6" width="26" height="34" rx="3" fill="#fff" stroke="#000" stroke-width="1.5"/><path d="M28 16c-5-5-10 1-4 7l4 5 4-5c6-6 1-12-4-7z" fill="#c00"/></svg><span>Solitaire</span></button>';
  var FOLDSVG = '<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M2 8h16l4 4h24v26H2z" fill="#e8d44d" stroke="#000" stroke-width="1.5"/><path d="M2 14h44v24H2z" fill="#fff17a" stroke="#000" stroke-width="1.5"/></svg>';
  /* the case file as a Windows 95 desktop: one folder icon per topic; opening one shows it in a window sized to fit its content */
  function dossierFolder(p, rows, sel) {
    var pages = [];
    pages.push(['Host location', '<p><b>' + esc(p.resort.name) + '</b>, ' + esc(p.resort.place) + '.</p><p>' + esc(p.resort.blurb) + ' <a href="' + esc(p.resort.url) + '" target="_blank" rel="noopener">' + esc(p.resort.urlLabel) + '</a></p>']);
    if (p.quote) { pages.push(['Your stay', quoteHTML(p)]); }
    pages.push(['Your mission package', '<p class="pkg-lead">' + esc(p.lead || 'One stay, three missions, one file.') + ' Tick what you want and the total updates.</p><ul class="pkg-list">' + rows + '</ul>' +
      '<div class="pkg-total"><div class="pkg-sum"><span>' + (p.quote ? 'Sample total for two<small>lodging "from" rate + confirmed missions</small>' : 'Missions total for two<small>confirmed missions only; your stay is quoted separately</small>') + '</span><b id="pkgsum">' + money(sumFor(p, sel, 'entry')) + '</b></div><p id="pkgnote" class="pkg-note">' + noteFor(p, sel, 'entry') + '</p><button type="button" class="btn pkg-go" data-go="1">Activate Agent: get my all-in price</button></div>']);
    pages.push(['Field notes', '<ul class="dos-l">' + p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>']);
    p.days.forEach(function (d) {
      var m = d.mission ? p.missions.filter(function (x) { return x.id === d.mission; })[0] : null;
      var extra = d.n === p.days.length ? ' <span class="redact" aria-hidden="true" style="width:8em"></span><span class="sr">hidden until you book</span>' : '';
      pages.push(['Day ' + d.n + ' of ' + p.days.length + ': ' + d.title, '<a class="ph-link" href="' + esc(m ? m.url : p.resort.url) + '" target="_blank" rel="noopener" aria-label="Details for day ' + d.n + '">' + art(d.art, d.title).replace('slice', 'meet') + '</a><p>' + esc(d.text) + extra + '</p>' +
        (m ? '<p class="sap-mp"><b>' + esc(m.name) + '</b><br>' + esc(m.operator) + '<br><b>' + (m.price === 0 ? 'Included' : m.price == null ? 'Price to confirm' : money(m.price) + ' ' + esc(m.per)) + '</b></p><p class="fine">' + esc(m.detail) + '</p>' : '')]);
    });
    pages.push(['Activate Agent', '<form class="lf sap-qf" data-route="' + esc(p.route) + '" novalidate><h3 class="lf-h">Activate Agent</h3><p class="lf-p">Just your name and email. The operation below goes along with your request, and an agent sends you a quote.</p><div class="sap-att"><b>Operation requested</b><br>' + esc(p.codename) + ' (' + esc(p.caseNo) + ')<br>' + esc(p.resort.name) + ', ' + esc(p.nights) + ' nights<br>' + p.missions.map(function (m) { return esc(m.name); }).join(', ') + '</div><label class="lf-l" for="sqf-n">Your name</label><input id="sqf-n" type="text" autocomplete="name" required><label class="lf-l" for="sqf-e">Your email</label><input id="sqf-e" type="email" autocomplete="email" required><p class="lf-err" role="alert" hidden></p><button class="btn lf-go" type="submit">Activate Agent</button></form>']);
    var FOLD = '<svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><path d="M2 8h16l4 4h24v26H2z" fill="#e8d44d" stroke="#000" stroke-width="1.5"/><path d="M2 14h44v24H2z" fill="#fff17a" stroke="#000" stroke-width="1.5"/></svg>', ids = pages.map(function (pg, i) { return i; });
    var icons = pages.map(function (pg, i) { var nm = pg[0].replace(/^Day (\d+) of \d+: .*/, 'Day $1').replace('Your mission package', 'Mission package'); return '<button type="button" class="w95-ic" data-w="' + i + '">' + FOLD + '<span>' + esc(nm) + '</span></button>'; }).join('');
    var wins = pages.map(function (pg, i) {
      return '<section class="w95-win" data-w="' + i + '" hidden aria-label="' + esc(pg[0]) + '"><div class="w95-tt"><span>C:\\' + esc(p.caseNo) + '\\' + esc(pg[0].toUpperCase().slice(0, 34)) + '</span><i><button type="button" class="w95-min" aria-label="Minimize">_</button><button type="button" class="w95-x" aria-label="Close">x</button></i></div><div class="w95-nv"><button type="button" class="w95-nb" data-nv="-1"' + (i ? '' : ' disabled') + '>&lsaquo; Back</button><span>Page ' + (i + 1) + ' of ' + pages.length + '</span><button type="button" class="w95-nb" data-nv="1"' + (i < pages.length - 1 ? '' : ' disabled') + '>Next &rsaquo;</button></div><div class="w95-body">' + pg[1] + '</div></section>';
    }).join('');
    if (p.video) {
      icons += '<button type="button" class="w95-ic" data-w="vid" aria-label="Open the mission preview video"><svg viewBox="0 0 48 40" width="48" height="40" aria-hidden="true"><rect x="4" y="6" width="40" height="28" fill="#222" stroke="#000" stroke-width="1.5"/><g fill="#fff">' + [0, 1, 2, 3, 4].map(function (k) { return '<rect x="' + (7 + k * 7.5) + '" y="8" width="4" height="3"/><rect x="' + (7 + k * 7.5) + '" y="29" width="4" height="3"/>'; }).join('') + '</g><path d="M19 14l12 6-12 6z" fill="#ffd34a" stroke="#000" stroke-width="1"/></svg><span>Mission preview.mp4</span></button>';
      wins += '<section class="w95-win game vid" data-w="vid" hidden aria-label="Mission preview"><div class="w95-tt"><span>Media Player - ' + esc(p.codename) + '.mp4</span><i><button type="button" class="w95-min" aria-label="Minimize">_</button><button type="button" class="w95-x" aria-label="Close">x</button></i></div><div class="w95-body"><video id="sapvid" controls muted loop playsinline preload="metadata" poster="' + esc(p.video.poster) + '" aria-label="15-second preview of ' + esc(p.codename) + '"><source src="' + esc(p.video.src) + '" type="video/mp4"></video><p class="fine">Mission preview &middot; 15 seconds</p></div></section>';
    }
    return w95Shell(icons, wins, 'Case file ' + p.caseNo + ' on a computer desktop');
  }
  (function () { var st = document.createElement('style'); st.textContent = '.sap-att{background:#fff6b8;border:1px dashed #1a1d21;padding:8px 10px;font-size:14px;line-height:1.4;margin:4px 0 6px;color:#1a1d21}.sap-qf{margin:6px;background:#fffef7;color:#1a1d21}'; document.head.appendChild(st); })();
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('form.sap-qf'); if (!f) { return; } e.preventDefault();
    var p = P().filter(function (x) { return x.route === f.getAttribute('data-route'); })[0], nm = f.querySelector('#sqf-n').value.trim(), em = f.querySelector('#sqf-e').value.trim(), er = f.querySelector('.lf-err');
    if (!nm) { er.textContent = 'Please type your name.'; er.hidden = false; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { er.textContent = 'Please type a valid email address.'; er.hidden = false; return; }
    er.hidden = true; if (!p || !root.DealRequest) { return; }
    var lines = (curCtx && curCtx.ctx && curCtx.ctx.lines) || [];
    root.DealRequest.open({ title: 'Special Access Program: ' + p.codename + ' (' + p.caseNo + ')', place: p.resort.name, price: p.quote ? lodge(p, 'entry') : null, priceNote: p.quote ? 'sample lodging from' : '', blurb: p.nights + ' nights at ' + p.resort.name + ' with ' + p.missions.length + ' missions.', source: 'Special Access Programs', url: location.href.split('#')[0] + '#' + p.route, notes: lines.join(' | ') }, { prefill: { name: nm, reach: em, method: 'Email' } });
  });
  function progHTML(route) {
    var p = P().filter(function (x) { return x.route === route; })[0]; if (!p) { return listHTML(); }
    var sel = {}; p.missions.forEach(function (m) { sel[m.id] = true; });
    var days = p.days.map(function (d) {
      var m = d.mission ? p.missions.filter(function (x) { return x.id === d.mission; })[0] : null;
      var extra = d.n === p.days.length ? '<span class="redact" aria-hidden="true" style="width:8em"></span><span class="sr">hidden until you book</span>' : '';
      return '<article class="card sap-day"><a class="ph-link" href="' + esc(m ? m.url : p.resort.url) + '" target="_blank" rel="noopener" aria-label="Details for day ' + d.n + '">' + art(d.art, d.title).replace('slice', 'meet') + '</a><div class="body"><div class="meta">DAY ' + d.n + ' OF ' + p.days.length + '</div><h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + extra + '</p>' +
        (m ? '<p class="sap-mp"><b>' + esc(m.name) + '</b><br>' + esc(m.operator) + '<br><b>' + (m.price === 0 ? 'Included' : m.price == null ? 'Price to confirm' : money(m.price) + ' ' + esc(m.per)) + '</b></p><p class="fine">' + esc(m.detail) + '</p>' : '') + '</div></article>';
    }).join('');
    var ctx = { kind: 'program', title: 'Special Access Program: ' + p.codename, lines: pkgLines(p, sel, 'entry') }; curCtx = { p: p, ctx: ctx };
    var rows = '<li class="pkg-row pkg-base"><span class="pkg-th">' + art(p.art, 'Stay') + '</span><div><b>' + esc(p.resort.name) + ', ' + p.nights + ' nights</b><small>' + esc(p.baseNote || 'Lodging for your dates.') + '</small></div><span class="pkg-p" id="pkgbase">' + (p.quote ? money(lodge(p, 'entry')) + '<i>published "from" rate, not a quote</i>' : '<span class="pkg-q">Your quote</span>') + '</span></li>' +
      p.missions.map(function (m) {
        var inc = m.price === 0, tbc = m.price == null;
        return '<li><label class="pkg-row"><input type="checkbox" checked data-m="' + esc(m.id) + '"' + (inc ? ' disabled' : '') + '><span class="pkg-th">' + art(m.art, m.name) + '</span><div><b>' + esc(m.name) + '</b><small>' + esc(m.operator) + ' &middot; <a href="' + esc(m.url) + '" target="_blank" rel="noopener">price source: ' + esc((m.source || 'listing').replace(/, read.*$/, '').replace(/;.*$/, '')) + '</a></small></div><span class="pkg-p' + (tbc ? ' pkg-q' : '') + '">' + (inc ? 'Included' : tbc ? 'To confirm' : money(m.price) + '<i> x 2 = ' + money(m.price * 2) + '</i>') + '</span></label></li>';
      }).join('');
    return '<a class="crumb" href="#sap">&larr; Special Access Programs</a><h1>' + esc(p.codename) + '</h1><p class="sub">' + esc(p.tagline) + '</p>' +
      (p.video ? '' : '<figure class="pkg-vid pkg-art">' + art(p.art, p.codename) + '</figure>') +
      dossierFolder(p, rows, sel) +
      (root.DiscPit ? root.DiscPit() : '');
  }
  function quoteHTML(p) {
    var q = p.quote; if (!q) { return ''; }
    return '<h2 class="dos-h">Sample quote: ' + esc(q.stay) + ', ' + q.nights + ' nights, ' + q.guests + ' guests</h2>' +
      '<div class="qt-status"><b>Resort status</b><p>' + esc(q.status) + '</p><p class="qt-cav">' + esc(q.caveat) + '</p></div>' +
      '<div class="qt-tiers" role="radiogroup" aria-label="Room type">' + q.tiers.map(function (t, i) {
        return '<label class="qt-tier"><input type="radio" name="qt" value="' + esc(t.id) + '"' + (i === 0 ? ' checked' : '') + '><span class="qt-h"><b>' + esc(t.name) + '</b><em>' + esc(t.cat) + '</em></span><span class="qt-p">' + money(t.perGuest * q.guests * q.nights) + '</span><small>from ' + money(t.perGuest) + ' per guest per night &times; ' + q.guests + ' guests &times; ' + q.nights + ' nights</small><small>' + esc(t.blurb) + '</small></label>';
      }).join('') + '</div>' + discHTML(q) + '<p class="fine">Sources: ' + q.sources.map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a>'; }).join(' &middot; ') + '.</p>';
  }
  /* Required disclosure under the rates. The staleness check runs every time the page is shown. */
  function discHTML(q) {
    var days = null; try { var t = Date.parse(q.checkedISO + 'T12:00:00'); if (!isNaN(t)) { days = Math.floor((Date.now() - t) / 864e5); } } catch (e) { days = null; }
    var stale = days === null || days >= 2;
    return '<div class="qt-disc" role="note"><b>Published rates, not a quote or an offer.</b> Rates last checked ' + esc(q.asOf) + '. ' + esc(q.recheck || 'We re-check them daily.') + ' Your agent confirms the price for your exact dates before anything is booked, and we cannot guarantee a rate, a room or a booking. Taxes, fees and flights are not included.' +
      (stale ? '<span class="qt-stale">Heads up: these rates ' + (days === null ? 'have no check date' : 'were last checked ' + days + ' days ago') + '. Treat them as out of date and ask your agent for today’s price.</span>' : '') + '</div>';
  }
  var curCtx = null;
  function tierOf(p, id) { var q = p.quote; if (!q) { return null; } return q.tiers.filter(function (x) { return x.id === id; })[0] || q.tiers[0]; }
  function lodge(p, id) { var q = p.quote, t = tierOf(p, id); return t ? t.perGuest * q.guests * q.nights : 0; }
  function sumFor(p, sel, tid) { var n = lodge(p, tid); p.missions.forEach(function (m) { if (sel[m.id] && m.price > 0) { n += m.price * 2; } }); return n; }
  function noteFor(p, sel, tid) {
    var tbc = p.missions.filter(function (m) { return sel[m.id] && m.price == null; }).length;
    return (p.quote ? 'Published lodging rate plus confirmed missions' : 'Confirmed missions only') + (tbc ? ' + ' + tbc + ' mission' + (tbc > 1 ? 's' : '') + ' still to confirm' : '') + '. Not a quote: the real ' + (p.quote ? 'resort rate' : 'rental rate') + ' for your dates, taxes and fees come from your advisor.';
  }
  function pkgLines(p, sel, tid) {
    var chosen = p.missions.filter(function (m) { return sel[m.id]; });
    return ['Program: ' + p.codename + ' (' + p.caseNo + ')', 'Resort: ' + p.resort.name + ', ' + p.resort.place, p.nights + ' nights / ' + p.days.length + ' days, 2 adults'].concat(p.quote ? [] : ['Stay: rental quoted separately by property'])
      .concat(chosen.map(function (m) { return 'Mission: ' + m.name + ' (' + (m.price === 0 ? 'included' : m.price == null ? 'price to confirm' : money(m.price) + ' ' + m.per) + ')'; }))
      .concat(p.quote ? ['Rates checked: ' + p.quote.asOf + '. AGENT: re-verify live rates before quoting.', 'Sample room: ' + tierOf(p, tid).name + ' (' + tierOf(p, tid).cat + '), ' + p.quote.stay + ', ' + p.quote.nights + ' nights, ' + p.quote.guests + ' guests. Lodging ' + money(lodge(p, tid)) + ' (published "from" rate; not a quote)'] : []).concat(['Sample total for two (' + (p.quote ? 'lodging "from" rate + ' : '') + 'confirmed missions): ' + money(sumFor(p, sel, tid))]);
  }
  function gateHTML() { return '<a class="crumb" href="#shop">&larr; Back to Travel Shop</a><h1>Special Access</h1><p class="sub">Clearance check in progress. When access is granted the file opens by itself.</p>' + accHTML(false).replace('<section class="acc"', '<section class="acc" data-auto="1"') + '<div class="acc-reveal locked" id="accrev"></div>'; }
  function html(k) { return k === 'sapgate' ? gateHTML() : k === 'sap' ? listHTML() : progHTML(k); }
  function goLink(b) { var h = b.getAttribute('href') || ''; if (/^https?:/i.test(h)) { var a = document.createElement('a'); a.href = h; a.target = '_blank'; a.rel = 'noopener sponsored'; document.body.appendChild(a); a.click(); a.remove(); } else { location.hash = h; } }
  function wire95(w) {
    var desk = w.querySelector('.w95-desk'), tasks = w.querySelector('.w95-tasks'), menu = w.querySelector('.w95-menu'), z = 3, nOpen = 0, coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    var win = function (i) { return w.querySelector('.w95-win[data-w="' + i + '"]'); };
    function fit() { var m = w.querySelector('.w95-icons.big') ? 480 : 540; w.querySelectorAll('.w95-win:not([hidden])').forEach(function (x) { m = Math.max(m, x.offsetTop + x.offsetHeight + 24); }); desk.style.minHeight = m + 'px'; }
    function task(i, on) { var t = tasks.querySelector('[data-w="' + i + '"]'); if (!t) { return; } t.classList.toggle('on', on); }
    function front(i) { var x = win(i); x.style.zIndex = ++z; tasks.querySelectorAll('.w95-task').forEach(function (t) { task(t.dataset.w, t.dataset.w == i); }); }
    function open(i) {
      var x = win(i); if (!x) { return; } if (x.hidden) { x.hidden = false; x.style.top = (14 + 22 * (nOpen++ % 5)) + 'px'; } if (x.dataset.g && !x.dataset.m && root.W95Games) { x.dataset.m = '1'; root.W95Games[x.dataset.g](x.querySelector('.w95-body')); }
      if (!tasks.querySelector('[data-w="' + i + '"]')) { var t = document.createElement('button'); t.type = 'button'; t.className = 'w95-task'; t.dataset.w = i; t.textContent = x.getAttribute('aria-label'); t.addEventListener('click', function () { if (x.hidden) { x.hidden = false; front(i); fit(); } else if (t.classList.contains('on')) { x.hidden = true; task(i, false); fit(); } else { front(i); } }); tasks.appendChild(t); }
      front(i); fit(); try { desk.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { }
    }
    w.addEventListener('click', function (e) {
      var nb = e.target.closest && e.target.closest('.w95-nb'); if (!nb || nb.disabled) { return; }
      var x = nb.closest('.w95-win'), i = +x.dataset.w, j = i + (+nb.dataset.nv), y = win(j); if (!y) { return; }
      var top = x.style.top, left = x.style.left; shut(i); open(j); if (top) { y.style.top = top; } if (left) { y.style.left = left; } fit();
    });
    function stopVid(x) { var v = x.querySelector('video'); if (v) { v.pause(); } }
    function shut(i) { var x = win(i), t = tasks.querySelector('[data-w="' + i + '"]'); stopVid(x); x.hidden = true; if (t) { t.remove(); } fit(); }
    var ics = Array.prototype.slice.call(w.querySelectorAll('.w95-ic')), key = 'w95pos:' + (w.getAttribute('aria-label') || ''), saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { }
    var geo = ics.map(function (b) { return { x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }; });
    ics.forEach(function (b, n) { var g = geo[n], p = saved[n] || g; b.style.position = 'absolute'; b.style.width = g.w + 'px'; b.style.left = Math.min(p.x, Math.max(0, desk.clientWidth - g.w)) + 'px'; b.style.top = p.y + 'px'; b.style.margin = '0'; });
    ics.forEach(function (b, n) {
      b.draggable = false; b.addEventListener('dragstart', function (e) { e.preventDefault(); });
      var lnk = b.tagName === 'A', moved = 0, sx, sy, ox, oy, down = 0;
      function mv(e) {
        if (!down) { return; } var dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 6) { return; } moved = 1; b.classList.add('drag');
        var nx = Math.max(0, Math.min(desk.clientWidth - b.offsetWidth, ox + dx)), ny = Math.max(0, Math.min(desk.scrollHeight - b.offsetHeight, oy + dy)); b.style.left = nx + 'px'; b.style.top = ny + 'px';
      }
      function up() { if (!down) { return; } down = 0; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); b.classList.remove('drag'); if (moved) { saved[n] = { x: b.offsetLeft, y: b.offsetTop }; try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) { } b._moved = 1; setTimeout(function () { b._moved = 0; }, 350); } }
      b.addEventListener('pointerdown', function (e) { if (e.button > 0) { return; } down = 1; moved = 0; sx = e.clientX; sy = e.clientY; ox = b.offsetLeft; oy = b.offsetTop; window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); });
      b.addEventListener('click', function (e) { if (b._moved) { e.preventDefault(); return; } ics.forEach(function (o) { o.classList.remove('sel'); }); b.classList.add('sel'); if (lnk) { if (!coarse && !e.metaKey && !e.ctrlKey) { e.preventDefault(); } return; } if (coarse) { open(b.dataset.w); } });
      b.addEventListener('dblclick', function () { if (b._moved) { return; } if (lnk) { goLink(b); } else { open(b.dataset.w); } });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (lnk) { goLink(b); } else { open(b.dataset.w); } } });
    });
    w.querySelectorAll('.w95-win').forEach(function (x) {
      var i = x.dataset.w; x.addEventListener('pointerdown', function () { front(i); });
      x.querySelector('.w95-x').addEventListener('click', function () { shut(i); });
      x.querySelector('.w95-min').addEventListener('click', function () { stopVid(x); x.hidden = true; task(i, false); fit(); });
    });
    var last = w.querySelectorAll('.w95-win:not(.game)').length - 1, go = w.querySelector('.pkg-go'); if (go) { go.addEventListener('click', function () { open(last); }); }
    w.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.w95-win [data-open]'); if (b) { open(b.dataset.open); } });
    menu.addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) { open(b.dataset.open); } });
    w.querySelector('.w95-start').addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
    document.addEventListener('click', function () { menu.hidden = true; });
    var ck = w.querySelector('.w95-clock'); var tick = function () { if (!document.body.contains(ck)) { return; } var d = new Date(); ck.textContent = (d.getHours() % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + (d.getHours() < 12 ? ' AM' : ' PM'); setTimeout(tick, 20000); }; tick();
  }
  function mount(k, el) {
    if (root.Leads && (k === 'sap' || P().some(function (x) { return x.route === k; }))) { root.Leads.wire(el); }
    if (k === 'book-now' || k === 'sapgate') { runAcc(el); }
    var w95 = el.querySelector('.w95'); if (w95) { wire95(w95); }
    var pk = el.querySelector('.pkg-list'); if (!pk || !curCtx) { return; }
    var p = curCtx.p, ctx = curCtx.ctx, sel = {}, tid = 'entry'; p.missions.forEach(function (m) { sel[m.id] = true; });
    var upd = function () {
      var c = el.querySelector('input[name=qt]:checked'); tid = c ? c.value : 'entry';
      pk.querySelectorAll('input[data-m]').forEach(function (i) { sel[i.getAttribute('data-m')] = i.checked || i.disabled; });
      el.querySelector('#pkgsum').textContent = money(sumFor(p, sel, tid)); el.querySelector('#pkgnote').textContent = noteFor(p, sel, tid);
      var pb = el.querySelector('#pkgbase'); if (pb && p.quote) { pb.innerHTML = money(lodge(p, tid)) + '<i>published "from" rate, not a quote</i>'; }
      var bt = el.querySelector('.pkg-base b'); if (bt && p.quote) { bt.textContent = p.resort.name + ', ' + p.nights + ' nights: ' + tierOf(p, tid).name; }
      ctx.lines = pkgLines(p, sel, tid); var f = el.querySelector('#sapform form'); if (f && root.Leads.refresh) { root.Leads.refresh(f); }
    };
    pk.addEventListener('change', upd); el.querySelectorAll('input[name=qt]').forEach(function (r) { r.addEventListener('change', upd); });
    var v = el.querySelector('#sapvid'); if (v) { v.addEventListener('error', function () { var fg = v.closest('figure') || v.closest('.w95-body'); if (fg) { fg.innerHTML = '<p>This preview could not be loaded.</p>'; } }, true); }
  }
  function gate(inner) { return accHTML() + '<div class="acc-reveal locked" id="accrev">' + inner + '</div>'; }
  root.SAPages = { runAcc: runAcc, w95: { shell: w95Shell, wire: wire95, games: GAMEICONS, esc: esc }, gate: gate, html: html, mount: mount, routes: function () { return ['sap', 'sapgate'].concat(P().map(function (p) { return p.route; })); } };
})(window);
