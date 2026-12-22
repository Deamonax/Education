/* School > Cito-vaardigheden: leestekens en zinnendictee. Zelf geschreven. */
(function () {
  'use strict';
  /* ---------- leestekens: zinnen staan hier goed; de app haalt de tekens weg en maakt zelf foute versies ---------- */
  window.LR_CITO_TEKENS = [
    { id: 'zin', naam: 'Hoofdletter en punt', les: 'Een zin begint met een hoofdletter en eindigt met een punt. Lees hardop. Waar stop je even? Daar is de zin klaar.', vb: 'Ik heb een hond. Hij heet Max.', marks: ['.'], vraag: 'Waar staan de hoofdletters en punten goed?', z: [
      'Papa kookt soep. Mama dekt de tafel.', 'De kat ligt op de bank. Ze slaapt al uren.', 'Wij gaan naar zee. Het water is koud.', 'Noor leest een boek. Het gaat over draken.', 'De bus is te laat. Wij wachten bij de halte.', 'Het vriest flink. De sloot is hard.', 'Mijn broer speelt gitaar. Hij oefent elke dag.', 'De juf deelt schriften uit. Iedereen is stil.', 'Opa plant een boom. Oma geeft hem water.', 'De bel gaat. Alle kinderen rennen naar buiten.', 'Sara heeft een nieuwe jas. Hij is rood met wit.', 'Het paard staat in de wei. Het eet vers gras.'] },
    { id: 'vraag', naam: 'Vraagteken en uitroepteken', les: 'Stel je een vraag? Dan komt er een vraagteken. Roep je iets, of ben je verbaasd? Dan past een uitroepteken. Vertel je gewoon iets? Dan zet je een punt.', vb: 'Hoe laat is het? Wat is het al laat!', marks: ['.', '?', '!'], z: [
      'Hoe laat begint de film?', 'Heb jij mijn sleutels gezien?', 'Waarom is de lucht blauw?', 'Mag ik nog een koekje?', 'Wie heeft er op het bord getekend?', 'Wat een mooie tekening is dat!', 'Kijk uit voor die auto!', 'Wat ben jij gegroeid!', 'Wat heb jij een grote hond!', 'Wat fijn dat je er bent!',
      'Ik weet niet waar hij woont.', 'Mama vroeg of ik wilde helpen.', 'Hij vertelde hoe laat het was.', 'De meester weet wie het gedaan heeft.', 'Ik vraag me af wat er in de doos zit.', 'Morgen gaan we naar de markt.'] },
    { id: 'naam', naam: 'Hoofdletter bij namen', les: 'Namen krijgen een hoofdletter: van mensen, plaatsen, landen, talen en feestdagen. Dagen, maanden en gewone dingen krijgen er geen.', vb: 'Op maandag gaat Yara naar Utrecht.', marks: ['.'], vraag: 'Waar staan de hoofdletters goed?', z: [
      'Op maandag gaat Yara naar Utrecht.', 'Mijn oom Bas woont in België.', 'In december vieren wij Kerstmis.', 'Op vrijdag leert Lotte Frans.', 'De trein naar Den Haag vertrekt in juli vaker.', 'Mijn neef Sam komt uit Spanje.', 'Op woensdag zwemt Finn in Leiden.', 'In april is het Koningsdag.', 'Onze buurman spreekt Engels met Mila.', 'De Maas stroomt door Limburg.', 'In augustus kampeert Daan in Frankrijk.', 'Onze juf Eva fietst elke vrijdag naar Delft.'] },
    { id: 'rij', naam: 'Komma in een rijtje', les: 'Noem je drie of meer dingen op? Zet dan een komma tussen de dingen. Voor "en" komt geen komma.', vb: 'Ik koop appels, peren en druiven.', marks: ['.', ','], vraag: 'Waar staan de komma\'s goed?', z: [
      'Ik koop appels, peren, kaas en brood.', 'In mijn tas zitten een pen, een schrift en een gum.', 'Wij hebben een hond, een kat en twee vissen.', 'Het ijs is er in rood, geel, groen en blauw.', 'Tim, Noor, Bram en Lina doen mee.', 'Je hebt meel, melk en eieren nodig.', 'Op tafel staan borden, glazen, een kan en een taart.', 'De beer is groot, bruin en sterk.', 'Zij speelt piano, fluit en viool.', 'In het bos zagen we herten, konijnen, een vos en een uil.'] },
    { id: 'pauze', naam: 'Komma bij een pauze', les: 'Lees de zin hardop. Hoor je in het midden een kleine pauze? Dan staat daar vaak een komma. Bijvoorbeeld voor maar en want, of tussen twee werkwoorden.', vb: 'Als het regent, blijf ik binnen.', marks: ['.', ','], vraag: 'Waar staat de komma goed?', z: [
      'Als het regent, blijf ik binnen.', 'Ik wil buiten spelen, maar het is te koud.', 'Zij neemt een jas mee, want het gaat waaien.', 'Toen de bel ging, rende iedereen weg.', 'Omdat hij ziek is, blijft hij thuis.', 'Als je klaar bent, mag je een boek pakken.', 'De soep is heet, dus wacht nog even.', 'Wanneer de zon schijnt, eten we in de tuin.', 'Hij rende hard, maar hij miste de bus.', 'Toen ik thuiskwam, rook ik verse koekjes.', 'Ik lust geen spruitjes, maar ik lust wel wortels.', 'Voordat je gaat slapen, poets je je tanden.'] },
    { id: 'praat', naam: 'Aanhalingstekens', les: 'Zegt iemand iets? Zet dan eerst een dubbele punt. Daarna komen de woorden tussen aanhalingstekens. Het eerste woord krijgt een hoofdletter.', vb: 'Papa vraagt: ‘Wil je thee?’', marks: ['.', '?', '!', ':', '‘', '’'], vraag: 'Waar staan de tekens goed?', z: [
      'Papa vraagt: ‘Wil je thee?’', 'Noor roept: ‘Kom snel kijken!’', 'De juf zegt: ‘Pak je schrift.’', 'Bram fluistert: ‘Daar zit een uil.’', 'Oma vraagt: ‘Heb je goed geslapen?’', 'De agent zegt: ‘Hier mag je niet fietsen.’', 'Lina gilt: ‘Er zit een spin op mijn arm!’', 'De kok zegt: ‘Het eten is klaar.’', 'Opa vraagt: ‘Waar ligt mijn bril?’', 'De trainer roept: ‘Ren zo hard je kunt!’'] }
  ];
  /* ---------- zinnendictee: [categorie, zin met {doelwoord}] ---------- */
  window.LR_CITO_DICTEE = {
    extra: {
      fvsz: { naam: 'F wordt v, s wordt z', rule: 'Eén huis, twee huizen. Eén brief, twee brieven.', mark: '[vz](?=en$|e$)' },
      heid: { naam: 'Woord met -heid of -teit', rule: 'Aan het eind schrijf je -heid of -teit, met een korte ei.', mark: 'heid$|teit$' },
      dubbel: { naam: 'Samengesteld woord', rule: 'Twee woorden aan elkaar. Schrijf allebei de woorden goed, ook als je een letter niet hoort.', mark: '' },
      ngen: { naam: 'Woord met -ingen of -iging', rule: 'Hoor je ing? Je schrijft ng, ook in het meervoud.', mark: 'ng' }
    },
    z: [
      ['klank', 'De {bakker} maakt vers brood.'], ['klank', 'In de herfst vallen de {bladeren} van de boom.'], ['klank', 'Wij eten vandaag {tomaten} uit de tuin.'], ['klank', 'De {ridders} rijden naar het kasteel.'], ['klank', 'De {spinnen} maken een web.'],
      ['fvsz', 'In onze straat staan oude {huizen}.'], ['fvsz', 'De postbode brengt twee {brieven}.'], ['fvsz', 'De {muizen} eten van de kaas.'], ['fvsz', 'De {golven} zijn vandaag hoog.'], ['fvsz', 'De {wolven} lopen door het bos.'],
      ['langer', 'Mijn {vriend} komt vanavond eten.'], ['langer', 'Het {strand} is leeg in de winter.'], ['langer', 'De koning heeft een lange {baard}.'], ['langer', 'Er staat een {tent} op het veld.'],
      ['achter', 'De wind is vandaag {krachtig}.'], ['achter', 'Dat was een {gevaarlijk} spel.'], ['achter', 'Mijn zusje is erg {nieuwsgierig}.'], ['achter', 'Het is {eindelijk} zomer.'],
      ['heid', 'Zij straalt van {blijheid}.'], ['heid', 'De {snelheid} van de trein is hoog.'], ['heid', 'Op school is {veiligheid} belangrijk.'], ['heid', 'De lamp werkt op {elektriciteit}.'], ['heid', 'Hij vertelde eerlijk de {waarheid}.'],
      ['klein', 'Er zit een {raampje} in de deur.'], ['klein', 'Het {bloempje} staat in een vaas.'], ['klein', 'De koning geeft haar een {ringetje}.'],
      ['meerv', 'In de kast hangen drie {paraplu\'s}.'], ['meerv', 'Oma bewaart oude {foto\'s} in een doos.'], ['meerv', 'De {baby\'s} liggen te slapen.'],
      ['kilo', 'De {piloot} zwaait naar ons.'], ['kilo', 'Er zit {benzine} in de tank.'], ['kilo', 'Ik drink een glas {limonade}.'],
      ['cent', 'Het {circus} komt naar de stad.'], ['cent', 'Hij kreeg een mooi {cijfer} voor zijn toets.'], ['cent', 'De {provincie} Drenthe heeft veel bos.'],
      ['cola', 'De {conducteur} vraagt om mijn kaartje.'], ['cola', 'De {computer} staat nog aan.'], ['cola', 'Pas op, die {cactus} prikt.'],
      ['politie', 'In de {vakantie} gaan we kamperen.'], ['politie', 'De {politie} regelt het verkeer.'], ['politie', 'De dokter doet morgen een {operatie}.'],
      ['tropisch', 'Dat antwoord is heel {logisch}.'], ['tropisch', 'We hadden een {fantastisch} feest.'],
      ['taxi', 'We gaan met de {taxi} naar het station.'], ['taxi', 'Zij kreeg een {extra} koekje.'],
      ['chef', 'De {machine} maakt veel lawaai.'], ['chef', 'Ik neem elke ochtend een {douche}.'],
      ['thee', 'We gaan vanavond naar het {theater}.'], ['thee', 'De {thermometer} geeft tien graden aan.'],
      ['cadeau', 'Hij pakt zijn {cadeau} uit.'], ['cadeau', 'De meester zit achter zijn {bureau}.'],
      ['route', 'Deze {route} loopt langs het water.'], ['garage', 'De auto staat in de {garage}.'], ['garage', 'Onze {bagage} is zoekgeraakt.'],
      ['lolly', 'Mijn {hobby} is tekenen.'], ['lolly', 'Zij rijdt op een bruine {pony}.'],
      ['trema', 'We hebben veel goede {ideeën}.'], ['trema', 'Mijn {knieën} doen pijn.'],
      ['eren', 'De {kinderen} spelen op het plein.'], ['eren', 'Wij gaan in het bos {wandelen}.'],
      ['ngen', 'Er zijn veel {tekeningen} opgehangen.'], ['ngen', 'De {leerlingen} zijn vandaag vrij.'],
      ['dubbel', 'Wij eten vanavond {aardappelsoep}.'], ['dubbel', 'Mijn {handdoek} is nog nat.'], ['dubbel', 'De {postbode} belt twee keer.'], ['dubbel', 'Er ligt een {zakdoek} op de grond.'],
      ['eeuw', 'Het begint buiten te {sneeuwen}.'], ['aai', 'De {kraaien} zitten op het dak.'], ['lucht', 'Vannacht hoorde ik een {krachtige} donderslag.'], ['voor', 'De {verkoper} telt het geld.'], ['voor', 'Wij hebben een {geheim} plan.']
    ]
  };
})();
