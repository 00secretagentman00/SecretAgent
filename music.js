/* MUSIC DATA for the boombox: five original cassette tapes (secret agent themed, each under two minutes) and five radio stations.
   Everything is described as notes and drum hits and played live by the Web Audio synth in boombox.js. Nothing is downloaded.
   Stations 1-3 play public-domain compositions (J. S. Bach, Beethoven, Mozart, Brahms, Petzold, Stephen Foster and traditional songs) as short synth arrangements.
   Stations 4-5 play original royalty-free pieces written for this site.
   window.MusicData = { TAPES, STATIONS, compile(item) -> {ev:[{t,k,f,d,v,w}], len} } */
(function (root) {
  'use strict';
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])(#|b)?(-?\d)$/.exec(s); if (!m) { return 0; } return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  /* note string: "E4:1 R:.5 G#4:2" (beats) */
  function notes(ev, str, bpm, w, vol, off, tail) {
    var b = 60 / bpm, t = (off || 0) * b;
    str.split(/\s+/).forEach(function (tok) {
      if (!tok) { return; } var p = tok.split(':'), d = p[1] ? parseFloat(p[1]) : 1;
      if (p[0] !== 'R') { ev.push({ t: t, k: 'n', f: hz(midi(p[0])), d: Math.max(.12, d * b * (tail || 1)), v: vol, w: w }); }
      t += d * b;
    });
    return t / b;
  }
  function beatsOf(str) { var s = 0; str.split(/\s+/).forEach(function (t) { if (t) { var p = t.split(':'); s += p[1] ? parseFloat(p[1]) : 1; } }); return s; }
  function song(o) {
    return { n: o.n, by: o.by, bpm: o.bpm, build: function () {
      var ev = [], len = 0, bpm = o.bpm, rep = o.rep || 1, mb = beatsOf(o.mel), bb = o.bass ? beatsOf(o.bass) : 0, total = mb * rep;
      for (var r = 0; r < rep; r++) { notes(ev, o.mel, bpm, o.w || 'piano', o.v || .2, r * mb); }
      if (o.bass) { for (var k = 0; k * bb < total - .01; k++) { notes(ev, o.bass, bpm, o.bw || 'tri', .16, k * bb); } }
      if (o.beat) { for (var q = 0; q < total; q++) { if (q % 2 === 0) { ev.push({ t: q * 60 / bpm, k: 'kick', v: .5 }); } else { ev.push({ t: q * 60 / bpm, k: 'hat', v: .5 }); } } }
      ev.forEach(function (e) { len = Math.max(len, e.t + (e.d || .2)); });
      return { ev: ev, len: len + .6 };
    } };
  }
  /* ---------- step based tracks (the old arcade grooves) ---------- */
  function stepTrack(o) {
    return { n: o.n, by: 'SAM Studio', bpm: o.bpm, build: function () {
      var ev = [], spb = 60 / o.bpm / 4, loops = o.loops || 8, S = 32;
      for (var s = 0; s < S * loops; s++) {
        var t = s * spb, a = s % 32, b = s % 16;
        if (o.lead[a]) { ev.push({ t: t, k: 'n', f: hz(o.lead[a]), d: spb * 1.9, v: .09, w: o.wave === 'square' ? 'sq' : o.wave === 'sawtooth' ? 'saw' : 'tri' }); }
        if (o.bass[b]) { ev.push({ t: t, k: 'n', f: hz(o.bass[b]), d: spb * 1.7, v: .3, w: 'tri' }); }
        if (o.kick[b]) { ev.push({ t: t, k: 'kick', v: .9 }); }
        if (o.snare[b]) { ev.push({ t: t, k: 'snare', v: .32 }); }
        if (o.hat[b]) { ev.push({ t: t, k: 'hat', v: .12 }); }
      }
      return { ev: ev, len: S * loops * spb + .6 };
    } };
  }
  /* ---------- cassette tape generators ---------- */
  var LAYOUT = [['intro', 2], ['verse', 8], ['chorus', 8], ['bridge', 4], ['chorus', 8], ['outro', 2]];
  function arrange(bpm, bar) {
    var ev = [], bs = 60 / bpm * 4, b0 = 0;
    LAYOUT.forEach(function (sec) { for (var i = 0; i < sec[1]; i++) { bar(ev, b0 * bs, sec[0], i, sec[1], b0 === 0 && i === 0); b0++; } });
    var len = 0; ev.forEach(function (e) { len = Math.max(len, e.t + (e.d || .2)); });
    return { ev: ev, len: len + .5 };
  }
  function lickAt(ev, t0, arr, spb, w, v, dm) { for (var i = 0; i < 16; i++) { if (arr[i]) { ev.push({ t: t0 + i * spb, k: 'n', f: hz(arr[i]), d: spb * (dm || 1.8), v: v, w: w }); } } }
  function chordAt(ev, t, root, q, w, v, d, oct) { var th = [0, q === 'm' ? 3 : 4, 7]; th.forEach(function (x) { ev.push({ t: t, k: 'n', f: hz(root + x + (oct || 0)), d: d, v: v, w: w }); }); }
  /* the recurring secret agent theme: a creeping minor riff with a blue note, a suspense tremolo build for the bridge and a minor-major sting */
  var RIFF = [[0, 0], [3, 3], [4, 5], [6, 6], [8, 5], [10, 3], [12, 0], [14, -2]];
  var RIFFS = {
    island: [[0, 0], [2, 3], [3, 5], [6, 7], [8, 10], [10, 7], [12, 5], [14, 3]],
    urban: [[0, 7], [3, 6], [6, 3], [8, 0], [12, -1], [14, 0]],
    pop: [[0, 0], [2, 0], [4, 7], [6, 5], [8, 3], [10, 5], [12, 3], [14, 0]],
    rock: [[0, 0], [2, 0], [3, 0], [6, 3], [8, 5], [10, 3], [12, 6], [14, 5]]
  };
  function spy(ev, t0, sec, i, root, spb, w, v, rf) {
    var RIFF = RIFFS[rf] || RIFFS.island;
    if (sec === 'outro') { return; }
    if ((sec === 'verse' || sec === 'chorus' || sec === 'bridge') && i === 0) { [0, 3, 7, 11].forEach(function (x) { ev.push({ t: t0, k: 'n', f: hz(root - 12 + x), d: spb * 7, v: .05, w: 'saw' }); }); }
    if (sec === 'intro' || sec === 'verse' || sec === 'chorus') {
      var vv = sec === 'chorus' ? v * 1.25 : v, dur = sec === 'intro' ? 1.7 : 1.4;
      RIFF.forEach(function (r) { ev.push({ t: t0 + r[0] * spb, k: 'n', f: hz(root + r[1]), d: spb * dur, v: vv, w: w }); if (sec === 'chorus') { ev.push({ t: t0 + r[0] * spb, k: 'n', f: hz(root + r[1] + 12), d: spb * dur, v: vv * .5, w: w }); } });
    }
    if (sec === 'bridge') { for (var s = 0; s < 16; s++) { ev.push({ t: t0 + s * spb, k: 'n', f: hz(root + i + (s % 4 === 3 ? 12 : 0)), d: spb * .9, v: v * (.3 + i * .05), w: 'sq' }); } if (i % 2) { ev.push({ t: t0 + 14 * spb, k: 'snare', v: .25 }); } }
  }
  function motif(ev, t0, tonic, spb, w, v) { var off = [0, 2, 3, 2, 0, -1, 0, 0], dur = [2, 2, 2, 2, 2, 2, 4, 0]; var t = t0; for (var i = 0; i < 7; i++) { ev.push({ t: t, k: 'n', f: hz(tonic + off[i]), d: spb * dur[i] * 1.5, v: v, w: w }); t += spb * dur[i]; } }

  /* ---- mash-ups: each tape blends its genre with a public-domain classical theme ---- */
  function NT(ev, t0, str, bpm, w, v, tail) { return notes(ev, str, bpm, w, v, t0 / (60 / bpm), tail); }
  function sting(ev, t0, root, spb) { [0, 3, 7, 11].forEach(function (x) { ev.push({ t: t0, k: 'n', f: hz(root + x), d: spb * 8, v: .05, w: 'saw' }); }); }
  function tremolo(ev, t0, root, i, spb, v) { for (var s = 0; s < 16; s++) { ev.push({ t: t0 + s * spb, k: 'n', f: hz(root + i + (s % 4 === 3 ? 12 : 0)), d: spb * .9, v: v * (.3 + i * .05), w: 'sq' }); } if (i % 2) { ev.push({ t: t0 + 14 * spb, k: 'snare', v: .25 }); } }
  function secs(sec) { return sec === 'verse' || sec === 'chorus' || sec === 'bridge'; }

  /* ISLAND: "Coconut Informant" = reggae steel drums, an original four-note 'knock at the door' motif (our own rhythm and intervals, in the spirit of a famous symphony opening) answered by a chromatic spy crawl, in C minor */
  var ISLAND = { n: 'COCONUT INFORMANT', bpm: 84, build: function () {
    var bpm = 84, spb = 60 / bpm / 4, P = { verse: ['Cm', 'Cm', 'Fm', 'G'], chorus: ['Cm', 'Ab', 'Fm', 'G'], bridge: ['Fm', 'G', 'Cm', 'G'], intro: ['Cm', 'Cm', 'Cm', 'G'], outro: ['Cm', 'Cm'] };
    var R = { Cm: [36, 'm'], Fm: [41, 'm'], G: [43, 'M'], Ab: [44, 'M'] };
    var A = 'R:.5 G4:.5 G4:.25 Bb4:.25 Ab4:2.5', B = 'R:.5 F4:.5 F4:.25 Ab4:.25 G4:2.5', A2 = 'R:.5 Ab4:.5 Ab4:.25 C5:.25 Bb4:2.5', B2 = 'R:.5 G4:.5 G4:.25 Bb4:.25 Ab4:2.5', SP = 'C5:.5 Db5:.5 D5:.5 Db5:.5 C5:2';
    return arrange(bpm, function (ev, t0, sec, i) {
      var c = P[sec][i % P[sec].length], r = R[c], root = r[0], q = r[1], j = i % 4;
      if (secs(sec) && i === 0) { sting(ev, t0, root + 12, spb); }
      if (sec !== 'outro') { [0, 3, 6, 8, 11, 14].forEach(function (s, k) { ev.push({ t: t0 + s * spb, k: 'b8', f: hz(root + (k === 2 || k === 5 ? 7 : 0) + 12), d: spb * (k % 2 ? 1.5 : 2.5), v: .42 }); }); }
      if (sec !== 'intro' || i >= 2) { ev.push({ t: t0 + 8 * spb, k: 'kick', v: .75 }); ev.push({ t: t0 + 8 * spb, k: 'snare', v: .16 }); for (var h = 0; h < 16; h += 4) { ev.push({ t: t0 + (h + 2) * spb, k: 'hat', v: .06 }); } for (var s = 4; s < 16; s += 8) { chordAt(ev, t0 + s * spb, root + 24, q, 'pluck', .045, spb * 1.6); } }
      if (sec === 'intro') { NT(ev, t0, i % 2 ? B : A, bpm, 'bell', .14); }
      if (sec === 'verse') { NT(ev, t0, i % 2 ? B : A, bpm, 'bell', .1); if (i % 2) { NT(ev, t0, SP, bpm, 'pluck', .07); } }
      if (sec === 'chorus') { var ph = [A, B, A2, B2][j]; NT(ev, t0, ph, bpm, 'bell', .15); NT(ev, t0, ph.replace(/([A-G]b?)(\d)/g, function (x, n, o) { return n + (+o + 1); }), bpm, 'bell', .06); if (j % 2) { NT(ev, t0, SP, bpm, 'sq', .04); } }
      if (sec === 'bridge') { tremolo(ev, t0, root + 24, i, spb, .06); NT(ev, t0, i % 2 ? B : A, bpm, 'bell', .08); }
      if (sec === 'outro' && i === 0) { chordAt(ev, t0, 48, 'm', 'pluck', .1, spb * 12); ev.push({ t: t0, k: 'b8', f: hz(48), d: spb * 16, v: .5 }); ev.push({ t: t0, k: 'kick', v: .75 }); NT(ev, t0, 'R:.5 G4:.5 G4:.25 Bb4:.25 Ab4:6', bpm, 'bell', .14); }
    });
  } };

  /* URBAN: "Midnight Informant" = trap drums and 808 under our own rolling triplet figure in C# minor (i, V, iv chords), with a spy theme built from the same chord tones and C# harmonic minor so the two always agree */
  var URBAN = { n: 'MIDNIGHT INFORMANT', bpm: 76, build: function () {
    var bpm = 76, spb = 60 / bpm / 4, beat = 60 / bpm, P = { verse: ['C#m', 'G#', 'C#m', 'F#m'], chorus: ['C#m', 'F#m', 'G#', 'C#m'], bridge: ['F#m', 'G#', 'C#m', 'G#'], intro: ['C#m', 'G#', 'C#m', 'F#m'], outro: ['C#m', 'C#m'] };
    var R = { E: [40, [59, 64, 68], 'M'], 'C#m': [37, [56, 61, 64], 'm'], A: [33, [57, 61, 64], 'M'], 'F#m': [30, [57, 61, 66], 'm'], 'G#': [32, [56, 60, 63], 'M'] };
    var MEL = { 'C#m': 'G#4:1 C#5:.5 E5:.5 D#5:1 C#5:1', 'F#m': 'A4:1 C#5:.5 F#5:.5 E5:1 C#5:1', 'G#': 'D#5:1 C5:.5 D#5:.5 C5:1 G#4:1' }, ORD = [0, 2, 1, 2];
    return arrange(bpm, function (ev, t0, sec, i) {
      var c = P[sec][i % P[sec].length], r = R[c];
      if (secs(sec) && i === 0) { sting(ev, t0, r[0] + 24, spb); }
      if (sec !== 'outro') { for (var k = 0; k < 12; k++) { ev.push({ t: t0 + (k / 3) * beat, k: 'n', f: hz(r[1][ORD[k % 4]] + (k % 4 === 3 ? 12 : 0)), d: beat * .9, v: sec === 'chorus' ? .075 : .09, w: 'piano' }); } ev.push({ t: t0, k: 'b8', f: hz(r[0] + 12), d: spb * 7, v: .5 }); }
      if (sec === 'verse' || sec === 'chorus' || sec === 'bridge' || (sec === 'intro' && i >= 2)) { [0, 7, 10].forEach(function (s) { ev.push({ t: t0 + s * spb, k: 'kick', v: .7 }); }); ev.push({ t: t0 + 8 * spb, k: 'clap', v: .3 }); for (var h = 0; h < 16; h += 2) { ev.push({ t: t0 + h * spb, k: 'hat', v: h % 4 === 0 ? .08 : .045 }); } ev.push({ t: t0 + 14 * spb, k: 'oh', v: .05 }); }
      if (sec === 'verse' || (sec === 'intro' && i >= 2)) { NT(ev, t0, MEL[c], bpm, 'pluck', .07); }
      if (sec === 'chorus') { NT(ev, t0, MEL[c], bpm, 'bell', .12); NT(ev, t0, MEL[c].replace(/([A-G]#?)(\d)/g, function (x, n, o) { return n + (+o + 1); }), bpm, 'bell', .04); }
      if (sec === 'bridge') { r[1].forEach(function (n) { ev.push({ t: t0, k: 'n', f: hz(n + 12), d: beat * 4, v: .035, w: 'saw' }); }); NT(ev, t0, MEL[c], bpm, 'bell', .09); }
      if (sec === 'outro' && i === 0) { [56, 61, 64, 68].forEach(function (n, k) { ev.push({ t: t0 + k * beat * .5, k: 'n', f: hz(n), d: beat * 6, v: .08, w: 'piano' }); }); ev.push({ t: t0, k: 'b8', f: hz(49), d: spb * 16, v: .5 }); ev.push({ t: t0, k: 'kick', v: .7 }); }
    });
  } };

  /* POP: "Double Agent Love" = four on the floor over a descending D minor cascade (Dm C Bb A) with an original leaping theme and a chromatic spy lick; a nod to the Baroque 'canon' feel without using its tune or chords */
  var POP = { n: 'DOUBLE AGENT LOVE', bpm: 92, build: function () {
    var bpm = 92, spb = 60 / bpm / 4, PAIRS = [['Dm', 'C'], ['Bb', 'A'], ['Gm', 'F'], ['Bb', 'A']];
    var R = { C: [36, [52, 55, 60]], Dm: [38, [50, 53, 57]], Am: [33, [52, 57, 60]], Bb: [34, [50, 53, 58]], F: [41, [53, 57, 60]], Gm: [43, [50, 55, 58]], A: [33, [52, 57, 61]] };
    var MB = ['A4:.5 D5:.5 F5:1 E5:1 C5:1', 'D5:1 F5:.5 D5:.5 C#5:1 E5:1', 'Bb4:1 D5:.5 G5:.5 A4:1 C5:1', 'F5:1 D5:.5 Bb4:.5 C#5:1 A4:1'], up = function (s) { return s.replace(/([A-G][#b]?)(\d)/g, function (x, n, o) { return n + (+o + 1); }); };
    return arrange(bpm, function (ev, t0, sec, i) {
      var pr = PAIRS[i % 4], full = sec === 'chorus';
      if (secs(sec) && i === 0) { sting(ev, t0, 50, spb); }
      if (sec !== 'outro') { pr.forEach(function (nm, h) { var r = R[nm], ts = t0 + h * 8 * spb; ev.push({ t: ts, k: 'n', f: hz(r[0] + 12), d: spb * 7, v: full ? .24 : .2, w: 'tri' }); if (sec !== 'intro') { for (var e = 0; e < 4; e++) { ev.push({ t: ts + e * 2 * spb, k: 'n', f: hz(r[1][[0, 1, 2, 1][e]] + 12), d: spb * 2.4, v: .05, w: 'pluck' }); } } }); }
      if (sec === 'intro') { NT(ev, t0, MB[i % 4], bpm, 'bell', .14); }
      if (sec === 'verse') { NT(ev, t0, MB[i % 4], bpm, 'pluck', .08); }
      if (sec === 'chorus') { NT(ev, t0, MB[i % 4], bpm, 'bell', .12); NT(ev, t0, up(MB[i % 4]), bpm, 'sq', .03); }
      if (sec === 'bridge') { pr.forEach(function (nm, h) { R[nm][1].forEach(function (n) { ev.push({ t: t0 + h * 8 * spb, k: 'n', f: hz(n + 12), d: spb * 8, v: .035, w: 'saw' }); }); }); NT(ev, t0, MB[i % 4], bpm, 'bell', .09); }
      if (sec !== 'intro' || i >= 2) { if (sec !== 'outro') { for (var k = 0; k < 16; k += 4) { ev.push({ t: t0 + k * spb, k: 'kick', v: .7 }); } ev.push({ t: t0 + 4 * spb, k: 'clap', v: .22 }); ev.push({ t: t0 + 12 * spb, k: 'clap', v: .22 }); for (var o = 2; o < 16; o += 4) { ev.push({ t: t0 + o * spb, k: 'oh', v: .06 }); } } }
      if (sec === 'outro' && i === 0) { chordAt(ev, t0, 50, 'm', 'saw', .08, spb * 14); ev.push({ t: t0, k: 'kick', v: .7 }); ev.push({ t: t0, k: 'clap', v: .22 }); }
    });
  } };

  /* ROCK: "License to Riff" = distorted power chords under an original charging horn-style riff (new rhythm and notes, in the spirit of a famous war-cry fanfare) with a chromatic spy neighbor note, in B minor */
  var ROCK = { n: 'LICENSE TO RIFF', bpm: 96, build: function () {
    var bpm = 96, spb = 60 / bpm / 4, P = { verse: ['Bm', 'Bm', 'G', 'F#'], chorus: ['Bm', 'G', 'D', 'F#'], bridge: ['G', 'F#', 'Bm', 'F#'], intro: ['Bm', 'Bm', 'G', 'F#'], outro: ['Bm', 'Bm'] };
    var R = { Bm: 35, G: 31, D: 38, 'F#': 30 }, G = function (a, b, c, n) { return a + ':.5 ' + n + ':.5 ' + a + ':.5 ' + b + ':.5 ' + c + ':1 ' + b + ':1'; };
    var TH = { Bm: G('B4', 'D5', 'F#5', 'A#4'), G: G('G4', 'B4', 'D5', 'F#4'), D: G('D5', 'F#5', 'A5', 'C#5'), 'F#': G('C#5', 'F#5', 'A#5', 'C5') };
    return arrange(bpm, function (ev, t0, sec, i) {
      var c = P[sec][i % P[sec].length], root = R[c], open = sec === 'chorus' || sec === 'bridge';
      if (secs(sec) && i === 0) { sting(ev, t0, root + 24, spb); }
      if (sec !== 'outro') {
        for (var s = 0; s < 16; s += 2) { ev.push({ t: t0 + s * spb, k: 'g', f: hz(root + 24), d: spb * (open ? (s % 8 === 0 ? 3.4 : 1.6) : 1.4), v: open ? .15 : .12, p: [0, 7, 12] }); ev.push({ t: t0 + s * spb, k: 'n', f: hz(root), d: spb * 1.7, v: .26, w: 'saw' }); }
        if (sec !== 'intro' || i >= 2) { ev.push({ t: t0, k: 'kick', v: .9 }); ev.push({ t: t0 + 8 * spb, k: 'kick', v: .9 }); if (i % 2) { ev.push({ t: t0 + 10 * spb, k: 'kick', v: .8 }); } ev.push({ t: t0 + 4 * spb, k: 'snare', v: .4 }); ev.push({ t: t0 + 12 * spb, k: 'snare', v: .4 }); for (var h = 0; h < 16; h += 2) { ev.push({ t: t0 + h * spb, k: 'hat', v: open ? .1 : .07 }); } }
        if (open && i % 4 === 0) { ev.push({ t: t0, k: 'crash', v: .2 }); }
      }
      if (sec === 'intro') { NT(ev, t0, TH[c], bpm, 'gl', .1); }
      if (sec === 'verse') { NT(ev, t0, TH[c], bpm, 'bell', .08); }
      if (sec === 'chorus') { NT(ev, t0, TH[c], bpm, 'gl', .12); }
      if (sec === 'bridge') { tremolo(ev, t0, root + 36, i, spb, .06); if (i % 2) { NT(ev, t0, TH[c], bpm, 'gl', .09); } }
      if (sec === 'outro' && i === 0) { ev.push({ t: t0, k: 'g', f: hz(59), d: spb * 14, v: .16, p: [0, 7, 12] }); ev.push({ t: t0, k: 'kick', v: .9 }); ev.push({ t: t0, k: 'crash', v: .35 }); ev.push({ t: t0, k: 'snare', v: .4 }); NT(ev, t0, 'B4:.5 A#4:.5 B4:3', bpm, 'gl', .1); }
    });
  } };

  /* the site's own opening theme as a tape: the on-screen questions sung by vibraphone, one note per syllable, over a walking bass and brushed drums */
  var THEME = { build: function () {
    var ev = [], bpm = 120, b = 60 / bpm, cyc = 16, cycles = 6, i, c, br;
    var mot = ['D4:.5 D4:.5 F4:.5 A4:2.5', 'D4:.5 D4:.5 F4:.5 G4:2.5', 'F4:.5 E4:.5 D4:.5 A3:2.5', 'D4:.5 F4:.5 A4:.5 D5:2.5'], bass = 'D2:1 F2:1 A2:1 C3:1 A2:1 F2:1 D2:1 A2:1';
    for (c = 0; c < cycles; c++) {
      var o = c * cyc;
      for (i = 0; i < 4; i++) { notes(ev, mot[i], bpm, 'bell', .2, o + i * 4); if (c >= 2) { notes(ev, mot[i], bpm, 'fid', .09, o + i * 4 + (c >= 4 ? 0 : 0.0)); } }
      notes(ev, bass, bpm, 'sub', .3, o); notes(ev, bass, bpm, 'sub', .3, o + 8);
      for (br = 0; br < cyc; br++) { var tt = (o + br) * b; ev.push({ t: tt + b * .66, k: 'hat', v: .22 }); ev.push({ t: tt, k: 'hat', v: .3 }); if (c >= 1) { if (br % 2 === 1) { ev.push({ t: tt, k: 'snare', v: .3 }); } else { ev.push({ t: tt, k: 'kick', v: .4 }); } } }
      if (c >= 3) { for (br = 0; br < cyc; br += 4) { chordAt(ev, (o + br + 1.5) * b, 50, 'm', 'fid', .08, b * .8); } }
    }
    var tg = cycles * cyc; notes(ev, 'A3:.5 C4:.5 D4:.5 D3:3', bpm, 'bell', .24, tg); notes(ev, 'D3:4', bpm, 'sub', .35, tg); chordAt(ev, (tg + 1.5) * b, 50, 'm', 'fid', .14, b * 3); ev.push({ t: (tg + 1.5) * b, k: 'crash', v: .3 });
    var len = 0; ev.forEach(function (e) { len = Math.max(len, e.t + (e.d || .2)); }); return { ev: ev, len: len + .8 };
  } };
  var TAPES = [
    { id: 'island', genre: 'ISLAND', title: 'COCONUT INFORMANT', agent: 'AGENT PALM', color: '#1fb5a6', ink: '#052a26', gen: ISLAND },
    { id: 'urban', genre: 'URBAN', title: 'MIDNIGHT INFORMANT', agent: 'AGENT NOIR', color: '#6a3fa8', ink: '#f5ecff', gen: URBAN },
    { id: 'pop', genre: 'POP', title: 'DOUBLE AGENT LOVE', agent: 'AGENT STARLIGHT', color: '#ff5fa2', ink: '#3a0620', gen: POP },
    { id: 'rock', genre: 'ROCK', title: 'LICENSE TO RIFF', agent: 'AGENT THUNDER', color: '#d33a2c', ink: '#fff2ee', gen: ROCK },
    { id: 'theme', genre: 'LOUNGE', title: 'SECRET AGENT', agent: 'THE TRAVEL AGENT', color: '#c9a24b', ink: '#0b0b0d', gen: THEME }
  ];
  var GAIN = { island: .85, urban: .85, pop: .8, rock: .5, theme: .9 };
  TAPES.forEach(function (t) { t.build = function () { var r = t.gen.build(), g = GAIN[t.id] || 1; r.ev.forEach(function (e) { if (e.v != null) { e.v *= g * Math.min(1, .15 + e.t / 7 * .85); } }); return r; }; });

  /* ---------- radio ---------- */
  var S1 = [
    song({ n: 'Prelude in C', by: 'J. S. Bach', bpm: 66, w: 'piano', v: .14, rep: 2, mel: (function () { var bars = [[0, 4, 7, 12, 16, 7, 12, 16], [0, 2, 9, 14, 17, 9, 14, 17], [-1, 2, 7, 14, 17, 7, 14, 17], [0, 4, 7, 12, 16, 7, 12, 16]], r = [], s = 48; bars.forEach(function (b) { for (var k = 0; k < 2; k++) { b.forEach(function (o) { var m = s + o, nm = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); r.push(nm + ':.5'); }); } }); return r.join(' '); })(), bass: 'C3:8 D3:8 G2:8 C3:8', bw: 'tri' }),
    song({ n: 'Canon in D', by: 'J. Pachelbel', bpm: 58, w: 'piano', v: .17, rep: 2, mel: 'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 D5:1 F#5:1 A5:1 A4:1 G4:1 B4:1 D5:1 G5:1 F#5:1 D5:1 E5:1 C#5:1 D5:1 F#5:1 A5:1 A4:1 B4:1 G5:1 F#5:1 E5:1 D5:1 A4:1 B4:1 G4:1', bass: 'D3:2 A2:2 B2:2 F#2:2 G2:2 D3:2 G2:2 A2:2' }),
    song({ n: 'Minuet in G', by: 'C. Petzold (once credited to Bach)', bpm: 96, w: 'piano', v: .18, rep: 2, mel: 'D5:1 G4:.5 A4:.5 B4:.5 C5:.5 D5:1 G4:1 G4:1 E5:1 C5:.5 D5:.5 E5:.5 F#5:.5 G5:1 G4:1 G4:1 C5:1 D5:.5 C5:.5 B4:.5 A4:.5 B4:1 C5:.5 B4:.5 A4:.5 G4:.5 F#4:1 G4:.5 A4:.5 B4:.5 G4:.5 B4:2:1', bass: 'G3:3 G3:3 C3:3 G3:3 C3:3 G3:3 D3:3 G3:3' }),
    song({ n: 'Toccata and Fugue (opening)', by: 'J. S. Bach', bpm: 66, w: 'organ', v: .16, rep: 2, mel: 'A4:.25 G4:.25 A4:2 R:.5 G4:.25 F4:.25 E4:.25 D4:.25 C#4:.5 D4:3 R:2 A3:.25 G3:.25 A3:2 R:.5 G3:.25 F3:.25 E3:.25 D3:.25 C#3:.5 D3:4', bass: 'D2:8' })
  ];
  var S2 = [
    song({ n: 'Ode to Joy', by: 'L. van Beethoven', bpm: 90, w: 'piano', v: .2, rep: 2, mel: 'E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 E4:1.5 D4:.5 D4:2 E4:1 E4:1 F4:1 G4:1 G4:1 F4:1 E4:1 D4:1 C4:1 C4:1 D4:1 E4:1 D4:1.5 C4:.5 C4:2 D4:1 D4:1 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 C4:1 D4:1 E4:.5 F4:.5 E4:1 D4:1 C4:1 D4:1 G3:2', bass: 'C3:4 G3:4 C3:4 G3:4' }),
    song({ n: 'Eine kleine Nachtmusik (opening)', by: 'W. A. Mozart', bpm: 104, w: 'piano', v: .2, rep: 2, mel: 'G4:.75 R:.25 D4:.75 R:.25 G4:.5 D4:.5 G4:.5 D4:.5 G4:.5 B4:.5 D5:2 C5:.75 R:.25 A4:.75 R:.25 C5:.5 A4:.5 C5:.5 A4:.5 F#4:.5 A4:.5 D4:2', bass: 'G3:4 G3:4 D3:4 D3:4' }),
    song({ n: 'Fur Elise (opening)', by: 'L. van Beethoven', bpm: 96, w: 'piano', v: .2, rep: 2, mel: 'E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 R:.5 C4:.5 E4:.5 A4:.5 B4:1.5 R:.5 E4:.5 G#4:.5 B4:.5 C5:1.5 R:.5 E4:.5 E5:.5 D#5:.5 E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 A4:1.5 R:.5 C4:.5 E4:.5 A4:.5 B4:1.5 R:.5 E4:.5 C5:.5 B4:.5 A4:3', bass: 'A2:6 E3:6 A2:6 A2:6 E3:6 A2:6' }),
    song({ n: 'Brahms Lullaby', by: 'J. Brahms', bpm: 72, w: 'piano', v: .2, rep: 2, mel: 'E4:1 E4:1 G4:2 E4:1 E4:1 G4:2 E4:1 G4:1 C5:1 B4:1 A4:1 A4:1 G4:3 D4:1 E4:1 F4:1 D4:1 D4:1 E4:1 F4:2 D4:1 F4:1 B4:1 A4:1 G4:1 B4:1 C5:3', bass: 'C3:3 C3:3 C3:3 G2:3 C3:3 G2:3 C3:3 G2:3' })
  ];
  var S3 = [
    song({ n: 'Oh! Susanna', by: 'Stephen Foster (1848)', bpm: 100, w: 'banjo', v: .2, rep: 2, mel: 'C4:.5 D4:.5 E4:.5 G4:.5 G4:1.5 A4:.5 G4:.5 E4:.5 C4:.5 D4:.5 E4:.5 E4:.5 D4:.5 C4:.5 D4:2 C4:.5 D4:.5 E4:.5 G4:.5 G4:1.5 A4:.5 G4:.5 E4:.5 C4:.5 D4:.5 E4:.5 D4:.5 C4:.5 D4:.5 C4:2', bass: 'C3:2 G3:2 C3:2 G3:2', beat: 1 }),
    song({ n: 'When the Saints Go Marching In', by: 'Traditional', bpm: 96, w: 'banjo', v: .2, rep: 2, mel: 'C4:1 E4:1 F4:1 G4:3 R:1 C4:1 E4:1 F4:1 G4:3 R:1 C4:1 E4:1 F4:1 G4:2 E4:2 C4:2 E4:2 D4:4 R:1 E4:1 E4:1 D4:1 C4:2 C4:1 E4:1 G4:2 G4:2 F4:4', bass: 'C3:4 G3:4', beat: 1 }),
    song({ n: 'Greensleeves', by: 'Traditional (16th century)', bpm: 92, w: 'pluck', v: .2, rep: 2, mel: 'E4:1 G4:2 A4:1 B4:1.5 C5:.5 B4:1 A4:2 F#4:1 D4:1.5 E4:.5 F#4:1 G4:2 E4:1 E4:1.5 D#4:.5 E4:1 F#4:2 D#4:1 B3:3', bass: 'E3:3 E3:3 A2:3 A2:3 D3:3 G3:3 E3:3 B2:3' }),
    song({ n: 'Yankee Doodle', by: 'Traditional (18th century)', bpm: 100, w: 'banjo', v: .2, rep: 2, mel: 'C4:1 C4:1 D4:1 E4:1 C4:1 E4:1 D4:1 G3:1 C4:1 C4:1 D4:1 E4:1 C4:2 B3:2 C4:1 C4:1 D4:1 E4:1 F4:1 E4:1 D4:1 C4:1 B3:1 G3:1 A3:1 B3:1 C4:2 C4:2', bass: 'C3:2 G3:2', beat: 1 })
  ];
  var S4 = [
    song({ n: 'Lantern Lobby', by: 'SAM Studio, royalty-free', bpm: 70, w: 'bell', v: .16, rep: 3, mel: 'E5:2 G5:1 E5:1 D5:2 C5:2 A4:2 C5:1 D5:1 E5:4 G5:2 A5:1 G5:1 E5:2 D5:2 C5:2 D5:1 C5:1 A4:4', bass: 'C3:4 A2:4 F2:4 G2:4 C3:4 A2:4 F2:4 G2:4', bw: 'sub' }),
    song({ n: 'Rooftop Rain', by: 'SAM Studio, royalty-free', bpm: 62, w: 'bell', v: .16, rep: 3, mel: 'A4:1.5 C5:.5 E5:2 D5:1.5 C5:.5 A4:2 G4:1.5 A4:.5 C5:2 B4:4 E5:1.5 D5:.5 C5:2 A4:2 G4:2 A4:4 R:2', bass: 'A2:4 F2:4 C3:4 G2:4 A2:4 F2:4 C3:4 G2:4', bw: 'sub' }),
    song({ n: 'Slow Elevator', by: 'SAM Studio, royalty-free', bpm: 74, w: 'bell', v: .15, rep: 3, mel: 'G4:2 B4:1 D5:1 G5:2 E5:2 D5:1 B4:1 A4:2 G4:4 E4:2 G4:1 A4:1 B4:2 D5:2 C5:2 A4:2 G4:4', bass: 'G2:4 E2:4 C3:4 D3:4 G2:4 E2:4 C3:4 D3:4', bw: 'sub' })
  ];
  var S5 = [
    stepTrack({ n: 'Arcade Groove', bpm: 104, wave: 'square', loops: 8,
      lead: [69, 0, 72, 0, 76, 0, 72, 69, 0, 67, 0, 69, 72, 0, 0, 0, 76, 0, 79, 0, 76, 72, 0, 69, 67, 0, 64, 0, 69, 0, 0, 0],
      bass: [45, 0, 45, 0, 48, 0, 45, 0, 52, 0, 50, 0, 48, 0, 43, 0], kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1] }),
    stepTrack({ n: 'Night Drive', bpm: 88, wave: 'triangle', loops: 6,
      lead: [62, 65, 69, 74, 69, 65, 62, 65, 60, 64, 67, 72, 67, 64, 60, 64, 58, 62, 65, 70, 65, 62, 58, 62, 57, 60, 64, 69, 64, 60, 57, 60],
      bass: [38, 0, 0, 38, 0, 0, 38, 0, 36, 0, 0, 36, 0, 0, 36, 0], kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0] }),
    stepTrack({ n: 'Spy Briefing', bpm: 94, wave: 'sawtooth', loops: 8,
      lead: [64, 0, 0, 0, 67, 0, 0, 0, 71, 0, 70, 0, 67, 0, 0, 0, 64, 0, 0, 0, 62, 0, 0, 0, 59, 0, 0, 0, 0, 0, 0, 0],
      bass: [40, 40, 0, 41, 40, 0, 43, 0, 40, 40, 0, 41, 40, 0, 38, 0], kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0], snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1], hat: [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0] })
  ];
  var STATIONS = [
    { fm: '88.1', name: 'BAROQUE HOUR', tag: 'Public-domain classical', songs: S1 },
    { fm: '90.5', name: 'CLASSICAL & ROMANTIC', tag: 'Public-domain classical', songs: S2 },
    { fm: '94.3', name: 'FOLK & FRONTIER', tag: 'Public-domain traditional', songs: S3 },
    { fm: '98.7', name: 'ROYALTY-FREE CHILL', tag: 'Original, copyright-free', songs: S4 },
    { fm: '103.9', name: 'ROYALTY-FREE ARCADE', tag: 'Original, copyright-free', songs: S5 }
  ];
  function compile(item) { return item.build(); }
  root.MusicData = { TAPES: TAPES, STATIONS: STATIONS, compile: compile };
})(window);
