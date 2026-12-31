/* VHS BOX: the brass desk key (taken at the front desk, shown in the crosshair) opens the locked box in the arcade under the boom box.
   Inside: VHS tapes of real filming locations. Tap a tape to read where it was shot and plan a trip there.
   Facts are well-documented filming locations only. NO PRICES are shown; tours and packages are quoted by an agent. */
(function (root) {
  'use strict';
  var FJ = 'https://www.funjet.com/?pLCode=908472ROSO';
  var TAPES = [
    { t: 'Gladiator', sh: 'Gladiator', g: 'vg-arena', gt: 'Sand Circle', y: 2000, c: '#7a3b1a', place: 'Rome, Italy: the Colosseum', fact: 'The story is set in the Colosseum, where gladiators really fought. The film built much of its arena in Malta and added the rest by computer, so go to Rome for the real thing. Plan the Colosseum, the Roman Forum and the Palatine Hill together.', trip: 'An Italy tour with the Colosseum' },
    { t: 'The Truman Show', sh: 'Truman Show', g: 'vg-horizon', gt: 'Painted Horizon', y: 1998, c: '#2f7fb5', place: 'Seaside, Florida (Florida panhandle)', fact: 'The pastel storybook town of Seahaven was filmed in Seaside, a planned beach town on Highway 30A in Walton County, in the Florida panhandle. Pick a beach rental or a hotel nearby and walk the town square.', trip: 'A Florida panhandle beach stay near Seaside' },
    { t: 'Lost in Translation', sh: 'Translation', g: 'vg-scramble', gt: 'Neon Scramble', y: 2003, c: '#6a4a8a', place: 'Tokyo and Kyoto, Japan', fact: 'Shot in Tokyo, including the Park Hyatt Tokyo in Shinjuku, the Shibuya crossing and nearby streets, with scenes at the Heian Shrine in Kyoto.', trip: 'A Japan trip: Tokyo and Kyoto' },
    { t: 'The Lord of the Rings', sh: 'Rings', g: 'vg-ridge', gt: 'Stand Until Dawn', y: 2001, c: '#3a7a3a', place: 'Matamata and across New Zealand', fact: 'Middle-earth was filmed across New Zealand. The Hobbiton Movie Set, near Matamata on the North Island, is open for guided tours.', trip: 'A New Zealand tour with Hobbiton' },
    { t: 'Mamma Mia!', sh: 'Mamma Mia!', g: 'vg-jetty', gt: 'Jetty Jive', y: 2008, c: '#2aa7a0', place: 'Skopelos and Skiathos, Greece', fact: 'The island scenes were filmed on the Greek islands of Skopelos and Skiathos, including the hilltop chapel of Agios Ioannis Kastri.', trip: 'A Greek islands getaway' },
    { t: 'Jurassic Park', sh: 'Jurassic', g: 'vg-roar', gt: 'Roar Road', y: 1993, c: '#b3732a', place: 'Kauai, Hawaii', fact: 'Much of the film was shot on Kauai, including the Manawaiopuna Falls, which you can see by helicopter tour.', trip: 'A Kauai, Hawaii vacation' },
    { t: 'The Sound of Music', sh: 'Sound of Music', g: 'vg-scale', gt: 'Scale Steps', y: 1965, c: '#c9a43a', place: 'Salzburg, Austria', fact: 'Filmed in and around Salzburg: Mirabell Gardens, the Salzburg lake district and the surrounding mountains. Sound of Music tours run from the city.', trip: 'An Austria tour from Salzburg' },
    { t: 'Notting Hill', sh: 'Notting Hill', g: 'vg-market', gt: 'Market Seasons', y: 1999, c: '#a52a22', place: 'London, England', fact: 'Set along Portobello Road and the Notting Hill streets of west London, where the Saturday market is still held.', trip: 'A London city break' },
    { t: 'Indiana Jones and the Last Crusade', sh: 'Last Crusade', g: 'vg-chasm', gt: 'Chasm Tiles', y: 1989, c: '#8a6a3a', place: 'Petra, Jordan', fact: 'The Treasury (Al-Khazneh) at Petra stands in as the temple of the Holy Grail.', trip: 'A Jordan tour with Petra' },
    { t: 'The Beach', sh: 'The Beach', g: 'vg-lagoon', gt: 'Lagoon Swim', y: 2000, c: '#2f9ad0', place: 'Maya Bay, Phi Phi Leh, Thailand', fact: 'Filmed at Maya Bay on Phi Phi Leh island in Thailand. Visits are managed by the national park, so check the current rules before you go.', trip: 'A Thailand island trip' }
  ];
  var KEY = 'sam-vkey', OPEN = 'sam-vhs';
  var st = { held: false, open: false };
  try { st.held = sessionStorage.getItem(KEY) === '1'; st.open = localStorage.getItem(OPEN) === '1'; } catch (e) { }
  function sync() { document.documentElement.classList.toggle('has-key', st.held); try { sessionStorage.setItem(KEY, st.held ? '1' : ''); } catch (e) { } }
  function toast(m) { var t = document.createElement('div'); t.className = 'coin-toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4600); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CUR = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'40\' height=\'40\' viewBox=\'0 0 40 40\'%3E%3Cg fill=\'none\' stroke=\'%23E5322D\' stroke-width=\'2\'%3E%3Ccircle cx=\'20\' cy=\'20\' r=\'13\'/%3E%3Cpath d=\'M20 2v8M20 30v8M2 20h8M30 20h8\'/%3E%3C/g%3E%3Ccircle cx=\'14\' cy=\'20\' r=\'5\' fill=\'none\' stroke=\'%23D9B04E\' stroke-width=\'3\'/%3E%3Cpath d=\'M19 20h13M28 20v5M32 20v5\' stroke=\'%23D9B04E\' stroke-width=\'3\' stroke-linecap=\'round\'/%3E%3C/svg%3E") 20 20,crosshair!important';
  var CSS = 'html.has-key:not(.has-coin) *:not(#_c){cursor:' + CUR + '}html.has-key .brand .mark{filter:drop-shadow(0 0 7px #d9b04e) drop-shadow(0 0 14px #ffd34a)}' +
    '.vb{margin:22px auto 8px;max-width:520px;text-align:center}.vb-svg{display:block;width:100%;max-width:340px;margin:0 auto;height:auto}.vb-lock{cursor:pointer}.vb-lock:focus-visible{outline:3px solid #2a6df4;outline-offset:3px}' +
    '.vb-cap{margin:6px 0 0;font:700 12px/1.4 "IBM Plex Mono",ui-monospace,monospace;color:var(--muted,#5b6074)}' +
    '.vb-shelfrow{position:absolute;left:58px;bottom:11px;z-index:4;pointer-events:none}.vb-row{display:flex;gap:4px;align-items:flex-end}.vb-row .vb-t{all:unset;box-sizing:border-box;pointer-events:auto;cursor:pointer;width:64px;height:40px;display:block;line-height:0;filter:drop-shadow(0 3px 3px rgba(0,0,0,.6));transition:transform .15s,filter .15s}.vb-row .vb-t svg{width:100%;height:100%;display:block}.vb-row .vb-t:hover,.vb-row .vb-t:focus-visible{transform:translateY(-8px);filter:drop-shadow(0 6px 6px rgba(0,0,0,.6)) drop-shadow(0 0 6px #ffd34a)}.vb-row .vb-t:focus-visible{outline:2px solid #ffd34a;outline-offset:2px}.vb-row .vb-t[aria-pressed=true]{transform:translateY(-12px);filter:drop-shadow(0 0 8px #ffd34a)}.vb-row.vb-rise .vb-t{animation:vbslide .65s cubic-bezier(.2,1.2,.4,1) both}@keyframes vbslide{from{opacity:0;transform:translate(var(--dx,300px),-90px) scale(.6)}to{opacity:1;transform:none}}.vb-cardwrap{max-width:620px;margin:14px auto 0}@media(max-width:760px){.vb-shelfrow{position:static;margin:10px 0 0;pointer-events:auto}.vb-row{flex-wrap:wrap;justify-content:center}}@media(prefers-reduced-motion:reduce){.vb-row.vb-rise .vb-t{animation:none}}' +
    '.vb-tapes{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0 6px;padding:12px;background:#2a1d0e;border:3px solid #1b1f33;border-radius:6px;box-shadow:inset 0 3px 8px #000}' +
    '.vb-t{all:unset;box-sizing:border-box;cursor:pointer;width:62px;min-height:104px;border:2px solid #111;border-radius:3px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:6px 3px;color:#fff;font:700 9px/1.15 "IBM Plex Mono",monospace;text-align:center;box-shadow:inset 0 0 0 2px rgba(255,255,255,.18),2px 3px 0 rgba(0,0,0,.5)}.vb-t:hover,.vb-t:focus-visible,.vb-t[aria-pressed=true]{transform:translateY(-5px);outline:3px solid #ffd34a}.vb-t i{font-style:normal;display:block;width:80%;height:26px;border:2px solid rgba(255,255,255,.7);border-radius:2px;background:rgba(0,0,0,.35)}.vb-t em{font-style:normal;font-weight:400;opacity:.85}' +
    '.vb-card{margin:10px 0 0;padding:14px 16px;text-align:left;background:#fffdf3;color:#1b1f33;border:2px solid #1b1f33;border-radius:8px;box-shadow:4px 4px 0 rgba(27,31,51,.3)}.vb-card h3{margin:0 0 2px;font-size:20px}.vb-card .vb-pl{font:700 13px/1.3 "IBM Plex Mono",monospace;color:#a52a22;margin:0 0 8px}.vb-card p{margin:6px 0;font-size:15px;line-height:1.45}.vb-card .vb-b{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}.vb-card small{display:block;margin-top:8px;color:#5b6074;font-size:12px}' +
    '.vb-lid{transform-box:view-box;transform-origin:0 34px}.vb-lid.vb-fin{transform:translateY(36px) scaleY(-.8)}.vb-lid.vb-fin .vb-lp{fill:#3a2412}.vb-lid.vb-fin .vb-lh{opacity:0}.vb-lid.vb-an{animation:vblid .8s cubic-bezier(.3,1.4,.5,1) 1.15s both}.vb-lid.vb-an .vb-lp{animation:vblp .8s linear 1.15s both}.vb-lid.vb-an .vb-lh{animation:vblh .3s linear 1.15s both}' +
    '@keyframes vblid{from{transform:translateY(0) scaleY(1)}to{transform:translateY(36px) scaleY(-.8)}}@keyframes vblp{from{fill:#6b4524}45%{fill:#6b4524}55%{fill:#3a2412}to{fill:#3a2412}}@keyframes vblh{to{opacity:0}}' +
    '.vb-glow{opacity:.55}.vb-glow.vb-an{opacity:0;animation:vbgl 1.6s ease-out 1.2s both}@keyframes vbgl{0%{opacity:0;transform:scale(.4)}35%{opacity:1;transform:scale(1.15)}100%{opacity:.55;transform:scale(1)}}.vb-glow{transform-box:fill-box;transform-origin:center}' +
    '.vb-key{transform-box:view-box;transform-origin:150px 80px;animation:vbkey 1s ease-in-out both}@keyframes vbkey{0%{transform:translateY(-60px) rotate(0);opacity:0}35%{transform:translateY(0) rotate(0);opacity:1}65%{transform:translateY(0) rotate(90deg);opacity:1}85%{transform:translateY(0) rotate(90deg);opacity:1}100%{transform:translateY(0) rotate(90deg);opacity:0}}' +
    '.vb-lockfall{animation:vblk .35s ease-in .75s both}@keyframes vblk{from{transform:translateY(0) rotate(0);opacity:1}to{transform:translateY(40px) rotate(18deg);opacity:0}}' +
    '.vb-rise .vb-t{animation:vbrise .5s cubic-bezier(.2,1.3,.4,1) both}@keyframes vbrise{from{opacity:0;transform:translateY(46px) scale(.8)}to{opacity:1;transform:none}}.vb-rise{animation:vbfade .3s ease-out 1.7s both}@keyframes vbfade{from{opacity:0}to{opacity:1}}' +
    '@media(prefers-reduced-motion:reduce){.vb-t{transition:none}.vb-lid.vb-an,.vb-lid.vb-an .vb-lp,.vb-glow.vb-an,.vb-key,.vb-lockfall,.vb-rise,.vb-rise .vb-t{animation:none}}';
  function css() { if (document.getElementById('vb-css')) { return; } var s = document.createElement('style'); s.id = 'vb-css'; s.textContent = CSS; document.head.appendChild(s); }
  css(); sync();
  document.addEventListener('click', function (e) {
    if (!st.held || !e.target.closest) { return; }
    if (e.target.closest('.brand .mark') && location.hash !== '#games' && !(document.documentElement.classList.contains('has-coin'))) { e.preventDefault(); e.stopPropagation(); location.hash = '#games'; }
  }, true);
  /* mode: 'closed' | 'opening' (animated: key arrives and turns, lock drops, lid swings up, glow) | 'open' (final pose) */
  function box(mode) {
    var op = mode !== 'closed', an = mode === 'opening';
    var lid = '<g class="vb-lid' + (an ? ' vb-an' : '') + (mode === 'open' ? ' vb-fin' : '') + '"><path class="vb-lp" d="M24 70h252v-22q0-14-14-14H38q-14 0-14 14z" fill="#6b4524" stroke="#1b1f33" stroke-width="3"/><path class="vb-lh" d="M34 44h232" stroke="rgba(255,255,255,.25)" stroke-width="2"/></g>';
    var inner = op ? '<rect x="28" y="68" width="244" height="10" fill="#120a04"/><ellipse class="vb-glow' + (an ? ' vb-an' : '') + '" cx="150" cy="62" rx="120" ry="34" fill="url(#vbg)"/>' : '';
    var lock = mode === 'closed' ? '<g class="vb-lock" data-lock role="button" tabindex="0" aria-label="Locked box. Use the brass key from the front desk to open it."><rect x="124" y="62" width="52" height="40" rx="6" fill="#d9b04e" stroke="#1b1f33" stroke-width="3"/><circle cx="150" cy="78" r="6" fill="#1b1f33"/><path d="M150 82v12" stroke="#1b1f33" stroke-width="4" stroke-linecap="round"/></g>' : '';
    var anim = an ? '<g class="vb-lockfall"><rect x="124" y="62" width="52" height="40" rx="6" fill="#d9b04e" stroke="#1b1f33" stroke-width="3"/><circle cx="150" cy="78" r="6" fill="#1b1f33"/><path d="M150 82v12" stroke="#1b1f33" stroke-width="4" stroke-linecap="round"/></g><g class="vb-key"><circle cx="150" cy="40" r="9" fill="none" stroke="#ffd34a" stroke-width="4"/><path d="M150 49v28M150 66h8M150 74h6" stroke="#ffd34a" stroke-width="4" stroke-linecap="round" fill="none"/></g>' : '';
    return '<svg class="vb-svg" viewBox="0 0 300 150" role="img" aria-label="' + (op ? 'The box is open and full of VHS tapes' : 'A locked wooden box') + '"><defs><radialGradient id="vbg"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd34a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd34a" stop-opacity="0"/></radialGradient></defs><ellipse cx="150" cy="140" rx="128" ry="7" fill="rgba(0,0,0,.28)"/><rect x="24" y="70" width="252" height="66" rx="6" fill="#7a4e28" stroke="#1b1f33" stroke-width="3"/><path d="M24 86h252" stroke="rgba(0,0,0,.25)" stroke-width="3"/><rect x="24" y="74" width="12" height="58" fill="#b89a50" opacity=".7"/><rect x="264" y="74" width="12" height="58" fill="#b89a50" opacity=".7"/>' + inner + lid + lock + anim + '</svg>';
  }
  function wrapTitle(t) { var w = String(t).split(' '), l1 = '', l2 = ''; w.forEach(function (x) { if ((l1 + ' ' + x).trim().length <= 11 && !l2) { l1 = (l1 + ' ' + x).trim(); } else { l2 = (l2 + ' ' + x).trim(); } }); return [l1, l2]; }
  function cassette(v, i, first) {
    var ln = wrapTitle(v.sh || v.t), fs = Math.max(...ln.map(function (x) { return x.length; })) > 10 ? 5.6 : 6.4;
    return '<button type="button" class="vb-t" data-i="' + i + '" aria-pressed="false" title="' + esc(v.t) + ' (' + v.y + ')" aria-label="Tape: ' + esc(v.t) + ' (' + v.y + ')"' + (first ? ' style="animation-delay:' + (1.7 + i * .1).toFixed(2) + 's;--dx:' + (520 - i * 40) + 'px"' : '') + '>' +
      '<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="1" y="1" width="62" height="38" rx="3.5" fill="#1d1d26" stroke="#000" stroke-width="2"/><rect x="5" y="4" width="54" height="22" rx="2" fill="#f4ead0"/><rect x="5" y="4" width="54" height="6.5" fill="' + v.c + '"/>' +
      '<text x="32" y="' + (ln[1] ? 17 : 19.5) + '" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="' + fs + '" fill="#1b1f33">' + esc(ln[0]) + '</text>' + (ln[1] ? '<text x="32" y="23.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="' + fs + '" fill="#1b1f33">' + esc(ln[1]) + '</text>' : '') +
      '<text x="57" y="9.4" text-anchor="end" font-family="Arial,sans-serif" font-weight="700" font-size="5.2" fill="#fff">' + v.y + '</text><circle cx="19" cy="32.5" r="3.6" fill="#cfd0da"/><circle cx="45" cy="32.5" r="3.6" fill="#cfd0da"/><rect x="25" y="29" width="14" height="7" rx="3" fill="#10101a"/></svg></button>';
  }
  /* the tapes stand on the shelf in a row, in front of the boom box. Empty until the box is opened. */
  function rowInner(first) { return st.open ? '<div class="vb-row' + (first ? ' vb-rise' : '') + '" role="group" aria-label="VHS tapes of film locations, left to right">' + TAPES.map(function (v, i) { return cassette(v, i, first); }).join('') + '</div>' : ''; }
  function rowHtml() { css(); return '<div class="vb-shelfrow" data-vbrow>' + rowInner(false) + '</div>'; }
  function cardHtml() { return '<div class="vb-cardwrap" data-card></div>'; }
  function html() {
    css(); return '<section class="vb" data-vb aria-label="The locked box"><div data-body>' + body() + '</div></section>';
  }
  function body(first) { return st.open ? box(first ? 'opening' : 'open') + '<p class="vb-cap" data-cap>' + (first ? 'The key turns&hellip;' : 'The tapes are on the shelf. Pick one.') + '</p>' : box('closed') + '<p class="vb-cap">' + (st.held ? 'You have the brass key. Tap the lock.' : 'Locked. A brass key is lying on the front desk counter.') + '</p>'; }
  function card(i) {
    var v = TAPES[i];
    return '<div class="vb-card"><h3>' + esc(v.t) + ' <small style="display:inline">(' + v.y + ')</small></h3><p class="vb-pl">Filmed in: ' + esc(v.place) + '</p><p>' + esc(v.fact) + '</p><div class="vb-b"><a class="btn play" href="#' + v.g + '">Play &ldquo;' + esc(v.gt) + '&rdquo;</a><a class="btn alt" href="#agent">Ask an agent about a tour</a><a class="btn alt" href="' + FJ + '" target="_blank" rel="sponsored noopener">Search vacation packages &#8599;</a></div><small>&ldquo;' + esc(v.gt) + '&rdquo; is an original game inspired by the kind of scene this film is known for. It uses nothing from the film.</small><br><small>Suggested trip: ' + esc(v.trip) + '. We do not list prices here: your agent quotes tours, and package prices change, so confirm on the partner page.</small></div>';
  }
  function calmM() { return !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
  function mount(el) {
    if (!el.querySelector('[data-vb]')) { return; }
    /* the arcade can rebuild its shelf after mounting, so always look the live nodes up again */
    function V() { return el.querySelector('[data-vb]'); }
    function redraw(first) { var vb = V(), rw = el.querySelector('[data-vbrow]'), bd = vb && vb.querySelector('[data-body]'); if (bd) { bd.innerHTML = body(first); } if (rw) { rw.innerHTML = rowInner(first); } }
    el.addEventListener('click', function (e) {
      if (!e.target.closest || !(e.target.closest('[data-vb]') || e.target.closest('[data-vbrow]'))) { return; }
      var lk = e.target.closest('[data-lock]'), t = e.target.closest('.vb-t');
      if (lk) {
        if (!st.held) { toast('The box is locked. Find the brass key on the front desk counter.'); return; }
        st.held = false; st.open = true; sync(); try { localStorage.setItem(OPEN, '1'); } catch (x) { } var an = !calmM(); redraw(an); toast('Click. The box is open.'); if (an) { setTimeout(function () { var cp = V() && V().querySelector('[data-cap]'); if (cp) { cp.textContent = 'The tapes are on the shelf. Pick one.'; } }, 2700); }
      } else if (t) {
        el.querySelectorAll('.vb-t').forEach(function (b) { b.setAttribute('aria-pressed', b === t ? 'true' : 'false'); });
        var c = el.querySelector('[data-card]'); if (!c) { return; } c.innerHTML = card(+t.getAttribute('data-i')); c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
    el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-lock]') && el.contains(e.target)) { e.preventDefault(); e.target.closest('[data-lock]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  }
  function take() { if (st.held || st.open) { return false; } st.held = true; sync(); toast('Brass key taken. It is in your crosshairs. Take it to the locked box in the arcade, under the boom box.'); return true; }
  function reset() { st.held = false; st.open = false; sync(); try { localStorage.removeItem(OPEN); sessionStorage.removeItem(KEY); } catch (e) { } }
  root.VhsBox = { reset: reset, html: html, rowHtml: rowHtml, cardHtml: cardHtml, mount: mount, take: take, held: function () { return st.held; }, opened: function () { return st.open; }, TAPES: TAPES };
})(window);
