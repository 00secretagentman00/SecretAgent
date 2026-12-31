/* FALL FX: "Down you go" animation. The client falls down a tunnel (rings rush past, clocks, teacups, cards and keys tumble upward),
   then wakes up in the lobby (eyelids open, blur clears). window.FallFx.run(navigate) calls navigate() mid-fall so the lobby is ready underneath. */
(function (root) {
  'use strict';
  var calm = function () { return !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches); };
  var OBJ = [
    '<circle cx="30" cy="30" r="26" fill="#f3ebd3" stroke="#1b1f33" stroke-width="3"/><path d="M30 14v17l11 6" fill="none" stroke="#1b1f33" stroke-width="3"/><circle cx="30" cy="30" r="3" fill="#a52a22"/>',
    '<path d="M8 22h40l-5 22q-3 8-15 8t-15-8z" fill="#cfeee8" stroke="#1b1f33" stroke-width="3"/><path d="M48 26q12 0 10 10t-14 6" fill="none" stroke="#1b1f33" stroke-width="3"/><path d="M12 18q16-8 32 0" fill="none" stroke="#1b1f33" stroke-width="2"/>',
    '<rect x="8" y="4" width="40" height="54" rx="5" fill="#fff" stroke="#1b1f33" stroke-width="3"/><path d="M28 18l9 12-9 14-9-14z" fill="#a52a22" stroke="#1b1f33" stroke-width="2"/>',
    '<circle cx="16" cy="16" r="11" fill="none" stroke="#ffd34a" stroke-width="5"/><path d="M24 24l26 26M42 42l-7 7M50 50l-7 7" fill="none" stroke="#ffd34a" stroke-width="5" stroke-linecap="round"/>',
    '<rect x="4" y="4" width="52" height="42" fill="#5a3a6e" stroke="#ffd34a" stroke-width="5"/><path d="M8 40l14-16 10 10 8-6 14 12z" fill="#2aa7a0"/>',
    '<ellipse cx="28" cy="36" rx="18" ry="22" fill="#fff" stroke="#1b1f33" stroke-width="3"/><path d="M18 18L14 2M34 18l4-16" stroke="#1b1f33" stroke-width="6" stroke-linecap="round"/><circle cx="34" cy="32" r="3" fill="#a52a22"/>'
  ];
  var CSS = '.fdn-world{position:absolute;inset:0}.fdn-ov{position:fixed;inset:0;z-index:10050;overflow:hidden;background:radial-gradient(circle at 50% 50%,#2a1630 0,#0a0610 70%);color:#fff;opacity:0;transition:opacity .45s;pointer-events:none}.fdn-ov.on{opacity:1;pointer-events:auto}' +
    '.fdn-t{position:absolute;left:0;right:0;bottom:12%;text-align:center;font:700 clamp(20px,5vw,40px) "Special Elite","Courier New",monospace;letter-spacing:.06em;text-shadow:0 2px 12px #000;z-index:5;transition:opacity .6s}' +
    '.fdn-ring{position:absolute;left:50%;top:50%;width:30vmin;height:30vmin;margin:-15vmin 0 0 -15vmin;border-radius:50%;border:.7vmin solid rgba(255,211,74,.55);animation:fdnring 1.4s linear infinite;opacity:0}@keyframes fdnring{0%{transform:scale(.1);opacity:0}15%{opacity:.9}100%{transform:scale(7);opacity:0}}' +
    '.fdn-s{position:absolute;top:-30vh;width:3px;height:26vh;background:linear-gradient(180deg,transparent,rgba(255,255,255,.55));animation:fdnst .55s linear infinite}@keyframes fdnst{to{transform:translateY(160vh)}}' +
    '.fdn-o{position:absolute;bottom:-90px;will-change:transform;animation:fdnrise linear infinite}@keyframes fdnrise{0%{transform:translateY(0) rotate(0) scale(.5)}100%{transform:translateY(-130vh) rotate(var(--r)) scale(1.5)}}' +
    '.fdn-fl{position:absolute;inset:0;z-index:7;background:radial-gradient(circle at 50% 50%,#fff 0,rgba(255,236,190,.55) 45%,rgba(255,236,190,0) 80%);opacity:0;animation:fdnfl .5s ease-out forwards;pointer-events:none}@keyframes fdnfl{0%{opacity:0}35%{opacity:.95}100%{opacity:.5}}.fdn-shake{animation:fdnsh .35s ease-in-out infinite alternate}@keyframes fdnsh{from{transform:translate(-3px,2px) rotate(-.4deg)}to{transform:translate(3px,-2px) rotate(.4deg)}}' +
    '.fdn-lid{position:absolute;left:0;right:0;height:50.5%;background:#050308;z-index:6;transition:transform 1.6s cubic-bezier(.6,0,.2,1)}.fdn-lt{top:0}.fdn-lb{bottom:0}.fdn-wake .fdn-lt{transform:translateY(-100%)}.fdn-wake .fdn-lb{transform:translateY(100%)}' +
    '.fdn-blur{opacity:0;position:absolute;inset:0;z-index:4;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);background:rgba(255,235,190,.15);transition:opacity 2.2s,backdrop-filter 2.2s}.fdn-bl .fdn-blur{opacity:1;transition:none}.fdn-clear .fdn-blur{opacity:0;backdrop-filter:blur(0);-webkit-backdrop-filter:blur(0)}';
  function css() { if (document.getElementById('fdn-css')) { return; } var s = document.createElement('style'); s.id = 'fdn-css'; s.textContent = CSS; document.head.appendChild(s); }
  function run(navigate, opts) {
    css(); var old = document.querySelector('.fdn-ov'); if (old) { old.remove(); }
    var ov = document.createElement('div'); ov.className = 'fdn-ov'; ov.setAttribute('aria-hidden', 'true'); document.body.appendChild(ov);
    var T = function (f, ms) { return setTimeout(f, ms); };
    if (calm()) { ov.innerHTML = '<div class="fdn-t" style="top:44%;bottom:auto">Down you go&hellip;</div>'; requestAnimationFrame(function () { ov.classList.add('on'); }); T(function () { navigate(); }, 500); T(function () { ov.style.opacity = 0; T(function () { ov.remove(); }, 600); }, 1400); return; }
    var h = '<div class="fdn-world">', i;
    for (i = 0; i < 7; i++) { h += '<span class="fdn-ring" style="animation-delay:' + (-i * .2).toFixed(2) + 's"></span>'; }
    for (i = 0; i < 16; i++) { h += '<span class="fdn-s" style="left:' + ((i * 6.3 + (i % 3) * 2) % 100).toFixed(1) + '%;animation-delay:' + (-(i % 7) * .08).toFixed(2) + 's;animation-duration:' + (.4 + (i % 4) * .1).toFixed(2) + 's;opacity:' + (.3 + (i % 3) * .2) + '"></span>'; }
    for (i = 0; i < 14; i++) { var sz = 40 + (i % 4) * 22; h += '<svg class="fdn-o" viewBox="0 0 64 60" width="' + sz + '" height="' + Math.round(sz * .94) + '" style="left:' + (4 + (i * 7.1) % 90).toFixed(1) + '%;animation-duration:' + (2.2 + (i % 5) * .5).toFixed(1) + 's;animation-delay:' + (-(i * .37) % 3).toFixed(2) + 's;--r:' + ((i % 2 ? 1 : -1) * (240 + i * 40)) + 'deg">' + OBJ[i % OBJ.length] + '</svg>'; }
    h += '</div><div class="fdn-t">Down you go&hellip;</div>';
    ov.innerHTML = h; var world = ov.querySelector('.fdn-world'), tx = ov.querySelector('.fdn-t'); world.classList.add('fdn-shake');
    requestAnimationFrame(function () { ov.classList.add('on'); });
    /* just the fall: rings rush past, things tumble upward, a warm flash, and you land in the lobby */
    T(function () { tx.textContent = 'Deeper…'; }, 1200);
    T(function () { tx.textContent = 'Faster…'; }, 2000);
    T(function () { var fl = document.createElement('div'); fl.className = 'fdn-fl'; ov.appendChild(fl); tx.style.opacity = 0; }, 2600);
    T(function () { navigate(); }, 2900);
    T(function () { world.remove(); var fl = ov.querySelector('.fdn-fl'); if (fl) { fl.style.transition = 'opacity .5s'; fl.style.opacity = 0; } ov.style.background = 'transparent'; ov.style.opacity = 0; }, 3300);
    T(function () { ov.remove(); }, 4000);
  }
  root.FallFx = { run: run };
})(window);
