/* GAME EXIT: every game gets one clear, always-there way out. A small power plug sits in the bottom-left corner,
   out of the way of play. The plug and its socket pulse together so it reads as "pull this". Click it (or press the
   Enter key while it has focus) and the plug pulls out, the game unmounts and you return to where you were before the
   game, or the Games page, or the lobby. Add a game route to GAMES below when a new game is added. */
(function (root) {
  'use strict';
  var GAMES = ['vg-arena', 'vg-horizon', 'vg-scramble', 'vg-ridge', 'vg-jetty', 'vg-roar', 'vg-scale', 'vg-market', 'vg-chasm', 'vg-lagoon', 'game', 'cockpit', 'cruiselife', 'passportpursuit', 'rescue', 'conquest', 'tycoon', 'campaign', 'islandconquest', 'photofinish', 'wonders', 'sciencelab', 'gatedash', 'airportdash', 'towercontrol', 'flatearth', 'ufoabduct', 'g7brawl', 'barkeep', 'bigfoot', 'pirates', 'submarine', 'trench', 'skystrike', 'stormchaser', 'jetfighter', 'rooftop', 'cab-flatearth', 'cab-ufoabduct', 'cab-bigfoot', 'cab-g7brawl', 'cab-airportrace', 'cab-paperace', 'cab-sundae', 'diveschool', 'sailschool', 'driveschool'];
  var KEY = 'sam-gx-from', btn = null, busy = false;
  function route(h) { return String(h || '').replace(/^#\/?/, '').split(/[\/?]/)[0].toLowerCase(); }
  function isGame(h) { return GAMES.indexOf(route(h)) > -1; }
  function hashOf(url) { var i = String(url || '').indexOf('#'); return i < 0 ? '' : url.slice(i); }
  function get() { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function set(v) { try { if (v) { sessionStorage.setItem(KEY, v); } else { sessionStorage.removeItem(KEY); } } catch (e) { /* storage may be blocked */ } }
  var CSS = '#gx{position:fixed;left:max(10px,env(safe-area-inset-left,0px));bottom:max(10px,env(safe-area-inset-bottom,0px));z-index:100060;display:flex;align-items:center;gap:6px;padding:9px 16px 9px 10px;border:3px solid #fff;box-shadow:0 0 0 3px #1b1f33,0 6px 18px rgba(0,0,0,.55);border-radius:999px;background:#ffe14d;color:#1b1f33;font:800 15px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
    '#gx:hover,#gx:focus-visible{background:#fff;outline:3px solid #2a6df4;outline-offset:2px}#gx svg{width:46px;height:26px;display:block;overflow:visible}#gx .gx-t{white-space:nowrap}' +
    '#gx .gx-plug{animation:gxslide 2.2s ease-in-out infinite}#gx .gx-glow{transform-origin:center;animation:gxpulse 1.1s ease-in-out infinite}' +
    '@keyframes gxslide{0%,45%{transform:translateX(0)}70%,100%{transform:translateX(-7px)}}@keyframes gxpulse{0%,100%{opacity:.25}50%{opacity:1}}' +
    '#gx.out .gx-plug{animation:none;transform:translateX(-18px);transition:transform .25s ease-in}#gx.out .gx-glow{animation:none;opacity:0}' +
    '@media(max-width:600px){#gx{padding:7px 11px 7px 8px}#gx .gx-t{font-size:12px}#gx svg{width:38px;height:22px}}@media(prefers-reduced-motion:reduce){#gx .gx-plug{animation:none;transform:translateX(-4px)}#gx .gx-glow{animation:none;opacity:.8}}';
  var SVG = '<svg viewBox="0 0 46 26" aria-hidden="true">' +
    '<g class="gx-sock"><rect x="30" y="3" width="14" height="20" rx="3" fill="#d8d2bd" stroke="#1b1f33" stroke-width="2"/><rect x="34" y="8" width="2.6" height="4" fill="#1b1f33"/><rect x="34" y="14" width="2.6" height="4" fill="#1b1f33"/><circle class="gx-glow" cx="40" cy="13" r="8" fill="none" stroke="#ff3b30" stroke-width="2"/></g>' +
    '<g class="gx-plug"><path d="M0 13h8" stroke="#1b1f33" stroke-width="3" stroke-linecap="round"/><rect x="8" y="6" width="12" height="14" rx="3" fill="#ff5a4a" stroke="#1b1f33" stroke-width="2"/><rect x="20" y="9" width="7" height="2.6" fill="#8a8f9c" stroke="#1b1f33" stroke-width="1"/><rect x="20" y="14.4" width="7" height="2.6" fill="#8a8f9c" stroke="#1b1f33" stroke-width="1"/><circle class="gx-glow" cx="14" cy="13" r="9" fill="none" stroke="#ff3b30" stroke-width="2"/></g></svg>';
  function css() { if (document.getElementById('gx-css')) { return; } var s = document.createElement('style'); s.id = 'gx-css'; s.textContent = CSS; document.head.appendChild(s); }
  function build() {
    if (btn) { return btn; } css();
    btn = document.createElement('button'); btn.id = 'gx'; btn.type = 'button';
    btn.setAttribute('aria-label', 'Back to game select screen'); btn.title = 'Back to game select screen';
    btn.innerHTML = SVG + '<span class="gx-t">Back to game select screen</span>';
    btn.addEventListener('click', leave);
    document.body.appendChild(btn); return btn;
  }
  function leave() {
    if (busy) { return; } busy = true; btn.classList.add('out');
    setTimeout(function () {
      var to = get(); if (!to || isGame(to)) { to = '#games'; }
      busy = false; if (btn) { btn.classList.remove('out'); }
      if (location.hash === to) { location.hash = '#home'; } else { location.hash = to; }
    }, 280);
  }
  function sync() {
    if (isGame(location.hash)) { build(); btn.hidden = false; }
    else if (btn) { btn.hidden = true; }
  }
  window.addEventListener('hashchange', function (e) {
    var old = hashOf(e.oldURL);
    if (old && !isGame(old) && isGame(location.hash)) { set(old); }
    sync();
  });
  function boot() { sync(); }
  if (document.body) { boot(); } else { document.addEventListener('DOMContentLoaded', boot); }
  root.GameExit = { games: GAMES, sync: sync };
})(window);
