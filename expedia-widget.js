/* EXPEDIA SEARCH WIDGET (stays + flights), from Expedia Group's creator program. ExpediaWidget.html() returns the widget box; the script loads once a box is on the page.
   Note: the preview here only allows a few script hosts, so the search shows after the site is live on SecretAgent.travel; until then a short notice appears. */
(function (root) {
  'use strict';
  var SRC = 'https://creator.expediagroup.com/products/widgets/assets/eg-widgets.js';
  function html() {
    return '<div class="eg-box"><div class="eg-widget" data-widget="search" data-program="us-expedia" data-lobs="stays,flights" data-network="pz" data-camref="1101l6yxKK" data-pubref=""></div>' +
      '<p class="eg-note" hidden>The Expedia search for stays and flights appears here on the live site.</p>' +
      '<p class="eg-fine">Partner search: we may earn a commission if you book through it, at no extra cost to you. <a href="#disclosure">Disclosure</a></p></div>';
  }
  /* CRUISE BANNER (Expedia Group creator program, camref 1101l6yxKK): use ExpediaWidget.cruise() wherever a cruise booking link is needed. */
  var BSRC = 'https://creator.expediagroup.com/products/banners/assets/eg-affiliate-banners.js';
  function cruise() {
    return '<div class="eg-box eg-cruise"><div class="eg-affiliate-banners" data-program="us-expedia" data-network="pz" data-layout="medium-rectangle" data-image="sailing" data-message="bye-bye-bucket-list-hello-adventure" data-camref="1101l6yxKK" data-pubref="" data-link="cruises"></div>' +
      '<p style="margin:10px 0 0"><a class="eg-btn" href="https://expedia.com/affiliates/expedia-home.kUqhwXi" target="_blank" rel="noopener sponsored" style="display:inline-block;padding:10px 16px;background:#1d4ed8;color:#fff;border-radius:6px;text-decoration:none;font-weight:600">Search cruises on Expedia</a></p>' +
      '<p class="eg-note" hidden>Banner not showing? Click the <a href="https://expedia.com/affiliates/expedia-home.kUqhwXi" target="_blank" rel="noopener sponsored">Expedia link</a> to search and book your cruise there.</p>' +
      '<p class="eg-fine">Partner link: we may earn a commission if you book a cruise through it, at no extra cost to you. <a href="#disclosure">Disclosure</a></p></div>';
  }
  function loadBanner() {
    var w = document.querySelector('.eg-affiliate-banners'); if (!w) { return; }
    var old = document.querySelector('script.eg-affiliate-banners-script'); if (old) { old.remove(); }
    var s = document.createElement('script'); s.className = 'eg-affiliate-banners-script'; s.src = BSRC; s.async = true; document.head.appendChild(s);
    setTimeout(function () { document.querySelectorAll('.eg-cruise').forEach(function (b) { var ww = b.querySelector('.eg-affiliate-banners'), n = b.querySelector('.eg-note'); if (ww && n && !ww.children.length && !ww.shadowRoot && !ww.textContent.trim()) { n.hidden = false; } }); }, 5000);
  }
  function load() {
    var w = document.querySelector('.eg-widget'); if (!w) { return; }
    var old = document.querySelector('script.eg-widgets-script'); if (old) { old.remove(); }
    var s = document.createElement('script'); s.className = 'eg-widgets-script'; s.src = SRC; s.async = true; document.head.appendChild(s);
    setTimeout(function () { document.querySelectorAll('.eg-box').forEach(function (b) { var ww = b.querySelector('.eg-widget'), n = b.querySelector('.eg-note'); if (ww && n && !ww.children.length && !ww.shadowRoot && !ww.textContent.trim()) { n.hidden = false; } }); }, 5000);
  }
  var st = document.createElement('style'); st.textContent = '.eg-box{margin:14px 0 4px}.eg-fine,.eg-note{font-size:12px;opacity:.75;margin:6px 0 0}.eg-widget{min-height:0}';
  document.head.appendChild(st);
  var last = null, lastB = null;
  function watch() { var m = document.getElementById('main'); if (!m) { return; } new MutationObserver(function () { var w = document.querySelector('.eg-widget'); if (w && w !== last) { last = w; setTimeout(load, 50); } else if (!w) { last = null; } var bn = document.querySelector('.eg-affiliate-banners'); if (bn && bn !== lastB) { lastB = bn; setTimeout(loadBanner, 50); } else if (!bn) { lastB = null; } }).observe(m, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', watch); } else { watch(); }
  root.ExpediaWidget = { html: html, cruise: cruise, load: load };
})(window);
