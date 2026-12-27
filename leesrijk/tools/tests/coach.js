/* Uitleg bij elke puzzelsoort op elk niveau: compleet, zonder rekenfouten. node tools/tests/coach.js */
global.window = global; const d = __dirname + '/../../'; require(d + 'rekenpuzzels.js'); require(d + 'rekencoach.js');
let n = 0, bad = 0, toon = {}; const N = x => Number(x.replace(/\./g, '').replace(',', '.').replace('−', '-'));
for (const [t, l] of Object.entries(LR_PZ.KINDS_BY_TOPIC)) for (const [k, a, b] of l) for (let L = a; L <= b; L++) for (let i = 0; i < 120; i++) {
  const q = LR_PZ.makeKind(k, t, L, Math.random), s = LR_COACH.steps(q), tx = s.join(' | '); n++; const f = m => { bad++; if (bad < 25) console.log('FOUT', k, L, m, tx); };
  if (!s.length || /NaN|undefined|null|Infinity|\[object/.test(tx + LR_COACH.task(q) + LR_COACH.question(q))) f('leeg');
  if (s.length < 2 && !['open', 'story', 'sum', 'tsum', 'change', 'duration', 'area'].includes(k) && k !== 'percent') f('te kort');
  /* alle sommen in de uitleg narekenen */
  if (!/€|\d\/\d/.test(tx)) for (const m of tx.replace(/\u00a0/g, ' ').matchAll(/(?<![\d.,−+×:] ?[−+×:] ?|[\d,.])(−?[\d.]*\d(?:,\d+)?) ([+−×:]) ([\d.]*\d(?:,\d+)?) = (−?[\d.]*\d(?:,\d+)?)(?![\d.,]*\d| rest)/g)) { const [x, y, z] = [N(m[1]), N(m[3]), N(m[4])], u = { '+': x + y, '−': x - y, '×': x * y, ':': x / y }[m[2]]; if (Math.abs(u - z) > .011) f(m[0]); }
  /* rijen: de regel moet te vinden zijn */
  if (q.kind === 'jumps') { if (q.blanks.includes(0) || q.blanks.includes(1)) f('begin mist'); q.seq.slice(1).forEach((v, j) => { const m = /^([+−×:])([\d.,]+)$/.exec(q.jl[j]); if (m) { const w = N(m[2]), u = { '+': q.seq[j] + w, '−': q.seq[j] - w, '×': q.seq[j] * w, ':': q.seq[j] / w }[m[1]]; if (Math.abs(u - v) > 1e-6) f('sprong ' + j); } }); }
  if (L === Math.min(b, Math.max(a, 7))) toon[k] = tx;
}
if (process.argv[2]) for (const k in toon) console.log(k.padEnd(9), toon[k]);
console.log('coach: ' + n + ' puzzels, fouten ' + bad); process.exit(bad ? 1 : 0);
