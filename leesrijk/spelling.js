/* LeesRijk Spelling volgens Staal: categoriekaart, uitleg per categorie, oefenen in de Staal-stappen
   (horen, categorie kiezen, regel zeggen, schrijven), dagelijkse herhaling, dictee en voortgang voor ouders.
   app.js roept LR_SPELLING_UI(ctx) aan met: P, save, render, esc, icon, speak, stopSpeak, toast. */
(function () {
  'use strict';
  window.LR_SPELLING_UI = function (c) {
    var D = window.LR_STAAL || { cats: [] }, ALL = D.cats, CATS = ALL, GR = 6, LICHT = ['hak', 'zing', 'eer', 'aai', 'plank'], esc = c.esc, icon = c.icon;
    var INT = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };
    var st = { view: 'home', cat: null, run: null };
    /* categorieën tot en met de eigen groep; groep 3 begint met de vijf makkelijkste */
    function zet(g) { g = g || 6; if (g === GR) return; GR = g; CATS = g === 3 ? ALL.filter(function (k) { return LICHT.indexOf(k.id) >= 0; }) : ALL.filter(function (k) { return k.g <= Math.min(6, g); }); }
    var byId = {}; ALL.forEach(function (k) { byId[k.id] = k; });

    function day(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function prog(p) {
      zet(window.LR_NIV ? window.LR_NIV.van(p, 'taal') : p.groep);
      var g = p.spelling && typeof p.spelling === 'object' && !Array.isArray(p.spelling) ? p.spelling : (p.spelling = {});
      ['c', 'w'].forEach(function (k) { if (!g[k] || typeof g[k] !== 'object') g[k] = {}; });
      if (!Array.isArray(g.log)) g.log = [];
      if (typeof g.week !== 'string') g.week = '';
      return g;
    }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function learn(m, id, ok) { var r = m[id] || (m[id] = { b: 0, d: '', n: 0, ok: 0 }); r.n++; if (ok) { r.ok++; r.b = Math.min(5, Math.max(1, r.b + 1)); r.d = day(INT[r.b]); } else { r.b = 1; r.d = day(0); } }
    function box(m, id) { return m[id] ? m[id].b : 0; }
    function pl() { var p = c.P(); return !!(p && p.planRun && p.planRun.d === day()); }
    function label(k) { return (k.n ? k.n + '. ' : '') + k.name; }
    /* het lastige stukje kleuren */
    function marked(k, w) {
      if (!k.mark) return esc(w);
      var re; try { re = new RegExp(k.mark, 'g'); } catch (e) { return esc(w); }
      var out = '', last = 0, m, guard = 0;
      while ((m = re.exec(w)) && guard++ < 20) { if (!m[0].length) { re.lastIndex++; continue; } out += esc(w.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>'; last = m.index + m[0].length; }
      return out + esc(w.slice(last));
    }
    function gap(k, w) { for (var i = 0; i < k.opts.length; i++) { var j = w.indexOf(k.opts[i]); if (j >= 0) return { pre: w.slice(0, j), opt: k.opts[i], post: w.slice(j + k.opts[i].length) }; } return null; }
    function norm(s) { return String(s || '').trim().replace(/[‘’`´]/g, '\'').replace(/\s+/g, ' '); }
    function same(a, b) { a = norm(a); b = norm(b); return a === b || a.toLowerCase() === b.toLowerCase() && b.charAt(0) === b.charAt(0).toLowerCase(); }
    function catScore(g, k) { var r = g.c[k.id]; return r && r.n ? r.ok / r.n : null; }

    /* ---------- woorden kiezen ---------- */
    function pickWord(g, k, not) { var ws = shuffle(k.words.filter(function (w) { return !not || not.indexOf(w) < 0; })); ws.sort(function (a, b) { return box(g.w, a) - box(g.w, b); }); return ws[0]; }
    function dailyList(g, n, onlyWrite) {
      var list = [], used = [];
      var add = function (k) { var w = pickWord(g, k, used); if (!w) return; used.push(w); list.push({ k: k, w: w }); };
      if (g.week && byId[g.week]) for (var i = 0; i < 3; i++) add(byId[g.week]);
      var pool = CATS.filter(function (k) { return !(onlyWrite && k.type === 'kies') && k.id !== g.week; });
      var due = pool.filter(function (k) { var r = g.c[k.id]; return !r || r.d <= day(); });
      due = shuffle(due).sort(function (a, b) { return box(g.c, a.id) - box(g.c, b.id); });
      var order = due.concat(shuffle(pool.filter(function (k) { return due.indexOf(k) < 0; })));
      for (var j = 0; list.length < n && j < order.length; j++) add(order[j]);
      return shuffle(list);
    }
    function catList(g, k, n) { var used = [], list = []; for (var i = 0; i < n && i < k.words.length; i++) { var w = pickWord(g, k, used); used.push(w); list.push({ k: k, w: w }); } return list; }
    function chips(k) {
      var pool = CATS.filter(function (x) { return x !== k && x.type !== 'kies'; });
      var near = pool.filter(function (x) { return Math.abs((x.n || 30) - (k.n || 30)) <= 6; });
      var others = shuffle(near).slice(0, 2).concat(shuffle(pool.filter(function (x) { return near.indexOf(x) < 0; })).slice(0, 1));
      return shuffle([k].concat(others));
    }

    /* ---------- schermen ---------- */
    function view(p) {
      var g = prog(p);
      if (st.run) return runView(g, st.run);
      if (st.view === 'cat' && st.cat) return catView(g, byId[st.cat]);
      if (st.view === 'ouders') return oudersView(g);
      var wk = byId[g.week], today = g.log.filter(function (x) { return x.date === day(); });
      return '<button class="ghost back" data-a="nav" data-p="' + (pl() ? 'home' : 'school') + '">' + icon('back') + (pl() ? ' Mijn plan' : ' School') + '</button><section class="card sp-head"><p class="eyebrow">Regels van Staal</p><h1>Spelling</h1><p>Elk woord in vier stappen: <b>horen</b>, <b>categorie kiezen</b>, <b>regel zeggen</b>, <b>schrijven</b>. Net als in de klas.</p>' + (today.length ? '<p class="small">Vandaag al ' + today.reduce(function (a, x) { return a + x.n; }, 0) + ' woorden geoefend.</p>' : '') + '</section>' +
        '<button class="card go primary" data-a="sp-daily"><span class="playdot">' + icon('play') + '</span><div><b>Elke dag: 10 woorden herhalen</b><small>' + (wk ? 'Met extra ' + esc(wk.name) + ' (deze week op school)' : 'Wat lastig is, komt vaker terug') + '</small></div></button>' +
        '<button class="card go" data-a="sp-dictee">' + icon('pen') + '<div><b>Dictee</b><small>10 woorden horen en schrijven, met een cijfer</small></div></button>' +
        (wk ? '<button class="card go alt" data-a="sp-cat" data-c="' + wk.id + '">' + icon('flag') + '<div><b>Deze week op school: ' + esc(label(wk)) + '</b><small>' + esc(wk.rule) + '</small></div></button>' : '') +
        '<section class="card"><h2>' + icon('book') + ' Categoriekaart</h2><p class="small">Tik op een categorie voor de regel, voorbeelden en oefenen. De bolletjes laten zien hoe goed je hem kent.</p><div class="sp-grid">' +
        CATS.map(function (k) { var b = box(g.c, k.id); return '<button class="sp-cat' + (k.id === g.week ? ' week' : '') + '" data-a="sp-cat" data-c="' + k.id + '"><span class="num">' + (k.n || '★') + '</span><span class="nm">' + esc(k.name) + '</span><span class="dots">' + [1, 2, 3].map(function (i) { return '<i class="' + (b >= i ? 'on' : '') + '"></i>'; }).join('') + '</span></button>'; }).join('') + '</div></section>' +
        '<button class="card go" data-a="sp-ouders">' + icon('chart') + '<div><b>Voor ouders</b><small>Kies de categorie van deze week en zie wat lastig is</small></div></button>';
    }
    function catView(g, k) {
      return '<button class="ghost back" data-a="sp-home">' + icon('back') + ' Categoriekaart</button>' +
        '<section class="card sp-rule"><p class="eyebrow">' + (k.n ? 'Categorie ' + k.n : 'Rijtje / weetwoord') + (k.id === g.week ? ' · deze week' : '') + '</p><h1>' + esc(k.name) + '</h1><p class="rule">' + esc(k.rule) + '</p><button class="btn ghost" data-a="sp-sayrule" data-c="' + k.id + '">' + icon('sound') + ' Lees de regel voor</button><p>' + esc(k.help) + '</p></section>' +
        '<section class="card"><h2>' + icon('eye') + ' Voorbeelden</h2><p class="small">Tik op een woord om het te horen. Het gekleurde stukje is waar de regel over gaat.</p><div class="sp-words">' + k.words.map(function (w) { return '<button class="sp-word" data-a="sp-say" data-w="' + esc(w) + '">' + marked(k, w) + '</button>'; }).join('') + '</div></section>' +
        '<div class="actions col"><button class="btn big" data-a="sp-catrun" data-c="' + k.id + '">' + icon('play') + ' Oefen 8 woorden</button></div>';
    }
    function oudersView(g) {
      var rows = CATS.map(function (k) { return { k: k, s: catScore(g, k), r: g.c[k.id] }; });
      var weak = rows.filter(function (x) { return x.s !== null && x.s < .75; }).sort(function (a, b) { return a.s - b.s; });
      var dict = g.log.filter(function (x) { return x.mode === 'dictee'; }).slice(-6).reverse();
      var weakW = Object.keys(g.w).filter(function (w) { var r = g.w[w]; return r.n >= 1 && r.b <= 1 && r.ok < r.n; }).slice(0, 20);
      return '<button class="ghost back" data-a="sp-home">' + icon('back') + ' Spelling</button>' +
        '<section class="card"><h2>' + icon('flag') + ' Deze week op school</h2><p class="small">Kies de categorie die de juf deze week behandelt. Die komt dan elke dag extra terug.</p><select id="spweek" class="sp-select"><option value="">Geen (alles gemengd)</option>' + CATS.map(function (k) { return '<option value="' + k.id + '"' + (g.week === k.id ? ' selected' : '') + '>' + esc(label(k)) + '</option>'; }).join('') + '</select></section>' +
        '<section class="card"><h2>' + icon('chart') + ' Wat is nog lastig?</h2>' + (weak.length ? weak.map(function (x) { return '<div class="kv"><span>' + esc(label(x.k)) + '</span><b>' + Math.round(x.s * 100) + '% goed</b></div>'; }).join('') : '<p>Nog niets lastigs gevonden. Oefen eerst een paar dagen.</p>') +
        (weakW.length ? '<p><b>Woorden die laatst fout gingen:</b> ' + weakW.map(esc).join(', ') + '</p>' : '') + '</section>' +
        (dict.length ? '<section class="card"><h2>' + icon('pen') + ' Dictees</h2>' + dict.map(function (x) { return '<div class="kv"><span>' + x.date.slice(8, 10) + '-' + x.date.slice(5, 7) + ' · ' + x.ok + ' van ' + x.n + ' goed</span><b class="grade">' + (Math.round((1 + 9 * x.ok / x.n) * 10) / 10).toFixed(1).replace('.', ',') + '</b></div>'; }).join('') + '<p class="small">Vergelijk dit met de dictees van school: dat is de echte controle.</p></section>' : '') +
        '<section class="card"><h2>' + icon('heart') + ' Tips voor thuis</h2><ul class="plain"><li>Laat haar de regel hardop zeggen, precies zoals op de kaart van school. Klinkt een regel hier anders dan op haar kaart? Laat het me weten, dan pas ik hem aan.</li><li>Liever elke dag 10 woorden dan één keer per week 50.</li><li>Bij een fout: laat haar het woord goed overschrijven en het gekleurde stukje benoemen.</li></ul></section>';
    }
    function runView(g, r) {
      if (r.herh === 'intro') return c.zf.herhHtml(r.van[0], r.van[1], r.list.length, 'data-a="sp-herh"', 'data-a="sp-quit"');
      if (r.i >= r.list.length) {
        var dict = r.mode === 'dictee', cijfer = (Math.round((1 + 9 * r.ok / r.n) * 10) / 10).toFixed(1).replace('.', ',');
        return '<section class="card center"><p class="eyebrow">' + esc(r.title) + '</p><h1>Klaar!</h1>' + (dict ? '<p class="grade big">' + cijfer + '</p>' : '') + '<p class="big-score">' + r.ok + ' van de ' + r.n + ' woorden in één keer goed</p>' +
          (r.wrong.length ? '<div class="sp-wrong"><p><b>Kijk nog eens naar:</b></p>' + r.wrong.map(function (x) { return '<p class="sp-wrongw">' + marked(x.k, x.w) + ' <span class="small">' + esc(label(x.k)) + '</span></p>'; }).join('') + '</div>' : '<p>Alles goed. Knap gedaan!</p>') +
          (c.zf ? c.zf.eiBlok(c.P(), r.ei) : '') + '<div class="actions col">' + (c.zf && !pl() ? c.zf.eiKnop(c.P(), r.ei, 'Naar School', 'data-a="nav" data-p="school"') : '<button class="btn big" data-a="nav" data-p="' + (pl() ? 'home' : 'school') + '">' + (pl() ? 'Verder met mijn plan' : 'Naar School') + '</button>') + '<button class="btn ghost" data-a="' + (dict ? 'sp-dictee' : 'sp-daily') + '">' + (dict ? 'Nog een dictee' : 'Nog 10 woorden') + '</button></div></section>';
      }
      var it = r.list[r.i], k = it.k, top = '<div class="runtop"><button class="ghost" data-a="sp-quit">' + icon('x') + ' Stop</button><span class="small">Woord ' + (r.i + 1) + ' van ' + r.list.length + '</span></div><div class="readybar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>';
      var hear = '<button class="sp-hear" data-a="sp-again" aria-label="Luister nog eens">' + icon('sound') + '<span>Luister</span></button>';
      if (k.type === 'kies') {
        var gp = gap(k, it.w), done = r.pick !== null && r.pick !== undefined;
        return top + '<section class="card squiz center"><p class="eyebrow">' + esc(k.name) + '</p><p class="small">' + esc(k.rule) + '</p>' + hear + '<p class="sp-gapw">' + esc(gp.pre) + '<span class="sp-gap' + (done ? (r.pick === gp.opt ? ' ok' : ' bad') : '') + '">' + (done ? esc(gp.opt) : '_ _') + '</span>' + esc(gp.post) + '</p>' +
          '<div class="wnopts">' + k.opts.map(function (o) { var cls = !done ? '' : o === gp.opt ? 'right' : o === r.pick ? 'wrong' : 'dim'; return '<button class="qopt ' + cls + '" data-a="sp-pick" data-o="' + o + '"' + (done ? ' disabled' : '') + '>' + o + '</button>'; }).join('') + '</div></section>' +
          (done ? (function (h) { return r.pick !== gp.opt && c.zf ? c.zf.wacht(h, it, r.i) : h; })('<div class="actions col"><button class="btn big" data-a="sp-next">Verder</button></div>') : '');
      }
      /* stap 1 en 2: horen en categorie kiezen (in dictee overslaan) */
      if (r.step === 'cat') {
        return top + '<section class="card squiz center"><p class="eyebrow">Stap 1 en 2: luister en kies</p>' + hear + '<h2 class="qq">Wat voor woord is het?</h2><div class="qopts">' + r.chips.map(function (x) { return '<button class="qopt" data-a="sp-chip" data-c="' + x.id + '">' + esc(label(x)) + '</button>'; }).join('') + '</div></section>';
      }
      if (r.step === 'rule') {
        return top + '<section class="card squiz center"><p class="eyebrow">Stap 3: zeg de regel hardop</p>' + (r.chipOk ? '<p class="sp-good">' + icon('check') + ' Goed, het is een ' + esc(k.name.toLowerCase()) + '.</p>' : '<p class="sp-oops">Het is een <b>' + esc(label(k)) + '</b>.</p>') + '<p class="rule">' + esc(k.rule) + '</p><button class="btn ghost" data-a="sp-sayrule" data-c="' + k.id + '">' + icon('sound') + ' Lees de regel voor</button></section><div class="actions col"><button class="btn big" data-a="sp-ruledone">Ik heb de regel gezegd</button></div>';
      }
      /* stap 4: schrijven */
      var res = r.res;
      return top + '<section class="card squiz center"><p class="eyebrow">' + (r.mode === 'dictee' ? 'Dictee' : 'Stap 4: schrijf het woord') + '</p>' + hear + (r.mode !== 'dictee' ? '<p class="small">' + esc(label(k)) + ': ' + esc(k.rule) + '</p>' : '') +
        '<form class="sp-form" data-sp-form="1" autocomplete="off"><input id="spin" class="sp-input' + (res === 'ok' ? ' ok' : res === 'bad' ? ' bad' : '') + '" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="text" enterkeyhint="done" value="' + esc(r.typed || '') + '"' + (res === 'ok' ? ' disabled' : '') + ' placeholder="' + (res === 'bad' ? 'Schrijf het goed over' : 'Typ het woord') + '"></form>' +
        '<div class="sp-extra">' + ['é', 'ë', 'ï', '\'', 'y'].map(function (ch) { return '<button class="mini" data-a="sp-ins" data-ch="' + esc(ch) + '">' + esc(ch) + '</button>'; }).join('') + '</div>' +
        (res === 'bad' ? '<div class="card note oops">' + icon('eye') + '<div><b>Bijna. Zo schrijf je het:</b><p class="sp-answer">' + marked(k, it.w) + '</p><p class="small">' + esc(label(k)) + ': ' + esc(k.rule) + '</p></div></div>' : '') +
        (res === 'ok' ? '<div class="card note good">' + icon('check') + '<div><b>' + (r.fixed ? 'Nu goed!' : 'Goed zo!') + '</b><p class="sp-answer">' + marked(k, it.w) + '</p></div></div><div class="actions col"><button class="btn big" data-a="sp-next">Verder</button></div>' : '<div class="actions col"><button class="btn big" data-a="sp-check">Klaar</button></div>') + '</section>';
    }

    /* ---------- oefenronde ---------- */
    function start(list, mode, title) { st.run = { list: list, i: 0, mode: mode, title: title, ok: 0, n: list.length, wrong: [], eggs: 0 }; if (c.zf) c.zf.begin('spelling', title); prep(); }
    function prep() { var r = st.run, it = r.list[r.i]; if (!it) return; r.pick = null; r.res = null; r.typed = ''; r.fixed = false; r.first = true; r.chipOk = null; r.step = it.k.type === 'kies' ? 'kies' : r.mode === 'dictee' ? 'write' : 'cat'; r.chips = r.step === 'cat' ? chips(it.k) : null; if (c.zf) c.zf.mark(); setTimeout(sayWord, 250); }
    function sayWord() { var r = st.run; if (!r || r.i >= r.list.length) return; var it = r.list[r.i]; c.speak(it.k.type === 'kies' ? it.w : it.w + '. ... ' + it.w, { force: true }); }
    function finishWord(ok) {
      var r = st.run, it = r.list[r.i], g = prog(c.P());
      if (r.first) { learn(g.w, it.w, ok); learn(g.c, it.k.id, ok); if (ok) r.ok++; else r.wrong.push(it); r.first = false; if (c.zf) c.zf.answered(ok); }
    }
    function endRun() {
      var r = st.run, p = c.P(), g = prog(p);
      var rec = c.zf ? c.zf.end() : null; r.guess = c.zf ? c.zf.gehaast(p, r.list.every(function (x) { return x.k.type === 'kies'; }) ? 'spelkies' : 'spelling', rec) : false;
      if (r.guess && !r.herh && r.wrong.length) { c.zf.merk(rec); g.log.push({ date: day(), mode: r.mode, n: r.n, ok: r.ok }); var l5 = r.wrong.slice(0, 5); st.run = { list: l5, i: 0, mode: r.mode, title: r.title, ok: 0, n: l5.length, wrong: [], eggs: 0, herh: 'intro', van: [r.ok, r.n] }; c.save(); c.speak('Dat ging wel heel snel. Doe er nu ' + l5.length + ' rustig.', { force: true }); return; }
      if (c.zf) r.ei = c.zf.ei(p, 'spelling:' + r.mode, 1, r.guess); else p.eggs = (p.eggs | 0) + 1; p.stars = (p.stars | 0) + 2;
      if (!r.herh) g.log.push({ date: day(), mode: r.mode, n: r.n, ok: r.ok }); if (g.log.length > 120) g.log.splice(0, g.log.length - 120);
      c.save(); c.speak(r.ok === r.n ? 'Alles goed! Knap gedaan.' : 'Klaar. Je had er ' + r.ok + ' goed.', { force: true });
    }

    function act(a, b) {
      var p = c.P(), g = prog(p), r = st.run, it = r && r.list[r.i];
      switch (a) {
        case 'sp-home': c.stopSpeak(); st.run = null; st.view = 'home'; st.cat = null; break;
        case 'sp-ouders': st.view = 'ouders'; break;
        case 'sp-cat': st.view = 'cat'; st.cat = b.dataset.c; window.scrollTo(0, 0); break;
        case 'sp-daily': start(dailyList(g, 10), 'herhaling', 'Herhaling'); window.scrollTo(0, 0); break;
        case 'sp-dictee': start(dailyList(g, 10, true), 'dictee', 'Dictee'); window.scrollTo(0, 0); break;
        case 'sp-catrun': start(catList(g, byId[b.dataset.c], 8), 'categorie', byId[b.dataset.c].name); window.scrollTo(0, 0); break;
        case 'sp-quit': c.stopSpeak(); if (c.zf && c.zf.current()) { var qr = c.zf.end({ flags: ['gestopt'] }); if (qr && !qr.n) p.act.pop(); c.save(); } st.run = null; break;
        case 'sp-say': c.speak(b.dataset.w, { force: true }); return;
        case 'sp-sayrule': { var k = byId[b.dataset.c]; c.speak(k.name + '. ' + k.rule.replace(/'/g, ''), { force: true }); return; }
        case 'sp-again': sayWord(); return;
        case 'sp-chip': r.chipOk = b.dataset.c === it.k.id; if (!r.chipOk) { learn(g.c, it.k.id, false); c.save(); } r.step = 'rule'; c.speak(it.k.name + '. ' + it.k.rule.replace(/'/g, ''), { force: true }); break;
        case 'sp-ruledone': r.step = 'write'; c.stopSpeak(); setTimeout(function () { var el = document.getElementById('spin'); if (el) el.focus(); }, 60); break;
        case 'sp-pick': { if (r.pick !== null) return; r.pick = b.dataset.o; var ok = r.pick === gap(it.k, it.w).opt; finishWord(ok); c.save(); c.speak(ok ? 'Goed zo! ' + it.w : 'Het is met ' + gap(it.k, it.w).opt + '. ' + it.w, { force: true }); break; }
        case 'sp-check': return check();
        case 'sp-ins': { var el = document.getElementById('spin'); if (!el || el.disabled) return; var s0 = el.selectionStart == null ? el.value.length : el.selectionStart, s1 = el.selectionEnd == null ? s0 : el.selectionEnd; el.value = el.value.slice(0, s0) + b.dataset.ch + el.value.slice(s1); r.typed = el.value; el.focus(); try { el.setSelectionRange(s0 + 1, s0 + 1); } catch (e) { } return; }
        case 'sp-herh': if (!r || r.herh !== 'intro') return; r.herh = 'bezig'; c.zf.begin('spelling', 'Rustig opnieuw: ' + r.title); prep(); window.scrollTo(0, 0); break;
        case 'sp-next': if (c.zf && !c.zf.mag(it, r.i)) return; r.i++; c.stopSpeak(); if (r.i >= r.list.length) endRun(); else prep(); window.scrollTo(0, 0); break;
        default: return;
      }
      c.render();
    }
    function check() {
      var r = st.run, it = r.list[r.i], el = document.getElementById('spin'); if (!el) return;
      r.typed = el.value; if (!norm(r.typed)) { el.focus(); return; }
      var ok = same(r.typed, it.w);
      if (ok) { if (!r.first) r.fixed = true; finishWord(true); r.res = 'ok'; c.speak('Goed zo!', { force: true }); }
      else { finishWord(false); r.res = 'bad'; r.typed = ''; c.speak('Bijna. Kijk naar het gekleurde stukje, en schrijf het goed over.', { force: true }); }
      c.save(); c.render();
      if (!ok) setTimeout(function () { var e2 = document.getElementById('spin'); if (e2) e2.focus(); }, 60);
    }
    document.addEventListener('submit', function (e) { if (!e.target.dataset || !e.target.dataset.spForm) return; e.preventDefault(); if (st.run && st.run.res === 'ok') act('sp-next', {}); else check(); });
    document.addEventListener('input', function (e) { if (e.target.id === 'spin' && st.run) st.run.typed = e.target.value; });
    document.addEventListener('change', function (e) { if (e.target.id !== 'spweek') return; var g = prog(c.P()); g.week = byId[e.target.value] ? e.target.value : ''; c.save(); c.toast(g.week ? 'Deze week: ' + byId[g.week].name : 'Alles gemengd'); });

    return {
      view: view, act: act,
      reset: function () { c.stopSpeak(); if (!st.run) { st.view = 'home'; st.cat = null; } },
      busy: function () { return !!st.run && st.run.i < st.run.list.length; },
      count: function (p) { var g = p.spelling; if (!g || !g.log) return 0; return g.log.reduce(function (a, x) { return a + (x.n | 0); }, 0); },
      card: function (p) { var g = p.spelling, wk = g && byId[g.week], done = g && g.log && g.log.some(function (x) { return x.date === day(); }); return '<button class="card go spelling" data-a="nav" data-p="spelling">' + icon('pen') + '<div><b>Spelling' + (done ? ' ✓' : '') + '</b><small>' + (done ? 'Vandaag al geoefend. Nog een rondje?' : '10 woorden in de Staal-stappen') + (wk ? ' · deze week: ' + esc(wk.name) : '') + '</small></div></button>'; },
      state: function () { return st; }
    };
  };
})();
