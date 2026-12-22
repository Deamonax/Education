import assert from 'node:assert/strict';
import * as D from '../../dagboek.mjs';
const T = (h, m, d = 22) => new Date(2026, 11, d, h, m).getTime(), log = {};
D.note(log, { game: 'kangoeroe', kind: 'fun.rij', ok: true, ms: 20000 }, T(10, 0));
D.note(log, { game: 'kangoeroe', kind: 'fun.rij', ok: false, ms: 40000, text: 'Wie  staat\nvoor?' }, T(10, 2));
D.note(log, { game: 'leger', kind: 'sum', ok: true, ms: 9e9 }, T(11, 0));           // weggelopen: max 3 min
let s = D.summary(log['2026-12-22']);
assert.equal(s.n, 3); assert.equal(s.ok, 2); assert.equal(s.ms, 20000 + 40000 + 180000);
assert.equal(s.blocks.length, 2); assert.equal(s.active, 140000 + 180000);
assert.deepEqual(s.misses, [['kangoeroe|fun.rij', 'Wie staat voor?']]);
D.note(log, { game: 'avontuur', kind: 'sum', ok: true, ms: 1000 }, T(0, 30, 23));   // net na middernacht = nieuwe dag
assert.equal(D.summary(log['2026-12-23']).n, 1);
const w = {}; for (let i = 0; i < 12; i++) D.note(w, { game: 'wedstrijd', kind: 'fun.rij', ok: true, ms: 100000, span: 1200000 }, T(10, 30));
assert.equal(D.summary(w['2026-12-22']).active, 1200000);                             // wedstrijd: echte duur
assert.deepEqual(D.clean(JSON.parse(JSON.stringify(log))), log);
assert.deepEqual(D.clean({ '2026-12-22': { g: { '<img>|x': { n: 1, ok: 1, ms: 1 }, 'leger|sum': { n: 2, ok: 9, ms: 1 } }, t: 'x', x: [[1, 2]] }, evil: {} }), { '2026-12-22': { g: { 'leger|sum': { n: 2, ok: 2, ms: 1 } }, t: [], x: [] } });
D.note(log, { game: 'hack', kind: 'x', ok: true, ms: 1 }); assert.ok(!Object.values(log).some(d => d.g['hack|x']));
const big = {}; for (let d = 0; d < 120; d++) for (let i = 0; i < 60; i++) D.note(big, { game: 'avontuur', kind: 'sum', ok: i % 2, ms: 5000, text: 'x'.repeat(200) }, new Date(2026, 0, 1 + d, 10, i).getTime());
assert.equal(Object.keys(big).length, 60); assert.ok(JSON.stringify(big).length < 40000, 'past in een synchronisatie: ' + JSON.stringify(big).length);
assert.equal(D.shiftDay('2027-01-01', -1), '2026-12-31'); assert.equal(D.shiftDay('2026-03-28', 1), '2026-03-29');
console.log('dagboek ok', JSON.stringify(big).length);
