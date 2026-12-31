/* Seen on news: an in-site card viewer. Instead of sending people straight to another website (or to a search page), every story is shown here first,
   with the headline, who reported it, when, and a short summary in our own words. The other stories in the same group sit beside it to pick from,
   and the outlet's own page opens in a new tab only when the reader presses "Read at ...".  Window.SeenOnNews = { reg, open, close }.
   Use:  var g = SeenOnNews.reg([{t,h,u,d,s,r}]);  '<a href="#" data-son="' + g + '.0">headline</a>' */
(function (root) {
  'use strict';
  var G = [], ov = null, cur = [-1, -1];
  function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function css() {
    if (document.getElementById('son-css')) { return; }
    var s = document.createElement('style'); s.id = 'son-css';
    s.textContent = '.son{position:fixed;inset:0;z-index:99999;background:rgba(8,10,16,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Georgia,"Times New Roman",serif}' +
      '.son-box{background:#f6f1e4;color:#1d1a14;width:min(880px,100%);max-height:min(640px,92vh);border-radius:6px;box-shadow:0 18px 60px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow:hidden;border-top:6px solid #8c1c1c}' +
      '.son-hd{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-bottom:1px solid #cdc4ac;background:#ede6d2}' +
      '.son-hd b{font:700 13px/1 Arial,Helvetica,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#8c1c1c}' +
      '.son-x{border:0;background:none;font:400 28px/1 Arial,sans-serif;cursor:pointer;color:#3a3426;padding:0 4px}' +
      '.son-bd{display:flex;min-height:0;flex:1}' +
      '.son-main{flex:1.35;padding:18px 22px 20px;overflow:auto;min-width:0}' +
      '.son-k{font:700 11px/1.3 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6c6450;margin:0 0 8px}' +
      '.son-main h2{font:700 25px/1.2 Georgia,serif;margin:0 0 12px;text-wrap:balance}' +
      '.son-main p{font:400 16px/1.6 Georgia,serif;margin:0 0 14px}' +
      '.son-go{display:inline-block;background:#8c1c1c;color:#fff;text-decoration:none;font:700 14px/1 Arial,sans-serif;padding:12px 18px;border-radius:4px}' +
      '.son-go:hover{background:#6e1414}.son-note{font:italic 12.5px/1.4 Georgia,serif;color:#6c6450;margin-top:12px}' +
      '.son-side{flex:1;border-left:1px solid #cdc4ac;background:#efe9d8;overflow:auto;min-width:0}' +
      '.son-side h3{font:700 11px/1 Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6c6450;margin:0;padding:12px 14px 6px}' +
      '.son-it{display:block;width:100%;text-align:left;border:0;border-top:1px solid #d6cdb4;background:none;padding:10px 14px;cursor:pointer;font:400 14px/1.35 Georgia,serif;color:#1d1a14}' +
      '.son-it:hover{background:#e6dfc8}.son-it[aria-current=true]{background:#dcd3b6;font-weight:700}.son-it em{display:block;font:700 10.5px/1.5 Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8c1c1c;font-style:normal}' +
      '@media(max-width:640px){.son-bd{flex-direction:column;overflow:auto}.son-side{border-left:0;border-top:1px solid #cdc4ac;overflow:visible}.son-main{overflow:visible}.son-box{max-height:94vh}}';
    document.head.appendChild(s);
  }
  function reg(list) { G.push(list); return G.length - 1; }
  function paint() {
    var L = G[cur[0]] || [], s = L[cur[1]]; if (!s || !ov) { return; }
    var side = L.length > 1 ? '<aside class="son-side"><h3>More from this report</h3>' + L.map(function (x, i) { return '<button type="button" class="son-it" data-i="' + i + '"' + (i === cur[1] ? ' aria-current="true"' : '') + '><em>' + esc(x.h || '') + (x.d ? ' &middot; ' + esc(x.d) : '') + '</em>' + esc(x.t) + '</button>'; }).join('') + '</aside>' : '';
    var h = s.h || 'the source';
    ov.querySelector('.son-bd').innerHTML = '<div class="son-main"><p class="son-k">' + esc(h) + (s.d ? ' &middot; ' + esc(s.d) : '') + (s.r ? ' &middot; ' + esc(s.r) : '') + '</p><h2>' + esc(s.t) + '</h2>' +
      (s.s ? (window.NewsParas ? window.NewsParas.html(s.s, esc) : '<p>' + esc(s.s) + '</p>') : '<p>This story was reported by ' + esc(h) + '. The full article is on their site.</p>') +
      (s.u ? '<a class="son-go" href="' + esc(s.u) + '" target="_blank" rel="noopener noreferrer">Read at ' + esc(h) + ' &#8599;</a><p class="son-note">The summary above is ours. The full story opens in a new tab on the outlet\u2019s own page.</p>' : '') + '</div>' + side;
  }
  function open(g, i) {
    css(); cur = [+g, +i]; if (!G[cur[0]] || !G[cur[0]][cur[1]]) { return; }
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'son'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Seen on news');
      ov.innerHTML = '<div class="son-box"><div class="son-hd"><b>Seen on news</b><button type="button" class="son-x" aria-label="Close">&times;</button></div><div class="son-bd"></div></div>';
      ov.addEventListener('click', function (e) {
        if (e.target === ov || e.target.closest('.son-x')) { close(); return; }
        var b = e.target.closest('.son-it'); if (b) { cur[1] = +b.getAttribute('data-i'); paint(); }
      });
      document.body.appendChild(ov);
    }
    paint(); var x = ov.querySelector('.son-x'); if (x) { x.focus(); }
  }
  function close() { if (ov && ov.parentNode) { ov.parentNode.removeChild(ov); } ov = null; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-son]'); if (!a) { return; }
    e.preventDefault(); var p = String(a.getAttribute('data-son')).split('.'); open(p[0], p[1]);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov) { close(); } });
  window.addEventListener('hashchange', close);
  root.SeenOnNews = { reg: reg, open: open, close: close };
})(window);
