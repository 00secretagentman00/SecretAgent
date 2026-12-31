/* Loads the mission preview videos and posters from plain-text copies (*.b64) so they travel safely through any upload tool.
   Falls back to the original .mp4/.jpg address if a text copy is missing. */
(function () {
  'use strict';
  var cache = {};
  function blobURL(url, mime) {
    if (cache[url]) { return cache[url]; }
    cache[url] = fetch(url + '.b64').then(function (r) { if (!r.ok) { throw new Error('missing'); } return r.text(); }).then(function (t) {
      var bin = atob(t.trim()), n = bin.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) { u[i] = bin.charCodeAt(i); }
      return URL.createObjectURL(new Blob([u], { type: mime }));
    });
    return cache[url];
  }
  function fix(v) {
    if (v.getAttribute('data-b64')) { return; } v.setAttribute('data-b64', '1');
    var s = v.querySelector('source'), src = s && s.getAttribute('src'), poster = v.getAttribute('poster');
    if (poster) { blobURL(poster, 'image/jpeg').then(function (u) { v.setAttribute('poster', u); }).catch(function () { }); }
    if (src) { blobURL(src, 'video/mp4').then(function (u) { s.setAttribute('src', u); v.load(); }).catch(function () { }); }
  }
  function scan() { var v = document.getElementById('sapvid'); if (v) { fix(v); } }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
