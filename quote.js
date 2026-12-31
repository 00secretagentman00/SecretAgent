/* Quote Quiz: a yellow post-it on the Activate Agent page. A short booking-form quiz
   (what, who, nights, budget, dates, where). When finished it becomes a "quote brief"
   and goes out through the same dossier form as everything else (Leads.formHTML), so it
   reaches the agency exactly like any other lead (AGENCY.leadEndpoint in agency-data.js). */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WHAT = [['Cruise', 'Ship, cabin, ports'], ['Land / resort', 'Hotel or all-inclusive'], ['Vacation rental (Vrbo)', 'Condo, cottage, villa'], ['Flights', 'We add the airfare'], ['Tours & fun', 'Excursions, tickets']];
  var BUD = [['Under $3k', 0, 3000], ['$3k to 5k', 3000, 5000], ['$5k to 7k', 5000, 7000], ['$7k to 10k', 7000, 10000], ['$10k to 15k', 10000, 15000], ['$15k and up', 15000, 0]];
  var FLEX = ['Exact dates', 'A few days either way', 'Fully flexible'];
  var STEPS = ['What', 'Who', 'Budget', 'When', 'Where', 'Your details', 'Summary', 'Activate', 'Sent'];
  var CSS = '.qq-ok{display:flex;gap:8px;align-items:flex-start;font:600 14px/1.4 "IBM Plex Sans",sans-serif;margin:0 0 12px}.qq-ok input{width:22px;height:22px;flex:none;margin-top:1px}.qq-act{display:block;width:100%;min-height:54px;margin:0 0 6px;border:2px solid #8a1f1a;background:#a52a22;color:#fff;font:700 18px "IBM Plex Mono",monospace;letter-spacing:.06em;cursor:pointer;box-shadow:3px 4px 0 rgba(0,0,0,.3)}.qq-act:hover:not(:disabled),.qq-act:focus-visible{background:#8f2019}.qq-act:disabled{opacity:.7;cursor:wait}.qq-cd{margin:10px 0 4px;padding:18px 12px;background:#0b0d14;border:3px solid #1b1f33;text-align:center;box-shadow:inset 0 0 24px rgba(255,60,40,.18),3px 4px 0 rgba(0,0,0,.3);background-image:repeating-linear-gradient(180deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px)}.qq-cdl{font:700 clamp(15px,4.4vw,26px) "IBM Plex Mono",monospace;color:#ffb3a6;letter-spacing:.1em;text-transform:none}.qq-cdt{font:700 clamp(24px,7.6vw,46px) "IBM Plex Mono",monospace;color:#ff4a36;letter-spacing:.04em;text-shadow:0 0 12px rgba(255,74,54,.8);font-variant-numeric:tabular-nums;white-space:nowrap}.qq-soon{font:700 22px Caveat,"Segoe Print",cursive;margin:8px 0 2px;text-align:center}.qf-edit,.qf-sum{position:relative;margin:34px 0 14px}.qf-fields{padding:8px 8px 4px}.qf-edit .qf-body{padding:14px 8px 8px}.qf-edit .qf-fields{padding-right:128px}.qf-em{margin:0;min-height:44px;display:flex;align-items:center;font:600 15px "IBM Plex Mono",monospace;color:#1b1f33}.qf-sum .qf-body{padding:10px 12px}.qq-hf{margin-top:12px}.qq-hf .lf-ok{background:#fffdf0;color:#1b1f33}@media(max-width:520px){.qf-edit .qf-fields{padding-right:8px;padding-top:64px}}.dos-contact[data-closed]{position:relative;max-width:260px;margin:58px auto 0;padding:0!important;box-sizing:border-box}.dos-contact[data-closed] .qq-tab{display:none}.dos-contact:not([data-closed])>.qc-ph{display:none}.qq-cover{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%;aspect-ratio:3/4;box-sizing:border-box;padding:94px 16px 16px;border:0;background:none;cursor:pointer;text-align:left;font:inherit;color:#1b1f33}.qc-t{white-space:nowrap;position:absolute;top:-24px;left:16px;background:var(--tint,#f3ebd3);border:3px solid var(--edge,#1b1f33);border-bottom:0;border-radius:6px 6px 0 0;padding:3px 12px;font:13px "Special Elite","Courier New",monospace;letter-spacing:.08em}.qc-y{white-space:nowrap;position:absolute;top:-24px;left:calc(16px + 136px + 8px);background:#ffd34a;border:3px solid #1b1f33;border-bottom:0;border-radius:6px 6px 0 0;padding:3px 8px;font:700 12px "Special Elite","Courier New",monospace;letter-spacing:.04em}.qc-ph{display:block;text-decoration:none;position:absolute;top:10px;right:12px;width:112px;z-index:3;transform:rotate(3deg);transition:transform .3s}.qq-cover:hover .qc-ph,.qq-cover:focus-visible .qc-ph{transform:rotate(0) scale(1.05)}.qc-img{display:block;position:relative;width:112px;height:78px;background:#fff;padding:4px;border:1px solid #d9d2bb;box-shadow:2px 3px 0 rgba(0,0,0,.25);overflow:hidden;box-sizing:border-box}.qc-img svg{width:100%;height:100%;display:block}.qc-cap{position:absolute;left:4px;right:4px;bottom:4px;background:rgba(27,31,51,.86);color:#fff;font:700 10px/1.3 "IBM Plex Mono",monospace;text-align:center;padding:3px 2px}.qc-ph .qc-clip{position:absolute;top:-8px;left:12px;width:16px;height:40px}.qc-meta{font:12px "IBM Plex Mono",monospace;letter-spacing:.06em;color:var(--muted,#5b6074)}.qc-title{font:400 22px/1.2 "Special Elite","Courier New",monospace;color:#1b1f33;text-wrap:balance}.qc-ex{font:15px/1.45 "IBM Plex Sans",sans-serif;color:#1b1f33}.qc-go{margin-top:auto;color:#A52A22;font:13px "Special Elite","Courier New",monospace;letter-spacing:.12em;text-transform:uppercase}.dos-contact[data-closed]>.dos-id,.dos-contact[data-closed]>[data-qq-plain],.dos-contact[data-closed] .qq-card,.dos-contact[data-closed] .qq-skip{display:none!important}.dos-contact:not([data-closed])>.qq-cover{display:none}.qq-cover:focus-visible{outline:3px solid #2a6df4}.qq-bar i[data-st]{cursor:pointer;position:relative}.qq-bar i[data-st]::after{content:"";position:absolute;left:0;right:0;top:-9px;bottom:-9px}.qq-skip{display:block;margin:0 0 14px;padding:0;border:0;background:none;font:600 12px "IBM Plex Mono",monospace;text-decoration:underline;color:inherit;cursor:pointer}.qq-skip[hidden]{display:none}.qq-card[hidden]{display:none!important}.qq{margin:0 0 20px}.qq-fold{margin:0 0 16px}.dos-contact{margin-top:58px}.qq-tab{position:absolute;top:-44px;left:18px;z-index:2;display:block;max-width:calc(100% - 36px);padding:7px 18px 8px;border:3px solid var(--edge);border-bottom:0;border-radius:9px 9px 0 0;background:var(--tint);color:var(--ink,#1b1f33);cursor:pointer;text-align:left;font:inherit;box-shadow:0 3px 0 var(--tint),0 -2px 0 rgba(255,255,255,.4) inset;transition:transform .15s}.qq-tab b{display:block;font:700 15px "IBM Plex Mono",monospace;letter-spacing:.08em}.qq-tab span{display:block;font:600 11px "IBM Plex Mono",monospace;text-decoration:underline;opacity:.85}.qq-tab:hover,.qq-tab:focus-visible{transform:translateY(-4px);outline:0}.qq-tab:focus-visible{outline:3px solid #2a6df4}.qq-tab[aria-expanded=true] span{display:none}.qq-pit{position:relative;display:block;width:min(100%,250px);margin:0 0 14px;padding:22px 16px 16px;box-sizing:border-box;border:0;text-align:left;cursor:pointer;background:linear-gradient(180deg,#FFF59A 0,#FFEE86 22%,#FFE96E 100%);color:#1B2A6B;font:600 17px/1.2 "Dancing Script","Segoe Script","Brush Script MT",cursive;box-shadow:3px 5px 0 rgba(0,0,0,.22);transform:rotate(-2deg);transition:transform .2s}.qq-pit:hover,.qq-pit:focus-visible{transform:rotate(0) scale(1.03)}.qq-pit::before{content:"";position:absolute;left:0;right:0;top:0;height:14px;background:linear-gradient(180deg,rgba(0,0,0,.07),transparent)}.qq-pit strong{display:block;font:700 28px/1.05 Caveat,"Segoe Print",cursive;margin-bottom:4px}.qq-pit small{display:block;margin-top:6px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.04em;text-decoration:underline}' +
    '.qq-card{background:#FFF59A;background:linear-gradient(180deg,#FFF59A,#FFEE86);color:#1B2A6B;border:2px solid #1b1f33;box-shadow:4px 5px 0 rgba(0,0,0,.25);padding:16px 16px 14px;max-width:680px;box-sizing:border-box}.qq-card[hidden]{display:none}' +
    '.qq-bar{display:flex;gap:4px;margin:0 0 12px}.qq-bar i{flex:1;height:6px;background:rgba(27,42,107,.2);border-radius:3px}.qq-bar i.on{background:#1B2A6B}' +
    '.qq-step{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:#8a1f1a;margin:0}.qq-q{font:700 26px/1.15 Caveat,"Segoe Print",cursive;margin:2px 0 4px}.qq-hint{font:14px/1.4 "IBM Plex Sans",sans-serif;margin:0 0 10px;color:#33407a}' +
    '.qq-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;padding:0;border:0}.qq-chip{font:600 15px "IBM Plex Sans",sans-serif;min-height:44px;padding:6px 14px;border:2px solid #1B2A6B;background:#fffdf0;color:#1B2A6B;cursor:pointer;text-align:left}.qq-chip small{display:block;font:12px "IBM Plex Sans",sans-serif;opacity:.8}.qq-chip[aria-pressed="true"]{background:#1B2A6B;color:#fff3a0}' +
    '.qq-row{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 10px}.qq-f{flex:1 1 150px;min-width:0}.qq-f label,.qq-l{display:block;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin:0 0 4px}.qq-f input,.qq-f select,.qq-f textarea,.qq-in{width:100%;box-sizing:border-box;min-height:44px;font:16px "IBM Plex Sans",sans-serif;border:2px solid #1B2A6B;background:#fffdf0;color:#1b1f33;padding:6px 10px}.qq-f textarea{min-height:70px}' +
    '.qq-nav{display:flex;justify-content:space-between;gap:8px;margin-top:12px}.qq-b{font:700 14px "IBM Plex Mono",monospace;min-height:44px;padding:0 18px;border:2px solid #1b1f33;background:#fffdf0;color:#1b1f33;cursor:pointer}.qq-b.go{background:#1B2A6B;color:#fff3a0}.qq-b:disabled{opacity:.4;cursor:default}.qq-err{color:#8a1f1a;font:700 14px "IBM Plex Sans",sans-serif;margin:6px 0 0}' +
    '.qq-brief{background:#fffdf0;border:2px dashed #1B2A6B;padding:10px 12px;margin:0 0 12px;font:15px/1.5 "IBM Plex Sans",sans-serif}.qq-brief b{font-family:"IBM Plex Mono",monospace;font-size:13px}.qq-brief .big{display:block;font:700 22px/1.2 Caveat,"Segoe Print",cursive;margin-bottom:4px}' +
    '.qq-send .lf{background:#fff;border:2px solid #1b1f33;padding:10px}' +
    '.qf .qf-tab{color:#1b1f33!important}.qf-sum .qf-body,.qf-sum .qf-body *{color:#1b1f33!important}.qf-sum .qf-body h5{color:#8a1f1a!important}.qf{position:relative;margin:26px 0 14px;max-width:640px}.qf-tab{position:absolute;top:-24px;left:16px;background:#f3ebd3;border:3px solid #1b1f33;border-bottom:0;border-radius:6px 6px 0 0;padding:3px 12px;font:13px "Special Elite","Courier New",monospace;letter-spacing:.08em;color:#1b1f33}' +
    '.qf-body{background:#f3ebd3;border:3px solid #1b1f33;box-shadow:5px 5px 0 rgba(0,0,0,.25);padding:8px;color:#1b1f33}.qf-head{display:block;width:100%;box-sizing:border-box;text-align:left;cursor:pointer;border:0;background:none;color:inherit;padding:12px 138px 12px 8px;min-height:84px;font:inherit}.qf-head b{display:block;font:400 22px/1.2 "Special Elite","Courier New",monospace}.qf-head span{display:block;font:15px/1.4 "IBM Plex Sans",sans-serif;margin-top:2px}.qf-head small{display:block;margin-top:6px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.06em;text-decoration:underline;color:#8a1f1a}' +
    '.qf-ph{position:absolute;top:-6px;right:14px;width:112px;z-index:5;transform:rotate(3deg);pointer-events:none}.qf-img{display:block;width:112px;height:78px;background:#fff;padding:4px;border:1px solid #d9d2bb;box-shadow:2px 3px 0 rgba(0,0,0,.25);box-sizing:content-box}.qf-img svg{display:block;width:112px;height:78px}.qf-cap{display:block;background:#fff;font:10px/1.2 "IBM Plex Mono",monospace;text-align:center;padding:2px 2px 4px;margin:0 0 0 0;width:120px;box-sizing:border-box;border:1px solid #d9d2bb;border-top:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qf-clip{position:absolute;top:-16px;left:14px;width:16px;height:40px}' +
    '.qf-page{background:#fffdf0;border:2px solid #1b1f33;margin:4px 2px 4px;padding:14px 14px 10px;font:15px/1.45 "IBM Plex Sans",sans-serif}.qf-page[hidden]{display:none}.qf-page h4{margin:0 0 8px;padding-right:128px;font:700 12px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#8a1f1a}.qf-sec{margin:10px 0 0;border-top:1px dashed #b9b19a;padding-top:8px}.qf-sec h5{margin:0 0 4px;font:700 11px "IBM Plex Mono",monospace;letter-spacing:.12em;color:#5b6074}.qf-row{display:flex;gap:8px;margin:0 0 3px}.qf-row dt{flex:0 0 118px;font:700 12px "IBM Plex Mono",monospace;text-transform:uppercase;color:#33407a;padding-top:2px}.qf-row dd{margin:0;flex:1;min-width:0;word-break:break-word}.qf-row dd.empty{color:#8a8f9a;font-style:italic}.qf-dl{margin:0}@media(max-width:440px){.qf-row{flex-direction:column;gap:0}.qf-row dt{flex:none}}';
  function css() { if (document.getElementById('qq-css')) { return; } var s = document.createElement('style'); s.id = 'qq-css'; s.textContent = CSS; document.head.appendChild(s); }


  var CLIP = '<svg class="qf-clip" viewBox="0 0 20 46" aria-hidden="true"><path d="M5 18V8a5 5 0 0 1 10 0v26a8 8 0 0 1-16 0V12" transform="translate(2 2)" fill="none" stroke="#8a8f9a" stroke-width="2.6" stroke-linecap="round"/></svg>';
  function destArt(txt) {
    var t = String(txt || '').toLowerCase(), s = '<svg viewBox="0 0 112 78" role="img" aria-label="Destination picture" xmlns="http://www.w3.org/2000/svg">';
    if (/alaska|glacier|mountain|ski|swiss|alps|banff|rockies|norway|fjord/.test(t)) { s += '<rect width="112" height="78" fill="#cfe8f7"/><circle cx="90" cy="16" r="8" fill="#ffe27a"/><path d="M0 78L30 24l16 22 14-16 30 48z" fill="#6c7a99"/><path d="M30 24l-8 12 8-4 6 6 4-6z" fill="#fff"/><path d="M60 30l-8 10 6-3 5 5 4-7z" fill="#fff"/><rect y="62" width="112" height="16" fill="#3c6a8a"/>'; }
    else if (/cruise|ship|sail|ocean|mediterr|med\b/.test(t) && !/beach|resort/.test(t)) { s += '<rect width="112" height="78" fill="#bfe6f5"/><circle cx="20" cy="16" r="8" fill="#ffe27a"/><rect y="52" width="112" height="26" fill="#2f78b5"/><path d="M0 56q14-6 28 0t28 0 28 0 28 0v4H0z" fill="#5aa3d6"/><path d="M26 52h60l-8 12H34z" fill="#1b1f33"/><rect x="38" y="38" width="36" height="14" fill="#fffdf0" stroke="#1b1f33" stroke-width="2"/><rect x="48" y="28" width="16" height="10" fill="#e5322d" stroke="#1b1f33" stroke-width="2"/><path d="M42 44h4M52 44h4M62 44h4" stroke="#2f78b5" stroke-width="3"/>'; }
    else if (/paris|rome|london|city|vegas|new york|nyc|tokyo|europe|italy|france/.test(t)) { s += '<rect width="112" height="78" fill="#2a3358"/><circle cx="88" cy="16" r="7" fill="#fff3a0"/><path d="M6 78V40h14v38M24 78V28h16v50M44 78V46h12v32M60 78V34h18v50M82 78V50h12v28M96 78V42h10v36" fill="#12162b"/><path d="M28 36h3M28 44h3M64 42h3M64 50h3M28 52h3M64 58h3" stroke="#ffd34a" stroke-width="2"/>'; }
    else if (/beach|island|caribbean|hawaii|maui|bahama|mexico|cancun|jamaica|tropic|resort|florida|bali|aruba|cabo/.test(t)) { s += '<rect width="112" height="78" fill="#9fe0f0"/><circle cx="86" cy="18" r="10" fill="#ffd34a"/><rect y="52" width="112" height="26" fill="#2fb5c9"/><path d="M0 62q14-6 28 0t28 0 28 0 28 0v16H0z" fill="#e8d3a0"/><path d="M34 70V34" stroke="#7a5230" stroke-width="4"/><path d="M34 34q-14-4-22 6M34 34q-8-12-22-8M34 34q8-12 22-8M34 34q14-4 22 6" stroke="#2d8a4e" stroke-width="4" fill="none" stroke-linecap="round"/>'; }
    else { s += '<rect width="112" height="78" fill="#e8d9b0"/><circle cx="56" cy="39" r="26" fill="#cfe8f7" stroke="#1b1f33" stroke-width="2.5"/><path d="M40 28q8-6 14 0t4 12-12 6-10-8zM62 40q8-4 12 4t-6 14-8-8z" fill="#5fa96a"/><path d="M56 13v52M30 39h52" stroke="#1b1f33" stroke-width="1" opacity=".4"/>'; }
    return s + '</svg>';
  }

  /* html('tab'): the quiz starts from a tab on the dossier folder itself (placed inside the folder); default is the old yellow post-it */
  function html(mode) {
    if (mode === 'tab') { return '<div class="qq qq-fold" data-qq><button type="button" class="qq-tab" data-qq-open aria-expanded="false" aria-label="Get my quote: six quick questions, then your answers go to your agent"><b>ACTIVATE AGENT</b><span>Tap the folder to open it</span></button><div class="qq-card" data-qq-card hidden></div><button type="button" class="qq-skip" data-qq-skip hidden>Skip the quiz and write to us directly</button></div>'; }
    return '<section class="qq" data-qq aria-label="Booking quote quiz"><button type="button" class="qq-pit" data-qq-open aria-expanded="false"><strong>Get my quote</strong>Six quick questions. Budget, dates, what to book. Your answers go straight to your agent.<small>Start the quiz</small></button><div class="qq-card" data-qq-card hidden></div></section>';
  }

  function mount(el) {
    var host = el.querySelector('[data-qq]'); if (!host || host._m) { return; } host._m = 1; css();
    var card = host.querySelector('[data-qq-card]'), pit = host.querySelector('[data-qq-open]');
    var maxSt = 0, st = 0, A = { what: [], adults: 2, kids: 0, nights: 5, bud: -1, bmin: '', bmax: '', from: '', to: '', flex: 1, dest: '', city: '', note: '', name: '', email: '', phone: '', ok: false };
    (function () { var c = root.SamClient ? root.SamClient.get() : {}; A.email = c.email || ''; A.name = c.name || ''; A.phone = c.phone || ''; })();
    function saveC() { if (root.SamClient) { root.SamClient.set({ email: A.email, name: A.name, phone: A.phone }); } }
    var now = new Date(), opts = [];
    for (var i = 0; i < 18; i++) { var d = new Date(now.getFullYear(), now.getMonth() + i, 1); opts.push([d.getFullYear() * 100 + d.getMonth(), MON[d.getMonth()] + ' ' + d.getFullYear()]); }
    if (!A.from) { A.from = String(opts[2][0]); A.to = String(opts[4][0]); }
    function lab(v) { var o = opts.filter(function (x) { return String(x[0]) === String(v); })[0]; return o ? o[1] : ''; }
    function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
    function budText() {
      if (A.bud === 99) { var a = +A.bmin || 0, b = +A.bmax || 0; return a && b ? money(a) + ' to ' + money(b) : a ? money(a) + ' and up' : b ? 'up to ' + money(b) : 'not sure yet'; }
      if (A.bud < 0) { return 'not sure yet'; }
      var r = BUD[A.bud]; return r[1] === 0 ? 'under ' + money(r[2]) : r[2] === 0 ? money(r[1]) + ' and up' : money(r[1]) + ' to ' + money(r[2]);
    }
    function dateText() { var f = lab(A.from), t = lab(A.to); return f === t ? f : f + ' to ' + t; }
    function brief() {
      var trav = A.adults + ' adult' + (A.adults === 1 ? '' : 's') + (A.kids ? ', ' + A.kids + ' child' + (A.kids === 1 ? '' : 'ren') : '');
      return { what: A.what.join(' + ') || 'open to ideas', trav: trav, nights: A.nights, bud: budText(), dates: dateText(), flex: FLEX[A.flex] };
    }
    function paint() {
      var s = STEPS[st], h = '<div class="qq-bar">' + STEPS.map(function (x, i) { return '<i' + (i <= st ? ' class="on"' : '') + (i <= maxSt && i !== st && !(i === 8 && !sentAt()) ? ' data-st="' + i + '" title="Go to page ' + (i + 1) + ': ' + x + '"' : '') + '></i>'; }).join('') + '</div><p class="qq-step">' + (st < 7 ? 'Question ' : 'Page ') + (st + 1) + ' of ' + STEPS.length + '</p>';
      if (hf) { hf.hidden = st !== 9; } var sk = host.querySelector('[data-qq-skip]'); if (sk) { sk.hidden = st >= 8; }
      if (st === 0) {
        h += '<h3 class="qq-q">What are we booking?</h3><p class="qq-hint">Pick everything that applies. A cruise plus a few nights on land is fine.</p><fieldset class="qq-chips" style="margin:0 0 10px;padding:0;border:0"><legend class="sr">Trip parts</legend>' +
          WHAT.map(function (w) { return '<button type="button" class="qq-chip" data-w="' + esc(w[0]) + '" aria-pressed="' + (A.what.indexOf(w[0]) >= 0) + '">' + esc(w[0]) + '<small>' + esc(w[1]) + '</small></button>'; }).join('') + '</fieldset>';
      } else if (st === 1) {
        h += '<h3 class="qq-q">Who is going, and for how long?</h3><div class="qq-row"><div class="qq-f"><label for="qa">Adults</label><input id="qa" type="number" min="1" max="20" value="' + A.adults + '" inputmode="numeric"></div><div class="qq-f"><label for="qk">Children (under 18)</label><input id="qk" type="number" min="0" max="20" value="' + A.kids + '" inputmode="numeric"></div><div class="qq-f"><label for="qn">Nights</label><input id="qn" type="number" min="1" max="60" value="' + A.nights + '" inputmode="numeric"></div></div><p class="qq-hint">Nights are the total trip. For a mix, add them all up and tell us the split in your mission.</p>';
      } else if (st === 2) {
        h += '<h3 class="qq-q">What is the budget?</h3><p class="qq-hint">For the whole trip, all travelers. A range is perfect. We build the quote to fit it.</p><fieldset class="qq-chips" style="margin:0 0 10px;padding:0;border:0"><legend class="sr">Budget range</legend>' +
          BUD.map(function (b, i) { return '<button type="button" class="qq-chip" data-b="' + i + '" aria-pressed="' + (A.bud === i) + '">' + esc(b[0]) + '</button>'; }).join('') +
          '<button type="button" class="qq-chip" data-b="99" aria-pressed="' + (A.bud === 99) + '">My own range</button><button type="button" class="qq-chip" data-b="-1" aria-pressed="' + (A.bud === -1) + '">Not sure yet</button></fieldset>' +
          (A.bud === 99 ? '<div class="qq-row"><div class="qq-f"><label for="qb1">From ($)</label><input id="qb1" type="number" min="0" step="100" inputmode="numeric" value="' + esc(A.bmin) + '"></div><div class="qq-f"><label for="qb2">To ($)</label><input id="qb2" type="number" min="0" step="100" inputmode="numeric" value="' + esc(A.bmax) + '"></div></div>' : '');
      } else if (st === 3) {
        h += '<h3 class="qq-q">When do you want to travel?</h3><p class="qq-hint">Give us a window, like January to March. We look for the best price inside it.</p><div class="qq-row"><div class="qq-f"><label for="qf">Earliest month</label><select id="qf">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(A.from) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div><div class="qq-f"><label for="qt">Latest month</label><select id="qt">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(A.to) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
          '<p class="qq-l">How flexible are you?</p><fieldset class="qq-chips" style="margin:0 0 10px;padding:0;border:0"><legend class="sr">Flexibility</legend>' + FLEX.map(function (f, i) { return '<button type="button" class="qq-chip" data-fx="' + i + '" aria-pressed="' + (A.flex === i) + '">' + esc(f) + '</button>'; }).join('') + '</fieldset>';
      } else if (st === 4) {
        h += '<h3 class="qq-q">Any ideas on where?</h3><p class="qq-hint">Optional. Name a place, a cruise line, a vibe, or leave it to us.</p><div class="qq-row"><div class="qq-f"><label for="qd">Destination or ship</label><input id="qd" type="text" value="' + esc(A.dest) + '" placeholder="Caribbean, Alaska, Hawaii, surprise me"></div><div class="qq-f"><label for="qc">Flying from</label><input id="qc" type="text" value="' + esc(A.city) + '" placeholder="City or airport"></div></div>';
      } else if (st === 5) {
        h += '<h3 class="qq-q">Your details</h3><p class="qq-hint">Add your name and your email. Your agent sends the quote to your email. Name is optional. Email is required. We remember it on this device so you do not have to type it again.</p>' + clientFile() + '<div class="qq-f"><label for="qmis">Message (optional)</label><textarea id="qmis" rows="3" placeholder="Travel dates, number of guests, special occasion, food allergies, mobility needs, anything else we should know">' + esc(A.note) + '</textarea></div>';
      } else if (st === 6) {
        h += '<h3 class="qq-q">Summary</h3><p class="qq-hint">Check your answers, then continue.</p>' + summary();
      } else if (st === 7) {
        var agy = (root.AGENCY && root.AGENCY.hostAgency) || 'the agency';
        h += '<h3 class="qq-q">Activate Agent</h3><p class="qq-hint">One press sends your dossier to ' + esc(agy) + '. A named advisor reviews it and replies by email with a quote.</p><label class="qq-ok"><input type="checkbox" id="qok"' + (A.ok ? ' checked' : '') + '> <span>Email me this plan and a quote. I agree to receive emails from ' + esc(agy) + ' and can unsubscribe at any time.</span></label><button type="button" class="qq-act" data-activate>Activate Agent</button>';
      } else {
        h += '<h3 class="qq-q">Dossier sent</h3><div class="qq-cd" role="timer" aria-live="off"><span class="qq-cdl">T minus </span><span class="qq-cdt" data-cd>24:00:00:00</span></div><p class="qq-soon">An agent will be in touch soon.</p><p class="qq-hint"><button type="button" class="qq-skip" data-again style="display:inline">Send another request</button></p>';
      }
      h += '<p class="qq-err" role="alert" data-qq-err hidden></p>';
      if (st < 7) { h += '<div class="qq-nav"><button type="button" class="qq-b" data-bk' + (st === 0 ? ' disabled' : '') + '>&lsaquo; Back</button><button type="button" class="qq-b go" data-nx>' + (st === 6 ? 'Review and activate' : 'Next') + ' &rsaquo;</button></div>'; }
      else if (st === 7) { h += '<div class="qq-nav"><button type="button" class="qq-b" data-bk>&lsaquo; Back</button><button type="button" class="qq-b" data-first>Change my answers</button></div>'; }
      card.innerHTML = h;
      if (st === 8) { startCd(); }
    }

    var hf = null, hfForm = null, hfCtx = null, cdRaf = 0;
    function sentAt() { try { return +localStorage.getItem('sam-sent') || 0; } catch (e) { return 0; } }
    function clientFile() {
      return '<div class="qf qf-edit"><span class="qf-tab">CLIENT FILE</span><div class="qf-ph" aria-hidden="true"><span class="qf-img">' + destArt((A.dest || '') + ' ' + A.what.join(' ')) + '</span><span class="qf-cap">' + esc(A.dest || 'Destination: open') + '</span>' + CLIP + '</div><div class="qf-body"><div class="qf-fields"><div class="qq-f"><label for="qnm">Name</label><input id="qnm" type="text" autocomplete="name" value="' + esc(A.name) + '" placeholder="First and last name"></div><div class="qq-f"><label for="qem">Email (required)</label><input id="qem" type="email" autocomplete="email" value="' + esc(A.email) + '" placeholder="you@example.com"></div></div></div></div>';
    }
    function summary() {
      var b = brief(), top = A.bud >= 0 && A.bud !== 99 ? (BUD[A.bud][2] || BUD[A.bud][1]) : A.bud === 99 ? (+A.bmax || +A.bmin || 0) : 0, people = A.adults + A.kids;
      var per = top && people && A.nights ? 'About ' + money(top / people / A.nights) + ' per person per night (top of range)' : '';
      return '<div class="qf qf-sum"><span class="qf-tab">QUOTE BRIEF</span><div class="qf-body"><dl class="qf-dl">' +
        '<div class="qf-sec" style="border:0;margin:0;padding:0"><h5>CLIENT</h5>' + row('Name', A.name) + row('Email', A.email) + (A.note ? row('Message', A.note) : '') + '</div>' +
        '<div class="qf-sec"><h5>THE TRIP</h5>' + row('Booking', b.what) + row('Destination', A.dest) + row('Flying from', A.city) + row('Travelers', b.trav) + row('Nights', String(b.nights)) + '</div>' +
        '<div class="qf-sec"><h5>BUDGET AND DATES</h5>' + row('Budget', b.bud) + (per ? row('Per night', per) : '') + row('Travel window', b.dates) + row('Flexibility', b.flex) + '</div></dl></div></div>';
    }
    function lines() {
      var b = brief(), top = A.bud >= 0 && A.bud !== 99 ? BUD[A.bud][2] || BUD[A.bud][1] : A.bud === 99 ? (+A.bmax || +A.bmin || 0) : 0, people = A.adults + A.kids;
      var ls = ['QUOTE REQUEST (booking quiz)', 'Booking: ' + b.what, 'Travelers: ' + b.trav, 'Nights: ' + b.nights, 'Budget (whole trip): ' + b.bud, 'Travel window: ' + b.dates + ' (' + b.flex.toLowerCase() + ')'];
      if (top && people && A.nights) { ls.push('About ' + money(top / people / A.nights) + ' per person per night at the top of the range'); }
      if (A.dest) { ls.push('Destination or ship: ' + A.dest); } if (A.city) { ls.push('Flying from: ' + A.city); } if (A.name) { ls.push('Name: ' + A.name); } if (A.note) { ls.push('Mission: ' + A.note); } if (root.DealRequest && DealRequest.picks) { DealRequest.picks().forEach(function (q, qi) { ls.push('My Travel Options #' + (qi + 1) + ': ' + q.title + (q.place ? ' (' + q.place + ')' : '') + (q.price ? ', ' + (typeof q.price === 'number' ? '$' + q.price.toLocaleString('en-US') : q.price) : '') + (q.url ? ', ' + q.url : '')); }); }
      return ls;
    }
    function ensureHF() {
      if (hf && hfForm && hfForm.isConnected) { return true; }
      if (!root.Leads) { return false; }
      if (!hf) { hf = document.createElement('div'); hf.className = 'qq-hf'; hf.hidden = true; host.appendChild(hf); }
      hfCtx = { kind: 'quiz', title: 'Booking quote quiz', lines: [], show: [] };
      hf.innerHTML = root.Leads.formHTML(hfCtx, { full: true, heading: 'Dossier', intro: '', button: 'Activate Agent' });
      hfForm = hf.querySelector('form'); if (!hfForm) { return false; }
      hfForm.setAttribute('data-nopage', ''); hfForm.querySelectorAll('.lf-ctxbox,.lf-h,.lf-p').forEach(function (n) { n.hidden = true; });
      Array.prototype.forEach.call(hfForm.children, function (n) { if (!n.classList.contains('lf-ok')) { n.hidden = true; } });
      root.Leads.wire(hf);
      new MutationObserver(function () { if (hfForm.querySelector('.lf-ok')) { try { if (!sentAt()) { localStorage.setItem('sam-sent', String(Date.now())); } } catch (e) { } maxSt = 8; st = 8; paint(); } }).observe(hfForm, { childList: true });
      return true;
    }
    function activate() {
      var ok = card.querySelector('#qok'); A.ok = !!(ok && ok.checked);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(A.email || '')) { err('Please enter a valid email on page 7 first.'); return; }
      if (!A.ok) { err('Please tick the box so we may email you.'); return; }
      err('');
      if (!ensureHF()) { err('The form is unavailable right now. Use Skip the quiz and write to us directly.'); return; }
      var b = brief(), top = A.bud >= 0 && A.bud !== 99 ? (BUD[A.bud][2] || BUD[A.bud][1]) : A.bud === 99 ? (+A.bmax || +A.bmin || '') : '';
      hfCtx.lines = lines(); hfCtx.show = hfCtx.lines.slice(1);
      var set = function (n, v) { var e = hfForm.querySelector('[name=' + n + ']'); if (e) { e.value = v; } };
      set('email', A.email); set('name', A.name); set('dest', A.dest || b.what); set('trip', b.trav + ', ' + b.nights + ' nights, ' + b.dates); set('budget', top ? String(top) : ''); set('note', A.note); set('whenFrom', lab(A.from)); set('whenTo', lab(A.to));
      var okb = hfForm.querySelector('[name=ok]'); if (okb) { okb.checked = true; }
      var btn = card.querySelector('[data-activate]'); if (btn) { btn.disabled = true; btn.textContent = 'Activating...'; }
      if (hfForm.requestSubmit) { hfForm.requestSubmit(); } else { hfForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
      setTimeout(function () { if (st === 7 && btn && btn.isConnected && btn.disabled && !hfForm.querySelector('.lf-ok')) { btn.disabled = false; btn.textContent = 'Activate Agent'; var le = hfForm.querySelector('.lf-err'); err(le && le.textContent ? le.textContent : 'Something went wrong. Please try again.'); } }, 6000);
    }
    function startCd() {
      cancelAnimationFrame(cdRaf); var t0 = sentAt() || Date.now(), node = card.querySelector('[data-cd]'); if (!node) { return; }
      function p2(n) { return (n < 10 ? '0' : '') + n; }
      (function tick() {
        if (!node.isConnected || st !== 9) { return; }
        var rem = Math.max(0, 86400000 - (Date.now() - t0)), hh = Math.floor(rem / 3600000), mm = Math.floor(rem % 3600000 / 60000), ss = Math.floor(rem % 60000 / 1000), cs = Math.floor(rem % 1000 / 10);
        node.textContent = p2(hh) + ':' + p2(mm) + ':' + p2(ss) + ':' + p2(cs);
        cdRaf = requestAnimationFrame(tick);
      })();
    }

    function row(k, v) { return '<div class="qf-row"><dt>' + k + '</dt><dd' + (v ? '' : ' class="empty"') + '>' + (v ? esc(v) : 'not given') + '</dd></div>'; }
    function err(m) { var e = card.querySelector('[data-qq-err]'); if (e) { e.textContent = m; e.hidden = !m; } }
    function read() {
      var g = function (id) { var e = card.querySelector('#' + id); return e ? e.value : null; };
      if (st === 1) { A.adults = Math.max(1, Math.min(20, parseInt(g('qa'), 10) || 1)); A.kids = Math.max(0, Math.min(20, parseInt(g('qk'), 10) || 0)); A.nights = Math.max(1, Math.min(60, parseInt(g('qn'), 10) || 1)); }
      if (st === 2) { if (A.bud === 99) { A.bmin = g('qb1') || ''; A.bmax = g('qb2') || ''; } }
      if (st === 3) { A.from = g('qf') || A.from; A.to = g('qt') || A.to; }
      if (st === 4) { A.dest = (g('qd') || '').trim(); A.city = (g('qc') || '').trim(); }
      if (st === 5) { A.name = (g('qnm') || '').trim(); A.email = (g('qem') || '').trim(); A.note = (g('qmis') || '').trim(); if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(A.email)) { saveC(); } }
    }
    function valid() {
      if (st === 0 && !A.what.length) { err('Pick at least one, or tap the quiz again if you are not sure.'); return false; }
      if (st === 2 && A.bud === 99 && !(+A.bmin || +A.bmax)) { err('Enter at least one number, or choose another option.'); return false; }
      if (st >= 5 && st <= 6 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(A.email)) { err('Please enter a valid email address to continue.'); return false; }
      if (st === 3 && +A.to < +A.from) { err('The latest month must be the same as or after the earliest month.'); return false; }
      return true;
    }
    card.addEventListener('click', function (e) {
      var sg = e.target.closest && e.target.closest('[data-st]'); if (sg) { read(); cancelAnimationFrame(cdRaf); st = +sg.getAttribute('data-st'); paint(); return; }
      var t = e.target.closest('button'); if (!t) { return; }
      if (t.hasAttribute('data-w')) { var w = t.getAttribute('data-w'), i = A.what.indexOf(w); if (i < 0) { A.what.push(w); } else { A.what.splice(i, 1); } t.setAttribute('aria-pressed', i < 0); err(''); return; }
      if (t.hasAttribute('data-b')) { read(); A.bud = +t.getAttribute('data-b'); paint(); return; }
      if (t.hasAttribute('data-fx')) { A.flex = +t.getAttribute('data-fx'); card.querySelectorAll('[data-fx]').forEach(function (x) { x.setAttribute('aria-pressed', x === t); }); return; }
      if (t.hasAttribute('data-qf-t')) { var pg = card.querySelector('[data-qf-p]'), op = pg.hidden; pg.hidden = !op; t.setAttribute('aria-expanded', op); t.querySelector('small').textContent = op ? 'Tap to close the folder' : 'Tap to open the booking form'; if (op) { fillFolder(); } return; }
      if (t.hasAttribute('data-activate')) { activate(); return; }
      if (t.hasAttribute('data-again')) { try { localStorage.removeItem('sam-sent'); } catch (x) { } if (hf) { hf.remove(); hf = null; hfForm = null; } st = 0; maxSt = 0; A.note = ''; A.ok = false; paint(); return; }
      if (t.hasAttribute('data-first')) { st = 0; paint(); card.scrollIntoView({ block: 'nearest' }); return; }
      if (t.hasAttribute('data-nx')) { read(); if (!valid()) { return; } st++; if (st > maxSt) { maxSt = st; } paint(); card.scrollIntoView({ block: 'nearest' }); return; }
      if (t.hasAttribute('data-bk')) { read(); st = Math.max(0, st - 1); paint(); }
    });
    var plain = el.querySelector('[data-qq-plain]'), skip = host.querySelector('[data-qq-skip]');
    function setOpen(open, quiet) { if (open && sentAt() && st === 0 && maxSt === 0) { st = 8; maxSt = 8; } card.hidden = !open; pit.setAttribute('aria-expanded', open); if (plain) { plain.hidden = open; } if (skip) { skip.hidden = !open; } if (open) { paint(); if (!quiet) { try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (x) { } } } }
    pit.addEventListener('click', function () { setOpen(card.hidden); });
    if (skip) { skip.addEventListener('click', function () { setOpen(false); }); }
    var sec = host.closest('.dos-contact'), cover = sec && sec.querySelector('[data-qq-cover]'), tabB = pit.querySelector('b'), tabS = pit.querySelector('span');
    function openFolder() { if (sec) { sec.removeAttribute('data-closed'); } if (tabB) { tabB.textContent = 'ACTIVATE AGENT'; } if (tabS) { tabS.textContent = 'Tap to show or hide the quiz'; } setOpen(true, true); }
    if (sec && sec.hasAttribute('data-closed')) { pit.addEventListener('click', function (e) { if (sec.hasAttribute('data-closed')) { e.stopImmediatePropagation(); openFolder(); } }, true); if (cover) { cover.addEventListener('click', openFolder); } }
    pit.addEventListener('keydown', function () { });
  }
  function cover() {
    var thumb = root.Lineup && root.Lineup.thumb ? root.Lineup.thumb() : '';
    return '<button type="button" class="qq-cover" data-qq-cover aria-label="Open the booking form"><span class="qc-t">Activate Agent</span><span class="qc-y">Quote</span><span class="qc-meta">BOOKING FORM</span><span class="qc-title">Activate Agent</span><span class="qc-ex">A quick quiz, then your dossier goes to your agent.</span><span class="qc-go">Tap to open the folder</span></button>' + thumb;
  }
  root.QuoteQuiz = { html: html, mount: mount, cover: cover };
})(typeof window !== 'undefined' ? window : globalThis);
