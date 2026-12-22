// Controleert cito-onderdelen: teksten (4 unieke antwoorden, bewijs staat echt in de tekst, geen lengtevoordeel), leestekens (terugbouwen klopt, foute versies fout en genoeg) en dictee.
global.window = global; global.document = { addEventListener() { } };
['spelling-staal', 'cito-teksten', 'cito-data', 'cito'].forEach(f => require('../../' + f + '.js'));
const X = window.LR_CITO_PURE; let f = 0; const bad = s => { f++; console.log('FOUT', s); };
let n = 0, L = 0, S = 0; const kinds = {};
window.LR_CITO_TEKSTEN.forEach(t => {
  const gat = t.q.filter(q => q[0] === 'gat').length, g = (t.tekst.match(/\[\[1\]\]/g) || []).length; if (gat !== g) bad('open plek ' + t.id);
  t.q.forEach(q => { n++; const k = X.kind(q); if (!X.KIND[k]) bad('soort ' + q[0]); kinds[k] = (kinds[k] || 0) + 1; if (new Set(q[2]).size !== 4) bad(t.id + ': ' + q[1]); if (q[4] && !t.tekst.includes(q[4])) bad('bewijs niet in tekst ' + t.id + ': ' + q[4]); const l = q[2].map(x => x.length); if (l[0] > Math.max(...l.slice(1))) L++; if (l[0] < Math.min(...l.slice(1))) S++; });
});
if (L / n > .45) bad('goede antwoord te vaak het langst');
console.log('lezen:', window.LR_CITO_TEKSTEN.length, 'teksten,', n, 'vragen, langst', L, 'kortst', S, JSON.stringify(kinds));
if (process.argv[2]) window.LR_CITO_TEKENS.forEach(d => d.z.forEach(s => console.log(d.id, '|', s, '\n    ', X.wrongs(d, s).join('\n     '))));
window.LR_CITO_TEKENS.forEach(d => d.z.forEach(s => { const p = X.parse(s); if (X.build(p.words, p.gaps) !== s) bad('bouw ' + s + ' -> ' + X.build(p.words, p.gaps)); if (d.id !== 'vraag') { const w = X.wrongs(d, s); if (w.length < 3) bad('te weinig foute versies: ' + s); if (w.includes(s)) bad('goede zin bij fout ' + s); } p.gaps.join('').split('').forEach(c => { if (!d.marks.includes(c)) bad('teken ' + c + ' niet in palet: ' + s); }); }));
const seen = {}; window.LR_CITO_DICTEE.z.forEach(z => { const m = /\{(.+?)\}/.exec(z[1]); if (!m) return bad(z[1]); if (seen[m[1]]) bad('dubbel ' + m[1]); seen[m[1]] = 1; const k = window.LR_STAAL.cats.find(c => c.id === z[0]) || window.LR_CITO_DICTEE.extra[z[0]]; if (!k) return bad('categorie ' + z[0]); if (k.mark && !new RegExp(k.mark).test(m[1])) console.log('let op, markering past niet:', z[0], m[1]); });
console.log('dictee:', window.LR_CITO_DICTEE.z.length, 'zinnen; fouten', f); process.exit(f ? 1 : 0);
