/* LeesRijk alleen oefenen: actieve tijd meten, raden en onmogelijke snelheden herkennen, een dagplafond op eieren,
   een ouderslot, zelf hardop lezen met opname (blijft op dit apparaat) en een overzicht voor ouders.
   app.js roept LR_ZELF(ctx) aan met: P, save, render, esc, icon, toast, modal, closeModal, speak, stopSpeak, sylHtml, words, todayTexts, syncCode. */
(function () {
  'use strict';
  window.LR_ZELF = function (c) {
    var esc = c.esc, icon = c.icon;
    var EGG_CAP = 10, IDLE = 45000, UNLOCK_MS = 10 * 60000;
    /* hardop lezen: boven deze snelheid kan het niet echt hardop zijn gelezen (snelle volwassenen halen ongeveer 180) */
    var WPM_MAX = 200;
    var open = null, lastTouch = 0, unlockedUntil = 0, pending = null, pinBuf = '';
    function day() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function log(p) { if (!Array.isArray(p.act)) p.act = []; return p.act; }

    /* ---------- actieve tijd en antwoordtijden ---------- */
    function touch() { var now = Date.now(); if (open && lastTouch) open.ms += Math.min(IDLE, now - lastTouch); lastTouch = now; }
    document.addEventListener('pointerdown', touch, true);
    document.addEventListener('keydown', touch, true);
    function begin(kind, title) { if (open) end(); open = { kind: kind, title: title || '', t: new Date().toISOString(), ms: 0, rt: [], n: 0, ok: 0, mark: Date.now() }; lastTouch = Date.now(); return open; }
    function mark() { if (open) open.mark = Date.now(); }
    function answered(ok) { if (!open) return; open.n++; if (ok) open.ok++; open.rt.push(Date.now() - open.mark); open.mark = Date.now(); }
    function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
    /* raden: veel antwoorden, mediaan onder 1,2 seconde en minder dan 60% goed */
    function guessing(o) { var m = median(o.rt); return o.n >= 6 && m !== null && m < 1200 && o.ok / o.n < .6; }
    function end(extra) {
      if (!open) return null; var o = open; open = null; touch();
      var p = c.P(); if (!p) return null;
      var rec = { t: o.t, kind: o.kind, title: o.title, min: Math.round(o.ms / 6000) / 10, n: o.n, ok: o.ok, flags: [] };
      if (o.rt.length) rec.rt = Math.round(median(o.rt) / 100) / 10;
      if (guessing(o)) rec.flags.push('raden');
      if (extra) Object.keys(extra).forEach(function (k) { if (k === 'flags') rec.flags = rec.flags.concat(extra.flags); else rec[k] = extra[k]; });
      log(p).push(rec); if (p.act.length > 300) p.act.splice(0, p.act.length - 300);
      var d = p.days[day()] || (p.days[day()] = { min: 0, n: 0 }); d.act = Math.round(((d.act || 0) + rec.min) * 10) / 10;
      return rec;
    }
    function current() { return open; }
    function addLog(p, rec) { rec.t = rec.t || new Date().toISOString(); rec.flags = rec.flags || []; log(p).push(rec); if (p.act.length > 300) p.act.splice(0, p.act.length - 300); }

    /* ---------- beloningen met een dagplafond ---------- */
    /* Eieren pas aan het eind: zolang het dagplan van vandaag niet klaar is, worden ze gespaard. */
    function banked(p) { return p && p.eggBank && p.eggBank.d === day() ? p.eggBank.n | 0 : 0; }
    function eggs(p, n, why) {
      if (n > 0 && !doneToday(p, 'dagplan')) {
        if (!p.eggBank || p.eggBank.d !== day()) p.eggBank = { d: day(), n: 0 };
        p.eggBank.n += n;
        c.toast('Je ' + (n === 1 ? 'ei' : 'eieren') + ' krijg je aan het eind van je dagplan. Gespaard: ' + p.eggBank.n + '.');
        return 0;
      }
      return payEggs(p, n);
    }
    function payEggs(p, n) {
      if (!p.eggDay || p.eggDay.d !== day()) p.eggDay = { d: day(), n: 0 };
      var g = Math.max(0, Math.min(n, EGG_CAP - p.eggDay.n));
      p.eggDay.n += g; p.eggs = (p.eggs | 0) + g;
      if (g < n) c.toast(g ? 'Je kreeg er ' + g + '. Meer eieren kan morgen weer!' : 'Je hebt vandaag al genoeg eieren verdiend. Morgen weer!');
      return g;
    }
    function doneToday(p, kind) { var t = day(); return log(p).some(function (r) { return r.kind === kind && r.t.slice(0, 10) === t && r.flags.indexOf('raden') < 0 && r.flags.indexOf('te snel') < 0; }); }

    /* ---------- hoe snel kan hardop lezen zijn? ---------- */
    function readCheck(p, words, secs, kind) {
      var wpm = secs > 0 ? Math.round(words / (secs / 60)) : 9999;
      var prev = log(p).filter(function (r) { return r.kind === kind && r.wpm && !r.flags.length; }).map(function (r) { return r.wpm; });
      var med = median(prev);
      if (secs < 5 || wpm > WPM_MAX) return { ok: false, wpm: wpm, why: 'te snel' };
      if (prev.length >= 3 && wpm > med * 2.2) return { ok: false, wpm: wpm, why: 'te snel' };
      return { ok: true, wpm: wpm };
    }

    /* ---------- ouderslot ---------- */
    function pinOn(p) { return !!(p && p.settings && /^\d{4}$/.test(p.settings.pin || '')); }
    function locked(p) { return pinOn(p) && Date.now() > unlockedUntil; }
    function needsPin(a, b) {
      var p = c.P(); if (!locked(p)) return false;
      var d = b && b.dataset || {};
      return (a === 'nav' && ['rapport', 'instellingen', 'toets'].indexOf(d.p) >= 0) || a === 'nextweek' || a === 'tbegin' || (a === 'samen' && d.k) || a === 'sp-ouders' || (a === 's-tab' && d.t === 'ouders') || a === 'delete' || a === 'z-del';
    }
    function askPin(b) {
      pending = b; pinBuf = '';
      c.modal('<h2>' + icon('gear') + ' Voor papa of mama</h2><p>Dit deel is voor ouders. Typ de oudercode.</p><div class="pinshow" id="pinshow">· · · ·</div><div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(function (k) { return k === 'x' ? '<button class="pk" data-a="z-pin" data-d="x" aria-label="Wissen">⌫</button>' : k === 'ok' ? '<button class="pk ok" data-a="z-pin" data-d="ok">OK</button>' : '<button class="pk" data-a="z-pin" data-d="' + k + '">' + k + '</button>'; }).join('') + '</div><details class="small"><summary>Code vergeten?</summary><p>Typ de synccode van dit kind (staat op het briefje of op een ander apparaat), zonder streepje.</p><input id="pinreset" maxlength="9" autocomplete="off" autocapitalize="characters"><button class="btn ghost" data-a="z-pinreset">Ontgrendel</button></details>');
    }
    function pinKey(d) {
      var p = c.P(), el = document.getElementById('pinshow');
      if (d === 'x') pinBuf = pinBuf.slice(0, -1); else if (d !== 'ok' && pinBuf.length < 4) pinBuf += d;
      if (el) el.textContent = [0, 1, 2, 3].map(function (i) { return i < pinBuf.length ? '●' : '·'; }).join(' ');
      if (pinBuf.length === 4 || d === 'ok') {
        if (pinBuf === p.settings.pin) unlock();
        else if (pinBuf.length === 4) { pinBuf = ''; if (el) { el.textContent = 'Niet goed'; el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); el.textContent = '· · · ·'; }, 900); } }
      }
    }
    function unlock() { unlockedUntil = Date.now() + UNLOCK_MS; c.closeModal(); var b = pending; pending = null; if (b && document.body.contains(b)) setTimeout(function () { b.click(); }, 30); else c.render(); }
    function lockNow() { unlockedUntil = 0; }

    /* ---------- opnames (IndexedDB, alleen op dit apparaat) ---------- */
    var dbp = null;
    function db() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) { try { var r = indexedDB.open('leesrijk-audio', 1); r.onupgradeneeded = function () { r.result.createObjectStore('rec'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } });
      return dbp;
    }
    function putRec(id, blob) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('rec', 'readwrite'); tx.objectStore('rec').put(blob, id); tx.oncomplete = res; tx.onerror = res; }); }); }
    function getRec(id) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('rec').objectStore('rec').get(id); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }); }
    function delRec(id) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('rec', 'readwrite'); tx.objectStore('rec').delete(id); tx.oncomplete = res; tx.onerror = res; }); }); }
    function prune(p) { var recs = log(p).filter(function (r) { return r.rec; }); recs.slice(0, Math.max(0, recs.length - 20)).forEach(function (r) { delRec(r.rec).catch(function () { }); delete r.rec; }); }

    /* ---------- zelf hardop lezen ---------- */
    var Z = null; /* { phase, which, title, words, round, t0, secs, rec, chunks, stream, voiced, frames, result } */
    function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
    function zelfStart(which) {
      var p = c.P(), tt = c.todayTexts(p), o = which === 'g6' ? tt.g6 : tt.text;
      Z = { phase: 'ready', which: which, title: o.title, text: o.text, words: c.words(o.text), round: 1, wpm: [] };
    }
    function recStart() {
      var go = function (stream) {
        Z.stream = stream; Z.chunks = []; Z.frames = 0; Z.voiced = 0;
        if (stream) {
          try { Z.mr = new MediaRecorder(stream); Z.mr.ondataavailable = function (e) { if (e.data && e.data.size) Z.chunks.push(e.data); }; Z.mr.start(1000); } catch (e) { Z.mr = null; }
          try { var AC = window.AudioContext || window.webkitAudioContext; Z.ac = new AC(); var src = Z.ac.createMediaStreamSource(stream), an = Z.ac.createAnalyser(); an.fftSize = 1024; src.connect(an); var buf = new Uint8Array(an.fftSize); Z.vu = setInterval(function () { an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; s += v * v; } var rms = Math.sqrt(s / buf.length); Z.frames++; if (rms > .015) Z.voiced++; var m = document.getElementById('vu'); if (m) m.style.width = Math.min(100, Math.round(rms * 600)) + '%'; }, 100); } catch (e) { }
        }
        Z.t0 = Date.now(); Z.phase = 'rec'; begin('zelf', Z.title); c.render();
        Z.tick = setInterval(function () { var el = document.getElementById('zclock'); var s = Math.round((Date.now() - Z.t0) / 1000); if (el) el.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 300) recStop(); }, 500);
      };
      c.stopSpeak();
      if (canRecord()) navigator.mediaDevices.getUserMedia({ audio: true }).then(go).catch(function () { c.toast('De microfoon mag niet. Je kunt toch lezen, maar zonder opname.'); go(null); });
      else go(null);
    }
    function recStop() {
      if (!Z || Z.phase !== 'rec') return;
      clearInterval(Z.tick); clearInterval(Z.vu);
      var secs = (Date.now() - Z.t0) / 1000, p = c.P(), chk = readCheck(p, Z.words.length, secs, 'zelf');
      var voiced = Z.frames ? Z.voiced / Z.frames : null, flags = [];
      if (!chk.ok) flags.push('te snel');
      if (voiced !== null && voiced < .1 && secs > 8) flags.push('stil'); /* alleen een signaal voor ouders: een zachte microfoon mag een kind niet afstraffen */
      var finish = function (blob) {
        if (Z.stream) Z.stream.getTracks().forEach(function (t) { t.stop(); });
        try { if (Z.ac) Z.ac.close(); } catch (e) { }
        var id = blob ? 'r' + Date.now() : null;
        var rec = end({ title: Z.title, secs: Math.round(secs), words: Z.words.length, wpm: chk.ok ? chk.wpm : null, try: chk.ok ? null : chk.wpm, voiced: voiced === null ? null : Math.round(voiced * 100), rec: id, round: Z.round, flags: flags });
        Z.secs = secs; Z.flags = flags; Z.res = rec; Z.blob = blob; Z.phase = 'done';
        if (flags.indexOf('te snel') < 0) { Z.wpm.push(chk.wpm); if (Z.round === 1 && !doneToday(p, 'zelf-beloond')) { Z.eggs = eggs(p, 2); addLog(p, { kind: 'zelf-beloond', flags: [] }); } else Z.eggs = 0; p.stars = (p.stars | 0) + 1; }
        if (id) putRec(id, blob).then(function () { prune(p); c.save(); }).catch(function () { });
        c.save(); c.render();
        if (flags.indexOf('te snel') >= 0) c.speak('Dat ging veel te snel om echt hardop te lezen. Lees de hele tekst hardop. Dan telt hij wel.', { force: true });
      };
      if (Z.mr && Z.mr.state !== 'inactive') { Z.mr.onstop = function () { finish(Z.chunks.length ? new Blob(Z.chunks, { type: Z.mr.mimeType || 'audio/webm' }) : null); }; Z.mr.stop(); }
      else finish(null);
    }
    function zelfView(p) {
      if (!Z) {
        var tt = c.todayTexts(p);
        return '<section class="card"><p class="eyebrow">ALLEEN OEFENEN</p><h1>Zelf hardop lezen</h1><p>Lees de tekst hardop. LeesRijk neemt je op, zodat papa of mama later kan luisteren hoe goed je las. Lees hem een paar keer: elke keer gaat het vlotter.</p>' + (canRecord() ? '' : '<p class="small">Opnemen kan niet op dit apparaat. Je kunt wel lezen.</p>') + '</section>' +
          '<button class="card go primary" data-a="z-pick" data-t="week"><span class="playdot">' + icon('book') + '</span><div><b>' + esc(tt.text.title) + '</b><small>Tekst van vandaag</small></div></button>' +
          '<button class="card go" data-a="z-pick" data-t="g6">' + icon('book') + '<div><b>' + esc(tt.g6.title) + '</b><small>Groep 6-tekst, moeilijker</small></div></button>';
      }
      var words = Z.words.map(function (w) { return esc(w); }).join(' ');
      var top = '<p class="eyebrow">ZELF HARDOP LEZEN · KEER ' + Z.round + '</p><h2>' + esc(Z.title) + '</h2>', ctl = '';
      if (Z.phase === 'ready') ctl = '<p>Klaar? Druk op de knop en lees de hele tekst hardop. Druk op Klaar als je bij het laatste woord bent.</p><div class="actions"><button class="btn ghost" data-a="z-listen">' + icon('sound') + ' Eerst luisteren</button><button class="btn big" data-a="z-rec">' + icon('play') + ' Start met lezen</button></div>';
      if (Z.phase === 'rec') ctl = '<div class="zrec"><span class="dot"></span><b id="zclock">0:00</b><span class="vu"><i id="vu"></i></span></div><div class="actions"><button class="btn big" data-a="z-stop">' + icon('check') + ' Klaar met lezen</button></div>';
      if (Z.phase === 'done') {
        var f = Z.flags || [];
        ctl = (f.indexOf('te snel') >= 0 ? '<div class="fb oops"><b>Dat ging te snel om echt hardop te lezen.</b><small>Deze keer telt niet. Lees de hele tekst hardop, woord voor woord.</small></div>'
          : '<div class="fb good"><b>Goed gelezen! ' + Math.round(Z.secs) + ' seconden, ongeveer ' + Z.wpm[Z.wpm.length - 1] + ' woorden per minuut.</b><small>' + (Z.wpm.length > 1 ? 'Keer 1: ' + Z.wpm[0] + ', nu: ' + Z.wpm[Z.wpm.length - 1] + '. ' : '') + (Z.eggs ? 'Je kreeg ' + Z.eggs + ' eieren.' : '') + '</small></div>') +
          (Z.blob ? '<p class="small">Luister naar jezelf:</p><audio controls src="' + URL.createObjectURL(Z.blob) + '"></audio>' : '') +
          '<div class="actions">' + (Z.round < 3 ? '<button class="btn" data-a="z-again">Nog een keer lezen</button>' : '') + '<button class="btn ghost" data-a="z-close">Klaar</button></div>';
      }
      return '<section class="card">' + top + ctl + '</section><section class="card reading' + (Z.phase === 'ready' ? '' : '') + '">' + words + '</section>';
    }

    /* ---------- dagplan voor het kind ---------- */
    var planItems = [];
    function goItem(x) {
      var p = c.P(); if (!p || !x) return;
      if (!p.planRun || p.planRun.d !== day()) p.planRun = { d: day(), n: planItems.filter(function (y) { return y.done; }).length };
      c.save();
      var b = document.createElement('button'); b.hidden = true;
      x.a.replace(/data-([a-z-]+)="([^"]*)"/g, function (_, k, v) { b.setAttribute('data-' + k, v); });
      document.body.appendChild(b); b.click(); b.remove();
    }
    function plan(p, h) {
      var t = day(), items = [
        { k: 'oefening', label: 'De oefening van vandaag', a: 'data-a="start"', done: doneToday(p, 'oefening') },
        { k: 'spelling', label: 'Spelling: 10 woorden', a: 'data-a="nav" data-p="spelling"', done: doneToday(p, 'spelling') },
        { k: 'zelf', label: 'Zelf hardop lezen', a: 'data-a="nav" data-p="zelf"', done: doneToday(p, 'zelf') }
      ];
      if (h.schoolSoon) items.push({ k: 'school', label: 'Leren voor de toets', a: 'data-a="nav" data-p="school"', done: doneToday(p, 'school') });
      var n = items.filter(function (x) { return x.done; }).length, all = n === items.length, next = items.filter(function (x) { return !x.done; })[0];
      planItems = items;
      if (all && !doneToday(p, 'dagplan')) { addLog(p, { kind: 'dagplan', flags: [] }); var bank = banked(p); p.eggBank = { d: t, n: 0 }; var g = payEggs(p, bank + 2); p.planRun = null; c.save(); if (g) setTimeout(function () { c.toast('Dagplan klaar! Je krijgt ' + g + (g === 1 ? ' ei' : ' eieren') + '.'); }, 300); }
      /* net iets afgemaakt tijdens het plan? dan meteen door naar het volgende */
      if (next && p.planRun && p.planRun.d === t && n > (p.planRun.n | 0)) { p.planRun.n = n; c.save(); setTimeout(function () { c.toast('Goed zo! Nu: ' + next.label); goItem(next); }, 600); }
      var bk = banked(p);
      return '<section class="card dagplan"><h2>' + icon('flag') + ' Mijn plan voor vandaag <small>' + n + ' van ' + items.length + '</small></h2><div class="plist">' + items.map(function (x, i) { return '<div class="pitem' + (x.done ? ' done' : '') + (x === next ? ' now' : '') + '"><span class="pbox">' + (x.done ? icon('check') : (i + 1)) + '</span><span>' + esc(x.label) + '</span></div>'; }).join('') + '</div>' +
        (next ? '<div class="actions"><button class="btn big" data-a="z-plango">' + icon('play') + ' ' + (n ? 'Ga verder: ' + esc(next.label) : 'Start mijn plan') + '</button></div><p class="small">Alles achter elkaar. ' + (bk ? 'Je hebt ' + bk + (bk === 1 ? ' ei' : ' eieren') + ' gespaard. ' : '') + 'De eieren krijg je als alles klaar is.</p>' : '<p class="small">Alles klaar voor vandaag. Goed gedaan!</p>') + (all ? '<p class="small">Alles gedaan. Knap! Morgen staat er een nieuw plan klaar.</p>' : '<p class="small">Doe ze in je eigen tempo. Haasten levert geen extra eieren op.</p>') + '</section>';
    }

    /* ---------- overzicht voor ouders ---------- */
    var NAMES = { oefening: 'Oefening van vandaag', spelling: 'Spelling', zelf: 'Zelf hardop lezen', school: 'School', samen: 'Samen lezen', dagplan: 'Dagplan klaar' };
    function parentPanel(p) {
      var L = log(p).filter(function (r) { return NAMES[r.kind] && r.kind !== 'dagplan'; }), days = [];
      for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); days.push({ k: k, lab: d.toLocaleDateString('nl-NL', { weekday: 'short' }), min: (p.days[k] && p.days[k].act) || 0, plan: log(p).some(function (r) { return r.kind === 'dagplan' && r.t.slice(0, 10) === k; }) }); }
      var max = Math.max(15, Math.max.apply(null, days.map(function (x) { return x.min; })));
      var flagged = L.filter(function (r) { return r.flags && r.flags.length; }).slice(-8).reverse();
      var recs = L.filter(function (r) { return r.kind === 'zelf'; }).slice(-6).reverse();
      var when = function (r) { var d = new Date(r.t); return d.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }); };
      var res = function (r) { return r.kind === 'zelf' ? (r.wpm ? r.wpm + ' wpm, ' + r.secs + ' s' : r.try ? 'poging van ' + r.try + ' wpm' : '') + (r.voiced !== null && r.voiced !== undefined ? ' · stem ' + r.voiced + '% van de tijd' : '') : r.n ? r.ok + ' van ' + r.n + ' goed' + (r.rt ? ' · ' + r.rt + ' s per antwoord' : '') : ''; };
      var FL = { 'gestopt': 'halverwege gestopt', 'raden': 'antwoordde heel snel en vaak fout (raden?)', 'te snel': 'onmogelijk snel, telt niet mee', 'stil': 'bijna geen stem gehoord', 'snel klaar': 'veel korter dan normaal' };
      return '<section class="card ouder-dash"><h2>' + icon('chart') + ' Deze week alleen geoefend</h2><p class="small">Actieve minuten per dag: alleen de tijd dat ' + esc(p.name) + ' echt iets deed (stilzitten telt na 45 seconden niet meer mee). Een vlag betekent dat het dagplan af was.</p>' +
        '<div class="actbars">' + days.map(function (x) { return '<div class="ab"><span class="v">' + (x.min ? Math.round(x.min) : '') + '</span><i style="height:' + Math.round(100 * x.min / max) + '%"></i><span class="l">' + x.lab + (x.plan ? ' ' + icon('flag') : '') + '</span></div>'; }).join('') + '</div>' +
        (flagged.length ? '<h3 class="warn">Let op</h3><ul class="flaglist">' + flagged.map(function (r) { return '<li><b>' + when(r) + '</b> · ' + esc(NAMES[r.kind] || r.kind) + (r.title ? ': ' + esc(r.title) : '') + ' · ' + r.flags.map(function (f) { return FL[f] || f; }).join(', ') + (r.stap ? ' (bij: ' + esc(r.stap) + ')' : '') + '</li>'; }).join('') + '</ul>' : '<p class="small">Geen verdachte pogingen gevonden.</p>') +
        '<h3>Laatste activiteiten</h3><div class="scroll"><table class="tbl"><tr><th>Wanneer</th><th>Wat</th><th>Min.</th><th>Resultaat</th></tr>' + L.slice(-12).reverse().map(function (r) { return '<tr' + (r.flags && r.flags.length ? ' class="flag"' : '') + '><td>' + when(r) + '</td><td>' + esc(NAMES[r.kind]) + (r.title ? '<br><small>' + esc(r.title) + '</small>' : '') + '</td><td>' + (r.min || '') + '</td><td>' + res(r) + '</td></tr>'; }).join('') + '</table></div>' +
        (recs.length ? '<h3>Opnames om terug te luisteren</h3><p class="small">Alleen op dit apparaat bewaard (de laatste 20).</p>' + recs.map(function (r) { return '<div class="recrow"><div><b>' + when(r) + '</b> · ' + esc(r.title) + '<br><small>' + res(r) + (r.flags.length ? ' · ' + r.flags.map(function (f) { return FL[f] || f; }).join(', ') : '') + '</small></div>' + (r.rec ? '<audio controls preload="none" data-rec="' + r.rec + '"></audio>' : '<small>geen opname</small>') + '</div>'; }).join('') : '') +
        '</section>';
    }
    function hydrateAudio() { var els = document.querySelectorAll('audio[data-rec]'); Array.prototype.forEach.call(els, function (el) { getRec(el.dataset.rec).then(function (b) { if (b) el.src = URL.createObjectURL(b); else el.outerHTML = '<small>opname niet op dit apparaat</small>'; }).catch(function () { }); }); }

    /* ---------- instellingen ---------- */
    function settingsRow(p) {
      return '<div class="setrow"><label for="zpin">Oudercode (4 cijfers)</label><input id="zpin" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" value="' + esc(p.settings.pin || '') + '" placeholder="bijv. 2580"><button class="btn ghost" data-a="z-setpin">Bewaar</button><small>Met een code kan ' + esc(p.name) + ' zelf oefenen, maar niet bij de leestoets, het rapport, de instellingen en "naar de volgende week". Na ontgrendelen blijft het 10 minuten open. Leeg laten = geen slot.</small></div>';
    }

    function act(a, b) {
      var p = c.P();
      switch (a) {
        case 'z-pin': pinKey(b.dataset.d); return true;
        case 'z-plango': { var nx = planItems.filter(function (x) { return !x.done; })[0]; if (nx) goItem(nx); return true; }
        case 'z-pinreset': { var v = (document.getElementById('pinreset').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), code = String(c.syncCode(p) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v && code && v === code) unlock(); else c.toast('Die code klopt niet.'); return true; }
        case 'z-setpin': { var el = document.getElementById('zpin'), val = (el.value || '').trim(); if (val && !/^\d{4}$/.test(val)) { c.toast('Gebruik precies 4 cijfers.'); return true; } p.settings.pin = val; c.save(); unlockedUntil = Date.now() + UNLOCK_MS; c.toast(val ? 'Oudercode bewaard.' : 'Ouderslot staat uit.'); return true; }
        case 'z-lock': lockNow(); c.toast('Op slot.'); c.render(); return true;
        case 'z-pick': zelfStart(b.dataset.t); c.render(); window.scrollTo(0, 0); return true;
        case 'z-listen': c.speak(Z.words.join(' '), { force: true }); return true;
        case 'z-rec': recStart(); return true;
        case 'z-stop': recStop(); return true;
        case 'z-again': Z.round++; Z.phase = 'ready'; Z.blob = null; c.render(); window.scrollTo(0, 0); return true;
        case 'z-close': if (Z && Z.phase === 'rec') recStop(); Z = null; c.render(); return true;
      }
      return false;
    }

    return {
      begin: begin, end: end, mark: mark, answered: answered, current: current, addLog: addLog,
      eggs: eggs, banked: banked, doneToday: doneToday, readCheck: readCheck, guessing: guessing,
      needsPin: needsPin, askPin: askPin, locked: locked, pinOn: pinOn,
      zelfView: zelfView, plan: plan, parentPanel: parentPanel, hydrateAudio: hydrateAudio, settingsRow: settingsRow,
      busy: function () { return !!(Z && Z.phase === 'rec'); },
      reset: function () { if (Z && Z.phase !== 'rec') Z = null; },
      act: act,
      state: function () { return { Z: Z, open: open, unlockedUntil: unlockedUntil }; }
    };
  };
})();
