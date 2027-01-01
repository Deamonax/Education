/* School > Cito-vaardigheden per groep (3 tot en met 8): slim lezen, leestekens en zinnendictee.
   Oefent de vaardigheden die Leerling in beeld meet, met eigen teksten en zinnen. Elke dag een onderdeel in het dagplan.
   Voortgang: p.school.cito (q = Leitner per zin/woord, les = gelezen uitleg, t = per vraagsoort, tx = per tekst, last = laatste dag per onderdeel). */
(function () {
  'use strict';
  var TEK = window.LR_CITO_TEKENS || [], TXT = window.LR_CITO_TEKSTEN || [], DIC = window.LR_CITO_DICTEE || { extra: {}, z: [] };
  /* ---------- leestekens: puur, te testen in tools/tests/cito.test.js ---------- */
  var ORDER = [',', '.', ':', '?', '!', '’', '‘'];
  function parse(s) {
    var words = [], gaps = [];
    s.split(' ').forEach(function (w) {
      var m = /^(‘?)(.*?)([,.:?!’]*)$/.exec(w); if (m[1] && gaps.length) gaps[gaps.length - 1] = norm(gaps[gaps.length - 1] + m[1]);
      words.push(m[2]); gaps.push(norm(m[3]));
    });
    return { words: words, gaps: gaps };
  }
  function norm(g) { return ORDER.filter(function (c) { return g.indexOf(c) >= 0; }).join(''); }
  function build(words, gaps) {
    var o = ''; words.forEach(function (w, i) { var g = gaps[i], open = g.indexOf('‘') >= 0; o += w + g.replace('‘', '') + (i < words.length - 1 ? ' ' : '') + (open ? '‘' : ''); }); return o;
  }
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function low(w) { return w.charAt(0).toLowerCase() + w.slice(1); }
  var ALLETEK = window.LR_GROEP_TEKENS || {}, ALLETXT = window.LR_GROEP_TEKSTEN || {}, ALLEDIC = window.LR_GROEP_DICTEE || { extra: {} };
  /* echte namen blijven een hoofdletter houden als de zin over iets anders gaat */
  var NAMEN = {}; Object.keys(ALLETEK).reduce(function (a, g) { return a.concat(ALLETEK[g]); }, TEK).forEach(function (d) { d.z.forEach(function (s) { parse(s).words.forEach(function (w, i) { var pr = parse(s), begin = i === 0 || /[.?!‘]/.test(pr.gaps[i - 1]); if (!begin && /^[A-Z]/.test(w)) NAMEN[w] = 1; }); }); });
  ['Sara', 'Noor', 'Tim', 'Bram', 'Lina', 'Lotte'].forEach(function (n) { NAMEN[n] = 1; });
  function bare(d, s) { var p = parse(s); return { words: p.words.map(function (w) { return d.id !== 'naam' && NAMEN[w] ? w : low(w); }), gaps: p.gaps.map(function () { return ''; }) }; }
  /* foute versies van een goede zin, per regel; elke versie is zeker fout */
  function wrongs(d, s) {
    var p = parse(s), n = p.words.length, out = [], add = function (w, g) { var t = build(w, g.map(norm)); if (t !== s && out.indexOf(t) < 0) out.push(t); };
    if (d.id === 'zin') {
      var k = p.gaps.indexOf('.');
      [-1, 1, -2, 2].forEach(function (o) { var j = k + o; if (j < 0 || j >= n - 1) return; var g = p.gaps.slice(), w = p.words.map(function (x, i) { return NAMEN[x] ? x : i === 0 || i === j + 1 ? cap(x) : low(x); }); g[k] = ''; g[j] = '.'; add(w, g); });
    } else if (d.id === 'naam') {
      var names = [], plain = []; p.words.forEach(function (w, i) { if (i === 0) return; if (/^[A-Z]/.test(w)) names.push(i); else if (w.length > 4) plain.push(i); });
      var dm = p.words.findIndex(function (w, i) { return i > 0 && /^(maandag|woensdag|vrijdag|zaterdag|zondag|december|april|juli|augustus|maart|oktober)$/.test(w); });
      if (dm > 0) add(p.words.map(function (w, i) { return i === dm ? cap(w) : w; }), p.gaps);
      names.slice().reverse().forEach(function (j) { add(p.words.map(function (w, i) { return i === j ? low(w) : w; }), p.gaps); });
      add(p.words.map(function (w, i) { return i === 0 && !NAMEN[w] ? low(w) : w; }), p.gaps);
      if (plain.length) add(p.words.map(function (w, i) { return i === plain[plain.length - 1] ? cap(w) : w; }), p.gaps);
    } else if (d.id === 'rij') {
      var c = []; p.gaps.forEach(function (g, i) { if (g === ',') c.push(i); }); var en = p.words.lastIndexOf('en'), g1;
      g1 = p.gaps.slice(); g1[en - 1] = ','; add(p.words, g1);
      g1 = p.gaps.slice(); g1[c[0]] = ''; g1[en - 1] = ','; add(p.words, g1);
      g1 = p.gaps.slice(); g1[c[0]] = ''; g1[en] = ','; add(p.words, g1);
      g1 = p.gaps.slice(); g1[en] = ','; add(p.words, g1);
    } else if (d.id === 'pauze') {
      var q = p.gaps.indexOf(','); [1, -1, 2, -2].forEach(function (o) { var j = q + o; if (j < 0 || j >= n - 1) return; var g = p.gaps.slice(); g[q] = ''; g[j] = ','; add(p.words, g); });
    } else if (d.id === 'achter') {
      var m = /^‘(.+)([?!])’ (.+)$/.exec(s), z = m[1], t = m[2], wie = m[3];
      ['‘' + z + t + ' ' + wie + '’', '‘' + z + '’ ' + wie.replace(/\.$/, t), z + t + ' ‘' + wie + '’', '‘' + z + t + '’ ' + cap(wie), '‘' + z + t + '’: ' + wie].forEach(function (x) { if (x !== s && out.indexOf(x) < 0) out.push(x); });
    } else if (d.id === 'praat') {
      var o1 = p.gaps.findIndex(function (g) { return g.indexOf('‘') >= 0; }), e = p.gaps[n - 1].replace('’', ''), ws = p.words.map(function (w, i) { return i === o1 + 1 && !NAMEN[w] ? low(w) : w; }), txt = function (a, b) { return ws.slice(a, b).join(' '); };
      var said = p.words.slice(o1 + 1).map(function (w, i) { return w + p.gaps[o1 + 1 + i].replace('’', '').replace(e, ''); }).join(' ');
      [txt(0, o1 + 1) + ' ‘' + low(said) + '’' + e, '‘' + txt(0, o1 + 1) + ': ' + low(said) + e + '’', '‘' + txt(0, o1 + 1) + '’: ' + cap(said) + e, txt(0, o1 + 1) + ': ' + cap(said) + e].forEach(function (t) { if (t !== s && out.indexOf(t) < 0) out.push(t); });
    }
    return out;
  }
  var KIND = {
    begrijpen: ['Begrijpen', 'Het antwoord staat in de tekst. Zoek het woord uit de vraag op, en lees de zin ervoor en erna.'],
    verwijs: ['Verwijswoorden', 'Woorden als hij, zij, dat en daar wijzen terug. Lees de zin ervoor. Vul je antwoord in: klopt de zin nog?'],
    verband: ['Verbanden', 'Let op signaalwoorden: omdat, daarom en want geven een reden. Daarna en ten slotte geven een volgorde. Maar en toch geven iets anders dan je denkt.'],
    woord: ['Moeilijk woord', 'Ken je het woord niet? Lees de zin ervoor en erna. Vaak staat de uitleg vlakbij. Vul je antwoord in en kijk of het past.'],
    conclusie: ['Tussen de regels', 'Het antwoord staat er niet precies. Je moet het bedenken met wat er wél staat. Vraag jezelf: waaraan zie ik dat?'],
    samenvat: ['Samenvatten', 'Zoek het antwoord dat over het hele stuk gaat. Een klein detail is geen samenvatting, ook al is het waar.'],
    gat: ['Open plek', 'Lees de zin vóór en de zin ná de open plek. Je antwoord moet bij allebei passen.'],
    voorspel: ['Voorspellen', 'Kijk naar de titel en het begin. Wat voor tekst is dit? Waar zal het over gaan?'],
    doel: ['Doel van de tekst', 'Vraag jezelf: wat wil de schrijver? Iets uitleggen, een verhaal vertellen, of je iets laten vinden?'],
    mening: ['Feit of mening', 'Een feit kun je nakijken of meten. Een mening is wat iemand vindt. Een ander kan iets anders vinden.'],
    opzoek: ['Opzoeken', 'Lees niet alles. Zoek eerst het goede kopje. Lees dan alleen dat stukje heel precies.']
  };
  var MAP = { feit: 'begrijpen', volgorde: 'verband', gevoel: 'conclusie', hoofd: 'samenvat', kop: 'samenvat', vergelijk: 'mening' };
  function kind(q) { return MAP[q[0]] || q[0]; }
  window.LR_CITO_PURE = { NAMEN: NAMEN, parse: parse, build: build, bare: bare, wrongs: wrongs, kind: kind, KIND: KIND };

  window.LR_CITO_UI = function (c, H) {
    var esc = c.esc, icon = c.icon, S = { on: null, run: null }, NM = { lezen: 'Slim lezen', teken: 'Leestekens', dictee: 'Zinnendictee', reken: 'Slim rekenen', woord: 'Woorden', werkw: 'Werkwoorden', puzzel: 'Rekenpuzzels' }, RK = null, WD = null, WW = null, OT = null, MODS = ['teken', 'lezen', 'dictee'];
    /* inhoud per groep: groep 6 staat in cito-*.js, de rest in groep-*.js. Elke groep heeft eigen voortgang (p.school.cito of p.school.cito3, cito4 ...) */
    var GR = 6, TXT6 = TXT, TEK6 = TEK, mnd = new Date().getMonth();
    var NV = window.LR_NIV, NI = null, GK = 6, GN = 6; /* GR = taal, GK = kennis, GN = rekenen */
    function zet(p) {
      var t = NV.van(p, 'taal'), k = NV.van(p, 'kennis'), n = NV.van(p, 'reken');
      if (n !== GN) { GN = n; } if (RK) RK.zet(n);
      if (k !== GK) { GK = k; if (WD) WD.zet(k); }
      if (OT) OT.zet(p.groep);
      if (t === GR) return; GR = t;
      TXT = t === 6 ? TXT6 : ALLETXT[t].filter(function (x) { return !x.toets; }); if (t === 7) TXT = TXT.concat(TXT6.slice(-8)); if (t === 5) TXT = TXT.concat(TXT6.slice(0, 6));
      TEK = t === 6 ? TEK6 : ALLETEK[t]; laad(); if (WW) WW.zet(t); mods();
    }
    /* werkwoorden: in groep 6 vanaf april in het dagplan (toets van juni), in groep 7 en 8 het hele jaar, in groep 5 vanaf januari */
    function mods() { MODS = GR === 3 ? ['reken', 'lezen', 'woord', 'dictee', 'teken'] : ['teken', 'lezen', 'reken', 'woord', 'dictee']; if (WW && WW.heeft(GR) && (GR > 6 || (GR === 6 && mnd >= 3 && mnd <= 7) || (GR === 5 && mnd <= 6))) MODS.push('werkw'); }
    var STAAL = {}; ((window.LR_STAAL || {}).cats || []).forEach(function (k) { STAAL[k.id] = k; });
    var DIDX = {}, dcat = function (id) { var k = STAAL[id] || {}, x = DIC.extra[id] || ALLEDIC.extra[id] || {}; return { naam: k.name || x.naam || '', rule: k.rule || x.rule || '', mark: k.mark || x.mark || '' }; }, DL = [], TL = [];
    function laad() {
    DIDX = {}; (GR === 6 ? DIC.z : ALLEDIC[GR]).forEach(function (z, i) { var m = /\{(.+?)\}/.exec(z[1]); DIDX['d-' + m[1]] = { id: 'd-' + m[1], cat: z[0], w: m[1], zin: z[1].replace(/[{}]/g, ''), voor: z[1].split('{')[0], na: z[1].split('}')[1] }; });
    DL = Object.keys(DIDX).map(function (k) { return DIDX[k]; });
    TL = []; TEK.forEach(function (d) { d.z.forEach(function (s, i) { TL.push({ id: 'l-' + d.id + '-' + i, d: d, s: s }); }); });
    }
    laad();
    /* voortgang hoort bij het niveau van dat onderdeel: cito (groep 6), cito3, cito4 ... */
    function G(p, m) { zet(p); m = m || (S.on === 'toets' ? 'toets' : S.run ? S.run.m : S.on); var lv = NV.voor(p, m), g = H.prog(p, { id: lv === 6 ? 'cito' : 'cito' + lv }); ['les', 't', 'tx', 'last'].forEach(function (k) { if (!g[k] || typeof g[k] !== 'object' || Array.isArray(g[k])) g[k] = {}; }); return g; }
    /* weinig tekst: voorlezen als taal nog lastig is, of achterloopt op rekenen of kennis */
    function klein(m) { return GR <= 4 || (m === 'reken' && GR < GN) || (m === 'woord' && GR < GK); }
    function pct(g, l) { if (!l.length) return 0; return l.reduce(function (a, i) { return a + Math.min(3, H.box(g, i)); }, 0) / (3 * l.length); }
    function lezenPct(g) { var l = Array.isArray(g.lr) ? g.lr : []; return l.length ? l.reduce(function (a, b) { return a + b; }, 0) / l.length : 0; }
    function score(g, m) { return m === 'reken' ? RK.pct(g) : m === 'woord' ? WD.pct(g) : m === 'werkw' ? WW.pct(g) : m === 'lezen' ? lezenPct(g) * Math.min(1, Object.keys(g.tx).length / 10) : m === 'teken' ? pct(g, TL) : pct(g, DL); }
    /* wat is vandaag aan de beurt: nieuw eerst, dan wat lang geleden is en nog zwak */
    function today(p, uit) {
      zet(p); var d = H.day(), L = function (m) { return G(p, m).last[m]; }, ML = uit || MODS, done = ML.filter(function (m) { return L(m) === d; })[0]; if (done) return done;
      var fresh = ML.filter(function (m) { return !L(m); })[0]; if (fresh) return fresh;
      return ML.map(function (m) { var days = Math.max(1, -H.daysTo(L(m))); return [m, (days < 2 ? .01 : days) * (1.6 - .6 * score(G(p, m), m)) * (m === 'lezen' ? 1.8 : m === 'reken' ? 1.4 : m === 'woord' ? 1.2 : 1)]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0];
    }
    /* ---------- schoolrondje: elke dag taal, slim rekenen, woorden en als toetje een puzzelwereld naar keuze, zonder uit School te gaan ---------- */
    function rondje(p) {
      if (!p.school || typeof p.school !== 'object') p.school = {}; var o = p.school.rondje, d = H.day();
      if (!o || o.d !== d || !Array.isArray(o.l) || o.l.length !== 4 || o.l.some(function (m) { return !NM[m]; })) { zet(p); var t0 = today(p); o = p.school.rondje = { d: d, l: ['taal', 'reken', 'kennis'].map(function (g) { return NV.VAN[t0] === g ? t0 : today(p, MODS.filter(function (m) { return NV.VAN[m] === g; })); }).concat('puzzel') }; }
      return { l: o.l, done: o.l.map(function (m) { return G(p, m).last[m] === d; }), next: o.l.filter(function (m) { return G(p, m).last[m] !== d; })[0] || '' };
    }
    function rondjeKaart(p) {
      var o = rondje(p), n = o.done.filter(Boolean).length, vk = !o.next || o.next === 'puzzel' ? 'reken' : o.next;
      return '<section class="vandaag vk rondje" data-vk="' + vk + '"><h2>' + (o.next ? 'Mijn schoolrondje' : 'Schoolrondje klaar!') + '</h2><ol>' + o.l.map(function (m, i) { return '<li class="' + (o.done[i] ? 'ok' : m === o.next ? 'nu' : '') + '"><span>' + (o.done[i] ? icon('check') : i + 1) + '</span><b>' + esc(NM[m]) + '</b>' + (c.eggHtml ? c.eggHtml(p.eggGroup, 'tiny' + (o.done[i] ? ' op' : '')) : '') + '</li>'; }).join('') + '</ol>' + (o.next ? '<button class="btn big wit" data-a="s-ct" data-do="rondje">' + icon('play') + ' ' + (n ? 'Verder met ' + esc(NM[o.next].toLowerCase()) : 'Start') + '</button><p>' + (n ? 'Nog ' + (4 - n) + ' te gaan.' : 'Vier dingen achter elkaar, ongeveer ' + (klein() ? 15 : 25) + ' minuten.') + ' Na elk stukje een ei, en aan het eind een gouden ei met een nieuw vriendje!</p>' : '<p>Goed gewerkt. Morgen staat er een nieuw rondje klaar. Zin in meer? Elk ander stukje in School geeft ook een ei.</p>') + (p.eggs ? '<button class="btn eiopen" data-a="openei" data-verder="Terug naar School">' + icon('egg') + ' ' + (p.eggs === 1 ? 'Je hebt nog 1 ei. Open het!' : 'Je hebt nog ' + p.eggs + ' eieren. Open ze!') + '</button>' : '') + '</section>';
    }
    function label(m) { return m === 'reken' ? 'Slim rekenen: 8 sommen' : m === 'woord' ? 'Woorden: nieuw en herhalen' : m === 'werkw' ? 'Werkwoorden: 9 zinnen' : m === 'lezen' ? 'Slim lezen: 1 tekst' : m === 'teken' ? 'Leestekens: 8 zinnen' : 'Zinnendictee: 10 woorden'; }

    /* ---------- voor het schoolscherm ---------- */
    var SUB = { lezen: 'Lees een tekst en vind het bewijs', teken: 'Zet punten, komma\'s en hoofdletters', dictee: 'Hoor een zin, schrijf één woord', reken: 'Grafieken, kaarten en verhalen', woord: 'Raad wat een woord betekent', werkw: 'Met t, dt, -te of -de' }, SUBG = { 3: { reken: 'Tellen, splitsen, klok en geld', teken: 'Punt, vraagteken en hoofdletter' }, 4: { reken: 'Tafels, klok, geld en meten', teken: 'Punt, vraagteken en hoofdletter' }, 5: { reken: 'Tot 1000, tafels, klok en geld', werkw: 'Met of zonder t' }, 7: { reken: 'Breuken, procenten en inhoud', teken: 'Komma\'s en aanhalingstekens' }, 8: { reken: 'Breuken, procenten en schaal', teken: 'Komma\'s en aanhalingstekens', werkw: 'Betaalt of betaald?' } };
    function tiles(p) { zet(p); var d = H.day(); return ['lezen', 'reken', 'woord', 'teken', 'dictee', 'werkw'].filter(function (m) { return MODS.indexOf(m) >= 0 || (m === 'werkw' && WW && WW.heeft(GR)); }).map(function (m) { return { m: m, naam: NM[m], sub: (SUBG[NV.voor(p, m)] || {})[m] || SUB[m], pct: score(G(p, m), m), done: G(p, m).last[m] === d }; }); }
    function bar(x) { return '<div class="readybar"><i style="width:' + Math.round(100 * x) + '%"></i></div>'; }
    function back(t) { return '<button class="ghost back" data-a="s-ct" data-do="' + (t || 'dicht') + '">' + icon('back') + ' School</button>'; }
    function view(p) {
      var g = G(p); if (S.on === 'toets' && OT) return OT.view(p, g); if (S.run && S.run.m === 'check') return wacht(NI.view(p)); if (S.run && S.run.herh === 'intro') return herhView(S.run); if (S.run) return wacht(runView(p, g)); return thuis(p, g);
    }
    function runView(p, g) { return S.run.m === 'reken' ? RK.view(p, g) : S.run.m === 'woord' ? WD.view(p, g) : S.run.m === 'werkw' ? WW.view(p, g) : S.run.m === 'lezen' ? leesView(p, g) : S.run.m === 'teken' ? tekView(p, g) : dicView(p, g); }
    function thuis(p, g) {
      if (S.on === 'ouders') return ouders(p, g); if (S.on === 'reken') return RK.home(p, g); if (S.on === 'puzzel') return RK.kies(p, g); if (S.on === 'woord') return WD.home(p, g); if (S.on === 'werkw') return WW.home(p, g); if (S.on === 'lezen') return leesHome(p, g); if (S.on === 'teken') return tekHome(p, g); if (S.on === 'dictee') return dicHome(p, g); return '';
    }
    /* na een fout komt Verder pas na een paar tellen, zodat de uitleg gelezen kan worden */
    function wachtMs() { return window.LR_WACHT === undefined ? 3000 : window.LR_WACHT; }
    function wacht(h) {
      var r = S.run, b = 'class="btn big" data-a="s-ct" data-do="verder"'; if (!r || r.done || h.indexOf('card note oops') < 0 || h.indexOf(b) < 0) return h;
      if (r.wI !== r.list[r.i] || r.wN !== r.i) { r.wI = r.list[r.i]; r.wN = r.i; r.wT = Date.now(); }
      var w = Date.now() - r.wT, m = wachtMs(); return w >= m ? h : h.replace(b, 'class="btn big wacht" style="--w:' + m + 'ms;--d:-' + w + 'ms" data-a="s-ct" data-do="verder"');
    }
    function wachtNog(r) { return !!(r && !r.done && r.wT && r.wN === r.i && r.wI === r.list[r.i] && Date.now() - r.wT < wachtMs()); }
    /* te snel en veel fout: eerst een korte herhaling, dan pas het ei */
    function herhView(r) {
      return '<section class="card center"><p class="eyebrow">Even opnieuw</p><h1>Dat ging wel heel snel!</h1><p>Je had ' + r.ok + ' van de ' + r.n + ' in één keer goed. Ik denk dat jij meer kunt.</p><p><b>Doe er nu ' + r.list.length + ' rustig. Neem de tijd, dan krijg je je ei.</b></p><div class="actions col"><button class="btn big" data-a="s-ct" data-do="herh">Rustig beginnen</button><button class="btn ghost" data-a="s-ct" data-do="stop">Later</button></div></section>';
    }
    function herhLijst(p, g, r) {
      var zie = [], uit = [], max = r.wereld ? 3 : 5;
      r.fout.forEach(function (it) {
        if (uit.length >= max) return; var k = r.m === 'woord' ? it.x : r.m === 'dictee' ? it.id : r.m === 'teken' ? it.id : it; if (zie.indexOf(k) >= 0) return; zie.push(k);
        if (r.m === 'lezen') { if (it.q[0] !== 'voorspel') uit.push({ q: it.q, o: H.shuffle(it.o.slice()) }); }
        else if (r.m === 'teken') uit.push(mk(it.d, { id: it.id, s: it.s }, it.m));
        else if (r.m === 'dictee') uit.push(it);
        else uit.push((r.m === 'reken' ? RK : r.m === 'woord' ? WD : WW).weer(it, g));
      });
      return uit;
    }
    function herhStart() { var r = S.run; r.herh = 'bezig'; if (c.zf) c.zf.begin('cito', 'Rustig opnieuw: ' + r.title); if (r.m === 'reken') RK.prep(); else if (r.m === 'woord') WD.prep(); else if (r.m === 'werkw') WW.prep(); else if (r.m === 'lezen') prepLees(G(c.P(), 'lezen')); else if (r.m === 'teken') prepTek(); else prepDic(); }
    function top(r) { return '<div class="runtop"><button class="ghost" data-a="s-ct" data-do="stop">' + icon('x') + ' Stop</button><span class="small">' + Math.min(r.i + 1, r.list.length) + ' van ' + r.list.length + '</span></div>' + bar(r.i / r.list.length); }
    function sayBtn() { return ' <button class="mini" data-a="s-ct" data-do="zeg" aria-label="Lees voor">' + icon('sound') + '</button>'; }
    function dock(note, btn) { return '<div class="tdock">' + (note || '') + (btn ? '<div class="actions col">' + btn + '</div>' : '') + '</div>'; }
    function note(ok, h, t) { return '<div class="card note ' + (ok ? 'good' : 'oops') + '">' + icon(ok ? 'check' : 'eye') + '<div><b>' + h + '</b>' + (t ? '<p>' + t + '</p>' : '') + '</div></div>'; }
    function nextBtn(t) { return '<button class="btn big" data-a="s-ct" data-do="verder">' + (t || 'Verder') + '</button>'; }
    function endCard(p, r, extra) {
      var plan = p.planRun && p.planRun.d === H.day(), o = rondje(p), km = r.wereld ? 'puzzel' : r.m, inR = !plan && o.l.indexOf(km) >= 0, af = inR && r.klaar;
      return '<section class="card center"><p class="eyebrow">' + esc(af ? 'Schoolrondje' : r.title) + '</p><h1>' + (af ? 'Je schoolrondje is klaar!' : r.ei && r.ei.raden ? 'Deze doen we later nog eens' : 'Klaar!') + '</h1><p class="big-score">' + r.ok + ' van de ' + r.n + ' in één keer goed</p>' + (r.herh ? '<p><b>Rustig opnieuw: ' + (r.hok | 0) + ' van de ' + (r.hn | 0) + ' goed.</b></p>' : '') + (r.nieuw ? '<p><b>Het gaat zo goed dat er nieuwe dingen voor je klaarstaan!</b></p>' : '') + (r.herh ? '' : extra || '') +
        (c.zf ? c.zf.eiBlok(p, r.ei) : '') + '<div class="actions col">' +
        (plan ? '<button class="btn big" data-a="nav" data-p="home">Verder met mijn plan</button>' : knop(p, r.ei, inR && o.next ? 'Verder: ' + esc(NM[o.next].toLowerCase()) : 'Nog een keer', inR && o.next ? 'data-a="s-ct" data-do="rondje"' : 'data-a="s-ct" data-do="start" data-m="' + km + '"')) + '<button class="btn ghost" data-a="s-ct" data-do="dicht">Naar School</button></div></section>';
    }
    function knop(p, e, t, a) { return c.zf ? c.zf.eiKnop(p, e, t, a) : '<button class="btn big" ' + a + '>' + t + '</button>'; }
    function begin(m, list, title) { S.on = m; S.run = { m: m, list: list, i: 0, ok: 0, n: 0, title: title, done: false, wrong: [], fout: [] }; if (c.zf) c.zf.begin('cito', title); }
    function count(p, g, ok) { var r = S.run; if (!r.start0) r.start0 = { s: g.pz && g.pz.s, rk: JSON.stringify(g.rk || {}) }; if (!ok && !r.herh && r.fout.indexOf(r.list[r.i]) < 0) r.fout.push(r.list[r.i]); if (r.herh) { r.hn = (r.hn | 0) + 1; if (ok) r.hok = (r.hok | 0) + 1; } else { r.n++; if (ok) r.ok++; } g.n++; if (ok) g.ok++; if (c.zf) c.zf.answered(ok); }
    function finish(p, g) {
      var r = S.run, km = r.wereld ? 'puzzel' : r.m, rec = c.zf ? c.zf.end() : null, raden = !!(rec && rec.flags.indexOf('raden') >= 0), tp = rec ? raden ? 'snel' : c.zf.tempo(p, km, rec) : '';
      if (rec && tp) rec.tempo = tp; if (tp === 'snel') raden = true;
      if (raden && !r.herh) {
        /* afraffelen maakt de sommen niet makkelijker: niveau terug naar het begin van deze ronde */
        if (r.m === 'reken' && r.start0) { if (g.pz && r.start0.s !== undefined) g.pz.s = r.start0.s; var ork = JSON.parse(r.start0.rk); Object.keys(g.rk || {}).forEach(function (t) { var o = ork[t]; if (o) { g.rk[t].l = o.l; g.rk[t].s = o.s; } else { g.rk[t].l = 2; g.rk[t].s = []; } }); }
        var hl = herhLijst(p, g, r); if (hl.length) { rec.flags = rec.flags.filter(function (f) { return f !== 'raden'; }).concat('gehaast'); r.list = hl; r.i = 0; r.a = null; r.nog = 2; r.herh = 'intro'; c.save(); c.speak('Dat ging wel heel snel. Doe er nu ' + hl.length + ' rustig. Neem de tijd, dan krijg je je ei.'); return; }
      }
      r.done = true; g.last[km] = H.day(); if (r.m === 'reken' && !r.meting && RK.lastig) RK.lastig(g, r.fout);
      if (raden) delete g.last[km];
      if (c.zf) { r.ei = c.zf.ei(p, km, 1, raden); if (!raden && !rondje(p).next && !c.zf.doneToday(p, 'schoolrondje')) { r.klaar = true; c.zf.schoolKlaar(p, r.ei); } } else p.eggs = (p.eggs | 0) + 1; p.stars = (p.stars | 0) + 2; c.save(); if (!raden && !r.herh && !r.meting && r.n >= 3) { var w = NV.volg(p, r.m, r.ok / r.n); if (w) { r.nieuw = w.naar > w.van; c.save(); } } c.speak(r.ok === r.n ? 'Alles goed! Knap gedaan.' : 'Klaar. Goed gewerkt.');
    }

    /* ---------- slim lezen ---------- */
    function leesHome(p, g) {
      var nx = nextText(g);
      return back() + '<section class="card"><h1>Slim lezen</h1><p>Lees een tekst en beantwoord de vragen. Na elke vraag zie je in de tekst waar het antwoord vandaan komt.</p></section>' +
        '<button class="card go primary" data-a="s-ct" data-do="start" data-m="lezen"><span class="playdot">' + icon('play') + '</span><div><b>Lees: ' + esc(nx.titel) + '</b><small>' + esc(nx.soort) + ' · ' + nx.q.length + ' vragen · ongeveer ' + (klein() ? 4 : 8) + ' minuten</small></div></button>' +
        '<section class="card"><h2>' + icon('star') + ' Slimme trucs</h2>' + Object.keys(KIND).filter(function (k) { return TXT.some(function (t) { return t.q.some(function (q) { return kind(q) === k; }); }); }).map(function (k) { return '<details class="cttip"><summary>' + esc(KIND[k][0]) + '</summary><p>' + esc(KIND[k][1]) + '</p></details>'; }).join('') + '</section>' +
        '<section class="card"><h2>' + icon('book') + ' Alle teksten</h2><div class="tlist">' + TXT.map(function (t, i) { var r = g.tx[t.id]; return '<button class="trow" data-a="s-ct" data-do="tekst" data-id="' + t.id + '"><span class="tn ' + (r ? 'done' : '') + '">' + (r ? icon('check') : i + 1) + '</span><span class="tt">' + esc(t.titel) + '<small class="tsub">' + esc(t.soort) + (r ? ' · ' + r.ok + ' van ' + r.n + ' goed' : '') + '</small></span></button>'; }).join('') + '</div></section>';
    }
    /* nieuwe tekst met de meeste vragen van de soort die nog lastig is; daarna de oudste */
    function nextText(g) {
      var fresh = TXT.filter(function (t) { return !g.tx[t.id]; });
      if (!fresh.length) return TXT.slice().sort(function (a, b) { return g.tx[a.id].d < g.tx[b.id].d ? -1 : 1; })[0];
      if (GR !== 6 || Object.keys(g.tx).length < 3) return fresh[0];
      var w = function (t) { return t.q.reduce(function (a, q) { var x = g.t[kind(q)]; return a + (x && x.n >= 2 ? 1 - x.ok / x.n : .3); }, 0) / t.q.length; };
      return fresh.slice().sort(function (a, b) { return w(b) - w(a); })[0];
    }
    function startLees(p, g, t) { var l = t.q.map(function (q) { return { q: q, o: H.shuffle(q[2].map(function (_, i) { return i; })) }; }); begin('lezen', l, 'Slim lezen: ' + t.titel); var r = S.run; r.t = t; r.a = null; r.tip = false; prepLees(g); }
    function prepLees(g) { var r = S.run, x = r.list[r.i]; if (!x) return; var k = kind(x.q); r.a = null; r.tip = !g.les['r-' + k]; r.first = r.tip; g.les['r-' + k] = 1; if (c.zf) c.zf.mark(); if (klein() && r.i) setTimeout(function () { if (S.run === r && r.list[r.i] === x) c.speak(x.q[1]); }, 300); }
    function tekstHtml(t, r) {
      var x = r.list[r.i], fb = r.a !== null, q = x && x.q, pre = q && q[0] === 'voorspel' && !fb, body = t.tekst, bw = fb && q[4] ? q[4] : null;
      if (pre) { body = body.split('\n\n')[0].split(/(?<=[.!?]) /).slice(0, 2).join(' '); }
      var gatOpen = !r.list.some(function (y, i) { return y.q[0] === 'gat' && (i < r.i || (i === r.i && fb)); }) && !(r.herh && !r.list.some(function (y) { return y.q[0] === 'gat'; })), gq = t.q.filter(function (y) { return y[0] === 'gat'; })[0];
      var h = esc(body); if (bw) { var eb = esc(bw), j = h.indexOf(eb); if (j >= 0) h = h.slice(0, j) + '<mark class="bew">' + eb.replace(/\n/g, '</mark>\n<mark class="bew">') + '</mark>' + h.slice(j + eb.length); }
      h = h.replace('[[1]]', gatOpen ? '<span class="gat">open plek</span>' : '<b class="gatok">' + (gq ? esc(gq[2][0]) : '') + '</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
      return '<article class="card ctekst' + (t.id === 'regen' ? ' gedicht' : '') + '"><p class="eyebrow">' + (pre ? 'Alleen het begin' : esc(t.soort)) + '</p><h1>' + esc(t.titel) + '</h1>' + h.split(/\n\n+/).map(function (b) { return '<p>' + b.replace(/\n/g, '<br>') + '</p>'; }).join('') + (pre ? '<p class="small">De rest van de tekst zie je na deze vraag.</p>' : '<button class="btn ghost" data-a="s-ct" data-do="voorlees">' + icon('sound') + ' Lees voor</button>') + '</article>';
    }
    function leesView(p, g) {
      var r = S.run; if (r.done) { var t2 = TXT.filter(function (t) { return !g.tx[t.id]; }).length; return endCard(p, r, r.wrong.length ? '<p>Hier let je de volgende keer extra op: <b>' + r.wrong.map(function (k) { return esc(KIND[k][0]); }).filter(function (k, i, a) { return a.indexOf(k) === i; }).join(', ') + '</b>.</p>' : '<p>Alles goed gelezen!</p>') + (t2 ? '' : ''); }
      var x = r.list[r.i], q = x.q, k = kind(q), fb = r.a !== null, ok = r.a === 0;
      return top(r) + tekstHtml(r.t, r) + '<section class="card squiz tq" id="ctvraag"><p class="eyebrow">' + esc(KIND[k][0]) + '</p><h2 class="qq">' + esc(q[1]) + sayBtn() + '</h2>' +
        (r.tip ? '<div class="cttruc"><b>Truc</b><span>' + esc(KIND[k][1]) + '</span></div>' : '<button class="mini cttipb" data-a="s-ct" data-do="tip">' + icon('star') + ' Truc</button>') +
        '<div class="qopts">' + x.o.map(function (oi) { return '<button class="qopt ' + (!fb ? '' : oi === 0 ? 'right' : oi === r.a ? 'wrong' : 'dim') + '" data-a="s-ct" data-do="kies" data-i="' + oi + '"' + (fb ? ' disabled' : '') + '>' + esc(q[2][oi]) + '</button>'; }).join('') + '</div></section>' +
        (fb ? dock(note(ok, ok ? 'Goed!' : 'Nog niet. Het is: ' + esc(q[2][0]), esc(q[3])), (q[4] ? '<button class="btn ghost" data-a="s-ct" data-do="bewijs">' + icon('eye') + ' Kijk in de tekst</button>' : '') + nextBtn()) : '');
    }

    /* ---------- leestekens ---------- */
    function tekHome(p, g) {
      return back() + '<section class="card"><h1>Leestekens</h1><p>Zonder leestekens is een zin een puzzel. Jij maakt hem goed.</p></section><button class="card go primary" data-a="s-ct" data-do="start" data-m="teken"><span class="playdot">' + icon('play') + '</span><div><b>' + (g.les.meting ? 'Oefen 8 zinnen' : 'Eerst even kijken wat je al kunt') + '</b><small>' + (g.les.meting ? 'Een beetje nieuw en een beetje herhalen' : TEK.length * 2 + ' korte vragen. Fout is niet erg.') + '</small></div></button>' +
        '<section class="card"><h2>' + icon('book') + ' De ' + TEK.length + ' regels</h2><div class="tlist">' + TEK.map(function (d, i) { var x = pct(g, TL.filter(function (z) { return z.d === d; })); return '<button class="trow" data-a="s-ct" data-do="regel" data-id="' + d.id + '"><span class="tn ' + (x > .95 ? 'done' : '') + '">' + (i + 1) + '</span><span class="tt">' + esc(d.naam) + '<small class="tsub">' + esc(d.vb) + '</small></span><span class="dots">' + [1, 2, 3].map(function (k) { return '<i class="' + (x * 3 >= k - .01 ? 'on' : '') + '"></i>'; }).join('') + '</span></button>'; }).join('') + '</div><p class="small">Tik op een regel om alleen die te oefenen.</p></section>';
    }
    function mk(d, z, m) {
      var it = { id: z.id, d: d, s: z.s, m: d.kies ? 'kies' : m };
      if (it.m === 'kies') {
        if (d.id === 'vraag') {
          var e = z.s.slice(-1), l = H.shuffle(d.z.filter(function (s) { return s.slice(-1) !== e; }));
          if (e === '.') l = H.shuffle(d.z.filter(function (s) { return s.slice(-1) === '?'; }));
          it.v = e === '.' ? 'Achter welke zin moet een punt?' : 'Achter welke zin moet een ' + (e === '?' ? 'vraagteken?' : 'uitroepteken?');
          it.o = H.shuffle([z.s].concat(l.slice(0, 3))); it.kaal = true;
        } else { it.v = d.vraag; it.o = H.shuffle([z.s].concat(H.shuffle(wrongs(d, z.s)).slice(0, 3))); }
      } else { var b = bare(d, z.s); it.w = b.words; it.g = b.gaps; it.sel = null; }
      return it;
    }
    function startTeken(p, g, only) {
      if (only && !TEK.some(function (d) { return d.id === only; })) only = undefined;
      var list = [], of = function (d) { return TL.filter(function (z) { return z.d === d; }); };
      if (!g.les.meting && !only) { TEK.forEach(function (d) { H.shuffle(of(d)).slice(0, 2).forEach(function (z) { list.push(mk(d, z, 'kies')); }); }); begin('teken', H.shuffle(list), 'Leestekens: wat kun je al?'); S.run.meting = true; prepTek(); return; }
      var d = only ? TEK.filter(function (x) { return x.id === only; })[0] : TEK.slice().sort(function (a, b) { var x = Math.round(pct(g, of(a)) * 6), y = Math.round(pct(g, of(b)) * 6); return x - y || TEK.indexOf(a) - TEK.indexOf(b); })[0];
      var by = function (l) { return H.shuffle(l).sort(function (a, b) { return H.box(g, a) - H.box(g, b); }); }, mine = by(of(d)).slice(0, only || TEK.length < 3 ? 7 : 4);
      list.push({ m: 'les', d: d }); mine.forEach(function (z, i) { list.push(mk(d, z, i === 0 ? 'kies' : 'zet')); });
      if (!only) { var due = by(TL.filter(function (z) { var r = g.q[z.id]; return z.d !== d && r && r.d <= H.day(); })), rest = by(TL.filter(function (z) { return z.d !== d && due.indexOf(z) < 0 && g.q[z.id]; })); H.shuffle(due.concat(rest).slice(0, 4)).forEach(function (z) { list.push(mk(z.d, z, H.box(g, z) >= 2 ? 'zet' : 'kies')); }); }
      begin('teken', list, 'Leestekens: ' + d.naam); prepTek();
    }
    function prepTek() { var r = S.run; r.a = null; r.try = 0; r.bad = null; if (c.zf) c.zf.mark(); var it = r.list[r.i]; if (it && it.m === 'les') c.speak(it.d.naam + '. ' + it.d.les); else if (it && klein() && it.m === 'kies') setTimeout(function () { if (S.run === r && r.list[r.i] === it) c.speak(it.v); }, 300); }
    function strip(s) { return s.replace(/[.?!]$/, ''); }
    function tekView(p, g) {
      var r = S.run; if (r.done) return endCard(p, r, r.meting ? '<p>Nu weet ik wat we het eerst gaan oefenen.</p>' : r.wrong.length ? '<div class="sp-wrong"><p><b>Kijk nog eens naar:</b></p>' + r.wrong.map(function (s) { return '<p>' + esc(s) + '</p>'; }).join('') + '</div>' : '<p>Alles goed!</p>');
      var it = r.list[r.i], fb = r.a !== null;
      if (it.m === 'les') return top(r) + '<section class="card sp-rule"><p class="eyebrow">De regel</p><h1>' + esc(it.d.naam) + sayBtn() + '</h1><p>' + esc(it.d.les) + '</p><p class="rule">' + esc(it.d.vb) + '</p></section>' + dock('', nextBtn('Ik snap het'));
      if (it.m === 'kies') { var ok = r.a === it.s; return top(r) + '<section class="card squiz tq"><p class="eyebrow">' + esc(it.d.naam) + '</p><h2 class="qq">' + esc(it.v) + sayBtn() + '</h2><div class="qopts">' + it.o.map(function (o, i) { return '<button class="qopt zin ' + (!fb ? '' : o === it.s ? 'right' : o === r.a ? 'wrong' : 'dim') + '" data-a="s-ct" data-do="tkies" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(it.kaal && !fb ? strip(o) : o) + '</button>'; }).join('') + '</div></section>' + (fb ? dock(note(ok, ok ? 'Goed!' : 'Nog niet. Kijk naar de groene zin.', esc(it.d.les)), nextBtn()) : ''); }
      var good = parse(it.s), marks = it.d.marks;
      return top(r) + '<section class="card squiz tq"><p class="eyebrow">Maak de zin goed</p><p class="small">Tik op een woord voor een hoofdletter. Tik op een vakje voor een leesteken.</p><div class="ctzin">' + it.w.map(function (w, i) {
        var wb = r.bad && r.bad.w.indexOf(i) >= 0, gb = r.bad && r.bad.g.indexOf(i) >= 0;
        return '<span class="ctpaar"><button class="ctw' + (wb ? ' bad' : '') + (fb ? ' ok' : '') + '" data-a="s-ct" data-do="cap" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(w) + '</button><button class="ctg' + (it.sel === i ? ' sel' : '') + (it.g[i] ? ' vol' : '') + (gb ? ' bad' : '') + (fb ? ' ok' : '') + '" data-a="s-ct" data-do="gap" data-i="' + i + '" aria-label="Plek na ' + esc(w) + '"' + (fb ? ' disabled' : '') + '>' + esc(it.g[i]) + '</button></span>';
      }).join(' ') + '</div>' + (it.sel !== null && !fb ? '<div class="ctpal"><span class="small">Welk teken komt hier?</span>' + marks.map(function (m) { return '<button class="ctm' + (it.g[it.sel].indexOf(m) >= 0 ? ' on' : '') + '" data-a="s-ct" data-do="mark" data-v="' + m + '" aria-label="' + MN[m] + '">' + m + '</button>'; }).join('') + '<button class="ctm leeg" data-a="s-ct" data-do="mark" data-v="">niets</button></div>' : '') + '</section>' +
        (fb ? dock(note(r.a === 'goed', r.a === 'goed' ? (r.try > 1 ? 'Nu goed!' : 'In één keer goed!') : 'Zo hoort het: ' + esc(it.s), esc(it.d.les)), nextBtn()) : dock(r.bad ? note(false, 'Bijna. Kijk naar de rode plekken.', 'Je mag het nog één keer proberen.') : '', '<button class="btn big" data-a="s-ct" data-do="check">Klaar</button>'));
    }
    var MN = { '.': 'punt', ',': 'komma', '?': 'vraagteken', '!': 'uitroepteken', ':': 'dubbele punt', '‘': 'aanhalingsteken openen', '’': 'aanhalingsteken sluiten' };
    function check(p, g) {
      var r = S.run, it = r.list[r.i], good = parse(it.s), b = { w: [], g: [] }; if (r.a !== null) return;
      if (!it.g.some(Boolean)) { c.toast('Zet eerst een leesteken. Tik op een vakje.'); return; }
      it.w.forEach(function (w, i) { if (w !== good.words[i]) b.w.push(i); if (norm(it.g[i]) !== norm(good.gaps[i])) b.g.push(i); });
      var ok = !b.w.length && !b.g.length; r.try++;
      if (r.try === 1) { count(p, g, ok); H.learnRaw(g, it.id, ok); if (!ok) r.wrong.push(it.s); }
      if (ok) { r.a = 'goed'; r.bad = null; it.sel = null; c.speak('Goed zo!'); } else if (r.try >= 2) { r.a = 'fout'; r.bad = null; it.w = good.words; it.g = good.gaps; it.sel = null; } else { r.bad = b; it.sel = null; }
      c.save(); c.render();
    }

    /* ---------- zinnendictee ---------- */
    function dicHome(p, g) {
      var hard = DL.filter(function (x) { var r = g.q[x.id]; return r && r.b <= 1 && r.ok < r.n; });
      return back() + '<section class="card"><h1>Zinnendictee</h1><p>Je hoort een zin. Dan hoor je één woord nog een keer. Dat woord schrijf je op.</p></section><button class="card go primary" data-a="s-ct" data-do="start" data-m="dictee"><span class="playdot">' + icon('play') + '</span><div><b>Start: 10 woorden</b><small>Zet het geluid aan</small></div></button>' + (hard.length ? '<section class="card"><h2>' + icon('star') + ' Deze komen terug</h2><p>' + hard.map(function (x) { return esc(x.w); }).join(', ') + '</p></section>' : '');
    }
    function startDic(p, g) {
      var cats = {}, out = [], d = H.day(), due = H.shuffle(DL.filter(function (x) { var r = g.q[x.id]; return r && r.d <= d; })).sort(function (a, b) { return H.box(g, a) - H.box(g, b); }), fresh = H.shuffle(DL.filter(function (x) { return !g.q[x.id]; })), rest = H.shuffle(DL.filter(function (x) { return g.q[x.id] && due.indexOf(x) < 0; }));
      var add = function (l, max, uniq) { l.forEach(function (x) { if (out.length >= max || out.indexOf(x) >= 0 || (uniq && cats[x.cat])) return; cats[x.cat] = 1; out.push(x); }); };
      add(due, 5, true); add(fresh, 10, true); add(due, 10); add(fresh, 10); add(rest, 10);
      begin('dictee', H.shuffle(out), 'Zinnendictee'); prepDic();
    }
    function prepDic() { var r = S.run; r.a = null; r.txt = ''; r.over = false; if (c.zf) c.zf.mark(); setTimeout(sayDic, 250); }
    function sayDic() { var r = S.run, it = r && !r.done && r.m === 'dictee' && r.list[r.i]; if (it) c.speak(it.zin + ' ... Schrijf op: ' + it.w + '.', { force: true }); }
    function mark(x) { var m = dcat(x.cat).mark, w = x.w; if (!m) return esc(w); try { var q = new RegExp(m).exec(w); return q ? esc(w.slice(0, q.index)) + '<mark>' + esc(q[0]) + '</mark>' + esc(w.slice(q.index + q[0].length)) : esc(w); } catch (e) { return esc(w); } }
    function dn(s) { return String(s || '').trim().replace(/[‘’`´]/g, '\'').toLowerCase(); }
    function dicView(p, g) {
      var r = S.run; if (r.done) return endCard(p, r, r.wrong.length ? '<div class="sp-wrong"><p><b>Kijk nog eens naar:</b></p>' + r.wrong.map(function (x) { return '<p class="sp-wrongw">' + mark(x) + ' <span class="small">' + esc(dcat(x.cat).naam) + '</span></p>'; }).join('') + '</div>' : '<p>Alles goed!</p>');
      var it = r.list[r.i], k = dcat(it.cat), fb = r.a !== null, ok = r.a === 'goed';
      return top(r) + '<section class="card squiz center"><p class="eyebrow">Luister en schrijf</p><button class="sp-hear" data-a="s-ct" data-do="zeg" aria-label="Luister nog eens">' + icon('sound') + '<span>Luister</span></button><p class="ctdz">' + esc(it.voor) + '<span class="ctgat">' + (fb ? mark(it) : '. . . . .') + '</span>' + esc(it.na) + '</p>' +
        '<input id="ctin" class="sp-input' + (fb ? (ok ? ' ok' : r.over ? ' ok' : ' bad') : '') + '" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" value="' + esc(r.txt) + '"' + (ok || r.over ? ' disabled' : '') + ' placeholder="' + (fb && !ok ? 'Schrijf het goed over' : 'Typ het woord') + '"><div class="sp-extra">' + (GR < 5 ? [] : GR > 6 ? ['ë', 'é', 'ï', 'ö', 'ü', '\''] : ['ë', 'é', 'ï', '\'']).map(function (ch) { return '<button class="mini" data-a="s-ct" data-do="ins" data-v="' + esc(ch) + '">' + esc(ch) + '</button>'; }).join('') + '</div></section>' +
        dock(fb ? note(ok || r.over, ok ? 'Goed zo!' : r.over ? 'Nu goed!' : 'Bijna. Kijk hoe je het schrijft en typ het over.', esc(k.naam) + ': ' + esc(k.rule)) : '', ok || r.over ? nextBtn() : '<button class="btn big" data-a="s-ct" data-do="dcheck">Klaar</button>');
    }
    function dcheck(p, g) {
      var r = S.run, it = r.list[r.i], el = document.getElementById('ctin'); if (el) r.txt = el.value; if (r.a === 'goed' || r.over) { act({ dataset: { do: 'verder' } }); return; }
      if (!dn(r.txt)) { c.toast('Typ eerst het woord.'); return; }
      var ok = dn(r.txt) === dn(it.w);
      if (r.a === null) { count(p, g, ok); H.learnRaw(g, it.id, ok); r.a = ok ? 'goed' : 'fout'; if (!ok) { r.wrong.push(it); r.txt = ''; c.speak('Bijna. Schrijf het goed over.', { force: true }); } else c.speak('Goed zo!', { force: true }); }
      else if (ok) r.over = true; else { r.txt = ''; c.toast('Kijk goed naar het woord in de zin.'); }
      c.save(); c.render(); setTimeout(function () { var e = document.getElementById('ctin'); if (e && !e.disabled) e.focus(); }, 60);
    }

    /* ---------- ouders ---------- */
    function ouders(p) {
      var gl = G(p, 'lezen'), gr = G(p, 'reken'), gw = G(p, 'woord'), g = gl;
      var kv = function (n, x, w) { return '<div class="kv"><span>' + esc(n) + '</span><b' + (w ? ' class="warnt"' : '') + '>' + x + '</b></div>'; }, ks = Object.keys(KIND).filter(function (k) { return g.t[k] && g.t[k].n; });
      var dc = {}; DL.forEach(function (x) { var r = g.q[x.id]; if (!r) return; var y = dc[x.cat] || (dc[x.cat] = [0, 0]); y[0] += r.ok; y[1] += r.n; });
      return back() + '<section class="card"><h1>Zo gaat het</h1><p class="small">Dit zijn de vaardigheden die scholen halverwege en eind groep ' + p.groep + ' meten, bijvoorbeeld met Leerling in beeld van Cito. De teksten en zinnen zijn voor LeesRijk geschreven. Het zijn geen echte toetsvragen, en een percentage hier is geen Cito-niveau.</p></section>' +
        NI.ouders(p) +
        '<section class="card"><h2>' + icon('eye') + ' Slim lezen</h2>' + kv('Teksten gelezen', Object.keys(g.tx).length + ' van ' + TXT.length) + (ks.length ? ks.sort(function (a, b) { return g.t[a].ok / g.t[a].n - g.t[b].ok / g.t[b].n; }).map(function (k) { var x = g.t[k]; return kv(KIND[k][0], x.ok + ' van ' + x.n + ' goed', x.n >= 3 && x.ok / x.n < .6); }).join('') + '<p class="small">Bovenaan staat wat het lastigst is. Bij minder dan 5 vragen zegt het nog weinig.</p>' : '<p>Nog geen tekst gelezen.</p>') + '</section>' +
        (RK ? '<section class="card"><h2>' + icon('chart') + ' Slim rekenen</h2>' + RK.ouders(gr, kv) + '</section>' : '') +
        (WD ? '<section class="card"><h2>' + icon('book') + ' Woorden</h2>' + WD.ouders(gw, kv) + '</section>' : '') +
        (WW ? '<section class="card"><h2>' + icon('pen') + ' Werkwoorden</h2>' + WW.ouders(g, kv) + '</section>' : '') +
        '<section class="card"><h2>' + icon('split') + ' Leestekens</h2>' + TEK.map(function (d) { var l = TL.filter(function (z) { return z.d === d && g.q[z.id]; }), n = 0, ok = 0; l.forEach(function (z) { n += g.q[z.id].n; ok += g.q[z.id].ok; }); return kv(d.naam, n ? ok + ' van ' + n + ' goed' : 'nog niet geoefend', n >= 3 && ok / n < .6); }).join('') + '</section>' +
        '<section class="card"><h2>' + icon('pen') + ' Zinnendictee</h2>' + (Object.keys(dc).length ? Object.keys(dc).sort(function (a, b) { return dc[a][0] / dc[a][1] - dc[b][0] / dc[b][1]; }).slice(0, 10).map(function (k) { return kv(dcat(k).naam, dc[k][0] + ' van ' + dc[k][1] + ' goed', dc[k][0] / dc[k][1] < .6); }).join('') : '<p>Nog niet geoefend.</p>') + '</section>' +
        (OT ? '<section class="card"><h2>' + icon('timer') + ' Oefentoetsen</h2>' + OT.ouders(G(p, 'toets')) + '</section>' : '') +
        '<section class="card"><h2>' + icon('heart') + ' Tip</h2><p>Laat je kind na een fout hardop vertellen waaraan je het antwoord kunt zien. Dat helpt meer dan nog een tekst. Leg dit overzicht naast het rapport van school: groeien dezelfde onderdelen?</p></section>';
    }

    /* ---------- acties ---------- */
    document.addEventListener('input', function (e) { if (e.target.id === 'ctin' && S.run) S.run.txt = e.target.value; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'ctin' && S.run) { e.preventDefault(); act({ dataset: { do: 'dcheck' } }); } });
    function start(p, g, m) { S.on = m; if (m === 'puzzel') { S.run = null; c.speak('Kies een wereld.'); } else if (m === 'reken') RK.start(p, g); else if (m === 'woord') WD.start(p, g); else if (m === 'werkw') WW.start(p, g); else if (m === 'lezen') startLees(p, g, nextText(g)); else if (m === 'teken') startTeken(p, g); else startDic(p, g); }
    function act(b) {
      var p = c.P(); if (!p) return; var d = b.dataset, r = S.run, it = r && r.list[r.i], i = +d.i, up = true;
      if (d.do === 'verder' && wachtNog(r)) return;
      if (d.do === 'herh') { if (r && r.herh === 'intro') herhStart(); c.render(); window.scrollTo(0, 0); return; }
      if (NI && NI.act(d, p)) return;
      var g = G(p, /^ot/.test(d.do) ? 'toets' : d.do === 'tekst' ? 'lezen' : d.do === 'regel' ? 'teken' : /^(rsoort|pzwereld)$/.test(d.do) ? 'reken' : d.do === 'wregel' ? 'werkw' : /^(open|start)$/.test(d.do) ? d.m : 0);
      if (OT && OT.act(d, p, g)) return;
      if (RK && RK.act(d, p, g)) return;
      if (WD && WD.act(d, p, g)) return;
      if (WW && WW.act(d, p, g)) return;
      switch (d.do) {
        case 'open': S.on = d.m; S.run = null; break;
        case 'ouders': S.on = 'ouders'; S.run = null; break;
        case 'rondje': { var rn = rondje(p).next; if (!rn) return; if (c.go) c.go('school'); start(p, G(p, rn), rn); } break;
        case 'vandaag': if (c.go) c.go('school'); { var tm = today(p); start(p, G(p, tm), tm); } break;
        case 'start': start(p, g, d.m); break;
        case 'tekst': startLees(p, g, TXT.filter(function (t) { return t.id === d.id; })[0]); break;
        case 'regel': startTeken(p, g, d.id); break;
        case 'dicht': case 'stop': c.stopSpeak(); if (d.do === 'dicht') p.planRun = null; if (r && !r.done && c.zf && c.zf.current()) { var qr = c.zf.end({ flags: ['gestopt'] }); if (qr && !qr.n) p.act.pop(); c.save(); } S.run = null; if (d.do === 'dicht') S.on = null; break;
        case 'zeg': if (r.m === 'dictee') sayDic(); else if (r.m === 'lezen') c.speak(it.q[1], { force: true }); else c.speak(it.m === 'les' ? it.d.naam + '. ' + it.d.les : it.v, { force: true }); return;
        case 'voorlees': r.voor = true; c.speak(r.t.titel + '. ' + r.t.tekst.replace('[[1]]', ' open plek. ').replace(/[*_]/g, ''), { force: true }); return;
        case 'tip': r.tip = true; up = false; break;
        case 'bewijs': { var m = document.querySelector('.bew'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
        case 'kies': if (r.a !== null) return; r.a = i; { var ok = i === 0, k = kind(it.q), x = g.t[k] || (g.t[k] = { n: 0, ok: 0 }); x.n++; if (ok) x.ok++; else r.wrong.push(k); g.lr = (Array.isArray(g.lr) ? g.lr : []).concat(ok ? 1 : 0).slice(-24); count(p, g, ok); c.save(); c.speak(ok ? 'Goed!' : 'Nog niet.'); } up = false; break;
        case 'tkies': if (r.a !== null) return; r.a = it.o[i]; { var o2 = r.a === it.s; count(p, g, o2); H.learnRaw(g, it.id, o2); if (r.meting && o2) g.q[it.id].b = 2; if (!o2) r.wrong.push(it.s); c.save(); c.speak(o2 ? 'Goed zo!' : 'Nog niet.'); } up = false; break;
        case 'cap': if (r.a !== null) return; { var w = it.w[i]; it.w[i] = /^[A-Z]/.test(w) ? low(w) : cap(w); r.bad = null; } up = false; break;
        case 'gap': if (r.a !== null) return; it.sel = it.sel === i ? null : i; r.bad = null; up = false; break;
        case 'mark': { var cur = it.g[it.sel], v = d.v; if (!v) it.g[it.sel] = ''; else if (it.d.id === 'praat') it.g[it.sel] = cur.indexOf(v) >= 0 ? cur.replace(v, '') : norm((/[.?!]/.test(v) ? cur.replace(/[.?!]/g, '') : cur) + v); else it.g[it.sel] = cur === v ? '' : v; if (it.d.id !== 'praat') it.sel = null; up = false; break; }
        case 'check': check(p, g); return;
        case 'dcheck': dcheck(p, g); return;
        case 'ins': { var el = document.getElementById('ctin'); if (!el || el.disabled) return; var s0 = el.selectionStart == null ? el.value.length : el.selectionStart; el.value = el.value.slice(0, s0) + d.v + el.value.slice(el.selectionEnd == null ? s0 : el.selectionEnd); r.txt = el.value; el.focus(); try { el.setSelectionRange(s0 + 1, s0 + 1); } catch (e) { } return; }
        case 'verder':
          c.stopSpeak(); r.i++;
          if (r.i >= r.list.length) { if (r.m === 'lezen') g.tx[r.t.id] = { d: H.day(), ok: r.ok, n: r.n, voor: r.voor ? 1 : 0 }; if (r.meting) g.les.meting = H.day(); finish(p, g); }
          else if (r.m === 'lezen') { var pv = r.list[r.i - 1].q[0] === 'voorspel'; prepLees(g); c.render(); if (!pv) { var qv = document.getElementById('ctvraag'); if (qv) qv.scrollIntoView({ block: 'end' }); } else window.scrollTo(0, 0); return; }
          else if (r.m === 'teken') prepTek(); else prepDic();
          break;
        default: return;
      }
      c.render(); if (up) window.scrollTo(0, 0);
      var inp = document.getElementById('ctin'); if (inp && !inp.disabled && d.do !== 'ins') inp.focus();
    }
    var XX = { klein: klein, groep: function () { return GR; }, S: S, G: G, begin: begin, finish: finish, count: count, endCard: endCard, top: top, dock: dock, note: note, nextBtn: nextBtn, magVerder: function () { return !wachtNog(S.run); }, dcat: dcat, back: back, sayBtn: sayBtn };
    if (window.LR_REKEN) RK = window.LR_REKEN(c, H, XX);
    if (window.LR_WOORDEN) WD = window.LR_WOORDEN(c, H, XX);
    if (window.LR_WERKWOORDEN) WW = window.LR_WERKWOORDEN(c, H, XX);
    if (window.LR_NIVEAU) NI = window.LR_NIVEAU(c, H, XX);
    mods();
    if (window.LR_TOETS && RK) OT = window.LR_TOETS(c, H, XX, { dcat: dcat });
    return {
      view: function (p) { return S.on ? view(p) : null; }, tiles: tiles, act: act, today: today, niv: function () { return NI; }, rondje: rondje, rondjeKaart: rondjeKaart, heeft: function (g) { return g === 6 || !!ALLETXT[g]; }, done: function (p, m) { return G(p, m).last[m] === H.day(); }, naam: function (m) { return NM[m]; }, wat: function (m) { return m === 'werkw' ? 'Een regel en negen zinnen, ongeveer 6 minuten.' : m === 'woord' ? 'Nieuwe woorden en woorden van vorige keer, ongeveer 6 minuten.' : m === 'reken' ? 'Acht sommen met plaatjes en verhalen, ongeveer ' + (klein() ? 5 : 8) + ' minuten.' : m === 'lezen' ? 'Eén tekst met vragen, ongeveer ' + (klein() ? 4 : 8) + ' minuten.' : m === 'teken' ? 'Acht zinnen goed maken, ongeveer 5 minuten.' : 'Tien woorden schrijven. Zet het geluid aan.'; },
      plan: function (p) { var m = today(p); return { k: 'cito', m: m, label: label(m), a: 'data-a="s-ct" data-do="vandaag"' }; },
      busy: function () { return !!(S.run && !S.run.done) || !!(OT && S.on === 'toets' && OT.busy()); }, toets: function () { return OT; }, reset: function () { if (OT) OT.reset(); if (S.on === 'toets' && OT && OT.busy()) return; if (!S.run || S.run.done) { S.run = null; S.on = null; } }, state: function () { return S; }
    };
  };
})();
