/* LeesRijk School: leren voor een toets op school (eerst: Geschiedenis, 17e eeuw).
   Lezen (met voorlezen en tikbare woorden), kern, woorden, tijdlijn, oefenen met herhaling (Leitner),
   proeftoets in de vier vormen van het werkblad, en voortgang voor ouders.
   app.js roept LR_SCHOOL_UI(ctx) aan met: P, save, render, esc, icon, speak, stopSpeak, toast. */
(function () {
  'use strict';
  window.LR_SCHOOL_UI = function (c) {
    var S = window.LR_SCHOOL || { units: [] }, TX = window.LR_SCHOOL_TEXTS || {};
    var esc = c.esc, icon = c.icon;
    var st = { unit: null, tab: 'leren', text: null, kern: false, run: null, test: null, wq: null, tl: null };
    var INT = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 }; /* dagen tot de vraag terugkomt, per bakje */
    var TYPES = { mc: 'Meerkeuze', wn: 'Waar of niet waar', open: 'Open vraag', link: 'Verband' };

    /* ---------- gegevens ---------- */
    S.units.forEach(function (u) {
      var cnt = {};
      u.texts = TX[u.id] || [];
      u.Q = u.qs.map(function (q, qi) { var t = Array.isArray(q[1]) ? q[1][0] : q[1], k = q[0] + '-' + (Array.isArray(q[1]) ? q[1].join('_') : t); cnt[k] = (cnt[k] || 0) + 1; return { id: k + '-' + cnt[k], type: q[0], t: t, ts: Array.isArray(q[1]) ? q[1] : [t], q: q[2], opts: q[0] === 'mc' ? q[3] : null, pic: q[0] === 'mc' ? q[4] || null : null, truth: q[0] === 'wn' ? q[3] : null, why: q[0] === 'wn' ? q[4] : q[0] === 'mc' ? ((window.LR_SCHOOL_WAAROM || {})[u.id] || {})[qi] || '' : null, keys: q[0] === 'open' || q[0] === 'link' ? q[3] : null, max: q[0] === 'open' || q[0] === 'link' ? 2 : 1 }; });
      if (u.items) u.Q = u.items;
    });
    function U() { return S.units.find(function (u) { return u.id === st.unit; }) || null; }
    function day(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function daysTo(iso) { if (!iso) return null; var a = new Date(day() + 'T12:00'), b = new Date(iso + 'T12:00'); return Math.round((b - a) / 864e5); }
    function prog(p, u) {
      p.school = p.school && typeof p.school === 'object' ? p.school : {};
      var g = p.school[u.id] || (p.school[u.id] = {});
      ['read', 'q', 'w', 'tb'].forEach(function (k) { if (!g[k] || typeof g[k] !== 'object' || Array.isArray(g[k])) g[k] = {}; });
      if (!Array.isArray(g.tests)) g.tests = [];
      if (typeof g.date !== 'string') g.date = '';
      g.n = g.n | 0; g.ok = g.ok | 0;
      return g;
    }
    /* echt cijfer van de toets op school: dan is dit onderwerp klaar */
    function graded(p, u) { var g = p.school && p.school[u.id]; return g && g.result && typeof g.result.cijfer === 'number' ? g.result : null; }
    function gradeTxt(r) { return String(r.cijfer).replace('.', ','); }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function box(g, q) { var r = g.q[q.id]; return r ? r.b : 0; }
    function learn(g, id, ok, bucket) { var m = g[bucket || 'q'], r = m[id] || (m[id] = { b: 0, d: '', n: 0, ok: 0 }); r.n++; if (ok) { r.ok++; r.b = r.f ? 1 : Math.min(5, Math.max(1, r.b + 1)); delete r.f; r.d = day(INT[r.b]); } else { r.b = 1; r.d = day(0); r.f = 1; /* na een fout begint het tellen van dagen opnieuw */ } if (!bucket) { g.n++; if (ok) g.ok++; } }
    /* klaar voor de toets: elke vraag telt tot bakje 3 (drie keer op verschillende dagen goed) */
    function ready(g, u, t) { var qs = u.Q.filter(function (q) { return !q.extra && (t !== undefined ? q.t === t : !u.items || !Array.isArray(g.sel) || !g.sel.length || g.sel.indexOf(q.t) >= 0); }); if (!qs.length) return 0; var s = 0; qs.forEach(function (q) { s += Math.min(3, box(g, q)); }); return s / (3 * qs.length); }
    function word(u, raw) {
      var k = String(raw).toLowerCase().replace(/[^a-zà-ÿ\- ]/g, '').trim();
      return u.words.find(function (w) { return w.w.toLowerCase() === k || (w.al || []).some(function (a) { return a.toLowerCase() === k; }); }) || null;
    }
    function cijfer(pts, max) { return (Math.round((1 + 9 * pts / max) * 10) / 10).toFixed(1).replace('.', ','); }

    /* ---------- tekst naar html ---------- */
    function inline(u, s) {
      return esc(s).replace(/\*\*(.+?)\*\*/g, function (_, x) { var w = word(u, x.replace(/&#39;|&amp;/g, '')); return w ? '<button class="kw" data-a="s-word" data-w="' + u.words.indexOf(w) + '">' + x + '</button>' : '<b>' + x + '</b>'; }).replace(/\*(.+?)\*/g, '<i>$1</i>');
    }
    function mdHtml(u, body) {
      return body.split(/\n\s*\n/).map(function (b) {
        var pm = /^\[plaatje:(\w+)\]$/.exec(b.trim()); if (pm) return u.pics && u.pics[pm[1]] ? '<div class="spicbox">' + u.pics[pm[1]](false) + '</div>' : '';
        var lines = b.split('\n');
        if (lines.every(function (l) { return /^- /.test(l); })) return '<ul>' + lines.map(function (l) { return '<li>' + inline(u, l.slice(2)) + '</li>'; }).join('') + '</ul>';
        if (lines.every(function (l) { return /^\d+\. /.test(l); })) return '<ol>' + lines.map(function (l) { return '<li>' + inline(u, l.replace(/^\d+\. /, '')) + '</li>'; }).join('') + '</ol>';
        return '<p>' + inline(u, lines.join(' ')) + '</p>';
      }).join('');
    }
    function plain(body) { return body.replace(/\[plaatje:\w+\]/g, '').replace(/\*\*?/g, '').replace(/^- /gm, '').replace(/^(\d+)\. /gm, '$1: ').replace(/\n+/g, ' '); }

    /* ---------- schermen ---------- */
    /* elk vak heeft een eigen kleur (styles.css, data-vk) en een gids: een vriendje dat ze zelf al heeft */
    var VK = ['spelling', 'lezen', 'teken', 'dictee', 'topo', 'water', 'tijd', 'reken', 'woord', 'werkw'];
    function vakOf(u) { return u.ui === 'topo' ? 'topo' : u.id === 'water' ? 'water' : 'tijd'; }
    function gids(p, vk) { var src = c.gids && c.gids(p, VK.indexOf(vk)); return src ? '<img class="gids" src="' + src + '" alt="">' : ''; }
    function tile(p, vk, attr, titel, sub, pct) { return '<button class="tegel vk" data-vk="' + vk + '" ' + attr + '><span class="tt1">' + esc(titel) + '</span><span class="tt2">' + esc(sub) + '</span>' + (pct === null ? '' : '<span class="tbar"><i style="width:' + Math.round(100 * pct) + '%"></i></span>') + gids(p, vk) + '</button>'; }
    function view(p) {
      var cv = CT && CT.view(p); if (cv) return cv;
      var u = U();
      if (!u) {
        var kn = window.LR_NIV ? window.LR_NIV.van(p, 'kennis') : p.groep, past = function (x) { return x.groep === p.groep || (x.ui === 'topo' && (x.groep === kn || (x.groep === 6 && (kn === 5 || p.groep === 5)))) || !!(p.school && p.school[x.id] && (p.school[x.id].date || p.school[x.id].n)); };
        var over = S.units.filter(function (x) { return !graded(p, x) && !past(x) && Math.min(Math.abs(x.groep - p.groep), Math.abs(x.groep - kn)) <= 2; });
        var open = S.units.filter(function (x) { return !graded(p, x) && past(x); }), done = S.units.filter(function (x) { return graded(p, x); });
        var ct = CT && CT.heeft(p.groep);
        var taal = [c.spellingCard ? tile(p, 'spelling', 'data-a="nav" data-p="spelling"', 'Spelling', '10 woorden met de regels van Staal', null) : ''].concat(ct ? CT.tiles(p).map(function (t) { return tile(p, t.m, 'data-a="s-ct" data-do="open" data-m="' + t.m + '"', t.naam + (t.done ? ' ✓' : ''), t.sub, t.pct); }) : []);
        return '<h1 class="hubh">School <small class="hubg">groep ' + p.groep + '</small></h1>' + (ct && !(p.niv && p.niv.d) && Object.keys(p.school || {}).reduce(function (a, k) { return a + ((p.school[k] && p.school[k].n) | 0); }, 0) < 40 && CT.niv() ? CT.niv().kaart(p) : '') + (ct ? CT.rondjeKaart(p) : '') +
          '<h2 class="hubs">' + (ct ? 'Taal, lezen en rekenen' : 'Taal') + '</h2><div class="tegels">' + taal.join('') + '</div>' +
          (ct && CT.toets() ? '<button class="otbalk" data-a="s-ct" data-do="open" data-m="toets">' + icon('timer') + '<span><b>Oefentoetsen</b><small>Lezen, rekenen, leestekens en spelling, zonder tips</small></span></button>' : '') +
          (open.length ? '<h2 class="hubs">' + (open.every(function (x) { return x.ui === 'topo'; }) ? 'Topografie' : 'Leren voor een toets') + '</h2><div class="tegels">' + open.map(function (x) { var g0 = p.school && p.school[x.id], dl0 = g0 ? daysTo(g0.date) : null; return tile(p, vakOf(x), 'data-a="s-unit" data-u="' + x.id + '"', x.title, dl0 !== null && dl0 >= 0 ? (dl0 === 0 ? 'De toets is vandaag' : dl0 === 1 ? 'De toets is morgen' : 'Nog ' + dl0 + ' dagen tot de toets') : x.vak, g0 ? ready(prog(p, x), x) : 0); }).join('') + '</div>' : '') +
          (done.length ? '<h2 class="hubs">Afgerond</h2>' + done.map(function (x) { var r = graded(p, x); return '<button class="klaarrij" data-a="s-unit" data-u="' + x.id + '"><span class="cijf">' + esc(gradeTxt(r)) + '</span><span><b>' + esc(x.title) + '</b><small>' + esc(x.vak) + (r.date ? ', toets op ' + new Date(r.date + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) : '') + '</small></span></button>'; }).join('') : '') +
          (over.length ? '<h2 class="hubs">Kijk ook eens bij</h2><div class="tegels">' + over.map(function (x) { return tile(p, vakOf(x), 'data-a="s-unit" data-u="' + x.id + '"', x.title, 'Hoort bij groep ' + x.groep, null); }).join('') + '</div>' : '') +
          (ct ? '<button class="ouderrij" data-a="s-ct" data-do="ouders">' + icon('chart') + ' Voor ouders: zo gaat het</button>' : '');
      }
      var g = prog(p, u);
      TP = TPS[u.id] || null; var topo = u.ui === 'topo' && TP; if (topo) { var fullscreen = TP.full(p, u, g); if (fullscreen) return fullscreen; }
      if (st.run) return runView(p, u, g, st.run);
      if (st.test) return testView(p, u, g, st.test);
      if (st.wq) return wordQuizView(p, u, g);
      if (st.tl) return tlGameView(u);
      if (st.text) return textView(p, u, g);
      var back = '<button class="ghost back" data-a="s-units">' + icon('back') + ' School</button>';
      var tabs = [['leren', 'Lezen'], ['woorden', 'Woorden'], ['tijd', 'Tijdlijn'], ['oefen', 'Oefenen'], ['toets', 'Proeftoets'], ['ouders', 'Voortgang']].filter(function (t) { return t[0] !== 'tijd' || (u.timeline && u.timeline.length); }); if (topo) tabs = TP.tabs;
      var body = { leren: lerenTab, woorden: woordenTab, tijd: tijdTab, oefen: oefenTab, toets: toetsTab, ouders: oudersTab }[st.tab] || lerenTab;
      var dl = daysTo(g.date), gr = graded(p, u);
      return back + (gr ? '<div class="card note good"><b>' + icon('star') + ' Toets gehaald met een ' + esc(gradeTxt(gr)) + '!</b> Dit onderwerp is klaar. Je mag het nog bekijken, maar oefenen hoeft niet meer.</div>' : '') + '<section class="card school-head"><p class="eyebrow">' + esc(u.vak) + ', groep ' + u.groep + '</p><h1>' + esc(u.title) + '</h1>' +
        '<div class="readybar" title="Klaar voor de toets"><i style="width:' + Math.round(ready(g, u) * 100) + '%"></i></div><p class="small">Klaar voor de toets: <b>' + Math.round(ready(g, u) * 100) + '%</b>' + (!gr && dl !== null && dl >= 0 ? ' · toets ' + (dl === 0 ? '<b>vandaag</b>' : dl === 1 ? '<b>morgen</b>' : 'over <b>' + dl + ' dagen</b>') : '') + '</p></section>' +
        '<div class="stabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" class="seg ' + (st.tab === t[0] ? 'on' : '') + '" data-a="s-tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + (topo ? TP.body(st.tab, p, u, g) : body(p, u, g));
    }
    function lerenTab(p, u, g) {
      var next = u.texts.find(function (t) { return !g.read[t.n]; });
      return '<section class="card"><h2>' + icon('flag') + ' Waar gaat het over?</h2><p>' + esc(u.intro) + '</p><button class="btn ghost" data-a="s-say" data-k="intro">' + icon('sound') + ' Lees voor</button></section>' +
        (next ? '<button class="card go primary" data-a="s-text" data-n="' + next.n + '"><span class="playdot">' + icon('book') + '</span><div><b>Lees tekst ' + next.n + ': ' + esc(next.title) + '</b><small>Daarna kijk je wat je onthouden hebt.</small></div></button>' : '<div class="card note good">' + icon('check') + '<div><b>Alle teksten gelezen!</b><p>Ga nu oefenen. Elke dag 10 vragen werkt het best.</p><button class="btn" data-a="s-tab" data-t="oefen">Naar oefenen</button></div></div>') +
        '<section class="card"><h2>' + icon('book') + ' De ' + u.texts.length + ' teksten</h2><div class="tlist">' + u.texts.map(function (t) {
          var r = ready(g, u, t.n);
          return '<button class="trow" data-a="s-text" data-n="' + t.n + '"><span class="tn ' + (g.read[t.n] ? 'done' : '') + '">' + (g.read[t.n] ? icon('check') : t.n) + '</span><span class="tt">' + esc(t.title) + '</span><span class="dots" title="Hoe goed je het weet">' + [1, 2, 3].map(function (k) { return '<i class="' + (r * 3 >= k - .01 ? 'on' : '') + '"></i>'; }).join('') + '</span></button>';
        }).join('') + '</div><p class="small">De bolletjes laten zien hoe goed je de vragen over die tekst weet.</p></section>';
    }
    function textView(p, u, g) {
      var t = u.texts.find(function (x) { return x.n === st.text; }), nx = u.texts.find(function (x) { return x.n === st.text + 1; });
      return '<button class="ghost back" data-a="s-back">' + icon('back') + (st.paused ? ' Terug naar de vragen' : ' Alle teksten') + '</button>' +
        '<article class="card stext"><p class="eyebrow">Tekst ' + t.n + ' van ' + u.texts.length + '</p><h1>' + esc(t.title) + '</h1><div class="actions"><button class="btn ghost" data-a="s-say" data-k="text">' + icon('sound') + ' Lees voor</button><button class="btn ghost" data-a="s-stop">Stop</button></div>' +
        '<div class="sbody">' + mdHtml(u, t.body) + '</div><p class="small">Tik op een dik woord: dan hoor en zie je wat het betekent.</p></article>' +
        '<section class="card"><h2>' + icon('heart') + ' Wat onthoud je?</h2>' + (st.kern ? '<ul class="kern">' + (u.kern[t.n] || []).map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' + (u.extra && u.extra[t.n] ? '<p class="extra"><b>Extra weetje:</b> ' + esc(u.extra[t.n]) + '</p>' : '') + '<button class="btn ghost" data-a="s-say" data-k="kern">' + icon('sound') + ' Lees voor</button>'
          : '<p>Vertel aan papa of mama in twee zinnen waar deze tekst over ging. Kijk daarna of je de belangrijkste dingen genoemd hebt.</p><button class="btn" data-a="s-kern">Laat de kern zien</button>') + '</section>' +
        '<div class="actions col">' + (st.kern && !st.paused ? '<button class="btn big" data-a="s-textquiz">' + icon('check') + ' 4 vragen over deze tekst</button>' : '') + (nx ? '<button class="btn ghost" data-a="s-text" data-n="' + nx.n + '">Volgende tekst: ' + esc(nx.title) + '</button>' : '') + '</div>' +
        '<div id="wpop" class="wpop" hidden></div>';
    }
    function woordenTab(p, u, g) {
      var weak = u.words.filter(function (w) { var r = g.w[w.w]; return r && r.b <= 1; });
      return '<section class="card"><h2>' + icon('pen') + ' Moeilijke woorden</h2><p>' + u.words.length + ' woorden die je voor de toets moet kennen. Tik op ' + icon('sound') + ' om het te horen.</p><div class="actions"><button class="btn" data-a="s-wq">' + icon('play') + ' Oefen 8 woorden</button></div>' + (weak.length ? '<p class="small">Nog lastig: ' + weak.map(function (w) { return esc(w.w); }).join(', ') + '</p>' : '') + '</section>' +
        u.texts.map(function (t) {
          var ws = u.words.filter(function (w) { return w.t === t.n; }); if (!ws.length) return '';
          return '<section class="card wgroup"><p class="eyebrow">Tekst ' + t.n + ' · ' + esc(t.title) + '</p>' + ws.map(function (w) { var r = g.w[w.w], b = r ? r.b : 0; return '<div class="wrow"><button class="mini" data-a="s-sayw" data-w="' + u.words.indexOf(w) + '" aria-label="Lees voor">' + icon('sound') + '</button><div><b>' + esc(w.w) + '</b>' + (b >= 3 ? ' <span class="okmark">' + icon('check') + '</span>' : '') + '<br><span>' + esc(w.d) + '</span></div></div>'; }).join('') + '</section>';
        }).join('');
    }
    function tijdTab(p, u) {
      return '<section class="card"><h2>' + icon('timer') + ' Tijdlijn</h2>' + (u.tijdNote ? '<p class="small">' + esc(u.tijdNote) + '</p>' : '') + '<ol class="tline">' + (u.timeline || []).map(function (e) { return '<li' + (u.tijdEnd && e[0] > u.tijdEnd ? ' class="later"' : '') + '><b>' + e[0] + '</b><span>' + esc(e[1]) + '</span><button class="mini" data-a="s-text" data-n="' + e[2] + '">tekst ' + e[2] + '</button></li>'; }).join('') + '</ol><div class="actions"><button class="btn" data-a="s-tl">' + icon('play') + ' Zet op volgorde</button></div></section>';
    }
    function oefenTab(p, u, g) {
      var due = u.Q.filter(function (q) { var r = g.q[q.id]; return r && r.d <= day(); }).length, fresh = u.Q.filter(function (q) { return !g.q[q.id]; }).length;
      return '<button class="card go primary" data-a="s-practice"><span class="playdot">' + icon('play') + '</span><div><b>Oefen 10 vragen</b><small>' + (due ? due + ' om te herhalen · ' : '') + fresh + ' nieuwe · ongeveer 10 minuten</small></div></button>' +
        '<section class="card"><h2>' + icon('star') + ' Zo werkt het</h2><ul class="plain"><li>Vragen die je goed hebt, komen pas over een paar dagen terug. Vragen die fout gaan, komen snel terug.</li><li>Elke dag een beetje werkt beter dan alles op één dag.</li><li>Bij open vragen: zeg je antwoord hardop of schrijf het op. Daarna kijk je samen na.</li></ul></section>' +
        '<section class="card"><h2>' + icon('chart') + ' Per soort vraag</h2>' + ['mc', 'wn', 'open', 'link'].map(function (ty) { var qs = u.Q.filter(function (q) { return q.type === ty; }), m = qs.filter(function (q) { return box(g, q) >= 3; }).length; return '<div class="kv"><span>' + TYPES[ty] + '</span><b>' + m + ' van ' + qs.length + ' goed gekend</b></div>'; }).join('') + '</section>';
    }
    function toetsTab(p, u, g) {
      var last = g.tests[g.tests.length - 1];
      return '<section class="card"><h2>' + icon('timer') + ' Proeftoets</h2><p>Net als het werkblad: meerkeuze, waar of niet waar, open vragen en verbanden. Je krijgt pas aan het eind te zien wat goed was, net als bij een echte toets.</p>' +
        '<div class="actions col"><button class="btn big" data-a="s-test" data-size="full">Hele proeftoets · 30 vragen · 40 punten</button><button class="btn ghost" data-a="s-test" data-size="half">Halve proeftoets · 15 vragen · 20 punten</button></div><p class="small">Doe de hele toets het liefst samen met papa of mama, met een pauze in het midden. Open vragen kun je op papier schrijven.</p></section>' +
        (last ? '<section class="card"><h2>' + icon('chart') + ' Vorige keren</h2>' + g.tests.slice(-6).reverse().map(function (t) { return '<div class="kv"><span>' + t.date.slice(8, 10) + '-' + t.date.slice(5, 7) + ' · ' + t.pts + ' van ' + t.max + ' punten</span><b class="grade">' + cijfer(t.pts, t.max) + '</b></div>'; }).join('') + '</section>' : '');
    }
    function gradeCard(p, u, g) {
      var gr = graded(p, u);
      return '<section class="card"><h2>' + icon('star') + ' Cijfer van de echte toets</h2>' + (gr ? '<p>Ingevuld: <b>' + esc(gradeTxt(gr)) + '</b>' + (gr.date ? ' op ' + new Date(gr.date + 'T12:00').toLocaleDateString('nl-NL') : '') + '. Dit onderwerp telt als afgerond: het staat niet meer in het dagplan en op het startscherm.</p><div class="actions"><button class="btn ghost" data-a="s-ungrade">Cijfer weghalen (toch weer oefenen)</button></div>' :
        '<p class="small">Heeft ' + esc(p.name) + ' de toets op school gemaakt? Vul het cijfer in. Dan is dit onderwerp klaar.</p><div class="setrow cijferrij"><label for="sgrade">Cijfer</label><input id="sgrade" inputmode="decimal" maxlength="4" placeholder="bijv. 9 of 7,5" style="max-width:7em"><label for="sgdate">Datum</label><input type="date" id="sgdate" value="' + esc(g.date && daysTo(g.date) <= 0 ? g.date : day()) + '" max="' + day() + '"><button class="btn" data-a="s-grade">Bewaar cijfer</button></div>') + '</section>';
    }
    function dateCard(p, u, g) {
      var dl = daysTo(g.date);
      return '<section class="card"><h2>' + icon('flag') + ' Datum van de toets</h2><div class="setrow"><label for="sdate">Wanneer is de toets?</label><input type="date" id="sdate" value="' + esc(g.date) + '" min="' + day() + '"><small>' + (dl === null ? 'Vul de datum in, dan ziet ze hoeveel dagen ze nog heeft.' : dl < 0 ? 'Deze datum is voorbij. Vul een nieuwe in voor een volgende toets.' : 'Nog ' + dl + ' dagen. Plan elke dag 10 vragen, en 2 tot 3 dagen van tevoren een hele proeftoets.') + '</small></div></section>';
    }
    function oudersTab(p, u, g) {
      var dl = daysTo(g.date), first = g.tests[0], last = g.tests[g.tests.length - 1];
      var weakT = u.texts.map(function (t) { return { t: t, r: ready(g, u, t.n) }; }).sort(function (a, b) { return a.r - b.r; }).slice(0, 3);
      var weakW = u.words.filter(function (w) { var r = g.w[w.w]; return r && r.n && r.ok / r.n < .7; });
      var wrongQ = u.Q.filter(function (q) { var r = g.q[q.id]; return r && r.b === 1 && r.n > r.ok; });
      return gradeCard(p, u, g) + dateCard(p, u, g) +
        (u.bron ? '<section class="card"><h2>' + icon('book') + ' Over deze teksten</h2><p class="small">' + esc(u.bron) + '</p></section>' : '') +
        '<section class="card"><h2>' + icon('chart') + ' Hoe staat het ervoor?</h2>' +
        '<div class="kv"><span>Teksten gelezen</span><b>' + Object.keys(g.read).length + ' van ' + u.texts.length + '</b></div>' +
        '<div class="kv"><span>Vragen beantwoord</span><b>' + g.n + (g.n ? ' (' + Math.round(100 * g.ok / g.n) + '% goed)' : '') + '</b></div>' +
        '<div class="kv"><span>Klaar voor de toets</span><b>' + Math.round(ready(g, u) * 100) + '%</b></div>' +
        (first ? '<div class="kv"><span>Eerste proeftoets</span><b>' + cijfer(first.pts, first.max) + '</b></div>' : '') + (last && last !== first ? '<div class="kv"><span>Laatste proeftoets</span><b>' + cijfer(last.pts, last.max) + '</b></div>' : '') +
        '<p class="small">"Klaar" telt elke vraag die ze op drie verschillende dagen goed had. De echte controle is de toets op school: vergelijk dat cijfer met de proeftoets.</p></section>' +
        '<section class="card"><h2>' + icon('eye') + ' Extra aandacht</h2><p><b>Teksten:</b> ' + weakT.map(function (x) { return 'tekst ' + x.t.n + ' (' + esc(x.t.title) + ')'; }).join(', ') + '</p>' + (weakW.length ? '<p><b>Woorden:</b> ' + weakW.map(function (w) { return esc(w.w); }).join(', ') + '</p>' : '') +
        (wrongQ.length ? '<details><summary>Vragen die laatst fout gingen (' + wrongQ.length + ')</summary><ul class="plain">' + wrongQ.map(function (q) { return '<li>' + esc(q.q) + ' <span class="small">(tekst ' + q.t + ')</span></li>'; }).join('') + '</ul></details>' : '') + '</section>' +
        '<section class="card"><h2>' + icon('heart') + ' Kan ze het uitleggen?</h2><p class="small">De beste controle: laat haar elke tekst in twee zinnen aan u uitleggen, zonder te kijken. Tik aan als dat lukte.</p><div class="tbgrid">' + u.texts.map(function (t) { return '<button class="seg ' + (g.tb[t.n] ? 'on' : '') + '" data-a="s-tb" data-n="' + t.n + '">' + t.n + '. ' + esc(t.title) + '</button>'; }).join('') + '</div></section>';
    }

    /* ---------- oefenen (en de proeftoets gebruikt dezelfde vraagweergave) ---------- */
    function pickPractice(p, u, g, onlyText) {
      var all = u.Q.filter(function (q) { return onlyText === undefined || q.t === onlyText; });
      if (onlyText !== undefined) { var mw = shuffle(all.filter(function (q) { return q.type === 'mc' || q.type === 'wn'; })).sort(function (a, b) { return box(g, a) - box(g, b); }).slice(0, 3); var op = all.filter(function (q) { return q.type === 'open'; }); return shuffle(mw).concat(op.slice(0, 1)); }
      var due = shuffle(all.filter(function (q) { var r = g.q[q.id]; return r && r.d <= day(); })).sort(function (a, b) { return box(g, a) - box(g, b); });
      var read = Object.keys(g.read).map(Number), fresh = all.filter(function (q) { return !g.q[q.id]; });
      var freshRead = fresh.filter(function (q) { return q.ts.every(function (t) { return read.indexOf(t) >= 0; }); });
      fresh = shuffle(freshRead.length ? freshRead : fresh).sort(function (a, b) { return (a.type === 'link') - (b.type === 'link'); });
      var rest = shuffle(all.filter(function (q) { return due.indexOf(q) < 0 && fresh.indexOf(q) < 0; })).sort(function (a, b) { return box(g, a) - box(g, b); });
      var out = [], heavy = 0;
      due.slice(0, 7).concat(fresh, rest).forEach(function (q) { if (out.length >= 10 || out.indexOf(q) >= 0) return; var hv = q.type === 'open' || q.type === 'link'; if (hv && heavy >= 2) return; if (hv) heavy++; out.push(q); });
      return shuffle(out);
    }
    function startRun(list, title, van) { st.run = { list: list, i: 0, title: title, herh: van ? 'intro' : '', van: van, a: null, pts: 0, max: 0, again: [], done: false }; if (c.zf && !van) c.zf.begin('school', title); prepQ(st.run); }
    function prepQ(r) { var q = r.list[r.i]; r.a = null; r.text = ''; r.ticks = null; r.order = q && q.type === 'mc' ? shuffle([0, 1, 2, 3].slice(0, q.opts.length)) : null; if (c.zf) c.zf.mark(); }
    function qHtml(q, r, mode) {
      var head = '<p class="eyebrow">' + TYPES[q.type] + (q.max > 1 ? ' · 2 punten' : '') + '</p><h2 class="qq">' + esc(q.q) + ' <button class="mini" data-a="s-sayq" aria-label="Lees de vraag voor">' + icon('sound') + '</button></h2>';
      var fb = mode === 'run' && r.a !== null;
      if (q.pic) { var pu = S.units.find(function (x) { return x.Q.indexOf(q) >= 0; }); if (pu && pu.pics && pu.pics[q.pic]) head += '<div class="spicbox">' + pu.pics[q.pic](!fb) + '</div>'; }
      if (q.type === 'mc') return head + '<div class="qopts">' + r.order.map(function (oi) { var cls = !fb ? (r.a === oi ? 'picked' : '') : oi === 0 ? 'right' : oi === r.a ? 'wrong' : 'dim'; return '<button class="qopt ' + cls + '" data-a="s-pick" data-o="' + oi + '"' + (fb ? ' disabled' : '') + '>' + esc(q.opts[oi]) + '</button>'; }).join('') + '</div>';
      if (q.type === 'wn') return head + '<div class="wnopts">' + [[true, 'Waar'], [false, 'Niet waar']].map(function (o) { var cls = !fb ? (r.a === o[0] ? 'picked' : '') : o[0] === q.truth ? 'right' : o[0] === r.a ? 'wrong' : 'dim'; return '<button class="qopt ' + cls + '" data-a="s-pick" data-o="' + o[0] + '"' + (fb ? ' disabled' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>' + (fb ? '<p class="why">' + esc(q.why) + '</p>' : '');
      /* open en verband */
      var html = head + '<p class="small">Zeg je antwoord hardop, schrijf het op papier, of typ het hier. Noem twee dingen.</p><textarea id="sans" rows="3" placeholder="Mijn antwoord…"' + (r.ticks ? ' disabled' : '') + '>' + esc(r.text || '') + '</textarea>';
      if (mode === 'test' && !r.ticks) return html;
      if (!r.ticks) return html + '<div class="actions"><button class="btn" data-a="s-reveal">Kijk na</button></div>';
      return html + gradeHtml(q, r.ticks);
    }
    function gradeHtml(q, ticks) { return '<div class="grade-box"><p><b>Een goed antwoord noemt:</b> <span class="small">Tik aan wat jij ook zei of schreef. Kijk samen met papa of mama.</span></p>' + q.keys.map(function (k, i) { return '<button class="tick ' + (ticks[i] ? 'on' : '') + '" data-a="s-tick" data-i="' + i + '"><span class="box">' + (ticks[i] ? icon('check') : '') + '</span>' + esc(k[0]) + '</button>'; }).join('') + '</div>'; }
    function autoTicks(q, text) { return q.keys.map(function (k) { try { return !!text && new RegExp(k[1], 'i').test(text); } catch (e) { return false; } }); }
    function textLink(q) { return '<button class="btn ghost" data-a="s-text" data-n="' + q.t + '" data-from="run">' + icon('book') + ' Lees tekst ' + q.t + ' nog eens</button>'; }
    function runView(p, u, g, r) {
      if (r.herh === 'intro') return c.zf.herhHtml(r.van[0], r.van[1], r.list.length, 'data-a="s-herh"', 'data-a="s-home"');
      if (r.done) {
        return '<section class="card center"><p class="eyebrow">' + esc(r.title) + '</p><h1>Klaar!</h1><p class="big-score">' + r.pts + ' van de ' + r.max + ' punten</p><p>' + (r.pts >= r.max * .8 ? 'Heel goed! Wat je goed had, komt pas over een paar dagen terug.' : 'Goed geoefend. Wat fout ging, komt snel nog eens terug. Zo leer je het.') + '</p>' + (c.zf ? c.zf.eiBlok(p, r.ei) : '') + '<div class="actions col">' + (c.zf ? c.zf.eiKnop(p, r.ei, 'Nog 10 vragen', 'data-a="s-practice"') : '') + '<button class="btn ghost" data-a="s-home">Terug</button></div></section>';
      }
      var q = r.list[r.i], fb = r.a !== null && q.max === 1, graded = !!r.ticks && q.max > 1;
      var ok = q.type === 'mc' ? r.a === 0 : q.type === 'wn' ? r.a === q.truth : null;
      return '<div class="runtop"><button class="ghost" data-a="s-quit">' + icon('x') + ' Stop</button><span class="small">Vraag ' + (r.i + 1) + ' van ' + r.list.length + '</span></div><div class="readybar"><i style="width:' + Math.round(100 * r.i / r.list.length) + '%"></i></div>' +
        '<section class="card squiz">' + qHtml(q, r, 'run') + '</section>' +
        (fb ? '<div class="card note ' + (ok ? 'good' : 'oops') + '">' + icon(ok ? 'check' : 'eye') + '<div><b>' + (ok ? 'Goed zo!' : 'Nog niet. Het is: ' + esc(q.type === 'mc' ? q.opts[0] : q.truth ? 'waar' : 'niet waar') + '.') + '</b>' + (q.type === 'mc' && q.why ? '<p>' + esc(q.why) + '</p>' : '') + (ok ? '' : '<div>' + textLink(q) + '</div>') + '</div></div>' : '') +
        (fb || graded ? (function (h) { return fb && !ok && c.zf ? c.zf.wacht(h, q, r.i) : h; })('<div class="actions col"><button class="btn big" data-a="s-next">Verder</button></div>') : '');
    }
    function finishRun(p, u, g) {
      var r = st.run, rec = c.zf ? c.zf.end() : null, sn = c.zf ? c.zf.gehaast(p, 'vragen', rec) : false, w = r.again.filter(function (q) { return q.max === 1; });
      if (sn && !r.herh && w.length) { c.zf.merk(rec); startRun(shuffle(w).slice(0, 5), r.title, [r.pts, r.max]); c.save(); c.speak('Dat ging wel heel snel. Doe er nu ' + st.run.list.length + ' rustig.'); return; }
      r.done = true; if (c.zf) r.ei = c.zf.ei(p, 'vragen:' + r.title, 1, sn); else p.eggs = (p.eggs | 0) + 1; p.stars = (p.stars | 0) + 2; c.save();
    }

    /* ---------- proeftoets ---------- */
    function pickTest(u, g, half) {
      var by = function (ty) { return u.Q.filter(function (q) { return q.type === ty; }); };
      var oneEach = function (ty, n) { var texts = shuffle(u.texts.map(function (t) { return t.n; })), out = []; texts.forEach(function (t) { if (out.length >= n) return; var c2 = shuffle(by(ty).filter(function (q) { return q.t === t; })); if (c2.length) out.push(c2[0]); }); return out.sort(function (a, b) { return a.t - b.t; }); };
      var parts = half ? [['mc', 6], ['wn', 4], ['open', 3], ['link', 2]] : [['mc', 12], ['wn', 8], ['open', 6], ['link', 4]];
      return [].concat.apply([], parts.map(function (x) { return x[0] === 'link' ? shuffle(by('link')).slice(0, x[1]) : oneEach(x[0], x[1]); }));
    }
    function testView(p, u, g, T) {
      if (T.phase === 'grade') {
        var opens = T.list.map(function (q, i) { return [q, i]; }).filter(function (x) { return x[0].max > 1; });
        return '<section class="card"><p class="eyebrow">Proeftoets · nakijken</p><h1>Open vragen nakijken</h1><p>Kijk samen met papa of mama. Tik aan wat er in het antwoord stond. Elk punt is 1 punt waard.</p></section>' +
          opens.map(function (x) { var q = x[0], i = x[1], a = T.ans[i]; return '<section class="card squiz" data-i="' + i + '"><p class="eyebrow">Vraag ' + (i + 1) + '</p><h2 class="qq">' + esc(q.q) + '</h2>' + (a.text ? '<p class="myans">' + esc(a.text) + '</p>' : '<p class="small">(Op papier of hardop beantwoord.)</p>') + gradeHtml(q, a.ticks).replace(/data-a="s-tick"/g, 'data-a="s-gtick" data-q="' + i + '"') + '</section>'; }).join('') +
          '<div class="actions col"><button class="btn big" data-a="s-tdone">Klaar, laat mijn cijfer zien</button></div>';
      }
      if (T.phase === 'done') {
        var parts = { mc: [0, 0], wn: [0, 0], open: [0, 0], link: [0, 0] };
        T.list.forEach(function (q, i) { parts[q.type][0] += T.ans[i].pts; parts[q.type][1] += q.max; });
        var wrong = T.list.map(function (q, i) { return [q, T.ans[i]]; }).filter(function (x) { return x[1].pts < x[0].max; });
        return '<section class="card center"><p class="eyebrow">Proeftoets</p><h1>Je cijfer</h1><p class="grade big">' + cijfer(T.pts, T.max) + '</p><p class="big-score">' + T.pts + ' van de ' + T.max + ' punten</p></section>' +
          '<section class="card"><h2>' + icon('chart') + ' Per deel</h2>' + ['mc', 'wn', 'open', 'link'].map(function (ty, k) { return '<div class="kv"><span>Deel ' + (k + 1) + ': ' + TYPES[ty] + '</span><b>' + parts[ty][0] + ' van ' + parts[ty][1] + '</b></div>'; }).join('') + '</section>' +
          (wrong.length ? '<section class="card"><h2>' + icon('eye') + ' Hier kun je nog van leren</h2>' + wrong.map(function (x) { var q = x[0], good = q.type === 'mc' ? q.opts[0] : q.type === 'wn' ? (q.truth ? 'Waar' : 'Niet waar') + '. ' + q.why : q.keys.map(function (k) { return k[0]; }).join(' + '); return '<div class="wrongq"><p><b>' + esc(q.q) + '</b></p><p class="right-ans">' + icon('check') + ' ' + esc(good) + '</p>' + (q.type === 'mc' && q.why ? '<p class="small">' + esc(q.why) + '</p>' : '') + '<button class="mini" data-a="s-text" data-n="' + q.t + '">tekst ' + q.t + '</button></div>'; }).join('') + '</section>' : '') +
          (c.zf ? '<section class="card center">' + c.zf.eiBlok(p, T.ei) + '<div class="actions col">' + c.zf.eiKnop(p, T.ei, 'Terug', 'data-a="s-home"') + '</div></section>' : '');
      }
      var q = T.list[T.i], r = T.cur, deel = ['mc', 'wn', 'open', 'link'].indexOf(q.type) + 1;
      var answered = q.max === 1 ? r.a !== null : true;
      return '<div class="runtop"><button class="ghost" data-a="s-quit">' + icon('x') + ' Stop</button><span class="small">Deel ' + deel + ' · vraag ' + (T.i + 1) + ' van ' + T.list.length + '</span></div><div class="readybar"><i style="width:' + Math.round(100 * T.i / T.list.length) + '%"></i></div>' +
        '<section class="card squiz">' + qHtml(q, r, 'test') + '</section><div class="actions col"><button class="btn big" data-a="s-tnext"' + (answered ? '' : ' disabled') + '>' + (T.i + 1 < T.list.length ? 'Volgende vraag' : 'Klaar met de toets') + '</button>' + (T.i ? '<button class="btn ghost" data-a="s-tprev">Vorige vraag</button>' : '') + '</div>';
    }
    function testSave(T) { var q = T.list[T.i], r = T.cur; T.ans[T.i] = { a: r.a, text: r.text || '', ticks: q.max > 1 ? autoTicks(q, r.text) : null, pts: 0 }; }
    function testLoad(T) { var q = T.list[T.i], a = T.ans[T.i]; T.cur = { a: a ? a.a : null, text: a ? a.text : '', ticks: null, order: q.type === 'mc' ? (T.orders[T.i] || (T.orders[T.i] = shuffle([0, 1, 2, 3].slice(0, q.opts.length)))) : null }; }

    /* ---------- woorden oefenen ---------- */
    function startWQ(u, g) {
      var ws = shuffle(u.words).sort(function (a, b) { var ra = g.w[a.w], rb = g.w[b.w], da = ra ? (ra.d <= day() ? ra.b : 10 + ra.b) : 5, db = rb ? (rb.d <= day() ? rb.b : 10 + rb.b) : 5; return da - db; }).slice(0, 8);
      st.wq = { list: shuffle(ws), i: 0, a: null, ok: 0, opts: null, rt: [], f: [], t0: Date.now() }; prepW(u);
    }
    function prepW(u) { var W = st.wq, w = W.list[W.i]; if (!w) return; W.a = null; W.t0 = Date.now(); W.opts = shuffle([w].concat(shuffle(u.words.filter(function (x) { return x !== w; })).slice(0, 3))); }
    function wordQuizView(p, u, g) {
      var W = st.wq; if (W.herh === 'intro') return c.zf.herhHtml(W.van[0], W.van[1], W.list.length, 'data-a="s-wherh"', 'data-a="s-home"');
      if (W.i >= W.list.length) return '<section class="card center"><h1>Klaar!</h1><p class="big-score">' + W.ok + ' van de ' + W.list.length + ' goed</p>' + (c.zf ? c.zf.eiBlok(p, W.ei) : '') + '<div class="actions col">' + (c.zf ? c.zf.eiKnop(p, W.ei, 'Nog 8 woorden', 'data-a="s-wq"') : '') + '<button class="btn ghost" data-a="s-home">Terug</button></div></section>';
      var w = W.list[W.i], fb = W.a !== null;
      return '<div class="runtop"><button class="ghost" data-a="s-quit">' + icon('x') + ' Stop</button><span class="small">Woord ' + (W.i + 1) + ' van ' + W.list.length + '</span></div>' +
        '<section class="card squiz"><p class="eyebrow">Welk woord past hierbij?</p><h2 class="qq">' + esc(w.d.replace(new RegExp(w.w.replace(/[-]/g, '\\-'), 'ig'), '…')) + ' <button class="mini" data-a="s-saywd" aria-label="Lees voor">' + icon('sound') + '</button></h2><div class="qopts two">' +
        W.opts.map(function (o, i) { var cls = !fb ? '' : o === w ? 'right' : i === W.a ? 'wrong' : 'dim'; return '<button class="qopt ' + cls + '" data-a="s-wpick" data-o="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(o.w) + '</button>'; }).join('') + '</div></section>' +
        (fb ? (function (h) { return W.opts[W.a] !== w && c.zf ? c.zf.wacht(h, w, W.i) : h; })('<div class="actions col"><button class="btn big" data-a="s-wnext">Verder</button></div>') : '');
    }

    /* ---------- tijdlijn op volgorde ---------- */
    function tlGameView(u) {
      var T = st.tl, done = T.got.length === T.ev.length;
      return '<div class="runtop"><button class="ghost" data-a="s-quit">' + icon('x') + ' Stop</button><span class="small">Tik van oud naar nieuw</span></div>' +
        '<section class="card"><h2>' + icon('timer') + ' Wat kwam eerst?</h2><p class="small">Tik eerst op wat het langst geleden is.</p><div class="qopts">' + T.ev.map(function (e, i) { var at = T.got.indexOf(i); return '<button class="qopt ' + (at >= 0 ? 'right' : '') + '" data-a="s-tlpick" data-i="' + i + '"' + (at >= 0 ? ' disabled' : '') + '>' + (at >= 0 ? '<b>' + (at + 1) + '. ' + e[0] + '</b> · ' : '') + esc(e[1]) + '</button>'; }).join('') + '</div></section>' +
        (done ? '<div class="card note good">' + icon('check') + '<div><b>Goed op volgorde' + (T.miss ? '' : ', in één keer!') + '</b></div></div><div class="actions col"><button class="btn big" data-a="s-tl">Nog een keer</button><button class="btn ghost" data-a="s-home">Terug</button></div>' : '');
    }

    /* ---------- topografie (topo.js) ---------- */
    var TPS = {}, TP = null;
    if (window.LR_TOPO_UI) S.units.forEach(function (x) { if (x.ui === 'topo' && window[x.set.kaart]) TPS[x.id] = window.LR_TOPO_UI(c, { box: box, learn: learn, day: day, shuffle: shuffle, cijfer: cijfer, gradeCard: gradeCard, dateCard: dateCard, prog: function (p) { return prog(p, x); } }, x.set); });
    S.units = S.units.filter(function (x) { return x.ui !== 'topo' || TPS[x.id]; });
    function topos() { return Object.keys(TPS).map(function (k) { return TPS[k]; }); }

    /* ---------- taal en lezen (cito.js) ---------- */
    function learnRaw(g, id, ok) { var r0 = g.q[id]; if (ok && r0 && r0.d > day()) { r0.n++; r0.ok++; return; } /* nog niet aan de beurt: telt niet als nieuwe dag */ learn(g, id, ok); g.n--; if (ok) g.ok--; }
    var CT = window.LR_CITO_UI ? window.LR_CITO_UI(c, { box: box, learnRaw: learnRaw, day: day, daysTo: daysTo, shuffle: shuffle, prog: prog }) : null;

    /* ---------- acties ---------- */
    function rerender() { c.render(); }
    function act(a, b) {
      var p = c.P(), u = U(), g = u ? prog(p, u) : null, r, q, T, W;
      switch (a) {
        case 's-topo': if (u && TPS[u.id]) TPS[u.id].act(b); return;
        case 's-ct': if (CT) CT.act(b); return;
        case 's-unit': st.unit = b.dataset.u; st.tab = 'leren'; break;
        case 's-grade': { var ge2 = document.getElementById('sgrade'), gd = document.getElementById('sgdate'), v = parseFloat(String(ge2 && ge2.value || '').replace(',', '.')); if (!(v >= 1 && v <= 10)) { c.toast('Vul een cijfer in van 1 tot 10.'); return; } g.result = { cijfer: Math.round(v * 10) / 10, date: gd && /^\d{4}-\d{2}-\d{2}$/.test(gd.value) ? gd.value : day() }; if (c.zf) c.zf.addLog(p, { kind: 'school', title: u.title + ': cijfer ' + gradeTxt(g.result), flags: [] }); c.save(); c.toast(v >= 5.5 ? 'Gefeliciteerd met de ' + gradeTxt(g.result) + '!' : 'Cijfer bewaard.'); break; }
        case 's-ungrade': delete g.result; c.save(); c.toast('Cijfer weggehaald. Het onderwerp staat weer open.'); break;
        case 's-units': c.stopSpeak(); st.unit = null; st.text = null; break;
        case 's-tab': st.tab = b.dataset.t; st.text = null; break;
        case 's-home': c.stopSpeak(); st.run = st.test = st.wq = st.tl = st.paused = null; st.text = null; break;
        case 's-back': c.stopSpeak(); st.text = null; if (st.paused) { st.run = st.paused; st.paused = null; } break;
        case 's-text': c.stopSpeak(); st.paused = b.dataset.from === 'run' && st.run ? st.run : null; st.run = st.test = st.wq = st.tl = null; st.text = +b.dataset.n; st.kern = !!g.read[st.text]; window.scrollTo(0, 0); break;
        case 's-kern': st.kern = true; if (!g.read[st.text]) { g.read[st.text] = day(); var ge = c.zf ? c.zf.ei(p, 'tekst:' + st.text, 1).n : (p.eggs = (p.eggs | 0) + 1, 1); if (c.zf) c.zf.addLog(p, { kind: 'school', title: 'Tekst ' + st.text + ' gelezen', flags: [] }); if (ge) c.toast('Tekst gelezen! Je krijgt 1 ei.'); } c.save(); if (p.settings.read) c.speak((u.kern[st.text] || []).join(' ')); break;
        case 's-textquiz': startRun(pickPractice(p, u, g, st.text), 'Tekst ' + st.text); st.text = null; window.scrollTo(0, 0); break;
        case 's-practice': startRun(pickPractice(p, u, g), 'Oefenen'); window.scrollTo(0, 0); break;
        case 's-quit': c.stopSpeak(); if ((st.test && st.test.i > 2 && st.test.phase === 'run') && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.lastChild.textContent = ' Zeker? Tik nog eens'; return; } if (c.zf && c.zf.current()) { var qr = c.zf.end({ flags: ['gestopt'] }); if (qr && !qr.n) p.act.pop(); c.save(); } st.run = st.test = st.wq = st.tl = null; break;
        case 's-say': { var k = b.dataset.k, t = st.text && u.texts.find(function (x) { return x.n === st.text; }); c.speak(k === 'intro' ? u.intro : k === 'kern' ? (u.kern[st.text] || []).join(' ') + (u.extra && u.extra[st.text] ? ' Extra weetje: ' + u.extra[st.text] : '') : t.title + '. ' + plain(t.body), { force: true }); return; }
        case 's-stop': c.stopSpeak(); return;
        case 's-word': case 's-sayw': { var w = u.words[+b.dataset.w], el = document.getElementById('wpop'); c.speak(w.w + '. ' + w.d, { force: true }); if (el) { el.innerHTML = '<b>' + esc(w.w) + '</b><span>' + esc(w.d) + '</span><button class="x" data-a="s-wclose" aria-label="Sluiten">' + icon('x') + '</button>'; el.hidden = false; } return; }
        case 's-wclose': { var e2 = document.getElementById('wpop'); if (e2) e2.hidden = true; c.stopSpeak(); return; }
        case 's-sayq': { var R = st.run || (st.test && st.test.cur), Q = st.run ? st.run.list[st.run.i] : st.test.list[st.test.i]; c.speak(Q.q + (Q.type === 'mc' ? ' ... ' + R.order.map(function (o) { return Q.opts[o]; }).join('. Of: ') : Q.type === 'wn' ? ' ... Waar, of niet waar?' : ''), { force: true }); return; }
        case 's-pick':
          if (st.test) { T = st.test; q = T.list[T.i]; T.cur.a = q.type === 'wn' ? b.dataset.o === 'true' : +b.dataset.o; break; }
          r = st.run; q = r.list[r.i]; if (r.a !== null) return; r.a = q.type === 'wn' ? b.dataset.o === 'true' : +b.dataset.o;
          var good = q.type === 'mc' ? r.a === 0 : r.a === q.truth, retry = r.again.indexOf(q) >= 0;
          if (!retry) { r.max++; if (good) r.pts++; learn(g, q.id, good); if (c.zf) c.zf.answered(good); if (!good) { r.again.push(q); r.list.push(q); } }
          c.save(); c.speak(good ? 'Goed zo!' : 'Nog niet. ' + (q.type === 'mc' ? 'Het goede antwoord is: ' + q.opts[0] : q.why)); break;
        case 's-reveal': r = st.run; q = r.list[r.i]; r.ticks = autoTicks(q, r.text); break;
        case 's-tick': r = st.run; i = +b.dataset.i; r.ticks[i] = !r.ticks[i]; break;
        case 's-herh': r = st.run; if (!r || r.herh !== 'intro') return; r.herh = 'bezig'; c.zf.begin('school', 'Rustig opnieuw: ' + r.title); prepQ(r); window.scrollTo(0, 0); break;
        case 's-next': r = st.run; q = r.list[r.i]; if (c.zf && q.max === 1 && !c.zf.mag(q, r.i)) return;
          if (q.max > 1 && r.again.indexOf(q) < 0) { var pts = r.ticks.filter(Boolean).length; r.pts += pts; r.max += q.max; learn(g, q.id, pts >= q.max); if (pts < q.max) r.again.push(q); c.save(); }
          r.i++; if (r.i >= r.list.length) finishRun(p, u, g); else prepQ(r); c.stopSpeak(); window.scrollTo(0, 0); break;
        case 's-test': { var list = pickTest(u, g, b.dataset.size === 'half'); st.test = { list: list, i: 0, ans: [], orders: [], phase: 'run', rt: [], t0: Date.now() }; testLoad(st.test); window.scrollTo(0, 0); break; }
        case 's-tnext': T = st.test; testSave(T); if (T.list[T.i].max === 1) T.rt.push(Date.now() - T.t0); T.t0 = Date.now(); if (T.i + 1 < T.list.length) { T.i++; testLoad(T); } else { T.phase = T.list.some(function (x) { return x.max > 1; }) ? 'grade' : 'done'; if (T.phase === 'done') scoreTest(p, u, g); } c.stopSpeak(); window.scrollTo(0, 0); break;
        case 's-tprev': T = st.test; testSave(T); T.i--; testLoad(T); break;
        case 's-gtick': { T = st.test; var a2 = T.ans[+b.dataset.q], i2 = +b.dataset.i; a2.ticks[i2] = !a2.ticks[i2]; b.classList.toggle('on', a2.ticks[i2]); b.querySelector('.box').innerHTML = a2.ticks[i2] ? icon('check') : ''; return; }
        case 's-tdone': scoreTest(p, u, g); window.scrollTo(0, 0); break;
        case 's-wq': startWQ(u, g); break;
        case 's-saywd': { var w2 = st.wq.list[st.wq.i]; c.speak(w2.d.replace(new RegExp(w2.w, 'ig'), '...') + ' ... Welk woord past hierbij? ' + st.wq.opts.map(function (o) { return o.w; }).join(', of: '), { force: true }); return; }
        case 's-wpick': W = st.wq; if (W.a !== null) return; W.a = +b.dataset.o; var wk = W.opts[W.a] === W.list[W.i]; W.rt.push(Date.now() - W.t0); if (wk) W.ok++; else W.f.push(W.list[W.i]); learn(g, W.list[W.i].w, wk, 'w'); c.save(); c.speak(wk ? 'Goed zo!' : 'Het is: ' + W.list[W.i].w); break;
        case 's-wherh': W = st.wq; W.herh = 'bezig'; prepW(u); break;
        case 's-wnext': W = st.wq; if (c.zf && !c.zf.mag(W.list[W.i], W.i)) return; W.i++; if (W.i >= W.list.length) { if (c.zf) { var wr = { kind: 'school', title: (W.herh ? 'Rustig opnieuw: ' : '') + 'Woorden', n: W.list.length, ok: W.ok, rt: c.zf.mediaanS(W.rt), flags: [] }, ws = c.zf.gehaast(p, 'themawoorden', wr); c.zf.addLog(p, wr); if (ws && !W.herh && W.f.length) { c.zf.merk(wr); st.wq = { list: shuffle(W.f).slice(0, 5), i: 0, a: null, ok: 0, opts: null, rt: [], f: [], herh: 'intro', van: [W.ok, W.list.length] }; prepW(u); c.save(); break; } W.ei = c.zf.ei(p, 'themawoorden', 1, ws); } else p.eggs = (p.eggs | 0) + 1; c.save(); } else prepW(u); c.stopSpeak(); break;
        case 's-tl': { var ev = shuffle(u.timeline).slice(0, 4); st.tl = { ev: ev, got: [], miss: 0 }; break; }
        case 's-tlpick': { T = st.tl; var ix = +b.dataset.i, rest = T.ev.map(function (e, j) { return j; }).filter(function (j) { return T.got.indexOf(j) < 0; }), oldest = rest.reduce(function (m, j) { return T.ev[j][0] < T.ev[m][0] ? j : m; }, rest[0]); if (T.ev[ix][0] === T.ev[oldest][0]) { T.got.push(ix); if (T.got.length === T.ev.length) { c.speak(T.miss ? 'Goed zo!' : 'Super, in één keer goed!'); if (!T.miss) { p.stars = (p.stars | 0) + 1; c.save(); } } } else { T.miss++; c.toast('Dat was later. Wat was nog eerder?'); return; } break; }
        case 's-tb': g.tb[b.dataset.n] = !g.tb[b.dataset.n]; if (!g.tb[b.dataset.n]) delete g.tb[b.dataset.n]; c.save(); break;
        default: return;
      }
      rerender();
    }
    var i;
    function scoreTest(p, u, g) {
      var T = st.test, pts = 0, max = 0, parts = {};
      T.list.forEach(function (q, k) { var a = T.ans[k] || { a: null, ticks: q.max > 1 ? [false, false] : null }; T.ans[k] = a; a.pts = q.type === 'mc' ? (a.a === 0 ? 1 : 0) : q.type === 'wn' ? (a.a === q.truth ? 1 : 0) : a.ticks.filter(Boolean).length; pts += a.pts; max += q.max; parts[q.type] = (parts[q.type] || 0) + a.pts; learn(g, q.id, a.pts >= q.max); });
      T.pts = pts; T.max = max; T.phase = 'done'; T.eggs = max >= 40 ? 4 : 2;
      g.tests.push({ date: new Date().toISOString(), pts: pts, max: max, parts: parts }); if (g.tests.length > 30) g.tests.splice(0, g.tests.length - 30);
      if (c.zf) { var tr = { kind: 'school', title: 'Proeftoets', n: max, ok: pts, rt: c.zf.mediaanS(T.rt), flags: [] }, sn = c.zf.gehaast(p, 'proeftoets', tr); T.ei = c.zf.ei(p, 'proeftoets', 2, sn); c.zf.addLog(p, tr); } else p.eggs = (p.eggs | 0) + T.eggs; p.stars = (p.stars | 0) + 3; c.save();
      c.speak('Je hebt ' + pts + ' van de ' + max + ' punten.');
    }
    /* typen in het antwoordvak: bewaren zonder opnieuw te tekenen */
    document.addEventListener('input', function (e) { if (e.target.id !== 'sans') return; var r = st.run || (st.test && st.test.cur); if (r) r.text = e.target.value.slice(0, 600); });
    document.addEventListener('change', function (e) { if (e.target.id !== 'sdate') return; var p = c.P(), u = U(); if (!p || !u) return; prog(p, u).date = /^\d{4}-\d{2}-\d{2}$/.test(e.target.value) ? e.target.value : ''; c.save(); rerender(); });

    return {
      view: view,
      act: act,
      reset: function () { c.stopSpeak(); if (!st.test && !st.run) { st.text = null; st.wq = st.tl = null; } topos().forEach(function (t) { t.reset(); }); if (CT) CT.reset(); },
      busy: function () { return !!(st.run && !st.run.done) || !!(st.test && st.test.phase !== 'done') || !!st.wq || !!st.tl || topos().some(function (t) { return t.busy(); }) || !!(CT && CT.busy()); },
      /* korte melding op het startscherm */
      card: function (p) {
        var u = S.units.filter(function (x) { return !graded(p, x) && (x.groep === p.groep || (p.school && p.school[x.id])); }).sort(function (a, b) { var da = daysTo(((p.school || {})[a.id] || {}).date), db = daysTo(((p.school || {})[b.id] || {}).date); return (da === null || da < 0 ? 999 : da) - (db === null || db < 0 ? 999 : db); })[0]; if (!u) return '';
        var g = p.school && p.school[u.id], dl = g ? daysTo(g.date) : null;
        if (!g && p.groep !== u.groep) return '';
        var due = g ? u.Q.filter(function (q) { var r2 = g.q[q.id]; return r2 && r2.d <= day(); }).length : 0;
        return '<button class="card go school" data-a="nav" data-p="school">' + icon('cap') + '<div><b>School: ' + esc(u.title) + '</b><small>' + (dl !== null && dl >= 0 ? (dl === 0 ? 'De toets is vandaag! ' : dl === 1 ? 'Morgen is de toets. ' : 'Nog ' + dl + ' dagen tot de toets. ') : '') + (g ? Math.round(ready(g, u) * 100) + '% klaar' + (due ? ' · ' + due + (u.items ? ' namen' : ' vragen') + ' om te herhalen' : '') : u.items ? 'Leer ' + u.title.charAt(0).toLowerCase() + u.title.slice(1) + ', 5 namen per keer.' : 'Lees de teksten en oefen voor de toets.') + '</small></div></button>';
      },
      soon: function (p) { return S.units.some(function (u) { var g = p.school && p.school[u.id]; if (!g || !g.date || graded(p, u)) return false; var dd = daysTo(g.date); return dd >= -1 && dd <= 14; }); },
      count: function (p) { var n = 0; for (var k in (p.school || {})) n += (p.school[k] && p.school[k].n) | 0; return n; },
      vak: function () { if (CT && CT.state().on) { var o = CT.state().on; if (o === 'toets') { var tr = CT.toets() && CT.toets().state(); return tr ? (tr.vak || (tr.ot && tr.ot.vak) || '') : ''; } return o === 'ouders' ? '' : o === 'puzzel' ? 'reken' : o; } var u = U(); return u ? vakOf(u) : ''; },
      state: function () { return st; }, topo: TPS['topo-nl'], topoVan: TPS, cito: CT
    };
  };
})();
