/* Stunts: the "do not push" red button. #meltdown shows a 2000s-style error-dialog meltdown with 80s typed text,
   counts down from 10 and stops at 2, fades to black and the visitor wakes up back in the lobby (#lobby).
   This is a joke screen: nothing is actually sent to anyone. */
(function (root) {
  'use strict';
  var ov = null, timers = [];
  function T(f, ms) { var t = setTimeout(f, ms); timers.push(t); return t; }
  function clean() { timers.forEach(clearTimeout); timers = []; if (ov) { ov.remove(); ov = null; } document.body.classList.remove('st-lock'); document.removeEventListener('keydown', esc); }
  function esc(e) { if (e.key === 'Escape') { leave(); } }
  function leave() { clean(); location.hash = 'lobby'; }
  var CSS = '.st-lock{overflow:hidden}.st-ov{position:fixed;inset:0;z-index:100001;overflow:hidden;background:#0000a8;color:#fff;font-family:"Courier New",monospace}.st-bsod{position:absolute;inset:0;padding:18px;font:700 clamp(11px,2.6vw,15px)/1.45 "Courier New",monospace;white-space:pre-wrap;opacity:.9}.st-bsod i{background:#aaa;color:#0000a8;font-style:normal;padding:0 6px}' +
    '.st-win{position:absolute;width:min(290px,78vw);background:#d4d0c8;border:2px solid;border-color:#fff #404040 #404040 #fff;box-shadow:1px 1px 0 #000;color:#000;font:12px Tahoma,Verdana,sans-serif;animation:stpop .12s ease-out}@keyframes stpop{from{transform:scale(.6);opacity:0}}.st-tb{background:linear-gradient(90deg,#0a246a,#a6caf0);color:#fff;font-weight:700;padding:3px 4px;display:flex;justify-content:space-between;align-items:center}.st-tb.r{background:linear-gradient(90deg,#8a0000,#ff6b6b)}.st-tb b{background:#d4d0c8;color:#000;border:1px solid;border-color:#fff #404040 #404040 #fff;width:16px;height:14px;line-height:12px;text-align:center;font-size:11px}.st-bd{display:flex;gap:10px;padding:12px 10px 8px;align-items:flex-start}.st-x{flex:none;width:28px;height:28px;border-radius:50%;background:#c00;color:#fff;font:700 18px/28px Arial;text-align:center;border:2px solid #fff;box-shadow:0 0 0 1px #800}.st-ok{display:block;margin:0 auto 10px;padding:3px 22px;background:#d4d0c8;border:2px solid;border-color:#fff #404040 #404040 #fff;font:12px Tahoma,Verdana,sans-serif}' +
    '.st-term{position:absolute;left:0;right:0;bottom:0;z-index:50;background:rgba(0,0,0,.9);border-top:3px solid #33ff66;color:#33ff66;padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));font:700 clamp(13px,3.4vw,19px)/1.5 "Courier New",monospace;text-shadow:0 0 6px #33ff66;letter-spacing:.04em;min-height:9.5em}.st-term .cur{display:inline-block;width:.6em;background:#33ff66;animation:stbl 1s steps(1) infinite}@keyframes stbl{50%{opacity:0}}' +
    '.st-dis{display:block;margin-top:.7em;color:#ff3b30;text-shadow:0 0 8px #ff3b30;font:700 clamp(12px,3vw,16px)/1.4 "Courier New",monospace;letter-spacing:.06em;text-transform:uppercase;animation:stdis 1.1s ease-in-out infinite}@keyframes stdis{0%,100%{opacity:1}50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.st-dis{animation:none}}.st-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);z-index:40}.st-blk{position:absolute;inset:0;background:#000;opacity:0;transition:opacity 1.2s ease;z-index:80;pointer-events:none}.st-skip{position:absolute;top:8px;right:10px;z-index:90;background:none;border:0;color:rgba(255,255,255,.55);font:12px "Courier New",monospace;text-decoration:underline;cursor:pointer}' +
    '.dnp{display:inline-flex;flex-direction:column;align-items:center;gap:6px;vertical-align:middle}.dnp small{font:700 10px "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.1em;color:#000;background:linear-gradient(180deg,#ffe27a 0%,#e0a400 52%,#b87f00 100%);border:1.5px solid #6b4a00;border-radius:3px;padding:2px 9px;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 0 #6b4a00,0 3px 4px rgba(0,0,0,.3)}.redbtn{position:relative;display:block;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle at 34% 26%,#ffb3aa 0,#ff4a3f 22%,#d8211a 55%,#8e0f0a 100%);border:4px solid #1b1f33;box-shadow:inset 0 -6px 8px rgba(0,0,0,.35),inset 0 4px 6px rgba(255,255,255,.35),0 0 0 4px #9aa0ae,0 0 0 6px #1b1f33,0 8px 0 4px #5a5f6e,0 12px 10px rgba(0,0,0,.4);cursor:pointer;transition:transform .08s,box-shadow .08s;margin-bottom:10px}.redbtn:active{transform:translateY(6px);box-shadow:inset 0 -3px 5px rgba(0,0,0,.35),inset 0 3px 5px rgba(255,255,255,.3),0 0 0 4px #9aa0ae,0 0 0 6px #1b1f33,0 2px 0 4px #5a5f6e,0 4px 5px rgba(0,0,0,.4)}.redbtn:focus-visible{outline:3px dashed #ffd34a;outline-offset:8px}';
  (function () { var st = document.createElement('style'); st.id = 'st-css'; st.textContent = CSS; document.head.appendChild(st); })();
  var MSG = ['System error 0x0000DEAD', 'Spy.exe has stopped responding', 'Critical process died', 'Access violation at 0x00FF00FF', 'Your session has been intercepted', 'Unable to read memory', 'Firewall.dll is missing', 'A fatal exception has occurred', 'Passwords.txt cannot be found', 'Too many windows are open'];
  function meltdown() {
    clean();
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    ov = document.createElement('div'); ov.className = 'st-ov'; ov.setAttribute('role', 'alert'); document.body.appendChild(ov); document.body.classList.add('st-lock');
    ov.innerHTML = '<div class="st-bsod"><i> SYSTEM </i>\n\nA fatal exception 0E has occurred at 0028:C0011E36.\nThe current application will be terminated.\n\n*  Press any key to terminate the current application.\n*  Press CTRL+ALT+DEL again to restart your computer.\n   You will lose any unsaved information.\n\n0000: 4D 59 20 50 41 52 41 44 49 53 45 20 50 4C 41 4E\n0010: 4E 45 52 20 49 53 20 57 41 54 43 48 49 4E 47\n\nThis is a joke. Probably.</div><div class="st-scan"></div><button type="button" class="st-skip">skip</button><div class="st-term" aria-live="polite"><span class="tx"></span><span class="cur">&nbsp;</span><div class="st-dis">This is only an animation. It is not real. Nothing was sent to anyone. You will wake up back in the lobby.</div></div><div class="st-blk"></div>';
    ov.querySelector('.st-skip').addEventListener('click', leave); document.addEventListener('keydown', esc);
    var n = 0, W = function () { return ov ? ov.clientWidth : 360; }, H = function () { return ov ? ov.clientHeight : 640; };
    (function spawn() {
      if (!ov) { return; }
      if (n < (calm ? 6 : 26)) {
        var w = document.createElement('div'); w.className = 'st-win'; var red = n % 3 === 1;
        w.style.left = Math.round(Math.random() * Math.max(0, W() - 290)) + 'px'; w.style.top = Math.round(Math.random() * Math.max(0, H() * .62 - 90)) + 'px';
        w.innerHTML = '<div class="st-tb' + (red ? ' r' : '') + '"><span>' + (red ? 'Fatal Error' : 'System Error') + '</span><b>x</b></div><div class="st-bd"><span class="st-x">x</span><span>' + MSG[n % MSG.length] + '</span></div><span class="st-ok">OK</span>';
        ov.insertBefore(w, ov.querySelector('.st-scan')); n++;
        T(spawn, calm ? 200 : Math.max(120, 420 - n * 12));
      }
    })();
    var tx = ov.querySelector('.tx'), cur = ov.querySelector('.cur'), head = 'YOU HAVE BEEN COMPROMISED.\nAn automated message has been sent to headquarters informing them of your button push.\nThis message will self destruct in ', i = 0, secs = 10;
    var tail = function () { return secs; };
    (function type() {
      if (!ov) { return; }
      if (i < head.length) { i++; tx.textContent = head.slice(0, i); T(type, calm ? 4 : 32); return; }
      (function tick() {
        if (!ov) { return; }
        tx.textContent = head + secs; 
        if (secs <= 2) {
          T(function () { var b = ov.querySelector('.st-blk'); b.style.opacity = '1'; T(function () { clean(); location.hash = 'lobby'; fadeIn(); }, 1500); }, 900);
          return;
        }
        secs--; T(tick, 1000);
      })();
    })();
  }
  function fadeIn() {
    var b = document.createElement('div'); b.style.cssText = 'position:fixed;inset:0;background:#000;z-index:100001;opacity:1;transition:opacity 1.2s ease;pointer-events:none'; document.body.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.style.opacity = '0'; }); }); setTimeout(function () { b.remove(); }, 1500);
  }
  root.Stunts = { html: function (k) { return k === 'meltdown' ? '<h1>System error</h1>' : ''; }, mount: function (k) { if (k === 'meltdown') { meltdown(); } else if (ov) { clean(); } } };
})(window);
