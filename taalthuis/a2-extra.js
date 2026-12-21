/* TaalThuis A2, uitbreiding na review: meer woorden, teksten, luisteren, spreken,
   schrijven (formulier), grammatica en KNM in eenvoudige taal. */
(function () {
  var A = window.TT_A2, W = A.woorden;
  W.kleren = { naam: 'Kleren en weer', icoon: '🧥', w: `
de jas|coat|מעיל|Doe je jas aan, het is koud.
de broek|trousers|מכנסיים|Deze broek is te groot.
de schoen|shoe|נעל|Ik zoek nieuwe schoenen.
de trui|sweater|סוודר|Ik draag een warme trui.
de paraplu|umbrella|מטרייה|Neem een paraplu mee.
het weer|weather|מזג אוויר|Hoe is het weer vandaag?
de regen|rain|גשם|Er komt veel regen.
de zon|sun|שמש|De zon schijnt.
de wind|wind|רוח|Er is veel wind.
koud|cold|קר|In de winter is het koud.
warm|warm|חם|Vandaag is het warm.
nat|wet|רטוב|Mijn jas is nat.
`};
  W.mensen = { naam: 'Mensen en gevoel', icoon: '😊', w: `
blij|happy|שמח|Ik ben blij dat je er bent.
verdrietig|sad|עצוב|Hij is verdrietig.
boos|angry|כועס|Waarom ben je boos?
bang|afraid|מפחד|Mijn zoon is bang voor honden.
aardig|kind / nice|נחמד|De buurvrouw is erg aardig.
druk|busy|עסוק|Ik heb het druk.
rustig|quiet / calm|שקט|Het is rustig in de straat.
de vriend|friend (m)|חבר|Hij is mijn beste vriend.
de vriendin|friend (f) / girlfriend|חברה|Ik ga met mijn vriendin naar de film.
de collega|colleague|עמית לעבודה|Mijn collega komt uit Polen.
leuk|fun / nice|כיף / נחמד|Het feest was leuk.
jammer|a pity|חבל|Wat jammer dat je niet kunt komen.
`};
  W.vrijetijd = { naam: 'Vrije tijd', icoon: '⚽', w: `
de hobby|hobby|תחביב|Wat is je hobby?
sporten|to do sports|לעשות ספורט|Ik sport twee keer per week.
zwemmen|to swim|לשחות|De kinderen zwemmen graag.
wandelen|to walk|לטייל ברגל|We wandelen in het park.
lezen|to read|לקרוא|Ik lees graag boeken.
de film|film|סרט|Zullen we naar de film gaan?
de muziek|music|מוזיקה|Ik luister naar muziek.
het feest|party|מסיבה|Kom je naar mijn feest?
de vakantie|holiday|חופשה|In de zomer gaan we op vakantie.
uitnodigen|to invite|להזמין|Ik nodig je uit voor mijn verjaardag.
samen|together|ביחד|We eten samen.
`};
  W.getallen = { naam: 'Vragen en kleine woorden', icoon: '❓', w: `
wie|who|מי|Wie is dat?
wat|what|מה|Wat doe je?
waar|where|איפה|Waar woon je?
wanneer|when|מתי|Wanneer kom je?
waarom|why|למה|Waarom ben je laat?
hoeveel|how much / many|כמה|Hoeveel kinderen heb je?
welk|which|איזה|Welke bus gaat naar het centrum?
hier|here|כאן|Ik woon hier.
daar|there|שם|Daar is de bushalte.
ook|also|גם|Ik spreek ook Engels.
nog|still / yet|עוד|Ik ben nog niet klaar.
al|already|כבר|Ik heb al gegeten.
veel|much / many|הרבה|Ik heb veel werk.
weinig|little / few|מעט|Ik heb weinig tijd.
graag|gladly / like to|בשמחה / אוהב ל-|Ik drink graag thee.
`};

  A.lezen.push(
  { id:'la7', titel:'Formulier: inschrijven bij de sportschool', soort:'Formulier', tekst:
`Inschrijfformulier Sportschool FIT

Voornaam: Omar
Achternaam: Haddad
Geboortedatum: 14-08-1988
Adres: Lindelaan 7, Utrecht
Abonnement: ☐ 1 keer per week (€ 20 per maand)  ☒ 2 keer per week (€ 30 per maand)  ☐ onbeperkt (€ 40 per maand)
Ik wil sporten: ☒ 's avonds  ☐ overdag
Betalen: elke maand via automatische incasso

Let op: het abonnement is voor minimaal 6 maanden.`,
  vragen:[
  ['Hoe vaak per week wil Omar sporten?',['Eén keer','Twee keer','Zo vaak als hij wil'],1,'Het kruisje staat bij "2 keer per week".'],
  ['Hoeveel betaalt Omar per maand?',['€ 20','€ 30','€ 40'],1,'2 keer per week kost € 30 per maand.'],
  ['Hoe lang moet Omar minimaal lid blijven?',['Eén maand','Zes maanden','Een jaar'],1,'"het abonnement is voor minimaal 6 maanden."']
  ]},
  { id:'la8', titel:'Bericht in de groepsapp van de buurt', soort:'Appbericht', tekst:
`Hallo allemaal,

Morgen, zaterdag, ruimen we samen de straat op. We beginnen om tien uur bij de speeltuin. De gemeente geeft handschoenen en vuilniszakken. Om twaalf uur is er soep voor iedereen in het buurthuis.

Kinderen mogen ook meehelpen!

Groetjes, Ellen (nummer 3)`,
  vragen:[
  ['Wat gaan de buren morgen doen?',['Samen de straat schoonmaken','Samen soep koken in het buurthuis','Een nieuwe speeltuin bouwen'],0,'"...ruimen we samen de straat op."'],
  ['Wat moeten de buren zelf meenemen?',['Eigen handschoenen van thuis','Grote vuilniszakken','Niets'],2,'"De gemeente geeft handschoenen en vuilniszakken."'],
  ['Waar is het eten?',['Bij de speeltuin','In het buurthuis','Bij Ellen thuis'],1,'"Om twaalf uur is er soep voor iedereen in het buurthuis."']
  ]},
  { id:'la9', titel:'Brief van de huisarts', soort:'Brief', tekst:
`Beste mevrouw Levi,

U heeft een afspraak voor de griepprik.

Datum: dinsdag 14 oktober
Tijd: 15.20 uur
Waar: Huisartsenpraktijk Centrum, ingang aan de achterkant

Neem deze brief en uw identiteitsbewijs mee. Draag een T-shirt of een blouse met korte mouwen.

Bent u ziek of heeft u koorts? Kom dan niet. Bel ons, dan maken we een nieuwe afspraak.

Met vriendelijke groet,
Huisartsenpraktijk Centrum`,
  vragen:[
  ['Waarvoor heeft mevrouw Levi een afspraak?',['Voor de griepprik','Voor een gesprek over haar koorts','Voor een controle van haar bloed'],0,'"U heeft een afspraak voor de griepprik."'],
  ['Wat moet ze meenemen?',['Alleen haar identiteitsbewijs, verder niets','Deze brief en haar identiteitsbewijs','Een T-shirt met lange mouwen'],1,'"Neem deze brief en uw identiteitsbewijs mee."'],
  ['Wat moet ze doen als ze koorts heeft?',['Toch komen, maar eerst even bellen','Niet komen en de praktijk bellen','Naar de huisartsenpost gaan voor de prik'],1,'"Kom dan niet. Bel ons..."']
  ]});

  A.luister.push(
  { id:'ha9', situatie:'In de bus.', regels:[['o','Volgende halte: Centraal Station. Hier kunt u overstappen op de trein en op tram 2.']],
   vragen:[['Waar kun je overstappen op de trein?',['Bij de volgende halte','Bij de laatste halte van deze bus','Bij de halte na Centraal Station'],0,'"Volgende halte: Centraal Station. Hier kunt u overstappen op de trein..."']]},
  { id:'ha10', situatie:'Een moeder belt de school.', regels:[['v','Goedemorgen, met de moeder van Lina uit groep 4. Lina heeft buikpijn. Ze blijft vandaag thuis.'],['m','Dank u wel voor het bellen. Beterschap voor Lina!']],
   vragen:[['Waarom belt de moeder?',['Lina is ziek en blijft thuis','Lina is haar tas en haar boek vergeten','Lina komt vandaag later naar school'],0,'"Lina heeft buikpijn. Ze blijft vandaag thuis."']]},
  { id:'ha11', situatie:'Bij de bakker.', regels:[['v','Goedemiddag, wat mag het zijn?'],['m','Twee bruine broden en vier krentenbollen, alstublieft.'],['v','Het spijt me, de krentenbollen zijn op. Wilt u iets anders?'],['m','Doe dan maar twee croissants.']],
   vragen:[['Wat koopt de man?',['Twee broden en vier krentenbollen','Twee broden en twee croissants','Vier croissants'],1,'De krentenbollen zijn op; hij neemt "twee croissants".']]}
  );

  A.spreken.kort.push(
   ['Je buurvrouw vraagt hoe het met je gaat.','Hoe gaat het met je?','Goed, dank je. En met jou?','Antwoord en vraag terug.'],
   ['Je bent in een restaurant. De ober vraagt wat je wilt drinken.','Wat wilt u drinken?','Ik wil graag een glas water, alstublieft.','Ik wil graag ...'],
   ['Je bent je fiets kwijt. Je vraagt het aan een buurman.','Wat vraag je?','Hallo, heeft u mijn fiets gezien? Het is een blauwe fiets.','Vraag + beschrijving.'],
   ['Een vriend vraagt of je morgen kunt komen. Je kunt niet.','Kun je morgen komen?','Nee, sorry, morgen moet ik werken. Kan het zaterdag?','Nee + reden + ander voorstel.']
  );
  A.spreken.lang.push(
   ['Vertel over je weekend.','Wat heeft u in het weekend gedaan?','Zaterdag ben ik naar de markt gegaan. Ik heb groente en fruit gekocht. Zondag heb ik met mijn familie gewandeld in het park. Het was mooi weer.','Gebruik de voltooide tijd: ik ben gegaan, ik heb gekocht.'],
   ['Vertel over je land.','Waar komt u vandaan en hoe is het daar?','Ik kom uit Israël. Het is daar warm, vooral in de zomer. Het eten is lekker, bijvoorbeeld hummus. Mijn familie woont nog in Haifa. Ik mis ze soms.','Land, weer, eten, familie.']
  );

  A.schrijven.push(
  { id:'sa6', type:'zin', opdracht:'Vul het formulier van de bibliotheek in. Schrijf korte antwoorden.', items:[
   ['Naam:','Gila Cohen'],
   ['Adres:','Kerkstraat 12, 1181 AB Amstelveen'],
   ['Telefoonnummer:','06 12345678'],
   ['Waarom wilt u lid worden? (1 zin)','Ik wil boeken lenen om Nederlands te leren.']]},
  { id:'sa7', type:'tekst', opdracht:'Je wilt een tweedehands fiets kopen. Je ziet een advertentie. Schrijf een bericht aan de verkoper. Vraag de prijs en wanneer je de fiets kunt bekijken.', min:20,
   check:['Begroeting','Je zegt waarom je schrijft','Vraag over de prijs','Vraag wanneer je kunt kijken','Groet en naam'],
   model:`Hallo,

Ik heb uw advertentie gezien. Ik wil graag de fiets kopen. Wat is de prijs? En wanneer kan ik de fiets bekijken? Ik kan zaterdag of zondag.

Groeten,
Gila`}
  );

  A.grammatica.push(
  { id:'ga9', naam:'Voltooide tijd: ik heb gewerkt', uitleg:'Over iets wat voorbij is, zeg je meestal: hebben of zijn + voltooid deelwoord (ge...t of ge...d). Ik heb gewerkt. Ik heb gekookt. Bij gaan en komen gebruik je zijn: Ik ben gegaan. Ik ben gekomen.', en:'Past events: hebben/zijn + past participle (ge…t/ge…d). Ik heb gewerkt. With gaan/komen use zijn: Ik ben gegaan.', he:'עבר: hebben/zijn + צורת עבר (ge…t/ge…d). Ik heb gewerkt. עם gaan/komen משתמשים ב-zijn: Ik ben gegaan.', voorbeeld:'werken → ik heb gewerkt · wonen → ik heb gewoond · gaan → ik ben gegaan',
   kies:[['Gisteren ___ ik lang gewerkt.',['heb','ben','had'],0],['Ik ___ naar de markt gegaan.',['heb','ben','is'],1],['Wij hebben pizza ___.',['gegeten','geëten','eten'],0],['Hij is gisteren laat ___.',['gekomen','gekomt','komen'],0],['Heb je de film ___?',['gezien','gezient','zien'],0]],
   zin:[['ik / heb / gisteren / gekookt','Ik heb gisteren gekookt.']]},
  { id:'ga10', naam:'Scheidbare werkwoorden: ik sta op', uitleg:'Sommige werkwoorden bestaan uit twee delen: opstaan, meenemen, opbellen, uitgaan. In een gewone zin gaat het eerste deel naar het eind: Ik sta om zeven uur op.', en:'Some verbs have two parts (opstaan, meenemen). In a normal sentence the first part goes to the end: Ik sta om zeven uur op.', he:'פעלים מסוימים בנויים משני חלקים (opstaan, meenemen). במשפט רגיל החלק הראשון עובר לסוף: Ik sta om zeven uur op.', voorbeeld:'opstaan → Ik sta vroeg op. · meenemen → Neem je een jas mee?',
   kies:[['Ik ___ om zeven uur ___.',['sta … op','opsta … ','op … sta'],0],['Hij ___ zijn moeder ___.',['belt … op','opbelt … ','op … belt'],0],['___ je een paraplu ___?',['Neem … mee','Meeneem … ','Mee … neem'],0]],
   zin:[['ik / sta / om zeven uur / op','Ik sta om zeven uur op.']]},
  { id:'ga11', naam:'Gebiedende wijs: Kom binnen!', uitleg:'Als je iemand iets vraagt of zegt te doen, gebruik je de stam van het werkwoord aan het begin: Kom binnen! Ga zitten. Doe de deur dicht. Beleefder: Komt u binnen. Of met alsjeblieft.', en:'Imperative = verb stem at the start: Kom binnen! Ga zitten. Polite: Komt u binnen, or add alsjeblieft.', he:'ציווי = שורש הפועל בתחילת המשפט: Kom binnen! Ga zitten. מנומס: Komt u binnen, או להוסיף alsjeblieft.', voorbeeld:'komen → Kom! · gaan zitten → Ga zitten. · wachten → Wacht even.',
   kies:[['___ even, alsjeblieft.',['Wacht','Wachten','Wachtt'],0],['___ de deur dicht!',['Doe','Doet','Doen'],0],['___ u binnen.',['Komt','Kom','Komen'],0]],
   zin:[['doe / het raam / dicht / alsjeblieft','Doe het raam dicht alsjeblieft.']]},
  { id:'ga12', naam:'Er is, er zijn', uitleg:'Er is gebruik je bij één ding, er zijn bij meer dingen. Er is een supermarkt in de straat. Er zijn twee scholen.', en:'er is for one thing, er zijn for more: Er is een supermarkt. Er zijn twee scholen.', he:'er is לדבר אחד, er zijn לכמה דברים: Er is een supermarkt. Er zijn twee scholen.', voorbeeld:'Er is een park. · Er zijn veel fietsen.',
   kies:[['Er ___ een bakker in mijn straat.',['is','zijn'],0],['Er ___ drie kinderen in de tuin.',['is','zijn'],1],['___ er een apotheek in de buurt?',['Is','Zijn'],0],['Er ___ veel mensen op de markt.',['is','zijn'],1]],
   zin:[['er / is / een supermarkt / in de straat','Er is een supermarkt in de straat.']]}
  );

  /* KNM in eenvoudige taal, voor A2. [vraag, [antwoorden], goed, uitleg, thema] */
  A.knm = [
   ['Je bent ziek. Wie bel je eerst?',['De huisarts','Het ziekenhuis','De apotheek'],0,'In Nederland bel je eerst de huisarts.','Gezondheid'],
   ['Er is brand in je huis. Welk nummer bel je?',['112','0900-8844','De huisarts'],0,'Bij brand, een ongeluk of levensgevaar bel je 112.','Gezondheid'],
   ['Het is nacht en je kind is erg ziek. Wie bel je?',['De huisartsenpost','De school van je kind','De gemeente'],0,'\'s Nachts en in het weekend bel je de huisartsenpost. Bij levensgevaar bel je 112.','Gezondheid'],
   ['Moet je in Nederland een zorgverzekering hebben?',['Ja, iedereen vanaf 18 jaar','Nee, dat hoeft niet','Alleen als je in Nederland werkt'],0,'Een zorgverzekering is verplicht vanaf 18 jaar.','Gezondheid'],
   ['Je hebt een baby. Waar ga je naartoe voor controles?',['Het consultatiebureau','De apotheek bij de huisarts','De bibliotheek'],0,'Op het consultatiebureau kijken ze of je baby goed groeit.','Gezondheid'],
   ['Je komt in Nederland wonen. Waar schrijf je je in?',['Bij de gemeente','Bij de politie','Bij de bank'],0,'Je schrijft je in bij de gemeente. Dan krijg je een BSN.','Instanties'],
   ['Wat is een BSN?',['Je persoonlijke nummer voor de overheid','Het nummer van je rekening bij de bank','Het nummer van je huis'],0,'BSN betekent burgerservicenummer.','Instanties'],
   ['Met wat log je in bij de overheid op internet?',['DigiD','Je e-mail','Je telefoonnummer'],0,'Met DigiD log je in op websites van de overheid.','Instanties'],
   ['Vanaf welke leeftijd moet je een ID-kaart of paspoort bij je hebben?',['14 jaar','18 jaar','21 jaar'],0,'Vanaf 14 jaar moet je je kunnen laten zien wie je bent.','Instanties'],
   ['Op welke leeftijd moet je kind naar school?',['Vanaf 5 jaar','Vanaf 7 jaar','Vanaf 3 jaar'],0,'Vanaf 5 jaar moet je kind naar school. De meeste kinderen gaan al met 4 jaar.','Onderwijs'],
   ['Je kind is ziek. Wat doe je?',['Je belt de school voor schooltijd','Je doet niets','Je stuurt een briefje na een week'],0,'Je meldt je kind voor schooltijd ziek bij de school.','Onderwijs'],
   ['Je bent ziek en kunt niet werken. Wat doe je?',['Je belt je werkgever','Je blijft thuis en zegt niets','Je stuurt een kaartje'],0,'Je meldt je zo snel mogelijk ziek bij je werkgever.','Werk'],
   ['Wat krijg je elk jaar in mei of juni van je werkgever?',['Vakantiegeld','Kerstgeld','Een nieuwe fiets'],0,'Bijna alle werknemers krijgen vakantiegeld.','Werk'],
   ['Je hebt geen werk meer. Waar vraag je een uitkering aan?',['Bij het UWV','Bij de bibliotheek','Bij de supermarkt'],0,'Het UWV regelt uitkeringen als je werkloos bent.','Werk'],
   ['Mag een werkgever zeggen: "Jij krijgt de baan niet, want je komt uit een ander land"?',['Nee, dat is discriminatie','Ja, dat mag','Ja, als hij het netjes zegt'],0,'Discriminatie is in Nederland verboden.','Werk'],
   ['Wie is de koning van Nederland?',['Willem-Alexander','Johan Cruijff','Karel de Grote'],0,'Koning Willem-Alexander is sinds 2013 koning.','Nederland'],
   ['Wat is de hoofdstad van Nederland?',['Amsterdam','Den Haag','Utrecht'],0,'Amsterdam is de hoofdstad. De regering zit in Den Haag.','Nederland'],
   ['Wanneer is Koningsdag?',['27 april','5 december','31 december'],0,'Op 27 april viert Nederland de verjaardag van de koning.','Nederland'],
   ['Wat gebeurt er op 4 mei om 8 uur \'s avonds?',['Twee minuten stilte','Vuurwerk in de hele stad','Een groot feest'],0,'Op 4 mei denken we aan de mensen die in oorlogen zijn gestorven.','Nederland'],
   ['Wat vieren kinderen op 5 december?',['Sinterklaas','Koningsdag','Kerst'],0,'Op 5 december krijgen kinderen cadeautjes van Sinterklaas.','Nederland'],
   ['Mogen een man en een man met elkaar trouwen in Nederland?',['Ja','Nee','Alleen in Amsterdam'],0,'Sinds 2001 mogen twee mannen of twee vrouwen trouwen.','Normen en waarden'],
   ['Mag je in Nederland zelf kiezen welk geloof je hebt?',['Ja, iedereen mag dat zelf kiezen','Nee, de overheid kiest','Alleen als je ouders het goedvinden'],0,'In Nederland is er vrijheid van godsdienst.','Normen en waarden'],
   ['Je hebt om 3 uur een afspraak. Hoe laat kom je?',['Om 3 uur, of iets eerder','Om half 4, dat is normaal','Wanneer je wilt'],0,'In Nederland komen mensen graag op tijd.','Normen en waarden'],
   ['Wat doe je met oud papier?',['In de papiercontainer','In de grijze container met ander afval','Op straat zetten'],0,'In Nederland scheid je afval: papier, glas en plastic apart.','Wonen'],
   ['De verwarming in je huurhuis is kapot. Wie bel je?',['De verhuurder','De gemeente','De politie'],0,'De verhuurder moet grote reparaties regelen.','Wonen'],
   ['Je gaat verhuizen. Wie moet je je nieuwe adres geven?',['De gemeente','De supermarkt','Niemand'],0,'Je geeft je nieuwe adres door aan de gemeente.','Wonen']
  ];
})();
