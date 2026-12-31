/* NEWS SAFE: keeps the News section family-friendly. Graphic words (violence, sexual content, drugs, gore) are replaced with a black redaction bar when a story is drawn.
   A story that needed any redaction is "sensitive": the site does NOT link out to its source (no clicking away from the site) and keeps only our redacted summary.
   Edit WORDS to add terms. Used by folders.js (news folders, Learn pages, SEO tags) and bar-scene.js (newspaper). */
(function (root) {
  'use strict';
  var WORDS = [
    'genocid\\w*', 'massacre\\w*', 'murder\\w*', 'slaughter\\w*', 'kill(?:s|ed|er|ers|ing)?', 'assassinat\\w*', 'behead\\w*', 'execut(?:ed|ion|ions)', 'tortur\\w*',
    'rap(?:e|ed|es|ist|ists|ing)', 'sexual\\w*', 'sex', 'sexy', 'nude', 'naked', 'porn\\w*', 'erotic\\w*', 'molest\\w*', 'abus(?:e|ed|es|ive)', 'trafficking', 'nsfw',
    'assault\\w*', 'stab(?:bed|bing|s)?', 'shoot(?:ing|ings|er|ers)?', 'shot dead', 'gunm[ae]n', 'gunfire', 'bomb(?:s|ed|ing|ings|er|ers)?', 'explosions?', 'explod\\w*',
    '(?:missile|air|drone|rocket|artillery)\\s*strikes?', 'airstrikes?', 'attacks?', 'attacked', 'terror\\w*', 'hostages?', 'war crimes?', 'casualt(?:y|ies)', 'death toll', 'dead', 'corpses?', 'blood\\w*', 'gore', 'gruesome', 'wounded', 'injur(?:y|ies|ed)',
    'cocaine', 'heroin', 'fentanyl', 'overdos\\w*', 'suicid\\w*', 'self-harm', 'cartel\\w*'
  ];
  var RE = new RegExp('\\b(?:' + WORDS.join('|') + ')\\b', 'gi');
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* text with graphic words replaced by the token [redacted] (the site turns the token into a black bar); hit = true when anything was replaced */
  function clean(t) { var hit = false, s = String(t == null ? '' : t).replace(RE, function () { hit = true; return '[redacted]'; }); s = s.replace(/(?:\[redacted\]\s*){2,}/g, '[redacted] '); return { text: s.trim(), hit: hit || /\[redacted\]/i.test(String(t || '')) }; }
  function hit(t) { return clean(t).hit; }
  /* HTML with black bars */
  function rd(t) { return esc(clean(t).text).replace(/\[redacted\]/gi, '<span class="redact" role="img" aria-label="redacted"></span>'); }
  /* plain text for canvas, titles and meta tags */
  function plain(t, bar) { return clean(t).text.replace(/\[redacted\]/gi, bar || '████'); }
  function sensitiveStory(s) { return !!s && [s.title, s.summary].some(hit) || (Array.isArray(s && s.items) && s.items.some(function (i) { return hit(i.blind) || hit(i.reveal); })); }
  root.NewsSafe = { clean: clean, hit: hit, rd: rd, plain: plain, sensitive: sensitiveStory, WORDS: WORDS };
})(window);
