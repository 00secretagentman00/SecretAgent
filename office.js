/* THE TRAVEL AGENCY OFFICE (#office), seventh floor: a waiting room with palms and seats (a family of five, an elderly couple, a young couple), and a glass-partitioned reception
   with two elderly agents. Every five seconds a speech-bubble button yells "Next". Press it and the view moves in on Irene (very busy, curt) and Rose (slow, sweet), who both ask for
   your name and best way to reach you and say they will see what they can do. Tap a waiting group to hear where they are going (taken from the deals on this site).
   Nothing is sent anywhere: the details are used in the conversation only. window.Office = { html(), mount(k, el), stop() } */
(function (root) {
  'use strict';
  var W = 800, H = 470, raf = 0, timers = [], tick = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tone(f, d) { try { var A = root.AudioContext || root.webkitAudioContext, c = root.__ofCtx || (root.__ofCtx = new A()), o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.value = .0001; g.gain.exponentialRampToValueAtTime(.08, c.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + (d || .35)); o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + (d || .35) + .05); } catch (e) { } }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function html() {
    return '<section class="of"><a class="crumb" href="#lobby">&larr; Back to the lobby</a><h1>The travel agency, 7th floor</h1><p class="sub">A waiting room, a glass partition and two very different agents. Wait for the call of &ldquo;Next&rdquo;, or tap the people waiting to hear where they are headed.</p>' +
      '<div class="of-wrap"><canvas class="of-cv" aria-label="A travel agency waiting room with palm trees and seats. A family of five, an elderly couple and a young couple wait. Behind a glass partition with a hole in it, two elderly agents, Irene and Rose, sit at their desks."></canvas>' +
      '<button type="button" class="of-next" data-next hidden>NEXT!</button>' +
      '<div class="of-b" hidden aria-live="polite"><p class="of-who"></p><p class="of-say"></p><div class="of-ch"></div></div></div>' +
      '<p class="of-fine">Where the waiting guests are going comes from the deals on this site. Prices were last checked ' + esc((root.DEALS_META || {}).asOf || 'recently') + ' and change; confirm before you book. Partner links may earn us a commission at no cost to you.</p></section>';
  }
  function css() {
    if (document.getElementById('of-css')) { return; } var st = document.createElement('style'); st.id = 'of-css';
    st.textContent = '.of-wrap{position:relative;max-width:1000px;margin:12px 0}.of-cv{display:block;width:100%;height:auto;aspect-ratio:800/470;border:2px solid #0f3e75;border-radius:10px;background:#cdb98f;cursor:pointer;touch-action:manipulation}'
      + '.of-next{position:absolute;left:50%;top:7%;transform:translateX(-50%);border:3px solid #0f3e75;background:#fff7d6;color:#0f3e75;border-radius:18px;padding:8px 18px;font:900 clamp(16px,3vw,28px) "IBM Plex Mono",monospace;letter-spacing:.06em;cursor:pointer;box-shadow:0 5px 0 #0f3e75;animation:ofsh .35s linear infinite;z-index:3}.of-next:after{content:"";position:absolute;left:50%;bottom:-14px;margin-left:-9px;border:9px solid transparent;border-top-color:#0f3e75}'
      + '@keyframes ofsh{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg)}}'
      + '.of-b{margin-top:10px;background:#fffdf5;border:2px solid #0f3e75;border-radius:12px;padding:12px 16px;max-width:760px;box-shadow:0 4px 0 rgba(0,0,0,.25)}.of-who{margin:0 0 4px;font:700 12px "IBM Plex Mono",monospace;color:#8a3b3b;letter-spacing:.06em;text-transform:uppercase}.of-say{margin:0 0 8px;font:500 16px/1.5 Inter,Arial,sans-serif;color:#0f3e75}'
      + '.of-ch{display:flex;gap:8px;flex-wrap:wrap}.of-ch .btn{min-height:40px}.of-f{display:flex;flex-direction:column;gap:8px;width:100%;max-width:440px}.of-f label{font:700 12px "IBM Plex Mono",monospace;color:#0f3e75}.of-f input,.of-f select,.of-f textarea{font:500 15px Inter,Arial,sans-serif;resize:vertical;padding:8px 10px;border:2px solid #0f3e75;border-radius:8px;background:#fff;color:#0f3e75;width:100%;box-sizing:border-box}.of-fine{font-size:12px;color:#6a5a48;max-width:760px}';
    document.head.appendChild(st);
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } timers.forEach(clearTimeout); timers = []; }
  /* where the waiting groups are going: only real deals from the site's own data */
  function destFor(kind) {
    var D = root.DEALS || [], pick = null;
    function first(f) { for (var i = 0; i < D.length; i++) { if (!D[i].sample && f(D[i])) { return D[i]; } } return null; }
    if (kind === 'family') { pick = first(function (d) { return (d.fits || []).indexOf('family') > -1 && d.type === 'hotel'; }) || first(function (d) { return (d.fits || []).indexOf('family') > -1; }); }
    else if (kind === 'elder') { pick = first(function (d) { return d.type === 'cruise' && (d.fits || []).indexOf('family') < 0; }) || first(function (d) { return d.type === 'cruise'; }); }
    else { pick = first(function (d) { return d.type === 'sandals'; }) || first(function (d) { return (d.fits || []).indexOf('beach') > -1; }); }
    return pick;
  }
  function mount(k, el) {
    stop(); if (k !== 'office') { return; } css();
    var sec = el.querySelector('.of'), cv = el.querySelector('.of-cv'); if (!sec || !cv) { return; }
    var dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    var P = root.Lobby && root.Lobby.person, bub = sec.querySelector('.of-b'), who = sec.querySelector('.of-who'), say = sec.querySelector('.of-say'), ch = sec.querySelector('.of-ch'), nextB = sec.querySelector('[data-next]');
    var cam = { z: 1, cx: 400, cy: 235, tz: 1, tcx: 400, tcy: 235 }, mode = 'wait', me = { name: '', how: '' }, talk = 0, who2 = '', T = 0, last = 0, hover = '', cubHover = false, typing = 0, calm = !!(root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
    var mar = { x: 150, on: 0, t: 0 };
    function L(skin, hair, hs, top, bot, extra) { var o = { skin: skin, hair: hair, hs: hs, top: top, bot: bot, face: 1, flat: 1 }; for (var q in extra) { o[q] = extra[q]; } return o; }
    var FOLK = [
      { id: 'fam', kind: 'family', x: 92, fy: 392, s: .66, o: L('#e0ac84', '#2a1d14', 'fedora', '#3a3f55', '#2a2f45', { suit: 1, hat: '#3a3f55' }), seat: 1 },
      { id: 'fam', kind: 'family', x: 142, fy: 392, s: .62, o: L('#d9a37a', '#6a4a2a', 'cloche', '#0e5a4a', '#0e5a4a', { dress: 1, pearls: 1, hat: '#0e5a4a' }), seat: 1 },
      { id: 'fam', kind: 'family', x: 188, fy: 392, s: .46, o: L('#e0ac84', '#8a5a2a', 'cap', '#e8e3d4', '#3a4a6a', { hat: '#3a4a6a' }), seat: 1 },
      { id: 'fam', kind: 'family', x: 226, fy: 392, s: .42, o: L('#f0c9a4', '#b8a070', 'long', '#e8c766', '#b8902e', { dress: 1, band: 1 }), seat: 1 },
      { id: 'fam', kind: 'family', x: 124, fy: 438, s: .4, o: L('#e0ac84', '#1a120c', 'cap', '#7a8fb0', '#2a2f45', { hat: '#2a2f45' }), seat: 0 },
      { id: 'old', kind: 'elder', x: 640, fy: 372, s: .62, o: L('#e8b890', '#d8d0c4', 'fedora', '#2a2a36', '#2a2a36', { suit: 1, cane: 1, hat: '#2a2a36' }), seat: 1 },
      { id: 'old', kind: 'elder', x: 690, fy: 372, s: .58, o: L('#f0c9a4', '#e8e4dc', 'cloche', '#7a3a5a', '#7a3a5a', { dress: 1, pearls: 1, hat: '#5a2a44' }), seat: 1 },
      { id: 'yng', kind: 'young', x: 540, fy: 430, s: .7, o: L('#c98a62', '#1a120c', 'fedora', '#1a2a4a', '#1a2a4a', { suit: 1, hat: '#1a2a4a' }), seat: 0 },
      { id: 'yng', kind: 'young', x: 590, fy: 432, s: .68, o: L('#e0ac84', '#6a4a2a', 'cloche', '#b5493c', '#b5493c', { dress: 1, pearls: 1, band: 1, hat: '#b5493c' }), seat: 0 }
    ];
    var POSTERS = [{ x: 600, bg: '#0d5a6a', fg: '#ffd34a', name: 'SANDALS', url: 'https://www.sandals.com/?referral=134793&agentid=ROBSOL908' }, { x: 666, bg: '#c8102e', fg: '#ffffff', name: 'FUNJET', url: 'https://www.funjet.com/?pLCode=908472ROSO' }, { x: 732, bg: '#00355f', fg: '#fdbb11', name: 'EXPEDIA', url: (function () { var d = (root.DEALS || []).filter(function (x) { return /expedia\.com/.test(x.url || ''); })[0]; return d ? d.url : 'https://www.expedia.com/'; }()) }];
    function posterAt(p) { for (var k = 0; k < POSTERS.length; k++) { var q = POSTERS[k]; if (p.x >= q.x - 3 && p.x <= q.x + 55 && p.y >= 37 && p.y <= 119) { return q; } } return null; }
    var IRENE = { x: 330, fy: 284, s: .52, o: L('#e8b890', '#cfc8bc', 'bun', '#27324f', '#27324f', { glasses: 1, thin: .86, dress: 1, coat: 1, pearls: 1, frail: 1, mood: 'angry' }) }, ROSE = { x: 470, fy: 284, s: .52, o: L('#f0c9a4', '#f4f0e8', 'short', '#c97a98', '#a8607c', { glasses: 1, thin: .86, dress: 1, pearls: 1, frail: 1, mood: 'happy' }) };
    var RB = {};
    function real(key, fem, filt, x, fy, sc, t, talk, seat) { if (!root.RealBartender) { return false; } var m = RB[key] || (RB[key] = root.RealBartender.make({ female: fem })), sr = sc * .71; c.save(); if (filt) { try { c.filter = filt; } catch (e) { } } m.draw(c, x, fy - 94 * sr + (seat || 0), sr, t + x * .013, { talking: !!talk, gx: 0, gy: 0 }); c.restore(); return true; }
    var RBF = { Irene: 'saturate(.7) brightness(1.12)', Rose: 'sepia(.25) saturate(1.2)' };
    var MARI = { skin: '#e8b890', hair: '#4a2a18', hs: 'bun', top: '#f3ebd3', bot: '#222', face: 1, flat: 1 };
    function px(e) { var r = cv.getBoundingClientRect(), sx = (e.clientX - r.left) / r.width * W, sy = (e.clientY - r.top) / r.height * H; return { x: (sx - W / 2) / cam.z + cam.cx, y: (sy - H / 2) / cam.z + cam.cy }; }
    /* ------------------------------------------------ dialogue */
    function show(w, text, choices, form) {
      who2 = w; who.textContent = w; bub.hidden = false; ch.innerHTML = ''; clearInterval(typing); talk = 1; var i = 0;
      function done() { clearInterval(typing); talk = 0; var ib0 = ch.querySelector('.of-int'); if (ib0) { ib0.remove(); } say.textContent = text; (choices || []).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (x.alt ? ' alt' : ''); b.textContent = x.t; b.addEventListener('click', x.go); ch.appendChild(b); }); if (form) { form(); } if ((w === 'Rose' || w === 'Irene') && !ch.querySelector('#of-q')) { var af = document.createElement('form'); af.className = 'of-f of-ask'; af.innerHTML = '<label for="of-q2">Ask ' + w + ' anything</label><div style="display:flex;gap:6px"><input id="of-q2" type="text" maxlength="120" placeholder="Type what you are looking for" autocomplete="off"><button class="btn alt" type="submit">Ask</button></div>'; ch.appendChild(af); af.addEventListener('submit', function (e) { e.preventDefault(); var q = af.querySelector('#of-q2').value.trim().toLowerCase(); if (q) { (w === 'Rose' ? roseAsk : ireneAsk)(q); } }); } var f = ch.querySelector('button,input'); if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) { } } }
      if (!calm && (w === 'Rose' || w === 'Irene')) { var ib = document.createElement('button'); ib.type = 'button'; ib.className = 'btn alt of-int'; ib.textContent = 'Interrupt ' + w; ib.addEventListener('click', function () { i = text.length; done(); var q2 = ch.querySelector('#of-q2, #of-q'); if (q2) { try { q2.focus({ preventScroll: true }); } catch (x) { } } }); ch.appendChild(ib); }
      if (calm) { done(); return; } var step = (w === 'Rose' || w === 'Irene') ? 1 : 2; typing = setInterval(function () { i += step; say.textContent = text.slice(0, i); if (i >= text.length) { done(); } }, w === 'Irene' ? 16 : w === 'Rose' ? 34 : 16); say.onclick = function () { if (i < text.length) { i = text.length; done(); } };
    }
    var onDR = function (e) {
      var dd = e.detail || {}, ct = dd.contact || {}, w = who2 === 'Irene' ? 'Irene' : 'Rose', nm = ct.name || me.name || 'dear', by = ct.method === 'Email' ? 'email' : 'phone', ch2 = [{ t: 'Anything else?', go: function () { (w === 'Rose' ? roseHelp : ireneHelp)(true); } }, { t: 'Edit my name or contact', alt: 1, go: function () { askForm(w, true); } }];
      if (!mode || !bub || !bub.isConnected) { return; }
      show(w, dd.sent ? (w === 'Rose' ? 'It is sent, ' + nm + '! Off it goes to our agents, and they will ' + by + ' you with your quote. Oh, you are a darling to trust us.' : 'Sent. ' + nm + ', the request is with the agents and they will ' + by + ' you. Answer when they do.') : (w === 'Rose' ? 'There, ' + nm + ', your request is all written up and ready, dear. Copy it or open it in your email and send it off, and I will be so happy when the quote comes back.' : 'It is written up, ' + nm + '. Copy it or open it in your email and actually send it. It does nothing until you do.'), ch2);
    };
    if (root.__ofDR) { root.removeEventListener('dealrequest', root.__ofDR); } root.__ofDR = onDR; root.addEventListener('dealrequest', onDR);
    function napOpts() { var L = (window.Napkins && Napkins.list()) || [], h = window.Napkins && Napkins.held(); if (!L.length) { return ''; } return '<label for="of-p">Attach a napkin so the deal goes with your message</label><select id="of-p"><option value="">No napkin</option>' + L.map(function (n) { return '<option value="' + String(n.id).replace(/"/g, '') + '"' + (h && h.id === n.id ? ' selected' : '') + '>' + String(n.title || 'Napkin').replace(/[<>&"]/g, '').slice(0, 60) + '</option>'; }).join('') + '</select>'; }
    function askForm(who3, editing) {
      show(who3, editing ? (who3 === 'Irene' ? 'Wrong? Fix it. Name, contact, quickly.' : 'Oh, of course, dear. Everybody slips on a keyboard. Fix whatever you like and I will write it down again, nice and careful.') : who3 === 'Irene' ? 'Name. Best way to reach you: phone, text or email. Quickly, there are forty people behind you and the printer is jammed again.' : 'Oh, hello there, dear. Come in closer, sweetheart. Look at you. Such kind eyes. Now, what is your name, honey, and what is the best way to reach you?', [], function () {
        var f = document.createElement('form'); f.className = 'of-f';
        f.innerHTML = '<label for="of-n">Your name</label><input id="of-n" type="text" maxlength="60" autocomplete="name" required><label for="of-h">Best way to reach you</label><input id="of-h" type="text" maxlength="80" placeholder="Email address or phone number" autocomplete="email" required><label for="of-g">Your message (optional)</label><textarea id="of-g" rows="3" maxlength="400" placeholder="Where, when, who is coming, budget, anything we should know"></textarea>' + napOpts() + '<button class="btn" type="submit">' + (who3 === 'Irene' ? 'There. Done.' : 'Here you are, Rose') + '</button><span class="of-err" style="color:#a01616;font-size:13px" hidden></span>';
        var hI = f.querySelector('#of-h'); if (editing) { f.querySelector('#of-n').value = me.name || ''; hI.value = me.reach || ''; f.querySelector('button.btn').textContent = 'Save the change'; f.querySelector('#of-g').value = me.msg || ''; var pp = f.querySelector('#of-p'); if (pp && me.nap) { pp.value = me.nap.id; } }         ch.appendChild(f); f.addEventListener('submit', function (e) {
          e.preventDefault(); var v = hI.value.trim(), m = /@/.test(v) ? 'Email' : 'Call', err = f.querySelector('.of-err'), okM = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), dg = v.replace(/\D/g, '');
          if (m === 'Email' ? !okM : dg.length < 7) { err.textContent = m === 'Email' ? 'Please type a valid email address.' : 'Please type an email address or a phone number with area code.'; err.hidden = false; hI.focus(); return; }
          me.name = f.querySelector('#of-n').value.trim() || 'friend'; me.reach = v; me.method = m; me.msg = (f.querySelector('#of-g').value || '').trim(); var pq = f.querySelector('#of-p'); me.nap = null; if (pq && pq.value) { me.nap = ((window.Napkins && Napkins.list()) || []).filter(function (n) { return String(n.id) === pq.value; })[0] || null; } me.how = (m === 'Email' ? 'email' : 'phone') + ' at ' + v; finish(who3, editing);
        }); f.querySelector('#of-n').focus();
      });
    }
    var RQ = ['Look at you, so young! I have luggage older than you, dear.', 'And such a clever one. I can always tell. Brains, good looks and a passport: a rare combination.', 'A face like that belongs on a travel poster, sweetheart. Not one of those sad ones. A happy one.', 'So young! When I was your age, traveling meant a bus to Tampa and a cheese sandwich.', 'You have such good taste, dear. I can tell by the way you stand. Nobody slouches into a Caribbean suite.', 'You look like someone who tips the bellhop and reads the map. I adore that.', 'Sharp as a tack, you are. Most people ask for the cheapest. You ask for the best.', 'You are far too handsome to spend the weekend at home. I will not allow it.', 'At your age I thought all-inclusive was a kind of uncle. You are clearly smarter than I was.'], rqLast = -1;
    function rq() { var i; do { i = Math.floor(Math.random() * RQ.length); } while (i === rqLast); rqLast = i; return RQ[i]; }
    function finish(w, again) {
      var t = again ? (w === 'Irene' ? 'Corrected: ' + me.name + ', ' + me.how + '. Do not change it again.' : 'There, ' + me.name + ', all fixed. I have your ' + me.how + ' written down properly now, dear.') : w === 'Irene' ? me.name + '. ' + me.how + '. Written down. Do not make me write it twice.' : 'Oh, ' + me.name + ', what a lovely name, dear. ' + rq() + ' By ' + me.how + ', wonderful, I have it written down very carefully.';
      t += me.nap ? (w === 'Irene' ? ' The napkin goes with it: ' + me.nap.title + '.' : ' And I see you brought a napkin, ' + me.nap.title + '. Clever you, I will keep it clipped to your message.') : me.msg ? (w === 'Irene' ? ' Your note is on the file.' : ' And your little note is tucked in too.') : '';
      show(w, t, (me.nap ? [{ t: 'Book the napkin deal', go: function () { bookIntake(w, me.nap); } }] : []).concat([{ t: 'Continue', go: function () { if (w === 'Irene') { ireneHelp(true); } else { roseHelp(true); } } }, { t: 'Edit my name or contact', alt: 1, go: function () { askForm(w, true); } }]));
    }
    /* Rose, once she has the name and the best way to reach you, asks what she can do and tries to help with booking or anything else on the site */
    var ROUTES = [[/flight|fly|plane|airfare|airline/, '#flights', 'the flights desk'], [/hotel|resort|stay|sandals|beach|all.?inclusive/, '#hotelquiz', 'the resort match quiz'], [/cruise|ship|sail/, '#cruisequiz', 'the cruise match quiz'], [/park|disney|universal|theme|ride/, '#parkquiz', 'the theme park quiz'], [/tour|excursion|day trip|walk/, '#tourquiz', 'the tour quiz'], [/rental|vrbo|airbnb|condo|villa|cottage/, 'https://vrbo.com/affiliates/vrbo-home.ymMp6ZI', 'Vrbo for vacation rentals'], [/family|kids|children/, '#familyquiz', 'the family quiz'], [/last.?minute|cheap|bargain/, '#lastminute', 'the last-minute deals'], [/value|budget|affordable/, '#value', 'the value picks'], [/splurge|luxury|fancy/, '#splurge', 'the splurge picks'], [/news|article|story/, '#news', 'the news'], [/journal|blog|read/, '#blog', 'the journal'], [/shop|buy|gift|souvenir/, '#shop', 'the shop'], [/game|arcade|play|fun/, '#games', 'the arcade'], [/drink|bar|cocktail|bartender/, '#bar', 'the bar'], [/contact|agent|person|human|call/, '#agent', 'a proper agent']];
    function roseGo(h, label) { show('Rose', 'Of course, dear. I will send you to ' + label + '. Off you go, and mind the carpet. Do come back and let me book you something lovely.', [{ t: 'Go there now', go: function () { if (/^http/.test(h)) { window.open(h, '_blank', 'noopener'); } else { location.hash = h; } } }, { t: 'Something else, Rose', alt: 1, go: function () { roseHelp(false); } }]); }
    var rdeck = null, rpos = 0, rsub = null, rlab = '';
    /* what the visitor typed -> the matching offers on this site */
    var TOPICS = [
      [/luxur|five.?star|5.?star|fancy|upscale|high.?end|premium|splurge|spoil|villa|overwater|suite|first class|posh/, 'luxury', function (d) { return d.price >= 2000 || /luxury|five-star|villa|overwater|suite/i.test(d.title); }],
      [/cheap|budget|afford|bargain|save|inexpensive|under/, 'budget-friendly', function (d) { return d.price <= 1500; }],
      [/cruise|ship|sail/, 'cruise', function (d) { return /cruise/i.test(d.type + ' ' + d.title); }],
      [/romance|romantic|honeymoon|anniversary|couple/, 'romantic', function (d) { return /romance|overwater|villa|suite|all-inclusive|sandals/i.test(d.type + ' ' + d.title); }],
      [/family|kids|child|disney|universal|orlando|theme park|park/, 'family', function (d) { return /orlando|theme|park|family/i.test(d.title + ' ' + d.place); }],
      [/beach|resort|all.?inclusive|cancun|caribbean|island|hawaii|tropical|sun/, 'beach and resort', function (d) { return /all-inclusive|resort|cancun|caribbean|hawaii|pacific|villa|sandals/i.test(d.type + ' ' + d.title + ' ' + d.place); }]
    ];
    function topicDeals(q) {
      var DL = (root.DEALS || []).filter(function (d) { return !d.sample && d.url; });
      for (var i = 0; i < TOPICS.length; i++) { if (TOPICS[i][0].test(q)) { var m = DL.filter(TOPICS[i][2]); if (m.length) { return { label: TOPICS[i][1], list: m.sort(function (a, b) { return b.price - a.price; }) }; } } }
      return null;
    }
    function roseDeals(next, subset, label) {
      if (subset !== undefined) { rsub = subset; rlab = label || ''; next = false; } else if (next !== true) { rsub = null; rlab = ''; }
      var DL = rsub || (root.DEALS || []).filter(function (d) { return !d.sample && d.url; }), pick = [], wrapped = false;
      if (!rdeck || !next || rdeck.length !== DL.length) { rdeck = rlab ? DL.slice() : DL.slice().sort(function () { return Math.random() - .5; }); rpos = 0; }
      else { rpos += 3; if (rpos >= rdeck.length) { rpos = 0; wrapped = true; } }
      pick = rdeck.slice(rpos, rpos + 3);
      if (!pick.length) { show('Rose', 'Oh dear, the deals binder is empty today. Let me get you to a proper agent, sweetheart.', [{ t: 'Talk to an agent', go: function () { location.hash = '#agent'; } }, { t: 'Something else', alt: 1, go: function () { roseHelp(false); } }]); return; }
      show('Rose', (wrapped ? 'That is every ' + (rlab ? rlab + ' ' : '') + 'one in my binder, dear, so we start over. ' : rlab ? 'Oh, ' + rlab + '! I knew you had taste, dear. Here are the ' + rlab + ' ones in my binder. ' : 'Here are a few lovely ones I have in my binder, dear. ') + 'Offers ' + (rpos + 1) + ' to ' + (rpos + pick.length) + ' of ' + rdeck.length + '. Tap the one that catches your eye.', pick.map(function (d) { return { t: d.title.slice(0, 48) + (d.title.length > 48 ? '...' : '') + ' (' + money(d.price) + ')', go: function () { roseDeal(d); } }; }).concat([{ t: 'Show me others', alt: 1, go: function () { roseDeals(true); } }, { t: 'Something else', alt: 1, go: function () { roseHelp(false); } }]));
    }
    function roseDeal(d) {
      show('Rose', d.title + '. ' + d.place.replace(/\s*\(.*?\)\s*$/, '') + '. ' + money(d.price) + ' ' + String(d.per || '').split(';')[0] + '. ' + (d.blurb || '') + ' Oh, ' + me.name + ', you have taste, I knew it. ' + rq() + ' This one would suit you so well, and prices do wander off. Shall I save a booking request for you, dear?', [{ t: 'Yes, save my booking', go: function () { bookIntake('Rose', d); } }, { t: 'I will book it myself', go: function () { window.open(d.url, '_blank', 'noopener'); } }, { t: 'Partner booking engine', alt: 1, go: function () { window.open(TIFLY, '_blank', 'noopener'); } }, { t: 'Other deals', alt: 1, go: function () { roseDeals(true); } }, { t: 'Not today, Rose', alt: 1, go: function () { roseNudge(d); } }]);
    }
    /* Rose or Irene takes the trip details, saves the booking request with the contact already given, and hands it over for the agent's quote */
    function bookIntake(w, d) {
      show(w, w === 'Rose' ? 'Wonderful, ' + me.name + '. I am saving your details with the booking right now. Just two little things, dear: how many of you are traveling, and roughly when?' : 'Right. I have your ' + me.how + '. Travelers. Dates. Quickly.', [], function () {
        var f = document.createElement('form'); f.className = 'of-f'; f.innerHTML = '<label for="of-t">How many travelers</label><select id="of-t"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6 or more</option></select><label for="of-d">Roughly when</label><input id="of-d" type="text" maxlength="60" placeholder="March, a week in June, flexible..."><button class="btn" type="submit">' + (w === 'Rose' ? 'Save my booking, Rose' : 'There. Book it.') + '</button>';
        ch.appendChild(f); f.addEventListener('submit', function (e) {
          e.preventDefault(); var n = f.querySelector('#of-t').value, dt = f.querySelector('#of-d').value.trim() || 'flexible', d2 = Object.assign({}, d, { notes: n + ' traveler' + (n === '1' ? '' : 's') + ', ' + dt, source: w + ', travel agency' }); if (me.msg) { d2.notes += ' | Message: ' + me.msg; } if (me.nap && me.nap.title !== d.title) { d2.notes += ' | Also interested in: ' + me.nap.title + (me.nap.url ? ' ' + me.nap.url : ''); }
          show(w, w === 'Rose' ? 'There we are, dear. Saved. Your name and ' + me.how + ' are already on it, so just tick the little box and press send, and an agent will come back to you with a quote.' : 'Saved. Tick the box, press send. Do not dawdle.', [{ t: 'Review and send', go: function () { DealRequest.open(d2, { prefill: { name: me.name, reach: me.reach, method: me.method } }); } }, { t: 'Other deals', alt: 1, go: function () { if (w === 'Rose') { roseDeals(); } else { ireneSell(null, 'deal'); } } }]);
        });
        f.querySelector('#of-d').focus();
      });
    }
    function roseNudge(d) { show('Rose', 'Are you sure, sweetheart? A clever one like you should not miss out. Prices do change, and I would hate for you to miss ' + d.title.slice(0, 50) + '. Shall I at least have an agent hold the details for you? No obligation at all.', [{ t: 'Alright, have an agent follow up', go: function () { bookIntake('Rose', d); } }, { t: 'Show me something else', go: function () { roseDeals(); } }, { t: 'Something else on the site', alt: 1, go: function () { roseHelp(false); } }]); }
    function advisorUrl() { return (root.AGENCY && (root.AGENCY.chooseAdvisorUrl || root.AGENCY.website)) || '#agent'; }
    function chooseAdv(w, again) {
      var go = { t: 'I still want to choose an advisor', go: function () { location.hash = 'agent'; } };
      var back = { t: 'Fine, you win. Keep it a secret', alt: 1, go: function () { if (w === 'Irene') { ireneHelp(false); } else { roseHelp(false); } } };
      if (again) { show(w, w === 'Irene' ? 'Fine. Go. The link is right here. Do not say I did not warn you.' : 'Of course, dear. It is your trip and your choice. The link is right here, and we will be here if you change your mind.', [go, back]); return; }
      show(w, w === 'Irene' ? 'Choose your own? Why? So you can stand in a line? Our advisor is a secret for a reason. Reveal one and everyone wants the same one. Stay. I will find you a trip. Quickly.' : 'Oh sweetheart, are you sure? Our advisor is a bit of a secret for a reason, and the surprise is half the fun. Let me find you something wonderful first. No obligation at all.', [{ t: 'Alright, I will stay', go: function () { if (w === 'Irene') { ireneHelp(false); } else { roseHelp(false); } } }, { t: 'No, I want to choose an advisor', go: function () { chooseAdv(w, true); } }]);
    }
    function roseHelp(first) {
      show('Rose', (first ? 'Now then, ' + me.name + ', what can I do to help you today? ' : 'What else can I do for you, dear? ' + rq() + ' ') + 'I would love to get you booked on something wonderful, so shall we find you a trip? Or I can help with anything else on the site. Just tell me what you are looking for.', [
        { t: 'Book me a trip, Rose', go: function () { roseDeals(false); } }, { t: 'Flights', go: function () { roseGo('#flights', 'the flights desk'); } }, { t: 'Match quizzes', go: roseQuiz }, { t: 'I need someone right now', alt: 1, go: function () { escalate('Rose'); } }, { t: 'Speak to Irene', alt: 1, go: function () { askForm('Irene'); } }, { t: 'I want to choose an advisor', alt: 1, go: function () { chooseAdv('Rose'); } }, { t: 'Back to the lobby', alt: 1, go: function () { location.hash = '#lobby'; } }
      ], function () {
        var f = document.createElement('form'); f.className = 'of-f'; f.innerHTML = '<label for="of-q">Ask Rose anything about the site</label><input id="of-q" type="text" maxlength="120" placeholder="cruises, a beach trip, the shop..."><button class="btn alt" type="submit">Ask</button>';
        ch.appendChild(f); f.addEventListener('submit', function (e) { e.preventDefault(); roseAsk(f.querySelector('#of-q').value.toLowerCase()); });
      });
    }
    function roseQuiz() { show('Rose', 'Quizzes are so much fun, dear. Which one?', [{ t: 'Resort match', go: function () { roseGo('#hotelquiz', 'the resort match quiz'); } }, { t: 'Cruise match', go: function () { roseGo('#cruisequiz', 'the cruise match quiz'); } }, { t: 'Theme parks', go: function () { roseGo('#parkquiz', 'the theme park quiz'); } }, { t: 'Tours', go: function () { roseGo('#tourquiz', 'the tour quiz'); } }, { t: 'Rentals', go: function () { roseGo('https://vrbo.com/affiliates/vrbo-home.ymMp6ZI', 'Vrbo for vacation rentals'); } }, { t: 'Back', alt: 1, go: function () { roseHelp(false); } }]); }
    /* someone urgent or upset goes to a real person: the Activate Agent form or the agency phone number */
    var URGENT = /immediate|right now|right away|urgent|emergency|asap|speak (to|with) (someone|a person|a human|somebody|an agent|a manager)|talk (to|with) (someone|a person|a human|somebody|an agent|a manager)|real person|human|manager|supervisor|upset|angry|mad\b|furious|annoyed|frustrat|complain|complaint|problem with|refund|cancel|ripped off|scam|terrible|awful|unhappy|disappointed|not happy|stranded|lost my|help me now/i;
    /* what the agents know about the rest of the site: keywords people ask about, and where they live */
    var KB = [
      { re: /rabbit|penthouse|white rabbit|wonderland|rabbit hole/, r: ['Oh... the rabbit hole. Yes, dear, it is on this site. It is a very old television in the penthouse, and it plays the strangest things. The way up is the rabbit key, which hangs in the cubby under the PENTHOUSE plaque at the front desk. Marisol has it, though she gets nervous when you ask. Take the key to the lobby elevator, put it in the slot, and up you go.', 'rabbit key'], i: ['The rabbit hole. The penthouse television. Do not ask me what it shows, I do not watch it. The key is at the front desk, under the PENTHOUSE plaque. Marisol gives it to you. You put it in the slot in the lobby elevator. That is all there is to it.', 'rabbit key'], go: [['Go to the front desk (the key)', '#desk'], ['Go to the lobby (the elevator)', '#lobby'], ['Unexplained places and trips', '#unexplained']] },
      { re: /unexplained|haunted|ghost|paranormal|mysterious|strange (place|trip)|spooky|creepy|stories nobody/, r: ['Oh, you like a mystery, how clever. We have a whole page of unexplained places and trips, dear, each with a story nobody can quite explain. Marisol at the front desk can tell you about them too.', 'unexplained places'], i: ['Unexplained places and trips. There is a page. Each one has a story nobody can explain. Go and look, then book one.', 'unexplained places'], go: [['Unexplained places', '#unexplained'], ['Ask Marisol at the desk', '#desk']] },
      { re: /ufo|alien|abduct|flying saucer/, r: ['Aliens! Oh, I do hope they are friendly, dear. There is an abduction game here on the site, if you would like to see for yourself.', 'the UFO game'], i: ['UFOs. There is a game. Go and play it, then come back and book something.', 'the UFO game'], go: [['The UFO abduction game', '#ufoabduct']] },
      { re: /bigfoot|sasquatch|yeti/, r: ['Bigfoot, how exciting. There is a Bigfoot night game on the site, dear. I would take a torch.', 'the Bigfoot game'], i: ['Bigfoot. There is a game. Do not wander off the path.', 'the Bigfoot game'], go: [['Bigfoot night', '#bigfoot']] },
      { re: /flat earth|conspiracy/, r: ['Oh, the flat earth people. We have a page for that, dear, and I try not to take a side. I fly a lot and it is certainly round enough for me.', 'the flat earth page'], i: ['Flat earth. There is a page. The earth is round. I have flown it.', 'the flat earth page'], go: [['The flat earth page', '#flatearth']] },
      { re: /pirate/, r: ['Pirates, how wonderful. There is a pirate game here, dear. Mind your treasure.', 'the pirates game'], i: ['Pirates. There is a game. Go.', 'the pirates game'], go: [['Pirates', '#pirates']] },
      { re: /submarine|sub\b|trench|deep sea|ocean floor/, r: ['The deep sea, how brave. We have a submarine and a trench game on the arcade side, dear.', 'the submarine game'], i: ['Submarine. Trench. They are games. Go.', 'the submarine game'], go: [['Submarine', '#submarine'], ['The trench', '#trench']] }
    ];
    function siteInfo(w, q) {
      for (var k = 0; k < KB.length; k++) { if (KB[k].re.test(q)) { var e = KB[k], t = w === 'Rose' ? e.r[0] : e.i[0]; show(w, t, e.go.map(function (g) { return { t: g[0], go: function () { location.hash = g[1]; } }; }).concat([{ t: 'Something else', alt: 1, go: function () { if (w === 'Rose') { roseHelp(false); } else { ireneHelp(false); } } }])); return true; } }
      return false;
    }
    function escalate(w) {
      show(w, w === 'Rose' ? 'Oh, sweetheart, I am so sorry. For something like that you need a real person right away, and the best way is to ask an agent through the form. They will look after you properly.' : 'Upset. Urgent. Fine. Do not shout at me, shout at someone with authority. Ask an agent through the form. Now.', [{ t: 'Ask an agent now', go: function () { location.hash = '#agent'; } }, { t: 'Back', alt: 1, go: function () { if (w === 'Rose') { roseHelp(false); } else { ireneHelp(false); } } }]);
    }
    function roseAsk(q) {
      if (URGENT.test(q)) { escalate('Rose'); return; }
      if (!q.trim()) { roseHelp(false); return; }
      if (siteInfo('Rose', q)) { return; }
      var tp = topicDeals(q); if (tp) { roseDeals(false, tp.list, tp.label); return; }
      if (/deal|book|trip|vacation|holiday|travel|price|quote/.test(q)) { roseDeals(); return; }
      for (var i = 0; i < ROUTES.length; i++) { if (ROUTES[i][0].test(q)) { roseGo(ROUTES[i][1], ROUTES[i][2]); return; } }
      show('Rose', 'Hmm, I am not sure I know that one, sweetheart, but I would hate to leave you stuck. Shall I get one of the agents to look into it properly?', [{ t: 'Yes, ask an agent', go: function () { location.hash = '#agent'; } }, { t: 'Let me try again', alt: 1, go: function () { roseHelp(false); } }]);
    }
    /* Irene: bossy. Finds out what you need and pushes you to buy: affiliate link, partner booking engine, an agent, or the Activate Agent form */
    var TIFLY = 'https://vacations.travelimpressions.com/search/?plcode=908472ROSO';
    function dealsOf(re) { var D = (root.DEALS || []).filter(function (d) { return !d.sample && d.url && (!re || re.test(d.type + ' ' + d.title + ' ' + d.place)); }); return D; }
    function ireneHelp(first) {
      show('Irene', (first ? me.name + '. Now. ' : 'Well? ') + 'What do you need? Flights, a resort, a cruise, a park? Say it. And do not tell me you are just looking. Nobody comes up seven floors to just look.', [
        { t: 'A beach or resort', go: function () { ireneSell(/sandals|hotel|resort|beach/i, 'resort'); } }, { t: 'A cruise', go: function () { ireneSell(/cruise/i, 'cruise'); } }, { t: 'Flights', go: function () { ireneGo('#flights', 'flights'); } }, { t: 'Anything, I just want a deal', go: function () { ireneSell(null, 'deal'); } }, { t: 'I am just looking', alt: 1, go: ireneLook }, { t: 'I need someone right now', alt: 1, go: function () { escalate('Irene'); } }, { t: 'Speak to Rose', alt: 1, go: function () { askForm('Rose'); } }, { t: 'I want to choose an advisor', alt: 1, go: function () { chooseAdv('Irene'); } }
      ], function () {
        var f = document.createElement('form'); f.className = 'of-f'; f.innerHTML = '<label for="of-q">Tell Irene what you need. Briefly.</label><input id="of-q" type="text" maxlength="120" placeholder="Disney in March, anniversary trip, cheap flights..."><button class="btn alt" type="submit">Tell her</button>';
        ch.appendChild(f); f.addEventListener('submit', function (e) { e.preventDefault(); ireneAsk(f.querySelector('#of-q').value.toLowerCase()); });
      });
    }
    function ireneGo(h, what) { show('Irene', 'Fine. ' + what.charAt(0).toUpperCase() + what.slice(1) + '. Go. And when you have found something, you BOOK it. You do not wander off and think about it.', [{ t: 'Go there now', go: function () { if (/^http/.test(h)) { window.open(h, '_blank', 'noopener'); } else { location.hash = h; } } }, { t: 'Never mind, sell me a trip', alt: 1, go: function () { ireneSell(null, 'deal'); } }]); }
    function ireneLook() { show('Irene', '"Just looking." Hmm. Looking costs nothing and buys nothing. I have a queue of people who also "just looked" and now they are on beaches. So: is it the price, the dates or nerve?', [{ t: 'The price', go: function () { ireneCheap(); } }, { t: 'The dates', go: function () { ireneDates(); } }, { t: 'Nerve', go: function () { ireneSell(null, 'deal'); } }, { t: 'I really must go', alt: 1, go: ireneLeave }]); }
    function ireneDates() { show('Irene', 'Then you do not pick dates. The agents pick dates. You hand in the form and they find something that fits. It is not complicated. I have made it simple for you.', [{ t: 'Fill in the Activate Agent form', go: function () { location.hash = '#agent'; } }, { t: 'Have an agent call me about a deal', go: function () { var d = dealsOf()[0]; if (d) { bookIntake('Irene', d); } else { location.hash = '#agent'; } } }, { t: 'Back', alt: 1, go: function () { ireneHelp(false); } }]); }
    function ireneLeave() { show('Irene', 'Leaving. Fine. Go. But your ' + me.how + ' stays on my desk and I will use it. NEXT!', [{ t: 'Back to the waiting room', alt: 1, go: backWait }, { t: 'Back to the lobby', alt: 1, go: function () { location.hash = '#lobby'; } }, { t: 'Wait, sell me something', go: function () { ireneSell(null, 'deal'); } }]); }
    function ireneCheap() { var D = dealsOf().sort(function (a, b) { return a.price - b.price; }); if (!D.length) { ireneDates(); return; } ireneDeal(D[0], 'Price, is it. Then take the cheapest thing in my binder. '); }
    function ireneSell(re, what) { var D = dealsOf(re); if (!D.length) { D = dealsOf(); } if (!D.length) { ireneDates(); return; } D.sort(function () { return Math.random() - .5; }); ireneDeal(D[0], 'You need a ' + what + '. Good. Take this one. '); }
    function ireneDeal(d, lead) {
      show('Irene', lead + d.title + '. ' + d.place.replace(/\s*\(.*?\)\s*$/, '') + '. ' + money(d.price) + ' ' + String(d.per || '').split(';')[0] + '. ' + (d.blurb || '') + ' It is a good price. Stop dithering and book it. How, is up to you.', [
        { t: 'Book it now (partner link)', go: function () { window.open(d.url, '_blank', 'noopener'); } }, { t: 'Partner booking engine', go: function () { window.open(TIFLY, '_blank', 'noopener'); } }, { t: 'Have an agent book it', go: function () { bookIntake('Irene', d); } }, { t: 'Activate Agent form', go: function () { location.hash = '#agent'; } }, { t: 'Too expensive', alt: 1, go: ireneCheap }, { t: 'Not now', alt: 1, go: ireneLook }
      ]);
    }
    function ireneAsk(q) {
      if (URGENT.test(q)) { escalate('Irene'); return; }
      if (!q.trim()) { ireneHelp(false); return; }
      if (siteInfo('Irene', q)) { return; }
      var tp = topicDeals(q); if (tp) { var tl = tp.list; ireneDeal(tl[Math.floor(Math.random() * tl.length)], tp.label.charAt(0).toUpperCase() + tp.label.slice(1) + '. Finally, a decision. Take this one. '); return; }
      if (/flight|fly|plane|airfare/.test(q)) { ireneGo('#flights', 'flights'); return; }
      if (/cruise|ship|sail/.test(q)) { ireneSell(/cruise/i, 'cruise'); return; }
      if (/hotel|resort|beach|sandals|stay|honeymoon|anniversary/.test(q)) { ireneSell(/sandals|hotel|resort|beach/i, 'resort'); return; }
      if (/park|disney|universal|orlando|kids|family/.test(q)) { ireneSell(/hotel|park|orlando|disney|universal/i, 'family trip'); return; }
      if (/agent|person|human|form|contact/.test(q)) { location.hash = '#agent'; return; }
      show('Irene', 'I did not ask for a speech. I asked what you need. Since you cannot decide, I will decide. You are going on a trip.', [{ t: 'Fine, sell me one', go: function () { ireneSell(null, 'deal'); } }, { t: 'Try again', alt: 1, go: function () { ireneHelp(false); } }]);
    }
    function pickWindow() { show('Reception', 'Two windows are free. Irene is on the left and Rose is on the right. Whose window?', [{ t: 'Irene\'s window', go: function () { askForm('Irene'); } }, { t: 'Rose\'s window', go: function () { askForm('Rose'); } }]); }
    function backWait() { mode = 'wait'; cam.tz = 1; cam.tcx = 400; cam.tcy = 235; bub.hidden = true; schedNext(); }
    function goDesk() { if (mode !== 'wait') { return; } mode = 'desk'; nextB.hidden = true; tone(660, .2); cam.tz = 2.3; cam.tcx = 400; cam.tcy = 240; bub.hidden = true; timers.push(setTimeout(pickWindow, calm ? 100 : 1300)); }
    nextB.addEventListener('click', goDesk);
    function schedNext() { if (mode !== 'wait') { return; } timers.push(setTimeout(function () { if (mode !== 'wait') { return; } nextB.hidden = false; tone(520, .18); setTimeout(function () { tone(620, .22); }, 160); timers.push(setTimeout(function () { nextB.hidden = true; schedNext(); }, 2600)); }, 5000)); }
    function group(kind) {
      var d = destFor(kind), nm = kind === 'family' ? 'The family of five' : kind === 'elder' ? 'The couple' : 'The young couple';
      var line = d ? (kind === 'family' ? 'We are off to ' : kind === 'elder' ? 'We have been planning this one for years: ' : 'It is our first trip together: ') + d.title + '. ' + d.place.replace(/\s*\(.*?\)\s*$/, '') + '. From ' + money(d.price) + ' ' + (d.per || '').split(';')[0] + '.' : 'We are still choosing. Ask the agents what is on offer today.';
      show(kind === 'family' ? 'The family' : kind === 'elder' ? 'The elderly couple' : 'The young couple', line, (d && d.url ? [{ t: 'See this deal', go: function () { window.open(d.url, '_blank', 'noopener'); } }] : []).concat(d ? [{ t: 'Ask an agent about this deal', go: function () { DealRequest.open({ title: d.title, place: d.place, price: d.price, per: d.per, blurb: d.blurb, url: d.url, source: 'Secret Agent travel desk' }); } }] : []).concat([{ t: 'Never mind', alt: 1, go: function () { bub.hidden = true; } }]));
    }
    cv.addEventListener('click', function (e) {
      if (mode !== 'wait') { return; } var p = px(e), best = null; var pst = posterAt(p); if (pst) { try { window.open(pst.url, '_blank', 'noopener,noreferrer'); } catch (x) { } show('Reception', 'The ' + pst.name.charAt(0) + pst.name.slice(1).toLowerCase() + ' poster opens our partner page in a new tab.', [{ t: 'Back to the waiting room', alt: 1, go: backWait }]); return; } FOLK.forEach(function (q) { if (Math.abs(p.x - q.x) < 28 * q.s * 1.4 + 6 && p.y > q.fy - 190 * q.s && p.y < q.fy + 6) { best = q; } }); if (best) { group(best.kind); return; }
      if (cubHit(p)) { location.hash = '#flights'; return; }
      if (p.x > 230 && p.x < 570 && p.y > 110 && p.y < 300) { goDesk(); }
    });
    cv.addEventListener('pointermove', function (e) { var p = px(e); hover = ''; if (mode === 'wait' && posterAt(p)) { cv.style.cursor = 'pointer'; return; } FOLK.forEach(function (q) { if (Math.abs(p.x - q.x) < 28 * q.s * 1.4 + 6 && p.y > q.fy - 190 * q.s && p.y < q.fy + 6) { hover = q.id; } }); cubHover = mode === 'wait' && cubHit(p); cv.style.cursor = hover || cubHover || (p.x > 230 && p.x < 570 && p.y > 110 && p.y < 300) ? 'pointer' : 'default'; });
    /* ------------------------------------------------ the room, painted once */
    var BG = document.createElement('canvas'); BG.width = W * dpr; BG.height = H * dpr; (function () {
      var g = BG.getContext('2d'), i, q; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var wl = g.createLinearGradient(0, 0, 0, 262); wl.addColorStop(0, '#ffffff'); wl.addColorStop(1, '#d6e7f5'); g.fillStyle = wl; g.fillRect(0, 0, W, 262);
      g.fillStyle = '#1d5fa8'; g.fillRect(0, 214, W, 48); g.fillStyle = '#e2be60'; g.strokeStyle = '#e2be60'; g.lineWidth = 1; for (i = 0; i < 20; i++) { g.fillRect(i * 42 + 8, 216, 3, 44); g.beginPath(); g.moveTo(i * 42 + 29, 216); g.lineTo(i * 42 + 37, 238); g.lineTo(i * 42 + 29, 260); g.lineTo(i * 42 + 21, 238); g.closePath(); g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = '#e2be60'; g.fillRect(0, 212, W, 4);
      var fl = g.createLinearGradient(0, 262, 0, H); fl.addColorStop(0, '#7fb2e0'); fl.addColorStop(1, '#2a73bd'); g.fillStyle = fl; g.fillRect(0, 262, W, H - 262);
      g.fillStyle = 'rgba(255,255,255,.55)'; for (i = 0; i < 14; i++) { for (q = 0; q < 9; q++) { if ((i + q) % 2) { g.fillRect(i * 62 - 20 + q * 12, 266 + q * 22, 58, 20); } } }
      /* window onto the sunset city and posters */
      g.fillStyle = '#e2be60'; g.fillRect(24, 40, 150, 120); var wg = g.createLinearGradient(0, 46, 0, 154); wg.addColorStop(0, '#2a73bd'); wg.addColorStop(1, '#ffe0a0'); g.fillStyle = wg; g.fillRect(30, 46, 138, 108); g.fillStyle = '#0f3e75'; for (i = 0; i < 9; i++) { g.fillRect(30 + i * 15, 154 - 20 - (i * 37 % 40), 13, 20 + (i * 37 % 40)); } g.fillStyle = '#e2be60'; g.fillRect(97, 46, 4, 108);
      POSTERS.map(function (q) { return [q.x, 40, q.bg, q.fg, q.name]; }).forEach(function (p) { g.fillStyle = '#e2be60'; g.fillRect(p[0] - 3, p[1] - 3, 58, 82); g.fillStyle = p[2]; g.fillRect(p[0], p[1], 52, 76); g.fillStyle = p[3]; g.beginPath(); g.arc(p[0] + 26, p[1] + 28, 12, 0, 7); g.fill(); g.fillRect(p[0] + 8, p[1] + 52, 36, 3); g.font = '700 7px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText(p[4], p[0] + 26, p[1] + 68); });
      g.fillStyle = '#f7efd8'; g.beginPath(); g.arc(412, 40, 20, 0, 7); g.fill(); g.strokeStyle = '#e2be60'; g.lineWidth = 3; g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.moveTo(412, 40); g.lineTo(412, 28); g.moveTo(412, 40); g.lineTo(422, 44); g.stroke();
       g.save(); g.strokeStyle = '#e2be60'; g.lineWidth = 2; for (i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(400, 56); g.lineTo(400 + i * 34, 4); g.stroke(); } g.beginPath(); g.arc(400, 56, 150, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(400, 56, 190, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); g.restore(); g.fillStyle = '#0f3e75'; g.fillRect(250, 60, 300, 34); g.strokeStyle = '#e2be60'; g.lineWidth = 2; g.strokeRect(250, 60, 300, 34); g.fillStyle = '#ffe28a'; g.font = '700 17px "IBM Plex Mono",monospace'; g.textAlign = 'center'; g.fillText('TRAVEL AGENCY', 400, 83); g.fillStyle = '#0f3e75'; g.font = '700 8px "IBM Plex Mono",monospace'; g.fillText('PLEASE WAIT FOR YOUR NUMBER', 400, 108);
      g.fillStyle = 'rgba(255,240,190,.5)'; for (i = 0; i < 4; i++) { g.beginPath(); g.ellipse(120 + i * 190, 6, 34, 5, 0, 0, 7); g.fill(); }
    }());
    function palm(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#e2be60'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-14, -26); g.lineTo(14, -26); g.lineTo(18, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-14, -26, 8, 26); g.strokeStyle = '#b8902e'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(6, -80, -2, -128); g.stroke(); g.strokeStyle = '#e2be60'; g.lineWidth = 2; g.stroke();
      for (var i = 0; i < 7; i++) { var a = -Math.PI * .95 + i * (Math.PI * .9 / 6), fx = -2 + Math.cos(a) * 58, fy2 = -128 + Math.sin(a) * 30 + 22; var gg = g.createLinearGradient(-2, -128, fx, fy2); gg.addColorStop(0, '#3b86d1'); gg.addColorStop(1, '#1d5fa8'); g.fillStyle = gg; g.beginPath(); g.moveTo(-2, -130); g.quadraticCurveTo((-2 + fx) / 2, -150 + Math.sin(a) * 20, fx, fy2); g.quadraticCurveTo((-2 + fx) / 2, -118 + Math.sin(a) * 10, -2, -126); g.fill(); } g.restore(); }
    function chair(g, x, fy, s) { g.save(); g.translate(x, fy); g.scale(s, s); g.fillStyle = '#1d5fa8'; g.beginPath(); g.roundRect ? g.roundRect(-26, -118, 52, 70, 8) : g.rect(-26, -118, 52, 70); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-22, -114, 8, 62); g.restore(); }
    function chairFront(g, x, fy, s) { g.save(); g.translate(x, fy); g.scale(s, s); var cg = g.createLinearGradient(0, -50, 0, 4); cg.addColorStop(0, '#3b86d1'); cg.addColorStop(1, '#14487f'); g.fillStyle = cg; g.beginPath(); g.roundRect ? g.roundRect(-30, -50, 60, 52, 8) : g.rect(-30, -50, 60, 52); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-30, -4, 60, 6); g.fillStyle = '#3a2a1a'; g.fillRect(-26, 2, 4, 10); g.fillRect(22, 2, 4, 10); g.restore(); }
    /* the flight info cubicle, against the left wall: fabric panels, a desk, a little terminal and a brass sign. Click it to go to the flight info desk. */
    var CUB = { x: 26, y: 150, w: 190, h: 154 };
    function cubHit(p) { return p.x > CUB.x && p.x < CUB.x + CUB.w && p.y > CUB.y && p.y < CUB.y + CUB.h; }
    function cubicle(c, t) {
      var x = CUB.x, y = CUB.y, w = CUB.w, h = CUB.h, hov = cubHover;
      c.save();
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + 4, y + h - 2, w, 8);
      var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#9fb2c6'); g.addColorStop(1, '#7c91a8'); c.fillStyle = g; c.fillRect(x, y, w, h);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (var i = x + 6; i < x + w; i += 6) { c.beginPath(); c.moveTo(i, y); c.lineTo(i, y + h); c.stroke(); }
      c.fillStyle = '#5f7288'; c.fillRect(x - 6, y - 4, 8, h + 4); c.fillRect(x + w - 2, y - 4, 8, h + 4); c.fillRect(x - 6, y - 8, w + 12, 8);
      c.fillStyle = '#d9b650'; c.fillRect(x + 28, y + 8, w - 56, 20); c.strokeStyle = '#7a5b12'; c.lineWidth = 2; c.strokeRect(x + 28, y + 8, w - 56, 20);
      c.fillStyle = '#2b2208'; c.font = '700 10px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('FLIGHT INFO', x + w / 2, y + 22);
      c.fillStyle = '#fff8c8'; c.save(); c.translate(x + 18, y + 42); c.rotate(-.07); c.fillRect(0, 0, 30, 24); c.fillStyle = '#b3140f'; c.font = '700 6px "IBM Plex Mono",monospace'; c.fillText('GATE', 15, 10); c.fillText('B7', 15, 19); c.restore();
      c.fillStyle = '#cfe3f5'; c.save(); c.translate(x + w - 50, y + 40); c.rotate(.06); c.fillRect(0, 0, 32, 22); c.fillStyle = '#0f3e75'; c.fillRect(4, 5, 24, 2); c.fillRect(4, 10, 18, 2); c.fillRect(4, 15, 22, 2); c.restore();
      c.fillStyle = '#b98a52'; c.fillRect(x - 2, y + h - 52, w + 4, 8); c.fillStyle = '#8a6330'; c.fillRect(x - 2, y + h - 44, w + 4, 44);
      c.fillStyle = '#c8bfa4'; c.fillRect(x + 22, y + h - 94, 54, 42); c.strokeStyle = '#1b1f33'; c.lineWidth = 2; c.strokeRect(x + 22, y + h - 94, 54, 42);
      c.fillStyle = '#0b2a6b'; c.fillRect(x + 28, y + h - 88, 42, 28); c.strokeStyle = '#7cf29a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 31, y + h - 70); c.lineTo(x + 40, y + h - 76); c.lineTo(x + 49, y + h - 68); c.lineTo(x + 66, y + h - 80); c.stroke();
      c.fillStyle = (Math.floor(t * 2) % 2) ? '#7cf29a' : '#1d5a34'; c.fillRect(x + 62, y + h - 58, 4, 3);
      c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + w - 60, y + h - 60); c.lineTo(x + w - 30, y + h - 66); c.lineTo(x + w - 24, y + h - 62); c.lineTo(x + w - 34, y + h - 58); c.lineTo(x + w - 52, y + h - 56); c.closePath(); c.fill(); c.strokeStyle = '#1b1f33'; c.lineWidth = 1.5; c.stroke();
      if (hov) { c.setLineDash([6, 4]); c.strokeStyle = 'rgba(255,211,74,.95)'; c.lineWidth = 3; c.strokeRect(x - 8, y - 10, w + 16, h + 12); c.setLineDash([]); }
      c.restore();
    }
    function drawRoom(t) {
      c.drawImage(BG, 0, 0, W, H);
      cubicle(c, t);
      palm(c, 40, 440, .7); palm(c, 768, 440, .75); palm(c, 252, 300, .45); palm(c, 552, 300, .45);
      /* the reception behind the glass: two agents at their desks */
      [[IRENE, '#fff'], [ROSE, '#fff']].forEach(function (a, i) { var q = a[0], nm = i ? 'Rose' : 'Irene'; if (!real(nm, true, RBF[nm], q.x, q.fy, q.s * 1.0, t, talk && who2 === nm) && P) { q.o.talk = talk && who2 === nm; P(c, q.x, q.fy, q.s, q.o, t, 0); } });
      var dg = c.createLinearGradient(0, 262, 0, 300); dg.addColorStop(0, '#ffffff'); dg.addColorStop(1, '#bcd4ea'); c.fillStyle = dg; c.fillRect(222, 262, 356, 42); c.fillStyle = '#e2be60'; c.fillRect(218, 258, 364, 7);
      [[330, 'IRENE'], [470, 'ROSE']].forEach(function (n) { c.fillStyle = '#0f3e75'; c.fillRect(n[0] - 22, 272, 44, 14); c.fillStyle = '#ffe28a'; c.font = '700 8px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText(n[1], n[0], 282); c.fillStyle = '#c9ced8'; c.fillRect(n[0] - 24, 242, 22, 14); c.fillStyle = '#2a4a6a'; c.fillRect(n[0] - 22, 244, 18, 9); });
      /* the glass partition with a hole to talk through */
      c.save(); c.beginPath(); c.rect(224, 112, 352, 148); c.arc(400, 238, 26, 0, 7, true); c.clip('evenodd');
      var gl = c.createLinearGradient(224, 112, 576, 260); gl.addColorStop(0, 'rgba(190,225,240,.30)'); gl.addColorStop(.5, 'rgba(210,235,245,.14)'); gl.addColorStop(1, 'rgba(170,210,230,.28)'); c.fillStyle = gl; c.fillRect(224, 112, 352, 148); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(250, 112); c.lineTo(290, 112); c.lineTo(250, 190); c.fill(); c.restore();
      c.strokeStyle = '#c9a24a'; c.lineWidth = 3; c.strokeRect(224, 112, 352, 148); c.lineWidth = 2; c.beginPath(); c.moveTo(400, 112); c.lineTo(400, 212); c.stroke(); c.beginPath(); c.arc(400, 238, 26, 0, 7); c.stroke(); c.fillStyle = '#c9a24a'; c.fillRect(222, 256, 356, 5);
      c.fillStyle = '#16120e'; c.fillRect(354, 124, 92, 22); c.fillStyle = '#ff9a3a'; c.font = '700 13px "IBM Plex Mono",monospace'; c.textAlign = 'center'; c.fillText('NEXT: ' + (1 + (Math.floor(t / 5) % 98)), 400, 140);
      /* waiting-area chairs, then the people sitting in them */
      FOLK.forEach(function (q) { if (q.seat) { chair(c, q.x, q.fy + 8, q.s * 1.05); } });
      FOLK.forEach(function (q, fi) { var o = q.o; o.talk = 0; var fem = !!(o.dress), flt = ['', 'brightness(.85)', 'sepia(.35)', 'saturate(.6) brightness(1.1)', 'brightness(.7) saturate(1.1)'][fi % 5]; if (!real('f' + fi, fem, flt, q.x, q.fy, q.s * 1.0, t, 0, q.seat ? 8 : 0) && P) { P(c, q.x, q.fy + (q.seat ? 8 : 0), q.s, o, t + q.x, 0); } if (q.seat) { chairFront(c, q.x, q.fy + 8, q.s * 1.05); } });
      if (mar.on) { if (!real('Marisol', true, '', mar.x, 452, .95, t, talk && who2 === 'Marisol') && P) { var o2 = MARI; o2.talk = talk && who2 === 'Marisol'; P(c, mar.x, 452, .86, o2, t, 0); } }

    }
    function frame(ts) {
      if (!sec.isConnected) { stop(); return; } var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; T += dt;
      cam.z += (cam.tz - cam.z) * Math.min(1, dt * 3); cam.cx += (cam.tcx - cam.cx) * Math.min(1, dt * 3); cam.cy += (cam.tcy - cam.cy) * Math.min(1, dt * 3);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-cam.cx, -cam.cy); drawRoom(T); c.restore();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    /* arriving from the front desk: Marisol shows you in */
    var fromMar = false; try { fromMar = sessionStorage.getItem('sam-office') === '1'; if (fromMar) { sessionStorage.removeItem('sam-office'); } } catch (e) { }
    if (fromMar) { mar.on = 1; show('Marisol', 'Here we are, the seventh floor. Please have a seat. Someone will call you when they are ready. Do not mind Irene. Everyone minds Irene.', [{ t: 'Thank you, Marisol', go: function () { bub.hidden = true; mar.on = 0; schedNext(); } }]); }
    else { schedNext(); }
  }
  root.Office = { html: html, mount: mount, stop: stop };
}(window));
