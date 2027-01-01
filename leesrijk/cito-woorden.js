/* School > Woordenschat (groep 6): 85 schooltaalwoorden in 17 setjes van 5. Zelf geschreven.
   Binnen een setje zijn alle woorden van dezelfde soort en liggen de betekenissen ver uit elkaar: de vier andere zijn de foute antwoorden.
   [woord, betekenis, zin met {woord} waaruit je de betekenis kunt raden, gatzin met ___ waar alleen dit woord past] */
(function () {
  'use strict';
  var SETS = [
    [['vergelijken', 'kijken wat hetzelfde is en wat anders', 'Mama wil de twee fietsen {vergelijken}. Ze kijkt welke lichter is en welke meer kost.', 'Leg de twee tekeningen naast elkaar. Dan kun je ze ___ en de verschillen zien.'],
     ['aarzelen', 'even niet durven of niet weten wat je kiest', 'Bram blijft op de duikplank staan {aarzelen}. Zal hij springen of toch niet?', 'Je weet zeker dat je mee wilt. Dan hoef je niet te ___ en kun je meteen ja zeggen.'],
     ['veroorzaken', 'ervoor zorgen dat iets gebeurt', 'Gladde wegen kunnen ongelukken {veroorzaken}. Auto\'s glijden dan tegen elkaar.', 'Een sigaret in het droge bos kan een grote brand ___.'],
     ['bewaken', 'goed opletten dat er niets mee gebeurt', 'Twee honden {bewaken} het huis. Er komt niemand zomaar binnen.', 'De soldaten moeten dag en nacht het paleis ___, zodat er geen dieven in komen.'],
     ['ontsnappen', 'wegkomen terwijl je vastzat', 'De hamster kon {ontsnappen}, omdat het deurtje van de kooi openstond.', 'De gevangene groef een tunnel om uit de gevangenis te ___.']],
    [['geschikt', 'goed voor wat je ermee wilt doen', 'Deze schoenen zijn {geschikt} voor de bergen. Ze zijn stevig en niet glad.', 'Een spannende griezelfilm is niet ___ voor kleuters.'],
     ['eetbaar', 'je kunt het veilig eten', 'Niet elke paddenstoel is {eetbaar}. Van sommige word je heel ziek.', 'Deze bloemen mag je gewoon opeten. Ze zijn van suiker, dus ze zijn ___.'],
     ['zeldzaam', 'er zijn er maar heel weinig van', 'Deze vlinder is {zeldzaam}. In heel Nederland leven er nog maar tien.', 'Van deze postzegel bestaan er nog maar drie. Hij is heel ___.'],
     ['tevreden', 'blij met hoe het is', 'De juf is {tevreden}. Iedereen heeft goed gewerkt.', 'Opa kreeg precies wat hij wilde. Hij leunde ___ achterover.'],
     ['breekbaar', 'het gaat makkelijk kapot', 'Pas op met die doos. De glazen erin zijn {breekbaar}.', 'Een ei is ___: als je het laat vallen, is het stuk.']],
    [['verklaren', 'uitleggen hoe iets komt', 'Niemand kan {verklaren} waarom het licht uitging. Het blijft een raadsel.', 'De meester kan goed ___ waarom het \'s nachts donker is.'],
     ['beschermen', 'zorgen dat iets of iemand geen pijn of schade krijgt', 'Een helm moet je hoofd {beschermen} als je valt.', 'De moederbeer gromt, want ze wil haar jongen ___.'],
     ['verzamelen', 'veel van hetzelfde bij elkaar zoeken en bewaren', 'Opa ging munten {verzamelen}. Hij heeft er al vijfhonderd.', 'Tim wil schelpen ___. Hij heeft al drie potten vol.'],
     ['weigeren', 'nee zeggen als iemand wil dat je iets doet', 'De ezel bleef {weigeren}. Hoe hard we ook trokken, hij deed geen stap.', 'Als een vreemde je snoep wil geven, mag je dat altijd ___.'],
     ['stijgen', 'omhooggaan of meer worden', 'Door de warme lucht gaat de ballon {stijgen}. Hij is al hoger dan de kerk.', 'Als het blijft regenen, zal het water in de rivier ___.']],
    [['oorzaak', 'waardoor iets gebeurt', 'De brandweer zoekt de {oorzaak} van de brand. Was het een kaars?', 'De dokter weet nu wat de ___ van je buikpijn is: je hebt te veel gesnoept.'],
     ['voorraad', 'wat je bewaart om later te gebruiken', 'De eekhoorn legt een {voorraad} noten aan voor de winter.', 'In de kelder staat een ___ blikken soep, genoeg voor een maand.'],
     ['afstand', 'hoe ver iets van iets anders is', 'De {afstand} van huis naar school is twee kilometer.', 'Houd genoeg ___ tussen jouw fiets en de auto voor je.'],
     ['bewijs', 'iets waaraan je ziet dat het waar is', 'De voetafdrukken zijn het {bewijs} dat er iemand in de tuin was.', 'Zonder ___ kun je niet zeggen dat hij de koekjes heeft gepakt.'],
     ['gewoonte', 'iets wat je bijna altijd zo doet', 'Het is een {gewoonte} van papa om elke ochtend koffie te drinken.', 'Zij bijt altijd op haar nagels. Dat is een slechte ___.']],
    [['hoewel', 'ook al is het zo', '{Hoewel} het regende, gingen we toch naar het strand.', '___ hij heel moe was, liep hij door tot de finish.'],
     ['daardoor', 'dat is de reden dat het gebeurde', 'De band was lek. {Daardoor} kwamen we te laat.', 'Het begon opeens te gieten. ___ werden we kletsnat.'],
     ['tenzij', 'behalve als', 'We eten buiten, {tenzij} het gaat regenen. Dan eten we binnen.', 'Je mag naar buiten, ___ je je huiswerk nog niet af hebt.'],
     ['voordat', 'eerder dan het moment dat', 'Was je handen {voordat} je gaat eten.', 'Kijk goed naar links en rechts ___ je de straat oversteekt.'],
     ['bovendien', 'en dat komt er ook nog bij', 'De jas is lekker warm. {Bovendien} is hij goedkoop.', 'Fietsen is gezond. ___ is het ook nog goed voor het milieu.']],
    [['overtuigen', 'zorgen dat iemand het met je eens wordt', 'Sara kon haar ouders {overtuigen}. Eerst zeiden ze nee, nu krijgt ze toch een kat.', 'Met drie goede redenen kun je de juf ___ dat jouw plan het beste is.'],
     ['ontdekken', 'iets vinden wat je nog niet wist', 'Tijdens het graven {ontdekken} de mannen een oude muur. Niemand wist dat die daar lag.', 'Met een vergrootglas kun je in het gras kleine diertjes ___.'],
     ['verdelen', 'iedereen een stuk geven', 'We {verdelen} de pizza. Iedereen krijgt twee punten.', 'Er zijn twaalf snoepjes en vier kinderen. Ga ze eerlijk ___.'],
     ['waarschuwen', 'zeggen dat er gevaar is', 'De buurman riep hard om ons te {waarschuwen}. Er kwam een auto aan.', 'Met een rode vlag wil de strandwacht ons ___: zwemmen is nu gevaarlijk.'],
     ['herstellen', 'weer beter of heel worden', 'Na de operatie moet de hond {herstellen}. Hij mag een week niet rennen.', 'Je bent ziek geweest. Rust goed uit, dan kun je ___.']],
    [['overbodig', 'niet nodig', 'Een paraplu is vandaag {overbodig}. Er is geen wolk te zien.', 'Je hebt al een pen. Een tweede meenemen is ___.'],
     ['betrouwbaar', 'je kunt erop rekenen dat het klopt of goed gaat', 'Lina is {betrouwbaar}. Als zij iets belooft, dan doet ze het ook.', 'Deze oude klok loopt altijd precies goed. Hij is heel ___.'],
     ['gierig', 'niets willen geven of delen', 'De rijke man was {gierig}. Hij gaf nooit iemand een cent.', 'Hij heeft bergen geld, maar geeft nooit iets weg. Hij is ___.'],
     ['enorm', 'heel erg groot', 'De olifant is {enorm}. Naast hem lijkt papa een dwerg.', 'Het schip was ___: er pasten wel vijfduizend mensen op.'],
     ['kwetsbaar', 'snel pijn of schade hebben', 'Een kuiken is {kwetsbaar}. Het kan zich nog niet verdedigen.', 'Zonder zijn schild was de ridder ___ voor pijlen.']],
    [['bereiken', 'aankomen waar je wilt zijn', 'Na vijf uur klimmen {bereiken} we de top van de berg.', 'Als we nu hard doorlopen, kunnen we voor het donker het dorp ___.'],
     ['vermijden', 'zorgen dat je er niet mee te maken krijgt', 'Fietsers {vermijden} die straat, want er rijden te veel auto\'s.', 'Je bent allergisch voor noten, dus die moet je ___.'],
     ['onderzoeken', 'heel goed bekijken om er meer over te weten', 'De dokter gaat je knie {onderzoeken}. Hij voelt en maakt een foto.', 'De politie gaat met een loep de sporen bij het raam ___.'],
     ['verspillen', 'iets gebruiken terwijl dat niet nodig is', 'Doe de kraan dicht. Je gaat anders water {verspillen}.', 'Gooi die boterham niet weg. Je moet geen eten ___.'],
     ['smeken', 'heel erg vragen, bijna huilend', 'De jongen bleef {smeken}: "Alsjeblieft, alsjeblieft, mag het?"', 'Ze viel op haar knieën om de koning om hulp te ___.']],
    [['verplicht', 'het moet, je mag niet kiezen', 'Een helm is op de motor {verplicht}. Zonder helm krijg je een boete.', 'Je hoeft niet mee te doen met het koor. Het is niet ___.'],
     ['beroemd', 'heel veel mensen kennen het', 'De zangeres is {beroemd}. Overal willen mensen met haar op de foto.', 'De Eiffeltoren is ___: bijna iedereen op de wereld kent hem.'],
     ['ondiep', 'de bodem is dichtbij', 'Hier is het water {ondiep}. Het komt maar tot je knieën.', 'Kleine kinderen zwemmen waar het water ___ is. Daar kunnen ze staan.'],
     ['doorzichtig', 'je kunt erdoorheen kijken', 'Het doosje is {doorzichtig}. Je ziet zo wat erin zit.', 'Een raam is ___, een muur niet.'],
     ['ongeduldig', 'niet kunnen wachten', 'De kinderen worden {ongeduldig}. "Wanneer zijn we er nou?"', 'Hij tikte steeds op zijn horloge en keek ___ naar de deur.']],
    [['gevolg', 'wat er daarna door komt', 'Hij at niet. Het {gevolg} was dat hij honger kreeg.', 'Als ___ van de storm liggen er bomen op de weg.'],
     ['inwoner', 'iemand die in een plaats of land woont', 'Elke {inwoner} van het dorp kreeg een brief van de burgemeester.', 'Als je in Leiden woont, ben je een ___ van Leiden.'],
     ['kwaliteit', 'hoe goed iets is', 'Deze schoenen zijn duur, maar de {kwaliteit} is goed. Ze gaan jaren mee.', 'De tas scheurde al na een dag. Hij was van slechte ___.'],
     ['bestemming', 'de plek waar je naartoe gaat', 'De trein stopt nog twee keer. Dan zijn we op onze {bestemming}.', 'Op het bord boven de bus staat de ___, bijvoorbeeld Utrecht.'],
     ['vijand', 'iemand die tegen je vecht', 'De muis let goed op, want de kat is zijn {vijand}.', 'De ridders sloten de poort toen de ___ aanviel.']],
    [['toestaan', 'goedvinden dat iets mag', 'De baas van het zwembad wil {toestaan} dat we duiken. Er staat nu een groen bord.', 'De juf wil niet ___ dat er in de klas gerend wordt.'],
     ['beweren', 'zeggen dat iets waar is, zonder dat het zeker is', 'Sommige mensen {beweren} dat er een monster in het meer leeft.', 'Je kunt wel ___ dat je kunt vliegen, maar ik geloof je niet.'],
     ['vervangen', 'iets nieuws op de plek van het oude zetten', 'De lamp is kapot. Papa gaat hem {vervangen} door een nieuwe.', 'De batterij is leeg. Je moet hem ___.'],
     ['piekeren', 'lang blijven nadenken over iets vervelends', 'Noor ligt wakker. Ze blijft {piekeren} over de ruzie.', 'Je hebt goed geleerd, dus lig niet de hele nacht over de toets te ___.'],
     ['afnemen', 'minder worden', 'Het aantal vogels blijft {afnemen}. Vorig jaar waren er honderd, nu nog vijftig.', 'Na een uur begint de pijn te ___. Je voelt het bijna niet meer.']],
    [['opvallend', 'je ziet het meteen', 'Zij droeg een {opvallend} rode hoed. Iedereen keek om.', 'Met die knaloranje jas ziet iedereen je meteen. Hij is heel ___.'],
     ['tijdelijk', 'voor een korte tijd', 'De brug is {tijdelijk} dicht. Volgende week kun je er weer over.', 'Na de brand wonen ze ___ bij oma, tot hun huis weer klaar is.'],
     ['brutaal', 'niet beleefd', 'De jongen gaf een {brutaal} antwoord. De juf werd boos.', 'Zonder te vragen pakte hij ___ het laatste koekje van mijn bord.'],
     ['vruchtbaar', 'er kan veel op groeien', 'De grond bij de rivier is {vruchtbaar}. De planten worden er groot.', 'In de woestijn groeit bijna niets. De grond is daar niet ___.'],
     ['jaloers', 'willen hebben wat een ander heeft', 'Tim was {jaloers} op de nieuwe fiets van zijn broer.', 'Zij kreeg een puppy en ik niet. Ik was een beetje ___.']],
    [['mening', 'wat jij ergens van vindt', 'Naar mijn {mening} is dit het leukste boek. Een ander kan iets anders vinden.', 'Wat vind jij van de film? Ik wil graag jouw ___ horen.'],
     ['omgeving', 'alles wat dichtbij een plek is', 'In de {omgeving} van ons huis zijn twee speeltuinen.', 'De camping ligt in een mooie ___, met bossen en een meer.'],
     ['voordeel', 'wat er goed of handig aan is', 'Een {voordeel} van fietsen is dat je geen benzine nodig hebt.', 'Het ___ van een kleine tent is dat je hem makkelijk kunt dragen.'],
     ['uitvinding', 'iets nieuws dat iemand heeft bedacht', 'Het wiel was een belangrijke {uitvinding}. Voor die tijd moest je alles dragen.', 'De telefoon was een slimme ___. Eerder bestond er nog niets om mee te bellen.'],
     ['temperatuur', 'hoe warm of koud het is', 'De {temperatuur} is vandaag dertig graden. We zoeken de schaduw op.', 'Op de thermometer kun je de ___ aflezen.']],
    [['aanmoedigen', 'roepen of zeggen dat iemand het kan', 'De ouders gaan hun kinderen {aanmoedigen}: "Kom op, je bent er bijna!"', 'Met klappen en juichen kunnen we de lopers ___.'],
     ['ontstaan', 'beginnen te bestaan', 'Door de regen kon er een grote plas {ontstaan}. Gisteren was die er nog niet.', 'Als druppels in de zon hangen, kan er een regenboog ___.'],
     ['vertrekken', 'weggaan om op reis te gaan', 'De trein gaat over twee minuten {vertrekken}. Stap snel in!', 'Pak je koffer, want we gaan morgen al vroeg ___.'],
     ['bewonderen', 'heel mooi of knap vinden', 'In het museum staan mensen het schilderij te {bewonderen}. "Prachtig," fluisteren ze.', 'De turnster is zo knap en goed dat alle kinderen haar ___.'],
     ['besluiten', 'kiezen wat je gaat doen', 'Na lang nadenken {besluiten} we om toch met de trein te gaan.', 'Pizza of pannenkoeken? Jij mag ___ wat we eten.']],
    [['gemiddeld', 'niet het meeste en niet het minste, maar er tussenin', 'Een kind slaapt {gemiddeld} tien uur. De een iets meer, de ander iets minder.', 'De ene dag kwamen er acht mensen, de andere dag twaalf. Dat is ___ tien per dag.'],
     ['vrijwillig', 'omdat je het zelf wilt, niet omdat het moet', 'Zij helpt {vrijwillig} in het dierenasiel. Ze krijgt er geen geld voor.', 'Niemand hoefde te helpen opruimen. Toch deed Sam het ___.'],
     ['besmettelijk', 'anderen kunnen het ook krijgen', 'Waterpokken zijn {besmettelijk}. Bijna de hele klas kreeg ze.', 'Blijf thuis als je griep hebt, want griep is ___.'],
     ['eenzaam', 'verdrietig omdat je alleen bent', 'De oude man voelde zich {eenzaam}. Er kwam nooit iemand op bezoek.', 'Op de nieuwe school kende hij niemand. Hij voelde zich ___.'],
     ['modern', 'van deze tijd', 'De keuken is {modern}, met een oven die je met je telefoon aanzet.', 'Een paard en wagen is ouderwets, een elektrische auto is ___.']],
    [['hoeveelheid', 'hoeveel er van iets is', 'Voor deze taart heb je een grote {hoeveelheid} suiker nodig: wel een halve kilo.', 'Meet met een maatbeker de juiste ___ melk af.'],
     ['onderdeel', 'een stuk van een geheel', 'De ketting is een {onderdeel} van je fiets, net als het zadel.', 'De robot doet het niet, want er ontbreekt één klein ___.'],
     ['slachtoffer', 'iemand die gewond is of iets ergs meemaakt', 'De ambulance bracht het {slachtoffer} van het ongeluk naar het ziekenhuis.', 'Na de botsing hielp een voorbijganger het ___ dat op de grond lag.'],
     ['seizoen', 'een van de vier delen van het jaar', 'De herfst is het {seizoen} waarin de bladeren vallen.', 'Welk ___ vind jij het fijnst: lente, zomer, herfst of winter?'],
     ['beroep', 'het werk dat iemand doet', 'Haar {beroep} is dierenarts. Elke dag maakt ze dieren beter.', 'Wat wil jij later worden? Welk ___ lijkt je leuk?']],
    [['nauwelijks', 'bijna niet', 'Het was zo mistig dat ik de weg {nauwelijks} kon zien.', 'Praat eens harder. Ik kan je ___ verstaan.'],
     ['plotseling', 'opeens, zonder dat je het verwacht', 'We liepen rustig in de zon. {Plotseling} begon het te hagelen.', 'Het was doodstil. ___ hoorden we een harde knal.'],
     ['voortaan', 'vanaf nu altijd', 'Mijn band was weer lek. {Voortaan} neem ik een pomp mee.', 'Je bent nu al drie keer te laat. Ik wil dat je ___ op tijd komt.'],
     ['onlangs', 'kort geleden', 'Wij zijn {onlangs} verhuisd. De dozen staan nog in de gang.', 'Dit zwembad is nog heel nieuw. Het is ___ opengegaan.'],
     ['meestal', 'bijna altijd, maar niet elke keer', 'Ik ga {meestal} met de fiets. Alleen als het stormt, neem ik de bus.', 'Op zondag slapen we ___ uit, maar soms gaan we vroeg wandelen.']]
  ];
  var L = []; SETS.forEach(function (s, i) { s.forEach(function (w) { L.push({ id: 'w-' + w[0], w: w[0], b: w[1], z: w[2], g: w[3], s: i }); }); });
  function lijst(sets) { var l = []; sets.forEach(function (s, i) { s.forEach(function (w) { var m = /^(de|het) (.+)$/.exec(w[0]), k = m ? m[2] : w[0]; l.push({ id: 'w-' + k, w: k, t: w[0], b: w[1], z: w[2], g: w[3], s: i }); }); }); return l; }
  var S6 = SETS; L = lijst(SETS);
  window.LR_WOORDEN_PURE = { L: L, SETS: SETS, S6: S6, lijst: lijst };

  window.LR_WOORDEN = function (c, H, X) {
    var esc = c.esc, icon = c.icon, by = {}; L.forEach(function (x) { by[x.id] = x; });
    function zet(g) { var x = g === 6 ? S6 : (window.LR_GROEP_WOORDEN || {})[g]; if (!x) return; SETS = x; L = lijst(x); by = {}; L.forEach(function (y) { by[y.id] = y; }); }
    function pct(g) { return L.reduce(function (a, x) { return a + Math.min(3, H.box(g, x)); }, 0) / (3 * L.length); }
    function set(i) { return L.filter(function (x) { return x.s === i; }); }
    function nieuw(g) { for (var i = 0; i < SETS.length; i++) if (set(i).some(function (x) { return !g.q[x.id]; })) return i; return -1; }
    function due(g) { return H.shuffle(L.filter(function (x) { var r = g.q[x.id]; return r && r.d <= H.day(); })).sort(function (a, b) { return H.box(g, a) - H.box(g, b); }); }
    function mk(x, m) { var an = H.shuffle(set(x.s).filter(function (y) { return y !== x; })).slice(0, 3); return { x: x, m: m, o: H.shuffle([x].concat(an)) }; }
    function start(p, g, only) {
      var n = only !== undefined ? only : nieuw(g), d = due(g).filter(function (x) { return x.s !== n; }), list = [], titel;
      if (only === undefined && (n < 0 || d.length >= 14)) { d = d.concat(H.shuffle(L.filter(function (x) { return g.q[x.id] && d.indexOf(x) < 0; }))).slice(0, 10); d.forEach(function (x) { list.push(mk(x, H.box(g, x) >= 2 ? 'gat' : Math.random() < .5 ? 'bet' : 'gat')); }); titel = 'Woorden herhalen'; }
      else { var s = set(n).filter(function (x) { return only !== undefined || !g.q[x.id]; }); s.forEach(function (x) { list.push(mk(x, 'raad')); }); H.shuffle(s).forEach(function (x) { list.push(mk(x, 'gat')); }); d.slice(0, 5).forEach(function (x) { list.push(mk(x, H.box(g, x) >= 2 ? 'gat' : 'bet')); }); titel = 'Woorden: ' + s.length + ' nieuwe'; }
      X.begin('woord', list, titel); prep();
    }
    function prep() { var r = X.S.run, it = r.list[r.i]; r.a = null; if (c.zf) c.zf.mark(); if (it && it.m !== 'gat') setTimeout(function () { if (X.S.run === r && r.list[r.i] === it) c.speak(it.x.w); }, 200); }
    function zin(s, cls) { return esc(s).replace(/\{(.+?)\}/, '<b class="' + cls + '">$1</b>'); }
    function vul(s, w, fb) { var begin = /^___/.test(s) || /[.?!] ___/.test(s); return esc(s).replace('___', '<span class="ctgat">' + (fb ? esc(begin ? w.charAt(0).toUpperCase() + w.slice(1) : w) : '. . . . .') + '</span>'); }
    function home(p, g) {
      var n = nieuw(g), k = L.filter(function (x) { return H.box(g, x) >= 3; }).length, d = due(g).length;
      return X.back() + '<section class="card"><h1>Woorden</h1><p>Eerst raad je wat een woord betekent. Daarna gebruik je het zelf in een zin.</p><p><b class="tbig">' + k + '</b> van de ' + L.length + ' woorden ken je echt.</p></section><button class="card go primary" data-a="s-ct" data-do="start" data-m="woord"><span class="playdot">' + icon('play') + '</span><div><b>' + (n < 0 || d >= 14 ? 'Herhaal 10 woorden' : 'Leer 5 nieuwe woorden') + '</b><small>' + (d ? d + (d === 1 ? ' woord komt' : ' woorden komen') + ' vandaag terug' : 'Ongeveer 6 minuten') + '</small></div></button>' +
        '<section class="card"><h2>' + icon('book') + ' Mijn woordenboek</h2>' + SETS.map(function (_, i) { var s = set(i).filter(function (x) { return g.q[x.id]; }); return s.length ? s.map(function (x) { return '<details class="cttip"><summary>' + esc(x.w) + (H.box(g, x) >= 3 ? ' <span class="okmark">' + icon('check') + '</span>' : '') + '</summary><p><b>' + esc(x.b) + '.</b><br>' + zin(x.z, 'wdik') + '</p></details>'; }).join('') : ''; }).join('') + (Object.keys(g.q).some(function (q) { return by[q]; }) ? '' : '<p>Hier komen de woorden te staan die je hebt geleerd.</p>') + '</section>';
    }
    function view(p, g) {
      var r = X.S.run; if (r.done) return X.endCard(p, r, r.wrong.length ? '<div class="sp-wrong"><p><b>Kijk nog eens naar:</b></p>' + r.wrong.map(function (x) { return '<p><b>' + esc(x.w) + '</b>: ' + esc(x.b) + '</p>'; }).join('') + '</div>' : '<p>Alle woorden goed!</p>');
      var it = r.list[r.i], x = it.x, fb = r.a !== null, ok = r.a === x, kop, body;
      if (it.m === 'gat') { kop = '<p class="eyebrow">Welk woord past?</p><h2 class="qq wz">' + vul(x.g, x.w, fb) + X.sayBtn() + '</h2>'; }
      else if (it.m === 'raad') kop = '<p class="eyebrow">Nieuw woord</p><p class="wgroot">' + esc(x.t) + X.sayBtn() + '</p><p class="wz">' + zin(x.z, 'wdik') + '</p><h2 class="qq">Wat denk je dat het betekent?</h2>';
      else kop = '<p class="eyebrow">Weet je het nog?</p><h2 class="qq">Wat betekent <span class="wdik">' + esc(x.w) + '</span>?' + X.sayBtn() + '</h2>';
      body = '<div class="qopts' + (it.m === 'gat' ? ' two' : '') + '">' + it.o.map(function (o, i) { return '<button class="qopt ' + (!fb ? '' : o === x ? 'right' : o === r.a ? 'wrong' : 'dim') + '" data-a="s-ct" data-do="wkies" data-i="' + i + '"' + (fb ? ' disabled' : '') + '>' + esc(it.m === 'gat' ? o.w : o.b) + '</button>'; }).join('') + '</div>';
      return X.top(r) + '<section class="card squiz tq">' + kop + body + '</section>' + (fb ? X.dock(X.note(ok, ok ? (it.m === 'raad' ? 'Goed geraden!' : 'Goed!') : it.m === 'gat' ? 'Hier past: ' + esc(x.w) + '.' : 'Het betekent: ' + esc(x.b) + '.', it.m === 'gat' ? esc(x.w.charAt(0).toUpperCase() + x.w.slice(1)) + ' betekent: ' + esc(x.b) + '.' : it.m === 'bet' ? zin(x.z, 'wdik') : ok ? 'Je kon het in de zin vinden.' : 'Lees de zin nog eens. Zie je het nu?'), X.nextBtn()) : '');
    }
    function act(d, p, g) {
      var r = X.S.run, it = r && r.m === 'woord' && !r.done && r.list[r.i];
      if (d.do === 'wkies') {
        if (!it || r.a !== null) return true; r.a = it.o[+d.i]; var ok = r.a === it.x;
        X.count(p, g, ok);
        /* raden telt niet mee voor het onthouden; het gat erna wel */
        if (it.m !== 'raad') { if (!it.weer) H.learnRaw(g, it.x.id, ok); if (!ok && r.wrong.indexOf(it.x) < 0) r.wrong.push(it.x); if (!ok && !it.weer) { var nw = mk(it.x, it.m === 'gat' ? 'bet' : 'gat'); nw.weer = true; r.list.push(nw); } }
        c.save(); c.speak(ok ? 'Goed!' : it.x.w + ' betekent: ' + it.x.b + '.'); c.render(); return true;
      }
      if (!it) return false;
      if (d.do === 'zeg') { c.speak(it.m === 'gat' ? it.x.g.replace('___', ' ... ') : it.m === 'raad' ? it.x.w + '. ' + it.x.z.replace(/[{}]/g, '') : it.x.w, { force: true }); return true; }
      if (d.do === 'verder') { c.stopSpeak(); r.i++; if (r.i >= r.list.length) X.finish(p, g); else prep(); c.render(); window.scrollTo(0, 0); return true; }
      return false;
    }
    function ouders(g, kv) { var a = L.filter(function (x) { return g.q[x.id]; }), k = a.filter(function (x) { return H.box(g, x) >= 3; }), m = a.filter(function (x) { var r = g.q[x.id]; return r.b <= 1 && r.ok < r.n; }); return kv('Woorden geoefend', a.length + ' van ' + L.length) + kv('Echt gekend', k.length) + (m.length ? '<p><b>Nog lastig:</b> ' + m.map(function (x) { return esc(x.w); }).join(', ') + '. Gebruik deze woorden thuis eens in een gesprek.</p>' : '') + '<p class="small">"Echt gekend" is op drie verschillende dagen goed.</p>'; }
    return { weer: function (it) { var n = mk(it.x, it.m === 'raad' ? 'bet' : it.m); n.weer = true; return n; }, prep: prep, home: home, view: view, start: start, act: act, pct: pct, ouders: ouders, zet: zet };
  };
})();
