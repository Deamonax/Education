/* Meldingen "deze omschrijving klopt niet". POST bewaart, GET met ?sleutel= laat ze zien. Netlify Function + Netlify Blobs. */
import { getStore } from '@netlify/blobs';
const json = (b, s = 200) => new Response(JSON.stringify(b, null, 1), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export default async (req) => {
  const store = getStore({ name: 'meldingen', consistency: 'strong' });
  if (req.method === 'POST') {
    const t = await req.text(); if (t.length > 4000) return json({ error: 'te groot' }, 413);
    let b; try { b = JSON.parse(t); } catch { return json({ error: 'json' }, 400); }
    const rec = { iso: String(b.iso || '').slice(0, 10), ans: String(b.ans || '').slice(0, 40), clue: String(b.clue || '').slice(0, 200), note: String(b.note || '').slice(0, 400), at: new Date().toISOString() };
    await store.setJSON(rec.at + '-' + Math.random().toString(36).slice(2, 6), rec);
    return json({ ok: true });
  }
  if (req.method === 'GET') {
    const key = new URL(req.url).searchParams.get('sleutel');
    if (!process.env.MELD_SLEUTEL || key !== process.env.MELD_SLEUTEL) return json({ error: 'sleutel' }, 403);
    const { blobs } = await store.list();
    const out = await Promise.all(blobs.slice(-200).map((x) => store.get(x.key, { type: 'json' })));
    return json(out);
  }
  return json({ error: 'methode' }, 405);
};
export const config = { path: '/api/meld' };
