// Controleert de woorden: 17 setjes van 5, unieke woorden en betekenissen, woord staat in de voorbeeldzin en niet in de gatzin, betekenis verklapt het woord niet.
global.window = global; require('../../cito-woorden.js'); const { L, SETS } = window.LR_WOORDEN_PURE; let f = 0; const bad = s => { f++; console.log('FOUT', s); };
SETS.forEach((s, i) => { if (s.length !== 5) bad('setje ' + i); if (new Set(s.map(x => x[1])).size !== 5) bad('betekenis dubbel ' + i); });
if (new Set(L.map(x => x.w)).size !== L.length) bad('dubbel woord');
L.forEach(x => { const m = /\{(.+?)\}/.exec(x.z); if (!m || m[1].toLowerCase() !== x.w) bad('voorbeeldzin ' + x.w + ' ' + (m && m[1])); if ((x.g.match(/___/g) || []).length !== 1) bad('gat ' + x.w); if (x.g.toLowerCase().includes(x.w)) bad('woord in gatzin ' + x.w); if (x.b.includes(x.w)) bad('betekenis verklapt ' + x.w); });
console.log('woorden:', L.length, 'fouten', f); process.exit(f ? 1 : 0);
