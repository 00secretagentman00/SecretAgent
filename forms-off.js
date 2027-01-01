/* Forms off: contact and quote forms are hidden until the site has a working way to receive them.
   To turn them back on, delete the <script src="forms-off.js"> line from index.html. */
(function () {
  'use strict';
  var NOTE = '<p class="fo-note" role="status"><b>Messaging opens soon.</b> We are finishing the setup for online quote requests. Until then, please use the booking links on this page.</p>';
  var st = document.createElement('style');
  st.textContent = '.dl-ask,#sq-quote,#dr-mto,.pick-c,.dr-bg,.foot-contact,[data-activate],.qq-ok{display:none!important}' +
    '.fo-note{margin:14px 0;padding:12px 14px;border:1px solid rgba(201,162,75,.55);border-radius:6px;background:rgba(201,162,75,.10);color:inherit;font-size:15px;line-height:1.5;max-width:60ch}';
  (document.head || document.documentElement).appendChild(st);
  function addNote(host) { if (host && !host.querySelector(':scope > .fo-note')) { host.insertAdjacentHTML('beforeend', NOTE); } }
  function sweep() {
    var i, n;
    n = document.querySelectorAll('.lf-wrap'); for (i = 0; i < n.length; i++) { if (n[i].getAttribute('data-fo') !== '1') { n[i].setAttribute('data-fo', '1'); n[i].hidden = false; n[i].innerHTML = NOTE; } }
    n = document.querySelectorAll('form.lf'); for (i = 0; i < n.length; i++) { var f = n[i], p = f.parentNode; if (p && !f.closest('.lf-wrap')) { var d = document.createElement('div'); d.innerHTML = NOTE; p.replaceChild(d.firstChild, f); } }
    n = document.querySelectorAll('section.dos-contact'); for (i = 0; i < n.length; i++) { if (n[i].getAttribute('data-fo') !== '1') { n[i].setAttribute('data-fo', '1'); n[i].removeAttribute('data-closed'); n[i].innerHTML = NOTE; var sb = n[i].previousElementSibling; if (sb && sb.classList.contains('sub')) { sb.textContent = 'Online messaging is opening soon.'; } } }
    n = document.querySelectorAll('.qq-ok'); for (i = 0; i < n.length; i++) { addNote(n[i].parentNode); }
    n = document.querySelectorAll('.dr-bg'); for (i = 0; i < n.length; i++) { n[i].remove(); }
  }
  var q = 0; function sched() { if (q) { return; } q = requestAnimationFrame(function () { q = 0; sweep(); }); }
  function start() { sweep(); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) { start(); } else { document.addEventListener('DOMContentLoaded', start); }
})();
