// Scores. Online (Netlify) everyone shares one list, under a made-up animal name only. Elsewhere it stays on this device.
export const NAMES = {
  nl: [['Snelle', 'Slimme', 'Stoere', 'Vrolijke', 'Dappere', 'Gouden', 'Grappige', 'Razende', 'Blije', 'Sluwe', 'Kleine', 'Wilde'], ['Vos', 'Tijger', 'Uil', 'Panda', 'Haas', 'Otter', 'Dolfijn', 'Eend', 'Kat', 'Beer', 'Egel', 'Pinguïn']],
  he: [['מהיר', 'חכם', 'קשוח', 'עליז', 'אמיץ', 'זהוב', 'מצחיק', 'דוהר', 'שמח', 'ערמומי', 'קטן', 'פראי'], ['שועל', 'נמר', 'ינשוף', 'פנדה', 'ארנב', 'לוטר', 'דולפין', 'ברווז', 'חתול', 'דוב', 'קיפוד', 'פינגווין']],
};
export const nick = (n, lang) => lang === 'he' ? `${NAMES.he[1][n[1]]} ${NAMES.he[0][n[0]]}` : `${NAMES.nl[0][n[0]]} ${NAMES.nl[1][n[1]]}`;
export const newNick = () => [Math.random() * 12 | 0, Math.random() * 12 | 0];
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const hosted = /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) && (window.BOEFJE_ONLINE ?? false);
export const online = () => hosted;
const cache = {};
async function call(o) { const c = new AbortController(), t = setTimeout(() => c.abort(), 6000); try { const r = await fetch(o.url, { ...o, signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
export async function top(board, id) { if (!hosted) return null; try { return cache[board] = (await call({ url: `/api/scores?board=${board}&id=${encodeURIComponent(id)}` })).list; } catch { return cache[board] || null; } }
export async function send(board, p, score, time) { if (!hosted || score < 1) return; try { const r = await call({ url: '/api/scores', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ board, id: p.id, a: p.nick[0], b: p.nick[1], s: score, t: Math.round(time) }) }); cache[board] = r.list; return r.list; } catch {} }
export const known = board => cache[board] || [];
