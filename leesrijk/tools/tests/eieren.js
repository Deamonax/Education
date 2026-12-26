/* Eieren in School: na elk stukje één, geen dubbele, niets raakt kwijt, gouden ei aan het eind. node tools/tests/eieren.js */
global.window = global; global.document = { addEventListener() { }, hidden: false, visibilityState: 'visible' }; global.addEventListener = () => { };
require(__dirname + '/../../zelf.js');
let P = { school: {}, act: [], days: {}, eggs: 0, settings: {} }, bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FOUT', m); } };
const Z = LR_ZELF({ P: () => P, save() { }, render() { }, esc: x => x, icon: () => '', eggHtml: (g, c) => '<i class="' + c + '">', toast() { }, words: () => [], todayTexts: () => [] });
const D = new Date(), day = D.getFullYear() + '-' + String(D.getMonth() + 1).padStart(2, '0') + '-' + String(D.getDate()).padStart(2, '0');
let e = Z.ei(P, 'reken', 1); ok(e.n === 1 && P.eggs === 1, 'eerste stukje');
e = Z.ei(P, 'reken', 1); ok(e.dub && P.eggs === 1, 'zelfde stukje geeft geen tweede ei');
e = Z.ei(P, 'woord', 1, true); ok(e.raden && P.eggs === 1, 'raden geeft geen ei'); e = Z.ei(P, 'woord', 1); ok(P.eggs === 2, 'daarna gewoon wel');
Z.schoolKlaar(P, e); ok(P.eggs === 3 && P.school.goud === 1 && /gouden/.test(Z.eiBlok(P, e)), 'gouden ei'); Z.schoolKlaar(P, e); ok(P.eggs === 3, 'gouden ei één keer');
P.eggBank = { d: '2020-01-01', n: 5 }; e = Z.ei(P, 'topo:x', 1); ok(e.oud === 5 && P.eggs === 9 && !Z.banked(P), 'oude eieren komen terug');
P.planRun = { d: day, n: 0 }; e = Z.ei(P, 'topo:y', 1); ok(e.spaar && P.eggs === 9 && Z.banked(P) === 1, 'tijdens dagplan sparen'); P.planRun = null;
for (let i = 0; i < 20; i++) e = Z.ei(P, 'k' + i, 1); ok(P.eggDay.n === 10 && e.vol, 'dagplafond');
console.log('eieren: fouten ' + bad); process.exit(bad ? 1 : 0);
