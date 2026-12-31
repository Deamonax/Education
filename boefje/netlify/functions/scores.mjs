/* Scorelijst. Alleen een verzonnen dierennaam (twee getallen) en punten, geen echte namen. Netlify Function + Netlify Blobs. */
import { getStore } from '@netlify/blobs';
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const okId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/.test(v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const okBoard = (b) => b === 'all' || (/^(straat-)?\d{4}-\d\d-\d\d$/.test(b || '') && Math.abs(Date.parse(b.replace('straat-', '')) - Date.now()) < 2 * 864e5);
// sleutel: bord/omgekeerde score-speler-a-b, zodat de lijst vanzelf op volgorde staat
const parse = (k) => { const m = k.match(/\/(\d{6})-([a-f0-9]{24})-(\d+)-(\d+)$/); return m && { k, s: 999999 - +m[1], id: m[2], a: +m[3], b: +m[4] }; };
async function rows(store, board) { const { blobs } = await store.list({ prefix: board + '/' }); return blobs.map((x) => parse(x.key)).filter(Boolean).sort((p, q) => q.s - p.s); }
function view(all, id) {   // elke speler een keer; het id zelf gaat nooit naar buiten
  const seen = new Set(), l = all.filter((r) => !seen.has(r.id) && seen.add(r.id)).map((r, i) => ({ r: i + 1, s: r.s, a: r.a, b: r.b, me: r.id === id })), out = l.slice(0, 50), me = l.find((r) => r.me);
  return me && me.r > 50 ? [...out, me] : out;
}
export default async (req) => {
  const store = getStore({ name: 'scores', consistency: 'strong' });
  if (req.method === 'GET') { const u = new URL(req.url), b = u.searchParams.get('board'); if (!okBoard(b)) return json({ error: 'bord' }, 400); return json({ list: view(await rows(store, b), u.searchParams.get('id')) }); }
  if (req.method !== 'POST') return json({ error: 'methode' }, 405);
  const t = await req.text(); if (t.length > 400) return json({ error: 'te groot' }, 413);
  let d; try { d = JSON.parse(t); } catch { return json({ error: 'json' }, 400); }
  // meer dan 26 meter per seconde kan niet, en 50 punten per foutloze stop
  if (!d || !okBoard(d.board) || !okId(d.id) || !int(d.a, 0, 11) || !int(d.b, 0, 11) || !int(d.s, 1, 60000) || !int(d.t, 0, 7200) || d.s > d.t * 26 + 200) return json({ error: 'ongeldig' }, 400);
  let all = await rows(store, d.board); const mine = all.filter((r) => r.id === d.id), best = Math.max(d.s, ...mine.map((r) => r.s));
  const key = `${d.board}/${String(999999 - best).padStart(6, '0')}-${d.id}-${d.a}-${d.b}`;
  if (!mine.some((r) => r.k === key)) await store.set(key, '1');
  await Promise.all(mine.filter((r) => r.k !== key).map((r) => store.delete(r.k)));
  all = [...all.filter((r) => r.id !== d.id), parse(key)].sort((p, q) => q.s - p.s);
  const extra = all.slice(1000); if (extra.length) await Promise.all(extra.map((r) => store.delete(r.k)));
  return json({ ok: true, list: view(all, d.id) });
};
export const config = { path: '/api/scores' };
