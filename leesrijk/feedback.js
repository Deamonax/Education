/* Bericht van een ouder aan de maker van de app. Knop onder Ouders, formulier in een venster. */
(function () {
  'use strict';
  window.LR_FEEDBACK = function (c) {
    var KEY = 'leesrijk-bericht', SK = 'leesrijk-post', esc = c.esc, icon = c.icon, bezig = false, SOORT = [['idee', 'Idee'], ['fout', 'Iets werkt niet'], ['vraag', 'Vraag'], ['compliment', 'Compliment']];
    function lees() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function bewaar(x) { try { if (x) localStorage.setItem(KEY, JSON.stringify(x)); else localStorage.removeItem(KEY); } catch (e) { } }
    function sleutel() { try { return localStorage.getItem(SK); } catch (e) { return null; } }
    function velden() { var g = function (i) { var e = document.getElementById(i); return e ? e.value : ''; }, s = document.querySelector('.fbsoort .on'); return { soort: s ? s.dataset.v : 'idee', tekst: g('fbtekst'), contact: g('fbcontact'), website: g('fbweb') }; }
    function info() { var p = c.P(), s = (document.querySelector('script[src*="app.js"]') || {}).src || ''; return 'groep ' + (p ? p.groep : '?') + ', scherm ' + innerWidth + ' x ' + innerHeight + ', ' + (/iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : /Android/.test(navigator.userAgent) ? 'Android' : 'computer') + (matchMedia('(display-mode: standalone)').matches || navigator.standalone ? ', als app' : ', in de browser'); }
    function kaart() {
      return '<section class="card no-print fbkaart"><h2>Wat vindt u van LeesRijk?</h2><p>Een idee, een foutje of een vraag? Stuur het naar de maker van de app.</p><div class="actions"><button class="btn" data-a="f-open">Geef feedback</button>' + (sleutel() ? '<a class="btn ghost" href="post.html" id="fbpost">Lees de berichten</a>' : '') + '</div></section>';
    }
    function open() {
      var d = lees();
      c.modal('<h2>Uw feedback</h2><div class="fbsoort" role="group" aria-label="Soort bericht">' + SOORT.map(function (s) { return '<button class="' + ((d.soort || 'idee') === s[0] ? 'on' : '') + '" data-a="f-soort" data-v="' + s[0] + '" aria-pressed="' + ((d.soort || 'idee') === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</div>' +
        '<label class="fblab" for="fbtekst">Uw bericht</label><textarea id="fbtekst" rows="6" maxlength="2000" placeholder="Wat gebeurde er, of wat zou u graag willen?">' + esc(d.tekst || '') + '</textarea>' +
        '<label class="fblab" for="fbcontact">E-mail of telefoonnummer, als u antwoord wilt</label><input id="fbcontact" type="text" maxlength="120" autocomplete="email" autocapitalize="off" value="' + esc(d.contact || '') + '">' +
        '<input id="fbweb" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="fbweb">' +
        '<p class="small">We sturen alleen dit mee: ' + esc(info()) + '. De naam en resultaten van uw kind gaan niet mee.</p><p class="fbfout" id="fbfout" role="alert"></p><div class="actions col"><button class="btn big" data-a="f-stuur">Versturen</button></div>');
    }
    function fout(t) { var e = document.getElementById('fbfout'); if (e) e.textContent = t; else c.toast(t); }
    function stuur(b) {
      var v = velden(); if (bezig) return; if (v.tekst.trim().length < 3) { fout('Schrijf eerst uw bericht.'); document.getElementById('fbtekst').focus(); return; }
      bezig = true; b.disabled = true; b.textContent = 'Bezig met versturen'; fout(''); v.app = 'LeesRijk'; v.info = info(); bewaar(v);
      fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(v) }).then(function (r) { if (!r.ok) throw r.status; bewaar(null); if (document.getElementById('fbtekst')) c.modal('<h2>Verstuurd</h2><p>Dank u wel. Uw bericht is aangekomen.' + (v.contact.trim() ? ' U kunt antwoord krijgen via ' + esc(v.contact.trim()) + '.' : '') + '</p><div class="actions col"><button class="btn big" data-a="close">Sluiten</button></div>'); else c.toast('Uw bericht is verstuurd. Dank u wel.'); })
        .catch(function (e) { fout(e === 429 ? 'Er zijn vandaag te veel berichten verstuurd. Probeer het morgen opnieuw. Uw tekst blijft bewaard.' : 'Versturen lukt nu niet. Controleer het internet en probeer het opnieuw. Uw tekst blijft bewaard.'); b.disabled = false; b.textContent = 'Versturen'; }).then(function () { bezig = false; });
    }
    /* hoeveel nieuwe berichten: alleen op het apparaat van de maker */
    function tel() { var s = sleutel(), a = document.getElementById('fbpost'); if (!s || !a) return; fetch('/api/feedback', { headers: { 'x-sleutel': s } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (!d) return; var n = d.berichten.filter(function (x) { return !x.gelezen; }).length; if (n) a.textContent = 'Lees de berichten (' + n + ' nieuw)'; }).catch(function () { }); }
    document.addEventListener('input', function (e) { if (e.target.id === 'fbtekst' || e.target.id === 'fbcontact') bewaar(velden()); });
    return { kaart: kaart, tel: tel, act: function (a, b) {
      if (a === 'f-open') open(); else if (a === 'f-stuur') stuur(b);
      else if (a === 'f-soort') { document.querySelectorAll('.fbsoort button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); bewaar(velden()); } else return false; return true; } };
  };
})();
