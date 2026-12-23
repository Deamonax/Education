/* TaalThuis: rondjes van ongeveer 5 minuten. Een rondje mengt woorden, luisteren, zinnen bouwen, grammatica, KNM en spreken binnen één thema.
   Opbouw: even opwarmen met oude woorden, 3 nieuwe woorden leren, ermee spelen, ze gebruiken, en één ding hardop zeggen. Fouten komen aan het eind één keer terug.
   Elk rondje brengt je naar de volgende stad op de reis door Nederland. TT_RONDJE_PURE is te testen zonder scherm (tools/test_rondje.js). */
(function () {
  'use strict';
  var REIS = [['Amsterdam', 'De hoofdstad van Nederland. Er zijn meer dan duizend bruggen.'], ['Haarlem', 'Hier is het oudste museum van Nederland: het Teylers Museum.'], ['Alkmaar', 'In de lente en zomer is hier elke week een beroemde kaasmarkt.'], ['Den Helder', 'Hier vertrekt de boot naar het eiland Texel.'], ['Leeuwarden', 'De hoofdstad van Friesland. Veel mensen spreken hier ook Fries, een eigen taal.'], ['Groningen', 'Een echte studentenstad. De hoge toren heet de Martinitoren.'], ['Assen', 'Elk jaar komen hier veel mensen kijken naar de motorraces: de TT.'], ['Zwolle', 'Een oude handelsstad. Vroeger kwamen hier schepen uit heel Noord-Europa.'], ['Enschede', 'De grootste stad van Twente, vlak bij Duitsland.'], ['Apeldoorn', 'Hier staat Paleis Het Loo. Vroeger woonde de koninklijke familie er.'], ['Arnhem', 'In het Openluchtmuseum zie je hoe mensen vroeger leefden.'], ['Nijmegen', 'Elke zomer lopen hier duizenden mensen de Vierdaagse: vier dagen wandelen.'], ['Venlo', 'Een gezellige stad in Limburg. Duitsland is heel dichtbij.'], ['Maastricht', 'De stad ligt in het zuiden, aan de Maas. België is om de hoek.'], ['Eindhoven', 'Hier begon Philips in 1891 met het maken van lampen.'], ['Tilburg', 'Elke zomer is hier een enorme kermis.'], ['\'s-Hertogenbosch', 'Je mag ook Den Bosch zeggen. Probeer een Bossche bol, met chocola en slagroom.'], ['Breda', 'In de Grote Kerk liggen familieleden van Willem van Oranje.'], ['Middelburg', 'De hoofdstad van Zeeland. Deze provincie heeft veel water en stranden.'], ['Dordrecht', 'Een heel oude stad tussen de rivieren.'], ['Rotterdam', 'Hier is de grootste haven van Europa.'], ['Delft', 'Bekend van het blauw-witte aardewerk. Hier woonde de schilder Vermeer.'], ['Den Haag', 'Hier werken de regering en de Tweede Kamer.'], ['Leiden', 'Hier is de oudste universiteit van Nederland, uit 1575.'], ['Gouda', 'Bekend van de kaas, en ook van de stroopwafels.'], ['Utrecht', 'De Domtoren is 112 meter hoog. Je kunt naar boven lopen.'], ['Amersfoort', 'In het centrum staat een oude poort, de Koppelpoort.'], ['Lelystad', 'Dit was vroeger water! De provincie Flevoland is nieuw land.']];
  function norm(s) { return String(s || '').toLowerCase().replace(/[.,!?;:"“”'’()]/g, '').replace(/\s+/g, ' ').trim(); }
  /* zin met een gat op de plek van het woord; null als het woord er niet precies zo in staat */
  function gat(c) { var w = c.bare.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + w + ')(?![A-Za-zÀ-ÿ])', 'i').exec(c.ex); if (!m) return null; var i = m.index + m[1].length; return [c.ex.slice(0, i), c.ex.slice(i, i + m[2].length), c.ex.slice(i + m[2].length)]; }
  function kaal(c) { return c.ex.replace(/[.!?]$/, '').split(' '); }
  function sh(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* o: { oud: [kaarten om te herhalen], nieuw: [nieuwe kaarten], alle: alle kaarten, gram, knm, lu, tel (rondjes gedaan), glos(c), typ(c), stem, r } */
  function maak(o) {
    var r = o.r || Math.random, S = [], oud = o.oud.slice(0, o.nieuw.length ? 3 : 8), nw = o.nieuw.slice(0, 3);
    function anders(c, n, f) { var z = {}; z[f(c)] = 1; var l = []; sh(o.alle, r).sort(function (a, b) { return (b.th === c.th) - (a.th === c.th); }).forEach(function (x) { if (l.length < n && x !== c && f(x) && !z[f(x)]) { z[f(x)] = 1; l.push(x); } }); return l; }
    function hoor(c) { var g = o.glos(c); return { t: 'hoor', c: c, op: g ? 'b' : 'w', o: sh([c].concat(anders(c, 3, function (x) { return g ? o.glos(x) : x.k; })), r) }; }
    function gatS(c) { var g = gat(c); if (!g) return null; var l = sh(o.alle, r).filter(function (x) { return x !== c && x.th !== c.th && x.bare.split(' ').length === c.bare.split(' ').length && /^(de|het) /.test(x.k) === /^(de|het) /.test(c.k); }).slice(0, 3); return l.length < 3 ? null : { t: 'gat', c: c, g: g, o: sh([c].concat(l), r) }; }
    function bouw(c) { var k = kaal(c); return k.length < 4 || k.length > 9 || new Set(k.map(norm)).size !== k.length ? null : { t: 'bouw', c: c, tegels: sh(k, r), goed: k }; }
    function een(c, i) { var l = i % 2 ? [gatS(c), bouw(c)] : [bouw(c), gatS(c)]; return l.filter(Boolean)[0] || hoor(c); }
    oud.slice(0, 2).forEach(function (c, i) { S.push(o.typ(c) && o.glos(c) ? { t: 'typ', c: c } : i ? een(c, 1) : hoor(c)); });
    nw.forEach(function (c) { S.push({ t: 'nieuw', c: c }); });
    var paar = nw.concat(oud).concat(anders(nw[0] || oud[0], 4, function (x) { return x.k; }).filter(function (x) { return o.bekend(x); })).filter(function (x, i, a) { return a.indexOf(x) === i && (o.glos(x) || gat(x)); }).slice(0, 4);
    if (paar.length >= 3) S.push({ t: 'paar', l: sh(paar, r), rr: sh(paar, r) });
    if (nw[0]) S.push(hoor(nw[0]));
    var ex = [o.gram, o.lu, o.knm].filter(Boolean), e1 = ex.length ? ex[o.tel % ex.length] : null, e2 = ex.length > 1 ? ex[(o.tel + 1) % ex.length] : null;
    if (e1) S.push(e1);
    if (nw[1]) S.push(een(nw[1], 1)); if (nw[2]) S.push(een(nw[2], 0));
    oud.slice(2).forEach(function (c, i) { S.push(een(c, i)); });
    if (e2) S.push(e2);
    var z = sh(nw.concat(oud), r).filter(function (c) { return kaal(c).length <= 10; })[0]; if (z && o.stem) S.push({ t: 'zeg', c: z });
    return S;
  }
  /* hoeveel woorden van de zin zijn gezegd (0-100) */
  function gezegd(zin, tekst) { var a = norm(zin).split(' '), b = norm(tekst).split(' '), n = 0; a.forEach(function (w) { var i = b.indexOf(w); if (i >= 0) { n++; b.splice(i, 1); } }); return Math.round(100 * n / a.length); }
  window.TT_RONDJE_PURE = { maak: maak, gat: gat, gezegd: gezegd, REIS: REIS, norm: norm };

  window.TT_RONDJE = function (X) {
    var esc = X.esc, K = window.TT_KAART;
    function reis(p) { return p.reis | 0; }
    function stad(n) { return REIS[n % REIS.length]; }
    function kaart(p, vers) {
      var n = reis(p), i = n % REIS.length, s = '<svg class="kaart" viewBox="0 0 ' + K.w + ' ' + K.h + '" role="img" aria-label="Je reis door Nederland, je bent in ' + stad(n)[0] + '">';
      K.p.forEach(function (d) { s += '<path class="kp" d="' + d + '"/>'; });
      var pt = REIS.map(function (x) { return K.d[x[0]]; }); s += '<path class="kr" d="M' + pt.map(function (q) { return q.join(' '); }).join('L') + 'Z"/>'; if (i) s += '<path class="kg" d="M' + pt.slice(0, i + 1).map(function (q) { return q.join(' '); }).join('L') + '"/>';
      if (vers && i) s += '<path class="kv" pathLength="1" d="M' + pt[i - 1].join(' ') + 'L' + pt[i].join(' ') + '"/>';
      pt.forEach(function (q, j) { s += '<circle class="' + (j < i || n >= REIS.length ? 'kd' : j === i ? 'kn' : 'kz') + '" cx="' + q[0] + '" cy="' + q[1] + '" r="' + (j === i ? 13 : 7) + '"/>'; });
      var q = pt[i], links = q[0] > K.w * .62; s += '<text class="kt" x="' + (q[0] + (links ? -20 : 20)) + '" y="' + (q[1] + 9) + '" text-anchor="' + (links ? 'end' : 'start') + '">' + esc(REIS[i][0]) + '</text>'; return s + '</svg>';
    }
    function vandaag(p) { return p.rd && p.rd.d === X.day() ? p.rd.n | 0 : 0; }
    function start(th) {
      var p = X.P(), C = X.kaarten(), nw = X.nieuw(p, th), ths = nw.map(function (c) { return c.th; }).filter(function (x, i, a) { return a.indexOf(x) === i; }), thema = th || (ths.length ? ths[Math.floor(reis(p) / 2) % ths.length] : null), due = X.due(p).filter(function (c) { return !th || c.th === th; });
      var nieuw = nw.filter(function (c) { return c.th === thema; }).slice(0, due.length > 14 ? 1 : 3), oud = X.shuffle(due);
      var min = nieuw.length ? 3 : 8; if (oud.length < min) oud = oud.concat(X.shuffle(C.filter(function (c) { return p.w[c.k] && p.w[c.k].b > 0 && oud.indexOf(c) < 0 && (!th || c.th === th); })).slice(0, min - oud.length));
      if (!nieuw.length && !oud.length) { X.toast('Hier is nu niets te oefenen.'); return; }
      var GR = X.gram(), g = GR.slice().sort(function (a, b) { var x = p.gr[a.id], y = p.gr[b.id]; return (x ? x.n : 0) - (y ? y.n : 0); })[reis(p) % Math.min(3, GR.length)], gi = g ? X.shuffle(g.kies)[0] : null;
      var kn = X.knm(p), lu = X.lu(p);
      var S = maak({ oud: oud, nieuw: nieuw, alle: C, tel: reis(p), glos: function (c) { return X.glos(c, p); }, typ: function (c) { return p.w[c.k] && p.w[c.k].b >= 3; }, bekend: function (c) { return !!p.w[c.k]; }, stem: X.stem(),
        gram: gi ? { t: 'kies', soort: 'Grammatica', v: gi[0], o: X.shuffle(gi[1].map(function (x, i) { return [x, i === gi[2]]; })), uit: gi[3] || g.uitleg, gid: g.id, gk: gi[0] } : null,
        knm: kn ? { t: 'kies', soort: 'Leven in Nederland', v: kn.q[0], o: X.shuffle(kn.q[1].map(function (x, i) { return [x, i === kn.q[2]]; })), uit: kn.q[3], kn: kn.key } : null,
        lu: lu ? { t: 'kies', soort: 'Luisteren', lu: lu, v: lu.vragen[0][0], sit: lu.situatie, o: X.shuffle(lu.vragen[0][1].map(function (x, i) { return [x, i === lu.vragen[0][2]]; })), uit: lu.vragen[0][3] } : null });
      X.go('rondje', { rd: { S: S, i: 0, n: S.length, ok: 0, tot: 0, rij: 0, best: 0, gezien: {}, nieuw: nieuw, th: thema, van: th || null, t0: Date.now(), her: 0 } }); open();
    }
    function st() { return X.V().rd; }
    function open() { var R = st(), s = R && R.S[R.i]; if (!s) return; R.a = null; R.pick = []; R.m = {}; R.links = null; R.mis = null; R.sr = null; R.hoor = ''; X.render(); window.scrollTo(0, 0); setTimeout(function () { if (st() === R && R.S[R.i] === s) { zeg(false); var e = document.getElementById('rdtyp'); if (e) e.focus(); } }, 250); }
    function zeg(lang) { var R = st(), s = R.S[R.i]; if (!s) return; if (s.t === 'nieuw') X.speak(s.c.k + '. ' + s.c.ex); else if (s.t === 'hoor') X.speak(s.c.k); else if (s.t === 'zeg' || s.t === 'bouw') X.speak(s.c.ex); else if (s.lu) X.speakLines(s.lu.regels); else if (lang && s.c) X.speak(s.c.ex); }
    function uitslag(ok) {
      var R = st(), s = R.S[R.i], p = X.P(); R.a = ok ? 'goed' : 'fout'; if (!s.her) { R.tot++; if (ok) { R.ok++; R.rij++; R.best = Math.max(R.best, R.rij); } else R.rij = 0; }
      if (s.c && s.t !== 'zeg' && !R.gezien[s.c.k]) { R.gezien[s.c.k] = 1; X.grade(p, s.c, ok); }
      if (s.gid) X.gram1(p, s.gid, s.gk, ok); if (s.kn) X.knm1(p, s.kn, ok);
      if (!ok && !s.her && R.her < 3 && s.t !== 'zeg') { R.her++; var k = Object.assign({}, s, { her: 1 }); if (k.o) k.o = X.shuffle(k.o); if (k.tegels) k.tegels = X.shuffle(k.tegels); R.S.push(k); }
      X.save(); if (s.c && s.t !== 'zeg') X.speak(s.c.ex); X.render();
    }
    function klaar() {
      var R = st(), p = X.P(); R.klaar = true; p.reis = reis(p) + 1; p.rd = { d: X.day(), n: vandaag(p) + 1 }; p.sessions++; R.min = Math.max(1, Math.round((Date.now() - R.t0) / 6e4)); X.save(); X.render(); window.scrollTo(0, 0);
    }
    function volgende() { var R = st(); X.stop(); R.i++; if (R.i >= R.S.length) klaar(); else open(); }
    function kop(R) { return '<div class="rkop"><button class="rx" data-a="rdstop" aria-label="Stoppen">✕</button><div class="rbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(100 * R.i / R.S.length) + '"><i style="width:' + Math.round(100 * R.i / R.S.length) + '%"></i></div><span class="rrij">' + (R.rij >= 3 ? R.rij + ' op rij' : '') + '</span></div>'; }
    function voet(R, ok, t, h) { return '<div class="rvoet ' + (ok ? 'ok' : 'nok') + '"><div><b>' + h + '</b>' + (t ? '<p>' + t + '</p>' : '') + '</div><button class="btn groot" data-a="rdvolg">Verder</button></div>'; }
    var HOI = ['Goed!', 'Precies.', 'Klopt!', 'Heel goed.', 'Ja, dat is het.'];
    function view(p) {
      var R = st(); if (!R) return X.home(p); if (R.klaar) return eind(p, R);
      var s = R.S[R.i], c = s.c, fb = R.a !== null, ok = R.a === 'goed', g = c ? X.gloss(c, p) : '', vraag, body = '', note = ok ? HOI[(R.i * 7) % HOI.length] : 'Bijna.';
      var ow = function (x, j, goed, tekst) { return '<button class="ropt ' + (fb ? goed ? 'good' : R.k === j ? 'wrong' : 'dim' : '') + '" data-a="rdkies" data-i="' + j + '"' + (fb ? ' disabled' : '') + '>' + tekst + '</button>'; };
      if (s.t === 'nieuw') return kop(R) + '<section class="rk mid"><p class="rl">Nieuw woord</p><h1 class="rw">' + esc(c.k) + '</h1>' + (g ? '<p class="rg">' + g + '</p>' : '') + '<p class="rz">' + esc(c.ex) + '</p><button class="btn soft" data-a="rdzeg">🔊 Nog eens</button></section><div class="rvoet"><button class="btn groot" data-a="rdvolg">Ik zeg het na, verder</button></div>';
      if (s.t === 'paar') {
        var vol = Object.keys(R.m).length === s.l.length, rt = function (x) { var y = X.gloss(x, p); if (y) return y; var q = gat(x); return esc(q[0]) + '_____' + esc(q[2]); };
        return kop(R) + '<section class="rk"><p class="rl">Wat hoort bij elkaar?</p><div class="rpaar"><div>' + s.l.map(function (x, j) { return '<button class="ropt ' + (R.m[x.k] ? 'good' : R.links === j ? 'sel' : '') + '" data-a="rdlinks" data-i="' + j + '"' + (R.m[x.k] ? ' disabled' : '') + '>' + esc(x.k) + '</button>'; }).join('') + '</div><div>' + s.rr.map(function (x, j) { return '<button class="ropt ' + (R.m[x.k] ? 'good' : R.mis === j ? 'wrong' : '') + '" data-a="rdrechts" data-i="' + j + '"' + (R.m[x.k] ? ' disabled' : '') + '>' + rt(x) + '</button>'; }).join('') + '</div></div></section>' + (vol ? voet(R, true, '', 'Alle paren gevonden!') : '');
      }
      if (s.t === 'hoor') { vraag = s.op === 'b' ? 'Luister. Wat betekent dit?' : 'Luister. Welk woord hoor je?'; body = '<button class="roor" data-a="rdzeg" aria-label="Luister nog eens">🔊</button><div class="ropts">' + s.o.map(function (x, j) { return ow(x, j, x === c, s.op === 'b' ? X.gloss(x, p) : esc(x.k)); }).join('') + '</div>'; }
      if (s.t === 'gat') { vraag = 'Welk woord past?'; body = '<p class="rz">' + esc(s.g[0]) + '<span class="rgat">' + (fb ? esc(s.g[1]) : '&nbsp;') + '</span>' + esc(s.g[2]) + '</p>' + (g ? '<p class="rg klein">' + g + '</p>' : '') + '<div class="ropts twee">' + s.o.map(function (x, j) { return ow(x, j, x === c, esc(x.bare)); }).join('') + '</div>'; }
      if (s.t === 'bouw') { var vrij = s.tegels.map(function (w, j) { return R.pick.indexOf(j) >= 0 ? '' : '<button class="rteg" data-a="rdteg" data-i="' + j + '">' + esc(w) + '</button>'; }).join(''); vraag = X.stem() ? 'Luister en maak de zin' : 'Maak de zin'; body = '<button class="roor kl" data-a="rdzeg" aria-label="Luister nog eens">🔊</button>' + (g ? '<p class="rg klein">Met: ' + esc(c.k) + ', ' + g + '</p>' : '') + '<div class="rbak' + (fb ? ok ? ' good' : ' wrong' : '') + '">' + (R.pick.length ? R.pick.map(function (j, n) { return '<button class="rteg" data-a="rdterug" data-i="' + n + '"' + (fb ? ' disabled' : '') + '>' + esc(s.tegels[j]) + '</button>'; }).join('') : '<span class="muted">Tik op de woorden</span>') + '</div>' + (fb ? '' : '<div class="rvrij">' + vrij + '</div>'); }
      if (s.t === 'typ') { vraag = 'Typ het Nederlandse woord'; body = '<p class="rg">' + g + '</p><input type="text" id="rdtyp" class="rin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"' + (fb ? ' disabled' : '') + ' value="' + esc(R.txt || '') + '">'; }
      if (s.t === 'kies') { vraag = s.lu ? 'Luister en kies' : s.soort; body = (s.lu ? '<p class="muted">' + esc(s.sit) + '</p><button class="roor" data-a="rdzeg" aria-label="Luister nog eens">🔊</button>' : '') + '<p class="rz">' + esc(s.v) + '</p><div class="ropts">' + s.o.map(function (x, j) { return ow(x, j, x[1], esc(x[0])); }).join('') + '</div>'; }
      if (s.t === 'zeg') { vraag = 'Zeg deze zin hardop'; var luis = R.sr && !fb; body = '<p class="rz groot">' + esc(c.ex) + '</p><div class="rknop"><button class="btn soft" data-a="rdzeg">🔊 Hoor de zin</button></div>' + (fb ? '' : luis ? '<p class="rluis">Ik luister ...</p>' : '') + (R.hoor ? '<p class="muted">Ik hoorde: ' + esc(R.hoor) + '</p>' : ''); return kop(R) + '<section class="rk"><p class="rl">' + vraag + '</p>' + body + '</section>' + (fb ? voet(R, true, '', R.pct >= 80 ? 'Heel duidelijk!' : R.pct >= 40 ? 'Goed geprobeerd. Het meeste was te verstaan.' : 'Mooi dat je het zei.') : '<div class="rvoet">' + (luis ? '<button class="btn groot" data-a="rdzstop">Klaar met praten</button>' : '<button class="btn groot" data-a="rdzstart">' + (X.sr() ? '🎙️ Ik ga praten' : 'Ik heb het gezegd') + '</button><button class="btn ghost" data-a="rdsla">Nu niet</button>') + '</div>'); }
      var goedTxt = s.t === 'kies' ? esc(s.o.filter(function (x) { return x[1]; })[0][0]) : s.t === 'bouw' ? esc(c.ex) : esc(c.k);
      return kop(R) + '<section class="rk"><p class="rl">' + (s.her ? 'Nog een keer. ' : '') + vraag + '</p>' + body + '</section>' + (fb ? voet(R, ok, (ok ? '' : '<b>' + goedTxt + '</b><br>') + (s.t === 'kies' ? s.lu ? s.lu.regels.map(function (r) { return esc(r[1]); }).join('<br>') : esc(s.uit || '') : s.t === 'bouw' ? '' : esc(c.ex)), note) :
        s.t === 'bouw' ? '<div class="rvoet"><button class="btn groot" data-a="rdbouw"' + (R.pick.length === s.tegels.length ? '' : ' disabled') + '>Controleer</button></div>' : s.t === 'typ' ? '<div class="rvoet"><button class="btn groot" data-a="rdtyp">Controleer</button><button class="btn ghost" data-a="rdweet">Weet ik niet</button></div>' : '');
    }
    function eind(p, R) {
      var x = stad(reis(p)), nd = vandaag(p), doel = p.doelr | 0 || 1;
      return '<section class="rk mid reind"><p class="rl">Rondje klaar in ' + R.min + (R.min === 1 ? ' minuut' : ' minuten') + '</p><h1>Je bent in ' + esc(x[0]) + '!</h1>' + kaart(p, true) + '<p class="rfeit">' + esc(x[1]) + '</p></section>' +
        '<div class="card"><p><b>' + R.ok + ' van de ' + R.tot + '</b> in één keer goed' + (R.best >= 4 ? ', met <b>' + R.best + ' op rij</b>' : '') + '.</p>' + (R.nieuw.length ? '<p>Nieuw geleerd: ' + R.nieuw.map(function (c) { return '<b>' + esc(c.k) + '</b>'; }).join(', ') + '.</p>' : '') + '<p class="muted">' + (nd >= doel ? 'Je doel voor vandaag is gehaald. Morgen komen deze woorden terug.' : 'Nog ' + (doel - nd) + (doel - nd === 1 ? ' rondje' : ' rondjes') + ' voor je doel van vandaag.') + '</p></div>' +
        '<div class="rvoet vast"><button class="btn groot" data-a="' + (nd >= doel ? 'home' : 'rdstart') + '">' + (nd >= doel ? 'Klaar voor vandaag' : 'Volgend rondje') + '</button>' + (nd >= doel ? '<button class="btn ghost" data-a="rdstart"' + (R.van ? ' data-th="' + R.van + '"' : '') + '>Nog een rondje</button>' : '<button class="btn ghost" data-a="home">Stop voor nu</button>') + '</div>';
    }
    var A = {
      rdstart: function (el) { start(el && el.dataset.th || null); }, rdstop: function () { X.go('home'); }, rdvolg: volgende, rdzeg: function () { zeg(true); },
      rdkies: function (el) { var R = st(), s = R.S[R.i], j = +el.dataset.i; if (R.a !== null) return; R.k = j; uitslag(s.t === 'kies' ? s.o[j][1] : s.o[j] === s.c); },
      rdlinks: function (el) { var R = st(), s = R.S[R.i]; R.links = +el.dataset.i; R.mis = null; X.speak(s.l[R.links].k); X.render(); },
      rdrechts: function (el) { var R = st(), s = R.S[R.i], j = +el.dataset.i; if (R.links === null) { X.toast('Kies eerst links een woord.'); return; } if (s.l[R.links] === s.rr[j]) { R.m[s.rr[j].k] = 1; R.links = null; R.mis = null; } else R.mis = j; X.render(); },
      rdteg: function (el) { var R = st(); if (R.a === null) { R.pick.push(+el.dataset.i); X.render(); } }, rdterug: function (el) { var R = st(); if (R.a === null) { R.pick.splice(+el.dataset.i, 1); X.render(); } },
      rdbouw: function () { var R = st(), s = R.S[R.i]; if (R.a === null) uitslag(R.pick.map(function (j) { return s.tegels[j]; }).join(' ') === s.goed.join(' ')); },
      rdtyp: function () { var R = st(), s = R.S[R.i], e = document.getElementById('rdtyp'); if (R.a !== null) { volgende(); return; } if (!e || !e.value.trim()) { X.toast('Typ eerst een woord.'); return; } R.txt = e.value; uitslag(X.typed(s.c, e.value)); },
      rdweet: function () { var R = st(); R.txt = ''; uitslag(false); }, rdsla: volgende,
      rdzstart: function () { var R = st(); if (!X.sr()) { R.pct = 100; uitslag(true); return; } X.stop(); R.sr = X.srStart(); if (!R.sr) { R.pct = 100; uitslag(true); return; } X.render(); setTimeout(function () { if (st() === R && R.sr && R.a === null) A.rdzstop(); }, 12000); },
      rdzstop: function () { var R = st(), s = R.S[R.i], o = R.sr; if (!o) return; X.srStop(o); setTimeout(function () { if (st() !== R || R.a !== null) return; R.hoor = X.srText(o); R.sr = null; R.pct = gezegd(s.c.ex, R.hoor); uitslag(true); }, 700); }
    };
    return { start: start, view: view, A: A, kaart: kaart, stad: stad, reis: reis, vandaag: vandaag };
  };
})();
