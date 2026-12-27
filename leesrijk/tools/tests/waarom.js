/* Elke keuzevraag van een schoolthema heeft een uitleg. node tools/tests/waarom.js */
global.window = global; ['school-17e', 'school-water', 'school-waarom'].forEach(f => require(__dirname + '/../../' + f + '.js')); let bad = 0, n = 0;
for (const u of LR_SCHOOL.units) { if (!u.qs || !u.qs.length) continue; const w = LR_SCHOOL_WAAROM[u.id] || {}; u.qs.forEach((q, i) => { if (q[0] !== 'mc') { if (w[i]) { bad++; console.log('FOUT uitleg bij verkeerde vraag', u.id, i); } if (q[0] === 'wn' && !q[4]) { bad++; console.log('FOUT wn zonder uitleg', u.id, i); } return; } n++; if (!w[i]) { bad++; console.log('FOUT zonder uitleg', u.id, i, q[2]); } }); }
console.log('waarom: ' + n + ' keuzevragen, fouten ' + bad); process.exit(bad ? 1 : 0);
