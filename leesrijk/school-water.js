/* School: De kracht van water (groep 6, past bij het Faqta-thema met die naam). Alles zelf geschreven en getekend.
   Vormen van vragen: zie school-17e.js. Extra: ['mc', tekst, vraag, [..], 'plaatje'] toont het plaatje met nummers in plaats van namen. */
(function () {
  'use strict';
  /* ---------- tekeningen: num = nummers in plaats van namen ---------- */
  function svg(h, s, alt) { return '<svg class="spic" viewBox="0 0 640 ' + h + '" role="img" aria-label="' + alt + '">' + s + '</svg>'; }
  function labels(list, num) {
    return list.map(function (l, i) {
      var x = l[0], y = l[1];
      if (num) return '<circle cx="' + x + '" cy="' + (y - 7) + '" r="19" fill="#c0582a" stroke="#fff" stroke-width="3"/><text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">' + (i + 1) + '</text>';
      return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="21" font-weight="700" fill="#1d2b33" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round">' + l[2] + '</text>';
    }).join('');
  }
  function arrow(d, col) { return '<path d="' + d + '" fill="none" stroke="' + (col || '#2f74b5') + '" stroke-width="6" stroke-linecap="round" marker-end="url(#wpijl)"/>'; }
  var DEF = '<defs><marker id="wpijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2f74b5"/></marker></defs>';
  function cloud(x, y, k, f) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="' + f + '" d="M20 60a26 26 0 0 1 4-52 38 38 0 0 1 70-8 30 30 0 0 1 48 14 24 24 0 0 1-2 46z"/>'; }
  function drops(x, y, n, dx) { var s = ''; for (var i = 0; i < n; i++) s += '<path d="M' + (x + i * dx) + ' ' + (y + (i % 2) * 16) + 'l-6 20" stroke="#2f74b5" stroke-width="4" stroke-linecap="round"/>'; return s; }
  var PICS = {
    vormen: function (num) {
      return svg(230, '<rect width="640" height="230" rx="16" fill="#eef6fa"/>' +
        '<path d="M55 95l50-24 50 24v52l-50 26-50-26z" fill="#bfe3f3" stroke="#6fb2d1" stroke-width="3"/><path d="M55 95l50 24 50-24M105 119v54" fill="none" stroke="#6fb2d1" stroke-width="3"/><path d="M70 110l18 9M122 96l-16-9" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M278 66h84l-10 108h-64z" fill="#fff" stroke="#7b94a0" stroke-width="3"/><path d="M282 100q20-9 38 0t38 0l-7 71h-62z" fill="#5aaede"/>' +
        '<path d="M478 132h116l-10 44h-96z" fill="#8d9aa0"/><rect x="462" y="124" width="148" height="12" rx="6" fill="#66757c"/><g fill="none" stroke="#9fc4d6" stroke-width="7" stroke-linecap="round"><path d="M508 108q-12-16 0-32t0-32"/><path d="M536 108q-12-16 0-32t0-32"/><path d="M564 108q-12-16 0-32t0-32"/></g>' +
        labels([[105, 212, 'vast: ijs'], [320, 212, 'vloeibaar'], [536, 212, 'gas: waterdamp']], num), 'IJs, water en waterdamp');
    },
    kringloop: function (num) {
      return svg(380, DEF + '<rect width="640" height="380" rx="16" fill="#dff0f8"/><circle cx="70" cy="62" r="32" fill="#f6c445"/><g stroke="#f6c445" stroke-width="6" stroke-linecap="round"><path d="M70 14v-6M70 116v-6M22 62h-8M126 62h-8M36 28l-5-5M104 96l5 5M36 96l-5 5M104 28l5-5"/></g>' +
        '<path d="M300 300L420 190 470 220 560 130 640 205V380H300z" fill="#9aa88a"/><path d="M533 157l27-27 35 32-22-4-14 12-12-12z" fill="#fff"/><path d="M270 380q30-70 110-86 120-22 260-40v126z" fill="#8cc07a"/>' +
        '<path d="M545 215q-10 34-52 46t-66 34q-40 24-118 26" fill="none" stroke="#5aaede" stroke-width="11" stroke-linecap="round"/><path d="M0 300q40-10 80 0t80 0 80 0 74 6q-20 40-26 74H0z" fill="#4a9fd0"/>' +
        cloud(150, 70, .85, '#fff') + cloud(420, 48, 1.05, '#c3d0d6') + drops(445, 122, 6, 20) +
        arrow('M70 285V165') + arrow('M125 285V175') + arrow('M290 84h110') + arrow('M410 335q-40 14-76 12') +
        labels([[95, 238, 'verdampen'], [212, 60, 'condenseren'], [500, 188, 'neerslag'], [470, 330, 'rivier'], [120, 350, 'zee']], num), 'De waterkringloop');
    },
    onweer: function (num) {
      return svg(320, '<rect width="640" height="320" rx="16" fill="#8fa3b3"/><rect y="262" width="640" height="58" fill="#6d9a61"/>' + cloud(150, 62, 2.1, '#4c5a66') + cloud(300, 40, 1.6, '#5d6c79') +
        '<path d="M330 176l-44 60h30l-26 52 70-68h-32l34-44z" fill="#ffd84a" stroke="#fff" stroke-width="2"/>' +
        '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M390 200q18 26 0 52"/><path d="M412 188q28 38 0 76"/><path d="M434 176q38 50 0 100"/></g>' +
        '<g><path d="M70 262v-58l42-34 42 34v58z" fill="#f3e3c2"/><path d="M58 208l54-44 54 44" fill="none" stroke="#a8472a" stroke-width="10" stroke-linejoin="round"/><rect x="98" y="226" width="26" height="36" fill="#7b4a2c"/></g><path d="M112 164V128" stroke="#d9dfe3" stroke-width="4"/>' +
        labels([[330, 110, 'onweerswolk'], [262, 238, 'bliksem'], [510, 232, 'donder'], [112, 118, 'bliksemafleider']], num), 'Onweer');
    },
    polder: function (num) {
      return svg(300, DEF + '<rect width="640" height="300" rx="16" fill="#dff0f8"/><path d="M0 92q30-8 60 0t60 0 60 0v208H0z" fill="#4a9fd0"/><path d="M120 300L178 70h44l58 130v100z" fill="#7da86a"/><path d="M120 300L178 70l10 0-40 230z" fill="#8a8f92"/>' +
        '<path d="M262 200H396l10 26h28l10-26H640v100H262z" fill="#8cc07a"/><path d="M402 216h36l-6 14h-24z" fill="#4a9fd0"/>' +
        '<g><path d="M300 200v-34l26-20 26 20v34z" fill="#f3e3c2"/><path d="M292 170l34-27 34 27" fill="none" stroke="#a8472a" stroke-width="8"/></g>' +
        '<g><path d="M516 200l12-74h26l12 74z" fill="#7b4a2c"/><path d="M526 126q15-20 30 0z" fill="#54331e"/><g stroke="#54331e" stroke-width="6" stroke-linecap="round"><path d="M541 118l44-46M541 118l-44-46M541 118l40 44M541 118l-40 44"/></g></g>' +
        '<path d="M0 92H640" stroke="#c0582a" stroke-width="3" stroke-dasharray="10 8"/><rect x="440" y="80" width="0" height="0"/>' +
        arrow('M412 212Q380 116 262 72') +
        labels([[62, 150, 'zee'], [202, 60, 'dijk'], [330, 268, 'polder'], [450, 262, 'sloot'], [541, 230, 'molen']], num) +
        '<text x="402" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="#a8472a">zo hoog staat de zee</text>', 'Een polder ligt lager dan de zee');
    },
    dijk: function (num) {
      return svg(280, '<rect width="640" height="280" rx="16" fill="#dff0f8"/><path d="M0 120q25-8 50 0t50 0 50 0 50 0 40 0v160H0z" fill="#4a9fd0"/><rect y="246" width="640" height="34" fill="#b99b6b"/>' +
        '<path d="M100 250L265 52h110l185 198z" fill="#9a6b3f"/><path d="M160 250L285 88h70l145 162z" fill="#ecd28f"/>' +
        '<path d="M265 52h110l185 198" fill="none" stroke="#5da04c" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M100 250L265 52" stroke="#6d757a" stroke-width="17" stroke-linecap="round" stroke-dasharray="3 21"/><path d="M106 243L262 56" stroke="#8d969b" stroke-width="9"/>' +
        labels([[318, 200, 'zand'], [491, 212, 'klei'], [120, 160, 'stenen'], [470, 110, 'gras']], num), 'Een dijk van binnen');
    },
    stuwdam: function (num) {
      return svg(320, DEF + '<rect width="640" height="320" rx="16" fill="#dff0f8"/><path d="M0 60L70 20 130 74 200 50V320H0z" fill="#9aa88a"/><path d="M0 88H262V320H0z" fill="#4a9fd0"/><path d="M250 62h46l64 258H250z" fill="#a9b0b4"/>' +
        '<path d="M250 176L330 258H400" fill="none" stroke="#fff" stroke-width="34"/><path d="M246 172L330 258H400" fill="none" stroke="#5aaede" stroke-width="24"/>' +
        '<path d="M430 262H640V320H360l-10-40z" fill="#4a9fd0"/><path d="M372 150h136v140H372z" fill="#f3e3c2" stroke="#c9b283" stroke-width="3"/><path d="M362 152l78-34 78 34z" fill="#a8472a"/>' +
        '<g transform="translate(420 258)"><circle r="25" fill="#fff" stroke="#66757c" stroke-width="4"/><g stroke="#66757c" stroke-width="6" stroke-linecap="round"><path d="M0-19V19M-19 0H19M-13-13L13 13M13-13L-13 13"/></g></g><path d="M420 232V204" stroke="#66757c" stroke-width="7"/><rect x="394" y="168" width="52" height="38" rx="6" fill="#f6c445" stroke="#b98a13" stroke-width="3"/><path d="M423 172l-10 16h10l-6 14" fill="none" stroke="#7a5a05" stroke-width="3.5"/>' +
        '<path d="M508 180q40 20 84-60" fill="none" stroke="#54606a" stroke-width="3"/><path d="M592 262V104M568 120h48M574 140h36" stroke="#54606a" stroke-width="6" stroke-linecap="round"/>' +
        labels([[118, 180, 'stuwmeer'], [288, 50, 'stuwdam'], num ? [420, 265, ''] : [505, 306, 'turbine'], num ? [420, 194, ''] : [505, 176, 'generator']], num), 'Een stuwdam maakt stroom');
    }
  };

  window.LR_SCHOOL = window.LR_SCHOOL || { units: [] };
  window.LR_SCHOOL.units.push({
    id: 'water', vak: 'Natuur en aardrijkskunde', title: 'De kracht van water', sub: 'Past bij Faqta: De kracht van water', groep: 6, pics: PICS,
    bron: 'Deze teksten, tekeningen en vragen zijn voor LeesRijk geschreven. Ze gaan over dezelfde onderwerpen als het Faqta-thema, maar het zijn niet de teksten van school. Krijgt ze een samenvatting of werkblad mee? Vergelijk die dan met deze teksten.',
    tijdNote: 'Zo hield Nederland de zee tegen en maakte het nieuw land.', tijdEnd: 9999,
    intro: 'Zonder water is er geen leven. Maar water is ook sterk en soms gevaarlijk. Je leert hoe regen ontstaat, wat je moet doen bij onweer, waarom Nederland niet onder water staat, en hoe je met water stroom maakt.',
    kern: {
      1: ['Bijna drie kwart van de aarde is water. Bijna alles is zout.', 'Van elke 100 emmers water zijn er 3 zoet, en daarvan is het meeste ijs.', 'Ons drinkwater komt uit de grond en uit rivieren. Het wordt eerst schoongemaakt.'],
      2: ['Water kan vast (ijs), vloeibaar (water) en gas (waterdamp) zijn.', 'Bij 0 graden bevriest water. Bij 100 graden kookt het.', 'Verdampen is van water naar waterdamp. Condenseren is van waterdamp naar water.'],
      3: ['Het water maakt steeds hetzelfde rondje: de waterkringloop.', 'Verdampen, condenseren tot wolken, neerslag, en via rivieren terug naar zee.', 'Neerslag is regen, sneeuw en hagel.'],
      4: ['In een onweerswolk botsen druppels en stukjes ijs. Zo ontstaat elektriciteit.', 'Bliksem is een grote vonk. Donder is de knal van hete lucht die snel uitzet.', 'Licht is sneller dan geluid. Drie seconden tellen is ongeveer één kilometer.'],
      5: ['Bliksem slaat vaak in op het hoogste punt.', 'Veilig is binnen in een huis of in een dichte auto. Niet onder een boom of in het water.', 'Kun je nergens heen? Maak je klein, op je hurken, met je voeten tegen elkaar.'],
      6: ['Ongeveer een kwart van Nederland ligt lager dan de zee.', 'Duinen en dijken houden de zee tegen. Laag land met een dijk eromheen heet een polder.', 'Gemalen pompen het water weg. Vroeger deden molens dat.'],
      7: ['In de nacht van 31 januari op 1 februari 1953 braken de dijken door.', 'Dat kwam door een zware storm, springtij en te zwakke dijken.', 'In Nederland verdronken 1836 mensen, vooral in Zeeland.'],
      8: ['Na 1953 kwamen de Deltawerken: dammen, dijken en keringen.', 'De Oosterscheldekering heeft schuiven. Die gaan alleen bij zware storm dicht.', 'Een dijk is van zand en klei, met stenen en gras erop, en onder breder dan boven.'],
      9: ['Waterkracht is energie uit stromend water.', 'Water draait een turbine, de turbine draait een generator, en die maakt stroom.', 'Het is duurzaam, maar voor een stuwmeer moet een dal onder water.']
    },
    extra: {
      1: 'Een mens in Nederland gebruikt ongeveer 120 liter water per dag. Het meeste gaat op aan douchen en de wc.',
      2: 'IJs drijft op water. Water zet namelijk uit als het bevriest. Daarom kan een volle fles in de vriezer barsten.',
      3: 'Een wolk ziet er licht uit, maar er zit vaak meer dan honderdduizend kilo water in.',
      4: 'De lucht om de bliksem wordt wel 30.000 graden. Dat is heter dan de buitenkant van de zon.',
      5: 'Op hoge torens slaat de bliksem vaak in. Door de bliksemafleider merk je er binnen bijna niets van.',
      6: 'In Kinderdijk staan 19 oude molens op een rij. Mensen uit de hele wereld komen ernaar kijken.',
      7: 'Een schipper voer zijn schip expres in een gat in de dijk bij Nieuwerkerk aan den IJssel. Zo hield hij het water tegen.',
      8: 'Elke deur van de Maeslantkering is 210 meter lang. Dat is langer dan twee voetbalvelden.',
      9: 'Noorwegen haalt bijna al zijn stroom uit waterkracht.'
    },
    words: [
      { w: 'zoet water', t: 1, d: 'Water met bijna geen zout erin. Het zit in rivieren, meren, ijs en in de grond.' },
      { w: 'zout water', t: 1, d: 'Water uit de zee. Je kunt het niet drinken.' },
      { w: 'grondwater', t: 1, d: 'Water dat in de grond zit.' },
      { w: 'drinkwater', t: 1, d: 'Schoon water dat je veilig kunt drinken.' },
      { w: 'waterdamp', t: 2, d: 'Water als gas. Het zit in de lucht en je kunt het niet zien.' },
      { w: 'verdampen', t: 2, d: 'Water wordt waterdamp. Zo droogt een plas op.' },
      { w: 'condenseren', t: 2, d: 'Waterdamp wordt weer water. Zoals de druppeltjes op een koud raam.' },
      { w: 'bevriezen', t: 2, d: 'Water wordt ijs. Dat gebeurt bij 0 graden.' },
      { w: 'smelten', t: 2, d: 'IJs wordt water, omdat het warmer wordt dan 0 graden.' },
      { w: 'waterkringloop', t: 3, d: 'Het rondje dat water steeds maakt: van zee naar lucht, naar land en terug.' },
      { w: 'neerslag', t: 3, d: 'Alles wat uit een wolk valt: regen, sneeuw en hagel.' },
      { w: 'bliksem', t: 4, d: 'Een enorme vonk van elektriciteit, uit een onweerswolk.' },
      { w: 'donder', t: 4, d: 'De harde knal die je hoort bij onweer.' },
      { w: 'elektriciteit', t: 4, d: 'Een ander woord voor stroom.' },
      { w: 'geleidt', t: 5, d: 'Stroom gaat er makkelijk doorheen. Water en metaal geleiden stroom.', al: ['geleiden'] },
      { w: 'bliksemafleider', t: 5, d: 'Een metalen draad op een gebouw. Die brengt de bliksem veilig naar de grond.' },
      { w: 'NAP', t: 6, d: 'Een vaste hoogte om mee te meten. 0 meter NAP is ongeveer zo hoog als de zee.' },
      { w: 'duinen', t: 6, d: 'Bergen van zand langs de kust.' },
      { w: 'polder', t: 6, d: 'Laag land met een dijk eromheen.' },
      { w: 'gemaal', t: 6, d: 'Een gebouw met pompen die het water uit de polder halen.' },
      { w: 'waterschappen', t: 6, d: 'Zij zorgen voor dijken, gemalen en schoon water in de sloten.', al: ['waterschap'] },
      { w: 'springtij', t: 7, d: 'Een extra hoge vloed. Dat gebeurt ongeveer twee keer per maand.' },
      { w: 'Deltawerken', t: 8, d: 'Dammen, dijken en keringen die ons tegen de zee beschermen, gebouwd na 1953.' },
      { w: 'Oosterscheldekering', t: 8, d: 'Een dam in Zeeland met schuiven die dichtgaan bij zware storm.' },
      { w: 'klimaatverandering', t: 8, d: 'Het wordt langzaam warmer op aarde. Daardoor stijgt de zee.' },
      { w: 'waterkracht', t: 9, d: 'De kracht van stromend water. Je kunt er stroom mee maken.' },
      { w: 'stuwdam', t: 9, d: 'Een hoge muur in een rivier, die het water tegenhoudt.' },
      { w: 'turbine', t: 9, d: 'Een wiel met schoepen dat gaat draaien door water of wind.' },
      { w: 'generator', t: 9, d: 'Een machine die stroom maakt door te draaien, zoals een grote dynamo.' },
      { w: 'duurzame energie', t: 9, d: 'Energie die niet opraakt, zoals uit water, wind en zon.' }
    ],
    timeline: [[1612, 'De Beemster is droog: molens hebben een heel meer leeggepompt.', 6], [1932, 'De Afsluitdijk is klaar. De Zuiderzee wordt het IJsselmeer.', 6], [1942, 'De Noordoostpolder is droog: nieuw land in het IJsselmeer.', 6], [1953, 'De watersnoodramp. De dijken breken door.', 7], [1986, 'De Oosterscheldekering is klaar. Flevoland wordt een provincie.', 8], [1997, 'De Maeslantkering bij Rotterdam is klaar.', 8]],
    qs: [
      /* 1 */
      ['mc', 1, 'Hoeveel van de aarde is bedekt met water?', ['Bijna drie kwart', 'Ongeveer een kwart', 'Precies de helft', 'Bijna de hele aarde']],
      ['mc', 1, 'Waar zit het meeste zoete water op aarde?', ['In ijs en gletsjers', 'In rivieren en beken', 'In grote meren', 'In onze waterleiding']],
      ['mc', 1, 'Wat betekent zoet water?', ['Er zit bijna geen zout in', 'Er zit suiker in', 'Het is warm water uit de zee', 'Het is water met een smaakje']],
      ['mc', 1, 'Waar maken we in Nederland drinkwater van?', ['Van grondwater en rivierwater', 'Van zeewater en regenwater', 'Van gesmolten sneeuw uit de bergen', 'Van water uit de sloten']],
      ['wn', 1, 'Als je dorst hebt, kun je goed zeewater drinken.', false, 'Zeewater is zout. Daar krijg je juist meer dorst van.'],
      ['wn', 1, 'Het meeste water op aarde is zout.', true, 'Van elke 100 emmers water zijn er 97 zout.'],
      ['open', 1, 'Er is heel veel water op aarde. Waarom moeten we toch zuinig zijn met drinkwater? Noem twee dingen.', [['bijna al het water is zout', 'zout|zee'], ['er is weinig zoet water, en veel daarvan is ijs', 'weinig|zoet|ijs|gletsjer|schoon']]],
      /* 2 */
      ['mc', 2, 'Hoe heet water als het een gas is?', ['Waterdamp', 'Grondwater', 'Neerslag', 'IJzel']],
      ['mc', 2, 'Een plas op straat is na een paar uur weg. Wat is er gebeurd?', ['Het water is verdampt', 'Het water is gesmolten', 'Het water is bevroren', 'Het water is gecondenseerd']],
      ['mc', 2, 'Je ademt tegen een koud raam. Er komen druppeltjes op. Hoe heet dat?', ['Condenseren', 'Verdampen', 'Bevriezen', 'Smelten']],
      ['mc', 2, 'Bij welke temperatuur wordt water ijs?', ['Bij 0 graden', 'Bij 10 graden', 'Bij 50 graden', 'Bij 100 graden']],
      ['mc', 2, 'Kijk naar de tekening. Bij welk nummer is water een gas?', ['Bij nummer 3', 'Bij nummer 1', 'Bij nummer 2', 'Bij geen enkel nummer'], 'vormen'],
      ['wn', 2, 'Sneeuw en hagel zijn ook water.', true, 'Het is water in vaste vorm, net als ijs.'],
      ['wn', 2, 'Water kan alleen verdampen als het kookt.', false, 'Een plas droogt ook op zonder te koken. Dat gaat alleen langzamer.'],
      ['open', 2, 'Noem twee vormen van water en geef bij allebei een voorbeeld.', [['een vorm met een voorbeeld (vast: ijs, sneeuw, hagel)', 'vast|ijs|sneeuw|hagel'], ['nog een vorm met een voorbeeld (vloeibaar: kraan, regen; gas: waterdamp)', 'vloei|kraan|regen|gas|damp|stoom']]],
      /* 3 */
      ['mc', 3, 'Wat gebeurt er als de zon op de zee schijnt?', ['Een deel van het water verdampt', 'Een deel van het water bevriest', 'Het water zakt in de grond', 'Het water wordt neerslag']],
      ['mc', 3, 'Waar bestaat een wolk uit?', ['Uit heel veel kleine druppeltjes', 'Uit rook en stof van de aarde', 'Uit warme lucht zonder water', 'Uit zout water van de zee']],
      ['mc', 3, 'Welk rijtje is allemaal neerslag?', ['Regen, sneeuw en hagel', 'Regen, wind en wolken', 'Sneeuw, zon en mist', 'Hagel, donder en bliksem']],
      ['mc', 3, 'Kijk naar de tekening. Wat gebeurt er bij nummer 2?', ['Waterdamp wordt druppeltjes', 'Water wordt waterdamp', 'Er valt regen uit de wolk', 'Water stroomt naar de zee'], 'kringloop'],
      ['mc', 3, 'Kijk naar de tekening. Welk woord hoort bij nummer 1?', ['Verdampen', 'Condenseren', 'Neerslag', 'Smelten'], 'kringloop'],
      ['wn', 3, 'Door de waterkringloop raakt het water op aarde nooit op.', true, 'Het water maakt steeds hetzelfde rondje.'],
      ['wn', 3, 'Al het regenwater stroomt meteen terug naar de zee.', false, 'Een deel zakt in de grond en wordt grondwater.'],
      ['open', 3, 'Leg uit hoe water uit de zee als regen op het land komt.', [['het verdampt en stijgt op', 'verdamp|damp|stijg|zon|warm'], ['het condenseert tot een wolk en valt als regen', 'wolk|condens|druppel|koud']]],
      /* 4 */
      ['mc', 4, 'Hoe komt er elektriciteit in een onweerswolk?', ['Druppels en stukjes ijs botsen tegen elkaar', 'De zon schijnt de hele dag op de wolk', 'De wolk botst tegen een hoge berg', 'De maan trekt aan het water in de wolk']],
      ['mc', 4, 'Wat is donder?', ['De knal van lucht die heel snel uitzet', 'Het geluid van wolken die botsen', 'Het geluid van hagel op de grond', 'De wind die door de wolk blaast']],
      ['mc', 4, 'Waarom zie je de bliksem eerder dan je de donder hoort?', ['Licht is sneller dan geluid', 'Geluid is sneller dan licht', 'De donder ontstaat veel later', 'Je ogen zijn beter dan je oren']],
      ['mc', 4, 'Je telt zes seconden tussen de flits en de donder. Hoe ver is het onweer ongeveer?', ['2 kilometer', '6 kilometer', '3 kilometer', '18 kilometer']],
      ['wn', 4, 'Bliksem en donder ontstaan op hetzelfde moment.', true, 'Je hoort de donder alleen later, omdat geluid langzamer is.'],
      ['wn', 4, 'Hoe langer je kunt tellen na de flits, hoe dichterbij het onweer is.', false, 'Juist andersom: lang tellen betekent dat het onweer ver weg is.'],
      ['open', 4, 'Leg uit hoe je kunt weten hoe ver het onweer weg is.', [['de seconden tellen tussen de flits en de donder', 'tel|second'], ['drie seconden is ongeveer één kilometer', 'drie|3|kilometer|km|del']]],
      /* 5 */
      ['mc', 5, 'Wat is de veiligste plek bij onweer?', ['Binnen in een huis', 'Onder een hoge boom', 'In een klein bootje', 'Op een open veld']],
      ['mc', 5, 'Waarom moet je bij onweer uit het water?', ['Water geleidt stroom', 'Water wordt dan te koud', 'De golven worden te hoog', 'Je ziet de bliksem niet']],
      ['mc', 5, 'Je bent op een open veld en kunt nergens heen. Wat doe je?', ['Op je hurken zitten met je voeten tegen elkaar', 'Plat op je buik gaan liggen in het gras', 'Zo snel mogelijk onder een boom kruipen', 'Rechtop staan met je paraplu omhoog']],
      ['mc', 5, 'Wat doet een bliksemafleider?', ['Hij brengt de bliksem naar de grond', 'Hij houdt de wolken tegen', 'Hij maakt stroom voor het huis', 'Hij waarschuwt als er onweer komt']],
      ['wn', 5, 'In een auto met dichte deuren en ramen ben je veilig voor de bliksem.', true, 'De bliksem gaat door het metaal aan de buitenkant naar de grond.'],
      ['wn', 5, 'Onder een boom kun je goed schuilen voor onweer.', false, 'Een boom is vaak het hoogste punt. Daar slaat de bliksem juist in.'],
      ['open', 5, 'Geef twee tips aan een vriendje dat buiten speelt terwijl het gaat onweren.', [['ga naar binnen, in een huis of auto', 'binnen|huis|auto'], ['blijf weg bij bomen, water of open veld, of maak je klein', 'boom|bomen|water|veld|hurk|klein']]],
      /* 6 */
      ['mc', 6, 'Hoeveel van Nederland ligt lager dan de zee?', ['Ongeveer een kwart', 'Ongeveer drie kwart', 'Bijna het hele land', 'Alleen de provincie Zeeland']],
      ['mc', 6, 'Wat is een polder?', ['Laag land met een dijk eromheen', 'Een berg van zand langs de kust', 'Een meer met zoet water', 'Een gebouw met sterke pompen']],
      ['mc', 6, 'Wat doet een gemaal?', ['Water uit de polder pompen', 'Graan malen tot meel', 'Stroom maken van wind', 'Drinkwater schoonmaken']],
      ['mc', 6, 'Een dorp ligt op 2 meter onder NAP. Wat betekent dat?', ['Het ligt ongeveer 2 meter lager dan de zee', 'Het ligt ongeveer 2 meter hoger dan de zee', 'Het ligt 2 kilometer van de zee', 'Het water in de sloot is 2 meter diep']],
      ['mc', 6, 'Kijk naar de tekening. Wat houdt bij nummer 2 de zee tegen?', ['Een dijk', 'Een duin', 'Een gemaal', 'Een sloot'], 'polder'],
      ['wn', 6, 'Flevoland was vroeger water.', true, 'Het land is drooggemaakt. Eerst was het de bodem van een meer.'],
      ['wn', 6, 'De molens in de polder waren er om het land nat te houden.', false, 'De molens pompten het water juist weg, zodat het land droog bleef.'],
      ['open', 6, 'Leg uit waarom er in een polder altijd gepompt moet worden.', [['het land ligt laag, het water kan niet zelf weg', 'laag|lager|onder|kan niet'], ['er komt steeds water bij door de regen', 'regen|neerslag|water bij|grondwater|vol']]],
      /* 7 */
      ['mc', 7, 'Wanneer was de watersnoodramp?', ['In 1953', 'In 1932', 'In 1986', 'In 1997']],
      ['mc', 7, 'Welke provincie werd het zwaarst getroffen?', ['Zeeland', 'Friesland', 'Flevoland', 'Limburg']],
      ['mc', 7, 'Wat is springtij?', ['Een extra hoge vloed', 'Een zware storm op zee', 'Een gat in een dijk', 'Een golf die over de dijk springt']],
      ['mc', 7, 'Waarom waren zoveel mensen verrast door het water?', ['Het was nacht en ze sliepen', 'Het was zomer en ze waren op vakantie', 'Ze dachten dat het een oefening was', 'De dijken waren net nieuw']],
      ['wn', 7, 'Bij de watersnoodramp braken de dijken door.', true, 'De dijken waren te laag en te zwak voor zo hoog water.'],
      ['wn', 7, 'Nederland kreeg geen hulp van andere landen.', false, 'Andere landen hielpen wel, bijvoorbeeld met helikopters en spullen.'],
      ['open', 7, 'Noem twee oorzaken van de watersnoodramp.', [['zware storm of springtij', 'storm|wind|springtij|vloed'], ['de dijken waren te laag of te zwak', 'dijk|zwak|laag']]],
      /* 8 */
      ['mc', 8, 'Waarom zijn de Deltawerken gebouwd?', ['Om het land te beschermen tegen de zee', 'Om stroom te maken met water', 'Om nieuwe polders te maken', 'Om grote schepen sneller te laten varen']],
      ['mc', 8, 'Waarom staan de schuiven van de Oosterscheldekering meestal open?', ['Dat is goed voor de dieren in het water', 'Dan kunnen auto\'s eroverheen rijden', 'Dan wordt het water sneller zoet', 'De schuiven zijn te zwaar om te sluiten']],
      ['mc', 8, 'Waarom zit er klei in een dijk?', ['Klei laat bijna geen water door', 'Klei is lichter dan zand', 'Klei maakt de dijk mooier', 'Klei houdt de golven tegen']],
      ['mc', 8, 'Kijk naar de tekening. Wat zit er bij nummer 1, binnen in de dijk?', ['Zand', 'Klei', 'Stenen', 'Gras'], 'dijk'],
      ['wn', 8, 'Een dijk is boven breder dan onder.', false, 'Een dijk is juist onder breder. Dan staat hij stevig.'],
      ['wn', 8, 'Door de klimaatverandering stijgt de zee.', true, 'Daarom worden dijken hoger gemaakt.'],
      ['open', 8, 'Jij gaat een sterke dijk bouwen. Noem twee dingen waar je op let.', [['de goede materialen: zand, klei, stenen of gras', 'zand|klei|steen|stenen|gras|asfalt'], ['de vorm: hoog genoeg en onder breed', 'breed|breder|hoog|hoger|zwaar']]],
      /* 9 */
      ['mc', 9, 'Wat is een turbine?', ['Een wiel met schoepen dat gaat draaien', 'Een muur die het water tegenhoudt', 'Een meer achter een dam', 'Een buis waar stroom doorheen gaat']],
      ['mc', 9, 'Wat doet de generator?', ['Stroom maken', 'Water oppompen', 'Vissen tegenhouden', 'Water schoonmaken']],
      ['mc', 9, 'Waarom maakt Nederland weinig stroom met waterkracht?', ['Nederland is te plat', 'Nederland heeft te weinig regen', 'Het water is hier te zout', 'De rivieren zijn hier te koud']],
      ['mc', 9, 'Waarvoor gebruikten mensen vroeger een watermolen?', ['Om graan te malen', 'Om lampen te laten branden', 'Om zout uit het water te halen', 'Om regen op te vangen']],
      ['mc', 9, 'Kijk naar de tekening. Hoe heet het deel bij nummer 3?', ['Turbine', 'Generator', 'Stuwdam', 'Stuwmeer'], 'stuwdam'],
      ['wn', 9, 'Waterkracht is duurzame energie.', true, 'Het water raakt niet op en er komt geen rook bij vrij.'],
      ['wn', 9, 'Een stuwdam heeft geen nadelen.', false, 'Voor het stuwmeer moet een dal onder water, en vissen kunnen er slecht langs.'],
      ['open', 9, 'Noem een voordeel en een nadeel van een stuwdam.', [['voordeel: stroom die niet opraakt, zonder rook', 'stroom|elektr|duurza|schoon|rook|raakt niet|energie'], ['nadeel: een dal onder water, mensen of dieren weg, vissen kunnen er niet langs', 'dal|onder water|weg|verhuiz|vis|dier']]],
      /* verbanden */
      ['link', [2, 3], 'Hoe horen verdampen en condenseren bij de waterkringloop?', [['door verdampen gaat het water van de zee de lucht in', 'verdamp|lucht|stijg'], ['door condenseren ontstaan wolken, en daaruit valt regen', 'wolk|druppel|regen|neerslag']]],
      ['link', [7, 8], 'Wat heeft de watersnoodramp te maken met de Deltawerken?', [['bij de ramp braken de dijken door en verdronken mensen', 'dijk|verdronk|ramp|overstro|dood'], ['daarna zijn de Deltawerken gebouwd, zodat het niet nog eens gebeurt', 'daarna|bouw|bescherm|nooit|niet meer|nog eens|veilig']]],
      ['link', [3, 6], 'Waarom hebben polders last van de waterkringloop?', [['door de kringloop valt er steeds regen', 'regen|neerslag|water bij'], ['de polder ligt laag, dus moet een gemaal het water wegpompen', 'laag|gemaal|pomp|molen']]],
      ['link', [3, 9], 'De zon zorgt ervoor dat een stuwmeer steeds weer vol wordt. Hoe kan dat?', [['de zon laat water verdampen en zo komen er wolken', 'verdamp|wolk|damp'], ['het regent of sneeuwt in de bergen en dat water stroomt naar het stuwmeer', 'regen|sneeuw|neerslag|stroom|rivier']]],
      ['link', [6, 8], 'Waarom is klimaatverandering voor Nederland extra gevaarlijk?', [['de zee stijgt of het regent harder', 'zee|stijg|regen|water'], ['een groot deel van Nederland ligt lager dan de zee', 'laag|lager|onder']]],
      ['link', [3, 4], 'Wat heeft een gewone regenwolk hetzelfde als een onweerswolk, en wat is anders?', [['hetzelfde: allebei van waterdamp die druppeltjes wordt', 'druppel|damp|regen|water'], ['anders: in een onweerswolk ontstaat elektriciteit door botsen', 'elektr|bots|bliksem|stroom|donder']]]
    ]
  });
})();
