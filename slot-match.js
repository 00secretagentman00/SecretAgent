/* SLOT MATCH: the little slot machine under "Not sure where to go?" on the Shop page.
   Pull the lever, the three reels spin and always land on three of a kind (cruise ship, plane, house or hotel), then the visitor is taken to the match quiz (#book-now).
   No money or prizes: it is only a fun way into the quiz. SlotMatch.html() returns the markup; clicks are handled by one delegated listener. */
(function (root) {
  'use strict';
  var SYM = [
    /* cruise ship */ '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 30h38l-5 9H11z" fill="#1d3f7a"/><rect x="5" y="28" width="38" height="3" fill="#b3140f"/><rect x="12" y="19" width="22" height="9" fill="#f4f0e0" stroke="#1b1f33" stroke-width="1.5"/><rect x="18" y="12" width="12" height="7" fill="#f4f0e0" stroke="#1b1f33" stroke-width="1.5"/><rect x="29" y="6" width="4" height="8" fill="#d62a1f"/><g fill="#1b1f33"><circle cx="16" cy="23.5" r="1.4"/><circle cx="21" cy="23.5" r="1.4"/><circle cx="26" cy="23.5" r="1.4"/><circle cx="31" cy="23.5" r="1.4"/></g><path d="M2 42q4-3 8 0t8 0 8 0 8 0 8 0 4 0" stroke="#2a6df4" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
    /* plane */ '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M44 22 29 20 19 6c-.4-.6-1-.8-1.7-.6l-1.5.5c-.6.2-.9.8-.7 1.4L19 20 9 22 6 18.5c-.4-.4-.9-.6-1.5-.4l-1.2.4c-.6.2-.9.8-.7 1.4L5 24l-2.4 4.1c-.2.6.1 1.2.7 1.4l1.2.4c.6.2 1.1 0 1.5-.4L9 26l10 2-4 13.5c-.2.6.1 1.2.7 1.4l1.5.5c.7.2 1.3 0 1.7-.6L29 28l15-2c2-.4 2-3.600 0-4z" fill="#d62a1f" stroke="#7a0f0a" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    /* house */ '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24 24 8l18 16z" fill="#b3140f" stroke="#5a0b0b" stroke-width="1.5" stroke-linejoin="round"/><rect x="11" y="24" width="26" height="18" fill="#f1d9a8" stroke="#1b1f33" stroke-width="1.5"/><rect x="20" y="30" width="8" height="12" fill="#7a4a24"/><rect x="13.500" y="27" width="5" height="5" fill="#9fd0f0" stroke="#1b1f33"/><rect x="30" y="27" width="5" height="5" fill="#9fd0f0" stroke="#1b1f33"/><rect x="32" y="10" width="5" height="9" fill="#7a4a24"/></svg>',
    /* hotel */ '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="7" width="28" height="35" fill="#cfd6e4" stroke="#1b1f33" stroke-width="1.5"/><rect x="10" y="7" width="28" height="5" fill="#1d3f7a"/><g fill="#ffd34a" stroke="#1b1f33" stroke-width=".8"><rect x="14" y="16" width="5" height="5"/><rect x="21.500" y="16" width="5" height="5"/><rect x="29" y="16" width="5" height="5"/><rect x="14" y="24" width="5" height="5"/><rect x="21.500" y="24" width="5" height="5"/><rect x="29" y="24" width="5" height="5"/></g><rect x="20" y="33" width="8" height="9" fill="#7a4a24"/><path d="M17 31h14v2H17z" fill="#b3140f"/></svg>'
  ];
  var NAMES = ['cruise ship', 'plane', 'house', 'hotel'];
  /* where each matching trio leads: the Deployment folder, opened, with its match-quiz post-it glowing */
  var V = 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI';
  var DEST = [{ tab: 'Cruises', pit: '#cruisequiz', say: 'ALL ABOARD!' }, { tab: 'Flights', pit: '#flights', say: 'CLEARED FOR TAKEOFF!' }, { tab: 'Vacation rentals', pit: '#rentalquiz', say: 'WELCOME HOME!' }, { tab: 'Hotels', pit: '#hotelquiz', say: 'CHECKING IN!' }];
  var pend = null;
  var CSS = '.sm-m{position:relative;display:flex;align-items:flex-start;justify-content:center;margin:12px auto 2px;padding-right:34px}' +
    '.sm-box{position:relative;width:min(250px,72vw);padding:30px 12px 16px;border-radius:16px 16px 10px 10px;background:linear-gradient(180deg,#e0392f,#b3140f 55%,#7d0c0a);box-shadow:inset 0 0 0 3px #ffd34a,inset 0 0 0 6px #7d0c0a,0 6px 0 #4a0707,0 12px 18px rgba(0,0,0,.35)}' +
    '.sm-top{position:absolute;left:50%;top:-12px;transform:translateX(-50%);padding:3px 12px;background:#1b1f33;color:#ffd34a;border:2px solid #ffd34a;border-radius:6px;font:900 11px/1.2 "Special Elite","Courier New",monospace;letter-spacing:.14em;white-space:nowrap}' +
    '.sm-win{display:flex;gap:6px;padding:8px;background:#14161d;border-radius:8px;box-shadow:inset 0 3px 8px #000}' +
    '.sm-reel{position:relative;flex:1;aspect-ratio:1/1.05;overflow:hidden;border-radius:5px;background:linear-gradient(180deg,#cfc7ae,#fffdf2 30%,#fffdf2 70%,#cfc7ae)}' +
    '.sm-reel::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.35),transparent 28%,transparent 72%,rgba(0,0,0,.35))}' +
    '.sm-strip{position:absolute;left:0;right:0;top:0;height:500%;will-change:transform}.sm-strip>div{height:20%;display:flex;align-items:center;justify-content:center;padding:10%;box-sizing:border-box}.sm-strip svg{width:100%;height:100%;display:block}' +
    '.sm-line{position:absolute;left:4px;right:4px;top:50%;height:0;border-top:2px dashed rgba(179,20,15,.6);z-index:2;pointer-events:none}' +
    '.sm-msg{margin-top:9px;min-height:15px;text-align:center;font:900 12px/1.2 "Courier New",monospace;letter-spacing:.12em;color:#ffd34a;text-shadow:0 1px 0 #4a0707}' +
    '.sm-m.win .sm-box{animation:smWin .35s ease-in-out 4}.sm-m.win .sm-reel{box-shadow:0 0 0 3px #ffd34a,0 0 16px 4px rgba(255,211,74,.9)}@keyframes smWin{50%{filter:brightness(1.35)}}' +
    '.sm-lever{position:absolute;right:0;top:34px;width:34px;height:100px;padding:0;border:0;background:transparent;cursor:pointer;touch-action:manipulation}' +
    '.sm-lever:focus-visible{outline:3px solid #2a6df4;outline-offset:2px;border-radius:8px}' +
    '.sm-arm{position:absolute;left:11px;bottom:12px;width:10px;height:70px;border-radius:5px;background:linear-gradient(90deg,#8a8f9c,#f2f4f8 45%,#6a6f7c);transform-origin:50% 100%;transition:transform .28s cubic-bezier(.4,0,.2,1)}' +
    '.sm-arm::before{content:"";position:absolute;left:-8px;top:-18px;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 36% 28%,#ff9a8a,#d62a1f 60%,#7d0c0a);box-shadow:0 2px 0 #4a0707}' +
    '.sm-base{position:absolute;left:4px;bottom:0;width:26px;height:20px;border-radius:6px;background:linear-gradient(180deg,#8a8f9c,#4a4f5c);box-shadow:0 2px 0 #22242f}' +
    '.sm-lever.pulled .sm-arm{transform:scaleY(-.55)}' +
    '.sm-hint{margin:6px 0 0;font:700 12px/1.3 "Courier New",monospace;color:#5b6074;text-align:center}' +
    '.qquiz-call{flex-direction:row!important;flex-wrap:wrap;justify-content:center;align-items:center!important;gap:6px 24px!important}.qc-txt .qc-h{white-space:nowrap}.qc-txt{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;flex:0 1 250px}.qquiz-call .sm-m{margin:12px 0 2px}@media(max-width:560px){.qc-txt .qc-h{white-space:normal}.qc-txt{flex:0 0 auto;align-items:center;text-align:center}}' +
    '.qquiz-call{gap:2px 18px!important;margin:4px 0 0!important}.qquiz-call .sm-m{margin:10px 0 0;padding-right:24px}.qquiz-call .sm-box{width:150px;padding:17px 8px 8px;border-radius:10px 10px 7px 7px;box-shadow:inset 0 0 0 2px #ffd34a,inset 0 0 0 4px #7d0c0a,0 4px 0 #4a0707,0 7px 10px rgba(0,0,0,.3)}' +
    '.qquiz-call .sm-top{top:-9px;padding:2px 7px;font-size:8px;border-width:1.5px;border-radius:4px}.qquiz-call .sm-win{gap:4px;padding:5px;border-radius:5px}.qquiz-call .sm-msg{margin-top:5px;min-height:10px;font-size:8px;letter-spacing:.06em}' +
    '.qquiz-call .sm-lever{top:20px;width:24px;height:64px}.qquiz-call .sm-arm{left:8px;bottom:8px;width:7px;height:42px}.qquiz-call .sm-arm::before{left:-6px;top:-13px;width:19px;height:19px}.qquiz-call .sm-base{left:3px;width:18px;height:13px;border-radius:4px}' +
    '.qquiz-call .qc-h{font-size:clamp(12px,2.6vw,15px)}.qquiz-call .qc-s{font-size:clamp(11px,2.6vw,12px)}.qquiz-call .qc-txt{flex-basis:190px}main[data-view=shop] .qwrap{margin-bottom:6px!important}' +
    '@media(min-width:1100px){main[data-view=shop]{position:relative}main[data-view=shop] .qquiz-call{position:absolute!important;top:100px;right:6px;width:385px;flex-wrap:nowrap!important;margin:0!important;justify-content:flex-end}main[data-view=shop] .qquiz-call .qc-txt{flex:0 1 195px}}@media(max-width:560px){.qquiz-call{flex-wrap:nowrap!important;gap:0 4px!important}.qquiz-call .qc-txt{flex:1 1 100px;min-width:0}.qquiz-call .sm-m{flex:0 0 auto}}' +
    'main[data-view=shop] .qrow,main[data-view=shop] .shopsq{aspect-ratio:1.55/1!important;gap:8px!important}main[data-view=shop] .quick h2{font-size:20px!important;margin:0 0 6px!important}main[data-view=shop] .qsub{margin:0 0 6px!important;font-size:14px}main[data-view=shop] .shopsq{margin:8px 0 4px!important}main[data-view=shop] .qrow .btn svg{width:26px;height:26px}main[data-view=shop] .qrow .btn{font-size:13px;gap:3px}' +
    'main[data-view=shop] .ncard{height:auto!important;min-height:0!important;margin:14px 0 6px;padding:24px 10px 8px 26px}main[data-view=shop] .nc-h{font-size:16px;line-height:22px}main[data-view=shop] .nc-l .nc-i{line-height:14px!important;min-height:14px!important;font-size:11px!important}main[data-view=shop] .nc-l li{line-height:14px}main[data-view=shop] .nc-hint{margin:0;line-height:13px}main[data-view=shop] .qwrap{margin-bottom:0!important}' +
    '.sm-pulse{animation:smPulse .9s ease-in-out infinite!important;position:relative;z-index:5}@keyframes smPulse{0%,100%{box-shadow:0 0 0 3px #fff,0 0 10px 3px rgba(255,211,74,.7)}50%{box-shadow:0 0 0 5px #fff,0 0 26px 10px rgba(255,211,74,1)}}' +
    '.qquiz-call .sm-m{transform:translateY(-17px)}' +
    '.qquiz-call .qc-txt{display:block!important;flex-basis:auto!important;text-align:left}.qquiz-call .qc-txt .qc-h,.qquiz-call .qc-txt .qc-s{display:inline!important;white-space:nowrap}.qquiz-call .qc-txt .qc-h{margin-right:.4em}@media(max-width:520px){.qquiz-call .qc-txt .qc-h,.qquiz-call .qc-txt .qc-s{white-space:normal}}' +
    '.qc-go{color:#b3140f;font-weight:700;text-decoration:underline;text-underline-offset:3px}.qc-go:hover,.qc-go:focus-visible{color:#7d0c0a;background:#ffd34a}@media(min-width:1100px){main[data-view=shop] .qquiz-call{width:auto}}' +
    '@media(max-width:720px){main[data-view=shop] .shopsq .pit-warn{padding:7px 5px 4px!important;gap:2px!important;overflow:hidden}main[data-view=shop] .shopsq .pit-warn strong{font-size:clamp(9px,2.5vw,13px)!important;line-height:1.05!important}main[data-view=shop] .shopsq .pit-warn span{font-size:clamp(8px,2.2vw,11px)!important;line-height:1.1!important}}' +
    '@media(min-width:721px){main[data-view=shop] .qwrap{align-items:flex-start}main[data-view=shop] .qwrap .qrow,main[data-view=shop] .qwrap .shopsq,main[data-view=shop] .qwrap .ncard{margin-top:0!important;align-self:flex-start}}' +
    '@media(max-width:720px){main[data-view=shop] .qquiz-call{margin-bottom:38px!important;position:relative;top:-10px}}' +
    '@media(prefers-reduced-motion:reduce){.sm-m.win .sm-box{animation:none}.sm-arm{transition:none}}' +
    '.sm-prize{max-width:340px;margin:14px auto 4px;padding:12px 14px;border:2px dashed #1b1f33;background:#fff7df;color:#1b1f33;text-align:left;border-radius:6px}.sm-prize b{display:block;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#A52A22;margin-bottom:4px}.sm-prize p{margin:4px 0;font:14px/1.4 "IBM Plex Sans",sans-serif}.sm-prize a{display:inline-block;margin:6px 8px 0 0;font:700 14px "IBM Plex Sans",sans-serif;padding:9px 14px;border:2px solid #1b1f33;border-radius:6px;background:#ffd34a;color:#1b1f33;text-decoration:none;min-height:40px}.sm-prize a.alt{background:#fff}.sm-prize,.sm-prize p,.sm-prize strong{color:#1b1f33!important}.sm-prize b{color:#8a1a14!important}.sm-prize a:not(.alt){background:#ffd34a!important;color:#1b1f33!important}.sm-prize a.alt{background:#fff!important;color:#1b1f33!important}.sm-prize small{color:#3d4254!important;display:block;font-size:12px;color:#5b6074;margin-top:6px}';
  function css() { if (document.getElementById('sm-css')) { return; } var s = document.createElement('style'); s.id = 'sm-css'; s.textContent = CSS; document.head.appendChild(s); }
  function html() {
    css();
    var strip = SYM.concat([SYM[0]]).map(function (s) { return '<div>' + s + '</div>'; }).join('');
    var reel = '<div class="sm-reel"><div class="sm-strip" data-pos="0">' + strip + '</div></div>';
    return '<div class="sm-m" data-slot><div class="sm-box"><div class="sm-top">MATCH 3 TO START</div><div class="sm-win" role="img" aria-label="Slot machine with three reels showing a cruise ship, a plane, a house and a hotel">' + reel + reel + reel + '<span class="sm-line"></span></div><div class="sm-msg" role="status" aria-live="polite">PULL THE LEVER</div></div>' +
      '<button type="button" class="sm-lever" aria-label="Pull the lever. The slot machine will match you to a trip and open the quiz."><span class="sm-arm"></span><span class="sm-base"></span></button></div>';
  }
  css();
  var busy = false;
  function size(m) { var r = m.querySelector('.sm-reel'), h = r.clientHeight || r.getBoundingClientRect().height; return h; }
  function draw(strip, pos, h) { var p = ((pos % 4) + 4) % 4; strip.style.transform = 'translateY(' + (-p * h) + 'px)'; }
  function spin(m) {
    if (busy) { return; } busy = true;
    var lever = m.querySelector('.sm-lever'), msg = m.querySelector('.sm-msg'), h = size(m), target = Math.floor(Math.random() * 4);
    var strips = [].slice.call(m.querySelectorAll('.sm-strip')), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    m.classList.remove('win'); lever.classList.add('pulled'); setTimeout(function () { lever.classList.remove('pulled'); }, 420); msg.textContent = 'SPINNING...';
    var t0 = performance.now(), starts = strips.map(function (s) { return Math.ceil(parseFloat(s.getAttribute('data-pos')) || 0); });
    var ends = starts.map(function (st, i) { return st + 4 * (reduce ? 0 : 3 + i * 2) + (((target - st) % 4) + 4) % 4; });
    var durs = [1200, 1700, 2200].map(function (d) { return reduce ? 1 : d; });
    function frame(now) {
      var done = 0;
      strips.forEach(function (s, i) {
        var t = Math.min(1, (now - t0) / durs[i]), e = 1 - Math.pow(1 - t, 3), pos = starts[i] + (ends[i] - starts[i]) * e;
        s.setAttribute('data-pos', pos); draw(s, pos, h); if (t >= 1) { done++; }
      });
      if (done < 3) { requestAnimationFrame(frame); } else { win(m, target); }
    }
    requestAnimationFrame(frame);
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  /* today's board: up to 20 real, priced deals chosen from the site's deal data, and a different set each day (never invented) */
  function dayKey() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function board() {
    var all = [], key = String(dayKey());
    (window.DEALS || []).filter(function (d) { return !d.sample && d.url && d.price > 0; }).forEach(function (d) {
      var txt = d.title + ' ' + (d.per || ''), t = d.type === 'cruise' ? 0 : /flights?/i.test(txt) && !/not shown|hotel only/i.test(txt) ? 1 : 3;
      all.push({ t: t, title: d.title, price: money(d.price) + ' for two', pp: d.price / 2, u: d.url, src: d.seen, id: d.id || d.title });
    });
    (window.LASTMIN || []).filter(function (d) { return d.url && d.totalPP > 0; }).forEach(function (d) {
      var fl = /with flights|flights included/i.test(d.title) && !/not shown/i.test(d.title);
      all.push({ t: fl ? 1 : 3, title: d.title, price: money(d.totalPP) + ' per person', pp: d.totalPP, u: d.url, src: d.seen, id: 'lm' + d.n });
    });
    all.sort(function (a, b) { return hash(String(a.id) + key) - hash(String(b.id) + key); });
    return { day: all.slice(0, 20), all: all };
  }
  var LBL = ['cruise', 'flight package', 'rental', 'hotel'];
  function cheapest(t) {
    var b = board(), pool = b.day.filter(function (x) { return x.t === t; });
    if (t === 2) { return null; }
    if (!pool.length) { pool = b.all.filter(function (x) { return x.t === t; }); }
    if (!pool.length) { return null; }
    var pick = pool[Math.floor(Math.random() * pool.length)];
    return { label: LBL[t], title: pick.title, price: pick.price, u: pick.u, src: pick.src };
  }
  function greatDeal() { var b = board(); var best = null; b.day.forEach(function (x) { if (!best || x.pp < best.pp) { best = x; } }); return best; }
  function prize(m, target) {
    var old = m.parentNode.querySelector('.sm-prize'); if (old) { old.remove(); }
    var c = cheapest(target), gd = greatDeal(), card = document.createElement('div'); card.className = 'sm-prize'; card.setAttribute('role', 'status');
    var q = '<a class="alt sm-quiz" href="#quiz" data-t="' + target + '">Let Marisol match you to a trip</a>';
    card.innerHTML = c ? '<b>Jackpot! Today\u2019s ' + c.label + ' deal</b><p>' + c.title.replace(/</g, '&lt;') + '</p><p><strong>' + c.price + '</strong></p><a href="' + c.u + '" target="_blank" rel="noopener sponsored">See this deal</a>' + q + '<small>One of today\u2019s picks from our deal board, as last checked' + (c.src ? ' (' + String(c.src).replace(/</g, '&lt;') + ')' : '') + '. Prices change, so confirm on the partner page.</small>'
      : '<b>Jackpot! Vacation rental</b><p>Rental prices change by the night, so set your dates on Vrbo to see the live price.</p>' + (gd ? '<p><strong>Great deal today:</strong> ' + gd.title.replace(/</g, '&lt;') + ' for ' + gd.price + '. <a href="' + gd.u + '" target="_blank" rel="noopener sponsored">See it</a></p>' : '') + '<a href="'+V+'" target="_blank" rel="noopener sponsored">Find a rental on Vrbo</a><a class="alt sm-quiz" href="#rentalquiz">Want to take the rental quiz first?</a>' + q;
    card.insertAdjacentHTML('afterbegin', '<button type="button" class="sm-x" aria-label="Close this deal box">&times;</button>');
    var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'alt sm-nap'; nb.textContent = 'Write it on a napkin'; var lnk = card.querySelector('a[target]') || card.querySelector('a'); card.insertBefore(nb, card.querySelector('small') || null);
    card._deal = c ? { label: c.label, title: c.title, price: c.price, u: c.u } : { label: 'vacation rental', title: 'Browse vacation rentals on Vrbo', price: '', u: V };
    m.insertAdjacentElement('afterend', card);
  }
  function napkin(card) {
    var d = card._deal || {}, when = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), esc = function (x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    card.classList.add('napkin'); card.setAttribute('role', 'status');
    card.innerHTML = '<button type="button" class="sm-x" aria-label="Close the napkin">&times;</button><div class="nap-in"><p class="nap-h">Deal to remember</p><p class="nap-t">' + esc(d.label ? 'Today\u2019s ' + d.label + ' deal:' : '') + '<br>' + esc(d.title) + '</p>' + (d.price ? '<p class="nap-p">' + esc(d.price) + '</p>' : '') + '<p class="nap-s">Checked ' + esc(when) + '. Prices change, so confirm before you book.</p>' +
      '<div class="nap-a">' + '<a href="' + esc(d.u) + '" target="_blank" rel="noopener sponsored">' + (d.u === V ? 'Find a rental on Vrbo' : 'See this deal') + '</a>' + '<button type="button" class="alt sm-copy">Copy the note</button></div></div>';
    card._note = 'Deal to remember: ' + (d.label ? 'today\u2019s ' + d.label + ' deal - ' : '') + d.title + (d.price ? ', ' + d.price : '') + ' (checked ' + when + '; prices change, so confirm before you book).';
  }
  document.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('.sm-x'); if (x) { var c0 = x.closest('.sm-prize'); if (c0) { c0.remove(); } try { speechSynthesis.cancel(); } catch (er) { } document.querySelectorAll('.lb-slotsay').forEach(function (b) { b.remove(); }); return; }
    var nb = e.target.closest && e.target.closest('.sm-nap'); if (nb) { var c1 = nb.closest('.sm-prize'); if (c1) { napkin(c1); } return; }
    var cp = e.target.closest && e.target.closest('.sm-copy'); if (cp) { var c2 = cp.closest('.sm-prize'), tx = c2 && c2._note || ''; var ok = function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy the note'; }, 1800); }; try { navigator.clipboard.writeText(tx).then(ok, function () { cp.textContent = 'Select and copy'; }); } catch (er) { cp.textContent = 'Select and copy'; } }
  });
  function win(m, target) {
    var msg = m.querySelector('.sm-msg'), d = DEST[target]; m.classList.add('win'); msg.textContent = d.say;
    busy = false; prize(m, target); setTimeout(function () { m.classList.remove('win'); }, 1600);
    try { m.dispatchEvent(new CustomEvent('smwin', { bubbles: true, detail: { target: target, deal: cheapest(target), say: d.say } })); } catch (e) { }
  }
  function arrive() {
    var d = pend; pend = null; if (!d) { return; }
    var art = [].slice.call(document.querySelectorAll('.fl')).filter(function (a) { var t = a.querySelector('.fl-tab'); return t && t.textContent.trim() === d.tab; })[0]; if (!art) { return; }
    var cov = art.querySelector('.fl-cover'); art.scrollIntoView({ block: 'start' }); if (cov && !cov.hidden) { cov.click(); }
    setTimeout(function () {
      var p = art.querySelector('.pit-link[href="' + d.pit + '"]'); if (!p) { return; }
      p.scrollIntoView({ block: 'center' }); p.classList.add('sm-pulse'); setTimeout(function () { p.classList.remove('sm-pulse'); }, 9000);
    }, 1300);
  }
  document.addEventListener('click', function (e) { var qz = e.target.closest && e.target.closest('.sm-quiz'); if (qz) { return; } var l = e.target.closest && e.target.closest('.sm-lever'); if (l) { e.preventDefault(); spin(l.closest('.sm-m')); } });
  window.addEventListener('hashchange', function () { busy = false; if (pend && location.hash === '#book-now') { setTimeout(arrive, 350); } });

  /* the lobby slot machine: a standing casino cabinet with a lit marquee, a coin tray and a side lever */
  var CAB_CSS = '.lb-slotw{position:absolute;z-index:4;left:86%;bottom:2%;width:190px;transform-origin:50% 100%;line-height:normal}' +
    '.sm-cab{position:relative;width:190px;padding:0 0 0;filter:drop-shadow(0 10px 10px rgba(0,0,0,.55))}' +
    '.sm-cab .sm-mq{position:relative;margin:0 6px;height:34px;border-radius:16px 16px 4px 4px;background:linear-gradient(180deg,#ffd34a,#c98f00);border:2px solid #4a2a05;display:flex;align-items:center;justify-content:center;font:900 13px "Special Elite","Courier New",monospace;color:#7d0c0a;letter-spacing:.08em;text-shadow:0 1px 0 #fff3a0}' +
    '.sm-cab .sm-bulbs{position:absolute;left:8px;right:8px;top:-4px;display:flex;justify-content:space-between;pointer-events:none}.sm-cab .sm-bulbs i{width:8px;height:8px;border-radius:50%;background:#fff6c0;box-shadow:0 0 6px 2px #ffd34a;animation:smBulb 1s steps(2) infinite}.sm-cab .sm-bulbs i:nth-child(even){animation-delay:.5s}@keyframes smBulb{0%{opacity:1}100%{opacity:.25}}' +
    '.sm-cab .sm-m{margin:0;padding:0 26px 0 0;justify-content:flex-start}.sm-cab .sm-box{width:170px;margin:0 0 0 6px;padding:16px 9px 10px;border-radius:4px 4px 10px 10px;box-shadow:inset 0 0 0 2px #ffd34a,inset 0 0 0 4px #7d0c0a,0 5px 0 #4a0707}' +
    '.sm-cab .sm-top{font-size:8px;top:-8px}.sm-cab .sm-win{gap:3px;padding:5px}.sm-cab .sm-msg{font-size:8.5px;margin-top:6px;min-height:11px}' +
    '.sm-cab .sm-lever{right:4px;top:46px;width:26px;height:78px}.sm-cab .sm-arm{left:9px;width:7px;height:52px}.sm-cab .sm-base{width:20px;height:15px;left:3px}' +
    '.sm-cab .sm-body{margin:0 6px;height:30px;background:linear-gradient(180deg,#a30f0b,#4a0707);border:2px solid #4a2a05;border-top:0;border-radius:0 0 6px 6px;display:flex;align-items:center;justify-content:space-between;padding:0 12px}' +
    '.sm-cab .sm-slot{width:38px;height:8px;border-radius:2px;background:#0b0b10;border:1.5px solid #ffd34a}.sm-cab .sm-tray{margin:2px 14px 0;height:16px;border-radius:2px 2px 8px 8px;background:linear-gradient(180deg,#1a1a22,#05050a);border:2px solid #ffd34a;position:relative}.sm-cab .sm-tray:after{content:"";position:absolute;left:24px;right:24px;top:2px;height:4px;background:#000;border-radius:2px}' +
    '.sm-cab .sm-legs{height:7px;margin:0 16px;background:linear-gradient(180deg,#4a2a05,#1b0f02)}' +
    '.sm-cab .sm-prize{position:absolute;right:0;left:auto;bottom:calc(100% + 8px);transform:none;width:250px;margin:0;z-index:8;line-height:1.35;box-shadow:0 8px 20px rgba(0,0,0,.5);max-height:60vh;overflow:auto}' +
    '.sm-cab .sm-side{position:absolute;top:30px;bottom:52px;width:9px;display:flex;flex-direction:column;justify-content:space-between;z-index:2;pointer-events:none}.sm-cab .sm-side.l{left:-5px}.sm-cab .sm-side.r{right:-5px}' +
    '.sm-cab .sm-side.l{flex-direction:column-reverse}' +
    '.sm-cab .bl{display:block;width:8px;height:8px;border-radius:50%;background:#fff6c0;box-shadow:0 0 6px 2px #ffd34a;opacity:.3;animation:smCh 2.4s linear infinite;animation-delay:calc(var(--i) * .11s)}' +
    '.sm-cab .sm-bulbs i{animation:smCh 2.4s linear infinite!important;animation-delay:calc(var(--i) * .11s)!important}' +
    '@keyframes smCh{0%,60%,100%{opacity:.28;transform:scale(.9)}10%,18%{opacity:1;transform:scale(1.25)}}' +
    '.sm-cab.spin .bl{animation-duration:.55s!important;animation-delay:calc(var(--i) * .025s)!important}' +
    '.sm-cab.zone0 .bl[data-z="0"],.sm-cab.zone1 .bl[data-z="1"],.sm-cab.zone2 .bl[data-z="2"]{animation:smZone .28s steps(2) 2!important;opacity:1}@keyframes smZone{50%{opacity:.15}}' +
    '.sm-cab.jackpot .bl{animation:smBurst 2.6s linear 1!important;animation-delay:calc(var(--c,0) * .09s)!important}@keyframes smBurst{0%{opacity:.2}8%,16%{opacity:1;transform:scale(1.5)}24%{opacity:.2}32%,40%{opacity:1;transform:scale(1.5)}48%{opacity:.2}56%,64%{opacity:1;transform:scale(1.5)}72%{opacity:.2}80%,100%{opacity:1}}' +
    '.sm-cab .sm-panel{margin:0 6px;height:74px;background:linear-gradient(180deg,#8d0d09,#5e0907);border:2px solid #4a2a05;border-top:0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;padding:6px 10px;box-sizing:border-box;position:relative}' +
    '.sm-cab .sm-dsp{font:800 11px "IBM Plex Mono",monospace;letter-spacing:.2em;color:#ffd34a;background:#0b0b10;border:2px solid #ffd34a;border-radius:3px;padding:3px 14px;box-shadow:0 0 8px rgba(255,211,74,.7) inset}.sm-cab.spin .sm-dsp{animation:smBlink .3s steps(2) infinite}@keyframes smBlink{50%{opacity:.3}}' +
    '.sm-cab .sm-btns{display:flex;gap:10px}.sm-cab .sm-btns i{width:20px;height:20px;border-radius:50%;border:2px solid #4a2a05;background:radial-gradient(circle at 35% 30%,#fff3a0,#ffb400 55%,#8a5600)}.sm-cab .sm-btns i:nth-child(2){background:radial-gradient(circle at 35% 30%,#ffd0cc,#e5322d 55%,#7a0f0b)}.sm-cab .sm-btns i:nth-child(3){background:radial-gradient(circle at 35% 30%,#d0ffd8,#2fbf5a 55%,#0f5a26)}' +
    '.sm-cab .sm-coin{width:46px;height:7px;border-radius:2px;background:#0b0b10;border:1.5px solid #ffd34a}' +
    '.sm-cab .sm-kick{margin:0 6px;height:84px;background:linear-gradient(90deg,#5e0907,#a30f0b 50%,#5e0907);border:2px solid #4a2a05;border-top:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:inset 0 0 0 4px #7d0c0a,inset 0 0 0 6px #ffd34a}.sm-cab .sm-kick b{font:900 15px "Special Elite","Courier New",monospace;color:#ffd34a;letter-spacing:.1em;text-shadow:0 2px 0 #4a0707}.sm-cab .sm-kick small{font:700 8px "IBM Plex Mono",monospace;color:#ffe9b8;letter-spacing:.1em}' +
    '.lb-slotchar{position:absolute;z-index:5;width:70px;height:150px;pointer-events:none;transform-origin:50% 100%;opacity:0;transition:opacity .5s}.lb-slotchar.on{opacity:1}.lb-slotchar svg{width:100%;height:100%;overflow:visible;display:block}' +
    '.lb-slotchar .lg{transform-origin:50% 0;animation:lcStep .5s ease-in-out infinite alternate}.lb-slotchar .lg2{animation-direction:alternate-reverse}.lb-slotchar:not(.walk) .lg{animation:none}@keyframes lcStep{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}' +
    '.lb-slotchar.walk svg{animation:lcBob .5s ease-in-out infinite alternate}@keyframes lcBob{from{transform:translateY(0)}to{transform:translateY(-3px)}}' +
    '.lb-slotchar.twirl svg{animation:lcTwirl 1.1s ease-in-out 1}@keyframes lcTwirl{0%{transform:rotateY(0)}100%{transform:rotateY(720deg)}}' +
    '.lb-slotchar .arm{transform-origin:50% 0;transition:transform .35s}.lb-slotchar.pull .arm{transform:rotate(-95deg)}' +
    '.lb-slotsay{position:absolute;z-index:6;max-width:240px;background:#fffdf3;color:#1b1f33;border:2px solid #1b1f33;border-radius:10px;padding:8px 10px;font:600 13px/1.35 Inter,system-ui,sans-serif;box-shadow:0 4px 10px rgba(0,0,0,.5);pointer-events:none}.lb-slotsay:after{content:"";position:absolute;left:34px;bottom:-9px;border:8px solid transparent;border-top:9px solid #1b1f33;border-bottom:0}' +
    '@media (prefers-reduced-motion:reduce){.sm-cab .bl,.sm-cab .sm-bulbs i{animation:none!important;opacity:.9}.lb-slotchar svg,.lb-slotchar .lg{animation:none!important}}' +
    '.sm-prize{position:relative;transition:transform .18s ease}.sm-cab .sm-prize:hover,.sm-cab .sm-prize:focus-within,.sm-cab .sm-prize:active{transform:scale(1.7);transform-origin:100% 100%;z-index:30;box-shadow:0 14px 34px rgba(0,0,0,.6)}.sm-prize:hover{transform:scale(1.35)}.sm-prize.napkin:hover{transform:rotate(-1.6deg) scale(1.35)}.sm-cab .sm-prize.napkin:hover{transform:rotate(-1.6deg) scale(1.7)}.sm-prize .sm-x{position:absolute;top:4px;right:6px;width:26px;height:26px;border:0;background:transparent;color:#1b1f33;font:700 20px/1 Arial,sans-serif;cursor:pointer;border-radius:50%}.sm-prize .sm-x:hover,.sm-prize .sm-x:focus-visible{background:rgba(27,31,51,.12);outline:none}.sm-prize b{padding-right:24px;display:block}.sm-prize .sm-nap{display:block;margin:6px 0;font:inherit;font-size:13px;cursor:pointer;padding:7px 10px;border:2px solid #1b1f33;border-radius:6px;background:#fff;color:#1b1f33}' +
    '.sm-prize.napkin{background:#fbfaf4;border:0;border-radius:3px;transform:rotate(-1.6deg);box-shadow:0 8px 20px rgba(0,0,0,.45);padding:18px 16px 14px;background-image:radial-gradient(circle at 50% 100%,transparent 6px,#fbfaf4 6.5px),repeating-linear-gradient(0deg,rgba(120,150,190,.0) 0 22px,rgba(120,150,190,.14) 22px 23px)}.sm-prize.napkin::after{content:"";position:absolute;inset:6px;border:1px dashed rgba(150,160,190,.55);pointer-events:none}.nap-in{font-family:"Dancing Script","Segoe Script","Bradley Hand",cursive;color:#1f2f6b;position:relative}.nap-h{font-size:24px;font-weight:700;margin:0 0 4px}.nap-t{font-size:21px;line-height:1.2;margin:0 0 4px}.nap-p{font-size:26px;font-weight:700;margin:4px 0;color:#9b1c1c}.nap-s{font:12px/1.35 "IBM Plex Sans",sans-serif;color:#555;margin:6px 0}.nap-a{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.nap-a a,.nap-a button{font:600 13px "IBM Plex Sans",sans-serif;padding:6px 10px;border:2px solid #1f2f6b;border-radius:6px;background:#fff;color:#1f2f6b;text-decoration:none;cursor:pointer}' +
    '.lb-slotw .sm-tip{left:auto!important;right:0;transform:none!important;top:-40px!important;white-space:normal!important;width:150px;text-align:center}' +
    '.sm-cab.attract .bl{animation:smAll .3s steps(2) 6!important}@keyframes smAll{0%{opacity:1;transform:scale(1.35)}100%{opacity:.15;transform:scale(.8)}}' +
    '.sm-cab.pulling .sm-lever{transform:translateY(16px)}' +
    '.lb-slotchar{position:absolute;z-index:5;pointer-events:none;opacity:0;transition:opacity .5s;transform-origin:50% 100%}.lb-slotchar.on{opacity:1}.lb-slotchar{filter:drop-shadow(0 0 10px rgba(255,214,90,.85))}.lb-slotchar canvas{display:block;width:100%;height:100%;backface-visibility:visible}.lb-slotchar.twirl canvas{animation:lcTw 1.2s ease-in-out 1}@keyframes lcTw{0%{transform:rotateY(0)}100%{transform:rotateY(720deg)}}' +
    '.lb-slotsay{position:absolute;z-index:6;width:230px;background:#fffdf3;color:#1b1f33;border:2px solid #1b1f33;border-radius:12px;padding:8px 11px;font:600 13px/1.35 Inter,system-ui,sans-serif;box-shadow:0 5px 12px rgba(0,0,0,.5);pointer-events:none;animation:lcPop .4s cubic-bezier(.2,1.4,.4,1);transform-origin:50% 100%}.lb-slotsay:after{content:"";position:absolute;left:var(--tx,30px);bottom:-10px;border:8px solid transparent;border-top:10px solid #1b1f33;border-bottom:0}@keyframes lcPop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.lb-slotchar.twirl canvas,.lb-slotsay{animation:none}}' +
    '.lb-slotw .sm-tip{position:absolute;left:50%;top:-22px;transform:translateX(-50%);white-space:nowrap;font:700 10px "IBM Plex Mono",monospace;color:#ffe9b8;background:rgba(20,12,6,.88);border:1px solid #b49a62;border-radius:4px;padding:2px 6px}';
  function cabinet() {
    var m = '', sl = '', sr = '', i;
    for (i = 0; i < 9; i++) { m += '<i class="bl" style="--i:' + i + '" data-z="' + Math.floor(i / 3) + '"></i>'; }
    for (i = 0; i < 7; i++) { sr += '<i class="bl" style="--i:' + (9 + i) + '"></i>'; sl += '<i class="bl" style="--i:' + (22 - i) + '"></i>'; }
    /* the left strip is laid out bottom to top (column-reverse), so the chase travels round the whole cabinet */
    return '<div class="sm-cab"><span class="sm-side l" aria-hidden="true">' + sl + '</span><span class="sm-side r" aria-hidden="true">' + sr + '</span><div class="sm-mq">MATCH 3<span class="sm-bulbs" aria-hidden="true">' + m + '</span></div>' + html() +
      '<div class="sm-panel" aria-hidden="true"><span class="sm-dsp">DEAL</span><span class="sm-btns"><i></i><i></i><i></i></span><span class="sm-coin"></span></div>' +
      '<div class="sm-body"><span class="sm-slot"></span><span class="sm-slot"></span></div><div class="sm-kick" aria-hidden="true"><b>MATCH 3</b><small>3 OF A KIND = A DEAL</small></div><div class="sm-tray"></div><div class="sm-legs"></div></div>';
  }
  function addToLobby(scene) {
    if (!scene || scene.querySelector('.lb-slotw')) { return; } css();
    if (!document.getElementById('sm-cab-css')) { var s = document.createElement('style'); s.id = 'sm-cab-css'; s.textContent = CAB_CSS; document.head.appendChild(s); }
    var w = document.createElement('div'); w.className = 'lb-slotw'; w.innerHTML = '<span class="sm-tip">We can match you to a trip. Pull the lever!</span>' + cabinet(); scene.appendChild(w);
    function fit() { var k = Math.min(112 / 190, 195 / 343) * scene.clientWidth / 1200; /* never larger than the arcade cabinet (112 x 195 in a 1200-wide scene) */ w.style.transform = 'scale(' + k + ')'; w.style.left = (scene.clientWidth - 14 - 190 * k - 190 * (1 - k) / 2) + 'px'; w._k = k; }
    fit(); window.addEventListener('resize', fit); sequence(scene, w); var tip = w.querySelector('.sm-tip'); setTimeout(function () { if (tip) { tip.style.display = 'none'; } }, 7000);
  }

  /* ---- the lobby routine: a guest walks up to the cabinet, spins, pulls the lever, the lights run their sequence, the deal is read aloud ---- */
  var LOOKS = [
    { skin: '#c98e66', hair: '#2a1d14', hs: 'fedora', hat: '#f5c400', hband: '#c0392b', top: '#f5c400', bot: '#5a1a8a', shoe: '#111', arm: 'down' },
    { skin: '#8a5a3a', hair: '#1a110c', hs: 'long', top: '#3f9a58', dress: 1, bag: 1, shoe: '#111', arm: 'down' },
    { skin: '#f0c8a0', hair: '#c9a24a', hs: 'bun', top: '#7d3fb0', bot: '#222', shoe: '#111', arm: 'down' },
    { skin: '#d8a070', hair: '#222', hs: 'cap', top: '#2f6fb0', bot: '#6a5a42', hat: '#c0392b', shoe: '#111', arm: 'down' },
    { skin: '#efc6a6', hair: '#8a3a20', hs: 'pony', top: '#d9376e', bot: '#33384a', shoe: '#111', arm: 'down' }
  ], lookN = Math.floor(Math.random() * 5);
  var LOOK = { skin: '#c98e66', hair: '#2a1d14', hs: 'fedora', hat: '#f5c400', hband: '#c0392b', top: '#f5c400', bot: '#5a1a8a', shoe: '#111', arm: 'down' };
  function lights(cab, mode, ms) { cab.classList.remove('attract', 'spin', 'jackpot', 'zone0', 'zone1', 'zone2'); if (mode) { cab.classList.add(mode); if (ms) { setTimeout(function () { cab.classList.remove(mode); }, ms); } } }
  function dealLine(d) {
    var c = d && d.deal; if (!c) { return (d && d.say ? d.say + ' ' : '') + 'A vacation rental. Vrbo has the homes, and the rental quiz can help you narrow it down.'; }
    return (d.say ? d.say + ' ' : '') + 'The lowest-priced ' + c.label + ' on the board: ' + String(c.title).replace(/\s+/g, ' ') + ', ' + String(c.price).replace(/\s+/g, ' ') + '.';
  }
  function speak(text) {
    var ok = false; try { ok = !!(window.speechSynthesis && window.SpeechSynthesisUtterance && navigator.userActivation && navigator.userActivation.hasBeenActive && sessionStorage.getItem('sam-lobby-voice') !== '0'); } catch (e) { }
    if (!ok) { return false; }
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.rate = .98; speechSynthesis.speak(u); } catch (e) { return false; }
    return true;
  }
  function sequence(scene, w) {
    var cab = w.querySelector('.sm-cab'), m = cab.querySelector('.sm-m'); if (!cab || !m) { return; }
    var bl = [].slice.call(cab.querySelectorAll('.sm-mq .bl')); bl.forEach(function (b, i) { b.style.setProperty('--c', Math.abs(i - 4)); });
    [].slice.call(cab.querySelectorAll('.sm-side.r .bl')).forEach(function (b, i) { b.style.setProperty('--c', 5 + i); }); [].slice.call(cab.querySelectorAll('.sm-side.l .bl')).forEach(function (b, i) { b.style.setProperty('--c', 5 + i); });
    cab.addEventListener('click', function (e) { if (e.target.closest('.sm-lever')) { lights(cab, 'spin', 3600); } });
    var rm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, running = false;
    var ch = document.createElement('div'); ch.className = 'lb-slotchar'; var cv = document.createElement('canvas'); ch.appendChild(cv); scene.appendChild(ch);
    var sayEl = null;
    function say(text, cx) { if (sayEl) { sayEl.remove(); } sayEl = document.createElement('div'); sayEl.className = 'lb-slotsay'; sayEl.textContent = text; scene.appendChild(sayEl); var W = scene.clientWidth, bf = Math.max(.62, Math.min(1, W / 1000)), bw = 230 * bf; sayEl.style.width = bw + 'px'; sayEl.style.fontSize = (13 * bf).toFixed(1) + 'px'; sayEl.style.padding = (8 * bf).toFixed(0) + 'px ' + (11 * bf).toFixed(0) + 'px'; var left = Math.max(6, Math.min(W - bw - 8, cx - bw + 40)); sayEl.style.left = left + 'px'; sayEl.style.bottom = (ch.offsetHeight + 8 + parseFloat(ch.style.bottom || 0)) + 'px'; sayEl.style.setProperty('--tx', Math.max(14, Math.min(200, cx - left - 8)) + 'px'); }
    function hush() { if (sayEl) { sayEl.remove(); sayEl = null; } }
    function run() {
      if (running || busy || !scene.isConnected || document.hidden) { return; } running = true; LOOK = LOOKS[lookN++ % 5];
      var f = scene.clientWidth / 1200, cw = 150 * f, chh = 230 * f, k = w._k || .8, dpr = 2; cv.width = 150 * dpr; cv.height = 230 * dpr; ch.style.width = cw + 'px'; ch.style.height = chh + 'px'; ch.style.bottom = (scene.clientHeight * .03) + 'px';
      var ctx = cv.getContext('2d'), pose = { arm: 'down', walk: 0, flip: 0 }, t0 = performance.now(), x0 = scene.clientWidth * .36, x1 = parseFloat(w.style.left) - cw * .55 - 6, x = x0, phase = 'walk', pt = t0;
      function draw(now) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var o = {}; for (var q in LOOK) { o[q] = LOOK[q]; } o.arm = pose.arm; if (pose.walking) { o.walk = now / 1000 * 8; }
        if (root.Lobby && root.Lobby.person) { root.Lobby.person(ctx, 75, 218, 1.15, o, now / 1000, !!pose.flip); }
      }
      function place() { ch.style.left = (x - cw / 2) + 'px'; }
      ch.classList.add('on'); place(); lights(cab, null);
      function walkTo(tx, dur, then, flip) {
        pose.walking = true; pose.flip = flip; pose.arm = 'down'; ch.classList.add('walk'); var s0 = performance.now(), xs = x;
        (function step(now) { if (!scene.isConnected) { return; } var p = Math.min(1, (now - s0) / dur); x = xs + (tx - xs) * p; place(); draw(now); if (p < 1) { requestAnimationFrame(step); } else { pose.walking = false; draw(now); then(); } })(s0);
      }
      function idleDraw() { var on = true; (function loop(now) { if (!on || !scene.isConnected) { return; } draw(now); requestAnimationFrame(loop); idleDraw.stop = function () { on = false; }; })(performance.now()); return function () { on = false; }; }
      function finish() { hush(); try { speechSynthesis.cancel(); } catch (e) { } ch.classList.remove('on'); lights(cab, null); setTimeout(function () { running = false; }, 700); }
      function leave() { walkTo(scene.clientWidth * .5, 3200, finish, 1); }
      function afterWin(e) {
        var d = e.detail || {}, line = dealLine(d), stop = idleDraw(); lights(cab, 'jackpot', 2800); pose.arm = 'down';
        var cx = x; say(line, cx); var spoke = speak(line);
        var wait = Math.min(14000, Math.max(5200, line.length * 75));
        var ended = false; function done() { if (ended) { return; } ended = true; stop(); var pz = scene.querySelector('.sm-prize'); leave(); }
        if (spoke) { try { var iv = setInterval(function () { if (!speechSynthesis.speaking) { clearInterval(iv); setTimeout(done, 900); } }, 300); setTimeout(function () { clearInterval(iv); done(); }, wait + 4000); } catch (er) { setTimeout(done, wait); } } else { setTimeout(done, wait); }
      }
      lights(cab, 'attract', 2200);
      walkTo(x1, 4200, function () {
        ch.classList.add('twirl'); pose.flip = 0; var stop0 = idleDraw();
        setTimeout(function () { ch.classList.remove('twirl'); stop0(); var stop1 = idleDraw(); pose.arm = 'serve'; cab.classList.add('pulling'); lights(cab, 'spin', 3800);
          var got = false; cab.addEventListener('smwin', function h(e) { cab.removeEventListener('smwin', h); got = true; stop1(); cab.classList.remove('pulling'); afterWin(e); });
          spin(m); setTimeout(function () { cab.classList.remove('pulling'); }, 600);
          setTimeout(function () { if (!got) { stop1(); finish(); } }, 9000);
        }, 1300);
      }, 0);
    }
    if (rm) { return; }
    setTimeout(run, 6500); var iv2 = setInterval(function () { if (!scene.isConnected) { clearInterval(iv2); return; } run(); }, 52000);
  }
  root.SlotMatch = { html: html, cabinet: cabinet, addToLobby: addToLobby };
})(window);
