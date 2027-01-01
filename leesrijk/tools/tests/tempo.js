/* Rustig of afgeraffeld, aan het eigen tempo. node tools/tests/tempo.js */
global.window = global; global.document = { addEventListener() { }, visibilityState: 'visible' }; global.addEventListener = () => { };
require(__dirname + '/../../zelf.js'); let bad = 0; const Z = LR_ZELF({ P: () => null, esc: x => x, icon: () => '', words: () => [], todayTexts: () => [] });
const a = (title, rt, ok, n, flags) => ({ kind: 'cito', title, rt, ok, n, flags: flags || [] }), P = (groep, act) => ({ groep, act: act || [] });
const t = (p, s, r, w) => { const k = Z.tempo(p, s, r); if (k !== w) { bad++; console.log('FOUT', s, r, 'kreeg', k, 'wilde', w); } };
const e = P(6, [a('Slim rekenen: x', 24.6, 5, 8), a('Woorden: 5 nieuwe', .9, 6, 11, ['raden']), a('Woorden: 5 nieuwe', 13.7, 12, 18), a('Puzzels: x', 23.6, 5, 6), a('Slim rekenen: x', 30.8, 6, 8), a('Woorden herhalen', 7.8, 10, 12), a('Slim rekenen: x', 27.1, 6, 10), a('Woorden herhalen', 8.4, 10, 13)]);
t(e, 'reken', a('', 41, 5, 10), 'rustig'); t(e, 'woord', a('', 4.8, 10, 25), 'snel'); t(e, 'puzzel', a('', 12.7, 2, 8), 'snel'); t(e, 'puzzel', a('', 51.2, 2, 8), 'rustig'); t(e, 'woord', a('', 3, 11, 12), 'vlot'); t(e, 'lezen', a('', 39.9, 5, 5), 'rustig');
t(P(6), 'reken', a('', 8, 2, 8), 'snel'); t(P(6), 'reken', a('', 16, 2, 8), 'rustig'); t(P(3), 'reken', a('', 7, 2, 8), 'rustig'); t(P(3), 'reken', a('', 4, 2, 8), 'snel');
/* heel rustig kind wordt niet afgestraft voor een gewoon tempo */
t(P(6, [60, 70, 65, 80].map(x => a('Slim rekenen: x', x, 7, 8))), 'reken', a('', 18, 3, 8), 'rustig'); t(P(6), 'reken', a('', 1, 0, 2), '');
/* topografie gaat bij haar vlug: 2 tot 3 seconden is haar gewone tempo */
const sch = (title, rt, ok, n) => ({ kind: 'school', title, rt, ok, n, flags: [] }), tp = P(6, [[4.8, 8], [6.2, 7], [5.6, 8], [2.7, 10], [1.9, 10], [1.8, 9], [2.6, 9], [2.3, 9], [3.2, 7], [2.5, 9], [3.1, 10], [2.9, 10], [2.4, 8]].map(x => sch('Topografie: x', x[0], x[1], 10)));
t(tp, 'topo', sch('', 3.2, 4, 10), 'rustig'); t(tp, 'topo', sch('', 1.2, 3, 10), 'snel'); t(tp, 'topo', sch('', 1.2, 9, 10), 'vlot'); t(P(6), 'topotoets', sch('', 1.5, 0, 10), 'snel'); t(P(6), 'topotoets', sch('', 6, 3, 10), 'rustig'); t(P(6), 'spelling', { kind: 'spelling', title: '', rt: 18.7, ok: 5, n: 10, flags: [] }, 'rustig');
console.log('tempo: fouten ' + bad); process.exit(bad ? 1 : 0);
