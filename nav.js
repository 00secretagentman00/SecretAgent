/* Real page addresses for the site.
   The pages still run on the old "#route" engine. This file makes the address bar show /route instead,
   and keeps every old #route link working. It must load before every other script.
   - SAM.loc.hash        reads the current route as '#route' (or '' for the home page)
   - SAM.loc.hash = '#x' goes to /x (adds a history entry)
   - SAM.loc.replace('#x') goes to /x without adding a history entry
   - old links such as /#news or /news#lobby are rewritten to /news and /lobby on load */
(function (root) {
  'use strict';
  var ROUTE_OK = /^[A-Za-z0-9_\-.%]+$/;

  function routeFromPath() {
    var p = '';
    try { p = String(location.pathname || '/'); } catch (e) { p = '/'; }
    p = p.replace(/^\/+/, '').replace(/\/+$/, '');
    if (p === 'index.html' || p === 'index') { p = ''; }
    return p;
  }
  function clean(v) {
    v = String(v == null ? '' : v).replace(/^#\/?/, '').replace(/^\/+/, '');
    var q = v.indexOf('?'); if (q > -1) { v = v.slice(0, q); }
    return v;
  }
  function fire() {
    try { root.dispatchEvent(new HashChangeEvent('hashchange')); }
    catch (e) { try { var ev = document.createEvent('Event'); ev.initEvent('hashchange', false, false); root.dispatchEvent(ev); } catch (x) { } }
  }
  function go(v, replace) {
    var r = clean(v);
    if (r !== '' && !ROUTE_OK.test(r)) { return; }
    var target = '/' + r;
    if (routeFromPath() === r && !location.hash) { return; }
    try {
      if (replace) { history.replaceState(null, '', target); } else { history.pushState(null, '', target); }
    } catch (e) { try { location.assign(target); } catch (x) { } return; }
    fire();
  }

  var loc = {};
  Object.defineProperty(loc, 'hash', {
    get: function () { var r = routeFromPath(); return r ? '#' + r : ''; },
    set: function (v) { go(v, false); },
    enumerable: true
  });
  loc.replace = function (v) { go(v, true); };
  loc.go = go;
  loc.route = routeFromPath;
  loc.url = function (route) { return location.origin + '/' + clean(route); };

  root.SAM = root.SAM || {};
  root.SAM.loc = loc;

  /* Old-style links: /#news, /news#lobby, ?x#news. Rewrite to a clean address before anything else runs. */
  try {
    var h = location.hash;
    if (h && h.length > 1) {
      var r0 = clean(h);
      if (r0 && ROUTE_OK.test(r0)) { history.replaceState(null, '', '/' + r0); }
    } else if (h === '#') { history.replaceState(null, '', location.pathname + location.search); }
  } catch (e) { }

  /* Clicks on #route links go to /route. Links whose own handler already took the click are left alone. */
  root.addEventListener('click', function (e) {
    try {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) { return; }
      var t = a.getAttribute('target'); if (t && t !== '_self') { return; }
      if (a.hasAttribute('download')) { return; }
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#' || href.length < 2) { return; }
      var r = clean(href);
      if (!r || !ROUTE_OK.test(r)) { return; }
      e.preventDefault();
      go(r, false);
    } catch (x) { }
  }, false);

  /* A link that only changes the # part of the address (for example an old /news#quiz link clicked on the same page). */
  root.addEventListener('hashchange', function () {
    try {
      var h2 = location.hash;
      if (h2 && h2.length > 1) {
        var r2 = clean(h2);
        if (r2 && ROUTE_OK.test(r2)) { history.replaceState(null, '', '/' + r2); }
      }
    } catch (e) { }
  });

  /* Back and forward buttons. */
  root.addEventListener('popstate', function () { fire(); });
})(window);
