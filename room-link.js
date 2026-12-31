/* ROOM LINK: the "Interrogation" tab in the main header. Any link with data-room runs a short blackout (a swinging lamp, "Right this way, agent")
   and then opens the interrogation room (#room-<specialist>). The room itself is built by lobby.js. */
(function (root) {
  'use strict';
  var CSS = '.ir-ov{position:fixed;inset:0;z-index:10040;background:#050308;opacity:0;transition:opacity .45s;pointer-events:none;overflow:hidden;display:flex;align-items:center;justify-content:center}.ir-ov.on{opacity:1;pointer-events:auto}' +
    '.ir-lamp{position:absolute;left:50%;top:0;width:0;height:46vh;transform-origin:50% 0;animation:irsw 1.6s ease-in-out infinite alternate}.ir-lamp i{position:absolute;left:-1px;top:0;width:2px;height:100%;background:#555}' +
    '.ir-lamp b{position:absolute;left:-46px;bottom:-14px;width:92px;height:34px;border-radius:92px 92px 6px 6px;background:linear-gradient(180deg,#6d7078,#2b2d33);box-shadow:0 -2px 0 #888 inset}' +
    '.ir-lamp u{position:absolute;left:-30vmin;top:calc(100% + 10px);width:60vmin;height:58vmin;background:linear-gradient(180deg,rgba(255,240,200,.45),rgba(255,240,200,0));clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);filter:blur(2px)}' +
    '@keyframes irsw{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}' +
    '.ir-t{position:relative;z-index:2;margin-top:34vh;text-align:center;font:700 clamp(18px,4.6vw,34px) "Special Elite","Courier New",monospace;letter-spacing:.06em;color:#f3ebd3;text-shadow:0 2px 12px #000;transition:opacity .4s}';
  function css() { if (document.getElementById('ir-css')) { return; } var s = document.createElement('style'); s.id = 'ir-css'; s.textContent = CSS; document.head.appendChild(s); }
  function calm() { return !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); }
  function thud() { try { var A = root.AudioContext || root.webkitAudioContext, c = new A(), o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, c.currentTime); o.frequency.exponentialRampToValueAtTime(40, c.currentTime + .25); g.gain.setValueAtTime(.25, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .3); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .32); } catch (e) { /* optional */ } }
  function go(href, m1, m2) {
    if (/^#room-/.test(location.hash) && location.hash === href) { return; }
    if (calm()) { location.hash = href; return; }
    css(); var old = document.querySelector('.ir-ov'); if (old) { old.remove(); }
    var ov = document.createElement('div'); ov.className = 'ir-ov'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="ir-lamp"><i></i><b></b><u></u></div><div class="ir-t">' + (m1 || 'Right this way, agent&hellip;') + '</div>';
    document.body.appendChild(ov); var tx = ov.querySelector('.ir-t');
    requestAnimationFrame(function () { ov.classList.add('on'); });
    setTimeout(function () { tx.style.opacity = 0; setTimeout(function () { tx.textContent = m2 || 'Take a seat.'; tx.style.opacity = 1; }, 300); }, 1100);
    setTimeout(function () { thud(); location.hash = href; }, 1900);
    setTimeout(function () { ov.style.opacity = 0; ov.classList.remove('on'); }, 2400);
    setTimeout(function () { ov.remove(); }, 3100);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-room],a[data-lineup]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) { return; }
    e.preventDefault();
    if (a.hasAttribute('data-lineup')) { go('#lineup', 'Everybody, line up&hellip;', 'Face the wall.'); return; }
    var key = a.getAttribute('data-room'); if (!/^(land|cruise|vrbo|flights|fun|tours|sam)$/.test(key)) { key = 'land'; try { key = sessionStorage.getItem('sam-agent') || 'land'; } catch (x) { } if (!/^(land|cruise|vrbo|flights|fun|tours|sam)$/.test(key)) { key = 'land'; } }
    try { sessionStorage.setItem('sam-agent', key); } catch (x) { }
    var ln = a.closest('.ln'); if (ln) { ln.classList.add('go'); a.classList.add('pick'); }
    var nm = a.getAttribute('aria-label') || ''; var who = (nm.match(/^Question (.+?):/) || [])[1];
    go('#room-' + key, who ? who + ' steps forward&hellip;' : 'Right this way, agent&hellip;', 'Take a seat.');
  });
  root.RoomLink = { go: go };
})(window);
