/* Kore: screens and sessions */
(function () {
  'use strict';
  var A = document.getElementById('app'), KEY = 'kore-state', s, stop = null, Sy = null, busy = false;
  function load() { try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!s || !s.w) s = K.fresh(); var f = K.fresh(); for (var k in f) if (!(k in s)) s[k] = f[k]; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } if (Sy) Sy.changed(); }
  load();
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(q) { return A.querySelector(q); }
  function on(q, f) { A.querySelectorAll(q).forEach(function (e, i) { e.onclick = function (ev) { f(e, i, ev); }; }); }
  function show(h) { if (stop) { stop(); stop = null; } hush(); A.innerHTML = h; window.scrollTo(0, 0); }
  function cap(x) { return x[0].toUpperCase() + x.slice(1); }
  function min(x) { return Math.max(1, Math.round(x / 60)) + ' min'; }

  /* ---- voice: the device's own Hebrew voice, if there is one ---- */
  var voice = null, ss = window.speechSynthesis;
  function findVoice() { if (!ss) return; var v = ss.getVoices().filter(function (x) { return /^(he|iw)/i.test(x.lang); }); voice = v.filter(function (x) { return /enhanced|premium/i.test(x.name + x.voiceURI); })[0] || v[0] || null; }
  if (ss) { findVoice(); try { ss.onvoiceschanged = findVoice; } catch (e) { } }
  function hush() { if (ss) try { ss.cancel(); } catch (e) { } }
  function say(t, slow) { if (!ss || !voice) return false; hush(); var u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = slow ? 0.7 : 0.95; ss.speak(u); return true; }
  var SPK = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  function hear(t) { return voice ? '<button class="lnk" data-say="' + esc(t) + '">Listen</button>' : ''; }
  A.addEventListener('click', function (e) { var b = e.target.closest('[data-say]'); if (b) say(b.getAttribute('data-say')); });

  /* ---- home ---- */
  function home() {
    busy = false; if (!s.base) return hello();
    var c = K.counts(s), t = K.today(s), d = s.days[K.day()], done = d && d.done, lt = lastSpeed();
    show('<div class="row"><h1 class="grow">' + (done ? 'Done for today' : 'Today') + '</h1><span class="soft">' + streak() + '</span></div>' +
      '<section class="hero"><span class="he">' + (done ? 'יופי' : 'קדימה') + '</span><p class="en">' + (done ? 'Come back tomorrow. Resting between days is what makes words stick.' : 'About ' + (t.warm.length > 8 ? 8 : 6) + ' minutes') + '</p><button class="btn" id="go">' + (done ? 'Do another round' : 'Start') + '</button></section>' +
      '<ul class="plan">' + (t.warm.length ? '<li><b>Warm-up</b><span class="r">' + t.warm.length + ' to repeat</span></li>' : '') +
      '<li><b>New words</b><span class="r">' + t.fresh.length + '</span></li><li><b>' + SK[t.sk][0] + '</b><span class="r">' + t.skill.length + '</span></li><li><b>Real text</b><span class="r">' + esc(t.text.t) + '</span></li></ul>' +
      '<div class="nums"><div><b>' + c.glance + '</b><span>words read at a glance</span></div><div><b>' + Math.round(c.covl) + '%</b><span>of everyday text covered</span></div><div><b>' + (lt || '-') + '</b><span>words a minute, last text</span></div></div>' +
      '<div class="nav"><button id="pr">Practice</button><button id="tx">Texts</button><button id="pg">Progress</button></div>');
    $('#go').onclick = function () { session(t); }; $('#pr').onclick = practice; $('#tx').onclick = library; $('#pg').onclick = progress;
  }
  function streak() { var t = K.day(), n = 0, i; for (i = 0; i < 7; i++) if (s.days[t - i] && s.days[t - i].done) n++; return n ? n + ' of the last 7 days' : ''; }
  function lastSpeed() { var b = null; Object.keys(s.tx).forEach(function (k) { s.tx[k].forEach(function (r) { if (r.wpm && (!b || r.t > b.t)) b = r; }); }); return b ? b.wpm : s.base ? s.base.wpm : 0; }
  var SK = { peel: ['Attached letters', 'Spot the ו, ה, ב, ל, ש stuck to a word'], homo: ['Same letters, different word', 'Let the sentence tell you which one'], root: ['Word families', 'One root, five words you already say'], sent: ['Whole sentences', 'Read it once, then say what it means'], hand: ['Handwriting', 'Notes, lists and birthday cards'], letters: ['Lookalike letters', 'ד and ר, ה and ח, ב and כ'] };

  /* ---- first visit: a short check, so nobody starts at alef when they don't need to ---- */
  function hello() {
    show('<section class="hero mt"><span class="he">קורא</span><p class="en">Kore: read the Hebrew you already speak</p></section>' +
      '<div class="mt2"><h2>Your ears know this language. Your eyes don’t yet.</h2><p class="mt">So there is no “the boy eats an apple” here. You learn to see words you already say, without vowel marks, as fast as you hear them.</p><p class="mt">First a check of about two minutes, so you start at the right place.</p></div>' +
      '<div class="foot"><button class="btn" id="go">Start the check</button><button class="lnk" id="cd">I already use Kore on another device</button></div>');
    $('#go').onclick = check; $('#cd').onclick = settings;
  }
  function check() {
    var q = [], hard = ['ד', 'ר', 'ח', 'כ', 'ן', 'ס', 'ט', 'צ'], i; busy = true;
    hard.forEach(function (c) { q.push(K.exLetter(false, K.LET.filter(function (l) { return l[0] === c; })[0])); });
    [3, 40, 110, 200, 320, 430, 520, 610].forEach(function (n) { q.push(K.exWord(s, K.L[n + Math.floor(Math.random() * 12)], { k: 'read', surf: 'book' })); });
    run(q, 'Check', function () {
      text(K.D.T[4], { first: true, done: function (r) {
        s.base = { wpm: r.ok ? r.wpm : 0, d: K.day(), ok: r.ok }; save();
        var t = s.w, n = Object.keys(t).length, g = Object.keys(t).filter(function (k) { return t[k].b >= 3; }).length, wk = K.weak(s), lv = K.level(s);
        show('<h1>Your starting point</h1><div class="nums"><div><b>' + (r.ok ? r.wpm : '-') + '</b><span>words a minute</span></div><div><b>' + g + ' of ' + n + '</b><span>words read fast</span></div><div><b>' + lv + ' of 3</b><span>text level</span></div></div>' +
          '<p class="mt2">' + (!r.ok ? 'The text went by too quickly to measure, so you start with short messages. The level adjusts by itself.' : r.wpm < 60 ? 'You are still sounding out letter by letter. That is normal for someone who learned Hebrew by ear, and it is exactly what daily short practice changes.' : 'You already recognize many words whole. From here it is about speed and longer texts.') + '</p><p class="mt soft">For comparison: practised adult readers in most languages read a few hundred words a minute.</p>' +
          '<div class="foot"><button class="btn" id="go">Go to today’s round</button></div>');
        $('#go').onclick = home;
      } });
    });
  }

  /* ---- session ---- */
  function session(t) {
    busy = true; var t0 = Date.now(), before = K.counts(s);
    function part(title, sub, f) { show('<div class="grow"></div><h1>' + title + '</h1><p class="mt">' + sub + '</p><div class="grow"></div><div class="foot"><button class="btn" id="go">Start</button></div>'); $('#go').onclick = f; }
    function p1() { t.warm.length ? run(t.warm, 'Warm-up', p2) : p2(); }
    function p2() { t.fresh.length ? part('New words', 'You know these words by ear. Read each one without vowel marks. Tap as soon as you have it: speed counts, and a miss is fine.', function () { run(t.fresh, 'New words', p3); }) : p3(); }
    function p3() { part(SK[t.sk][0], INTRO[t.sk], function () { run(t.skill, SK[t.sk][0], p4); }); }
    function p4() { part('Real text', 'Read “' + esc(t.text.t) + '” once at your own pace. Stuck on a word? Tap it. Then two questions.', function () { text(t.text, { done: fin }); }); }
    function fin(r) {
      K.log(s, Math.min(1500, (Date.now() - t0) / 1000), 0, true); save(); busy = false; var c = K.counts(s);
      K.pace(s, t.fresh.length, t.fresh.filter(function (e) { return s.w[e.w.he] && s.w[e.w.he].b >= 3; }).length); save(); var nw = t.fresh.filter(function (e) { return s.w[e.w.he] && s.w[e.w.he].b >= 1; }).length;
      show('<section class="hero mt"><span class="he">כל הכבוד</span><p class="en">Done for today</p></section><div class="list mt2"><div><b>New words read</b><span class="r">' + nw + ' of ' + t.fresh.length + '</span></div><div><b>Everyday text covered</b><span class="r">' + before.covl.toFixed(1) + '% → ' + c.covl.toFixed(1) + '%</span></div><div><b>Reading speed</b><span class="r">' + (r.ok ? r.wpm + (r.best ? ' → ' + r.best : '') + ' words a minute' : 'not counted') + '</span></div></div>' +
        '<p class="mt soft">Words come back after 1, 2, 4, 7 and 14 days. “At a glance” means fast and right on three different days.</p><div class="foot"><button class="btn" id="go">Finish</button></div>');
      $('#go').onclick = home;
    }
    p1();
  }
  var INTRO = {
    peel: 'Hebrew glues small words to the front: and, the, in, to, that. This is why words look longer than they are. Tap the letter where the real word starts.',
    homo: 'Without vowels, one spelling can be two or three words. Good readers don’t guess from the letters. They use the sentence.',
    root: 'Most Hebrew words carry three root letters. See the root and half the word is read. You already say all of these.',
    sent: 'Read the sentence, tap when you have it, and it disappears. Then pick what it said.',
    hand: 'Handwritten letters are really a second alphabet. Small doses every week are enough.',
    letters: 'Only one spelling is right. Look closely at the letters that resemble each other.'
  };

  /* ---- exercise runner: q is a queue; a miss comes back a few items later ---- */
  function run(q, title, done) {
    q = q.filter(Boolean).slice(); var i = 0, total = q.length;
    function next() { save(); if (i >= q.length) return done(); one(q[i++], i - 1); }
    function one(e, n) {
      var ui = { top: '<div class="row"><button class="x" id="x" aria-label="Stop">×</button><div class="bar"><i style="width:' + Math.round(100 * n / q.length) + '%"></i></div><span class="soft sm">' + esc(title) + '</span></div>',
        again: function (x) { if (q.length < total + 8) q.splice(Math.min(q.length, i + 3), 0, x); }, next: next };
      EX[e.k](e, ui); var x = $('#x'); if (x) x.onclick = function () { save(); home(); };
    }
    next();
  }
  function foot(ui) { var f = document.createElement('div'); f.className = 'foot'; f.innerHTML = '<button class="btn" id="nx">Continue</button>'; A.appendChild(f); var pl = $('.pl'); if (pl) pl.classList.add('sm'); var b = $('#nx'); b.onclick = ui.next; try { b.focus({ preventScroll: true }); } catch (e) { } setTimeout(function () { b.scrollIntoView({ block: 'end' }); }, 30); }
  function fb(ok, h, ui) { var d = document.createElement('section'); d.className = 'fb' + (ok ? '' : ' no'); d.setAttribute('aria-live', 'polite'); d.innerHTML = h; var f = $('.foot'); if (f) f.remove(); A.appendChild(d); foot(ui); }
  function ops(list, cls, ok, f) {
    var d = $('#ops'); d.className = 'ops ' + (cls && /h/.test(cls) ? 'two' : ''); d.innerHTML = list.map(function (o, i) { return '<button class="op ' + (cls || '') + '" data-i="' + i + '">' + o + '</button>'; }).join('');
    on('#ops .op', function (e, i) { A.querySelectorAll('#ops .op').forEach(function (b, j) { b.disabled = true; if (j === ok) b.classList.add('ok'); else if (j === i) b.classList.add('no'); else b.classList.add('dim'); }); f(i === ok, i); });
  }
  function plate(t, surf, cls) { return '<div class="pl ' + surf + ' ' + (cls || '') + '" id="pl" lang="he"><span class="wd">' + t + '</span></div>'; }
  function hi(w, other) { if (!other || other.length !== w.length) return esc(w); return w.split('').map(function (c, i) { return c !== other[i] ? '<mark>' + c + '</mark>' : c; }).join(''); }
  function card(w) { return '<div class="row"><span class="he big grow" lang="he" style="text-align:left">' + w.nk + '</span>' + hear(w.nk) + '</div><p><b>' + esc(w.tr) + '</b>, ' + esc(w.en) + '</p>'; }

  function wordDone(e, ui, ok, ms, help, picked) {
    var r = K.answer(s, e.w.he, ok, ms, help, e.rep), h = '<h3>' + (ok ? r.fast ? 'Right, and fast' : 'Right' : picked ? 'Not quite' : 'Now you know it') + '</h3>' + card(e.w);
    if (!ok && picked) {
      var sw = K.swaps(e.w.he, picked.he); sw.forEach(function (x) { K.mixup(s, x[0], x[1], false); });
      h += '<p class="mt">You picked ' + esc(picked.en.split(',')[0]) + ', which is written <span class="he" style="font-size:24px">' + hi(picked.he, e.w.he) + '</span>' + (sw.length ? '. Watch ' + sw.map(function (x) { return '<span class="he"><b>' + x[0] + '</b></span> and <span class="he"><b>' + x[1] + '</b></span>'; }).join(', ') : '') + '.</p>';
    } else if (ok && !r.fast && !help && ms > 0) h += '<p class="soft mt">' + (ms / 1000).toFixed(1) + ' seconds. It comes back until you see it at once.</p>';
    if (!ok) ui.again(K.exWord(s, e.w, { k: 'read', nik: !e.nik && !e.rep, rep: true, surf: 'book' }));
    fb(ok, h, ui);
  }
  var EX = {
    /* read it, tap, the word disappears: no reading it again with the answers in view */
    read: function (e, ui) {
      var t0, ms, help = e.nik, w = e.w;
      show(ui.top + '<div class="mt2">' + plate(e.nik ? w.nk : esc(w.he), e.surf, w.he.length > 8 ? 'long' : '') + '</div><div id="ops"></div><div class="foot"><button class="btn" id="got">I’ve read it</button><div class="row"><button class="lnk grow" id="nk">' + (e.nik ? '' : 'Show vowels') + '</button><button class="lnk" id="dk">I can’t read it</button></div></div>');
      t0 = performance.now();
      if (e.nik) $('#nk').style.visibility = 'hidden';
      $('#nk').onclick = function () { help = true; $('.wd').textContent = w.nk; $('#nk').style.visibility = 'hidden'; };
      $('#dk').onclick = function () { wordDone(e, ui, false, 0, help, null); };
      function got() { if (ms) return; ms = performance.now() - t0; $('#pl').classList.add('gone'); $('.foot').remove(); $('#ops').insertAdjacentHTML('beforebegin', '<p class="ask">What did it say?</p>'); ops(e.opt.map(function (o) { return esc(o.en); }), '', e.opt.indexOf(w), function (ok, i) { $('#pl').classList.remove('gone'); wordDone(e, ui, ok, ms, help, ok ? null : e.opt[i]); }); }
      $('#got').onclick = got; $('#pl').onclick = got;
    },
    hear: function (e, ui) {
      var w = e.w, t0;
      show(ui.top + '<div class="pl ear mt2" id="pl"><div>' + (voice ? '<button class="spk" id="sp" aria-label="Listen again">' + SPK + '</button><span class="soft">' + esc(w.en) + '</span>' : '<b>' + esc(w.tr) + '</b><br><span class="soft">' + esc(w.en) + '</span>') + '</div></div><p class="ask">Which one is it?</p><div id="ops"></div>');
      if (voice) { $('#sp').onclick = function () { say(w.nk, true); }; say(w.nk); } t0 = performance.now() + (voice ? 700 : 400);
      ops(e.opt.map(function (o) { return esc(o.he); }), 'h', e.opt.indexOf(w), function (ok, i) { wordDone(e, ui, ok, Math.max(1, (performance.now() - t0) / 2), false, ok ? null : e.opt[i]); });
    },
    flash: function (e, ui) {
      var w = e.w, d = s.flash, a;
      show(ui.top + '<div class="mt2">' + plate(esc(w.he), e.surf, 'gone' + (w.he.length > 8 ? ' long' : '')) + '</div><p class="ask" id="ak">It flashes once. Look at the plate.</p><div id="ops"></div><div class="foot"><button class="btn" id="got">Flash it</button></div>');
      $('#got').onclick = function () { $('.foot').remove(); a = setTimeout(function () { $('#pl').classList.remove('gone'); a = setTimeout(function () { $('#pl').classList.add('gone'); $('#ak').textContent = 'What did it say?'; ops(e.opt.map(function (o) { return esc(o.en); }), '', e.opt.indexOf(w), function (ok, i) { $('#pl').classList.remove('gone'); s.flash = Math.max(150, Math.min(900, d + (ok ? -40 : 100))); wordDone(e, ui, ok, d, false, ok ? null : e.opt[i]); }); }, d); }, 450); };
      stop = function () { clearTimeout(a); };
    },
    lw: function (e, ui) {
      var w = e.w, r = e.opt.map(function (o) { return o[0]; }).indexOf(w.he);
      show(ui.top + '<div class="pl ear mt2"><div><b>' + esc(w.tr) + '</b><br><span class="soft">' + esc(w.en) + '</span></div></div><p class="ask">Which spelling is right?</p><div id="ops"></div>');
      ops(e.opt.map(function (o) { return esc(o[0]); }), 'h', r, function (ok, i) {
        var p = ok ? e.p : e.opt[i][1], q = p.split('/'); K.mixup(s, q[0], q[1], ok);
        fb(ok, '<h3>' + (ok ? 'Right' : 'Look at the marked letter') + '</h3>' + (ok ? '' : '<p class="he big">' + hi(w.he, e.opt[i][0]) + ' <span class="soft" style="font-size:22px">' + hi(e.opt[i][0], w.he) + '</span></p>') + '<p class="mt">' + PAIR(p) + '</p>', ui); if (!ok) ui.again(K.exLetterWord(s, p));
      });
    },
    let: function (e, ui) {
      show(ui.top + '<div class="mt2">' + plate(e.l[0], 'sign') + '</div><p class="ask">Which sound?</p><div id="ops"></div>');
      ops(e.opt.map(function (o) { return o[1]; }), '', e.opt.indexOf(e.l), function (ok, i) { if (!ok) { var p = e.opt[i]; if (K.CONF.some(function (c) { return c.indexOf(p[0]) >= 0 && c.indexOf(e.l[0]) >= 0; })) K.mixup(s, p[0], e.l[0], false); ui.again(K.exLetter(false, e.l)); } fb(ok, '<h3>' + (ok ? 'Right' : 'Not quite') + '</h3><p>This is <b>' + e.l[2] + '</b>: ' + e.l[1] + '.' + (ok ? '' : ' ' + cap(e.opt[i][2]) + ' looks like this: <span class="he" style="font-size:28px">' + e.opt[i][0] + '</span>') + '</p>', ui); });
    },
    cur: function (e, ui) {
      show(ui.top + '<div class="mt2">' + plate(e.l[0], 'note') + '</div><p class="ask">Which printed letter is this?</p><div id="ops"></div>');
      ops(e.opt.map(function (o) { return o[0]; }), 'h', e.opt.indexOf(e.l), function (ok, i) { fb(ok, '<h3>' + (ok ? 'Right' : 'Not quite') + '</h3><p><b>' + cap(e.l[2]) + '</b>, printed <span class="he" style="font-size:28px">' + e.l[0] + '</span>, by hand <span style="font:38px Gveret">' + e.l[0] + '</span>.' + (ok ? '' : ' You picked ' + e.opt[i][2] + ': by hand <span style="font:38px Gveret">' + e.opt[i][0] + '</span>.') + '</p>', ui); if (!ok) ui.again(K.exLetter(true, e.l)); });
    },
    peel: function (e, ui) {
      var p = e.p, pre = p.k === 'p', miss = false;
      show(ui.top + '<p class="ask mt2">' + (pre ? 'Tap the letter where the real word starts' : 'Tap the letter where the ending starts') + '</p><div class="ltrs" lang="he">' + p.w.split('').map(function (c) { return c === ' ' ? '<span style="width:12px"></span>' : '<button class="ltr">' + c + '</button>'; }).join('') + '</div><p class="soft mt" id="ht" aria-live="polite">&nbsp;</p><div id="ops"></div>');
      var B = A.querySelectorAll('.ltr'), at = e.at, gl = p.parts.slice(0, pre ? p.core : 0).map(function (x) { return '<span class="he"><b>' + x + '</b></span> = ' + K.PRE[x]; }).join(', ');
      on('.ltr', function (b, i) {
        if (i !== at) { miss = true; $('#ht').textContent = pre ? (i < at ? 'That letter is still glued on. Look further left.' : 'Too far: that is already inside the word.') : 'Not there. Look for the ending at the left.'; if (b.dataset.m) return solve(); B.forEach(function (x) { x.dataset.m = 1; }); return; }
        solve();
      });
      function solve() {
        B.forEach(function (x, j) { x.disabled = true; x.classList.add(pre ? (j < at ? 'p' : 'c') : (j < at ? 'c' : 'p')); });
        $('#ht').innerHTML = pre ? gl : '' + esc(p.why).replace(/[א-ת]+/, '<span class="he"><b>$&</b></span>');
        $('#ops').insertAdjacentHTML('beforebegin', '<p class="ask">So what does it say?</p>');
        ops(e.opt.map(function (o) { return esc(o.e); }), '', e.opt.indexOf(p), function (ok) {
          K.did(s, 'peel', p.w, ok && !miss); var hid = pre && /^(ב|ל|כ)$/.test(p.parts[p.core - 1]) && /^(she|ve|u|)(ba|la|va)/.test(p.t) && p.parts.indexOf('ה') < 0 && !/ירושלים|תל אביב/.test(p.w);
          fb(ok, '<h3>' + (ok ? 'Right' : 'Not quite') + '</h3><div class="row"><span class="he big grow" style="text-align:left">' + p.n + '</span>' + hear(p.n) + '</div><p><b>' + esc(p.t) + '</b>, ' + esc(p.e) + '</p>' + (hid ? '<p class="mt soft">The “the” is hidden in the vowel: you say it, but it isn’t written.</p>' : ''), ui); if (!ok) ui.again(K.exPeel(p));
        });
      }
    },
    homo: function (e, ui) {
      var h = e.h, q = e.q, x = q[0].split(' ').map(function (t) { return t.replace(/[^א-ת]/g, '').slice(-h.w.length) === h.w ? '<span style="border-bottom:4px solid #FFC529">' + esc(t) + '</span>' : esc(t); }).join(' '), r = e.opt.map(function (o) { return o[2]; }).indexOf(q[2]);
      show(ui.top + '<div class="mt2">' + plate(x, K.pick(['news', 'chat', 'book']), 'long') + '</div><p class="ask">What is the underlined word here?</p><div id="ops"></div>');
      ops(e.opt.map(function (o) { return '<b>' + esc(o[0]) + '</b>, ' + esc(o[1]); }), '', r, function (ok) { K.did(s, 'homo', q[0], ok); fb(ok, '<h3>' + (ok ? 'Right' : 'Same letters, other word') + '</h3><div class="row"><span class="he big s grow">' + q[1] + '</span>' + hear(q[1]) + '</div><p class="mt soft">' + h.w.split('').join(' ') + ' can be ' + h.o.filter(function (o) { return o[1] !== 'x'; }).map(function (o) { return o[0] + ' (' + esc(o[1]) + ')'; }).join(' or ') + '.</p>', ui); if (!ok) ui.again(K.exHomo(h, q)); });
    },
    root: function (e, ui) {
      var x = e.x;
      show(ui.top + '<p class="ask mt2">Root <span class="he rt" style="font-size:28px">' + e.r.r.split('').join('־') + '</span>: ' + esc(e.r.m) + '</p>' + plate(esc(x[0]), K.pick(['book', 'news', 'sign']), x[0].length > 7 ? 'long' : '') + '<p class="ask">Which word is this?</p><div id="ops"></div>');
      ops(e.opt.map(function (o) { return esc(o[3]); }), '', e.opt.indexOf(x), function (ok, i) { K.did(s, 'root', e.r.r, ok); fb(ok, '<h3>' + (ok ? 'Right' : 'Not quite') + '</h3><div class="row"><span class="he big grow" style="text-align:left">' + color(x[0], e.r.r) + '</span>' + hear(x[1]) + '</div><p><b>' + esc(x[2]) + '</b>, ' + esc(x[3]) + '</p>' + (ok ? '' : '<p class="mt">“' + cap(e.opt[i][3]) + '” is <span class="he" style="font-size:24px">' + color(e.opt[i][0], e.r.r) + '</span>, ' + esc(e.opt[i][2]) + '.</p>'), ui); if (!ok) ui.again({ k: 'root', r: e.r, x: x, opt: K.shuf(e.opt) }); });
    },
    sent: function (e, ui) {
      var x = e.x, t0, ms;
      show(ui.top + '<div class="mt2">' + plate(esc(x[0]), K.pick(['chat', 'news', 'book', 'sign']), 'long') + '</div><div id="ops"></div><div class="foot"><button class="btn" id="got">I’ve read it</button></div>'); t0 = performance.now();
      $('#got').onclick = function () { ms = performance.now() - t0; $('.foot').remove(); $('#pl').classList.add('gone'); $('#ops').insertAdjacentHTML('beforebegin', '<p class="ask">What did it say?</p>'); ops(e.opt.map(function (o) { return esc(o[2]); }), '', e.opt.indexOf(x), function (ok) { $('#pl').classList.remove('gone'); K.did(s, 'sent', x[0], ok); fb(ok, '<h3>' + (ok ? 'Right' : 'Not quite') + '</h3><div class="row"><span class="he big s grow">' + x[1] + '</span>' + hear(x[1]) + '</div><p class="mt soft">' + (ms / 1000).toFixed(1) + ' seconds for ' + x[0].split(' ').length + ' words</p>', ui); if (!ok) ui.again({ k: 'sent', x: x, opt: K.shuf(e.opt) }); }); };
    }
  };
  function color(w, r) { var n = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }, L = w.split(''), best = null; (function go(i, k, a) { if (k === r.length) { if (!best || a[a.length - 1] - a[0] < best[best.length - 1] - best[0]) best = a; return; } for (; i < L.length; i++) if ((n[L[i]] || L[i]) === (n[r[k]] || r[k])) go(i + 1, k + 1, a.concat(i)); })(0, 0, []); return L.map(function (c, i) { return best && best.indexOf(i) >= 0 ? '<span class="rt">' + c + '</span>' : c; }).join(''); }
  var TIPS = { 'ב/כ': 'ב has a flat base that sticks out at the right. כ is round.', 'ד/ר': 'ד has a sharp corner that pokes out at the right. ר is rounded.', 'ה/ח': 'ה has a gap at the top left. ח is closed.', 'ה/ת': 'ה has a gap at the top left. ת is closed and has a little foot.', 'ח/ת': 'ת has a small foot at the bottom left. ח has straight legs.', 'ו/ז': 'The head of ו points only left. The head of ז sticks out on both sides.', 'ו/ן': 'ן drops below the line. ו stops on it.', 'ז/ן': 'ן drops below the line. ז stops on it.', 'ם/ס': 'ם is square and only comes last. ס is round.', 'ג/נ': 'ג has a split foot. נ has one flat base.', 'ט/מ': 'ט is open at the top. מ is open at the bottom left.', 'ע/צ': 'ע has two arms that meet in a tail to the left. צ has a flat base and a bent back.', 'ד/ך': 'ך drops below the line. ד stops on it.', 'ך/ן': 'ך has a wide roof. ן is a single stroke.', 'ד/ן': 'ד has a wide roof. ן is a single long stroke.', 'כ/פ': 'פ has a curl inside. כ is empty.', 'ף/ץ': 'ף has a curl at the top. ץ has two arms.' };
  function PAIR(p) { return (TIPS[p] || p).replace(/[א-ת]/g, '<span class="he" style="font-size:25px;font-weight:700">$&</span>'); }

  /* ---- texts ---- */
  function body(t, big) { return '<div class="tx ' + t.k + ' lv' + t.lv + '" lang="he" id="tx">' + t.x.map(function (l, i) { return '<p>' + l.map(function (w, j) { return /[א-ת]/.test(w[0]) ? '<span class="w" role="button" tabindex="0" data-l="' + i + '" data-j="' + j + '">' + esc(K.strip(w[0])) + '</span>' : esc(w[0]); }).join(' ') + '</p>'; }).join('') + '</div>'; }
  function tips(t, hit) {
    on('.tx .w', function (e) { var w = t.x[e.dataset.l][e.dataset.j]; A.querySelectorAll('.w.on').forEach(function (x) { x.classList.remove('on'); }); e.classList.add('on'); $('#tip').innerHTML = '<span>' + esc(w[1] || '') + '</span><span class="he" lang="he">' + esc(w[0].replace(/^["(]|[.,:?!")]+$/g, '')) + '</span>'; say(w[0]); if (hit) hit(w); });
  }
  var TIP = '<div class="tip" id="tip"><span>Stuck? Tap the word.</span></div>';
  function text(t, o) {
    var help = {}, t0, sec, n = K.words(t), r = { ok: 0 }; busy = true;
    function top(x) { return '<div class="row"><button class="x" id="x" aria-label="Stop">×</button><b class="grow">' + esc(t.t) + '</b><span class="soft sm">' + x + '</span></div>'; }
    function bye() { $('#x').onclick = function () { save(); o.first ? hello() : home(); }; }
    show(top('Read') + '<div class="mt">' + TIP + body(t) + '</div><div class="foot"><button class="btn" id="got">I’ve read it</button></div>'); bye(); t0 = Date.now();
    tips(t, function (w) { var f = K.findWord(w[0]); if (!help[w[0]] && f && s.w[f.w.he]) { s.w[f.w.he].d = Math.min(s.w[f.w.he].d, K.day() + 1); s.w[f.w.he].b = Math.min(s.w[f.w.he].b, 2); } help[w[0]] = 1; });
    $('#got').onclick = function () { sec = Math.max(2, (Date.now() - t0) / 1000); r.wpm = Math.min(600, Math.round(n / sec * 60)); qs(0); };
    function qs(i) {
      if (i >= t.q.length) return res();
      var q = t.q[i], op = K.shuf(q[1]);
      show(top('Question ' + (i + 1) + ' of ' + t.q.length) + '<p class="ask mt2">' + esc(q[0]) + '</p><div id="ops"></div>'); bye();
      ops(op.map(esc), '', op.indexOf(q[1][0]), function (ok) { if (ok) r.ok++; fb(ok, '<h3>' + (ok ? 'Right' : 'It says: ' + esc(q[1][0])) + '</h3>' + (ok ? '' : '<div class="mt">' + TIP + body(t) + '</div><p class="soft mt">Find the spot in the text, then continue.</p>'), { next: function () { qs(i + 1); } }); if (!ok) tips(t); });
    }
    function put() { (s.tx[t.id] = s.tx[t.id] || []).push({ t: Date.now(), d: K.day(), wpm: r.ok ? r.wpm : 0, best: r.ok ? r.best : 0, ok: r.ok, h: Object.keys(help).length }); s.n += 5; save(); }
    function res() {
      if (o.first) { put(); return o.done(r); }
      show(top('') + '<h1 class="mt2">' + (r.ok ? r.wpm + ' words a minute' : 'Too quick to count') + '</h1><p class="mt">' + n + ' words in ' + Math.round(sec) + ' seconds, ' + r.ok + ' of ' + t.q.length + ' questions right' + (Object.keys(help).length ? ', ' + Object.keys(help).length + (Object.keys(help).length > 1 ? ' words tapped' : ' word tapped') : '') + '.</p><p class="mt">Now read it again, out loud if you can. Rereading the same text is one of the best-tested ways to get faster.</p><div class="foot"><button class="btn" id="a2">Read it again</button><button class="lnk" id="sk">Skip</button></div>'); bye();
      $('#sk').onclick = function () { put(); o.done(r); };
      $('#a2').onclick = function () { show(top('Second time') + '<div class="mt">' + TIP + body(t) + '</div><div class="foot"><button class="btn" id="got">I’ve read it</button></div>'); bye(); tips(t); var t1 = Date.now(); $('#got').onclick = function () { var x = Math.round(n / Math.max(2, (Date.now() - t1) / 1000) * 60); r.best = Math.min(600, x); put(); show('<div class="grow"></div><h1>' + r.wpm + ' → ' + r.best + ' words a minute</h1><p class="mt">' + (r.best > r.wpm ? 'Faster the second time. Those words are starting to look familiar.' : 'No faster this time, and that is fine. It still counts.') + '</p><div class="grow"></div><div class="foot"><button class="btn" id="go">Continue</button></div>'); $('#go').onclick = function () { o.done(r); }; }; };
    }
  }
  function back(t) { return '<div class="row"><button class="x" id="x" aria-label="Back" style="font-size:30px">‹</button><h1>' + t + '</h1></div>'; }
  function library() {
    busy = false; var n = ['', 'Signs and short messages', 'Everyday letters and chats', 'Articles and stories'];
    show(back('Texts') + '<div class="list"><button id="own"><span><b>Your own text</b><small>Paste a WhatsApp, an email or a news article</small></span></button></div>' + [1, 2, 3].map(function (l) { return '<h2 class="mt2">' + n[l] + '</h2><div class="list">' + K.D.T.filter(function (t) { return t.lv === l; }).map(function (t) { var r = (s.tx[t.id] || []).slice(-1)[0]; return '<button class="t" data-t="' + t.id + '"><b>' + esc(t.t) + '</b><span class="r">' + (r ? r.wpm ? (r.best || r.wpm) + ' a minute' : 'read' : 'new') + '</span></button>'; }).join('') + '</div>'; }).join(''));
    $('#x').onclick = home; $('#own').onclick = own;
    on('.t', function (e) { var t = K.D.T.filter(function (x) { return x.id === e.dataset.t; })[0], t0 = Date.now(); text(t, { done: function () { K.log(s, Math.min(900, (Date.now() - t0) / 1000)); save(); library(); } }); });
  }
  /* the real goal: text that was not written for learners. Nothing pasted is stored or sent. */
  function own() {
    show(back('Your own text') + '<p class="mt">Paste any Hebrew. It stays on this device and is not saved.</p><textarea class="mt" id="ta" lang="he" aria-label="Hebrew text"></textarea><p class="soft mt" id="er" aria-live="polite"></p><div class="foot"><button class="btn" id="go">Read it here</button></div>'); $('#x').onclick = library;
    $('#go').onclick = function () {
      var v = K.strip($('#ta').value).trim(); if (!/[א-ת]{2}/.test(v)) { $('#er').textContent = 'There is no Hebrew in there yet.'; return; }
      var tok = 0, kn = 0, x = v.slice(0, 12000).split(/\n+/).map(function (l) { return l.trim().split(/\s+/).filter(Boolean).map(function (w) { if (/[א-ת]/.test(w)) { tok++; var f = K.findWord(w); if (f && s.w[f.w.he] && s.w[f.w.he].b >= 1) kn++; if (f) return [w, (f.pre ? f.pre + ' + ' : '') + f.w.tr + ', ' + f.w.en, f.w.nk]; } return [w, '', '']; }); }), t = { t: 'Your own text', k: 'own', lv: 0, x: x }, t0;
      show(back('Your own text') + '<p class="soft sm">You practised ' + Math.round(100 * kn / tok) + '% of these words already.</p><div class="mt"><div class="tip" id="tip"><span>' + (voice ? 'Tap a word to hear it.' : 'Tap a word for help.') + '</span></div>' + body(t) + '</div><div class="foot"><button class="btn" id="got">I’ve read it</button></div>'); $('#x').onclick = library; t0 = Date.now();
      on('.tx .w', function (e) { var w = x[e.dataset.l][e.dataset.j]; A.querySelectorAll('.w.on').forEach(function (z) { z.classList.remove('on'); }); e.classList.add('on'); $('#tip').innerHTML = '<span>' + esc(w[1] || (voice ? '' : 'Not in Kore’s word list')) + '</span><span class="he" lang="he">' + esc(w[2] || w[0]) + '</span>'; say(w[0]); });
      $('#got').onclick = function () { var sec = Math.max(2, (Date.now() - t0) / 1000), wpm = Math.round(tok / sec * 60); (s.own = s.own || []).push({ d: K.day(), wpm: wpm, n: tok }); s.own = s.own.slice(-60); s.n += 5; K.log(s, Math.min(900, sec)); save(); show(back('Your own text') + '<h1 class="mt2">' + wpm + ' words a minute</h1><p class="mt">' + tok + ' words in ' + Math.round(sec) + ' seconds, in text nobody made easier for you. This is the number that counts. Try a new article every two weeks and compare.</p><div class="foot"><button class="btn" id="go">Back to texts</button></div>'); $('#x').onclick = library; $('#go').onclick = library; };
    };
  }

  /* ---- free practice ---- */
  function practice() {
    busy = false; var d = K.due(s, 99).length;
    show(back('Practice') + '<div class="list"><button data-k="words"><span><b>Words</b><small>' + (d ? d + ' waiting to come back' : 'The next new ones') + '</small></span></button>' + ['letters', 'peel', 'homo', 'root', 'sent', 'hand'].map(function (k) { return '<button data-k="' + k + '"><span><b>' + SK[k][0] + '</b><small>' + SK[k][1].replace(/[א-ת]/g, '<span class="he">$&</span>') + '</small></span></button>'; }).join('') + '</div>');
    $('#x').onclick = home; on('[data-k]', function (e) { drill(e.dataset.k); });
  }
  function drill(k, pr) {
    busy = true; var t0 = Date.now(), q;
    if (k === 'words') { var u = K.due(s, 14); q = (u.length ? u : K.newWords(s, 10)).map(function (w) { return K.exWord(s, w); }); if (!q.length) q = K.shuf(K.L).slice(0, 12).map(function (w) { return K.exWord(s, w, { rep: true }); }); }
    else if (pr) { q = []; for (var i = 0; i < 8; i++) q.push(K.exLetterWord(s, pr)); }
    else q = K.skill(s, k, k === 'root' ? 10 : 10);
    run(q, k === 'words' ? 'Words' : SK[k][0], function () { K.log(s, Math.min(900, (Date.now() - t0) / 1000)); save(); show('<div class="grow"></div><h1>Round finished</h1><p class="mt soft">' + q.length + ' exercises</p><div class="grow"></div><div class="foot"><button class="btn" id="ag">Another round</button><button class="lnk" id="go">Stop here</button></div>'); $('#ag').onclick = function () { drill(k, pr); }; $('#go').onclick = pr ? progress : practice; });
  }

  /* ---- progress ---- */
  function progress() {
    busy = false; var c = K.counts(s), wk = K.weak(s), r = []; if (s.base && s.base.wpm) r.push([s.base.d, s.base.wpm]);
    Object.keys(s.tx).forEach(function (k) { s.tx[k].forEach(function (x) { if (x.wpm) r.push([x.d, x.wpm, x.t]); }); }); r.sort(function (a, b) { return a[0] - b[0] || (a[2] || 0) - (b[2] || 0); }); r = r.slice(-30);
    var t = K.day(), dd = ''; for (var i = 13; i >= 0; i--) { var m = s.days[t - i] ? s.days[t - i].s / 60 : 0; dd += '<rect x="' + ((13 - i) * 22 + 2) + '" y="' + (64 - Math.min(60, m * 4)) + '" width="16" height="' + Math.max(2, Math.min(60, m * 4)) + '" fill="' + (m ? '#123F94' : '#CBD3DF') + '"/>'; }
    show(back('Progress') + '<div class="nums"><div><b>' + c.glance + '</b><span>at a glance</span></div><div><b>' + c.learning + '</b><span>on the way</span></div><div><b>' + (c.total - c.glance - c.learning) + '</b><span>still to come</span></div></div>' +
      '<h2 class="mt2">Everyday text covered</h2><div class="ch"><div class="bar" style="height:16px"><i style="width:' + Math.min(100, c.covl) + '%"></i></div><p class="sm soft mt">' + Math.round(c.covl) + '% of the words in everyday Hebrew, counted over film and TV subtitles. All ' + c.total + ' words in Kore together make ' + Math.round(c.max) + '%.</p></div>' +
      '<h2 class="mt2">Reading speed on first reading</h2><div class="ch">' + (r.length > 1 ? line(r.map(function (x) { return x[1]; })) : '<p class="soft">After two texts you will see a line here.</p>') + '</div>' +
      (s.own && s.own.length ? '<h2 class="mt2">Your own texts</h2><div class="list">' + s.own.slice(-5).reverse().map(function (x) { return '<div><b>' + new Date(x.d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) + '</b><span class="r">' + x.wpm + ' words a minute</span></div>'; }).join('') + '</div>' : '') +
      '<h2 class="mt2">Letters you mix up</h2>' + (wk.length ? '<div class="list">' + wk.map(function (k) { return '<button class="mx" data-p="' + k + '"><span class="he" style="font-size:30px;font-weight:700">' + k.replace('/', ' ') + '</span><span class="r">Practise</span></button>'; }).join('') + '</div>' : '<p class="soft mt">None stand out so far.</p>') +
      '<h2 class="mt2">Last two weeks</h2><div class="ch"><svg viewBox="0 0 310 66" width="100%" role="img" aria-label="Minutes per day">' + dd + '</svg></div><div class="nav"><button id="se">Settings and other devices</button></div>');
    $('#x').onclick = home; $('#se').onclick = settings; on('.mx', function (e) { drill('letters', e.dataset.p); });
  }
  function line(v) { var mx = Math.max.apply(0, v) * 1.15, n = v.length - 1, p = v.map(function (y, i) { return [8 + i * 284 / n, 92 - 80 * y / mx]; }); return '<svg viewBox="0 0 300 112" width="100%" role="img" aria-label="Words a minute, from ' + v[0] + ' to ' + v[n] + '"><path d="M0 92H300" stroke="#CBD3DF"/><polyline points="' + p.map(function (x) { return x.join(','); }).join(' ') + '" fill="none" stroke="#123F94" stroke-width="3" stroke-linejoin="round"/><circle cx="' + p[n][0] + '" cy="' + p[n][1] + '" r="5" fill="#123F94"/><text x="2" y="109" font-size="13" fill="#5A6880">first ' + v[0] + '</text><text x="298" y="109" font-size="13" text-anchor="end" fill="#5A6880">latest ' + v[n] + '</text></svg>'; }

  /* ---- settings ---- */
  function settings() {
    busy = false; findVoice(); var st = Sy && Sy.state();
    show(back('Settings') + '<h2 class="mt2">Hebrew voice</h2>' + (voice ? '<p class="mt">Found: ' + esc(voice.name) + '.</p><button class="btn b2 mt" data-say="שָׁלוֹם, אֲנִי קוֹרֵא עִבְרִית">Try it</button>' : '<p class="mt">This device has no Hebrew voice yet, so you see the sound in English letters instead. On iPhone or iPad: open Settings, Accessibility, Read &amp; Speak (or Spoken Content), Voices, and download Hebrew. Then reopen Kore.</p>') +
      '<h2 class="mt2">Use Kore on another device</h2><p class="mt">Type this code there to continue with the same progress. Anyone with the code can see your progress.</p><p class="mt" style="font-size:28px;font-weight:700;letter-spacing:2px" id="cod">' + (Sy && s.base ? Sy.code(s) : 'After the first check') + '</p><p class="soft sm">' + (st && st.online ? 'Saved online.' : st && st.online === false ? 'Offline. It will be saved as soon as you are online.' : '') + '</p>' +
      '<h2 class="mt2">I have a code</h2><input class="mt" id="ci" maxlength="9" autocomplete="off" autocapitalize="characters" aria-label="Code" placeholder="KBTQ-7M4X"><p class="soft mt" id="er" aria-live="polite"></p><button class="btn b2" id="cg">Use this code</button>' +
      '<p class="soft sm mt2">Kore keeps only your reading results, under the code above: no name, no email, no tracking. Word counts: OpenSubtitles through FrequencyWords (CC BY-SA). Fonts: SIL Open Font License.</p>');
    $('#x').onclick = home;
    $('#cg').onclick = function () { $('#er').textContent = 'Looking…'; (Sy ? Sy.link($('#ci').value, s.id) : Promise.reject(new Error('Not available.'))).then(home, function (e) { $('#er').textContent = e.message; }); };
  }
  if (window.RijkSync) Sy = window.RijkSync.create({
    key: 'kore-sync', players: function () { return s.base ? [s] : []; },
    apply: function (d) { s = d; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } return s; },
    remove: function () { }, score: K.score, busy: function () { return busy; }, refresh: function () { if (!busy) home(); }
  });
  window.KoreTest = { state: function () { return s; }, home: home };
  home();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
