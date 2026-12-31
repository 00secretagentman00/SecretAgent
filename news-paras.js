/* News summaries show as two paragraphs. If a story's summary already has a blank line it is split there; otherwise its sentences are split into two even halves. Nothing is added or rewritten. */
(function (root) {
  function split(text) {
    var t = String(text || '').trim(); if (!t) { return []; }
    var parts = t.split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length >= 2) { return [parts[0], parts.slice(1).join(' ')]; }
    var s = t.match(/[^.!?]+[.!?]+(?:["'\u201D\u2019)]+)?(?:\s+|$)|[^.!?]+$/g) || [t]; s = s.map(function (x) { return x.trim(); }).filter(Boolean);
    if (s.length < 2) { return [t]; }
    var tot = t.length, acc = 0, cut = 1, i;
    for (i = 0; i < s.length - 1; i++) { acc += s[i].length; cut = i + 1; if (acc >= tot / 2) { break; } }
    return [s.slice(0, cut).join(' '), s.slice(cut).join(' ')];
  }
  root.NewsParas = { split: split, html: function (text, esc, cls) { return split(text).map(function (p) { return '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + (esc ? esc(p) : p) + '</p>'; }).join(''); } };
})(window);
