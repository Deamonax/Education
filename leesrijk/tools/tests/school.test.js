// Controleert de schoolonderwerpen: genoeg vragen per vorm, 4 unieke antwoorden, het goede antwoord valt niet op door lengte, woorden en plaatjes bestaan.
global.window = global; ['school-17e-teksten', 'school-17e', 'school-water-teksten', 'school-water'].forEach(f => require('../../' + f + '.js'));
let f = 0; const bad = s => { f++; console.log('FOUT', s); };
window.LR_SCHOOL.units.forEach(u => {
  const T = window.LR_SCHOOL_TEXTS[u.id], n = { mc: 0, wn: 0, open: 0, link: 0 }; let longest = 0, waar = 0;
  u.qs.forEach(q => {
    n[q[0]]++; [].concat(q[1]).forEach(t => { if (!T.find(x => x.n === t)) bad('tekst ' + t); });
    if (q[0] === 'mc') { if (new Set(q[3]).size !== 4) bad(q[2]); const L = q[3].map(x => x.length); if (L[0] > Math.max(...L.slice(1))) longest++; if (q[4]) { const s = u.pics[q[4]](true); if (!s) bad('plaatje ' + q[4]); } }
    if (q[0] === 'wn' && q[3]) waar++;
    if (q[0] === 'open' || q[0] === 'link') { if (q[3].length !== 2) bad(q[2]); q[3].forEach(k => { new RegExp(k[1], 'i'); if (u.id !== '17e' && !new RegExp(k[1], 'i').test(k[0])) bad('punt past niet bij trefwoord: ' + k[0]); }); }
  });
  if (n.mc < 12 || n.wn < 8 || n.open < 6 || n.link < 4) bad(u.id + ' te weinig vragen');
  if (u.id !== '17e' && longest / n.mc > .4) bad('goede antwoord te vaak het langst: ' + longest + ' van ' + n.mc);
  T.forEach(t => { (t.body.match(/\[plaatje:(\w+)\]/g) || []).forEach(p => { if (!u.pics[p.slice(9, -1)]) bad(p); }); if (!u.kern[t.n]) bad('kern ' + t.n); });
  if (u.id !== '17e') u.words.forEach(w => { const b = T.find(t => t.n === w.t).body.toLowerCase(); if (![w.w].concat(w.al || []).some(x => b.includes(x.toLowerCase()))) bad('woord niet in tekst: ' + w.w); });
  console.log(`school ${u.id}: ${JSON.stringify(n)}, waar ${waar}/${n.wn}, goede antwoord langst ${longest}/${n.mc}`);
});
console.log('fouten ' + f); process.exit(f ? 1 : 0);
