/* DAILY ARCHIVE PAGE (#daily-archive): a running record of each day's news, trending topics, markets,
   world headlines and Rabbit Hole TV stories. Data lives in daily-archive-data.js (newest day first). */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\//i.test(u || '') ? u : ''; }
  var CSS = '.da-wrap{max-width:860px}.da-intro{margin:0 0 18px}.da-day{border:1px solid rgba(201,162,75,.45);border-radius:8px;margin:0 0 14px;background:rgba(128,128,128,.05)}' +
    '.da-day>summary{cursor:pointer;list-style:none;padding:14px 16px;font-size:1.15rem;font-weight:700}.da-day>summary::-webkit-details-marker{display:none}' +
    '.da-day>summary:after{content:"+";float:right;color:#c9a24b}.da-day[open]>summary:after{content:"\\2212"}' +
    '.da-body{padding:0 16px 14px}.da-ov{margin:0 0 14px;line-height:1.55}.da-sec{margin:16px 0 6px;font-size:.85rem;letter-spacing:.08em;text-transform:uppercase;color:#c9a24b}' +
    '.da-list{list-style:none;margin:0;padding:0}.da-list li{padding:9px 0;border-top:1px solid rgba(128,128,128,.28);line-height:1.45}.da-list li:first-child{border-top:0}' +
    '.da-t{font-weight:700}.da-t a{color:inherit;text-decoration:underline;text-decoration-color:rgba(201,162,75,.7)}.da-s{display:block;margin-top:2px;opacity:.9}' +
    '.da-m{display:block;margin-top:2px;font-size:.82rem;opacity:.7}.da-empty{opacity:.8}.da-note{font-size:.85rem;opacity:.75;margin-top:18px}';
  function item(i) {
    var u = safeUrl(i.u), t = u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(i.t) + '</a>' : esc(i.t);
    return '<li><span class="da-t">' + t + '</span>' + (i.s ? '<span class="da-s">' + esc(i.s) + '</span>' : '') +
      '<span class="da-m">' + esc([i.tag, i.src].filter(Boolean).join(' \u00b7 ')) + '</span></li>';
  }
  function day(d, open) {
    return '<details class="da-day" id="day-' + esc(d.date) + '"' + (open ? ' open' : '') + '><summary>' + esc(d.label || d.date) + '</summary><div class="da-body">' +
      (d.overview ? '<p class="da-ov">' + esc(d.overview) + '</p>' : '') +
      (d.sections || []).map(function (s) { return '<h3 class="da-sec">' + esc(s.name) + '</h3><ul class="da-list">' + (s.items || []).map(item).join('') + '</ul>'; }).join('') +
      '</div></details>';
  }
  function html() {
    var days = ((root.DAILY_ARCHIVE || {}).days || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (!document.getElementById('da-css')) { var st = document.createElement('style'); st.id = 'da-css'; st.textContent = CSS; document.head.appendChild(st); }
    return '<div class="da-wrap"><h1>News archive</h1><p class="sub da-intro">A running record of what happened each day: top stories, what was trending, the markets, headlines from around the world and our Rabbit Hole TV stories. Each item links to the original report.</p>' +
      (days.length ? days.map(function (d, i) { return day(d, i === 0); }).join('') : '<p class="da-empty">The first daily summary will appear here soon.</p>') +
      '<p class="da-note">Summaries are short paraphrases of reports from the outlets shown. Open the link for the full story. Market figures are snapshots and may have changed.</p></div>';
  }
  root.DailyArchive = { html: html };
})(window);
