/* Drie niveaus per kind: taal, kennis en rekenen (elk groep 3 tot en met 8). Een kind kan in groep 6 zitten, op taal bij groep 5 passen en in rekenen bij groep 7.
   p.niv = { taal, kennis, reken, auto, d, log: { taal: [], ... }, tip: { dom: groep } }. Zonder p.niv geldt overal de groep op school.
   De startcheck is een korte trap: goed is een stapje moeilijker, fout een stapje makkelijker. LR_NIV_PURE is te testen (tools/tests/niveau.test.js). */
(function () {
  'use strict';
  var DOM = ['taal', 'kennis', 'reken'], NAAM = { taal: 'Taal', kennis: 'Kennis en woorden', reken: 'Rekenen' };
  var VAN = { lezen: 'taal', teken: 'taal', dictee: 'taal', werkw: 'taal', spelling: 'taal', woord: 'kennis', topo: 'kennis', reken: 'reken', puzzel: 'reken' };
  var PER = 6; /* vragen per gebied */
  function klem(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function van(p, dom) { var g = klem(p.groep | 0 || 6, 3, 8), v = p.niv && p.niv[dom] | 0; return v >= 3 && v <= 8 ? v : g; }
  function voor(p, m) { return m === 'toets' ? klem(p.groep | 0 || 6, 3, 8) : van(p, VAN[m] || 'taal'); }
  /* trap: rij van [groep van de vraag, goed]; geeft de volgende groep, en aan het eind het advies */
  function stap(groep, rij) { var x = groep; rij.forEach(function (r) { x = klem(r[0] + (r[1] ? 1 : -1), 3, 8); }); return x; }
  function advies(groep, rij) { var l = rij.slice(1).map(function (r) { return r[0]; }).concat(stap(groep, rij)), g = l.reduce(function (a, b) { return a + b; }, 0) / l.length; return klem(Math.round(g - .35), Math.max(3, groep - 2), Math.min(8, groep + 2)); }
  /* na elke ronde: gaat het steeds bijna foutloos of juist steeds mis? */
  function volg(p, m, goed) {
    var dom = VAN[m]; if (!dom) return null; var n = p.niv && typeof p.niv === 'object' ? p.niv : (p.niv = {}); if (!n.log) n.log = {}; if (!n.tip) n.tip = {};
    var l = n.log[dom] = (Array.isArray(n.log[dom]) ? n.log[dom] : []).concat(Math.round(goed * 100) / 100).slice(-4), nu = van(p, dom), naar = 0, som = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
    if (l.length >= 4 && som(l) >= .92 && nu < Math.min(8, p.groep + 2)) naar = nu + 1; else if (l.length >= 2 && l[l.length - 1] <= .5 && l[l.length - 2] <= .5 && nu > Math.max(3, p.groep - 2)) naar = nu - 1;
    if (!naar) return null; n.log[dom] = [];
    if (!n.auto) { n.tip[dom] = naar; return null; }
    zet(p, dom, naar); return { dom: dom, van: nu, naar: naar };
  }
  function zet(p, dom, g) {
    var n = p.niv && typeof p.niv === 'object' ? p.niv : (p.niv = {}), oud = van(p, dom); n[dom] = klem(g | 0, 3, 8); if (n.tip) delete n.tip[dom]; if (n.log) n.log[dom] = [];
    /* wat vandaag al gedaan is, blijft gedaan */
    var k = function (x) { return x === 6 ? 'cito' : 'cito' + x; }, a = p.school && p.school[k(oud)], b = oud !== n[dom] && p.school && a && a.last && (p.school[k(n[dom])] || (p.school[k(n[dom])] = {})); if (b) { if (!b.last || typeof b.last !== 'object') b.last = {}; Object.keys(a.last).forEach(function (m) { if (VAN[m] === dom && (!b.last[m] || b.last[m] < a.last[m])) b.last[m] = a.last[m]; }); }
  }
  window.LR_NIV = { DOM: DOM, NAAM: NAAM, VAN: VAN, van: van, voor: voor, zet: zet, volg: volg };
  window.LR_NIV_PURE = { PER: PER, stap: stap, advies: advies };

  /* ---------- de startcheck: één vraag van een gebied op een groep ---------- */
  function vraag(dom, g, i, zie, sh) {
    var kies = function (l) { var v = l.filter(function (x) { return !zie[dom + (x.id || x[1] || x[0])]; }), a = sh(v.length ? v : l)[0]; zie[dom + (a.id || a[1] || a[0])] = 1; return a; }, x, s, t;
    if (dom === 'reken') { var R = window.LR_REKEN_PURE; R.zet(g); do { t = sh(R.IDS)[0]; } while (zie['r' + t] && R.IDS.some(function (y) { return !zie['r' + y]; })); zie['r' + t] = 1; x = R.maak(t, 2); return { dom: dom, g: g, soort: x.soort === 'kies' ? 'kies' : 'num', v: x.v, zeg: x.v, pic: x.pic, o: x.opts, plaatjes: x.plaatjes, goed: x.soort === 'kies' ? x.ans : x.ans, een: x.eenheid, uit: x.stap }; }
    if (dom === 'kennis') { var W = window.LR_WOORDEN_PURE, sets = g === 6 ? W.S6 : window.LR_GROEP_WOORDEN[g], l = W.lijst(sets); x = kies(l); var an = sh(l.filter(function (y) { return y.s === x.s && y !== x; })).slice(0, 3); return { dom: dom, g: g, soort: 'kies', v: 'Wat betekent ' + x.w + '?', zeg: 'Wat betekent ' + x.w + '? ' + '', o: sh([x.b].concat(an.map(function (y) { return y.b; }))), goed: x.b, lees: true, uit: 'Zo gebruik je het: ' + String(x.z).replace(/[{}]/g, '') }; }
    if (i % 2) { var P = window.LR_CITO_PURE, T = (g === 6 ? window.LR_CITO_TEKENS : window.LR_GROEP_TEKENS[g]).filter(function (d) { return d.id !== 'vraag'; }), d = sh(T)[0]; s = kies(d.z.map(function (z) { return [d.id, z]; }))[1]; return { dom: dom, g: g, soort: 'kies', v: d.vraag, zeg: d.vraag, o: sh([s].concat(sh(P.wrongs(d, s)).slice(0, 3))), goed: s, uit: d.les }; }
    x = kies(g === 6 ? window.LR_CITO_DICTEE.z : window.LR_GROEP_DICTEE[g]); s = /\{(.+?)\}/.exec(x[1])[1]; return { dom: dom, g: g, soort: 'typ', v: 'Luister en schrijf het woord', zeg: x[1].replace(/[{}]/g, '') + ' ... Schrijf op: ' + s + '.', voor: x[1].split('{')[0], na: x[1].split('}')[1], goed: s, cat: x[0] };
  }
  window.LR_NIV_PURE.vraag = vraag;

  window.LR_NIVEAU = function (c, H, X) {
    var esc = c.esc, icon = c.icon, N = window.LR_NIV;
    function start(p) {
      X.begin('check', [], 'Ontdekken wat bij je past'); var r = X.S.run; r.rij = { taal: [], kennis: [], reken: [] }; r.zie = {}; r.vol = []; r.txt = '';
      for (var i = 0; i < PER; i++) ['reken', 'kennis', 'taal'].forEach(function (d) { r.vol.push([d, i]); }); r.list = r.vol.map(function () { return null; }); volgende(p);
    }
    function volgende(p) { var r = X.S.run, v = r.vol[r.i]; r.txt = ''; r.fb = null; r.x = vraag(v[0], stap(p.groep, r.rij[v[0]]), v[1], r.zie, H.shuffle); if (c.zf) c.zf.mark(); setTimeout(zeg, 250); }
    function zeg(f) { var r = X.S.run; if (r && r.m === 'check' && !r.done) c.speak(r.x.zeg + (f && r.x.lees ? ' ' + r.x.o.join('. Of: ') : ''), { force: true }); }
    function view(p) {
      var r = X.S.run;
      if (r.done) return '<section class="card center"><h1>Klaar, goed gewerkt!</h1><p>Nu weten we wat bij jou past. Vanaf nu krijg je oefeningen die niet te makkelijk en niet te moeilijk zijn.</p>' + (c.zf ? c.zf.eiBlok(p, r.ei) + '<div class="actions col">' + c.zf.eiKnop(p, r.ei, 'Naar School', 'data-a="s-ct" data-do="dicht"') + '</div>' : '') + '</section>';
      var x = r.x, b, fb = r.fb;
      if (x.soort === 'typ') b = '<button class="sp-hear" data-a="s-ct" data-do="nzeg" aria-label="Luister nog eens">' + icon('sound') + '<span>Luister</span></button><p class="ctdz">' + esc(x.voor) + '<span class="ctgat">' + (fb ? esc(x.goed) : '. . . . .') + '</span>' + esc(x.na) + '</p><input id="nivin"' + (fb ? ' disabled' : '') + ' class="sp-input' + (fb ? (fb.ok ? ' ok' : ' bad') : '') + '" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Typ het woord" value="' + esc(r.txt) + '">';
      else if (x.soort === 'num') b = '<div class="rinv' + (fb ? (fb.ok ? ' ok' : ' bad') : '') + '"><span class="rvak" aria-live="polite">' + (r.txt ? esc(r.txt) : '&nbsp;') + '</span>' + (x.een ? '<span class="reen">' + esc(x.een) + '</span>' : '') + '</div>' + (fb ? '' : '<div class="rpad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'wis'].map(function (k) { return '<button data-a="s-ct" data-do="nt" data-v="' + k + '"' + (k === 'wis' ? ' class="wis"' : '') + '>' + k + '</button>'; }).join('') + '</div>');
      else b = '<div class="qopts' + (x.dom === 'reken' ? ' two' + (x.plaatjes ? ' rplaat' : '') : '') + '">' + x.o.map(function (o, i) { return '<button class="qopt zin' + (!fb ? '' : o === x.goed ? ' right' : o === fb.wat ? ' wrong' : ' dim') + '"' + (fb ? ' disabled' : '') + ' data-a="s-ct" data-do="nkies" data-i="' + i + '" aria-label="Antwoord ' + (i + 1) + '">' + (x.plaatjes ? o : esc(o)) + '</button>'; }).join('') + '</div>';
      return X.top(r) + '<section class="card squiz tq nivq' + (x.soort === 'typ' ? ' center' : '') + '"><h2 class="qq">' + esc(x.v) + (x.soort === 'typ' ? '' : ' <button class="mini" data-a="s-ct" data-do="nzeg" aria-label="Lees voor">' + icon('sound') + '</button>') + '</h2>' + (x.pic || '') + b + '</section>' + (fb ? X.dock(noot(x, fb), X.nextBtn()) : X.dock('', (x.soort === 'kies' ? '' : '<button class="btn big" data-a="s-ct" data-do="nklaar">Klaar</button>') + '<button class="btn ghost" data-a="s-ct" data-do="nweet">Weet ik niet</button>'));
    }
    /* goed of fout, en waarom */
    function noot(x, fb) {
      var g = x.plaatjes ? 'Kijk naar het groene plaatje.' : x.soort === 'num' ? 'Het is ' + esc(window.LR_REKEN_PURE.F(x.goed)) + (x.een ? ' ' + esc(x.een) : '') + '.' : x.dom === 'taal' && x.soort === 'kies' ? 'Kijk naar de groene zin.' : 'Het is: ' + esc(x.goed) + '.', k = x.cat && X.dcat(x.cat);
      var st = Array.isArray(x.uit) ? '<ol class="rstap">' + x.uit.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' : '';
      return '<div class="card note ' + (fb.ok ? 'good' : 'oops') + '">' + icon(fb.ok ? 'check' : 'eye') + '<div><b>' + (fb.ok ? 'Goed!' : (fb.wat === null ? 'Geeft niet. ' : 'Nog niet. ') + g) + '</b>' + (st ? (fb.ok ? '<details class="rwhy"><summary>Waarom?</summary>' + st + '</details>' : st) : '<p>' + esc(k ? k.naam + ': ' + k.rule : x.uit) + '</p>') + '</div></div>';
    }
    function nrm(s) { return String(s || '').trim().replace(/[‘’`´]/g, '\'').toLowerCase(); }
    function antwoord(p, ok, wat) {
      var r = X.S.run, x = r.x; if (r.fb) return; r.fb = { ok: ok, wat: wat === undefined ? null : wat }; r.rij[x.dom].push([x.g, ok]); r.n++; if (ok) r.ok++; if (c.zf) c.zf.answered(ok); c.stopSpeak(); c.speak(ok ? 'Goed!' : 'Nog niet.'); c.render();
    }
    function verder(p) {
      var r = X.S.run; if (!r.fb) return; r.fb = null; r.i++; c.stopSpeak();
      if (r.i >= r.vol.length) { r.done = true; DOM.forEach(function (d) { N.zet(p, d, advies(p.groep, r.rij[d])); }); p.niv.auto = true; p.niv.d = H.day(); if (c.zf) { c.zf.end({ flags: [] }); r.ei = c.zf.ei(p, 'startcheck', 1); } c.save(); c.speak('Klaar! Goed gewerkt.'); } else volgende(p);
      c.render(); window.scrollTo(0, 0); var e = document.getElementById('nivin'); if (e) e.focus();
    }
    function toets(k) { var r = X.S.run, t = r.txt; if (k === 'wis') t = t.slice(0, -1); else if (k === ',') { if (t && t.indexOf(',') < 0) t += ','; } else if (t.replace(',', '').length < 7) t = (t === '0' ? '' : t) + k; r.txt = t; var el = document.querySelector('.nivq .rvak'); if (el) el.innerHTML = t ? esc(t) : '&nbsp;'; }
    function klaar(p) { var r = X.S.run, x = r.x, e = document.getElementById('nivin'); if (e) r.txt = e.value; if (!nrm(r.txt)) { c.toast(x.soort === 'num' ? 'Vul eerst een getal in.' : 'Typ eerst het woord.'); return; } antwoord(p, x.soort === 'num' ? Math.abs(window.LR_REKEN_PURE.lees(r.txt) - x.goed) < 1e-6 : nrm(r.txt) === nrm(x.goed), r.txt); }
    function bezig() { var r = X.S.run; return r && r.m === 'check' && !r.done; }
    document.addEventListener('input', function (e) { if (e.target.id === 'nivin' && bezig()) X.S.run.txt = e.target.value; });
    document.addEventListener('keydown', function (e) { if (!bezig()) return; if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (X.S.run.fb) verder(c.P()); else if (X.S.run.x.soort !== 'kies') klaar(c.P()); return; } if (X.S.run.fb) return; if (X.S.run.x.soort !== 'num') return; if (/^[0-9]$/.test(e.key)) toets(e.key); else if (e.key === ',' || e.key === '.') toets(','); else if (e.key === 'Backspace') { e.preventDefault(); toets('wis'); } });
    function act(d, p) {
      if (d.do === 'nstart') { start(p); c.render(); window.scrollTo(0, 0); return true; }
      if (d.do === 'nauto') { if (!p.niv) p.niv = {}; p.niv.auto = !p.niv.auto; if (p.niv.auto) DOM.forEach(function (x) { if (p.niv.tip && p.niv.tip[x]) N.zet(p, x, p.niv.tip[x]); }); c.save(); c.render(); return true; }
      if (d.do === 'nzet') { N.zet(p, d.m, +d.v); if (d.v && p.niv) c.save(); c.render(); return true; }
      if (!bezig()) return false;
      switch (d.do) { case 'verder': verder(p); return true; case 'nzeg': zeg(true); return true; case 'nt': toets(d.v); return true; case 'nklaar': klaar(p); return true; case 'nweet': antwoord(p, false); return true; case 'nkies': antwoord(p, X.S.run.x.o[+d.i] === X.S.run.x.goed, X.S.run.x.o[+d.i]); return true; }
      return false;
    }
    function kaart(p) { return '<button class="card go nivgo" data-a="s-ct" data-do="nstart"><span class="playdot">' + icon('play') + '</span><div><b>Ontdek wat bij jou past</b><small>18 korte vragen, ongeveer 6 minuten. Fout is niet erg.</small></div></button>'; }
    function ouders(p) {
      var n = p.niv || {}, t = n.tip || {};
      return '<section class="card"><h2>' + icon('split') + ' Niveau per gebied</h2><p>Een kind kan sterk zijn in rekenen en moeite hebben met taal. Daarom staat het los van elkaar.</p>' + DOM.map(function (d) { var v = van(p, d); return '<div class="nivrij"><b>' + NAAM[d] + '</b><small>' + { taal: 'Lezen, leestekens, dictee, spelling en werkwoorden', kennis: 'Woorden en topografie', reken: 'Slim rekenen en puzzels' }[d] + '</small><div class="segs">' + [3, 4, 5, 6, 7, 8].map(function (g) { return '<button class="seg ' + (g === v ? 'on' : '') + '" data-a="s-ct" data-do="nzet" data-m="' + d + '" data-v="' + g + '" aria-pressed="' + (g === v) + '">' + g + '</button>'; }).join('') + '</div>' + (t[d] ? '<p class="nivtip">Advies: groep ' + t[d] + '. ' + (t[d] > v ? 'Het gaat steeds bijna foutloos.' : 'Het is nu vaak te moeilijk.') + '</p>' : '') + '</div>'; }).join('') +
        '<div class="setrow"><span>Vanzelf aanpassen</span><div class="segs"><button class="seg ' + (n.auto ? 'on' : '') + '" data-a="s-ct" data-do="nauto" aria-pressed="' + !!n.auto + '">' + (n.auto ? 'Aan' : 'Uit') + '</button></div><small>Aan: gaat het steeds bijna foutloos, dan een groep hoger; gaat het twee keer mis, dan een groep lager. Nooit meer dan twee groepen verschil met school. Uit: je krijgt hier alleen advies.</small></div>' +
        '<p class="small">Je kind ziet deze getallen niet. De oefentoetsen blijven altijd op het niveau van groep ' + p.groep + '. ' + (n.d ? 'Laatste startcheck: ' + new Date(n.d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) + '.' : '') + '</p><button class="btn ghost" data-a="s-ct" data-do="nstart">' + icon('play') + ' ' + (n.d ? 'Doe de startcheck opnieuw' : 'Doe de startcheck, 18 vragen') + '</button></section>';
    }
    return { start: start, view: view, act: act, kaart: kaart, ouders: ouders };
  };
})();
