// Maakt duizenden sommen per soort en niveau en controleert ze: heel antwoord, 4 unieke keuzes, geen kapotte tekst of tekening, uitleg eindigt bij het antwoord.
global.window = global; require('../../cito-rekenen.js'); const P = window.LR_REKEN_PURE; let f = 0, n = 0; const seen = new Set(); const bad = (s, o) => { if (seen.has(s + o.t + o.l)) return; seen.add(s + o.t + o.l); f++; console.log('FOUT', s, o.t, o.l, '|', o.v, '|', o.ans, '|', (o.stap || []).join(' / ')); };
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
P.IDS.forEach(t => [1, 2, 3].forEach(l => { const vs = new Set();
  for (let i = 0; i < 3000; i++) { const o = P.maak(t, l, rnd); n++; vs.add(o.v + o.ans + o.pic.length); const all = o.v + o.pic + o.tip + o.stap.join(' ');
    if (/undefined|NaN|null|Infinity|\[object/.test(all)) bad('kapotte tekst', o); if (/ {2}/.test(o.v)) bad('dubbele spatie', o);
    if (o.soort === 'num') { if (!Number.isInteger(o.ans) || o.ans < 0 || o.ans > 100000) bad('antwoord ' + o.ans, o); if (P.lees(P.F(o.ans)) !== o.ans) bad('teruglezen', o); if (!o.stap.join(' ').includes(P.F(o.ans)) && !o.stap.join(' ').includes(String(o.ans))) bad('uitleg zonder antwoord', o); }
    else { if (o.opts.length !== 4 || new Set(o.opts).size !== 4) bad('keuzes ' + o.opts.length, o); if (!o.opts.includes(o.ans)) bad('goed antwoord mist', o); if (!o.plaatjes && !o.stap.join(' ').includes(o.ans)) bad('uitleg zonder antwoord ' + o.ans, o); }
    // elke "a op b = c" in de uitleg narekenen
    o.stap.forEach(s => { const re = /(\d[\d.,]*(?: [+−×:] \d[\d.,]*)+) = (€ )?(\d[\d.,]*)/g; let m; while ((m = re.exec(s))) { const num = x => parseFloat(x.replace(/[.,]$/, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')), pt = m[1].split(' '); let v = num(pt[0]); for (let k = 1; k < pt.length; k += 2) { const b = num(pt[k + 1]); v = pt[k] === '+' ? v + b : pt[k] === '−' ? v - b : pt[k] === '×' ? v * b : v / b; } const r = num(m[3]); if (Math.abs(v - r) > 1e-6 && !(/blijven er|en dan/.test(s) && Math.abs(Math.floor(v) - r) < 1e-6)) bad('rekenfout: ' + m[0], o); } });
  } if (vs.size < 40) { f++; console.log('weinig variatie', t, l, vs.size); } }));
[['1.250', 1250], ['1250', 1250], ['2,5', 2.5], ['€ 3', 3], ['', NaN], ['a', NaN]].forEach(([a, b]) => { const r = P.lees(a); if (!(r === b || (isNaN(r) && isNaN(b)))) { f++; console.log('lees', a, r); } });
if (process.argv[2]) P.IDS.forEach(t => [1, 2, 3].forEach(l => { for (let i = 0; i < +process.argv[2]; i++) { const o = P.maak(t, l, rnd); console.log(t, l, '|', o.v, '=>', o.plaatjes ? '(plaatje)' : o.ans, o.eenheid || '', o.opts && !o.plaatjes ? JSON.stringify(o.opts) : '', '|', o.stap.join(' ')); } }));
console.log('rekenen:', n, 'sommen, fouten', f); process.exit(f ? 1 : 0);
