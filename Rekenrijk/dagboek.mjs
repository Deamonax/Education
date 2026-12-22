/* Dagboek: wat deed een kind op welke dag, in welk spel, hoe lang en hoeveel goed?
   Per dag: g = totalen per "spel|soort" {n, ok, ms}, t = speelblokken [begin, eind] in ms, x = fouten [sleutel, opgave].
   Alleen de app schrijft hierin (op het moment van antwoorden); het rapport leest het. */
export const GAMES = { avontuur: 'Avontuur', tafels: 'Tafelclub', check: 'Niveaucheck', sprint: 'Rekensprint', kangoeroe: 'Kangoeroe', wedstrijd: 'Kangoeroe-wedstrijd', leger: 'Rekenleger', ster: 'Rekenster', arena: 'Rekenarena' };
export const CAP = 180000;      // een opgave telt hooguit 3 minuten (kind loopt weg)
export const GAP = 5 * 60000;   // langer dan 5 minuten niets gedaan = nieuw speelblok
const DAYS = 60, MISS_DAYS = 7, MISS_MAX = 25, BLOCK_MAX = 40;
const KEY = /^[a-z]{2,12}\|[A-Za-z0-9_.-]{1,30}$/, DAY = /^\d{4}-\d{2}-\d{2}$/;

/* lokale datum van het apparaat, niet UTC: 's avonds laat hoort bij de dag zelf */
export function dayKey(t = Date.now()) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function shiftDay(key, by) { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + by, 12).getTime()); }

/* span: hoe lang geleden dit begon (standaard de denktijd). Voor een wedstrijd, waar alles tegelijk binnenkomt. */
export function note(log, { game, kind, ok, ms, text = '', span }, now = Date.now()) {
  const key = `${game}|${kind}`; if (!GAMES[game] || !KEY.test(key)) return;
  const used = Math.round(Math.max(0, Math.min(Number.isFinite(ms) ? ms : 0, CAP)));
  const day = log[dayKey(now)] ||= { g: {}, t: [], x: [] }, s = day.g[key] ||= { n: 0, ok: 0, ms: 0 };
  s.n++; s.ok += ok ? 1 : 0; s.ms += used;
  const begin = now - Math.max(used, span || 0), last = day.t[day.t.length - 1];
  if (last && begin - last[1] <= GAP) last[1] = Math.max(last[1], now); else if (day.t.length < BLOCK_MAX) day.t.push([begin, now]); else last[1] = now;
  if (!ok && text && day.x.length < MISS_MAX) day.x.push([key, String(text).replace(/\s+/g, ' ').trim().slice(0, 110)]);
  const keys = Object.keys(log).sort();
  while (keys.length > DAYS) delete log[keys.shift()];
  for (const k of keys.slice(0, -MISS_DAYS)) log[k].x = [];
}

export function summary(day) {
  const games = {}, tot = { n: 0, ok: 0, ms: 0 };
  for (const [key, s] of Object.entries(day?.g || {})) {
    const [game, kind] = key.split('|'), G = games[game] ||= { game, n: 0, ok: 0, ms: 0, kinds: [] };
    G.kinds.push({ kind, ...s }); for (const f of ['n', 'ok', 'ms']) { G[f] += s[f]; tot[f] += s[f]; }
  }
  const list = Object.values(games).sort((a, b) => b.n - a.n); list.forEach(G => G.kinds.sort((a, b) => b.n - a.n));
  return { ...tot, games: list, blocks: day?.t || [], active: (day?.t || []).reduce((a, [b, e]) => a + e - b, 0), misses: day?.x || [] };
}

export function clean(raw) {
  const out = {}, num = v => Number.isFinite(v) && v >= 0;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const k of Object.keys(raw).filter(k => DAY.test(k)).sort().slice(-DAYS)) {
    const d = raw[k]; if (!d || typeof d !== 'object') continue;
    const day = { g: {}, t: [], x: [] };
    for (const [key, s] of Object.entries(d.g || {})) if (KEY.test(key) && GAMES[key.split('|')[0]] && s && num(s.n) && num(s.ok) && num(s.ms)) day.g[key] = { n: s.n, ok: Math.min(s.n, s.ok), ms: s.ms };
    if (Array.isArray(d.t)) day.t = d.t.filter(b => Array.isArray(b) && num(b[0]) && num(b[1]) && b[1] >= b[0]).map(b => [b[0], b[1]]).slice(0, BLOCK_MAX);
    if (Array.isArray(d.x)) day.x = d.x.filter(m => Array.isArray(m) && KEY.test(m[0]) && typeof m[1] === 'string').map(m => [m[0], m[1].slice(0, 110)]).slice(0, MISS_MAX);
    out[k] = day;
  }
  return out;
}
