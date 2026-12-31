/* BOOMBOX: a hyper-real boombox that sits on the arcade floor next to the cabinet, drawn in layered CSS with the same noise, bevel and glow language as the cabinet
   (black textured plastic, chrome handle and bezels, concentric woofer rings, cassette window with spinning reels, LCD, LED meter, glossy keys).
   It plays three short original chiptune loops made live with the Web Audio API (nothing is downloaded). Sound starts only when you press Play.
   window.Boombox = { html(), mount(el), stop() } */
(function (root) {
  'use strict';
  var NOISE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  var CSS = [
    '.bx{position:relative;flex:1 1 430px;min-width:0;max-width:620px;user-select:none;-webkit-user-select:none;--lv:0;filter:drop-shadow(0 18px 14px rgba(0,0,0,.45))}',
    '.bx-h{position:relative;height:40px;margin:0 16% -8px;border-radius:30px 30px 0 0;background:linear-gradient(180deg,#f4f6fb 0,#9aa0ae 30%,#5a5f6d 70%,#262932 100%);padding:8px 8px 0;box-shadow:0 -1px 0 #fff,inset 0 2px 0 rgba(255,255,255,.7)}',
    '.bx-h::after{content:"";display:block;height:100%;border-radius:22px 22px 0 0;background:linear-gradient(180deg,#0c0d12,#1b1d26);box-shadow:inset 0 3px 6px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.2)}',
    '.bx-b{position:relative;display:flex;align-items:center;padding:16px 16px 22px;border-radius:18px;background:' + NOISE + ',linear-gradient(180deg,#464a56 0,#262932 7%,#171920 55%,#0a0b10 100%);background-blend-mode:soft-light,normal;box-shadow:0 0 0 2px #05060a,inset 0 2px 0 rgba(255,255,255,.28),inset 0 -10px 16px rgba(0,0,0,.75),inset 3px 0 6px rgba(255,255,255,.06),inset -3px 0 6px rgba(0,0,0,.5)}',
    '.bx-b::before{content:"";position:absolute;left:14px;right:14px;top:6px;height:5px;border-radius:3px;background:linear-gradient(180deg,#e6e9f0,#7d8392 55%,#3b3f4b);box-shadow:0 1px 1px rgba(0,0,0,.7)}',
    '.bx-b::after{content:"";position:absolute;inset:0;border-radius:18px;pointer-events:none;background:linear-gradient(112deg,rgba(255,255,255,.2) 0,rgba(255,255,255,.05) 18%,transparent 38%,transparent 72%,rgba(255,255,255,.07) 100%)}',
    '.bx-s{position:relative;flex:0 0 24%;aspect-ratio:1;border-radius:50%;background:#050508;box-shadow:0 0 0 4px #c2c7d3,0 0 0 6px #4a4e5b,0 0 0 9px #07080c,0 5px 9px 8px rgba(0,0,0,.55),inset 0 8px 14px rgba(0,0,0,.95)}',
    '.bx-s::before{content:"";position:absolute;inset:7%;border-radius:50%;background:radial-gradient(circle,rgba(0,0,0,.9) 0 1.1px,transparent 1.6px) 0 0/7px 7px,repeating-radial-gradient(circle at 50% 50%,#30333d 0 2px,#13141a 2px 5px);opacity:.95}',
    '.bx-s::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(120% 90% at 30% 15%,rgba(255,255,255,.28),transparent 45%),radial-gradient(circle at 50% 50%,transparent 62%,rgba(0,0,0,.55) 100%)}',
    '.bx-c{position:absolute;inset:23%;border-radius:50%;z-index:1;background:radial-gradient(circle at 38% 32%,#4b4f5c 0,#1d1f27 52%,#08080b 100%);box-shadow:inset 0 3px 5px rgba(255,255,255,.18),inset 0 -5px 8px rgba(0,0,0,.8),0 0 0 3px #0a0b0f;transform:scale(calc(1 + var(--lv)*.09));transition:transform .06s linear}',
    '.bx-c::before{content:"";position:absolute;inset:30%;border-radius:50%;background:radial-gradient(circle at 36% 30%,#d9dce6 0,#7a7f8e 40%,#262830 100%);box-shadow:0 2px 3px rgba(0,0,0,.7)}',
    '.bx-m{flex:1;min-width:0;margin:0 14px;display:flex;flex-direction:column;gap:8px}',
    '.bx-plate{align-self:center;font:700 9px/1 "IBM Plex Mono","Courier New",monospace;letter-spacing:.22em;color:#222530;padding:4px 10px;border-radius:3px;background:linear-gradient(180deg,#eef0f5,#9096a4);box-shadow:0 1px 2px rgba(0,0,0,.7),inset 0 1px 0 #fff;text-shadow:0 1px 0 rgba(255,255,255,.6)}',
    '.bx-lcd{position:relative;height:42px;border-radius:5px;background:linear-gradient(180deg,#1f3a22,#112214);box-shadow:inset 0 3px 6px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.22),0 0 0 2px #07080c;font:400 8px/20px "Press Start 2P","Courier New",monospace;color:#8dff9e;text-shadow:0 0 6px rgba(120,255,150,.9);padding:0 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    '.bx-lcd::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),linear-gradient(120deg,rgba(255,255,255,.18),transparent 40%)}',
    '.bx-tun{position:relative;height:22px;border-radius:4px;background:linear-gradient(180deg,#f4e6b8,#caa95a);box-shadow:inset 0 2px 5px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.25),0 0 0 2px #07080c;overflow:hidden}',
    '.bx-tun::before{content:"";position:absolute;left:6px;right:6px;top:4px;height:8px;background:repeating-linear-gradient(90deg,#3a2b0c 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,#3a2b0c 0 1px,transparent 1px 40px);background-size:100% 55%,100% 100%;background-repeat:no-repeat}',
    '.bx-tun i{position:absolute;top:1px;bottom:1px;left:var(--nd,18%);width:2px;background:#e5322d;box-shadow:0 0 5px #ff3a2a;transition:left .6s cubic-bezier(.3,1.3,.5,1)}',
    '.bx-tun::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.4),transparent 40%)}',
    '.bx-ck{position:relative;height:54px;border-radius:6px;background:linear-gradient(180deg,#0a0b10,#1a1c25);box-shadow:inset 0 3px 8px rgba(0,0,0,.95),0 1px 0 rgba(255,255,255,.2),0 0 0 2px #07080c;display:flex;align-items:center;justify-content:center;gap:34px;overflow:hidden}',
    '.bx-ck::before{content:"";position:absolute;left:12%;right:12%;top:50%;height:22px;margin-top:-11px;border-radius:3px;background:linear-gradient(180deg,#e9e2cf,#b9b19a);opacity:.9;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}',
    '.bx-ck::after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.3),rgba(255,255,255,.04) 30%,transparent 60%);pointer-events:none}',
    '.bx-r{position:relative;z-index:1;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle,#15161c 0 3px,transparent 3.5px),conic-gradient(#d8dbe4 0 14%,#444753 14% 28%,#d8dbe4 28% 42%,#444753 42% 56%,#d8dbe4 56% 70%,#444753 70% 84%,#d8dbe4 84% 100%);box-shadow:0 0 0 3px #1b1d26,0 0 0 5px #3a1d10,0 2px 4px rgba(0,0,0,.7)}',
    '.bx.on .bx-r{animation:bxspin 1.4s linear infinite}@keyframes bxspin{to{transform:rotate(360deg)}}',
    '.bx-vu{display:flex;gap:3px;align-items:center;justify-content:center;height:14px}',
    '.bx-vu b{flex:1;height:10px;border-radius:2px;background:#1c2420;box-shadow:inset 0 1px 2px rgba(0,0,0,.9),0 0 0 1px #07080c;transition:background .05s,box-shadow .05s}',
    '.bx-vu b.l{background:#3cff7a;box-shadow:0 0 7px #3cff7a,inset 0 1px 1px rgba(255,255,255,.5)}.bx-vu b.l.y{background:#ffd34a;box-shadow:0 0 7px #ffd34a,inset 0 1px 1px rgba(255,255,255,.5)}.bx-vu b.l.r{background:#ff3b30;box-shadow:0 0 8px #ff3b30,inset 0 1px 1px rgba(255,255,255,.5)}',
    '.bx-k{display:flex;gap:6px;align-items:center}',
    '.bx-kb{flex:1;height:30px;border:0;border-radius:4px;cursor:pointer;font:700 12px/1 "IBM Plex Mono",monospace;color:#e8ebf2;background:linear-gradient(180deg,#5b5f6c 0,#2d2f38 45%,#171820 100%);box-shadow:0 4px 0 #07080c,0 6px 6px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.4);text-shadow:0 1px 0 #000;position:relative;top:0}',
    '.bx-kb:active,.bx-kb.dn{top:3px;box-shadow:0 1px 0 #07080c,inset 0 1px 0 rgba(255,255,255,.3)}.bx-kb:focus-visible{outline:2px solid #ffd34a;outline-offset:2px}',
    '.bx-kb.p{background:linear-gradient(180deg,#58d27a,#1d8a42 50%,#0c4a22);color:#041a0b;text-shadow:0 1px 0 rgba(255,255,255,.4)}.bx.on .bx-kb.p{box-shadow:0 1px 0 #07080c,0 0 12px #3cff7a,inset 0 1px 0 rgba(255,255,255,.4);top:3px}',
    '.bx-kn{flex:none;width:34px;height:34px;border-radius:50%;border:0;cursor:pointer;margin-left:4px;background:radial-gradient(circle at 36% 28%,#fafbff 0,#a4a9b8 28%,#40444f 70%,#12131a 100%);box-shadow:0 0 0 3px #07080c,0 4px 6px rgba(0,0,0,.65),inset 0 -3px 5px rgba(0,0,0,.4);position:relative;transform:rotate(var(--kr,40deg));transition:transform .2s}',
    '.bx-kn::after{content:"";position:absolute;left:50%;top:3px;width:3px;height:11px;margin-left:-1.5px;border-radius:2px;background:#e5322d;box-shadow:0 0 4px #ff3a2a}.bx-kn:focus-visible{outline:2px solid #ffd34a;outline-offset:3px}',
    '.bx-wrap{display:flex;gap:26px;align-items:flex-end;justify-content:center;flex-wrap:wrap;width:100%}',
    '.bx-lcd div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px;position:relative;z-index:1}.bx-lcd div+div{color:#8dff9d;opacity:.85}',
    '.bx-tp{position:absolute;left:12%;right:12%;top:50%;height:22px;margin-top:-11px;border-radius:3px;z-index:0;display:none;align-items:center;justify-content:center;font:700 7px/1 "IBM Plex Mono",monospace;letter-spacing:.08em;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5)}.bx-ck.has .bx-tp{display:flex}.bx-ck.has::before{display:none}',
    '.bx-pre{display:flex;gap:4px;align-items:center}.bx-pre button{flex:1;height:22px;border:0;border-radius:3px;cursor:pointer;font:700 10px/1 "IBM Plex Mono",monospace;color:#e8ebf2;background:linear-gradient(180deg,#4d515e,#22242c);box-shadow:0 2px 0 #07080c,inset 0 1px 0 rgba(255,255,255,.35)}.bx-pre button.on{background:linear-gradient(180deg,#ffe58a,#c8932a);color:#2a1a02;box-shadow:0 0 8px #ffbf3a,0 1px 0 #07080c}.bx-pre button:focus-visible{outline:2px solid #ffd34a}.bx-pre button:disabled{opacity:.45;cursor:default}',
    '.bx-dial{position:relative;flex:none;width:46px;height:46px;margin-left:6px;border-radius:50%;cursor:grab;touch-action:none;background:radial-gradient(circle at 50% 50%,#12131a 0 62%,transparent 63%),conic-gradient(from -135deg,#3cff7a 0,#ffd34a calc(var(--vf,.7)*270deg),#2a2d36 calc(var(--vf,.7)*270deg),#2a2d36 270deg,transparent 270deg);box-shadow:0 0 0 2px #07080c,0 4px 6px rgba(0,0,0,.6)}.bx-dial:active{cursor:grabbing}',
    '.bx-dial i{position:absolute;inset:8px;border-radius:50%;background:radial-gradient(circle at 36% 28%,#fafbff 0,#a4a9b8 28%,#40444f 70%,#12131a 100%);box-shadow:0 3px 5px rgba(0,0,0,.7),inset 0 -3px 5px rgba(0,0,0,.4);transform:rotate(var(--kr,40deg))}.bx-dial i::after{content:"";position:absolute;left:50%;top:2px;width:3px;height:9px;margin-left:-1.5px;border-radius:2px;background:#e5322d;box-shadow:0 0 4px #ff3a2a}.bx-dial:focus-visible{outline:2px solid #ffd34a;outline-offset:3px}',
    '.bx-vl{font:700 7px/1 "IBM Plex Mono",monospace;letter-spacing:.14em;color:#b9bfce;text-align:center;margin-left:6px;display:flex;flex-direction:column;align-items:center;gap:3px}',
    '.bx-row{display:flex;align-items:center;gap:6px}',
    '.bx-ejb{width:100%;min-height:34px;border:0;border-radius:5px;cursor:pointer;font:700 10px/1.2 "IBM Plex Mono",monospace;letter-spacing:.06em;color:#2a1a02;background:linear-gradient(180deg,#ffe58a,#c8932a);box-shadow:0 3px 0 #07080c,0 0 10px rgba(255,191,58,.5),inset 0 1px 0 rgba(255,255,255,.6)}.bx-ejb:hover{filter:brightness(1.08)}.bx-ejb:active{transform:translateY(2px);box-shadow:0 1px 0 #07080c}.bx-ejb:focus-visible{outline:2px solid #fff;outline-offset:2px}.bx-ejb[hidden]{display:none}',
    '.bx-rack{flex:0 1 330px;min-width:0;position:relative;padding:0 0 14px}.bx-rack h3{margin:0 0 6px;font:700 10px/1 "IBM Plex Mono",monospace;letter-spacing:.18em;color:#cfd4e2;text-align:center}.bx-shelf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 10px;padding:12px 12px 16px;border-radius:6px;background:linear-gradient(180deg,#2a2d38,#12131a);box-shadow:0 0 0 2px #07080c,inset 0 2px 0 rgba(255,255,255,.12),0 14px 12px rgba(0,0,0,.45)}',
    '.ct{position:relative;aspect-ratio:1.6;border:0;padding:0;border-radius:7px;cursor:grab;touch-action:none;background:' + NOISE + ',linear-gradient(180deg,#2c2f3a,#0f1016);background-blend-mode:soft-light,normal;box-shadow:0 5px 8px rgba(0,0,0,.65),0 0 0 2px #07080c,inset 0 1px 0 rgba(255,255,255,.3);color:inherit;font:inherit;text-align:left;overflow:hidden}.ct:focus-visible{outline:3px solid #ffd34a;outline-offset:2px}',
    '.ct.out{opacity:.25;filter:grayscale(1)}.ct:active{cursor:grabbing}.ct-l{position:absolute;left:7%;right:7%;top:8%;height:58%;border-radius:4px;background:#f4eedd;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),0 1px 0 rgba(255,255,255,.2);overflow:hidden;color:#2a1b0b}',
    '.ct-b{height:34%;display:flex;align-items:center;justify-content:space-between;padding:0 6%;font:400 clamp(9px,1.5vw,13px)/1 "Special Elite","Courier New",monospace;letter-spacing:.14em}.ct-t{padding:4% 6% 0;font:700 clamp(6px,1vw,9px)/1.25 "IBM Plex Mono",monospace;letter-spacing:.04em}.ct-a{white-space:nowrap;overflow:hidden;padding:2% 6%;font:400 clamp(6px,.9vw,8px)/1 "Special Elite",monospace;opacity:.75}',
    '.ct-s{position:absolute;right:5%;bottom:6%;transform:rotate(-12deg);border:1.5px solid #c1281d;color:#c1281d;font:700 clamp(5px,.8vw,7px)/1 "IBM Plex Mono",monospace;letter-spacing:.12em;padding:2px 3px;border-radius:2px;opacity:.85}.ct-ic{width:18px;height:18px}',
    '.ct-w{position:absolute;left:24%;right:24%;bottom:8%;height:20%;border-radius:12px;background:#0a0b10;box-shadow:inset 0 2px 4px #000,0 0 0 1px rgba(255,255,255,.18);display:flex;justify-content:space-between;align-items:center;padding:0 7%}.ct-w b{width:34%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#0a0b10 0 28%,#e3e6ee 30% 62%,#555a68 64%)}',
    '.ct-p{position:absolute;bottom:2px;left:6px;right:6px;display:flex;justify-content:space-between}.ct-p i{width:7px;height:7px;border-radius:50%;background:#050508;box-shadow:inset 0 1px 1px #000,0 0 0 1px #444}',
    '.ct-fly{position:fixed;z-index:9999;pointer-events:none;margin:0;box-shadow:0 14px 24px rgba(0,0,0,.6)}',
    '@media(max-width:620px){.bx-dial{width:38px;height:38px}.bx-dial i{inset:6px}.bx-pre button{height:26px}.bx-rack{flex-basis:100%}}',
    '.bx-sh{height:16px;margin:-4px 8% 0;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,rgba(0,0,0,.55),transparent 70%);filter:blur(3px)}',
    '.ac-fl{position:relative;z-index:4;width:100%;box-sizing:border-box;max-width:960px;margin:-30px auto 30px;display:flex;justify-content:center;padding:0 3%}',
    '@media(max-width:620px){.ac-fl{justify-content:center;margin-top:-18px}.bx-b{padding:12px 10px 18px}.bx-m{margin:0 8px;gap:6px}.bx-r{width:22px;height:22px}.bx-ck{height:44px;gap:22px}.bx-lcd{font-size:7px}.bx-kn{width:28px;height:28px}}',
    '@media(prefers-reduced-motion:reduce){.bx.on .bx-r{animation:none}.bx-c{transition:none}}'
  ].join('\n');
  var MD = root.MusicData || { TAPES: [], STATIONS: [] }, TAPES = MD.TAPES, ST = MD.STATIONS;
  var AC = null, lp = null, master = null, an = null, noiseBuf = null, ws = null, gbus = null, playing = false, cur = null, timer = 0, raf = 0, ui = null;
  var tape = -1, si = 0, sgi = 0, vol = .75, ended = false;
  function gainOf(v) { return v * v * 2.4; }
  function ensure() {
    if (AC) { return AC; }
    var C = root.AudioContext || root.webkitAudioContext; if (!C) { return null; }
    AC = new C(); master = AC.createGain(); master.gain.value = gainOf(vol); an = AC.createAnalyser(); an.fftSize = 64; an.smoothingTimeConstant = .6;
    var lim = AC.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 12; lim.ratio.value = 6; lim.attack.value = .004; lim.release.value = .2;
    lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 14000; lp.Q.value = .5; master.connect(lp); lp.connect(lim); lim.connect(an); an.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * .6, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; }
    ws = AC.createWaveShaper(); var cv = new Float32Array(512); for (var k = 0; k < 512; k++) { var x = k / 256 - 1; cv[k] = Math.tanh(x * 5) * .8; } ws.curve = cv; ws.oversample = '2x';
    gbus = AC.createBiquadFilter(); gbus.type = 'lowpass'; gbus.frequency.value = 3800; ws.connect(gbus); gbus.connect(master);
    return AC;
  }
  function env(g, t, a, v, d, hold) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) { g.gain.setValueAtTime(v, t + Math.max(a, d - .08)); g.gain.linearRampToValueAtTime(0, t + d + .05); } else { g.gain.exponentialRampToValueAtTime(Math.max(.0008, v * .002), t + d); } }
  function osc(type, f, t, d, dest, g) { var o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(g || dest); o.start(t); o.stop(t + d + .1); return o; }
  function vox(e, t) {
    var w = e.w, f = e.f, d = e.d, v = e.v, g = AC.createGain(), o, fl;
    if (w === 'piano') { env(g, t, .006, v, Math.min(d * 1.5, 2.6)); g.connect(master); osc('triangle', f, t, d * 1.6, master, g); var g2 = AC.createGain(); env(g2, t, .004, v * .45, Math.min(d, 1.4)); g2.connect(master); osc('sine', f * 2, t, d * 1.6, master, g2); }
    else if (w === 'organ') { env(g, t, .03, v, d, true); g.connect(master); osc('sine', f, t, d, master, g); osc('sine', f * 2, t, d, master, g); osc('square', f / 2, t, d, master, g); }
    else if (w === 'banjo' || w === 'pluck') { fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(w === 'banjo' ? 3200 : 2400, t); fl.frequency.exponentialRampToValueAtTime(500, t + .25); env(g, t, .004, v, Math.min(d, .5)); g.connect(fl); fl.connect(master); osc('sawtooth', f, t, .6, master, g); if (w === 'pluck') { osc('triangle', f * 2, t, .6, master, g); } }
    else if (w === 'fid') { fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 3300; env(g, t, .05, v, d, true); g.connect(fl); fl.connect(master); o = osc('sawtooth', f, t, d, master, g); var lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = 5.6; lg.gain.value = 9; lf.connect(lg); lg.connect(o.detune); lf.start(t); lf.stop(t + d + .1); }
    else if (w === 'bell') { env(g, t, .005, v, Math.min(d * 1.6, 2.2)); g.connect(master); osc('sine', f, t, d * 2, master, g); var gb = AC.createGain(); env(gb, t, .003, v * .3, .9); gb.connect(master); osc('sine', f * 2.76, t, 1, master, gb); }
    else if (w === 'sub') { env(g, t, .02, v * 1.2, d, true); g.connect(master); osc('sine', f, t, d, master, g); }
    else if (w === 'gl') { env(g, t, .01, v, d, true); g.connect(ws); osc('sawtooth', f, t, d, ws, g); osc('square', f * 1.005, t, d, ws, g); }
    else { var ty = w === 'sq' ? 'square' : w === 'saw' ? 'sawtooth' : 'triangle'; env(g, t, .008, v, d); g.connect(master); osc(ty, f, t, d, master, g); }
  }
  function noiseHit(t, d, v, hp, type) { var s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = noiseBuf; f.type = type || 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + .02); }
  function kick(t, v) { var o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(master); o.start(t); o.stop(t + .25); }
  function fire(e, t) {
    switch (e.k) {
      case 'n': vox(e, t); break;
      case 'kick': kick(t, e.v); break;
      case 'snare': noiseHit(t, .13, e.v, 1500); vox({ w: 'tri', f: 190, d: .08, v: e.v * .55 }, t); break;
      case 'clap': noiseHit(t, .05, e.v, 1200); noiseHit(t + .012, .05, e.v, 1200); noiseHit(t + .026, .1, e.v * .8, 1200); break;
      case 'hat': noiseHit(t, .04, e.v, 7000); break;
      case 'oh': noiseHit(t, .22, e.v, 6000); break;
      case 'crash': noiseHit(t, 1.4, e.v, 4500); break;
      case 'b8': { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(e.f * 1.4, t); o.frequency.exponentialRampToValueAtTime(e.f, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(e.v, t + .01); g.gain.setValueAtTime(e.v, t + Math.max(.02, e.d - .08)); g.gain.linearRampToValueAtTime(0, t + e.d); o.connect(g); g.connect(master); o.start(t); o.stop(t + e.d + .05); break; }
      case 'g': (e.p || [0]).forEach(function (p) { var gg = AC.createGain(); gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(e.v, t + .008); gg.gain.setValueAtTime(e.v * .8, t + Math.max(.02, e.d * .6)); gg.gain.exponentialRampToValueAtTime(.001, t + e.d); gg.connect(ws); osc('sawtooth', e.f * Math.pow(2, p / 12), t, e.d, ws, gg); }); break;
    }
  }
  function load() {
    var item;
    if (tape >= 0) { item = TAPES[tape].build(); } else { var S = ST[si]; item = S.songs[sgi % S.songs.length].build(); }
    if (lp) { lp.frequency.setTargetAtTime(tape >= 0 ? 2800 : 14000, AC.currentTime, .05); }
    item.ev.sort(function (a, b) { return a.t - b.t; });
    cur = { ev: item.ev, i: 0, len: item.len, start: AC.currentTime + .12 }; ended = false;
  }
  function pump() {
    if (!cur) { return; }
    var lim = AC.currentTime + .18;
    while (cur.i < cur.ev.length && cur.start + cur.ev[cur.i].t < lim) { var e = cur.ev[cur.i++]; fire(e, cur.start + e.t); }
    if (cur.i >= cur.ev.length && AC.currentTime > cur.start + cur.len) {
      if (tape >= 0) { playing = false; ended = true; clearInterval(timer); timer = 0; cur = null; show(); }
      else { sgi++; load(); show(); }
    }
  }
  function begin() { clearInterval(timer); timer = setInterval(pump, 25); pump(); }
  function play() {
    if (!ensure()) { if (ui) { ui.l1.textContent = 'NO AUDIO ON THIS DEVICE'; ui.l2.textContent = ''; } return; }
    if (AC.state === 'suspended') { AC.resume(); }
    if (playing) { return; } playing = true; if (!cur) { load(); } begin(); show(); if (!raf) { raf = requestAnimationFrame(levels); }
  }
  function pause() { playing = false; clearInterval(timer); timer = 0; if (AC && AC.state === 'running') { try { AC.suspend(); } catch (e) { } } show(); }
  function stopAll() { playing = false; clearInterval(timer); timer = 0; cur = null; ended = false; if (AC && AC.state === 'running') { try { AC.suspend(); } catch (e) { } } show(); }
  function restart(go) { stopAll(); if (go) { play(); } }
  function tuneBurst() { if (!AC) { return; } if (AC.state === 'suspended') { AC.resume(); } var t = AC.currentTime; noiseHit(t, .28, .3, 900, 'bandpass'); noiseHit(t + .1, .15, .15, 2500, 'bandpass'); }
  function station(n) {
    var was = playing; if (tape >= 0) { tape = -1; stopAll(); was = true; } si = (n + ST.length) % ST.length; sgi = Math.floor(Math.random() * ST[si].songs.length);
    clearInterval(timer); cur = null; playing = false;
    if (ensure()) { tuneBurst(); } if (was) { playing = true; load(); cur.start += .3; begin(); } show();
  }
  function insert(n) { tape = n; stopAll(); if (!ensure()) { show(); return; } play(); }
  function eject() { if (tape < 0) { return; } var was = playing || ended; tape = -1; stopAll(); if (was) { play(); } show(); }
  function levels() {
    if (!ui) { raf = 0; return; }
    var lv = 0;
    if (playing && an) { var a = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(a); var s = 0; for (var i = 0; i < 10; i++) { s += a[i]; } lv = Math.min(1, s / 10 / 190); }
    ui.root.style.setProperty('--lv', lv.toFixed(3));
    var n = Math.round(lv * 10); ui.vu.forEach(function (b, i) { b.className = i < n ? 'l' + (i > 7 ? ' r' : i > 5 ? ' y' : '') : ''; });
    if (playing || lv > .01) { raf = requestAnimationFrame(levels); } else { raf = 0; }
  }
  function curSong() { return tape >= 0 ? TAPES[tape].title : ST[si].songs[sgi % ST[si].songs.length].n; }
  function show() {
    if (!ui) { return; }
    var isT = tape >= 0, T = TAPES[tape], S = ST[si], sg = S.songs[sgi % S.songs.length];
    ui.l1.textContent = isT ? 'TAPE: ' + T.genre + ' | ' + T.agent : 'FM ' + S.fm + ' ' + S.name;
    ui.l2.textContent = ended ? 'END OF TAPE. PRESS REWIND' : (playing ? '▶ ' : (cur ? 'II ' : '■ ')) + (isT ? T.title : (sg.n + ' | ' + sg.by));
    ui.root.classList.toggle('on', playing); ui.root.classList.toggle('tape', isT);
    ui.root.style.setProperty('--nd', (8 + si * 19) + '%');
    ui.play.setAttribute('aria-pressed', playing ? 'true' : 'false');
    ui.pre.forEach(function (b, i) { b.classList.toggle('on', !isT && i === si); b.setAttribute('aria-pressed', !isT && i === si ? 'true' : 'false'); });
    ui.ck.classList.toggle('has', isT);
    if (isT) { ui.tp.style.background = T.color; ui.tp.style.color = T.ink; ui.tp.textContent = T.genre + ' ' + T.title; }
    ui.ej.disabled = !isT; ui.ejb.hidden = !isT;
    ui.rack.forEach(function (b, i) { b.classList.toggle('out', i === tape); b.setAttribute('aria-pressed', i === tape ? 'true' : 'false'); });
    ui.ck.setAttribute('aria-label', isT ? 'Cassette loaded: ' + T.title : 'No cassette loaded, the radio is on');
  }
  function setVol(v) { vol = Math.max(0, Math.min(1, v)); if (master) { master.gain.setTargetAtTime(gainOf(vol), AC.currentTime, .02); } if (ui) { var ang = -135 + vol * 270; ui.root.style.setProperty('--kr', ang + 'deg'); ui.root.style.setProperty('--vf', vol); ui.dial.setAttribute('aria-valuenow', Math.round(vol * 100)); ui.dial.setAttribute('aria-valuetext', Math.round(vol * 100) + ' percent'); } }
  var IC = {
    island: '<svg class="ct-ic" viewBox="0 0 24 24"><path d="M12 22V9" stroke="#6b4a20" stroke-width="2"/><path d="M12 9C8 5 4 6 2 9C6 7 9 8 12 9ZM12 9C16 5 20 6 22 9C18 7 15 8 12 9ZM12 9C11 5 13 2 16 1C14 4 14 6 12 9ZM12 9C10 5 8 3 5 3C8 5 10 6 12 9Z" fill="#0b7a43"/><path d="M2 22Q12 18 22 22Z" fill="#e8c36a"/></svg>',
    urban: '<svg class="ct-ic" viewBox="0 0 24 24"><path d="M2 22V12h4V6h4v5h3V3h5v9h4v10z" fill="#e6d7ff"/><path d="M5 15h2v2H5zM11 14h2v2h-2zM16 7h2v2h-2zM16 12h2v2h-2z" fill="#6a3fa8"/></svg>',
    pop: '<svg class="ct-ic" viewBox="0 0 24 24"><path d="M12 21C5 15.5 2 12 2 8.3A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.3C22 12 19 15.5 12 21z" fill="#ff2f86"/><path d="M12 8l1 2.4 2.5.2-1.9 1.7.6 2.5L12 13.4 9.8 14.8l.6-2.5L8.5 10.6 11 10.4z" fill="#ffe0f0"/></svg>',
    theme: '<svg class="ct-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#0b0b0d" stroke-width="2"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="#0b0b0d" stroke-width="1.6"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6" stroke="#0b0b0d" stroke-width="1.6"/></svg>',
    rock: '<svg class="ct-ic" viewBox="0 0 24 24"><path d="M14 1L4 13.5h6.5L8.5 23 20 9.5h-6.8z" fill="#ffd34a" stroke="#3a0b06" stroke-width="1"/></svg>'
  };
  function cassette(t, i) {
    return '<button type="button" class="ct" data-ct="' + i + '" aria-pressed="false" aria-label="Cassette: ' + t.genre + ', ' + t.title + ', a secret agent tape under two minutes. Click or drag it into the boombox"><span class="ct-l"><span class="ct-b" style="background:' + t.color + ';color:' + t.ink + '"><span>' + t.genre + '</span>' + IC[t.id] + '</span><span class="ct-t" style="display:block">' + t.title + '</span><span class="ct-a" style="display:block">' + t.agent + ' &middot; SIDE A</span><span class="ct-s">TOP SECRET</span></span><span class="ct-w"><b></b><b></b></span><span class="ct-p"><i></i><i></i></span></button>';
  }
  function html() {
    var pre = ''; for (var i = 0; i < ST.length; i++) { pre += '<button type="button" data-pre="' + i + '" aria-label="Radio station ' + (i + 1) + ': ' + ST[i].name + ', ' + ST[i].tag + '">' + (i + 1) + '</button>'; }
    return '<div class="bx-wrap"><div class="bx" data-bx role="group" aria-label="Boombox: radio and cassette player"><div class="bx-h" aria-hidden="true"></div><div class="bx-b"><div class="bx-s" aria-hidden="true"><div class="bx-c"></div></div>' +
      '<div class="bx-m"><div class="bx-plate" aria-hidden="true">SAM-5000 STEREO</div><div class="bx-lcd" role="status" aria-live="polite"><div data-l1></div><div data-l2></div></div><div class="bx-tun" aria-hidden="true"><i></i></div>' +
      '<div class="bx-pre" role="group" aria-label="Radio stations">' + pre + '</div>' +
      '<div class="bx-ck" data-ck role="img" aria-label="No cassette loaded, the radio is on"><span class="bx-tp" data-tp></span><span class="bx-r"></span><span class="bx-r"></span></div><div class="bx-vu" aria-hidden="true">' + new Array(11).join('<b></b>') + '</div>' +
      '<button type="button" class="bx-ejb" data-k="eject" hidden>&#9167; EJECT TAPE &amp; RETURN TO RADIO</button><div class="bx-row"><div class="bx-k" style="flex:1"><button type="button" class="bx-kb" data-k="prev" aria-label="Tune down, or rewind the tape">&#9664;&#9664;</button><button type="button" class="bx-kb p" data-k="play" aria-label="Play or pause" aria-pressed="false">&#9654;</button><button type="button" class="bx-kb" data-k="stop" aria-label="Stop">&#9632;</button><button type="button" class="bx-kb" data-k="next" aria-label="Tune up">&#9654;&#9654;</button><button type="button" class="bx-kb" data-k="eject" aria-label="Eject the cassette" disabled>&#9167;</button></div>' +
      '<div class="bx-vl"><div class="bx-dial" data-dial role="slider" tabindex="0" aria-label="Volume dial" aria-valuemin="0" aria-valuemax="100" aria-valuenow="75"><i></i></div>VOL</div></div></div>' +
      '<div class="bx-s" aria-hidden="true"><div class="bx-c"></div></div></div><div class="bx-sh" aria-hidden="true"></div></div>' +
      '<div class="bx-rack"><h3>TOP SECRET TAPES</h3><div class="bx-shelf" data-rack>' + TAPES.map(cassette).join('') + '</div></div></div>';
  }
  function fly(fromRect, toRect, i, done) {
    var c = ui.rack[i].cloneNode(true); c.className = 'ct ct-fly'; c.removeAttribute('data-ct'); c.style.left = fromRect.left + 'px'; c.style.top = fromRect.top + 'px'; c.style.width = fromRect.width + 'px'; c.style.height = fromRect.height + 'px'; c.style.transition = 'transform .45s cubic-bezier(.5,0,.3,1),opacity .2s .35s';
    document.body.appendChild(c);
    var dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2), dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
    requestAnimationFrame(function () { requestAnimationFrame(function () { c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.45)'; c.style.opacity = '0'; }); });
    setTimeout(function () { if (c.parentNode) { c.parentNode.removeChild(c); } }, 520);
    done();
  }
  function mount(el) {
    var r = el.querySelector('[data-bx]'); if (!r) { return; }
    ui = { root: r, l1: r.querySelector('[data-l1]'), l2: r.querySelector('[data-l2]'), vu: Array.prototype.slice.call(r.querySelectorAll('.bx-vu b')), play: r.querySelector('[data-k=play]'), ej: r.querySelector('.bx-kb[data-k=eject]'), ejb: r.querySelector('.bx-ejb'), ck: r.querySelector('[data-ck]'), tp: r.querySelector('[data-tp]'), dial: r.querySelector('[data-dial]'), pre: Array.prototype.slice.call(r.querySelectorAll('[data-pre]')), rack: Array.prototype.slice.call(el.querySelectorAll('[data-ct]')) };
    r.addEventListener('click', function (e) {
      var p = e.target.closest && e.target.closest('[data-pre]'); if (p) { station(+p.getAttribute('data-pre')); return; }
      var b = e.target.closest && e.target.closest('[data-k]'); if (!b) { return; } var k = b.getAttribute('data-k');
      if (k === 'play') { if (playing) { pause(); } else { play(); } } else if (k === 'stop') { stopAll(); }
      else if (k === 'next') { if (tape < 0) { station(si + 1); } } else if (k === 'prev') { if (tape >= 0) { restart(true); } else { station(si - 1); } }
      else if (k === 'eject') { eject(); }
    });
    ui.ck.addEventListener('click', function () { if (tape >= 0) { eject(); } }); ui.ck.style.cursor = 'pointer';
    var dr = false;
    function turn(e) { var b = ui.dial.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2), a = Math.atan2(dx, -dy) * 180 / Math.PI; if (a > 135) { a = 135; } if (a < -135) { a = (a < -180 + 45) ? -135 : -135; } setVol((a + 135) / 270); }
    ui.dial.addEventListener('pointerdown', function (e) { dr = true; try { ui.dial.setPointerCapture(e.pointerId); } catch (x) { } turn(e); e.preventDefault(); });
    ui.dial.addEventListener('pointermove', function (e) { if (dr) { turn(e); } });
    ui.dial.addEventListener('pointerup', function () { dr = false; }); ui.dial.addEventListener('pointercancel', function () { dr = false; });
    ui.dial.addEventListener('keydown', function (e) { var s = e.shiftKey ? .2 : .05; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { setVol(vol + s); } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { setVol(vol - s); } else if (e.key === 'Home') { setVol(0); } else if (e.key === 'End') { setVol(1); } else { return; } e.preventDefault(); });
    ui.dial.addEventListener('wheel', function (e) { setVol(vol + (e.deltaY < 0 ? .05 : -.05)); e.preventDefault(); }, { passive: false });
    ui.rack.forEach(function (b, i) {
      var sx = 0, sy = 0, down = false, drag = null, ox = 0, oy = 0;
      b.addEventListener('pointerdown', function (e) { if (i === tape) { return; } down = true; sx = e.clientX; sy = e.clientY; try { b.setPointerCapture(e.pointerId); } catch (x) { } });
      b.addEventListener('pointermove', function (e) {
        if (!down) { return; }
        if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { var rc = b.getBoundingClientRect(); drag = b.cloneNode(true); drag.className = 'ct ct-fly'; drag.style.width = rc.width + 'px'; drag.style.height = rc.height + 'px'; ox = sx - rc.left; oy = sy - rc.top; document.body.appendChild(drag); b.classList.add('out'); }
        if (drag) { drag.style.left = (e.clientX - ox) + 'px'; drag.style.top = (e.clientY - oy) + 'px'; var q = ui.root.getBoundingClientRect(); ui.root.style.outline = (e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom) ? '3px dashed #ffd34a' : ''; }
      });
      function up(e) {
        if (!down) { return; } down = false; ui.root.style.outline = '';
        if (drag) { var q = ui.root.getBoundingClientRect(), inside = e.clientX > q.left - 20 && e.clientX < q.right + 20 && e.clientY > q.top - 40 && e.clientY < q.bottom + 20; drag.parentNode.removeChild(drag); drag = null; if (inside) { insert(i); } else { show(); } return; }
        var rc = b.getBoundingClientRect(); fly(rc, ui.ck.getBoundingClientRect(), i, function () { insert(i); });
      }
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', function () { if (drag) { drag.parentNode.removeChild(drag); drag = null; } down = false; show(); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i !== tape) { insert(i); } } });
    });
    setVol(vol); show();
  }
  function leave() { stopAll(); tape = -1; ui = null; }
  var st = document.createElement('style'); st.id = 'bx-css'; st.textContent = CSS; document.head.appendChild(st);
  root.Boombox = { html: html, mount: mount, stop: leave, _d: function () { return { playing: playing, tape: tape, si: si, vol: vol, ended: ended, len: cur && cur.len, ctx: AC && AC.state, song: curSong() }; }, _insert: insert, _station: station, _vol: setVol };
})(window);
