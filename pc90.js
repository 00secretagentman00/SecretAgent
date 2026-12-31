/* PC90: a hyperrealistic 1990s beige desktop computer drawn around the Windows 95 screen:
   CRT monitor (moulded bezel, curved glass, controls, swivel base), horizontal desktop case
   (CD-ROM, floppy, power button, turbo display), keyboard and mouse, on a laminate desk.
   Pure CSS and markup, no images. PC90.wrap(screenHTML) returns the whole rig; PC90.css is its stylesheet. */
(function (root) {
  'use strict';
  var NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var PV = { b: 50, c: 50 };
  function bri() { return (.45 + PV.b / 100 * 1.1).toFixed(2); }
  function con() { return (.6 + PV.c / 100).toFixed(2); }
  var CSS = '.rg{container-type:inline-size;position:relative;margin:6px auto 0;padding:3.2cqw 2.4cqw 2.4cqw;border-radius:14px;background:' + NOISE + ',linear-gradient(180deg,#8a6a45 0,#7a5b3a 38%,#6a4d30 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.18),inset 0 -14px 30px rgba(0,0,0,.35),0 14px 30px rgba(0,0,0,.35)}' +
    '.rg *{box-sizing:border-box}.rg-in{max-width:100%;margin:0 auto;font-size:clamp(7px,1.45cqw,14px)}' +
    /* monitor */
    '.rg-mon{position:relative;width:100%;padding:3.4em 3.6em 5.6em;border-radius:2.4em 2.4em 1.6em 1.6em;background:' + NOISE + ',linear-gradient(160deg,#e3dcc6 0,#d4ccb4 30%,#c6bda3 70%,#b8af95 100%);box-shadow:inset 0 .25em 0 rgba(255,255,255,.55),inset .25em 0 0 rgba(255,255,255,.3),inset -.3em -.35em .7em rgba(70,55,30,.45),0 1.2em 1.6em -.4em rgba(0,0,0,.55),0 .15em 0 #8f866e}' +
    '.rg-mon::before{content:"";position:absolute;left:12%;right:12%;top:.9em;height:.9em;background:repeating-linear-gradient(90deg,rgba(60,50,30,.55) 0 .22em,transparent .22em .6em);border-radius:.3em;opacity:.55}' +
    '.rg-bz{position:relative;padding:1.5em;border-radius:1.8em;background:linear-gradient(145deg,#a89f86,#c9c0a6 60%,#d6cdb4);box-shadow:inset .3em .4em .9em rgba(40,30,12,.6),inset -.2em -.2em .5em rgba(255,255,255,.45),0 .1em 0 rgba(255,255,255,.55)}' +
    '.rg-glass{position:relative;overflow:hidden;border-radius:2.6em/2em;background:#05080a;box-shadow:inset 0 0 1.2em #000,0 0 0 .3em #14130f,0 0 .6em .3em rgba(0,0,0,.55);isolation:isolate}' +
    '.rg-glass .w95-desk{border-radius:2.2em/1.7em;margin:0}.rg-glass .w95-bar{margin:0;border-radius:0 0 2.2em 2.2em}' +
    '.rg-gl{position:absolute;inset:0;z-index:30;pointer-events:none;border-radius:inherit;background:radial-gradient(ellipse 70% 38% at 26% 10%,rgba(255,255,255,.2),rgba(255,255,255,0) 70%),radial-gradient(ellipse 110% 95% at 50% 50%,transparent 62%,rgba(0,0,0,.42) 100%),repeating-linear-gradient(0deg,rgba(0,0,0,.07) 0 1px,transparent 1px 3px);box-shadow:inset 0 0 2.4em rgba(0,0,0,.65),inset 0 0 .5em rgba(160,200,255,.12)}' +
    '.rg-ctl{position:absolute;left:3.6em;right:3.6em;bottom:1.1em;height:3.4em;display:flex;align-items:center;gap:1em}' +
    '.rg-badge{font:700 1.15em/1 "IBM Plex Mono",monospace;letter-spacing:.14em;color:#6f6650;text-shadow:0 1px 0 rgba(255,255,255,.7),0 -1px 0 rgba(0,0,0,.12)}.rg-badge small{display:block;margin-top:.3em;font-size:.62em;letter-spacing:.2em;font-weight:400}' +
    '.rg-sp{flex:1}.rg-knob{width:1.8em;height:1.8em;border-radius:50%;background:radial-gradient(circle at 32% 28%,#f1ead4,#b9b098 62%,#8d846c);box-shadow:0 .15em .25em rgba(0,0,0,.5),inset 0 -.15em .2em rgba(0,0,0,.25);position:relative}.rg-knob::after{content:"";position:absolute;left:48%;top:12%;width:.2em;height:34%;background:#5b5340;border-radius:.1em}' +
    '.rg-lab{font:700 .6em "IBM Plex Mono",monospace;letter-spacing:.12em;color:#7a7158;text-align:center;margin-top:.35em}' +
    '.rg-pw{width:2.4em;height:1.5em;border-radius:.3em;background:linear-gradient(180deg,#e6dfc9,#b7ae95);box-shadow:0 .2em .2em rgba(0,0,0,.45),inset 0 .1em 0 #fff8;border:1px solid #8c836b}' +
    '.rg-led{width:.8em;height:.8em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d6ffd0,#2ee24a 55%,#127a22);box-shadow:0 0 .7em .15em rgba(60,255,90,.55),inset 0 0 .2em rgba(0,0,0,.4);animation:pcled 3.2s ease-in-out infinite}@keyframes pcled{50%{box-shadow:0 0 .4em .05em rgba(60,255,90,.35)}}' +
    '.rg-pic{position:relative;filter:brightness(var(--rb,1)) contrast(var(--rc,1))}.rg-glass.rg-off .rg-pic{animation:rgoff .38s ease-in forwards}.rg-glass.rg-on .rg-pic{animation:rgon .5s ease-out}@keyframes rgoff{0%{transform:scale(1,1)}55%{transform:scale(1,.02);filter:brightness(3)}100%{transform:scale(0,.01);opacity:0}}@keyframes rgon{0%{transform:scale(1,.01);filter:brightness(4)}100%{transform:scale(1,1)}}' +
    '.rg-osd{position:absolute;left:5%;bottom:7%;z-index:31;font:700 1.5em "IBM Plex Mono",monospace;color:#6aff6a;text-shadow:0 0 .3em #0f0,0 .08em 0 #000;pointer-events:none;opacity:0;transition:opacity .2s;letter-spacing:.06em}.rg-osd.on{opacity:1}' +
    '.rg-knob{display:block;padding:0;border:0;cursor:grab;touch-action:none;-webkit-appearance:none;appearance:none}.rg-knob:active{cursor:grabbing}.rg-knob:focus-visible,.rg-pw:focus-visible,.rg-disc:focus-visible{outline:2px solid #2a6df4;outline-offset:2px}.rg-pw{display:block;padding:0;cursor:pointer;transition:transform .06s}.rg-pw[aria-pressed=true]{transform:translateY(.12em);box-shadow:0 .08em .1em rgba(0,0,0,.45),inset 0 .12em .2em rgba(0,0,0,.35)}.rg-mled.off{animation:none;background:#2a3a2a;box-shadow:none}' +
    '.rg-disc{position:absolute;z-index:6;top:-3.2em;padding:0;border:0;cursor:pointer;transition:transform .7s cubic-bezier(.5,0,.3,1),opacity .25s;-webkit-appearance:none;appearance:none}.rg-disc span{display:block;font:700 .55em/1.15 "IBM Plex Mono",monospace;text-align:center}.rg-disc small{display:block;font-weight:400;letter-spacing:.12em;font-size:.8em}' +
    '.rg-cdr{left:1.6%;width:6.4em;height:3.2em;border-radius:50%;background:radial-gradient(circle,#10131a 0 7%,transparent 7.5%),radial-gradient(circle,#d8dde6 0 21%,transparent 22%),conic-gradient(from 20deg,#c7d3e8,#f8f6ff,#9fb4d6,#f2e9ff,#b9c8e0,#ffffff,#a7bcdc,#c7d3e8);box-shadow:0 .5em .5em -.1em rgba(0,0,0,.55),inset 0 0 0 .1em rgba(255,255,255,.5);transform:rotate(-3deg)}.rg-cdr span{opacity:0}.rg-cdr::after{content:"CRUISE LIFE";position:absolute;left:0;top:-1.6em;font:700 .55em "IBM Plex Mono",monospace;color:#fff;background:#1b2a55;padding:.2em .6em;border-radius:.2em;white-space:nowrap;opacity:.9;animation:rgtip 2s ease-in-out infinite}' +
    '.rg-flp{right:2%;width:4.8em;height:4.8em;border-radius:.3em .3em .6em .3em;background:linear-gradient(180deg,#2a2d38,#1a1c24);box-shadow:0 .5em .5em -.1em rgba(0,0,0,.55),inset 0 0 0 .1em rgba(255,255,255,.12);transform:rotate(5deg)}.rg-flp::before{content:"";position:absolute;left:18%;right:18%;top:0;height:30%;background:linear-gradient(90deg,#b8bcc6,#e6e8ee,#a9adb8);border-radius:0 0 .2em .2em}.rg-flp span{position:absolute;left:8%;right:8%;bottom:6%;height:42%;background:#f4efe0;display:flex;align-items:center;justify-content:center;color:#1b2a55;border-radius:.15em}.rg-flp::after{content:"PASSPORT PURSUIT";position:absolute;right:0;top:-1.6em;font:700 .55em "IBM Plex Mono",monospace;color:#fff;background:#1b2a55;padding:.2em .6em;border-radius:.2em;white-space:nowrap;opacity:.9;animation:rgtip 2s ease-in-out infinite}@keyframes rgtip{50%{margin-top:-.3em}}' +
    '.rg-disc.in{opacity:0;pointer-events:none}.rg-disc.in::after,.rg-disc.going::after{display:none}.rg-cd.opening i.tray,.rg-fd.opening i.slot{transform:translateY(.9em)}.rg-cd i.tray,.rg-fd i.slot{transition:transform .35s}.rg-bay.busy s{animation:pchd .25s steps(2) infinite}.rg-cd em,.rg-fd em{cursor:pointer}.rg-bay.busy em{outline:1px dashed #2a6df4}' +
    '.rg-game{position:relative;width:100%;background:#000}.rg-gaming .rg-pic>*:not(.rg-game){display:none!important}' +
    /* stand */
    '.rg-stand{position:relative;width:34%;height:1.3em;margin:-.1em auto 0;border-radius:0 0 .8em .8em;background:linear-gradient(180deg,#a79f86,#c9c0a6 40%,#9b927a);box-shadow:0 .25em .4em rgba(0,0,0,.5)}.rg-stand::after{content:"";position:absolute;left:-14%;right:-14%;bottom:-.9em;height:1em;border-radius:50%/60%;background:linear-gradient(180deg,#cfc6ac,#9d947b);box-shadow:0 .5em .7em rgba(0,0,0,.5)}' +
    /* case */
    '.rg-case{position:relative;margin:2.2em auto 0;width:92%;height:10.4em;border-radius:.9em;background:' + NOISE + ',linear-gradient(180deg,#e5dec9 0,#d6cfb8 12%,#cbc3aa 60%,#b8af95 100%);box-shadow:inset 0 .2em 0 rgba(255,255,255,.6),inset 0 -.4em .6em rgba(70,55,30,.4),0 1em 1.3em -.3em rgba(0,0,0,.6),0 .12em 0 #8c836b;display:flex;align-items:center;gap:1.4em;padding:0 1.6em}' +
    '.rg-bay{position:relative;height:5.4em;border-radius:.3em;background:linear-gradient(180deg,#d8d0b8,#c0b79e);box-shadow:inset 0 .12em .25em rgba(0,0,0,.45),0 .08em 0 rgba(255,255,255,.55);border:1px solid #8c836b}' +
    '.rg-cd{flex:2.4;display:flex;flex-direction:column;justify-content:center;padding:.5em .9em}.rg-cd i.tray{display:block;height:1.1em;background:linear-gradient(180deg,#5a5547,#2d2a22);border-radius:.2em;box-shadow:inset 0 .15em .3em #000,0 .08em 0 rgba(255,255,255,.4)}.rg-cd b{position:absolute;left:.7em;top:.35em;font:700 .6em "IBM Plex Mono",monospace;letter-spacing:.1em;color:#6b634d}.rg-cd em{position:absolute;right:.8em;bottom:.5em;width:1.9em;height:.7em;background:linear-gradient(180deg,#e6dfc9,#b7ae95);border:1px solid #8c836b;border-radius:.15em;box-shadow:0 .1em .1em rgba(0,0,0,.4)}.rg-cd s{position:absolute;right:3.3em;bottom:.55em;width:.65em;height:.65em;border-radius:50%;background:#1c1a14;box-shadow:inset 0 0 .15em #000,0 .06em 0 rgba(255,255,255,.5)}' +
    '.rg-fd{flex:1.5;display:flex;flex-direction:column;justify-content:center;padding:.6em .9em}.rg-fd i.slot{display:block;height:.55em;background:#16140f;border-radius:.1em;box-shadow:inset 0 .12em .2em #000,0 .08em 0 rgba(255,255,255,.45)}.rg-fd b{position:absolute;left:.7em;top:.35em;font:700 .58em "IBM Plex Mono",monospace;letter-spacing:.1em;color:#6b634d}.rg-fd em{position:absolute;right:.8em;bottom:.45em;width:1.2em;height:.6em;background:linear-gradient(180deg,#e6dfc9,#b7ae95);border:1px solid #8c836b;border-radius:.12em}.rg-fd s{position:absolute;left:.8em;bottom:.5em;width:.5em;height:.5em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9b0,#ffa400 60%,#8a5600);box-shadow:0 0 .4em rgba(255,170,0,.5)}' +
    '.rg-blank{flex:1.1;opacity:.85}.rg-vents{flex:.9;height:5.4em;background:repeating-linear-gradient(90deg,rgba(55,45,25,.6) 0 .16em,transparent .16em .55em);border-radius:.2em;opacity:.5;-webkit-mask:linear-gradient(180deg,#000 0 8%,transparent 8% 16%,#000 16% 24%,transparent 24% 32%,#000 32% 40%,transparent 40% 48%,#000 48% 56%,transparent 56% 64%,#000 64% 72%,transparent 72% 80%,#000 80% 88%,transparent 88%);mask:linear-gradient(180deg,#000 0 8%,transparent 8% 16%,#000 16% 24%,transparent 24% 32%,#000 32% 40%,transparent 40% 48%,#000 48% 56%,transparent 56% 64%,#000 64% 72%,transparent 72% 80%,#000 80% 88%,transparent 88%)}' +
    '.rg-front{flex:1.5;display:flex;flex-direction:column;align-items:center;gap:.7em}.rg-turbo{background:#080a08;border:.2em solid #6b634d;border-radius:.3em;padding:.2em .6em;font:700 1.5em/1 "IBM Plex Mono",monospace;color:#ff2a1a;text-shadow:0 0 .4em rgba(255,40,20,.8);letter-spacing:.1em;box-shadow:inset 0 0 .5em #000,0 .08em 0 rgba(255,255,255,.5)}' +
    '.rg-pbtn{cursor:pointer;padding:0;font:inherit;transition:transform .06s,box-shadow .06s}.rg-pbtn:focus-visible{outline:2px solid #2a6df4;outline-offset:2px}.rg-pbtn[aria-pressed=true]{transform:translateY(.2em);background:linear-gradient(180deg,#b9b098,#d3cab2);box-shadow:0 .1em .1em rgba(0,0,0,.45),inset 0 .15em .25em rgba(0,0,0,.35)}.rg-turbo{transition:opacity .15s,color .15s}.rg-turbo.off{color:#7a3a30;text-shadow:none}' +
    '.rg-pbtn{width:3.4em;height:2.2em;border-radius:.35em;background:linear-gradient(180deg,#eee7d1,#b9b098);border:1px solid #8c836b;box-shadow:0 .3em .3em rgba(0,0,0,.45),inset 0 .12em 0 rgba(255,255,255,.8)}' +
    '.rg-row2{display:flex;align-items:center;gap:.8em}.rg-hd{width:.8em;height:.8em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9b0,#ffa400 60%,#8a5600);box-shadow:0 0 .5em .1em rgba(255,170,0,.55);animation:pchd 1.7s steps(2) infinite}@keyframes pchd{50%{opacity:.35}}' +
    '.rg-plate{position:absolute;left:1.6em;top:.8em;font:700 .75em "IBM Plex Mono",monospace;letter-spacing:.2em;color:#6f6650;text-shadow:0 1px 0 rgba(255,255,255,.7)}' +
    /* keyboard + mouse */
    '.rg-desk2{display:flex;align-items:flex-start;justify-content:center;gap:3em;margin:2.4em auto 0;width:96%}.rg-kbd{flex:1;max-width:46em;padding:.9em 1em 1em;border-radius:.8em;background:' + NOISE + ',linear-gradient(180deg,#ddd5be,#c3baa1);box-shadow:inset 0 .15em 0 rgba(255,255,255,.6),0 .8em 1em -.2em rgba(0,0,0,.55),0 .1em 0 #8c836b;transform:perspective(60em) rotateX(14deg);transform-origin:50% 100%}' +
    '.rg-kr{display:flex;gap:.28em;margin-bottom:.28em}.rg-kr i{flex:1;height:1.9em;border-radius:.28em;background:linear-gradient(180deg,#f4eed9,#d6ceb6);border:1px solid #9b927a;box-shadow:0 .14em 0 #9b927a,0 .22em .15em rgba(0,0,0,.35),inset 0 .1em 0 #fff9}.rg-kr i.sp{flex:7}.rg-kr i.g{flex:1.6}.rg-kr i.d{background:linear-gradient(180deg,#d7cfb7,#b9b098)}' +
    '.rg-mouse{position:relative;width:6em;height:9em;margin-top:1em;border-radius:3em 3em 2.6em 2.6em/3.4em 3.4em 2.6em 2.6em;background:radial-gradient(ellipse at 36% 24%,#f3ecd6,#d2c9b1 55%,#aaa188);box-shadow:inset -.3em -.4em .7em rgba(60,45,20,.4),0 .9em .9em -.1em rgba(0,0,0,.55),0 .1em 0 #8c836b}.rg-mouse::before{content:"";position:absolute;left:50%;top:0;width:.18em;height:44%;background:#7e7560;opacity:.7}.rg-mouse::after{content:"";position:absolute;left:8%;right:8%;top:41%;height:.18em;background:#7e7560;opacity:.7}' +
    '.rg-cable{position:absolute;left:50%;top:-4em;width:.35em;height:4.4em;background:linear-gradient(90deg,#44413a,#6a665c,#33312c);border-radius:.2em}' +
    '.rg-case{margin-top:4.8em}' +
    '@media(max-width:520px){.rg{padding:5cqw 3cqw 3cqw}.rg-mon{padding:2.6em 2em 5.6em}.rg-case{gap:.7em;padding:0 .8em}.rg-desk2{gap:1.2em}.rg-vents,.rg-blank{display:none}}';
  var KEYS = [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7], [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.2], [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2], [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.5], [1.3, 1.3, 1.3, 7, 1.3, 1.3, 1.3]];
  function kbd() { return KEYS.map(function (r) { return '<div class="rg-kr">' + r.map(function (w) { return '<i' + (w === 7 ? ' class="sp"' : '') + ' style="flex:' + w + '"></i>'; }).join('') + '</div>'; }).join(''); }
  function wrap(screen) {
    return '<div class="rg" role="group" style="--rb:' + bri() + ';--rc:' + con() + '" aria-label="A 1990s desktop computer showing the screen"><div class="rg-in">' +
      '<div class="rg-mon"><div class="rg-bz"><div class="rg-glass"><div class="rg-pic">' + screen + '</div><i class="rg-gl" aria-hidden="true"></i><div class="rg-osd" aria-live="polite"></div></div></div>' +
      '<div class="rg-ctl"><div class="rg-badge">PARADISE VISION<small>15" COLOR MONITOR</small></div><span class="rg-sp"></span><div><button type="button" class="rg-knob" data-k="b" role="slider" aria-label="Brightness" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + PV.b + '" style="transform:rotate(' + (PV.b * 2.7 - 135) + 'deg)"></button><div class="rg-lab">BRIGHT</div></div><div><button type="button" class="rg-knob" data-k="c" role="slider" aria-label="Contrast" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + PV.c + '" style="transform:rotate(' + (PV.c * 2.7 - 135) + 'deg)"></button><div class="rg-lab">CONTR</div></div><div><button type="button" class="rg-pw" aria-pressed="true" aria-label="Monitor power"></button><div class="rg-lab">POWER</div></div><span class="rg-led rg-mled"></span></div></div>' +
      '<div class="rg-stand" aria-hidden="true"></div>' +
      '<div class="rg-case"><span class="rg-plate">PARADISE 486DX</span><button type="button" class="rg-disc rg-cdr" data-m="cd" aria-label="Insert the Cruise Life CD-ROM into the CD drive"><span>CRUISE LIFE<small>CD-ROM</small></span></button><button type="button" class="rg-disc rg-flp" data-m="fd" aria-label="Insert the Passport Pursuit floppy disk into the floppy drive"><span>PASSPORT<br>PURSUIT</span></button>' +
      '<div class="rg-bay rg-cd"><b>CD-ROM</b><i class="tray"></i><s></s><em></em></div><div class="rg-bay rg-fd"><b>3.5" FLOPPY</b><i class="slot"></i><s></s><em></em></div><div class="rg-bay rg-blank"></div><div class="rg-vents"></div>' +
      '<div class="rg-front"><div class="rg-turbo">66</div><div class="rg-row2"><button type="button" class="rg-pbtn" aria-pressed="true" aria-label="Turbo button: on, 66 MHz"></button><span class="rg-led"></span><span class="rg-hd"></span></div></div></div>' +
      '<div class="rg-desk2" aria-hidden="true"><div class="rg-kbd">' + kbd() + '</div><div class="rg-mouse"><i class="rg-cable"></i></div></div>' +
      '</div></div>';
  }
  root.PC90 = { wrap: wrap, css: CSS, PV: PV, bri: bri, con: con };
})(typeof window !== 'undefined' ? window : globalThis);

  if (typeof document !== 'undefined' && !window.__rgTurbo) {
    window.__rgTurbo = 1;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.rg-pbtn'); if (!b) return;
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', 'Turbo button: ' + (on ? 'on, 66 MHz' : 'off, 33 MHz'));
      var t = document.querySelector('.rg-turbo'); if (t) { t.textContent = on ? '66' : '33'; t.classList.toggle('off', !on); }
      try { var A = window.AudioContext || window.webkitAudioContext, c = window.__rgAc || (window.__rgAc = new A()), o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = on ? 900 : 600; g.gain.setValueAtTime(.05, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .05); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .06); } catch (_) {}
    });
  }
  if (typeof document !== 'undefined' && !window.__rgInit) {
    window.__rgInit = 1;
    var PV = window.PC90.PV, bri = window.PC90.bri, con = window.PC90.con, osdT = 0, drag = null, GAMES = { cd: 'CruiseSim', fd: 'PassportPursuit' };
    var setK = function (rg, k, v) {
      v = Math.max(0, Math.min(100, Math.round(v))); PV[k] = v;
      rg.style.setProperty('--rb', bri()); rg.style.setProperty('--rc', con());
      var kn = rg.querySelector('.rg-knob[data-k="' + k + '"]'); if (kn) { kn.style.transform = 'rotate(' + (v * 2.7 - 135) + 'deg)'; kn.setAttribute('aria-valuenow', v); }
      var o = rg.querySelector('.rg-osd'), n = Math.round(v / 10); o.textContent = (k === 'b' ? 'BRIGHTNESS ' : 'CONTRAST   ') + new Array(n + 1).join('█') + new Array(11 - n).join('░'); o.classList.add('on'); clearTimeout(osdT); osdT = setTimeout(function () { o.classList.remove('on'); }, 1400);
    };
    document.addEventListener('pointerdown', function (e) {
      var kn = e.target.closest && e.target.closest('.rg-knob'); if (!kn) { return; }
      drag = { kn: kn, rg: kn.closest('.rg'), k: kn.dataset.k, y: e.clientY, x: e.clientX, v: PV[kn.dataset.k], moved: false };
      try { kn.setPointerCapture(e.pointerId); } catch (_) { }
    });
    document.addEventListener('pointermove', function (e) {
      if (!drag) { return; }
      var d = (drag.y - e.clientY) + (e.clientX - drag.x); if (Math.abs(d) > 4) { drag.moved = true; }
      if (drag.moved) { setK(drag.rg, drag.k, drag.v + d * .6); }
    });
    document.addEventListener('pointerup', function () { if (drag && !drag.moved) { setK(drag.rg, drag.k, PV[drag.k] >= 95 ? 0 : PV[drag.k] + 20); } drag = null; });
    document.addEventListener('wheel', function (e) { var kn = e.target.closest && e.target.closest('.rg-knob'); if (!kn) { return; } e.preventDefault(); setK(kn.closest('.rg'), kn.dataset.k, PV[kn.dataset.k] + (e.deltaY < 0 ? 5 : -5)); }, { passive: false });
    document.addEventListener('keydown', function (e) {
      var kn = e.target.closest && e.target.closest('.rg-knob'); if (!kn) { return; }
      var d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 5 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -5 : 0; if (d) { e.preventDefault(); setK(kn.closest('.rg'), kn.dataset.k, PV[kn.dataset.k] + d); }
    });
    var power = function (rg, on) {
      var gl = rg.querySelector('.rg-glass'), pw = rg.querySelector('.rg-pw'), led = rg.querySelector('.rg-mled');
      pw.setAttribute('aria-pressed', String(on)); led.classList.toggle('off', !on);
      gl.classList.remove('rg-on', 'rg-off'); void gl.offsetWidth; gl.classList.add(on ? 'rg-on' : 'rg-off');
      if (rg.__m && rg.__m.ctl && rg.__m.ctl.setPaused) { rg.__m.ctl.setPaused(!on); }
      try { var A = window.AudioContext || window.webkitAudioContext, c = window.__rgAc || (window.__rgAc = new A()), o = c.createOscillator(), gn = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(on ? 80 : 200, c.currentTime); o.frequency.exponentialRampToValueAtTime(on ? 220 : 40, c.currentTime + .3); gn.gain.setValueAtTime(.03, c.currentTime); gn.gain.exponentialRampToValueAtTime(.001, c.currentTime + .35); o.connect(gn); gn.connect(c.destination); o.start(); o.stop(c.currentTime + .4); } catch (_) { }
    };
    var eject = function (rg) {
      var m = rg.__m; if (!m) { return; }
      if (m.ctl && m.ctl.destroy) { m.ctl.destroy(); }
      var gl = rg.querySelector('.rg-glass'); gl.classList.remove('rg-gaming'); var gh = rg.querySelector('.rg-game'); if (gh) { gh.remove(); }
      var bay = rg.querySelector(m.m === 'cd' ? '.rg-cd' : '.rg-fd'); bay.classList.remove('busy'); bay.classList.add('opening');
      setTimeout(function () { m.btn.style.transform = ''; m.btn.classList.remove('in', 'going'); bay.classList.remove('opening'); rg.__m = null; }, 450);
    };
    var insert = function (rg, btn) {
      if (rg.__m) { return; }
      var m = btn.dataset.m, Gm = window[GAMES[m]];
      if (!Gm) { return; }
      var bay = rg.querySelector(m === 'cd' ? '.rg-cd' : '.rg-fd'), gl = rg.querySelector('.rg-glass');
      rg.__m = { m: m, btn: btn };
      if (gl.classList.contains('rg-off')) { power(rg, true); }
      bay.classList.add('opening');
      var br = bay.getBoundingClientRect(), dr = btn.getBoundingClientRect();
      btn.classList.add('going');
      btn.style.transform = 'translate(' + ((br.left + br.width / 2) - (dr.left + dr.width / 2)) + 'px,' + ((br.top + br.height / 2) - (dr.top + dr.height / 2)) + 'px) scale(.75) rotate(0deg)';
      setTimeout(function () { btn.classList.add('in'); bay.classList.remove('opening'); bay.classList.add('busy'); }, 800);
      setTimeout(function () {
        if (!rg.isConnected || !rg.__m) { return; }
        var pic = rg.querySelector('.rg-pic'), host = document.createElement('div'); host.className = 'rg-game'; pic.appendChild(host); gl.classList.add('rg-gaming');
        rg.__m.ctl = Gm.mount(host, { onExit: function () { eject(rg); } });
        if (gl.classList.contains('rg-off')) { rg.__m.ctl.setPaused(true); }
      }, 1400);
    };
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) { return; }
      var rg = t.closest('.rg'); if (!rg) { return; }
      var pw = t.closest('.rg-pw'); if (pw) { power(rg, pw.getAttribute('aria-pressed') !== 'true'); return; }
      var d = t.closest('.rg-disc'); if (d) { insert(rg, d); return; }
      var em = t.closest('.rg-cd em, .rg-fd em'); if (em && rg.__m) { eject(rg); }
    });
  }
