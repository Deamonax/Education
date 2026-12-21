/* TaalThuis B1, uitbreiding na review: examenlange teksten, langere luisterfragmenten,
   extra grammatica, woorden, schrijfopdrachten en KNM. Wordt toegevoegd aan de basisbestanden. */
(function () {
  var W = window.TT_WOORDEN;
  W.regelen = { naam: 'Regelen en afspreken', icoon: '🗂️', w: `
regelen|to arrange|לסדר / לארגן|Ik moet nog veel regelen voor de verhuizing.
zorgen voor|to take care of|לדאוג ל-|Wie zorgt voor de kinderen als jij werkt?
afhangen van|to depend on|תלוי ב-|Het hangt af van het weer.
de mogelijkheid|possibility|אפשרות|Is er een mogelijkheid om thuis te werken?
de voorwaarde|condition|תנאי|Wat zijn de voorwaarden voor deze toeslag?
het doel|goal|מטרה|Mijn doel is een baan in de zorg.
de reden|reason|סיבה|Wat is de reden van uw bezoek?
het gevolg|consequence|תוצאה|Het gevolg is dat ik later kom.
de keuze|choice|בחירה|Het is een moeilijke keuze.
kiezen|to choose|לבחור|Ik kies voor de avondcursus.
besluiten|to decide|להחליט|We hebben besloten om te verhuizen.
uitleggen|to explain|להסביר|Kunt u dat nog een keer uitleggen?
ontvangen|to receive|לקבל|Ik heb uw brief goed ontvangen.
versturen|to send|לשלוח|Ik verstuur het formulier vandaag.
controleren|to check|לבדוק|Controleer of alle gegevens kloppen.
de gegevens|details / data|פרטים / נתונים|Vul uw gegevens in.
geldig|valid|בתוקף|Is uw paspoort nog geldig?
verlengen|to extend / renew|להאריך|Ik moet mijn verblijfsvergunning verlengen.
op tijd|in time|בזמן|Betaal de rekening op tijd.
uiterlijk|at the latest|לכל המאוחר|Stuur het formulier uiterlijk vrijdag terug.
binnenkort|soon|בקרוב|Binnenkort krijgt u bericht.
inmiddels|meanwhile / by now|בינתיים / כבר|Ik heb inmiddels een nieuwe baan.
ongeveer|about / approximately|בערך|Het duurt ongeveer een uur.
nauwelijks|hardly|בקושי|Ik heb nauwelijks tijd.
meestal|usually|בדרך כלל|Meestal fiets ik naar mijn werk.
`};
  W.samenleving = { naam: 'Nieuws en samenleving', icoon: '📰', w: `
de overheid|government|הממשלה / השלטון|De overheid wil meer huizen bouwen.
de regering|cabinet / government|ממשלה|De regering heeft een nieuw plan.
de verkiezingen|elections|בחירות|Volgend jaar zijn er verkiezingen.
stemmen|to vote|להצביע|Mag jij stemmen voor de gemeenteraad?
de wet|law|חוק|Volgens de wet is dat verboden.
het onderzoek|research / study|מחקר|Uit onderzoek blijkt dat fietsen gezond is.
blijken|to turn out|להתברר|Het blijkt dat veel mensen eenzaam zijn.
de maatregel|measure|צעד / אמצעי|De gemeente neemt maatregelen tegen afval op straat.
het milieu|environment|סביבה (איכות)|Plastic is slecht voor het milieu.
het klimaat|climate|אקלים|Het klimaat verandert.
duurzaam|sustainable|בר קיימא|Wij kopen liever duurzame producten.
besparen|to save (energy, money)|לחסוך|Met zonnepanelen kun je energie besparen.
de inwoner|inhabitant|תושב|Amsterdam heeft meer dan 900.000 inwoners.
de samenleving|society|חברה|Iedereen hoort bij de samenleving.
de gewoonte|habit / custom|מנהג / הרגל|Het is een Nederlandse gewoonte om op tijd te komen.
de vrijheid|freedom|חופש|In Nederland is er vrijheid van meningsuiting.
het recht|right / law|זכות / משפט|Iedereen heeft recht op onderwijs.
de plicht|duty|חובה|Stemmen is een recht, geen plicht.
de mening|opinion|דעה|Wat is jouw mening over thuiswerken?
het nieuws|news|חדשות|Ik kijk elke avond naar het nieuws.
de krant|newspaper|עיתון|Ik lees de krant op mijn telefoon.
het artikel|article|מאמר / כתבה|Heb je dat artikel over huurprijzen gelezen?
stijgen|to rise|לעלות|De prijzen zijn gestegen.
dalen|to fall|לרדת|Het aantal werklozen daalt.
`};
  W.werkB1 = { naam: 'Werk (B1)', icoon: '🧰', w: `
de werkervaring|work experience|ניסיון תעסוקתי|Ik heb vijf jaar werkervaring.
de functie|position / job title|תפקיד|Wat is uw functie?
de leidinggevende|manager|מנהל ישיר|Ik moet het aan mijn leidinggevende vragen.
het team|team|צוות|Ons team bestaat uit zes mensen.
de taak|task|משימה|Wat zijn je taken?
verantwoordelijk|responsible|אחראי|Ik ben verantwoordelijk voor de planning.
samenwerken|to work together|לשתף פעולה|We werken goed samen.
het functioneringsgesprek|performance review|שיחת משוב|Volgende week heb ik een functioneringsgesprek.
de cursus volgen|to take a course|ללמוד בקורס|Ik volg een cursus via mijn werk.
de werkloosheid|unemployment|אבטלה|De werkloosheid is laag.
het uitzendbureau|temp agency|חברת השמה|Ik heb werk gevonden via een uitzendbureau.
de vergoeding|allowance / compensation|החזר / פיצוי|Je krijgt een vergoeding voor de reiskosten.
het pensioen|pension|פנסיה|Hij gaat volgend jaar met pensioen.
overwerken|to work overtime|לעבוד שעות נוספות|Deze week moet ik overwerken.
flexibel|flexible|גמיש|Ik heb flexibele werktijden.
`};

  window.TT_LEZEN.push(
  { id:'l9', titel:'Artikel: Meer mensen fietsen naar hun werk', soort:'Artikel (examenlengte)', tekst:
`Steeds meer Nederlanders laten de auto staan

Steeds meer Nederlanders gaan op de fiets naar hun werk. Dat blijkt uit nieuw onderzoek van een organisatie voor verkeer en vervoer. Vijf jaar geleden fietste ongeveer een kwart van de werknemers naar het werk. Nu is dat bijna een derde. Vooral in de grote steden is het aantal fietsers gestegen.

Volgens de onderzoekers heeft dat verschillende oorzaken. De belangrijkste is de elektrische fiets. Met een e-bike kun je zonder veel moeite vijftien of twintig kilometer fietsen. Daardoor is de fiets ook interessant geworden voor mensen die verder van hun werk wonen. Daarnaast spelen de kosten een rol. Benzine en parkeren zijn de afgelopen jaren duurder geworden. Veel werknemers merken dat ze met de fiets geld besparen.

Ook werkgevers doen mee. Ongeveer de helft van de grote bedrijven geeft werknemers een vergoeding als ze op de fiets komen. Sommige bedrijven helpen bij de aankoop van een e-bike. "Dat is voor ons ook gunstig," zegt Marieke de Wit van een groot verzekeringsbedrijf in Utrecht. "Werknemers die fietsen, zijn minder vaak ziek. Bovendien hebben we minder parkeerplaatsen nodig."

Toch is niet iedereen positief. Op sommige fietspaden is het erg druk geworden. Snelle e-bikes en gewone fietsen rijden door elkaar, en dat leidt soms tot gevaarlijke situaties. Vooral ouderen voelen zich niet altijd veilig. De onderzoekers vinden daarom dat gemeenten moeten zorgen voor bredere fietspaden. Ook pleiten ze voor meer veilige plekken om fietsen te stallen bij stations, omdat fietsendiefstal nog steeds een groot probleem is.

Wie overweegt om op de fiets naar het werk te gaan, kan het beste eerst een paar keer proefrijden. "Kies een rustige route, ook als die iets langer is," adviseert een woordvoerder van een fietsersvereniging. "En vraag bij je werkgever na welke regelingen er zijn. Veel mensen weten niet dat ze recht hebben op een vergoeding."`,
  vragen:[
  ['Wat is het belangrijkste onderwerp van deze tekst?',['Waarom fietsen gevaarlijk is geworden in de grote steden','Dat meer mensen fietsen naar hun werk, en wat daarvan de gevolgen zijn','Hoe je een goede elektrische fiets kiest'],1,'De tekst begint met de stijging van het aantal fietsers en bespreekt daarna oorzaken, voordelen en problemen.'],
  ['Wat is volgens de onderzoekers de belangrijkste oorzaak?',['De elektrische fiets','De hoge prijs van benzine en parkeren','De vergoeding van werkgevers voor fietsers'],0,'"De belangrijkste is de elektrische fiets."'],
  ['Waarom vindt Marieke de Wit het fietsen ook goed voor haar bedrijf?',['Omdat werknemers dan vroeger op hun werk zijn','Omdat fietsende werknemers minder vaak ziek zijn','Omdat het bedrijf dan geen vergoeding hoeft te betalen'],1,'"Werknemers die fietsen, zijn minder vaak ziek."'],
  ['In alinea 4 staat: "en dat leidt soms tot gevaarlijke situaties". Waar verwijst "dat" naar?',['Snelle en gewone fietsen rijden door elkaar','Ouderen fietsen vaker dan vroeger','Fietsendiefstal bij de stations'],0,'"Dat" verwijst naar de zin ervoor: snelle e-bikes en gewone fietsen rijden door elkaar.'],
  ['Wat vinden de onderzoekers dat gemeenten moeten doen?',['Snelle e-bikes verbieden op drukke fietspaden','Zorgen voor bredere fietspaden en veilige stallingen','Ouderen een cursus fietsen aanbieden'],1,'"...dat gemeenten moeten zorgen voor bredere fietspaden" en "meer veilige plekken om fietsen te stallen".'],
  ['Wat is het advies aan nieuwe fietsers?',['Kies de kortste route, dan ben je snel op je werk','Rijd eerst een paar keer proef en vraag naar regelingen bij je werk','Koop altijd een e-bike, ook als je dichtbij woont'],1,'"...eerst een paar keer proefrijden" en "vraag bij je werkgever na welke regelingen er zijn".']
  ]},
  { id:'l10', titel:'Brief van de Belastingdienst: huurtoeslag', soort:'Brief (examenlengte)', tekst:
`Belastingdienst / Toeslagen

Onderwerp: Wijziging van uw huurtoeslag

Geachte heer Haddad,

U krijgt huurtoeslag. Wij hebben de hoogte van uw huurtoeslag voor dit jaar opnieuw berekend. Dat doen wij omdat wij nieuwe informatie hebben ontvangen over uw inkomen. Volgens deze informatie is uw inkomen hoger dan u ons eerder heeft doorgegeven.

Wat betekent dit voor u?
Vanaf 1 maart krijgt u € 87 per maand in plaats van € 142 per maand. U heeft over januari en februari te veel huurtoeslag gekregen. Dat bedrag, in totaal € 110, moet u terugbetalen. U krijgt hierover binnen acht weken een aparte brief met een betaalregeling.

Klopt de informatie niet?
Controleer de gegevens in de bijlage. Is uw inkomen lager dan wij denken? Geef dan uw verwachte inkomen voor dit jaar door via Mijn toeslagen. U logt in met DigiD. Doe dit zo snel mogelijk. Hoe langer u wacht, hoe groter het bedrag dat u misschien moet terugbetalen of dat u later terugkrijgt.

Bent u het niet eens met deze beslissing?
Dan kunt u binnen zes weken na de datum van deze brief bezwaar maken. Hoe u dat doet, leest u op de achterkant van deze brief. Let op: als u bezwaar maakt, moet u het bedrag toch eerst terugbetalen. Krijgt u gelijk, dan betalen wij het terug.

Heeft u hulp nodig?
Bel de BelastingTelefoon. U kunt ook gratis hulp krijgen bij het Juridisch Loket of bij een servicepunt in uw gemeente.

Met vriendelijke groet,
Belastingdienst/Toeslagen`,
  vragen:[
  ['Waarom wordt de huurtoeslag van meneer Haddad veranderd?',['Hij is verhuisd naar een goedkopere woning','Zijn inkomen is hoger dan hij eerder heeft doorgegeven','Hij heeft zijn gegevens niet op tijd doorgegeven via DigiD'],1,'"Volgens deze informatie is uw inkomen hoger dan u ons eerder heeft doorgegeven."'],
  ['Hoeveel moet hij terugbetalen?',['€ 55','€ 87','€ 110'],2,'"Dat bedrag, in totaal € 110, moet u terugbetalen." (2 x € 55)'],
  ['Wat moet hij doen als zijn inkomen in werkelijkheid lager is?',['Zijn verwachte inkomen doorgeven via Mijn toeslagen','Binnen acht weken de BelastingTelefoon bellen','Wachten op de brief met een betaalregeling'],0,'"Geef dan uw verwachte inkomen voor dit jaar door via Mijn toeslagen."'],
  ['Waarom moet hij dat snel doen?',['Omdat hij anders geen huurtoeslag meer krijgt','Omdat het bedrag anders groter kan worden','Omdat hij anders geen bezwaar meer kan maken'],1,'"Hoe langer u wacht, hoe groter het bedrag..."'],
  ['Wat gebeurt er als hij bezwaar maakt?',['Hij hoeft niets terug te betalen tot er een beslissing is','Hij moet toch eerst terugbetalen; krijgt hij gelijk, dan krijgt hij het terug','Zijn huurtoeslag stopt helemaal tot het bezwaar klaar is'],1,'"...als u bezwaar maakt, moet u het bedrag toch eerst terugbetalen. Krijgt u gelijk, dan betalen wij het terug."'],
  ['Wat is het doel van deze brief?',['Meneer Haddad informeren over een wijziging en wat hij kan doen','Meneer Haddad uitnodigen voor een gesprek bij het servicepunt','Meneer Haddad een boete geven omdat hij te laat was'],0,'De brief legt een besluit uit en de mogelijkheden van de ontvanger.']
  ]},
  { id:'l11', titel:'Website: Vrijwilligerswerk in de buurt', soort:'Website (examenlengte)', tekst:
`Vrijwilligerswerk: iets voor jou?

In Nederland doet bijna de helft van de volwassenen vrijwilligerswerk. Ze helpen bij de sportclub, lezen voor aan ouderen of geven taalles aan nieuwkomers. Ze krijgen daar geen salaris voor. Waarom doen ze het dan? Uit gesprekken met vrijwilligers blijkt dat de meesten het gewoon leuk vinden. Ze ontmoeten nieuwe mensen en ze hebben het gevoel dat ze iets nuttigs doen.

Voor nieuwkomers kan vrijwilligerswerk extra waardevol zijn. Je oefent je Nederlands in echte situaties, je leert hoe het werk in Nederland georganiseerd is en je bouwt een netwerk op. Dat kan helpen bij het vinden van betaald werk. Veel werkgevers vinden vrijwilligerswerk op een cv een pluspunt. Het laat zien dat je actief bent en verantwoordelijkheid neemt.

Let wel op een paar dingen. Krijg je een uitkering? Dan moet je vrijwilligerswerk eerst melden bij de instantie die jouw uitkering betaalt, bijvoorbeeld de gemeente of het UWV. Meestal is het toegestaan, maar niet altijd. Ook is het verstandig om vooraf goede afspraken te maken: hoeveel uur je werkt, wat je taken zijn en wie je kunt bellen als er een probleem is. Sommige organisaties geven een kleine vrijwilligersvergoeding of betalen je reiskosten. Vraag daar gerust naar.

Hoe vind je een plek die bij je past? Kijk op de website van de vrijwilligerscentrale in je gemeente. Daar staan honderden vacatures, van een paar uur per jaar tot elke week een middag. Je kunt ook langsgaan voor een gesprek. Een medewerker helpt je dan om te kiezen. Denk na over wat je leuk vindt en wat je goed kunt. Werk je graag met kinderen, of juist met dieren? Wil je buiten zijn, of liever achter een computer?

Twijfel je nog? Begin dan met iets kleins, zoals één keer meehelpen bij een buurtfeest. Zo ontdek je zonder verplichtingen of vrijwilligerswerk iets voor je is.`,
  vragen:[
  ['Waarom doen de meeste mensen vrijwilligerswerk, volgens de tekst?',['Omdat ze er een kleine vergoeding voor krijgen','Omdat ze het leuk vinden en iets nuttigs willen doen','Omdat de gemeente het verplicht voor nieuwkomers'],1,'"...dat de meesten het gewoon leuk vinden" en "dat ze iets nuttigs doen".'],
  ['Welk voordeel voor nieuwkomers noemt de tekst?',['Je bouwt een netwerk op dat kan helpen bij betaald werk','Je krijgt sneller een verblijfsvergunning','Je hoeft geen inburgeringsexamen meer te doen'],0,'"...je bouwt een netwerk op. Dat kan helpen bij het vinden van betaald werk."'],
  ['Iemand heeft een uitkering van het UWV en wil vrijwilligerswerk doen. Wat moet hij eerst doen?',['Een gesprek aanvragen bij de vrijwilligerscentrale','Het melden bij het UWV','Stoppen met zijn uitkering'],1,'"...moet je vrijwilligerswerk eerst melden bij de instantie die jouw uitkering betaalt"'],
  ['Over welke afspraken gaat alinea 3?',['Over het salaris en de vakantiedagen van vrijwilligers','Over uren, taken en wie je belt bij een probleem','Over de kleding die je moet dragen'],1,'"...hoeveel uur je werkt, wat je taken zijn en wie je kunt bellen als er een probleem is."'],
  ['Wat kan een medewerker van de vrijwilligerscentrale voor je doen?',['Je helpen een plek te kiezen die bij je past','Je cv schrijven voor een betaalde baan','Je uitkering regelen bij de gemeente'],0,'"Een medewerker helpt je dan om te kiezen."'],
  ['Wat raadt de tekst aan als je nog twijfelt?',['Eerst een cursus volgen bij de vrijwilligerscentrale','Beginnen met iets kleins, zoals één keer helpen','Wachten tot je beter Nederlands spreekt'],1,'"Begin dan met iets kleins..."']
  ]});

  window.TT_LUISTER.push(
  { id:'h11', situatie:'Je luistert naar een interview op de radio over een buurtproject.', regels:[
   ['v','Welkom bij Stad en Buurt. Ik spreek vandaag met Johan Bakker. Johan, jij hebt in jouw wijk een gereedschapsbibliotheek opgezet. Wat is dat precies?'],
   ['m','Het is eigenlijk heel simpel. Buren lenen gereedschap aan elkaar uit, zoals een boormachine of een ladder. Je hoeft dus niet alles zelf te kopen. Een boormachine gebruik je gemiddeld maar een paar minuten per jaar.'],
   ['v','En hoe werkt het lenen?'],
   ['m','Je meldt je aan via onze website en betaalt vijf euro per jaar. Daarvan kopen we nieuw gereedschap. Je kunt iets maximaal een week lenen. Op zaterdagochtend kun je het ophalen en terugbrengen in het buurthuis.'],
   ['v','Wat vinden de buren ervan?'],
   ['m','Heel positief. We hebben nu meer dan tweehonderd leden. En wat ik het mooiste vind: mensen leren elkaar kennen. Laatst hielp een oudere meneer een jong gezin met het ophangen van hun keukenkastjes.']],
  vragen:[
   ['Wat is het doel van de gereedschapsbibliotheek?',['Buren lenen gereedschap aan elkaar, zodat niet iedereen alles hoeft te kopen','Buren leren in het buurthuis hoe ze zelf dingen kunnen repareren','Buren verkopen hun oude gereedschap voor een lage prijs'],0,'"Buren lenen gereedschap aan elkaar uit... Je hoeft dus niet alles zelf te kopen."'],
   ['Wat gebeurt er met de vijf euro?',['Daarmee wordt het buurthuis gehuurd','Daarmee wordt nieuw gereedschap gekocht','Dat is een borg die je terugkrijgt'],1,'"Daarvan kopen we nieuw gereedschap."'],
   ['Wat vindt Johan het mooiste aan het project?',['Dat er al meer dan tweehonderd leden zijn','Dat mensen elkaar leren kennen','Dat het gereedschap altijd snel terugkomt'],1,'"...wat ik het mooiste vind: mensen leren elkaar kennen."']]},
  { id:'h12', situatie:'Je krijgt uitleg op je eerste werkdag in een magazijn.', regels:[
   ['m','Goedemorgen, welkom! Ik ben Erik, ik ben je leidinggevende. Ik vertel je even hoe de dag eruitziet.'],
   ['m','We beginnen om half acht. Eerst haal je je scanner op bij de balie. Daarmee scan je alle pakketten die binnenkomen. Om tien uur is er een korte pauze van een kwartier en om half een een lunchpauze van een half uur.'],
   ['m','Veiligheid is heel belangrijk. Je draagt altijd veiligheidsschoenen en een geel hesje. Die krijg je vandaag van ons. En als je iets zwaars moet tillen, vraag dan een collega om te helpen of gebruik de heftruck. Maar let op: in de heftruck mag je pas rijden als je de cursus hebt gedaan.'],
   ['m','Als je ziek bent, bel je mij voor zeven uur. Niet appen, maar bellen. Heb je nog vragen?']],
  vragen:[
   ['Wat moet de nieuwe medewerker als eerste doen?',['Een geel hesje en schoenen kopen','Een scanner ophalen bij de balie','De cursus voor de heftruck volgen'],1,'"Eerst haal je je scanner op bij de balie."'],
   ['Wanneer mag de medewerker in de heftruck rijden?',['Meteen, als een collega erbij is','Na de cursus','Alleen in de pauze'],1,'"...mag je pas rijden als je de cursus hebt gedaan."'],
   ['Hoe meld je je ziek?',['Met een appje aan Erik voor zeven uur','Door Erik voor zeven uur te bellen','Door een e-mail te sturen naar de balie'],1,'"...bel je mij voor zeven uur. Niet appen, maar bellen."']]},
  { id:'h13', situatie:'Twee ouders praten op het schoolplein over de keuze voor de middelbare school.', regels:[
   ['v','Heb jij al besloten naar welke school Noah gaat?'],
   ['m','Bijna. We twijfelen tussen het Stedelijk College en de school in Amstelveen. Het Stedelijk is dichterbij, hij kan erheen fietsen. Maar de school in Amstelveen heeft tweetalig onderwijs, en dat lijkt Noah heel leuk.'],
   ['v','En wat zegt zijn juf?'],
   ['m','Zij denkt dat hij het niveau van tweetalig onderwijs goed aankan. Maar ze zegt ook: kies vooral een school waar hij zich prettig voelt. Daarom gaan we zaterdag naar de open dag in Amstelveen. Daarna beslissen we.']],
  vragen:[
   ['Waarom twijfelen de ouders?',['De ene school is dichterbij, de andere heeft tweetalig onderwijs','De juf vindt dat Noah naar de school in Amstelveen moet','Noah wil niet naar het Stedelijk College fietsen'],0,'Het Stedelijk is dichterbij; de school in Amstelveen heeft tweetalig onderwijs.'],
   ['Wat gaan ze zaterdag doen?',['Noah inschrijven bij het Stedelijk College','Naar de open dag in Amstelveen gaan','Met de juf praten over het niveau'],1,'"...daarom gaan we zaterdag naar de open dag in Amstelveen."']]}
  );

  window.TT_SPREKEN.kort.push(
   ['Je collega vertelt dat ze een nieuwe baan heeft.','Ik heb een nieuwe baan gevonden!','Wat leuk, gefeliciteerd! Waar ga je werken en wanneer begin je?','Reageer en stel een vervolgvraag.'],
   ['Je huisgenoot vraagt of je zaterdag kunt helpen met verhuizen. Je kunt alleen \'s middags.','Kun je zaterdag helpen met verhuizen?','Ja, dat wil ik wel, maar alleen \'s middags. \'s Ochtends moet ik werken. Is dat goed?','Ja, met een voorwaarde en reden.']
  );
  window.TT_SPREKEN.lang.push(
   ['Je vriendin twijfelt: ze wil een hond, maar ze werkt fulltime.','Wat raad je haar aan? Geef een argument voor en een argument tegen.','Een hond is gezellig en je gaat elke dag naar buiten, dat is gezond. Maar als je fulltime werkt, is de hond lang alleen. Dat is niet goed voor het dier. Ik zou eerst kijken of je een hondenoppas kunt regelen. Als dat niet lukt, zou ik nog even wachten.','Voor, tegen, jouw advies met "Ik zou ...".'],
   ['Je gemeente wil het park in je buurt veranderen in een parkeerterrein.','Wat vind je van dit plan? Leg uit waarom.','Ik ben tegen dit plan. Het park is belangrijk voor de buurt. Kinderen spelen er en ouderen maken er een wandeling. Bovendien zijn bomen goed voor het milieu. Ik begrijp dat er weinig parkeerplaatsen zijn, maar de gemeente kan beter een parkeergarage bouwen aan de rand van de wijk.','Mening, twee argumenten, begrip voor de andere kant, alternatief.']
  );

  window.TT_SCHRIJVEN.push(
  { id:'s8', type:'zin', opdracht:'Vul het formulier in. Je meldt je aan voor een cursus EHBO (eerste hulp). Schrijf bij elke vraag een hele zin.', items:[
   ['Waarom wilt u deze cursus volgen?','Ik wil deze cursus volgen omdat ik met kinderen werk en wil weten wat ik moet doen bij een ongeluk.'],
   ['Heeft u ervaring met eerste hulp? Zo ja, welke?','Ik heb in Israël een korte cursus gedaan, maar dat is al tien jaar geleden.'],
   ['Op welke dagen kunt u niet?','Op maandag en woensdag kan ik niet, want dan werk ik tot zes uur.'],
   ['Heeft u nog vragen of opmerkingen?','Ik wil graag weten of ik aan het eind een certificaat krijg.']]},
  { id:'s9', type:'tekst', opdracht:'Op de website van de krant is een discussie: "Moeten winkels op zondag open zijn?" Schrijf je mening. Geef minstens twee argumenten en reageer op een argument van mensen die het niet met je eens zijn.', min:90,
   check:['Je mening staat duidelijk in het begin','Argument 1 met uitleg of voorbeeld','Argument 2 met uitleg of voorbeeld','Je noemt een tegenargument en reageert erop (Sommige mensen vinden ..., maar ...)','Een conclusie aan het eind','Verbindingswoorden: ten eerste, bovendien, daarom, hoewel'],
   model:`Ik vind dat winkels op zondag open mogen zijn.

Ten eerste werken veel mensen de hele week. Voor hen is het weekend de enige tijd om rustig boodschappen te doen. Als de winkels op zondag dicht zijn, moet iedereen op zaterdag winkelen en dan is het erg druk.

Bovendien zijn er mensen die graag op zondag willen werken, bijvoorbeeld studenten. Zij kunnen zo extra geld verdienen.

Sommige mensen vinden dat de zondag een rustdag moet blijven, voor de familie of voor het geloof. Dat begrijp ik. Maar niemand is verplicht om op zondag te winkelen. Wie rust wil, kan gewoon thuisblijven.

Daarom vind ik dat iedere winkel zelf moet kunnen kiezen of hij op zondag opengaat.`},
  { id:'s10', type:'tekst', opdracht:'Je hebt bij een cursus Nederlands een proefles gevolgd. De school vraagt om je mening. Schrijf een e-mail: wat vond je goed, wat kan beter, en ga je je inschrijven?', min:70,
   check:['Aanhef','Wat je goed vond, met een voorbeeld','Wat beter kan, beleefd geformuleerd','Of je je inschrijft en waarom','Afsluiting en naam'],
   model:`Beste mevrouw Jansen,

Vorige week dinsdag heb ik een proefles gevolgd bij uw school. Ik wil u graag laten weten wat ik ervan vond.

De docent legde de grammatica heel duidelijk uit en we hebben veel gesproken in kleine groepjes. Dat vond ik erg nuttig, want spreken is voor mij het moeilijkst.

Wel was de groep vrij groot. Met twintig cursisten kreeg niet iedereen de kans om iets te vragen. Misschien kunt u de groepen iets kleiner maken.

Toch wil ik mij graag inschrijven voor de cursus op dinsdagavond, omdat die tijd goed past bij mijn werk.

Met vriendelijke groet,
Gila Cohen`}
  );

  window.TT_GRAMMATICA.push(
  { id:'g11', naam:'Lijdende vorm (passief)', uitleg:'In de lijdende vorm is niet belangrijk wie iets doet, maar wat er gebeurt. Je maakt hem met worden + voltooid deelwoord. In de voltooide tijd gebruik je zijn: Het pakket wordt bezorgd. Het pakket is bezorgd. Wie het doet, zeg je met door: ... door de postbode.', en:'Passive = worden + past participle (het pakket wordt bezorgd). Perfect passive uses zijn (is bezorgd). The agent is introduced with door.', he:'סביל = worden + צורת עבר (het pakket wordt bezorgd). בעבר מושלם משתמשים ב-zijn (is bezorgd). העושה מוצג עם door.', voorbeeld:'De postbode bezorgt het pakket. → Het pakket wordt (door de postbode) bezorgd.',
   kies:[['Het afval ___ op dinsdag opgehaald.',['wordt','is','heeft'],0],['De brief ___ gisteren verstuurd.',['is','wordt','heeft'],0],['De nieuwe school ___ volgend jaar gebouwd.',['wordt','is','zal'],0],['Er ___ veel Nederlands gesproken op mijn werk.',['wordt','is','heeft'],0],['Het huis is ___ door een bekende architect.',['ontworpen','ontwerpt','ontwerpen'],0]],
   zin:[['het pakket / wordt / morgen / bezorgd','Het pakket wordt morgen bezorgd.']]},
  { id:'g12', naam:'Zou en zouden', uitleg:'Zou(den) + infinitief gebruik je voor beleefde vragen (Zou u mij kunnen helpen?), voor advies (Ik zou eerst bellen) en voor iets wat niet echt is (Als ik rijk was, zou ik reizen).', en:'zou(den) + infinitive: polite requests (Zou u...?), advice (Ik zou...), and unreal situations (Als ik rijk was, zou ik...).', he:'zou(den) + שם פועל: בקשה מנומסת (Zou u...?), עצה (Ik zou...), ומצב דמיוני (Als ik rijk was, zou ik...).', voorbeeld:'Zou je het raam dicht willen doen? · Als ik meer tijd had, zou ik vaker sporten.',
   kies:[['___ u mij kunnen helpen?',['Zou','Zal','Wil'],0],['Als ik jou was, ___ ik eerst de huisarts bellen.',['zou','zal','had'],0],['Als we een auto hadden, ___ we vaker naar het strand.',['zouden ... gaan','zullen ... gaan','gingen ... zouden'],0],['Ik ___ graag een afspraak willen maken.',['zou','zal','ben'],0]],
   zin:[['zou / u / de deur / kunnen / openen','Zou u de deur kunnen openen?']]},
  { id:'g13', naam:'Indirecte vraag: of, waar, wanneer ...', uitleg:'Een vraag in een andere zin is een bijzin: het werkwoord gaat naar het eind. Bij een ja/nee-vraag gebruik je of: Weet u of de winkel open is? Bij een vraagwoord blijft het vraagwoord: Weet u waar het station is?', en:'Indirect questions are subordinate clauses (verb to the end). Yes/no → of: Weet u of de winkel open is? Question word stays: Weet u waar het station is?', he:'שאלה עקיפה היא משפט משני (הפועל בסוף). שאלת כן/לא → of: Weet u of de winkel open is? מילת שאלה נשארת: Weet u waar het station is?', voorbeeld:'Hoe laat begint de les? → Weet jij hoe laat de les begint?',
   kies:[['Weet u ___ de bibliotheek vandaag open is?',['of','dat','als'],0],['Kunt u mij vertellen waar de apotheek ___?',['is','is het','het is'],0],['Ik vraag me af ___ hij zo laat is.',['waarom','of','dat'],0],['Weet jij wanneer de trein ___?',['vertrekt','vertrekt hij','hij vertrekt'],0]],
   zin:[['weet u / of / de huisarts / vandaag / open / is','Weet u of de huisarts vandaag open is?'],['kunt u / mij / vertellen / waar / het station / is','Kunt u mij vertellen waar het station is?']]},
  { id:'g14', naam:'Scheidbare werkwoorden in de bijzin en met te', uitleg:'In de bijzin blijft een scheidbaar werkwoord heel en staat het achteraan: ..., omdat ik je morgen opbel. Met te komt te tussen de delen: Vergeet niet je jas mee te nemen.', en:'In subordinate clauses separable verbs stay joined at the end (omdat ik je opbel). With te, te goes between the parts: mee te nemen.', he:'במשפט משני פועל מתפצל נשאר מחובר בסוף (omdat ik je opbel). עם te, ה-te נכנס בין החלקים: mee te nemen.', voorbeeld:'Ik bel je op. → Ik zeg dat ik je opbel. → Ik probeer je op te bellen.',
   kies:[['Hij zegt dat hij de afspraak ___.',['afzegt','zegt af','af zegt'],0],['Vergeet niet je paspoort ___.',['mee te nemen','te meenemen','meenemen te'],0],['Ik ben moe omdat ik vroeg ___.',['opgestaan ben','ben opgestaan','sta op'],1],['Het is belangrijk het formulier goed ___.',['in te vullen','te invullen','invullen'],0]],
   zin:[['vergeet / niet / de deur / dicht / te / doen','Vergeet niet de deur dicht te doen.']]}
  );

  window.TT_KNM.push(
   ['Wie maakt in Nederland de wetten?',['De regering samen met het parlement','De koning alleen','De rechters van de Hoge Raad'],0,'Wetten worden gemaakt door de regering en het parlement (Tweede en Eerste Kamer) samen.','Staatsinrichting'],
   ['Wat doet de Tweede Kamer?',['Ze controleert de regering en stemt over wetten','Ze spreekt recht als mensen ruzie hebben','Ze regelt het onderwijs in de gemeenten'],0,'De Tweede Kamer controleert de regering en maakt samen met de regering wetten.','Staatsinrichting'],
   ['Wie bestuurt een gemeente?',['De burgemeester en wethouders, gecontroleerd door de gemeenteraad','De commissaris van de koning, samen met de provincie','De minister van Binnenlandse Zaken, vanuit Den Haag'],0,'Het college van burgemeester en wethouders bestuurt; de gekozen gemeenteraad controleert.','Staatsinrichting'],
   ['Wat betekent "rechtsstaat"?',['Ook de overheid moet zich aan de wet houden','De politie mag zelf straffen geven','Alleen rechters mogen stemmen bij verkiezingen'],0,'In een rechtsstaat geldt de wet voor iedereen, ook voor de overheid, en zijn rechters onafhankelijk.','Staatsinrichting'],
   ['Wie beslist of iemand schuldig is aan een misdrijf?',['De politie, na een verhoor','Een onafhankelijke rechter','De burgemeester van de gemeente'],1,'Alleen een rechter kan beslissen of iemand schuldig is en welke straf hij krijgt.','Staatsinrichting'],
   ['Wat is de Randstad?',['Het gebied met de grote steden in het westen, zoals Amsterdam en Rotterdam','Een rij duinen langs de Noordzee waar je niet mag bouwen','Een natuurgebied in het oosten van Nederland'],0,'De Randstad is het drukke gebied met Amsterdam, Rotterdam, Den Haag en Utrecht.','Aardrijkskunde'],
   ['Hoe komt het dat een groot deel van Nederland niet onder water staat?',['Door dijken, duinen en gemalen','Omdat het in Nederland weinig regent','Omdat het land elk jaar hoger wordt'],0,'Ongeveer een kwart van Nederland ligt onder zeeniveau. Dijken, duinen en gemalen houden het water tegen.','Aardrijkskunde'],
   ['Je komt op een verjaardag binnen. Wat doen veel Nederlanders?',['Iedereen een hand geven en de jarige én de familie feliciteren','Alleen de jarige een cadeau geven en meteen gaan zitten','Wachten tot de gastheer je aan iedereen voorstelt'],0,'Op een verjaardag feliciteer je vaak iedereen: "Gefeliciteerd met je moeder!"','Omgangsvormen'],
   ['Een collega vraagt je eerlijk wat je van zijn plan vindt. Wat is in Nederland gebruikelijk?',['Je zegt beleefd maar direct wat je ervan vindt','Je zegt altijd dat het een goed plan is','Je zegt niets, want dat is onbeleefd'],0,'Nederlanders zijn vaak direct. Eerlijke feedback, beleefd gebracht, wordt meestal gewaardeerd.','Omgangsvormen'],
   ['Wat is de doorstroomtoets in groep 8?',['Een toets die helpt bepalen welk niveau middelbare school past','Het examen om van de basisschool af te mogen','Een taaltoets alleen voor kinderen van nieuwkomers'],0,'De doorstroomtoets geeft, samen met het advies van de school, aan welk niveau voortgezet onderwijs past.','Onderwijs en opvoeding'],
   ['Welke schoolsoorten zijn er na de basisschool?',['Vmbo, havo en vwo','Mbo, hbo en universiteit','Alleen het gymnasium en het lyceum'],0,'Het voortgezet onderwijs heeft vmbo (praktisch), havo en vwo. Daarna volgen mbo, hbo en universiteit.','Onderwijs en opvoeding'],
   ['Mag je in Nederland je kind slaan als straf?',['Nee, dat is verboden','Ja, als het niet te hard is','Ja, maar alleen thuis'],0,'Sinds 2007 staat in de wet dat ouders geen geweld mogen gebruiken bij de opvoeding.','Onderwijs en opvoeding'],
   ['Je maakt je zorgen over de ontwikkeling of opvoeding van je kind. Waar kun je terecht?',['Bij het Centrum voor Jeugd en Gezin (CJG) of het consultatiebureau','Bij de politie of de wijkagent','Bij de Belastingdienst'],0,'Het CJG geeft ouders gratis advies over opvoeden en opgroeien.','Onderwijs en opvoeding'],
   ['Wat verdiende Nederland in de Gouden Eeuw (17e eeuw) vooral mee?',['Handel over zee','Olie en gas uit de Noordzee','De bouw van auto\'s'],0,'In de 17e eeuw werd Nederland rijk door handel over zee, bijvoorbeeld door de VOC.','Geschiedenis'],
   ['Wat is het Deltaplan?',['Grote werken tegen overstromingen, na de watersnoodramp van 1953','Een plan om meer huizen te bouwen in de Randstad','Een plan van de regering voor beter onderwijs'],0,'Na de watersnoodramp in 1953 werden in Zeeland en Zuid-Holland grote dammen en dijken gebouwd.','Geschiedenis']
  );
})();
