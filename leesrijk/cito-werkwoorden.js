/* School > Werkwoorden (groep 6): persoonsvorm vinden, tegenwoordige tijd en verleden tijd. Zelf geschreven.
   Zinnen worden gemaakt uit de werkwoordtabel; de regels en de uitleg bij een fout zijn puur en getest (tools/tests/werkwoorden.test.js). */
(function () {
  'use strict';
  /* [heel werkwoord, stam, verleden tijd enkelvoud, meervoud, aanvulling]; zwak = regelmatig (-te of -de) */
  var ZWAK = [['werken', 'werk', 'in de tuin'], ['fietsen', 'fiets', 'door het bos'], ['praten', 'praat', 'met de buurman'], ['wachten', 'wacht', 'op de bus'], ['koken', 'kook', 'een pan soep'], ['dansen', 'dans', 'op het feest'], ['poetsen', 'poets', 'de schoenen'], ['pakken', 'pak', 'een boek'], ['stoppen', 'stop', 'bij het stoplicht'], ['rusten', 'rust', 'onder een boom'],
    ['spelen', 'speel', 'op het plein'], ['tekenen', 'teken', 'een draak'], ['reizen', 'reis', 'met de trein'], ['antwoorden', 'antwoord', 'op de vraag'], ['luisteren', 'luister', 'naar muziek'], ['bouwen', 'bouw', 'een hut'], ['oefenen', 'oefen', 'de tafels'], ['redden', 'red', 'een vogeltje'], ['verhuizen', 'verhuis', 'naar Zwolle'], ['proeven', 'proef', 'van de taart'], ['melden', 'meld', 'het nieuws'], ['leren', 'leer', 'voor de toets']];
  var STERK = [['lopen', 'loop', 'liep', 'liepen', 'naar school'], ['eten', 'eet', 'at', 'aten', 'een appel'], ['rijden', 'rijd', 'reed', 'reden', 'op een pony'], ['vinden', 'vind', 'vond', 'vonden', 'een mooie schelp'], ['schrijven', 'schrijf', 'schreef', 'schreven', 'een brief'], ['zwemmen', 'zwem', 'zwom', 'zwommen', 'in het meer'], ['slapen', 'slaap', 'sliep', 'sliepen', 'in een tent'], ['drinken', 'drink', 'dronk', 'dronken', 'een glas melk'], ['geven', 'geef', 'gaf', 'gaven', 'een cadeau'], ['helpen', 'help', 'hielp', 'hielpen', 'in de keuken'], ['lezen', 'lees', 'las', 'lazen', 'een strip'], ['kijken', 'kijk', 'keek', 'keken', 'naar de film'], ['zingen', 'zing', 'zong', 'zongen', 'een lied'], ['vallen', 'val', 'viel', 'vielen', 'van de trap'], ['worden', 'word', 'werd', 'werden', 'kletsnat'], ['houden', 'houd', 'hield', 'hielden', 'de deur open'], ['vragen', 'vraag', 'vroeg', 'vroegen', 'om hulp'], ['nemen', 'neem', 'nam', 'namen', 'de bus'], ['blijven', 'blijf', 'bleef', 'bleven', 'thuis'], ['springen', 'spring', 'sprong', 'sprongen', 'over de sloot']];
  var KOF = 'tkfschpx';
  function medekl(inf) { return inf.replace(/en$/, '').slice(-1); }
  function te(inf) { return KOF.indexOf(medekl(inf)) >= 0 ? 'te' : 'de'; }
  ZWAK = ZWAK.map(function (v) { var u = te(v[0]); return [v[0], v[1], v[1] + u, v[1] + u + 'n', v[2], true]; }); STERK = STERK.map(function (v) { return v.concat(false); });
  var ALLE = ZWAK.concat(STERK);
  function plusT(s) { return /t$/.test(s) ? s : s + 't'; }
  /* persoonsvorm: {} om het goede woord */
  var PV = ['De hond {rent} achter de bal aan.', 'Morgen {gaan} wij naar het strand.', 'Mijn oma {bakt} elke zondag een appeltaart.', 'In de sloot {zwemmen} drie eendjes.', 'Gisteren {verloor} Tim zijn handschoen.', 'De kinderen van groep 6 {zingen} een lied.', 'Na het eten {wast} papa de borden af.', 'De oude boom in de tuin {verliest} zijn bladeren.', 'Vannacht {hoorde} ik een vreemd geluid.', 'Onder het bed {ligt} een pluizige sok.', 'De juf {leest} een spannend verhaal voor.', 'Elke ochtend {drinkt} mama een kop thee.', 'Het kleine poesje {klimt} in de gordijnen.', 'Op de markt {verkopen} ze verse vis.', 'Mijn broer {wil} later piloot worden.', 'Wij {hebben} een nieuwe bank gekocht.', 'De trein {is} al vertrokken.', 'Straks {mag} Lina haar cadeau openmaken.'];
  var WIE = { ik: ['Ik'], hij: ['Sam', 'Mijn zus', 'De buurman', 'Noor', 'Papa', 'Hij', 'Zij'], wij: ['Wij', 'De kinderen', 'Mijn ouders', 'Jullie', 'Sam en Noor'] };
  var RG = {
    pv: { naam: 'De persoonsvorm vinden', les: 'De persoonsvorm is het werkwoord dat vooraan komt als je van de zin een vraag maakt. De hond rent. Vraag: Rent de hond? Rent is de persoonsvorm.', vb: 'De hond rent. Rent de hond?' },
    ik: { naam: 'Bij ik: alleen de stam', les: 'Haal -en van het hele werkwoord af. Wat overblijft is de stam. Soms verandert er een letter, zodat de klank gelijk blijft: lopen, ik loop.', vb: 'werken: ik werk. Lopen: ik loop.' },
    hij: { naam: 'Bij jij, hij en zij: stam + t', les: 'Schrijf eerst de stam en zet er een t achter. Eindigt de stam op een d? Dan schrijf je dt: hij wordt. Eindigt de stam al op een t? Dan komt er niets bij: hij zit.', vb: 'hij werkt, zij wordt, hij praat' },
    jij: { naam: 'Jij achter het werkwoord', les: 'Staat jij of je achter het werkwoord? Dan valt de t weg. Jij loopt, maar: loop jij?', vb: 'Jij wordt nat. Word jij nat?' },
    vt: { naam: 'Vroeger: -te of -de', les: 'Haal -en weg en kijk naar de laatste letter. Zit die in \'t kofschip? Dan stam + te. Anders stam + de. Bij wij en jullie komt er nog een n achter.', vb: 'werken, k: werkte. Spelen, l: speelde.' },
    st: { naam: 'Vroeger: de klank verandert', les: 'Sommige werkwoorden veranderen van klank: lopen wordt liep. Zeg de zin hardop met gisteren ervoor. Je hoort vaak wat goed is. Er komt geen -te of -de achter.', vb: 'ik loop, gisteren liep ik' }
  };
  RG.vd = { naam: 'Voltooid deelwoord', les: 'Na heeft, is of wordt staat vaak een voltooid deelwoord: gewerkt, gespeeld. Kijk naar de letter vóór -en. Zit die in \'t kofschip? Dan een t. Anders een d. Of maak het langer: gespeelde, dus gespeeld.', vb: 'werken, k: gewerkt. Spelen, l: gespeeld.' };
  RG.dt = { naam: 'Betaalt of betaald?', les: 'Soms klinkt het precies hetzelfde. Staat er al een ander werkwoord, zoals heeft, is of wordt? Dan is het een voltooid deelwoord. Is het zelf de persoonsvorm? Dan schrijf je stam + t.', vb: 'Hij betaalt de rekening. Hij heeft de rekening betaald.' };
  /* [heel werkwoord, stam, zin nu, zin met heeft/is] */
  var DT = [['betalen', 'betaal', 'Mijn tante {} altijd met een pasje.', 'Mijn tante heeft de rekening {}.'], ['vertellen', 'vertel', 'Opa {} elke avond een verhaal.', 'Opa heeft ons een geheim {}.'], ['gebeuren', 'gebeur', 'Dat {} hier bijna nooit.', 'Er is gisteren iets vreemds {}.'], ['bestellen', 'bestel', 'Papa {} een pizza.', 'Papa heeft twee pizza\'s {}.'], ['beloven', 'beloof', 'Zij {} dat ze op tijd komt.', 'Zij heeft het gisteren {}.'], ['verhuizen', 'verhuis', 'Sam {} volgende week naar Assen.', 'Sam is vorig jaar {}.'], ['herhalen', 'herhaal', 'De juf {} de vraag.', 'De juf heeft de vraag twee keer {}.'], ['verdienen', 'verdien', 'Hij {} tien euro per uur.', 'Hij heeft veel geld {}.'], ['veranderen', 'verander', 'Het weer {} snel.', 'Het weer is vandaag snel {}.'], ['bewaren', 'bewaar', 'Oma {} alle brieven.', 'Oma heeft alle brieven {}.'], ['ontdekken', 'ontdek', 'De hond {} een spoor.', 'De hond heeft een spoor {}.'], ['gebruiken', 'gebruik', 'Hij {} een hamer.', 'Hij heeft een hamer {}.']];
  function vdw(v) { var s = v[1], e = te(v[0]).charAt(0); return (/^(be|ge|ver|ont|her)/.test(v[0]) ? '' : 'ge') + (/[td]$/.test(s) ? s : s + e); }
  var IDS = ['pv', 'ik', 'hij', 'jij', 'vt', 'st'];
  function maak(t, r) {
    var p = function (a) { return a[Math.floor(r() * a.length)]; }, v, s, a, w, o;
    if (t === 'pv') { s = p(PV); o = s.replace(/[{}]/g, ''); var ws = s.replace(/[.]$/, '').split(' '), i = ws.findIndex(function (x) { return x.charAt(0) === '{'; }); ws = ws.map(function (x) { return x.replace(/[{}]/g, ''); }); return { t: t, zin: o, ws: ws, k: i, ans: ws[i], uit: 'Maak er een vraag van: ' + ws[i].charAt(0).toUpperCase() + ws[i].slice(1) + ' ... ? Dit woord komt dan vooraan.' }; }
    if (t === 'ik') { v = p(ALLE); return { t: t, inf: v[0], stam: v[1], voor: 'Ik ', na: ' ' + v[4] + '.', ans: v[1], tijd: 'nu', uit: v[0] + ': de stam is ' + v[1] + '. Bij ik schrijf je alleen de stam.' }; }
    if (t === 'hij') { v = p(ALLE); s = p(WIE.hij.concat(['Jij'])); a = plusT(v[1]); return { t: t, inf: v[0], stam: v[1], voor: s + ' ', na: ' ' + v[4] + '.', ans: a, tijd: 'nu', uit: 'De stam is ' + v[1] + '. ' + (/t$/.test(v[1]) ? 'Die eindigt al op een t, dus er komt niets bij.' : /d$/.test(v[1]) ? 'Stam + t is ' + a + ', met dt.' : 'Stam + t is ' + a + '.') }; }
    if (t === 'jij') { v = p(ALLE); w = p(['jij', 'je']); a = v[1]; return { t: t, inf: v[0], stam: v[1], voor: '', na: ' ' + w + ' ' + v[4] + '?', ans: a, begin: true, tijd: 'nu', uit: w.charAt(0).toUpperCase() + w.slice(1) + ' staat achter het werkwoord. Dan schrijf je alleen de stam: ' + a + '.' }; }
    if (t === 'vd') { v = p(ZWAK.filter(function (x) { return ['reizen', 'stoppen', 'verhuizen'].indexOf(x[0]) < 0; })); s = p(WIE.hij); a = vdw(v); return { t: t, inf: v[0], stam: v[1], voor: s + ' heeft ' + v[4] + ' ', na: '.', ans: a, tijd: 'klaar', uit: /[td]$/.test(v[1]) ? 'De stam eindigt al op een ' + v[1].slice(-1) + '. Er komt geen extra letter bij: ' + a + '.' : 'De laatste letter vóór -en is de ' + medekl(v[0]) + '. Die zit ' + (te(v[0]) === 'te' ? '' : 'niet ') + 'in \'t kofschip, dus een ' + a.slice(-1) + ': ' + a + '.' }; }
    if (t === 'dt') { v = p(DT); var nu = r() < .5; s = v[nu ? 2 : 3].split('{}'); a = nu ? plusT(v[1]) : vdw(v); return { t: t, inf: v[0], stam: v[1], voor: s[0], na: s[1], ans: a, tijd: nu ? 'nu' : 'klaar', uit: nu ? 'Dit is de persoonsvorm: stam + t is ' + a + '.' : 'Er staat al ' + (/ is /.test(s[0]) ? 'is' : 'heeft') + '. Dit is dus een voltooid deelwoord. Langer: ' + a + 'e. Je schrijft een ' + a.slice(-1) + '.' }; }
    v = p(t === 'vt' ? ZWAK : STERK); var mv = r() < .35; s = mv ? p(WIE.wij) : p(WIE.hij.concat(['Ik'])); a = mv ? v[3] : v[2]; var ls = /^(Ik|Hij|Zij|Wij|Jullie|Mijn|De|Papa)/.test(s) && s !== 'Papa' ? s.charAt(0).toLowerCase() + s.slice(1) : s; if (s === 'Papa') ls = 'papa';
    return { t: t, inf: v[0], stam: v[1], voor: 'Gisteren ', na: ' ' + ls + ' ' + v[4] + '.', ans: a, tijd: 'gisteren', mv: mv, uit: t === 'vt' ? 'Haal -en weg: de laatste letter is de ' + medekl(v[0]) + '. Die zit ' + (te(v[0]) === 'te' ? '' : 'niet ') + 'in \'t kofschip, dus ' + v[1] + ' + ' + te(v[0]) + (mv ? ' + n' : '') + ' = ' + a + '.' : 'De klank verandert: ' + v[0] + ', gisteren ' + v[2] + (mv ? ', wij ' + v[3] : '') + '.' };
  }
  function nr(s) { return String(s || '').trim().toLowerCase(); }
  /* wat ging er mis? korte uitleg bij een getypte fout */
  function waarom(it, typ) {
    var y = nr(typ), s = it.stam; if (y === it.ans) return ''; if (it.t === 'hij') { if (y === s) return 'Je bent de t vergeten.'; if (/d$/.test(s) && y === s.slice(0, -1) + 't') return 'De stam is ' + s + '. De d blijft staan en er komt een t bij.'; if (y === s + 't' && /t$/.test(s)) return 'De stam eindigt al op een t. Er komt geen tweede bij.'; }
    if (it.t === 'jij' && y === plusT(s) && y !== s) return 'Jij of je staat achter het werkwoord, dus de t valt weg.';
    if (it.t === 'ik' && y === plusT(s) && y !== s) return 'Bij ik komt er geen t achter.';
    if ((it.t === 'ik' || it.t === 'jij') && /d$/.test(s) && y === s.slice(0, -1) + 't') return 'Je hoort een t, maar maak het langer: ' + it.inf + '. Je schrijft een d.';
    if (it.t === 'vt') { var u = te(it.inf), f = u === 'te' ? 'de' : 'te', n = it.mv ? 'n' : ''; if (y === s + f + n) return 'Kijk naar de laatste letter vóór -en. Het moet -' + u + ' zijn.'; if (it.mv && y === s + u) return 'Het zijn er meer, dus er komt een n achter.'; if (/[td]$/.test(s) && y === s + 'e' + n) return 'De stam is ' + s + ' en daar komt nog -' + u + ' achter. Dus twee keer een ' + u.charAt(0) + '.'; if (!it.mv && y === s + u + 'n') return 'Het is er maar één, dus geen n.'; }
    if (it.t === 'vd' && y === it.ans.replace(/^ge/, '')) return 'Er moet nog ge- voor.';
    if ((it.t === 'vd' || it.t === 'dt') && y.slice(0, -1) === it.ans.slice(0, -1) && /[td]$/.test(y)) return it.tijd === 'nu' ? 'Er staat geen ander werkwoord. Dit is de persoonsvorm: stam + t.' : 'Maak het langer: ' + it.ans + 'e. Welke letter hoor je?';
    if (it.t === 'st') { if (/(te|de|ten|den)$/.test(y) && y !== it.ans) return 'Dit werkwoord krijgt geen -te of -de. De klank verandert.'; if (it.mv && it.ans.indexOf(y) === 0) return 'Het zijn er meer. Hoe klinkt het bij wij?'; }
    if (it.tijd === 'gisteren' && (y === s || y === plusT(s) || y === it.inf)) return 'Er staat gisteren. Het is dus al gebeurd.';
    if (it.tijd === 'nu' && y === it.inf) return 'Dit is het hele werkwoord. Haal eerst -en eraf.';
    return '';
  }
  window.LR_WERKWOORD_PURE = { IDS: IDS, RG: RG, maak: maak, waarom: waarom, ZWAK: ZWAK, STERK: STERK, PV: PV, DT: DT, vdw: vdw };

  window.LR_WERKWOORDEN = function (c, H, X) {
    var esc = c.esc, icon = c.icon, I6 = IDS;
    function heeft(g) { return g === 6 || !!(window.LR_GROEP_WW || {})[g]; }
    function zet(g) { IDS = g === 6 ? I6 : (window.LR_GROEP_WW || {})[g] || I6; }
    function ww(g, t) { if (!g.ww || typeof g.ww !== 'object') g.ww = {}; return g.ww[t] || (g.ww[t] = { n: 0, ok: 0, s: [], d: '' }); }
    function kan(g, t) { var x = g.ww && g.ww[t]; if (!x || !x.n) return 0; return x.s.reduce(function (a, b) { return a + b; }, 0) / x.s.length * Math.min(1, x.n / 10); }
    function pct(g) { return IDS.reduce(function (a, t) { return a + kan(g, t); }, 0) / IDS.length; }
    function boek(g, t, ok) { var x = ww(g, t); x.n++; if (ok) x.ok++; x.s = x.s.concat(ok ? 1 : 0).slice(-10); x.d = H.day(); }
    function start(p, g, only) {
      var l = [], zie = {}, add = function (t) { var o, n = 0; do { o = maak(t, Math.random); } while (zie[o.t + (o.zin || o.inf)] && n++ < 15); zie[o.t + (o.zin || o.inf)] = 1; l.push(o); };
      if (!g.les.werkw && !only) { IDS.forEach(function (t) { add(t); add(t); }); l = H.shuffle(l); X.begin('werkw', l, 'Werkwoorden: wat kun je al?'); X.S.run.meting = true; prep(); return; }
      var t = only || IDS.filter(function (x) { return kan(g, x) < .85; })[0] || IDS.slice().sort(function (a, b) { return ww(g, a).d < ww(g, b).d ? -1 : 1; })[0];
      l.push({ les: t }); for (var i = 0; i < (only ? 7 : 5); i++) add(t); if (!only) H.shuffle(IDS.filter(function (x) { return x !== t && ww(g, x).n; })).slice(0, 4).forEach(add);
      X.begin('werkw', l, 'Werkwoorden: ' + RG[t].naam.toLowerCase()); prep();
    }
    function prep() { var r = X.S.run; r.a = null; r.txt = ''; r.over = false; r.tip = ''; if (c.zf) c.zf.mark(); }
    function home(p, g) {
      return X.back() + '<section class="card"><h1>Werkwoorden</h1><p>Met of zonder t? -te of -de? Hier leer je de regels één voor één.</p></section><button class="card go primary" data-a="s-ct" data-do="start" data-m="werkw"><span class="playdot">' + icon('play') + '</span><div><b>' + (g.les.werkw ? 'Oefen de volgende regel' : 'Eerst even kijken wat je al kunt') + '</b><small>' + (g.les.werkw ? 'Ongeveer 9 zinnen' : IDS.length * 2 + ' zinnen. Fout is niet erg.') + '</small></div></button><section class="card"><h2>' + icon('book') + ' De ' + IDS.length + ' regels</h2><div class="tlist">' +
        IDS.map(function (t, i) { var k = kan(g, t); return '<button class="trow" data-a="s-ct" data-do="wregel" data-id="' + t + '"><span class="tn ' + (k >= .85 ? 'done' : '') + '">' + (i + 1) + '</span><span class="tt">' + esc(RG[t].naam) + '<small class="tsub">' + esc(RG[t].vb) + '</small></span><span class="dots">' + [1, 2, 3].map(function (q) { return '<i class="' + (k * 3 >= q - .4 ? 'on' : '') + '"></i>'; }).join('') + '</span></button>'; }).join('') + '</div></section>';
    }
    function heel(it) { return it.voor + (it.begin ? it.ans.charAt(0).toUpperCase() + it.ans.slice(1) : it.ans) + it.na; }
    function view(p, g) {
      var r = X.S.run; if (r.done) return X.endCard(p, r, r.meting ? '<p>Nu weet ik met welke regel we beginnen.</p>' : r.wrong.length ? '<div class="sp-wrong"><p><b>Kijk nog eens naar:</b></p>' + r.wrong.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div>' : '<p>Alles goed!</p>');
      var it = r.list[r.i], fb = r.a !== null, ok = r.a === 'goed';
      if (it.les) return X.top(r) + '<section class="card sp-rule"><p class="eyebrow">De regel</p><h1>' + esc(RG[it.les].naam) + X.sayBtn() + '</h1><p>' + esc(RG[it.les].les) + '</p><p class="rule">' + esc(RG[it.les].vb) + '</p>' + (it.les === 'vt' ? '<p class="kofs"><b>\'t kofschip</b><span>t</span><span>k</span><span>f</span><span>s</span><span>ch</span><span>p</span></p>' : '') + '</section>' + X.dock('', X.nextBtn('Ik snap het'));
      if (it.t === 'pv') return X.top(r) + '<section class="card squiz tq"><p class="eyebrow">Persoonsvorm</p><h2 class="qq">Tik op de persoonsvorm.' + X.sayBtn() + '</h2><div class="ctzin">' + it.ws.map(function (w, i) { return '<button class="ctw' + (fb ? i === it.k ? ' goedw' : r.k === i ? ' bad' : '' : '') + '" data-a="s-ct" data-do="wtik" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join(' ') + '</div></section>' + (fb ? X.dock(X.note(ok, ok ? 'Goed!' : 'Nog niet. Het is: ' + esc(it.ans) + '.', esc(it.uit)), X.nextBtn()) : '');
      var kl = ok || r.over;
      return X.top(r) + '<section class="card squiz center"><p class="eyebrow">' + (it.t === 'dt' ? 'Betaalt of betaald?' : it.tijd === 'nu' ? 'Het gebeurt nu' : it.tijd === 'klaar' ? 'Het is klaar' : 'Het is al gebeurd') + '</p><p class="wwinf">' + esc(it.inf) + '</p><p class="ctdz">' + esc(it.voor) + '<span class="ctgat">' + (fb ? esc(it.begin ? it.ans.charAt(0).toUpperCase() + it.ans.slice(1) : it.ans) : '. . . . .') + '</span>' + esc(it.na) + '</p><input id="wwin" class="sp-input' + (fb ? kl ? ' ok' : ' bad' : '') + '" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="' + (fb && !kl ? 'Schrijf het goed over' : 'Typ het werkwoord') + '" value="' + esc(r.txt) + '"' + (kl ? ' disabled' : '') + '></section>' +
        X.dock(fb ? X.note(kl, ok ? 'Goed!' : r.over ? 'Nu goed!' : 'Nog niet. ' + esc(r.tip), esc(it.uit)) : '', kl ? X.nextBtn() : '<button class="btn big" data-a="s-ct" data-do="wcheck">Klaar</button>');
    }
    function klaar(p, g, ok, it) { var r = X.S.run; X.count(p, g, ok); boek(g, it.t, ok); if (!ok) r.wrong.push(it.zin ? it.zin + ' Persoonsvorm: ' + it.ans + '.' : heel(it)); c.save(); }
    function verder(p, g) { var r = X.S.run; c.stopSpeak(); r.i++; if (r.i >= r.list.length) { if (r.meting) g.les.werkw = H.day(); X.finish(p, g); } else prep(); c.render(); window.scrollTo(0, 0); focus(); }
    function focus() { var e = document.getElementById('wwin'); if (e && !e.disabled) e.focus(); }
    function check(p, g) {
      var r = X.S.run, it = r.list[r.i], el = document.getElementById('wwin'); if (el) r.txt = el.value; if (r.a === 'goed' || r.over) { verder(p, g); return; } if (!nr(r.txt)) { c.toast('Typ eerst het werkwoord.'); return; }
      var ok = nr(r.txt) === it.ans;
      if (r.a === null) { klaar(p, g, ok, it); r.a = ok ? 'goed' : 'fout'; if (!ok) { r.tip = waarom(it, r.txt); r.txt = ''; } c.speak(ok ? 'Goed!' : 'Nog niet. ' + r.tip); }
      else if (ok) r.over = true; else { r.txt = ''; c.toast('Kijk goed naar het woord in de zin.'); }
      c.render(); setTimeout(focus, 60);
    }
    document.addEventListener('input', function (e) { if (e.target.id === 'wwin' && X.S.run) X.S.run.txt = e.target.value; });
    document.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.target.id !== 'wwin' || !X.S.run) return; e.preventDefault(); var p = c.P(); check(p, X.G(p)); });
    function act(d, p, g) {
      var r = X.S.run, it = r && r.m === 'werkw' && !r.done && r.list[r.i];
      if (d.do === 'wregel') { start(p, g, d.id); c.render(); window.scrollTo(0, 0); return true; }
      if (!it) return false;
      if (d.do === 'zeg') { c.speak(it.les ? RG[it.les].les : it.zin || it.inf, { force: true }); return true; }
      if (d.do === 'verder') { verder(p, g); return true; }
      if (d.do === 'wcheck') { check(p, g); return true; }
      if (d.do === 'wtik') { if (r.a !== null) return true; r.k = +d.i; var ok = r.k === it.k; klaar(p, g, ok, it); r.a = ok ? 'goed' : 'fout'; c.speak(ok ? 'Goed!' : 'Nog niet.'); c.render(); return true; }
      return false;
    }
    function ouders(g, kv) { return IDS.map(function (t) { var x = g.ww && g.ww[t]; return kv(RG[t].naam, x && x.n ? x.ok + ' van ' + x.n + ' goed' : 'nog niet geoefend', x && x.n >= 3 && x.ok / x.n < .6); }).join(''); }
    return { weer: function (it) { var o, n = 0; do { o = maak(it.t, Math.random); } while ((o.zin || o.inf) === (it.zin || it.inf) && n++ < 9); return o; }, prep: prep, home: home, view: view, start: start, act: act, pct: pct, ouders: ouders, zet: zet, heeft: heeft };
  };
})();
