/* School > Topografie van Nederland (groep 6): de 100 namen van de Cito-basislijst, plus Noordzee en Rijn als extra.
   Gegevens (items) en scherm (LR_TOPO_UI). Voortgang loopt via dezelfde bakjes als de andere schoolonderwerpen.
   Kaart: topo-kaart.js (gemaakt door tools/topo_kaart.py). */
(function () {
  'use strict';
  /* k: p = provincie, s = stad (stip), v = vlak (gebied, eiland, meer), l = lijn (rivier, kanaal, dijk) */
  function set(cfg) {
    var S = cfg, items = [], byId = {}, naam = {}, LID = cfg.lid; S.items = items; S.byId = byId; S.naam = naam;
    S.delen.forEach(function (d) {
      Object.keys(d[3]).forEach(function (n) {
        var x = d[3][n], k = Array.isArray(x) ? x[0] : d[2];
        var it = { id: 't' + d[0] + '-' + n.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), n: n, k: k, t: d[0], ts: [d[0]], type: 'topo', max: 1, q: n, tip: Array.isArray(x) ? x[1] : x, extra: Array.isArray(x) && !!x[2] };
        it.vol = k === 'p' ? (cfg.deP || '') + (LID[n] || '') + n : (k === 's' && cfg.stad && cfg.stad.indexOf(n) >= 0 ? 'de stad ' : LID[n] || '') + n; items.push(it); byId[it.id] = it; if (k === 'p') naam[n] = it;
      });
    });
    window.LR_SCHOOL_TEXTS[cfg.id] = S.delen.map(function (d) { return { n: d[0], title: d[1], body: '' }; });
    window.LR_SCHOOL.units.push({ id: cfg.id, ui: 'topo', set: S, vak: 'Topografie', title: cfg.titel, sub: cfg.sub, groep: cfg.groep, intro: '', kern: {}, words: [], qs: [], items: items });
    return S;
  }
  window.LR_SCHOOL = window.LR_SCHOOL || { units: [] };
  window.LR_SCHOOL_TEXTS = window.LR_SCHOOL_TEXTS || {};
  window.LR_TOPO_SET = set;

  var DELEN = [
    [1, 'De 12 provincies', 'p', {
      'Groningen': 'Helemaal rechtsboven, boven Drenthe.',
      'Friesland': 'In het Fries heet het Fryslân. Vier Waddeneilanden horen erbij.',
      'Drenthe': 'Hier liggen de hunebedden: heel oude graven van grote stenen.',
      'Overijssel': 'De naam betekent: aan de overkant van de IJssel.',
      'Gelderland': 'De provincie met het meeste land. Hier ligt de Veluwe.',
      'Flevoland': 'De jongste provincie. Vroeger was hier water!',
      'Utrecht': 'Ligt midden in het land.',
      'Noord-Holland': 'Een lange punt omhoog, van Amsterdam tot Den Helder.',
      'Zuid-Holland': 'Hier wonen de meeste mensen van heel Nederland.',
      'Zeeland': 'Linksonder, met overal water ertussen.',
      'Noord-Brabant': 'Onderaan, tussen Zeeland en Limburg.',
      'Limburg': 'Lang en smal, rechtsonder. Hier zijn heuvels.' }],
    [2, 'De hoofdsteden', 's', {
      'Amsterdam': 'De hoofdstad van Nederland. Maar let op: de hoofdstad van Noord-Holland is Haarlem.',
      "Groningen": 'De hoofdstad van Groningen heet ook Groningen.',
      'Leeuwarden': 'De hoofdstad van Friesland.',
      'Assen': 'De hoofdstad van Drenthe. Bekend van de motorraces.',
      'Zwolle': 'De hoofdstad van Overijssel.',
      'Arnhem': 'De hoofdstad van Gelderland. Ligt aan de Nederrijn.',
      'Lelystad': 'De hoofdstad van Flevoland. Genoemd naar meneer Lely, die het plan voor de Afsluitdijk maakte.',
      'Utrecht': 'De hoofdstad van Utrecht heet ook Utrecht. Hier staat de Domtoren.',
      'Haarlem': 'De hoofdstad van Noord-Holland. Dicht bij zee.',
      'Den Haag': 'De hoofdstad van Zuid-Holland. Hier werkt de regering.',
      'Middelburg': 'De hoofdstad van Zeeland.',
      "'s-Hertogenbosch": 'De hoofdstad van Noord-Brabant. Je mag ook Den Bosch zeggen.',
      'Maastricht': 'De hoofdstad van Limburg. Helemaal onderaan, aan de Maas.' }],
    [3, 'De Waddeneilanden', 'v', {
      'Texel': 'Het eerste en grootste eiland. Onthoud TV-TAS: Texel, Vlieland, Terschelling, Ameland, Schiermonnikoog.',
      'Vlieland': 'De V van TV-TAS: het tweede eiland.',
      'Terschelling': 'De tweede T van TV-TAS: het derde eiland.',
      'Ameland': 'De A van TV-TAS: het vierde eiland.',
      'Schiermonnikoog': 'De S van TV-TAS: het laatste eiland.',
      'Waddenzee': 'De zee tussen de eilanden en het land. Bij eb valt een deel droog.',
      'Afsluitdijk': ['l', 'Een dijk van 32 kilometer. Links en boven ligt de Waddenzee, eronder het IJsselmeer.'] }],
    [4, 'Steden in het noorden', 's', {
      'Delfzijl': 'Een havenstad in Groningen, helemaal rechtsboven.',
      'Veendam': 'In Groningen. Hier staken mensen vroeger veen uit de grond.',
      'Drachten': 'In het oosten van Friesland.',
      'Heerenveen': 'In Friesland. Hier is het schaatsstadion Thialf.',
      'Sneek': 'In Friesland. Bekend van het zeilen.',
      'Emmen': 'In Drenthe, dicht bij Duitsland.',
      'Hoogeveen': 'In het zuiden van Drenthe.',
      'Meppel': 'In Drenthe, vlak bij Overijssel.' }],
    [5, 'Steden in het oosten', 's', {
      'Almelo': 'In Twente. De bovenste van de drie: Almelo, Hengelo, Enschede.',
      'Hengelo': 'In Twente, tussen Almelo en Enschede.',
      'Enschede': 'De grootste stad van Twente, vlak bij Duitsland.',
      'Deventer': 'In Overijssel, aan de IJssel. Bekend van de koek.',
      'Kampen': 'In Overijssel, bijna aan het eind van de IJssel.',
      'Zutphen': 'In Gelderland, aan de IJssel, onder Deventer.',
      'Apeldoorn': 'Op de Veluwe. Hier staat paleis Het Loo.',
      'Doetinchem': 'In de Achterhoek, rechts in Gelderland.',
      'Nijmegen': 'Aan de Waal. Een heel oude stad, bekend van de Vierdaagse.',
      'Wageningen': 'Aan de Nederrijn, links van Arnhem.',
      'Almere': 'De grootste stad van Flevoland, vlak bij Amsterdam.',
      'Emmeloord': 'Midden in de Noordoostpolder, in Flevoland.' }],
    [6, 'Rond Amsterdam', 's', {
      'Alkmaar': 'In Noord-Holland. Bekend van de kaasmarkt.',
      'Den Helder': 'Het puntje van Noord-Holland. Hier vaart de boot naar Texel.',
      'Enkhuizen': 'Aan het water. Hier begint de dijk naar Lelystad.',
      'Purmerend': 'Boven Amsterdam.',
      'Zaandam': 'Aan de Zaan, vlak boven Amsterdam. Hier staan veel oude molens.',
      'Amstelveen': 'Vlak onder Amsterdam.',
      'Hilversum': 'Hier worden veel tv-programma\'s gemaakt.',
      'Amersfoort': 'In de provincie Utrecht, aan de rechterkant.',
      'Schiphol': 'Het grootste vliegveld van Nederland.',
      'Haarlemmermeer': ['v', 'Vroeger een groot meer, nu droog land. Schiphol ligt erin.'] }],
    [7, 'Rond Rotterdam', 's', {
      'Rotterdam': 'Hier is de grootste haven van Europa.',
      'Dordrecht': 'Onder Rotterdam. De stad ligt tussen de rivieren.',
      'Delft': 'Tussen Den Haag en Rotterdam. Bekend van het Delfts blauw.',
      'Zoetermeer': 'Rechts van Den Haag.',
      'Leiden': 'Boven Den Haag. Hier is de oudste universiteit van Nederland.',
      'Gouda': 'Bekend van de kaas en de stroopwafels.',
      'Alphen aan den Rijn': 'Tussen Leiden en Utrecht.',
      'Rijnmond': ['v', 'Rotterdam met alle havens. Hier mondt de Rijn uit in zee.'],
      'Randstad': ['v', 'Het drukke gebied met Amsterdam, Den Haag, Rotterdam en Utrecht.'] }],
    [8, 'Steden in het zuiden', 's', {
      'Vlissingen': 'In Zeeland, aan zee. Hier is Michiel de Ruyter geboren.',
      'Terneuzen': 'In Zeeland, onder de Westerschelde.',
      'Bergen op Zoom': 'In Brabant, vlak bij Zeeland.',
      'Roosendaal': 'Tussen Bergen op Zoom en Breda.',
      'Breda': 'In het westen van Brabant.',
      'Tilburg': 'Tussen Breda en Eindhoven. Bekend van de grote kermis.',
      'Eindhoven': 'De grootste stad van Brabant. Hier begon Philips.',
      'Helmond': 'Rechts naast Eindhoven.',
      'Oss': 'Boven in Brabant, rechts van Den Bosch.',
      'Venlo': 'In Limburg, aan de Maas, vlak bij Duitsland.',
      'Roermond': 'In het midden van Limburg. Hier stroomt de Roer in de Maas.',
      'Heerlen': 'In Zuid-Limburg. Hier waren vroeger mijnen.' }],
    [9, 'Rivieren, meren en kanalen', 'l', {
      'IJsselmeer': ['v', 'Het grootste meer van Nederland. Vroeger was het een zee: de Zuiderzee.'],
      'Markermeer': ['v', 'Onder het IJsselmeer. De dijk van Enkhuizen naar Lelystad ligt ertussen.'],
      'Oosterschelde': ['v', 'In Zeeland, de bovenste van de twee. Hier is een dam met deuren tegen hoog water.'],
      'Westerschelde': ['v', 'In Zeeland, de onderste. Grote schepen varen hierdoor naar Antwerpen.'],
      'Maas': 'Komt Limburg binnen bij Maastricht en gaat met een grote bocht langs Brabant.',
      'Waal': 'De drukste rivier. Stroomt langs Nijmegen.',
      'Nederrijn': 'Stroomt langs Arnhem en Wageningen.',
      'Lek': 'Zo heet de Nederrijn verderop, richting Rotterdam.',
      'IJssel': 'Gaat van Arnhem omhoog, langs Zutphen, Deventer en Kampen.',
      'Nieuwe Waterweg': 'De weg voor zeeschepen van zee naar Rotterdam.',
      'Noordzeekanaal': 'De weg voor zeeschepen van zee naar Amsterdam.',
      'Amsterdam-Rijnkanaal': 'Van Amsterdam langs Utrecht naar de Waal.',
      'Noordzee': ['v', 'De grote zee langs de hele kust.', 1],
      'Rijn': ['l', 'Komt uit Duitsland. In Nederland splitst hij in de Waal en de Nederrijn.', 1] }],
    [10, 'Bijzondere gebieden', 'v', {
      'Veluwe': 'Veel bos en hei, in Gelderland. Hier leven herten en wilde zwijnen.',
      'Twente': 'Het oosten van Overijssel, met Almelo, Hengelo en Enschede.',
      'Biesbosch': 'Een natuurgebied met kreken en eilandjes, bij Dordrecht. Hier leven bevers.',
      'Zeeuws-Vlaanderen': 'Het stuk Zeeland onder de Westerschelde. Het zit vast aan België.',
      'Vaalserberg': ['s', 'De hoogste berg van het vasteland: 322 meter. Hier komen drie landen bij elkaar.'] }]
  ];
  var HOOFD = { 'Groningen': 'Groningen', 'Leeuwarden': 'Friesland', 'Assen': 'Drenthe', 'Zwolle': 'Overijssel', 'Arnhem': 'Gelderland', 'Lelystad': 'Flevoland', 'Utrecht': 'Utrecht', 'Haarlem': 'Noord-Holland', 'Den Haag': 'Zuid-Holland', 'Middelburg': 'Zeeland', "'s-Hertogenbosch": 'Noord-Brabant', 'Maastricht': 'Limburg' };
  var ALIAS = { "'s-Hertogenbosch": ['Den Bosch', 'Hertogenbosch'], 'Friesland': ['Fryslân'], 'Den Haag': ["'s-Gravenhage"], 'Nederrijn': ['Neder-Rijn'], 'Biesbosch': ['Biesbos'], 'Alphen aan den Rijn': ['Alphen a/d Rijn', 'Alphen'], 'Noord-Brabant': ['Brabant'] };
  /* lidwoord in de vraag: 'Waar ligt de Randstad?' */
  var LID = {}; 'Waddenzee Afsluitdijk Haarlemmermeer Randstad Oosterschelde Westerschelde Maas Waal Nederrijn Lek IJssel Noordzee Rijn Veluwe Biesbosch Vaalserberg'.split(' ').concat('Nieuwe Waterweg').forEach(function (n) { LID[n] = 'de '; });
  ['IJsselmeer', 'Markermeer', 'Noordzeekanaal', 'Amsterdam-Rijnkanaal'].forEach(function (n) { LID[n] = 'het '; });
  set({ id: 'topo-nl', groep: 6, titel: 'De kaart van Nederland', sub: '100 namen op de kaart: provincies, steden, water en gebieden', kaart: 'LR_TOPO_MAP', delen: DELEN, hoofd: HOOFD, alias: ALIAS, lid: LID, stad: ['Groningen', 'Utrecht'], deP: 'de provincie ', land: 'Nederland', p: 'provincie', dezeP: 'deze provincie', water: true,
    geen: ['Randstad', 'Rijnmond'], dit: ['Schiphol', 'Vaalserberg'], dubbel: ['Groningen', 'Utrecht'], tint: { 'Groningen': 0, 'Friesland': 1, 'Drenthe': 2, 'Overijssel': 3, 'Gelderland': 4, 'Flevoland': 5, 'Utrecht': 0, 'Noord-Holland': 2, 'Zuid-Holland': 1, 'Zeeland': 3, 'Noord-Brabant': 0, 'Limburg': 2 } });

  window.LR_TOPO_UI = function (c, H, ST) {
    var items = ST.items, byId = ST.byId, DELEN = ST.delen, HOOFD = ST.hoofd, ALIAS = ST.alias || {}, GEEN = ST.geen || [], DIT = ST.dit || [], NC = items.filter(function (i) { return !i.extra; }).length, M = window[ST.kaart], esc = c.esc, icon = c.icon, T = { run: null, test: null, race: null, sel: null, vb: null }, timer = null;
    var FULL = [0, 0, M.w, M.h], PROV = items.filter(function (i) { return i.k === 'p'; });
    function deel(n) { return items.filter(function (i) { return i.t === n; }); }
    function pos(it) { return it.k === 's' ? M.D[it.n] : M.C[it.n]; }
    function same(a, b) { return (a.k === 's') === (b.k === 's') && (a.k === 'p') === (b.k === 'p'); }

    /* ---------- kaart ---------- */
    var BB = {}, TINT = ST.tint || {};
    if (!ST.tint) kleur();
    /* buurlanden krijgen verschillende tinten: kies de tint die het verst weg voorkomt */
    function kleur() { PROV.forEach(function (p, n) { var q = M.C[p.n], best = 0, bd = -1; for (var t = 0; t < 6; t++) { var dm = 1e9; PROV.slice(0, n).forEach(function (o) { if (TINT[o.n] === t) { var z = M.C[o.n]; dm = Math.min(dm, Math.hypot(z[0] - q[0], z[1] - q[1])); } }); if (dm > bd) { bd = dm; best = t; } } TINT[p.n] = best; }); }
    function pathBox(d) { var m = d.match(/-?[\d.]+/g).map(Number), b = [1e9, 1e9, -1e9, -1e9]; for (var i = 0; i < m.length; i += 2) { b[0] = Math.min(b[0], m[i]); b[1] = Math.min(b[1], m[i + 1]); b[2] = Math.max(b[2], m[i]); b[3] = Math.max(b[3], m[i + 1]); } return b; }
    function itBox(it) { if (BB[it.id]) return BB[it.id]; var q = M.D[it.n]; return (BB[it.id] = it.k === 's' ? [q[0], q[1], q[0], q[1]] : pathBox(it.k === 'l' ? M.R[it.n] : M.A[it.n])); }
    function zoomTo(list) {
      if (!list.length || list.some(function (i) { return i.extra || (i.k === 'p' && ST.water); })) return FULL;
      var b = [1e9, 1e9, -1e9, -1e9]; list.forEach(function (i) { var x = itBox(i); b = [Math.min(b[0], x[0]), Math.min(b[1], x[1]), Math.max(b[2], x[2]), Math.max(b[3], x[3])]; });
      var pad = 34, w = b[2] - b[0] + 2 * pad, h = b[3] - b[1] + 2 * pad, r = ST.water ? M.w / M.h : Math.max(1.05, Math.min(M.w / M.h, w / h)); if (w / h < r) w = h * r; else h = w / r;
      if (w >= M.w * .92) return FULL;
      if (w < (ST.water ? M.w * .31 : 170)) { w = ST.water ? M.w * .31 : 170; h = w / r; }
      var x0 = Math.max(0, Math.min(M.w - w, (b[0] + b[2] - w) / 2)), y0 = Math.max(0, Math.min(Math.max(0, M.h - h), (b[1] + b[3] - h) / 2));
      return [x0, y0, w, h];
    }
    function shapeOf(it, cls, extra) {
      extra = extra || '';
      if (it.k === 's') { var q = M.D[it.n]; return '<circle class="' + cls + '" cx="' + q[0] + '" cy="' + q[1] + '" ' + extra + '/>'; }
      return '<path class="' + cls + (it.k === 'l' ? ' ln' : '') + '" d="' + (it.k === 'l' ? M.R[it.n] : M.A[it.n]) + '" ' + extra + '/>';
    }
    function label(it, z, cls) { var q = pos(it), fs = 17 * z, w = it.n.length * fs * .58, x = Math.max(T.vbT[0] + w / 2 + 4 * z, Math.min(T.vbT[0] + T.vbT[2] - w / 2 - 4 * z, q[0])), y = q[1] - (it.k === 's' ? 13 : 0) * z; if (y - fs < T.vbT[1]) y = q[1] + 26 * z; return '<text class="tlab ' + (cls || '') + '" x="' + x + '" y="' + y + '" font-size="' + fs + '" stroke-width="' + 4.5 * z + '">' + esc(it.n) + '</text>'; }
    /* o: vb, col(it) kleur per provincie, show[] kandidaten, hot (uitgelicht), good, bad, labels[] */
    function map(o) {
      var vb = o.vb || FULL, z = (ST.water ? vb[2] / M.w : vb[2] / 620) * (o.big || 1) * (window.innerWidth < 600 ? 1.45 : 1), s = '', from = T.vb || vb; T.vbT = vb;
      s += '<rect class="sea" x="-600" y="-600" width="1900" height="1900"/><path class="buren" d="' + M.buren + '"/>';
      PROV.forEach(function (p) { s += '<path class="prov ' + (o.col ? o.col(p) : 'a' + TINT[p.n]) + '" d="' + M.A[p.n] + '" stroke-width="' + 1.1 * z + '"/>'; });
      Object.keys(M.R).forEach(function (n) { var dk = n === '_dijk' || n === 'Afsluitdijk'; s += '<path class="riv' + (dk ? ' dijk' : '') + '" d="' + M.R[n] + '" stroke-width="' + (dk ? 2.4 : 1.7) * z + '"/>'; });
      (o.show || []).forEach(function (i) { if (i.k === 'v' || i.k === 'p') s += shapeOf(i, 'cand ' + (i.k === 'p' ? 'pr ' : '') + (o.st ? o.st(i) : ''), 'data-t="' + i.id + '" stroke-width="' + 1.6 * z + '"'); });
      if (o.tap && !ST.water) (o.show || []).forEach(function (i) { if (i.k === 'l' || i.k === 's') return; var bx = itBox(i), q = pos(i); if (Math.max(bx[2] - bx[0], bx[3] - bx[1]) < 26 * z) s += '<circle class="hit" cx="' + q[0] + '" cy="' + q[1] + '" r="' + 13 * z + '" data-t="' + i.id + '"/>'; });
      (o.show || []).forEach(function (i) { if (i.k === 'l') s += shapeOf(i, 'cand ' + (o.st ? o.st(i) : ''), 'stroke-width="' + 4 * z + '"') + shapeOf(i, 'hit', 'data-t="' + i.id + '" stroke-width="' + 20 * z + '"'); });
      [['good', o.good], ['bad', o.bad], ['hot', o.hot]].forEach(function (x) { if (x[1] && x[1].k !== 's') s += shapeOf(x[1], x[0], 'stroke-width="' + (x[1].k === 'l' ? 7 : 2.6) * z + '"'); });
      (o.show || []).forEach(function (i) { if (i.k === 's') s += shapeOf(i, 'dot ' + (o.st ? o.st(i) : ''), 'r="' + 6 * z + '" stroke-width="' + 1.8 * z + '"') + shapeOf(i, 'hit', 'data-t="' + i.id + '" r="' + 13 * z + '"'); });
      [['good', o.good], ['bad', o.bad], ['hot', o.hot]].forEach(function (x) { if (x[1] && x[1].k === 's') s += (x[0] === 'hot' ? shapeOf(x[1], 'ping', 'r="' + 16 * z + '" stroke-width="' + 3 * z + '"') : '') + shapeOf(x[1], 'dot ' + x[0], 'r="' + 9 * z + '" stroke-width="' + 2.4 * z + '"'); });
      /* kleine eilandjes en gebieden: ring eromheen */
      if (o.hot && o.hot.k !== 's') { var bx = itBox(o.hot); if (Math.max(bx[2] - bx[0], bx[3] - bx[1]) < 70 * z) s += '<circle class="ping" cx="' + (bx[0] + bx[2]) / 2 + '" cy="' + (bx[1] + bx[3]) / 2 + '" r="' + ((bx[2] - bx[0] + bx[3] - bx[1]) / 4 + 14 * z) + '" stroke-width="' + 3 * z + '"/>'; }
      (o.labels || []).forEach(function (l) { s += label(l[0], z, l[1]); });
      if (o.pin && o.hot) { var q = pos(o.hot); if (o.hot.k !== 's') s += '<g class="pin"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + 13 * z + '"/><text x="' + q[0] + '" y="' + (q[1] + 6 * z) + '" font-size="' + 17 * z + '">?</text></g>'; }
      T.anim = [from, vb]; T.vb = vb;
      return '<div class="tmap' + (o.tap ? ' tap' : '') + '"><svg id="tkaart" style="aspect-ratio:' + (vb[2] / vb[3]).toFixed(3) + '" viewBox="' + from.join(' ') + '" role="img" aria-label="Kaart van ' + esc(ST.land) + '">' + s + '</svg></div>';
    }
    /* na het tekenen: vloeiend inzoomen */
    function after() {
      var a = T.anim; T.anim = null; var el = document.getElementById('tkaart'); if (!a || !el) return;
      if (a[0].join() === a[1].join() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { el.setAttribute('viewBox', a[1].join(' ')); return; }
      var t0 = null; (function step(t) { if (!document.body.contains(el)) return; if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / 550), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; el.setAttribute('viewBox', a[0].map(function (v, i) { return v + (a[1][i] - v) * e; }).join(' ')); if (k < 1) requestAnimationFrame(step); })(performance.now());
    }
    function html(s) { setTimeout(after, 0); return s; }

    /* ---------- overzicht ---------- */
    function lvl(g, i) { var b = H.box(g, i); return b >= 3 ? 'k3' : b === 2 ? 'k2' : b === 1 ? 'k1' : 'k0'; }
    function goed1(g, l) { return l.filter(function (i) { var x = g.q[i.id]; return x && x.ok > 0; }); }
    /* geleerd = al eens goed; daarna telt elke volgende dag dat het goed gaat */
    function stand(g, l) {
      var a = goed1(g, l), n = [0, 0, 0], t = H.day(), nu = 0, mor = 0; a.forEach(function (i) { var x = g.q[i.id]; n[Math.min(3, Math.max(1, x.b)) - 1]++; if (x.d <= t) nu++; else if (x.d === H.day(1)) mor++; });
      return '<p><b class="tbig">' + a.length + '</b> van de ' + l.length + ' namen had je al goed</p><div class="tstand" aria-hidden="true">' + [2, 1, 0].map(function (k) { return '<i class="k' + (k + 1) + '" style="width:' + 100 * n[k] / l.length + '%"></i>'; }).join('') + '</div>' +
        '<p class="tleg"><span class="k1">Geoefend: <b>' + n[0] + '</b></span><span class="k2">Ken ik bijna: <b>' + n[1] + '</b></span><span class="k3">Ken ik! <b>' + n[2] + '</b></span></p>' +
        '<p class="small">' + (nu ? 'Er ' + (nu === 1 ? 'staat 1 naam' : 'staan ' + nu + ' namen') + ' klaar om te herhalen. Goed? Dan ' + (nu === 1 ? 'schuift hij' : 'schuiven ze') + ' een kleur door.' : mor ? 'Knap, voor vandaag is alles herhaald. Morgen ' + (mor === 1 ? 'komt er 1 naam' : 'komen er ' + mor + ' namen') + ' terug. Weet je ze dan nog, dan schuiven ze een kleur door.' : 'Heb je een naam op drie verschillende dagen goed? Dan ken je hem echt.') + '</p>';
    }
    function known(g, l) { return l.filter(function (i) { return H.box(g, i) >= 3; }).length; }
    function chosen(g) { return Array.isArray(g.sel) && g.sel.length ? g.sel : DELEN.map(function (d) { return d[0]; }); }
    function due(g) { return items.filter(function (i) { var r = g.q[i.id]; return r && r.d <= H.day(); }); }
    function leren(p, u, g) {
      var core = items.filter(function (i) { return !i.extra; }), sel = chosen(g), d = due(g);
      var next = DELEN.filter(function (x) { return sel.indexOf(x[0]) >= 0 && deel(x[0]).some(function (i) { return !i.extra && !g.q[i.id]; }); })[0];
      var cta = d.length >= 5 ? ['0', 'Herhaal ' + Math.min(10, d.length) + ' namen', 'Deze ken je al een beetje. Nu niet vergeten!'] : next ? [next[0], (deel(next[0]).some(function (i) { return g.q[i.id]; }) ? 'Ga verder: ' : 'Begin met: ') + next[1], '5 namen tegelijk, ongeveer 5 minuten.'] : ['0', 'Oefen 10 namen', 'Je hebt alle delen gehad. Blijf herhalen.'];
      return '<button class="card go primary" data-a="s-topo" data-do="oefen" data-n="' + cta[0] + '"><span class="playdot">' + icon('play') + '</span><div><b>' + esc(cta[1]) + '</b><small>' + esc(cta[2]) + '</small></div></button>' +
        '<section class="card"><h2>' + icon('flag') + ' Jouw kaart</h2>' + stand(g, core) +
        map({ vb: FULL, show: items.filter(function (i) { return !i.extra && GEEN.indexOf(i.n) < 0 && i.k !== 'p' && H.box(g, i) > 0; }), col: function (i) { return lvl(g, i); }, st: function (i) { return lvl(g, i); }, big: .75 }) +
        '</section>' +
        '<section class="card"><h2>' + icon('book') + ' De ' + DELEN.length + ' delen</h2><div class="tlist">' + DELEN.map(function (x) { var l = deel(x[0]).filter(function (i) { return !i.extra; }), k = known(g, l), seen = l.filter(function (i) { return g.q[i.id]; }).length; return '<button class="trow" data-a="s-topo" data-do="deel" data-n="' + x[0] + '"><span class="tn ' + (k === l.length ? 'done' : '') + '">' + (k === l.length ? icon('check') : x[0]) + '</span><span class="tt">' + esc(x[1]) + '<small class="tsub">' + (seen ? goed1(g, l).length + ' van ' + l.length + ' al goed' + (k ? ', ' + k + ' ken je echt' : '') : 'nog niet begonnen · ' + l.length + ' namen') + '</small></span></button>'; }).join('') + '</div></section>';
    }
    function deelView(p, u, g) {
      var x = DELEN[T.sel - 1], l = deel(x[0]);
      return '<button class="ghost back" data-a="s-topo" data-do="terug">' + icon('back') + ' Alle delen</button><section class="card"><p class="eyebrow">Deel ' + x[0] + ' van ' + DELEN.length + '</p><h1>' + esc(x[1]) + '</h1>' +
        map({ vb: zoomTo(l), show: l, st: function (i) { return lvl(g, i); }, hot: T.look, labels: T.look ? [[T.look]] : [], big: .85 }) +
        '<p class="tinfo" aria-live="polite">' + (T.look ? '<b>' + esc(T.look.n) + '.</b> ' + esc(T.look.tip) : 'Tik op een naam. Dan zie je waar het ligt.') + '</p><div class="tchips">' + l.map(function (i) { return '<button class="tchip ' + lvl(g, i) + (T.look === i ? ' on' : '') + '" data-a="s-topo" data-do="kijk" data-id="' + i.id + '">' + esc(i.n) + (i.extra ? ' <small>extra</small>' : '') + '</button>'; }).join('') + '</div></section>' +
        '<div class="actions col"><button class="btn big" data-a="s-topo" data-do="oefen" data-n="' + x[0] + '">' + icon('play') + ' Oefen dit deel</button><button class="btn ghost" data-a="s-topo" data-do="toets" data-n="' + x[0] + '" data-m="lijst">Toets over dit deel</button></div>';
    }
    function oefenTab(p, u, g) {
      var d = due(g), seen = items.filter(function (i) { return g.q[i.id]; });
      return '<button class="card go primary" data-a="s-topo" data-do="oefen" data-n="0"' + (seen.length ? '' : ' disabled') + '><span class="playdot">' + icon('play') + '</span><div><b>Herhaal 10 namen</b><small>' + (seen.length ? (d.length ? d.length + ' namen zijn vandaag aan de beurt' : 'Vandaag hoeft het niet, maar het mag altijd') : 'Leer eerst een deel bij Leren') + '</small></div></button>' +
        '<button class="card go" data-a="s-topo" data-do="race"' + (seen.length >= 8 ? '' : ' disabled') + '>' + icon('timer') + '<div><b>Toporace: 60 seconden</b><small>' + (seen.length >= 8 ? 'Hoeveel plaatsen kun jij aanwijzen in één minuut?' + (g.race ? ' Je record: ' + g.race + '.' : '') : 'Gaat open als je 8 namen hebt geleerd.') + '</small></div></button>' +
        '<section class="card"><h2>' + icon('star') + ' Zo onthoud je het</h2><ul class="plain"><li>Leer steeds 5 namen. Dat is genoeg voor één keer.</li><li>Zeg de naam hardop als je hem ziet.</li><li>Elke dag 5 minuten werkt beter dan één keer heel lang.</li><li>Eerst kiezen, dan aanwijzen, en als je het goed kent zelf schrijven.</li></ul></section>';
    }

    /* ---------- een ronde ---------- */
    function start(p, u, g, n) {
      var pool = n ? deel(n) : items.filter(function (i) { return g.q[i.id]; }), size = n ? 5 : 10;
      if (!pool.length) { c.toast('Leer eerst een deel.'); return; }
      var today = H.day(), rank = function (i) { var r = g.q[i.id]; return !r ? 2 + (i.extra ? 5 : 0) : r.d <= today ? r.b / 10 : 10 + r.b; };
      var order = {}; pool.forEach(function (i, k) { order[i.id] = g.q[i.id] ? Math.random() : k / 100; });
      var pick = pool.slice().sort(function (a, b) { return rank(a) - rank(b) || order[a.id] - order[b.id]; }).slice(0, size), steps = [], st = {};
      var fresh = pick.filter(function (i) { return !g.q[i.id]; });
      fresh.forEach(function (i) { steps.push({ m: 'leer', it: i }); });
      var q1 = [], q2 = [];
      pick.forEach(function (i) {
        var b = H.box(g, i);
        if (b === 0) { q1.push({ m: 'kies', it: i }); q2.push({ m: 'wijs', it: i }); }
        else if (n) { q1.push({ m: 'wijs', it: i }); q2.push({ m: b >= 2 ? 'typ' : HOOFD[i.n] && i.k === 's' ? 'hoofd' : 'kies', it: i }); }
        else q1.push({ m: b >= 3 ? 'typ' : b === 2 && HOOFD[i.n] && i.k === 's' ? 'hoofd' : 'wijs', it: i });
      });
      q1 = H.shuffle(q1); q2 = H.shuffle(q2); if (q1.length && q2.length > 1 && q1[q1.length - 1].it === q2[0].it) q2.push(q2.shift());
      steps = steps.concat(q1, q2); steps.forEach(function (s) { if (s.m !== 'leer') { st[s.it.id] = st[s.it.id] || { left: 0, bad: false }; st[s.it.id].left++; } });
      T.run = { n: n, steps: steps, i: 0, st: st, a: null, ok: 0, tot: 0, done: false, set: pick, title: n ? DELEN[n - 1][1] : 'Herhalen' };
      T.look = null; if (c.zf) c.zf.begin('school', 'Topografie: ' + T.run.title); prep(g);
    }
    function near(it, k) { /* afleiders: zelfde soort, liefst dichtbij */
      var q = pos(it), l = items.filter(function (i) { return i !== it && i.n !== it.n && same(i, it) && (it.k === 'p' || it.k === 's' || i.k === it.k); });
      if (l.length < k) l = items.filter(function (i) { return i !== it && i.n !== it.n && i.k !== 'p' && i.k !== 's'; });
      l.sort(function (a, b) { var x = pos(a), y = pos(b); return Math.hypot(x[0] - q[0], x[1] - q[1]) - Math.hypot(y[0] - q[0], y[1] - q[1]); });
      return H.shuffle(l.slice(0, k + 3)).slice(0, k);
    }
    function prep(g) {
      var r = T.run, s = r.steps[r.i]; r.a = null; r.txt = ''; r.near = false; if (!s) return;
      if (s.m === 'kies') s.opts = H.shuffle([s.it].concat(near(s.it, 3)));
      if (s.m === 'hoofd') s.opts = H.shuffle([s.it].concat(H.shuffle(items.filter(function (i) { return i.k === 's' && i !== s.it && HOOFD[i.n]; })).slice(0, 3)));
      if (c.zf) c.zf.mark(); say();
    }
    function say(force) {
      var s = T.run && T.run.steps[T.run.i]; if (!s) return;
      c.speak(s.m === 'leer' ? s.it.n + '. ' + s.it.tip : s.m === 'wijs' ? 'Waar ligt ' + s.it.vol + '?' : s.m === 'hoofd' ? 'Wat is de hoofdstad van ' + HOOFD[s.it.n] + '?' : s.m === 'kies' ? 'Hoe heet dit?' : 'Hoe heet dit? Schrijf de naam op.', force ? { force: true } : undefined);
    }
    function cands(it, g) { var l = deel(it.t).filter(function (i) { return same(i, it) && !(i.extra && i !== it); }); return l.length >= 4 ? l : items.filter(function (i) { return (i.t === it.t || !ST.water || i.t === 6 || i.t === 7) && same(i, it) && !i.extra; }); }
    function runView(p, u, g) {
      var r = T.run, s = r.steps[r.i];
      if (r.herh === 'intro') return c.zf.herhHtml(r.van[0], r.van[1], r.set.length, 'data-a="s-topo" data-do="herh"', 'data-a="s-topo" data-do="stop"');
      if (r.done) {
        var good = r.set.filter(function (i) { return !r.st[i.id] || !r.st[i.id].bad; });
        return html('<section class="card center"><p class="eyebrow">' + esc(r.title) + '</p><h1>Klaar!</h1><p class="big-score">' + good.length + ' van de ' + r.set.length + ' in één keer goed</p>' + map({ vb: zoomTo(r.set), col: function () { return ''; }, show: r.set, st: function (i) { return r.st[i.id] && r.st[i.id].bad ? 'k1' : 'k3'; }, labels: r.set.length <= 6 ? r.set.map(function (i) { return [i]; }) : [], big: .85 }) +
          (c.zf ? c.zf.eiBlok(p, r.ei) : '') + '<p class="small">Morgen komen deze namen terug.</p><div class="actions col">' + (c.zf ? c.zf.eiKnop(p, r.ei, 'Nog een ronde', 'data-a="s-topo" data-do="oefen" data-n="' + r.n + '"') : '') + '<button class="btn ghost" data-a="s-topo" data-do="stop">Terug</button></div></section>');
      }
      var it = s.it, fb = r.a !== null, vb = zoomTo(s.m === 'wijs' ? cands(it, g) : deel(it.t)), ok = fb && r.okNow, body, top;
      var sayb = ' <button class="mini" data-a="s-topo" data-do="zeg" aria-label="Lees voor">' + icon('sound') + '</button>';
      if (s.m === 'leer') { top = '<p class="eyebrow">Nieuw</p><h2 class="qq">' + esc(it.n) + sayb + '</h2>'; body = map({ vb: vb, hot: it, labels: [[it]] }) + '<p class="tinfo">' + esc(it.tip) + '</p>'; }
      else if (s.m === 'wijs') { top = '<p class="eyebrow">Wijs aan op de kaart</p><h2 class="qq">Waar ligt ' + esc(it.vol) + '?' + sayb + '</h2>'; body = map({ vb: vb, tap: !fb, show: cands(it, g), good: fb ? it : null, bad: fb && !ok ? r.a : null, labels: fb ? (ok ? [[it, 'g']] : [[r.a, 'b'], [it, 'g']]) : [] }); }
      else if (s.m === 'hoofd') { top = '<p class="eyebrow">Hoofdstad</p><h2 class="qq">Wat is de hoofdstad van ' + esc(HOOFD[it.n]) + '?' + sayb + '</h2>'; body = map({ vb: ST.water ? FULL : vb, hot: ST.naam[HOOFD[it.n]], good: fb ? it : null, labels: fb ? [[it, 'g']] : [] }) + opts(s, fb, r); }
      else { top = '<p class="eyebrow">' + (s.m === 'typ' ? 'Schrijf de naam' : 'Welke naam hoort hierbij?') + '</p><h2 class="qq">Hoe heet ' + (it.k === 'p' ? ST.dezeP : it.k === 's' && DIT.indexOf(it.n) < 0 ? 'deze plaats' : 'dit') + '?' + sayb + '</h2>'; body = map({ vb: vb, hot: fb ? null : it, good: fb ? it : null, labels: fb ? [[it, 'g']] : [] }) + (s.m === 'kies' ? opts(s, fb, r) : typBox(fb, r)); }
      var msg = fb ? '<div class="card note ' + (ok ? 'good' : 'oops') + '">' + icon(ok ? 'check' : 'eye') + '<div><b>' + (ok ? (r.near ? 'Goed! Let op de spelling: ' + esc(it.n) + '.' : 'Goed zo!') : 'Nog niet. Dit is ' + esc(it.k === 'p' ? it.n : it.vol) + '.') + '</b><p>' + esc(it.tip) + '</p></div></div>' : '';
      var next = fb || s.m === 'leer' ? '<div class="actions col"><button class="btn big" data-a="s-topo" data-do="verder">' + (s.m === 'leer' ? 'Ik weet het' : 'Verder') + '</button></div>' : ''; if (fb && !ok && c.zf) next = c.zf.wacht(next, s, r.i);
      return html('<div class="runtop"><button class="ghost" data-a="s-topo" data-do="stop">' + icon('x') + ' Stop</button><span class="small">' + (r.i + 1) + ' van ' + r.steps.length + '</span></div><div class="readybar"><i style="width:' + Math.round(100 * r.i / r.steps.length) + '%"></i></div><section class="card squiz tq">' + top + body + '</section>' + (next ? '<div class="tdock">' + msg + next + '</div>' : ''));
    }
    function opts(s, fb, r) { return '<div class="qopts two">' + s.opts.map(function (o, i) { return '<button class="qopt ' + (!fb ? '' : o === s.it ? 'right' : o === r.a ? 'wrong' : 'dim') + '" data-a="s-topo" data-do="kies" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(o.n) + '</button>'; }).join('') + '</div>'; }
    function typBox(fb, r) { return '<form class="ttyp" onsubmit="return false"><input id="tnaam" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="Schrijf de naam" value="' + esc(r.txt || '') + '"' + (fb ? ' disabled' : '') + '>' + (fb ? '' : '<button type="button" class="btn" data-a="s-topo" data-do="typ">Klaar</button><button type="button" class="btn ghost" data-a="s-topo" data-do="weetniet">Weet ik niet</button>') + '</form>'; }
    function nrm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’`.]/g, '').replace(/[-\/]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^s (?=hertogenbosch|gravenhage)/, ''); }
    function lev(a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) d[i] = [i]; for (j = 0; j <= b.length; j++) d[0][j] = j; for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; }
    /* 2 = goed, 1 = goed met een spelfout, 0 = fout. Een andere echte naam is nooit een spelfout. */
    function check(it, txt) {
      var t = nrm(txt).replace(/ /g, ''), names = [it.n].concat(ALIAS[it.n] || []).map(function (x) { return nrm(x).replace(/ /g, ''); });
      if (!t) return 0; if (names.indexOf(t) >= 0) return 2;
      if (items.some(function (i) { return i.n !== it.n && nrm(i.n).replace(/ /g, '') === t; })) return 0;
      return names.some(function (x) { return lev(x, t) <= (x.length >= 9 ? 2 : x.length >= 5 ? 1 : 0); }) ? 1 : 0;
    }
    function answer(p, g, a, ok, isNear) {
      var r = T.run, s = r.steps[r.i]; if (!s || r.a !== null || r.done) return;
      r.a = a || 'x'; r.okNow = ok; r.near = !!isNear;
      if (!s.again) {
        var st = r.st[s.it.id]; r.tot++; if (ok) r.ok++; else st.bad = true; st.left--;
        if (c.zf) c.zf.answered(ok);
        if (!ok) { r.steps.push({ m: s.m === 'typ' ? 'kies' : s.m, it: s.it, again: true }); }
        if (st.left === 0) { var rec = g.q[s.it.id]; if (!st.bad && rec && rec.d > H.day()) { rec.n++; rec.ok++; g.n++; g.ok++; } else H.learn(g, s.it.id, !st.bad); }
      } else if (!ok) r.steps.push({ m: 'leer', it: s.it });
      c.save(); c.speak(ok ? 'Goed zo!' : 'Dit is ' + (s.it.k === 'p' ? s.it.n : s.it.vol) + '.'); c.render();
    }
    function finish(p, g) {
      var r = T.run, rec = c.zf ? c.zf.end() : null, raden = c.zf ? c.zf.gehaast(p, 'topo', rec) : false;
      if (raden && !r.herh) {
        var w = r.set.filter(function (i) { return r.st[i.id] && r.st[i.id].bad; }), t5 = H.shuffle(w).slice(0, 5); if (t5.length) { c.zf.merk(rec); var st = {}; t5.forEach(function (i) { st[i.id] = { left: 1, bad: false }; }); T.run = { n: r.n, steps: t5.map(function (i) { return { m: Math.random() < .5 ? 'kies' : 'wijs', it: i }; }), i: 0, st: st, a: null, ok: 0, tot: 0, done: false, set: t5, title: r.title, herh: 'intro', van: [r.set.length - w.length, r.set.length] }; c.save(); c.speak('Dat ging wel heel snel. Doe er nu ' + t5.length + ' rustig.'); return; }
      }
      r.done = true;
      if (c.zf) r.ei = c.zf.ei(p, 'topo:' + r.title, 1, raden); else p.eggs = (p.eggs | 0) + 1; p.stars = (p.stars | 0) + 2; c.save();
    }

    /* ---------- toporace ---------- */
    function raceNext(g) { var R = T.race, l = R.pool.filter(function (i) { return i !== R.it; }); R.it = l[Math.floor(Math.random() * l.length)]; R.bad = null; }
    function raceStart(g) { var pool = items.filter(function (i) { return g.q[i.id] && !i.extra && GEEN.indexOf(i.n) < 0; }); T.race = { pool: pool, n: 0, miss: 0, end: Date.now() + 60000, done: false }; raceNext(g); clearInterval(timer); timer = setInterval(function () { var R = T.race; if (!R || R.done) { clearInterval(timer); return; } var left = Math.max(0, Math.ceil((R.end - Date.now()) / 1000)), el = document.getElementById('tklok'); if (el) el.textContent = left; if (!left) { clearInterval(timer); raceEnd(); } }, 200); }
    function raceEnd() { var p = c.P(), R = T.race; if (!p || !R) return; var g = H.prog(p); R.done = true; R.rec = R.n > (g.race | 0); if (R.rec) g.race = R.n; if (c.zf) c.zf.addLog(p, { kind: 'school', title: 'Toporace', n: R.n + R.miss, ok: R.n, flags: [] }); c.save(); c.speak(R.rec ? 'Nieuw record! ' + R.n + ' goed.' : R.n + ' goed!'); c.render(); }
    function raceView(p, u, g) {
      var R = T.race;
      if (R.done) return '<section class="card center"><p class="eyebrow">Toporace</p><h1>' + (R.rec ? 'Nieuw record!' : 'Tijd!') + '</h1><p class="grade big">' + R.n + '</p><p>' + (R.n === 1 ? 'plaats' : 'plaatsen') + ' goed aangewezen in één minuut.' + (R.rec ? '' : ' Je record is ' + g.race + '.') + '</p><div class="actions col"><button class="btn big" data-a="s-topo" data-do="race">Nog een keer</button><button class="btn ghost" data-a="s-topo" data-do="stop">Terug</button></div></section>';
      var show = R.pool.filter(function (i) { return same(i, R.it); });
      return html('<div class="runtop"><button class="ghost" data-a="s-topo" data-do="stop">' + icon('x') + ' Stop</button><span class="trace"><b>' + R.n + '</b> goed</span><span class="trace">' + icon('timer') + ' <b id="tklok">' + Math.max(0, Math.ceil((R.end - Date.now()) / 1000)) + '</b></span></div><section class="card squiz tq"><h2 class="qq">' + esc(R.it.n) + (R.it.k === 'p' ? ' <small>(' + ST.p + ')</small>' : '') + '</h2>' + map({ vb: FULL, tap: true, show: show, bad: R.bad, labels: R.bad ? [[R.bad, 'b']] : [], big: .8 }) + '</section>');
    }

    /* ---------- topotoets ---------- */
    function toetsTab(p, u, g) {
      var sel = chosen(g), all = sel.length === DELEN.length;
      return '<section class="card"><h2>' + icon('timer') + ' Topotoets</h2><p>Een kaart zonder namen, net als op school. Je ziet pas aan het eind wat goed was.</p><p class="small">' + (all ? 'De toets gaat over alle delen.' : 'De toets gaat over: ' + sel.map(function (n) { return esc(DELEN[n - 1][1]); }).join(', ') + '.') + '</p><div class="actions col"><button class="btn big" data-a="s-topo" data-do="toets" data-n="0" data-m="lijst">Kies uit een lijst · 20 vragen</button><button class="btn ghost" data-a="s-topo" data-do="toets" data-n="0" data-m="typ">Zelf schrijven · 20 vragen (moeilijker)</button></div><p class="small">Bij zelf schrijven krijg je voor een spelfout een half punt.</p></section>' +
        (g.tests.length ? '<section class="card"><h2>' + icon('chart') + ' Vorige keren</h2>' + g.tests.slice(-6).reverse().map(function (t) { return '<div class="kv"><span>' + t.date.slice(8, 10) + '-' + t.date.slice(5, 7) + ' · ' + esc(t.title || 'Topotoets') + ' · ' + String(t.pts).replace('.', ',') + ' van ' + t.max + '</span><b class="grade">' + H.cijfer(t.pts, t.max) + '</b></div>'; }).join('') + '</section>' : '');
    }
    function testStart(g, n, mode) {
      var pool = (n ? deel(n) : items.filter(function (i) { return chosen(g).indexOf(i.t) >= 0; })).filter(function (i) { return !i.extra; }), list = H.shuffle(pool).slice(0, 20);
      T.test = { n: n, m: mode, list: list, i: 0, ans: [], title: (n ? DELEN[n - 1][1] : 'Topotoets') + (mode === 'typ' ? ', zelf schrijven' : ''), done: false, rt: [], t0: Date.now() };
      /* lijst: de goede namen plus een paar extra, zodat ze niet door 90 namen hoeft te zoeken */
      var extra = H.shuffle(pool.filter(function (i) { return list.indexOf(i) < 0; })).slice(0, 5);
      T.test.namen = list.concat(extra).map(function (i) { return i.n; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return nrm(a) < nrm(b) ? -1 : 1; });
    }
    function testView(p, u, g) {
      var X = T.test;
      if (X.done) {
        var wrong = X.list.filter(function (i, k) { return X.pts[k] < 1; });
        return html('<section class="card center"><p class="eyebrow">Topotoets</p><h1>Je cijfer</h1><p class="grade big">' + H.cijfer(X.tot, X.list.length) + '</p><p class="big-score">' + String(X.tot).replace('.', ',') + ' van de ' + X.list.length + ' punten</p>' + map({ vb: zoomTo(X.list), col: function () { return ''; }, show: X.list, st: function (i) { var k = X.list.indexOf(i); return X.pts[k] === 1 ? 'k3' : X.pts[k] ? 'k2' : 'kx'; }, labels: wrong.length <= 8 ? wrong.map(function (i) { return [i]; }) : [], big: .8 }) + '</section>' +
          (wrong.length ? '<section class="card"><h2>' + icon('eye') + ' Hier kun je nog van leren</h2>' + wrong.map(function (i) { var a = X.ans[X.list.indexOf(i)]; return '<div class="wrongq"><p class="right-ans">' + icon('check') + ' ' + esc(i.n) + (i.k === 'p' ? ' (' + ST.p + ')' : '') + '</p><p class="small">' + (a ? 'Jij koos: ' + esc(a) + '. ' : '') + esc(i.tip) + '</p></div>'; }).join('') + '</section>' : '<div class="card note good">' + icon('star') + '<div><b>Alles goed! Wat een topper.</b></div></div>') +
          (c.zf ? '<section class="card center">' + c.zf.eiBlok(p, X.ei) + '<div class="actions col">' + c.zf.eiKnop(p, X.ei, 'Terug', 'data-a="s-topo" data-do="stop"') + '</div></section>' : ''));
      }
      var it = X.list[X.i], a = X.ans[X.i] || '', bij = {}; X.ans.forEach(function (n, k) { if (n && k !== X.i) bij[n] = k + 1; });
      if (X.check) return html(controleView(X));
      return html('<div class="runtop"><button class="ghost" data-a="s-topo" data-do="stop">' + icon('x') + ' Stop</button><span class="small">Vraag ' + (X.i + 1) + ' van ' + X.list.length + '</span></div><div class="readybar"><i style="width:' + Math.round(100 * X.i / X.list.length) + '%"></i></div><section class="card squiz tq"><h2 class="qq">Hoe heet ' + (it.k === 'p' ? ST.dezeP : it.k === 'l' && it.n !== 'Afsluitdijk' ? 'dit water' : it.k === 's' && DIT.indexOf(it.n) < 0 ? 'deze plaats' : 'dit') + '?</h2>' + map({ vb: zoomTo(deel(it.t)), hot: it }) +
        (X.m === 'typ' ? '<form class="ttyp" onsubmit="return false"><input id="tnaam" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" placeholder="Schrijf de naam" value="' + esc(a) + '"></form>' : '<div class="tchips test">' + X.namen.map(function (n) { return '<button class="tchip' + (a === n ? ' on' : '') + '" data-a="s-topo" data-do="tk" data-v="' + esc(n) + '">' + esc(n) + (bij[n] ? '<small class="bij">vraag ' + bij[n] + '</small>' : '') + '</button>'; }).join('') + '</div>') + '</section>' +
        '<div class="tdock"><div class="actions col rij"><button class="btn big" data-a="s-topo" data-do="tv">' + (X.terug ? 'Terug naar het overzicht' : X.i + 1 < X.list.length ? 'Volgende' : 'Kijk je antwoorden na') + '</button>' + (X.i && !X.terug ? '<button class="btn ghost" data-a="s-topo" data-do="tt">Vorige</button>' : '') + '</div></div>');
    }
    /* laatste stap voor het inleveren: alles nog eens zien en kunnen veranderen */
    function controleView(X) {
      var leeg = X.list.filter(function (_, k) { return !X.ans[k]; }).length, tel = {}; X.ans.forEach(function (n) { if (n) tel[nrm(n)] = (tel[nrm(n)] || 0) + 1; });
      var dubbel = X.list.some(function (_, k) { return X.ans[k] && tel[nrm(X.ans[k])] > 1 && (ST.dubbel || []).indexOf(X.ans[k]) < 0; });
      return '<div class="runtop"><button class="ghost" data-a="s-topo" data-do="stop">' + icon('x') + ' Stop</button><span class="small">Nakijken</span></div><section class="card"><h1>Klopt alles?</h1><p>Tik op een vraag om je antwoord te veranderen.' + (leeg ? ' <b>Je hebt nog ' + leeg + (leeg === 1 ? ' vraag' : ' vragen') + ' open.</b>' : '') + (dubbel ? ' <b>Een naam staat er twee keer: kijk die nog eens na.</b>' : '') + '</p><div class="tcontrole">' + X.list.map(function (_, k) { var a = X.ans[k], d = a && tel[nrm(a)] > 1 && (ST.dubbel || []).indexOf(a) < 0; return '<button class="' + (!a ? 'leeg' : d ? 'dub' : '') + '" data-a="s-topo" data-do="tga" data-i="' + k + '"><b>' + (k + 1) + '</b><span>' + (a ? esc(a) : 'nog leeg') + '</span></button>'; }).join('') + '</div></section><div class="actions col"><button class="btn big" data-a="s-topo" data-do="tlever">Lever de toets in</button></div>';
    }
    function testScore(p, g) {
      var X = T.test; X.pts = X.list.map(function (i, k) { var a = X.ans[k] || '', r = X.m === 'typ' ? check(i, a) : a === i.n ? 2 : 0; return r / 2; });
      X.tot = X.pts.reduce(function (a, b) { return a + b; }, 0); X.done = true;
      X.list.forEach(function (i, k) { var rec = g.q[i.id], ok = X.pts[k] > 0; if (ok && rec && rec.d > H.day()) { rec.n++; rec.ok++; g.n++; g.ok++; } else H.learn(g, i.id, ok); });
      g.tests.push({ date: new Date().toISOString(), pts: X.tot, max: X.list.length, title: X.title, parts: {} }); if (g.tests.length > 30) g.tests.splice(0, g.tests.length - 30);
      if (c.zf) { var tr = { kind: 'school', title: 'Topotoets: ' + X.title, n: X.list.length, ok: Math.round(X.tot), rt: c.zf.mediaanS(X.rt), flags: [] }, sn = c.zf.gehaast(p, 'topotoets', tr); X.ei = c.zf.ei(p, 'toets:' + X.title, 1, sn); c.zf.addLog(p, tr); } else p.eggs = (p.eggs | 0) + 2; p.stars = (p.stars | 0) + 3; c.save();
      c.speak('Je hebt een ' + H.cijfer(X.tot, X.list.length) + '.');
    }
    function oudersTab(p, u, g) {
      var sel = chosen(g), hard = items.filter(function (i) { var r = g.q[i.id]; return r && r.n > 1 && r.ok / r.n < .6; });
      return H.gradeCard(p, u, g) + H.dateCard(p, u, g) +
        '<section class="card"><h2>' + icon('flag') + ' Waar gaat de toets over?</h2><p class="small">Scholen toetsen vaak een paar delen tegelijk. Tik aan wat bij deze toets hoort. Zonder keuze telt alles mee.</p><div class="tbgrid">' + DELEN.map(function (d) { return '<button class="seg ' + (Array.isArray(g.sel) && g.sel.indexOf(d[0]) >= 0 ? 'on' : '') + '" data-a="s-topo" data-do="sel" data-n="' + d[0] + '">' + d[0] + '. ' + esc(d[1]) + '</button>'; }).join('') + '</div></section>' +
        '<section class="card"><h2>' + icon('chart') + ' Hoe staat het ervoor?</h2>' + DELEN.map(function (d) { var l = deel(d[0]).filter(function (i) { return !i.extra; }); return '<div class="kv"><span>' + d[0] + '. ' + esc(d[1]) + (sel.indexOf(d[0]) < 0 ? ' <small>(niet in de toets)</small>' : '') + '</span><b>' + goed1(g, l).length + ' van ' + l.length + ' al goed, ' + known(g, l) + ' echt gekend</b></div>'; }).join('') + '<div class="kv"><span>Vragen beantwoord</span><b>' + g.n + (g.n ? ' (' + Math.round(100 * g.ok / g.n) + '% goed)' : '') + '</b></div><p class="small">"Gekend" is op drie verschillende dagen goed.</p>' + (hard.length ? '<p><b>Nog lastig:</b> ' + hard.map(function (i) { return esc(i.n); }).join(', ') + '</p>' : '') + '</section>' +
        '<section class="card"><h2>' + icon('book') + ' Over deze lijst</h2><p class="small">' + (ST.water ? 'Dit zijn de 100 namen van de Cito-basislijst voor Nederland. De' : 'Dit zijn de namen die op veel scholen in groep ' + ST.groep + ' aan bod komen. De') + ' school kan een paar namen toevoegen of weglaten: vergelijk het met het topoblad van school. ' + (ST.water ? 'Noordzee en Rijn staan er als extra bij. De grenzen van de Veluwe, Twente, de Randstad en Rijnmond liggen niet precies vast; op de kaart zijn ze ongeveer getekend.' : 'De grenzen van zeeën en gebergten zijn ongeveer getekend.') + '</p></section>';
    }

    /* ---------- tikken op de kaart ---------- */
    document.addEventListener('click', function (e) {
      var box = e.target.closest && e.target.closest('.tmap.tap'), R = T.run || T.race; if (!box || !R) return;
      var p = c.P(); if (!p) return; var g = H.prog(p), svg = box.querySelector('svg'), it = T.run ? T.run.steps[T.run.i].it : T.race.it, show = T.run ? cands(it, g) : T.race.pool.filter(function (i) { return same(i, it); });
      var ids = document.elementsFromPoint(e.clientX, e.clientY).map(function (x) { return x.getAttribute && x.getAttribute('data-t'); }).filter(Boolean), hit = null;
      var m = svg.getScreenCTM(), px = function (i) { var q = pos(i); return Math.hypot(q[0] * m.a + m.e - e.clientX, q[1] * m.d + m.f - e.clientY); };
      if (it.k === 's') { hit = show.slice().sort(function (a, b) { return px(a) - px(b); })[0]; if (px(hit) > 44) hit = null; }
      else { if (ids.indexOf(it.id) >= 0) hit = it; else if (ids.length) hit = byId[ids[0]]; else { hit = show.slice().sort(function (a, b) { return px(a) - px(b); })[0]; if (px(hit) > 40) hit = null; } }
      if (!hit) { c.toast(it.k === 's' ? 'Tik op een stip.' : it.k === 'l' ? 'Tik op een lijn of een gekleurd vlak.' : 'Tik op een gekleurd vlak.'); return; }
      if (T.run) { answer(p, g, hit, hit === it); return; }
      if (hit === it) { T.race.n++; raceNext(g); } else { T.race.miss++; T.race.bad = hit; } c.render();
    });
    document.addEventListener('input', function (e) { if (e.target.id !== 'tnaam') return; if (T.test) T.test.ans[T.test.i] = e.target.value.slice(0, 40); else if (T.run) T.run.txt = e.target.value.slice(0, 40); });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.target.id !== 'tnaam') return; e.preventDefault(); act({ dataset: { do: T.test ? 'tv' : 'typ' } }); });

    function act(b) {
      var p = c.P(); if (!p) return; var g = H.prog(p), n = +b.dataset.n || 0, r = T.run, s = r && r.steps[r.i], res;
      switch (b.dataset.do) {
        case 'deel': T.sel = n; T.look = null; window.scrollTo(0, 0); break;
        case 'terug': T.sel = null; T.look = null; T.vb = null; break;
        case 'kijk': T.look = byId[b.dataset.id]; c.speak(T.look.n + '. ' + T.look.tip, { force: true }); break;
        case 'oefen': T.vb = null; start(p, null, g, n); window.scrollTo(0, 0); break;
        case 'zeg': say(true); return;
        case 'kies': if (s) answer(p, g, s.opts[+b.dataset.i], s.opts[+b.dataset.i] === s.it); return;
        case 'typ': if (!s || r.a !== null) return; if (!nrm(r.txt || '')) { c.toast('Schrijf eerst een naam.'); return; } res = check(s.it, r.txt); answer(p, g, null, res > 0, res === 1); return;
        case 'weetniet': answer(p, g, null, false); return;
        case 'herh': if (!r || r.herh !== 'intro') return; r.herh = 'bezig'; c.zf.begin('school', 'Rustig opnieuw: Topografie: ' + r.title); prep(g); window.scrollTo(0, 0); break;
        case 'verder': if (!r || r.herh === 'intro' || (s && s.m !== 'leer' && r.a === null)) return; if (c.zf && s && s.m !== 'leer' && !r.okNow && !c.zf.mag(s, r.i)) return; r.i++; c.stopSpeak(); if (r.i >= r.steps.length) finish(p, g); else prep(g); window.scrollTo(0, 0); break;
        case 'race': T.vb = null; raceStart(g); window.scrollTo(0, 0); break;
        case 'toets': T.vb = null; testStart(g, n, b.dataset.m); window.scrollTo(0, 0); break;
        case 'tk': T.test.ans[T.test.i] = T.test.ans[T.test.i] === b.dataset.v ? '' : b.dataset.v; { var eerder = T.test.ans.findIndex(function (n, k) { return n === b.dataset.v && k !== T.test.i; }); if (eerder >= 0 && T.test.ans[T.test.i]) c.toast('Deze naam gaf je ook bij vraag ' + (eerder + 1) + '. Je kunt dat straks nog veranderen.'); } break;
        case 'tga': T.test.check = false; T.test.terug = true; T.test.i = +b.dataset.i; window.scrollTo(0, 0); break;
        case 'tlever': testScore(p, g); window.scrollTo(0, 0); break;
        case 'tv': if (!T.test.terug) T.test.rt.push(Date.now() - T.test.t0); T.test.t0 = Date.now(); if (T.test.terug || T.test.i + 1 >= T.test.list.length) { T.test.check = true; T.test.terug = false; } else T.test.i++; window.scrollTo(0, 0); break;
        case 'tt': T.test.i--; break;
        case 'sel': g.sel = Array.isArray(g.sel) ? g.sel : []; res = g.sel.indexOf(n); if (res >= 0) g.sel.splice(res, 1); else g.sel.push(n); g.sel.sort(function (a, b2) { return a - b2; }); c.save(); break;
        case 'stop': c.stopSpeak(); if (r && !r.done && c.zf && c.zf.current()) { var qr = c.zf.end({ flags: ['gestopt'] }); if (qr && !qr.n) p.act.pop(); c.save(); } T.run = T.test = T.race = null; T.vb = null; clearInterval(timer); break;
        default: return;
      }
      c.render();
      var inp = document.getElementById('tnaam'); if (inp && !inp.disabled && window.innerWidth > 700) inp.focus();
    }
    return {
      full: function (p, u, g) { return T.run ? runView(p, u, g) : T.race ? raceView(p, u, g) : T.test ? testView(p, u, g) : T.sel ? html(deelView(p, u, g)) : null; },
      tabs: [['leren', 'Leren'], ['oefen', 'Oefenen'], ['toets', 'Topotoets'], ['ouders', 'Voortgang']],
      body: function (tab, p, u, g) { return html(tab === 'oefen' ? oefenTab(p, u, g) : tab === 'toets' ? toetsTab(p, u, g) : tab === 'ouders' ? oudersTab(p, u, g) : leren(p, u, g)); },
      id: ST.id, act: act, busy: function () { return !!(T.run && !T.run.done) || !!(T.test && !T.test.done) || !!(T.race && !T.race.done); },
      reset: function () { if (!this.busy()) { T.run = T.test = T.race = T.sel = T.look = null; T.vb = null; } }, state: function () { return T; }, check: check, items: items
    };
  };
})();
