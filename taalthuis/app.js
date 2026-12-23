/* TaalThuis: van A2 naar B1. Vanilla JS, geen build. */
(function () {
  'use strict';
  var SETS = { b1: { W: window.TT_WOORDEN, LZ: window.TT_LEZEN, LU: window.TT_LUISTER, SP: window.TT_SPREKEN, SC: window.TT_SCHRIJVEN, GR: window.TT_GRAMMATICA } };
  if (window.TT_A2) SETS.a2 = { W: TT_A2.woorden, LZ: TT_A2.lezen, LU: TT_A2.luister, SP: TT_A2.spreken, SC: TT_A2.schrijven, GR: TT_A2.grammatica };
  SETS.b1.KN = window.TT_KNM; if (SETS.a2) SETS.a2.KN = (TT_A2.knm && TT_A2.knm.length) ? TT_A2.knm : window.TT_KNM;
  var KN, W, LZ, LU, SP, SC, GR, LVL = null, CARDS_BY = {};
  var KEY = 'taalthuis-v1', INT = [0, 1, 3, 7, 14, 30, 60];
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(off) { var d = new Date(Date.now() + (off || 0) * 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[.,!?;:"“”'’()]/g, '').replace(/\s+/g, ' ').trim(); }

  /* ---------- woordenlijst ---------- */
  var CARDS = [], LEX = {};
  ['a2', 'b1'].forEach(function (lv) { if (!SETS[lv]) return; var Wl = SETS[lv].W; CARDS = CARDS_BY[lv] = [];
  Object.keys(Wl).forEach(function (th) {
    Wl[th].w.trim().split('\n').forEach(function (l) {
      var p = l.split('|'); if (p.length < 4) return;
      var c = { k: p[0].trim(), en: p[1].trim(), he: p[2].trim(), ex: p[3].trim(), th: th };
      c.bare = c.k.replace(/^(de|het|een)\s+/, '').replace(/\s*\(.*\)$/, '');
      CARDS.push(c);
      var parts = c.bare.toLowerCase().split(' ');
      if (parts.length === 1) { if (!LEX[parts[0]]) LEX[parts[0]] = c; }
      else { var lw = parts.slice().sort(function (a, b) { return b.length - a.length; })[0]; if (lw.length >= 6 && !LEX[lw]) LEX[lw] = c; }
    });
  });
  });
  function useLevel(l) { if (!SETS[l]) l = 'b1'; if (LVL === l) return; LVL = l; var x = SETS[l]; W = x.W; KN = x.KN; LZ = x.LZ; LU = x.LU; SP = x.SP; SC = x.SC; GR = x.GR; CARDS = CARDS_BY[l]; }
  function kk(i) { return (LVL === 'a2' && KN !== window.TT_KNM ? 'a' : '') + i; }
  function spKey(kind, i) { return (LVL === 'a2' ? 'a' : '') + kind + i; }
  function lvlName() { return LVL === 'a2' ? 'A2' : 'B1'; }
  function lookup(w) {
    if (!w) return null; if (LEX[w]) return LEX[w];
    var tries = [w.replace(/en$/, ''), w.replace(/s$/, ''), w.replace(/e$/, ''), w.replace(/t$/, ''), w.replace(/en$/, '') + 'en', w.replace(/([^aeiou])\1en$/, '$1'), w.replace(/([^aeiou])en$/, '$1'), w.replace(/den$/, 'd') ];
    for (var i = 0; i < tries.length; i++) { var t = tries[i]; if (t.length >= 4 && LEX[t]) return LEX[t]; if (t.length >= 4 && LEX[t + 'en']) return LEX[t + 'en']; }
    return null;
  }
  function gloss(c, p) { var h = p && p.hulp; if (h === 'he') return '<span class="rtl">' + esc(c.he) + '</span>'; if (h === 'en') return esc(c.en); return ''; }

  /* ---------- opslag ---------- */
  function fresh(naam) {
    return { id: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), naam: naam, hulp: 'en', doel: 'inburgering', niveau: 'b1', nieuw: 8, rate: .95,
      w: {}, lz: {}, lu: {}, sp: {}, sc: {}, gr: {}, knm: {}, days: {}, plan: null, created: day(), sessions: 0 };
  }
  function clean(p) {
    if (!p || typeof p !== 'object' || !p.id) return null;
    var o = fresh(String(p.naam || 'Ik').slice(0, 30)); o.id = String(p.id);
    ['hulp', 'doel', 'created', 'niveau'].forEach(function (k) { if (typeof p[k] === 'string') o[k] = p[k]; });
    if (p.nieuw >= 0 && p.nieuw <= 30) o.nieuw = p.nieuw | 0;
    if (p.rate >= .6 && p.rate <= 1.3) o.rate = +p.rate;
    o.sessions = p.sessions | 0;
    ['w', 'lz', 'lu', 'sp', 'sc', 'gr', 'knm', 'days', 'gf'].forEach(function (k) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k])) o[k] = p[k]; });
    if (p.plan && p.plan.d) o.plan = p.plan;
    o.reis = Math.max(0, p.reis | 0); if (p.rd && p.rd.d) o.rd = { d: String(p.rd.d), n: p.rd.n | 0 }; if (p.doelr >= 1 && p.doelr <= 5) o.doelr = p.doelr | 0;
    return o;
  }
  var store = { players: [], active: null };
  try { var raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && Array.isArray(raw.players)) { store.players = raw.players.map(clean).filter(Boolean); store.active = raw.active; } } catch (e) { }
  function P() { return store.players.find(function (x) { return x.id === store.active; }) || null; }
  function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } }
  var SY = null;
  function save() { saveLocal(); if (SY) SY.changed(); }
  function busy() { return !!(V.sess || R || V.rd && !V.rd.klaar || V.lu && V.lu.phase !== 'klaar'); }
  if (window.RijkSync) {
    SY = window.RijkSync.create({
      key: 'taalthuis-sync', players: function () { return store.players; },
      score: function (p) { var n = 0; for (var k in p.days) n += p.days[k] | 0; return n; },
      busy: busy,
      apply: function (data, localId) { var np = clean(data); if (!np) return null; store.players = store.players.filter(function (x) { return x.id !== np.id || x.id === localId; }); var i = store.players.findIndex(function (x) { return x.id === (localId || np.id); }); if (i >= 0) store.players[i] = np; else store.players.push(np); if (!store.active || store.active === localId) store.active = np.id; saveLocal(); return np; },
      remove: function (id) { store.players = store.players.filter(function (x) { return x.id !== id; }); if (store.active === id) store.active = store.players[0] ? store.players[0].id : null; saveLocal(); },
      refresh: function () { if (!busy() && !($('#modal') && $('#modal').open) && !(document.activeElement && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) render(); },
      onStatus: function () { }
    });
  }

  /* ---------- tijd meten: alleen actieve tijd ---------- */
  var lastAct = Date.now();
  ['click', 'keydown', 'touchstart', 'scroll'].forEach(function (e) { document.addEventListener(e, function () { lastAct = Date.now(); }, { passive: true }); });
  setInterval(function () {
    var p = P(); if (!p || document.hidden) return;
    if (Date.now() - lastAct < 90000 || R) { p.days[day()] = (p.days[day()] | 0) + 15; if (((p.days[day()] / 15) | 0) % 4 === 0) save(); else saveLocal(); }
  }, 15000);

  /* ---------- spraak ---------- */
  var synth = window.speechSynthesis, voices = [];
  function nlVoices() { if (!synth) return []; if (voices.length) return voices; var vs = synth.getVoices() || []; voices = vs.filter(function (v) { return /^nl[-_]NL/i.test(v.lang); }).concat(vs.filter(function (v) { return /^nl/i.test(v.lang) && !/^nl[-_]NL/i.test(v.lang); })); return voices; }
  if (synth) synth.onvoiceschanged = function () { voices = []; nlVoices(); };
  function utter(t, who) {
    var u = new SpeechSynthesisUtterance(t), vs = nlVoices(), p = P();
    u.lang = 'nl-NL'; u.rate = (p && p.rate) || .95;
    if (vs.length) { u.voice = vs[0]; if (who === 'v' && vs.length > 1) u.voice = vs[1]; }
    if (who === 'm' && !(vs.length > 1)) u.pitch = .8; if (who === 'v' && !(vs.length > 1)) u.pitch = 1.25;
    return u;
  }
  function speak(t, who) { if (!synth) return false; synth.cancel(); synth.speak(utter(t, who)); return true; }
  function speakLines(lines, done) {
    if (!synth) { if (done) done(false); return; }
    synth.cancel(); var i = 0, finished = false, chars = 0, p = P();
    lines.forEach(function (l) { chars += l[1].length; });
    function fin(ok) { if (finished) return; finished = true; if (done) done(ok); }
    setTimeout(function () { fin(true); }, chars * 115 / ((p && p.rate) || 1) + lines.length * 900 + 4000);
    (function next() { if (finished) return; if (i >= lines.length) { fin(true); return; } var l = lines[i++], u = utter(l[1], l[0]); u.onend = function () { setTimeout(next, 450); }; u.onerror = function () { setTimeout(next, 100); }; synth.speak(u); })();
  }
  function stopSpeak() { if (synth) synth.cancel(); }

  /* ---------- kleine hulpjes ---------- */
  function toast(t, ms) { var el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('show'); }, ms || 2800); }
  function modal(html) { var d = $('#modal'); d.innerHTML = html; if (!d.open) d.showModal(); }
  function closeModal() { var d = $('#modal'); if (d.open) d.close(); }
  function rec(obj, id, score) { var r = obj[id] || (obj[id] = { n: 0, best: 0 }); r.n++; r.last = score; r.best = Math.max(r.best | 0, score); r.d = day(); return r; }
  function bar(v) { return '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, v)) + '%"></i></div>'; }
  function mins(s) { return Math.round((s | 0) / 60); }

  /* ---------- voortgang per vaardigheid ---------- */
  function skill(p) {
    var known = CARDS.filter(function (c) { var s = p.w[c.k]; return s && s.b >= 3; }).length;
    function avg(list, obj, idf) { var t = 0; list.forEach(function (x) { var r = obj[idf(x)]; t += r ? r.best : 0; }); return Math.round(t / list.length); }
    var spN = SP.kort.length + SP.lang.length, spT = 0; Object.keys(p.sp).forEach(function (k) { if ((k.charAt(0) === 'a') === (LVL === 'a2')) spT += Math.min(100, p.sp[k].best | 0); });
    var knmOk = 0; KN.forEach(function (q, i) { var r = p.knm[kk(i)]; if (r && r.last) knmOk++; });
    return {
      woorden: pct(known, CARDS.length), lezen: avg(LZ, p.lz, function (x) { return x.id; }), luisteren: avg(LU, p.lu, function (x) { return x.id; }),
      spreken: Math.round(spT / spN), schrijven: avg(SC, p.sc, function (x) { return x.id; }), grammatica: avg(GR, p.gr, function (x) { return x.id; }), knm: pct(knmOk, KN.length)
    };
  }
  var SK = [['woorden', 'Woorden', '📚'], ['lezen', 'Lezen', '📄'], ['luisteren', 'Luisteren', '🎧'], ['spreken', 'Spreken', '🎙️'], ['schrijven', 'Schrijven', '✍️'], ['grammatica', 'Grammatica', '🧩'], ['knm', 'KNM', '🇳🇱']];

  /* ---------- woorden: herhalen op afstand ---------- */
  function dueCards(p) { var t = day(); return CARDS.filter(function (c) { var s = p.w[c.k]; return s && s.b > 0 && s.d <= t; }); }
  function newToday(p) { var t = day(); return CARDS.filter(function (c) { var s = p.w[c.k]; return s && s.f === t; }).length; }
  function newCards(p, th) { return CARDS.filter(function (c) { return !p.w[c.k] && (!th || c.th === th); }); }
  function wordQueue(p, th) {
    var due = shuffle(dueCards(p).filter(function (c) { return !th || c.th === th; })).slice(0, 25);
    var room = th ? 10 : Math.max(0, p.nieuw - newToday(p));
    var nw = newCards(p, th);
    if (!th) { var order = Object.keys(W); nw.sort(function (a, b) { return order.indexOf(a.th) - order.indexOf(b.th); }); }
    return due.concat(nw.slice(0, room)).map(function (c) { return { c: c, mode: (p.w[c.k] && p.w[c.k].b >= 3) ? 'typ' : 'kijk' }; });
  }
  function grade(p, c, ok) {
    var s = p.w[c.k] || (p.w[c.k] = { b: 0, f: day(), n: 0, ok: 0 });
    s.n++; if (ok) { s.ok++; s.b = Math.min(INT.length - 1, s.b + 1); s.d = day(INT[s.b]); } else { s.b = 1; s.d = day(); }
  }

  /* ---------- dagplan ---------- */
  /* Elke dag: een rondje van 5 minuten (rondje.js). Daarnaast één langere opdracht, voor wie tijd over heeft. */
  var LANG = ['lezen', 'spreken', 'luisteren', 'schrijven'];
  function nextItem(p, kind) {
    function pick(list, obj, idf) { var best = null, bs = 1e9; list.forEach(function (x, i) { var r = obj[idf(x, i)], s = r ? (r.best | 0) + r.n * 5 : -1; if (s < bs) { bs = s; best = idf(x, i); } }); return best; }
    if (kind === 'lezen') return pick(LZ, p.lz, function (x) { return x.id; });
    if (kind === 'luisteren') return 'set';
    if (kind === 'spreken') return 'set';
    if (kind === 'schrijven') return pick(SC, p.sc, function (x) { return x.id; });
    if (kind === 'grammatica') return pick(GR, p.gr, function (x) { return x.id; });
    if (kind === 'knm') return 'quiz';
  }
  function plan(p) {
    if (p.plan && p.plan.d === day() && (p.plan.lvl || 'b1') === LVL && p.plan.items.length === 1) return p.plan;
    var n = Math.floor(Date.now() / 864e5);
    var a = LANG[n % 4];
    p.plan = { d: day(), lvl: LVL, items: [{ k: a, id: nextItem(p, a), done: false }] };
    saveLocal(); return p.plan;
  }
  function markPlan(k, id) { var p = P(); if (!p || !p.plan || p.plan.d !== day()) return; p.plan.items.forEach(function (it) { if (it.k === k && !it.done && (it.id === id || it.id === 'set' || it.id === 'quiz' || it.id === 'dag')) it.done = true; }); }
  function streak(p) { var n = 0; for (var i = 0; i < 400; i++) { var s = p.days[day(-i)] | 0; if (s >= 120) n++; else if (i > 0) break; } return n; }

  /* ---------- view state ---------- */
  var V = { view: 'home' };
  function go(view, extra) { stopSpeak(); recAbort(); if (V.sp && V.sp.sr) srStop(V.sp.sr); if (V.rd && V.rd.sr) srStop(V.rd.sr); clearTimers(); V = Object.assign({ view: view }, extra || {}); render(); window.scrollTo(0, 0); }
  var TM = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); TM.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); TM.push(t); return t; }
  function clearTimers() { TM.forEach(function (t) { clearTimeout(t); clearInterval(t); }); TM = []; }

  var NAV = [['home', 'Vandaag'], ['oefenen', 'Oefenen'], ['voortgang', 'Voortgang']], ONDER = ['woorden', 'lezen', 'luisteren', 'spreken', 'schrijven', 'grammatica', 'knm'];
  function navHtml() {
    if (!P()) return '';
    var base = V.view.replace(/-.*/, ''); if (ONDER.indexOf(base) >= 0) base = 'oefenen';
    return NAV.map(function (n) { return '<button data-a="nav" data-v="' + n[0] + '" class="' + (base === n[0] ? 'on' : '') + '">' + n[1] + '</button>'; }).join('') + '<button data-a="nav" data-v="instellingen" class="' + (V.view === 'instellingen' ? 'on' : '') + '" aria-label="Instellingen">⚙︎</button>';
  }

  /* ---------- schermen ---------- */
  function render() {
    var p = P(), html;
    useLevel(p && p.niveau === 'a2' ? 'a2' : 'b1');
    if (!p && V.view !== 'code') V.view = 'start';
    var f = VIEWS[V.view] || VIEWS.home;
    html = f(p);
    document.body.classList.toggle('in-rondje', V.view === 'rondje');
    $('#app').innerHTML = html; $('#nav').innerHTML = navHtml();
    if (V.after) { var a = V.after; V.after = null; a(); }
  }
  var VIEWS = {};

  VIEWS.start = function () {
    var others = store.players.length ? '<div class="card"><h3>Wie oefent er?</h3><div class="grid">' + store.players.map(function (x) { return '<button class="tile" data-a="kies" data-id="' + x.id + '"><div class="t">' + esc(x.naam) + '</div><div class="s">' + mins(Object.values(x.days).reduce(function (a, b) { return a + b; }, 0)) + ' minuten geoefend</div></button>'; }).join('') + '</div></div>' : '';
    return '<h1>Welkom bij TaalThuis</h1><p class="muted">Nederlands leren voor het dagelijks leven en het examen. Kies <b>A2</b> als je net begint, of <b>B1</b> als je A2 al hebt (het niveau van het inburgeringsexamen en het Staatsexamen NT2 programma I). Elke dag ongeveer 20 minuten.</p>' + others +
      '<div class="card"><h3>Nieuw profiel</h3><label>Hoe heet je?<input type="text" id="naam" maxlength="30" autocomplete="given-name"></label>' +
      '<p style="margin-top:12px">Vertaalhulp bij woorden</p><div class="row" id="hulp">' + [['en', 'English'], ['he', 'עברית'], ['', 'Geen, alleen Nederlands']].map(function (h, i) { return '<label class="cb"><input type="radio" name="hulp" value="' + h[0] + '"' + (i === 0 ? ' checked' : '') + '> ' + h[1] + '</label>'; }).join('') + '</div>' +
      '<p>Welk niveau?</p><select id="niveau"><option value="b1">B1: ik heb A2 al, nu naar B1</option><option value="a2">A2: ik ben beginner, ik wil A2 halen</option></select>' +
      '<p style="margin-top:12px">Waarvoor oefen je?</p><select id="doel"><option value="inburgering">Inburgeringsexamen</option><option value="staats">Staatsexamen NT2 programma I (B1)</option><option value="algemeen">Gewoon beter Nederlands</option></select>' +
      '<div class="row" style="margin-top:16px"><button class="btn" data-a="maak">Beginnen</button><span class="spacer"></span><button class="btn ghost" data-a="nav" data-v="code">Ik oefen al op een ander apparaat</button></div></div>';
  };
  VIEWS.code = function () {
    return '<h1>Voortgang ophalen</h1><div class="card"><p>Typ de code die je ziet bij Instellingen op je andere apparaat.</p><input type="text" id="code" maxlength="9" placeholder="ABCD-1234" autocapitalize="characters" autocomplete="off" style="max-width:220px;text-transform:uppercase;letter-spacing:.08em">' +
      '<div class="row" style="margin-top:12px"><button class="btn" data-a="link">Ophalen</button><button class="btn ghost" data-a="nav" data-v="' + (P() ? 'instellingen' : 'start') + '">Terug</button></div></div>';
  };

  function langInfo(it) {
    var x;
    if (it.k === 'lezen') { x = LZ.find(function (t) { return t.id === it.id; }); return ['Een tekst lezen', x ? x.titel : '', 8]; }
    if (it.k === 'luisteren') return ['Luisteren zoals op het examen', '2 fragmenten, één keer horen', 6];
    if (it.k === 'spreken') return ['Spreken op tijd', '2 opdrachten', 5];
    x = SC.find(function (t) { return t.id === it.id; }); return ['Iets schrijven', x ? (x.type === 'zin' ? 'Zinnen afmaken' : x.opdracht.split('.')[0]) : '', 10];
  }
  VIEWS.home = function (p) {
    var it = plan(p).items[0], st = streak(p), n = RD.vandaag(p), doel = p.doelr || 1, due = dueCards(p).length, l = langInfo(it), rs = RD.reis(p), hier = RD.stad(rs)[0], naar = RD.stad(rs + 1)[0];
    var g = new Date().getHours(), hi = g < 12 ? 'Goedemorgen' : g < 18 ? 'Goedemiddag' : 'Goedenavond';
    return '<section class="hreis"><div class="hkaart">' + RD.kaart(p) + '</div><div class="htxt"><h1>' + hi + ', ' + esc(p.naam) + '</h1>' +
      '<p>' + (n >= doel ? 'Je doel voor vandaag is gehaald. Je bent nu in ' + esc(hier) + '.' : rs ? 'Je bent in ' + esc(hier) + '. Eén rondje brengt je naar ' + esc(naar) + '.' : 'Je reis door Nederland begint in Amsterdam. Eén rondje brengt je naar ' + esc(naar) + '.') + '</p>' +
      '<button class="btn groot" data-a="rdstart">' + (n >= doel ? 'Nog een rondje' : 'Start een rondje') + '</button><p class="muted small">Ongeveer 5 minuten' + (due ? ', met ' + Math.min(due, 3) + (Math.min(due, 3) === 1 ? ' woord' : ' woorden') + ' van eerder' : '') + '</p>' +
      '<p class="hdag">' + (doel > 1 ? '<span>' + Math.min(n, doel) + ' van ' + doel + ' rondjes vandaag</span>' : '') + (st > 1 ? '<span><b>' + st + '</b> dagen op rij</span>' : '') + '<span><b>' + CARDS.filter(function (c) { return p.w[c.k]; }).length + '</b> woorden geleerd</span></p></div></section>' +
      '<button class="tile lang" data-a="plan" data-i="0"><span><span class="s">' + (it.done ? 'Vandaag al gedaan' : 'Heb je meer tijd? Ongeveer ' + l[2] + ' minuten') + '</span><span class="t">' + l[0] + '</span>' + (l[1] ? '<span class="s">' + esc(l[1]) + '</span>' : '') + '</span></button>';
  };
  VIEWS.oefenen = function (p) {
    var sk = skill(p), nf = Object.keys(p.gf || {}).length;
    var INFO = { woorden: 'Kaarten per thema', lezen: 'Teksten met vragen', luisteren: 'Gesprekken en berichten', spreken: 'Antwoorden op tijd', schrijven: 'Zinnen, mails en formulieren', grammatica: 'Regels, en je eigen fouten', knm: 'Leven in Nederland' };
    return '<h1>Oefenen</h1><p class="muted">Kies zelf wat je wilt doen. Alles hier is extra.</p><h2>Rondje over een thema</h2><div class="themas">' + Object.keys(W).map(function (k) { return '<button class="tchip" data-a="rdstart" data-th="' + k + '">' + W[k].icoon + ' ' + W[k].naam + '</button>'; }).join('') + '</div><h2>Per onderdeel</h2><div class="grid">' + SK.map(function (s) { return '<button class="tile" data-a="nav" data-v="' + s[0] + '"><div class="t">' + s[2] + ' ' + s[1] + '</div><div class="s">' + INFO[s[0]] + '</div>' + bar(sk[s[0]]) + '</button>'; }).join('') + '</div>';
  };

  /* ----- woorden ----- */
  VIEWS.woorden = function (p) {
    var due = dueCards(p).length;
    var th = Object.keys(W).map(function (k) { var list = CARDS.filter(function (c) { return c.th === k; }), kn = list.filter(function (c) { var s = p.w[c.k]; return s && s.b >= 3; }).length, seen = list.filter(function (c) { return p.w[c.k]; }).length; return '<button class="tile" data-a="wth" data-th="' + k + '"><div class="t">' + W[k].icoon + ' ' + W[k].naam + '</div><div class="s">' + seen + ' van ' + list.length + ' gezien · ' + kn + ' goed</div>' + bar(pct(kn, list.length)) + '</button>'; }).join('');
    return '<h1>Woorden</h1><p class="muted">Je herhaalt een woord vlak voordat je het zou vergeten: eerst na 1 dag, dan 3, 7, 14 en 30 dagen. Ken je een woord goed, dan moet je het zelf typen.</p>' +
      '<div class="card row"><div style="flex:1"><b>' + due + '</b> woorden om te herhalen · <b>' + Math.max(0, p.nieuw - newToday(p)) + '</b> nieuwe voor vandaag</div><button class="btn" data-a="wstart">Start</button></div><h2>Per thema</h2><div class="grid">' + th + '</div>';
  };
  VIEWS['woorden-sessie'] = function (p) {
    var S = V.sess;
    if (!S.q.length) { return '<h1>Klaar!</h1><div class="card"><p>Je hebt ' + S.n + ' kaarten geoefend, ' + S.ok + ' in één keer goed.</p><div class="row"><button class="btn" data-a="home">Naar vandaag</button><button class="btn ghost" data-a="nav" data-v="woorden">Meer woorden</button></div></div>'; }
    var it = S.q[0], c = it.c, gl = gloss(c, p), left = S.q.length;
    var head = '<div class="row muted small"><span>' + W[c.th].icoon + ' ' + W[c.th].naam + '</span><span class="spacer"></span><span>nog ' + left + '</span><button class="btn ghost" data-a="wstop" style="padding:4px 12px">Stoppen</button></div>';
    if (it.mode === 'typ') {
      var stems = c.bare.split(' ').filter(function (x) { return x.length > 2; }).sort(function (a, b) { return b.length - a.length; }).map(function (x) { return norm(x).slice(0, 5); }), hit = false;
      var blank = c.ex.split(' ').map(function (tok) { var n = norm(tok); if (!hit && stems.some(function (st) { return st && n.indexOf(st) >= 0; })) { hit = true; return '_____' + (/[.,!?]$/.test(tok) ? tok.slice(-1) : ''); } return tok; }).join(' ');
      if (!hit) blank = '';
      if (!hit && !gl) { it.mode = 'kijk'; return VIEWS['woorden-sessie'](p); }
      return head + '<div class="card flash"><div class="muted small">Typ het Nederlandse woord</div>' + (gl ? '<div class="gl">' + gl + '</div>' : '') + '<div class="ex">' + esc(blank) + '</div>' +
        (S.shown ? '<div class="nl" style="margin-top:14px;color:' + (S.lastOk ? 'var(--ok)' : 'var(--bad)') + '">' + esc(c.k) + '</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-a="wnext">Verder</button></div>'
          : '<input type="text" id="typ" autocomplete="off" autocapitalize="off" spellcheck="false" style="max-width:340px;margin:16px auto 0;display:block;text-align:center;font-size:1.2em"><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-a="wcheck">Controleer</button><button class="btn ghost" data-a="wgiveup">Weet ik niet</button></div>') + '</div>';
    }
    return head + '<div class="card flash"><div class="nl">' + esc(c.k) + ' <button class="btn soft" data-a="say" data-t="' + esc(c.k) + '" style="padding:4px 10px;vertical-align:middle" aria-label="Uitspreken">🔊</button></div>' +
      (S.shown ? (gl ? '<div class="gl">' + gl + '</div>' : '') + '<div class="ex">' + esc(c.ex) + '</div><div class="row" style="justify-content:center;margin-top:18px"><button class="btn badb" data-a="wgrade" data-ok="0">Nog niet</button><button class="btn okb" data-a="wgrade" data-ok="1">Wist ik</button></div>'
        : '<p class="muted" style="margin-top:16px">Weet je wat het betekent? Zeg het hardop en draai dan de kaart om.</p><button class="btn" data-a="wshow">Toon betekenis</button>') + '</div>';
  };

  /* ----- lezen ----- */
  VIEWS.lezen = function (p) {
    return '<h1>Lezen</h1><p class="muted">Zoals op het examen: een tekst uit het dagelijks leven met meerkeuzevragen. ' + (LVL === 'a2' ? 'Lees rustig en zoek het antwoord in de tekst.' : 'Op het examen heb je ongeveer 18 minuten per tekst.') + ' Tik op een woord in de tekst om het te horen en de vertaling te zien.</p><div class="grid">' +
      LZ.map(function (t) { var r = p.lz[t.id]; return '<button class="tile" data-a="nav" data-v="lezen-tekst" data-id="' + t.id + '"><span class="tag">' + t.soort + '</span><div class="t" style="margin-top:6px">' + esc(t.titel) + '</div><div class="s">' + (r ? 'beste score ' + r.best + '%' : 'nog niet gedaan') + '</div>' + bar(r ? r.best : 0) + '</button>'; }).join('') + '</div>';
  };
  function wrapWords(txt) {
    return txt.split(/(\s+)/).map(function (tok) { if (/^\s+$/.test(tok)) return tok; var w = tok.replace(/[^A-Za-zÀ-ÿ'’-]/g, '').toLowerCase(); var known = lookup(w) ? ' known' : ''; return '<span class="w' + known + '" data-a="word" data-w="' + esc(w) + '">' + esc(tok) + '</span>'; }).join('');
  }
  function quizHtml(vragen, st, prefix) {
    return vragen.map(function (q, i) {
      var ord = st.ord[i], ans = st.ans[i], chk = st.checked;
      return '<div class="q"><div class="vr">' + (i + 1) + '. ' + esc(q[0]) + '</div>' + ord.map(function (oi) {
        var cls = 'opt'; if (ans === oi) cls += ' sel'; if (chk) { if (oi === q[2]) cls += ' good'; else if (ans === oi) cls += ' wrong'; }
        return '<button class="' + cls + '" data-a="' + prefix + '" data-q="' + i + '" data-o="' + oi + '"' + (chk ? ' disabled' : '') + '>' + esc(q[1][oi]) + '</button>';
      }).join('') + (chk ? '<div class="why">' + (ans === q[2] ? '✓ ' : '✗ ') + esc(q[3]) + '</div>' : '') + '</div>';
    }).join('');
  }
  function newQuiz(vragen) { return { ord: vragen.map(function (q) { return shuffle(q[1].map(function (_, i) { return i; })); }), ans: {}, checked: false, t0: Date.now() }; }
  VIEWS['lezen-tekst'] = function (p) {
    var t = LZ.find(function (x) { return x.id === V.id; }); if (!t) return VIEWS.lezen(p);
    if (!V.qz) V.qz = newQuiz(t.vragen);
    var st = V.qz, nOk = t.vragen.filter(function (q, i) { return st.ans[i] === q[2]; }).length;
    var nw = t.tekst.split(/\s+/).length, target = Math.max(3, Math.round(nw / 35 + t.vragen.length * 1.2));
    return '<div class="row"><button class="btn ghost" data-a="nav" data-v="lezen">← Alle teksten</button><span class="spacer"></span><span class="muted small">doeltijd ' + target + ' min · </span><span class="timer" id="clock">0:00</span></div>' +
      '<div class="card"><span class="tag">' + t.soort + '</span><h2 style="margin-top:8px">' + esc(t.titel) + '</h2><div class="reading">' + wrapWords(t.tekst) + '</div></div>' +
      '<div class="card">' + quizHtml(t.vragen, st, 'lzans') + (st.checked ? '<div class="hint ' + (nOk === t.vragen.length ? 'ok' : '') + '">Je score: ' + nOk + ' van ' + t.vragen.length + ' in ' + Math.max(1, Math.round((st.secs || 0) / 60)) + ' min (doeltijd ' + target + ' min). ' + ((st.secs || 0) / 60 > target * 1.3 ? 'Oefen ook je tempo: lees eerst de vragen, zoek dan gericht in de tekst.' : '') + '</div><div class="row"><button class="btn" data-a="nav" data-v="lezen">Volgende tekst</button><button class="btn ghost" data-a="lzopnieuw">Opnieuw</button></div>' : '<button class="btn" data-a="lzcheck">Nakijken</button>') + '</div>';
  };

  /* ----- luisteren ----- */
  VIEWS.luisteren = function (p) {
    return '<h1>Luisteren</h1><p class="muted">Net als op het examen: eerst lees je de vraag (25 seconden), dan hoor je het fragment <b>één keer</b>. Pas na het nakijken mag je het opnieuw horen en de tekst lezen.</p>' + (synth ? '' : '<div class="hint">Deze browser kan geen tekst voorlezen. Probeer Safari of Chrome.</div>') +
      '<div class="card row"><div style="flex:1">Oefenronde: 4 fragmenten die je nog niet goed kent</div><button class="btn" data-a="lustart">Start</button></div><div class="grid">' +
      LU.map(function (f) { var r = p.lu[f.id]; return '<button class="tile" data-a="luone" data-id="' + f.id + '"><div class="t">' + esc(f.situatie) + '</div><div class="s">' + (r ? 'beste ' + r.best + '%' : 'nog niet gedaan') + '</div>' + bar(r ? r.best : 0) + '</button>'; }).join('') + '</div>';
  };
  VIEWS['luisteren-sessie'] = function (p) {
    var S = V.lu;
    if (S.i >= S.list.length) return '<h1>Klaar</h1><div class="card"><p>Je had ' + S.ok + ' van ' + S.tot + ' vragen goed.</p><div class="row"><button class="btn" data-a="home">Naar vandaag</button><button class="btn ghost" data-a="nav" data-v="luisteren">Luisteren</button></div></div>';
    var f = S.list[S.i];
    if (!S.qz) S.qz = newQuiz(f.vragen); if (!S.phase) S.phase = 'lees';
    var top = '<div class="row muted small"><span>Fragment ' + (S.i + 1) + ' van ' + S.list.length + '</span><span class="spacer"></span><button class="btn ghost" data-a="nav" data-v="luisteren" style="padding:4px 12px">Stoppen</button></div>';
    var body = '<div class="card"><p><b>' + esc(f.situatie) + '</b></p>';
    if (S.phase === 'lees') body += '<p class="muted">Lees de vraag. Het fragment begint over <span class="timer" id="cd">25</span> seconden.</p>' + quizHtml(f.vragen, S.qz, 'x').replace(/data-a="x"/g, 'disabled') + '<button class="btn" data-a="luplay">Ik ben klaar, start het fragment</button>';
    else if (S.phase === 'speel') body += '<p class="big" style="text-align:center">🔊</p><p class="muted" style="text-align:center">Luister goed...</p>' + quizHtml(f.vragen, S.qz, 'luans');
    else body += quizHtml(f.vragen, S.qz, 'luans') + (S.qz.checked ? '<div class="why" style="margin-top:12px"><b>Wat je hoorde:</b><br>' + f.regels.map(function (r) { return esc(r[1]); }).join('<br>') + '</div><div class="row" style="margin-top:12px"><button class="btn" data-a="lunext">Volgende</button><button class="btn ghost" data-a="lureplay">Nog eens horen</button></div>' : '<button class="btn" data-a="lucheck">Nakijken</button>');
    return top + body + '</div>';
  };

  /* ----- spreken ----- */
  VIEWS.spreken = function (p) {
    function list(kind) { return SP[kind].map(function (t, i) { var r = p.sp[spKey(kind, i)]; return '<button class="tile" data-a="sptask" data-k="' + kind + '" data-i="' + i + '"><div class="t">' + esc(t[1]) + '</div><div class="s">' + esc(t[0]) + '</div><div class="s">' + (r ? 'zelf beoordeeld: ' + r.best + '%' : 'nog niet gedaan') + '</div></button>'; }).join(''); }
    return '<h1>Spreken</h1><p class="muted">' + (LVL === 'a2' ? 'Korte opdrachten (20 seconden) en langere opdrachten waarin je iets vertelt (15 seconden voorbereiden, 30 seconden spreken).' : 'Het examen heeft 16 opdrachten: 8 korte (20 seconden spreken) en 8 lange (15 seconden voorbereiden, 30 seconden spreken).') + ' Je antwoord wordt opgenomen. Daarna luister je naar jezelf en vergelijk je met een voorbeeld.</p>' +
      '<div class="card row"><div style="flex:1">Oefenronde: 2 korte en 1 lange opdracht</div><button class="btn" data-a="spstart">Start</button></div>' +
      '<h2>Korte opdrachten</h2><div class="grid">' + list('kort') + '</div><h2>Lange opdrachten</h2><div class="grid">' + list('lang') + '</div>';
  };
  VIEWS['spreken-taak'] = function (p) {
    var S = V.sp, t = SP[S.list[S.i][0]][S.list[S.i][1]], kind = S.list[S.i][0];
    if (!t) return VIEWS.spreken(p);
    var head = '<div class="row muted small"><span>' + (kind === 'kort' ? 'Korte opdracht · 20 sec' : 'Lange opdracht · 15 sec voorbereiden, 30 sec spreken') + (S.list.length > 1 ? ' · ' + (S.i + 1) + ' van ' + S.list.length : '') + '</span><span class="spacer"></span><button class="btn ghost" data-a="nav" data-v="spreken" style="padding:4px 12px">Stoppen</button></div>';
    var b = '<div class="card"><p class="muted">' + esc(t[0]) + '</p><h2 style="margin-top:4px">' + esc(t[1]) + '</h2>';
    if (S.phase === 'klaar') b += '<p>Lees de situatie en de vraag. Druk op start: je hoort de vraag en daarna begint de tijd.</p><button class="btn" data-a="spgo">Start</button>';
    else if (S.phase === 'vraag') b += '<p class="muted">Je hoort de vraag...</p>';
    else if (S.phase === 'prep') b += '<p>Bedenk je antwoord.</p><div class="big timer" id="cd">15</div><button class="btn ghost" data-a="sprec">Ik ben klaar, begin opname</button>';
    else if (S.phase === 'rec') b += '<p><b>Spreek nu.</b> ' + (R && R.mr ? 'Je antwoord wordt opgenomen.' : 'Geen microfoon: spreek toch hardop.') + '</p><div class="vu"><i id="vu"></i></div><div class="big timer" id="cd">' + (kind === 'kort' ? 20 : 30) + '</div>' + (S.sr ? '<p class="small muted" style="margin-bottom:4px">Wat de telefoon hoort:</p><div class="why" id="live" style="min-height:2.4em">...</div>' : '') + '<button class="btn" data-a="spstop" style="margin-top:10px">Klaar met spreken</button>';
    else {
      var fb = S.fb;
      b += '<h3 style="margin-top:14px">Wat je zei</h3><p class="small muted">' + (S.said ? 'Dit heeft de telefoon verstaan. Klopt iets niet? Verbeter het, of dicteer opnieuw met de 🎤 op je toetsenbord.' : (SRC ? 'De telefoon heeft niets verstaan. Dicteer je antwoord met de 🎤 op je toetsenbord, of typ het.' : 'Deze browser kan spraak niet omzetten. Dicteer je antwoord met de 🎤 op je toetsenbord, of typ het.')) + '</p><textarea id="said" style="min-height:90px">' + esc(S.said || '') + '</textarea><div class="row" style="margin-top:8px"><button class="btn soft" data-a="spcheck">Controleer mijn antwoord</button></div>' +
        (fb ? '<div style="margin-top:12px"><div class="row"><b>Automatische controle</b><span class="spacer"></span><span class="tag ' + (fb.score >= 75 ? 'ok' : 'warm') + '">' + fb.score + '%</span></div>' + fb.hints.map(function (x) { return '<div class="hint' + (x[1] ? ' ok' : '') + '">' + esc(x[0]) + '</div>'; }).join('') +
          (fb.used.length ? '<p class="small" style="margin-top:8px">Goede woorden die je gebruikte: <b>' + esc(fb.used.join(', ')) + '</b></p>' : '') + (fb.missed.length ? '<p class="small">Woorden uit het voorbeeld die je ook kunt gebruiken: ' + esc(fb.missed.join(', ')) + '</p>' : '') + '<p class="small muted">Dit is een computercontrole, geen examinator. Uitspraak wordt niet beoordeeld.</p></div>' : '') +
        '<h3 style="margin-top:14px">Luister naar jezelf</h3><div id="mine" class="muted small">' + (S.hasRec ? '' : 'Geen opname.') + '</div>' +
        '<h3 style="margin-top:14px">Voorbeeldantwoord</h3><div class="why" style="font-size:1em">' + esc(t[2]) + '</div><button class="btn soft" data-a="say" data-t="' + esc(t[2]) + '" style="margin-top:8px">🔊 Beluister</button><p class="small muted" style="margin-top:8px">Tip: ' + esc(t[3]) + '</p>' +
        '<h3 style="margin-top:14px">Hoe ging het?</h3>' + ['Ik gaf antwoord op de vraag en paste bij de situatie', 'Ik sprak in hele zinnen', 'Ik gaf een reden of voorbeeld (omdat, want, bijvoorbeeld)', 'Ik was binnen de tijd klaar'].map(function (c, i) { return '<label class="cb"><input type="checkbox" class="spc" data-i="' + i + '"> ' + c + '</label>'; }).join('') +
        '<div class="row" style="margin-top:10px"><button class="btn" data-a="spsave">Opslaan en verder</button><button class="btn ghost" data-a="spagain">Opnieuw proberen</button></div>';
    }
    return head + b + '</div>';
  };

  /* ----- schrijven ----- */
  VIEWS.schrijven = function (p) {
    return '<h1>Schrijven</h1><p class="muted">Op het examen maak je korte zinsopdrachten en schrijf je praktische teksten, zoals een e-mail of een klacht. Schrijf eerst zelf, kijk dan je tekst na met de checklist en vergelijk met het voorbeeld.</p><div class="grid">' +
      SC.map(function (s) { var r = p.sc[s.id]; return '<button class="tile" data-a="nav" data-v="schrijven-taak" data-id="' + s.id + '"><span class="tag ' + (s.type === 'zin' ? '' : 'warm') + '">' + (s.type === 'zin' ? 'Zinnen' : 'Tekst') + '</span><div class="t" style="margin-top:6px">' + esc(s.type === 'zin' ? s.opdracht : s.opdracht.split('. ')[0] + '.') + '</div><div class="s">' + (r ? 'gedaan · ' + r.best + '%' : 'nog niet gedaan') + '</div></button>'; }).join('') + '</div>';
  };
  function writeHints(s, txt) {
    var h = [], words = (txt.match(/\S+/g) || []).length;
    if (words < s.min) h.push(['Je tekst heeft ' + words + ' woorden. Schrijf er minstens ' + s.min + '.', 0]); else h.push(['Lengte is goed: ' + words + ' woorden.', 1]);
    var email = /e-mail|mail|kaartje|bericht|klacht|brief/i.test(s.opdracht);
    if (email) {
      if (!/^\s*(geachte|beste|hoi|hallo|lieve|dag)\b/i.test(txt)) h.push(['Begin met een aanhef, bijvoorbeeld "Geachte heer De Vries," of "Beste Jan,".', 0]);
      if (!/(groet|groeten|hartelijk)/i.test(txt)) h.push(['Sluit af met een groet, bijvoorbeeld "Met vriendelijke groet," en je naam.', 0]);
    }
    var sents = txt.replace(/([.!?])\s+/g, '$1\n').split('\n').filter(function (x) { return x.trim(); });
    var lower = sents.filter(function (x) { return /^[a-zà-ÿ]/.test(x.trim()) && !/^'s/.test(x.trim()); }).length;
    if (lower) h.push([lower + ' zin(nen) beginnen met een kleine letter.', 0]);
    if (/\s[,.!?]/.test(txt)) h.push(['Er staat een spatie vóór een leesteken. Haal die weg.', 0]);
    var long = sents.filter(function (x) { return (x.match(/\S+/g) || []).length > 28; }).length;
    if (long) h.push(['Er is een heel lange zin. Maak er twee zinnen van.', 0]);
    if (!/\b(omdat|want|daarom|maar|als|dus|hoewel|bovendien)\b/i.test(txt)) h.push(['Gebruik verbindingswoorden: omdat, want, daarom, maar, bovendien.', 0]);
    nt2Errors(txt).forEach(function (e) { h.push([e, 0]); });
    if (/\bik\b/.test(txt) === false && /\bIk\b/.test(txt) === false && email) h.push(['Vertel ook iets over jezelf (ik ...).', 0]);
    return h;
  }
  /* ---------- spraak naar tekst (gratis, in de browser van de telefoon) ---------- */
  var SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  function srStart() {
    if (!SRC) return null;
    var o = { base: '', fin: '', im: '', want: true, err: null }, r;
    try { r = new SRC(); } catch (e) { return null; }
    o.r = r; r.lang = 'nl-NL'; r.continuous = true; r.interimResults = true;
    r.onresult = function (e) { var f = '', im = ''; for (var i = 0; i < e.results.length; i++) { if (e.results[i].isFinal) f += e.results[i][0].transcript + ' '; else im += e.results[i][0].transcript + ' '; } o.fin = f; o.im = im; var el = document.getElementById('live'); if (el) el.textContent = srText(o) || '...'; };
    r.onerror = function (ev) { o.err = ev.error; };
    r.onend = function () { o.base = (o.base + ' ' + o.fin).trim(); o.fin = ''; o.ended = true; if (o.want && !o.err) { try { o.ended = false; r.start(); } catch (e) { } } };
    try { r.start(); } catch (e) { return null; }
    return o;
  }
  function srText(o) { return o ? (o.base + ' ' + o.fin + ' ' + o.im).replace(/\s+/g, ' ').trim() : ''; }
  function srStop(o) { if (!o) return; o.want = false; try { o.r.stop(); } catch (e) { } }
  var STOP = ' de het een en of maar want dus dan ook nog niet geen wel heel veel erg mijn jouw zijn haar onze hun deze dat die dit wat wie waar hoe als omdat voor van met naar over door uit bij aan tot ik je jij hij zij ze we wij u het er hier daar is ben bent zijn was waren heb hebt heeft hebben kan kun kunt kunnen wil wilt willen moet moeten zou zouden graag even gewoon '.split(' ');
  function keyWords(txt) { var seen = {}, out = []; (txt.toLowerCase().match(/[a-zà-ÿ]+/g) || []).forEach(function (w) { if (w.length < 5 || STOP.indexOf(w) >= 0) return; var k = w.slice(0, 5); if (!seen[k]) { seen[k] = 1; out.push(w); } }); return out; }
  function speakCheck(text, t, kind, secs) {
    var words = (text.match(/\S+/g) || []).length, a2 = LVL === 'a2';
    var minW = a2 ? (kind === 'kort' ? 5 : 18) : (kind === 'kort' ? 10 : 35);
    var low = ' ' + text.toLowerCase() + ' ', h = [], pts = 0;
    if (!words) return { score: 0, hints: [['Er is geen antwoord herkend. Dicteer of typ wat je zei, en controleer opnieuw.', 0]], used: [], missed: [] };
    if (words < minW) h.push(['Je antwoord heeft ' + words + ' woorden. Op ' + lvlName() + ' verwacht de examinator er ongeveer ' + minW + ' of meer. Vertel meer: een reden, een voorbeeld.', 0]);
    else h.push(['Lengte is goed: ' + words + ' woorden.', 1]);
    pts += Math.min(1, words / minW) * 35;
    var conn = /\b(omdat|want|daarom|maar|dus|bijvoorbeeld|bovendien|eerst|daarna|dan|ten eerste|ten tweede|toch|hoewel|als)\b/.test(low);
    if (kind === 'lang' || !a2) { if (conn) { h.push(['Je gebruikt verbindingswoorden. Goed!', 1]); pts += 15; } else h.push(['Gebruik verbindingswoorden: omdat, want, daarom, bijvoorbeeld, eerst, daarna.', 0]); } else pts += 15;
    var qk = keyWords(t[1] + ' ' + t[0]), rel = qk.some(function (k) { return low.indexOf(k.slice(0, 4)) >= 0; });
    if (rel) pts += 10; else h.push(['Ga je echt in op de vraag? Je gebruikt geen woorden uit de vraag of de situatie.', 0]);
    var mk = keyWords(t[2]), used = [], missed = [];
    mk.forEach(function (k) { (low.indexOf(k.slice(0, 5)) >= 0 ? used : missed).push(k); });
    var cov = mk.length ? used.length / mk.length : 1; pts += Math.min(1, cov * 2) * 25;
    if (!rel && used.length >= 2) { rel = true; pts += 10; h = h.filter(function (x) { return x[0].indexOf('Ga je echt in op de vraag') < 0; }); }
    var errs = nt2Errors(text, true); errs.forEach(function (e) { h.push([e, 0]); }); pts += Math.max(0, 15 - errs.length * 5);
    if (secs > 3) { var wpm = Math.round(words / (secs / 60)); if (wpm < 60 && words >= 3) h.push(['Je sprak ongeveer ' + wpm + ' woorden per minuut. Probeer vloeiender te spreken: oefen het antwoord nog een keer hardop.', 0]); else h.push(['Tempo: ongeveer ' + wpm + ' woorden per minuut.', 1]); }
    pts = pts * (0.5 + 0.5 * Math.min(1, words / minW));
    return { score: Math.round(Math.min(100, pts)), hints: h, used: used, missed: missed.slice(0, 6) };
  }
  /* veelgemaakte NT2-fouten: d/t, werkwoord in de bijzin, de/het */
  function nt2Errors(txt, speech) {
    var out = [], t = ' ' + txt.replace(/\s+/g, ' ') + ' ', m;
    var dt = [[/\b(hij|zij|ze|het|u|men|dat|die|er)\s+word\b/gi, 'wordt'], [/\b(ik)\s+wordt\b/gi, 'word'], [/\bwordt\s+(je|jij)\b/gi, 'word'], [/\b(jij|je)\s+word\b/gi, 'wordt'],
      [/\b(hij|zij|ze|het)\s+heb\b/gi, 'heeft'], [/\b(ik)\s+heeft\b/gi, 'heb'], [/\b(ik)\s+(vindt|houdt|wordt|antwoordt)\b/gi, null]];
    if (!speech) dt.forEach(function (r) { while ((m = r[0].exec(t))) out.push('d/t of werkwoordsvorm: "' + m[0].trim() + '"' + (r[1] ? ' → gebruik "' + r[1] + '"' : ' → bij "ik" geen t: ik vind, ik houd, ik word') + '.'); });
    var sub = /\b(omdat|dat|als|hoewel|terwijl|wanneer|zodat|nadat|voordat|toen)\s+(ik|je|jij|hij|zij|ze|we|wij|u|het|er)\s+(ben|bent|is|zijn|heb|hebt|heeft|hebben|ga|gaat|gaan|kan|kun|kunt|kunnen|wil|wilt|willen|moet|moeten|mag|mogen|werk|werkt|werken|woon|woont|wonen|was|waren|had|hadden|word|wordt|worden|kom|komt|komen|zal|zou)\s+\w/gi;
    while ((m = sub.exec(t))) out.push('Woordvolgorde: na "' + m[1].toLowerCase() + '" komt het werkwoord achteraan. Niet "' + m[1] + ' ' + m[2] + ' ' + m[3] + ' ...", maar "' + m[1] + ' ' + m[2] + ' ... ' + m[3] + '".');
    var words = t.toLowerCase().match(/\b(de|het)\s+[a-zà-ÿ]+/g) || [];
    words.forEach(function (w) { var parts = w.split(' '), c = LEX[parts[1]]; if (!c || / /.test(c.bare) || c.bare.toLowerCase() !== parts[1]) return; var art = (c.k.match(/^(de|het)\s/) || [])[1]; if (art && art !== parts[0]) out.push('Lidwoord: "' + w + '" moet zijn "' + art + ' ' + parts[1] + '".'); });
    return out.filter(function (x, i) { return out.indexOf(x) === i; }).slice(0, 8);
  }
  VIEWS['schrijven-taak'] = function (p) {
    var s = SC.find(function (x) { return x.id === V.id; }); if (!s) return VIEWS.schrijven(p);
    var prev = p.sc[s.id], head = '<div class="row"><button class="btn ghost" data-a="nav" data-v="schrijven">← Alle opdrachten</button><span class="spacer"></span><span class="timer" id="clock">0:00</span></div>';
    if (s.type === 'zin') {
      var ans = V.zin || (V.zin = (prev && prev.text && Array.isArray(prev.text)) ? prev.text.slice() : s.items.map(function () { return ''; }));
      return head + '<div class="card"><h2>' + esc(s.opdracht) + '</h2>' + s.items.map(function (it, i) {
        return '<div class="q"><div class="vr">' + esc(it[0]) + '</div><input type="text" class="zin" data-i="' + i + '" value="' + esc(ans[i]) + '" autocomplete="off">' + (V.done ? '<div class="why">Voorbeeld: ' + esc(it[1]) + '</div>' : '') + '</div>';
      }).join('') + (V.done ? '<p class="small muted">Vergelijk: staat het werkwoord op de goede plek? Is je zin compleet, met een punt aan het eind?</p><div class="row"><button class="btn" data-a="nav" data-v="schrijven">Klaar</button></div>' : '<button class="btn" data-a="zincheck">Laat voorbeelden zien</button>') + '</div>';
    }
    var txt = V.txt != null ? V.txt : (prev && typeof prev.text === 'string' ? prev.text : '');
    V.txt = txt;
    var out = head + '<div class="card"><h2>Opdracht</h2><p>' + esc(s.opdracht) + '</p><p class="small muted">Minstens ' + s.min + ' woorden.</p><textarea id="tekst" spellcheck="false" placeholder="Schrijf hier je tekst...">' + esc(txt) + '</textarea><div class="row small muted"><span id="wc">' + ((txt.match(/\S+/g) || []).length) + ' woorden</span></div>';
    if (!V.done) return out + '<div class="row" style="margin-top:10px"><button class="btn" data-a="sccheck">Klaar, nakijken</button></div></div>';
    var hints = writeHints(s, txt);
    return out + '</div><div class="card"><h3>Automatische tips</h3>' + hints.map(function (h) { return '<div class="hint' + (h[1] ? ' ok' : '') + '">' + esc(h[0]) + '</div>'; }).join('') +
      '<h3 style="margin-top:16px">Checklist: wat staat er in jouw tekst?</h3>' + s.check.map(function (c, i) { return '<label class="cb"><input type="checkbox" class="scc" data-i="' + i + '"> ' + esc(c) + '</label>'; }).join('') +
      '<h3 style="margin-top:16px">Voorbeeldtekst</h3><div class="reading why" style="font-size:1em">' + esc(s.model) + '</div><div class="row" style="margin-top:12px"><button class="btn" data-a="scsave">Opslaan</button><button class="btn ghost" data-a="scedit">Verder schrijven</button></div></div>';
  };

  /* ----- grammatica ----- */
  function grMissList(p) { var out = []; Object.keys(p.gf || {}).forEach(function (key) { var i = key.indexOf('|'), gid = key.slice(0, i), q = key.slice(i + 1), g = GR.find(function (x) { return x.id === gid; }); if (!g) return; var k = g.kies.find(function (x) { return x[0] === q; }); if (k) out.push({ t: 'kies', gid: gid, it: k, ord: shuffle(k[1].map(function (_, j) { return j; })) }); var z = g.zin.find(function (x) { return x[0] === q; }); if (z) out.push({ t: 'zin', gid: gid, it: z, tiles: shuffle(z[0].split(' / ')), pick: [] }); }); return shuffle(out); }
  VIEWS['grammatica-fouten'] = function (p) {
    if (!V.ex) { V.ex = grMissList(p); V.i = 0; V.ok = 0; }
    if (!V.ex.length) return '<h1>Geen fouten</h1><div class="card"><p>Je hebt geen grammaticafouten om te herhalen.</p><button class="btn" data-a="nav" data-v="grammatica">Terug</button></div>';
    if (V.i >= V.ex.length) return '<h1>Klaar</h1><div class="card"><p>' + V.ok + ' van ' + V.ex.length + ' nu goed. Wat goed was, is van je foutenlijst gehaald.</p><button class="btn" data-a="nav" data-v="grammatica">Terug</button></div>';
    var e = V.ex[V.i], g = GR.find(function (x) { return x.id === e.gid; });
    return '<div class="row"><button class="btn ghost" data-a="nav" data-v="grammatica">← Grammatica</button><span class="spacer"></span><span class="muted small">' + (V.i + 1) + ' van ' + V.ex.length + '</span></div><div class="card"><div class="muted small">' + esc(g.naam) + '</div>' + exHtml(e) + '</div>';
  };
  VIEWS.grammatica = function (p) {
    var nf = Object.keys(p.gf || {}).filter(function (k) { var gid = k.split('|')[0]; return GR.some(function (g) { return g.id === gid; }); }).length;
    return '<h1>Grammatica</h1>' + (nf ? '<div class="card row"><div style="flex:1"><b>' + nf + '</b> oefeningen die je eerder fout had</div><button class="btn" data-a="nav" data-v="grammatica-fouten">Fouten herhalen</button></div>' : '') + '<p class="muted">De regels die je op ' + lvlName() + ' nodig hebt, met korte oefeningen.</p><div class="grid">' +
      GR.map(function (g) { var r = p.gr[g.id]; return '<button class="tile" data-a="nav" data-v="grammatica-topic" data-id="' + g.id + '"><div class="t">' + esc(g.naam) + '</div><div class="s">' + (r ? 'beste ' + r.best + '%' : 'nog niet gedaan') + '</div>' + bar(r ? r.best : 0) + '</button>'; }).join('') + '</div>';
  };
  VIEWS['grammatica-topic'] = function (p) {
    var g = GR.find(function (x) { return x.id === V.id; }); if (!g) return VIEWS.grammatica(p);
    if (!V.ex) { V.ex = shuffle(g.kies.map(function (k) { return { t: 'kies', gid: g.id, it: k, ord: shuffle(k[1].map(function (_, i) { return i; })) }; })).concat(g.zin.map(function (z) { return { t: 'zin', gid: g.id, it: z, tiles: shuffle(z[0].split(' / ')), pick: [] }; })); V.i = -1; V.ok = 0; }
    var hl = p.hulp === 'he' ? '<p class="rtl small muted">' + esc(g.he) + '</p>' : p.hulp === 'en' ? '<p class="small muted">' + esc(g.en) + '</p>' : '';
    var head = '<div class="row"><button class="btn ghost" data-a="nav" data-v="grammatica">← Grammatica</button></div><div class="card"><h2>' + esc(g.naam) + '</h2><p>' + esc(g.uitleg) + '</p>' + hl + '<div class="why" style="font-size:1em">' + esc(g.voorbeeld) + '</div>' + (V.i < 0 ? '<button class="btn" data-a="grgo" style="margin-top:12px">Oefenen (' + V.ex.length + ')</button>' : '') + '</div>';
    if (V.i < 0) return head;
    if (V.i >= V.ex.length) return head + '<div class="card"><p>Score: ' + V.ok + ' van ' + V.ex.length + '.</p><div class="row"><button class="btn" data-a="nav" data-v="grammatica">Ander onderwerp</button><button class="btn ghost" data-a="nav" data-v="grammatica-topic" data-id="' + g.id + '">Opnieuw</button></div></div>';
    var e = V.ex[V.i], body = '<div class="card"><div class="muted small">Oefening ' + (V.i + 1) + ' van ' + V.ex.length + '</div>' + exHtml(e);
    return head + body + '</div>';
  };
  function exHtml(e) {
    var body = '';
    if (e.t === 'kies') {
      body += '<div class="q"><div class="vr" style="font-size:1.15em">' + esc(e.it[0]) + '</div>' + e.ord.map(function (oi) { var cls = 'opt'; if (e.ans != null) { if (oi === e.it[2]) cls += ' good'; else if (oi === e.ans) cls += ' wrong'; } return '<button class="' + cls + '" data-a="grkies" data-o="' + oi + '"' + (e.ans != null ? ' disabled' : '') + '>' + esc(e.it[1][oi]) + '</button>'; }).join('') + '</div>';
    } else {
      body += '<div class="vr">Zet de woorden in de goede volgorde.</div><div class="answer">' + e.pick.map(function (ti, j) { return '<button class="wt" data-a="grun" data-j="' + j + '"' + (e.done ? ' disabled' : '') + '>' + esc(e.tiles[ti]) + '</button>'; }).join('') + '</div><div class="tiles">' + e.tiles.map(function (w, ti) { return '<button class="wt' + (e.pick.indexOf(ti) >= 0 ? ' used' : '') + '" data-a="grpick" data-t="' + ti + '"' + (e.done ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>' +
        (e.done ? '<div class="hint ' + (e.good ? 'ok' : '') + '">' + (e.good ? 'Goed!' : 'Het goede antwoord: ' + esc(e.it[1])) + '</div>' : '<button class="btn" data-a="grzin"' + (e.pick.length === e.tiles.length ? '' : ' disabled') + '>Controleer</button>');
    }
    if (e.ans != null || e.done) body += '<div class="row" style="margin-top:12px"><button class="btn" data-a="grnext">Verder</button></div>';
    return body;
  }

  /* ----- KNM ----- */
  VIEWS.knm = function (p) {
    var th = {}; KN.forEach(function (q, i) { var t = th[q[4]] || (th[q[4]] = { n: 0, ok: 0 }); t.n++; if (p.knm[kk(i)] && p.knm[kk(i)].last) t.ok++; });
    return '<h1>KNM: Kennis van de Nederlandse Maatschappij</h1><p class="muted">Op het examen krijg je meerkeuzevragen over werk, zorg, wonen, onderwijs, instanties en geschiedenis. Hier oefen je met korte rondes; vragen die je fout had, komen vaker terug.</p>' +
      '<div class="card row"><div style="flex:1">Ronde van 8 vragen</div><button class="btn" data-a="knmstart">Start</button></div><div class="card"><div class="stat">' + Object.keys(th).map(function (k) { return '<div>' + esc(k) + bar(pct(th[k].ok, th[k].n)) + '</div><div class="muted small">' + th[k].ok + '/' + th[k].n + '</div>'; }).join('') + '</div></div>';
  };
  VIEWS['knm-quiz'] = function (p) {
    var S = V.kq;
    if (S.i >= S.list.length) return '<h1>Klaar</h1><div class="card"><p>Je had ' + S.ok + ' van ' + S.list.length + ' goed.</p><div class="row"><button class="btn" data-a="home">Naar vandaag</button><button class="btn ghost" data-a="knmstart">Nog een ronde</button></div></div>';
    var qi = S.list[S.i], q = KN[qi];
    return '<div class="row muted small"><span>Vraag ' + (S.i + 1) + ' van ' + S.list.length + ' · ' + esc(q[4]) + '</span><span class="spacer"></span><button class="btn ghost" data-a="nav" data-v="knm" style="padding:4px 12px">Stoppen</button></div><div class="card"><div class="q"><div class="vr" style="font-size:1.1em">' + esc(q[0]) + '</div>' +
      S.ord.map(function (oi) { var cls = 'opt'; if (S.ans != null) { if (oi === q[2]) cls += ' good'; else if (oi === S.ans) cls += ' wrong'; } return '<button class="' + cls + '" data-a="knmans" data-o="' + oi + '"' + (S.ans != null ? ' disabled' : '') + '>' + esc(q[1][oi]) + '</button>'; }).join('') +
      (S.ans != null ? '<div class="why">' + esc(q[3]) + '</div><div class="row" style="margin-top:12px"><button class="btn" data-a="knmnext">Verder</button></div>' : '') + '</div></div>';
  };

  /* ----- voortgang ----- */
  VIEWS.voortgang = function (p) {
    var sk = skill(p), tot = 0; Object.keys(p.days).forEach(function (k) { tot += p.days[k] | 0; });
    var bars = '', labs = '', mx = 1, dd = [];
    for (var i = 13; i >= 0; i--) { var s = p.days[day(-i)] | 0; dd.push([day(-i), s]); mx = Math.max(mx, s); }
    dd.forEach(function (d) { bars += '<div class="' + (d[1] ? '' : 'z') + '" style="height:' + Math.max(3, Math.round(86 * d[1] / mx)) + 'px" title="' + d[0] + ': ' + mins(d[1]) + ' min"></div>'; labs += '<span>' + +d[0].slice(8) + '</span>'; });
    var weak = SK.filter(function (s) { return s[0] !== 'woorden'; }).sort(function (a, b) { return sk[a[0]] - sk[b[0]]; })[0];
    var wr = Object.keys(p.sc).filter(function (k) { return typeof p.sc[k].text === 'string'; }).map(function (k) { var s = SC.find(function (x) { return x.id === k; }); return s ? '<details class="card"><summary><b>' + esc(s.opdracht.split('. ')[0]) + '</b> <span class="muted small">' + esc(p.sc[k].d || '') + '</span></summary><div class="reading" style="margin-top:10px">' + esc(p.sc[k].text) + '</div></details>' : ''; }).join('');
    return '<h1>Voortgang</h1><div class="kpi"><div><b>' + mins(tot) + '</b><span class="muted small">minuten in totaal</span></div><div><b>' + streak(p) + '</b><span class="muted small">dagen op rij</span></div><div><b>' + Object.keys(p.w).length + '</b><span class="muted small">woorden gezien</span></div><div><b>' + Object.keys(p.days).filter(function (k) { return p.days[k] >= 300; }).length + '</b><span class="muted small">oefendagen</span></div></div>' +
      '<div class="card"><h3>Minuten per dag (laatste 2 weken)</h3><div class="days">' + bars + '</div><div class="dlab">' + labs + '</div></div>' +
      '<div class="card"><h3>Per vaardigheid</h3><div class="stat">' + SK.map(function (s) { return '<div>' + s[2] + ' ' + s[1] + bar(sk[s[0]]) + '</div><div class="muted small">' + sk[s[0]] + '%</div>'; }).join('') + '</div>' + (weak ? '<p class="small" style="margin-top:12px">Meeste winst te halen bij: <b>' + weak[1] + '</b>.</p>' : '') + '</div>' +
      (wr ? '<h2>Jouw teksten</h2>' + wr : '');
  };

  /* ----- instellingen ----- */
  VIEWS.instellingen = function (p) {
    var code = SY ? SY.code(p) : '';
    return '<h1>Instellingen</h1><div class="card"><label>Naam<input type="text" id="s-naam" value="' + esc(p.naam) + '" maxlength="30"></label>' +
      '<p style="margin-top:12px">Niveau</p><select id="s-niveau"><option value="a2"' + (LVL === 'a2' ? ' selected' : '') + '>A2 (beginner)</option><option value="b1"' + (LVL === 'b1' ? ' selected' : '') + '>B1 (na A2)</option></select>' +
      '<p style="margin-top:12px">Vertaalhulp</p><select id="s-hulp">' + [['en', 'English'], ['he', 'עברית'], ['', 'Geen, alleen Nederlands']].map(function (h) { return '<option value="' + h[0] + '"' + (p.hulp === h[0] ? ' selected' : '') + '>' + h[1] + '</option>'; }).join('') + '</select>' +
      '<p style="margin-top:12px">Mijn doel per dag</p><select id="s-doelr">' + [[1, '1 rondje (5 minuten)'], [2, '2 rondjes (10 minuten)'], [3, '3 rondjes (15 minuten)']].map(function (x) { return '<option value="' + x[0] + '"' + ((p.doelr || 1) === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
      '<p style="margin-top:12px">Nieuwe woorden per dag</p><select id="s-nieuw">' + [5, 8, 12, 15, 20].map(function (n) { return '<option' + (p.nieuw === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      '<p style="margin-top:12px">Spreektempo van de stem</p><select id="s-rate">' + [[.8, 'Langzaam'], [.95, 'Normaal'], [1.1, 'Snel (zoals op het examen)']].map(function (r) { return '<option value="' + r[0] + '"' + (Math.abs(p.rate - r[0]) < .01 ? ' selected' : '') + '>' + r[1] + '</option>'; }).join('') + '</select>' +
      '<div class="row" style="margin-top:14px"><button class="btn" data-a="ssave">Opslaan</button><button class="btn soft" data-a="say" data-t="Goedemorgen. Dit is de stem die je hoort bij het luisteren.">🔊 Test stem</button></div></div>' +
      '<div class="card"><h3>Op een ander apparaat oefenen</h3><p>Jouw code: <b style="letter-spacing:.08em;font-size:1.2em">' + esc(code) + '</b></p><p class="small muted">Open TaalThuis op je telefoon of laptop, kies "Ik oefen al op een ander apparaat" en typ deze code. Je voortgang wordt online bewaard onder deze code. Deel de code niet met anderen.</p></div>' +
      '<div class="card"><h3>Profielen</h3><div class="row"><button class="btn ghost" data-a="wissel">Ander profiel / nieuw profiel</button><button class="btn ghost" data-a="nav" data-v="code">Code invoeren</button><button class="btn ghost" data-a="wisv">Profiel weghalen</button></div>' + (V.wis ? '<div class="wiskeus"><p><b>' + esc(p.naam) + ' weghalen?</b></p><button class="btn ghost" data-a="wis" data-v="hier">Alleen van dit apparaat</button><small>De online kopie blijft. Met de code <b>' + esc(code) + '</b> haal je alles later weer op.</small><button class="btn badb" data-a="wis" data-v="overal">Overal wissen</button><small>Ook online en op andere apparaten. Dit kan niet terug.</small><button class="btn ghost" data-a="wisv">Nee, toch houden</button></div>' : '') + '</div>';
  };

  /* ---------- opname ---------- */
  var R = null, dbp = null;
  function db() { if (dbp) return dbp; dbp = new Promise(function (res, rej) { try { var r = indexedDB.open('taalthuis-audio', 1); r.onupgradeneeded = function () { r.result.createObjectStore('rec'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } }); return dbp; }
  function putRec(id, blob) { return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('rec', 'readwrite'); tx.objectStore('rec').put(blob, id); tx.oncomplete = res; tx.onerror = res; }); }).catch(function () { }); }
  function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }
  var stream = null;
  function getStream() { if (stream) return Promise.resolve(stream); if (!canRecord()) return Promise.resolve(null); return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) { stream = s; return s; }).catch(function () { toast('Geen toegang tot de microfoon. Je kunt toch hardop oefenen.'); return null; }); }
  function recStart(onDone) {
    return getStream().then(function (s) {
      R = { chunks: [], done: onDone };
      if (s) {
        try { R.mr = new MediaRecorder(s); R.mr.ondataavailable = function (e) { if (e.data && e.data.size) R.chunks.push(e.data); }; R.mr.onstop = function () { var b = R && R.chunks.length ? new Blob(R.chunks, { type: R.mr.mimeType || 'audio/webm' }) : null; var cb = R && R.done; R = null; if (cb) cb(b); }; R.mr.start(500); } catch (e) { R.mr = null; }
        try { var AC = window.AudioContext || window.webkitAudioContext; R.ac = new AC(); var src = R.ac.createMediaStreamSource(s), an = R.ac.createAnalyser(); an.fftSize = 1024; src.connect(an); var buf = new Uint8Array(an.fftSize); R.vu = setInterval(function () { an.getByteTimeDomainData(buf); var q = 0; for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; q += v * v; } var el = document.getElementById('vu'); if (el) el.style.width = Math.min(100, Math.round(Math.sqrt(q / buf.length) * 600)) + '%'; }, 100); } catch (e) { }
      }
    });
  }
  function recStop() { if (!R) return; clearInterval(R.vu); try { R.ac && R.ac.close(); } catch (e) { } if (R.mr && R.mr.state !== 'inactive') R.mr.stop(); else { var cb = R.done; R = null; if (cb) cb(null); } }
  function recAbort() { if (!R) return; clearInterval(R.vu); try { R.ac && R.ac.close(); } catch (e) { } R.done = null; try { if (R.mr && R.mr.state !== 'inactive') R.mr.stop(); } catch (e) { } R = null; }

  /* ---------- spreken: verloop ---------- */
  function countdown(sec, onEnd) { var left = sec; var el = function () { return document.getElementById('cd'); }; if (el()) el().textContent = left; every(function () { left--; if (el()) el().textContent = Math.max(0, left); if (left <= 0) { clearTimers(); onEnd(); } }, 1000); }
  function spPhase(ph) {
    var S = V.sp, kind = S.list[S.i][0], t = SP[kind][S.list[S.i][1]];
    S.phase = ph; clearTimers();
    if (ph === 'vraag') { render(); speakLines([['o', t[1]]], function () { if (V.sp === S && S.phase === 'vraag') spPhase(kind === 'kort' ? 'rec' : 'prep'); }); if (!synth) later(function () { spPhase(kind === 'kort' ? 'rec' : 'prep'); }, 800); return; }
    if (ph === 'prep') { render(); countdown(15, function () { spPhase('rec'); }); return; }
    if (ph === 'rec') {
      S.said = ''; S.fb = null; S.t0 = Date.now();
      recStart(function (blob) { S.blob = blob; S.hasRec = !!blob; S.dur = (Date.now() - S.t0) / 1000; if (blob) putRec('sp-' + spKey(kind, S.list[S.i][1]), blob); srStop(S.sr); setTimeout(function () { S.said = srText(S.sr); S.srErr = S.sr ? S.sr.err : 'none'; if (S.said) S.fb = speakCheck(S.said, t, kind, S.dur); spPhase('na'); }, 900); }).then(function () { S.sr = srStart(); render(); countdown(kind === 'kort' ? 20 : 30, function () { recStop(); }); });
      return;
    }
    if (ph === 'na') { V.after = function () { var m = document.getElementById('mine'); if (m && S.blob) { var a = document.createElement('audio'); a.controls = true; a.src = URL.createObjectURL(S.blob); a.style.width = '100%'; m.appendChild(a); } }; render(); }
  }

  /* ---------- luisteren: verloop ---------- */
  function luPhase(ph) {
    var S = V.lu, f = S.list[S.i]; S.phase = ph; clearTimers();
    if (ph === 'lees') { S.qz = newQuiz(f.vragen); render(); countdown(25, function () { luPhase('speel'); }); }
    else if (ph === 'speel') { render(); speakLines(f.regels, function () { if (V.lu === S && S.phase === 'speel') luPhase('antwoord'); }); if (!synth) later(function () { luPhase('antwoord'); }, 500); }
    else render();
  }

  /* ---------- acties ---------- */
  var A = {};
  A.nav = function (el) { var v = el.dataset.v, x = {}; if (el.dataset.id) x.id = el.dataset.id; go(v, x); };
  A.home = function () { go(P() ? 'home' : 'start'); };
  A.kies = function (el) { store.active = el.dataset.id; saveLocal(); go('home'); };
  A.maak = function () {
    var n = ($('#naam').value || '').trim(); if (!n) { toast('Vul je naam in.'); $('#naam').focus(); return; }
    var p = fresh(n); var h = document.querySelector('input[name=hulp]:checked'); p.hulp = h ? h.value : 'en'; p.doel = $('#doel').value; p.niveau = $('#niveau').value;
    store.players.push(p); store.active = p.id; save(); go('home'); toast('Welkom, ' + n + '!');
  };
  A.link = function () {
    if (!SY) { toast('Synchroniseren werkt niet in deze browser.'); return; }
    SY.link($('#code').value, null).then(function (np) { if (!np) { toast('Code niet gevonden.'); return; } store.active = np.id; saveLocal(); go('home'); toast('Gelukt: je voortgang is opgehaald.'); }).catch(function (e) { toast((e && e.message) || 'Dat lukte niet.'); });
  };
  A.wisv = function () { V.wis = !V.wis; render(); };
  A.wis = function (el) {
    var p = P(), id = p.id, naam = p.naam; function weg(t) { store.players = store.players.filter(function (x) { return x.id !== id; }); if (SY) SY.forget(id); store.active = null; saveLocal(); go('start'); toast(naam + t); }
    if (el.dataset.v === 'hier') { weg(' is van dit apparaat gehaald.'); return; }
    el.disabled = true; el.textContent = 'Bezig met wissen...'; (SY ? SY.wipe(id) : Promise.resolve()).then(function () { weg(' is overal gewist.'); }, function () { render(); toast('Wissen lukte niet. Er is niets weggehaald. Probeer het opnieuw met internet.'); });
  };
  A.wissel = function () { store.active = null; saveLocal(); go('start'); };
  A.ssave = function () { var p = P(); p.naam = ($('#s-naam').value || p.naam).trim().slice(0, 30); p.hulp = $('#s-hulp').value; p.nieuw = +$('#s-nieuw').value; p.doelr = +$('#s-doelr').value; p.rate = +$('#s-rate').value; p.niveau = $('#s-niveau').value; save(); toast('Opgeslagen'); render(); };
  A.say = function (el) { speak(el.dataset.t); };
  A.word = function (el) {
    var w = el.dataset.w; if (!w) return; speak(w); var c = lookup(w), p = P();
    if (c) toast(c.k + (p.hulp ? ' · ' + (p.hulp === 'he' ? c.he : c.en) : ''), 3500);
  };
  A.plan = function (el) {
    var p = P(), it = plan(p).items[+el.dataset.i]; V.fromPlan = true;
    if (it.k === 'woorden') return A.wstart();
    if (it.k === 'lezen') return go('lezen-tekst', { id: it.id });
    if (it.k === 'luisteren') return A.lustart();
    if (it.k === 'spreken') return A.spstart();
    if (it.k === 'schrijven') return go('schrijven-taak', { id: it.id });
    if (it.k === 'grammatica') return go('grammatica-topic', { id: it.id });
    if (it.k === 'knm') return A.knmstart();
  };
  /* woorden */
  A.wstart = function (el, th) { var p = P(), q = wordQueue(p, th); if (!q.length) { toast('Voor nu ben je klaar met deze woorden. Morgen komen ze terug.'); return; } go('woorden-sessie', { sess: { q: q, n: 0, ok: 0, th: th || null, seen: {} } }); };
  A.wth = function (el) { A.wstart(null, el.dataset.th); };
  A.wshow = function () { V.sess.shown = true; render(); var c = V.sess.q[0].c; speak(c.ex); };
  A.wgrade = function (el) { var S = V.sess, it = S.q.shift(), ok = el.dataset.ok === '1', p = P(); S.n++; if (!S.seen[it.c.k]) { grade(p, it.c, ok); if (ok) S.ok++; S.seen[it.c.k] = 1; } if (!ok) S.q.splice(Math.min(S.q.length, 3), 0, { c: it.c, mode: 'kijk' }); S.shown = false; if (!S.q.length) wordsDone(); save(); render(); };
  function checkTyped(c, v) { var a = norm(v), b = norm(c.k), bb = norm(c.bare); return a === b || a === bb || a === norm(c.bare.split(' ')[0]) && c.bare.split(' ').length === 1; }
  A.wcheck = function () { var S = V.sess, it = S.q[0], v = $('#typ').value; S.lastOk = checkTyped(it.c, v); S.shown = true; speak(it.c.k); render(); };
  A.wgiveup = function () { var S = V.sess; S.lastOk = false; S.shown = true; speak(S.q[0].c.k); render(); };
  A.wnext = function () { var S = V.sess, it = S.q.shift(), p = P(); S.n++; if (!S.seen[it.c.k]) { grade(p, it.c, S.lastOk); if (S.lastOk) S.ok++; S.seen[it.c.k] = 1; } if (!S.lastOk) S.q.splice(Math.min(S.q.length, 3), 0, { c: it.c, mode: 'kijk' }); S.shown = false; if (!S.q.length) wordsDone(); save(); render(); };
  A.wstop = function () { go('woorden'); };
  function wordsDone() { var p = P(); if (!V.sess.th) markPlan('woorden', 'dag'); p.sessions++; }
  /* lezen */
  A.lzans = function (el) { V.qz.ans[+el.dataset.q] = +el.dataset.o; render(); };
  A.lzcheck = function () {
    var t = LZ.find(function (x) { return x.id === V.id; }), st = V.qz;
    if (Object.keys(st.ans).length < t.vragen.length) { toast('Beantwoord eerst alle vragen.'); return; }
    st.checked = true; st.secs = (Date.now() - st.t0) / 1000; clearTimers();
    var ok = t.vragen.filter(function (q, i) { return st.ans[i] === q[2]; }).length; rec(P().lz, t.id, pct(ok, t.vragen.length)); markPlan('lezen', t.id); P().sessions++; save(); render();
  };
  A.lzopnieuw = function () { go('lezen-tekst', { id: V.id }); };
  /* luisteren */
  function luList(n) { var p = P(); return LU.slice().sort(function (a, b) { var ra = p.lu[a.id], rb = p.lu[b.id]; return ((ra ? ra.best + ra.n * 10 : -1) - (rb ? rb.best + rb.n * 10 : -1)) || Math.random() - .5; }).slice(0, n); }
  A.lustart = function () { go('luisteren-sessie', { lu: { list: luList(2), i: 0, ok: 0, tot: 0, plan: true } }); luPhase('lees'); };
  A.luone = function (el) { go('luisteren-sessie', { lu: { list: [LU.find(function (x) { return x.id === el.dataset.id; })], i: 0, ok: 0, tot: 0 } }); luPhase('lees'); };
  A.luplay = function () { luPhase('speel'); };
  A.luans = function (el) { if (V.lu.phase === 'lees') return; V.lu.qz.ans[+el.dataset.q] = +el.dataset.o; if (V.lu.phase === 'speel') { var b = document.querySelectorAll('[data-a=luans][data-q="' + el.dataset.q + '"]'); b.forEach(function (x) { x.classList.toggle('sel', x === el); }); } else render(); };
  A.lucheck = function () {
    var S = V.lu, f = S.list[S.i], st = S.qz; if (Object.keys(st.ans).length < f.vragen.length) { toast('Kies eerst een antwoord.'); return; }
    st.checked = true; var ok = f.vragen.filter(function (q, i) { return st.ans[i] === q[2]; }).length; S.ok += ok; S.tot += f.vragen.length; rec(P().lu, f.id, pct(ok, f.vragen.length)); save(); render();
  };
  A.lunext = function () { var S = V.lu; S.i++; if (S.i >= S.list.length) { if (S.plan) markPlan('luisteren', 'set'); P().sessions++; save(); S.phase = 'klaar'; render(); } else luPhase('lees'); };
  A.lureplay = function () { speakLines(V.lu.list[V.lu.i].regels); };
  /* spreken */
  function spList() { var p = P(); function pickN(kind, n) { return SP[kind].map(function (_, i) { return [kind, i]; }).sort(function (a, b) { var ra = p.sp[spKey(a[0], a[1])], rb = p.sp[spKey(b[0], b[1])]; return ((ra ? ra.n : 0) - (rb ? rb.n : 0)) || Math.random() - .5; }).slice(0, n); } return pickN('kort', 2).concat(pickN('lang', 1)); }
  A.spstart = function () { go('spreken-taak', { sp: { list: spList(), i: 0, phase: 'klaar', plan: true } }); };
  A.sptask = function (el) { go('spreken-taak', { sp: { list: [[el.dataset.k, +el.dataset.i]], i: 0, phase: 'klaar' } }); };
  A.spgo = function () { getStream().then(function () { spPhase('vraag'); }); };
  A.sprec = function () { spPhase('rec'); };
  A.spstop = function () { clearTimers(); recStop(); };
  A.spagain = function () { V.sp.phase = 'klaar'; render(); };
  A.spcheck = function () {
    var S = V.sp, kind = S.list[S.i][0], t = SP[kind][S.list[S.i][1]], el = $('#said');
    S.said = el ? el.value.trim() : ''; S.fb = speakCheck(S.said, t, kind, S.said && S.dur ? S.dur : 0);
    var blob = S.blob; V.after = function () { var m = document.getElementById('mine'); if (m && blob) { var a = document.createElement('audio'); a.controls = true; a.src = URL.createObjectURL(blob); a.style.width = '100%'; m.appendChild(a); } };
    render(); var fbEl = document.querySelector('.hint'); if (fbEl) fbEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  A.spsave = function () {
    var S = V.sp, n = document.querySelectorAll('.spc:checked').length, self = n * 25, el = $('#said');
    if (el && el.value.trim() && (!S.fb || el.value.trim() !== S.said)) { S.said = el.value.trim(); S.fb = speakCheck(S.said, SP[S.list[S.i][0]][S.list[S.i][1]], S.list[S.i][0], S.dur || 0); }
    var r = rec(P().sp, spKey(S.list[S.i][0], S.list[S.i][1]), S.fb ? Math.round((S.fb.score + self) / 2) : self); if (S.said) r.text = S.said.slice(0, 600);
    S.i++; if (S.i >= S.list.length) { if (S.plan) markPlan('spreken', 'set'); P().sessions++; save(); toast('Opgeslagen. Goed geoefend!'); go(V.sp && V.sp.plan ? 'home' : 'spreken'); return; }
    save(); S.phase = 'klaar'; S.blob = null; S.said = ''; S.fb = null; render();
  };
  /* schrijven */
  A.zincheck = function () { var ins = document.querySelectorAll('.zin'); V.zin = [].map.call(ins, function (x) { return x.value; }); var filled = V.zin.filter(function (x) { return (x.match(/\S+/g) || []).length >= 4; }).length; V.done = true; var s = SC.find(function (x) { return x.id === V.id; }); var r = rec(P().sc, s.id, pct(filled, s.items.length)); r.text = V.zin.slice(); markPlan('schrijven', s.id); save(); render(); };
  A.sccheck = function () { V.txt = $('#tekst').value; if ((V.txt.match(/\S+/g) || []).length < 10) { toast('Schrijf eerst je tekst.'); return; } V.done = true; var r = P().sc[V.id] || (P().sc[V.id] = { n: 0, best: 0 }); r.text = V.txt; r.d = day(); save(); render(); };
  A.scedit = function () { V.done = false; render(); };
  A.scsave = function () { var s = SC.find(function (x) { return x.id === V.id; }), n = document.querySelectorAll('.scc:checked').length, txt = V.txt; var r = rec(P().sc, s.id, pct(n, s.check.length)); r.text = txt; markPlan('schrijven', s.id); P().sessions++; save(); toast('Opgeslagen bij Voortgang.'); go('schrijven'); };
  /* grammatica */
  A.grgo = function () { V.i = 0; render(); };
  function grMiss(e, ok) { var p = P(); p.gf = p.gf || {}; var key = e.gid + '|' + e.it[0]; if (ok) delete p.gf[key]; else p.gf[key] = 1; }
  A.grkies = function (el) { var e = V.ex[V.i]; e.ans = +el.dataset.o; var ok = e.ans === e.it[2]; if (ok) V.ok++; grMiss(e, ok); render(); };
  A.grpick = function (el) { var e = V.ex[V.i]; e.pick.push(+el.dataset.t); render(); };
  A.grun = function (el) { var e = V.ex[V.i]; e.pick.splice(+el.dataset.j, 1); render(); };
  A.grzin = function () { var e = V.ex[V.i], made = e.pick.map(function (ti) { return e.tiles[ti]; }).join(' '); e.done = true; e.good = norm(made) === norm(e.it[1]); if (e.good) V.ok++; grMiss(e, e.good); speak(e.it[1]); render(); };
  A.grnext = function () { V.i++; if (V.view === 'grammatica-fouten') { if (V.i >= V.ex.length) save(); render(); return; } if (V.i >= V.ex.length) { rec(P().gr, V.id, pct(V.ok, V.ex.length)); markPlan('grammatica', V.id); P().sessions++; save(); } render(); };
  /* KNM */
  A.knmstart = function () {
    var p = P(), idx = KN.map(function (_, i) { return i; });
    idx.sort(function (a, b) { var ra = p.knm[kk(a)], rb = p.knm[kk(b)]; function w(r) { return !r ? 0 : r.last ? 10 + r.n : 1; } return (w(ra) - w(rb)) || Math.random() - .5; });
    var list = idx.slice(0, 8); go('knm-quiz', { kq: { list: list, i: 0, ok: 0, ans: null, ord: shuffle(KN[list[0]][1].map(function (_, i) { return i; })) } });
  };
  A.knmans = function (el) { var S = V.kq, q = KN[S.list[S.i]]; S.ans = +el.dataset.o; var ok = S.ans === q[2]; if (ok) S.ok++; var key = kk(S.list[S.i]), r = P().knm[key] || (P().knm[key] = { n: 0, ok: 0 }); r.n++; if (ok) r.ok++; r.last = ok ? 1 : 0; save(); render(); };
  A.knmnext = function () { var S = V.kq; S.i++; S.ans = null; if (S.i < S.list.length) S.ord = shuffle(KN[S.list[S.i]][1].map(function (_, i) { return i; })); else { markPlan('knm', 'quiz'); P().sessions++; save(); } render(); };

  /* ---------- rondjes ---------- */
  var RD = window.TT_RONDJE({
    esc: esc, P: P, day: day, shuffle: shuffle, toast: toast, save: save, speak: speak, stop: stopSpeak, grade: grade, typed: checkTyped, gloss: gloss, due: dueCards, srStart: srStart, srStop: srStop, srText: srText,
    speakLines: function (l) { speakLines(l); }, V: function () { return V; }, go: function (v, x) { go(v, x); }, render: function () { render(); }, home: function (p) { return VIEWS.home(p); }, sr: function () { return !!SRC; }, stem: function () { return !!synth; },
    kaarten: function () { return CARDS; }, glos: function (c, p) { return p.hulp === 'he' ? c.he : p.hulp === 'en' ? c.en : ''; },
    nieuw: function (p, th) { var ks = Object.keys(W), room = th ? 3 : Math.max(0, p.nieuw - newToday(p)); return room ? newCards(p, th).sort(function (a, b) { return ks.indexOf(a.th) - ks.indexOf(b.th); }) : []; },
    gram: function () { return GR; }, gram1: function (p, gid, vraag, ok) { p.gf = p.gf || {}; if (ok) delete p.gf[gid + '|' + vraag]; else p.gf[gid + '|' + vraag] = 1; },
    knm: function (p) { var l = KN.map(function (q, i) { var r = p.knm[kk(i)]; return { q: q, key: kk(i), w: (!r ? 0 : r.last ? 10 + r.n : 1) + Math.random() * .9 }; }); l.sort(function (a, b) { return a.w - b.w; }); return l[0]; },
    knm1: function (p, key, ok) { var r = p.knm[key] || (p.knm[key] = { n: 0, ok: 0 }); r.n++; if (ok) r.ok++; r.last = ok ? 1 : 0; },
    lu: function () { if (!synth) return null; var k = LU.filter(function (f) { return f.regels.length <= 6; }); return shuffle(k.length ? k : LU)[0]; }
  });
  VIEWS.rondje = function (p) { return RD.view(p); };
  Object.keys(RD.A).forEach(function (k) { A[k] = RD.A[k]; });

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    var a = el.dataset.a; if (A[a]) { e.preventDefault(); A[a](el); }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'tekst') { V.txt = e.target.value; var wc = document.getElementById('wc'); if (wc) wc.textContent = (V.txt.match(/\S+/g) || []).length + ' woorden'; }
    if (e.target.classList.contains('zin') && V.zin) V.zin[+e.target.dataset.i] = e.target.value;
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'rdtyp') { e.preventDefault(); A.rdtyp(); } else if (e.key === 'Enter' && e.target.id === 'typ') { e.preventDefault(); A.wcheck(); } else if (e.key === 'Enter' && V.view === 'woorden-sessie' && V.sess && V.sess.shown && e.target.tagName !== 'INPUT') { var b = document.querySelector('[data-a=wnext]'); if (b) b.click(); } });

  /* klok voor lezen en schrijven */
  setInterval(function () { var el = document.getElementById('clock'); if (!el || !V.t0) return; var s = Math.round((Date.now() - V.t0) / 1000); el.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }, 1000);
  var _go = go; go = function (v, x) { _go(v, Object.assign({ t0: Date.now() }, x || {})); var f = document.getElementById('typ'); if (f) f.focus(); };

  window.__tt = { A: A, V: function () { return V; }, P: P, store: store, CARDS: CARDS, go: function (v, x) { go(v, x); } };
  render();
  var obs = new MutationObserver(function () { var f = document.getElementById('typ'); if (f && document.activeElement !== f) f.focus(); });
  obs.observe($('#app'), { childList: true });
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})();
