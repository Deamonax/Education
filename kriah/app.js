/* ממלכת הקריאה: תרגול קריאה יומי בעברית לכיתה ה.
   כל יום: הבזק מילים מנוקדות, שורש ומשפחת מילים, מילה בלי ניקוד בהקשר, כתיב, קריאה חוזרת עם הקלטה, והבנת הנקרא.
   מבוסס על המחקר על קריאה בעברית: המעבר מניקוד לכתיב מלא, מודעות מורפולוגית ושטף קריאה (מילים נכונות בדקה). */
(function () {
  'use strict';
  var K = window.KR, KEY = 'kriah-v1', $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var strip = function (s) { return String(s).replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, ''); };
  function day(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  var WPM_MAX = 200, IDLE = 45000, PTS_CAP = 120, LEVELS = ['קורא מתחיל', 'קורא סקרן', 'קורא אמיץ', 'חוקר מילים', 'בלש שורשים', 'אביר הקריאה', 'שומר הספרייה', 'אלוף השטף', 'מלך הספרים', 'אגדת הקריאה'];

  /* ---------- שחקן ושמירה ---------- */
  function newPlayer(name) { return { id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: name, created: Date.now(), settings: { nikud: 'auto', rate: 0.9, size: 'L', pin: '' }, flashMs: 900, flashHist: [], st: {}, miss: {}, reads: [], tix: 0, round: 1, compDone: {}, days: {}, act: [], pts: 0, ptsDay: { d: '', n: 0 }, sessions: 0 }; }
  function clean(p) {
    if (!p || typeof p !== 'object') return null;
    var o = newPlayer(String(p.name || 'קורא').replace(/[<>&"]/g, '').slice(0, 20));
    ['id', 'created', 'tix', 'round', 'pts', 'sessions'].forEach(function (k) { if (p[k] !== undefined) o[k] = p[k]; });
    o.settings = Object.assign(o.settings, p.settings || {});
    o.flashMs = Math.min(2000, Math.max(200, +p.flashMs || 900));
    ['st', 'miss', 'compDone', 'days'].forEach(function (k) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k])) o[k] = p[k]; });
    ['flashHist', 'reads', 'act'].forEach(function (k) { if (Array.isArray(p[k])) o[k] = p[k].slice(-300); });
    if (p.ptsDay && typeof p.ptsDay.d === 'string') o.ptsDay = { d: p.ptsDay.d, n: p.ptsDay.n | 0 };
    o.tix = Math.max(0, o.tix | 0) % K.texts.length; o.round = Math.min(3, Math.max(1, o.round | 0));
    return o;
  }
  var store = { players: [], active: null };
  try { var raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && Array.isArray(raw.players)) { store.players = raw.players.map(clean).filter(Boolean); store.active = raw.active; } } catch (e) { }
  function P() { return store.players.find(function (x) { return x.id === store.active; }) || null; }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } }
  var SY = null;
  function save() { saveLocal(); if (SY) SY.changed(); }
  if (window.RijkSync) {
    SY = window.RijkSync.create({
      key: 'kriah-sync', players: function () { return store.players; },
      score: function (p) { return (p.sessions | 0) * 1000 + (p.pts | 0) % 1000; }, busy: function () { return !!S || !!R; },
      apply: function (data, localId) { var np = clean(data); if (!np) return null; store.players = store.players.filter(function (x) { return x.id !== np.id || x.id === localId; }); var i = store.players.findIndex(function (x) { return x.id === (localId || np.id); }); if (i >= 0) store.players[i] = np; else store.players.push(np); if (!store.active || store.active === localId) store.active = np.id; saveLocal(); return np; },
      remove: function (id) { store.players = store.players.filter(function (x) { return x.id !== id; }); if (store.active === id) store.active = store.players[0] ? store.players[0].id : null; saveLocal(); },
      refresh: function () { if (!S && !R && !($('#modal') && $('#modal').open) && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) render(); },
      onStatus: function () { }
    });
  }

  /* ---------- קול ---------- */
  var synth = window.speechSynthesis, voice = null;
  function heVoice() { if (!synth) return null; if (voice) return voice; var vs = synth.getVoices() || []; voice = vs.find(function (v) { return /^(he|iw)/i.test(v.lang); }) || null; return voice; }
  if (synth) synth.onvoiceschanged = function () { voice = null; heVoice(); };
  function speak(t) { if (!synth || !heVoice()) return false; synth.cancel(); var u = new SpeechSynthesisUtterance(t); u.voice = heVoice(); u.lang = heVoice().lang; u.rate = (P() && P().settings.rate) || .9; synth.speak(u); return true; }
  function stopSpeak() { if (synth) synth.cancel(); }

  /* ---------- כלים ---------- */
  function toast(t, ms) { var el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('show'); }, ms || 3200); }
  function modal(html) { var d = $('#modal'); d.innerHTML = html; if (!d.open) d.showModal(); }
  function closeModal() { var d = $('#modal'); if (d.open) d.close(); }
  function stat(p, k) { return p.st[k] || (p.st[k] = { n: 0, ok: 0 }); }
  function miss(p, key, ok) { var m = p.miss[key]; if (!ok) p.miss[key] = { b: 1, d: day(1) }; else if (m) { m.b++; m.d = day(m.b * 2); if (m.b > 3) delete p.miss[key]; } }
  function dueMiss(p, prefix) { return Object.keys(p.miss).filter(function (k) { return k.indexOf(prefix) === 0 && p.miss[k].d <= day(); }); }
  function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
  function level(p) { var l = Math.floor((p.pts | 0) / 150); return { i: l, name: LEVELS[Math.min(LEVELS.length - 1, l)], pct: Math.round(((p.pts | 0) % 150) / 1.5) }; }
  function addPts(p, n) { if (p.ptsDay.d !== day()) p.ptsDay = { d: day(), n: 0 }; var g = Math.max(0, Math.min(n, PTS_CAP - p.ptsDay.n)); p.ptsDay.n += g; p.pts = (p.pts | 0) + g; return g; }
  function streak(p) { var n = 0; for (var i = p.days[day()] ? 0 : 1; i < 400; i++) { if (p.days[day(-i)] && p.days[day(-i)].done) n++; else break; } return n; }

  /* ---------- זמן פעיל ומעקב ---------- */
  var open = null, lastTouch = 0;
  function touch() { var now = Date.now(); if (open && lastTouch) open.ms += Math.min(IDLE, now - lastTouch); lastTouch = now; }
  document.addEventListener('pointerdown', touch, true); document.addEventListener('keydown', touch, true);
  function begin(kind, title) { open = { kind: kind, title: title, t: new Date().toISOString(), ms: 0, rt: [], n: 0, ok: 0, mark: Date.now() }; lastTouch = Date.now(); }
  function mark() { if (open) open.mark = Date.now(); }
  function answered(ok) { if (!open) return; open.n++; if (ok) open.ok++; open.rt.push(Date.now() - open.mark); open.mark = Date.now(); }
  function end(extra) {
    if (!open) return null; touch(); var o = open; open = null; var p = P();
    var r = { t: o.t, kind: o.kind, title: o.title, min: Math.round(o.ms / 6000) / 10, n: o.n, ok: o.ok, flags: [] };
    var m = median(o.rt); if (m !== null) r.rt = Math.round(m / 100) / 10;
    if (o.n >= 8 && m < 1100 && o.ok / o.n < .6) r.flags.push('ניחוש');
    if (extra) Object.keys(extra).forEach(function (k) { if (k === 'flags') r.flags = r.flags.concat(extra.flags); else r[k] = extra[k]; });
    p.act.push(r); if (p.act.length > 300) p.act.splice(0, p.act.length - 300);
    var d = p.days[day()] || (p.days[day()] = { min: 0 }); d.min = Math.round((d.min + r.min) * 10) / 10;
    return r;
  }
  function logAct(r) { var p = P(); r.t = r.t || new Date().toISOString(); r.flags = r.flags || []; p.act.push(r); }

  /* ---------- בניית המשימה היומית ---------- */
  var S = null; /* session */
  function text(p) { return K.texts[p.tix % K.texts.length]; }
  function nikudMode(p) { var s = p.settings.nikud; return s === 'on' ? 'n' : s === 'off' ? 'm' : p.round === 1 ? 'n' : 'm'; }
  function buildFlash(p, n) {
    var due = dueMiss(p, 'f:').map(function (k) { return K.flash.find(function (f) { return f[1] === k.slice(2); }); }).filter(Boolean);
    var list = due.slice(0, 3).concat(shuffle(K.flash.filter(function (f) { return due.indexOf(f) < 0; }))).slice(0, n);
    return list.map(flashItem);
  }
  function flashItem(f) {
      var others = K.flash.filter(function (x) { return x !== f && Math.abs(x[1].length - f[1].length) <= 1; });
      var near = others.filter(function (x) { return x[1][0] === f[1][0] || x[1].slice(-1) === f[1].slice(-1); });
      var d = shuffle(near).concat(shuffle(others)).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 2);
      return { type: 'flash', w: f, opts: shuffle([f[1], d[0][1], d[1][1]]) };
  }
  function buildRoot(p, n) {
    var items = [], due = dueMiss(p, 'r:').map(function (k) { return k.slice(2); });
    var roots = shuffle(K.roots); roots.sort(function (a, b) { return (due.indexOf(b[0]) >= 0) - (due.indexOf(a[0]) >= 0); });
    roots.slice(0, n).forEach(function (r, i) {
      if (i % 2 === 0) {
        var w = shuffle(r[1])[0], first3 = strip(w).replace(/[ךםןףץ]/g, function (c) { return { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }[c]; }).slice(0, 3);
        var share = K.roots.filter(function (x) { return x !== r && x[0].split('').some(function (c) { return r[0].indexOf(c) >= 0; }); });
        var opts = [r[0]]; if (first3 !== r[0] && first3.length === 3) opts.push(first3);
        shuffle(share).concat(shuffle(K.roots)).forEach(function (x) { if (opts.length < 4 && opts.indexOf(x[0]) < 0) opts.push(x[0]); });
        items.push({ type: 'root', r: r[0], w: w, opts: shuffle(opts) });
      } else {
        var other = shuffle(K.roots.filter(function (x) { return x !== r; }))[0], odd = shuffle(other[1])[0];
        items.push({ type: 'family', r: r[0], odd: odd, opts: shuffle(shuffle(r[1]).slice(0, 3).concat([odd])) });
      }
    });
    return items;
  }
  function buildHomo(p, n) {
    var due = dueMiss(p, 'h:').map(function (k) { return +k.slice(2); });
    var idx = shuffle(K.homo.map(function (x, i) { return i; })); idx.sort(function (a, b) { return (due.indexOf(b) >= 0) - (due.indexOf(a) >= 0); });
    return idx.slice(0, n).map(function (i) { var h = K.homo[i]; return { type: 'homo', i: i, s: h[0], ok: h[1], opts: shuffle([h[1]].concat(h[2])) }; });
  }
  function buildSpell(p, n) {
    var due = dueMiss(p, 's:').map(function (k) { return k.slice(2); });
    var list = shuffle(K.spell); list.sort(function (a, b) { return (due.indexOf(b[0]) >= 0) - (due.indexOf(a[0]) >= 0); });
    return list.slice(0, n).map(function (x) { return { type: 'spell', w: x[0], opts: shuffle([x[0], x[1]]) }; });
  }
  function buildSession(p) {
    var t = text(p), steps = [
      { name: 'הבזק', items: buildFlash(p, 8) },
      { name: 'שורשים', items: buildRoot(p, 5) },
      { name: 'בלי ניקוד', items: buildHomo(p, 4) },
      { name: 'כתיב', items: buildSpell(p, 5) },
      { name: 'קריאה', items: [{ type: 'read', text: t.id, mode: nikudMode(p), round: p.round }] }
    ];
    if (!p.compDone[t.id]) steps.push({ name: 'הבנה', items: t.q.map(function (q) { return { type: 'comp', text: t.id, q: q, opts: shuffle([q[1]].concat(q[2])) }; }) });
    begin('משימה יומית', t.title);
    return { steps: steps, si: 0, ii: 0, a: null, right: 0, total: 0, pts: 0 };
  }
  function cur() { var st = S.steps[S.si]; return st && st.items[S.ii]; }

  /* ---------- הקלטה (נשמרת רק במכשיר הזה) ---------- */
  var R = null, dbp = null;
  function db() { if (dbp) return dbp; dbp = new Promise(function (res, rej) { try { var r = indexedDB.open('kriah-audio', 1); r.onupgradeneeded = function () { r.result.createObjectStore('rec'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } }); return dbp; }
  function putRec(id, blob) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('rec', 'readwrite'); tx.objectStore('rec').put(blob, id); tx.oncomplete = res; tx.onerror = res; }); }); }
  function getRec(id) { return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('rec').objectStore('rec').get(id); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }); }
  function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
  function recStart(it) {
    var go = function (stream) {
      R = { it: it, stream: stream, chunks: [], frames: 0, voiced: 0, t0: Date.now() };
      if (stream) {
        try { R.mr = new MediaRecorder(stream); R.mr.ondataavailable = function (e) { if (e.data && e.data.size) R.chunks.push(e.data); }; R.mr.start(1000); } catch (e) { R.mr = null; }
        try { var AC = window.AudioContext || window.webkitAudioContext; R.ac = new AC(); var src = R.ac.createMediaStreamSource(stream), an = R.ac.createAnalyser(); an.fftSize = 1024; src.connect(an); var buf = new Uint8Array(an.fftSize); R.vu = setInterval(function () { an.getByteTimeDomainData(buf); var s = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; s += v * v; } var rms = Math.sqrt(s / buf.length); R.frames++; if (rms > .015) R.voiced++; var m = document.getElementById('vu'); if (m) m.style.width = Math.min(100, Math.round(rms * 600)) + '%'; }, 100); } catch (e) { }
      }
      R.tick = setInterval(function () { var el = document.getElementById('clock'), s = Math.round((Date.now() - R.t0) / 1000); if (el) el.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); if (s >= 300) recStop(); }, 500);
      it.phase = 'rec'; render();
    };
    stopSpeak();
    if (canRecord()) navigator.mediaDevices.getUserMedia({ audio: true }).then(go).catch(function () { toast('אין גישה למיקרופון. אפשר לקרוא בכל זאת, בלי הקלטה.'); go(null); });
    else go(null);
  }
  function recStop() {
    if (!R) return; clearInterval(R.tick); clearInterval(R.vu);
    var it = R.it, p = P(), t = K.texts.find(function (x) { return x.id === it.text; }), words = t.m.split(/\s+/).length, secs = (Date.now() - R.t0) / 1000;
    var wpm = Math.round(words / (secs / 60)), prev = p.reads.filter(function (r) { return r.mode === it.mode && !r.flags.length; }).map(function (r) { return r.wpm; }), med = median(prev);
    var flags = [];
    if (secs < 5 || wpm > WPM_MAX || (prev.length >= 3 && wpm > med * 2.2)) flags.push('מהר מדי');
    var voiced = R.frames ? Math.round(100 * R.voiced / R.frames) : null; if (voiced !== null && voiced < 10 && secs > 8) flags.push('כמעט בלי קול');
    var finish = function (blob) {
      if (R.stream) R.stream.getTracks().forEach(function (x) { x.stop(); }); try { if (R.ac) R.ac.close(); } catch (e) { }
      var id = blob ? 'r' + Date.now() : null;
      var rec = { t: new Date().toISOString(), text: t.id, title: t.title, mode: it.mode, round: it.round, secs: Math.round(secs), words: words, wpm: flags.indexOf('מהר מדי') >= 0 ? null : wpm, tried: wpm, voiced: voiced, taps: it.taps || 0, rec: id, flags: flags };
      p.reads.push(rec); if (p.reads.length > 200) p.reads.splice(0, p.reads.length - 200);
      if (id) putRec(id, blob).catch(function () { });
      it.res = rec; it.blob = blob; it.phase = 'done'; R = null;
      if (flags.indexOf('מהר מדי') >= 0) { speak('זה היה מהר מדי בשביל קריאה בקול. קרא את כל הטקסט בקול, מילה אחרי מילה.'); it.phase = 'ready'; it.tooFast = true; }
      else { it.tooFast = false; answered(true); }
      save(); render();
    };
    if (R.mr && R.mr.state !== 'inactive') { R.mr.onstop = function () { finish(R.chunks.length ? new Blob(R.chunks, { type: R.mr.mimeType || 'audio/webm' }) : null); }; R.mr.stop(); } else finish(null);
  }

  /* ---------- מסכים ---------- */
  var view = 'home', pop = null;
  function render() {
    var p = P(), app = $('#app');
    document.body.className = 'sz-' + ((p && p.settings.size) || 'L');
    $('#who').textContent = p ? p.name + ' · הורים' : 'הורים';
    if (!p) { app.innerHTML = welcome(); return; }
    app.innerHTML = view === 'parent' ? parentView(p) : S ? sessionView(p) : home(p);
    if (view === 'parent') hydrateAudio();
  }
  function welcome() {
    return '<section class="card hero"><h1>שלום! ברוכים הבאים לממלכת הקריאה</h1><p>כל יום משימה קצרה של 10 עד 15 דקות. ככה הקריאה נעשית קלה ומהירה יותר.</p></section>' +
      '<section class="card"><h2>איך קוראים לך?</h2><div class="setrow"><input id="nm" maxlength="20" placeholder="השם שלך"></div><div class="row"><button class="btn big" data-a="create">בוא נתחיל</button></div>' +
      '<details class="small"><summary>יש לי קוד ממכשיר אחר</summary><div class="setrow"><input id="lk" maxlength="9" dir="ltr" autocapitalize="characters" placeholder="ABCD-1234"><button class="btn ghost" data-a="link">טען</button></div></details></section>';
  }
  function home(p) {
    var lv = level(p), t = text(p), done = !!(p.days[day()] && p.days[day()].done), extra = p.act.some(function (r) { return r.kind === 'חזרה' && r.t.slice(0, 10) === day(); });
    var dueN = Object.keys(p.miss).filter(function (k) { return p.miss[k].d <= day(); }).length;
    return '<section class="card hero"><p class="small">רמה ' + (lv.i + 1) + '</p><h1>' + esc(lv.name) + '</h1><div class="bar"><i style="width:' + lv.pct + '%"></i></div><p class="small">' + (p.pts | 0) + ' נקודות · עוד ' + (150 - (p.pts | 0) % 150) + ' לרמה הבאה</p></section>' +
      '<section class="card"><h2>התוכנית שלי להיום</h2><div class="plist">' +
      '<button class="pitem' + (done ? ' done' : '') + '" data-a="start"><span class="box">' + (done ? '✓' : '') + '</span><span>המשימה היומית: ' + esc(t.title) + ' (קריאה ' + p.round + ' מתוך 3)</span></button>' +
      (dueN ? '<button class="pitem' + (extra ? ' done' : '') + '" data-a="review"><span class="box">' + (extra ? '✓' : '') + '</span><span>חזרה על ' + dueN + ' מילים שהיו קשות</span></button>' : '') +
      '</div><p class="small">' + (done ? 'כל הכבוד! מחר מחכה משימה חדשה.' : 'עשה את זה בקצב שלך. מהירות בלי קריאה אמיתית לא נותנת נקודות.') + '</p></section>' +
      (!done ? '<button class="card go primary" data-a="start"><span class="ico">▶</span><div><b>התחל את המשימה היומית</b><small>הבזק, שורשים, בלי ניקוד, כתיב וקריאה בקול</small></div></button>' : '') +
      '<div class="stats"><div class="stat"><b>' + streak(p) + '</b><span>ימים ברצף</span></div><div class="stat"><b>' + (bestWpm(p, 'm') || '·') + '</b><span>מילים בדקה (בלי ניקוד)</span></div><div class="stat"><b>' + (p.sessions | 0) + '</b><span>משימות</span></div></div>';
  }
  function bestWpm(p, mode) { var r = p.reads.filter(function (x) { return x.mode === mode && x.wpm; }); return r.length ? r[r.length - 1].wpm : 0; }
  function sessionView(p) {
    if (S.done) return doneView(p);
    var st = S.steps[S.si], it = cur();
    var bar = '<div class="stepbar"><button data-a="quit">✕ יציאה</button>' + S.steps.map(function (s, i) { return '<i class="' + (i < S.si ? 'on' : i === S.si ? 'now' : '') + '"></i>'; }).join('') + '<span class="small">' + esc(st.name) + '</span></div>';
    var fb = S.a !== null ? (S.ok ? '<div class="fb good"><b>נכון!</b>' + (S.note ? esc(S.note) : '') + '</div>' : '<div class="fb oops"><b>לא בדיוק.</b>' + (S.note ? esc(S.note) : '') + '</div>') + '<div class="row"><button class="btn big" data-a="next">המשך</button></div>' : '';
    var body = '';
    if (it.type === 'flash') {
      if (!it.shown) body = '<p class="q">המילה תופיע לרגע קצר. תסתכל טוב!</p><div class="big-word" id="fw">&nbsp;</div><div class="row center"><button class="btn big" data-a="flash">הראה את המילה</button></div>';
      else body = '<p class="q">איזו מילה ראית? (עכשיו בלי ניקוד)</p><div class="big-word" id="fw">' + (S.a !== null ? esc(it.w[0]) : '&nbsp;') + '</div><div class="opts three">' + it.opts.map(function (o) { return optBtn(o, o === it.w[1], o === S.a); }).join('') + '</div>';
    }
    if (it.type === 'root') body = '<p class="q">מה השורש של המילה?</p><div class="big-word">' + esc(it.w) + '</div><div class="opts two">' + it.opts.map(function (o) { return optBtn(o, o === it.r, o === S.a, o.split('').join('-')); }).join('') + '</div>';
    if (it.type === 'family') body = '<p class="q">איזו מילה לא שייכת למשפחה?</p><div class="opts two">' + it.opts.map(function (o) { return optBtn(o, o === it.odd, o === S.a); }).join('') + '</div>';
    if (it.type === 'homo') body = '<p class="q">איך קוראים את המילה המסומנת?</p><p class="sent">' + esc(it.s).replace(/\*(.+?)\*/, '<mark>$1</mark>') + '</p><div class="opts ' + (it.opts.length === 3 ? 'three' : 'two') + '">' + it.opts.map(function (o) { return optBtn(o, o === it.ok, o === S.a); }).join('') + '</div>';
    if (it.type === 'spell') body = '<p class="q">איך כותבים נכון?</p><div class="row center"><button class="btn ghost" data-a="say" data-t="' + esc(it.w) + '">🔊 שמע את המילה</button></div><div class="opts two" style="margin-top:12px">' + it.opts.map(function (o) { return optBtn(o, o === it.w, o === S.a); }).join('') + '</div>';
    if (it.type === 'comp') body = '<p class="q">' + esc(it.q[0]) + ' <button class="btn ghost" data-a="say" data-t="' + esc(it.q[0]) + '" aria-label="הקרא">🔊</button></p><div class="opts">' + it.opts.map(function (o) { return optBtn(o, o === it.q[1], o === S.a); }).join('') + '</div>';
    if (it.type === 'read') return bar + readView(p, it);
    return bar + '<section class="card task">' + body + fb + '</section>';
  }
  function optBtn(o, right, picked, label) { var done = S.a !== null; var cls = !done ? '' : right ? 'right' : picked ? 'wrong' : 'dim'; return '<button class="opt ' + cls + '" data-a="pick" data-o="' + esc(o) + '"' + (done ? ' disabled' : '') + '>' + esc(label || o) + '</button>'; }
  function readView(p, it) {
    var t = K.texts.find(function (x) { return x.id === it.text; }), mw = t.m.split(/\s+/), nw = t.n.split(/\s+/);
    var txt = it.mode === 'n' ? nw.map(esc).join(' ') : mw.map(function (w, i) { return '<span class="w" data-a="tapw" data-i="' + i + '">' + esc(w) + '</span>'; }).join(' ');
    var head = '<p class="small">קריאה בקול · ' + (it.mode === 'n' ? 'עם ניקוד' : 'בלי ניקוד (לחץ על מילה קשה כדי לראות אותה מנוקדת)') + ' · פעם ' + it.round + ' מתוך 3</p><h2>' + esc(t.title) + '</h2>';
    var ctl = '';
    if (!it.phase || it.phase === 'ready') ctl = (it.tooFast ? '<div class="fb oops"><b>זה היה מהר מדי בשביל קריאה בקול.</b>הפעם זה לא נחשב. קרא את כל הטקסט בקול, מילה אחרי מילה.</div>' : '<p>לחץ על "התחל", קרא את כל הטקסט בקול, ולחץ "סיימתי" כשתגיע למילה האחרונה. הקריאה שלך מוקלטת, כדי שההורים יוכלו לשמוע.</p>') + '<div class="row">' + (it.round === 1 ? '<button class="btn ghost" data-a="model">🔊 קודם להקשיב</button>' : '') + '<button class="btn" data-a="recstart">התחל לקרוא</button></div>';
    if (it.phase === 'rec') ctl = '<div class="rec"><span class="dot"></span><b id="clock">0:00</b><span class="vu"><i id="vu"></i></span></div><div class="row"><button class="btn big" data-a="recstop">סיימתי לקרוא</button></div>';
    if (it.phase === 'done') ctl = '<div class="fb good"><b>קראת ' + it.res.words + ' מילים ב-' + it.res.secs + ' שניות: בערך ' + it.res.wpm + ' מילים בדקה.</b>' + prevNote(p, it) + '</div>' + (it.blob ? '<p class="small">שמע את עצמך:</p><audio controls src="' + URL.createObjectURL(it.blob) + '"></audio>' : '') + '<div class="row"><button class="btn big" data-a="next">המשך</button></div>';
    return '<section class="card">' + head + ctl + '</section><section class="card reading">' + txt + '</section>' + (pop ? '<div class="pop">' + esc(pop) + '</div>' : '');
  }
  function prevNote(p, it) { var r = p.reads.filter(function (x) { return x.text === it.text && x.wpm; }); return r.length > 1 ? ' בפעם הראשונה: ' + r[0].wpm + '. עכשיו: ' + r[r.length - 1].wpm + '.' : ''; }
  function doneView(p) {
    var g = S.guess;
    return '<section class="card center">' + (g ? '<h1>סיימת</h1><div class="fb oops"><b>ענית מהר מאוד והרבה תשובות היו לא נכונות.</b>כדאי לעבוד לאט: ככה באמת לומדים. הפעם אין נקודות.</div>' : '<div class="burst">★</div><h1>כל הכבוד!</h1><p>' + S.right + ' מתוך ' + S.total + ' נכונות · קיבלת ' + S.got + ' נקודות</p>') +
      '<div class="row center"><button class="btn big" data-a="home">חזרה לדף הבית</button></div></section>';
  }

  /* ---------- הורים ---------- */
  var unlockedUntil = 0, pinBuf = '', pendingParent = false;
  function needPin(p) { return /^\d{4}$/.test(p.settings.pin || '') && Date.now() > unlockedUntil; }
  function askPin() { pinBuf = ''; modal('<h2>להורים בלבד</h2><p>הקלידו את קוד ההורים.</p><div class="pinshow" id="pinshow">· · · ·</div><div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, 'ok'].map(function (k) { return '<button class="pk' + (k === 'ok' ? ' ok' : '') + '" data-a="pin" data-d="' + k + '">' + (k === 'x' ? '⌫' : k === 'ok' ? 'אישור' : k) + '</button>'; }).join('') + '</div><details class="small"><summary>שכחתם את הקוד?</summary><p>הקלידו את קוד הסנכרון של הילד.</p><input id="pinreset" dir="ltr" maxlength="9"><button class="btn ghost" data-a="pinreset">פתח</button></details>'); }
  function chart(series) {
    var all = []; series.forEach(function (s) { all = all.concat(s.pts); }); if (all.length < 2) return '<p class="small">אחרי עוד כמה קריאות יופיע כאן גרף.</p>';
    var t = all.map(function (x) { return new Date(x[0]).getTime(); }), t0 = Math.min.apply(null, t), t1 = Math.max.apply(null, t) || t0 + 1, v = all.map(function (x) { return x[1]; }), lo = 0, hi = Math.max.apply(null, v) * 1.15 || 10;
    var W = 600, H = 200, L = 36, Rr = 10, T = 10, B = 24, x = function (d) { return L + (t1 === t0 ? .5 : (new Date(d).getTime() - t0) / (t1 - t0)) * (W - L - Rr); }, y = function (val) { return T + (1 - (val - lo) / (hi - lo)) * (H - T - B); };
    var grid = [0, .5, 1].map(function (f) { var val = Math.round(lo + f * (hi - lo)); return '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y(val) + '" y2="' + y(val) + '" class="g"/><text x="' + (L - 4) + '" y="' + (y(val) + 4) + '" class="ax" text-anchor="end">' + val + '</text>'; }).join('');
    var lines = series.map(function (s) { if (!s.pts.length) return ''; return '<path d="' + s.pts.map(function (pt, i) { return (i ? 'L' : 'M') + x(pt[0]).toFixed(1) + ' ' + y(pt[1]).toFixed(1); }).join(' ') + '" stroke="' + s.c + '" fill="none" stroke-width="3"/>' + s.pts.map(function (pt) { return '<circle cx="' + x(pt[0]).toFixed(1) + '" cy="' + y(pt[1]).toFixed(1) + '" r="4" fill="' + s.c + '"/>'; }).join(''); }).join('');
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" dir="ltr">' + grid + lines + '</svg><div class="legend">' + series.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.name) + '</span>'; }).join('') + '</div>';
  }
  function parentView(p) {
    var when = function (iso) { var d = new Date(iso); return d.toLocaleDateString('he-IL', { weekday: 'short', day: 'numeric', month: 'numeric' }) + ' ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); };
    var pct = function (k) { var s = p.st[k]; return s && s.n ? Math.round(100 * s.ok / s.n) + '% (' + s.n + ')' : '·'; };
    var reads = p.reads.filter(function (r) { return r.wpm; });
    var days = []; for (var i = 6; i >= 0; i--) { var k = day(-i); days.push({ k: k, lab: new Date(k + 'T12:00').toLocaleDateString('he-IL', { weekday: 'short' }), min: (p.days[k] && p.days[k].min) || 0, done: !!(p.days[k] && p.days[k].done) }); }
    var max = Math.max(15, Math.max.apply(null, days.map(function (x) { return x.min; })));
    var flagged = p.act.filter(function (r) { return r.flags.length; }).concat(p.reads.filter(function (r) { return r.flags.length; })).sort(function (a, b) { return a.t < b.t ? 1 : -1; }).slice(0, 8);
    var s = p.settings, seg = function (k, v, l) { return '<button class="seg' + (s[k] === v ? ' on' : '') + '" data-a="set" data-k="' + k + '" data-v="' + v + '">' + l + '</button>'; };
    return '<section class="card"><div class="row" style="margin-top:0;justify-content:space-between"><h1>דוח להורים: ' + esc(p.name) + '</h1><button class="btn ghost" data-a="home">חזרה</button></div><p class="small">שטף קריאה נמדד במילים לדקה בקריאה בקול. בדקו בהקלטות אם הקריאה מדויקת. ההקלטות נשמרות רק במכשיר הזה.</p></section>' +
      '<section class="card"><h2>שטף קריאה (מילים לדקה)</h2>' + chart([{ name: 'עם ניקוד', c: '#2e7d8c', pts: reads.filter(function (r) { return r.mode === 'n'; }).map(function (r) { return [r.t, r.wpm]; }) }, { name: 'בלי ניקוד', c: '#e8a33d', pts: reads.filter(function (r) { return r.mode === 'm'; }).map(function (r) { return [r.t, r.wpm]; }) }]) + '</section>' +
      '<section class="card"><h2>כמה דקות תרגל השבוע</h2><p class="small">רק זמן פעיל: אחרי 45 שניות בלי פעולה הזמן לא נספר. ✓ = המשימה היומית הושלמה.</p><div class="bars">' + days.map(function (d) { return '<div class="b"><span>' + (d.min ? Math.round(d.min) : '') + '</span><i style="height:' + Math.round(100 * d.min / max) + '%"></i><span>' + d.lab + (d.done ? ' ✓' : '') + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="card"><h2>מיומנויות</h2><div class="kv"><span>הבזק (זיהוי מילה מהיר)</span><b>' + pct('flash') + ' · ' + p.flashMs + ' מ"ש</b></div><div class="kv"><span>שורשים ומשפחות מילים</span><b>' + pct('root') + '</b></div><div class="kv"><span>קריאה בלי ניקוד בהקשר</span><b>' + pct('homo') + '</b></div><div class="kv"><span>כתיב (אותיות דומות בצליל)</span><b>' + pct('spell') + '</b></div><div class="kv"><span>הבנת הנקרא</span><b>' + pct('comp') + '</b></div>' +
      '<p class="small">הזמן בהבזק יורד כשהזיהוי נעשה אוטומטי יותר. מורפולוגיה (שורשים) היא המנבא החזק ביותר של שטף בכיתה ה.</p></section>' +
      '<section class="card"><h2 class="' + (flagged.length ? 'warn' : '') + '">שימו לב</h2>' + (flagged.length ? '<ul>' + flagged.map(function (r) { return '<li>' + when(r.t) + ' · ' + esc(r.title || r.kind) + ' · ' + r.flags.join(', ') + (r.tried ? ' (' + r.tried + ' מילים בדקה, לא נספר)' : '') + '</li>'; }).join('') + '</ul>' : '<p class="small">לא נמצאו ניסיונות חשודים.</p>') + '</section>' +
      '<section class="card"><h2>הקלטות</h2>' + (p.reads.length ? p.reads.slice(-8).reverse().map(function (r) { return '<div class="kv"><span>' + when(r.t) + ' · ' + esc(r.title) + ' · ' + (r.mode === 'n' ? 'עם ניקוד' : 'בלי ניקוד') + '<br><small>' + (r.wpm ? r.wpm + ' מילים בדקה' : 'לא נספר') + (r.taps ? ' · ' + r.taps + ' מילים נלחצו לעזרה' : '') + (r.voiced !== null ? ' · קול ב-' + r.voiced + '% מהזמן' : '') + '</small></span>' + (r.rec ? '<audio controls preload="none" data-rec="' + r.rec + '"></audio>' : '') + '</div>'; }).join('') : '<p class="small">עוד אין הקלטות.</p>') + '</section>' +
      '<section class="card"><h2>הגדרות</h2>' +
      '<div class="setrow"><span>ניקוד בטקסט</span><div class="segs">' + seg('nikud', 'auto', 'אוטומטי (פעם 1 עם ניקוד, 2 ו-3 בלי)') + seg('nikud', 'on', 'תמיד עם ניקוד') + seg('nikud', 'off', 'תמיד בלי') + '</div></div>' +
      '<div class="setrow"><span>גודל אותיות</span><div class="segs">' + seg('size', 'M', 'רגיל') + seg('size', 'L', 'גדול') + seg('size', 'XL', 'גדול מאוד') + '</div></div>' +
      '<div class="setrow"><label for="pinin">קוד הורים (4 ספרות)</label><input id="pinin" inputmode="numeric" maxlength="4" dir="ltr" value="' + esc(s.pin) + '"><button class="btn ghost" data-a="setpin">שמור</button><small class="small">עם קוד, הילד לא יכול להיכנס לדוח ולהגדרות. ריק = בלי נעילה.</small></div>' +
      '<div class="setrow"><label for="nmin">שם</label><input id="nmin" maxlength="20" value="' + esc(p.name) + '"><button class="btn ghost" data-a="rename">שמור</button></div>' +
      '<div class="setrow"><span>במכשירים אחרים</span><b class="code">' + (SY ? SY.code(p) : '-') + '</b><small class="small">הקלידו את הקוד במכשיר אחר כדי לראות שם את אותה התקדמות.</small></div>' +
      '<div class="setrow"><span>הקול</span><small class="small">' + (heVoice() ? 'נמצא קול בעברית.' : 'לא נמצא קול בעברית במכשיר. אפשר להוסיף קול עברי בהגדרות המכשיר (הקראה / טקסט לדיבור).') + '</small></div></section>' +
      '<p class="small">ממלכת הקריאה היא כלי תרגול, לא אבחון. הוא מבוסס על תוכנית הלימודים בחינוך לשוני ועל מחקר על קריאה בעברית. הבדיקה האמיתית: המורה, המורה המתקנת ומבדקי הקריאה של בית הספר.</p>';
  }
  function hydrateAudio() { Array.prototype.forEach.call(document.querySelectorAll('audio[data-rec]'), function (el) { getRec(el.dataset.rec).then(function (b) { if (b) el.src = URL.createObjectURL(b); else el.outerHTML = '<small class="small">ההקלטה לא במכשיר הזה</small>'; }).catch(function () { }); }); }

  /* ---------- תשובות ---------- */
  function pick(o) {
    var it = cur(), p = P(), ok = false, note = '';
    if (it.type === 'flash') { ok = o === it.w[1]; stat(p, 'flash').n++; if (ok) stat(p, 'flash').ok++; p.flashMs = Math.round(Math.min(2000, Math.max(200, ok ? p.flashMs * .93 : p.flashMs * 1.15))); p.flashHist.push([day(), p.flashMs]); miss(p, 'f:' + it.w[1], ok); }
    if (it.type === 'root') { ok = o === it.r; stat(p, 'root').n++; if (ok) stat(p, 'root').ok++; miss(p, 'r:' + it.r, ok); note = ' השורש של ' + it.w + ' הוא ' + it.r.split('').join('-') + '.'; }
    if (it.type === 'family') { ok = o === it.odd; stat(p, 'root').n++; if (ok) stat(p, 'root').ok++; miss(p, 'r:' + it.r, ok); note = ' שאר המילים הן מהשורש ' + it.r.split('').join('-') + '.'; }
    if (it.type === 'homo') { ok = o === it.ok; stat(p, 'homo').n++; if (ok) stat(p, 'homo').ok++; miss(p, 'h:' + it.i, ok); note = ' במשפט הזה קוראים: ' + it.ok + '.'; }
    if (it.type === 'spell') { ok = o === it.w; stat(p, 'spell').n++; if (ok) stat(p, 'spell').ok++; miss(p, 's:' + it.w, ok); note = ' כותבים: ' + it.w + '.'; }
    if (it.type === 'comp') { ok = o === it.q[1]; stat(p, 'comp').n++; if (ok) stat(p, 'comp').ok++; if (!ok) note = ' התשובה: ' + it.q[1] + '.'; }
    S.a = o; S.ok = ok; S.note = ok && it.type !== 'root' && it.type !== 'family' ? '' : note; S.total++; if (ok) S.right++;
    answered(ok); save(); render();
  }
  function next() {
    var p = P(), it = cur(); pop = null; stopSpeak();
    if (it && it.type === 'comp' && S.ii === S.steps[S.si].items.length - 1) p.compDone[it.text] = day();
    S.a = null; S.note = '';
    if (S.ii < S.steps[S.si].items.length - 1) S.ii++; else { S.si++; S.ii = 0; }
    if (S.si >= S.steps.length) return finish();
    mark(); render(); window.scrollTo(0, 0);
  }
  function finish() {
    var p = P(), review = S.review, r = end();
    if (r && review) r.kind = 'חזרה';
    S.guess = r && r.flags.indexOf('ניחוש') >= 0; S.done = true;
    if (!S.guess) {
      var first = !(p.days[day()] && p.days[day()].done);
      S.got = addPts(p, S.right + (review ? 3 : first ? 15 : 5));
      if (!review) {
        p.sessions = (p.sessions | 0) + 1; (p.days[day()] || (p.days[day()] = { min: 0 })).done = true;
        var readOk = S.steps.some(function (st) { return st.items.some(function (x) { return x.type === 'read' && x.res && x.res.wpm; }); });
        if (readOk) { if (p.round >= 3) { p.round = 1; p.tix = (p.tix + 1) % K.texts.length; } else p.round++; }
      }
    } else S.got = 0;
    save(); render(); window.scrollTo(0, 0);
  }
  function startReview(p) {
    var items = [];
    Object.keys(p.miss).filter(function (k) { return p.miss[k].d <= day(); }).slice(0, 10).forEach(function (k) {
      var key = k.slice(2);
      if (k[0] === 'f') { var f = K.flash.find(function (x) { return x[1] === key; }); if (f) items.push(flashItem(f)); }
      if (k[0] === 's') { var sp = K.spell.find(function (x) { return x[0] === key; }); if (sp) items.push({ type: 'spell', w: sp[0], opts: shuffle([sp[0], sp[1]]) }); }
      if (k[0] === 'h') { var h = K.homo[+key]; if (h) items.push({ type: 'homo', i: +key, s: h[0], ok: h[1], opts: shuffle([h[1]].concat(h[2])) }); }
      if (k[0] === 'r') { var rt = K.roots.find(function (x) { return x[0] === key; }); if (rt) items.push({ type: 'family', r: rt[0], odd: (function () { return shuffle(K.roots.filter(function (x) { return x !== rt; }))[0][1][0]; })(), opts: null }); }
    });
    items.forEach(function (it) { if (it.type === 'family' && !it.opts) it.opts = shuffle(shuffle(K.roots.find(function (x) { return x[0] === it.r; })[1]).slice(0, 3).concat([it.odd])); });
    items = items.filter(Boolean);
    if (!items.length) { toast('אין מה לחזור עליו היום.'); return; }
    begin('חזרה', 'מילים קשות');
    S = { steps: [{ name: 'חזרה', items: shuffle(items) }], si: 0, ii: 0, a: null, right: 0, total: 0, review: true };
  }

  /* ---------- לחיצות ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    var a = b.dataset.a, p = P(), it = S && cur();
    switch (a) {
      case 'create': { var nm = ($('#nm').value || '').trim(); if (!nm) { toast('כתוב את השם שלך'); return; } var np = newPlayer(nm.slice(0, 20)); store.players.push(np); store.active = np.id; save(); break; }
      case 'link': { if (!SY) return; SY.link($('#lk').value, null).then(function (np) { if (!np) { toast('לא הצלחנו לטעון את הקוד.'); return; } store.active = np.id; saveLocal(); render(); toast('ההתקדמות נטענה!'); }); return; }
      case 'home': S = null; view = 'home'; stopSpeak(); break;
      case 'parent': if (!p) return; if (needPin(p)) { pendingParent = true; askPin(); return; } view = 'parent'; S = null; break;
      case 'pin': { var d = b.dataset.d, el = $('#pinshow'); if (d === 'x') pinBuf = pinBuf.slice(0, -1); else if (d !== 'ok' && pinBuf.length < 4) pinBuf += d; if (el) el.textContent = [0, 1, 2, 3].map(function (i) { return i < pinBuf.length ? '●' : '·'; }).join(' '); if (pinBuf.length === 4) { if (pinBuf === p.settings.pin) { unlockedUntil = Date.now() + 600000; closeModal(); if (pendingParent) { view = 'parent'; S = null; render(); } } else { pinBuf = ''; if (el) { el.textContent = 'קוד שגוי'; el.classList.add('bad'); setTimeout(function () { el.classList.remove('bad'); el.textContent = '· · · ·'; }, 900); } } } return; }
      case 'pinreset': { var v = ($('#pinreset').value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), c = String(SY ? SY.code(p) : '').replace(/[^A-Z0-9]/g, ''); if (v && v === c) { unlockedUntil = Date.now() + 600000; closeModal(); view = 'parent'; render(); } else toast('הקוד לא נכון.'); return; }
      case 'setpin': { var pv = ($('#pinin').value || '').trim(); if (pv && !/^\d{4}$/.test(pv)) { toast('בדיוק 4 ספרות'); return; } p.settings.pin = pv; unlockedUntil = Date.now() + 600000; save(); toast(pv ? 'הקוד נשמר' : 'הנעילה בוטלה'); return; }
      case 'rename': { var n2 = ($('#nmin').value || '').trim(); if (n2) { p.name = n2.slice(0, 20); save(); } break; }
      case 'set': p.settings[b.dataset.k] = b.dataset.v; save(); break;
      case 'start': if (p.days[day()] && p.days[day()].done && !confirm('כבר סיימת היום. לעשות שוב? (פחות נקודות)')) return; S = buildSession(p); view = 'home'; window.scrollTo(0, 0); break;
      case 'review': startReview(p); break;
      case 'quit': if (S && S.total && !confirm('לצאת? מה שעשית נשמר.')) return; if (R) recStop(); if (open) { var q = end({ flags: ['יצא באמצע'] }); if (q && !q.n) p.act.pop(); } S = null; save(); break;
      case 'flash': { it.shown = true; var ms = p.flashMs; render(); var el2 = $('#fw'); if (el2) { el2.textContent = it.w[0]; setTimeout(function () { el2.innerHTML = '&nbsp;'; mark(); }, ms); } return; }
      case 'pick': if (S.a !== null) return; pick(b.dataset.o); return;
      case 'next': next(); return;
      case 'say': speak(b.dataset.t); return;
      case 'model': { var t = K.texts.find(function (x) { return x.id === it.text; }); if (!speak(t.m)) toast('לא נמצא קול בעברית במכשיר.'); return; }
      case 'recstart': recStart(it); return;
      case 'recstop': recStop(); return;
      case 'tapw': { var t2 = K.texts.find(function (x) { return x.id === it.text; }), i = +b.dataset.i, nw = t2.n.split(/\s+/)[i]; it.taps = (it.taps || 0) + 1; b.classList.add('tapped'); pop = nw.replace(/[.,:!?"]/g, ''); speak(strip(t2.m.split(/\s+/)[i])); var pe = document.querySelector('.pop'); if (pe) pe.textContent = pop; else document.body.insertAdjacentHTML('beforeend', '<div class="pop" id="popx">' + esc(pop) + '</div>'); clearTimeout(window.__pt); window.__pt = setTimeout(function () { pop = null; var x = document.querySelector('.pop'); if (x) x.remove(); }, 2500); return; }
      default: return;
    }
    render();
  });
  window.addEventListener('beforeunload', function () { if (open) { end({ flags: ['יצא באמצע'] }); saveLocal(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
  window.__kr = { S: function () { return S; }, P: P, R: function () { return R; } };
  render();
})();
