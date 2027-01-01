/* School > Oefentoetsen (groep 6): lezen, rekenen, leestekens en spelling. Geen hulp tijdens de toets, nakijken aan het eind.
   Eigen teksten, zinnen en woorden die nergens anders in LeesRijk voorkomen (twee versies). Rekenen wordt steeds nieuw gemaakt.
   De lopende toets staat in p.school.cito.ot als { vak, v, seed, ans, i, t0, voor }: de opgaven volgen uit het zaadje, zodat hij na sluiten verder kan. */
(function () {
  'use strict';
  var T = { 1: [
    { titel: 'Een uil in de toren', soort: 'Informatie', tekst: `Als het donker wordt, vliegt er iets wits uit de kerktoren. Het is geen spook. Het is een kerkuil.

Kerkuilen wonen graag in oude gebouwen, zoals kerken en schuren. Daar is het droog en rustig. Overdag slapen ze. Pas in de schemering gaan ze op jacht. Een kerkuil eet vooral muizen. Hij kan ze horen lopen onder de bladeren, ook als het pikdonker is. Zijn oren zitten verstopt onder zijn veren. Het ene oor zit iets hoger dan het andere. [[1]]

Een uil slikt een muis in één keer door. Botjes en haren kan hij niet verteren. Die spuugt hij later uit als een balletje: een uilenbal. Onderzoekers maken zo'n bal voorzichtig open. Dan weten ze precies wat de uil gegeten heeft.

Vroeger waren er veel kerkuilen. Toen werden oude schuren afgebroken en hadden ze geen plek meer. Vrijwilligers hangen nu nestkasten op. Dat helpt: er komen er elk jaar weer meer bij.`, q: [
      ['feit', 'Wanneer gaat een kerkuil jagen?', ['Als het schemerig wordt', 'Midden op de dag', 'Alleen als het regent', 'Vlak na zonsopgang'], 'Overdag slaapt hij. In de schemering gaat hij op jacht.'],
      ['gat', 'Welke zin past op de open plek?', ['Zo hoort hij precies waar de muis zit.', 'Daarom kan hij heel hard vliegen.', 'Dat ziet er grappig uit in de zon.', 'Muizen hebben ook twee oren.'], 'De zinnen ervoor gaan over zijn oren en over muizen horen.'],
      ['verwijs', '"Die spuugt hij later uit." Wat spuugt hij uit?', ['Botjes en haren', 'Bladeren en veren', 'Een hele muis', 'Zijn eigen veren'], 'De zin ervoor gaat over botjes en haren.'],
      ['verband', 'Waardoor kwamen er vroeger minder kerkuilen?', ['Hun woonplekken verdwenen', 'Er waren te veel muizen', 'Mensen maakten uilenballen open', 'De kerken werden te hoog'], 'Schuren werden afgebroken, dus ze hadden geen plek meer.'],
      ['woord', 'Wat betekent "verteren" in deze tekst?', ['In je maag klein maken', 'Met je snavel vangen', 'In stukken scheuren', 'Aan een ander geven'], 'Wat hij niet kan verteren, komt er weer uit.'],
      ['kop', 'Welk kopje past het best boven het laatste stukje?', ['Hulp voor de kerkuil', 'Zo slaapt een uil', 'Uilen eten muizen', 'Een spook in de toren'], 'Het stukje vertelt hoe vrijwilligers de uilen helpen.']] },
    { titel: 'De verkeerde tas', soort: 'Verhaal', tekst: `Mila ritste haar sporttas open en trok een roze maillot tevoorschijn. Ze staarde ernaar. Toen een paar balletschoenen. En een haarnetje.

"Mam," zei ze, "dit is niet mijn tas."

Over tien minuten begon de voetbalwedstrijd. De andere meisjes strikten hun veters al. Mila keek nog eens in de tas, alsof haar scheenbeschermers vanzelf tevoorschijn zouden komen. Op een kaartje stond met keurige letters: *Fenna de Wit*.

Fenna woonde naast hen. Haar tas was ook blauw. Ze hadden vanmorgen samen in de gang gestaan, allebei veel te laat.

"Dan staat Fenna nu dus..." begon mama.
"In de balletzaal," zei Mila. "Met mijn voetbalschoenen."

Ze moesten allebei tegelijk lachen. Mama pakte haar telefoon. Mila bond het haarnetje om, deed een zwierige draai en liep in haar gewone gympen het veld op. "Dan maar zo," zei ze tegen de trainer. "Maar ik sta wel op doel."`, q: [
      ['verband', 'Hoe kwam Mila aan de verkeerde tas?', ['De tassen van Mila en Fenna leken op elkaar', 'Fenna had de tassen voor de grap geruild', 'Mama had de verkeerde tas gekocht', 'De trainer had de tassen door elkaar gehaald'], 'Allebei blauw, en allebei haast in de gang.'],
      ['conclusie', 'Wat zit er waarschijnlijk in de tas die Fenna bij zich heeft?', ['De voetbalspullen van Mila', 'Een tweede paar balletschoenen', 'De telefoon van mama', 'Niets, de tas is leeg'], 'De tassen zijn verwisseld.'],
      ['gevoel', 'Hoe reageert Mila aan het eind?', ['Ze maakt er iets vrolijks van', 'Ze is zo boos dat ze naar huis gaat', 'Ze is bang voor de trainer', 'Ze schaamt zich en verstopt zich'], 'Ze lacht, doet het haarnetje om en speelt gewoon mee.'],
      ['verwijs', '"Ze moesten allebei tegelijk lachen." Wie zijn "ze"?', ['Mila en mama', 'Mila en Fenna', 'Mila en de trainer', 'De andere meisjes'], 'Mila en mama praten op dat moment met elkaar.'],
      ['hoofd', 'Welke zin vertelt het verhaal het best na?', ['Mila heeft per ongeluk de tas van haar buurmeisje mee en speelt toch', 'Mila wil liever op ballet dan op voetbal en gaat dansen op het veld', 'Fenna en Mila spelen samen in een voetbalwedstrijd en winnen', 'Mama vergeet de tas van Mila, dus de wedstrijd gaat niet door'], 'Daarin staan het probleem en hoe het afloopt.']] },
    { titel: 'Klimbos De Eekhoorn', soort: 'Opzoeken', tekst: `ROUTES
Groen: vanaf 6 jaar, tot 2 meter hoog, duurt 30 minuten
Blauw: vanaf 8 jaar en 1,30 meter lang, tot 5 meter hoog, duurt 45 minuten
Rood: vanaf 12 jaar en 1,40 meter lang, tot 12 meter hoog, duurt een uur

PRIJZEN
Kinderen tot 12 jaar: 14 euro
Vanaf 12 jaar: 19 euro
Handschoenen: 2 euro (je mag ook je eigen meenemen)

GOED OM TE WETEN
Iedereen krijgt eerst een korte uitleg. Kinderen tot 10 jaar klimmen altijd met een volwassene.
Bij onweer is het klimbos dicht. Je krijgt dan je geld terug.
Draag dichte schoenen. Op slippers mag je niet naar boven.
Reserveren is verplicht op zaterdag en zondag.`, q: [
      ['opzoek', 'Sam is 9 jaar en 1,35 meter lang. Welke routes mag hij doen?', ['Groen en blauw', 'Alleen groen', 'Blauw en rood', 'Alle drie de routes'], 'Voor blauw moet je 8 zijn en 1,30 meter. Voor rood moet je 12 zijn.'],
      ['opzoek', 'Yara van 9 jaar huurt handschoenen. Hoeveel betaalt ze in totaal voor zichzelf?', ['16 euro', '14 euro', '19 euro', '21 euro'], '14 euro plus 2 euro voor de handschoenen.'],
      ['feit', 'Wanneer moet je van tevoren reserveren?', ['In het weekend', 'Op elke dag', 'Als het gaat onweren', 'Als je jonger bent dan 10'], 'Zaterdag en zondag zijn het weekend.'],
      ['conclusie', 'Waarom mag je niet op slippers klimmen?', ['Dat is gevaarlijk', 'Dat is te duur', 'Dat staat niet netjes', 'Dan word je te laat'], 'Met slippers glijd je makkelijk uit.'],
      ['doel', 'Voor wie is deze tekst vooral bedoeld?', ['Voor mensen die willen komen klimmen', 'Voor mensen die een klimbos willen bouwen', 'Voor kinderen die een verhaal willen lezen', 'Voor mensen die eekhoorns zoeken in het bos'], 'Er staan routes, prijzen en regels voor bezoekers in.']] }],
  2: [
    { titel: 'Waarom is de zee zout?', soort: 'Informatie', tekst: `Neem een slok zeewater en je spuugt het meteen weer uit. Bah, zout! Maar hoe komt dat zout in de zee?

Het begint met regen. Regenwater stroomt over bergen en stenen. Onderweg neemt het heel kleine beetjes zout uit de stenen mee. Dat is zo weinig dat je het in een rivier niet proeft. De rivier brengt het water naar de zee.

Op zee schijnt de zon. Het water verdampt en stijgt op. [[1]] Dat blijft in de zee achter. Zo gaat het al miljoenen jaren. Elke dag komt er een klein beetje bij. Daarom is de zee nu zo zout.

Er is een meer dat nog veel zouter is: de Dode Zee. Er zit zo veel zout in dat je vanzelf blijft drijven. Je kunt er op je rug een krant lezen! Vissen kunnen er niet leven. Zo komt het meer ook aan zijn naam.`, q: [
      ['volgorde', 'Waar komt het zout het eerst vandaan?', ['Uit stenen en bergen', 'Uit de lucht', 'Uit de vissen', 'Uit de bodem van de Dode Zee'], 'Regenwater neemt het mee uit de stenen.'],
      ['gat', 'Welke zin past op de open plek?', ['Maar het zout kan niet verdampen.', 'Daardoor wordt het zand warm.', 'Dan gaan de mensen zwemmen.', 'Zo wordt het water steeds zoeter.'], 'De zin erna zegt dat iets achterblijft. Dat is het zout.'],
      ['verband', 'Waarom proef je het zout niet in een rivier?', ['Er zit maar heel weinig in', 'Een rivier stroomt te snel', 'Het water is er te koud', 'De vissen eten het zout op'], 'De tekst zegt: dat is zo weinig dat je het niet proeft.'],
      ['conclusie', 'Hoe komt de Dode Zee aan haar naam?', ['Er leven geen vissen in', 'Het water staat er stil', 'Er zijn mensen verdronken', 'Het meer is al heel oud'], 'De zin ervoor gaat over vissen die er niet kunnen leven.'],
      ['verwijs', '"Dat blijft in de zee achter." Wat blijft er achter?', ['Het zout', 'De regen', 'De zon', 'De rivier'], 'Water verdampt, zout niet.'],
      ['hoofd', 'Waar gaat de tekst vooral over?', ['Hoe het zout in de zee komt', 'Hoe je veilig kunt zwemmen in zee', 'Waarom rivieren naar de zee stromen', 'Welke vissen van zout water houden'], 'Dat is ook de vraag in de titel.']] },
    { titel: 'Het optreden', soort: 'Verhaal', tekst: `Achter het gordijn was het warm en donker. Daan hoorde de mensen in de zaal praten. Het klonk als de zee.

Zijn handen waren nat. Hij veegde ze af aan zijn broek. In zijn hoofd zei hij steeds de eerste zin: *Dames en heren, welkom in het circus.* Maar hoe vaker hij hem zei, hoe vreemder de woorden werden.

"Jij bent zo," fluisterde de juf.

Het gordijn ging open. Licht! Daan zag niets meer, alleen wit. "Dames en..." zei hij. En toen niets. Het werd stil. Iemand kuchte.

Op de tweede rij zat opa. Dat wist Daan, ook al zag hij hem niet. Opa, die altijd zei: "Als je het niet meer weet, dan verzin je toch gewoon iets?"

Daan haalde diep adem. "Dames en katten," zei hij. "Welkom in het circus. De heren zijn vandaag gratis!"

De zaal lachte. Het klonk nog steeds als de zee, maar nu een zee waar je in wilde springen.`, q: [
      ['gevoel', 'Hoe voelt Daan zich aan het begin?', ['Zenuwachtig', 'Verveeld', 'Boos op de juf', 'Trots op zichzelf'], 'Natte handen en steeds je zin herhalen: dat hoort bij zenuwen.'],
      ['verband', 'Waardoor zag Daan niets toen het gordijn openging?', ['Het licht was heel fel', 'De zaal was helemaal leeg', 'Hij had zijn ogen dicht', 'Het gordijn hing in de weg'], 'Hij zag alleen wit licht.'],
      ['conclusie', 'Wat ging er mis?', ['Hij vergat zijn tekst', 'Hij viel van het podium', 'Hij kwam te laat op', 'Opa was niet gekomen'], 'Hij begint, en dan komt er niets meer.'],
      ['conclusie', 'Waardoor lukte het toch?', ['Hij dacht aan de raad van opa', 'De juf fluisterde de zin voor', 'De mensen klapten heel hard', 'Een vriendje nam het over'], 'Opa zei: verzin gewoon iets. Dat doet hij.'],
      ['woord', '"Een zee waar je in wilde springen." Wat betekent dat hier?', ['Het lachen voelde fijn', 'Hij wilde graag zwemmen', 'De zaal stond onder water', 'Hij wilde snel weg'], 'Eerst was het geluid eng, nu is het fijn.']] },
    { titel: 'Brief aan de gemeente', soort: 'Brief', tekst: `Beste burgemeester,

Wij zijn groep 6 van basisschool De Linde. Wij schrijven u over het grasveld achter de school.

Vorige week hebben wij daar afval opgeruimd. In één uur vonden we 62 blikjes, 35 plastic flesjes en zelfs een oude schoen. We telden alles en maakten er een grafiek van. De meeste rommel lag bij de bankjes. Daar staat geen prullenbak.

Wij vinden dat heel jammer, want op het veld spelen ook kleuters. Ook wonen er egels. Die kunnen vast komen te zitten in een blikje.

Daarom hebben wij een voorstel. Wilt u twee prullenbakken bij de bankjes zetten? Wij beloven dat wij ze mooi beschilderen. Dan ziet iedereen ze staan.

We hopen dat u ja zegt. U mag ook een keer komen kijken. We hebben limonade!

Vriendelijke groeten,
groep 6 en meester Ali`, q: [
      ['doel', 'Waarom schrijven de kinderen deze brief?', ['Ze willen prullenbakken bij de bankjes', 'Ze willen een nieuw schoolplein', 'Ze willen meer egels op het veld', 'Ze willen limonade verkopen'], 'Dat staat in het voorstel.'],
      ['feit', 'Wat vonden de kinderen het meest?', ['Blikjes', 'Flesjes', 'Schoenen', 'Bankjes'], '62 blikjes en 35 flesjes.'],
      ['verband', 'Waarom ligt de meeste rommel bij de bankjes?', ['Er staat daar geen prullenbak', 'De egels brengen het daarheen', 'De kleuters gooien daar alles neer', 'Het waait daar altijd het hardst'], 'Meteen na de rommel bij de bankjes staat: daar staat geen prullenbak.'],
      ['mening', 'Welke zin is een mening?', ['Wij vinden dat heel jammer', 'Op het veld spelen ook kleuters', 'In één uur vonden we 62 blikjes', 'De school heet De Linde'], '"Vinden" laat zien dat het een mening is.'],
      ['verwijs', '"Die kunnen vast komen te zitten in een blikje." Wie zijn "die"?', ['De egels', 'De kleuters', 'De bankjes', 'De flesjes'], 'De zin ervoor gaat over egels.']] }] };
  var Z = { 1: { zin: ['De hond blaft hard. Er staat iemand voor de deur.', 'Mijn tante bakt een taart. Het hele huis ruikt lekker.', 'De zon schijnt fel. Iedereen zoekt een plekje in de schaduw.'], vraag: ['Waar heb je die mooie schelp gevonden?', 'Wat is die toren ontzettend hoog!', 'Zij vroeg zich af waarom de winkel dicht was.'], naam: ['Op vrijdag vliegt Lotte naar Spanje.', 'In juli logeert Tim bij oma in Assen.', 'Mijn vriend Bram leert Duits in Berlijn.'], rij: ['In de la liggen scharen, lijm, papier en potloden.', 'De clown had een rode neus, grote schoenen en een gele broek.'], pauze: ['Als de film begint, gaat het licht uit.', 'Zij wilde meedoen, maar haar voet deed pijn.'], praat: ['De buurman roept: ‘Je bal ligt in mijn tuin!’', 'De meester vraagt: ‘Wie weet het antwoord?’'] },
    2: { zin: ['De boot vaart weg. Op de kade zwaait mijn oom.', 'Het regent pijpenstelen. De straat staat blank.', 'Mijn zus zoekt haar bril. Hij zit op haar hoofd.'], vraag: ['Hoeveel dagen duurt de vakantie nog?', 'Wat heb jij dat goed gedaan!', 'Ik weet niet hoe deze machine werkt.'], naam: ['Op maandag fietst Noor naar Gouda.', 'In augustus bezoekt Sara haar opa in Italië.', 'Onze trainer Daan spreekt Engels met Lina.'], rij: ['Op de markt kopen we kaas, vis, bloemen en brood.', 'Mijn oma houdt van puzzelen, wandelen en zingen.'], pauze: ['Toen het donker werd, staken we de kaarsen aan.', 'Hij pakte zijn paraplu, want de lucht werd zwart.'], praat: ['De dokter zegt: ‘Doe je mond eens open.’', 'Het kind vraagt: ‘Mag ik de hond aaien?’'] } };
  var W = { 1: [['klank', 'De {appels} zijn rijp.'], ['klank', 'Er liggen veel {stenen} op het pad.'], ['fvsz', 'De {druiven} zijn zoet.'], ['langer', 'Er zit een {spijkerbroek} in de was.'], ['langer', 'Er zit {zand} in mijn schoen.'], ['achter', 'De val was erg {pijnlijk}.'], ['heid', 'Zij kreeg een prijs voor haar {eerlijkheid}.'], ['klein', 'Er zit een {vogeltje} in de boom.'], ['meerv', 'De {taxi\'s} staan klaar bij het station.'], ['cent', 'Dit {recept} is van mijn oma.'], ['politie', 'De {reparatie} van de fiets duurt lang.'], ['chef', 'Wij eten {chips} op het feest.'], ['cola', 'De voetballer tekent een {contract}.'], ['dubbel', 'De {slaapkamer} is opgeruimd.'], ['eeuw', 'De {meeuwen} pikken in het brood.']],
    2: [['klank', 'De {ballen} liggen in het gras.'], ['klank', 'Er varen drie {boten} op het meer.'], ['fvsz', 'Wij plukken {rozen} in de tuin.'], ['langer', 'Zijn {hemd} is netjes gestreken.'], ['langer', 'Zij heeft een {rond} gezicht.'], ['achter', 'De buurvrouw is altijd {vriendelijk}.'], ['heid', 'Er is een {mogelijkheid} om mee te gaan.'], ['klein', 'Hij draagt een {koffertje} bij zich.'], ['meerv', 'In de winkel staan twee {piano\'s}.'], ['cent', 'De metselaar mengt het {cement}.'], ['politie', 'De {directie} van de fabriek is op reis.'], ['chef', 'Wij eten soep bij de {lunch}.'], ['cola', 'Papa belt met een {collega}.'], ['dubbel', 'Het {voetbalveld} is nat.'], ['aai', 'De {ooievaar} staat op één poot.']] };
  /* losse zinnen die alleen als fout antwoord dienen bij punt, vraagteken en uitroepteken */
  var LOS = ['Wanneer ben jij jarig?', 'Past deze trui mij nog?', 'Wie wil er een glas water?', 'Waarom lacht iedereen zo?', 'Hoe heet jouw konijn?', 'Wat is dat een lief lammetje!', 'Wat hebben we gelachen!', 'Wat een lekkere taart is dit!', 'Papa vraagt zich af wie er gebeld heeft.', 'Niemand weet hoe oud de boom is.', 'Zij vertelde waarom ze te laat was.', 'In het weekend slapen we uit.'];
  var NM = { lezen: 'Lezen', reken: 'Rekenen', teken: 'Leestekens', dictee: 'Spelling' }, DUUR = { lezen: '3 teksten, 16 vragen, ongeveer 25 minuten', reken: '24 sommen, ongeveer 30 minuten', teken: '15 zinnen, ongeveer 12 minuten', dictee: '15 woorden, ongeveer 10 minuten' };
  /* verdeling zoals Cito die beschrijft: ruim 40% getallen, bijna 30% meten en meetkunde, 12% verhoudingen, 12% verbanden */
  var REK = ['getal', 'verhaal', 'meten', 'getal', 'verhaal', 'grafiek', 'schaal', 'tijd', 'verhaal', 'bouw', 'getal', 'meten', 'verhaal', 'grafiek', 'kaart', 'schaal', 'verhaal', 'tijd', 'getal', 'meten', 'verhaal', 'grafiek', 'schaal', 'bouw'];
  function rng(seed) { var s = seed % 2147483646 + 1; for (var k = 0; k < 5; k++) s = s * 16807 % 2147483647; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function sh(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  /* andere groepen: twee eigen teksten; leestekens en woorden komen uit de oefeningen van die groep */
  var GR = 6;
  function teksten(v) { return GR === 6 ? T[v] : (window.LR_GROEP_TEKSTEN[GR] || []).filter(function (t) { return t.toets; }); }
  function aantal(vak) { return GR === 6 ? { lezen: 16, reken: 24, teken: 15, dictee: 15 }[vak] : vak === 'lezen' ? teksten(1).reduce(function (a, t) { return a + t.q.length; }, 0) : vak === 'reken' ? Object.keys(window.LR_REKEN_PURE.SET[GR]).length * 2 : vak === 'teken' ? 12 : GR === 3 ? 10 : 15; }
  function duur(vak) { return GR === 6 ? DUUR[vak] : { lezen: '2 teksten, ' + aantal(vak) + ' vragen, ongeveer ' + (GR < 5 ? 10 : 15) + ' minuten', reken: aantal(vak) + ' sommen, ongeveer ' + (GR < 5 ? 15 : 25) + ' minuten', teken: '12 zinnen, ongeveer 10 minuten', dictee: aantal(vak) + ' woorden, ongeveer 8 minuten' }[vak]; }
  function maakG(vak, r) {
    var P = window.LR_CITO_PURE, out = [], RP = window.LR_REKEN_PURE;
    if (vak === 'teken') { var R = window.LR_GROEP_TEKENS[GR], per = 12 / R.length; R.forEach(function (d) { sh(d.z, r).slice(0, per).forEach(function (s) { var e = s.slice(-1), vr = d.vraag, o; if (d.id === 'vraag') { o = sh(d.z.filter(function (x) { return x.slice(-1) !== e && (e !== '.' || x.slice(-1) === '?'); }), r).slice(0, 3); vr = 'Achter welke zin moet een ' + (e === '?' ? 'vraagteken?' : e === '!' ? 'uitroepteken?' : 'punt?'); } else o = sh(P.wrongs(d, s), r).slice(0, 3); out.push({ deel: d.id, v: vr, o: sh([s].concat(o), r), goed: s, uit: d.les, kaal: d.id === 'vraag' }); }); }); }
    else if (vak === 'dictee') sh(window.LR_GROEP_DICTEE[GR], r).slice(0, aantal(vak)).forEach(function (z) { out.push({ deel: z[0], typ: true, zin: z[1].replace(/[{}]/g, ''), voor: z[1].split('{')[0], na: z[1].split('}')[1], goed: /\{(.+?)\}/.exec(z[1])[1] }); });
    else RP.zet(GR), [1, 3].forEach(function (l) { sh(RP.IDS, r).forEach(function (t) { var n = 0, o; do { o = RP.maak(t, l === 3 ? 2 + Math.floor(r() * 2) : 1, r); } while (out.some(function (x) { return x.v === o.v && x.goed === String(o.ans); }) && n++ < 20); out.push({ deel: t, som: o, v: o.v, o: o.opts, goed: String(o.ans), uit: o.stap.join(' ') }); }); });
    return out;
  }
  function maak(vak, v, seed) {
    var r = rng(seed), P = window.LR_CITO_PURE, out = []; if (vak === 'reken') window.LR_REKEN_PURE.zet(GR); if (GR !== 6 && vak !== 'lezen') return maakG(vak, r);
    if (vak === 'lezen') teksten(v).forEach(function (t) { t.q.forEach(function (q) { out.push({ deel: P.kind(q), t: t, v: q[1], o: sh(q[2], r), goed: q[2][0], uit: q[3] }); }); });
    else if (vak === 'teken') window.LR_CITO_TEKENS.forEach(function (d) { Z[v][d.id].forEach(function (s) { var e = s.slice(-1), o, vr = d.vraag; if (d.id === 'vraag') { o = sh(LOS.filter(function (x) { return x.slice(-1) !== e && (e !== '.' || x.slice(-1) === '?'); }), r).slice(0, 3); vr = 'Achter welke zin moet een ' + (e === '?' ? 'vraagteken?' : e === '!' ? 'uitroepteken?' : 'punt?'); } else o = sh(P.wrongs(d, s), r).slice(0, 3); out.push({ deel: d.id, v: vr, o: sh([s].concat(o), r), goed: s, uit: d.les, kaal: d.id === 'vraag' }); }); });
    else if (vak === 'dictee') W[v].forEach(function (z) { var w = /\{(.+?)\}/.exec(z[1])[1]; out.push({ deel: z[0], typ: true, zin: z[1].replace(/[{}]/g, ''), voor: z[1].split('{')[0], na: z[1].split('}')[1], goed: w }); });
    else REK.forEach(function (t, i) { var n = 0, o; do { o = window.LR_REKEN_PURE.maak(t, i < 6 ? 1 : i < 18 ? 2 : 3, r); } while (out.some(function (x) { return x.v === o.v && x.goed === String(o.ans); }) && n++ < 20); out.push({ deel: t, som: o, v: o.v, o: o.opts, goed: String(o.ans), uit: o.stap.join(' ') }); });
    return out;
  }
  function klopt(x, a) { if (a === undefined || a === null || a === '') return false; if (x.typ) return String(a).trim().replace(/[‘’`´]/g, '\'').toLowerCase() === x.goed.toLowerCase(); if (x.som && x.som.soort === 'num') return Math.abs(window.LR_REKEN_PURE.lees(a) - x.som.ans) < 1e-6; return a === x.goed; }
  window.LR_TOETS_PURE = { zet: function (g) { GR = g; }, aantal: aantal, T: T, Z: Z, W: W, maak: maak, klopt: klopt, NM: NM };

  window.LR_TOETS = function (c, H, X, U) {
    var esc = c.esc, icon = c.icon, R = null; /* R = { ot, items, stap: 'vraag' | 'kijk' | 'uitslag', rec } */
    function lijst(g) { if (!Array.isArray(g.toetsen)) g.toetsen = []; return g.toetsen; }
    function laatste(g, vak) { return lijst(g).filter(function (x) { return x.vak === vak; }).slice(-1)[0]; }
    function dat(d) { return new Date(d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }); }
    function deelNaam(vak, k) { return vak === 'lezen' ? window.LR_CITO_PURE.KIND[k][0] : vak === 'reken' ? window.LR_REKEN_PURE.ON[k].naam : vak === 'teken' ? (GR === 6 ? window.LR_CITO_TEKENS : window.LR_GROEP_TEKENS[GR]).filter(function (d) { return d.id === k; })[0].naam : U.dcat(k).naam; }
    function open(g) { return g.ot && NM[g.ot.vak] && T[g.ot.v] && Array.isArray(g.ot.ans) ? g.ot : null; }
    function home(p, g) {
      var o = open(g);
      return X.back() + '<section class="card"><h1>Oefentoetsen</h1><p>Een toets zonder tips. Aan het eind zie je wat goed ging. Start hem samen met papa of mama, op een rustig moment.</p></section>' +
        (o ? '<button class="card go primary" data-a="s-ct" data-do="otverder"><span class="playdot">' + icon('play') + '</span><div><b>Ga verder met de toets ' + NM[o.vak].toLowerCase() + '</b><small>Je was bij vraag ' + (o.i + 1) + '. Alles is bewaard.</small></div></button><button class="btn ghost otweg" data-a="s-ct" data-do="otweg">Stop met deze toets</button>' :
          '<div class="tegels">' + Object.keys(NM).map(function (v) { var l = laatste(g, v); return '<button class="tegel plat vk" data-vk="' + v + '" data-a="s-ct" data-do="otkies" data-m="' + v + '"><span class="tt1">' + NM[v] + '</span><span class="tt2">' + (l ? 'Laatst op ' + dat(l.d) + ': ' + l.ok + ' van ' + l.n + ' goed' : duur(v)) + '</span></button>'; }).join('') + '</div>') +
        '<section class="card"><h2>Voor ouders</h2><p>Doe één toets per dag. Laat je kind zelf werken en help niet, ook niet een beetje: dan weet je echt hoe het gaat. Een pauze mag, alles wordt bewaard. Wacht daarna ongeveer zes weken voordat je dezelfde toets opnieuw doet.</p><p class="small">' + (GR === 6 ? 'De teksten, zinnen en woorden komen nergens anders in LeesRijk voor. Er zijn twee versies; de sommen zijn elke keer nieuw.' : 'De twee teksten staan alleen in de toets en de sommen zijn elke keer nieuw. De zinnen en woorden komen uit de oefeningen.') + ' Het zijn geen echte Cito-vragen, dus je kunt de uitslag niet omrekenen naar een Cito-niveau.</p></section>';
    }
    function intro(p, g, vak) {
      var l = laatste(g, vak), wk = l ? Math.floor(-H.daysTo(l.d) / 7) : 99;
      return '<button class="ghost back" data-a="s-ct" data-do="open" data-m="toets">' + icon('back') + ' Oefentoetsen</button><section class="card"><h1>Toets ' + NM[vak].toLowerCase() + '</h1><p>' + duur(vak) + '.</p><ul class="plain"><li>Je krijgt geen tips en je ziet pas aan het eind wat goed was.</li><li>Weet je iets niet? Kies wat het best past en ga door.</li><li>Aan het eind mag je alles nog eens nakijken.</li>' + (vak === 'reken' ? '<li>Pak een kladblaadje en een potlood.</li>' : vak === 'dictee' ? '<li>Zet het geluid aan.</li>' : '') + '</ul>' + (wk < 5 ? '<div class="card note oops">' + icon('eye') + '<div><b>Deze toets is ' + (wk < 1 ? 'nog geen week' : wk + (wk === 1 ? ' week' : ' weken')) + ' geleden gedaan.</b><p>Dan is er nog weinig tijd geweest om te groeien. Wacht liever tot het ongeveer zes weken is.</p></div></div>' : '') +
        (vak === 'lezen' ? '<div class="actions col"><button class="btn big" data-a="s-ct" data-do="otstart" data-m="lezen">Start</button><button class="btn ghost" data-a="s-ct" data-do="otstart" data-m="lezen" data-v="1">Start met voorlezen</button></div><p class="small">Kies voorlezen alleen als dat op school bij een toets ook mag.</p>' : '<div class="actions col"><button class="btn big" data-a="s-ct" data-do="otstart" data-m="' + vak + '">Start</button></div>') + '</section>';
    }
    function hervat(g) { var o = open(g); if (!o) return false; R = { ot: o, items: maak(o.vak, o.v, o.seed), stap: 'vraag', terug: false, rt: [], t0: Date.now() }; if (c.zf) c.zf.begin('cito', 'Oefentoets ' + NM[o.vak].toLowerCase()); zeg(); return true; }
    function start(p, g, vak, voor) { var n = lijst(g).filter(function (x) { return x.vak === vak; }).length; g.ot = { vak: vak, v: GR === 6 ? n % 2 + 1 : 1, seed: 1 + Math.floor(Math.random() * 1e9), ans: [], i: 0, d: H.day(), voor: voor ? 1 : 0 }; c.save(); hervat(g); }
    function zeg(f) { var x = R && R.stap === 'vraag' && R.items[R.ot.i]; if (!x) return; if (x.typ) setTimeout(function () { if (R && R.items[R.ot.i] === x) c.speak(x.zin + ' ... Schrijf op: ' + x.goed + '.', { force: true }); }, 200); else if (f) c.speak(x.v, { force: true }); }
    function kop(rechts, b) { return '<div class="runtop"><button class="ghost" data-a="s-ct" data-do="otpauze">' + icon('x') + ' Pauze</button><span class="small">' + rechts + '</span></div><div class="readybar"><i style="width:' + b + '%"></i></div>'; }
    function vraag() {
      var o = R.ot, x = R.items[o.i], a = o.ans[o.i], n = R.items.length, h = kop('Vraag ' + (o.i + 1) + ' van ' + n, Math.round(100 * o.i / n)), body;
      var say = o.vak !== 'lezen' || o.voor ? X.sayBtn() : '';
      if (x.t) { var tk = esc(x.t.tekst).replace('[[1]]', '<span class="gat">open plek</span>').replace(/\*(.+?)\*/g, '<i>$1</i>'); h += '<article class="card ctekst"><p class="eyebrow">' + esc(x.t.soort) + '</p><h1>' + esc(x.t.titel) + '</h1>' + tk.split(/\n\n+/).map(function (b) { return '<p>' + b.replace(/\n/g, '<br>') + '</p>'; }).join('') + (o.voor ? '<button class="btn ghost" data-a="s-ct" data-do="otlees">' + icon('sound') + ' Lees voor</button>' : '') + '</article>'; }
      if (x.typ) body = '<p class="eyebrow">Luister en schrijf</p><button class="sp-hear" data-a="s-ct" data-do="otzeg" aria-label="Luister nog eens">' + icon('sound') + '<span>Luister</span></button><p class="ctdz">' + esc(x.voor) + '<span class="ctgat">. . . . .</span>' + esc(x.na) + '</p><input id="otin" class="sp-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Typ het woord" value="' + esc(a || '') + '"><div class="sp-extra">' + ['ë', 'é', 'ï', '\''].map(function (q) { return '<button class="mini" data-a="s-ct" data-do="otins" data-v="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div>';
      else {
        body = '<h2 class="qq">' + esc(x.v) + say.replace('data-do="zeg"', 'data-do="otzeg"') + '</h2>' + (x.som ? x.som.pic || '' : '');
        if (x.som && x.som.soort === 'num') body += '<div class="rinv"><span class="rvak" aria-live="polite">' + (a ? esc(a) : '&nbsp;') + '</span>' + (x.som.eenheid ? '<span class="reen">' + esc(x.som.eenheid) + '</span>' : '') + '</div><div class="rpad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'wis'].map(function (k) { return '<button data-a="s-ct" data-do="ott" data-v="' + k + '"' + (k === 'wis' ? ' class="wis"' : '') + '>' + k + '</button>'; }).join('') + '</div>';
        else body += '<div class="qopts' + (x.som ? ' two' + (x.som.plaatjes ? ' rplaat' : '') : '') + '">' + x.o.map(function (q, i) { return '<button class="qopt zin ' + (a === q ? 'picked' : '') + '" data-a="s-ct" data-do="otkeus" data-i="' + i + '" aria-pressed="' + (a === q) + '" aria-label="Antwoord ' + (i + 1) + '">' + (x.som && x.som.plaatjes ? q : esc(x.kaal ? q.replace(/[.?!]$/, '') : q)) + '</button>'; }).join('') + '</div>';
      }
      return h + '<section class="card squiz tq' + (x.typ ? ' center' : '') + '" id="otvraag">' + body + '</section><div class="tdock"><div class="actions col rij"><button class="btn big" data-a="s-ct" data-do="otnext">' + (R.terug ? 'Terug naar het overzicht' : o.i + 1 < n ? 'Volgende' : 'Kijk je antwoorden na') + '</button>' + (o.i && !R.terug ? '<button class="btn ghost" data-a="s-ct" data-do="otprev">Vorige</button>' : '') + '</div></div>';
    }
    function heeft(a) { return !(a === undefined || a === null || a === ''); }
    function kijk() {
      var o = R.ot, leeg = R.items.filter(function (_, i) { return !heeft(o.ans[i]); }).length;
      return kop('Nakijken', 100) + '<section class="card"><h1>Klaar om in te leveren?</h1><p>' + (leeg ? '<b>Je hebt nog ' + leeg + (leeg === 1 ? ' vraag' : ' vragen') + ' open.</b> Tik op een nummer om erheen te gaan.' : 'Je hebt alles ingevuld. Wil je nog iets nakijken? Tik op het nummer.') + '</p><div class="otnrs">' + R.items.map(function (_, i) { return '<button class="' + (heeft(o.ans[i]) ? '' : 'leeg') + '" data-a="s-ct" data-do="otga" data-i="' + i + '" aria-label="Vraag ' + (i + 1) + (heeft(o.ans[i]) ? '' : ', nog leeg') + '">' + (i + 1) + '</button>'; }).join('') + '</div></section><div class="actions col"><button class="btn big" data-a="s-ct" data-do="otlever">Lever de toets in</button></div>';
    }
    function lever(p, g) {
      var o = R.ot, per = {}, ok = 0; R.items.forEach(function (x, i) { var k = klopt(x, o.ans[i]), y = per[x.deel] || (per[x.deel] = [0, 0]); y[1]++; if (k) { ok++; y[0]++; } if (o.vak === 'lezen') { var s = g.t[x.deel] || (g.t[x.deel] = { n: 0, ok: 0 }); s.n++; if (k) s.ok++; } });
      var vor = laatste(g, o.vak), rec = { vak: o.vak, v: o.v, d: H.day(), n: R.items.length, ok: ok, per: per, voor: o.voor ? 1 : 0 }; lijst(g).push(rec); if (g.toetsen.length > 40) g.toetsen.splice(0, g.toetsen.length - 40);
      g.n += rec.n; g.ok += ok; delete g.ot; R.stap = 'uitslag'; R.rec = rec; R.vor = vor;
      if (c.zf) { var tr = c.zf.end({ n: rec.n, ok: ok, rt: R.rt.length >= rec.n / 2 ? c.zf.mediaanS(R.rt) : undefined, flags: [] }); R.ei = c.zf.ei(p, 'oefentoets:' + o.vak, 2, c.zf.gehaast(p, 'oefentoets', tr)); } p.stars = (p.stars | 0) + 5; c.save(); c.speak('De toets is klaar. Goed gewerkt!');
    }
    function oefen(vak, k) { return vak === 'reken' ? 'data-do="rsoort" data-id="' + k + '"' : vak === 'teken' ? 'data-do="regel" data-id="' + k + '"' : 'data-do="start" data-m="' + vak + '"'; }
    function uitslag(p) {
      var o = R.ot, rec = R.rec, ks = Object.keys(rec.per).sort(function (a, b) { return rec.per[a][0] / rec.per[a][1] - rec.per[b][0] / rec.per[b][1]; }), fout = R.items.map(function (x, i) { return [x, i]; }).filter(function (y) { return !klopt(y[0], o.ans[y[1]]); }), zw = ks.filter(function (k) { return rec.per[k][0] / rec.per[k][1] < .6; });
      return '<section class="card center"><p class="eyebrow">Toets ' + NM[o.vak].toLowerCase() + '</p><h1>Klaar, goed gewerkt!</h1><p class="grade big">' + rec.ok + '</p><p class="big-score">van de ' + rec.n + ' goed</p>' + (R.vor ? '<p>Vorige keer (' + dat(R.vor.d) + '): ' + R.vor.ok + ' van de ' + R.vor.n + '.</p>' : '') + '</section>' +
        (o.vak === 'dictee' ? '' : '<section class="card"><h2>Per onderdeel</h2>' + ks.map(function (k) { var y = rec.per[k]; return '<div class="otrij"><span>' + esc(deelNaam(o.vak, k)) + '</span><b>' + y[0] + ' van ' + y[1] + '</b><i class="tbar"><i style="width:' + Math.round(100 * y[0] / y[1]) + '%"></i></i></div>'; }).join('') + '<p class="small">Eén of twee vragen per onderdeel zegt nog weinig. Kijk vooral of iets vaker terugkomt.</p></section>') +
        (zw.length && o.vak !== 'dictee' ? '<section class="card"><h2>Dit kun je nu het best oefenen</h2><div class="actions col">' + zw.slice(0, 3).map(function (k) { return '<button class="btn ghost" data-a="s-ct" ' + oefen(o.vak, k) + '>' + esc(deelNaam(o.vak, k)) + '</button>'; }).filter(function (_, i) { return o.vak !== 'lezen' || i === 0; }).map(function (h) { return o.vak === 'lezen' ? '<button class="btn ghost" data-a="s-ct" data-do="start" data-m="lezen">Oefen: ' + zw.slice(0, 3).map(function (k) { return esc(deelNaam('lezen', k).toLowerCase()); }).join(', ') + '</button>' : h; }).join('') + '</div></section>' : '') +
        (fout.length ? '<section class="card"><h2>Hier kun je van leren</h2>' + fout.map(function (y) { var x = y[0], a = o.ans[y[1]], pl = x.som && x.som.plaatjes; return '<details class="cttip"><summary>Vraag ' + (y[1] + 1) + ': ' + esc(x.typ ? x.goed : x.v) + '</summary>' + (x.t ? '<p class="small">Bij de tekst: ' + esc(x.t.titel) + '</p>' : '') + (x.som && x.som.pic ? x.som.pic : '') + (pl ? '<div class="otpl"><div><p class="small">Goed is:</p><div class="rgoed">' + x.goed + '</div></div>' + (heeft(a) ? '<div><p class="small">Jij koos:</p><div class="rgoed">' + a + '</div></div>' : '') + '</div>' : '<p class="right-ans">' + icon('check') + ' ' + esc(x.som && x.som.soort === 'num' ? window.LR_REKEN_PURE.F(x.som.ans) + ' ' + (x.som.eenheid || '') : x.goed) + '</p><p class="small">' + (heeft(a) ? (x.typ || x.som && x.som.soort === 'num' ? 'Jij schreef: ' : 'Jij koos: ') + esc(a) : 'Niet ingevuld') + '</p>') + '<p>' + esc(x.typ ? U.dcat(x.deel).naam + ': ' + U.dcat(x.deel).rule : x.uit) + '</p></details>'; }).join('') + '</section>' : '<div class="card note good">' + icon('star') + '<div><b>Alles goed. Wat een topper!</b></div></div>') +
        (c.zf ? '<section class="card center">' + c.zf.eiBlok(c.P(), R.ei) + '<div class="actions col">' + c.zf.eiKnop(c.P(), R.ei, 'Klaar', 'data-a="s-ct" data-do="otsluit"') + '</div></section>' : '');
    }
    function view(p, g) { if (!R) return home(p, g); return R.stap === 'intro' ? intro(p, g, R.vak) : R.stap === 'kijk' ? kijk() : R.stap === 'uitslag' ? uitslag(p) : vraag(); }
    function pauze(g) { if (R && (R.stap === 'vraag' || R.stap === 'kijk') && c.zf && c.zf.current()) { var q = c.zf.end({ flags: ['pauze'] }), p = c.P(); if (q && p) { var ix = p.act.indexOf(q); if (ix >= 0) p.act.splice(ix, 1); } } R = null; c.stopSpeak(); }
    document.addEventListener('input', function (e) { if (e.target.id === 'otin' && R && R.stap === 'vraag') { R.ot.ans[R.ot.i] = e.target.value.slice(0, 40); c.save(); } });
    document.addEventListener('keydown', function (e) { if (!R || R.stap !== 'vraag') return; var x = R.items[R.ot.i]; if (e.key === 'Enter' && e.target.id === 'otin') { e.preventDefault(); act({ do: 'otnext' }, c.P(), X.G(c.P())); return; } if (x.som && x.som.soort === 'num') { if (/^[0-9]$/.test(e.key)) toets(e.key); else if (e.key === ',' || e.key === '.') toets(','); else if (e.key === 'Backspace') { e.preventDefault(); toets('wis'); } } });
    function toets(k) { var o = R.ot, t = o.ans[o.i] || ''; if (k === 'wis') t = t.slice(0, -1); else if (k === ',') { if (t && t.indexOf(',') < 0) t += ','; } else if (t.replace(',', '').length < 7) t = (t === '0' ? '' : t) + k; o.ans[o.i] = t; c.save(); var el = document.querySelector('.rvak'); if (el) el.innerHTML = t ? esc(t) : '&nbsp;'; }
    function act(d, p, g) {
      if (!/^ot/.test(d.do || '')) { if (R && /^(rsoort|regel|start|open|dicht)$/.test(d.do)) R = null; return false; }
      var o = R && R.ot, up = true;
      switch (d.do) {
        case 'otkies': R = { stap: 'intro', vak: d.m }; break;
        case 'otstart': start(p, g, d.m, d.v); break;
        case 'otverder': hervat(g); break;
        case 'otweg': delete g.ot; c.save(); c.toast('De toets is gestopt. Je kunt opnieuw beginnen.'); break;
        case 'otpauze': pauze(g); c.toast('Je antwoorden zijn bewaard. Je kunt later verder.'); break;
        case 'otsluit': R = null; break;
        case 'otzeg': zeg(true); return true;
        case 'otlees': c.speak(R.items[o.i].t.titel + '. ' + R.items[o.i].t.tekst.replace('[[1]]', ' open plek. ').replace(/\*/g, ''), { force: true }); return true;
        case 'otkeus': o.ans[o.i] = R.items[o.i].o[+d.i]; c.save(); up = false; break;
        case 'ott': toets(d.v); return true;
        case 'otins': { var el = document.getElementById('otin'); if (!el) return true; var s0 = el.selectionStart == null ? el.value.length : el.selectionStart; el.value = el.value.slice(0, s0) + d.v + el.value.slice(el.selectionEnd == null ? s0 : el.selectionEnd); o.ans[o.i] = el.value; c.save(); el.focus(); try { el.setSelectionRange(s0 + 1, s0 + 1); } catch (e) { } return true; }
        case 'otprev': o.i--; c.save(); zeg(); break;
        case 'otnext': c.stopSpeak(); if (!R.terug) R.rt.push(Date.now() - R.t0); R.t0 = Date.now(); if (R.terug || o.i + 1 >= R.items.length) { R.stap = 'kijk'; R.terug = false; } else { var ot = R.items[o.i].t; o.i++; c.save(); zeg(); if (ot && R.items[o.i].t === ot) { c.render(); var q = document.getElementById('otvraag'); if (q) q.scrollIntoView({ block: 'end' }); return true; } } break;
        case 'otga': o.i = +d.i; R.stap = 'vraag'; R.terug = true; zeg(); break;
        case 'otlever': lever(p, g); break;
        default: return true;
      }
      c.render(); if (up) window.scrollTo(0, 0); var inp = document.getElementById('otin'); if (inp) inp.focus(); return true;
    }
    function ouders(g) { return lijst(g).length ? lijst(g).slice().reverse().slice(0, 12).map(function (x) { return '<div class="kv"><span>' + NM[x.vak] + ', ' + dat(x.d) + (x.voor ? ' (met voorlezen)' : '') + '</span><b>' + x.ok + ' van ' + x.n + '</b></div>'; }).join('') : '<p>Nog geen oefentoets gedaan.</p>'; }
    return { zet: function (g) { if (g !== GR) { GR = g; R = null; } }, view: view, act: act, ouders: ouders, busy: function () { return !!(R && (R.stap === 'vraag' || R.stap === 'kijk')); }, reset: function () { if (R && R.stap !== 'vraag' && R.stap !== 'kijk') R = null; }, state: function () { return R; } };
  };
})();
