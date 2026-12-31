/* CASINO GAMES: playable blackjack and video poker (jacks or better) for the casino room.
   Play chips only. No money, no prizes. CasinoGames.html() returns the markup; one delegated listener runs the games. */
(function (root) {
  'use strict';
  var bank = 500, SU = ['♠', '♥', '♦', '♣'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  function deck() { var d = []; for (var s = 0; s < 4; s++) { for (var r = 0; r < 13; r++) { d.push({ r: r, s: s }); } } for (var i = d.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
  function card(c, hold, down) { if (down) { return '<span class="cg-c cg-dn" aria-label="Face-down card"></span>'; } var red = c.s === 1 || c.s === 2; return '<span class="cg-c' + (red ? ' red' : '') + (hold ? ' hold' : '') + '" aria-label="' + RK[c.r] + ' of ' + ['spades', 'hearts', 'diamonds', 'clubs'][c.s] + '"><b>' + RK[c.r] + '</b><i>' + SU[c.s] + '</i></span>'; }
  var CSS = '.un-c{display:inline-flex;align-items:center;justify-content:center;width:54px;height:78px;border-radius:8px;border:3px solid #fff;color:#fff;font:800 20px/1 Georgia,serif;box-shadow:0 2px 0 #0007;padding:0;position:relative}.un-c i{font-style:normal;font-size:26px}.un-c b{font-weight:800;text-shadow:0 1px 0 #0006}button.un-c{cursor:pointer;transition:transform .12s}button.un-c.ok{transform:translateY(-8px);outline:3px solid #ffd877}button.un-c:disabled{opacity:.55;cursor:default}.un-mid{display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;margin:4px 0}.un-sw{display:inline-block;width:16px;height:16px;border-radius:50%;border:2px solid #fff;vertical-align:-3px}.un-draw{min-height:44px;padding:0 16px;background:#ffd34a;color:#1b1f33;border:2px solid #1b1f33;border-radius:6px;font:700 14px "IBM Plex Sans",sans-serif;cursor:pointer}.un-hand{min-height:92px}' + '.cg{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:22px;margin-top:22px}.cg-g{background:radial-gradient(circle at 50% 30%,#0f6a3c,#07381f);border:6px solid #5a2a12;border-radius:22px;padding:18px;box-shadow:inset 0 0 40px rgba(0,0,0,.6);color:#f3ead3}.cg-g h2{margin:0 0 4px;font:800 22px "Playfair Display",Georgia,serif;color:#ffe9a8}.cg-g p{margin:0 0 8px;font:14px/1.45 Georgia,serif;color:#f3ead3}.cg-bank{font:700 13px "IBM Plex Mono",monospace;letter-spacing:.08em;color:#ffd877;margin:0 0 8px}.cg-row{display:flex;gap:6px;flex-wrap:wrap;min-height:78px;margin:6px 0}.cg-lab{font:700 11px "IBM Plex Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#cfe6dd;margin:8px 0 0}' +
    '.cg-c{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:52px;height:74px;border-radius:6px;background:#fffdf2;color:#1b1f33;border:2px solid #1b1f33;font:700 18px/1 Georgia,serif;box-shadow:0 2px 0 #00000055}.cg-c.red{color:#b3140f}.cg-c i{font-style:normal;font-size:22px}.cg-c.hold{transform:translateY(-8px);outline:3px solid #ffd877}.cg-dn{background:repeating-linear-gradient(45deg,#7d0c0a 0 6px,#b3140f 6px 12px)}button.cg-c{cursor:pointer}' +
    '.cg-btns{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}.cg-btns button,.cg-bet button{min-height:40px;padding:0 16px;background:#ffd34a;color:#1b1f33;border:2px solid #1b1f33;border-radius:6px;font:700 14px "IBM Plex Sans",sans-serif;cursor:pointer}.cg-btns button:disabled{opacity:.45;cursor:default}.cg-btns button.alt,.cg-bet button{background:#f3ead3}.cg-bet{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0}.cg-bet button.on{background:#ffd34a}.cg-msg{min-height:22px;margin:8px 0 0;font:700 14px "IBM Plex Mono",monospace;color:#ffe9a8}.cg-pay{font:12px/1.5 "IBM Plex Mono",monospace;color:#cfe6dd;margin:8px 0 0}';
  function css() { if (document.getElementById('cg-css')) { return; } var s = document.createElement('style'); s.id = 'cg-css'; s.textContent = CSS; document.head.appendChild(s); }
  function html(which) { css(); var G = { bj: '<div class="cg-g" data-bj></div>', vp: '<div class="cg-g" data-vp></div>', uno: '<div class="cg-g" data-uno></div>' }; return '<div class="cg" data-cg>' + (which && G[which] ? G[which] : G.bj + G.vp + G.uno) + '</div>'; }

  /* ---- blackjack ---- */
  var BJ = { d: [], p: [], h: [], bet: 25, st: 'bet', msg: 'Place your bet and deal.' };
  function val(h) { var t = 0, a = 0; h.forEach(function (c) { var v = c.r === 0 ? 11 : Math.min(10, c.r + 1); t += v; if (c.r === 0) { a++; } }); while (t > 21 && a) { t -= 10; a--; } return t; }
  function drawBJ(el) {
    var over = BJ.st === 'end', hide = BJ.st === 'play';
    el.innerHTML = '<h2>Blackjack</h2><p>Get closer to 21 than the dealer without going over. Blackjack pays 3 to 2. Play chips only.</p><p class="cg-bank">CHIPS: ' + bank + '</p>' +
      (BJ.st === 'bet' || over ? '<div class="cg-bet" role="group" aria-label="Bet size">' + [10, 25, 50, 100].map(function (b) { return '<button type="button" data-cg-a="bjbet" data-v="' + b + '" class="' + (BJ.bet === b ? 'on' : '') + '">' + b + '</button>'; }).join('') + '</div>' : '') +
      '<div class="cg-lab">Dealer' + (BJ.h.length && !hide ? ' (' + val(BJ.h) + ')' : '') + '</div><div class="cg-row">' + BJ.h.map(function (c, i) { return card(c, 0, hide && i === 1); }).join('') + '</div>' +
      '<div class="cg-lab">You' + (BJ.p.length ? ' (' + val(BJ.p) + ')' : '') + '</div><div class="cg-row">' + BJ.p.map(function (c) { return card(c); }).join('') + '</div>' +
      '<div class="cg-msg" role="status" aria-live="polite">' + BJ.msg + '</div><div class="cg-btns">' +
      (BJ.st === 'play' ? '<button type="button" data-cg-a="hit">Hit</button><button type="button" data-cg-a="stand">Stand</button><button type="button" class="alt" data-cg-a="dbl"' + (bank < BJ.bet || BJ.p.length !== 2 ? ' disabled' : '') + '>Double</button>' : '<button type="button" data-cg-a="deal"' + (bank < BJ.bet ? ' disabled' : '') + '>Deal</button>') +
      (bank < 10 ? '<button type="button" class="alt" data-cg-a="reset">Get more chips</button>' : '') + '</div>';
  }
  function bjEnd(el, res) {
    BJ.st = 'end'; var pv = val(BJ.p), dv = val(BJ.h);
    if (res === 'bj') { bank += Math.round(BJ.bet * 2.5); BJ.msg = 'Blackjack! Pays 3 to 2.'; } else if (res === 'bust') { BJ.msg = 'Bust at ' + pv + '. The house wins.'; } else if (dv > 21) { bank += BJ.bet * 2; BJ.msg = 'Dealer busts at ' + dv + '. You win!'; } else if (pv > dv) { bank += BJ.bet * 2; BJ.msg = 'You win, ' + pv + ' to ' + dv + '.'; } else if (pv === dv) { bank += BJ.bet; BJ.msg = 'Push. Your bet comes back.'; } else { BJ.msg = 'Dealer wins, ' + dv + ' to ' + pv + '.'; }
    drawBJ(el);
  }
  function bjAct(el, a, v) {
    if (a === 'bjbet') { BJ.bet = +v; drawBJ(el); return; }
    if (a === 'reset') { bank = 500; BJ.st = 'bet'; BJ.p = []; BJ.h = []; BJ.msg = 'Fresh stack. Place your bet.'; drawBJ(el); drawVP(document.querySelector('[data-vp]')); return; }
    if (a === 'deal') { if (bank < BJ.bet) { return; } bank -= BJ.bet; BJ.d = deck(); BJ.p = [BJ.d.pop(), BJ.d.pop()]; BJ.h = [BJ.d.pop(), BJ.d.pop()]; BJ.st = 'play'; BJ.msg = 'Hit, stand or double?'; if (val(BJ.p) === 21) { BJ.st = 'end'; bjEnd(el, val(BJ.h) === 21 ? 'push' : 'bj'); return; } drawBJ(el); return; }
    if (BJ.st !== 'play') { return; }
    if (a === 'hit') { BJ.p.push(BJ.d.pop()); if (val(BJ.p) > 21) { bjEnd(el, 'bust'); } else { drawBJ(el); } return; }
    if (a === 'dbl') { if (bank < BJ.bet) { return; } bank -= BJ.bet; BJ.bet *= 2; BJ.p.push(BJ.d.pop()); var again = BJ.bet / 2; if (val(BJ.p) > 21) { bjEnd(el, 'bust'); } else { while (val(BJ.h) < 17) { BJ.h.push(BJ.d.pop()); } bjEnd(el, 'cmp'); } BJ.bet = again; return; }
    if (a === 'stand') { while (val(BJ.h) < 17) { BJ.h.push(BJ.d.pop()); } bjEnd(el, 'cmp'); }
  }

  /* ---- video poker, jacks or better ---- */
  var PAY = [['Royal flush', 250], ['Straight flush', 50], ['Four of a kind', 25], ['Full house', 9], ['Flush', 6], ['Straight', 4], ['Three of a kind', 3], ['Two pair', 2], ['Jacks or better', 1]];
  var VP = { d: [], h: [], hold: [], st: 'bet', bet: 10, msg: 'Deal to start. Tap cards to hold, then draw.' };
  function rank(h) {
    var cnt = {}, su = {}, rs = [];
    h.forEach(function (c) { cnt[c.r] = (cnt[c.r] || 0) + 1; su[c.s] = 1; rs.push(c.r === 0 ? 14 : c.r + 1); });
    rs.sort(function (a, b) { return a - b; });
    var fl = Object.keys(su).length === 1, groups = Object.keys(cnt).map(function (k) { return cnt[k]; }).sort(function (a, b) { return b - a; });
    var st = groups[0] === 1 && (rs[4] - rs[0] === 4 || (rs.join() === '2,3,4,5,14'));
    var royal = fl && rs.join() === '10,11,12,13,14';
    if (royal) { return 0; } if (st && fl) { return 1; } if (groups[0] === 4) { return 2; } if (groups[0] === 3 && groups[1] === 2) { return 3; } if (fl) { return 4; } if (st) { return 5; } if (groups[0] === 3) { return 6; } if (groups[0] === 2 && groups[1] === 2) { return 7; }
    if (groups[0] === 2) { var pr = Object.keys(cnt).filter(function (k) { return cnt[k] === 2; })[0]; if (+pr === 0 || +pr >= 10) { return 8; } }
    return -1;
  }
  function drawVP(el) {
    if (!el) { return; }
    el.innerHTML = '<h2>Video poker</h2><p>Jacks or better. Deal five cards, tap the ones to keep, then draw once. Play chips only.</p><p class="cg-bank">CHIPS: ' + bank + ' &middot; BET: ' + VP.bet + '</p>' +
      '<div class="cg-row">' + (VP.h.length ? VP.h.map(function (c, i) { return VP.st === 'hold' ? '<button type="button" class="cg-c' + ((c.s === 1 || c.s === 2) ? ' red' : '') + (VP.hold[i] ? ' hold' : '') + '" data-cg-a="vphold" data-v="' + i + '" aria-pressed="' + (VP.hold[i] ? 'true' : 'false') + '" aria-label="' + RK[c.r] + ' of ' + ['spades', 'hearts', 'diamonds', 'clubs'][c.s] + (VP.hold[i] ? ', held' : '') + '"><b>' + RK[c.r] + '</b><i>' + SU[c.s] + '</i></button>' : card(c, VP.hold[i]); }).join('') : [0, 1, 2, 3, 4].map(function () { return card(null, 0, 1); }).join('')) + '</div>' +
      '<div class="cg-msg" role="status" aria-live="polite">' + VP.msg + '</div><div class="cg-btns">' + (VP.st === 'hold' ? '<button type="button" data-cg-a="vpdraw">Draw</button>' : '<button type="button" data-cg-a="vpdeal"' + (bank < VP.bet ? ' disabled' : '') + '>Deal</button>') + (bank < 10 ? '<button type="button" class="alt" data-cg-a="reset">Get more chips</button>' : '') + '</div>' +
      '<div class="cg-pay">' + PAY.map(function (p) { return p[0] + ' ' + p[1] + 'x'; }).join(' &middot; ') + '</div>';
  }
  function vpAct(el, a, v) {
    if (a === 'vpdeal') { if (bank < VP.bet) { return; } bank -= VP.bet; VP.d = deck(); VP.h = [VP.d.pop(), VP.d.pop(), VP.d.pop(), VP.d.pop(), VP.d.pop()]; VP.hold = [0, 0, 0, 0, 0]; VP.st = 'hold'; VP.msg = 'Tap the cards to hold, then draw.'; drawVP(el); drawBJ(document.querySelector('[data-bj]')); return; }
    if (a === 'vphold' && VP.st === 'hold') { VP.hold[+v] = VP.hold[+v] ? 0 : 1; drawVP(el); return; }
    if (a === 'vpdraw' && VP.st === 'hold') { VP.h = VP.h.map(function (c, i) { return VP.hold[i] ? c : VP.d.pop(); }); VP.hold = [0, 0, 0, 0, 0]; VP.st = 'bet'; var r = rank(VP.h); if (r >= 0) { var w = PAY[r][1] * VP.bet; bank += w + VP.bet * 0; VP.msg = PAY[r][0] + '! You win ' + w + ' chips.'; } else { VP.msg = 'No win this time. Deal again.'; } drawVP(el); drawBJ(document.querySelector('[data-bj]')); }
  }

  /* ---- UNO-style colour-matching game against two computer players ---- */
  var UC = ['red', 'yellow', 'green', 'blue'], UCOL = { red: '#d6291f', yellow: '#f2c218', green: '#2a9a4a', blue: '#2460d6', wild: '#1b1f2b' }, UN = null, UBOT = ['Rex', 'Vera'];
  function unoDeck() { var d = []; UC.forEach(function (c) { d.push({ c: c, v: '0' }); for (var n = 1; n <= 9; n++) { d.push({ c: c, v: String(n) }); d.push({ c: c, v: String(n) }); } ['Skip', 'Rev', '+2'].forEach(function (a) { d.push({ c: c, v: a }); d.push({ c: c, v: a }); }); }); for (var i = 0; i < 4; i++) { d.push({ c: 'wild', v: 'Wild' }); d.push({ c: 'wild', v: '+4' }); } for (var k = d.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = d[k]; d[k] = d[j]; d[j] = t; } return d; }
  function unoDraw(n) { var out = []; while (n-- > 0) { if (!UN.deck.length) { var top = UN.disc.pop(); UN.deck = UN.disc.map(function (c) { return c.c === 'wild' ? { c: 'wild', v: c.v } : c; }).sort(function () { return Math.random() - .5; }); UN.disc = [top]; if (!UN.deck.length) { break; } } out.push(UN.deck.pop()); } return out; }
  function unoOK(c) { var t = UN.disc[UN.disc.length - 1]; return c.c === 'wild' || c.c === UN.col || c.v === t.v; }
  function unoNew(el) {
    UN = { deck: unoDeck(), disc: [], hands: [[], [], []], cur: 0, dir: 1, col: '', st: 'play', msg: 'Your turn. Match the colour or the number.', pend: null, wins: (UN && UN.wins) || [0, 0, 0] };
    for (var i = 0; i < 3; i++) { UN.hands[i] = unoDraw(7); }
    var f; do { f = unoDraw(1)[0]; if (f.c === 'wild') { UN.deck.unshift(f); UN.deck.sort(function () { return Math.random() - .5; }); } } while (f.c === 'wild'); UN.disc.push(f); UN.col = f.c;
    if (f.v === 'Skip') { UN.cur = 1; UN.msg = 'The first card is Skip, so Rex goes first.'; } else if (f.v === 'Rev') { UN.dir = -1; UN.cur = 2; UN.msg = 'The first card is Reverse, so Vera goes first.'; } else if (f.v === '+2') { UN.hands[0] = UN.hands[0].concat(unoDraw(2)); UN.cur = 1; UN.msg = 'The first card is +2. You draw two, then Rex plays.'; }
    unoDrawUI(el); unoStep(el);
  }
  function unoFace(c) { return c.v === 'Rev' ? '\u21C4' : c.v === 'Skip' ? '\u2298' : c.v === 'Wild' ? '\u2605' : c.v; }
  function unoCard(c, i, ok, btn) { var tag = btn ? 'button type="button" data-cg-a="unoplay" data-v="' + i + '"' + (ok ? '' : ' disabled') : 'span'; return '<' + tag.split(' ')[0] + tag.slice(tag.split(' ')[0].length) + ' class="un-c' + (ok ? ' ok' : '') + '" style="background:' + UCOL[c.c] + '" aria-label="' + (c.c === 'wild' ? '' : c.c + ' ') + c.v + '">' + (c.c === 'wild' ? '<i>' + unoFace(c) + '</i>' : '<b>' + unoFace(c) + '</b>') + '</' + tag.split(' ')[0] + '>'; }
  function unoDrawUI(el) {
    if (!el) { return; } var U = UN, top = U.disc[U.disc.length - 1], mine = U.st === 'play' && U.cur === 0;
    el.innerHTML = '<h2>Uno</h2><p>Match the top card by colour or number. First to empty your hand wins. Two computer players, play for fun.</p>' +
      '<p class="cg-bank">REX ' + U.hands[1].length + ' CARDS &middot; VERA ' + U.hands[2].length + ' CARDS &middot; WINS: YOU ' + U.wins[0] + ' / REX ' + U.wins[1] + ' / VERA ' + U.wins[2] + '</p>' +
      '<div class="un-mid"><div><div class="cg-lab">Top card</div>' + unoCard({ c: top.c === 'wild' ? U.col : top.c, v: top.v }, 0, 0, 0) + '</div><div><div class="cg-lab">Colour in play</div><span class="un-sw" style="background:' + UCOL[U.col] + '"></span> ' + U.col + '</div>' + (mine ? '<button type="button" class="un-draw" data-cg-a="undraw">Draw a card</button>' : '') + '</div>' +
      (U.st === 'color' ? '<div class="cg-lab">Pick a colour</div><div class="cg-btns">' + UC.map(function (c) { return '<button type="button" data-cg-a="uncolor" data-v="' + c + '" style="background:' + UCOL[c] + ';color:#fff">' + c + '</button>'; }).join('') + '</div>' : '') +
      '<div class="cg-lab">Your hand</div><div class="cg-row un-hand">' + U.hands[0].map(function (c, i) { return unoCard(c, i, mine && unoOK(c), 1); }).join('') + '</div>' +
      '<p class="cg-msg" role="status" aria-live="polite">' + U.msg + '</p><div class="cg-btns"><button type="button" class="alt" data-cg-a="unonew">New game</button></div>';
  }
  function unoEl() { return document.querySelector('[data-uno]'); }
  function unoNext(skip) { UN.cur = ((UN.cur + UN.dir * (skip ? 2 : 1)) % 3 + 3) % 3; }
  function unoWho(i) { return i === 0 ? 'You' : UBOT[i - 1]; }
  function unoPlay(pi, ci, color) { if (pi === 0) { UN.drew = 0; }
    var c = UN.hands[pi].splice(ci, 1)[0], note = unoWho(pi) + ' played ' + (c.c === 'wild' ? '' : c.c + ' ') + c.v + '.'; UN.disc.push(c); UN.col = c.c === 'wild' ? color : c.c;
    if (!UN.hands[pi].length) { UN.st = 'over'; UN.wins[pi]++; UN.msg = pi === 0 ? 'You win the round. Nicely played.' : unoWho(pi) + ' wins the round.'; return; }
    var left = UN.hands[pi].length === 1 ? ' ' + unoWho(pi) + ' says UNO!' : '', nx = ((pi + UN.dir) % 3 + 3) % 3;
    if (c.v === 'Skip') { unoNext(1); note += ' ' + unoWho(nx) + ' is skipped.'; } else if (c.v === 'Rev') { UN.dir = -UN.dir; unoNext(0); note += ' Direction reverses.'; } else if (c.v === '+2') { UN.hands[nx] = UN.hands[nx].concat(unoDraw(2)); unoNext(1); note += ' ' + unoWho(nx) + ' draws two.'; } else if (c.v === '+4') { UN.hands[nx] = UN.hands[nx].concat(unoDraw(4)); unoNext(1); note += ' ' + unoWho(nx) + ' draws four. Colour is ' + UN.col + '.'; } else { if (c.c === 'wild') { note += ' Colour is ' + UN.col + '.'; } unoNext(0); }
    UN.msg = note + left;
  }
  function unoStep(el) {
    if (!UN || UN.st === 'over' || UN.cur === 0) { unoDrawUI(el); return; } unoDrawUI(el);
    setTimeout(function () {
      var e2 = unoEl(); if (!e2 || !UN || UN.st === 'over' || UN.cur === 0) { return; } var pi = UN.cur, h = UN.hands[pi], idx = -1, i;
      for (i = 0; i < h.length; i++) { if (h[i].c !== 'wild' && unoOK(h[i])) { idx = i; break; } } if (idx < 0) { for (i = 0; i < h.length; i++) { if (h[i].c === 'wild') { idx = i; break; } } }
      if (idx < 0) { var d = unoDraw(1); if (d.length) { h.push(d[0]); if (unoOK(d[0])) { idx = h.length - 1; } } if (idx < 0) { UN.msg = unoWho(pi) + ' draws and passes.'; unoNext(0); unoStep(e2); return; } }
      var cnt = {}; h.forEach(function (c) { if (c.c !== 'wild') { cnt[c.c] = (cnt[c.c] || 0) + 1; } }); var best = UC.slice().sort(function (a, b) { return (cnt[b] || 0) - (cnt[a] || 0); })[0];
      unoPlay(pi, idx, best); unoStep(e2);
    }, 900);
  }
  function unoAct(el, a, v) {
    if (!UN) { return; } if (a === 'unonew') { unoNew(el); return; } if (UN.st === 'over') { return; }
    if (a === 'uncolor' && UN.st === 'color') { UN.st = 'play'; var wc = UN.pend; UN.pend = null; unoPlay(0, wc, v); unoStep(el); return; }
    if (UN.st !== 'play' || UN.cur !== 0) { return; }
    if (a === 'undraw' && UN.drew) { UN.drew = 0; UN.msg = 'You pass.'; unoNext(0); unoStep(el); return; } if (a === 'undraw') { var d = unoDraw(1); if (d.length) { UN.hands[0].push(d[0]); } if (d.length && unoOK(d[0])) { UN.msg = 'You drew a playable card. Play it, or press Draw a card again to pass.'; unoDrawUI(el); UN.drew = 1; return; } UN.msg = 'You drew and pass.'; unoNext(0); unoStep(el); return; }
    if (a === 'unoplay') { var ci = +v, c = UN.hands[0][ci]; if (!c || !unoOK(c)) { return; } if (c.c === 'wild') { UN.st = 'color'; UN.pend = ci; unoDrawUI(el); return; } unoPlay(0, ci, ''); unoStep(el); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cg-a]'); if (!b) { return; } if (!b.closest('[data-cg]')) { return; }
    var a = b.getAttribute('data-cg-a'), v = b.getAttribute('data-v');
    if (a.indexOf('un') === 0) { unoAct(document.querySelector('[data-uno]'), a, v); return; } if (a.indexOf('vp') === 0) { vpAct(document.querySelector('[data-vp]'), a, v); } else { bjAct(document.querySelector('[data-bj]'), a, v); }
  });
  function mount(el) { var b = el.querySelector('[data-bj]'), v = el.querySelector('[data-vp]'); if (b) { drawBJ(b); } if (v) { drawVP(v); } var u = el.querySelector('[data-uno]'); if (u) { unoNew(u); } }
  root.CasinoGames = { html: html, mount: mount };
})(window);
