/* Opnames van "zelf hardop lezen", zodat een ouder ze op een ander apparaat kan nakijken.
   Bewaard onder de synccode van het kind (alleen wie de code heeft, kan erbij). Hooguit 25 per kind. */
import { getStore } from '@netlify/blobs';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const MAX = 25, MAX_BYTES = 8 * 1024 * 1024;

export default async (req) => {
  const u = new URL(req.url);
  const code = (u.searchParams.get('code') || '').toUpperCase(), id = u.searchParams.get('id') || '';
  if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return json({ error: 'code' }, 400);
  if (!/^r\d{10,16}$/.test(id)) return json({ error: 'id' }, 400);
  /* alleen voor kinderen die echt bestaan in de sync */
  const known = await getStore({ name: 'voortgang', consistency: 'strong' }).get(code, { type: 'json' });
  if (!known || !known.data || known.data.__deleted) return json({ error: 'onbekend' }, 404);
  const store = getStore({ name: 'opnames', consistency: 'strong' }), key = code + '/' + id;

  if (req.method === 'GET') {
    const r = await store.getWithMetadata(key, { type: 'arrayBuffer' });
    if (!r) return json({ error: 'geen opname' }, 404);
    return new Response(r.data, { headers: { 'content-type': (r.metadata && r.metadata.type) || 'audio/mp4', 'cache-control': 'private, max-age=604800' } });
  }
  if (req.method === 'PUT') {
    const type = (req.headers.get('content-type') || '').split(';')[0];
    if (!/^audio\//.test(type)) return json({ error: 'type' }, 415);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > MAX_BYTES) return json({ error: 'grootte' }, 413);
    await store.set(key, buf, { metadata: { type, at: Date.now() } });
    const { blobs } = await store.list({ prefix: code + '/' });
    const keys = blobs.map(b => b.key).sort((a, b) => Number(a.split('/r')[1]) - Number(b.split('/r')[1]));
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX))) await store.delete(k);
    return json({ ok: true });
  }
  if (req.method === 'DELETE') { await store.delete(key); return json({ ok: true }); }
  return json({ error: 'methode' }, 405);
};

export const config = { path: '/api/rec' };
