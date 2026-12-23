/* School > Slim lezen voor groep 3, 4, 5, 7 en 8 (groep 6 staat in cito-teksten.js). Alles zelf geschreven, geen Cito-opgaven.
   q: [soort, vraag, [goed, fout, ...], uitleg, bewijs (letterlijk stukje uit de tekst)]. toets: true = alleen in de oefentoets. */
window.LR_GROEP_TEKSTEN = {
3: [
{ id: '3-kat', soort: 'Verhaal', titel: 'Kat is weg', tekst: `Saar zoekt haar kat. Is Poes in de tuin? Nee. Is Poes op het dak? Nee.

Saar gaat naar haar bed. Er beweegt iets. Het zit in haar trui! Daar ligt Poes. Zij slaapt.

"Dag Poes," zegt Saar zacht. "Slaap maar door."`, q: [
 ['begrijpen', 'Wat zoekt Saar?', ['Haar kat', 'Haar trui', 'Haar bed'], 'Dat staat in de eerste zin.', 'Saar zoekt haar kat.'],
 ['begrijpen', 'Waar ligt Poes?', ['In de trui', 'In de tuin', 'Op het dak'], 'Poes zit in de trui van Saar.', 'Het zit in haar trui!'],
 ['conclusie', 'Waarom praat Saar zacht?', ['Poes slaapt', 'Saar is boos', 'Het is koud'], 'Poes slaapt. Saar wil haar niet wakker maken.', 'Zij slaapt.']] },
{ id: '3-regen', soort: 'Verhaal', titel: 'Een grote plas', tekst: `Het regent hard. Op straat komt een plas. Tom doet zijn laarzen aan. Hij springt. Plons! Zijn broek is nat. Zijn neus is nat.

Papa kijkt uit het raam. "Kom eens binnen!" roept hij. "Er is warme soep."

Tom rent naar huis. Soep is nog fijner dan een plas.`, q: [
 ['begrijpen', 'Wat doet Tom in de plas?', ['Hij springt', 'Hij zwemt', 'Hij valt'], 'Na de laarzen staat er: hij springt.', 'Hij springt.'],
 ['verwijs', '"Er is warme soep," roept hij. Wie is hij?', ['Papa', 'Tom', 'De buurman'], 'Papa kijkt uit het raam en roept.', 'Papa kijkt uit het raam.'],
 ['begrijpen', 'Wat vindt Tom het fijnst?', ['Soep', 'Een plas', 'Zijn laarzen'], 'Kijk naar de laatste zin.', 'Soep is nog fijner dan een plas.']] },
{ id: '3-kikker', soort: 'Informatie', titel: 'De kikker', tekst: `Een kikker woont bij een sloot. Hij kan goed springen. Dat komt door zijn lange poten.

Een kikker eet vliegen. Zijn tong is lang en plakt. Hap! Weg is de vlieg.

In de winter is het koud. Dan slaapt de kikker in de modder.`, q: [
 ['verband', 'Hoe komt het dat een kikker goed kan springen?', ['Door zijn lange poten', 'Door zijn lange tong', 'Door de modder'], 'Lees de zin na "springen".', 'Dat komt door zijn lange poten.'],
 ['begrijpen', 'Wat eet een kikker?', ['Vliegen', 'Modder', 'Gras'], 'Dat staat in het midden.', 'Een kikker eet vliegen.'],
 ['begrijpen', 'Wat doet de kikker in de winter?', ['Hij slaapt', 'Hij springt', 'Hij eet veel'], 'Kijk bij het stukje over de winter.', 'Dan slaapt de kikker in de modder.']] },
{ id: '3-taart', soort: 'Lijstje', titel: 'Taart van fruit', tekst: `Dit heb je nodig:
een bord
een banaan
tien druiven
een beker yoghurt

Dit doe je:
1. Snijd de banaan in stukjes.
2. Leg de stukjes in een rondje.
3. Doe de yoghurt in het midden.
4. Leg de druiven erop.

Klaar! Eet smakelijk.`, q: [
 ['opzoek', 'Hoeveel druiven heb je nodig?', ['Tien', 'Eén', 'Vier'], 'Zoek het woord druiven in het lijstje.', 'tien druiven'],
 ['verband', 'Wat doe je het eerst?', ['De banaan snijden', 'De druiven erop leggen', 'De yoghurt pakken en roeren'], 'Kijk bij nummer 1.', '1. Snijd de banaan in stukjes.'],
 ['begrijpen', 'Waar komt de yoghurt?', ['In het midden', 'Onder het bord', 'Naast de taart'], 'Kijk bij nummer 3.', '3. Doe de yoghurt in het midden.']] },
{ id: '3-tand', soort: 'Verhaal', titel: 'De tand', tekst: `Bo voelt aan haar tand. Hij zit los. Hij gaat heen en weer.

Bo bijt in een appel. Krak! "Au," zegt Bo. Dan kijkt ze naar de appel. Daar zit haar tand in!

Bo lacht. In haar mond is nu een gat. "Kijk oma," roept ze. "Ik word groot!"`, q: [
 ['begrijpen', 'Waar zit de tand van Bo nu?', ['In de appel', 'In haar mond', 'Bij oma'], 'Bo kijkt naar de appel.', 'Daar zit haar tand in!'],
 ['conclusie', 'Hoe voelt Bo zich aan het eind?', ['Blij', 'Bang', 'Boos'], 'Bo lacht en is trots.', 'Bo lacht.'],
 ['verwijs', '"Hij zit los." Wat zit los?', ['De tand', 'De appel', 'Oma'], 'Kijk naar de zin ervoor.', 'Bo voelt aan haar tand.']] },
{ id: '3-t1', toets: true, soort: 'Verhaal', titel: 'De slee', tekst: `Er ligt sneeuw. Mats pakt zijn slee. Hij loopt de berg op. Dat is zwaar.

Boven staat Fien. Zij heeft geen slee. "Kom maar," zegt Mats. "Er is plek voor twee."

Zoef! Ze gaan heel hard. Beneden rollen ze in de sneeuw. "Nog een keer!" roept Fien.`, q: [
 ['begrijpen', 'Wie heeft geen slee?', ['Fien', 'Mats', 'Mama'], 'Zij is Fien.'],
 ['begrijpen', 'Wat is zwaar?', ['De berg op lopen', 'Van de berg af gaan', 'In de sneeuw rollen'], 'Lees de zin ervoor.'],
 ['conclusie', 'Vindt Fien het leuk?', ['Ja, ze wil nog een keer', 'Nee, ze wil naar huis', 'Nee, ze is bang'], 'Fien roept: nog een keer!']] },
{ id: '3-t2', toets: true, soort: 'Informatie', titel: 'De bij', tekst: `Een bij is klein, maar ze werkt hard. Ze vliegt van bloem naar bloem. Daar zoekt ze zoet sap.

Met dat sap maken de bijen honing. Dat doen ze in een kast of in een boom. Er wonen heel veel bijen bij elkaar.

Een bij steekt niet zomaar. Ze steekt als ze bang is. Blijf dus rustig staan.`, q: [
 ['begrijpen', 'Wat zoekt een bij in een bloem?', ['Zoet sap', 'Een plek om te slapen', 'Een andere bij'], 'Lees het eerste stukje.'],
 ['begrijpen', 'Wanneer steekt een bij?', ['Als ze bang is', 'Als ze moe is', 'Als het regent'], 'Dat staat in het laatste stukje.'],
 ['samenvat', 'Waar gaat de tekst over?', ['Over bijen', 'Over bomen', 'Over een kast'], 'Elk stukje gaat over de bij.']] }],
4: [
{ id: '4-winkel', soort: 'Verhaal', titel: 'Het briefje van oma', tekst: `Mina mag alleen naar de winkel. Dat is voor het eerst! Oma geeft haar een briefje. Er staat op: melk, brood, 6 eieren.

In de winkel pakt Mina de melk en het brood. Dan zoekt ze het briefje. Het zit niet in haar zak. Het zit ook niet in haar tas. Mina krijgt het warm. Wat moest er nog meer?

Ze denkt aan het bord van gisteren. Oma bakte toen een omelet. "Eieren!" roept Mina blij.

Thuis kijkt oma in de tas. "Knap hoor," zegt ze. Ze wijst naar Mina's voet. Onder haar schoen plakt een briefje.`, q: [
 ['begrijpen', 'Wat vergat Mina bijna?', ['De eieren', 'De melk', 'Het brood'], 'Melk en brood had ze al.', '"Eieren!" roept Mina blij.'],
 ['conclusie', 'Mina krijgt het warm. Hoe voelt ze zich dan?', ['Een beetje bang', 'Heel vrolijk', 'Erg moe'], 'Ze is het briefje kwijt en weet het niet meer.', 'Mina krijgt het warm.'],
 ['verband', 'Hoe weet Mina toch wat ze moet kopen?', ['Ze denkt aan de omelet van oma', 'Ze vraagt het aan een mevrouw in de winkel', 'Ze belt haar oma op'], 'Een omelet maak je van eieren.', 'Oma bakte toen een omelet.'],
 ['begrijpen', 'Waar was het briefje?', ['Onder haar schoen', 'In haar tas', 'Bij oma op tafel'], 'Lees de laatste zin.', 'Onder haar schoen plakt een briefje.']] },
{ id: '4-slak', soort: 'Informatie', titel: 'Een huis op je rug', tekst: `Een slak heeft altijd zijn huis bij zich. Dat is handig. Komt er een vogel aan? Dan kruipt de slak snel naar binnen.

Een slak heeft geen poten. Hij glijdt op zijn buik. Onder zijn buik zit slijm. Daardoor doet een scherpe steen geen pijn.

Als het droog en warm is, blijft de slak in zijn huis. Hij houdt van regen. Dan komt hij naar buiten om blaadjes te eten. Wil je slakken zien? Kijk dan na een regenbui in de tuin.`, q: [
 ['verband', 'Waarom is het handig dat een slak zijn huis bij zich heeft?', ['Hij kan zich snel verstoppen', 'Hij kan sneller lopen', 'Hij kan veel meer eten vinden'], 'Bij gevaar kruipt hij naar binnen.', 'Dan kruipt de slak snel naar binnen.'],
 ['verwijs', '"Daardoor doet een scherpe steen geen pijn." Waardoor?', ['Door het slijm', 'Door het harde huis', 'Door de regen'], 'Kijk naar de zin ervoor.', 'Onder zijn buik zit slijm.'],
 ['begrijpen', 'Wanneer zie je de meeste slakken?', ['Na een regenbui', 'Als het heel warm is', 'Als er een vogel is'], 'Een slak houdt van regen.', 'Kijk dan na een regenbui in de tuin.'],
 ['samenvat', 'Welke titel past ook bij deze tekst?', ['Hoe leeft een slak?', 'Vogels in de tuin', 'Waarom regent het zo vaak?'], 'De hele tekst gaat over de slak.', '']] },
{ id: '4-zwem', soort: 'Opzoeken', titel: 'Zwembad De Golf', tekst: `OPEN
Maandag: dicht
Dinsdag tot en met vrijdag: van 3 uur tot 6 uur
Zaterdag en zondag: van 10 uur tot 5 uur

KAARTJES
Kinderen: 4 euro
Grote mensen: 6 euro
Baby's: gratis

REGELS
Niet rennen bij het water.
Heb je nog geen diploma? Dan moet er een groot mens mee.
Eten mag alleen aan de tafels.`, q: [
 ['opzoek', 'Op welke dag kun je niet zwemmen?', ['Maandag', 'Dinsdag', 'Zondag'], 'Zoek het woord dicht.', 'Maandag: dicht'],
 ['opzoek', 'Hoe laat gaat het zwembad op zaterdag open?', ['10 uur', '3 uur', '5 uur'], 'Kijk bij zaterdag, het eerste getal.', 'Zaterdag en zondag: van 10 uur tot 5 uur'],
 ['opzoek', 'Papa gaat met één kind zwemmen. Wat kost dat?', ['10 euro', '6 euro', '4 euro'], '6 euro en 4 euro is samen 10 euro.', 'Kinderen: 4 euro\nGrote mensen: 6 euro'],
 ['conclusie', 'Waarom mag je niet rennen?', ['Je kunt uitglijden', 'Het water wordt koud', 'Dan word je te laat'], 'Bij het water is de vloer nat en glad.', 'Niet rennen bij het water.']] },
{ id: '4-robot', soort: 'Verhaal', titel: 'Robot Rik', tekst: `Joep heeft een robot gemaakt van dozen. Hij heet Rik. Rik heeft ogen van doppen en een neus van een rol.

"Rik, ruim mijn kamer op," zegt Joep. Rik doet niets. "Dan zet ik je aan," zegt Joep. Hij drukt op de rode knop. Die heeft hij zelf getekend.

Joep gaat naar beneden om te eten. Als hij terugkomt, is zijn kamer netjes. Alle blokken zitten in de bak! Joep kijkt naar Rik. Rik kijkt terug met zijn doppen.

Op de trap staat zijn grote zus. Ze houdt haar hand voor haar mond.`, q: [
 ['begrijpen', 'Waar is Rik van gemaakt?', ['Van dozen', 'Van ijzer', 'Van blokken'], 'Dat staat in de eerste zin.', 'Joep heeft een robot gemaakt van dozen.'],
 ['conclusie', 'Wie heeft de kamer echt opgeruimd?', ['De zus van Joep', 'Robot Rik met zijn doppen', 'Joep zelf'], 'Een robot van dozen kan niets. Zijn zus staat te lachen op de trap.', 'Op de trap staat zijn grote zus.'],
 ['conclusie', 'Waarom houdt zijn zus haar hand voor haar mond?', ['Ze moet lachen', 'Ze heeft pijn', 'Ze eet nog'], 'Ze heeft een grapje gemaakt en wil het niet verklappen.', 'Ze houdt haar hand voor haar mond.'],
 ['verwijs', '"Die heeft hij zelf getekend." Wat heeft Joep getekend?', ['De rode knop', 'De ogen van doppen', 'Zijn kamer'], 'Kijk naar de zin ervoor.', 'Hij drukt op de rode knop.']] },
{ id: '4-brief', soort: 'Brief', titel: 'Kom je ook?', tekst: `Hoi Lars,

Volgende week word ik acht jaar! Ik geef een feest. Het is op woensdag, om 2 uur. We gaan naar het bos.

Doe oude kleren aan, want we gaan hutten bouwen. Neem ook laarzen mee. Na het bouwen eten we pannenkoeken bij een vuur. Om 6 uur brengt mijn moeder iedereen thuis.

Kun je komen? Zeg het voor zondag. Dan weten we hoeveel pannenkoeken we moeten bakken.

Groetjes,
Emma`, q: [
 ['doel', 'Waarom schrijft Emma deze brief?', ['Ze nodigt Lars uit', 'Ze zegt sorry', 'Ze vraagt om een cadeau'], 'Ze vraagt of hij op haar feest komt.', 'Kun je komen?'],
 ['verband', 'Waarom moet Lars oude kleren aan?', ['Hij kan vies worden', 'Het is een feest van vroeger', 'Hij heeft geen nieuwe'], 'Van hutten bouwen in het bos word je vies.', 'Doe oude kleren aan, want we gaan hutten bouwen.'],
 ['opzoek', 'Hoe laat is het feest afgelopen?', ['Om 6 uur', 'Om 2 uur', 'Om 8 uur'], 'Dan brengt haar moeder iedereen thuis.', 'Om 6 uur brengt mijn moeder iedereen thuis.'],
 ['verband', 'Waarom wil Emma het voor zondag weten?', ['Dan weet ze hoeveel pannenkoeken er nodig zijn', 'Dan is ze echt jarig', 'Dan begint het feest'], 'Lees de zin na "voor zondag".', 'Dan weten we hoeveel pannenkoeken we moeten bakken.']] },
{ id: '4-t1', toets: true, soort: 'Verhaal', titel: 'Een pakje voor de buurman', tekst: `Er wordt gebeld. Voor de deur staat een man met een groot pak. "Voor hiernaast," zegt hij. "Er is niemand thuis. Mag het hier staan?"

"Ja hoor," zegt Roos. Het pak is zwaar. Er zitten gaatjes in. Roos legt haar oor ertegen. Piep, hoort ze. En nog eens: piep, piep.

Roos haalt snel een bakje water. Ze zet het pak in de zon, bij het raam. Dan gaat ze ernaast zitten wachten.

Eindelijk komt de buurman. "O, mijn kuikens!" roept hij. "Wat heb jij goed op ze gepast."`, q: [
 ['begrijpen', 'Voor wie is het pak?', ['Voor de buurman', 'Voor Roos', 'Voor de man aan de deur'], 'Hiernaast woont de buurman.'],
 ['conclusie', 'Waarom zitten er gaatjes in het pak?', ['De kuikens moeten lucht krijgen', 'Het pak is stuk gevallen', 'Roos wil naar binnen kijken'], 'Er zitten levende dieren in.'],
 ['verband', 'Waarom haalt Roos water?', ['Ze denkt dat er een dier in het pak zit', 'De buurman heeft dorst', 'Het pak is vies'], 'Ze hoorde gepiep.'],
 ['verwijs', '"Wat heb jij goed op ze gepast." Wie zijn "ze"?', ['De kuikens', 'De buren', 'De gaatjes'], 'De buurman roept: mijn kuikens!']] },
{ id: '4-t2', toets: true, soort: 'Informatie', titel: 'Waarom verliest een boom zijn blad?', tekst: `In de herfst worden de bladeren geel, rood en bruin. Daarna vallen ze op de grond. Waarom doet een boom dat?

Een boom drinkt water uit de grond. Dat water gaat naar de bladeren. In de winter is de grond vaak hard en koud. Dan kan de boom bijna niet drinken. Met bladeren zou hij te veel water kwijtraken. Daarom laat hij ze vallen.

Een dennenboom houdt zijn naalden wel. Die zijn dun en hebben een laagje. Zo blijft het water binnen.

In de lente is er weer genoeg water. Dan komen er nieuwe blaadjes.`, q: [
 ['verband', 'Waarom laat een boom zijn bladeren vallen?', ['Zo raakt hij minder water kwijt', 'Zo wordt hij mooier', 'Zo groeit hij in de winter sneller'], 'In de winter kan hij bijna niet drinken.'],
 ['begrijpen', 'Welke boom blijft in de winter groen?', ['De dennenboom', 'De boom met rode bladeren', 'Geen enkele boom'], 'De dennenboom houdt zijn naalden.'],
 ['verwijs', '"Die zijn dun en hebben een laagje." Wat is "die"?', ['De naalden', 'De bladeren', 'De bomen'], 'Lees de zin ervoor.'],
 ['begrijpen', 'Wanneer komen er nieuwe blaadjes?', ['In de lente', 'In de herfst', 'In de winter'], 'Dat staat in het laatste stukje.']] }],
5: [
{ id: '5-vuurtoren', soort: 'Informatie', titel: 'Licht in de nacht', tekst: `Langs de kust staan hoge torens met een grote lamp. Dat zijn vuurtorens. Vroeger brandde er bovenin echt een vuur. Zo is de toren aan zijn naam gekomen.

Op zee is het 's nachts pikdonker. Een schipper ziet de kust dan niet. Het licht van de toren waarschuwt hem: pas op, hier is land!

Elke vuurtoren knippert op zijn eigen manier. De ene geeft twee flitsen achter elkaar, de andere vier. De schipper telt de flitsen. Dan weet hij precies bij welke toren hij is.

Tegenwoordig varen schepen met een computer. Toch blijven de lampen branden. Een computer kan immers kapotgaan, een vuurtoren staat er altijd.`, q: [
 ['verband', 'Hoe komt een vuurtoren aan zijn naam?', ['Er brandde vroeger echt vuur in', 'De lamp is zo rood als vuur', 'De torens vlogen vaak in brand', 'Er woonde een man die Vuur heette'], 'Dat wordt uitgelegd in het eerste stukje.', 'Vroeger brandde er bovenin echt een vuur.'],
 ['begrijpen', 'Hoe weet een schipper bij welke toren hij is?', ['Hij telt de flitsen', 'Hij leest de naam op de toren', 'Hij kijkt hoe hoog de toren is', 'Hij roept naar de kust'], 'Elke toren knippert anders.', 'De schipper telt de flitsen.'],
 ['verwijs', '"Het licht van de toren waarschuwt hem." Wie is "hem"?', ['De schipper', 'De toren', 'De bewaker', 'De lamp'], 'De zin ervoor gaat over een schipper.', 'Een schipper ziet de kust dan niet.'],
 ['verband', 'Waarom branden de lampen nu nog steeds?', ['Een computer kan stukgaan', 'Mensen vinden het mooi', 'Schepen hebben geen computer', 'De lampen kunnen niet uit'], 'Lees de laatste zin.', 'Een computer kan immers kapotgaan']] },
{ id: '5-spreekbeurt', soort: 'Verhaal', titel: 'Spreekbeurt met staart', tekst: `Vandaag houdt Kees zijn spreekbeurt over ratten. In een mandje onder zijn stoel zit Pluis, zijn eigen rat.

"Een rat is heel slim," begint Kees. Zijn stem trilt een beetje. "Hij kan zelfs deurtjes openmaken."

Hij bukt om het mandje te pakken. Het deurtje staat open. Het mandje is leeg.

Kees wordt wit. De juf klimt op haar stoel. Achter in de klas begint iemand te gillen. Alleen Lotte blijft rustig zitten. Zij wijst naar de tas van de juf. Er steekt een lange, roze staart uit.

"Nou," zegt Kees, terwijl hij Pluis eruit tilt, "dat bedoel ik dus." De hele klas klapt. De juf ook, maar wel vanaf haar stoel.`, q: [
 ['verband', 'Waarom is het mandje leeg?', ['Pluis heeft het deurtje zelf opengemaakt', 'Kees heeft Pluis vanmorgen thuis laten zitten', 'Lotte heeft Pluis eruit gehaald', 'De juf heeft Pluis verstopt'], 'Kees vertelde net dat ratten deurtjes kunnen openen.', '"Hij kan zelfs deurtjes openmaken."'],
 ['conclusie', 'Waarom klimt de juf op haar stoel?', ['Ze is bang voor de rat', 'Ze wil beter kunnen kijken', 'Ze wil de klas stil krijgen', 'Ze gaat zelf iets vertellen'], 'Ze klimt erop als de rat los is, en blijft daar staan.', 'De juf klimt op haar stoel.'],
 ['conclusie', '"Dat bedoel ik dus," zegt Kees. Wat bedoelt hij?', ['Een rat is echt slim', 'Een rat is eng', 'Zijn spreekbeurt is mislukt', 'Lotte is zijn beste vriendin'], 'Pluis heeft laten zien wat Kees vertelde.', '"Een rat is heel slim," begint Kees.'],
 ['begrijpen', 'Waar zat Pluis?', ['In de tas van de juf', 'Onder een stoel in de klas', 'Bij Lotte op schoot', 'In het mandje'], 'Daar stak een staart uit.', 'Zij wijst naar de tas van de juf.']] },
{ id: '5-bootje', soort: 'Zo maak je het', titel: 'Een bootje dat zelf vaart', tekst: `NODIG
een leeg melkpak, een ballon, een rietje, plakband, een schaar

STAP VOOR STAP
1. Knip het melkpak in de lengte doormidden. Eén helft is je boot.
2. Prik onderin de achterkant een gaatje. Het rietje moet er net door passen.
3. Schuif de ballon over het ene eind van het rietje. Plak hem goed vast, zodat er geen lucht langs kan.
4. Steek het andere eind van het rietje door het gaatje naar buiten.
5. Blaas door het rietje de ballon op. Houd je vinger ervoor.
6. Zet de boot op het water en haal je vinger weg.

HOE KAN DAT?
De lucht schiet achter uit het rietje. Daardoor gaat de boot de andere kant op: naar voren.`, q: [
 ['opzoek', 'Wat doe je met de andere helft van het melkpak?', ['Die gebruik je niet voor deze boot', 'Die plak je op de ballon', 'Die knip je in stukjes', 'Die zet je op het water'], 'Eén helft is de boot. De rest komt nergens terug.', 'Eén helft is je boot.'],
 ['verband', 'Waarom moet je de ballon goed vastplakken?', ['Anders lekt er lucht weg', 'Anders wordt de boot nat', 'Anders past het rietje niet', 'Anders knapt de ballon'], 'Dat staat bij stap 3.', 'Plak hem goed vast, zodat er geen lucht langs kan.'],
 ['verband', 'Wat gebeurt er als je je vinger weghaalt?', ['De lucht gaat eruit en de boot vaart', 'De boot zinkt', 'De ballon wordt groter', 'Het rietje valt eraf'], 'De lucht schiet eruit en duwt de boot vooruit.', 'De lucht schiet achter uit het rietje.'],
 ['doel', 'Waarvoor is deze tekst geschreven?', ['Om te vertellen hoe je iets maakt', 'Om een spannend verhaal te vertellen', 'Om je iets te laten kopen', 'Om te zeggen wat iemand vindt'], 'Er staan spullen en stappen in.', 'STAP VOOR STAP']] },
{ id: '5-trekvogel', soort: 'Informatie', titel: 'Op reis zonder koffer', tekst: `In september zitten er vaak zwaluwen op een rijtje op een draad. Ze maken zich klaar voor een lange reis. Zwaluwen eten insecten. In de winter zijn die er hier bijna niet. In Afrika wel.

De reis duurt ongeveer zes weken. De vogels vliegen over bergen, over zee en zelfs over de woestijn. Dat laatste is het zwaarst, want daar is geen water en geen eten. Daarom eten ze van tevoren zo veel dat ze een stuk zwaarder worden.

Hoe vinden ze de weg? Ze letten op de zon en de sterren. In de lente komen ze terug. Vaak vinden ze zelfs hetzelfde nest weer, in dezelfde schuur!`, q: [
 ['verband', 'Waarom gaan zwaluwen in de winter naar Afrika?', ['Daar is genoeg te eten', 'Daar kunnen ze beter slapen', 'Daar zijn meer schuren', 'Daar zien ze de sterren'], 'Ze eten insecten, en die zijn hier dan bijna niet.', 'In de winter zijn die er hier bijna niet.'],
 ['verwijs', '"Dat laatste is het zwaarst." Wat is het zwaarst?', ['Vliegen over de woestijn', 'Vliegen over zee', 'Vliegen over hoge bergen', 'Zitten op een draad'], 'De woestijn wordt als laatste genoemd.', 'De vogels vliegen over bergen, over zee en zelfs over de woestijn.'],
 ['begrijpen', 'Hoe bereiden de vogels zich voor?', ['Ze eten heel veel', 'Ze bouwen een nieuw nest', 'Ze slapen zes weken', 'Ze drinken bij de zee'], 'Ze worden er zelfs zwaarder van.', 'Daarom eten ze van tevoren zo veel dat ze een stuk zwaarder worden.'],
 ['samenvat', 'Welk kopje past bij het laatste stukje?', ['De weg heen en terug', 'Eten zoeken in de woestijn', 'Vogels in de herfst', 'Een nest bouwen'], 'Het gaat over de weg vinden en terugkomen.', 'Hoe vinden ze de weg?']] },
{ id: '5-hut', soort: 'Verhaal', titel: 'Verboden voor grote broers', tekst: `Achter het huis van Sam staat een oude eik. Daarin bouwt hij met Yara een hut. Op een plank heeft Yara geschreven: VERBODEN VOOR GROTE BROERS.

"Flauw," zegt Milan. Hij is veertien en de broer van Sam. "Ik wilde jullie nog wel helpen."

"Wij kunnen het zelf," zegt Sam.

Een uur later zit Sam nog steeds te zwoegen. De vloer hangt scheef. Bij elke stap kraakt het hout. Yara durft er niet meer op te staan.

Sam zucht. Hij klimt naar beneden, loopt naar de schuur en komt terug met een pot verf. Hij schildert één woord erbij op de plank. Nu staat er: VERBODEN VOOR GROTE BROERS, BEHALVE MILAN.`, q: [
 ['conclusie', 'Waarom zit de hut nog niet goed in elkaar?', ['Het is te moeilijk voor Sam en Yara', 'Het hout is op', 'Milan heeft iets kapotgemaakt', 'Het begon te regenen'], 'De vloer is scheef en alles kraakt.', 'De vloer hangt scheef.'],
 ['conclusie', 'Waarom schildert Sam iets op de plank?', ['Hij wil dat Milan komt helpen', 'Hij vindt de plank lelijk', 'Yara maakte een spelfout', 'Hij wil Milan nog een keer plagen'], 'Milan mag nu wel in de hut komen.', 'BEHALVE MILAN'],
 ['woord', 'Sam zit te "zwoegen". Wat betekent dat?', ['Heel hard werken', 'Hard lachen', 'Stil zitten', 'Lekker uitrusten'], 'Het bouwen is zwaar en lukt niet goed.', 'Een uur later zit Sam nog steeds te zwoegen.'],
 ['samenvat', 'Wat leert Sam in dit verhaal?', ['Hulp vragen mag', 'Je moet nooit in een boom klimmen', 'Grote broers zijn vervelend', 'Verven is leuker dan bouwen'], 'Eerst wilde hij alles zelf doen, later vraagt hij hulp.', '"Wij kunnen het zelf," zegt Sam.']] },
{ id: '5-t1', toets: true, soort: 'Informatie', titel: 'De geschiedenis van chocola', tekst: `Chocola wordt gemaakt van cacaobonen. Die groeien aan bomen in warme landen, in grote gele of rode vruchten.

Lang geleden dronken de Azteken in Mexico al chocola. Het was toen een bittere drank met peper. Suiker kenden ze niet. De bonen waren zo kostbaar dat je ermee kon betalen. Voor een konijn betaalde je ongeveer tien bonen.

Later namen de Spanjaarden de bonen mee naar Europa. Daar deed men er suiker en melk bij. Eerst was chocola alleen voor rijke mensen. Pas toen er fabrieken kwamen, werd het goedkoper. Toen kon bijna iedereen een reep kopen.`, q: [
 ['begrijpen', 'Hoe smaakte de chocola van de Azteken?', ['Bitter met peper', 'Zoet met heel veel melk', 'Zuur met fruit', 'Zout met vis'], 'Suiker kenden ze niet.'],
 ['conclusie', 'Waarom kon je met cacaobonen betalen?', ['Ze waren veel waard', 'Ze waren makkelijk te maken', 'Ze waren zo zwaar als goud', 'Ze waren lekker zoet'], 'De bonen waren kostbaar.'],
 ['verband', 'Waardoor kon later bijna iedereen chocola kopen?', ['Door de fabrieken werd het goedkoper', 'De bomen groeiden sneller', 'Er kwamen meer konijnen', 'Mensen werden allemaal rijk'], 'Lees de laatste twee zinnen.'],
 ['verwijs', '"Die groeien aan bomen." Wat groeit aan bomen?', ['Cacaobonen', 'Chocoladerepen', 'Azteken', 'Suiker'], 'De zin ervoor gaat over cacaobonen.']] },
{ id: '5-t2', toets: true, soort: 'Verhaal', titel: 'De langste nacht', tekst: `"Slaap lekker," zei opa. Hij deed het licht uit. Fatima lag stijf in het logeerbed. Alles rook anders. Zelfs het donker leek hier donkerder.

Tik. Tik. Tik.

Fatima trok de deken over haar neus. Er liep iemand op de gang! Tik. Tik. Of was het een geest? Ze telde tot tien, pakte haar kussen als schild en sloop naar de deur. De gang was leeg. Het geluid kwam uit de kast.

Heel langzaam deed ze hem open. Daar stond, tussen de jassen, een oude klok. Er zat een briefje op: *Voor Fatima, morgen 8 jaar*.

Fatima deed de kast heel zacht weer dicht. In bed oefende ze alvast haar verbaasde gezicht.`, q: [
 ['begrijpen', 'Waar kwam het getik vandaan?', ['Van een klok in de kast', 'Van opa op de gang', 'Van een geest', 'Van de regen op het raam'], 'Tussen de jassen stond een oude klok.'],
 ['conclusie', 'Waarom oefent Fatima een verbaasd gezicht?', ['Opa mag niet weten dat ze het cadeau zag', 'Ze is nog steeds erg geschrokken', 'Ze vindt de klok niet mooi', 'Ze wil opa bang maken'], 'De klok is een verrassing voor haar verjaardag.'],
 ['conclusie', 'Waarom kan Fatima niet slapen?', ['Alles is vreemd voor haar', 'Ze heeft het te warm', 'Ze heeft honger', 'Opa maakt veel lawaai'], 'Ze ligt in een logeerbed en alles ruikt anders.'],
 ['woord', 'Ze "sloop" naar de deur. Hoe loopt ze dan?', ['Heel zachtjes', 'Heel snel', 'Heel vrolijk', 'Heel lomp'], 'Ze wil niet gehoord worden.']] }],
7: [
{ id: '7-plastic', soort: 'Informatie', titel: 'Soep van plastic', tekst: `Midden in de oceaan drijft een enorme hoeveelheid plastic. Mensen noemen het de plasticsoep. Die naam is goed gekozen, want het is geen eiland waar je op kunt lopen. De meeste stukjes zijn kleiner dan een rijstkorrel en zweven onder het oppervlak.

Hoe komt het daar? Veel mensen denken dat schepen de schuld hebben. Een deel van het afval komt inderdaad van schepen, vooral oude visnetten. Maar een groot deel begint gewoon op het land. Een flesje waait in een sloot, drijft via een rivier naar zee en valt daar door zon en golven langzaam uit elkaar.

Voor dieren is dat een ramp. Schildpadden zien een plastic zak aan voor een kwal. Vogels voeren hun jongen dopjes in plaats van vis. [[1]]

Er zijn uitvinders die met drijvende schermen afval uit zee halen. Dat helpt, maar het is dweilen met de kraan open zolang er nieuw plastic bij komt. De beste oplossing begint dus bij de sloot om de hoek.`, q: [
 ['verband', 'Waarom past het woord "soep" goed?', ['Het zijn vooral losse, zwevende stukjes', 'Het water is er warm', 'Er drijven groente en vlees van schepen in', 'Het ruikt er naar vis'], 'Je kunt er niet op lopen; de stukjes zweven rond.', 'De meeste stukjes zijn kleiner dan een rijstkorrel'],
 ['gat', 'Welke zin past het best op de open plek?', ['Hun maag zit dan vol, maar ze verhongeren toch.', 'Daarom leven er steeds meer vogels aan de kust.', 'Schildpadden kunnen wel honderd jaar oud worden.', 'Gelukkig smaakt plastic naar vis.'], 'De zinnen ervoor gaan over dieren die plastic eten. De open plek vertelt het gevolg.', 'Vogels voeren hun jongen dopjes in plaats van vis.'],
 ['woord', '"Dweilen met de kraan open." Wat betekent dat hier?', ['Opruimen heeft weinig zin als er steeds nieuw afval bij komt', 'Je moet de zee schoonmaken met veel water', 'De uitvinders maken fouten met hun schermen', 'Er stroomt te veel water naar zee'], 'Het staat er meteen achter: zolang er nieuw plastic bij komt.', 'zolang er nieuw plastic bij komt'],
 ['conclusie', 'Wat bedoelt de schrijver met "de sloot om de hoek"?', ['We moeten voorkomen dat afval thuis in het water komt', 'Iedereen moet een sloot graven', 'De zee is dichterbij dan je denkt', 'In elke sloot zwemmen schildpadden'], 'Veel plastic begint op het land, in een sloot.', 'Een flesje waait in een sloot'],
 ['begrijpen', 'Welk idee van veel mensen klopt niet helemaal?', ['Dat schepen al het afval veroorzaken', 'Dat dieren plastic eten', 'Dat plastic langzaam uit elkaar valt in zee', 'Dat er plastic in zee drijft'], 'Een groot deel begint op het land.', 'Veel mensen denken dat schepen de schuld hebben.']] },
{ id: '7-doelman', soort: 'Verhaal', titel: 'De bal die niemand zag', tekst: `Nog twee minuten. Het stond 1-1. Als ze gelijk bleven spelen, waren ze kampioen.

Jesse stond op doel. De spits van Hercules kwam recht op hem af en schoot. Jesse dook en voelde de bal tegen zijn vingers. Hij draaide zich om en klemde hem vast. Precies op de lijn. Of er net overheen?

"Doorspelen!" riep de scheidsrechter. Hij stond te ver weg. De spits stak zijn armen in de lucht. "Die zat!" Niemand luisterde naar hem.

Jesse keek naar het gras. Hij zag de afdruk van zijn handschoen, een flink stuk achter de witte streep. Aan de zijkant sprongen zijn teamgenoten al op en neer. Zijn vader stak een duim op.

De bal woog ineens een ton. Jesse stond op en liep niet naar voren om uit te trappen, maar naar de scheidsrechter.

Na afloop bleef het stil in de kleedkamer. Toen kwam de trainer binnen. "Volgend jaar weer een kans op een beker," zei hij. "Maar wat Jesse net deed, daar bestaat geen beker voor. Jammer, want hij had hem verdiend."`, q: [
 ['conclusie', 'Wat vertelt Jesse waarschijnlijk aan de scheidsrechter?', ['Dat de bal over de lijn was', 'Dat de spits hem had geduwd', 'Dat hij pijn aan zijn hand had', 'Dat de wedstrijd voorbij was'], 'Hij zag zijn afdruk achter de streep en liep naar de scheidsrechter.', 'een flink stuk achter de witte streep'],
 ['woord', '"De bal woog ineens een ton." Wat betekent dat?', ['Jesse voelt dat hij iets moeilijks moet beslissen', 'De bal was door het natte gras veel zwaarder geworden', 'Jesse was te moe om te gooien', 'Het was een andere bal'], 'De bal is niet echt zwaarder. Het gaat om zijn gevoel.', 'De bal woog ineens een ton.'],
 ['verband', 'Waarom is het stil in de kleedkamer?', ['Ze zijn geen kampioen geworden', 'De trainer is heel boos geworden op Jesse', 'Iedereen is al naar huis', 'Er is iemand gewond'], 'Door het doelpunt verloren ze.', '"Volgend jaar weer een kans op een beker,"'],
 ['conclusie', 'Wat vindt de trainer van Jesse?', ['Hij is trots op zijn eerlijkheid', 'Hij vindt hem een slechte keeper', 'Hij vindt dat hij had moeten zwijgen', 'Hij wil hem volgend jaar niet meer'], 'Jesse had een beker verdiend, zegt hij.', 'Jammer, want hij had hem verdiend.'],
 ['samenvat', 'Waar gaat het verhaal vooral over?', ['Kiezen tussen winnen en eerlijk zijn', 'Hoe je een goede keeper wordt', 'Ruzie tussen twee voetbalclubs', 'Een scheidsrechter die steeds weer fouten maakt'], 'Alles draait om wat Jesse besluit.', '']] },
{ id: '7-telefoon', soort: 'Mening', titel: 'Telefoon in de kluis?', tekst: `Op steeds meer scholen gaan telefoons 's ochtends in een kluis. Een goed idee? Wij vroegen het twee leerlingen.

Noa (11): "Ik vind het heerlijk. Vroeger zat iedereen in de pauze op een schermpje. Nu voetballen we weer. In de klas kan ik me ook beter concentreren. Als mijn ouders me nodig hebben, bellen ze de school. Dat deden ze vroeger toch ook?"

Ravi (12): "Ik snap dat je niet moet appen tijdens de les. Maar in de pauze is het mijn eigen tijd. Bovendien leer je er zo niets van. Als je later werkt, neemt niemand je telefoon af. Je moet er juist zelf mee leren omgaan. Een verbod is makkelijk voor volwassenen, niet goed voor ons."

En wat zegt de directeur? "We hebben het een jaar geprobeerd. Het aantal ruzies via berichtjes is gehalveerd. We gaan ermee door, maar leerlingen van de hoogste klas mogen meedenken over de regels."`, q: [
 ['mening', 'Welke zin is een feit dat je kunt nakijken?', ['Het aantal ruzies via berichtjes is gehalveerd', 'Een verbod is makkelijk voor volwassenen', 'Ik vind het heerlijk', 'In de pauze is het mijn eigen tijd'], 'Ruzies kun je tellen. De andere zinnen zijn meningen.', 'Het aantal ruzies via berichtjes is gehalveerd.'],
 ['vergelijk', 'Waarover zijn Noa en Ravi het eens?', ['Tijdens de les hoort je telefoon weg', 'In de pauze mag je op je telefoon', 'Een kluis is een goed idee voor elke school', 'Volwassenen maken te veel regels'], 'Noa kan zich beter concentreren, en Ravi snapt dat je niet appt in de les.', 'Ik snap dat je niet moet appen tijdens de les.'],
 ['begrijpen', 'Wat is het belangrijkste argument van Ravi?', ['Je moet zelf leren omgaan met je telefoon', 'Zijn ouders willen hem kunnen bellen', 'Voetballen is saai', 'De kluis is niet veilig'], 'Hij zegt dat je er van een verbod niets leert.', 'Je moet er juist zelf mee leren omgaan.'],
 ['verwijs', '"Dat deden ze vroeger toch ook?" Wat deden ze?', ['De school bellen', 'Voetballen in de pauze', 'Telefoons afpakken', 'Berichtjes sturen'], 'Kijk naar de zin ervoor.', 'Als mijn ouders me nodig hebben, bellen ze de school.'],
 ['doel', 'Wat wil deze tekst vooral?', ['Verschillende meningen laten horen', 'Je een telefoon laten kopen', 'Uitleggen hoe een kluis op school werkt', 'Een grappig verhaal vertellen'], 'Twee leerlingen en een directeur mogen hun mening geven.', 'Wij vroegen het twee leerlingen.']] },
{ id: '7-brug', soort: 'Informatie', titel: 'De brug die ging dansen', tekst: `In 1940 werd in Amerika een nieuwe hangbrug geopend, de Tacoma Narrows. Hij was lang, slank en modern. Maar automobilisten merkten al snel iets vreemds: als het waaide, golfde het wegdek op en neer. Ze gaven de brug een bijnaam, Galloping Gertie, wat zoiets betekent als Gertie in galop. Sommigen reden er speciaal voor om.

Vier maanden later waaide het stevig, maar niet uitzonderlijk hard. Toch begon het wegdek steeds heviger te draaien. Eerst een beetje, toen meters hoog. Na ongeveer een uur scheurden de kabels en stortte het middenstuk in het water. Er vielen geen menselijke slachtoffers.

Wat was er misgegaan? De zijkanten van het wegdek waren dicht. De wind kon er niet doorheen en duwde de brug telkens een stukje verder, precies in het ritme waarin hij al bewoog. Vergelijk het met een schommel: als je steeds op het juiste moment een klein zetje geeft, ga je vanzelf hoog.

Sindsdien testen ingenieurs een model van elke grote brug eerst in een windtunnel.`, q: [
 ['verband', 'Waardoor kon de wind de brug zo laten bewegen?', ['De zijkanten van het wegdek waren dicht', 'Er reden die dag veel te veel auto\'s overheen', 'De brug was te oud', 'Het waaide harder dan ooit'], 'De wind kon er niet doorheen.', 'De zijkanten van het wegdek waren dicht.'],
 ['conclusie', 'Waarom noemt de schrijver een schommel?', ['Om uit te leggen hoe kleine duwtjes groot worden', 'Om te vertellen dat er een speeltuin was', 'Omdat de brug op een schommel leek', 'Omdat ingenieurs van schommelen houden'], 'Het is een vergelijking om het ritme te begrijpen.', 'Vergelijk het met een schommel'],
 ['verband', 'Wat is er door deze ramp veranderd?', ['Bruggen worden vooraf getest met wind', 'Hangbruggen worden niet meer gebouwd', 'Bruggen gaan altijd dicht als het hard waait', 'Bruggen krijgen geen kabels meer'], 'Dat staat in de laatste zin.', 'Sindsdien testen ingenieurs een model van elke grote brug eerst in een windtunnel.'],
 ['woord', 'Wat betekent "uitzonderlijk" in deze tekst?', ['Heel bijzonder', 'Heel gewoon', 'Heel gevaarlijk', 'Heel nat'], 'Het waaide stevig, maar niet zo hard dat het bijzonder was.', 'maar niet uitzonderlijk hard'],
 ['verband', 'Waarom reden sommige mensen speciaal om?', ['Ze vonden de golvende brug spannend', 'De brug was de kortste weg', 'Ze wilden de brug repareren', 'Ze durfden niet over de hoge brug te rijden'], 'De brug was een soort attractie geworden.', 'Sommigen reden er speciaal voor om.']] },
{ id: '7-anne', soort: 'Verhaal', titel: 'De koffer op zolder', tekst: `Onder het stof stond een koffertje van bruin leer. "Van je overgrootmoeder," zei oma. "Ze was net zo oud als jij toen ze ermee op reis ging."

Liv maakte de slotjes los. Er zat niet veel in. Een kam. Een foto van een hond. Een jurk die voor een pop leek, zo klein. En een schrift waarvan de helft leeg was.

"Ging ze op vakantie?" vroeg Liv.

Oma schudde haar hoofd. "Het was 1944. In de stad was bijna geen eten meer. Haar ouders zetten haar op een boot naar een boerderij in Friesland. Ze kende daar niemand."

Liv bladerde. *Dag 1. De boerin heeft rode wangen. Dag 2. Ik kreeg een ei. Een heel ei!* Bij dag 40 stond: *Ik kan nu melken. Ik mis Bruno.* Daarna kwam er niets meer.

"Waarom hield ze op met schrijven?"

Oma glimlachte. "Dat heb ik haar ook gevraagd. Ze zei: toen begon ik het leuk te vinden."`, q: [
 ['verband', 'Waarom ging het meisje naar Friesland?', ['In de stad was te weinig eten', 'Ze wilde boerin worden', 'Haar hond woonde daar', 'Het was die maand zomervakantie'], 'Het was oorlog en er was honger in de stad.', 'In de stad was bijna geen eten meer.'],
 ['conclusie', 'Waarom schrijft ze: "Een heel ei!"?', ['Dat was toen heel bijzonder', 'Ze lustte geen eieren', 'Het ei was erg groot en bruin', 'Ze had het zelf gevonden'], 'Ze had lang bijna niets te eten gehad.', 'Ik kreeg een ei. Een heel ei!'],
 ['conclusie', 'Wie is Bruno waarschijnlijk?', ['Haar hond', 'Haar broer', 'De boer', 'De kapitein van de boot'], 'In de koffer zat een foto van een hond.', 'Een foto van een hond.'],
 ['begrijpen', 'Waarom stopte ze met schrijven?', ['Ze voelde zich thuis en had het naar haar zin', 'Haar schrift was vol', 'Ze was haar potlood kwijt', 'De boerin vond het niet goed'], 'Dat vertelt oma in de laatste zin.', 'toen begon ik het leuk te vinden'],
 ['verwijs', '"Ze was net zo oud als jij." Wie is "ze"?', ['De overgrootmoeder van Liv', 'De oma van Liv', 'De boerin', 'De moeder van de vrouw op de boerderij'], 'De zin ervoor gaat over de overgrootmoeder.', '"Van je overgrootmoeder," zei oma.']] },
{ id: '7-t1', toets: true, soort: 'Informatie', titel: 'Waarom gapen we?', tekst: `Je leest het woord gapen, en misschien voel je hem al opkomen. Gapen is namelijk besmettelijk. Zelfs honden gapen soms mee met hun baasje.

Lang dacht men dat gapen zorgt voor extra zuurstof. Onderzoekers hebben dat getest. Ze lieten mensen lucht inademen met veel zuurstof. Als het idee klopte, zouden zij minder gapen. Dat gebeurde niet.

Een andere verklaring is dat gapen je hersenen koelt. Je ademt een grote hap koele lucht in en rekt je kaken, waardoor er meer bloed stroomt. In een proef gaapten mensen met een koud doekje op hun voorhoofd inderdaad minder dan mensen met een warm doekje.

En waarom doen we elkaar na? Mensen gapen vaker mee met iemand die ze goed kennen dan met een vreemde. Misschien hoort het dus bij het meevoelen met anderen. Helemaal zeker weten we het niet. Dat maakt zo'n gaap eigenlijk best spannend.`, q: [
 ['begrijpen', 'Wat liet de proef met extra zuurstof zien?', ['Gapen komt niet door te weinig zuurstof', 'Mensen gapen meer als ze moe zijn', 'Honden gapen ook', 'Zuurstof is slecht voor je'], 'Mensen met extra zuurstof gaapten niet minder.'],
 ['verband', 'Wat past bij het idee dat gapen de hersenen koelt?', ['Met een koud doekje gaapten mensen minder', 'Met veel zuurstof gaapten mensen minder', 'Honden gapen met hun baas mee', 'Mensen gapen al als ze alleen het woord lezen'], 'Als je hoofd al koel is, hoef je niet te koelen.'],
 ['woord', 'Gapen is hier "besmettelijk". Wat wordt bedoeld?', ['Je gaat gapen als je een ander ziet gapen', 'Je wordt er ziek van', 'Je krijgt er koorts van', 'Het is niet netjes'], 'Het gaat van de een naar de ander, maar je wordt niet ziek.'],
 ['conclusie', 'Met wie gaap je volgens de tekst het snelst mee?', ['Met je beste vriend', 'Met een buschauffeur', 'Met een onbekende op straat', 'Met iemand op televisie'], 'Mensen gapen vaker mee met wie ze goed kennen.'],
 ['samenvat', 'Welke zin vat de tekst het best samen?', ['Er zijn ideeën over gapen, maar niet alles is zeker', 'Gapen zorgt voor zuurstof in je bloed', 'Alleen mensen en honden kunnen gapen', 'Wie veel gaapt, slaapt te weinig'], 'De tekst bespreekt verklaringen en zegt dat we het niet zeker weten.']] },
{ id: '7-t2', toets: true, soort: 'Verhaal', titel: 'Zeven woorden', tekst: `Op de eerste schooldag telde Amir de woorden die hij kende. *Hallo. Dank je. Fiets. Brood. Regen. Sorry. Nee.* Zeven.

Naast hem zat een meisje met een vlecht. Ze praatte aan één stuk door. Amir knikte maar wat.

In de pauze bleef hij bij het hek staan. Het meisje kwam naar hem toe. Ze wees op zichzelf: "Jip." Daarna wees ze op een kraai. "Vogel." Op haar schoen: "Veter." Ze keek hem aan en wachtte.

Amir wees op de lucht en zei een woord in zijn eigen taal. Jip probeerde het na te zeggen. Het klonk alsof ze een hete aardappel in haar mond had. Amir schoot in de lach.

"Nog een," zei Jip.

Toen de bel ging, telde Amir opnieuw. Tien woorden. En zij had er drie.`, q: [
 ['begrijpen', 'Welke woorden leerde Amir erbij?', ['Jip, vogel en veter', 'Hallo, fiets en brood', 'Regen, sorry en nee', 'Kraai, lucht en bel'], 'Van zeven naar tien: drie nieuwe.'],
 ['conclusie', 'Waarom knikt Amir maar wat?', ['Hij verstaat het meisje niet', 'Hij is het met haar eens', 'Hij vindt haar een vervelend kind', 'Hij heeft slaap'], 'Hij kent nog maar zeven woorden.'],
 ['conclusie', 'Wat laat de laatste zin zien?', ['Jip heeft ook van Amir geleerd', 'Jip is slechter in taal dan Amir', 'Amir heeft gewonnen', 'Jip kende er eerst meer'], 'Zij kent nu drie woorden uit zijn taal.'],
 ['woord', '"Alsof ze een hete aardappel in haar mond had." Hoe klonk Jip?', ['Raar en onduidelijk', 'Hard en boos', 'Mooi en helder', 'Zacht en verdrietig'], 'Zo praat je niet duidelijk.'],
 ['samenvat', 'Wat is een goede andere titel?', ['Een vriend zonder veel woorden', 'De kraai op het hek', 'Ruzie in de pauze', 'Jip gaat verhuizen'], 'Het verhaal gaat over het begin van een vriendschap.']] }],
8: [
{ id: '8-nep', soort: 'Informatie', titel: 'Echt of nep?', tekst: `Een haai die door een ondergelopen straat zwemt. Het filmpje werd miljoenen keren gedeeld, maar het klopte niet. Zulke berichten verspreiden zich vaak sneller dan de waarheid. Hoe komt dat?

Ten eerste zijn ze verrassend. Wat ons laat schrikken of lachen, sturen we eerder door. Daarnaast verdienen sommige makers geld aan elke klik. Hoe gekker de kop, hoe meer bezoekers. Tot slot geloven mensen graag wat al bij hun eigen mening past. Wie een hekel heeft aan een club, kijkt minder kritisch naar slecht nieuws over die club.

Gelukkig kun je jezelf trainen. Kijk eerst wie de afzender is. Zoek daarna of andere, betrouwbare media hetzelfde melden. Let op de datum: een oude foto wordt soms gebruikt bij nieuw nieuws. En vraag je af wat het bericht van je wil. Word je er vooral boos van? Dan is dat misschien precies de bedoeling.

Twijfel je nog steeds? Deel het dan niet. Niet elke klik verdient een kans.`, q: [
 ['verband', 'Welke reden wordt niet genoemd voor het snelle verspreiden?', ['Nepnieuws is makkelijker te lezen', 'Nepnieuws is verrassend', 'Sommigen verdienen eraan', 'Mensen geloven wat bij hun mening past'], 'De tekst noemt drie redenen: ten eerste, daarnaast en tot slot.', 'Ten eerste zijn ze verrassend.'],
 ['conclusie', 'Waarom noemt de schrijver de fan die een hekel heeft aan een club?', ['Als voorbeeld van minder kritisch kijken', 'Omdat veel nepnieuws over sport gaat', 'Om te laten zien dat fans altijd liegen', 'Om reclame te maken voor een club'], 'Het is een voorbeeld bij de zin ervoor.', 'Tot slot geloven mensen graag wat al bij hun eigen mening past.'],
 ['begrijpen', 'Waarom moet je op de datum letten?', ['Een oude foto kan bij nieuw nieuws staan', 'Oud nieuws is altijd nep', 'Nieuwe foto\'s zijn scherper', 'Berichten zonder een datum zijn verboden'], 'Dat staat na de dubbele punt.', 'een oude foto wordt soms gebruikt bij nieuw nieuws'],
 ['doel', 'Wat is het doel van de derde alinea?', ['Advies geven', 'Een verhaal vertellen', 'Iets verkopen', 'Mensen boos maken'], 'De zinnen beginnen met kijk, zoek, let op en vraag.', 'Gelukkig kun je jezelf trainen.'],
 ['woord', 'Wat betekent "kritisch" in deze tekst?', ['Goed nadenken of iets klopt', 'Altijd meteen boos reageren', 'Heel snel lezen', 'Alles geloven'], 'Wie minder kritisch kijkt, gelooft iets sneller.', 'kijkt minder kritisch naar slecht nieuws over die club']] },
{ id: '8-lift', soort: 'Verhaal', titel: 'Tussen drie en vier', tekst: `De lift schokte en bleef hangen. Op het schermpje knipperde een streepje, ergens tussen de 3 en de 4.

"Geweldig," zei Nora. Van alle mensen in de flat stond ze hier uitgerekend met Tijn. Tijn, met wie ze al twee maanden niet meer praatte.

Hij drukte op de knop met het belletje. Een krakende stem beloofde dat er binnen een halfuur iemand zou komen. Daarna hoorde je alleen nog het zoemen van de lamp.

Nora bestudeerde haar veters. Tijn bestudeerde het plafond.

"Ik heb nog een halve reep," zei hij na een tijdje tegen het plafond.

"Je weet dat ik niet tegen noten kan."

"Er zitten geen noten in." Hij aarzelde. "Ik koop ze al heel lang niet meer met noten."

Nora keek op. Twee maanden lang had ze de zinnen geoefend die ze tegen hem wilde zeggen. Scherpe zinnen, met puntjes eraan. Nu kon ze er niet één meer vinden.

Ze gingen op de grond zitten en deelden de reep, ieder een blokje tegelijk, zodat het langer duurde. Toen de deuren opengingen, zei de monteur: "Sorry dat het zo lang duurde."

"Geeft niks," zeiden ze allebei.`, q: [
 ['conclusie', 'Waarom koopt Tijn geen repen met noten meer?', ['Hij houdt nog steeds rekening met Nora', 'Hij vindt noten niet lekker', 'Ze zijn te duur geworden', 'De winkel om de hoek verkoopt ze niet meer'], 'Nora kan niet tegen noten, en hij bleef daaraan denken.', '"Ik koop ze al heel lang niet meer met noten."'],
 ['woord', '"Scherpe zinnen, met puntjes eraan." Wat voor zinnen zijn dat?', ['Zinnen die pijn moeten doen', 'Zinnen met heel veel leestekens', 'Zinnen die grappig zijn', 'Zinnen die heel kort zijn'], 'Ze was boos en wilde hem raken.', 'Scherpe zinnen, met puntjes eraan.'],
 ['conclusie', 'Waarom eten ze één blokje tegelijk?', ['Ze willen dat dit moment nog even duurt', 'Ze hebben eigenlijk geen honger', 'De reep is heel hard', 'Ze zijn bang dat er noten in zitten'], 'Het moet langer duren. Ze vinden het fijn.', 'zodat het langer duurde'],
 ['conclusie', '"Geeft niks," zeiden ze allebei. Wat laat dat zien?', ['Ze hebben het weer goedgemaakt', 'Ze zijn boos op de monteur', 'Ze hebben niet geluisterd', 'Ze willen snel naar huis'], 'Het wachten heeft hun juist iets opgeleverd.', '"Geeft niks," zeiden ze allebei.'],
 ['samenvat', 'Hoe verandert de sfeer in het verhaal?', ['Van koel naar vriendschappelijk', 'Van vrolijk naar heel verdrietig', 'Van rustig naar gevaarlijk', 'Van gezellig naar boos'], 'Eerst kijken ze langs elkaar heen, later delen ze een reep.', 'Nora bestudeerde haar veters. Tijn bestudeerde het plafond.']] },
{ id: '8-slaap', soort: 'Betoog', titel: 'Laat de school later beginnen', tekst: `Om half negen zitten miljoenen leerlingen in de klas, maar hun hersenen liggen nog in bed. Dat is geen luiheid, het is biologie. Bij tieners maakt het lichaam het slaaphormoon melatonine later op de avond aan dan bij jonge kinderen of volwassenen. Ze vallen daardoor later in slaap, terwijl de wekker even vroeg gaat.

Scholen zouden daarom pas om half tien moeten beginnen. In verschillende landen is daar onderzoek naar gedaan. Leerlingen sliepen langer, kwamen minder vaak te laat en letten beter op.

Tegenstanders zeggen dat leerlingen dan gewoon later naar bed gaan. Dat klinkt logisch, maar in de meeste onderzoeken bleek het niet zo te zijn. Een sterker bezwaar is dat ouders op tijd naar hun werk moeten. Voor jonge kinderen is dat een echt probleem. Middelbare scholieren kunnen echter prima zelf de deur achter zich dichttrekken.

Natuurlijk kost het moeite om roosters, bussen en sportclubs aan te passen. Maar als we weten wat beter werkt, is "zo doen we het altijd" geen goed argument.`, q: [
 ['samenvat', 'Wat is de belangrijkste mening van de schrijver?', ['Scholen moeten later beginnen', 'Tieners moeten eerder naar bed', 'Ouders moeten later gaan werken', 'Sportclubs moeten verdwijnen'], 'Dat staat in de tweede alinea en in de titel.', 'Scholen zouden daarom pas om half tien moeten beginnen.'],
 ['verband', 'Welk bezwaar vindt de schrijver zelf het sterkst?', ['Ouders moeten op tijd naar hun werk', 'Leerlingen gaan dan nog later naar bed', 'Leerlingen zijn lui', 'De wekker gaat te vroeg'], 'Hij noemt het een "sterker bezwaar".', 'Een sterker bezwaar is dat ouders op tijd naar hun werk moeten.'],
 ['verband', 'Welk woord laat zien dat er een tegenstelling komt?', ['Echter', 'Daarom', 'Daardoor', 'Natuurlijk'], '"Echter" betekent hier: maar.', 'Middelbare scholieren kunnen echter prima zelf de deur achter zich dichttrekken.'],
 ['mening', 'Welke zin is een mening?', ['Scholen zouden pas om half tien moeten beginnen', 'Leerlingen sliepen langer', 'Tieners maken melatonine later aan', 'In verschillende landen is onderzoek gedaan'], '"Zouden moeten" laat zien wat de schrijver vindt.', 'Scholen zouden daarom pas om half tien moeten beginnen.'],
 ['conclusie', 'Wat bedoelt de schrijver met de laatste zin?', ['Gewoonte is geen reden om iets niet te verbeteren', 'Vroeger was alles beter', 'Je moet nooit iets veranderen', 'Roosters zijn niet belangrijk'], 'Hij vindt dat je moet kijken naar wat werkt.', 'is "zo doen we het altijd" geen goed argument']] },
{ id: '8-stroom', soort: 'Informatie', titel: 'Stroom voor een windstille dag', tekst: `Windmolens en zonnepanelen leveren steeds meer van onze elektriciteit. Dat is goed nieuws, want er komt geen CO2 bij vrij. Er is alleen één lastig punt: ze werken niet op bestelling. Op een zonnige middag in mei is er meer stroom dan we kunnen gebruiken. Op een donkere, windstille avond in januari is er veel te weinig.

Stroom moet precies op het moment dat hij gemaakt wordt ook gebruikt worden, of ergens worden opgeslagen. Daarvoor bestaan verschillende manieren. Grote batterijen zijn snel, maar duur, en ze zijn na enkele uren leeg. In landen met bergen pompt men water omhoog naar een stuwmeer. Is er stroom nodig, dan laat men het water door een turbine naar beneden stromen. Nederland is daar te vlak voor.

Een derde mogelijkheid is waterstof. Met overtollige stroom splits je water in waterstof en zuurstof. De waterstof bewaar je, bijvoorbeeld in lege zoutholtes diep onder de grond. Later kun je er weer stroom van maken. Een nadeel is dat er onderweg meer dan de helft van de energie verloren gaat.

Eén perfecte oplossing bestaat dus niet. Waarschijnlijk hebben we ze straks allemaal nodig.`, q: [
 ['woord', '"Ze werken niet op bestelling." Wat betekent dat hier?', ['Je kunt niet kiezen wanneer ze stroom leveren', 'Je kunt ze niet in een winkel kopen', 'Ze zijn vaak kapot', 'Ze worden te laat bezorgd'], 'Ze hangen af van zon en wind.', 'ze werken niet op bestelling'],
 ['vergelijk', 'Welk nadeel hoort bij waterstof?', ['Er gaat veel energie verloren', 'Het raakt na enkele uren op', 'Je hebt er hoge bergen voor nodig', 'Er komt CO2 bij vrij'], 'Dat staat aan het eind van de derde alinea.', 'dat er onderweg meer dan de helft van de energie verloren gaat'],
 ['verband', 'Waarom gebruikt Nederland geen stuwmeren voor opslag?', ['Er zijn geen bergen', 'Er is te weinig water', 'Het is te duur', 'Het water is te zout'], 'Je hebt hoogteverschil nodig.', 'Nederland is daar te vlak voor.'],
 ['woord', 'Wat betekent "overtollig"?', ['Meer dan je nodig hebt', 'Heel gevaarlijk spul', 'Net genoeg', 'Heel goedkoop'], 'Op een zonnige middag is er meer stroom dan nodig.', 'Met overtollige stroom splits je water'],
 ['samenvat', 'Welke zin vat de tekst samen?', ['Voor het opslaan van stroom zijn meerdere manieren nodig', 'Batterijen zijn de beste oplossing', 'We moeten stoppen met zonnepanelen', 'In januari is er altijd genoeg stroom'], 'De schrijver bespreekt drie manieren en zegt dat we ze allemaal nodig hebben.', 'Waarschijnlijk hebben we ze straks allemaal nodig.']] },
{ id: '8-meisje', soort: 'Verhaal', titel: 'Wat de rivier meenam', tekst: `Het water kwam 's nachts, zonder te kloppen. Toen Bas wakker werd, stonden zijn schoenen al te drijven.

Ze brachten alles naar boven: matrassen, de hond, de doos met foto's. Vader liep steeds opnieuw de trap af, tot zijn trui zwart was van de modder. "Laat de rest maar," zei moeder. Maar hij ging nog één keer. Hij kwam terug met de oude viool van opa, hoog boven zijn hoofd.

"Die kan niemand van ons bespelen," zei Bas.

"Nee," zei vader.

Drie dagen zaten ze op zolder. Buiten dreef de wereld voorbij: een tuinstoel, een appelboom, de brievenbus van de buren. Op de tweede avond pakte Bas de viool. Hij zette de stok op een snaar. Het klonk als een kat die in een deur zat. De hond begon te huilen. Moeder keek naar vader, vader keek naar moeder, en toen begonnen ze te lachen, voor het eerst sinds het water.

Nu, dertig jaar later, wordt Bas na een concert soms gevraagd hoe het begon. "Met een overstroming," zegt hij dan. De meeste mensen denken dat hij een grapje maakt.`, q: [
 ['woord', '"Het water kwam zonder te kloppen." Wat bedoelt de schrijver?', ['Niemand had het verwacht', 'De deur stond open', 'Het water was heel stil en ondiep', 'De buren hadden gewaarschuwd'], 'Het water wordt beschreven als een onverwachte bezoeker.', 'Het water kwam \'s nachts, zonder te kloppen.'],
 ['conclusie', 'Waarom redt vader de viool, denk je?', ['De viool herinnert aan opa', 'Hij wil hem verkopen', 'Hij kan er zelf heel goed op spelen', 'Bas had erom gevraagd'], 'Niemand kan erop spelen, dus de waarde zit in de herinnering.', 'de oude viool van opa'],
 ['conclusie', 'Wat is Bas later geworden?', ['Violist', 'Monteur', 'Schrijver', 'Schipper'], 'Hij geeft concerten, en het begon met de viool.', 'wordt Bas na een concert soms gevraagd hoe het begon'],
 ['verband', 'Waarom denken mensen dat hij een grapje maakt?', ['Het is een vreemd antwoord als je het verhaal niet kent', 'Bas lacht er altijd bij', 'Er zijn nooit overstromingen', 'Hij speelt heel vrolijke muziek'], 'Een overstroming en muziek lijken niets met elkaar te maken te hebben.', '"Met een overstroming," zegt hij dan.'],
 ['conclusie', 'Welke rol speelt de viool op zolder?', ['Hij brengt weer wat vrolijkheid', 'Hij zorgt voor ruzie', 'Hij wordt gebruikt om te stoken', 'Hij lokt redders naar het huis'], 'Door het valse geluid lachen ze voor het eerst weer.', 'voor het eerst sinds het water']] },
{ id: '8-t1', toets: true, soort: 'Informatie', titel: 'Waarom tijdzones bestaan', tekst: `Tot diep in de negentiende eeuw had bijna elke stad haar eigen tijd. Het was twaalf uur als de zon er het hoogst stond. In Enschede gebeurde dat ongeveer dertien minuten eerder dan in Middelburg. Niemand had daar last van, want reizen ging langzaam.

Dat veranderde met de komst van de trein. Hoe maak je een dienstregeling als op elk station de klok anders staat? Spoorwegen gingen daarom één tijd gebruiken voor het hele traject. In 1884 spraken landen op een conferentie in Washington af vanaf welke lijn je zou tellen: de lijn over Greenwich, bij Londen.

De aarde draait in 24 uur rond, dus zou je de wereld netjes in 24 stroken kunnen verdelen. In werkelijkheid lopen de grenzen grillig. China is bijna even breed als de Verenigde Staten, maar gebruikt één tijd. In het uiterste westen komt de zon daar in de winter pas rond tien uur op. En in Nepal loopt de klok een kwartier anders dan je zou verwachten.

Tijd is dus niet alleen een kwestie van zon en aarde, maar ook van afspraken.`, q: [
 ['verband', 'Waardoor werden de verschillende stadstijden een probleem?', ['Door de komst van de trein', 'Door de conferentie in Washington', 'Door een fout in de klokken', 'Door de grenzen van China'], 'Zonder vaste tijd kun je geen dienstregeling maken.'],
 ['conclusie', 'Waarom had men vroeger geen last van tijdverschillen?', ['Je was toch lang onderweg', 'Er waren geen klokken', 'De zon stond stil', 'Iedereen gebruikte de tijd van Londen'], 'Reizen ging langzaam, dus een paar minuten viel niet op.'],
 ['begrijpen', 'Waarom komt de zon in het westen van China zo laat op?', ['Het hele land gebruikt dezelfde tijd', 'Daar staan hoge bergen', 'Het is daar altijd winter', 'De klokken lopen er een paar uur achter'], 'Eén tijd voor een heel breed land.'],
 ['woord', 'De grenzen lopen "grillig". Wat betekent dat?', ['Onregelmatig', 'Kaarsrecht naar beneden', 'Gevaarlijk', 'Onzichtbaar'], 'Het tegenovergestelde van netjes verdeeld.'],
 ['samenvat', 'Wat is de belangrijkste gedachte van de tekst?', ['Hoe laat het is, bepalen mensen ook samen', 'Treinen moeten op tijd rijden', 'Greenwich is de mooiste plek van Londen', 'Elke stad zou weer een eigen tijd moeten krijgen'], 'Dat staat in de laatste zin.']] },
{ id: '8-t2', toets: true, soort: 'Verhaal', titel: 'De nieuwe', tekst: `"Dit is Vera," zei de mentor. "Ze komt uit Zwolle."

Vierentwintig gezichten. Vera koos het vriendelijkste uit en glimlachte ertegen. Het gezicht keek weg.

Dit was haar vierde school. Ze wist hoe het ging. In week één ben je interessant. In week twee ben je lucht. Daarna word je, met wat geluk, gewoon iemand. Haar moeder noemde het een avontuur. Haar moeder hoefde niet elke keer opnieuw te bedenken bij wie ze in de kantine ging zitten.

Om twaalf uur stond ze met haar dienblad stil. Alle tafels zaten vol, behalve één. Daar zat een jongen achter een dik boek. Op zijn tas zat een speldje: *Praat niet tegen me voor pagina 300*.

Vera ging zitten, haalde haar eigen boek uit haar tas en sloeg het open. Tien minuten lang zei niemand iets.

"Pagina 212," zei de jongen toen, zonder op te kijken.

"Ik zit op 40," zei Vera. "Neem je tijd."

Er trok iets aan zijn mondhoek. Vera sloeg een bladzijde om. Misschien, dacht ze, sla ik week twee dit keer over.`, q: [
 ['woord', '"In week twee ben je lucht." Wat bedoelt Vera?', ['Niemand let nog op je', 'Je voelt je licht en vrolijk', 'Je mag vaak naar buiten', 'Je bent ziek'], 'Iemand als lucht behandelen is doen of hij er niet is.'],
 ['conclusie', 'Hoe denkt Vera over de woorden van haar moeder?', ['Haar moeder begrijpt niet hoe moeilijk het is', 'Haar moeder heeft helemaal gelijk', 'Haar moeder moet ook naar school', 'Haar moeder is altijd vrolijk'], 'Haar moeder hoeft niet te bedenken bij wie ze gaat zitten.'],
 ['conclusie', 'Waarom zegt de jongen: "Pagina 212"?', ['Hij laat weten dat hij straks wel wil praten', 'Hij wil dat Vera weggaat', 'Hij zoekt een bladzijde', 'Hij leest zijn huiswerk voor'], 'Hij telt af naar pagina 300, waar praten mag.'],
 ['begrijpen', '"Er trok iets aan zijn mondhoek." Wat gebeurt er?', ['Hij moet bijna lachen', 'Hij heeft pijn aan zijn tand', 'Hij wordt boos', 'Hij eet iets vies'], 'Hij vindt haar antwoord leuk.'],
 ['conclusie', 'Hoe voelt Vera zich aan het eind?', ['Hoopvol', 'Wanhopig', 'Jaloers', 'Verveeld'], 'Ze denkt dat het deze keer misschien beter gaat.']] }]
};
