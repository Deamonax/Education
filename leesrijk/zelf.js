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
    /* ---------- rustig of afgeraffeld? gemeten aan het eigen tempo van het kind ----------
       snel = onder 60% van het eigen rustige tempo én minder dan 60% goed. Snel en goed is gewoon knap. */
    var SOORT = { reken: [/^Slim rekenen/, 20], puzzel: [/^Puzzels/, 24], woord: [/^Woorden/, 7], lezen: [/^Slim lezen/, 25], teken: [/^Leestekens/, 10], dictee: [/^Zinnendictee/, 12], werkw: [/^Werkwoorden/, 10],
      topo: [/^Topografie/, 4, 'school'], topotoets: [/^Topotoets/, 5, 'school'], vragen: [/^(Tekst \d+$|Oefenen)/, 9, 'school'], themawoorden: [/^Woorden$/, 5, 'school'], proeftoets: [/^Proeftoets/, 9, 'school'], oefentoets: [/^Oefentoets/, 12], spelling: [/^(?!Rustig)/, 10, 'spelling'], spelkies: [/^(?!Rustig)/, 4, 'spelling'] };
    function tempo(p, soort, rec) {
      var s = SOORT[soort]; if (!s || !rec || rec.n < 3 || typeof rec.rt !== 'number') return '';
      var basis = s[1] * (p.groep <= 4 ? .5 : 1), eigen = log(p).filter(function (r) { return r !== rec && r.kind === (s[2] || 'cito') && s[0].test(r.title || '') && r.rt && r.n >= 5 && r.ok / r.n >= .6 && !(r.flags || []).length; }).slice(-9).map(function (r) { return r.rt; });
      var grens = Math.max(1.2, Math.min(.6 * median(eigen.concat(basis)), .75 * basis));
      return rec.rt >= grens ? 'rustig' : rec.ok / rec.n < .6 ? 'snel' : 'vlot';
    }
    /* oordeel over een ronde of toets; true = te snel en veel fout */
    function gehaast(p, soort, rec) { if (!rec) return false; var t = (rec.flags || []).indexOf('raden') >= 0 ? 'snel' : tempo(p, soort, rec); if (t) rec.tempo = t; return t === 'snel'; }
    function merk(rec) { rec.flags = rec.flags.filter(function (f) { return f !== 'raden'; }).concat('gehaast'); }
    function mediaanS(a) { var m = median(a); return m === null ? undefined : Math.round(m / 100) / 10; }
    function herhHtml(ok, n, k, start, later) { return '<section class="card center"><p class="eyebrow">Even opnieuw</p><h1>Dat ging wel heel snel!</h1><p>Je had ' + ok + ' van de ' + n + ' in één keer goed. Ik denk dat jij meer kunt.</p><p><b>Doe er nu ' + k + ' rustig. Neem de tijd, dan krijg je je ei.</b></p><div class="actions col"><button class="btn big" ' + start + '>Rustig beginnen</button><button class="btn ghost" ' + later + '>Later</button></div></section>'; }
    /* na een fout komt Verder pas na een paar tellen */
    var W = { id: null, i: -1, t: 0 };
    function wachtMs() { return window.LR_WACHT === undefined ? 3000 : window.LR_WACHT; }
    function wacht(h, id, i) { if (W.id !== id || W.i !== i) W = { id: id, i: i, t: Date.now() }; var w = Date.now() - W.t, m = wachtMs(); return w >= m ? h : h.replace('class="btn big"', 'class="btn big wacht" style="--w:' + m + 'ms;--d:-' + w + 'ms"'); }
    function mag(id, i) { return W.id !== id || W.i !== i || Date.now() - W.t >= wachtMs(); }
    function current() { return open; }
    function addLog(p, rec) { rec.t = rec.t || new Date().toISOString(); rec.flags = rec.flags || []; log(p).push(rec); if (p.act.length > 300) p.act.splice(0, p.act.length - 300); }

    /* ---------- beloningen met een dagplafond ---------- */
    /* Eieren pas aan het eind: zolang het dagplan van vandaag niet klaar is, worden ze gespaard. */
    function banked(p) { return p && p.eggBank ? p.eggBank.n | 0 : 0; } /* blijft staan tot het betaald is, ook als het dagplan die dag niet afkwam */
    function eggs(p, n, why) {
      if (n > 0 && !doneToday(p, 'dagplan')) {
        p.eggBank = { d: day(), n: banked(p) + n };
        if (why !== 'school') c.toast('Je ' + (n === 1 ? 'ei' : 'eieren') + ' krijg je aan het eind van je dagplan. Gespaard: ' + p.eggBank.n + '.');
        return 0;
      }
      return payEggs(p, n);
    }
    /* ---------- eieren in School: na elk stukje meteen een ei, elk stukje één keer per dag. Alleen tijdens het dagplan wachten ze tot het eind. ---------- */
    function ei(p, key, n, raden) {
      var s = p.school && typeof p.school === 'object' ? p.school : (p.school = {}), e = { n: 0, goud: 0, oud: 0 };
      if (raden) { e.raden = true; return e; }
      if (!s.ei || s.ei.d !== day() || !Array.isArray(s.ei.k)) s.ei = { d: day(), k: [] };
      if (s.ei.k.indexOf(key) >= 0) { e.dub = true; return e; }
      s.ei.k.push(key);
      if (p.planRun && p.planRun.d === day() && !doneToday(p, 'dagplan')) { eggs(p, n || 1, 'school'); e.spaar = true; return e; }
      if (p.eggBank && p.eggBank.d !== day() && banked(p)) { e.oud = banked(p); p.eggs = (p.eggs | 0) + e.oud; p.eggBank = { d: day(), n: 0 }; }
      e.n = payEggs(p, n || 1); if (!e.n) e.vol = true; return e;
    }
    /* rondje klaar: een gouden ei, daar zit altijd een nieuw vriendje in */
    function schoolKlaar(p, e) { if (doneToday(p, 'schoolrondje')) return; addLog(p, { kind: 'schoolrondje', flags: [] }); p.school.goud = (p.school.goud | 0) + 1; p.eggs = (p.eggs | 0) + 1; e.goud = 1; }
    function eiBlok(p, e) {
      if (!e) return ''; var k = e.n + e.goud + e.oud, i, h = '';
      if (e.raden) return '<p class="small">Je ging heel snel en had veel fout. Daarom is er nu geen ei. Neem de tijd, dan lukt het wel.</p>';
      if (e.spaar) return '<p class="small">Je ei is gespaard. Je krijgt het als je dagplan klaar is.</p>';
      if (e.vol && !k) return '<p class="small">Je hebt vandaag al heel veel eieren verdiend. Morgen weer!</p>';
      if (!k) return '<p class="small">Voor dit stukje kreeg je vandaag al een ei. Kies iets anders voor een nieuw ei.</p>';
      for (i = 0; i < Math.min(k, 6); i++) h += c.eggHtml(p.eggGroup, i < e.goud ? 'tiny goud' : 'tiny');
      return '<div class="eirij">' + h + '</div><p><b>' + (e.goud ? 'Een gouden ei! Daar zit altijd een nieuw vriendje in.' : e.n > 1 ? 'Je krijgt ' + e.n + ' eieren!' : 'Je krijgt een ei!') + '</b></p>' + (e.oud ? '<p class="small">Er ' + (e.oud === 1 ? 'lag nog 1 ei' : 'lagen nog ' + e.oud + ' eieren') + ' van een andere dag voor je klaar.</p>' : '');
    }
    /* knoppen: eerst het ei openen, daarna in één tik door */
    function eiKnop(p, e, verder, attr) {
      var open = e && e.n + e.goud + e.oud && p.eggs, v = '<button class="btn ' + (open ? 'ghost' : 'big') + '" ' + attr + '>' + verder + '</button>';
      return open ? '<button class="btn big" data-a="openei" data-verder="' + verder + '" data-rondje="' + (attr.indexOf('rondje') >= 0 ? 1 : '') + '">' + icon('egg') + ' Open je ' + (e.goud ? 'gouden ei' : p.eggs > 1 ? 'eieren' : 'ei') + '</button>' + v : v;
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
      var d = b && b.dataset || {}, p = d.kind ? c.vind(d.kind) : c.P(); if (!locked(p)) return false;
      return (a === 'nav' && ['rapport', 'instellingen', 'toets'].indexOf(d.p) >= 0) || a === 'nextweek' || a === 'tbegin' || (a === 'samen' && d.k) || a === 'sp-ouders' || (a === 's-tab' && d.t === 'ouders') || (a === 's-ct' && (d.do === 'ouders' || d.do === 'otstart' || d.do === 'otweg')) || a === 'pedit' || a === 'z-del';
    }
    var pinP = null;
    function askPin(b) {
      pending = b; pinBuf = ''; pinP = b && b.dataset.kind ? c.vind(b.dataset.kind) : c.P();
      c.modal('<h2>' + icon('gear') + ' Voor papa of mama</h2><p>Dit deel is voor ouders. Typ de oudercode.</p><div class="pinshow" id="pinshow">· · · ·</div><div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(function (k) { return k === 'x' ? '<button class="pk" data-a="z-pin" data-d="x" aria-label="Wissen">⌫</button>' : k === 'ok' ? '<button class="pk ok" data-a="z-pin" data-d="ok">OK</button>' : '<button class="pk" data-a="z-pin" data-d="' + k + '">' + k + '</button>'; }).join('') + '</div><details class="small"><summary>Code vergeten?</summary><p>Typ de synccode van dit kind (staat op het briefje of op een ander apparaat), zonder streepje.</p><input id="pinreset" maxlength="9" autocomplete="off" autocapitalize="characters"><button class="btn ghost" data-a="z-pinreset">Ontgrendel</button></details>');
    }
    function pinKey(d) {
      var p = pinP || c.P(), el = document.getElementById('pinshow');
      if (d === 'x') pinBuf = pinBuf.slice(0, -1); else if (d !== 'ok' && pinBuf.length < 4) pinBuf += d;
      if (el) el.textContent = [0, 1, 2, 3].map(function (i) { return i < pinBuf.length ? '●' : '·'; }).join(' ');
      if (pinBuf.length === 4 || d === 'ok') {
        if (pinBuf === p.settings.pin) unlock();
        else if (pinBuf.length === 4) { pinBuf = ''; if (el) { el.textContent = 'Niet goed'; el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); el.textContent = '· · · ·'; }, 900); } }
      }
    }
    function unlock() { unlockedUntil = Date.now() + UNLOCK_MS; c.closeModal(); var b = pending; pending = null; if (b && document.body.contains(b)) setTimeout(function () { b.click(); }, 30); else { c.render(); if (b && b.dataset.a === 'pedit') setTimeout(function () { var k = b.cloneNode(false); k.hidden = true; document.body.appendChild(k); k.click(); k.remove(); }, 30); } }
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
    /* ---------- opnames ook online, zodat papa of mama ze op een ander apparaat kan nakijken ---------- */
    function recUrl(p, id) { var code = c.syncCode ? c.syncCode(p) : ''; return code ? '/api/rec?code=' + encodeURIComponent(code) + '&id=' + encodeURIComponent(id) : null; }
    function upload(p, r, blob) {
      var url = r && r.rec && blob && recUrl(p, r.rec); if (!url || typeof fetch !== 'function') return;
      fetch(url, { method: 'PUT', headers: { 'content-type': (blob.type || 'audio/webm').split(';')[0] }, body: blob }).then(function (res) { if (res.ok) { r.up = 1; c.save(); } }).catch(function () { });
    }
    function uploadPending(p) { log(p).filter(function (r) { return r.rec && !r.up; }).slice(-10).forEach(function (r) { getRec(r.rec).then(function (b) { if (b) upload(p, r, b); }).catch(function () { }); }); }
    function audioFor(p, r) {
      return getRec(r.rec).catch(function () { return null; }).then(function (b) {
        if (b) return b; var url = recUrl(p, r.rec); if (!url) return null;
        return fetch(url).then(function (res) { return res.ok ? res.blob() : null; }).catch(function () { return null; });
      });
    }
    function prune(p) { var recs = log(p).filter(function (r) { return r.rec; }); recs.slice(0, Math.max(0, recs.length - 20)).forEach(function (r) { delRec(r.rec).catch(function () { }); delete r.rec; delete r.text; }); }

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
        Z.t0 = Date.now(); Z.phase = 'rec'; Z.sr = srStart(c.P()); begin('zelf', Z.title); c.render();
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
        var rec = end({ title: Z.title, secs: Math.round(secs), words: Z.words.length, wpm: chk.ok ? chk.wpm : null, try: chk.ok ? null : chk.wpm, voiced: voiced === null ? null : Math.round(voiced * 100), rec: id, round: Z.round, flags: flags, text: id ? Z.text : undefined });
        Z.secs = secs; Z.flags = flags; Z.res = rec; Z.blob = blob; Z.phase = 'done';
        if (flags.indexOf('te snel') < 0) { Z.wpm.push(chk.wpm); if (Z.round === 1 && !doneToday(p, 'zelf-beloond')) { Z.eggs = eggs(p, 2); addLog(p, { kind: 'zelf-beloond', flags: [] }); } else Z.eggs = 0; p.stars = (p.stars | 0) + 1; }
        srStop(Z.sr); var zsr = Z.sr; setTimeout(function () { var t = srText(zsr); if (t) { rec.asr = t; c.save(); } asrHealth(p, blob, secs, zsr); }, 900);
        if (id) putRec(id, blob).then(function () { prune(p); c.save(); upload(p, rec, blob); }).catch(function () { upload(p, rec, blob); });
        c.save(); c.render();
        if (flags.indexOf('te snel') >= 0) c.speak('Dat ging veel te snel om echt hardop te lezen. Lees de hele tekst hardop. Dan telt hij wel.', { force: true });
      };
      if (Z.mr && Z.mr.state !== 'inactive') { Z.mr.onstop = function () { finish(Z.chunks.length ? new Blob(Z.chunks, { type: Z.mr.mimeType || 'audio/webm' }) : null); }; Z.mr.stop(); }
      else finish(null);
    }
    function zelfView(p) {
      if (!Z) {
        var tt = c.todayTexts(p);
        return '<section class="card"><p class="eyebrow">Alleen oefenen</p><h1>Zelf hardop lezen</h1><p>Lees de tekst hardop. LeesRijk neemt je op, zodat papa of mama later kan luisteren hoe goed je las. Lees hem een paar keer: elke keer gaat het vlotter.</p>' + (canRecord() ? '' : '<p class="small">Opnemen kan niet op dit apparaat. Je kunt wel lezen.</p>') + '</section>' +
          '<button class="card go primary" data-a="z-pick" data-t="week"><span class="playdot">' + icon('book') + '</span><div><b>' + esc(tt.text.title) + '</b><small>Tekst van vandaag</small></div></button>' +
          '<button class="card go" data-a="z-pick" data-t="g6">' + icon('book') + '<div><b>' + esc(tt.g6.title) + '</b><small>Groep 6-tekst, moeilijker</small></div></button>';
      }
      var words = Z.words.map(function (w) { return esc(w); }).join(' ');
      var top = '<p class="eyebrow">Zelf hardop lezen · keer ' + Z.round + '</p><h2>' + esc(Z.title) + '</h2>', ctl = '';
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
      b.setAttribute('data-plan', '1');
      x.a.replace(/data-([a-z-]+)="([^"]*)"/g, function (_, k, v) { b.setAttribute('data-' + k, v); });
      document.body.appendChild(b); b.click(); b.remove();
    }
    function plan(p, h) {
      var t = day(), items = [
        { k: 'oefening', label: 'De oefening van vandaag', a: 'data-a="start"', done: doneToday(p, 'oefening') },
        { k: 'spelling', label: 'Spelling: 10 woorden', a: 'data-a="nav" data-p="spelling"', done: doneToday(p, 'spelling') },
        { k: 'zelf', label: 'Zelf hardop lezen', a: 'data-a="nav" data-p="zelf"', done: doneToday(p, 'zelf') }
      ];
      /* taal en lezen groep 6: een onderdeel per dag. Zinnendictee komt in plaats van de spelling; staat er een schooltoets aan te komen, dan om de dag. */
      if (h.cito) {
        var cd = doneToday(p, 'cito'), ci = { k: 'cito', label: h.cito.label, a: h.cito.a, done: cd };
        if (h.cito.m === 'dictee' && !items[1].done) items[1] = ci;
        else if (cd || !h.schoolSoon || new Date().getDate() % 2 === 0) items.push(ci);
      }
      if (h.schoolSoon) items.push({ k: 'school', label: 'Leren voor de toets', a: 'data-a="nav" data-p="school"', done: doneToday(p, 'school') });
      var n = items.filter(function (x) { return x.done; }).length, all = n === items.length, next = items.filter(function (x) { return !x.done; })[0];
      planItems = items;
      if (all && !doneToday(p, 'dagplan')) { addLog(p, { kind: 'dagplan', flags: [] }); var bank = banked(p); p.eggBank = { d: t, n: 0 }; var g = payEggs(p, bank + 2); p.planRun = null; c.save(); if (g) setTimeout(function () { c.toast('Dagplan klaar! Je krijgt ' + g + (g === 1 ? ' ei' : ' eieren') + '.'); }, 300); }
      /* net iets afgemaakt tijdens het plan? dan meteen door naar het volgende */
      if (next && p.planRun && p.planRun.d === t && n > (p.planRun.n | 0)) { p.planRun.n = n; c.save(); setTimeout(function () { c.toast('Goed zo! Nu: ' + next.label); goItem(next); }, 600); }
      var bk = banked(p);
      return '<section class="card dagplan"><h2>' + icon('flag') + ' Mijn plan voor vandaag <small>' + n + ' van ' + items.length + '</small></h2><div class="plist">' + items.map(function (x, i) { return '<div class="pitem' + (x.done ? ' done' : '') + (x === next ? ' now' : '') + '"><span class="pbox">' + (x.done ? icon('check') : (i + 1)) + '</span><span>' + esc(x.label) + '</span></div>'; }).join('') + '</div>' +
        (next ? '<div class="actions"><button class="btn big" data-a="z-plango">' + icon('play') + ' ' + (n ? 'Ga verder: ' + esc(next.label) : 'Start mijn plan') + '</button></div><p class="small">Alles achter elkaar. ' + (bk ? 'Je hebt ' + bk + (bk === 1 ? ' ei' : ' eieren') + ' gespaard. ' : '') + 'De eieren krijg je als alles klaar is.</p>' : '<p class="small">Alles klaar voor vandaag. Goed gedaan!</p>') + (all ? '<p class="small">Alles gedaan. Knap! Morgen staat er een nieuw plan klaar.</p>' : '') + '</section>';
    }

    /* ---------- overzicht voor ouders ---------- */
    var NAMES = { oefening: 'Oefening van vandaag', spelling: 'Spelling', zelf: 'Zelf hardop lezen', school: 'School', cito: 'Taal, lezen en rekenen', samen: 'Samen lezen', dagplan: 'Dagplan klaar', schoolrondje: 'Schoolrondje klaar' };
    function parentPanel(p) {
      var L = log(p).filter(function (r) { return NAMES[r.kind] && r.kind !== 'dagplan' && r.kind !== 'schoolrondje'; }), days = [];
      for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); days.push({ k: k, lab: d.toLocaleDateString('nl-NL', { weekday: 'short' }), min: (p.days[k] && p.days[k].act) || 0, plan: log(p).some(function (r) { return r.kind === 'dagplan' && r.t.slice(0, 10) === k; }) }); }
      var max = Math.max(15, Math.max.apply(null, days.map(function (x) { return x.min; })));
      var flagged = L.filter(function (r) { return r.flags && r.flags.length; }).slice(-8).reverse();
      var recs = log(p).filter(function (r) { return (r.kind === 'zelf' || r.kind === 'toets') && r.rec; }).slice(-8).reverse();
      var when = function (r) { var d = new Date(r.t); return d.toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }); };
      var res = function (r) { return r.kind === 'zelf' ? (r.wpm ? r.wpm + ' wpm, ' + r.secs + ' s' : r.try ? 'poging van ' + r.try + ' wpm' : '') + (r.voiced !== null && r.voiced !== undefined ? ' · stem ' + r.voiced + '% van de tijd' : '') : r.n ? r.ok + ' van ' + r.n + ' goed' + (r.rt ? ' · ' + r.rt + ' s per antwoord' : '') : ''; };
      var FL = { 'gehaast': 'te snel en veel fout, moest het rustig overdoen', 'gestopt': 'halverwege gestopt', 'raden': 'antwoordde heel snel en vaak fout (raden?)', 'te snel': 'onmogelijk snel, telt niet mee', 'stil': 'bijna geen stem gehoord', 'snel klaar': 'veel korter dan normaal' };
      var todo = log(p).filter(function (r) { return (r.kind === 'zelf' || r.kind === 'toets') && r.rec && !r.check; }).length;
      /* bovenaan: wat is er vandaag gedaan, en hoe vers is dit */
      var nu = new Date().toDateString(), vd = log(p).filter(function (r) { return NAMES[r.kind] && new Date(r.t).toDateString() === nu; }), af = vd.some(function (r) { return r.kind === 'schoolrondje'; }), pl = vd.some(function (r) { return r.kind === 'dagplan'; }), vl = vd.filter(function (r) { return r.kind !== 'dagplan' && r.kind !== 'schoolrondje'; });
      var vandaag = '<section class="card oudervd"><h2>Vandaag</h2>' + (vl.length ? (af || pl ? '<p><b>' + (af && pl ? 'Het schoolrondje en het dagplan zijn af.' : af ? 'Het schoolrondje is af, met een gouden ei.' : 'Het dagplan is af.') + '</b></p>' : '') + '<ul class="vdl">' + vl.map(function (r) { return '<li><span>' + new Date(r.t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) + '</span><b>' + esc(r.title || NAMES[r.kind]) + '</b><small>' + (r.n ? r.ok + ' van ' + r.n + ' goed' : '') + (r.flags && r.flags.indexOf('gestopt') >= 0 ? (r.n ? ', ' : '') + 'gestopt' : '') + (r.tempo ? (r.n ? ', ' : '') + ({ snel: '<b class="snel">te snel</b>', rustig: 'rustig gewerkt', vlot: 'vlot en goed' })[r.tempo] : '') + '</small></li>'; }).join('') + '</ul>' : '<p>Er is nog niets van vandaag. Oefent ' + esc(p.name) + ' op een ander apparaat? Dan komt het hier zodra dat apparaat internet heeft.</p>') +
        '<div class="vers no-print"><span class="small" id="oudersync">' + (c.syncLine ? c.syncLine() : '') + '</span><button class="mini" data-a="vernieuw">Vernieuwen</button></div></section>';
      return vandaag + (todo ? '<button class="card go primary" data-a="z-review" data-t="next"><span class="playdot">' + icon('play') + '</span><div><b>' + todo + (todo === 1 ? ' opname' : ' opnames') + ' om na te kijken</b><small>Luisteren en fouten aantikken, ongeveer 2 minuten per tekst.</small></div></button>' : '') + '<section class="card ouder-dash"><h2>' + icon('chart') + ' Deze week alleen geoefend</h2><p class="small">Actieve minuten per dag: alleen de tijd dat ' + esc(p.name) + ' echt iets deed (stilzitten telt na 45 seconden niet meer mee). Een vlag betekent dat het dagplan af was.</p>' +
        '<div class="actbars">' + days.map(function (x) { return '<div class="ab"><span class="v">' + (x.min ? Math.round(x.min) : '') + '</span><i style="height:' + Math.round(100 * x.min / max) + '%"></i><span class="l">' + x.lab + (x.plan ? ' ' + icon('flag') : '') + '</span></div>'; }).join('') + '</div>' +
        (flagged.length ? '<h3 class="warn">Let op</h3><ul class="flaglist">' + flagged.map(function (r) { return '<li><b>' + when(r) + '</b> · ' + esc(NAMES[r.kind] || r.kind) + (r.title ? ': ' + esc(r.title) : '') + ' · ' + r.flags.map(function (f) { return FL[f] || f; }).join(', ') + (r.stap ? ' (bij: ' + esc(r.stap) + ')' : '') + '</li>'; }).join('') + '</ul>' : '<p class="small">Geen verdachte pogingen gevonden.</p>') +
        '<h3>Laatste activiteiten</h3><div class="scroll"><table class="tbl"><tr><th>Wanneer</th><th>Wat</th><th>Min.</th><th>Resultaat</th></tr>' + L.slice(-12).reverse().map(function (r) { return '<tr' + (r.flags && r.flags.length ? ' class="flag"' : '') + '><td>' + when(r) + '</td><td>' + esc(NAMES[r.kind]) + (r.title ? '<br><small>' + esc(r.title) + '</small>' : '') + '</td><td>' + (r.min || '') + '</td><td>' + res(r) + '</td></tr>'; }).join('') + '</table></div>' +
        (recs.length ? '<h3>Opnames nakijken</h3><p class="small">Luister en tik de woorden aan die fout gingen. Werkt ook op je eigen telefoon of iPad: open LeesRijk met de synccode van ' + esc(p.name) + '.</p>' + recs.map(function (r) { var ck = r.check; return '<div class="recrow"><div><b>' + when(r) + '</b> · ' + esc(r.title) + '<br><small>' + res(r) + (r.flags.length ? ' · ' + r.flags.map(function (f) { return FL[f] || f; }).join(', ') : '') + (ck ? ' · <b>nagekeken: ' + ck.err + (ck.err === 1 ? ' fout' : ' fouten') + (ck.cwpm ? ', ' + ck.cwpm + ' goede woorden per minuut' : '') + '</b>' : '') + '</small></div>' + (r.rec ? '<button class="btn ' + (ck ? 'ghost' : '') + '" data-a="z-review" data-t="' + esc(r.t) + '">' + (ck ? 'Opnieuw nakijken' : 'Nakijken') + '</button>' : '<small>geen opname</small>') + '</div>'; }).join('') : '') +
        '</section>';
    }
    /* ---------- meeluisteren: spraakherkenning van het apparaat geeft voorstellen (ouder beslist) ---------- */
    var SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    function asrOn(p) { return !!SRC && !(p && p.settings && p.settings.asr === false); }
    function srStart(p) {
      if (!asrOn(p)) return null;
      var o = { base: '', fin: '', im: '', want: true, err: null }, r;
      try { r = new SRC(); } catch (e) { return null; }
      o.r = r; r.lang = 'nl-NL'; r.continuous = true; r.interimResults = true;
      r.onresult = function (e) { var f = '', im = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) f += e.results[i][0].transcript + ' '; else im += e.results[i][0].transcript + ' '; } o.fin = f; o.im = im; };
      r.onerror = function (ev) { o.err = ev.error; };
      r.onend = function () { o.base = (o.base + ' ' + o.fin).trim(); o.fin = ''; if (o.want && !o.err) { try { r.start(); } catch (e) { } } };
      try { r.start(); } catch (e) { return null; }
      return o;
    }
    function srText(o) { return o ? (o.base + ' ' + o.fin + ' ' + o.im).replace(/\s+/g, ' ').trim() : ''; }
    function srStop(o) { if (!o) return; o.want = false; try { o.r.stop(); } catch (e) { } }
    function nrm(w) { return String(w).toLowerCase().replace(/[^a-zà-ÿ0-9]/g, ''); }
    function lev(a, b) { var m = a.length, n = b.length, d = []; for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 1; j <= n; j++) d[0][j] = j; for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
    function same(a, b) { if (!a || !b) return false; if (a === b) return true; var L = Math.max(a.length, b.length); return L >= 5 && lev(a, b) <= 1; }
    /* Leg wat het apparaat hoorde naast de tekst. Woorden die niet terugkomen = voorstel voor een fout. */
    function align(expected, heard) {
      var E2 = expected.map(nrm), H = String(heard || '').split(/\s+/).map(nrm).filter(Boolean), n = E2.length, m = H.length;
      if (!m) return null;
      var S = [], i, j; for (i = 0; i <= n; i++) { S[i] = []; for (j = 0; j <= m; j++) S[i][j] = 0; }
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) S[i][j] = same(E2[i - 1], H[j - 1]) ? S[i - 1][j - 1] + 1 : Math.max(S[i - 1][j], S[i][j - 1]);
      var hit = {}; i = n; j = m; while (i > 0 && j > 0) { if (same(E2[i - 1], H[j - 1])) { hit[i - 1] = 1; i--; j--; } else if (S[i - 1][j] >= S[i][j - 1]) i--; else j--; }
      var keys = Object.keys(hit).map(Number); if (keys.length < 3) return null; /* te weinig gehoord voor een zinnig voorstel */
      /* waar stopte ze? het laatste woord in een stuk waar het meeste gehoord werd (losse "de" of "het" verderop tellen niet) */
      var last = -1; keys.forEach(function (k) { var c2 = 0; for (var q = Math.max(0, k - 7); q <= k; q++) if (hit[q]) c2++; if (c2 >= 4 && k > last) last = k; });
      if (last < 0) last = Math.max.apply(null, keys);
      var miss = []; for (i = 0; i <= last; i++) if (!hit[i] && E2[i]) miss.push(i);
      return { miss: miss, last: last, hits: keys.length };
    }
    /* algemene opname (voor de leestoets): begin, en klaar met een logregel en upload */
    function recBegin() {
      var p = c.P(), h = { chunks: [], t0: Date.now() };
      h.sr = srStart(p);
      if (canRecord()) navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) { h.stream = s; if (h.stopped) { s.getTracks().forEach(function (t) { t.stop(); }); return; } try { h.mr = new MediaRecorder(s); h.mr.ondataavailable = function (e) { if (e.data && e.data.size) h.chunks.push(e.data); }; h.mr.start(1000); } catch (e) { h.mr = null; } }).catch(function () { });
      return h;
    }
    function recFinish(h, meta) {
      if (!h) return; h.stopped = true; var secs = (Date.now() - h.t0) / 1000;
      var done = function (blob) {
        if (h.stream) h.stream.getTracks().forEach(function (t) { t.stop(); });
        srStop(h.sr);
        setTimeout(function () {
          var p = c.P(); if (!p) return;
          asrHealth(p, blob, secs, h.sr);
          var id = blob ? 'r' + Date.now() : null; if (!id) return;
          var rec = { t: new Date().toISOString(), kind: meta.kind, title: meta.title, secs: Math.round(secs), words: meta.words.length, text: meta.words.join(' '), rec: id, live: meta.live || null, pseudo: !!meta.pseudo, asr: srText(h.sr) || undefined, flags: [] };
          addLog(p, rec); c.save();
          putRec(id, blob).then(function () { prune(p); c.save(); upload(p, rec, blob); }).catch(function () { upload(p, rec, blob); });
        }, 900);
      };
      if (h.mr && h.mr.state !== 'inactive') { h.mr.onstop = function () { done(h.chunks.length ? new Blob(h.chunks, { type: h.mr.mimeType || 'audio/webm' }) : null); }; h.mr.stop(); } else done(null);
    }
    /* werkt meeluisteren niet samen met opnemen op dit apparaat? dan zetten we het uit */
    function asrHealth(p, blob, secs, sr) { if (sr && secs > 8 && (!blob || blob.size < 3000) && p.settings) { p.settings.asr = false; c.save(); c.toast('Meeluisteren staat uit: het werkte op dit apparaat niet samen met opnemen.'); } }

    /* ---------- nakijken: luisteren, fouten aantikken, opslaan ---------- */
    var RV = null;
    function reviewOpen(t) {
      var p = c.P(), list = log(p).filter(function (r) { return (r.kind === 'zelf' || r.kind === 'toets') && r.rec; });
      var r = t === 'next' ? list.filter(function (x) { return !x.check; }).slice(-1)[0] : list.filter(function (x) { return x.t === t; })[0];
      if (!r) { c.toast('Geen opname gevonden.'); return; }
      var toks = String(r.text || '').split(/\s+/).filter(Boolean);
      var lv = r.live || null;
      RV = { r: r, toks: toks, err: (r.check ? r.check.idx : lv ? lv.err : []).slice(), last: r.check && r.check.last != null ? r.check.last : lv && lv.last != null ? lv.last : toks.length - 1, mode: 'fout', rate: 1 };
      RV.sug = r.asr && !r.pseudo ? align(toks, r.asr) : null;
      reviewRender();
      var dlg = document.getElementById('modal'); if (dlg && !dlg.__rv) { dlg.__rv = 1; dlg.addEventListener('close', function () { if (RV) reviewClose(); }); }
      var box = document.getElementById('rvaudio');
      audioFor(p, r).then(function (b) {
        if (!RV || RV.r !== r) return;
        if (!b) { if (box) box.innerHTML = '<p class="small warn">De opname staat nog niet online. Open LeesRijk één keer op het apparaat waarop ' + esc(p.name) + ' heeft gelezen, met internet.</p>'; return; }
        var au = RV.audio = new Audio(URL.createObjectURL(b)); au.playbackRate = RV.rate;
        au.ontimeupdate = function () { var el = document.getElementById('rvtime'); if (el) el.textContent = fmt(au.currentTime) + (isFinite(au.duration) ? ' / ' + fmt(au.duration) : ''); };
        au.onended = au.onpause = au.onplay = function () { var pb = document.getElementById('rvplay'); if (pb) pb.innerHTML = au.paused ? icon('play') + ' Luister' : '❚❚ Pauze'; };
        if (box) box.hidden = false;
      });
    }
    function fmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    function reviewRender() {
      var r = RV.r, p = c.P(), errs = RV.err.filter(function (i) { return i <= RV.last; }).length, read = RV.last + 1;
      var cw = r.secs ? Math.round((read - errs) / (r.secs / 60)) : null;
      c.modal('<div class="rv"><h2>' + esc(r.title) + '</h2><p class="small">' + new Date(r.t).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + fmt(r.secs) + ' gelezen</p>' +
        '<div id="rvaudio" class="rvbar"' + (RV.audio ? '' : ' hidden') + '><button class="btn big" id="rvplay" data-a="z-rvplay">' + (RV.audio && !RV.audio.paused ? '❚❚ Pauze' : icon('play') + ' Luister') + '</button><button class="btn ghost" data-a="z-rvback">⟲ 5 s</button><button class="btn ghost" data-a="z-rvrate">' + (RV.rate === 1 ? '1×' : '0,75×') + '</button><span id="rvtime" class="small">0:00</span></div>' +
        '<div class="seg2"><button class="seg ' + (RV.mode === 'fout' ? 'on' : '') + '" data-a="z-rvmode" data-m="fout">Tik = fout</button><button class="seg ' + (RV.mode === 'tot' ? 'on' : '') + '" data-a="z-rvmode" data-m="tot">Tik = tot hier gelezen</button></div>' +
        (RV.sug ? '<div class="rvsug"><span><b>Voorstel van het apparaat:</b> ' + RV.sug.miss.length + ' woorden niet gehoord (oranje)' + (RV.sug.last < RV.toks.length - 1 ? ', gestopt rond woord ' + (RV.sug.last + 1) : '') + '. Klopt vaak niet helemaal: luister zelf.</span><button class="btn ghost" data-a="z-rvsug">Neem over</button></div>' : (r.pseudo ? '<p class="small">Bij onzinwoorden geeft het apparaat geen voorstel: het hoort daar echte woorden in.</p>' : '')) +
        (r.live ? '<p class="small">Wat je tijdens de toets aantikte, staat er al in. Luister en verbeter waar nodig.</p>' : '') +
        '<div class="rvtext' + (r.kind === 'toets' ? ' grid' : '') + '">' + RV.toks.map(function (w, i) { var sg = RV.sug && RV.sug.miss.indexOf(i) >= 0 && RV.err.indexOf(i) < 0; return '<span class="rvw' + (RV.err.indexOf(i) >= 0 ? ' bad' : '') + (sg ? ' sug' : '') + (i > RV.last ? ' skip' : '') + '" data-a="z-rvw" data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ') + '</div>' +
        '<p class="rvsum"><b>' + errs + (errs === 1 ? ' fout' : ' fouten') + '</b> · ' + read + ' van ' + RV.toks.length + ' woorden gelezen' + (cw ? ' · <b>' + cw + '</b> goede woorden per minuut' : '') + '</p>' +
        '<div class="actions"><button class="btn big" data-a="z-rvsave">Klaar, bewaar</button><button class="btn ghost" data-a="z-rvshare">' + icon('heart') + ' Stuur naar Claude</button></div><p class="small">"Stuur naar Claude" deelt de opname en een tekstbestand (tekst, jouw markeringen, eerdere resultaten). Kies in het deelmenu de Claude-app, of bewaar ze en voeg ze toe in een gesprek.</p></div>');
      var a = RV.audio; if (a) { var el = document.getElementById('rvtime'); if (el) el.textContent = fmt(a.currentTime) + (isFinite(a.duration) ? ' / ' + fmt(a.duration) : ''); }
    }
    function shareText() {
      var r = RV.r, p = c.P(), errs = RV.err.filter(function (i) { return i <= RV.last; }).sort(function (a, b) { return a - b; });
      var tests = (p.tests || []).slice(-4).map(function (t) { return '- ' + t.date.slice(0, 10) + ': echte woorden ' + t.real + ' (fouten ' + t.realErr + '), onzinwoorden ' + t.pseudo + ' (fouten ' + t.pseudoErr + ')'; }).join('\n');
      var zelfs = log(p).filter(function (x) { return x.kind === 'zelf' && x.wpm; }).slice(-5).map(function (x) { return '- ' + x.t.slice(0, 10) + ' ' + x.title + ': ' + x.wpm + ' wpm' + (x.check ? ', nagekeken ' + x.check.err + ' fouten, ' + x.check.cwpm + ' goede woorden per minuut' : ''); }).join('\n');
      return 'LeesRijk opname om na te kijken\n\n' +
        'Kind: ' + p.name + ', groep ' + p.groep + ', LeesRijk week ' + p.week + '\n' +
        'Wat: ' + (r.kind === 'toets' ? 'leestoets, ' + (r.pseudo ? 'onzinwoorden' : 'echte woorden') + ', 1 minuut, woorden kolom voor kolom' : 'zelf hardop lezen (alleen, zonder ouder)') + '\n' +
        'Titel: ' + r.title + '\nDatum: ' + r.t.slice(0, 16).replace('T', ' ') + '\nDuur: ' + (r.secs || '?') + ' seconden\n\n' +
        'TEKST OF WOORDRIJ (' + RV.toks.length + ' woorden, genummerd vanaf 1):\n' + RV.toks.map(function (w, i) { return (i + 1) + '. ' + w; }).join('\n') + '\n\n' +
        'NAKIJK VAN DE OUDER: ' + errs.length + ' fouten' + (errs.length ? ' bij woord ' + errs.map(function (i) { return (i + 1) + ' (' + RV.toks[i] + ')'; }).join(', ') : '') + '; gelezen tot woord ' + (RV.last + 1) + '\n' +
        (r.live ? 'Tijdens de toets aangetikt: fouten ' + (r.live.err || []).map(function (i) { return i + 1; }).join(', ') + '; laatste woord ' + (r.live.last != null ? r.live.last + 1 : '?') + '\n' : '') +
        (r.asr ? '\nWAT DE SPRAAKHERKENNING VAN HET APPARAAT HOORDE (onbetrouwbaar, maakt van fouten vaak goede woorden):\n' + r.asr + '\n' : '') +
        (tests ? '\nEERDERE LEESTOETSEN:\n' + tests + '\n' : '') + (zelfs ? '\nEERDER ZELF GELEZEN:\n' + zelfs + '\n' : '') +
        '\nVraag: kijk deze opname na zoals een leesspecialist: welke fouten, welk soort, welke klankpatronen, en wat oefenen we nu?\n';
    }
    function shareReview() {
      var r = RV.r, p = c.P(), base = 'leesrijk-' + nrm(p.name) + '-' + r.t.slice(0, 10) + '-' + (r.kind === 'toets' ? 'toets' : 'lezen');
      var txt = new File([shareText()], base + '.txt', { type: 'text/plain' });
      audioFor(p, r).then(function (b) {
        var files = [txt];
        if (b) { var ext = /mp4|m4a|aac/.test(b.type) ? 'm4a' : /ogg/.test(b.type) ? 'ogg' : /wav/.test(b.type) ? 'wav' : 'webm'; files.unshift(new File([b], base + '.' + ext, { type: b.type || 'audio/webm' })); }
        if (navigator.canShare && navigator.canShare({ files: files })) { navigator.share({ files: files, title: 'LeesRijk opname ' + r.title }).catch(function () { }); return; }
        files.forEach(function (f) { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000); });
        c.toast('Bestanden bewaard. Voeg ze toe in een gesprek met Claude.');
      });
    }
    function reviewClose() { if (RV && RV.audio) { try { RV.audio.pause(); } catch (e) { } } RV = null; }
    function hydrateAudio() { var els = document.querySelectorAll('audio[data-rec]'); Array.prototype.forEach.call(els, function (el) { var p = c.P(), r = log(p).filter(function (x) { return x.rec === el.dataset.rec; })[0]; if (!r) return; audioFor(p, r).then(function (b) { if (b) el.src = URL.createObjectURL(b); else el.outerHTML = '<small>opname nog niet online</small>'; }); }); uploadPending(c.P()); }

    /* ---------- instellingen ---------- */
    function settingsRow(p) {
      return (SRC ? '<div class="setrow"><label><input type="checkbox" data-a="z-asr"' + (asrOn(p) ? ' checked' : '') + '> Meeluisteren bij opnames</label><small>De spraakherkenning van dit apparaat luistert mee en geeft bij het nakijken een voorstel welke woorden fout gingen. Het blijft een voorstel: u beslist.</small></div>' : '') + '<div class="setrow"><label for="zpin">Oudercode (4 cijfers)</label><input id="zpin" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" value="' + esc(p.settings.pin || '') + '" placeholder="bijv. 2580"><button class="btn ghost" data-a="z-setpin">Bewaar</button><small>Met een code kan ' + esc(p.name) + ' zelf oefenen, maar niet bij de leestoets, het rapport, de instellingen en "naar de volgende week". Na ontgrendelen blijft het 10 minuten open. Leeg laten = geen slot.</small></div>';
    }

    function act(a, b) {
      var p = c.P();
      switch (a) {
        case 'z-pin': pinKey(b.dataset.d); return true;
        case 'z-review': reviewOpen(b.dataset.t); return true;
        case 'z-asr': p.settings.asr = !!b.checked; c.save(); return true;
        case 'z-rvsug': if (RV && RV.sug) { RV.sug.miss.forEach(function (i) { if (RV.err.indexOf(i) < 0) RV.err.push(i); }); if (RV.sug.last >= 0) RV.last = RV.sug.last; reviewRender(); } return true;
        case 'z-rvshare': if (RV) shareReview(); return true;
        case 'z-rvplay': if (RV && RV.audio) { if (RV.audio.paused) RV.audio.play().catch(function () { }); else RV.audio.pause(); } return true;
        case 'z-rvback': if (RV && RV.audio) RV.audio.currentTime = Math.max(0, RV.audio.currentTime - 5); return true;
        case 'z-rvrate': if (RV) { RV.rate = RV.rate === 1 ? .75 : 1; if (RV.audio) RV.audio.playbackRate = RV.rate; reviewRender(); } return true;
        case 'z-rvmode': if (RV) { RV.mode = b.dataset.m; reviewRender(); } return true;
        case 'z-rvw': if (RV) { var wi = +b.dataset.i; if (RV.mode === 'tot') RV.last = wi; else { var k = RV.err.indexOf(wi); if (k >= 0) RV.err.splice(k, 1); else RV.err.push(wi); } reviewRender(); } return true;
        case 'z-rvsave': if (RV) { var R2 = RV.r, idx = RV.err.filter(function (i) { return i <= RV.last; }).sort(function (x, y) { return x - y; }), rd = RV.last + 1; R2.check = { err: idx.length, idx: idx, last: RV.last, words: rd, cwpm: R2.secs ? Math.round((rd - idx.length) / (R2.secs / 60)) : null, at: new Date().toISOString() }; c.save(); reviewClose(); c.closeModal(); c.toast('Nagekeken en bewaard.'); c.render(); } return true;
        case 'z-plango': { var nx = planItems.filter(function (x) { return !x.done; })[0]; if (nx) goItem(nx); return true; }
        case 'z-pinreset': { var v = (document.getElementById('pinreset').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), code = String(c.syncCode(pinP || p) || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v && code && v === code) unlock(); else c.toast('Die code klopt niet.'); return true; }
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
      eggs: eggs, tempo: tempo, gehaast: gehaast, merk: merk, mediaanS: mediaanS, herhHtml: herhHtml, wacht: wacht, mag: mag, ei: ei, eiBlok: eiBlok, eiKnop: eiKnop, schoolKlaar: schoolKlaar, banked: banked, doneToday: doneToday, readCheck: readCheck, guessing: guessing,
      wisOpnames: function (p) { (p.act || []).forEach(function (x) { if (x.rec) delRec(x.rec).catch(function () { }); }); },
      needsPin: needsPin, askPin: askPin, locked: locked, pinOn: pinOn,
      zelfView: zelfView, plan: plan, parentPanel: parentPanel, hydrateAudio: hydrateAudio, settingsRow: settingsRow,
      busy: function () { return !!(Z && Z.phase === 'rec'); },
      reset: function () { if (Z && Z.phase !== 'rec') Z = null; },
      act: act, reviewClose: reviewClose, recBegin: recBegin, recFinish: recFinish, align: align,
      state: function () { return { Z: Z, open: open, unlockedUntil: unlockedUntil }; }
    };
  };
})();
