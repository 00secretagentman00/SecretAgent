/* ALT PATCH: arcade room backdrop for the Games page, 1 / 2 keys as the A / B buttons for every game, and the search glass next to News. */
(function (root) {
  'use strict';
  /* ---- arcade backdrop (Games page only) ---- */
  function enc(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }
  var cab = function (x, c1, c2, c3) {
    return '<g transform="translate(' + x + ' 0)"><path d="M6 300V70l14-26h72l14 26v230z" fill="#120f2c"/><path d="M6 70l14-26h72l14 26" fill="none" stroke="' + c1 + '" stroke-width="3"/><rect x="18" y="52" width="76" height="22" rx="3" fill="' + c1 + '" opacity=".85"/><rect x="20" y="84" width="72" height="62" rx="4" fill="' + c2 + '"/><rect x="20" y="84" width="72" height="62" rx="4" fill="url(#g)" opacity=".5"/><path d="M26 100h22M26 112h40M26 124h30" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/><circle cx="76" cy="128" r="8" fill="' + c3 + '"/><path d="M12 160l88 0 8 26-104 0z" fill="#241d52"/><circle cx="36" cy="172" r="4" fill="#ff4f6d"/><circle cx="56" cy="172" r="5" fill="' + c3 + '"/><circle cx="74" cy="172" r="5" fill="#ffd34a"/><rect x="14" y="190" width="84" height="110" fill="#0d0a22"/><rect x="40" y="226" width="32" height="40" fill="#1c1648"/></g>';
  };
  var WALL = '<svg xmlns="http://www.w3.org/2000/svg" width="460" height="300" viewBox="0 0 460 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' + cab(0, '#ff3fa4', '#1b8cff', '#ffd34a') + cab(115, '#3ff2d0', '#a23bff', '#ff4f6d') + cab(230, '#ffd34a', '#ff5a3c', '#3ff2d0') + cab(345, '#7a5cff', '#14c27a', '#ff3fa4') + '</svg>';
  var CARPET = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" fill="#150c33"/><g fill="none" stroke-width="3" stroke-linecap="round"><path d="M10 20l14 8-6 14" stroke="#ff3fa4"/><circle cx="84" cy="22" r="9" stroke="#3ff2d0"/><path d="M20 84l10-12 10 12z" stroke="#ffd34a"/><path d="M70 80q10-14 20 0t20 0" stroke="#7a5cff"/><path d="M58 52l6 10 12-2-8 9 6 11-11-5-9 8 1-12-10-6 11-3z" stroke="#ff7a3c" stroke-width="2"/></g><g fill="#3ff2d0" opacity=".7"><circle cx="48" cy="12" r="2"/><circle cx="104" cy="60" r="2"/><circle cx="12" cy="58" r="2"/><circle cx="52" cy="104" r="2"/></g></svg>';
  var CSS = 'body:has(main[data-view="games"]){background:#0a0518!important}' +
    'body:has(main[data-view="games"])::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;' +
    'background:linear-gradient(180deg,rgba(0,0,0,0) 0 66%,rgba(10,5,24,.55) 100%),' + enc(CARPET) + ' left bottom/120px 120px repeat,linear-gradient(180deg,#0a0518 0,#1a0b3a 55%,#0a0518 100%);' +
    'background-size:100% 100%,120px 120px,100% 100%;background-position:0 0,0 100%,0 0;}' +
    'body:has(main[data-view="games"]){overflow-x:clip}.ac-room::before{content:"";position:absolute;left:50%;bottom:150px;width:100vw;height:300px;transform:translateX(-50%);z-index:-1;pointer-events:none;' +
    'background:linear-gradient(180deg,rgba(255,63,164,.0) 0,rgba(255,63,164,.0) 88%,rgba(63,242,208,.55) 100%),' + enc(WALL) + ' left bottom/460px 300px repeat-x;opacity:.9;border-bottom:3px solid #3ff2d0;box-shadow:0 8px 40px rgba(63,242,208,.25)}' +
    'main[data-view="games"] h1{font-size:0!important;line-height:0;margin:0 0 6px}main[data-view="games"] h1::after{content:"ARCADE"!important;display:inline-block;margin:6px 0 0!important;transform:none!important;border:4px solid #ffd34a!important;border-radius:14px!important;color:#fff6d8!important;padding:8px 26px 8px 30px!important;font:400 clamp(24px,5.4vw,46px)/1.15 "Press Start 2P","IBM Plex Mono",monospace!important;letter-spacing:.14em!important;background:linear-gradient(#1b0c24,#0e0613);opacity:1!important;text-shadow:0 0 3px #fff,0 0 10px #ff4fa0,0 0 22px #ff2f8e,0 0 40px #ff2f8e!important;box-shadow:0 0 0 3px #0e0613,0 0 0 6px rgba(226,190,96,.55),0 0 26px rgba(255,79,160,.6),inset 0 0 20px rgba(255,79,160,.3);animation:acsign 3.2s infinite}@keyframes acsign{0%,92%,100%{opacity:1}94%{opacity:.55}96%{opacity:1}98%{opacity:.7}}' +
    'main[data-view="games"]{position:relative}main[data-view="games"] h1,main[data-view="games"] .sub,main[data-view="games"]>p{color:#f6efff!important;text-shadow:0 0 14px rgba(255,63,164,.55)}main[data-view="games"] .crumb{color:#ffd34a!important}' +
    '.tabs .tab-srch{display:flex;align-items:center;justify-content:center;min-height:44px;padding:8px 6px;color:#c9c1ad}.tabs .tab-srch svg{width:20px;height:20px;display:block}.tabs .tab-srch:hover,.tabs .tab-srch[aria-current=page]{color:#d9b35a}.tabs .tab-srch[aria-current=page]{box-shadow:0 3px 0 #e5322d}';
  var st = document.createElement('style'); st.id = 'alt-patch-css'; st.textContent = CSS; document.head.appendChild(st);

  /* ---- search glass next to News ---- */
  function glass() {
    var nav = document.querySelector('nav.tabs'); if (!nav || nav.querySelector('.tab-srch')) { return; }
    var news = nav.querySelector('a[href="#news"]'); if (!news) { return; }
    var a = document.createElement('a'); a.className = 'tab tab-srch'; a.href = '#search'; a.setAttribute('aria-label', 'Search the site'); a.title = 'Search the site';
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>';
    news.insertAdjacentElement('afterend', a);
    function cur() { a.removeAttribute('aria-current'); if (/^#search/.test(location.hash)) { a.setAttribute('aria-current', 'page'); } }
    window.addEventListener('hashchange', cur); cur();
  }
  glass(); document.addEventListener('DOMContentLoaded', glass); setTimeout(glass, 600);

  /* ---- 1 = A button, 2 = B button, for every game ---- */
  var held = {};
  function typing(e) { var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); }
  function keysFor(isA) {
    var r = (location.hash || '').replace(/^#(cab-)?/, '').split(/[?\/]/)[0];
    var AB = { skystrike: [[' '], ['m']], pirates: [[' '], ['m']], submarine: [[' '], ['m']], wonders: [[' '], ['ArrowDown']], airportdash: [[' '], ['ArrowUp']], photofinish: [['w'], ['s']], campaign: [['Enter'], ['Escape']], cockpit: [['Enter'], ['Escape']] };
    var m = AB[r] || [[], []]; return (isA ? ['z', 'GamepadA'] : ['x', 'GamepadB']).concat(isA ? m[0] : m[1]);
  }
  function send(type, k) { document.dispatchEvent(new KeyboardEvent(type, { key: k, code: k === ' ' ? 'Space' : (k.length > 1 ? k : 'Key' + k.toUpperCase()), bubbles: true })); }
  document.addEventListener('keydown', function (e) {
    if ((e.key !== '1' && e.key !== '2') || e.ctrlKey || e.metaKey || e.altKey || typing(e) || !e.isTrusted) { return; }
    if (/^#games/.test(location.hash) && root.Arcade && root.Arcade._d && document.querySelector('.ac')) { e.preventDefault(); if (!e.repeat) { if (e.key === '2' && root.Arcade._d.mode() === 'games') { root.Arcade._d.back(); } else { root.Arcade._d.play(); } } return; }
    if (!document.querySelector('.cb')) { return; }
    var a = e.key === '1'; e.preventDefault(); if (held[e.key]) { return; }
    var ks = keysFor(a); held[e.key] = ks; var btn = document.querySelector('.cb-bt.' + (a ? 'a' : 'b')); if (btn) { btn.classList.add('down'); }
    ks.forEach(function (k) { send('keydown', k); });
  }, true);
  document.addEventListener('keyup', function (e) {
    if (!held[e.key] || !e.isTrusted) { return; }
    var a = e.key === '1', btn = document.querySelector('.cb-bt.' + (a ? 'a' : 'b')); if (btn) { btn.classList.remove('down'); }
    held[e.key].forEach(function (k) { send('keyup', k); }); held[e.key] = null;
  }, true);
  window.addEventListener('blur', function () { Object.keys(held).forEach(function (k) { if (held[k]) { held[k].forEach(function (x) { send('keyup', x); }); held[k] = null; } }); });
})(window);
