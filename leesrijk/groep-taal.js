/* School voor groep 3, 4, 5, 7 en 8: leestekens, zinnendictee en woorden. Groep 6 staat in cito-data.js en cito-woorden.js. Zelf geschreven. */
(function () {
  'use strict';
  var C6 = {}; (window.LR_CITO_TEKENS || []).forEach(function (d) { C6[d.id] = d; });
  function R(id, z, o) { var d = {}, k; for (k in C6[id] || {}) d[k] = C6[id][k]; d.id = id; if (z) d.z = z; for (k in o || {}) d[k] = o[k]; return d; }
  /* achter: eerst wat iemand zegt, dan wie het zegt. Alleen kiezen (een teken vóór het eerste woord kun je niet aantikken). */
  var ACHTER = { naam: 'Eerst zeggen, dan wie', kies: true, marks: [], vraag: 'Waar staan de tekens goed?', les: 'Staat eerst wat iemand zegt, en daarna wie het zegt? Dan komen alleen de gezegde woorden tussen aanhalingstekens. Het vraagteken of uitroepteken hoort erbij. Daarna ga je verder met een kleine letter.', vb: '‘Wil je thee?’ vraagt papa.' };
  window.LR_GROEP_TEKENS = {
    3: [
      R('zin', ['Ik zie een vis. Hij is rood.', 'De zon schijnt. Het is warm.', 'Mijn jas is nat. Ik ril.', 'De hond blaft. Er komt iemand.', 'Opa slaapt. Wij zijn stil.', 'Het is laat. Ik ga naar bed.', 'De bal rolt weg. Ik ren erheen.', 'Papa zingt. Dat klinkt mooi.', 'Ik heb een boek. Het is dik.', 'De kip eet. Zij pikt in het gras.'], { les: 'Een zin begint met een hoofdletter. Aan het eind staat een punt.', vb: 'Ik zie een vis. Hij is rood.' }),
      R('vraag', ['Waar is mijn schoen?', 'Heb jij een hond?', 'Hoe heet jouw juf?', 'Mag ik een appel?', 'Wie klopt daar?', 'Is de melk op?', 'Waarom huil je?', 'Kom je bij mij?', 'De kat zit op de mat.', 'Wij gaan naar het bos.', 'Ik lust graag soep.', 'Het raam staat open.', 'Mijn oma heeft een tuin.'], { naam: 'Punt of vraagteken', les: 'Wil je iets weten? Dan zet je een vraagteken. Vertel je iets? Dan zet je een punt.', vb: 'Heb jij een hond? Ik heb een kat.', marks: ['.', '?'] })],
    4: [
      R('zin', ['De bus is vol. Wij moeten staan.', 'Oma breit een sjaal. Hij wordt heel lang.', 'Het ijs smelt snel. Mijn hand plakt.', 'De juf leest voor. Het verhaal is spannend.', 'Mijn fiets is stuk. De band is lek.', 'De maan is rond. De lucht is donker.', 'Wij spelen buiten. Straks gaat het regenen.', 'De poes drinkt melk. Zij heeft dorst.', 'Ik zoek mijn pet. Hij ligt onder het bed.', 'De bakker staat vroeg op. Hij maakt brood.']),
      R('vraag', ['Hoe laat gaan wij eten?', 'Wie heeft mijn gum gepakt?', 'Kun jij al goed zwemmen?', 'Waar woont jouw opa?', 'Welke kleur vind jij mooi?', 'Wat een grote hond!', 'Pas op voor de trap!', 'Wat ben jij snel!', 'Kom hier!', 'Wat mooi!', 'De trein komt zo.', 'In de sloot zwemt een eend.', 'Morgen heb ik gym.', 'Mijn broer kan goed koken.'], { les: 'Vraag je iets? Zet een vraagteken. Roep je iets, of ben je verbaasd? Zet een uitroepteken. Vertel je iets? Zet een punt.', vb: 'Wie is daar? Wat leuk!' }),
      R('naam', ['Mijn vriend heet Omar.', 'Wij wonen in Breda.', 'De hond van Lisa blaft.', 'Morgen komt tante Els.', 'Mijn zus Noor zit in groep 7.', 'In Rotterdam zie je grote boten.', 'De juf vraagt het aan Tim.', 'Mijn oom rijdt naar Spanje.', 'Op zaterdag voetbalt Daan.', 'Wij gaan met Sara naar Texel.'], { les: 'Namen krijgen een hoofdletter. Dat geldt voor mensen, dieren met een naam, plaatsen en landen. Gewone woorden niet.', vb: 'Mijn vriend heet Omar.' })],
    5: [R('zin'), R('vraag'), R('naam'), R('rij')],
    7: [
      R('naam', ['De Franse bakker woont in Parijs.', 'Op Tweede Kerstdag eten wij bij oma.', 'De Middellandse Zee ligt onder Europa.', 'Het Rijksmuseum staat in Amsterdam.', 'In maart leert Yara Spaans van Pablo.', 'De Engelse trainer komt uit Londen.', 'Op zondag varen we over de Maas.', 'De Tweede Wereldoorlog eindigde in 1945.', 'Mijn buurman spreekt Turks en Duits.', 'In oktober reist Finn door Schotland.'], { les: 'Namen krijgen een hoofdletter, ook van gebouwen, zeeën en feestdagen. Woorden die van een land of plaats komen ook: Frans, Engelse. Dagen en maanden niet.', vb: 'De Franse bakker woont in Parijs.' }),
      R('pauze', ['Omdat de brug open stond, kwamen we te laat.', 'Ik ken het antwoord, maar ik zeg het niet.', 'Zodra de verf droog is, hangen we het schilderij op.', 'De winkel was dicht, dus we gingen naar huis.', 'Hoewel het stormde, voer de boot gewoon uit.', 'Als je de sleutel vindt, moet je me bellen.', 'Zij oefent elke dag, want ze wil de beste worden.', 'Terwijl papa kookte, dekte ik de tafel.', 'Nadat de gast vertrokken was, werd het stil.', 'De film duurde lang, toch verveelde ik me niet.'], { les: 'Zet een komma tussen twee delen die allebei een persoonsvorm hebben. Vaak staat hij vóór maar, want of dus, of tussen twee werkwoorden.', vb: 'Als je de sleutel vindt, moet je me bellen.' }),
      R('praat', ['De gids fluistert: ‘Blijf op het pad.’', 'Yara vraagt: ‘Wie heeft dit geschreven?’', 'De omroeper zegt: ‘De trein heeft vertraging.’', 'Mijn vader zuchtte: ‘Dit duurt eeuwen.’', 'De keeper schreeuwde: ‘Let op je man!’', 'Onze buurvrouw vroeg: ‘Kun je de planten water geven?’', 'De dokter zei: ‘Adem eens diep in.’', 'Bram riep: ‘Ik heb hem gevonden!’']),
      R('achter', ['‘Hoe laat vertrekt de boot?’ vroeg Milan.', '‘Blijf daar staan!’ riep de agent.', '‘Wie wil er een stuk taart?’ vraagt oma.', '‘Kijk eens naar boven!’ fluisterde de gids.', '‘Mag ik ook meedoen?’ vroeg het meisje.', '‘Wat een prachtig doelpunt!’ juichte de trainer.', '‘Heb je de deur op slot gedaan?’ vraagt mama.', '‘Geef hier die sleutel!’ schreeuwde de piraat.'], ACHTER)],
    8: [
      R('rij', ['Neem dit mee: een tent, een lamp, touw en regenkleding.', 'De vlag heeft drie kleuren: rood, wit en blauw.', 'Er deden vier landen mee: Spanje, Polen, Ierland en Noorwegen.', 'Dit heb je nodig: bloem, suiker, eieren en boter.', 'Hij noemde drie redenen: tijd, geld en veiligheid.', 'In de kist lagen oude spullen: munten, brieven, foto\'s en een horloge.', 'We bezochten drie steden: Gent, Brugge en Antwerpen.', 'Een krant heeft verschillende delen: nieuws, sport, weer en puzzels.'], { naam: 'Opsomming met dubbele punt', les: 'Kondig je een rijtje aan? Zet dan een dubbele punt. Tussen de dingen komen komma\'s, maar niet voor "en".', vb: 'De vlag heeft drie kleuren: rood, wit en blauw.', marks: ['.', ',', ':'], vraag: 'Waar staan de tekens goed?' }),
      R('pauze', ['De jongen die daar loopt, is mijn neef.', 'Hoewel ze moe was, fietste ze de hele berg op.', 'Het boek dat je zoekt, ligt op de bovenste plank.', 'Tenzij het onweert, gaat de wedstrijd gewoon door.', 'Hij gaf geen antwoord, omdat hij niet luisterde.', 'Voordat we vertrekken, controleren we de banden.', 'De trein die naar Utrecht rijdt, heeft vertraging.', 'Zolang de motor warm is, mag je hem niet aanraken.', 'Ik geloof je wel, maar ik wil het eerst zien.', 'Nu de dijk hoger is, blijft het dorp droog.'], { les: 'Zet een komma waar twee persoonsvormen naast elkaar staan, en meestal vóór maar, want, omdat en hoewel. Lees hardop: daar hoor je een rust.', vb: 'De jongen die daar loopt, is mijn neef.' }),
      R('praat', ['De burgemeester verklaarde: ‘De brug blijft vannacht gesloten.’', 'Mijn oma zegt altijd: ‘Morgen is er weer een dag.’', 'De verslaggever vroeg: ‘Hoe voelt het om te winnen?’', 'Op het bordje stond: ‘Verboden het gras te betreden.’', 'De kapitein brulde: ‘Iedereen aan dek!’', 'Zij antwoordde: ‘Daar moet ik over nadenken.’', 'De rechter vroeg: ‘Waar was u die avond?’', 'Tim mompelde: ‘Het was mijn schuld.’']),
      R('achter', ['‘Waarom heeft niemand dit gemeld?’ vroeg de directeur.', '‘Laat dat touw los!’ brulde de schipper.', '‘Kunt u dat nog eens herhalen?’ vroeg de verslaggever.', '‘Wat heb jij een geluk gehad!’ zei de monteur.', '‘Is er een dokter in de zaal?’ riep de presentator.', '‘Niemand verlaat het gebouw!’ beval de inspecteur.', '‘Hoeveel stemmen waren er tegen?’ wilde Lina weten.', '‘Eindelijk zijn we er!’ juichte de hele bus.'], ACHTER)]
  };

  /* ---------- dictee: categorie: zinnen met {woord} ---------- */
  function D(o) { var l = []; Object.keys(o).forEach(function (k) { o[k].split('|').forEach(function (z) { l.push([k, z.trim()]); }); }); return l; }
  window.LR_GROEP_DICTEE = {
    extra: {
      kort: { naam: 'Kort hakwoord', rule: 'Hak het woord in stukjes: k-a-t. Schrijf elke klank op.', mark: '' },
      lang: { naam: 'Woord met een lange klank', rule: 'Hoor je aa, ee, oo of uu in een kort woord? Schrijf twee letters: maan, been.', mark: 'aa|ee|oo|uu' },
      tweekl: { naam: 'Klank van twee letters', rule: 'oe, ie, eu, ui, ij en ei zijn één klank, maar je schrijft twee letters.', mark: 'oe|ie|eu|ui|ij|ei|ou|au' },
      mmk: { naam: 'Twee letters vooraan', rule: 'Hak goed: s-t-oel. Je hoort eerst twee medeklinkers.', mark: '^[bcdfghjklmnprstvwz]{2,3}' },
      kmm: { naam: 'Twee letters achteraan', rule: 'Hak goed tot het eind: k-a-s-t. Vergeet de laatste letter niet.', mark: '[bcdfghjklmnprstvwz]{2}$' },
      sch: { naam: 'Woord met sch', rule: 'Je hoort s-g, je schrijft sch.', mark: 'sch' },
      fvsz: { naam: 'F wordt v, s wordt z', rule: 'Eén huis, twee huizen. Eén brief, twee brieven.', mark: '[vz](?=en$|e$)' },
      heid: { naam: 'Woord met -heid of -teit', rule: 'Aan het eind schrijf je -heid of -teit, met een korte ei.', mark: 'heid|teit' },
      tussenn: { naam: 'Tussen-n', rule: 'Is het eerste deel alleen meervoud op -en? Dan schrijf je -en- ertussen: pannen, dus pannenkoek.', mark: 'en(?=[a-z]{3,}$)' },
      dubbel: { naam: 'Samengesteld woord', rule: 'Schrijf allebei de woorden goed, ook als je een letter niet hoort.', mark: '' },
      vd: { naam: 'Voltooid deelwoord', rule: 'Maak het langer: gemaakte, gespeelde. Dan hoor je of er een t of een d komt.', mark: '[td]$' },
      isch: { naam: 'Woord met -isch(e)', rule: 'Je hoort ies, je schrijft isch.', mark: 'isch' },
      iaal: { naam: 'Woord met -iaal, -ieel of -eel', rule: 'Je hoort sj of tj: speciaal, officieel. Schrijf een c of t met i.', mark: 'ciaal|tiaal|cië|tieel|ieel' },
      weet: { naam: 'Onthoudwoord', rule: 'Hier helpt geen regel. Kijk goed, dek het af en schrijf het nog eens.', mark: '' },
      bijv: { naam: 'Zo kort mogelijk', rule: 'Een voltooid deelwoord vóór een ding schrijf je zo kort mogelijk: de verbrande taart, de geplante boom.', mark: '[td]e$' }
    },
    3: D({
      kort: 'De {kat} zit op de stoel.|Ik doe mijn {jas} aan.|De {zon} is geel.|In de {pan} zit soep.|Er zit een {vis} in de kom.|De {bus} is rood.',
      lang: 'Ik zie de {maan}.|Mijn {been} doet pijn.|Wij zitten in een {boot}.|De {muur} is wit.|Ik snijd het {brood}.|De {kaas} is op.',
      tweekl: 'Mijn {boek} ligt op tafel.|De {deur} is open.|Dit is mijn {huis}.|Ik heb een {fiets}.|Mijn {neus} is koud.|De {geit} eet gras.|De {vrouw} lacht.|Ik {kijk} naar buiten.',
      mmk: 'Ik zit op een {stoel}.|De {klok} tikt.|De {trein} is laat.|Er kruipt een {slak} op het pad.|De {bloem} is mooi.|De {vlag} is blauw.',
      kmm: 'De jas hangt in de {kast}.|De {wolf} is grijs.|Het {feest} is om drie uur.|Ik drink {melk}.|Hij {loopt} naar school.',
      sch: 'Mijn {schoen} is los.|Het {schip} vaart weg.|Het {schaap} geeft wol.' }),
    4: D({
      zing: 'De {slang} ligt in de zon.|Zij draagt een {ring}.|Ik was mijn {wangen}.', lucht: 'In de {nacht} schijnt de maan.|Doe het {licht} maar uit.|Ik {dacht} aan jou.',
      plank: 'Wij zitten op een {bank}.|Het boek staat op de {plank}.|De kraan is {blinkend} schoon.', eer: 'De {beer} slaapt in zijn hol.|Ik hoor iets met mijn {oor}.|Welke {kleur} heeft jouw jas?',
      aai: 'De {haai} zwemt in zee.|Dat is een {mooi} verhaal.|De koe {loeit} in de wei.', eeuw: 'Buiten ligt {sneeuw}.|Mijn schoenen zijn {nieuw}.|De {leeuw} brult hard.',
      langer: 'De {hond} rent weg.|In de zee zit {zout}.|Ik lig in mijn {bed}.|Er loopt een {krab} op het strand.', voor: 'Oma komt op {bezoek}.|Wij vinden het {gebak} lekker.|Ik {vertel} een grap.|Ik {begin} met lezen.',
      sch: 'De {schaar} ligt in de la.|Ik {schrijf} een brief.|De {school} is uit.', klank: 'De {bomen} zijn kaal.|Ik heb twee {poppen}.|Wij {lopen} naar huis.|De {katten} spelen.', weet: 'Ik heb een {zusje}.|Mijn {vader} kookt.' }),
    5: D({
      klank: 'De {vogels} zitten in de boom.|Er staan {letters} op het bord.|Wij {spelen} op het plein.|De {emmer} is vol.|Er liggen {schelpen} op het strand.', fvsz: 'Er staan {rozen} in de vaas.|De {duiven} zitten op het dak.|Mijn {neven} komen logeren.',
      langer: 'Het {paard} staat in de wei.|Er ligt {goud} in de kist.|Mijn {hemd} is te klein.|Het {web} hangt vol druppels.', achter: 'Het was een {gezellig} feest.|Dat is een {moeilijk} woord.|Mijn broer is {aardig}.|De soep smaakt {heerlijk}.',
      klein: 'Er staat een {boompje} in de tuin.|Ik heb een {koekje} gepakt.|Zij woont in een klein {huisje}.|Er zit een {knoopje} los.', kilo: 'Een {liter} melk is genoeg.|Hij speelt {gitaar}.|Wij zagen een {olifant}.|De {familie} zit aan tafel.',
      cent: 'Ik heb nog één {cent}.|Teken een {cirkel} op het bord.|De {citroen} is zuur.', cola: 'De {clown} valt op zijn neus.|Wij staan op een {camping}.|Ik drink geen {cola}.', meerv: 'Er rijden veel {auto\'s} op de weg.|Wij aten twee {pizza\'s}.', politie: 'Wij gaan op {vakantie}.|De juf geeft {informatie}.', aai: 'Wij {roeien} over het meer.', zing: 'De {jongens} voetballen.|De {koningin} zwaait.' }),
    7: D({
      tussenn: 'Wij bakken een {pannenkoek}.|De {bessenstruik} hangt vol.|Er staat een {boekenkast} in de gang.|De {paardenstal} is schoon.|Oma maakt een {krentenbrood}.', heid: 'De {gezondheid} van het dier is goed.|Hij kreeg veel {vrijheid}.|De {kwaliteit} van de foto is slecht.|Dat is een {bijzonderheid}.',
      vd: 'De soep is {gekookt}.|Zij heeft de deur {geverfd}.|Wij zijn vorige maand {verhuisd}.|Hij heeft hard {gewerkt}.|De brief is {bezorgd}.|Zij heeft het geld {geteld}.', isch: 'De {elektrische} fiets is snel.|Wij zagen {tropische} vissen.|Dat is een {historische} plek.',
      trema: 'De {coördinaten} staan op de kaart.|Wij gaan naar {Italië}.|De {reünie} was gezellig.', chef: 'De {chauffeur} stopt bij de halte.|Er ligt een {brochure} op tafel.|De {parachute} ging open.',
      thee: 'In de {bibliotheek} is het stil.|De {theorie} klinkt logisch.|Wij leren over {thema\'s} uit het nieuws.', garage: 'Er ligt een berg {bagage}.|De {etalage} is mooi versierd.', politie: 'De {organisatie} was goed.|Er was veel {concurrentie}.', cent: 'Zij kreeg een {certificaat}.|Het {concert} begint om acht uur.', weet: 'Dat is {waarschijnlijk} waar.|Hij kwam {onmiddellijk}.|Wij hebben {interesse} in muziek.', dubbel: 'De {fietstocht} duurt drie uur.|Wij wachten in de {wachtkamer}.' }),
    8: D({
      tussenn: 'Er staat een {hondenhok} in de tuin.|Hij woont in een {bejaardentehuis}.|Er hangt een {spinnenweb} in de hoek.|Wij dronken {druivensap}.|De {ruggengraat} beschermt de zenuwen.', bijv: 'Wij gooiden de {verbrande} taart weg.|De {geplante} bomen groeien goed.|De {vergrote} foto hangt aan de muur.|De {verwachte} regen bleef uit.|De {beantwoorde} brieven liggen hier.',
      vd: 'Er is een ongeluk {gebeurd}.|Hij heeft de rekening {betaald}.|Wij hebben elkaar {ontmoet}.|De auto is {verkocht}.|Zij heeft een pakket {besteld}.|Het schip is {gestrand}.', iaal: 'Dit is een {speciaal} geval.|Het {officiële} bericht komt morgen.|Hij kreeg {financiële} hulp.|Dat is {essentieel} voor het plan.', heid: 'De {verantwoordelijkheid} ligt bij de leider.|De {universiteit} staat in Leiden.|Er was veel {onzekerheid}.',
      isch: 'Dat was een {tragisch} ongeval.|Zij stelt {kritische} vragen.|De {economische} groei is laag.', trema: 'De {egoïst} denkt alleen aan zichzelf.|Er zijn {tweeëntwintig} deelnemers.|De {industrieën} groeien.', cadeau: 'Het {niveau} van de cursus is hoog.|Op het {plateau} staan glazen.', chef: 'De {champignon} groeit in het donker.|Er staat een {machinist} op het perron.|Er staat een {douchecabine} in de badkamer.',
      weet: 'Dat gebeurt {tegelijkertijd}.|Er is een {enthousiaste} groep.|Er is een {interessant} programma.|Het was {vanzelfsprekend}.|Er werd {gediscussieerd} over het plan.' })
  };

  /* ---------- woorden: [woord, betekenis, zin met {woord}, zin met ___ ] per setje van 5 ---------- */
  function W(s) { return s.trim().split('\n\n').map(function (b) { return b.trim().split('\n').map(function (l) { return l.trim().split('|'); }); }); }
  window.LR_GROEP_WOORDEN = {
    3: W(`
de tak|een arm van een boom|De vogel zit op een {tak}. De boom beweegt.|In de boom breekt een ___ af.
de staart|het lange stuk achter aan een dier|De hond is blij. Zijn {staart} zwaait heen en weer.|De kat likt haar ___.
de deken|een warm kleed voor op je bed|Ik heb het koud. Ik trek de {deken} over me heen.|Het is koud in bed. Ik pak een extra ___.
de emmer|een bak met een hengsel voor water|Papa doet water in de {emmer}. Hij gaat de auto wassen.|Ik vul de ___ met water en zand.
de bakker|iemand die brood maakt|De {bakker} haalt het brood uit de oven.|Wij kopen vers brood bij de ___.

plakken|vastmaken met lijm|Ik wil de foto in mijn boek {plakken}. Waar is de lijm?|Met lijm kun je papier ___.
gluren|stiekem kijken|Niet {gluren}! Doe je ogen dicht, het is een verrassing.|Tim staat achter de deur te ___ naar het cadeau.
rillen|bibberen van de kou|Saar is nat van de regen. Ze staat te {rillen}.|Zonder jas sta je in de sneeuw te ___.
fluisteren|heel zacht praten|De baby slaapt. We moeten {fluisteren}.|Bij een geheim moet je zachtjes ___ in mijn oor.
klimmen|omhoog gaan met handen en voeten|De aap kan goed {klimmen}. Hij zit al boven in de boom.|Met een ladder kun je op het dak ___.

moe|je wilt slapen|Ik heb de hele dag gerend. Nu ben ik {moe}.|Ik gaap en ga naar bed, want ik ben ___.
steil|heel schuin omhoog|De berg is {steil}. Ik kan bijna niet naar boven.|Fietsen gaat zwaar op een weg die zo ___ is.
glad|je glijdt er snel uit|Er ligt ijs op de stoep. Het is {glad}.|Pas op, je valt! De vloer is nat en ___.
stevig|sterk, het gaat niet snel stuk|De doos is {stevig}. Je kunt erop staan.|Dit touw breekt niet, het is heel ___.
nieuwsgierig|je wilt iets heel graag weten|Wat zit er in het pak? Bo is {nieuwsgierig}.|Ze vraagt steeds wat het geheim is, zo ___ is ze.

het dorp|een plek met huizen, kleiner dan een stad|Opa woont in een {dorp}. Er is één winkel.|Een ___ is kleiner dan een stad.
de oever|de kant van een rivier|Wij zitten aan de {oever}. Onze voeten hangen in het water.|De boot ligt vast aan de ___ van de rivier.
het nest|een bedje dat een vogel maakt|In het {nest} liggen drie eitjes.|De merel bouwt een ___ van takjes.
de schaduw|een donkere plek waar de zon niet komt|De zon is heet. Wij zitten in de {schaduw} van een boom.|Onder de parasol zit je lekker in de ___.
de brug|een weg over het water|De auto rijdt over de {brug}. Eronder vaart een boot.|Wij lopen over een ___ naar de andere kant van het water.

straks|over een poosje|Nu eten we. {Straks} gaan we spelen.|Eerst werken, en ___ mag je buiten spelen.
gisteren|de dag voor vandaag|{Gisteren} was ik jarig. Vandaag is het feest voorbij.|Vandaag is het dinsdag, dus ___ was het maandag.
samen|met elkaar|De kast is zwaar. {Samen} kunnen we hem tillen.|Alleen lukt het niet, maar ___ kunnen we het wel.
overal|op alle plekken|Ik zoek mijn sok. Ik heb {overal} gekeken.|In het hele huis ligt zand. Het ligt echt ___!
bijna|nog net niet|Ik ben {bijna} klaar. Nog één som.|Nog één nachtje slapen, dan is het ___ zover.`),
    4: W(`
de oogst|wat de boer van het land haalt|De boer is blij met de {oogst}. De hele schuur ligt vol met aardappels.|Door de droogte was de ___ van het graan dit jaar klein.
de bagage|koffers en tassen voor op reis|Papa legt de {bagage} achter in de auto. Nu kunnen we vertrekken.|Op het vliegveld wachten we op onze ___.
het gereedschap|dingen waarmee je iets maakt, zoals een hamer|De timmerman pakt zijn {gereedschap}: een hamer, een zaag en een tang.|Zonder ___ kun je de kast niet in elkaar zetten.
de voorraad|wat je bewaart voor later|De eekhoorn legt een {voorraad} noten aan. Die eet hij in de winter.|We hebben nog een grote ___ rijst in de kelder.
de bezoeker|iemand die ergens komt kijken|Elke {bezoeker} van het museum krijgt een kaartje.|De dierentuin gaf de duizendste ___ een bos bloemen.

verzamelen|bij elkaar zoeken en bewaren|Lina gaat schelpen {verzamelen}. Ze heeft al een hele doos vol.|Mijn opa houdt van postzegels ___.
verdwalen|de weg kwijtraken|In het grote bos kun je {verdwalen}. Neem dus een kaart mee.|Blijf bij mij, anders kun je in de stad ___.
herstellen|weer goed maken|De fietsenmaker kan mijn fiets {herstellen}. Morgen rijdt hij weer.|De monteur kan de kapotte wasmachine nog ___.
waarschuwen|zeggen dat er gevaar is|Het bord moet ons {waarschuwen}: pas op, glad!|Als er brand is, moet je meteen iedereen ___.
voorspellen|zeggen wat er gaat gebeuren|Het weerbericht kan {voorspellen} of het morgen regent.|Niemand kan ___ wie de wedstrijd gaat winnen.

ondiep|je kunt er makkelijk staan, het water is laag|Het water is hier {ondiep}. Het komt maar tot mijn knieën.|Kleuters zwemmen in een bad dat heel ___ is.
breekbaar|gaat snel kapot|Pas op met die doos. De glazen zijn {breekbaar}.|Een vaas van dun glas is erg ___.
kostbaar|heel veel geld waard|De ketting is {kostbaar}. Hij ligt in een kluis.|Die oude ring van goud is erg ___.
verlegen|je durft niet goed iets te zeggen|Omar is {verlegen}. Hij verstopt zich achter zijn moeder.|Ze durft niet voor de klas te praten, want ze is ___.
geduldig|je kunt goed wachten|De visser is {geduldig}. Hij zit al drie uur stil.|Als je rustig op je beurt wacht, ben je ___.

de afspraak|iets wat je samen hebt gezegd te doen|We hebben een {afspraak}: om drie uur bij de brug.|Ik moet weg, want ik heb een ___ bij de tandarts.
de prijs|wat iets kost|De {prijs} van dit boek is tien euro.|Op het kaartje staat de ___ van de trui.
de vergissing|iets wat je per ongeluk fout doet|Sorry, dat was een {vergissing}. Ik pakte jouw jas in plaats van de mijne.|Hij belde het verkeerde nummer. Het was een ___.
de ruimte|plek|Er is geen {ruimte} meer in de kast. Hij is helemaal vol.|Schuif eens op, dan is er ___ voor mij op de bank.
het geluid|wat je hoort|Ik hoorde een vreemd {geluid} op zolder. Was het een muis?|Zet de radio zachter, het ___ staat te hard.

vooral|het meest|Ik lust veel fruit, maar {vooral} aardbeien.|In de zomer is het hier druk, ___ op zondag.
voorzichtig|goed opletten dat er niets fout gaat|Loop {voorzichtig}, de trap is smal.|Draag de volle kop thee heel ___ naar de tafel.
eindelijk|na lang wachten|De bus is er {eindelijk}! We stonden er al een uur.|Na drie weken regen schijnt de zon ___ weer.
allemaal|iedereen of alles, niemand of niets uitgezonderd|De kinderen doen {allemaal} mee. Niemand blijft zitten.|De koekjes zijn ___ op. Er is er niet één over.
opnieuw|nog een keer|De toren is omgevallen. We bouwen hem {opnieuw}.|Het lukte niet, dus begin maar ___.`),
    5: W(`
het gevolg|wat er daarna door gebeurt|Het had dagen geregend. Het {gevolg} was dat de kelder onder water stond.|Hij at te veel snoep. Het ___ was buikpijn.
de oorzaak|waardoor iets gebeurt|De brandweer zoekt de {oorzaak} van de brand. Was het een kaars?|Niemand weet waardoor de stroom uitviel. De ___ is onbekend.
het bewijs|iets waaraan je ziet dat het waar is|De voetafdruk is het {bewijs} dat er een vos in de tuin was.|Zonder ___ kun je niet zeggen dat hij de dader is.
de omgeving|alles wat dichtbij ligt|In de {omgeving} van ons huis is een bos, een meer en een kasteel.|We fietsten een rondje door de ___ van het dorp.
de bewoner|iemand die ergens woont|Elke {bewoner} van de flat kreeg een brief over de lift.|De oudste ___ van dit huis is honderd jaar.

verbazen|je laten denken: hé, wat gek|De goochelaar wil zijn publiek {verbazen}. Hoe kan dat konijn weg zijn?|Dat je dit al kunt! Je blijft me ___.
beschermen|zorgen dat iemand niets overkomt|Een helm moet je hoofd {beschermen} als je valt.|De egel rolt zich op om zijn zachte buik te ___.
vervoeren|van de ene plek naar de andere brengen|Vrachtwagens {vervoeren} groente naar de winkels.|Met dit schip kun je honderden auto's over zee ___.
vergroten|groter maken|Met een loep kun je kleine letters {vergroten}.|De school wil het plein ___, zodat er meer plek is.
bereiken|aankomen waar je wilt zijn|Na zes uur lopen {bereiken} we de top van de berg.|Als we nu vertrekken, ___ we het dorp voor het donker.

zorgvuldig|precies en met aandacht|Zij plakt de scherven {zorgvuldig} aan elkaar. Je ziet er niets meer van.|Lees de vragen ___, dan maak je minder fouten.
tevreden|blij met hoe het is|De juf is {tevreden}. Iedereen heeft goed gewerkt.|Hij wilde geen groter huis. Hij was ___ met wat hij had.
ouderwets|van vroeger, niet meer van nu|Oma heeft een {ouderwetse} telefoon met een draaischijf.|Een brief met een ganzenveer schrijven is ___.
beroemd|heel veel mensen kennen hem of haar|De zanger is {beroemd}. Overal vragen mensen om een foto.|Door dat ene schilderij werd zij over de hele wereld ___.
overbodig|niet nodig|In de zomer is een dikke jas {overbodig}.|Het is al licht buiten, dus die lamp is ___.

de deskundige|iemand die er heel veel van weet|Een {deskundige} van het museum zag meteen dat het schilderij echt was.|Voor dit moeilijke probleem vragen we een ___ om hulp.
de tegenstander|degene tegen wie je speelt|Onze {tegenstander} was sterker. We verloren met 5-1.|Voor de wedstrijd geef je je ___ een hand.
de getuige|iemand die iets heeft zien gebeuren|Een {getuige} zag de dief door het raam klimmen en belde de politie.|De agent praat met een ___ die het ongeluk heeft gezien.
de vrijwilliger|iemand die helpt zonder geld te krijgen|Een {vrijwilliger} schenkt koffie in het ziekenhuis. Hij krijgt er niets voor.|Zij werkt als ___ in het asiel, dus ze krijgt geen loon.
de voorganger|degene die het vóór jou deed|Onze nieuwe juf is strenger dan haar {voorganger}.|De burgemeester bedankte zijn ___, die twaalf jaar had gewerkt.

tijdelijk|voor een korte tijd|De winkel zit {tijdelijk} in een tent. Volgende maand gaat hij terug.|De weg is ___ dicht. Morgen mag je er weer langs.
regelmatig|vaak, met ongeveer evenveel tijd ertussen|Je moet planten {regelmatig} water geven, bijvoorbeeld twee keer per week.|Ga ___ naar de tandarts, elk halfjaar.
gelijktijdig|op hetzelfde moment|De twee lopers kwamen {gelijktijdig} over de streep. Ze kregen allebei goud.|Alle lampen gingen ___ aan, niet na elkaar.
vermoedelijk|waarschijnlijk, maar niet zeker|De hond is {vermoedelijk} door het gat in het hek gekropen.|We weten het niet zeker, maar het schip is ___ honderd jaar oud.
uiteindelijk|na een hele tijd|Hij probeerde alle sleutels. {Uiteindelijk} ging de deur open.|We twijfelden lang, maar ___ kozen we de blauwe.`),
    7: W(`
stimuleren|aansporen om iets te doen|De gemeente wil fietsen {stimuleren}. Wie de auto laat staan, krijgt korting.|Met een beloning kun je kinderen ___ om meer te lezen.
beïnvloeden|ervoor zorgen dat iemand of iets verandert|Reclame kan {beïnvloeden} wat je koopt, ook als je dat niet merkt.|Slecht weer kan je humeur ___.
analyseren|iets precies onderzoeken door het in stukken te bekijken|De trainer gaat de wedstrijd {analyseren}. Hij bekijkt elke aanval opnieuw.|Onderzoekers ___ het water om te zien welke stoffen erin zitten.
verwaarlozen|er niet goed voor zorgen|Als je planten blijft {verwaarlozen}, gaan ze dood.|Hij was zo druk dat hij zijn vrienden begon te ___.
compenseren|goedmaken met iets anders|Om de verloren tijd te {compenseren}, werkten ze op zaterdag door.|Mijn lamme arm kan ik ___ door mijn andere arm meer te gebruiken.

duurzaam|goed voor de aarde en lang bruikbaar|Een {duurzaam} huis heeft zonnepanelen en dikke muren.|Spullen repareren in plaats van weggooien is ___.
nauwkeurig|heel precies|Een horlogemaker werkt {nauwkeurig}. Eén foutje en het klokje loopt niet.|Meet het tot op de millimeter, dus heel ___.
kwetsbaar|snel te beschadigen of te raken|Pasgeboren vogels zijn {kwetsbaar}. Ze kunnen nog niet vluchten.|Zonder schild is een schildpad ___ voor roofdieren.
omstreden|mensen zijn het er niet over eens|Het plan voor de nieuwe weg is {omstreden}. De ene helft is voor, de andere helft boos.|Het besluit is ___: er zijn evenveel voorstanders als tegenstanders.
tegenstrijdig|het een klopt niet met het ander|De getuigen vertelden {tegenstrijdige} verhalen. De auto was rood, zei de een. Blauw, zei de ander.|Eerst zeg je ja en dan nee. Dat is ___.

het argument|een reden waarmee je iemand wilt overtuigen|Haar beste {argument} voor een hond was: dan beweeg ik elke dag.|"Omdat ik het zeg" is geen sterk ___.
de conclusie|wat je na nadenken of onderzoek vaststelt|Alle planten in het donker gingen dood. De {conclusie}: planten hebben licht nodig.|Aan het eind van je werkstuk schrijf je je ___.
het standpunt|wat je van iets vindt|Mijn {standpunt} is duidelijk: ik ben tegen huiswerk.|In een debat verdedigt ieder zijn eigen ___.
de aanleiding|wat ervoor zorgt dat iets begint|Een omgevallen glas was de {aanleiding} voor de ruzie.|De directe ___ voor het onderzoek was een brief van een ouder.
de voorwaarde|iets wat eerst in orde moet zijn|Je mag mee, op één {voorwaarde}: je huiswerk is af.|Een zwemdiploma is een ___ om mee te mogen zeilen.

de meerderheid|meer dan de helft|De {meerderheid} van de klas koos voor een museum: 18 van de 25.|Een voorstel wordt aangenomen als een ___ voor stemt.
de bevolking|alle mensen die in een gebied wonen|De {bevolking} van de stad groeide tot een miljoen mensen.|Tijdens de overstroming werd de hele ___ van het eiland geëvacueerd.
de grondstof|materiaal waar je iets van maakt|Hout is de {grondstof} voor papier.|Olie is een belangrijke ___ voor plastic.
de samenleving|alle mensen die samen in een land leven, met hun regels|In onze {samenleving} mag iedereen zijn mening geven.|Wie anderen helpt, draagt iets bij aan de ___.
het klimaat|het weer over een lange tijd gemeten|Het {klimaat} in de woestijn is heet en droog, jaar na jaar.|Eén warme dag zegt weinig over het ___.

desondanks|toch, ook al verwacht je dat niet|Het regende de hele dag. {Desondanks} was het feest een succes.|Hij had koorts en ging ___ naar zijn werk.
bovendien|daar komt ook nog bij|De trein is sneller en {bovendien} goedkoper dan de auto.|Ik heb geen tijd, en ___ heb ik er geen zin in.
aanvankelijk|in het begin|{Aanvankelijk} vond ze schaken saai, maar nu speelt ze elke dag.|Het leek ___ makkelijk, later bleek het lastig.
uitsluitend|alleen maar|Deze ingang is {uitsluitend} voor personeel. Bezoekers mogen er niet in.|Een panda eet bijna ___ bamboe.
geleidelijk|langzaam, stukje bij beetje|Het water steeg {geleidelijk}, een paar centimeter per uur.|Je went ___ aan de kou, niet in één keer.`),
    8: W(`
relativeren|inzien dat iets niet zo erg of belangrijk is|Zij kan goed {relativeren}. "Het is maar een spelletje," zei ze na het verlies.|Wie zijn eigen problemen kan ___, maakt zich minder druk.
legitimeren|laten zien wie je bent met een paspoort of kaart|Bij de ingang moet je je {legitimeren}. Heb je je paspoort bij je?|De agent vroeg de man zich te ___.
concluderen|na nadenken vaststellen|Uit de sporen kon de speurder {concluderen} dat de dief links was.|Je mag pas iets ___ als je alle gegevens hebt bekeken.
censureren|verbieden dat iets wordt gepubliceerd of getoond|De dictator liet kranten {censureren}. Kritische stukken werden zwart gemaakt.|In een vrij land mag de regering het nieuws niet ___.
anticiperen|van tevoren rekening houden met wat komt|Een goede keeper kan {anticiperen}. Hij staat al in de hoek voordat de bal komt.|Door extra voorraad te kopen ___ de winkels op de drukte.

objectief|zonder je eigen mening erin|Een scheidsrechter moet {objectief} zijn, ook als zijn neefje meespeelt.|Een nieuwsbericht hoort ___ te zijn, een column niet.
representatief|een goed voorbeeld van de hele groep|Tien vrienden ondervragen is niet {representatief} voor heel Nederland.|Voor een ___ onderzoek heb je mensen van alle leeftijden nodig.
complex|ingewikkeld, met veel onderdelen|De menselijke hersenen zijn heel {complex}. Zelfs geleerden begrijpen ze niet helemaal.|Het probleem heeft veel oorzaken en is dus erg ___.
abstract|niet iets wat je kunt zien of aanraken|"Vrijheid" is een {abstract} begrip. Een fiets kun je vastpakken, vrijheid niet.|Liefde en tijd kun je niet aanraken. Zulke woorden zijn ___.
flexibel|kan zich makkelijk aanpassen|Mijn baas is {flexibel}. Ik mag ook 's avonds werken.|Een rubberen buis is ___, een ijzeren buis niet.

de hypothese|een voorspelling die je gaat onderzoeken|Onze {hypothese} was dat muziek helpt bij leren. Na de proef bleek dat niet zo te zijn.|Voordat je het experiment doet, schrijf je je ___ op.
het perspectief|vanuit wie je iets bekijkt|Het verhaal wordt verteld vanuit het {perspectief} van de hond.|Bekijk de ruzie ook eens vanuit het ___ van je broer.
de nuance|een klein, maar belangrijk verschil|Hij zei niet "nooit" maar "bijna nooit". Die {nuance} is belangrijk.|Het is niet zwart of wit; er zit een ___ in.
het dilemma|een keuze waarbij beide kanten nadelen hebben|Hij stond voor een {dilemma}: de waarheid zeggen of zijn vriend beschermen.|Kiezen tussen twee kwaden heet een ___.
de tendens|de richting waarin iets zich ontwikkelt|Er is een {tendens} dat mensen minder vlees eten. Elk jaar daalt het een beetje.|De cijfers laten een stijgende ___ zien.

de democratie|bestuur waarbij het volk kiest|In een {democratie} mag je stemmen op wie het land bestuurt.|Vrije verkiezingen horen bij een ___.
de grondwet|de belangrijkste wet van een land|In de {grondwet} staat dat iedereen gelijk behandeld moet worden.|Alle andere wetten moeten passen bij de ___.
de emigrant|iemand die zijn land verlaat om elders te wonen|De {emigrant} zwaaide naar de kade. Hij zou in Canada een nieuw leven beginnen.|Na de oorlog vertrok menig ___ per boot naar Australië.
de concurrent|een ander bedrijf of iemand die hetzelfde wil bereiken|De bakker verlaagde zijn prijzen, want zijn {concurrent} aan de overkant was goedkoper.|Het nieuwe warenhuis is een ___ van de oude winkels.
de subsidie|geld van de overheid om iets mogelijk te maken|Dankzij {subsidie} van de gemeente kon het buurthuis openblijven.|Voor zonnepanelen kon je ___ aanvragen bij de overheid.

daarentegen|juist wel of juist niet, als tegenstelling|Mijn broer is heel netjes. Ik {daarentegen} laat alles slingeren.|In het noorden regende het. Het zuiden had ___ de hele dag zon.
vooralsnog|voorlopig, zolang er niets verandert|De wedstrijd gaat {vooralsnog} door. Om vier uur wordt opnieuw gekeken.|Er zijn ___ geen gewonden gemeld, maar het zoeken gaat door.
nagenoeg|bijna helemaal|De zaal was {nagenoeg} vol. Er waren nog twee stoelen vrij.|Na de opknapbeurt ziet de auto er ___ nieuw uit.
desnoods|als het echt niet anders kan|Ik wil het vandaag afmaken, {desnoods} werk ik de hele nacht door.|We nemen de bus, en ___ gaan we lopen.
stelselmatig|steeds weer, volgens een vaste manier|Hij komt {stelselmatig} te laat: elke dag precies tien minuten.|De politie zocht het terrein ___ af, vak voor vak.`)
  };
  /* geef het werkwoordsvak wat er per groep bij hoort */
  window.LR_GROEP_WW = { 5: ['pv', 'ik', 'hij'], 7: ['hij', 'jij', 'vt', 'st', 'vd'], 8: ['hij', 'vt', 'st', 'vd', 'dt'] };
})();
