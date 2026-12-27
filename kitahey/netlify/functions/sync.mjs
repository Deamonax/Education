/* Progress of one learner, stored under a random code. Netlify Function + Netlify Blobs.
   GET read, PUT save (with conflict check), DELETE remove. The code is the only key, so treat it like a password. */
import { getStore } from '@netlify/blobs';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  const code = (new URL(req.url).searchParams.get('code') || '').toUpperCase();
  if (!/^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code)) return json({ error: 'code' }, 400);
  const store = getStore({ name: 'progress', consistency: 'strong' });
  if (req.method === 'GET') {
    const rec = await store.get(code, { type: 'json' });
    return rec ? json(rec) : json({ error: 'unknown' }, 404);
  }
  if (req.method === 'DELETE') { await store.delete(code); return json({ ok: true }); }
  if (req.method === 'PUT') {
    const text = await req.text();
    if (text.length > 200_000) return json({ error: 'too big' }, 413);
    let b; try { b = JSON.parse(text); } catch { return json({ error: 'json' }, 400); }
    if (!b || typeof b.at !== 'number' || !b.data || typeof b.data !== 'object' || typeof b.data.sk !== 'object') return json({ error: 'shape' }, 400);
    const cur = await store.get(code, { type: 'json' });
    /* someone else saved since our last read: send theirs back instead of overwriting */
    if (cur && cur.at !== (b.base || 0) && cur.at >= (b.base || 0)) return json(cur, 409);
    await store.setJSON(code, { at: b.at, data: b.data });
    return json({ ok: true, at: b.at });
  }
  return json({ error: 'method' }, 405);
};

export const config = { path: '/api/sync' };
