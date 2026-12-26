/* Berichten van ouders. Iedereen mag sturen, alleen wie de sleutel heeft mag lezen. Hier staat alleen de hash van de sleutel, nooit de sleutel zelf. */
import { getStore } from '@netlify/blobs';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const HASH = '91fb30be10a70387c7883e9610ea512fca34b87d192e26719c7e6804c4bc7637', PER_DAG = 200;
const SOORT = ['idee', 'fout', 'vraag', 'compliment'];
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const mag = req => { const h = createHash('sha256').update(req.headers.get('x-sleutel') || '').digest(); return timingSafeEqual(h, Buffer.from(HASH, 'hex')); };
const kort = (x, n) => (typeof x === 'string' ? x : '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);

export default async (req) => {
  const store = getStore({ name: 'feedback', consistency: 'strong' });
  if (req.method === 'POST') {
    const text = await req.text();
    if (text.length > 20_000) return json({ error: 'te groot' }, 413);
    let b; try { b = JSON.parse(text); } catch { return json({ error: 'json' }, 400); }
    const tekst = kort(b && b.tekst, 2000);
    if (tekst.length < 3) return json({ error: 'leeg' }, 400);
    if (b.website) return json({ ok: true }); /* onzichtbaar veld: alleen robots vullen dit in */
    const nu = new Date().toISOString(), dag = nu.slice(0, 10);
    const { blobs } = await store.list({ prefix: 'b/' + dag });
    if (blobs.length >= PER_DAG) return json({ error: 'vol' }, 429);
    await store.setJSON('b/' + nu + '-' + randomBytes(4).toString('hex'), { t: nu, app: kort(b.app, 20), soort: SOORT.includes(b.soort) ? b.soort : 'idee', tekst, contact: kort(b.contact, 120), info: kort(b.info, 200) });
    return json({ ok: true });
  }
  if (!mag(req)) return json({ error: 'sleutel' }, 403);
  if (req.method === 'GET') {
    const { blobs } = await store.list({ prefix: 'b/' }), keys = blobs.map(x => x.key).sort().reverse().slice(0, 300);
    return json({ berichten: (await Promise.all(keys.map(async k => { const r = await store.get(k, { type: 'json' }); return r && { id: k, ...r }; }))).filter(Boolean) });
  }
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^b\/[0-9TZ:.\-]+-[0-9a-f]{8}$/.test(id)) return json({ error: 'id' }, 400);
  if (req.method === 'PUT') { const r = await store.get(id, { type: 'json' }); if (!r) return json({ error: 'weg' }, 404); r.gelezen = new Date().toISOString(); await store.setJSON(id, r); return json({ ok: true }); }
  if (req.method === 'DELETE') { await store.delete(id); return json({ ok: true }); }
  return json({ error: 'methode' }, 405);
};

export const config = { path: '/api/feedback' };
