/* LINEUP: the way from the "Who is Secret Agent?" case file to the interrogation room (the site's FAQ desk).
   Lineup.photo() is the clickable evidence photo (used inside the case file). Lineup.html() is the #lineup page: five specialists
   stand against a height chart. Pick one and the lamp transition takes you to #room-<key>. Names and fields come from window.Lobby.SPEC. */
(function (root) {
  'use strict';
  var ORDER = ['land', 'cruise', 'vrbo', 'flights', 'fun', 'tours', 'sam'];
  var LOOK = {
    land: { coat: '#cdb78a', coat2: '#a8925f', skin: '#e8b890', hat: 'fedora', hatc: '#3a3328', acc: 'shades' },
    cruise: { coat: '#24407a', coat2: '#17294f', skin: '#8a5a3a', hat: 'cap', hatc: '#f4f0e0', acc: 'none' },
    vrbo: { coat: '#4f8a5b', coat2: '#356240', skin: '#f0c8a0', hat: 'beanie', hatc: '#c9553d', acc: 'glasses' },
    flights: { coat: '#6a7078', coat2: '#474c53', skin: '#c88a5c', hat: 'headset', hatc: '#222', acc: 'shades' },
    tours: { coat: '#c2863a', coat2: '#8f5f22', skin: '#c9926a', hat: 'safari', hatc: '#d8c28a', acc: 'binoc' },
    fun: { coat: '#a52a22', coat2: '#6e1914', skin: '#d49a6c', hat: 'top', hatc: '#16161c', acc: 'none' }
  };
  var CSS = '.ln{max-width:1000px;margin:0 auto}.ln-wall{position:relative;margin:14px 0 0;border:4px solid #1b1f33;border-radius:6px 6px 0 0;background:repeating-linear-gradient(90deg,#d9d3bd 0 118px,#cfc8b0 118px 120px);padding:14px 10px 0;overflow:hidden}' +
    '.ln-chart{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 39px,rgba(27,31,51,.35) 39px 40px)}.ln-chart i{position:absolute;left:6px;font:700 11px "IBM Plex Mono",monospace;color:#1b1f33;background:#f3ebd3;padding:0 4px}' +
    '.ln-row{position:relative;display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end}' +
    '.ln-a{position:relative;display:flex;flex-direction:column;align-items:center;background:transparent;border:0;padding:0 0 0;cursor:pointer;font:inherit;color:inherit;text-decoration:none;transition:transform .25s}.ln-a svg{width:100%;max-width:150px;height:auto;display:block;overflow:visible}' +
    '.ln-a:hover,.ln-a:focus-visible{transform:translateY(-8px);outline:0}.ln-a:hover svg,.ln-a:focus-visible svg{filter:drop-shadow(0 0 10px rgba(255,230,120,.95))}.ln-a:focus-visible .ln-cap{outline:3px solid #2a6df4}' +
    '.ln-cap{width:100%;background:#1b1f33;color:#f3ebd3;padding:7px 9px;margin-top:0;box-sizing:border-box;overflow-wrap:break-word;font:700 12px "IBM Plex Mono",monospace;text-align:center;line-height:1.25}.ln-cap small{display:block;font-weight:400;font-size:11px;color:#ffd34a}.ln-n{position:absolute;left:50%;bottom:92px;transform:translateX(-50%);z-index:2;background:#fff;border:2px solid #1b1f33;font:700 16px "IBM Plex Mono",monospace;padding:0 8px}' +
    '.ln-floor{height:14px;background:linear-gradient(180deg,#3a3d4d,#22242f)}.ln-hint{margin:12px 0 0;color:var(--muted,#5b6074)}' +
    '.ln-a.pick{transform:translateY(-14px) scale(1.06)}.ln-a.pick svg{filter:drop-shadow(0 0 14px #ffe27a)}.ln.go .ln-a:not(.pick){opacity:.35;filter:grayscale(1);pointer-events:none}.ln.go .ln-a.pick{pointer-events:none}' +
    '@media(max-width:620px){.ln-row{grid-template-columns:repeat(7,minmax(78px,1fr));overflow-x:auto;padding-bottom:6px}.ln-wall{overflow-x:auto}.ln-n{bottom:84px}.ln-cap{font-size:11px}}' +
    /* the evidence photo that lives in the case file */
    '.ln-ph{display:inline-block;margin:10px 0 4px;padding:8px 8px 22px;background:#fbf8ef;border:1px solid #b8b09a;box-shadow:3px 4px 0 rgba(0,0,0,.25);transform:rotate(-2.5deg);cursor:pointer;text-align:center;font:700 12px "IBM Plex Mono",monospace;color:#1b1f33;transition:transform .2s;position:relative;text-decoration:none}.ln-ph:hover,.ln-ph:focus-visible{transform:rotate(0) scale(1.04);outline:0}.ln-ph:focus-visible{outline:3px solid #2a6df4}.ln-ph svg{display:block;width:230px;max-width:100%;height:auto;border:1px solid #1b1f33}.ln-ph span{display:block;margin-top:8px}.ln-ph small{display:block;font-weight:400;color:#a52a22}' +
    '.sm-scene{max-width:760px;margin:12px auto 0;border:4px solid #1b1f33;background:#14161d}.sm-svg{display:block;width:100%;height:auto}.ab-fold{margin-top:96px!important}.ln-clip{position:absolute;top:-82px;right:6px;z-index:6;padding:5px 5px 14px;margin:0;transform:translate(var(--dx,0px),var(--dy,0px)) rotate(3deg);font-size:10px;cursor:grab;touch-action:none;-webkit-user-drag:none}.ln-clip.drag{cursor:grabbing;transition:none;box-shadow:6px 10px 14px rgba(0,0,0,.3);z-index:30}.ln-clip svg{width:150px;pointer-events:none}.ln-clip span{margin-top:5px}.ln-clip::before{left:auto;right:12px;top:auto;bottom:-24px}.ln-clip::after{content:none}.ln-clip:hover,.ln-clip:focus-visible,.ln-clip.drag{transform:translate(var(--dx,0px),var(--dy,0px)) rotate(0) scale(1.04)}.ln-ph::before{content:"";position:absolute;left:14px;top:-14px;width:16px;height:36px;border:3px solid #8a8f9c;border-radius:9px;background:transparent}';
  function css() { if (document.getElementById('ln-css')) { return; } var s = document.createElement('style'); s.id = 'ln-css'; s.textContent = CSS + '.ln-qa{max-width:760px;margin:26px auto 0}.ln-qa h2{font-size:18px;margin:0 0 6px}.ln-qs{margin:0 0 10px;color:#5b6074}.ln-ask-f label{display:block;font:700 12px \"IBM Plex Mono\",monospace;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}.ln-ask-r{display:flex;gap:8px}.ln-ask-r input{flex:1;min-width:0;font:16px \"IBM Plex Sans\",sans-serif;padding:10px 12px;border:3px solid #1b1f33;border-radius:8px;background:#fffdf3;color:#1b1f33}.ln-ask{margin:0}.ln-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ln-chip{font:600 13px \"IBM Plex Sans\",sans-serif;padding:7px 10px;border:2px dashed #cfc6ab;border-radius:99px;background:#faf7ee;color:#1b1f33;cursor:pointer}.ln-chip:hover{border-color:#1b1f33}.ln-stage{position:relative}.ln-bubs{min-height:0}.ln-bub{position:relative;box-sizing:border-box;background:#fffdf3;color:#1b1f33;border:3px solid #1b1f33;border-radius:12px;padding:10px 14px;margin-bottom:14px;box-shadow:0 4px 0 rgba(0,0,0,.15)}.ln-bub b{font:800 12px \"IBM Plex Mono\",monospace;letter-spacing:.06em;text-transform:uppercase}.ln-bub p{margin:4px 0 6px;font:15px/1.45 \"IBM Plex Sans\",sans-serif}.ln-bub a{font-weight:800;color:#8a1d12}.ln-bub:after{content:\"\";position:absolute;left:var(--tx,40px);bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top:12px solid #1b1f33;border-bottom:0}.ln-a.speak{transform:translateY(-8px)}.ln-a.speak svg{filter:drop-shadow(0 0 12px #ffe27a)}'; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hat(l) {
    var h = l.hat, c = l.hatc;
    if (h === 'fedora') { return '<ellipse cx="50" cy="30" rx="26" ry="6" fill="' + c + '"/><path d="M34 29q2-18 16-18t16 18z" fill="' + c + '"/><rect x="34" y="24" width="32" height="5" fill="#a52a22"/>'; }
    if (h === 'cap') { return '<path d="M32 28q2-16 18-16t18 16z" fill="' + c + '"/><rect x="30" y="26" width="40" height="5" fill="#1b2a55"/><circle cx="50" cy="19" r="3" fill="#ffd34a"/><path d="M60 29h14q0 6-14 3z" fill="#1b2a55"/>'; }
    if (h === 'beanie') { return '<path d="M33 28q0-18 17-18t17 18z" fill="' + c + '"/><rect x="32" y="26" width="36" height="6" rx="3" fill="#8f3320"/><circle cx="50" cy="9" r="4" fill="#f3ebd3"/>'; }
    if (h === 'headset') { return '<path d="M33 30q-2-20 17-20t17 20" fill="none" stroke="' + c + '" stroke-width="5"/><rect x="29" y="28" width="8" height="12" rx="3" fill="' + c + '"/><path d="M33 40q4 10 16 8" fill="none" stroke="' + c + '" stroke-width="3"/><circle cx="50" cy="49" r="3" fill="' + c + '"/>'; }
    if (h === 'safari') { return '<ellipse cx="50" cy="27" rx="34" ry="7" fill="' + c + '"/><path d="M33 26q0-20 17-20t17 20z" fill="' + c + '"/><rect x="33" y="20" width="34" height="6" fill="#7a5a2a"/>'; }
    return '<rect x="34" y="2" width="32" height="26" fill="' + c + '"/><ellipse cx="50" cy="29" rx="26" ry="5" fill="' + c + '"/><rect x="34" y="21" width="32" height="5" fill="#ffd34a"/>';
  }
  function samFigure() {
    return '<svg viewBox="0 0 100 250" aria-hidden="true"><ellipse cx="50" cy="244" rx="30" ry="5" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="35" y="168" width="12" height="72" fill="#15161b"/><rect x="53" y="168" width="12" height="72" fill="#15161b"/><path d="M33 232h18v12H29z" fill="#0b0b0e"/><path d="M49 232h18l4 12H49z" fill="#0b0b0e"/><rect x="35" y="196" width="12" height="4" fill="#d4af37"/><rect x="53" y="196" width="12" height="4" fill="#d4af37"/>' +
      '<path d="M20 62h60l8 108H12z" fill="#1c1d24"/><path d="M20 62h60l2 14H18z" fill="#2c2e38"/><path d="M50 62v108" stroke="#555a66" stroke-width="2"/><rect x="26" y="96" width="10" height="46" fill="#d4af37"/><rect x="64" y="96" width="10" height="46" fill="#d4af37"/><path d="M14 150h72v5H14z" fill="#2c2e38"/>' +
      '<rect x="6" y="64" width="14" height="78" rx="7" fill="#1c1d24"/><rect x="80" y="64" width="14" height="78" rx="7" fill="#1c1d24"/><rect x="6" y="104" width="14" height="6" fill="#d4af37"/><rect x="80" y="104" width="14" height="6" fill="#d4af37"/><rect x="4" y="138" width="18" height="16" rx="6" fill="#0b0b0e"/><rect x="78" y="138" width="18" height="16" rx="6" fill="#0b0b0e"/>' +
      '<path d="M38 54h24l3 22H35z" fill="#f1eee4"/><path d="M38 60h24M38 65h24M37 70h26" stroke="rgba(0,0,0,.18)" stroke-width="1"/><path d="M24 66l22 10 4 12-6 10-24-26z" fill="#d4af37"/><path d="M76 66L54 76l-4 12 6 10 24-26z" fill="#d4af37"/><path d="M50 76v94" stroke="#9aa0ad" stroke-width="2"/><rect x="48.5" y="82" width="3" height="6" fill="#9aa0ad"/><path d="M22 70q8 14 10 30" stroke="rgba(255,255,255,.3)" stroke-width="2" fill="none"/><rect x="4" y="134" width="18" height="4" fill="#d4af37"/><rect x="78" y="134" width="18" height="4" fill="#d4af37"/>' +
      '<path d="M26 40q0-34 24-34t24 34v16q0 8-10 10H36q-10-2-10-10z" fill="#22242c"/><path d="M26 40q0-34 24-34t24 34" fill="none" stroke="#d4af37" stroke-width="3"/><path d="M30 34q20-6 40 0v18q-20 8-40 0z" fill="#0d1a2a"/><path d="M34 38q10-3 22-1" stroke="rgba(160,210,255,.7)" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="44" y="58" width="12" height="6" rx="2" fill="#555a66"/></svg>';
  }
  function figure(k) {
    if (k === 'sam') { return samFigure(); }
    var l = LOOK[k];
    return '<svg viewBox="0 0 100 250" aria-hidden="true"><ellipse cx="50" cy="244" rx="30" ry="5" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="35" y="168" width="12" height="72" fill="#2a2d3a"/><rect x="53" y="168" width="12" height="72" fill="#2a2d3a"/><rect x="31" y="236" width="18" height="8" rx="3" fill="#111"/><rect x="51" y="236" width="18" height="8" rx="3" fill="#111"/>' +
      '<path d="M22 62h56l8 112H14z" fill="' + l.coat + '"/><path d="M22 62h56l4 40H18z" fill="' + l.coat2 + '" opacity=".35"/><path d="M50 62v112" stroke="' + l.coat2 + '" stroke-width="2"/><rect x="8" y="64" width="12" height="76" rx="6" fill="' + l.coat + '"/><rect x="80" y="64" width="12" height="76" rx="6" fill="' + l.coat + '"/><circle cx="14" cy="144" r="6" fill="' + l.skin + '"/><circle cx="86" cy="144" r="6" fill="' + l.skin + '"/>' +
      '<path d="M36 62l14 26 14-26z" fill="#f4f0e0"/><rect x="43" y="52" width="14" height="14" fill="' + l.skin + '"/>' +
      '<ellipse cx="50" cy="38" rx="17" ry="20" fill="' + l.skin + '"/>' +
      (l.acc === 'shades' ? '<rect x="35" y="33" width="30" height="8" rx="3" fill="#111"/>' : l.acc === 'glasses' ? '<circle cx="43" cy="37" r="6" fill="none" stroke="#222" stroke-width="2"/><circle cx="57" cy="37" r="6" fill="none" stroke="#222" stroke-width="2"/><path d="M49 37h2" stroke="#222" stroke-width="2"/>' : '<circle cx="43" cy="37" r="2" fill="#222"/><circle cx="57" cy="37" r="2" fill="#222"/>') +
      (l.acc === 'binoc' ? '<path d="M30 62q20 30 40 0" fill="none" stroke="#3a2a14" stroke-width="3"/><rect x="37" y="92" width="10" height="16" rx="3" fill="#222"/><rect x="53" y="92" width="10" height="16" rx="3" fill="#222"/><rect x="45" y="98" width="10" height="4" fill="#222"/>' : '') + '<path d="M43 50q7 5 14 0" fill="none" stroke="#6a3b2a" stroke-width="2" stroke-linecap="round"/>' + hat(l) + '</svg>';
  }
  function photo() {
    css();
    var mini = ORDER.map(function (k, i) { return '<g transform="translate(' + (3 + i * 32) + ',20) scale(.27)">' + figure(k).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>'; }).join('');
    return '<a class="ln-ph" href="#lineup" data-lineup aria-label="Open the lineup photo: meet the agent specialists and choose one to question"><svg viewBox="0 0 230 110" role="img" aria-label="A photograph of five agents standing in a police lineup against a height chart"><rect width="230" height="110" fill="#d9d3bd"/><g stroke="#1b1f33" stroke-opacity=".35">' + [20, 40, 60, 80].map(function (y) { return '<path d="M0 ' + y + 'h230"/>'; }).join('') + '</g>' + mini + '<rect y="98" width="230" height="12" fill="#22242f"/></svg><span>EXHIBIT A: THE LINEUP</span><small>Questions? Pick an agent to interrogate.</small></a>';
  }
  /* small lineup photo for the Activate Agent folder cover: a link to the lineup */
  function thumb() {
    css();
    var mini = ORDER.map(function (k, i) { return '<g transform="translate(' + (3 + i * 32) + ',20) scale(.27)">' + figure(k).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>'; }).join('');
    var clipSvg = '<svg class="qc-clip" viewBox="0 0 20 46" aria-hidden="true"><path d="M5 18V8a5 5 0 0 1 10 0v26a8 8 0 0 1-16 0V12" transform="translate(2 2)" fill="none" stroke="#8a8f9a" stroke-width="2.6" stroke-linecap="round"/></svg>';
    return '<a class="qc-ph" href="#lineup" data-lineup aria-label="Open the lineup: meet the agent specialists and pick one to question"><span class="qc-img"><svg viewBox="0 0 230 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="230" height="110" fill="#d9d3bd"/>' + mini + '<rect y="98" width="230" height="12" fill="#22242f"/></svg><span class="qc-cap">The lineup</span></span>' + clipSvg + '</a>';
  }
  function clip() {
    css();
    var mini = ORDER.map(function (k, i) { return '<g transform="translate(' + (3 + i * 32) + ',20) scale(.27)">' + figure(k).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>'; }).join('');
    return '<a class="ln-ph ln-clip" href="#lineup" data-lineup aria-label="Interrogation room: line up the agent specialists and pick one to question"><svg viewBox="0 0 230 110" role="img" aria-label="Five agents in a police lineup"><rect width="230" height="110" fill="#d9d3bd"/>' + mini + '<rect y="98" width="230" height="12" fill="#22242f"/></svg><span>INTERROGATION ROOM</span><b style="display:block;text-align:center;color:#d3261f;font:700 14px \'IBM Plex Mono\',monospace;letter-spacing:.22em;margin-top:2px">F.A.Q.</b></a>';
  }
  function qa() {
    var L = (root.SITE_FAQ || []);
    return '<div class="ln-qa"><h2>Ask the lineup</h2><p class="ln-qs">Type a question or tap one. The agent who knows answers in a speech bubble above the lineup.</p>' +
      '<form class="ln-ask-f" data-lnask novalidate><label for="ln-ask-i">Your question</label><div class="ln-ask-r"><input id="ln-ask-i" type="text" maxlength="140" placeholder="Try: Which resort is good for kids?" autocomplete="off"><button type="submit" class="btn ln-ask">Ask</button></div></form>' +
      '<div class="ln-chips">' + L.map(function (f, n) { return '<button type="button" class="ln-chip" data-lnq="' + n + '">' + esc(f[0]) + '</button>'; }).join('') + '</div></div>';
  }
  var ROUTE = [[/hotel|resort|stay|all.?inclusive|honeymoon|beach|room\b|kids|family|couple/i, 'land'], [/cruise|ship|sail|cabin|port\b|ocean/i, 'cruise'], [/rental|vrbo|villa|house|condo|cabin rental|airbnb/i, 'vrbo'], [/flight|fly|plane|airport|seat|miles|passport|luggage|bag/i, 'flights'], [/park|disney|universal|ticket|show|coaster|theme/i, 'fun'], [/tour|excursion|guide|safari|sightsee|activity|activities/i, 'tours']];
  var STOP = /^(the|a|an|do|does|is|are|i|you|me|my|how|what|who|why|can|to|if|of|and|or|for|in|it|this|that|about|have|with)$/i;
  function words(t) { return String(t).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 2 && !STOP.test(w); }); }
  function bubble(key, text, link, label) {
    var host = document.querySelector('[data-lnbubs]'), card = document.querySelector('.ln-a[data-room="' + key + '"]') || document.querySelector('.ln-a[href="#about"]') || document.querySelector('.ln-a:last-child'), stage = document.querySelector('.ln-stage');
    if (!host || !card || !stage) { return; }
    var S = (root.Lobby && root.Lobby.SPEC) || {}, nm = key === 'sam' ? 'Secret Agent' : ((S[key] && S[key].name) || 'Agent');
    var sr = stage.getBoundingClientRect(), cr = card.getBoundingClientRect(), bw = Math.min(310, sr.width - 12), cx = cr.left - sr.left + cr.width / 2, left = Math.max(0, Math.min(sr.width - bw, cx - bw / 2)), tx = Math.max(16, Math.min(bw - 16, cx - left));
    host.innerHTML = '<div class="ln-bub" role="status" style="width:' + bw + 'px;margin-left:' + left + 'px;--tx:' + tx + 'px"><b>' + esc(nm) + '</b><p>' + esc(text) + '</p>' + (link ? '<a href="' + esc(link) + '">' + esc(label || 'Go') + ' &rsaquo;</a>' : '') + '</div>';
    document.querySelectorAll('.ln-a.speak').forEach(function (a) { a.classList.remove('speak'); }); card.classList.add('speak');
    try { host.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
  }
  function answer(q) {
    var L = root.SITE_FAQ || [], i, best = -1, bs = 0, qw = words(q), sc, fw, k;
    for (i = 0; i < L.length; i++) { fw = words(L[i][0] + ' ' + L[i][1]); sc = 0; for (k = 0; k < qw.length; k++) { if (fw.indexOf(qw[k]) >= 0) { sc++; } } if (sc > bs) { bs = sc; best = i; } }
    var key = 'sam', r; for (i = 0; i < ROUTE.length; i++) { if (ROUTE[i][0].test(q)) { key = ROUTE[i][1]; break; } }
    if (best >= 0 && bs >= 2 && key === 'sam') { return bubble('sam', L[best][1], L[best][3], L[best][2]); }
    var S = (root.Lobby && root.Lobby.SPEC) || {};
    if (key === 'sam') { return bubble('sam', 'That one is for the case file or a real person. Press Activate Agent and an advisor will reply by email with options and a quote.', '#agent', 'Activate Agent'); }
    var f = (S[key] && S[key].field) || 'that';
    bubble(key, 'I handle ' + String(f).toLowerCase() + '. Step into the interrogation room and I will walk you through it, or press Activate Agent for a quote from a real advisor.', '#room-' + key, 'Question me in the room');
  }
  document.addEventListener('submit', function (e) { var f = e.target.closest && e.target.closest('[data-lnask]'); if (!f) { return; } e.preventDefault(); var i = f.querySelector('input'); if (i.value.trim()) { answer(i.value.trim()); } });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-lnq]'); if (!b) { return; } var f = (root.SITE_FAQ || [])[+b.getAttribute('data-lnq')]; if (f) { var i = document.getElementById('ln-ask-i'); if (i) { i.value = f[0]; } bubble('sam', f[1], f[3], f[2]); } });
  function html() {
    css(); var S = (root.Lobby && root.Lobby.SPEC) || {};
    var heights = ['6\'4"', '6\'0"', '5\'8"', '5\'4"'];
    var chart = heights.map(function (t, i) { return '<i style="top:' + (14 + i * 40) + 'px">' + t + '</i>'; }).join('');
    var cards = ORDER.map(function (k, i) {
      var s = k === 'sam' ? { name: 'Secret Agent', tag: 'SAM', field: 'The case file: who he is and how booking works' } : (S[k] || { name: 'Agent', tag: k.toUpperCase(), field: '' });
      return '<a class="ln-a" href="#room-' + k + '" data-room="' + k + '" aria-label="Question ' + esc(s.name) + ': ' + esc(s.field) + '">' + figure(k) + '<span class="ln-n">' + (i + 1) + '</span><span class="ln-cap">' + esc(s.name) + '<small>' + esc(s.field) + '</small></span></a>';
    }).join('');
    return '<section class="ln"><a class="crumb" href="#about">&larr; Back to the case file</a><h1>The lineup</h1><p class="sub">Six specialists and one masked agent. Pick the one who handles your question and they will answer it in the interrogation room. The helmeted suspect on the end only answers from his case file.</p>' +
      '<div class="ln-stage"><div class="ln-bubs" data-lnbubs></div><div class="ln-wall"><div class="ln-chart" aria-hidden="true">' + chart + '</div><div class="ln-row">' + cards + '</div></div><div class="ln-floor"></div></div><p class="ln-hint">Not sure who to pick? Hotels and resorts: Vesper. Cruises: Mariner. Rentals: Haven. Flights: Skye. Parks and shows: Showtime. Tours and excursions: Wayfarer. Who is behind all this? Secret Agent.</p>' + qa() + '</section>';
  }
  function samHTML() {
    css();
    var table = '<svg viewBox="0 0 600 260" class="sm-svg" role="img" aria-label="An interrogation room. A hanging lamp lights a table. Behind it sits a figure in a motorcycle helmet with the visor down. A folder lies on the table."><rect width="600" height="260" fill="#14161d"/><rect x="40" y="20" width="210" height="110" fill="#2a3340" stroke="#555a66" stroke-width="4"/><path d="M50 30l190 90" stroke="rgba(255,255,255,.1)" stroke-width="14"/><text x="145" y="145" fill="#6c7280" font-size="10" text-anchor="middle" font-family="IBM Plex Mono,monospace">ONE-WAY MIRROR</text>' +
      '<path d="M300 0v52" stroke="#666" stroke-width="2"/><path d="M276 70q24-34 48 0z" fill="#6d7078"/><path d="M280 70h40l50 190H230z" fill="rgba(255,240,200,.16)"/>' +
      '<g transform="translate(262,70) scale(.62)">' + samFigure().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>' +
      '<rect x="170" y="176" width="260" height="14" fill="#8a8f9c"/><rect x="190" y="190" width="10" height="70" fill="#5a5f6c"/><rect x="400" y="190" width="10" height="70" fill="#5a5f6c"/><rect x="262" y="160" width="76" height="18" fill="#e8d9a8" stroke="#1b1f33" stroke-width="2"/><path d="M262 160l12-8h34l6 8z" fill="#d6c58e" stroke="#1b1f33" stroke-width="2"/><text x="300" y="173" fill="#1b1f33" font-size="8" text-anchor="middle" font-family="IBM Plex Mono,monospace">CASE FILE</text></svg>';
    var folder = '';
    try {
      if (root.AboutPage) { var d = document.createElement('div'); d.innerHTML = root.AboutPage.html(); var f = d.querySelector('.dos-fold'); if (f) { var cl = f.querySelector('.ln-clip'); if (cl) { cl.remove(); } f.classList.remove('ab-fold'); f.style.marginTop = '36px'; folder = f.outerHTML; } }
    } catch (e) { folder = ''; }
    return '<section class="lbp rmp sm-room"><a class="crumb" href="#lineup">&larr; Back to the lineup</a><h1>Interrogation room</h1><p class="lb-lead">Secret Agent keeps his helmet on and gives nothing away. He only answers from his case file: open it and turn the pages. Every page is an answer.</p><div class="sm-scene">' + table + '</div>' + folder + '</section>';
  }
  function mountSam(el) { if (root.AboutPage) { try { root.AboutPage.mount('about', el); } catch (e) { /* folder still opens by tap */ } } }

  /* the paperclipped photo on the case file can be dragged around; a plain click still opens the lineup */
  (function () {
    var d = null, moved = false;
    document.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest('.ln-clip'); if (!el || e.button > 0) { return; }
      var st = getComputedStyle(el); d = { el: el, x: e.clientX, y: e.clientY, ox: parseFloat(st.getPropertyValue('--dx')) || 0, oy: parseFloat(st.getPropertyValue('--dy')) || 0 }; moved = false;
      try { el.setPointerCapture(e.pointerId); } catch (x) { }
    });
    document.addEventListener('pointermove', function (e) {
      if (!d) { return; } var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!moved && Math.hypot(dx, dy) < 5) { return; } moved = true; d.el.classList.add('drag'); e.preventDefault();
      d.el.style.setProperty('--dx', (d.ox + dx) + 'px'); d.el.style.setProperty('--dy', (d.oy + dy) + 'px');
    });
    function up() { if (d) { d.el.classList.remove('drag'); d = null; if (moved) { setTimeout(function () { moved = false; }, 60); } } }
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('click', function (e) { if (moved && e.target.closest && e.target.closest('.ln-clip')) { e.preventDefault(); e.stopPropagation(); } }, true);
    document.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.ln-clip')) { e.preventDefault(); } });
  })();
  root.Lineup = { samHTML: samHTML, mountSam: mountSam, html: html, photo: photo, clip: clip, thumb: thumb, mount: function () { css(); } };
})(window);
