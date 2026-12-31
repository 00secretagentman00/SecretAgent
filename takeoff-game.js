/* Cockpit flight game: take off, fly a steady course to the next island through birds, weather and turbulence, land and taxi to the gate. Stand-alone game on the Flight info desk. */
(function (root) {
  'use strict';
  var STEPS = [
    ['batt', 'Battery master: switch it ON.'],
    ['fuel', 'Fuel pumps: switch them ON.'],
    ['beacon', 'Beacon and nav lights: switch them ON.'],
    ['flaps10', 'Set flaps to 10 for takeoff.'],
    ['start', 'Press START ENGINES.'],
    ['brake', 'Release the PARKING BRAKE.'],
    ['throttle', 'Push the THROTTLE to full power.'],
    ['rotate', 'Watch airspeed. At 140 knots pull the YOKE back.'],
    ['gear', 'Positive rate. Retract the LANDING GEAR.'],
    ['flaps0', 'Clean up. Set flaps UP.'],
    ['climb', 'Climbing to 10,000 feet. Cloud ahead.']
  ];
  var CSS = '.tg.tg-in{position:absolute;inset:0;z-index:2}' +
    '.tg{position:fixed;inset:0;z-index:10060;display:flex;flex-direction:column;background:#07090b;color:#e8e6df;font:13px/1.35 "IBM Plex Mono","Courier New",monospace;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .35s}.tg.on{opacity:1}' +
    '.tg-view{position:relative;flex:1 1 44%;min-height:150px;overflow:hidden;border-bottom:4px solid #000}.tg-view canvas{display:block;width:100%;height:100%}.tg-view::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 78% 8%,rgba(255,244,210,.22),transparent 52%),radial-gradient(ellipse at 50% 60%,transparent 55%,rgba(5,8,20,.45)),linear-gradient(105deg,rgba(10,15,40,.16),transparent 42%,rgba(255,236,185,.1))}.tg-hud,.tg-msg,.tg-skip{z-index:3}.tg-panel{box-shadow:inset 0 8px 18px rgba(0,0,0,.5)}.tg-dial svg{filter:drop-shadow(0 4px 5px rgba(0,0,0,.6))}.tg-sw,.tg-b,.tg-yoke{box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 3px 5px rgba(0,0,0,.5)}' +
    '.tg-skip{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:12px;background:rgba(10,12,14,.78);color:#f3ebd3;border:1px solid rgba(255,255,255,.4);border-radius:999px;padding:8px 14px;min-height:40px;font:600 13px "IBM Plex Mono",monospace;cursor:pointer}.tg-skip:hover,.tg-skip:focus-visible{background:#a52a22;border-color:#fff;outline:none}' +
    '.tg-hud{position:absolute;left:14px;top:calc(12px + env(safe-area-inset-top,0px));font:600 12px "IBM Plex Mono",monospace;color:#9dff9d;text-shadow:0 0 6px rgba(80,255,120,.6);letter-spacing:.06em;pointer-events:none;white-space:pre}' +
    '.tg-msg{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);width:min(92%,560px);text-align:center;background:rgba(8,10,12,.82);border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:9px 12px;font:600 14px/1.35 "IBM Plex Sans",sans-serif;color:#fff}.tg-msg small{display:block;font:500 11px "IBM Plex Mono",monospace;color:#9aa3ad;margin-bottom:2px;letter-spacing:.08em;text-transform:uppercase}.tg-msg.bad{border-color:#ff6b5e;color:#ffd9d4}' +
    '.tg-panel{flex:1 1 56%;min-height:0;overflow:auto;background:linear-gradient(#262a30,#15181b);padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px}' +
    '.tg-dials{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.tg-dial{width:92px;text-align:center;font:600 10px "IBM Plex Mono",monospace;color:#aeb6bf;letter-spacing:.08em}.tg-dial svg{width:92px;height:92px;display:block}' +
    '.tg-grp{background:#0d0f11;border:1px solid #3a4048;border-radius:8px;padding:6px 8px;display:flex;flex-direction:column;gap:5px;align-items:center;min-width:76px}.tg-grp>b{font:600 10px "IBM Plex Mono",monospace;letter-spacing:.1em;color:#aeb6bf;white-space:nowrap}.tg-ctl{display:flex;flex-wrap:nowrap;gap:8px;justify-content:safe center;align-items:stretch;overflow-x:auto;padding:6px 4px 10px;scrollbar-width:thin}.tg-grp{flex:0 0 auto;min-height:92px;justify-content:space-between}.tg-grp.next{border-color:#f3c64a!important;box-shadow:0 0 0 3px rgba(243,198,74,.35)}.tg-yoke{width:104px;height:62px;padding:0;background:#0d0f11;border:2px solid #555c66;border-radius:8px;cursor:pointer;color:#cfd4da}.tg-yoke svg{width:100%;height:100%;display:block;transition:transform .35s}.tg-yoke.pulled svg{transform:translateY(10px) scale(1.18)}.tg-yoke.pulse{animation:tgp .6s ease-in-out infinite alternate;border-color:#ff8f86}.tg-yoke:hover,.tg-yoke:focus-visible{border-color:#fff;outline:none}' +
    '.tg-sw{position:relative;width:54px;height:30px;border-radius:15px;border:2px solid #555c66;background:#2a2e34;cursor:pointer;padding:0;transition:background .15s}.tg-sw::after{content:"";position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#cfd4da;transition:left .15s}.tg-sw[aria-pressed="true"]{background:#2e8b4a;border-color:#7be39a}.tg-sw[aria-pressed="true"]::after{left:26px}.tg-sw.red[aria-pressed="true"]{background:#a52a22;border-color:#ff8f86}' +
    '.tg-b{background:#2a2e34;color:#f3ebd3;border:2px solid #555c66;border-radius:8px;padding:6px 10px;min-height:38px;min-width:44px;font:600 13px "IBM Plex Mono",monospace;cursor:pointer}.tg-b[aria-pressed="true"]{background:#a52a22;border-color:#ff8f86;color:#fff}.tg-b:hover,.tg-b:focus-visible{border-color:#fff;outline:none}.tg-row{display:flex;gap:6px}' +
    '.tg-thr{width:150px;accent-color:#d65a4a}.tg-big{background:#a52a22;color:#fff;border-color:#ff8f86;min-width:132px;min-height:48px;font-size:15px}.tg-big.pulse{animation:tgp .6s ease-in-out infinite alternate}@keyframes tgp{to{box-shadow:0 0 0 6px rgba(255,120,100,.5);transform:scale(1.04)}}' +
    '.tg-list{margin:0;padding:0 0 0 22px;font:12px/1.5 "IBM Plex Mono",monospace;color:#8b939c;display:none}.tg-list li.done{color:#7be39a;text-decoration:line-through}.tg-list li.cur{color:#fff;font-weight:700}' +
    '.tg-prog{height:6px;border-radius:3px;background:#2a2e34;overflow:hidden}.tg-prog i{display:block;height:100%;width:0;background:#7be39a;transition:width .3s}' +
    '.tg-white{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.g-flash{animation:tgf .45s}@keyframes tgf{30%{box-shadow:0 0 0 4px #ff6b5e}}' +
    '@media(min-width:900px){.tg-view{flex-basis:56%}}' +
    '@media(prefers-reduced-motion:reduce){.tg-big.pulse{animation:none}}' +
    '.tg-end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(6,9,14,.8);text-align:center;padding:16px;z-index:6;font:600 15px/1.4 "IBM Plex Sans",sans-serif;color:#fff}.tg-end h3{margin:0;font:700 24px "IBM Plex Mono",monospace;color:#9dff9d}.tg-end.bad h3{color:#ff8f86}.tg-end .tg-row{gap:10px;flex-wrap:wrap;justify-content:center}.tg-hold{min-width:92px;min-height:48px;touch-action:none}.tg-hold.on{background:#a52a22;border-color:#ff8f86}.tg-hit .tg-view{animation:tgh .45s}@keyframes tgh{30%{box-shadow:inset 0 0 90px rgba(255,60,40,.75)}}.tg-hud{line-height:1.45}';

  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) { d.className = cls; } if (html != null) { d.innerHTML = html; } return d; }
  var DESTS = ['Grand Cayman', 'Nassau', 'Montego Bay', 'St. Lucia', 'Aruba', 'Antigua', 'Turks and Caicos'];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function dialSVG(max, ticks, label) {
    var s = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#0a0b0c" stroke="#555c66" stroke-width="3"/>';
    for (var i = 0; i <= ticks; i++) {
      var a = (-135 + 270 * i / ticks) * Math.PI / 180, big = i % 2 === 0, r1 = big ? 36 : 40;
      s += '<line x1="' + (50 + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (50 - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (50 + 44 * Math.sin(a)).toFixed(1) + '" y2="' + (50 - 44 * Math.cos(a)).toFixed(1) + '" stroke="#e8e6df" stroke-width="' + (big ? 2 : 1) + '"/>';
      if (big) { var tx = 50 + 29 * Math.sin(a), ty = 50 - 29 * Math.cos(a) + 3; s += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" fill="#cfd4da" font-size="8" font-family="monospace" text-anchor="middle">' + Math.round(max * i / ticks) + '</text>'; }
    }
    s += '<text x="50" y="72" fill="#7be39a" font-size="8" font-family="monospace" text-anchor="middle">' + label + '</text><g class="nd"><line x1="50" y1="56" x2="50" y2="12" stroke="#ff7a59" stroke-width="2.6" stroke-linecap="round"/></g><circle cx="50" cy="50" r="4" fill="#cfd4da"/></svg>';
    return s;
  }


  /* ---------- airport intro: arrival, security, gate, boarding ---------- */
  var ICSS = '.tgi{position:absolute;inset:0;z-index:5;background:#0b1220;overflow:hidden;transition:opacity .45s}.tgi.out{opacity:0;pointer-events:none}.tgi-s{position:absolute;inset:0;opacity:0;transition:opacity .5s}.tgi-s.on{opacity:1}.tgi-s svg{width:100%;height:100%;display:block}' +
    '.tgi-cap{position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom,0px));text-align:center;pointer-events:none}.tgi-cap span{display:inline-block;background:rgba(8,10,12,.82);border:1px solid rgba(255,255,255,.3);border-radius:8px;padding:9px 16px;font:600 15px "IBM Plex Sans",sans-serif;color:#fff;max-width:92%}.tgi-cap b{font:600 11px "IBM Plex Mono",monospace;color:#f3c64a;letter-spacing:.1em;display:block;margin-bottom:2px}' +
    '.tgi-btns{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:12px;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;z-index:6}.tgi-dots{position:absolute;left:14px;top:calc(18px + env(safe-area-inset-top,0px));display:flex;gap:6px;z-index:6}.tgi-dots i{width:22px;height:5px;border-radius:3px;background:rgba(255,255,255,.3)}.tgi-dots i.on{background:#f3c64a}' +
    '@keyframes tgi-mv{from{transform:translate(var(--x0,0px),var(--y0,0px)) scale(var(--s0,1))}to{transform:translate(var(--x1,0px),var(--y1,0px)) scale(var(--s1,1))}}.tgi-s.on .tgm{animation:tgi-mv var(--d,2s) var(--dl,0s) both cubic-bezier(.45,0,.55,1)}.tgi-s.on .tgl{animation-timing-function:linear}' +
    '@keyframes tgi-bob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}@keyframes tgi-leg{from{transform:rotate(22deg)}to{transform:rotate(-22deg)}}.tgi-s.on .tgb{animation:tgi-bob .22s infinite alternate ease-in-out}.tgi-s.on .tgla{animation:tgi-leg .44s infinite alternate ease-in-out;transform-box:fill-box;transform-origin:50% 0}.tgi-s.on .tglb{animation:tgi-leg .44s infinite alternate-reverse ease-in-out;transform-box:fill-box;transform-origin:50% 0}' +
    '@keyframes tgi-cam{from{transform:scale(1)}to{transform:scale(1.07)}}.tgi-s.on .tgcam{animation:tgi-cam 4.6s linear both;transform-origin:200px 140px}.tgi-s.on .tgw{animation:tgi-spin .5s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes tgi-arm{from{transform:rotate(18deg)}to{transform:rotate(-18deg)}}.tgi-s.on .tgarm{animation:tgi-arm .44s infinite alternate ease-in-out;transform-box:fill-box;transform-origin:50% 0}@keyframes tgi-belt{to{stroke-dashoffset:-24}}.tgi-s.on .tgbelt{animation:tgi-belt .5s linear infinite}@keyframes tgi-scan{from{transform:translateY(0)}to{transform:translateY(34px)}}.tgi-s.on .tgscan{animation:tgi-scan .9s ease-in-out infinite alternate}.tgi-s::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 78% 8%,rgba(255,244,210,.26),transparent 52%),radial-gradient(ellipse at 50% 55%,transparent 52%,rgba(5,8,20,.5)),linear-gradient(105deg,rgba(10,15,40,.2),transparent 42%,rgba(255,236,185,.14))}.tgi-s svg{filter:url(#rl-art)}@keyframes tgi-fade{from{opacity:0}to{opacity:1}}.tgi-s.on .tgfi{animation:tgi-fade .4s var(--dl,0s) both}@keyframes tgi-flash{0%,100%{opacity:0}30%,70%{opacity:1}}.tgi-s.on .tgfl{animation:tgi-flash .9s var(--dl,0s) both}@keyframes tgi-spin{to{transform:rotate(360deg)}}';
  var IDEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="ip-skin" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f8dcc0"/><stop offset=".6" stop-color="#e2b08a"/><stop offset="1" stop-color="#b9805a"/></radialGradient>' +
    '<linearGradient id="ip-jk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d5a8c"/><stop offset=".55" stop-color="#1f3358"/><stop offset="1" stop-color="#0d1830"/></linearGradient>' +
    '<linearGradient id="ip-tr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2d3b5c"/><stop offset="1" stop-color="#0c1220"/></linearGradient>' +
    '<linearGradient id="ip-hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b4630"/><stop offset="1" stop-color="#231510"/></linearGradient>' +
    '<linearGradient id="ip-sc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8794a8"/><stop offset=".45" stop-color="#4b586d"/><stop offset="1" stop-color="#262e3d"/></linearGradient>' +
    '<linearGradient id="ip-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe9f7"/><stop offset=".5" stop-color="#8fc3e3"/><stop offset="1" stop-color="#5f93b8"/></linearGradient>' +
    '<linearGradient id="ip-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7afb9"/><stop offset="1" stop-color="#6d7581"/></linearGradient>' +
    '<linearGradient id="ip-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a93a0"/><stop offset=".5" stop-color="#5c6573"/><stop offset="1" stop-color="#343b46"/></linearGradient>' +
    '<linearGradient id="ip-cab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe083"/><stop offset="1" stop-color="#e0a516"/></linearGradient>' +
    '<linearGradient id="ip-fus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#dfe6ee"/><stop offset="1" stop-color="#aab6c4"/></linearGradient>' +
    '<filter id="ip-blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="ip-soft"><feGaussianBlur stdDeviation="1.2"/></filter>' +
    '</defs></svg>';
  /* traveler: walks to the right, pulling a roller bag. The handle runs from the bag to the hand, so bag and person move as one body. */
  function person() {
    return '<ellipse cx="-10" cy="41" rx="42" ry="4.5" fill="#000" opacity=".36" filter="url(#ip-blur)"/>' +
      '<g class="tgb">' +
      /* roller bag, tilted on its wheels */
      '<g transform="rotate(-9 -40 40)"><rect x="-54" y="10" width="26" height="31" rx="4" fill="url(#ip-sc)" stroke="#12161d" stroke-width="1.2"/><rect x="-52" y="12.5" width="22" height="3" rx="1.5" fill="#fff" opacity=".2"/><g stroke="#12161d" stroke-opacity=".5" stroke-width="1"><line x1="-47" y1="17" x2="-47" y2="38"/><line x1="-41" y1="17" x2="-41" y2="38"/><line x1="-35" y1="17" x2="-35" y2="38"/></g><rect x="-47" y="6" width="12" height="5" rx="2" fill="#1c222c"/>' +
        '<g class="tgw"><circle cx="-49" cy="42" r="3.4" fill="#111" stroke="#666" stroke-width=".8"/><line x1="-49" y1="39" x2="-49" y2="45" stroke="#888" stroke-width=".8"/></g><g class="tgw"><circle cx="-33" cy="42" r="3.4" fill="#111" stroke="#666" stroke-width=".8"/><line x1="-33" y1="39" x2="-33" y2="45" stroke="#888" stroke-width=".8"/></g></g>' +
      /* telescopic handle from the bag top to the hand */
      '<line x1="-45" y1="8.5" x2="-4" y2="11" stroke="#2a2f38" stroke-width="2.8" stroke-linecap="round"/><line x1="-45" y1="8.5" x2="-4" y2="11" stroke="#a3acb7" stroke-width="1" stroke-linecap="round"/>' +
      /* far arm (swings), far leg, near leg */
      '<g class="tgarm"><path d="M3 -11 Q9 -10 9 -5 L8 8 L3 8 L2 -5Z" fill="#17294a" stroke="#0a1224" stroke-width=".8"/><circle cx="5.5" cy="10" r="2.5" fill="#d9a37e"/></g>' +
      '<g class="tglb"><path d="M-3 15 L-3 36 L-4 38.5 Q-4 40.5 -1 40.5 L8 40.5 Q10 40.5 10 38.5 Q10 36.5 7 36.5 L5 36.5 L5 15Z" fill="#121a2c" stroke="#070b14" stroke-width="1"/><path d="M-4 37 L10 37 L10 40 Q10 41 8 41 L-2 41 Q-4 41 -4 39Z" fill="#0d0d0d"/></g>' +
      '<g class="tgla"><path d="M2 15 L2 36 L1 38.5 Q1 40.5 4 40.5 L13 40.5 Q15 40.5 15 38.5 Q15 36.5 12 36.5 L10 36.5 L10 15Z" fill="url(#ip-tr)" stroke="#070b14" stroke-width="1"/><path d="M1 37 L15 37 L15 40 Q15 41 13 41 L3 41 Q1 41 1 39Z" fill="#0d0d0d"/></g>' +
      /* jacket */
      '<path d="M-8 -12 Q-9 -14 -4 -15 L8 -15 Q13 -14 12 -12 L13 12 L13 18 L-9 18 L-9 12Z" fill="url(#ip-jk)" stroke="#0a1224" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M-2.5 -15 L2 -3 L6.5 -15Z" fill="#f4f6f9" stroke="#9aa3ad" stroke-width=".6"/><path d="M1 -13 L3 -13 L3.6 -2 L2 1 L.4 -2Z" fill="#a52a22" stroke="#6b1a14" stroke-width=".4"/><path d="M-2.5 -15 L2 -3 L-1 18 M6.5 -15 L2 -3 L5 18" fill="none" stroke="#0a1224" stroke-opacity=".5" stroke-width="1"/><path d="M-9 18 L13 18" stroke="#050a14" stroke-width="1.4"/><circle cx="-5" cy="5" r=".9" fill="#e8c15a"/><circle cx="-5" cy="10" r=".9" fill="#e8c15a"/>' +
      '<rect x="-9" y="-13.6" width="8" height="2.6" rx="1.2" fill="#e8c15a" stroke="#8a6d1f" stroke-width=".4"/><rect x="5" y="-13.6" width="8" height="2.6" rx="1.2" fill="#e8c15a" stroke="#8a6d1f" stroke-width=".4"/>' +
      /* near arm hangs back and holds the handle */
      '<path d="M-6 -12 Q-10 -12 -10 -8 L-9 6 L-4.2 9.5 L-1.5 8 L-1 -9 Q-1 -12 -6 -12Z" fill="#1f3358" stroke="#0a1224" stroke-width=".9" stroke-linejoin="round"/><path d="M-9.4 5.2 L-1.4 6.6 M-9.3 7 L-1.4 8.4" stroke="#e8c15a" stroke-width="1"/><ellipse cx="-4.4" cy="11" rx="3.2" ry="2.7" fill="url(#ip-skin)" stroke="#8a5a3a" stroke-width=".5"/><rect x="-7.2" y="9.6" width="6" height="2.6" rx="1.3" fill="#2a2f38" opacity=".9"/>' +
      /* neck and head */
      '<rect x="-.4" y="-21" width="5.4" height="7" rx="2" fill="#d9a37e"/><ellipse cx="2.2" cy="-26" rx="8.2" ry="9" fill="url(#ip-skin)" stroke="#8a5a3a" stroke-width=".8"/><ellipse cx="-4.6" cy="-25.5" rx="1.5" ry="2.3" fill="#d09a76"/><ellipse cx="7.4" cy="-26" rx=".95" ry="1.2" fill="#2a1a12"/><path d="M5.4 -30.2 Q8 -31 9.6 -29.8" stroke="#3a2418" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M4 -21.6 Q7 -20.6 9.4 -22" stroke="#8a4a3a" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
      /* captain's cap */
      '<path d="M-7.6 -30 Q-8 -41 2.4 -41.4 Q12.4 -41 12 -30Z" fill="url(#ip-jk)" stroke="#0a1224" stroke-width=".9"/><path d="M-8.4 -30.2 L14.6 -30.2 Q18.4 -29.6 17.4 -28.2 L-7.2 -28.2 Q-9.6 -29 -8.4 -30.2Z" fill="#0f1a30" stroke="#050a14" stroke-width=".8"/><path d="M-7.8 -31.2 L12.2 -31.2" stroke="#e8c15a" stroke-width="1.1"/><path d="M.2 -38 L2.4 -35.4 L4.6 -38 L3.6 -34.6 L2.4 -33.4 L1.2 -34.6Z" fill="#e8c15a" stroke="#8a6d1f" stroke-width=".4"/>' +
      '</g>';
  }
  function mv(inner, x0, y0, x1, y1, d, dl, extra) { return '<g class="tgm' + (extra || '') + '" style="--x0:' + x0 + 'px;--y0:' + y0 + 'px;--x1:' + x1 + 'px;--y1:' + y1 + 'px;--d:' + d + 's;--dl:' + dl + 's">' + inner + '</g>'; }
  function sceneArrive() {
    var bld = '';
    for (var i = 0; i < 8; i++) { bld += '<rect x="' + (210 + i * 24) + '" y="62" width="20" height="82" fill="url(#ip-glass)" stroke="#51657a" stroke-width=".8"/><path d="M' + (210 + i * 24) + ' 144 L' + (230 + i * 24) + ' 62 L' + (222 + i * 24) + ' 62 L' + (210 + i * 24) + ' 120Z" fill="#fff" opacity=".18"/>'; }
    return '<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="ia-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f93d6"/><stop offset=".7" stop-color="#bfe0f5"/><stop offset="1" stop-color="#eef7fc"/></linearGradient><linearGradient id="ia-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b7078"/><stop offset="1" stop-color="#3e4249"/></linearGradient></defs>' +
      '<g class="tgcam"><rect width="400" height="225" fill="url(#ia-sky)"/><g fill="#fff" opacity=".85" filter="url(#ip-soft)"><ellipse cx="70" cy="34" rx="34" ry="8"/><ellipse cx="96" cy="30" rx="22" ry="7"/><ellipse cx="320" cy="24" rx="30" ry="7"/></g>' +
      mv('<g transform="scale(.55)"><path d="M-40 0 Q-40 -8 -26 -8 L30 -8 L44 -22 L52 -22 L42 -6 L52 0 Z" fill="url(#ip-fus)" stroke="#51657a" stroke-width="1.5"/></g>', -30, 52, 440, 36, 18, 0, ' tgl') +
      '<rect x="0" y="146" width="400" height="80" fill="url(#ia-road)"/><rect x="0" y="144" width="400" height="9" fill="#c4c8cf"/><rect x="0" y="152" width="400" height="2" fill="#000" opacity=".25"/><g stroke="#f3ebd3" stroke-width="2" stroke-dasharray="16 12" opacity=".9"><line x1="0" y1="205" x2="400" y2="205"/></g>' +
      '<rect x="196" y="46" width="204" height="100" fill="#d9e0e8" stroke="#8a96a4" stroke-width="2"/><rect x="190" y="38" width="216" height="14" fill="#223455"/><rect x="190" y="52" width="216" height="3" fill="#000" opacity=".25"/><text x="298" y="49" fill="#fff" font-size="9" font-family="monospace" text-anchor="middle" letter-spacing="2">DEPARTURES</text>' + bld +
      '<rect x="270" y="68" width="56" height="78" fill="#d8f0fb" stroke="#51657a" stroke-width="1.5"/>' + mv('<rect x="270" y="68" width="28" height="78" fill="url(#ip-glass)" stroke="#44566a"/>', 0, 0, -27, 0, 0.7, 3.0) + mv('<rect x="298" y="68" width="28" height="78" fill="url(#ip-glass)" stroke="#44566a"/>', 0, 0, 27, 0, 0.7, 3.0) +
      '<rect x="14" y="62" width="160" height="84" fill="#c8d0d9" stroke="#8a96a4"/><g fill="url(#ip-glass)"><rect x="24" y="72" width="32" height="26"/><rect x="66" y="72" width="32" height="26"/><rect x="108" y="72" width="32" height="26"/></g><rect x="14" y="62" width="160" height="5" fill="#8a96a4"/>' +
      mv('<g><ellipse cx="0" cy="12" rx="44" ry="5" fill="#000" opacity=".4" filter="url(#ip-blur)"/><path d="M-36 -2 Q-36 -14 -20 -15 L16 -15 Q34 -14 38 -2 L38 6 L-36 6Z" fill="url(#ip-cab)" stroke="#6b4c06" stroke-width="1.5"/><path d="M-20 -15 Q-16 -30 -2 -30 L14 -30 Q24 -28 28 -15Z" fill="url(#ip-cab)" stroke="#6b4c06" stroke-width="1.5"/><path d="M-15 -16 Q-12 -27 -2 -27 L6 -27 L6 -16Z" fill="url(#ip-glass)"/><path d="M9 -16 L9 -27 L14 -27 Q21 -25 24 -16Z" fill="url(#ip-glass)"/><rect x="-8" y="-37" width="22" height="8" rx="2" fill="#111"/><text x="3" y="-31" fill="#ffd34a" font-size="6" font-family="monospace" text-anchor="middle">TAXI</text><g class="tgw"><circle cx="-20" cy="8" r="9" fill="#151515" stroke="#444" stroke-width="1.5"/><path d="M-20 1 V15 M-27 8 H-13" stroke="#888" stroke-width="1.2"/></g><g class="tgw"><circle cx="22" cy="8" r="9" fill="#151515" stroke="#444" stroke-width="1.5"/><path d="M22 1 V15 M15 8 H29" stroke="#888" stroke-width="1.2"/></g><ellipse cx="38" cy="-4" rx="3" ry="2" fill="#fff6c0"/></g>', -90, 176, 112, 176, 1.5, 0, ' tgl') +
      mv('<g transform="scale(1.25)">' + person() + '</g>', 124, 168, 306, 150, 1.8, 1.4) + '</g></svg>';
  }
  function sceneSecurity() {
    var lights = '', i;
    for (i = 0; i < 7; i++) { lights += '<rect x="' + (20 + i * 56) + '" y="4" width="34" height="5" rx="2" fill="#fff"/><ellipse cx="' + (37 + i * 56) + '" cy="30" rx="30" ry="22" fill="#fff" opacity=".07"/>'; }
    var crowd = '<g opacity=".5" filter="url(#ip-soft)">' + mv('<g transform="scale(.8)"><rect x="-8" y="-22" width="16" height="40" rx="6" fill="#5b6475"/><circle cx="0" cy="-30" r="8" fill="#8a7a6a"/></g>', 40, 150, 120, 150, 6, 0, ' tgl') + mv('<g transform="scale(.8)"><rect x="-8" y="-22" width="16" height="40" rx="6" fill="#6a5b75"/><circle cx="0" cy="-30" r="8" fill="#7a6a5a"/></g>', 300, 146, 220, 146, 7, 0, ' tgl') + '</g>';
    return '<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="tgcam"><rect width="400" height="225" fill="#c9d0d9"/><rect x="0" y="0" width="400" height="30" fill="#223455"/><rect y="30" width="400" height="116" fill="#d6dce4"/><g opacity=".9">' + lights + '</g>' +
      '<text x="200" y="20" fill="#fff" font-size="12" font-family="monospace" text-anchor="middle" letter-spacing="3">SECURITY CHECK</text><rect y="146" width="400" height="80" fill="url(#ip-floor)"/><rect y="146" width="400" height="4" fill="#000" opacity=".2"/><rect x="0" y="170" width="400" height="30" fill="#fff" opacity=".06"/>' + crowd +
      '<rect x="34" y="124" width="200" height="22" rx="3" fill="url(#ip-metal)" stroke="#12161d" stroke-width="1.5"/><line class="tgbelt" x1="38" y1="135" x2="230" y2="135" stroke="#c4cad2" stroke-opacity=".5" stroke-width="3" stroke-dasharray="6 6"/>' +
      '<rect x="112" y="80" width="78" height="66" rx="7" fill="url(#ip-metal)" stroke="#12161d" stroke-width="2"/><rect x="124" y="104" width="54" height="42" rx="3" fill="#0b0d10"/><rect class="tgscan" x="126" y="108" width="50" height="3" fill="#7be39a" opacity=".85"/><rect x="122" y="86" width="58" height="13" rx="2" fill="#0d1a12" stroke="#7be39a"/><text x="151" y="96" fill="#7be39a" font-size="7" font-family="monospace" text-anchor="middle">X-RAY OK</text>' +
      mv('<g><ellipse cx="14" cy="2" rx="22" ry="3" fill="#000" opacity=".35"/><rect x="0" y="-16" width="30" height="16" rx="2" fill="#1d2430" stroke="#0a0c10"/><rect x="3" y="-13" width="24" height="9" rx="1" fill="#59a0d6" opacity=".7"/><rect x="38" y="-8" width="20" height="8" rx="2" fill="#7a3b2e"/></g>', 54, 124, 205, 124, 2.4, 0.2, ' tgl') +
      '<path d="M262 148 V74 Q300 44 338 74 V148" fill="none" stroke="#3a424e" stroke-width="9"/><path d="M262 148 V74 Q300 44 338 74 V148" fill="none" stroke="#b9c1cb" stroke-width="4"/><circle cx="300" cy="54" r="4" fill="#7be39a"/>' +
      mv('<g transform="scale(1.2)">' + person() + '</g>', 238, 164, 396, 164, 3.4, 0.4, ' tgl') +
      '<g class="tgfl" style="--dl:2.0s"><circle cx="300" cy="54" r="12" fill="#7be39a" opacity=".5" filter="url(#ip-soft)"/></g><g class="tgfi" style="--dl:2.4s"><rect x="338" y="40" width="54" height="22" rx="4" fill="#1d6e3a" stroke="#fff"/><text x="365" y="55" fill="#fff" font-size="10" font-family="monospace" text-anchor="middle">CLEAR</text></g></g></svg>';
  }
  function sceneGate() {
    return '<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="ig-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa0e0"/><stop offset="1" stop-color="#d8edf9"/></linearGradient></defs><g class="tgcam"><rect width="400" height="225" fill="#d4dae2"/>' +
      '<rect x="20" y="40" width="360" height="100" fill="url(#ig-sky)" stroke="#5c6572" stroke-width="3"/><rect x="20" y="112" width="360" height="28" fill="#6d737c"/><g stroke="#f3c64a" stroke-width="1.5" stroke-dasharray="10 8"><line x1="20" y1="126" x2="380" y2="126"/></g>' +
      mv('<g><rect x="0" y="-8" width="40" height="14" rx="2" fill="#e2b020" stroke="#7a5a08"/><rect x="40" y="-4" width="24" height="10" rx="2" fill="#7a7f88"/><circle cx="10" cy="8" r="4" fill="#111"/><circle cx="52" cy="8" r="4" fill="#111"/></g>', 330, 124, 36, 124, 9, 0, ' tgl') +
      '<g transform="translate(236,94)"><path d="M-80 0 Q-80 -13 -56 -13 L66 -13 L88 -34 L102 -34 L82 -9 L100 2 L-62 6Z" fill="url(#ip-fus)" stroke="#51657a" stroke-width="1.6"/><path d="M-12 -10 L50 -10 L8 24 L-10 24Z" fill="#cfd8e2" stroke="#51657a"/><ellipse cx="22" cy="8" rx="14" ry="6" fill="#aab6c4" stroke="#51657a"/><g fill="#223455"><rect x="-64" y="-8" width="7" height="5" rx="1"/><rect x="-52" y="-8" width="7" height="5" rx="1"/><rect x="-40" y="-8" width="7" height="5" rx="1"/><rect x="-28" y="-8" width="7" height="5" rx="1"/></g><path d="M-80 0 Q-80 -8 -70 -10 L-62 -10 L-62 3Z" fill="#6aa6d6"/></g>' +
      '<rect x="0" y="140" width="400" height="85" fill="url(#ip-floor)"/><rect x="0" y="140" width="400" height="4" fill="#000" opacity=".2"/><rect x="128" y="4" width="144" height="30" rx="3" fill="#0b0c0e" stroke="#555"/><text x="200" y="17" fill="#f3c64a" font-size="9" font-family="monospace" text-anchor="middle">GATE B12 &#183; BOARDING</text><text x="200" y="28" fill="#7be39a" font-size="8" font-family="monospace" text-anchor="middle">FLIGHT SAM 100</text>' +
      '<g><rect x="296" y="108" width="80" height="42" rx="3" fill="url(#ip-metal)" stroke="#12161d" stroke-width="1.5"/><rect x="298" y="104" width="76" height="6" fill="#223455"/><rect x="312" y="96" width="28" height="14" rx="2" fill="#1b2438" stroke="#12161d"/><rect class="tgfl" style="--dl:2.8s" x="346" y="114" width="20" height="12" rx="2" fill="#7be39a"/><text x="336" y="143" fill="#fff" font-size="6" font-family="monospace" text-anchor="middle">GATE B12</text><circle cx="326" cy="82" r="7" fill="#6a5b75"/><rect x="318" y="88" width="16" height="22" rx="5" fill="#2f3a52"/></g>' +
      '<g fill="url(#ip-metal)" stroke="#12161d" stroke-width="1"><rect x="26" y="164" width="44" height="9" rx="3"/><rect x="28" y="173" width="4" height="12"/><rect x="64" y="173" width="4" height="12"/><rect x="80" y="164" width="44" height="9" rx="3"/><rect x="82" y="173" width="4" height="12"/><rect x="118" y="173" width="4" height="12"/></g>' +
      mv('<g transform="scale(1.25)">' + person() + '</g>', -40, 170, 284, 170, 3.4, 0, ' tgl') + '</g></svg>';
  }
  function sceneBoard() {
    var ribs = '', i;
    for (i = 0; i < 6; i++) { var t = i / 6, y = 86 * (1 - t * t * .9) ; ribs += '<polygon points="' + (138 - 138 * (1 - t) * (1 - t)) + ',' + (86 - 86 * (1 - t) * (1 - t)) + ' ' + (262 + 138 * (1 - t) * (1 - t)) + ',' + (86 - 86 * (1 - t) * (1 - t)) + '" fill="none"/>'; }
    return '<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="ib-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a4558"/><stop offset=".5" stop-color="#2a3344"/><stop offset="1" stop-color="#3a4558"/></linearGradient><radialGradient id="ib-door" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#e7c97a"/></radialGradient></defs>' +
      '<g class="tgcam"><rect width="400" height="225" fill="#161c28"/>' +
      '<polygon points="0,0 400,0 262,86 138,86" fill="#444f63"/><polygon points="0,225 400,225 262,140 138,140" fill="#2a3242"/><polygon points="0,0 138,86 138,140 0,225" fill="url(#ib-wall)"/><polygon points="400,0 262,86 262,140 400,225" fill="url(#ib-wall)"/>' +
      '<g stroke="#667489" stroke-width="1.2" opacity=".8"><line x1="0" y1="0" x2="138" y2="86"/><line x1="400" y1="0" x2="262" y2="86"/><line x1="0" y1="225" x2="138" y2="140"/><line x1="400" y1="225" x2="262" y2="140"/></g>' +
      '<g stroke="#556176" stroke-width="1" opacity=".7"><line x1="60" y1="35" x2="60" y2="190"/><line x1="100" y1="60" x2="100" y2="165"/><line x1="340" y1="35" x2="340" y2="190"/><line x1="300" y1="60" x2="300" y2="165"/></g>' +
      '<g stroke="#f3c64a" stroke-width="2" opacity=".7"><line x1="150" y1="226" x2="168" y2="142"/><line x1="250" y1="226" x2="232" y2="142"/></g>' +
      '<g fill="#cfe6ff" opacity=".35"><polygon points="12,30 52,52 52,92 12,70"/><polygon points="388,30 348,52 348,92 388,70"/></g>' +
      '<rect x="138" y="86" width="124" height="54" fill="url(#ib-door)" stroke="#8a8f99" stroke-width="2"/><text class="tgfi" style="--dl:2.0s" x="200" y="108" fill="#a52a22" font-size="9" font-family="monospace" text-anchor="middle">WELCOME</text><text class="tgfi" style="--dl:2.2s" x="200" y="120" fill="#a52a22" font-size="9" font-family="monospace" text-anchor="middle">ABOARD</text>' +
      '<g class="tgm" style="--x0:200px;--y0:214px;--x1:200px;--y1:110px;--s0:1.55;--s1:.62;--d:3.4s;--dl:.2s;animation-timing-function:linear">' + person() + '</g></g></svg>';
  }
  function Intro(host, onDone, onSkipAll) {
    var root = el('div', 'tgi'), scenes = [sceneArrive(), sceneSecurity(), sceneGate(), sceneBoard()], caps = [['1 / 4 &middot; Arriving', 'The captain arrives at the departures curb.'], ['2 / 4 &middot; Security', 'Crew bag and captain through security, cleared.'], ['3 / 4 &middot; The gate', 'Gate B12 is boarding. Crew ID scanned.'], ['4 / 4 &middot; Boarding', 'Down the jet bridge to the flight deck.']];
    root.insertAdjacentHTML('afterbegin', IDEFS);
    var nodes = scenes.map(function (h) { var d = el('div', 'tgi-s', h); root.appendChild(d); return d; });
    var cap = el('div', 'tgi-cap', '<span></span>'), dots = el('div', 'tgi-dots', '<i></i><i></i><i></i><i></i>'), btns = el('div', 'tgi-btns');
    var skipI = el('button', 'tg-skip', 'Skip intro &rsaquo;'), skipC = el('button', 'tg-skip', 'Return to the desk');
    skipI.type = 'button'; skipC.type = 'button'; skipI.style.position = skipC.style.position = 'static';
    btns.appendChild(skipI); btns.appendChild(skipC); root.appendChild(cap); root.appendChild(dots); root.appendChild(btns); host.appendChild(root);
    var i = 0, timer = 0, ended = false;
    function show(n) {
      nodes.forEach(function (x, k) { x.classList.toggle('on', k === n); });
      [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k <= n); });
      cap.firstChild.innerHTML = '<b>' + caps[n][0] + '</b>' + caps[n][1];
    }
    function next() { if (ended) { return; } i++; if (i >= scenes.length) { end(); return; } show(i); timer = setTimeout(next, 4300); }
    function end() { if (ended) { return; } ended = true; clearTimeout(timer); root.classList.add('out'); setTimeout(function () { if (root.parentNode) { root.parentNode.removeChild(root); } }, 480); onDone(); }
    skipI.addEventListener('click', end); skipC.addEventListener('click', function () { ended = true; clearTimeout(timer); onSkipAll(); });
    show(0); timer = setTimeout(next, 4300); skipI.focus();
    return { destroy: function () { ended = true; clearTimeout(timer); } };
  }

  function open(opts) {
    opts = opts || {};
    if (document.querySelector('.tg')) { return; }
    if (!document.getElementById('tg-css')) { var st = el('style'); st.id = 'tg-css'; st.textContent = CSS + ICSS; document.head.appendChild(st); }
    var prevFocus = document.activeElement, prevOverflow = document.body.style.overflow;
    var host = opts.host || null; if (!host) { document.body.style.overflow = 'hidden'; }

    var ov = el('div', 'tg' + (host ? ' tg-in' : '')); ov.setAttribute('role', host ? 'region' : 'dialog'); if (!host) { ov.setAttribute('aria-modal', 'true'); } ov.setAttribute('aria-label', 'Cockpit flight game');
    var view = el('div', 'tg-view'), cv = el('canvas'), hud = el('div', 'tg-hud'), msg = el('div', 'tg-msg'), skip = el('button', 'tg-skip', '&lsaquo; Return to the desk');
    skip.type = 'button'; cv.setAttribute('aria-hidden', 'true');
    view.appendChild(cv); view.appendChild(hud); view.appendChild(msg); view.appendChild(skip);
    var panel = el('div', 'tg-panel');

    var dials = el('div', 'tg-dials');
    [['spd', 200, 10, 'KNOTS'], ['alt', 10000, 10, 'FT'], ['rpm', 100, 10, 'ENG %']].forEach(function (d) { var w = el('div', 'tg-dial', dialSVG(d[1], d[2], d[3]) + '<div>' + (d[0] === 'spd' ? 'AIRSPEED' : d[0] === 'alt' ? 'ALTITUDE' : 'ENGINES') + '</div>'); w.setAttribute('data-d', d[0]); dials.appendChild(w); });

    var ctl = el('div', 'tg-ctl');
    function sw(id, label, on, red, host) { var g = el('div', 'tg-grp', '<b>' + label + '</b>'); var b = el('button', 'tg-sw' + (red ? ' red' : '')); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', label); b.setAttribute('data-id', id); g.appendChild(b); (host || ctl).appendChild(g); return b; }
    var swBatt = sw('batt', 'BATTERY', false), swFuel = sw('fuel', 'FUEL PUMPS', false), swBeacon = sw('beacon', 'BEACON', false);
    var gF = el('div', 'tg-grp', '<b>FLAPS</b>'), rowF = el('div', 'tg-row'), fB = {};
    [['0', 'UP'], ['10', '10'], ['20', '20']].forEach(function (f) { var b = el('button', 'tg-b', f[1]); b.type = 'button'; b.setAttribute('aria-pressed', f[0] === '0' ? 'true' : 'false'); b.setAttribute('aria-label', 'Flaps ' + f[1]); b.setAttribute('data-f', f[0]); fB[f[0]] = b; rowF.appendChild(b); }); gF.appendChild(rowF); ctl.appendChild(gF);
    var gE = el('div', 'tg-grp', '<b>ENGINES</b>'), bStart = el('button', 'tg-b', 'START'); bStart.type = 'button'; gE.appendChild(bStart); ctl.appendChild(gE);
    var swBrake = sw('brake', 'PARK BRAKE', true, true);
    var gT = el('div', 'tg-grp', '<b>THROTTLE</b>'), thr = el('input', 'tg-thr'); thr.type = 'range'; thr.min = 0; thr.max = 100; thr.value = 0; thr.setAttribute('aria-label', 'Throttle'); gT.appendChild(thr); ctl.appendChild(gT);
    var gR = el('div', 'tg-grp', '<b>YOKE</b>'), bRot = el('button', 'tg-yoke', '<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="54" y="30" width="12" height="40" rx="3" fill="#2a2e34" stroke="#555c66" stroke-width="2"/><path d="M12 28 Q12 8 32 8 H44 Q50 8 50 14 V30 H70 V14 Q70 8 76 8 H88 Q108 8 108 28 V34 Q108 40 100 40 Q94 40 94 34 V22 Q94 20 90 20 H76 V34 H44 V20 H30 Q26 20 26 22 V34 Q26 40 20 40 Q12 40 12 34Z" fill="#171a1d" stroke="#cfd4da" stroke-width="2.4" stroke-linejoin="round"/><rect x="8" y="22" width="12" height="24" rx="5" fill="#d65a4a"/><rect x="100" y="22" width="12" height="24" rx="5" fill="#d65a4a"/><circle cx="60" cy="22" r="5" fill="#f3c64a"/></svg>'); bRot.type = 'button'; bRot.setAttribute('aria-label', 'Yoke: pull back to rotate'); gR.appendChild(bRot); ctl.appendChild(gR);
    var gB = swBatt.parentNode, gFu = swFuel.parentNode, gBe = swBeacon.parentNode, gBr = swBrake.parentNode, swGear = sw('gear', 'GEAR DOWN', true); swGear.parentNode.firstChild.textContent = 'GEAR';
    swGear.setAttribute('aria-label', 'Landing gear (on = down)');
    /* second row: flying controls */
    var ctl2 = el('div', 'tg-ctl tg-ctl2'); ctl2.style.display = 'none';
    function holdBtn(html, label, key, dir) { var b = el('button', 'tg-b tg-hold', html); b.type = 'button'; b.setAttribute('aria-label', label); var on = function (e) { e.preventDefault(); S[key] = dir; b.classList.add('on'); }, off = function () { if (S[key] === dir) { S[key] = 0; } b.classList.remove('on'); }; b.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(function (ev) { b.addEventListener(ev, off); }); b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { on(e); } }); b.addEventListener('keyup', off); return b; }
    var gSteer = el('div', 'tg-grp', '<b>STEER</b>'), rowS = el('div', 'tg-row'); rowS.appendChild(holdBtn('&#9664; LEFT', 'Steer left', 'steer', -1)); rowS.appendChild(holdBtn('RIGHT &#9654;', 'Steer right', 'steer', 1)); gSteer.appendChild(rowS); ctl2.appendChild(gSteer);
    var gAlt = el('div', 'tg-grp', '<b>ALTITUDE</b>'), rowA = el('div', 'tg-row'); rowA.appendChild(holdBtn('&#9650; UP', 'Climb a little', 'pit', 1)); rowA.appendChild(holdBtn('&#9660; DOWN', 'Descend a little', 'pit', -1)); gAlt.appendChild(rowA); ctl2.appendChild(gAlt);
    var swSeat = sw('seat', 'SEATBELT', false, false, ctl2), swWip = sw('wip', 'WIPERS', false, false, ctl2), swIce = sw('ice', 'ANTI-ICE', false, false, ctl2);
    var gSeat = swSeat.parentNode, gWip = swWip.parentNode, gIce = swIce.parentNode;

    var side = el('div'), prog = el('div', 'tg-prog', '<i></i>'), list = el('ol', 'tg-list');
    STEPS.forEach(function (s) { list.appendChild(el('li', '', s[1])); });
    side.appendChild(prog); side.appendChild(list);
    panel.appendChild(dials); panel.appendChild(ctl2); panel.appendChild(ctl); panel.appendChild(side);
    var white = el('div', 'tg-white');
    ov.appendChild(view); ov.appendChild(panel); ov.appendChild(white); (host || document.body).appendChild(ov);
    if (host) { var hc = function () { setTimeout(function () { if (!ov.isConnected) { window.removeEventListener('hashchange', hc); if (!S.done) { S.done = 1; } close(); } }, 60); }; window.addEventListener('hashchange', hc); }
    if (opts.fade) { ov.style.transition = 'opacity .9s ease'; }
    requestAnimationFrame(function () { ov.classList.add('on'); });
    skip.focus();
    var calmI = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, introH = null;
    if (!calmI && opts.intro) { introH = Intro(ov, function () { skip.focus(); }, function () { returnDesk(); }); }

    /* ---------- state ---------- */
    var WXS = [{ k: 'rain', n: 'RAIN', t: 'Heavy rain. The runway is wet, so the takeoff roll will be longer.', acc: .84 }, { k: 'cold', n: 'COLD', t: 'Freezing cold with snow flurries. Cold engines are slow to spin up.', acc: .92 }, { k: 'wind', n: 'WIND', t: 'Strong gusting wind. Hold steady, the nose may wander on the roll.', acc: 1 }], WX = WXS.filter(function (w) { return w.k === opts.weather; })[0] || WXS[Math.floor(Math.random() * WXS.length)], wxP = [];
    for (var wi = 0; wi < 140; wi++) { wxP.push({ x: Math.random(), y: Math.random(), v: .8 + Math.random() * .9, l: 8 + Math.random() * 14, r: 1 + Math.random() * 2.2, p: Math.random() * 6 }); }
    var S = { wx: WX.k, si: 0, batt: 0, fuel: 0, beacon: 0, flaps: 0, eng: 0, brake: 1, thr: 0, gear: 1, speed: 0, alt: 0, pitch: 0, air: 0, rpm: 0, dist: 0, vs: 0, done: 0, cloudT: 0, t: 0, ph: '', cr: 0, ct: 0, p: 0, pv: 0, bank: 0, altOff: 0, steer: 0, pit: 0, hl: 100, obs: [], turb: 0, fog: 0, fogT: '', ds: 0, fT: 0, G: 0, out: 0, gust: 0, seat: 0, wip: 0, ice: 0, dest: DESTS[Math.floor(Math.random() * DESTS.length)], nm: 220 + Math.round(Math.random() * 180) };
    var EV = [{ t: 4, k: 'turb' }, { t: 17, k: 'birds' }, { t: 27, k: 'wx' }, { t: 38, k: 'storm' }, { t: 48, k: 'birds' }, { t: 49.8, k: 'birds' }, { t: 55, k: 'turb' }], CT = 64; window.Learn && Learn.reset('flight');
    if (opts.quick) { EV.forEach(function (e) { e.t = e.t / 4.5; }); CT = 14; }
    var nds = {}; dials.querySelectorAll('.tg-dial').forEach(function (d) { nds[d.getAttribute('data-d')] = d.querySelector('.nd'); });
    var lis = list.children, msgT = 0, called80 = false;

    function say(t, bad, title) { msg.className = 'tg-msg' + (bad ? ' bad' : ''); msg.innerHTML = '<small>' + (title || (bad ? 'Co-pilot' : 'Checklist ' + Math.min(S.si + 1, STEPS.length) + ' of ' + STEPS.length)) + '</small>' + t; }
    function hint() { say(STEPS[Math.min(S.si, STEPS.length - 1)][1]); }
    function refresh() {
      for (var i = 0; i < lis.length; i++) { lis[i].className = i < S.si ? 'done' : (i === S.si ? 'cur' : ''); }
      prog.firstChild.style.width = (S.si / STEPS.length * 35) + '%';
      bRot.classList.toggle('pulse', STEPS[S.si] && STEPS[S.si][0] === 'rotate' && S.speed >= 135);
      var map = { batt: gB, fuel: gFu, beacon: gBe, flaps10: gF, start: gE, brake: gBr, throttle: gT, rotate: gR, gear: swGear.parentNode, flaps0: gF }, tgt = map[cur()] || null;
      ctl.querySelectorAll('.tg-grp').forEach(function (g) { g.classList.toggle('next', g === tgt); });
      if (tgt && tgt.scrollIntoView) { try { tgt.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) { } }
    }
    function cur() { return STEPS[S.si] ? STEPS[S.si][0] : ''; }
    function advance(sayNext) { S.si++; refresh(); if (sayNext !== false) { hint(); } }
    function wrong(node) { say('Not yet. ' + (STEPS[S.si] ? STEPS[S.si][1] : ''), true); if (node) { node.classList.remove('g-flash'); void node.offsetWidth; node.classList.add('g-flash'); } }
    function pressed(b, on) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); }

    function toggle(b, id, key) {
      b.addEventListener('click', function () {
        var want = b.getAttribute('aria-pressed') !== 'true';
        if (S.ph) { phaseToggle(b, id, want); return; }
        if (id === 'brake') { if (cur() === 'brake' && !want) { S.brake = 0; pressed(b, false); advance(); } else { wrong(b); } return; }
        if (id === 'gear') {
          if (cur() === 'gear' && S.alt > 40 && want === false) { S.gear = 0; pressed(b, false); say('Gear up and locked. Nice work.', false, 'Co-pilot'); S.si++; refresh(); setTimeout(function () { if (!S.done) { hint(); } }, 1400); }
          else if (cur() === 'gear') { say('Wait for a positive rate of climb first.', true); } else { wrong(b); }
          return;
        }
        if (cur() === id && want) { S[key] = 1; pressed(b, true); advance(); } else { wrong(b); }
      });
    }
    toggle(swBatt, 'batt', 'batt'); toggle(swFuel, 'fuel', 'fuel'); toggle(swBeacon, 'beacon', 'beacon'); toggle(swBrake, 'brake'); toggle(swGear, 'gear'); toggle(swSeat, 'seat'); toggle(swWip, 'wip'); toggle(swIce, 'ice');
    Object.keys(fB).forEach(function (k) {
      fB[k].addEventListener('click', function () {
        if (S.ph) { S.flaps = +k; setFlapUI(+k); return; }
        var c = cur();
        if (c === 'flaps10') { if (k === '10') { S.flaps = 10; setFlapUI(10); advance(); } else if (k === '20') { say('Flaps 20 is too much for this takeoff. Use flaps 10.', true); } else { wrong(fB[k]); } return; }
        if (c === 'flaps0') { if (k === '0') { S.flaps = 0; setFlapUI(0); S.si++; refresh(); say('Climbing. Cloud ahead.', false, 'Co-pilot'); } else { wrong(fB[k]); } return; }
        wrong(fB[k]);
      });
    });
    function setFlapUI(v) { Object.keys(fB).forEach(function (k) { pressed(fB[k], +k === v); }); }
    bStart.addEventListener('click', function () {
      if (cur() === 'start') { if (!S.batt || !S.fuel) { wrong(bStart); return; } S.eng = 1; bStart.textContent = 'RUNNING'; pressed(bStart, true); advance(); } else if (S.eng) { say('Engines are already running.', false, 'Co-pilot'); } else { wrong(bStart); }
    });
    thr.addEventListener('input', function () {
      var v = +thr.value / 100;
      if (S.ph) { S.thr = v; return; }
      if (cur() === 'throttle') { S.thr = v; if (v >= .95) { S.thr = 1; advance(); say('Takeoff power set. Accelerating. Watch the airspeed.', false, 'Co-pilot'); } }
      else if (S.si > STEPS.findIndex(function (s) { return s[0] === 'throttle'; })) { S.thr = v; }
      else { thr.value = 0; S.thr = 0; wrong(thr.parentNode); }
    });
    bRot.addEventListener('click', function () {
      if (cur() !== 'rotate') { wrong(bRot); return; }
      if (S.speed < 135) { say('Too early. Wait for 140 knots, then pull the yoke.', true); return; }
      S.air = 1; S.vs = 0; bRot.classList.add('pulled'); setTimeout(function () { bRot.classList.remove('pulled'); }, 1400); advance(false); say('Rotating. Positive rate coming up.', false, 'Co-pilot');
    });

    function finish(played) {
      if (S.done) { return; } S.done = 1;
      say(played ? 'Flight level 100. Welcome to Contact us.' : 'Taking you to Contact us.', false, 'Co-pilot');
      white.style.transition = 'opacity ' + (played ? 0.5 : 0.25) + 's'; white.style.opacity = 1;
      setTimeout(function () {
        location.hash = '#agent'; window.scrollTo(0, 0);
        document.body.style.overflow = prevOverflow;
        setTimeout(function () { ov.classList.remove('on'); white.style.transition = 'opacity .6s'; white.style.opacity = 0; setTimeout(close, 450); }, 120);
      }, played ? 550 : 300);
    }
    function returnDesk() {
      if (S.done) { return; } S.done = 1; ov.classList.remove('on');
      if (host || !/^#flights/.test(location.hash)) { location.hash = opts.back || '#flights'; }
      setTimeout(close, 380);
    }
    function close() {
      cancelAnimationFrame(raf); window.removeEventListener('resize', size); document.removeEventListener('keydown', key, true); document.removeEventListener('keyup', keyUp, true);
      if (introH) { introH.destroy(); } if (ov.parentNode) { ov.parentNode.removeChild(ov); } document.body.style.overflow = prevOverflow;
      var b = document.querySelector('[data-plan]'); if (b) { b.classList.remove('fly'); } if (opts.onClose) { try { opts.onClose(); } catch (e) { } }
    }
    skip.addEventListener('click', function () { returnDesk(); });
    function key(e) { if (S.ph && /^Arrow/.test(e.key) && document.activeElement !== thr) { e.preventDefault(); if (e.key === 'ArrowLeft') { S.steer = -1; } else if (e.key === 'ArrowRight') { S.steer = 1; } else if (e.key === 'ArrowUp') { S.pit = 1; } else { S.pit = -1; } return; } if (e.key === 'Escape') { e.preventDefault(); returnDesk(); } else if (e.key === 'Tab') { var f = ov.querySelectorAll('button,input'), a = [].filter.call(f, function (x) { return !x.disabled && x.offsetParent !== null; }); if (!a.length) { return; } var i = a.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); a[a.length - 1].focus(); } else if (!e.shiftKey && i === a.length - 1) { e.preventDefault(); a[0].focus(); } } }
    function keyUp(e) { if (/^Arrow/.test(e.key)) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { S.steer = 0; } else { S.pit = 0; } } }
    document.addEventListener('keydown', key, true); document.addEventListener('keyup', keyUp, true);

    /* ---------- drawing ---------- */
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, clouds = [];
    for (var c = 0; c < 22; c++) { clouds.push({ x: (Math.random() * 2 - 1) * 1.1, y: (Math.random() * 2 - 1) * .8, s: .6 + Math.random() * .9 }); }
    function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = view.clientWidth; H = view.clientHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    window.addEventListener('resize', size); size(); setTimeout(size, 60);

    function draw() {
      var cx = W / 2, shake = (S.air ? 0 : clamp(S.speed / 140, 0, 1) * 1.6) + S.turb * 5 + (S.ph === 'taxi' ? clamp(S.speed / 28, 0, 1) * .6 : 0), ox = (Math.random() - .5) * shake, oy = (Math.random() - .5) * shake;
      var sway = S.wx === 'wind' ? (Math.sin(S.t * .9) * .9 + Math.sin(S.t * 2.3) * .45) * (S.air ? 1.3 : 1) : 0;
      sway += S.bank; if (S.wx === 'wind' && !S.ph) { cx += Math.sin(S.t * .5) * 5; }
      ctx.save(); ctx.translate(ox, oy); if (sway) { ctx.translate(W / 2, H / 2); ctx.rotate(sway * Math.PI / 180); ctx.translate(-W / 2, -H / 2); }
      var hy = H * .5 + S.pitch * (H / 38), q = clamp(S.alt / 10000, 0, 1);
      var sky = ctx.createLinearGradient(0, 0, 0, Math.max(hy, 1));
      if (S.wx === 'rain') { sky.addColorStop(0, '#39424d'); sky.addColorStop(1, '#8e9aa7'); } else if (S.wx === 'cold') { sky.addColorStop(0, '#8aa0b8'); sky.addColorStop(1, '#e8eff6'); } else { sky.addColorStop(0, q > .5 ? '#2f6db0' : '#3a82c6'); sky.addColorStop(1, '#cfe7f7'); } ctx.fillStyle = sky; ctx.fillRect(-4, -4, W + 8, H + 8);
      var sunx = S.wx === 'wind' ? W * .72 : -9999, suny = Math.min(hy - H * .22, H * .3); var sg = ctx.createRadialGradient(sunx, suny, 2, sunx, suny, H * .3); sg.addColorStop(0, 'rgba(255,248,210,.95)'); sg.addColorStop(1, 'rgba(255,248,210,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
      /* ground */
      var k = 1 / (1 + S.alt / 140), d0 = H * .8, yb = hy + d0 * k;
      var gg = ctx.createLinearGradient(0, hy, 0, H); var sea = S.ph === 'cruise' || S.ph === 'descent' || S.ph === 'final', apr = S.ph === 'taxi' || S.ph === 'won'; gg.addColorStop(0, sea ? '#7fb9d4' : apr ? '#9a9da3' : '#9bb78c'); gg.addColorStop(1, sea ? '#1d6a94' : apr ? '#5a5d62' : '#4f7a3f'); ctx.fillStyle = gg; ctx.fillRect(-4, hy, W + 8, H - hy + 4);
      if (S.wx === 'cold') { var sg2 = ctx.createLinearGradient(0, hy, 0, H); sg2.addColorStop(0, 'rgba(244,248,252,.85)'); sg2.addColorStop(1, 'rgba(214,226,238,.8)'); ctx.fillStyle = sg2; ctx.fillRect(-4, hy, W + 8, H - hy + 4); } else if (S.wx === 'rain') { ctx.fillStyle = 'rgba(30,40,50,.3)'; ctx.fillRect(-4, hy, W + 8, H - hy + 4); }
      /* grass bands for motion */
      var off = (S.dist * .002) % 1, N = 16, i, t0, t1, y0, y1;
      ctx.fillStyle = 'rgba(0,0,0,.07)';
      for (i = 0; i < N; i += 2) { t0 = (i + off * 2) / N; t1 = (i + 1 + off * 2) / N; if (t0 > 1) { continue; } y0 = hy + (yb - hy) * t0 * t0; y1 = hy + (yb - hy) * Math.min(1, t1) * Math.min(1, t1); ctx.fillRect(0, y0, W, y1 - y0); }
      /* runway */
      var wb = W * 1.25 * k, wt = W * .012, rx = cx - (S.ph === 'final' || S.ph === 'rollout' ? S.p * W * .6 * (.2 + .8 * k) : 0);
      if (S.ph === 'cruise' || S.ph === 'descent') { drawIsland(cx, hy); }
      else if (S.ph === 'taxi' || S.ph === 'won') { drawTaxi(cx, hy); }
      else {
      ctx.fillStyle = '#3b3e43'; ctx.beginPath(); ctx.moveTo(rx - wt / 2, hy); ctx.lineTo(rx + wt / 2, hy); ctx.lineTo(rx + wb / 2, yb); ctx.lineTo(rx - wb / 2, yb); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx - wt / 2, hy); ctx.lineTo(rx - wb / 2, yb); ctx.moveTo(rx + wt / 2, hy); ctx.lineTo(rx + wb / 2, yb); ctx.stroke();
      ctx.fillStyle = '#f3ebd3';
      for (i = 0; i < 14; i++) {
        var a = ((i + off * 1.0) % 14) / 14, b = a + .035; if (b > 1) { b = 1; }
        var ya = hy + (yb - hy) * a * a, yc = hy + (yb - hy) * b * b, wa = wt + (wb - wt) * a * a, wc = wt + (wb - wt) * b * b, lw = .012;
        ctx.beginPath(); ctx.moveTo(rx - wa * lw, ya); ctx.lineTo(rx + wa * lw, ya); ctx.lineTo(rx + wc * lw, yc); ctx.lineTo(rx - wc * lw, yc); ctx.closePath(); ctx.fill();
      }
      }
      /* clouds */
      if (S.ph === 'cruise' || S.ph === 'descent' || S.ph === 'final') { drawSky(cx, hy); }
      if (S.obs.length) { drawObs(cx, hy); }
      if (S.alt > 5000 && !S.ph && !S.cr) {
        var cq = clamp((S.alt - 5000) / 5000, 0, 1);
        clouds.forEach(function (c) {
          var sc = (.15 + cq * cq * 9) * c.s * H * .22, x = cx + c.x * W * (.2 + cq * 1.6), y = hy - H * .12 + c.y * H * (.15 + cq * 1.2);
          var cg = ctx.createRadialGradient(x, y, 0, x, y, sc); cg.addColorStop(0, 'rgba(255,255,255,' + (.85 * Math.min(1, cq * 2.2)) + ')'); cg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = cg; ctx.fillRect(x - sc, y - sc, sc * 2, sc * 2);
        });
        ctx.fillStyle = 'rgba(255,255,255,' + clamp((cq - .78) / .22, 0, 1) + ')'; ctx.fillRect(-4, -4, W + 8, H + 8);
      }
      /* weather */
      var tt = S.t, wi2, d2;
      if (S.wx === 'rain') {
        ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.beginPath(); ctx.moveTo(cx - wt / 2 * .4, hy); ctx.lineTo(cx + wt / 2 * .4, hy); ctx.lineTo(cx + wb * .18, yb); ctx.lineTo(cx - wb * .18, yb); ctx.fill();
        ctx.strokeStyle = 'rgba(215,230,245,.5)'; ctx.lineWidth = 1.2; ctx.beginPath();
        for (wi2 = 0; wi2 < wxP.length; wi2++) { d2 = wxP[wi2]; var rx = (d2.x * W * 1.2 - 40 - tt * 60 * d2.v) % (W + 40); if (rx < 0) { rx += W + 40; } var ry = ((d2.y + tt * d2.v * 1.4) % 1) * H; ctx.moveTo(rx, ry); ctx.lineTo(rx + 3, ry + d2.l); }
        ctx.stroke();
        for (wi2 = 0; wi2 < 46; wi2++) { d2 = wxP[wi2]; var gx = d2.x * W, gy = (d2.y * H + (tt * 6 * d2.v) % (H * .1)) % H, gr = 1.5 + d2.r * 1.6; var dg = ctx.createRadialGradient(gx - gr * .3, gy - gr * .3, .2, gx, gy, gr); dg.addColorStop(0, 'rgba(255,255,255,.55)'); dg.addColorStop(1, 'rgba(160,190,220,.12)'); ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(gx, gy, gr, gr * 1.25, 0, 0, 6.3); ctx.fill(); }
      } else if (S.wx === 'cold') {
        for (wi2 = 0; wi2 < wxP.length; wi2++) { d2 = wxP[wi2]; var fx2 = ((d2.x + Math.sin(tt * .8 * d2.v + d2.p) * .03) % 1) * W, fy2 = ((d2.y + tt * .12 * d2.v) % 1) * H; ctx.fillStyle = 'rgba(255,255,255,' + (.55 + d2.r * .15) + ')'; ctx.beginPath(); ctx.arc(fx2, fy2, d2.r, 0, 6.3); ctx.fill(); }
        var fr = ctx.createRadialGradient(W / 2, H * .55, H * .35, W / 2, H * .55, H * .95); fr.addColorStop(0, 'rgba(225,238,252,0)'); fr.addColorStop(1, 'rgba(225,238,252,.7)'); ctx.fillStyle = fr; ctx.fillRect(-4, -4, W + 8, H + 8);
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); for (wi2 = 0; wi2 < 26; wi2++) { d2 = wxP[wi2]; var ex = d2.x < .5 ? 0 : W, ey = d2.y * H, dir = ex ? -1 : 1, len = 14 + d2.l * 3; ctx.moveTo(ex, ey); ctx.lineTo(ex + dir * len, ey + (d2.p - 3) * 4); ctx.moveTo(ex + dir * len * .5, ey + (d2.p - 3) * 2); ctx.lineTo(ex + dir * len * .8, ey + (d2.p - 3) * 2 - 8); } ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        for (wi2 = 0; wi2 < 7; wi2++) { d2 = wxP[wi2]; var wxp = ((d2.x * W * 1.4 - tt * (50 + d2.v * 40)) % (W + 240) + W + 240) % (W + 240) - 120, wyp = hy * (.12 + d2.y * .6); ctx.beginPath(); ctx.ellipse(wxp, wyp, 60 + d2.l * 4, 4 + d2.r, 0, 0, 6.3); ctx.fill(); }
        var px = W * .8, py = hy + 6, fl = Math.sin(tt * 7) * 3; ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 34); ctx.stroke();
        for (wi2 = 0; wi2 < 5; wi2++) { ctx.fillStyle = wi2 % 2 ? '#fff' : '#ee7a22'; ctx.beginPath(); ctx.moveTo(px - wi2 * 7, py - 34 + wi2 * .8 + (wi2 ? fl * wi2 * .35 : 0)); ctx.lineTo(px - wi2 * 7 - 7, py - 34 + (wi2 + 1) * .8 + fl * (wi2 + 1) * .35); ctx.lineTo(px - wi2 * 7 - 7, py - 28 + (wi2 + 1) * .5 + fl * (wi2 + 1) * .35); ctx.lineTo(px - wi2 * 7, py - 28 + wi2 * .5 + (wi2 ? fl * wi2 * .35 : 0)); ctx.fill(); }
      }
      if (S.fog > .01) {
        var fa = S.fog, fgc;
        if (S.fogT === 'ice') { fgc = ctx.createRadialGradient(W / 2, H * .5, H * .15, W / 2, H * .5, H * .85); fgc.addColorStop(0, 'rgba(225,240,255,' + (fa * .22) + ')'); fgc.addColorStop(1, 'rgba(235,245,255,' + (fa * .95) + ')'); ctx.fillStyle = fgc; }
        else { ctx.fillStyle = 'rgba(190,205,220,' + (fa * .5) + ')'; }
        ctx.fillRect(-4, -4, W + 8, H + 8);
        if (S.fogT !== 'ice') { for (var fi = 0; fi < 34; fi++) { var dd = wxP[fi % wxP.length], fr2 = 5 + dd.r * 5; var fg2 = ctx.createRadialGradient(dd.x * W - fr2 * .3, dd.y * H - fr2 * .3, 1, dd.x * W, dd.y * H, fr2); fg2.addColorStop(0, 'rgba(255,255,255,' + (fa * .6) + ')'); fg2.addColorStop(1, 'rgba(150,180,210,' + (fa * .15) + ')'); ctx.fillStyle = fg2; ctx.beginPath(); ctx.arc(dd.x * W, dd.y * H, fr2, 0, 6.3); ctx.fill(); } }
      }
      ctx.restore();
      /* cockpit frame */
      ctx.fillStyle = '#0b0c0e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * .09, 0); ctx.lineTo(W * .02, H); ctx.lineTo(0, H); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * .91, 0); ctx.lineTo(W * .98, H); ctx.lineTo(W, H); ctx.fill();
      var tg = ctx.createLinearGradient(0, 0, 0, H * .12); tg.addColorStop(0, '#0b0c0e'); tg.addColorStop(1, 'rgba(11,12,14,0)'); ctx.fillStyle = tg; ctx.fillRect(0, 0, W, H * .12);
      ctx.fillStyle = '#0b0c0e'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H * .93); ctx.quadraticCurveTo(cx, H * .86, W, H * .93); ctx.lineTo(W, H); ctx.fill();
    }

    /* ---------- the flight: cruise, approach, landing, taxi ---------- */
    function pad(n, w) { return ('        ' + Math.round(n)).slice(-w); }
    function bar(v) { var n = 13, i = Math.round((clamp(v, -1, 1) + 1) / 2 * (n - 1)), t = '', q; for (q = 0; q < n; q++) { t += q === i ? '\u25cf' : (q === (n - 1) / 2 ? '|' : '\u00b7'); } return '\u25c0' + t + '\u25b6'; }
    function nxt(g) { [ctl, ctl2].forEach(function (c) { c.querySelectorAll('.tg-grp').forEach(function (x) { x.classList.toggle('next', x === g); }); }); if (g && g.scrollIntoView) { try { g.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) { } } }
    function setPhaseUI() {
      var fl = !!S.ph, cr = S.ph === 'cruise';
      [gB, gFu, gBe, gE, gR].forEach(function (g) { g.style.display = fl ? 'none' : ''; });
      ctl2.style.display = fl ? '' : 'none';
      [gAlt, gSeat, gWip, gIce].forEach(function (g) { g.style.display = cr ? '' : 'none'; });
      gBr.firstChild.textContent = fl ? 'BRAKES' : 'PARK BRAKE';
      gT.style.display = (S.ph === 'won' || S.ph === 'lost') ? 'none' : '';
    }
    function showEnd(ok, txt) {
      var d = el('div', 'tg-end' + (ok ? '' : ' bad'), '<h3>' + (ok ? 'Welcome to ' + S.dest + '!' : 'Flight over') + '</h3><div>' + txt + '</div>');
      var r = el('div', 'tg-row'), a = el('button', 'tg-b tg-big', 'Fly again'), b = el('button', 'tg-b', 'Return to the desk'); a.type = 'button'; b.type = 'button'; r.appendChild(a); r.appendChild(b); if (window.Learn) { var rc = Learn.recap('flight'); if (rc) { d.insertAdjacentHTML('beforeend', rc); } } d.appendChild(r); view.appendChild(d); a.focus();
      a.addEventListener('click', function () { S.done = 1; var oc = opts.onClose; opts.onClose = null; close(); open({ intro: false, onClose: oc, host: opts.host, back: opts.back }); });
      b.addEventListener('click', function () { returnDesk(); });
      msg.style.display = 'none';
    }
    function lose(m) { S.ph = 'lost'; setPhaseUI(); nxt(null); showEnd(false, m + ' Want to try again?'); }
    function win() { S.ph = 'won'; setPhaseUI(); nxt(null); showEnd(true, 'You landed and parked at the gate. Hull ' + Math.round(S.hl) + '%. The passengers are applauding.'); }
    function hit(n, m) {
      if (S.ph === 'won' || S.ph === 'lost') { return; }
      S.hl = Math.max(0, S.hl - n); ov.classList.remove('tg-hit'); void ov.offsetWidth; ov.classList.add('tg-hit');
      if (S.hl <= 0) { lose(m); } else { say(m + ' Hull ' + Math.round(S.hl) + '%.', true, 'Co-pilot'); }
    }
    function startCruise() {
      if (S.cr) { return; } S.cr = 1;
      white.style.transition = 'opacity .5s'; white.style.opacity = 1;
      setTimeout(function () {
        if (S.done) { return; }
        S.ph = 'cruise'; S.alt = 10000; S.altOff = 0; S.pitch = 0; S.vs = 0; S.ct = 0; S.p = 0; setPhaseUI(); nxt(gSteer);
        white.style.transition = 'opacity 1.2s'; white.style.opacity = 0;
        say('Level at 10,000 feet. Fly a steady course to ' + S.dest + '. Hold the line and your altitude, and watch for trouble.', false, 'Co-pilot');
      }, 550);
    }
    function phaseToggle(b, id, want) {
      if (id === 'brake') { if (S.ph === 'rollout' || S.ph === 'taxi') { S.brake = want ? 1 : 0; pressed(b, want); } else { say('Brakes are only for the ground.', true, 'Co-pilot'); } return; }
      if (id === 'gear') { if (S.ph === 'descent' || S.ph === 'final') { S.gear = want ? 1 : 0; pressed(b, want); } else { say(S.ph === 'cruise' ? 'Keep the gear up until the approach.' : 'Gear is not needed now.', true, 'Co-pilot'); } return; }
      if (id === 'seat') { S.seat = want ? 1 : 0; pressed(b, want); if (want) { say('Seatbelt sign is ON.', false, 'Co-pilot'); } return; }
      if (id === 'wip') { S.wip = want ? 1 : 0; pressed(b, want); return; }
      if (id === 'ice') { S.ice = want ? 1 : 0; pressed(b, want); return; }
    }
    function spawn(t) { S.obs.push({ t: t, b: S.p + (Math.random() - .5) * (t === 'storm' ? .3 : .2), s: 0, T: t === 'storm' ? 8 : 6.5, w: t === 'storm' ? .5 : .24 }); }
    function fireEv(k) {
      if (k === 'turb') { S.seatNeed = 1; S.seatDL = S.ct + 4.5; say('Turbulence ahead in a few seconds. Switch the SEATBELT SIGN on.', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'turb'); nxt(gSeat); }
      else if (k === 'birds') { spawn('bird'); say('BIRDS ahead! Steer clear of the flock.', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'birds'); nxt(gSteer); }
      else if (k === 'storm') { spawn('storm'); say('Thunderstorm cell dead ahead. Steer around it!', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'storm'); nxt(gSteer); }
      else if (k === 'wx') {
        if (WX.k === 'rain') { S.fogT = 'rain'; S.wxEv = { k: 'rain', chk: S.ct + 6, end: S.ct + 10 }; say('Heavy rain is blinding the windshield. Switch the WIPERS on.', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'rain'); nxt(gWip); }
        else if (WX.k === 'cold') { S.fogT = 'ice'; S.wxEv = { k: 'ice', chk: S.ct + 6, end: S.ct + 10 }; say('Ice is forming on the windshield and wings. Switch ANTI-ICE on.', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'ice'); nxt(gIce); }
        else { S.gust = 1; S.gustDir = Math.random() < .5 ? -1 : 1; S.wxEv = { k: 'gust', end: S.ct + 8 }; say('Strong crosswind gusts. Counter with STEER and hold your course.', true, 'Co-pilot'); window.Learn && Learn.note(ov, 'gust'); nxt(gSteer); }
      }
    }
    function hudTxt() {
      var l = 'SPD ' + pad(S.speed, 3) + ' KT\nALT ' + pad(S.alt, 5) + ' FT\nWX ' + WX.n;
      if (S.ph === 'descent' && S.ds >= 4) { l += '\nLINE ' + bar(S.p / .5); }
      if (S.ph === 'cruise' || S.ph === 'descent') { l += '\nTO ' + S.dest.toUpperCase() + ' ' + Math.max(0, Math.round(S.nm * (1 - clamp(S.ct / CT, 0, 1)))) + ' NM'; }
      if (S.ph === 'cruise') { l += '\nCRS ' + bar(S.p / .9) + '\nALT ' + bar(S.altOff / 400); }
      else if (S.ph === 'final') { l += '\nFINAL  SPEED 115-165\nLINE ' + bar(S.p / .5); }
      else if (S.ph === 'rollout') { l += '\nROLLOUT'; }
      else if (S.ph === 'taxi') { l += '\nGATE ' + Math.max(0, Math.round(S.G)) + ' M\nLINE ' + bar(S.p / .8); }
      else if (!S.ph) { l += '\n' + (S.air ? 'V/S +' + (Math.round(S.vs * 6) * 10) + ' FPM' : (S.eng ? 'ON RUNWAY' : 'COLD AND DARK')); }
      if (S.ph) { l += '\nHULL ' + Math.round(S.hl) + '%'; }
      return l;
    }
    function ui() {
      var set = function (n, v, max) { nds[n].setAttribute('transform', 'rotate(' + (-135 + 270 * clamp(v / max, 0, 1)).toFixed(1) + ' 50 50)'); };
      set('spd', S.speed, 200); set('alt', S.alt, 10000); set('rpm', S.rpm * 100, 100);
      hud.textContent = hudTxt();
      var f = S.ph === 'cruise' ? .35 + .45 * clamp(S.ct / CT, 0, 1) : S.ph === 'descent' ? .8 : S.ph === 'final' ? .8 + .12 * clamp(S.fT / 20, 0, 1) : S.ph === 'rollout' ? .94 : S.ph === 'taxi' ? .97 : (S.ph === 'won' ? 1 : .35);
      prog.firstChild.style.width = (f * 100) + '%';
    }
    function phaseTick(dt) {
      var ph = S.ph, i;
      if (ph === 'won' || ph === 'lost') { S.speed = Math.max(0, S.speed - 20 * dt); S.rpm += ((ph === 'won' ? 0 : S.rpm) - S.rpm) * Math.min(1, dt); ui(); return; }
      S.rpm += ((S.eng ? (.25 + .75 * S.thr) : 0) - S.rpm) * Math.min(1, dt * 1.6);
      if (ph === 'cruise' || ph === 'descent' || ph === 'final') { S.speed += (60 + S.thr * 170 - S.speed) * Math.min(1, dt * .6); }
      else if (ph === 'rollout') { S.speed = Math.max(0, S.speed - ((S.thr <= .1 && S.brake) ? 30 : 5) * dt); }
      else if (ph === 'taxi') { if (S.brake) { S.speed = Math.max(0, S.speed - 45 * dt); } else { S.speed += (S.thr * 28 - S.speed) * Math.min(1, dt * .9); } }
      S.dist += S.speed * dt * (ph === 'taxi' ? 6 : 14);
      var dr = (S.wx === 'wind' ? .07 : .025) * Math.sin(S.t * .45) + (S.gust ? Math.sin(S.t * 1.7) * .35 + .18 * S.gustDir : 0) + S.turb * (Math.sin(S.t * 5.3) * .4 + Math.sin(S.t * 1.1) * .6);
      if (ph === 'taxi' || ph === 'rollout') { dr *= .4; }
      S.pv += (S.steer * .55 - S.pv) * Math.min(1, dt * 2.2);
      S.p = clamp(S.p + (S.pv + dr) * dt, -1.3, 1.3);
      S.bank = -(S.pv * 14) - dr * 6;
      if (ph === 'cruise') {
        S.ct += dt;
        S.altOff += (S.pit * 160 + Math.sin(S.t * .7) * 22 + S.turb * (Math.sin(S.t * 1.3) + Math.sin(S.t * 2.9) * .7) * 220) * dt;
        S.alt = 10000 + S.altOff; S.pitch += (S.pit * 4 - S.pitch) * Math.min(1, dt * 2);
        EV.forEach(function (e) { if (!e.f && S.ct >= e.t) { e.f = 1; fireEv(e.k); } });
        if (S.seatNeed && S.ct >= S.seatDL) { S.seatNeed = 0; if (!S.seat) { hit(12, 'The seatbelt sign was off. Passengers were thrown about.'); } S.turb = 1; S.turbEnd = S.ct + 7; }
        if (S.turbEnd && S.ct >= S.turbEnd) { S.turb = 0; S.turbEnd = 0; S.seat = 0; pressed(swSeat, false); say('Smooth air again. Back on your course.', false, 'Co-pilot'); nxt(gSteer); }
        if (S.wxEv) {
          var e = S.wxEv;
          if (e.k === 'gust') { if (S.ct >= e.end) { S.gust = 0; S.wxEv = null; say('Gusts easing. Hold the line.', false, 'Co-pilot'); nxt(gSteer); } }
          else {
            var prot = e.k === 'rain' ? S.wip : S.ice; S.fog += ((prot ? 0 : 1) - S.fog) * Math.min(1, dt * (prot ? 3 : .5));
            if (!e.c && S.ct >= e.chk) { e.c = 1; if (!prot) { hit(10, e.k === 'rain' ? 'Rain blinded the windshield.' : 'Ice built up on the wings.'); } }
            if (S.ct >= e.end) { S.wxEv = null; S.wip = 0; S.ice = 0; pressed(swWip, false); pressed(swIce, false); say('Clear of the weather. Hold the line.', false, 'Co-pilot'); nxt(gSteer); }
          }
        } else if (S.fog > 0) { S.fog = Math.max(0, S.fog - dt * .8); }
        for (i = S.obs.length - 1; i >= 0; i--) {
          var o = S.obs[i]; o.s += dt / o.T;
          if (o.s >= 1) {
            S.obs.splice(i, 1);
            if (Math.abs(o.b - S.p) < o.w) { hit(o.t === 'storm' ? 25 : 22, o.t === 'storm' ? 'Flew into the storm cell!' : 'Bird strike!'); if (o.t === 'storm' && S.ph === 'cruise') { S.turb = 1; S.turbEnd = S.ct + 2.5; } }
            else { say(o.t === 'storm' ? 'Clear of the storm. Back to the line.' : 'Clear of the birds. Back to the line.', false, 'Co-pilot'); }
          }
        }
        if (S.ph === 'cruise') {
          var outB = Math.abs(S.p) > .85 || Math.abs(S.altOff) > 380; S.out = outB ? S.out + dt : Math.max(0, S.out - dt * 2);
          if (S.out > 3.5) { S.out = 0; hit(8, 'Off course. Get back on the line.'); }
          if (S.ct >= CT && !S.obs.length && !S.turb && !S.wxEv && !S.seatNeed) { S.ph = 'descent'; S.altOff = 0; setPhaseUI(); say('Top of descent. Pull the THROTTLE back to about 40%.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'desc'); nxt(gT); }
        }
      } else if (ph === 'descent') {
        S.alt = Math.max(3000, S.alt - 650 * dt); S.pitch += (-3 - S.pitch) * Math.min(1, dt * 1.5);
        if (S.ds === 0 && S.thr <= .5) { S.ds = 1; say('Flaps 10, please.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'flaps'); nxt(gF); }
        else if (S.ds === 1 && S.flaps === 10) { S.ds = 2; say('Landing gear DOWN.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'gear'); nxt(swGear.parentNode); }
        else if (S.ds === 2 && S.gear) { S.ds = 3; say('Flaps 20.', false, 'Co-pilot'); nxt(gF); }
        else if (S.ds === 3 && S.flaps === 20) { S.ds = 4; say('Gear down, flaps set. Steer to centre the LINE marker and line up with the runway.', false, 'Co-pilot'); nxt(gSteer); }
        else if (S.ds === 4) { S.al = (Math.abs(S.p) < .2 && S.alt <= 3000) ? (S.al || 0) + dt : 0; if (S.al > 1.2) { S.ph = 'final'; S.fT = 0; say('Established on final. Hold the centerline and keep speed between 115 and 165 knots.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'final'); nxt(gT); } }
      } else if (ph === 'final') {
        S.fT += dt; S.alt = Math.max(0, S.alt - 150 * dt); S.pitch += (-2.5 - S.pitch) * Math.min(1, dt * 1.5);
        var bad = S.speed > 168 ? 'Too fast. Reduce the throttle.' : (S.speed < 115 ? 'Too slow. Add throttle.' : '');
        if (bad) { S.bd = (S.bd || 0) + dt; if (S.bd > 3) { S.bd = 0; say(bad, true, 'Co-pilot'); } } else { S.bd = Math.max(0, (S.bd || 0) - dt); }
        if (!S.gear && S.alt < 600 && !S.gw) { S.gw = 1; say('Gear! Landing gear DOWN now.', true, 'Co-pilot'); nxt(swGear.parentNode); }
        if (S.alt <= 0) {
          var why = Math.abs(S.p) > .35 ? 'off the centerline' : !S.gear ? 'gear still up' : S.flaps !== 20 ? 'flaps not at 20' : S.speed > 175 ? 'too fast' : S.speed < 105 ? 'too slow' : '';
          if (why) { hit(12, 'Missed approach (' + why + '). Going around.'); if (S.ph === 'final') { S.alt = 2400; S.fT = 0; S.gw = 0; window.Learn && Learn.note(ov, 'around'); } }
          else { S.ph = 'rollout'; S.air = 0; S.pitch = 0; S.vs = 0; setPhaseUI(); say('Touchdown! Pull the THROTTLE to idle, then apply the BRAKES.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'land'); nxt(gT); }
        }
      } else if (ph === 'rollout') {
        if (S.thr <= .1 && !S.brake && !S.rb) { S.rb = 1; nxt(gBr); } else if (S.thr > .1) { S.rb = 0; }
        if (S.speed < 20 && S.thr <= .1 && S.brake) { S.ph = 'taxi'; S.G = 900; S.gm = 0; say('Release the BRAKES and ease the throttle up to taxi. Follow the yellow line to the gate.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'taxi'); nxt(gBr); }
      } else if (ph === 'taxi') {
        S.G -= S.speed * dt * 3.2;
        if (S.G < -22) { S.G = 70; S.speed = 0; hit(8, 'Overshot the gate. Ground crew pushes you back.'); }
        if (S.G <= 90 && !S.gm) { S.gm = 1; say('Gate ahead. Slow down and stop in the yellow box, then set the BRAKES and throttle to idle.', false, 'Co-pilot'); }
        if (S.ph === 'taxi' && S.G <= 22 && S.speed < 1.2 && S.brake && S.thr <= .1) {
          if (Math.abs(S.p) < .6) { win(); } else if (!S.tw || S.t - S.tw > 4) { S.tw = S.t; say('Almost there. Steer onto the yellow line.', true, 'Co-pilot'); }
        }
      }
      ui();
    }
    function drawIsland(cx, hy) {
      var pr = clamp(S.ct / CT, 0, 1), w = W * (.05 + .2 * pr), x = cx - S.p * W * .45, ig = ctx.createLinearGradient(0, hy - w * .2, 0, hy);
      ig.addColorStop(0, '#6aa85f'); ig.addColorStop(1, '#2f6b3a'); ctx.fillStyle = ig; ctx.beginPath(); ctx.ellipse(x, hy, w, w * .13, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#eadcaa'; ctx.fillRect(x - w * .96, hy - 1.5, w * 1.92, 3);
      ctx.strokeStyle = '#2c5a2f'; ctx.lineWidth = Math.max(1, w * .02); ctx.beginPath(); for (var q = -1; q <= 1; q++) { var px = x + q * w * .45; ctx.moveTo(px, hy - w * .08); ctx.lineTo(px, hy - w * .2); ctx.moveTo(px - w * .06, hy - w * .17); ctx.lineTo(px, hy - w * .2); ctx.lineTo(px + w * .06, hy - w * .17); } ctx.stroke();
    }
    function drawSky(cx, hy) {
      clouds.forEach(function (c, i) {
        var s = (S.t * .04 + i * .1371) % 1, x = cx + c.x * W * s * 1.6 - S.p * W * .3 * s, y = hy - hy * .9 * ((c.y + 1) / 2) * s - 4, r = s * H * .2 * c.s + 1;
        var cg = ctx.createRadialGradient(x, y, 0, x, y, r); cg.addColorStop(0, 'rgba(255,255,255,' + (.6 * Math.min(1, s * 3)) + ')'); cg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = cg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
    function drawObs(cx, hy) {
      S.obs.forEach(function (o) {
        var s = clamp(o.s, 0, 1.1), x = cx + (o.b - S.p) * W * .6 * s, y = hy + H * .3 * s * s, r = s * H * (o.t === 'storm' ? .5 : .16), q;
        if (o.t === 'storm') {
          for (q = 0; q < 5; q++) { var bx = x + (q - 2) * r * .5, by = y - r * .2 + Math.sin(q * 2.1) * r * .15, g = ctx.createRadialGradient(bx, by, 0, bx, by, r * .7); g.addColorStop(0, 'rgba(38,42,54,.95)'); g.addColorStop(1, 'rgba(60,66,80,0)'); ctx.fillStyle = g; ctx.fillRect(bx - r, by - r, r * 2, r * 2); }
          if (Math.sin(S.t * 9 + o.b * 7) > .9) { ctx.strokeStyle = 'rgba(255,255,230,.95)'; ctx.lineWidth = 1 + s * 2; ctx.beginPath(); ctx.moveTo(x, y - r * .3); ctx.lineTo(x - r * .1, y); ctx.lineTo(x + r * .06, y + r * .1); ctx.lineTo(x - r * .05, y + r * .4); ctx.stroke(); }
        } else {
          ctx.strokeStyle = '#17181c'; ctx.lineWidth = 1 + s * 3; ctx.lineCap = 'round';
          var off = [[0, 0], [-1.4, .6], [1.4, .6], [-2.6, 1.3], [2.6, 1.3], [-.6, 1.6], [.8, 2]];
          off.forEach(function (d, i) { var bx = x + d[0] * r * .45, by = y + d[1] * r * .22, fl = Math.sin(S.t * 12 + i) * r * .1; ctx.beginPath(); ctx.moveTo(bx - r * .14, by + fl); ctx.lineTo(bx, by); ctx.lineTo(bx + r * .14, by + fl); ctx.stroke(); });
        }
      });
    }
    function drawTaxi(cx, hy) {
      var kk = 1 / (1 + Math.max(S.G, -20) / 150), bw = W * (.25 + .7 * kk), bh = H * (.04 + .22 * kk), tx = cx - S.p * W * .2 * kk, bx = tx - bw / 2, q;
      var tg = ctx.createLinearGradient(0, hy - bh, 0, hy); tg.addColorStop(0, '#dfe4ea'); tg.addColorStop(1, '#a9b2bd'); ctx.fillStyle = tg; ctx.fillRect(bx, hy - bh, bw, bh);
      ctx.fillStyle = 'rgba(60,100,140,.75)'; for (q = 0; q < 8; q++) { ctx.fillRect(bx + bw * (.05 + q * .115), hy - bh * .85, bw * .09, bh * .4); }
      ctx.fillStyle = '#b8402f'; ctx.fillRect(tx - bw * .05, hy - bh * .4, bw * .1, bh * .4);
      var bxx = cx - S.p * W * .9; ctx.save(); ctx.setLineDash([16, 12]); ctx.lineDashOffset = -(S.dist * .5) % 28; ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(tx, hy); ctx.lineTo(bxx, H); ctx.stroke(); ctx.restore();
      function yg(g) { return hy + (H - hy) / (1 + g / 90); }
      var y1 = yg(S.G + 22), y2 = yg(Math.max(S.G - 22, -30)), t1 = (y1 - hy) / (H - hy), t2 = (y2 - hy) / (H - hy), x1 = tx + (bxx - tx) * t1, x2 = tx + (bxx - tx) * t2, w1 = W * (.04 + .22 * t1), w2 = W * (.04 + .22 * t2);
      ctx.fillStyle = 'rgba(242,194,48,.2)'; ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1 - w1, y1); ctx.lineTo(x1 + w1, y1); ctx.lineTo(x2 + w2, y2); ctx.lineTo(x2 - w2, y2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    /* ---------- loop ---------- */
    var last = 0, raf = 0;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(.05, last ? (ts - last) / 1000 : .016); last = ts; S.t += dt;
      if (S.ph) { phaseTick(dt); draw(); return; }
      /* engines */
      var rpmT = S.eng ? (.25 + .75 * S.thr) : 0; S.rpm += (rpmT - S.rpm) * Math.min(1, dt * (WX.k === 'cold' ? 1.0 : 1.6));
      if (S.eng && !S.brake && S.thr > 0) { S.speed += (20 * WX.acc * S.thr * (S.rpm > .5 ? 1 : .3) - .065 * S.speed) * dt; }
      if (S.speed > 0 && !S.eng) { S.speed = Math.max(0, S.speed - 8 * dt); }
      S.speed = clamp(S.speed, 0, S.air ? 260 : 175);
      S.dist += S.speed * dt * 18 / (1 + S.alt / 700);
      if (!called80 && S.speed >= 80 && cur() === 'rotate') { called80 = true; say('Eighty knots. Checked. Keep watching airspeed.', false, 'Co-pilot'); }
      if (cur() === 'rotate' && S.speed >= 135 && !bRot.classList.contains('pulse')) { bRot.classList.add('pulse'); say('Rotate! Pull the YOKE back now.', false, 'Co-pilot'); }
      /* flight */
      if (S.air) {
        var cap = S.si >= STEPS.length - 1 ? 1e5 : 1400, rate = S.si >= STEPS.length - 1 ? 850 : 95;
        S.vs += (rate - S.vs) * Math.min(1, dt * 2); S.alt = Math.min(cap, S.alt + S.vs * dt);
        S.pitch += ((S.si >= STEPS.length - 1 ? 8 : 11) - S.pitch) * Math.min(1, dt * 1.5);
        if (cur() === 'gear' && S.alt > 40 && !S.gearAsk) { S.gearAsk = 1; say('Positive rate! Retract the LANDING GEAR.', false, 'Co-pilot'); }
        if (cur() === 'flaps0' && S.alt < 700) { /* wait */ }
        if (cur() === 'flaps0' && S.alt >= 700 && !S.flapAsk) { S.flapAsk = 1; say('Passing 700 feet. Set flaps UP.', false, 'Co-pilot'); }
        if (S.alt >= 10000 && !S.cr) { startCruise(); } if (S.cr) { S.alt = Math.min(S.alt, 10000); }
      }
      /* UI */
      var set = function (n, v, max) { nds[n].setAttribute('transform', 'rotate(' + (-135 + 270 * clamp(v / max, 0, 1)).toFixed(1) + ' 50 50)'); };
      set('spd', S.speed, 200); set('alt', S.alt, 10000); set('rpm', S.rpm * 100, 100);
      hud.textContent = 'SPD ' + ('   ' + Math.round(S.speed)).slice(-3) + ' KT\nALT ' + ('     ' + Math.round(S.alt)).slice(-5) + ' FT\n' + 'WX ' + WX.n + '\n' + (S.air ? 'V/S +' + (Math.round(S.vs * 6) * 10) + ' FPM' : (S.eng ? 'ON RUNWAY' : 'COLD AND DARK'));
      if (S.si === STEPS.length - 1 && !S.air) { /* safety */ }
      draw();
    }
    if (opts.startAt === 'descent') { S.si = STEPS.length; S.eng = 1; S.thr = 1; S.speed = 230; S.air = 1; S.alt = 10000; S.cr = 1; S.ph = 'descent'; S.ct = CT; S.gear = 0; pressed(swGear, false); pressed(swBrake, false); S.brake = 0; thr.value = 100; setPhaseUI(); setTimeout(function () { say('Top of descent. Pull the THROTTLE back to about 40%.', false, 'Co-pilot'); window.Learn && Learn.note(ov, 'desc'); }, 4500); }
    refresh(); say(WX.t, false, 'Weather today: ' + WX.n); setTimeout(function () { if (S.si === 0 && !S.done) { hint(); } }, 4200); raf = requestAnimationFrame(tick);
    S.close = close;
  }

  var FRONT = '<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M2 32 Q60 18 118 32 Q60 40 2 32Z" fill="#fff" stroke="#1b1f33" stroke-width="1.6"/><rect x="56" y="6" width="8" height="22" rx="3" fill="#e9eef5" stroke="#1b1f33" stroke-width="1.4"/><ellipse cx="60" cy="36" rx="13" ry="14" fill="#fff" stroke="#1b1f33" stroke-width="1.6"/><path d="M50 30 Q60 24 70 30 L68 34 Q60 30 52 34Z" fill="#7aa7d6" stroke="#1b1f33" stroke-width="1.2"/><circle cx="34" cy="38" r="9" fill="#cfd6e0" stroke="#1b1f33" stroke-width="1.6"/><circle cx="34" cy="38" r="5.5" fill="#1b1f33"/><circle cx="86" cy="38" r="9" fill="#cfd6e0" stroke="#1b1f33" stroke-width="1.6"/><circle cx="86" cy="38" r="5.5" fill="#1b1f33"/></svg>';
  /* the toy jet on the Flight info desk: its engine is clicked, the jet takes off at the viewer and dissolves into the game */
  function launch(planeEl, opts) {
    opts = opts || {};
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    var svg = planeEl && planeEl.ownerSVGElement;
    if (calm || !Element.prototype.animate || !svg) { go({ back: '#flights' }); return; }
    if (!document.getElementById('tg-css')) { var st = el('style'); st.id = 'tg-css'; st.textContent = CSS + ICSS; document.head.appendChild(st); }
    var sr = svg.getBoundingClientRect(), pr = planeEl.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    var cx = pr.left + pr.width / 2 - sr.left, cy = pr.top + pr.height / 2 - sr.top;
    /* clone of the very plane on the desk, in its own overlay so it can fly out of the desk and at the viewer */
    var ov2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ov2.setAttribute('viewBox', svg.getAttribute('viewBox')); ov2.setAttribute('aria-hidden', 'true');
    ov2.style.cssText = 'position:fixed;left:' + sr.left + 'px;top:' + sr.top + 'px;width:' + sr.width + 'px;height:' + sr.height + 'px;overflow:visible;z-index:10070;pointer-events:none;transform-origin:' + cx + 'px ' + cy + 'px;will-change:transform,opacity';
    var cl = planeEl.cloneNode(true); cl.classList.remove('zoom1', 'zoom2'); cl.removeAttribute('tabindex'); ov2.appendChild(cl); document.body.appendChild(ov2);
    planeEl.style.visibility = 'hidden';
    var fx = W - (sr.left + cx) + 260;
    var gst = document.getElementById('tg-fly-css'); if (!gst) { gst = el('style'); gst.id = 'tg-fly-css'; gst.textContent = '.tg-flyov .gust{opacity:1!important}.tg-flyov .gust path{animation:tgg .22s linear infinite}@keyframes tgg{from{transform:translateX(0)}to{transform:translateX(12px)}}'; document.head.appendChild(gst); }
    ov2.setAttribute('class', 'tg-flyov');
    /* the plane swings round, nose to the right, and flies straight off the screen with the wind streaming behind its turbines */
    ov2.animate([
      { transform: 'translate(0,0) rotate(0deg)', offset: 0 },
      { transform: 'translate(6px,-2px) rotate(180deg)', offset: .2 },
      { transform: 'translate(' + fx * .35 + 'px,-6px) rotate(180deg)', offset: .5 },
      { transform: 'translate(' + fx + 'px,-14px) rotate(180deg)', offset: 1 }
    ], { duration: 1700, fill: 'forwards', easing: 'cubic-bezier(.5,0,.8,.6)' });
    setTimeout(function () { planeEl.style.visibility = ''; go({ back: '#flights' }); }, 1600);
    setTimeout(function () { if (ov2.parentNode) { ov2.parentNode.removeChild(ov2); } }, 1900);
  }
  /* the game is played inside the arcade cabinet (#cockpit): go() sets where Return goes, cabMount() starts it in the cabinet screen */
  var NEXT = null;
  function go(o) { NEXT = o || {}; if (location.hash === '#cockpit') { location.hash = ''; } location.hash = '#cockpit'; }
  function cabHTML() { return '<section class="ck" data-ck aria-label="Cockpit flight game" style="position:absolute;inset:0"></section>'; }
  function cabMount(el) { var h = el.querySelector('[data-ck]'); if (!h) { return; } var n = NEXT || {}; NEXT = null; open({ intro: false, host: h, back: n.back || '#games' }); }
  (root.EXTRA_GAMES = root.EXTRA_GAMES || []).push({ title: 'Cockpit Flight', route: 'cockpit', icon: '<svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 2l2 7 8 4v2l-8-1.5-.5 5.5 2.5 2v1L12 21l-4 1v-1l2.5-2-.5-5.5L2 15v-2l8-4z"/></svg>', blurb: 'Run the pre-flight checks, push the throttle, rotate at 140 knots and fly the jet to the next island.' });
  root.TakeoffGame = { open: open, launch: launch, go: go, cabHTML: cabHTML, cabMount: cabMount };
})(window);
